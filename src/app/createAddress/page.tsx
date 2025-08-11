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
  <AddressForm />
          
  );
}
