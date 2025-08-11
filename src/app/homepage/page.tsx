"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from "next/image";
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

export default function HomePage() {
  const router = useRouter();
  const { user, isConnected, disconnect } = useGlobal();
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);

  const handleDisconnect = async () => {
    try {
      await disconnect();
      router.push('/');
    } catch (error) {
      console.error("Error disconnecting:", error);
    }
  };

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
      {/* Main Content */}
      <main className="flex flex-col items-center mt-20 w-full max-w-6xl mx-auto px-4">
        <div className="w-full max-w-3xl bg-[var(--card-bg)] rounded-3xl shadow-xl p-10 flex flex-col items-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-8 text-center bg-gradient-to-r from-[var(--accent)] to-[var(--accent2)] bg-clip-text text-transparent">
            Welcome to Kaia Safe!
          </h1>
          <div className="relative w-full max-w-2xl h-[320px] bg-gradient-to-br from-[#232a36] to-[#181c24] rounded-2xl flex items-center justify-center px-4 mb-8 border border-[var(--card-border)] shadow-lg">
            {/* Left Arrow */}
            <button
              className="slider-arrow absolute left-4 top-1/2 -translate-y-1/2 text-3xl transition-all duration-200 bg-blue-600 border-none outline-none shadow-md hover:bg-blue-700 hover:shadow-xl hover:scale-110 text-white"
              style={{
                borderRadius: "50%",
                width: 48,
                height: 48,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              &lt;
            </button>
            {/* Featured Image */}
            <div className="flex flex-col items-center w-[420px] h-[260px]">
              <Image
                src="/slider1.jpg"
                alt="Dashboard Image"
                width={420}
                height={260}
                className="w-full h-full object-cover rounded-lg shadow-md"
                priority
              />
            </div>
            {/* Right Arrow */}
            <button
              className="slider-arrow absolute right-4 top-1/2 -translate-y-1/2 text-3xl transition-all duration-200 bg-blue-600 border-none outline-none shadow-md hover:bg-blue-700 hover:shadow-xl hover:scale-110 text-white"
              style={{
                borderRadius: "50%",
                width: 48,
                height: 48,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              &gt;
            </button>
          </div>
          {/* Info Section */}
          <div className="text-center max-w-xl">
            <p className="text-lg text-[var(--foreground)] mb-4">
              Your Web3 wallet is connected and ready to use on the Kaia blockchain. 
              Enjoy secure and decentralized wallet management with Web3Auth.
            </p>
            <p className="text-sm text-[var(--muted)] mb-2">
              Your wallet is ready for blockchain interactions on the Klaytn network.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
