import { query } from '../../../../db/db.js';
import { NextResponse } from 'next/server';

export async function POST(request) {
    const {invitationID, publicKey} = await request.json();
    console.log('Accepting invitation with ID:', invitationID, 'and public key:', publicKey);

    // Validation
    if (!invitationID || !publicKey) {
        return NextResponse.json({ error: 'Invitation ID and public key are required' }, { status: 400 });
    }

    //Update Status
    const inviteStatus = 'accepted';
    const msStatus = 'pending';

    try {
        //Find UserID of invitee using publicKey
        const [inviteeID] = await query('SELECT userID FROM users WHERE publicKey = ?', [publicKey]);

        //Fetch walletID and current status using invitationID
        const [wallet] = await query(
            'SELECT w.walletID, w.status FROM invitations i JOIN mswallet w ON i.walletID = w.walletID WHERE i.invitationID = ?', 
            [invitationID]
        );

        // Only update wallet status if it's not already pending
        if (wallet.status !== msStatus) {
            await query('UPDATE mswallet SET status = ? WHERE walletID = ?', [msStatus, wallet.walletID]);
        }

        // Update the invitation status in the database
        await query('UPDATE invitations SET status = ?, publicKey = ?, inviteeID = ? WHERE invitationID = ?', [inviteStatus, publicKey, inviteeID.userID, invitationID]);

        return NextResponse.json({ success: 'Invitation accepted successfully!' });

    } catch (error) {
        console.error('Error accepting invitation:', error);
        return NextResponse.json({ error: 'Failed to accept invitation' }, { status: 500 });
    }
}