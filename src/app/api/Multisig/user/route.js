// /api/Multisig/user.js (example)
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { query } from "../../../db/db.js";

// This function handles GET requests to fetch all multisig wallets for the authenticated user
export async function GET() {
  const cookieStore = await cookies();
  const userAddress = cookieStore.get('userAddress')?.value;
  console.log('userAddress:', userAddress);
  const [user] = await query('SELECT * FROM users WHERE address =?', [userAddress]);
  console.log('user', user);
  const safes = await query('SELECT * FROM mswallet WHERE userID = ?', [user.userID]);
  console.log('safes:', safes);
  return NextResponse.json(safes, { status: 200 });
}