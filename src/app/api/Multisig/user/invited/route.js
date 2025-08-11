import { query } from "../../../../db/db.js";
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

// This function handles GET requests to fetch multisig wallets where the user has been invited
export async function GET() {
    try {
        const cookieStore = await cookies();
        const userAddress = cookieStore.get('userAddress')?.value;

        if (!userAddress) {
            return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
        }

        // Fetch all safes where the user has an accepted invitation
        const invitedSafes = await query(`
            SELECT DISTINCT m.* 
            FROM mswallet m 
            JOIN invitations i ON m.walletID = i.walletID 
            JOIN users u ON i.inviteeID = u.userID 
            WHERE u.address = ? AND i.status = 'accepted'
        `, [userAddress]);

        return NextResponse.json(invitedSafes);

    } catch (error) {
        console.error('Error fetching invited safes:', error);
        return NextResponse.json(
            { error: 'Failed to fetch invited safes' }, 
            { status: 500 }
        );
    }
}