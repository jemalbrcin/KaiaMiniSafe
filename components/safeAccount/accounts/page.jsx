"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useGlobal } from '../../../src/context/GlobalContext';

const STATUS_COLORS = {
  draft: "bg-yellow-500/20 text-yellow-500",
  pending: "bg-blue-500/20 text-blue-500",
  Active: "bg-green-500/20 text-green-500"  // Match the case from database
};

const STATUS_TEXTS = {
  draft: "Draft - Ready to invite owners",
  pending: "Pending - Ready to publish",
  Active: "Active - Ready for transactions"  // Match the case from database
};

const getStatusColor = (status) => STATUS_COLORS[status] || STATUS_COLORS.active;
const getStatusText = (status) => STATUS_TEXTS[status] || STATUS_TEXTS.active;

export default function SafeAccountsComponent() {
  const { safeAccountCount } = useGlobal(); // Listen to global count changes
  const [safeAccounts, setSafeAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creatorStatus, setCreatorStatus] = useState({});

  const checkCreatorStatus = async (walletID) => {
    try {
        const response = await fetch(`/api/Multisig/${walletID}/is-owner`);
        
        if (!response.ok) {
            throw new Error('Failed to validate creator status');
        }
        
        const data = await response.json();
        
        setCreatorStatus((prev) => ({
            ...prev,
            [walletID]: data.isCreator
        }));
        
        if (!data.isCreator) {
            alert("Only the creator of the safe account can publish it.");
            return false;
        }
        
        return data.isCreator;
    } catch (error) {
        console.error('Error checking creator status:', error);
        alert("Error validating creator status. Please try again.");
        return false;
    }
};

  const handlePublishClick = async (e, walletID) => {
    e.preventDefault();
    if (await checkCreatorStatus(walletID)) {
      window.location.href = `/create-safe/${walletID}/publish`;
    }
  };

  const fetchSafeAccountsWithInvitations = async () => {
  try {
    const [ownedRes, invitedRes] = await Promise.all([
      fetch("/api/Multisig/user"),
      fetch("/api/Multisig/user/invited")
    ]);

    const [ownedAccounts, invitedAccounts] = await Promise.all([
      ownedRes.json(),
      invitedRes.json()
    ]);

    const allAccounts = [...ownedAccounts, ...invitedAccounts];
    
    const accountsWithInvitations = await Promise.all(
      allAccounts.map(async (safe) => {
        const invitationsRes = await fetch(`/api/Multisig/${safe.walletID}/invitations`);
        const invitations = await invitationsRes.json();

        const pendingInvitationsCount = invitations.filter(inv => inv.status === 'pending').length;
        const acceptedInvitationsCount = invitations.filter(inv => inv.status === 'accepted').length;
        
        // Keep original safe status without modification
        const safeStatus = safe.status;
        
        return {
          ...safe,
          pendingInvitations: pendingInvitationsCount,
          totalOwners: 1 + acceptedInvitationsCount,
          status: safeStatus, // Use original safe status
          invitationStatus: pendingInvitationsCount === 0 && acceptedInvitationsCount > 0 ? 'ready' : 'waiting',
          isInvited: invitedAccounts.some(inv => inv.walletID === safe.walletID)
        };
      })
    );

    setSafeAccounts(accountsWithInvitations);
  } catch (error) {
    console.error('Error fetching data:', error);
  } finally {
    setLoading(false);
  }
};

  useEffect(() => {
    fetchSafeAccountsWithInvitations();
  }, []);

  // Re-fetch data when global safe account count changes (e.g., after accepting invitation)
  useEffect(() => {
    if (safeAccountCount > 0) {
      fetchSafeAccountsWithInvitations();
    }
  }, [safeAccountCount]);

  if (loading) {
    return <div className="text-gray-400 mt-8">Loading...</div>;
  }

  if (!safeAccounts.length) {
    return (
      <div className="text-center py-12">
        <EmptyStateComponent />
      </div>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mt-6">
      {safeAccounts.map((safe) => (
        <SafeAccountCard 
          key={safe.walletID}
          safe={safe}
          onPublishClick={handlePublishClick}
        />
      ))}
    </div>
  );
}

const EmptyStateComponent = () => (
  <>
    <div className="w-16 h-16 bg-gradient-to-br from-[var(--accent)] to-[var(--accent2)] rounded-full flex items-center justify-center mx-auto mb-4">
      <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
      </svg>
    </div>
    <h3 className="text-xl font-semibold text-white mb-2">No Safe Accounts Yet</h3>
    <p className="text-gray-400 mb-4">Create your first safe account to get started</p>
    <Link 
      href="/create-safe/P1"
      className="inline-block px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-bold rounded-lg hover:shadow-lg transform hover:scale-105 transition-all duration-300"
    >
      Create Safe Account
    </Link>
  </>
);

const SafeAccountCard = ({ safe, onPublishClick }) => (
  <div className="bg-gradient-to-br from-[#232a36] to-[#181c24] rounded-lg p-6 border border-[#333] hover:border-[var(--accent)] transition-all duration-300">
    <div className="flex items-center justify-between mb-4">
      <div className="w-10 h-10 bg-gradient-to-br from-[var(--accent)] to-[var(--accent2)] rounded-lg flex items-center justify-center">
        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
        </svg>
      </div>
      <span className={`text-sm font-medium px-4 py-2 rounded-lg ${getStatusColor(safe.status)}`}>
        {getStatusText(safe.status)}
      </span>
    </div>

    <h3 className="text-lg font-semibold text-white mb-2">{safe.name}</h3>
    <p className="text-gray-500 text-xs mb-4 font-mono break-all">{safe.address}</p>

    <div className="mb-4">
      <SafeAccountDetails safe={safe} />
    </div>

    <div className="flex gap-2">
      {safe.status.toLowerCase() === "active" ? (
          <Link 
            href={`/create-safe/${safe.walletID}/dashboard`}
            className="w-full px-3 py-2 bg-[var(--accent)] hover:bg-[var(--accent2)] text-white text-sm font-medium rounded-lg transition-colors text-center border border-white/20 hover:border-white/40"
          >
            Dashboard
          </Link>
        ) : (
          <>
            <Link 
              href={`/create-safe/${safe.walletID}/dashboard`}
              className="flex-1 px-3 py-2 bg-[var(--accent)] hover:bg-[var(--accent2)] text-white text-sm font-medium rounded-lg transition-colors text-center border border-white/20 hover:border-white/40"
            >
              Dashboard
            </Link>
          {safe.status === "draft" && (
            <Link
              href={`/create-safe/${safe.walletID}/send-invite`}
              className="flex-1 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors text-center"
            >
              Invite Owner
            </Link>
          )}
          {safe.status === "pending" && (
            <Link
              href="#"
              onClick={(e) => onPublishClick(e, safe.walletID)}
              className="flex-1 px-3 py-2 bg-purple-600 hover:bg-purple-700 text-white text-sm font-medium rounded-lg transition-colors text-center"
            >
              Publish
            </Link>
          )}
        </>
      )}
    </div>
  </div>
);

const SafeAccountDetails = ({ safe }) => (
  <div className="space-y-2 mb-4">
    <div className="flex justify-between text-sm">
      <span className="text-gray-400">Threshold:</span>
      <span className="text-white">{safe.threshold} of {safe.totalOwners}</span>
    </div>
    <div className="flex justify-between text-sm">
      <span className="text-gray-400">Owners:</span>
      <span className="text-white">{safe.totalOwners}</span>
    </div>
    <div className="flex justify-between text-sm">
      <span className="text-gray-400">Pending Invitations:</span>
      <span className="text-white">{safe.pendingInvitations}</span>
    </div>
  </div>
);