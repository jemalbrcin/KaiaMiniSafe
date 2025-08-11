import { query } from "../../../../db/db.js";
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

export async function GET(request, { params }) {
    try{
        const walletID = await params.id;

        if (!walletID) {
            return NextResponse.json(
                { error: 'Missing wallet ID' },
                { status: 400 }
            );
        }

        const [ownerID] = await query(`SELECT userID FROM mswallet WHERE walletID = ?`, [walletID]);
        console.log('Owner ID:', ownerID);

        const [ownerDetails] = await query(`SELECT * FROM users WHERE userID = ?`, [ownerID.userID]);
        console.log('Owner Details:', ownerDetails);

        if(!ownerID) {
            return NextResponse.json(
                { error: 'Owner not found' },
                { status: 404 }
            );
        }

        if (ownerDetails.length === 0) {
            return NextResponse.json(
                { error: 'No owner details found' },
                { status: 404 }
            );
        }

        return NextResponse.json({
            name: ownerDetails.name,
            address: ownerDetails.address,
            email: ownerDetails.email,
        });

    } catch (error) {
        console.error('Error fetching owner details:', error);
        return NextResponse.json(
            { error: 'Failed to fetch owner details' },
            { status: 500 }
        );
    }
}