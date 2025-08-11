import { query } from "../../../db/db.js";
import { NextResponse } from 'next/server';

// GET: Fetch a multisig transaction by hash (or id)
export async function GET(request, { params }) {
  try {
    const hash = params.hash;
    // Try to find by hash or id
    const txRows = await query(
      `SELECT t.*, 
              (SELECT COUNT(*) FROM multisig_signatures s WHERE s.transactionID = t.id) as signatures_count,
              sender.name as fromName,
              receiver.name as toName
       FROM multisig_transactions t
       LEFT JOIN users sender ON t.from_address = sender.address
       LEFT JOIN users receiver ON t.to_address = receiver.address
       WHERE t.id = ? OR t.hash = ? LIMIT 1`,
      [hash, hash]
    );
    if (!txRows.length) {
      return NextResponse.json({ error: 'Transaction not found' }, { status: 404 });
    }
    const tx = txRows[0];
    // Get signers
    const sigs = await query(
      `SELECT signerUserID FROM multisig_signatures WHERE transactionID = ?`,
      [tx.id]
    );
    tx.signedUserIDs = sigs.map(s => s.signerUserID);
    return NextResponse.json(tx);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
