"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";

export default function NewTransactionPage() {
  const params = useParams();
  const router = useRouter();

  const [to, setTo] = useState("");
  const [value, setValue] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [userID, setUserID] = useState<number|null>(null);
  const [safeBalance, setSafeBalance] = useState<number | null>(null);

  useEffect(() => {
    const fetchUserID = async () => {
      try {
        const res = await fetch('/api/user');
        const data = await res.json();
        if (data && data.userID) setUserID(data.userID);
      } catch {}
    };
    fetchUserID();
  }, []);

  useEffect(() => {
    const fetchBalance = async () => {
      try {
        const res = await fetch(`/api/Multisig/${params.id}/balance`);
        const data = await res.json();
        if (data && data.balance !== undefined) setSafeBalance(Number(data.balance));
      } catch {}
    };
    fetchBalance();
  }, [params.id]);

  const isValidAddress = (address: string) => /^0x[a-fA-F0-9]{40}$/.test(address);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    if (!isValidAddress(to)) {
      setError("Invalid recipient address format.");
      setLoading(false);
      return;
    }

    const amount = Number(value);
    if (isNaN(amount) || amount <= 0) {
      setError("Amount must be a positive number.");
      setLoading(false);
      return;
    }
    if (safeBalance !== null && amount > safeBalance) {
      setError("Amount exceeds multisig wallet balance.");
      setLoading(false);
      return;
    }

    try {
      const userData = JSON.parse(localStorage.getItem('web3auth_user') || '{}');
      const from_address = userData.address || userData.derivedAddress;
      if (!from_address) throw new Error("Sender address not found");

      const hash = (window.crypto?.randomUUID && typeof window.crypto.randomUUID === 'function')
        ? window.crypto.randomUUID()
        : Math.random().toString(36).substring(2);

      const res = await fetch(`/api/Multisig/${params.id}/multisig-transactions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          from_address,
            to_address: to,
            value,
            status: "pending",
            hash
        })
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Failed to submit transaction");
      }

      setSuccess("Transaction submitted!");
      setTo("");
      setValue("");
      setTimeout(() => router.push(`/create-safe/${params.id}/dashboard`), 1200);
    } catch (err: any) {
      setError(err.message || "Failed to submit transaction");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 420, margin: "40px auto", background: "#181A20", borderRadius: 16, padding: 32, color: "#fff", boxShadow: "0 4px 32px rgba(0,0,0,0.18)" }}>
      <h2 style={{ fontSize: "1.7rem", fontWeight: 700, marginBottom: 24 }}>New Transaction</h2>
      {safeBalance !== null && (
        <div style={{ color: "#b0b3b8", marginBottom: 18, fontSize: "1rem" }}>
          Multisig Balance: <span style={{ color: "#22C55E", fontWeight: 600 }}>{safeBalance} KAIA</span>
        </div>
      )}
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: 22 }}>
          <label style={{ display: "block", fontWeight: 600, marginBottom: 8 }}>To Address</label>
          <input
            type="text"
            value={to}
            onChange={e => setTo(e.target.value)}
            required
            placeholder="Recipient address"
            style={{ width: "100%", padding: 12, borderRadius: 8, border: "1px solid #222", background: "#23262f", color: "#e5e7eb", fontSize: "1rem", marginBottom: 4 }}
          />
        </div>
        <div style={{ marginBottom: 22 }}>
          <label style={{ display: "block", fontWeight: 600, marginBottom: 8 }}>Amount (KAIA)</label>
          <input
            type="number"
            min="0"
            step="any"
            value={value}
            onChange={e => setValue(e.target.value)}
            required
            placeholder="Amount"
            style={{ width: "100%", padding: 12, borderRadius: 8, border: "1px solid #222", background: "#23262f", color: "#e5e7eb", fontSize: "1rem", marginBottom: 4 }}
          />
        </div>
        {error && <div style={{ color: "#ff6b6b", marginBottom: 12 }}>{error}</div>}
        {success && <div style={{ color: "#22C55E", marginBottom: 12 }}>{success}</div>}
        <div style={{ display: "flex", gap: 12 }}>
          {/* Cancel button (now on the left) */}
          <button
            type="button"
            disabled={loading}
            onClick={() => router.push(`/create-safe/${params.id}/dashboard`)}
            style={{
              flex: 1,
              background: "#303642",
              color: "#e5e7eb",
              border: "1px solid #3a414d",
              borderRadius: 8,
              padding: "12px 0",
              fontWeight: 600,
              cursor: loading ? "not-allowed" : "pointer",
              fontSize: "1.05rem",
              transition: "background 0.2s, transform 0.1s, border 0.2s",
            }}
            onMouseDown={e => { if (!loading) (e.currentTarget as HTMLButtonElement).style.transform = "scale(0.97)"; }}
            onMouseUp={e => { if (!loading) (e.currentTarget as HTMLButtonElement).style.transform = "scale(1)"; }}
            onMouseEnter={e => { if (!loading) (e.currentTarget as HTMLButtonElement).style.background = "#3a414d"; }}
            onMouseLeave={e => { if (!loading) (e.currentTarget as HTMLButtonElement).style.background = "#303642"; }}
          >
            Cancel
          </button>

          {/* Submit button (now on the right) */}
          <button
            type="submit"
            disabled={loading}
            style={{
              flex: 1,
              background: loading ? "#3b4a5a" : "linear-gradient(90deg, #5b9cff 0%, #2563eb 100%)",
              color: "#fff",
              border: "none",
              borderRadius: 8,
              padding: "12px 0",
              fontWeight: 600,
              cursor: loading ? "not-allowed" : "pointer",
              opacity: loading ? 0.7 : 1,
              fontSize: "1.05rem",
              transition: "background 0.2s, opacity 0.2s, box-shadow 0.2s, transform 0.1s",
              boxShadow: loading ? "none" : "0 2px 8px 0 rgba(59,130,246,0.15)"
            }}
            onMouseDown={e => { if (!loading) (e.currentTarget as HTMLButtonElement).style.transform = "scale(0.97)"; }}
            onMouseUp={e => { if (!loading) (e.currentTarget as HTMLButtonElement).style.transform = "scale(1)"; }}
            onMouseLeave={e => { if (!loading) (e.currentTarget as HTMLButtonElement).style.transform = "scale(1)"; }}
          >
            {loading ? "Submitting..." : "Submit"}
          </button>
        </div>
      </form>
    </div>
  );
}