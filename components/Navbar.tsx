"use client";
import Link from "next/link";
import Image from "next/image";
import { useGlobal } from "../src/context/GlobalContext";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { FaRegCopy } from "react-icons/fa";


export default function Navbar() {
  const { user, isConnected, disconnect } = useGlobal();
  const router = useRouter();
  const [walletBalance, setWalletBalance] = useState<string>('0.00');
  const [balanceLoading, setBalanceLoading] = useState<boolean>(false);
  const [addressHover, setAddressHover] = useState(false);
  const [disconnectHover, setDisconnectHover] = useState(false);
  const [copied, setCopied] = useState(false);

  // Get wallet address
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

  // Fetch balance
  useEffect(() => {
    const fetchWalletBalance = async (address: string) => {
      try {
        setBalanceLoading(true);
        const Web3 = (await import('web3')).default;
        const web3 = new Web3('https://public-en-kairos.node.kaia.io');
        const balanceWei = await web3.eth.getBalance(address);
        const balanceKlay = web3.utils.fromWei(balanceWei, 'ether');
        setWalletBalance(parseFloat(balanceKlay).toFixed(4));
      } catch {
        setWalletBalance('0.00');
      } finally {
        setBalanceLoading(false);
      }
    };
    if (walletAddress) fetchWalletBalance(walletAddress);
  }, [walletAddress]);

  // Listen for balance refresh events
  useEffect(() => {
    const handleBalanceRefresh = () => {
      if (walletAddress) {
        console.log('🔄 Navbar: Refreshing balance due to transaction');
        const fetchWalletBalance = async (address: string) => {
          try {
            setBalanceLoading(true);
            const Web3 = (await import('web3')).default;
            const web3 = new Web3('https://public-en-kairos.node.kaia.io');
            const balanceWei = await web3.eth.getBalance(address);
            const balanceKlay = web3.utils.fromWei(balanceWei, 'ether');
            setWalletBalance(parseFloat(balanceKlay).toFixed(4));
          } catch {
            setWalletBalance('0.00');
          } finally {
            setBalanceLoading(false);
          }
        };
        fetchWalletBalance(walletAddress);
      }
    };

    // Listen for custom event
    window.addEventListener('refreshBalance', handleBalanceRefresh);
    
    return () => {
      window.removeEventListener('refreshBalance', handleBalanceRefresh);
    };
  }, [walletAddress]);

  // Auto-refresh navbar balance periodically to catch external transactions
  useEffect(() => {
    if (!walletAddress || !isConnected) return;

    const refreshNavbarBalance = async () => {
      try {
        const Web3 = (await import('web3')).default;
        const web3 = new Web3('https://public-en-kairos.node.kaia.io');
        const balanceWei = await web3.eth.getBalance(walletAddress);
        const balanceKlay = web3.utils.fromWei(balanceWei, 'ether');
        const newBalance = parseFloat(balanceKlay).toFixed(4);
        
        // Only update if there's a meaningful change to avoid unnecessary re-renders
        if (Math.abs(parseFloat(newBalance) - parseFloat(walletBalance)) > 0.001) {
          console.log('💰 Navbar: Balance change detected, updating display');
          setWalletBalance(newBalance);
        }
      } catch (error) {
        console.error('Error auto-refreshing navbar balance:', error);
      }
    };

    const interval = setInterval(refreshNavbarBalance, 20000); // Check every 20 seconds

    return () => clearInterval(interval);
  }, [walletAddress, isConnected, walletBalance]);

  const handleDisconnect = async () => {
    try {
      await disconnect();
      router.push('/');
    } catch (error) {
      console.error("Error disconnecting:", error);
    }
  };

  return (
    <nav
      style={{
        width: "100%",
        background: "#232a36",
        padding: "18px 32px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        position: "sticky",
        top: 0,
        zIndex: 50,
      }}
    >
      {/* Logo */}
      <Link href="/" className="flex items-center gap-4" style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <Image
          src="/KaiaLogo.jpg"
          alt="Kaia logo"
          width={160}
          height={160}
          style={{ borderRadius: "50%" }}
        />
      </Link>

      

        {/* Center: Address bubble */}
        <div style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flex: 1,
        }}>
          {walletAddress && (
            <button
              onClick={() => {
                navigator.clipboard.writeText(walletAddress!);
                setCopied(true);
                setTimeout(() => setCopied(false), 1500);
              }}
              onMouseEnter={() => setAddressHover(true)}
              onMouseLeave={() => setAddressHover(false)}
              style={{
                display: "flex",
                alignItems: "center",
                background: addressHover ? "#181A20" : "#181A20",
                color: "#fff",
                borderRadius: 16,
                padding: "8px 18px",
                fontFamily: "monospace",
                fontSize: 15,
                fontWeight: 500,
                margin: "0 auto",
                border: "none",
                cursor: "pointer",
                transition: "background 0.18s, box-shadow 0.18s, transform 0.18s, padding 0.18s",
                outline: "none",
                position: "relative",
                transform: addressHover ? "scale(1.08) translateY(-2px)" : "scale(1)",
                paddingLeft: 18,
                paddingRight: 18,
              }}
            >
              {walletAddress}
              <FaRegCopy style={{
                marginLeft: 10,
                color: "#fff",
                fontSize: 18,
                transition: "color 0.18s",
              }} />
              {(addressHover || copied) && (
                <span style={{
                  position: "absolute",
                  top: "100%",
                  left: "50%",
                  transform: "translateX(-50%)",
                  background: "#232a36",
                  color: "#fff",
                  padding: "4px 12px",
                  borderRadius: 8,
                  fontSize: 13,
                  marginTop: 6,
                  whiteSpace: "nowrap",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.12)",
                  zIndex: 10,
                }}>
                  {copied ? "Copied!" : "Copy Address"}
                </span>
              )}
            </button>
          )}
        </div>

        {/* Right: User info, balance, email, disconnect */}
        <div style={{
          display: "flex",
          alignItems: "center",
          gap: 18,
          minWidth: 0,
        }}>
          {isConnected && user && (
            <>
              <div style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-end",
                marginRight: 8,
                lineHeight: 1.3,
              }}>
                <span style={{ color: "#fff", fontWeight: 600, fontSize: 16 }}>
                  {user.name || user.email?.split('@')[0] || "User"}
                </span>
                <span style={{ color: "#9CA3AF", fontSize: 13, marginTop: 2 }}>
                  {user.email}
                </span>
                <span style={{ color: "#4F8DFD", fontWeight: 600, fontSize: 14, marginTop: 2 }}>
                  {balanceLoading ? "Loading..." : `${walletBalance} KAIA`}
                </span>
              </div>
              <button
                onClick={handleDisconnect}
                onMouseEnter={() => setDisconnectHover(true)}
                onMouseLeave={() => setDisconnectHover(false)}
                style={{
                  background: disconnectHover ? "#b91c1c" : "#e3343a",
                  color: "#fff",
                  border: `1px solid ${disconnectHover ? "#b91c1c" : "#e3343a"}`,
                  borderRadius: 8,
                  padding: "8px 18px",
                  fontWeight: 600,
                  fontSize: 15,
                  cursor: "pointer",
                  marginLeft: 8,
                  transition: "background 0.2s, color 0.2s, border 0.2s, box-shadow 0.18s, transform 0.18s",
                  position: "relative",
                  transform: disconnectHover ? "scale(1.08) translateY(-2px)" : "scale(1)",
                }}
              >
                Disconnect
                {disconnectHover && (
                  <span style={{
                    position: "absolute",
                    top: "100%",
                    left: "50%",
                    transform: "translateX(-50%)",
                    background: "#232a36",
                    color: "#fff",
                    padding: "4px 12px",
                    borderRadius: 8,
                    fontSize: 13,
                    marginTop: 6,
                    whiteSpace: "nowrap",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.12)",
                    zIndex: 10,
                  }}>
                  </span>
                )}
              </button>
            </>
          )}
        </div>

    </nav>
  );
}