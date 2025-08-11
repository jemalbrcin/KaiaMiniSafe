import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { query } from "../../db/db.js";

export async function GET() {
    const cookieStore = await cookies();
    const userAddress = cookieStore.get('userAddress')?.value;
    console.log('userAddress:', userAddress);

    const [user] = await query('SELECT * FROM users WHERE address = ?', [userAddress]); 
    console.log('user', user);

    return NextResponse.json(user, { status: 200 });
    
}