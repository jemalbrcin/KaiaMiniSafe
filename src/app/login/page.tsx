"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FaGoogle } from "react-icons/fa";
import { useGlobal } from "../../context/GlobalContext";

export default function Login() {
  const router = useRouter();
  const { connect, isConnecting, isInitialized } = useGlobal();
  const [error, setError] = useState("");

  const handleWeb3AuthLogin = async () => {
    try {
      setError("");
      await connect();
      
      // Navigate to homepage after successful login
      router.push('/dashboard');
      
    } catch (error) {
      console.error("Error connecting:", error);
      setError(error instanceof Error ? error.message : "Failed to connect");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-[#23272f] to-[#23272f] text-[var(--foreground)] text-[var(--foreground)] flex flex-col font-sans">
      <main className="flex flex-col items-center justify-center min-h-screen w-full max-w-6xl mx-auto px-4">
        <div className="w-full max-w-md bg-[var(--card-bg)] rounded-3xl shadow-xl p-10 flex flex-col items-center border border-[var(--card-border)]">
          <p className="text-2xl font-bold mb-2 text-white text-center text-transparent">
            Sign In
          </p>
          <br></br>
          <p className="text-sm mb-6 text-center text-[var(--muted)]">
            Your Web3Auth wallet with one click
          </p>

          {error && (
            <div className="w-full mb-4 p-3 bg-red-900/60 border border-red-400 text-red-200 rounded">
              {error}
            </div>
          )}        {/* Google Sign In Button - Main Action */}
          <button 
            onClick={handleWeb3AuthLogin}
            disabled={isConnecting || !isInitialized}
            className="w-full flex items-center justify-center gap-2 border border-[var(--accent)] rounded-lg px-4 py-2 mb-6 bg-white text-[var(--background)] hover:bg-black hover:text-white transition-colors disabled:opacity-50 font-bold"
          >
            <FaGoogle className="text-red-400" />
            {!isInitialized ? 'Initializing...' : 
             isConnecting ? 'Connecting...' : 
             'Continue with Google'}
          </button>
          <p className="text-xs text-center mt-2 text-[var(--muted)]">
            Self-custody via Web3auth
          </p>
        </div>
      </main>
    </div>
  );
}