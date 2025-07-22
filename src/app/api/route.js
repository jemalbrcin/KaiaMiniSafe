import { query } from "../db/db.js";
import { NextResponse } from 'next/server';

export async function POST(request) {
  const { name, email, address, derivedAddress, derivedKey } = await request.json();

  // Helper function to create response with cookie
  const createResponseWithCookie = (data, status = 200) => {
    const response = NextResponse.json(data, { status });
    response.cookies.set('userAddress', address, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7, // 1 week
    });
    return response;
  };

  // Validation
  if (!name?.trim() || !email?.trim() || !address?.trim()) {
    return createResponseWithCookie({ error: 'All fields are required' }, 400);
  }

  try {
    // Check existing users
    const existingEmail = await query('SELECT userID FROM users WHERE email = ?', [email]);
    
    if (existingEmail.length > 0) {
      return createResponseWithCookie({ error: 'Email already registered' }, 400);
    }

    const existingAddress = await query('SELECT userID FROM users WHERE address = ?', [address]);

    if (existingAddress.length > 0) {
      return createResponseWithCookie({ error: 'Address already registered' }, 400);
    }

    await query('INSERT INTO users (name, email, address, publicKey, privateKey) VALUES (?, ?, ?, ?, ?)', 
      [name, email, address, derivedAddress, derivedKey]);

    console.log('Setting cookie with address:', address);
    return createResponseWithCookie({ success: 'Registration successful!' });

  } catch (error) {
    console.error('Registration error:', error);
    return createResponseWithCookie({ error: 'Registration failed' }, 500);
  }
}