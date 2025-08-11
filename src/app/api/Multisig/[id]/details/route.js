import { query } from "../../../../db/db.js";
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

export async function GET(request, { params }) {
    try {
        const walletID = params.id;
        const cookieStore = await cookies();
        const userAddress = cookieStore.get('userAddress')?.value;

        if (!walletID || !userAddress) {
            return NextResponse.json(
                { error: 'Missing required parameters' },
                { status: 400 }
            );
        }

       const [safeDetails] = await query(` SELECT * FROM mswallet WHERE walletID = ?`, [walletID]);
       const [NoOfOwners] = await query('SELECT COUNT(*) as value FROM invitations WHERE walletID = ? AND status = ?', [walletID, 'accepted']);
       console.log('NoOfOwners:', NoOfOwners.value);
        

        if (!safeDetails) {
            return NextResponse.json(
                { error: 'Safe account not found' },
                { status: 404 }
            );
        }


        return NextResponse.json({
            name: safeDetails.name,
            address: safeDetails.address,
            threshold: safeDetails.threshold,
            totalOwners: NoOfOwners.value + 1, // +1 for the creator
        });

        
    } catch (error) {
        console.error('Error fetching safe details:', error);
        return NextResponse.json(
            { error: 'Failed to fetch safe details' },
            { status: 500 }
        );
    }
}