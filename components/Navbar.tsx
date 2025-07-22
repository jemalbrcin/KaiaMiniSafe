"use client";

import Link from "next/link";
import Image from "next/image";
import { useGlobal } from "../src/context/GlobalContext";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function Navbar() {
  const { user, isConnected, disconnect } = useGlobal();
  const router = useRouter();

  // Try to get wallet address from user context, then localStorage
  let walletAddress: string | null = null;
  if (user && (user.address || user.derivedAddress)) {
    walletAddress = user.address || user.derivedAddress;
  } else {
    if (typeof window !== 'undefined') {
      const storedUser = localStorage.getItem('web3auth_user');
      if (storedUser) {
        try {
          const parsed = JSON.parse(storedUser);
          walletAddress = parsed.address || parsed.derivedAddress || null;
        } catch {
          walletAddress = null;
        }
      }
    }
  }

  const handleDisconnect = async () => {
    try {
      await disconnect();
      router.push('/');
    } catch (error) {
      console.error("Error disconnecting:", error);
    }
  };

  return (
    <nav className="w-full bg-[var(--navbar)] py-4 px-8 flex items-center justify-between shadow border-b-4 border-[var(--accent)]">
      {/* Logo and Brand */}
      <Link href="/" className="flex items-center gap-4 text-[var(--accent)]">
        <Image
          src="/KaiaLogo.jpg"
          alt="Kaia logo"
          width={200}
          height={200}
          className="rounded-full"
        />
      </Link>

      {/* Connection Status - Only show when connected */}
      <div className="flex items-center gap-4">
        {isConnected && user ? (
          <div className="flex flex-col items-end">
            <span className="text-sm text-[var(--foreground)]">
              User Name: {user.name || user.email?.split('@')[0] || 'User'}
            </span>
            <span className="text-sm text-[var(--foreground)]">
              Wallet Address: {walletAddress || 'N/A'}
            </span>
          </div>
        ) : null}
      </div>
    </nav>
  );
}
