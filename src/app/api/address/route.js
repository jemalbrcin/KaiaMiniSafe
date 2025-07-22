import { query } from "../../db/db.js";
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function POST(request) {
  const { name, address } = await request.json();
  const cookieStore = await cookies();
  const ownerAddress = cookieStore.get('userAddress')?.value;

  if (!name?.trim() || !address?.trim()) {
    return NextResponse.json({ error: 'All fields are required' }, { status: 400 });
  }

  try {
    // Check if the name and address exist together in users table
    const user = await query(
      'SELECT * FROM users WHERE name = ? AND address = ?',
      [name, address]
    );
    if (!user || user.length === 0) {
      return NextResponse.json({ error: 'Name and address do not match any user.' }, { status: 400 });
    }

    // Get userID of the logged-in user (the one adding to address_book)
    const owner = await query(
      'SELECT userID FROM users WHERE address = ?',
      [ownerAddress]
    );
    if (!owner || owner.length === 0) {
      return NextResponse.json({ error: 'Could not find your userID.' }, { status: 400 });
    }
    const userID = owner[0].userID;

    // Add to address_book (if not already added)
    await query(
      'INSERT INTO address_book (name, userID, address) VALUES (?, ?, ?)',
      [name, userID, address]
    );
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Error adding address in the address book.' }, { status: 500 });
  }
}

export async function GET(request) {
  // Support both cookie-based and query param userID (for SSR/CSR flexibility)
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
    // Get userID for the logged-in user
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
        'SELECT addressID, name, address FROM address_book WHERE userID = ?',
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
  const { addressID } = await request.json();
  if (!ownerAddress || !addressID) {
    return NextResponse.json({ error: 'Missing data' }, { status: 400 });
  }
  try {
    // Get userID for the logged-in user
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
      'DELETE FROM address_book WHERE addressID = ? AND userID = ?',
      [addressID, userID]
    );
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete address' }, { status: 500 });
  }
}