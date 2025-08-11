import { query } from '../../../../db/db.js';
import { NextResponse } from 'next/server';

export async function POST(request) {
    const { invitationID } = await request.json();
    console.log('Rejecting invitation with ID:', invitationID);

    // Validation
    if (!invitationID) {
        return NextResponse.json({ error: 'Invitation ID is required' }, { status: 400 });
    }

    const rejectStatus = 'rejected';

    try {
        // Check if invitation exists and is pending
        const [existingInvitation] = await query(
            'SELECT status FROM invitations WHERE invitationID = ?', 
            [invitationID]
        );

        if (!existingInvitation) {
            return NextResponse.json({ error: 'Invitation not found' }, { status: 404 });
        }

        if (existingInvitation.status !== 'pending') {
            return NextResponse.json({ error: 'Invitation has already been processed' }, { status: 400 });
        }

        // Update the invitation status to rejected
        await query(
            'UPDATE invitations SET status = ? WHERE invitationID = ?', 
            [rejectStatus, invitationID]
        );

        return NextResponse.json({ success: 'Invitation rejected successfully!' });

    } catch (error) {
        console.error('Error rejecting invitation:', error);
        return NextResponse.json({ error: 'Failed to reject invitation' }, { status: 500 });
    }
}
