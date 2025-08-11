import { query } from '../../../db/db.js';
import { NextResponse } from 'next/server';

const { Wallet } = require("@kaiachain/ethers-ext")

// This function handles POST requests to create a new multisig wallet
export async function POST(request) {
    const {name, userID} = await request.json();
    console.log('Received name:', name);
    console.log('Received userID:', userID);

    // Default values for multisig account
    // const address = '';
    const threshold = 0;
    const status = 'draft';

    // //Creation of multisig address
    const privateKey = Wallet.createRandom().privateKey;
    const wallet = new Wallet(privateKey);
    const publicaddress = wallet.address;

    // Validation
    if (!name?.trim()) {
        return NextResponse.json({ error: 'Name is required' }, { status: 400 });
    }

    try {
        // Insert new multisig account (accountID will auto-increment)
        await query('INSERT INTO mswallet (name, address, threshold, userID, status, privateKey) VALUES (?,?,?,?,?,?) ', [name, publicaddress, threshold, userID, status, privateKey]);

        
        //set cookie with multisig account address
        const response = NextResponse.json({ success: 'Multisig account created successfully!' });
        response.cookies.set('MSaddress', publicaddress, {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 24 * 7, // 1 week
        });
        return response

    } catch (error) {
        console.error('Multisig creation error:', error);
        return NextResponse.json({ error: 'Multisig creation failed' }, { status: 500 });
    }   

}