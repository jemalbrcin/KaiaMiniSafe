import { NextResponse } from 'next/server';
import { query } from '../db/db.js'; // adjust path if needed

export async function POST(request) {
  const { name, email, address } = await request.json();

  if (!name?.trim() || !email?.trim() || !address?.trim()) {
    return NextResponse.json({ error: 'All fields are required' }, { status: 400 });
  }

  try {
    const existingEmail = await query('SELECT userID FROM users WHERE email = ?', [email]);
    if (existingEmail.length > 0) {
      return NextResponse.json({ error: 'Email already registered' }, { status: 400 });
    }

    const existingAddress = await query('SELECT userID FROM users WHERE address = ?', [address]);
    if (existingAddress.length > 0) {
      return NextResponse.json({ error: 'Address already registered' }, { status: 400 });
    }

    await query('INSERT INTO users (name, email, address) VALUES (?, ?, ?)', [name, email, address]);
    return NextResponse.json({ success: 'Registration successful!' });
  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json({ error: 'Registration failed' }, { status: 500 });
  }
}
