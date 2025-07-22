"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import AddressForm from "../../../components/addressForm.jsx";
import { useGlobal } from '../../context/GlobalContext';

interface UserData {
  user: {
    name?: string;
    email?: string;
    profileImage?: string;
  };
  address: string;
  derivedAddress?: string;
}

export default function CreateAddress() {
  const router = useRouter();
  const { user, isConnected } = useGlobal();
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is authenticated via Web3Auth
    if (!isConnected && !user) {
      // Check localStorage for persisted session
      const storedUser = localStorage.getItem('web3auth_user');
      
      if (!storedUser) {
        router.push('/login');
        return;
      }

      try {
        const parsedUser = JSON.parse(storedUser);
        setUserData(parsedUser);
      } catch (error) {
        console.error('Error parsing user data:', error);
        router.push('/login');
      }
    } else if (user && isConnected) {
      // Use current session data
      const storedUser = localStorage.getItem('web3auth_user');
      if (storedUser) {
        try {
          const parsedUser = JSON.parse(storedUser);
          setUserData(parsedUser);
        } catch (error) {
          console.error('Error parsing user data:', error);
        }
      }
    }
    
    setLoading(false);
  }, [user, isConnected, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-black via-[#23272f] to-[#23272f]">
        <div className="text-xl text-white">Loading...</div>
      </div>
    );
  }

  if (!userData && !user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-[#23272f] to-[#23272f] text-[var(--foreground)] flex flex-col font-sans">
      <main className="flex flex-col items-center mt-20 w-full max-w-6xl mx-auto px-4">
        <div className="w-full max-w-2xl bg-[var(--card-bg)] rounded-3xl shadow-xl p-10 flex flex-col items-center border border-[var(--card-border)]">
          <h1 className="text-3xl md:text-4xl font-bold mb-8 text-center bg-gradient-to-r from-[var(--accent)] to-[var(--accent2)] bg-clip-text text-transparent">
            Add Address Here
          </h1>
          <div className="w-full flex flex-col items-center">
            <AddressForm />
          </div>
        </div>
      </main>
    </div>
  );
}
