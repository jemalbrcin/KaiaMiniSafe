"use server";

import { cookies } from 'next/headers';
import { query } from "../src/app/db/db.js";
import { redirect } from 'next/navigation';

/**
 * Registers a new user, sets a session cookie, and redirects to homepage.
 * @param {any} prevState
 * @param {FormData} formData
 * @returns {Promise<{error?: string}>|void}
 */
export async function register(prevState, formData) {
  const rawData = {
    name: formData.get('name'),
    email: formData.get('email'),
    address: formData.get('address')
  };

  // Validation
  if (!rawData.name?.trim() || !rawData.email?.trim() || !rawData.address?.trim()) {
    return { error: 'All fields are required' };
  }

  try {
    // Check for existing email
    const existingEmail = await query(
      'SELECT userID FROM users WHERE email = ?',
      [rawData.email]
    );
    if (existingEmail.length > 0) {
      return { error: 'Email already registered' };
    }

    // Check for existing address
    const existingAddress = await query(
      'SELECT userID FROM users WHERE address = ?',
      [rawData.address]
    );
    if (existingAddress.length > 0) {
      return { error: 'Address already registered' };
    }

    // Insert new user (userID will auto-increment)
    await query(
      'INSERT INTO users (name, email, address) VALUES (?, ?, ?)',
      [rawData.name, rawData.email, rawData.address]
    );

    // Set user session cookie (wallet address as identifier)
    cookies().set('userAddress', rawData.address, {
      secure: true,
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7 // 1 week
    });

  } catch (error) {
    console.error('Registration error:', error);
    return { error: 'Registration failed. Please try again later' };
  }

  // Redirect to homepage
  redirect('/homepage');
}

/**
 * Fetches user info by wallet address (for server-side rendering).
 * @param {string} address
 * @returns {Promise<{name: string, address: string}|null>}
 */
export async function getUserByAddress(address) {
  if (!address) return null;
  try {
    const [user] = await query(
      'SELECT name, address FROM users WHERE address = ?',
      [address]
    );
    return user || null;
  } catch (error) {
    console.error('Fetch user error:', error);
    return null;
  }
}
