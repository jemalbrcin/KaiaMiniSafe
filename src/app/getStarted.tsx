// app/signin/page.jsx or pages/signin.js
import { signIn } from "next-auth/react";
import Image from "next/image";

export default function SignInPage() {
  return (
    <div style={{
      minHeight: "100vh",
      background: "#edeadd",
      display: "flex",
      flexDirection: "column",
      alignItems: "center"
    }}>
      {/* Header */}
      <div style={{
        width: "100%",
        background: "#979889",
        padding: "24px 0 8px 0",
        textAlign: "center",
        borderBottom: "6px solid #444"
      }}>
        <span style={{
          fontSize: "2rem",
          color: "#b5e200",
          fontWeight: "bold",
          fontFamily: "sans-serif",
          letterSpacing: "2px"
        }}>
          <span style={{fontFamily: "monospace"}}>k</span>áia
        </span>
      </div>

      {/* Card */}
      <div style={{
        marginTop: 48,
        background: "#fff",
        borderRadius: 24,
        boxShadow: "0 4px 32px rgba(0,0,0,0.06)",
        padding: "40px 32px",
        minWidth: 350,
        maxWidth: "90vw",
        display: "flex",
        flexDirection: "column",
        alignItems: "center"
      }}>
        <h2 style={{marginBottom: 8}}>Sign in</h2>
        <div style={{color: "#888", fontSize: 14, marginBottom: 28}}>
          Your Web3Auth wallet with one click
          <span style={{marginLeft: 6, cursor: "pointer"}} title="Web3Auth is a secure wallet authentication provider.">ⓘ</span>
        </div>
        {/* Social Buttons */}
        <button
          onClick={() => signIn("google")}
          style={{
            width: "100%",
            border: "1px solid #ccc",
            borderRadius: 24,
            padding: "10px 0",
            marginBottom: 12,
            background: "#fff",
            fontWeight: 500,
            fontSize: 16,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 12
          }}>
          <Image src="/google.svg" alt="Google" width={24} height={24} />
          Continue with Google
        </button>
        <div style={{display: "flex", gap: 12, marginBottom: 16}}>
          <button onClick={() => signIn("facebook")} style={iconBtnStyle}>
            <Image src="/facebook.svg" alt="Facebook" width={24} height={24} />
          </button>
          <button onClick={() => signIn("reddit")} style={iconBtnStyle}>
            <Image src="/reddit.svg" alt="Reddit" width={24} height={24} />
          </button>
          <button onClick={() => signIn("discord")} style={iconBtnStyle}>
            <Image src="/discord.svg" alt="Discord" width={24} height={24} />
          </button>
        </div>
        <div style={{fontSize: 12, color: "#888", marginBottom: 8}}>
          We do not store any data related to your social logins.
          <span style={{color: "#1a73e8", cursor: "pointer", marginLeft: 6}}>View more</span>
        </div>
        {/* Email/Phone */}
        <div style={{width: "100%", margin: "16px 0"}}>
          <label htmlFor="email" style={{fontSize: 15, fontWeight: 500, marginBottom: 4, display: "block"}}>
            Email or Phone <span title="Sign in with email or phone.">ⓘ</span>
          </label>
          <input
            id="email"
            type="text"
            placeholder="E.g.: +(00)123456/name@example.com"
            style={{
              width: "100%",
              padding: "10px",
              borderRadius: 12,
              border: "1px solid #ccc",
              marginBottom: 8
            }}
            disabled
          />
          <button
            style={{
              width: "100%",
              padding: "10px 0",
              borderRadius: 12,
              background: "#e0e0e0",
              color: "#aaa",
              border: "none",
              fontWeight: 500
            }}
            disabled
          >Continue</button>
        </div>
        {/* Wallet */}
        <button
          onClick={() => {/* Call your wallet login function here */}}
          style={{
            width: "100%",
            padding: "10px 0",
            borderRadius: 12,
            background: "#e9e9e9",
            color: "#333",
            border: "none",
            fontWeight: 500,
            marginTop: 8
          }}>
          Continue with a wallet
        </button>
        <div style={{fontSize: 12, color: "#bbb", marginTop: 20}}>
          Self-custody via <span style={{fontWeight: 600}}>Web3auth</span>
        </div>
      </div>
    </div>
  );
}

// Button style for icon-only buttons
const iconBtnStyle = {
  border: "1px solid #ccc",
  borderRadius: "50%",
  width: 44,
  height: 44,
  background: "#fff",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  cursor: "pointer"
};
