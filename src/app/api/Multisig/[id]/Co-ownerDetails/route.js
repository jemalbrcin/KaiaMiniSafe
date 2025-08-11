import { query } from "../../../../db/db.js";
import { NextResponse } from 'next/server';

export async function GET(request, { params }) {
    try {
        const walletID = params.id;

        if (!walletID) {
            return NextResponse.json(
                { error: 'Missing wallet ID' },
                { status: 400 }
            );
        }

        // Ensure Status is Accepted
        const Istatus = 'accepted';

        // Get all inviteeIDs for this wallet
        const coOwnerRows = await query(
            `SELECT inviteeID FROM invitations WHERE walletID = ? AND status = ?`,
            [walletID, Istatus]
        );

        if (!coOwnerRows || coOwnerRows.length === 0) {
            return NextResponse.json(
                { error: 'No co-owners found' },
                { status: 404 }
            );
        }

        // Extract all inviteeIDs
        const inviteeIDs = coOwnerRows.map(row => row.inviteeID);

        // Fetch all user details for these IDs
        const placeholders = inviteeIDs.map(() => '?').join(',');
        const userRows = await query(
            `SELECT userID, name, address, email FROM users WHERE userID IN (${placeholders})`,
            inviteeIDs
        );

        if (!userRows || userRows.length === 0) {
            return NextResponse.json(
                { error: 'No co-owner details found' },
                { status: 404 }
            );
        }

        return NextResponse.json(userRows);
    } catch (error) {
        console.error('Error fetching co-owner details:', error);
        return NextResponse.json(
            { error: 'Failed to fetch co-owner details' },
            { status: 500 }
        );
    }
}