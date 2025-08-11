"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from "next/link";
import { useGlobal } from '../../context/GlobalContext';
import { FaTrashAlt } from "react-icons/fa";


interface UserData {
  user: {
    name?: string;
    email?: string;
    profileImage?: string;
  };
  address: string;
  derivedAddress?: string;
  userID?: number;
}

interface AddressBookEntry {
  addressID: number;
  name: string;
  address: string;
  email?: string;
}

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
  },
  title: {
    fontSize: "2.5rem",
    fontWeight: 700,
    color: "#e5e7eb",
    margin: 0,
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
  table: {
    width: "100%",
    borderCollapse: "collapse" as const,
    marginTop: 24,
    background: "#181b20",
    borderRadius: 16,
    overflow: "hidden",
    boxShadow: "0 2px 16px 0 rgba(0,0,0,0.10)",
  },
  th: {
    background: "#232a36",
    color: "#fff",
    fontWeight: 700,
    padding: "16px 12px",
    textAlign: "left" as const,
    fontSize: 17,
    borderBottom: "1px solid #232a36",
  },
  td: {
    color: "#e5e7eb",
    padding: "14px 12px",
    fontSize: 16,
    borderBottom: "1px solid #23272f",
    verticalAlign: "middle" as const,
  },
};

export default function AddressBook() {
  const router = useRouter();
  const { user, isConnected } = useGlobal();
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [savedAddresses, setSavedAddresses] = useState<AddressBookEntry[]>([]);

  useEffect(() => {
    if (!isConnected && !user) {
      const storedUser = localStorage.getItem('web3auth_user');
      if (!storedUser) {
        router.push('/login');
        return;
      }
      try {
        const parsedUser = JSON.parse(storedUser);
        setUserData(parsedUser);
      } catch (error) {
        console.error('Error parsing user data:', error);
        router.push('/login');
      }
    } else if (user && isConnected) {
      const storedUser = localStorage.getItem('web3auth_user');
      if (storedUser) {
        try {
          const parsedUser = JSON.parse(storedUser);
          setUserData(parsedUser);
        } catch (error) {
          console.error('Error parsing user data:', error);
        }
      }
    }
    setLoading(false);
  }, [user, isConnected, router]);

  useEffect(() => {
    const fetchAddresses = async () => {
      if (userData && userData.address) {
        try {
          let userID = userData.userID;
          if (!userID) {
            const resUser = await fetch(`/api/user`);
            const userJson = await resUser.json();
            if (userJson.userID) {
              userID = userJson.userID;
              userData.userID = userID;
            } else {
              setSavedAddresses([]);
              return;
            }
          }
          const res = await fetch(`/api/address?userID=${userID}`, { method: 'GET' });
          const data = await res.json();
          if (Array.isArray(data.addresses)) {
            setSavedAddresses(data.addresses);
          } else {
            setSavedAddresses([]);
          }
        } catch (error) {
          console.error('Error fetching addresses:', error);
          setSavedAddresses([]);
        }
      }
    };
    fetchAddresses();
  }, [userData]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--background)]">
        <div className="text-xl text-white">Loading...</div>
      </div>
    );
  }

  if (!userData && !user) {
    return null;
  }

  // For demonstration, if you want to show the user's own info at the top of the list:
  const displayName = userData?.user?.name || user?.name || 'User';
  const displayEmail = userData?.user?.email || user?.email || '';
  const displayAddress = userData?.address || '';

    const handleDelete = async (addressBookID: number) => {
    if (!window.confirm("Are you sure you want to delete this address?")) return;
    try {
      const res = await fetch("/api/address", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ addressBookID }),
      });
      if (res.ok) {
        setSavedAddresses(prev => prev.filter(entry => entry.addressID !== addressBookID));
      }
    } catch (err) {
      alert("Failed to delete address.");
    }
  };

  return (
    <main className="min-h-screen flex flex-col bg-gradient-to-br from-black via-[#23272f] to-[#23272f] text-white">
      <div style={{ ...styles.container, alignItems: "center", padding: "32px 0 0 0" }}>
        <div style={{ ...styles.header, justifyContent: "center", gap: 32 }}>
          <h1 style={{ ...styles.title, marginRight: 24 }}>Address Book</h1>
          <Link href="/createAddress">
            <button
              style={{
                ...styles.button,
                transition: "background 0.2s, transform 0.18s",
              }}
              onMouseEnter={e => {
                e.currentTarget.style.transform = "scale(1.08)";
              }}
              onMouseLeave={e => {
                e.currentTarget.style.transform = "scale(1)";
              }}
            >
              Add an Address
            </button>
          </Link>
        </div>
        <div
          style={{
            width: "100%",
            margin: "0 auto",
            maxWidth: 1200,
            borderRadius: 20,
            padding: "1px 32px",
          }}
        >
          <table style={{ ...styles.table, background: "transparent" }}>
            <thead>
              <tr>
                <th style={{ ...styles.th, padding: "20px 40px" }}>Name</th>
                <th style={{ ...styles.th, padding: "20px 40px" }}>Email</th>
                <th style={{ ...styles.th, padding: "20px 40px" }}>Address</th>
                <th style={{ ...styles.th, padding: "20px 20px", textAlign: "center" }}>Action</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={{ ...styles.td, padding: "18px 40px", fontSize: 18 }}>{displayName}</td>
                <td style={{ ...styles.td, padding: "18px 40px", fontSize: 18 }}>{displayEmail}</td>
                <td style={{ ...styles.td, padding: "18px 40px", fontSize: 18, wordBreak: "break-all" }}>{displayAddress}</td>
                <td style={{ ...styles.td, textAlign: "center" }}></td>
              </tr>
              {savedAddresses.map((entry) => (
                <tr key={entry.addressID}>
                  <td style={{ ...styles.td, padding: "18px 40px", fontSize: 18 }}>{entry.name}</td>
                  <td style={{ ...styles.td, padding: "18px 40px", fontSize: 18 }}>{entry.email || "-"}</td>
                  <td style={{ ...styles.td, padding: "18px 40px", fontSize: 18, wordBreak: "break-all" }}>{entry.address}</td>
                  <td style={{ ...styles.td, textAlign: "center" }}>
                    <button
                      onClick={() => handleDelete(entry.addressID)}
                      style={{
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                        color: "#e3343a",
                        fontSize: 20,
                        padding: 0,
                        transition: "color 0.18s, transform 0.18s",
                      }}
                      title="Delete address"
                      onMouseEnter={e => (e.currentTarget.style.color = "#b91c1c")}
                      onMouseLeave={e => (e.currentTarget.style.color = "#e3343a")}
                    >
                      <FaTrashAlt />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}