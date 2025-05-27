import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { query } from '../db/db.js'; // Adjust path as needed

export default async function HomePage() {
  // Await cookies() to get the cookie store
  const cookieStore = await cookies();
  const userAddress = cookieStore.get('userAddress')?.value;

  if (!userAddress) {
    redirect('/login');
  }

  // Fetch user info from the database
  const [user] = await query(
    'SELECT name, address FROM users WHERE address = ?',
    [userAddress]
  );

  // Fix: check for !user (singular), not !users
  if (!user) {
    redirect('/login');
  }

  return (
    <main className="min-h-screen flex flex-col bg-[#eceadd]">
      {/* Top bar with user info */}
      <div className="w-full flex justify-end items-center px-8 py-4">
        <div className="text-right">
          <div className="text-s text-gray-600 font-mono">User Name: {user.name}</div>
          <div className="text-s text-gray-600 font-mono">Wallet Address: {user.address}</div>
        </div>
      </div>
      {/* Main content */}
      <div className="flex-1 flex flex-col items-center justify-center">
        <h1 className="text-4xl font-bold mb-4 text-black">
          Welcome to Your Dashboard!
        </h1>
        <p className="mb-8 text-lg text-gray-700">
          You have successfully registered and logged in.
        </p>
      </div>
    </main>
  );
}
