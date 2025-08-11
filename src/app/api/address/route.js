import { query } from "../../db/db.js";
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function POST(request) {
  const { email } = await request.json();
  const cookieStore = await cookies();
  const ownerAddress = cookieStore.get('userAddress')?.value;

  if (!email?.trim()) {
    return NextResponse.json({ error: 'Email is required' }, { status: 400 });
  }

  try {
    // Find the user by email
    const user = await query(
      'SELECT name, address, email FROM users WHERE email = ?',
      [email]
    );
    if (!user || user.length === 0) {
      return NextResponse.json({ error: 'No user found with that email.' }, { status: 400 });
    }
    const { name, address } = user[0];

    // Get userID of the logged-in user (the one adding to addressbook)
    const owner = await query(
      'SELECT userID FROM users WHERE address = ?',
      [ownerAddress]
    );
    if (!owner || owner.length === 0) {
      return NextResponse.json({ error: 'Could not find your userID.' }, { status: 400 });
    }
    const userID = owner[0].userID;

    // Validation: Check if this address is already in the addressbook for this user
    const existing = await query(
      'SELECT addressBookID FROM addressbook WHERE userID = ? AND address = ?',
      [userID, address]
    );
    if (existing && existing.length > 0) {
      return NextResponse.json({ error: 'This address is already in your address book.' }, { status: 400 });
    }

    // Add to addressbook (if not already added)
    await query(
      'INSERT INTO addressbook (name, userID, address, email) VALUES (?, ?, ?, ?)',
      [name, userID, address, email]
    );
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Error adding address in the address book.' }, { status: 500 });
  }
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const userIDParam = searchParams.get('userID');
  let userID = null;
  if (userIDParam) {
    userID = userIDParam;
  } else {
    const cookieStore = await cookies();
    const ownerAddress = cookieStore.get('userAddress')?.value;
    if (!ownerAddress) {
      return NextResponse.json({ addresses: [] });
    }
    const owner = await query(
      'SELECT userID FROM users WHERE address = ?',
      [ownerAddress]
    );
    userID = owner && owner.length > 0 ? owner[0].userID : null;
  }
  let addresses = [];
  try {
    if (userID) {
      addresses = await query(
        'SELECT addressBookID AS addressID, name, address, email FROM addressbook WHERE userID = ?',
        [userID]
      );
    }
    return NextResponse.json({ addresses });
  } catch (error) {
    return NextResponse.json({ addresses: [] });
  }
}

export async function DELETE(request) {
  const cookieStore = await cookies();
  const ownerAddress = cookieStore.get('userAddress')?.value;
  const { addressBookID } = await request.json();
  if (!ownerAddress || !addressBookID) {
    return NextResponse.json({ error: 'Missing data' }, { status: 400 });
  }
  try {
    const owner = await query(
      'SELECT userID FROM users WHERE address = ?',
      [ownerAddress]
    );
    const userID = owner && owner.length > 0 ? owner[0].userID : null;
    if (!userID) {
      return NextResponse.json({ error: 'User not found' }, { status: 400 });
    }
    // Delete the address only if it belongs to this user
    await query(
      'DELETE FROM addressbook WHERE addressBookID = ? AND userID = ?',
      [addressBookID, userID]
    );
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete address' }, { status: 500 });
  }
}