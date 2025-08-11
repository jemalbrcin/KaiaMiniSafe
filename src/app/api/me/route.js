import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getUserByAddress } from "../../db/db.js";

export async function GET() {
  try {
    // Get user address from cookie (set at login/registration)
    const cookieStore = await cookies();
    const userAddressCookie = cookieStore.get('userAddress');
    if (!userAddressCookie?.value) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }
    // Look up user by address
    const user = await getUserByAddress(userAddressCookie.value);
    console.log('User address from cookie:', userAddressCookie.value);
    console.log('User fetched from address:', user);
    if (!user || !user.address || !user.privateKey) {
      console.warn('User not found or missing keys:', user);
      return NextResponse.json({ error: 'User not found or missing keys' }, { status: 404 });
    }
    // Return userID as well for frontend eligibility checks
    return NextResponse.json({ userID: user.userID, address: user.address, privateKey: user.privateKey });
  } catch (err) {
    return NextResponse.json({ error: err.message || 'Failed to get user info' }, { status: 500 });
  }
}
