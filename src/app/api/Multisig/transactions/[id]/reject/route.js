
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { query } from "@/app/db/db.js";

// POST: Reject a multisig transaction (set status to 'rejected')
export async function POST(request, context) {
  try {
    const params = await context.params;
    const txid = params.id;
    const cookieStore = await cookies();
    const userAddress = cookieStore.get('userAddress')?.value;
    if (!txid || !userAddress) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Check if user is an owner (creator or accepted invitee)
    // Get walletID for this transaction
    const [txRow] = await query('SELECT walletID FROM multisig_transactions WHERE id = ?', [txid]);
    if (!txRow) {
      return NextResponse.json({ error: 'Transaction not found' }, { status: 404 });
    }
    const walletID = txRow.walletID;
    // Get wallet creator address
    const [walletRow] = await query('SELECT address FROM mswallet WHERE walletID = ?', [walletID]);
    // Get accepted invitee addresses
    const inviteeRows = await query('SELECT address FROM users WHERE userID IN (SELECT inviteeID FROM invitations WHERE walletID = ? AND status = "accepted")', [walletID]);
    const ownerAddresses = [walletRow?.address, ...inviteeRows.map(row => row.address)].map(a => a?.toLowerCase()).filter(Boolean);
    console.log('userAddress:', userAddress, 'ownerAddresses:', ownerAddresses);
    if (!ownerAddresses.includes(userAddress?.toLowerCase())) {
      return NextResponse.json({ error: 'Not authorized to reject this transaction' }, { status: 403 });
    }

    // Get the threshold and current reject_count for this wallet/transaction
    const [txStatusRow] = await query('SELECT reject_count FROM multisig_transactions WHERE id = ?', [txid]);
    const [{ threshold }] = await query('SELECT threshold FROM mswallet WHERE walletID = ?', [walletID]);

    // Increment reject_count
    const newRejectCount = (parseInt(txStatusRow?.reject_count) || 0) + 1;
    await query('UPDATE multisig_transactions SET reject_count = ? WHERE id = ?', [newRejectCount, txid]);

    if (newRejectCount >= parseInt(threshold)) {
      // If rejections meet or exceed threshold, set status to 'fail'
      await query('UPDATE multisig_transactions SET status = ?, signatures_count = 0, tx_hash = NULL WHERE id = ?', ['fail', txid]);
      return NextResponse.json({ success: true, status: 'fail', rejectedBy: newRejectCount });
    } else {
      // Otherwise, just set to 'rejected' for this user
      await query('UPDATE multisig_transactions SET status = ?, signatures_count = 0, tx_hash = NULL WHERE id = ?', ['rejected', txid]);
      return NextResponse.json({ success: true, status: 'rejected', rejectedBy: newRejectCount });
    }
  } catch (err) {
    return NextResponse.json({ error: err?.message || 'Failed to reject transaction' }, { status: 500 });
  }
}
