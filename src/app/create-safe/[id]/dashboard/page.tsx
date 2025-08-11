"use client";

import { useState, useEffect } from "react";
import MultisigTransactions from "./MultisigTransactions";
import Link from 'next/link';
import { useParams } from 'next/navigation';

interface SafeDetails {
  name: string;
  address: string;
  threshold: number;
  totalOwners: number;
  status: 'draft' | 'pending' | 'Active';
}

const STATUS_COLORS = {
  draft: {
    background: "rgba(234, 179, 8, 0.2)",
    text: "#EAB308"
  },
  pending: {
    background: "rgba(59, 130, 246, 0.2)",
    text: "#3B82F6"
  },
  Active: {
    background: "rgba(34, 197, 94, 0.2)",
    text: "#22C55E"
  }
} as const;

const STATUS_TEXTS = {
  draft: "Draft - Ready to invite owners",
  pending: "Pending - Ready to publish",
  Active: "Active - Ready for transactions"
} as const;

const getStatusColor = (status: SafeDetails['status']) =>
  STATUS_COLORS[status] || STATUS_COLORS.Active;

const getStatusText = (status: SafeDetails['status']): string =>
  STATUS_TEXTS[status] || STATUS_TEXTS.Active;

const SIDEBAR_WIDTH = 220;

const styles: { [key: string]: React.CSSProperties } = {
  appLayout: {
    display: "flex",
    minHeight: "100vh",
    background: "transparent",
  },
  main: {
    flex: 1,
    minHeight: "100vh",
    marginLeft: SIDEBAR_WIDTH,
    boxSizing: "border-box",
    width: "100%",
    overflowX: "auto",
  },
  container: {
    padding: "2vw",
    maxWidth: "1600px",
    margin: "0 auto",
    width: "100%",
    boxSizing: "border-box",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    background: "#181A20",
    padding: "2vw 2vw 1.5vw 2vw",
    borderRadius: "12px",
    border: "3px solid #fff",
    margin: "3vw auto 0 auto",
    maxWidth: "1600px",
    width: "100%",
    boxSizing: "border-box",
    position: "relative",
  },
  safeInfo: {
    color: "#fff",
    flex: 1,
    minWidth: 0,
    marginRight: "2vw",
  },
  safeName: {
    fontSize: "2vw",
    marginBottom: "0.3vw",
    color: "#fff",
    fontWeight: "500",
    lineHeight: 1.1,
    wordBreak: "break-word",
  },
  safeAddress: {
    color: "#9CA3AF",
    fontFamily: "monospace",
    fontSize: "0.85vw",
    letterSpacing: "0.5px",
    marginBottom: "0.7vw",
    wordBreak: "break-all",
  },
  statusBar: {
    display: "flex",
    alignItems: "center",
    gap: "1.5vw",
    marginBottom: 0,
  },
  statusContainer: {
    display: "flex",
    alignItems: "center",
    gap: "0.5vw",
  },
  statusDot: {
    width: "0.5vw",
    height: "0.5vw",
    borderRadius: "50%",
    display: "inline-block",
    minWidth: "8px",
    minHeight: "8px",
  },
  statusText: {
    padding: "0.3vw 0.8vw",
    borderRadius: "20px",
    fontSize: "0.85vw",
    fontWeight: "500",
    background: "#222",
    color: "#22C55E",
    whiteSpace: "nowrap",
  },
  threshold: {
    color: "#fff",
    fontSize: "0.95vw",
    marginLeft: "0.7vw",
    whiteSpace: "nowrap",
  },
  balanceSection: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-end",
    justifyContent: "center",
    minWidth: "180px",
    marginLeft: "2vw",
  },
  balanceLabel: {
    color: "#fff",
    fontSize: "0.95vw",
    marginBottom: "0.3vw",
    textAlign: "right",
  },
  balanceAmount: {
    fontSize: "2vw",
    fontWeight: "400",
    color: "#fff",
    display: "flex",
    alignItems: "baseline",
    textAlign: "right",
  },
  balanceUnit: {
    fontSize: "1vw",
    color: "#9CA3AF",
    marginLeft: "0.3vw",
  },
  newTransactionBtnWrapper: {
    display: "flex",
    justifyContent: "flex-end",
    marginTop: "1vw",
    marginRight: "2vw",
    width: "100%",
  },
  newTransactionBtn: {
    backgroundColor: "#3B82F6",
    color: "white",
    padding: "0.7vw 1vw",
    borderRadius: "12px",
    border: "none",
    cursor: "pointer",
    fontWeight: "500",
    fontSize: "1vw",
    transition: "all 0.2s ease",
    display: "flex",
    alignItems: "center",
    gap: "0.5vw",
    boxShadow: "0 2px 8px 0 rgba(59,130,246,0.15)",
  },
};

