"use client";
import { useState } from "react";

export default function AddressList({ initialAddresses, userAddress }) {
  const [deleting, setDeleting] = useState(null);

  // Filter out any address that matches the user's own address
  const addresses = initialAddresses.filter((a) => a.address !== userAddress);

  const handleDelete = async (addressID) => {
    setDeleting(addressID);
    await fetch("/api/address", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ addressID }),
    });
    // No local state update; parent should refresh the list after deletion
    setDeleting(null);
  };

  if (addresses.length === 0) {
    return (
      <div className="text-center text-[var(--muted)] mt-6">No addresses saved yet.</div>
    );
  }

  return (
    <ul className="grid grid-cols-1 gap-6 mt-6">
      {addresses.map((addr) => (
        <li key={addr.addressID} className="bg-[var(--background)] rounded-2xl shadow-lg p-6 flex flex-row gap-6 items-center border border-[var(--accent)] hover:shadow-xl transition min-h-[110px]">
          <div className="flex flex-col flex-1">
            <div className="flex items-center gap-3 mb-2">
              <span className="inline-block w-3 h-3 rounded-full bg-[var(--accent)]"></span>
              <span className="font-bold text-lg text-[var(--accent)]">{addr.name}</span>
            </div>
            <div className="text-[var(--foreground)] break-all text-sm">{addr.address}</div>
          </div>
          <button
            onClick={() => handleDelete(addr.addressID)}
            disabled={deleting === addr.addressID}
            className="px-4 py-1 bg-red text-white rounded-full hover:bg-[var(--foreground)] hover:text-white transition disabled:opacity-50 text-sm font-semibold shadow border border-[var(--accent)]"
          >
            {deleting === addr.addressID ? "Deleting..." : "Delete"}
          </button>
        </li>
      ))}
    </ul>
  );
}
