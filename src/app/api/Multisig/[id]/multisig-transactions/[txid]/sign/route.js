import { query } from "@/app/db/db.js";
import { NextResponse } from 'next/server';
import { ethers } from "ethers";
import {
  JsonRpcProvider,
  Wallet,
  TxType,
  parseKlay,
} from "@kaiachain/ethers-ext/v6";

// POST: Sign a multisig transaction. Only wallet owners can sign, and only once per transaction.
export async function POST(request, context) {
  try {
    const params = await context.params;
    const walletID = params.id;
    const txid = params.txid;
    const { signerUserID } = await request.json();

    // 1. Check if signer is an owner
    const [wallet] = await query(
      `SELECT userID FROM mswallet WHERE walletID = ?`,
      [walletID]
    );
    const inviteeRows = await query(
      `SELECT inviteeID FROM invitations WHERE walletID = ? AND status = 'accepted'`,
      [walletID]
    );
    const ownerIDs = [wallet?.userID, ...inviteeRows.map(row => row.inviteeID)]
      .map(id => parseInt(id)).filter(Boolean);
    if (!ownerIDs.includes(parseInt(signerUserID))) {
      return NextResponse.json({ error: 'Not an owner of this wallet.' }, { status: 403 });
    }

    // 2. Check if user already signed
    const alreadySignedRows = await query(
      `SELECT * FROM multisig_signatures WHERE transactionID = ? AND signerUserID = ?`,
      [txid, signerUserID]
    );
    if (alreadySignedRows.length > 0) {
      return NextResponse.json({ error: 'You have already signed this transaction.' }, { status: 409 });
    }

    // 3. Insert signature
    const sigInsertResult = await query(
      `INSERT INTO multisig_signatures (transactionID, signerUserID) VALUES (?, ?)`,
      [txid, signerUserID]
    );
    console.log('[DB-INSERT multisig_signatures]', sigInsertResult);

    // 4. Count signatures
    const [{ count }] = await query(
      `SELECT COUNT(*) as count FROM multisig_signatures WHERE transactionID = ?`,
      [txid]
    );
    console.log('[DB-SELECT signatures count]', count);

    // 5. Get threshold for this wallet
    const [{ threshold }] = await query(
      `SELECT threshold FROM mswallet WHERE walletID = ?`,
      [walletID]
    );
    console.log('[DB-SELECT threshold]', threshold);

    // 6. If enough signatures, execute transaction on-chain using multi-key signing
    if (parseInt(count) >= parseInt(threshold)) {
      // Check if already approved
      const [txStatus] = await query(
        `SELECT status FROM multisig_transactions WHERE id = ?`,
        [txid]
      );
      console.log('[DB-SELECT tx status]', txStatus);
      if (txStatus && txStatus.status === 'approved') {
        return NextResponse.json({ status: 'approved', signatures: count });
      }

      // Fetch transaction details
      const [txRow] = await query(
        `SELECT * FROM multisig_transactions WHERE id = ?`,
        [txid]
      );
      if (!txRow) {
        return NextResponse.json({ error: 'Transaction not found.' }, { status: 404 });
      }
      console.log('[DB-SELECT txRow]', txRow);

      // Validate to_address
      const toAddress = txRow.to_address;
      if (!/^0x[a-fA-F0-9]{40}$/.test(toAddress)) {
        const failResult = await query(
          'UPDATE multisig_transactions SET status = ?, signatures_count = ?, tx_hash = NULL WHERE id = ?',
          ['failed', count, txid]
        );
        console.error('[DB-UPDATE fail bad address]', failResult);
        return NextResponse.json({ error: 'Invalid recipient address.', status: 'failed' }, { status: 400 });
      }

      // ---------- START SIGNING AND SENDING ----------
      try {
        const provider = new JsonRpcProvider("https://public-en-kairos.node.kaia.io");

        // Fetch multisig wallet's address and private key
        const [msWallet] = await query(
          `SELECT address, privateKey FROM mswallet WHERE walletID = ?`,
          [walletID]
        );
        if (!msWallet || !msWallet.privateKey) {
          const failResult = await query(
            'UPDATE multisig_transactions SET status = ?, signatures_count = ?, tx_hash = NULL WHERE id = ?',
            ['failed', count, txid]
          );
          console.error('Multisig wallet private key not found for walletID:', walletID, failResult);
          return NextResponse.json({ error: 'Multisig wallet private key not found.', status: 'failed' }, { status: 500 });
        }

        // Get all owner private keys for this wallet (users)
        const inviteeRows = await query(
          `SELECT inviteeID FROM invitations WHERE walletID = ? AND status = 'accepted'`,
          [walletID]
        );
        const ownerIDs = [wallet?.userID, ...inviteeRows.map(row => row.inviteeID)]
          .map(id => parseInt(id)).filter(Boolean);

        const userRows = await query(
          `SELECT privateKey FROM users WHERE userID IN (${ownerIDs.map(() => '?').join(',')})`,
          ownerIDs
        );
        const signersPrivateKeys = userRows.map(u => u.privateKey).filter(Boolean);

        // Create wallet instances for each signer
        const wallets = signersPrivateKeys.map(pk => new Wallet(msWallet.address, pk, provider));
        console.log('[Wallets count]', wallets.length);

        const tx = {
          type: TxType.ValueTransfer,
          from: msWallet.address,
          to: toAddress,
          value: parseKlay(txRow.value),
          gasLimit: 1000000,
        };

        let populatedTx = await wallets[0].populateTransaction(tx);
        let signedTx = await wallets[0].signTransaction(populatedTx);
        for (let i = 1; i < wallets.length; i++) {
          signedTx = await wallets[i].signTransaction(signedTx);
        }

        // Send the transaction
        const txHash = await provider.klay.sendRawTransaction(signedTx);
        console.log('[On-chain txHash]', txHash);

        // Wait for receipt
        let receipt = null;
        let attempts = 0;
        const maxAttempts = 5;
        const delay = 2000;
        while (attempts < maxAttempts) {
          try {
            receipt = await provider.klay.getTransactionReceipt(txHash);
            if (receipt && receipt.status) break;
          } catch (error) {
            console.log(`Attempt ${attempts + 1}: Waiting for transaction receipt...`, error);
          }
          await new Promise(resolve => setTimeout(resolve, delay));
          attempts++;
        }
        if (receipt) {
          console.log('[Receipt]', receipt);
        } else {
          console.error('Transaction receipt not found or still pending after waiting.');
        }

        // Update status to 'approved' after mining and confirm DB update
        const updateResult = await query(
          'UPDATE multisig_transactions SET status = ?, signatures_count = ?, tx_hash = ? WHERE id = ?',
          ['approved', count, txHash, txid]
        );
        console.log('[DB-UPDATE status approved]', updateResult);

        // Double-check DB update occurred
        if (!updateResult || (updateResult.affectedRows !== undefined && updateResult.affectedRows === 0)) {
          console.error('DB status update to "approved" failed! TXID:', txid, 'Result:', updateResult);
        }

        // Poll DB for status update (handle async DB write delay)
        let updatedTx = null;
        let pollAttempts = 0;
        const pollMax = 5;
        const pollDelay = 200;
        while (pollAttempts < pollMax) {
          [updatedTx] = await query(
            'SELECT status FROM multisig_transactions WHERE id = ?',
            [txid]
          );
          if (updatedTx?.status === 'approved') break;
          await new Promise(resolve => setTimeout(resolve, pollDelay));
          pollAttempts++;
        }
        if (updatedTx?.status !== 'approved') {
          const fallbackResult = await query(
            'UPDATE multisig_transactions SET status = ? WHERE id = ?',
            ['approved', txid]
          );
          console.log('[DB-UPDATE status fallback]', fallbackResult);
          [updatedTx] = await query(
            'SELECT status FROM multisig_transactions WHERE id = ?',
            [txid]
          );
        }
        console.log('[FINAL verified status]', updatedTx);

        return NextResponse.json({
          status: updatedTx?.status || 'approved',
          signatures: count,
          tx_hash: txHash,
          receipt
        });

      } catch (err) {
        const failResult = await query(
          'UPDATE multisig_transactions SET status = ?, signatures_count = ?, tx_hash = NULL WHERE id = ?',
          ['failed', count, txid]
        );
        console.error('Multisig send error:', err?.message, err?.stack, failResult);
        return NextResponse.json(
          { error: err?.message || 'Failed to send transaction', stack: err?.stack, details: err },
          { status: 500 }
        );
      }

    } else {
      // Not enough signatures yet, just update the signatures_count
      const updateResult = await query(
        `UPDATE multisig_transactions SET signatures_count = ? WHERE id = ?`,
        [count, txid]
      );
      console.log('[DB-UPDATE signatures count]', updateResult);
      const [updatedTx] = await query('SELECT status FROM multisig_transactions WHERE id = ?', [txid]);
      return NextResponse.json({ status: updatedTx?.status, signatures: count });
    }
  } catch (err) {
    console.error('POST handler error:', err?.message, err?.stack);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
