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
      router.push('/dashboard');
    } catch (error) {
      console.error("Error connecting:", error);
      setError(error instanceof Error ? error.message : "Failed to connect");
    }
  };

 
  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-[#23272f] to-[#23272f] text-[var(--foreground)] flex flex-col font-sans">
      <main className="flex flex-col items-center justify-start min-h-screen w-full max-w-6xl mx-auto px-4 pt-65">
        <div
          className="w-full max-w-md rounded-3xl p-10 flex flex-col items-center border border-[var(--card-border)]"
          style={{
            background: "linear-gradient(135deg, #232a36 60%, #181c24 100%)",
            boxShadow: "0 8px 32px 0 rgba(59,130,246,0.18), 0 1.5px 8px 0 rgba(0,0,0,0.18)",
            transform: "perspective(900px) rotateX(4deg)",
          }}
        >
          <p className="text-3xl font-extrabold mb-2 text-center text-white drop-shadow-lg">
            Sign In
          </p>
          <p className="text-sm mb-8 text-center text-[var(--muted)]">
            Your Web3Auth wallet with one click
          </p>

          {error && (
            <div className="w-full mb-4 p-3 bg-red-900/60 border border-red-400 text-red-200 rounded">
              {error}
            </div>
          )}

          {/* Google Sign In Button - Main Action */}
          <button
            onClick={handleWeb3AuthLogin}
            disabled={isConnecting || !isInitialized}
            className="w-full flex items-center justify-center gap-2 rounded-lg px-4 py-3 mb-6
              bg-blue-600 text-white font-bold text-lg shadow-lg transition-all duration-200
              hover:bg-blue-700 hover:shadow-2xl hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-400
              disabled:opacity-60"
            style={{
              boxShadow: "0 4px 16px 0 rgba(59,130,246,0.18)",
            }}
          >
            <FaGoogle className="text-white" />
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