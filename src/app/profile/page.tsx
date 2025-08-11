"use client";

import { useState, useEffect } from 'react';
import { useGlobal } from '../../context/GlobalContext';
import Image from 'next/image';

const styles = {
  container: {
    padding: "32px 40px 60px 40px",
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column" as const,
  },
  card: {
    background: "#181a20",
    border: "2.5px solid #232a36",
    borderRadius: 16,
    padding: "32px 36px",
    position: "relative" as const,
    overflow: "hidden",
  },
  sectionCard: {
    background: "#181a20",
    border: "2px solid #232a36",
    borderRadius: 14,
    padding: "24px 26px",
    position: "relative" as const,
  },
  heading: {
    fontSize: "2.4rem",
    fontWeight: 700,
    color: "#e5e7eb",
    marginBottom: 4,
  },
  sub: {
    color: "#b0b3b8",
    marginBottom: 28,
    fontSize: "1.1rem",
  },
  label: "font-semibold text-sm tracking-wide text-gray-300 uppercase",
  value: "text-[var(--foreground)] font-medium break-all",
  badge: "px-2.5 py-0.5 rounded bg-blue-600/15 text-blue-400 text-xs font-semibold border border-blue-500/30",
  divider: "h-px bg-gradient-to-r from-transparent via-[#232a36] to-transparent my-6",
};

