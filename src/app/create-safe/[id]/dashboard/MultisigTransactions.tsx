"use client";
import { useEffect, useState } from "react";

export default function MultisigTransactions({ walletID, threshold }: { walletID: string, threshold: number }) {
  const [txs, setTxs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [userID, setUserID] = useState<number | null>(null);
  const [signing, setSigning] = useState<number | null>(null);

  useEffect(() => {
    // Fetch userID from cookie or API (replace with your logic)
    const fetchUserID = async () => {
      try {
        const res = await fetch("/api/me");
        const data = await res.json();
        setUserID(data.userID);
      } catch {}
    };
    fetchUserID();
  }, []);

  const fetchTxs = async () => {
    setLoading(true);
    const res = await fetch(`/api/Multisig/${walletID}/multisig-transactions`);
    const data = await res.json();
    setTxs(data);
    setLoading(false);
  };

  useEffect(() => { fetchTxs(); }, [walletID]);

  const handleSign = async (txid: number) => {
    if (!userID) return;
    setSigning(txid);
    await fetch(`/api/Multisig/${walletID}/multisig-transactions/${txid}/sign`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ signerUserID: userID })
    });
    setSigning(null);
    fetchTxs();
  };

  // Card style (matches owner card)
  const cardStyle: React.CSSProperties = {
    background: "#181A20",
    borderRadius: "12px",
    border: "3px solid #fff",
    boxSizing: "border-box",
    padding: "2vw 1.5vw",
    minWidth: 320,
    maxWidth: 450,
    marginRight: 24,
    marginBottom: 24,
    color: "#fff",
    boxShadow: "0 2px 8px 0 rgba(59,130,246,0.15)",
    position: "relative",
  };

  if (loading) return <div style={{ color: "#fff", fontSize: 18, marginLeft: 40 }}>Loading transactions...</div>;
  if (!txs.length) return <div style={{ color: "#fff", fontSize: 18, marginLeft: 40 }}>No transactions found.</div>;

  return (
    <div
      style={{
        width: "100%",
        margin: "40px auto",
        padding: 0,
        background: "none",
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "flex-start",
      }}
    >
      {txs.map(tx => {
        const isExecuted = tx.status?.toLowerCase() === "executed";
        const isPending = tx.status?.toLowerCase() === "pending";
        return (
          <div
            key={tx.id}
            style={cardStyle}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
              <span style={{ fontWeight: 700, fontSize: 20, letterSpacing: 0.5, color: isExecuted ? "#22C55E" : isPending ? "#3B82F6" : "#fff" }}>
                {isExecuted ? "EXECUTED" : isPending ? "PENDING" : (tx.status || "-").toUpperCase()}
              </span>
              <span style={{ fontSize: 13, color: "#5b9cff", fontWeight: 600 }}>ID: {tx.id}</span>
            </div>
            <div style={{ display: "flex", gap: 18, marginBottom: 10, flexWrap: "wrap" }}>
              <span style={{ color: "#aaa", fontWeight: 500 }}>To:</span>
              <span style={{ color: "#3B82F6", fontFamily: "monospace", fontWeight: 600, fontSize: 16 }} title={tx.to_address}>{tx.to_address}</span>
              <span style={{ color: "#aaa", fontWeight: 500 }}>Amount:</span>
              <span style={{ color: "#fff", fontFamily: "monospace", fontWeight: 600 }}>{tx.value}</span>
            </div>
            <div style={{ display: "flex", gap: 18, marginBottom: 10, flexWrap: "wrap" }}>
              <span style={{ color: "#aaa", fontWeight: 500 }}>Signatures:</span>
              <span style={{ color: "#5b9cff", fontWeight: 600 }}>{tx.signers?.length || 0} / {threshold}</span>
              <span style={{ color: "#aaa", fontWeight: 500 }}>Signed by:</span>
              <span style={{ color: "#fff" }}>
                {Array.isArray(tx.signers) && tx.signers.length > 0
                  ? tx.signers.join(", ")
                  : "None"}
              </span>
            </div>
            <div style={{ display: "flex", gap: 18, marginBottom: 10, flexWrap: "wrap" }}>
              <span style={{ color: "#aaa", fontWeight: 500 }}>Status:</span>
              <span style={{ color: isExecuted ? "#22C55E" : isPending ? "#EAB308" : "#fff", fontWeight: 600 }}>{tx.status}</span>
            </div>
            {userID && isPending && Array.isArray(tx.signers) && !tx.signers.includes(userID) && (
              <div style={{ display: 'flex', gap: 12, marginTop: 12 }}>
                <button
                  onClick={() => handleSign(tx.id)}
                  disabled={signing === tx.id}
                  style={{
                    background: "#3B82F6",
                    color: "#fff",
                    border: "none",
                    borderRadius: 8,
                    padding: "8px 20px",
                    fontWeight: 600,
                    cursor: signing === tx.id ? "not-allowed" : "pointer",
                    boxShadow: "0 2px 8px 0 rgba(59,130,246,0.10)"
                  }}
                >
                  {signing === tx.id ? "Signing..." : "Sign"}
                </button>
                <button
                  onClick={async () => {
                    await fetch(`/api/Multisig/transactions/${tx.id}/reject`, { method: 'POST' });
                    fetchTxs();
                  }}
                  style={{
                    background: "#EF4444",
                    color: "#fff",
                    border: "none",
                    borderRadius: 8,
                    padding: "8px 20px",
                    fontWeight: 600,
                    cursor: "pointer",
                    boxShadow: "0 2px 8px 0 rgba(239,68,68,0.10)"
                  }}
                >
                  Reject
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}