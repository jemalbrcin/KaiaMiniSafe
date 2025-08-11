import { NextResponse } from 'next/server';
import { ethers } from 'ethers';
import { query } from "../../../../db/db.js";

export async function GET(request, { params }) {
    try {
        // Await params before accessing properties
        const { id } = await params;

        // Get the safe address from the database
        const [safeData] = await query(
            'SELECT address FROM mswallet WHERE walletID = ?',
            [id]
        );

        if (!safeData || !safeData.address) {
            return NextResponse.json(
                { error: 'Safe not found' },
                { status: 404 }
            );
        }

        const safeAddress = safeData.address;

        // Connect to Kaia network
        const provider = new ethers.JsonRpcProvider('https://public-en-kairos.node.kaia.io');
        
        // Get balance
        const balanceWei = await provider.getBalance(safeAddress);
        const balanceKaia = ethers.formatEther(balanceWei);

        return NextResponse.json({
            balance: balanceKaia,
            address: safeAddress,
            balanceWei: balanceWei.toString()
        });

    } catch (error) {
        console.error('Error fetching safe balance:', error);
        return NextResponse.json(
            { error: 'Failed to fetch balance' },
            { status: 500 }
        );
    }
}