export default function ProfilePage() {
  // Added safeAccountCount & invitationCount from global (same as /dashboard)
  const { user, isConnected, safeAccountCount, invitationCount } = useGlobal();

  const [showPrivateKey, setShowPrivateKey] = useState(false);
  const [privateKey, setPrivateKey] = useState('');
  const [publicKeyInput, setPublicKeyInput] = useState('');
  const [error, setError] = useState('');
  const [loadingPK, setLoadingPK] = useState(false);

  const [walletBalance, setWalletBalance] = useState<string>('0.00');
  const [balanceLoading, setBalanceLoading] = useState<boolean>(false);
  const [balanceUpdatedAt, setBalanceUpdatedAt] = useState<Date | null>(null);
  const [copied, setCopied] = useState(false);
  const [txCount, setTxCount] = useState<number | null>(null);

  // Derive wallet address
  let walletAddress: string | null = null;
  if (user && (user.address || user.derivedAddress)) {
    walletAddress = user.address || user.derivedAddress;
  } else if (typeof window !== 'undefined') {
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

  const shortAddr = (addr?: string | null) =>
    addr ? addr.slice(0, 8) + "..." + addr.slice(-6) : "N/A";

  const fetchWalletBalance = async (address: string) => {
    try {
      setBalanceLoading(true);
      const Web3 = (await import('web3')).default;
      const web3 = new Web3('https://public-en-kairos.node.kaia.io');
      const balanceWei = await web3.eth.getBalance(address);
      const balanceKlay = web3.utils.fromWei(balanceWei, 'ether');
      const formattedBalance = parseFloat(balanceKlay).toFixed(4);
      setWalletBalance(formattedBalance);
      setBalanceUpdatedAt(new Date());
    } catch {
      setWalletBalance('0.00');
    } finally {
      setBalanceLoading(false);
    }
  };

  useEffect(() => {
    if (walletAddress && isConnected) {
      fetchWalletBalance(walletAddress);
    }
  }, [walletAddress, isConnected]);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  };

  const handleUnlock = async () => {
    try {
      setLoadingPK(true);
      setError('');
      const storedUserData = localStorage.getItem('web3auth_user');
      if (!storedUserData) {
        setError('User data not found. Please reconnect your wallet.');
        return;
      }
      const userData = JSON.parse(storedUserData);
      const wAddr = userData.address || userData.derivedAddress;
      const storedPrivateKey = userData.derivedKey;
      if (!wAddr || !storedPrivateKey) {
        setError('Wallet information not found. Please reconnect your wallet.');
        return;
      }
      if (publicKeyInput.toLowerCase() !== wAddr.toLowerCase()) {
        setError('Wallet address mismatch. Enter the exact address displayed above.');
        return;
      }
      setPrivateKey(storedPrivateKey);
      setShowPrivateKey(true);
    } catch {
      setError('Failed to retrieve private key.');
    } finally {
      setLoadingPK(false);
    }
  };

  useEffect(() => {
    if (walletAddress && isConnected) {
      fetchWalletBalance(walletAddress);
    }
  }, [walletAddress, isConnected]);

  // Fetch transaction count only (lightweight)
   useEffect(() => {
    async function fetchTxCount() {
      if (!isConnected || !user) return;
      try {
        const res = await fetch('/api/transactions/count', { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          setTxCount(typeof data.count === 'number' ? data.count : 0);
        } else {
          setTxCount(0);
        }
      } catch {
        setTxCount(0);
      }
    }
    fetchTxCount();
  }, [isConnected, user]);

  if (!isConnected || !user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-black via-[#23272f] to-[#23272f] flex items-center justify-center">
        <div className="text-center text-gray-300 text-lg">
          Please connect your wallet to view your profile.
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-[#23272f] to-[#23272f] text-[var(--foreground)] font-sans">
      <div style={styles.container}>
        <div style={styles.card} className="animate-[fadeIn_0.4s_ease-out]">
          <div className="pointer-events-none absolute -top-40 -right-40 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl opacity-50" />
            <div className="pointer-events-none absolute -bottom-48 -left-40 w-[30rem] h-[30rem] bg-indigo-500/10 rounded-full blur-3xl opacity-40" />
          <h1 style={styles.heading}>Your Profile</h1>
          <p style={styles.sub}>Manage identity, balance & sensitive keys</p>

          <div className="flex flex-col lg:flex-row gap-10">
            <div className="flex flex-col items-center gap-4 w-full max-w-[220px]">
              <div className="relative group">
                <div className="rounded-full overflow-hidden ring-2 ring-blue-500/40 ring-offset-4 ring-offset-[#181a20] shadow-lg shadow-blue-900/30 transition-transform group-hover:scale-105 w-40 h-40">
                  <Image
                    src={user.profileImage || `https://www.gravatar.com/avatar/${user.email?.toLowerCase().trim()}?d=identicon`}
                    alt="Profile"
                    width={160}
                    height={160}
                    className="object-cover w-full h-full"
                  />
                </div>
                <span className="absolute -bottom-3 left-1/2 -translate-x-1/2 text-xs px-3 py-1 rounded-full bg-blue-600/25 border border-blue-500/30 text-blue-300 font-semibold backdrop-blur">
                  USER
                </span>
              </div>

              <div className="flex flex-col gap-2 w-full">
                <button
                  onClick={() => walletAddress && fetchWalletBalance(walletAddress)}
                  className="w-full text-sm font-semibold px-4 py-2 rounded-md bg-blue-600 hover:bg-blue-500 active:scale-[0.97] transition disabled:opacity-50"
                  disabled={balanceLoading || !walletAddress}
                >
                  {balanceLoading ? "Refreshing..." : "Refresh Balance"}
                </button>
                <button
                  onClick={() => walletAddress && handleCopy(walletAddress)}
                  className="w-full text-sm font-semibold px-4 py-2 rounded-md bg-[#232a36] hover:bg-[#2e3643] active:scale-[0.97] transition border border-[#2a3140]"
                >
                  {copied ? "Copied!" : "Copy Address"}
                </button>
              </div>
            </div>

            <div className="flex-1 space-y-6">
              <div className="grid sm:grid-cols-2 gap-6">
                <InfoBlock label="Name" value={user.name || 'N/A'} />
                <InfoBlock label="Email" value={user.email || 'N/A'} />
                <InfoBlock
                  label="Wallet Address"
                  value={
                    <div className="flex items-center gap-2">
                      <span className="font-mono">{shortAddr(walletAddress)}</span>
                      {walletAddress && (
                        <span
                          className="text-xs text-gray-400 cursor-pointer hover:text-gray-200"
                          onClick={() => handleCopy(walletAddress!)}
                        >
                          {copied ? "Copied" : "Copy"}
                        </span>
                      )}
                    </div>
                  }
                />
                <InfoBlock
                  label="Balance"
                  value={
                    <div className="flex items-center gap-2">
                      {balanceLoading ? (
                        <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <span className="text-blue-400 font-semibold">{walletBalance} KAIA</span>
                      )}
                      <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" title="Live" />
                    </div>
                  }
                />
              </div>

              <div className={styles.divider} />

              <div style={styles.sectionCard}>
                <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  Private Key Access
                  <span className={styles.badge}>Sensitive</span>
                </h2>

                {!showPrivateKey ? (
                  <div className="space-y-5">
                    <p className="text-sm text-gray-300 leading-relaxed">
                      To reveal your private key, confirm ownership by entering the full wallet address.
                      Keep this key secret; exposure can result in loss of funds.
                    </p>
                    <input
                      type="text"
                      value={publicKeyInput}
                      onChange={(e) => setPublicKeyInput(e.target.value)}
                      placeholder="Enter your wallet address"
                      className="w-full px-4 py-2.5 rounded-md bg-[#20252d] border border-[#2d3542] focus:border-blue-500 focus:ring-2 focus:ring-blue-600/40 outline-none font-mono text-sm transition"
                    />
                    {error && <p className="text-red-500 text-sm">{error}</p>}
                    <button
                      onClick={handleUnlock}
                      disabled={loadingPK}
                      className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white rounded-md font-semibold text-sm shadow-lg shadow-blue-900/30 disabled:opacity-50 active:scale-[0.98] transition"
                    >
                      {loadingPK ? 'Unlocking...' : 'Unlock Private Key'}
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <p className="text-sm text-gray-300">Your Private Key:</p>
                    <div className="relative">
                      <div className="p-4 bg-[#20252d] rounded-md border border-blue-600/30 font-mono text-sm break-all text-blue-300">
                        {privateKey}
                      </div>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(privateKey);
                          handleCopy(privateKey);
                        }}
                        className="absolute top-2 right-2 text-xs px-2 py-1 rounded bg-blue-600/30 hover:bg-blue-600/50 text-blue-200"
                      >
                        {copied ? "Copied" : "Copy"}
                      </button>
                    </div>
                    <p className="text-xs text-red-500 font-medium">
                      Never share this key. Anyone with it can control your assets.
                    </p>
                    <div className="flex gap-3">
                      <button
                        onClick={() => {
                          setShowPrivateKey(false);
                          setPrivateKey('');
                          setPublicKeyInput('');
                        }}
                        className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-md text-sm font-semibold active:scale-[0.97] transition"
                      >
                        Hide Key
                      </button>
                      <button
                        onClick={() => window.location.reload()}
                        className="px-4 py-2 bg-[#2a3140] hover:bg-[#333c4c] text-gray-200 rounded-md text-sm font-semibold active:scale-[0.97] transition"
                      >
                        Close & Refresh
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Stats: now using global counts like /dashboard */}
              <div className="grid md:grid-cols-3 gap-4 mt-8">
                <Stat label="Transactions" value={txCount === null ? '...' : txCount} />
                <Stat label="Safes Owned" value={safeAccountCount ?? '—'} />
                <Stat label="Invitations" value={invitationCount ?? '—'} />
              </div>
            </div>
          </div>
        </div>
        <footer className="mt-10 text-center text-xs text-gray-500">
          Profile last updated {balanceUpdatedAt ? balanceUpdatedAt.toLocaleTimeString() : '—'}
        </footer>
      </div>
      <style>
        {`
          @keyframes fadeIn {
            from { opacity:0; transform: translateY(24px);}
            to { opacity:1; transform: translateY(0);}
          }
        `}
      </style>
    </div>
  );
}

function InfoBlock({ label, value }: { label: string; value: any }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-xs font-semibold tracking-wider text-gray-400 uppercase">{label}</span>
      <div className="text-sm">{value}</div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="p-4 rounded-lg bg-[#181a20] border border-[#232a36] flex flex-col">
      <span className="text-xs font-semibold tracking-wider text-gray-400 uppercase">{label}</span>
      <span className="mt-2 text-lg font-bold text-gray-200">{value}</span>
    </div>

  );
}

