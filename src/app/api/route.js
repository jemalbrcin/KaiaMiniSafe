import { query } from "../db/db.js";
import { NextResponse } from 'next/server';

export async function POST(request) {
  const { name, email, address } = await request.json();

  // Validation
  if (!name?.trim() || !email?.trim() || !address?.trim()) {
    return NextResponse.json({ error: 'All fields are required' }, { status: 400 });
  }

  try {
    // Check existing users
    const existingEmail = await query('SELECT userID FROM users WHERE email = ?', [email]);
    if (existingEmail.length > 0) {
      return NextResponse.json({ error: 'Email already registered' }, { status: 400 });
    }

    const existingAddress = await query('SELECT userID FROM users WHERE address = ?', [address]);
    if (existingAddress.length > 0) {
      return NextResponse.json({ error: 'Address already registered' }, { status: 400 });
    }

  await query('INSERT INTO users (name, email, address) VALUES (?, ?, ?)', [name, email, address]);

    // Set cookie with wallet address
    const response = NextResponse.json({ success: 'Registration successful!' });
    response.cookies.set('userAddress', address, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7, // 1 week
    });
    return response;
  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json({ error: 'Registration failed' }, { status: 500 });
  }
}
