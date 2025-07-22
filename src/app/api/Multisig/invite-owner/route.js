import { query } from '../../../db/db.js';
import { NextResponse } from 'next/server';

// This function handles POST requests to invite a new owner to a multisig wallet
export async function POST(request) {
    const { email, walletId, userId } = await request.json();
    
    // Validation
    if (!email?.trim() || !walletId || !userId) {
        return NextResponse.json({ error: 'Email, wallet ID, and user ID are required' }, { status: 400 });
    }

    //default values
    const publicKey = Math.floor(Math.random() * 1000000).toString(); // Generate 6-digit random number
    const status = 'pending';
    const inviteeID = ''; // Generate 6-digit random number for invitee ID

    try {
        // Insert invitation into the database
        await query('INSERT INTO invitations (email, walletID, ownerID, status, publicKey, inviteeID) VALUES (?, ?, ?, ?, ?, ?)', [email, walletId, userId, status, publicKey, inviteeID]);

        return NextResponse.json({ success: 'Invitation sent successfully!' });
    } catch (error) {
        console.error('Error sending invitation:', error);
        return NextResponse.json({ error: 'Failed to send invitation' }, { status: 500 });
    }
}