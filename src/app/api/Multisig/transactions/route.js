import { NextResponse } from 'next/server';
import { query } from '../../../db/db.js';

// GET: List all multisig transactions for all wallets the user is an owner or invitee of
export async function GET(request) {
  try {
    // Get user address from cookie
    const cookieStore = cookies();
    const userAddress = cookieStore.get('userAddress')?.value;
    if (!userAddress) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }
    // Get userID
    const [user] = await query('SELECT userID FROM users WHERE address = ?', [userAddress]);
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }
    // Find all walletIDs where user is creator or accepted invitee
    const walletRows = await query(`
      SELECT walletID FROM mswallet WHERE userID = ?
      UNION
      SELECT walletID FROM invitations WHERE inviteeID = ? AND status = 'accepted'
    `, [user.userID, user.userID]);
    const walletIDs = walletRows.map(row => row.walletID);
    if (walletIDs.length === 0) {
      return NextResponse.json([]);
    }
    // Get all transactions for these wallets
    const placeholders = walletIDs.map(() => '?').join(',');
    const txRows = await query(
      `SELECT t.*, 
        (SELECT COUNT(*) FROM multisig_signatures s WHERE s.transactionID = t.id) as signatures_count
      FROM multisig_transactions t WHERE t.walletID IN (${placeholders}) ORDER BY t.created_at DESC`,
      walletIDs
    );
    // For each transaction, get the list of signerUserIDs
    for (const tx of txRows) {
      const signers = await query(
        `SELECT signerUserID FROM multisig_signatures WHERE transactionID = ?`,
        [tx.id]
      );
      tx.signers = signers.map(row => row.signerUserID);
    }
    return NextResponse.json(txRows);
  } catch (err) {
    return NextResponse.json({ error: err.message || 'Failed to fetch multisig transactions' }, { status: 500 });
  }
}