const navStyles = {
  nav: {
    width: 220,
    background: "#181A20",
    borderRadius: "12px",
    border: "3px solid #fff",
    boxSizing: "border-box" as const,
    padding: "2vw 1vw",
    display: "flex",
    flexDirection: "column" as const,
    gap: 8,
    minHeight: 200,
    marginTop: 0,
    marginRight: 32,
    boxShadow: "0 2px 8px 0 rgba(59,130,246,0.15)",
  },
  btn: (selected: boolean) => ({
    background: selected ? "#232A36" : "transparent",
    color: "#fff",
    border: "none",
    borderRadius: 8,
    padding: "12px 0",
    fontWeight: 500,
    fontSize: 16,
    marginBottom: 8,
    cursor: "pointer",
    textAlign: "left" as const,
    transition: "background 0.2s",
  }),
};

const cardStyles = {
  card: {
    background: "#181A20",
    borderRadius: "12px",
    border: "3px solid #fff",
    boxSizing: "border-box" as const,
    padding: "2vw 1.5vw",
    minWidth: 320,
    maxWidth: 400,
    marginRight: 24,
    marginBottom: 24,
    color: "#fff",
    boxShadow: "0 2px 8px 0 rgba(59,130,246,0.15)",
    position: "relative" as const,
  },
  circle: {
    position: "absolute" as const,
    left: 20,
    top: 20,
    width: 40,
    height: 40,
    borderRadius: "50%",
    background: "#4F8DFD",
    color: "#fff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: 700,
    fontSize: 20,
  },
  label: {
    position: "absolute" as const,
    right: 20,
    top: 20,
    color: "#fff",
    fontWeight: 600,
    fontSize: 16,
  },
  content: {
    marginTop: 48,
  },
  name: {
    fontWeight: 600,
    fontSize: 20,
    marginBottom: 4,
  },
  email: {
    color: "#9CA3AF",
    fontSize: 15,
    marginBottom: 4,
  },
  address: {
    color: "#9CA3AF",
    fontSize: 13,
    marginBottom: 12,
    wordBreak: "break-all" as const,
  },
  weightLabel: {
    color: "#9CA3AF",
    fontSize: 15,
  },
  weight: {
    fontWeight: 600,
    fontSize: 18,
  },
};

function OwnerCard({ owner, index, label }: { owner: any; index: number; label: string }) {
  return (
    <div style={cardStyles.card}>
      <div style={cardStyles.circle}>{index + 1}</div>
      <div style={cardStyles.label}>{label}</div>
      <div style={cardStyles.content}>
        <div style={cardStyles.name}>{owner.name}</div>
        <div style={cardStyles.email}>{owner.email}</div>
        <div style={cardStyles.address}>{owner.address}</div>
        <div style={cardStyles.weightLabel}>Weight</div>
        <div style={cardStyles.weight}>1</div>
      </div>
    </div>
  );
}

const responsiveStyles = `
@media (max-width: 900px) {
  .min-h-screen {
    min-height: 100vh !important;
  }
  .max-w-2xl {
    max-width: 100vw !important;
  }
  .flex {
    flex-direction: column !important;
  }
}
`;

