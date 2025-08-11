import { query } from "../../../../db/db.js";   
import { NextResponse } from 'next/server';

// This function handles GET requests to fetch invitations for a specific multisig wallet
export async function GET(request, { params }) {
  try {
    const walletID = params.id;
    console.log('Fetching invitations for walletID:', walletID);

    const invitations = await query(
      `SELECT * FROM invitations WHERE walletID = ?`,
      [walletID]
    );

    return NextResponse.json(invitations);
  } catch (error) {
    console.error('Error fetching invitations:', error);
    return NextResponse.json({ error: 'Failed to fetch invitations' }, { status: 500 });
  }
}