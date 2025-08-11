"use client";

import Image from "next/image";
import Link from "next/link";

export default function Home() {
  return (
     <div className="min-h-screen bg-gradient-to-br from-black via-[#23272f] to-[#23272f] text-[var(--foreground)] flex flex-col font-sans">
      {/* Main Content */}
      <main className="flex flex-col items-center mt-20 w-full max-w-6xl mx-auto px-4">
        <div className="w-full max-w-3xl bg-[var(--card-bg)] rounded-3xl  p-10 flex flex-col items-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-8 text-center bg-gradient-to-r from-[var(--accent)] to-[var(--accent2)] bg-clip-text text-transparent">
            Welcome to Kaia Safe
          </h1>
          <div className="relative w-full max-w-2xl h-[320px] bg-gradient-to-br from-black via-[#23272f] to-[#23272f] rounded-2xl flex items-center justify-center px-4 mb-8 border border-[var(--card-border)] shadow-lg">
            {/* Left Arrow */}
            <button className="slider-arrow absolute left-4 top-1/2 -translate-y-1/2 text-[var(--accent)] hover:text-[var(--accent2)] text-3xl transition-colors duration-200 bg-transparent border-none outline-none">
              &lt;
            </button>
            {/* Featured Image */}
            <div className="flex flex-col items-center w-[420px] h-[260px]">
              <Image
                src="/slider1.jpg"
                alt="Slider Image 1"
                width={420}
                height={260}
                className="w-full h-full object-cover rounded-lg shadow-md"
                priority
              />
            </div>
            {/* Right Arrow */}
            <button className="slider-arrow absolute right-4 top-1/2 -translate-y-1/2 text-[var(--accent)] hover:text-[var(--accent2)] text-3xl transition-colors duration-200 bg-transparent border-none outline-none">
              &gt;
            </button>
          </div>
          {/* Info Section */}
          <div className="text-center max-w-xl">
            <p className="text-lg text-[var(--foreground)] mb-4">
              Secure your digital assets with Web3Auth on the Klaytn blockchain. 
              Connect your Google account and start managing your wallet today.
            </p>
            <p className="text-sm text-[var(--muted)] mb-2">
              Click "Connect Wallet" in the navigation bar to get started.
            </p>
          </div>
          {/* Get Started Button */}
          <Link href="/login" passHref>
            <button
              className="get-started-btn mt-10 bg-blue-600 text-white rounded-lg px-6 py-3 font-bold text-lg shadow-md transition-all duration-200
                hover:bg-blue-700 hover:text-white hover:shadow-xl hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-400"
              style={{
                boxShadow: "0 4px 16px 0 rgba(59,130,246,0.15)",
              }}
            >
              Get Started
            </button>
          </Link>
        </div>
      </main>
    </div>
  );
}
