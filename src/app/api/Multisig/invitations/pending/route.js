import { query } from "../../../../db/db.js";
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function GET() {
    try {
        const cookieStore = await cookies();
        const userAddress = cookieStore.get('userAddress')?.value;
        
        if (!userAddress) {
            return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
        }

        // First get the user's email
        const userResult = await query('SELECT email FROM users WHERE address = ?', [userAddress]);
        
        if (!userResult || userResult.length === 0) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        const userEmail = userResult[0].email; // Extract email from the first result

        // Then fetch invitations using the email
        const invitations = await query(`
            SELECT i.*, w.name as walletName
            FROM invitations i
            LEFT JOIN mswallet w ON i.walletID = w.walletID
            WHERE i.email = ? AND i.status = 'pending'
            ORDER BY i.invitationID DESC
        `, [userEmail]);

        console.log('Fetched invitations:', invitations); // Debug log
        return NextResponse.json(invitations);

    } catch (error) {
        console.error('Error fetching pending invitations:', error);
        return NextResponse.json(
            { error: 'Failed to fetch invitations' }, 
            { status: 500 }
        );
    }
}