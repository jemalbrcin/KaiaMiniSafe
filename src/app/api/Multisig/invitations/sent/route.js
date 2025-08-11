import { query } from "../../../../db/db.js";
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

// This function handles GET requests to fetch sent invitations for the authenticated user
export async function GET() {
    try {
        const cookieStore = await cookies();
        const userAddress = cookieStore.get('userAddress');

        if (!userAddress) {
            return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
        }

        const sentInvitations = await query(`
            SELECT i.*, w.name as walletName, w.address as walletAddress
            FROM invitations i
            JOIN mswallet w ON i.walletID = w.walletID
            WHERE i.ownerID = (
                SELECT userID FROM users WHERE address = ?
            )
            ORDER BY i.invitationID DESC
        `, [userAddress.value]);

        return NextResponse.json(sentInvitations);

    } catch (error) {
        console.error('Error fetching sent invitations:', error);
        return NextResponse.json({ error: 'Failed to fetch sent invitations' }, { status: 500 });
    }
}