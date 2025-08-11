import { NextResponse } from 'next/server';
import { query } from "@/app/db/db.js";
const { JsonRpcProvider, Wallet, TxType, parseKlay } = require("@kaiachain/ethers-ext/v6");

const RPC_URL = "https://public-en-kairos.node.kaia.io";
const provider = new JsonRpcProvider(RPC_URL);

// GET: List all multisig transactions for a wallet, with signature progress
export async function GET(request, context) {
  try {
    const params = await context.params;
    const walletID = params.id;
    // Get all transactions for this wallet, including status and signatures_count
    const txRows = await query(
      `SELECT t.*, 
        (SELECT COUNT(*) FROM multisig_signatures s WHERE s.transactionID = t.id) as signatures_count
      FROM multisig_transactions t WHERE t.walletID = ? ORDER BY t.created_at DESC`,
      [walletID]
    );
    // For each transaction, get the list of signerUserIDs
    for (const tx of txRows) {
      const signers = await query(
        `SELECT signerUserID FROM multisig_signatures WHERE transactionID = ?`,
        [tx.id]
      );
      tx.signers = signers.map(row => row.signerUserID);
      // Ensure status and signatures_count are included
      // (already selected as t.status, t.signatures_count)
    }
    return NextResponse.json(txRows);
  } catch (err) {
    return NextResponse.json({ error: err.message || 'Failed to fetch multisig transactions' }, { status: 500 });
  }
}

// POST: Sign a multisig transaction. Only wallet owners can sign, and only once per transaction.
export async function POST(request, context) {
  try {
    const params = await context.params;
    const walletID = params.id;
    const body = await request.json();

    // If transactionID and signerUserID are present, treat as a signature
    if (body.transactionID && body.signerUserID) {
      const { transactionID, signerUserID } = body;
      // 1. Check if signer is an owner (creator or accepted invitee)
      const [wallet] = await query(
        `SELECT userID FROM mswallet WHERE walletID = ?`,
        [walletID]
      );
      const inviteeRows = await query(
        `SELECT inviteeID FROM invitations WHERE walletID = ? AND status = 'accepted'`,
        [walletID]
      );
      const ownerIDs = [wallet?.userID, ...inviteeRows.map(row => row.inviteeID)].map(id => parseInt(id)).filter(Boolean);
      if (!ownerIDs.includes(parseInt(signerUserID))) {
        return NextResponse.json({ error: 'Not an owner' }, { status: 403 });
      }
      // 2. Check if user already signed this transaction
      const alreadySigned = await query(
        `SELECT * FROM multisig_signatures WHERE transactionID = ? AND signerUserID = ?`,
        [transactionID, signerUserID]
      );
      if (alreadySigned.length > 0) {
        return NextResponse.json({ error: 'Already signed' }, { status: 400 });
      }
      // 3. Add signature
      await query(
        `INSERT INTO multisig_signatures (transactionID, signerUserID) VALUES (?, ?)`,
        [transactionID, signerUserID]
      );
      return NextResponse.json({ success: true });
    }

    // Otherwise, treat as a new multisig transaction creation
    const { from_address, to_address, value, data, status, hash } = body;
    if (!from_address || !to_address || !value || !status || !hash) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }
    // Insert new multisig transaction
    const result = await query(
      `INSERT INTO multisig_transactions (walletID, from_address, to_address, value, data, status, hash) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [walletID, from_address, to_address, value, data || '', status, hash]
    );
    return NextResponse.json({ success: true, transactionID: result.insertId });
  } catch (err) {
    return NextResponse.json({ error: err.message || 'Failed to process multisig transaction' }, { status: 500 });
  }
}
