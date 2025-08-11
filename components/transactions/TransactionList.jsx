import { useEffect, useState } from "react";

// Remove TypeScript interface, use plain JS props
export default function TransactionList({ transactions }) {
  const [userAddress, setUserAddress] = useState(null);

  useEffect(() => {
    if (typeof document !== "undefined") {
      const match = document.cookie.match(/userAddress=([^;]+)/);
      setUserAddress(match ? match[1].toLowerCase() : null);
    }
  }, []);

  if (!transactions || transactions.length === 0) {
    return <div className="text-gray-400 text-center py-8">No transactions found.</div>;
  }

  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    const d = new Date(dateStr);
    return isNaN(d.getTime()) ? 'N/A' : d.toLocaleString();
  };

  const STATUS_COLORS = {
    success: { bg: "rgba(34,197,94,0.2)", text: "#22C55E" },
    pending: { bg: "rgba(234,179,8,0.2)", text: "#EAB308" },
    failed: { bg: "rgba(239,68,68,0.2)", text: "#EF4444" },
    draft: { bg: "rgba(234,179,8,0.2)", text: "#EAB308" },
    Active: { bg: "rgba(34,197,94,0.2)", text: "#22C55E" },
  };

  const getStatusColor = (status) =>
    STATUS_COLORS[status] || { bg: "rgba(59,130,246,0.2)", text: "#3B82F6" };

  const isReceiver = (tx) => {
    if (!userAddress) return false;
    return tx.to?.toLowerCase() === userAddress;
  };

  return (
    <>
      <style>
        {`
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
      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3 mt-6" style={{ background: "none", boxShadow: "none" }}>
        {transactions.map((tx) => (
          <div key={tx.id} className="transaction-card">
            <div className="flex items-center justify-between mb-4">
              <div
                style={{
                  position: "absolute",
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
                }}
              >
                {isReceiver(tx) ? "R" : "S"}
              </div>
              <span
                className="transaction-badge"
                style={{
                  background: getStatusColor(tx.status).bg,
                  color: getStatusColor(tx.status).text,
                }}
              >
                {tx.status.charAt(0).toUpperCase() + tx.status.slice(1)}
              </span>
            </div>
            <div style={{ marginTop: 48 }}>
              <div style={{ fontWeight: 600, fontSize: 20, marginBottom: 4 }}>
                {isReceiver(tx) ? "Receive" : "Send"}
              </div>
              <div style={{ color: "#9CA3AF", fontSize: 15, marginBottom: 4 }}>
                From: <span style={{ color: "#3B82F6" }}>{tx.from}</span>
              </div>
              <div style={{ color: "#9CA3AF", fontSize: 15, marginBottom: 4 }}>
                To: <span style={{ color: "#22C55E" }}>{tx.to}</span>
              </div>
              <div style={{ color: "#9CA3AF", fontSize: 13, marginBottom: 12, wordBreak: "break-all" }}>
                Value: <span style={{ color: "#fff" }}>{tx.value}</span>
              </div>
              <div style={{ color: "#9CA3AF", fontSize: 13, marginBottom: 12 }}>
                Date: <span style={{ color: "var(--accent)" }}>{formatDate(tx.createdAt)}</span>
              </div>
              <div style={{ color: "#9CA3AF", fontSize: 13 }}>
                ID: <span style={{ color: "#fff" }}>{tx.id}</span>
              </div>
              </div>
          </div>
        ))}
      </div>
    </>
  );
}