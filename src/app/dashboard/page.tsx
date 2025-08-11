"use client";

import { useState, useEffect } from "react";
import Link from 'next/link';
import { FaLock } from "react-icons/fa";
import { MdOutlineWarningAmber } from "react-icons/md";
import SafeAccountsComponent from "../../../components/safeAccount/accounts/page.jsx";
import InvitationsComponent from "../../../components/safeAccount/invitations/page.jsx";
import { useGlobal } from "../../context/GlobalContext";


const styles = {
  container: { // Changed to match the page gradient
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
  navBar: {
    display: "flex",
    gap: 0,
    marginBottom: 36,
    marginTop: 8,
    borderRadius: 8,
    overflow: "hidden",
    background: "none",
  },
  navItem: (active: boolean) => ({
    flex: 1,
    display: "flex",
    alignItems: "center",
    gap: 10,
    justifyContent: "center",
    padding: "16px 0",
    fontWeight: 600,
    fontSize: "1.13rem",
    background: active
      ? "linear-gradient(90deg, #5b9cff 0%, #2563eb 100%)"
      : "#181a20",
    color: active ? "#fff" : "#b0b3b8",
    border: "none",
    outline: "none",
    cursor: "pointer",
    transition: "background 0.2s, color 0.2s",
  }),
};


export default function DashboardPage() {
  const { invitationCount, safeAccountCount, isConnected } = useGlobal();
  const [activeTab, setActiveTab] = useState<"safe" | "invite">("safe");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Set loading to false once we have the global context data
    if (isConnected) {
      setIsLoading(false);
    }
  }, [isConnected]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-[#23272f] to-[#23272f] text-[var(--foreground)] flex flex-col font-sans">
      {isLoading ? (
        <div style={{ color: "#e5e7eb", textAlign: "center", marginTop: "50px" }}>
          Loading...
        </div>
      ) : (
        <div style={styles.container}>
          <div style={styles.header}>
            <div>
              <h1 style={styles.title}>Safe Accounts</h1>
              <p style={styles.subtitle}>Manage your multisig wallets and invitations</p>
            </div>
            <Link href="/create-safe/P1" className="inline-block px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-bold rounded-lg hover:shadow-lg transform hover:scale-105 transition-all duration-300">
              Create Safe Account
            </Link>
          </div>

          {/* Nav Bar */}
          <div style={styles.navBar}>
            <button
              style={styles.navItem(activeTab === "safe")}
              tabIndex={0}
              onClick={() => setActiveTab("safe")}
            >
              <FaLock style={{ fontSize: "1.2em" }} />
              Safe Accounts ({safeAccountCount})
            </button>
            <button
              style={styles.navItem(activeTab === "invite")}
              tabIndex={0}
              onClick={() => setActiveTab("invite")}
            >
              <MdOutlineWarningAmber style={{ fontSize: "1.2em" }} />
              Invitations ({invitationCount})
            </button>
          </div>

          {/* Tab Content */}
          {activeTab === "safe" ? <SafeAccountsComponent /> : <InvitationsComponent />}
        </div>
      )}
    </div>
  );
}
