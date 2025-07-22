"use client";

import { useState, useEffect } from "react";
import Link from 'next/link';
import { FaLock } from "react-icons/fa";
import { MdOutlineWarningAmber } from "react-icons/md";
import SafeAccountsComponent from "../../../components/safeAccount/accounts/page.jsx";
import InvitationsComponent from "../../../components/safeAccount/invitations/page.jsx";


const styles = {
  container: {
    background: "linear-gradient(90deg, #111 60%, #222 100%)",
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
  button: {
    background: "linear-gradient(90deg, #5b9cff 0%, #2563eb 100%)",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    padding: "12px 28px",
    fontSize: "1.1rem",
    fontWeight: 600,
    cursor: "pointer",
    boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
    transition: "background 0.2s",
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


export default  function DashboardPage() {
  const [safeAccountsCount, setSafeAccountsCount] = useState(0);
  const [invitationsCount, setInvitationsCount] = useState(0);
  const [activeTab, setActiveTab] = useState<"safe" | "invite">("safe");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchCounts = async () => {
      try {
        // Fetch both owned and invited safe accounts
        const [ownedRes, invitedRes] = await Promise.all([
          fetch("/api/Multisig/user"),
          fetch("/api/Multisig/user/invited")
        ]);

        const ownedAccounts = await ownedRes.json();
        const invitedAccounts = await invitedRes.json();

        // Calculate total safe accounts (owned + accepted invitations)
        const totalSafeAccounts = 
          (Array.isArray(ownedAccounts) ? ownedAccounts.length : 0) +
          (Array.isArray(invitedAccounts) ? invitedAccounts.length : 0);
        
        setSafeAccountsCount(totalSafeAccounts);

        // Fetch pending invitations count
        const invitationsRes = await fetch("/api/Multisig/invitations/pending");
        const invitationsData = await invitationsRes.json();
        setInvitationsCount(Array.isArray(invitationsData) ? invitationsData.length : 0);

      } catch (error) {
        console.error("Error fetching counts:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCounts();
  }, []);


  return (
    isLoading ? (
      <div style={{ color: "#e5e7eb", textAlign: "center", marginTop: "50px" }}>
        Loading...
      </div>
    ) :
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Safe Accounts</h1>
          <p style={styles.subtitle}>Manage your multisig wallets and invitations</p>
        </div>
        <Link href="/create-safe/P1" style={{ textDecoration: 'none' }}>
          <button style={styles.button}>Create Safe Account</button>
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
          Safe Accounts ({safeAccountsCount})
        </button>
        <button
          style={styles.navItem(activeTab === "invite")}
          tabIndex={0}
          onClick={() => setActiveTab("invite")}
        >
          <MdOutlineWarningAmber style={{ fontSize: "1.2em" }} />
          Invitations ({invitationsCount})
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === "safe" ? <SafeAccountsComponent /> : <InvitationsComponent />}
    </div>
  );
}
