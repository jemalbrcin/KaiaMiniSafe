import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { query } from '../../db/db.js';

/*
  Problem: Two rows are inserted per value transfer:
    Row A (sender view):  from = SENDER,   to = RECEIVER, transactionType = 'TRANSFER', status = 'EXECUTED' | 'FAILED'
    Row B (receiver view):from = RECEIVER, to = SENDER,   transactionType = 'RECEIVE',  status = 'RECEIVED' | 'FAILED'

  If you query both directions (from_address OR to_address) you will
  always deliver BOTH rows back to the original sender (duplicate logical tx).

  Simple, robust fix:
    Only return rows where the authenticated user is the FROM address.
    For an outgoing payment (TRANSFER) they are the sender.
    For an incoming payment (RECEIVE) the mirrored row has them as FROM (receiver),
    so they still get exactly one row representing that logical transfer.

  Direction mapping:
    TRANSFER  => OUT
    RECEIVE   => IN
*/
export async function GET() {
  try {
    const cookieStore = await cookies();
    const userAddress = cookieStore.get('userAddress')?.value;
    if (!userAddress) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const rows = await query(
      `SELECT t.*,
              u_from.name AS fromName,
              u_to.name   AS toName,
              CASE
                WHEN t.transactionType = 'TRANSFER' THEN 'OUT'
                WHEN t.transactionType = 'RECEIVE'  THEN 'IN'
                ELSE NULL
              END AS direction
       FROM transactions t
       LEFT JOIN kaiasafe.users u_from ON t.from_address = u_from.address
       LEFT JOIN kaiasafe.users u_to   ON t.to_address = u_to.address
       WHERE t.from_address = ?
       ORDER BY t.submissionTime DESC`,
      [userAddress]
    );

    return NextResponse.json(rows, { status: 200 });
  } catch (err) {
    return NextResponse.json(
      { error: err.message || 'Failed to fetch transactions' },
      { status: 500 }
    );
  }
}