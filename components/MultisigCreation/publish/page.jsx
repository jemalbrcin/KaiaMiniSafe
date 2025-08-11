"use client";
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import LoadingPopup from '../../ui/LoadingPopup.jsx';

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
  const [showLoading, setShowLoading] = useState(false);
  const [walletBalance, setWalletBalance] = useState('0.00');
  const [balanceLoading, setBalanceLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  // Get wallet address from localStorage or user context
  let walletAddress = null;
  if (typeof window !== 'undefined') {
    const storedUser = localStorage.getItem('web3auth_user');
    if (storedUser) {
      try {
        const parsed = JSON.parse(storedUser);
        walletAddress = parsed.address || parsed.derivedAddress || null;
      } catch {
        walletAddress = null;
      }
    }
  }

  useEffect(() => {
    const fetchSafeDetails = async () => {
      try {
        const response = await fetch(`/api/Multisig/${walletID}/details`);
        const data = await response.json();
        setSafeDetails({
          name: data.name,
          address: data.address,
          threshold: data.threshold ?? 1,
          totalOwners: data.totalOwners
        });
        setLoading(false);
      } catch (error) {
        console.error('Error fetching safe details:', error);
      }
    };
    fetchSafeDetails();
  }, [walletID]);

  // Fetch wallet balance (same logic as Navbar)
  useEffect(() => {
    const fetchWalletBalance = async (address) => {
      try {
        setBalanceLoading(true);
        const Web3 = (await import('web3')).default;
        const web3 = new Web3('https://public-en-kairos.node.kaia.io');
        const balanceWei = await web3.eth.getBalance(address);
        const balanceKlay = web3.utils.fromWei(balanceWei, 'ether');
        setWalletBalance(parseFloat(balanceKlay).toFixed(4));
      } catch {
        setWalletBalance('0.00');
      } finally {
        setBalanceLoading(false);
      }
    };
    if (walletAddress) fetchWalletBalance(walletAddress);
  }, [walletAddress]);

  const handleThresholdChange = (e) => {
    const value = parseInt(e.target.value);
    setSafeDetails(prev => ({
      ...prev,
      threshold: value
    }));
  };

  const handlePublish = async () => {
    setError('');
    if (balanceLoading) {
      setError('Checking balance, please wait...');
      return;
    }
    if (parseFloat(walletBalance) < 1) {
      setError('Insufficient balance. You need more than 1 KAIA to create a multisig.');
      return;
    }
    setShowLoading(true);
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
      setError('Failed to publish safe account. Please try again.');
    } finally {
      setShowLoading(false);
    }
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="min-h-screen min-w-full w-full flex flex-col bg-gradient-to-br from-black via-[#23272f] to-[#23272f] text-[var(--foreground)] font-sans">
      <LoadingPopup isOpen={showLoading} message="Creating multisig wallet. This may take a minute..." />
      <div className="flex-1 flex items-center justify-center w-full">
        <div className="max-w-2xl w-full mx-auto p-6 bg-[#1c2128] rounded-lg shadow-xl mt-12 mb-12">
          <h1 className="text-2xl font-bold text-[#acbac7] mb-6">
            Publish & Activate Safe Account
          </h1>

          <div className="bg-[#22272e] p-6 rounded-lg mb-6">
            <h2 className="text-xl text-[#acbac7] mb-4">{safeDetails.name}</h2>
            <div className="space-y-3 text-[#768390]">
              <p>Total Owners for Multisig: {safeDetails.totalOwners}</p>
              <p className="font-mono text-sm">{safeDetails.address}</p>
              <p>
                <span className="font-semibold text-[#acbac7]">Your KAIA Balance: </span>
                {balanceLoading ? (
                  <span className="text-yellow-400">Checking...</span>
                ) : (
                  <span className={parseFloat(walletBalance) < 1 ? "text-red-400" : "text-green-400"}>
                    {walletBalance} KAIA
                  </span>
                )}
              </p>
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

          {error && (
            <div className="mb-4 text-red-500 font-semibold text-center">{error}</div>
          )}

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
              disabled={showLoading || balanceLoading}
            >
              Publish & Activate
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}