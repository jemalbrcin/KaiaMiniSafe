
export const runtime = 'nodejs';

import { NextResponse } from 'next/server';
import { query } from "../../db/db.js";
const { ethers } = require("ethers");
const {
  JsonRpcProvider,
  Wallet,
  TxType,
  AccountKeyType,
  parseKlay,
} = require("@kaiachain/ethers-ext/v6");

// Use Kairos endpoint as in multisig publish
const provider = new ethers.JsonRpcProvider("https://public-en-kairos.node.kaia.io");

// Reusable transfer function as in multisig publish
async function transferFundsFromOwner1ToNewWallet(toAddress, value, user) {
  const userPrivateKey = user.privateKey;
  const userWallet = new Wallet(userPrivateKey, provider);
  const tx = {
    type: TxType.ValueTransfer,
    from: user.address,
    to: toAddress,
    value: parseKlay(value),
    gasLimit: 1000000,
  };
  const sentTx = await userWallet.sendTransaction(tx);
  console.log("sentTx", sentTx);
  const receipt = await sentTx.wait();
  console.log("receipt", receipt);
  return receipt;
}

export async function POST(request) {
  try {
    const body = await request.json();
    // Debug: log the received body and its fields
    console.log('Received body:', body);
    const { to_address, value, userAddress, userPrivateKey } = body;
    console.log('Fields:', { to_address, value, userAddress, userPrivateKey });
    if (!to_address || !value || !userAddress || !userPrivateKey) {
      console.log('Missing required fields:', { to_address, value, userAddress, userPrivateKey });
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }
    try {
      // Use the same transfer logic as multisig publish
      const receipt = await transferFundsFromOwner1ToNewWallet(to_address, value, { address: userAddress, privateKey: userPrivateKey });

      // Ensure to_address exists in users (for FK constraint)
      try {
        const userRows = await query('SELECT * FROM users WHERE address = ?', [to_address]);
        if (userRows.length === 0) {
          // Check if to_address exists in mswallet
          const msRows = await query('SELECT * FROM mswallet WHERE address = ?', [to_address]);
          if (msRows.length > 0) {
            // Insert into users with null/default name and other fields
            await query('INSERT INTO users (name, email, address, publicKey, privateKey) VALUES (?, ?, ?, ?, ?)', [msRows[0].name || null, '', to_address, '', '']);
          }
        }
      } catch (fkErr) {
        console.error('Failed to ensure to_address in users:', fkErr);
      }

      // Insert sender transaction (as before)
      try {
        await query(
          'INSERT INTO transactions (from_address, to_address, value, data, status, transactionType, hash) VALUES (?, ?, ?, ?, ?, ?, ?)',
          [
            userAddress,
            to_address,
            value,
            '', // data
            receipt.status === 1 ? 'EXECUTED' : 'FAILED',
            'TRANSFER',
            receipt.hash
          ]
        );
        // Insert receiver transaction (so receiver sees as RECEIVED)
        // For the receiver's view, from_address = to_address (receiver), to_address = userAddress (sender)
        await query(
          'INSERT INTO transactions (from_address, to_address, value, data, status, transactionType, hash) VALUES (?, ?, ?, ?, ?, ?, ?)',
          [
            to_address,   // from_address (receiver)
            userAddress,  // to_address (sender)
            value,
            '', // data
            receipt.status === 1 ? 'RECEIVED' : 'FAILED',
            'RECEIVE',
            receipt.hash
          ]
        );
      } catch (dbErr) {
        console.error('Failed to insert transaction into DB:', dbErr);
        // Don't block the response if DB insert fails
      }

      return NextResponse.json({ receipt });
    } catch (txErr) {
      console.error('Transaction error:', txErr);
      return NextResponse.json({ error: txErr.message || 'Failed to send transaction' }, { status: 500 });
    }
  } catch (err) {
    return NextResponse.json({ error: err.message || 'Failed to send transaction' }, { status: 500 });
  }
}