export default function Dashboard() {
  const params = useParams();
  const [safeDetails, setSafeDetails] = useState<SafeDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Add balance state management
  const [walletBalance, setWalletBalance] = useState<string>('0.00');
  const [balanceLoading, setBalanceLoading] = useState<boolean>(false);

  // Owners nav state
  const [selectedTab, setSelectedTab] = useState("owners");
  const [owner, setOwner] = useState<any>(null);
  const [coOwners, setCoOwners] = useState<any[]>([]);
  const [ownersLoading, setOwnersLoading] = useState(true);

  // Fetch safe details and balance
  useEffect(() => {
    const fetchSafeDetails = async () => {
      try {
        const response = await fetch(`/api/Multisig/${params.id}/details`);
        if (!response.ok) throw new Error('Failed to fetch safe details');
        const data = await response.json();
        setSafeDetails(data);
        if (data.address) fetchWalletBalance(data.address);
      } catch (error) {
        console.error('Error:', error);
      } finally {
        setIsLoading(false);
      }
    };
    if (params.id) fetchSafeDetails();
  }, [params.id]);

  // Fetch balance
  const fetchWalletBalance = async (address: string) => {
    try {
      setBalanceLoading(true);
      const Web3 = (await import('web3')).default;
      const web3 = new Web3('https://public-en-kairos.node.kaia.io');
      const balanceWei = await web3.eth.getBalance(address);
      const balanceKlay = web3.utils.fromWei(balanceWei, 'ether');
      const formattedBalance = parseFloat(balanceKlay).toFixed(4);
      setWalletBalance(formattedBalance);
    } catch (error) {
      console.error('Error fetching wallet balance:', error);
      setWalletBalance('0.00');
    } finally {
      setBalanceLoading(false);
    }
  };

  // Fetch owner and co-owner details
  useEffect(() => {
    const fetchOwners = async () => {
      setOwnersLoading(true);
      try {
        const ownerRes = await fetch(`/api/Multisig/${params.id}/ownerDetails`);
        const ownerData = await ownerRes.json();
        setOwner(ownerData);

        const coOwnerRes = await fetch(`/api/Multisig/${params.id}/Co-ownerDetails`);
        const coOwnerData = await coOwnerRes.json();
        setCoOwners(Array.isArray(coOwnerData) ? coOwnerData : []);
      } catch (e) {
        setOwner(null);
        setCoOwners([]);
      }
      setOwnersLoading(false);
    };
    if (params.id && selectedTab === "owners") fetchOwners();
  }, [params.id, selectedTab]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-black via-[#23272f] to-[#23272f] text-[var(--foreground)] flex flex-col font-sans">
        <main style={styles.main}>
          <div style={styles.container}>Loading...</div>
        </main>
      </div>
    );
  }

  if (!safeDetails) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-black via-[#23272f] to-[#23272f] text-[var(--foreground)] flex flex-col font-sans">
        <main style={styles.main}>
          <div style={styles.container}>Safe not found</div>
        </main>
      </div>
    );
  }

  return (
    
    <div className="min-h-screen bg-gradient-to-br from-black via-[#23272f] to-[#23272f] text-[var(--foreground)] flex flex-col font-sans">
      <style>{responsiveStyles},
        {`
        .new-transaction-btn {
          transition: background 0.2s, box-shadow 0.2s, transform 0.12s;
        }
        .new-transaction-btn:hover {
          transform: scale(1.04);
          box-shadow: 0 4px 18px 0 rgba(59,130,246,0.25);
          background-color: #2563eb !important;
        }
      `}</style>
      <div style={styles.container}>
        {/* Dashboard Header */}
        <div style={styles.header}>
          <div style={styles.safeInfo}>
            <h1 style={styles.safeName}>{safeDetails.name}</h1>
            <div style={styles.safeAddress}>{safeDetails.address}</div>
            <div style={styles.statusBar}>
              <div style={styles.statusContainer}>
                <span
                  style={{
                    ...styles.statusDot,
                    backgroundColor: getStatusColor(safeDetails.status).text,
                  }}
                />
                <span
                  style={{
                    ...styles.statusText,
                    backgroundColor: getStatusColor(safeDetails.status).background,
                    color: getStatusColor(safeDetails.status).text,
                  }}
                >
                  {getStatusText(safeDetails.status)}
                </span>
              </div>
              <div style={styles.threshold}>
                Threshold: {safeDetails.threshold} of {safeDetails.totalOwners}
              </div>
            </div>
          </div>
          <div style={styles.balanceSection}>
            <div style={styles.balanceLabel}>Safe Balance</div>
            <div style={styles.balanceAmount}>
              {balanceLoading ? (
                "Loading..."
              ) : (
                <>
                  {walletBalance}
                  <span style={styles.balanceUnit}>KAIA</span>
                </>
              )}
            </div>
          </div>
        </div>
        {/* New Transaction Button */}
        <div style={styles.newTransactionBtnWrapper}>
          <Link href={`/create-safe/${params.id}/new-transaction`} legacyBehavior>
            <a style={{ textDecoration: 'none' }}>
              <button className="new-transaction-btn" style={styles.newTransactionBtn}>
                <span style={{ fontSize: '1.3em', marginRight: 8 }}>＋</span>
                <span>New Transaction</span>
              </button>
            </a>
          </Link>
        </div>

        {/* Owners/Transactions Mini Nav and Cards */}
        <div style={{
          display: "flex",
          marginTop: 32,
          alignItems: "flex-start",
        }}>
          {/* Mini Nav */}
          <div>
            <div style={navStyles.nav}>
              <button
                style={navStyles.btn(selectedTab === "owners")}
                onClick={() => setSelectedTab("owners")}
              >
                👥 Owners
              </button>
              <button
                style={navStyles.btn(selectedTab === "transactions")}
                onClick={() => setSelectedTab("transactions")}
              >
                🧾 Transactions
              </button>
            </div>
          </div>
          {/* Owners/Co-Owners Cards or Transactions Placeholder */}
          <div style={{
            flex: 1,
            padding: "0 0 0 0",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "flex-start",
          }}>
            {selectedTab === "owners" && (
              ownersLoading ? (
                <div style={{ color: "#fff", fontSize: 20, marginLeft: 40 }}>Loading...</div>
              ) : (
                <>
                  {owner && (
                    <OwnerCard owner={owner} index={0} label="Owner" />
                  )}
                  {coOwners.map((co, idx) => (
                    <OwnerCard owner={co} index={idx + 1} label="Co-Owner" key={co.userID || idx} />
                  ))}
                  {!owner && coOwners.length === 0 && (
                    <div style={{ color: "#fff", fontSize: 18, marginLeft: 40 }}>No owners found.</div>
                  )}
                </>
              )
            )}
            {selectedTab === "transactions" && (
              <MultisigTransactions walletID={String(params.id)} threshold={safeDetails.threshold} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}