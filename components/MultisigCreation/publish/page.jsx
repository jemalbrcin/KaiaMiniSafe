"use client";
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function PublishMultiSigForm({ walletID }) {
  const [safeDetails, setSafeDetails] = useState({
    name: '',
    currentOwners: 0,
    acceptedInvitations: 0,
    totalOwners: 0,
    address: '',
    threshold: 2
  });
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const fetchSafeDetails = async () => {
      try {
        const response = await fetch(`/api/Multisig/${walletID}/details`);
        const data = await response.json();
        setSafeDetails({
          name: data.name,
          address: data.address,
          threshold: data.threshold,
          totalOwners: data.totalOwners

        });
        setLoading(false);
      } catch (error) {
        console.error('Error fetching safe details:', error);
      }
    };
    fetchSafeDetails();
  }, [walletID]);

  const handleThresholdChange = (e) => {
    const value = parseInt(e.target.value);
    setSafeDetails(prev => ({
      ...prev,
      threshold: value
    }));
  };

  const handlePublish = async () => {
    try {
      const response = await fetch(`/api/Multisig/${walletID}/publish`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          threshold: safeDetails.threshold
        })
      });

      if (response.ok) {
        router.push(`/dashboard`);
      } else {
        throw new Error('Failed to publish safe account');
      }
    } catch (error) {
      console.error('Error publishing safe:', error);
      alert('Failed to publish safe account. Please try again.');
    }
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="max-w-2xl mx-auto p-6 bg-[#1c2128] rounded-lg shadow-xl">
      <h1 className="text-2xl font-bold text-[#acbac7] mb-6">
        Publish & Activate Safe Account
      </h1>

      <div className="bg-[#22272e] p-6 rounded-lg mb-6">
        <h2 className="text-xl text-[#acbac7] mb-4">{safeDetails.name}</h2>
        <div className="space-y-3 text-[#768390]">
          <p>Total Owners for Multisig: {safeDetails.totalOwners}</p>
          <p className="font-mono text-sm">{safeDetails.address}</p>
        </div>
      </div>

      <div className="mb-6">
        <h3 className="text-lg font-semibold text-[#acbac7] mb-2">
          Configure Threshold
        </h3>
        <select
          value={safeDetails.threshold}
          onChange={handleThresholdChange}
          className="w-full p-2 bg-[#22272e] border border-[#444c56] rounded text-[#acbac7]"
        >
          {[...Array(safeDetails.totalOwners)].map((_, i) => (
            <option key={i + 1} value={i + 1}>
              {i + 1} of {safeDetails.totalOwners}
            </option>
          ))}
        </select>
        <p className="text-sm text-[#768390] mt-2">
          This threshold will be required for all transactions once the safe account is activated
        </p>
        {safeDetails.threshold > 0 && safeDetails.threshold <= safeDetails.totalOwners && (
          <p className="text-sm text-green-500 mt-1">
            ✓ Threshold is valid (1 to {safeDetails.totalOwners})
          </p>
        )}
      </div>

      <div className="bg-[#22272e] p-4 rounded-lg mb-6">
        <h3 className="text-lg font-semibold text-[#acbac7] mb-3">
          Multisig Configuration
        </h3>
        <ul className="space-y-2 text-[#768390]">
          <li>• Public keys from {safeDetails.currentOwners} current owners</li>
          <li>• Public keys from {safeDetails.acceptedInvitations} accepted invitations</li>
          <li>• Total public keys for multisig: {safeDetails.totalOwners}</li>
          <li>• Threshold: {safeDetails.threshold} of {safeDetails.totalOwners}</li>
        </ul>
      </div>

      <div className="space-y-2 text-[#768390] mb-6">
        <p>• All invitations have been accepted</p>
        <p>• Multisig wallet will be created with all public keys</p>
        <p>• Threshold cannot be changed after publishing</p>
        <p>• Safe account will be activated immediately</p>
      </div>

      <div className="flex justify-end gap-4">
        <button
          onClick={() => router.back()}
          className="px-6 py-2 border border-[#444c56] rounded text-[#acbac7] hover:bg-[#22272e]"
        >
          Cancel
        </button>
        <button
          onClick={handlePublish}
          className="px-6 py-2 bg-purple-600 text-white rounded hover:bg-purple-700"
        >
          Publish & Activate
        </button>
      </div>
    </div>
  );
}