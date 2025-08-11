import { query } from '../../../db/db.js';
import { NextResponse } from 'next/server';

// This function handles POST requests to invite a new owner to a multisig wallet
export async function POST(request) {
    const { email, walletId, userId } = await request.json();
    
    // Validation
    if (!email?.trim() || !walletId || !userId) {
        return NextResponse.json({ error: 'Email, wallet ID, and user ID are required' }, { status: 400 });
    }

    // Validation 1: Prevent inviting yourself
    try {
        const [currentUser] = await query('SELECT email FROM users WHERE userID = ?', [userId]);
        if (currentUser && currentUser.email === email) {
            return NextResponse.json({ error: 'You cannot invite yourself.' }, { status: 400 });
        }
    } catch (error) {
        return NextResponse.json({ error: 'Error validating user.' }, { status: 500 });
    }

    // Validation 2: Prevent duplicate invitations
    try {
        const existing = await query(
            'SELECT * FROM invitations WHERE email = ? AND walletID = ?',
            [email, walletId]
        );
        if (existing && existing.length > 0) {
            return NextResponse.json({ error: 'This user has already been invited to this wallet.' }, { status: 400 });
        }
    } catch (error) {
        return NextResponse.json({ error: 'Error checking existing invitations.' }, { status: 500 });
    }

    //default values
    const publicKey = Math.floor(Math.random() * 1000000).toString(); // Generate 6-digit random number
    const status = 'pending';
    const inviteeID = ''; // Generate 6-digit random number for invitee ID

    try {
        // Insert invitation into the database
        await query(
            'INSERT INTO invitations (email, walletID, ownerID, status, publicKey, inviteeID) VALUES (?, ?, ?, ?, ?, ?)',
            [email, walletId, userId, status, publicKey, inviteeID]
        );

        return NextResponse.json({ success: 'Invitation sent successfully!' });
    } catch (error) {
        console.error('Error sending invitation:', error);
        return NextResponse.json({ error: 'Failed to send invitation' }, { status: 500 });
    }
}