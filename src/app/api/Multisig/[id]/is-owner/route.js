import { query } from "../../../../db/db.js";
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

export async function GET(request, { params }) {
    try {
        const walletID = params.id;
        const cookieStore = cookies();
        const userAddress = cookieStore.get('userAddress')?.value;

        if (!walletID || !userAddress) {
            return NextResponse.json({ error: 'Missing required parameters' }, { status: 400 });
        }

        // Get user details and wallet creator in a single query
        const [result] = await query(`
            SELECT COUNT(*) as isCreator 
            FROM mswallet m 
            JOIN users u ON m.userID = u.userID 
            WHERE m.walletID = ? AND u.address = ?
        `, [walletID, userAddress]);

        return NextResponse.json({ isCreator: result.isCreator > 0 });

    } catch (error) {
        console.error('Error validating creator:', error);
        return NextResponse.json({ error: 'Failed to validate creator status' }, { status: 500 });
    }
}