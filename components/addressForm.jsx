"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

const styles = {
  container: {
    minHeight: "100vh",
    background: "linear-gradient(to bottom right, #000, #23272f 80%)",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    padding: "0 16px",
  },
  formBox: {
    background: "#181b20",
    borderRadius: 18,
    boxShadow: "0 4px 32px 0 rgba(0,0,0,0.13)",
    padding: "40px 32px 32px 32px",
    maxWidth: 400,
    width: "100%",
    display: "flex",
    flexDirection: "column",
    gap: 24,
  },
  title: {
    fontSize: "2rem",
    fontWeight: 700,
    color: "#e5e7eb",
    marginBottom: 8,
    textAlign: "center",
  },
  label: {
    color: "#b0b3b8",
    fontWeight: 600,
    fontSize: 16,
    marginBottom: 6,
  },
  input: {
    width: "100%",
    padding: "12px 16px",
    borderRadius: 8,
    border: "1px solid #232a36",
    background: "#232a36",
    color: "#fff",
    fontSize: 16,
    marginBottom: 8,
    outline: "none",
    transition: "border 0.18s",
  },
  button: {
    background: "linear-gradient(90deg, #5b9cff 0%, #2563eb 100%)",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    padding: "12px 0",
    fontSize: "1.1rem",
    fontWeight: 600,
    cursor: "pointer",
    boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
    transition: "background 0.2s, transform 0.18s",
    marginTop: 8,
  },
  error: {
    color: "#f87171",
    fontWeight: 500,
    marginTop: 4,
    textAlign: "center",
  },
  success: {
    color: "#34d399",
    fontWeight: 500,
    marginTop: 4,
    textAlign: "center",
  },
  back: {
    color: "#5b9cff",
    textDecoration: "underline",
    marginTop: 18,
    textAlign: "center",
    cursor: "pointer",
    fontWeight: 500,
    display: "block",
  },
};

export default function AddressForm() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/address", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (res.ok) {
        setSuccess("Address added successfully!");
        setEmail("");
        setTimeout(() => router.push("/addressbook"), 1200);
      } else {
        setError(data.error || "Failed to add address.");
      }
    } catch {
      setError("Failed to add address.");
    }
    setSubmitting(false);
  };

  return (
    <main style={styles.container}>
      <form style={styles.formBox} onSubmit={handleSubmit}>
        <div style={styles.title}>Add Address by Email</div>
        <label style={styles.label} htmlFor="email">
          User Email
        </label>
        <input
          style={styles.input}
          id="email"
          type="email"
          placeholder="Enter user's email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          required
          autoComplete="off"
        />
        <button
          type="submit"
          style={styles.button}
          disabled={submitting}
          onMouseEnter={e => (e.currentTarget.style.transform = "scale(1.05)")}
          onMouseLeave={e => (e.currentTarget.style.transform = "scale(1)")}
        >
          {submitting ? "Adding..." : "Add Address"}
        </button>
        {error && <div style={styles.error}>{error}</div>}
        {success && <div style={styles.success}>{success}</div>}
        <Link href="/addressbook" style={styles.back}>
          Back to Address Book
        </Link>
      </form>
    </main>
  );
}