"use client";

import { useState, useEffect } from 'react';
import { useGlobal } from '../../context/GlobalContext';
import TransactionForm from '../../../components/transactions/TransactionForm.jsx';
import TransactionList from '../../../components/transactions/TransactionList.jsx';
import { useRouter } from 'next/navigation';

const styles = {
  container: {
    padding: "32px 40px 0 40px",
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column" as const,
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: "32px",
    marginTop: "24px",
  },
  title: {
    fontSize: "2.5rem",
    fontWeight: 700,
    color: "#e5e7eb",
    margin: 0,
  },
  subtitle: {
    color: "#b0b3b8",
    margin: 0,
    fontSize: "1.1rem",
    fontWeight: 400,
  },
  transferBtn: {
    display: "inline-block",
    padding: "14px 32px",
    background: "linear-gradient(90deg, #5b9cff 0%, #2563eb 100%)",
    color: "#fff",
    fontWeight: 700,
    borderRadius: "12px",
    fontSize: "1.1rem",
    border: "none",
    cursor: "pointer",
    boxShadow: "0 2px 8px 0 rgba(59,130,246,0.15)",
    transition: "background 0.2s, box-shadow 0.2s, transform 0.12s",
  } as React.CSSProperties,
  transferBtnHover: {
    background: "#2563eb",
    transform: "scale(1.04)",
    boxShadow: "0 4px 18px 0 rgba(59,130,246,0.25)",
  },
  sectionTitle: {
    fontSize: "1.5rem",
    fontWeight: 600,
    color: "#e5e7eb",
    marginBottom: "18px",
    marginTop: "18px",
    letterSpacing: "0.01em",
  },
  popupOverlay: {
    position: "fixed" as const,
    top: 0, left: 0, right: 0, bottom: 0,
    background: "rgba(0,0,0,0.55)",
    zIndex: 50,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  popup: {
    background: "linear-gradient(135deg, #232a36 60%, #181c24 100%)",
    borderRadius: 18,
    boxShadow: "0 8px 40px 0 rgba(59,130,246,0.18)",
    padding: "36px 32px 28px 32px",
    minWidth: 350,
    maxWidth: 420,
    width: "100%",
    position: "relative" as const,
    border: "1.5px solid #2a2e39",
    color: "#fff",
    zIndex: 100,
    animation: "fadeIn 0.2s",
  },
  closeBtn: {
    position: "absolute" as const,
    top: 18,
    right: 18,
    background: "none",
    border: "none",
    color: "#fff",
    fontSize: 22,
    cursor: "pointer",
    opacity: 0.7,
    transition: "opacity 0.15s",
  },
};


export default function TransactionsPage() {
  const router = useRouter();
  const { user, isConnected } = useGlobal();
  const [mounted, setMounted] = useState(false);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (isConnected && user) {
      fetchTransactions();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isConnected, user]);

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/transactions");
      const data = await response.json();

      if (Array.isArray(data)) {
        setTransactions(
          data.map(tx => {
            const direction = tx.direction || (tx.from_address === user?.address ? 'OUT' : 'IN');
            return {
              id: tx.transactionID || tx.id,
              hash: tx.hash,
              status: tx.status || '',
              type: tx.transactionType || '',          // original type (TRANSFER / RECEIVE)
              direction,                                // OUT or IN (added)
              displayType: direction === 'OUT' ? 'Send' : 'Received',
              from: tx.from_address || '',
              to: tx.to_address || '',
              value: tx.value || '',
              data: tx.data || '',
              createdAt: tx.submissionTime || tx.created_at || '',
              fromName: tx.fromName || '',
              toName: tx.toName || '',
            };
          })
        );
      } else {
        setTransactions([]);
      }
    } catch (e) {
      setTransactions([]);
    } finally {
      setLoading(false);
    }
  };

  // Don't render anything until client-side hydration is complete
  if (!mounted) {
    return null;
  }

  if (!isConnected || !user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-black via-[#23272f] to-[#23272f] text-[var(--foreground)] flex flex-col font-sans">
        <div style={{ color: "#e5e7eb", textAlign: "center", marginTop: "50px" }}>
          Please connect your wallet to view transactions.
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-[#23272f] to-[#23272f] text-[var(--foreground)] flex flex-col font-sans">
      <style>
        {`
          @keyframes fadeIn {
            from { opacity: 0; transform: translateY(24px);}
            to { opacity: 1; transform: translateY(0);}
          }
          .transaction-card {
            background: #181A20;
            border-radius: 14px;
            border: 2.5px solid #232a36;
            box-shadow: 0 2px 12px 0 rgba(59,130,246,0.10);
            padding: 2vw 1.5vw;
            min-width: 340px;
            max-width: 400px;
            margin-right: 24px;
            margin-bottom: 24px;
            color: #fff;
            position: relative;
            transition: box-shadow 0.18s, border 0.18s, transform 0.12s;
          }
          .transaction-card:hover {
            border: 2.5px solid #2563eb;
            box-shadow: 0 4px 18px 0 rgba(59,130,246,0.18);
            transform: scale(1.025);
          }
          .transaction-badge {
            font-weight: 600;
            font-size: 15px;
            border-radius: 8px;
            padding: 6px 18px;
            margin-left: auto;
            display: inline-block;
          }
        `}
      </style>
      <div style={styles.container}>
        {/* Header */}
        <div style={styles.header}>
          <div>
            <h1 style={styles.title}>Transactions</h1>
            <p style={styles.subtitle}>
              View your transaction history (Non-Multisig Transactions) and send funds to other users or a multisig wallet.
            </p>
          </div>
          <button
            style={styles.transferBtn}
            className="group"
            onClick={() => setShowForm(true)}
            onMouseOver={e => {
              Object.assign((e.currentTarget), styles.transferBtnHover);
            }}
            onMouseOut={e => {
              Object.assign((e.currentTarget), styles.transferBtn);
            }}
          >
            Transfer
          </button>
        </div>

        {/* Transaction Form Popup */}
        {showForm && (
          <div style={styles.popupOverlay}>
            <div style={styles.popup}>
              <button
                style={styles.closeBtn}
                aria-label="Close"
                onClick={() => setShowForm(false)}
                onMouseOver={e => (e.currentTarget.style.opacity = "1")}
                onMouseOut={e => (e.currentTarget.style.opacity = "0.7")}
              >
                &times;
              </button>
              <TransactionForm
                onSuccess={() => {
                  setShowForm(false);
                  fetchTransactions();
                  if (typeof window !== 'undefined') {
                    const { refreshWalletBalance } = require('../../context/GlobalContext');
                    refreshWalletBalance();
                  }
                }}
                onClose={() => setShowForm(false)}
              />
            </div>
          </div>
        )}

        {/* Recent Transactions Section */}
        <div style={styles.sectionTitle}>Recent Transactions</div>
        {loading ? (
          <div className="text-center text-white">Loading...</div>
        ) : (
          <TransactionList transactions={transactions} />
        )}
      </div>
    </div>
  );
}