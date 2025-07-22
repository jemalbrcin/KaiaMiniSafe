"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from "next/link";
import { useGlobal } from '../../context/GlobalContext';
import AddressList from "../../../components/AddressList.jsx";

interface UserData {
  user: {
    name?: string;
    email?: string;
    profileImage?: string;
  };
  address: string;
  derivedAddress?: string;
  userID?: number; // <-- added userID for backend filtering
}

interface AddressBookEntry {
  addressID: number;
  name: string;
  address: string;
}

export default function AddressBook() {
  const router = useRouter();
  const { user, isConnected } = useGlobal();
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [savedAddresses, setSavedAddresses] = useState<AddressBookEntry[]>([]);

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

  // Fetch saved addresses from the database for the logged-in user
  useEffect(() => {
    const fetchAddresses = async () => {
      if (userData && userData.address) {
        try {
          // Fetch userID for the logged-in user
          let userID = userData.userID;
          if (!userID) {
            // Fetch userID from backend using wallet address
            const resUser = await fetch(`/api/userid?address=${encodeURIComponent(userData.address)}`);
            const userJson = await resUser.json();
            if (userJson.userID) {
              userID = userJson.userID;
              userData.userID = userID; // cache for next render
            } else {
              setSavedAddresses([]);
              return;
            }
          }
          // Fetch addresses for this userID
          const res = await fetch(`/api/address?userID=${userID}`, { method: 'GET' });
          const data = await res.json();
          if (Array.isArray(data.addresses)) {
            setSavedAddresses(data.addresses);
          } else {
            setSavedAddresses([]);
          }
        } catch (error) {
          console.error('Error fetching addresses:', error);
          setSavedAddresses([]);
        }
      }
    };
    fetchAddresses();
  }, [userData]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--background)]">
        <div className="text-xl text-white">Loading...</div>
      </div>
    );
  }

  if (!userData && !user) {
    return null;
  }

  const displayName = userData?.user?.name || 
                     userData?.user?.email?.split('@')[0] || 
                     user?.name || 
                     user?.email?.split('@')[0] || 
                     'User';

  return (
    <main className="min-h-screen flex flex-col bg-gradient-to-br from-black via-[#23272f] to-[#23272f] text-white">
      <div className="flex-1 flex flex-col items-center justify-center py-12">
        <div className="w-full max-w-3xl bg-[#181b20] bg-opacity-90 rounded-2xl shadow-2xl p-10 border border-[var(--accent)]">
          <h1 className="text-5xl font-extrabold mb-8 text-center tracking-tight text-[var(--accent)] drop-shadow-lg">
            Address Book
          </h1>
          <div className="flex justify-center mb-8">
            <Link href="/createAddress">
              <button className="px-8 py-3 bg-black text-white font-bold rounded-xl shadow-lg hover:bg-white hover:text-black transition-colors text-lg">
                Add an Address
              </button>
            </Link>
          </div>
          <div className="w-full">
            {/* Display saved addresses from database using AddressList only */}
            <AddressList initialAddresses={savedAddresses} userAddress={userData?.address} />
          </div>
        </div>
      </div>
    </main>
  );
}
