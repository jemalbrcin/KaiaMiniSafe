"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function MultiSigForm1({ user }) {
    const [formState, setFormState] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const router = useRouter();

    const handleCancel = () => {
      console.log('Cancel clicked');
      router.push('/dashboard'); // Redirect to homepage or another page
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);

        const MSData1 = new FormData(e.target);

        const data ={
            name: MSData1.get('name'),
            userID: user.userID // Include userID in the request
        };

        console.log('Submitting data:', data);

        try {
            const response = await fetch('/api/Multisig/P1', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

             console.log('Submitting data:', data);

            const result = await response.json();

            if (response.ok) {
                router.push('/dashboard'); // Redirect to the next step
            } else {
                setFormState({ error: result.error });
            }
        } catch (error) {
            setFormState({ error: 'MultiSig Creation Failed. Please try again.' });
        } finally {
            setIsSubmitting(false);
        }
    };

  
    return (
      <div className="min-h-screen bg-gradient-to-br from-black via-[#23272f] to-[#23272f] text-[var(--foreground)] flex flex-col font-sans">
        <div
          style={{
            maxWidth: 420,
            margin: "40px auto",
            background: "rgba(30,34,40,0.98)",
            borderRadius: 16,
            padding: "32px 28px",
            boxShadow: "0 4px 32px rgba(0,0,0,0.18)",
            color: "#e5e7eb",
          }}
        >
          <h2 style={{ fontSize: "1.7rem", fontWeight: 700, marginBottom: 24 }}>Create Safe Account</h2>
          <form onSubmit={handleSubmit}>
            {/* ...rest of the form... */}
            <div style={{ marginBottom: 22 }}>
              <label style={{ display: "block", fontWeight: 600, marginBottom: 8 }}>
                Wallet Name
              </label>
              <input
                name="name"
                type="text"
                required
                placeholder="Enter wallet name"
                style={{
                  width: "100%",
                  padding: "12px",
                  borderRadius: 8,
                  border: "1px solid #222",
                  background: "#181a20",
                  color: "#e5e7eb",
                  fontSize: "1rem",
                  outline: "none",
                  marginBottom: 4,
                }}
              />
            </div>
            <div style={{ marginBottom: 10 }}>
              <label style={{ display: "block", fontWeight: 600, marginBottom: 8 }}>
                Public Key
              </label>
              <input
                type="text"
                value={user.publicKey}
                readOnly
                style={{
                  width: "100%",
                  padding: "12px",
                  borderRadius: 8,
                  border: "1px solid #222",
                  background: "#23262f",
                  color: "#b0b3b8",
                  fontSize: "1rem",
                  marginBottom: 4,
                }}
              />
              <div style={{ fontSize: "0.92rem", color: "#8a8d93", marginTop: 2 }}>
                Auto-filled from your wallet (read-only)
              </div>
            </div>
            <ul style={{ fontSize: "0.97rem", color: "#8a8d93", margin: "16px 0 24px 0", paddingLeft: 18 }}>
              <li>• Threshold will be configured when activating the safe account</li>
              <li>• You can invite other owners after creating the draft</li>
            </ul>
            {formState.error && (
              <div style={{ color: "#ff6b6b", marginBottom: 12 }}>{formState.error}</div>
            )}
            <div style={{ display: "flex", gap: 12 }}>
              <button
                type="button"
                onClick={handleCancel}
                style={{
                  flex: 1,
                  background: "none",
                  border: "1px solid #444",
                  color: "#e5e7eb",
                  borderRadius: 8,
                  padding: "12px 0",
                  fontWeight: 600,
                  cursor: "pointer",
                  transition: "background 0.2s",
                }}
                disabled={isSubmitting}
              >
                Cancel
              </button>
              <button
                type="submit"
                style={{
                  flex: 1,
                  background: isSubmitting ? "#3b4a5a" : "linear-gradient(90deg, #5b9cff 0%, #2563eb 100%)",
                  color: "#fff",
                  border: "none",
                  borderRadius: 8,
                  padding: "12px 0",
                  fontWeight: 600,
                  cursor: isSubmitting ? "not-allowed" : "pointer",
                  opacity: isSubmitting ? 0.7 : 1,
                  transition: "background 0.2s",
                }}
                disabled={isSubmitting}
              >
                Create Safe Account
              </button>
            </div>
          </form>
        </div>
      </div>
    );
}
