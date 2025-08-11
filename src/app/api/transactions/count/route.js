import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { query } from '../../../db/db.js';

// GET /api/transactions/count
// Counts only successful transactions (EXECUTED for outgoing, RECEIVED for incoming).
export async function GET() {
  try {
    const cookieStore = await cookies();
    const userAddress = cookieStore.get('userAddress')?.value;
    if (!userAddress) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const rows = await query(
      `SELECT COUNT(*) AS cnt
         FROM transactions
         WHERE from_address = ?
           AND status IN ('EXECUTED','RECEIVED')`,
      [userAddress]
    );

    return NextResponse.json({ count: rows[0]?.cnt ?? 0 }, { status: 200 });
  } catch (err) {
    return NextResponse.json(
      { error: err.message || 'Failed to fetch count' },
      { status: 500 }
    );
  }
}