"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import SuccessPopup from '../../ui/SuccessPopup.jsx';
import { useGlobal } from '../../../src/context/GlobalContext';

export default function InvitationsComponent() {
    const { refreshInvitationData, refreshSafeAccountData, invitationCount } = useGlobal();
    const [receivedInvitations, setReceivedInvitations] = useState([]);
    const [sentInvitations, setSentInvitations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showAcceptModal, setShowAcceptModal] = useState(false);
    const [selectedInvitation, setSelectedInvitation] = useState(null);
    const [userPublicKey, setUserPublicKey] = useState('');
    const [showPopup, setShowPopup] = useState(false);
    const [popupData, setPopupData] = useState({ title: '', message: '', type: 'success' });

    useEffect(() => {
        const fetchUserPublicKey = async () => {
            try {
                const response = await fetch('/api/user');
                if (!response.ok) {
                    throw new Error('Failed to fetch user public key');
                }
                const data = await response.json();
                setUserPublicKey(data.publicKey);
            } catch (err) {
                console.error('Error fetching user public key:', err);
            }
        };
        fetchUserPublicKey();
        const fetchAllInvitations = async () => {
            try {
                const [receivedRes, sentRes] = await Promise.all([
                    fetch('/api/Multisig/invitations/pending'),
                    fetch('/api/Multisig/invitations/sent')
                ]);

                const receivedData = await receivedRes.json();
                const sentData = await sentRes.json();

                if (!receivedRes.ok || !sentRes.ok) {
                    throw new Error('Failed to fetch invitations');
                }

                setReceivedInvitations(receivedData);
                setSentInvitations(sentData);
            } catch (err) {
                console.error('Error fetching invitations:', err);
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchAllInvitations();
    }, []);

    // Re-fetch invitations when global invitation count changes
    useEffect(() => {
        const fetchAllInvitations = async () => {
            try {
                const [receivedRes, sentRes] = await Promise.all([
                    fetch('/api/Multisig/invitations/pending'),
                    fetch('/api/Multisig/invitations/sent')
                ]);

                const receivedData = await receivedRes.json();
                const sentData = await sentRes.json();

                if (!receivedRes.ok || !sentRes.ok) {
                    throw new Error('Failed to fetch invitations');
                }

                setReceivedInvitations(receivedData);
                setSentInvitations(sentData);
            } catch (err) {
                console.error('Error fetching invitations:', err);
                setError(err.message);
            }
        };

        if (invitationCount !== null) {
            fetchAllInvitations();
        }
    }, [invitationCount]);

    const handleAcceptInvitation = async (invitation) => {
        setSelectedInvitation(invitation);
        setShowAcceptModal(true);
    };

    const handleConfirmAccept = async () => {
        try {
            const response = await fetch('/api/Multisig/invitations/accept', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    invitationID: selectedInvitation.invitationID,
                    publicKey: userPublicKey,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to accept invitation');
            }

            // Show success popup
            setPopupData({
                title: 'Invitation Accepted Successfully!',
                message: `You have successfully accepted the invitation to join "${selectedInvitation.walletName}". You are now a co-owner of this Safe Account.`,
                type: 'success'
            });
            setShowPopup(true);

            // Update the local state to remove the accepted invitation
            setReceivedInvitations(prev => 
                prev.filter(inv => inv.invitationID !== selectedInvitation.invitationID)
            );
            setShowAcceptModal(false);
            setSelectedInvitation(null);

            // Trigger live updates for dashboard
            refreshInvitationData(); // Decrease invitation count
            refreshSafeAccountData(); // Increase safe account count

        } catch (error) {
            console.error('Error accepting invitation:', error);
            // Show error popup
            setPopupData({
                title: 'Acceptance Failed',
                message: error.message || 'Failed to accept invitation. Please try again.',
                type: 'error'
            });
            setShowPopup(true);
            setError(error.message);
        }
    };

    const handleDeclineInvitation = async (invitationID) => {
        try {
            const response = await fetch('/api/Multisig/invitations/reject', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    invitationID: invitationID,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to reject invitation');
            }

            // Show rejection popup
            setPopupData({
                title: 'You rejected the invitation',
                message: 'The invitation has been declined and removed from your list.',
                type: 'success'
            });
            setShowPopup(true);

            // Update the local state to remove the rejected invitation
            setReceivedInvitations(prev => 
                prev.filter(inv => inv.invitationID !== invitationID)
            );

            // Trigger live updates for dashboard  
            refreshInvitationData(); // Decrease invitation count

        } catch (error) {
            console.error('Error rejecting invitation:', error);
            // Show error popup
            setPopupData({
                title: 'Rejection Failed',
                message: error.message || 'Failed to reject invitation. Please try again.',
                type: 'error'
            });
            setShowPopup(true);
            setError(error.message);
        }
    };



    if (loading) {
        return <div className="text-gray-400 mt-8">Loading invitations...</div>;
    }

    if (error) {
        return <div className="text-red-500 mt-8">Error: {error}</div>;
    }

    return (
        <>
        <div className="space-y-8">
            {/* Received Invitations */}
            {receivedInvitations.length > 0 ? (
                <div className="space-y-6">
                    <h3 className="text-lg font-semibold text-white mb-4">Pending Invitations</h3>
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {receivedInvitations.map((invitation) => (
                            <div key={invitation.invitationID} className="bg-gradient-to-br from-[#232a36] to-[#181c24] rounded-lg p-6 border border-[var(--card-border)]">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="w-10 h-10 bg-gradient-to-br from-[var(--accent)] to-[var(--accent2)] rounded-lg flex items-center justify-center">
                                        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                        </svg>
                                    </div>
                                    <span className="text-yellow-500 text-sm font-medium">Pending</span>
                                </div>
                                <h3 className="text-lg font-semibold text-white mb-2">Safe Account: {invitation.walletName}</h3>
                                <p className="text-gray-500 text-xs mb-4">Email: {invitation.email}</p>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => handleAcceptInvitation(invitation)}
                                        className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg transition-colors"
                                    >
                                        Accept
                                    </button>
                
                                    <button
                                        onClick={() => handleDeclineInvitation(invitation.invitationID)}
                                        className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-colors"
                                    >
                                        Decline
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            ) : null}

            {/* Sent Invitations */}
            {sentInvitations.length > 0 ? (
                <div className="space-y-6">
                    <h3 className="text-lg font-semibold text-white mb-4">Sent Invitations</h3>
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {sentInvitations.map((invitation) => (
                            <div key={invitation.invitationID} className="bg-gradient-to-br from-[#232a36] to-[#181c24] rounded-lg p-6 border border-[var(--card-border)]">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg flex items-center justify-center">
                                        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                                        </svg>
                                    </div>
                                    <span className="text-blue-400 text-sm font-medium">Sent</span>
                                </div>
                                <h3 className="text-lg font-semibold text-white mb-2">{invitation.walletName || `Safe Account #${invitation.walletID}`}</h3>
                                <p className="text-gray-400 text-sm mb-2">To: {invitation.email}</p>
                                <p className="text-gray-500 text-xs mb-4 font-mono">{invitation.walletAddress}</p>
                                <div className="text-center">
                                    <span className="text-gray-400 text-sm">
                                        Status: {invitation.status.charAt(0).toUpperCase() + invitation.status.slice(1)}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            ) : null}

            {/* No Invitations Message */}
            {!receivedInvitations.length && !sentInvitations.length && (
                <div className="text-center py-12">
                    <div className="w-16 h-16 bg-gradient-to-br from-[var(--accent)] to-[var(--accent2)] rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                        </svg>
                    </div>
                    <h3 className="text-xl font-semibold text-white mb-2">No Invitations</h3>
                    <p className="text-gray-400">You don't have any invitations at the moment.</p>
                </div>
            )}
        </div>
            {/* Accept Invitation Modal */}
            {showAcceptModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
                    <div className="bg-[#1c2128] rounded-lg p-6 max-w-md w-full">
                        <h2 className="text-xl font-semibold text-white mb-4">Accept Invitation</h2>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-1">
                                    Public Key
                                </label>
                                <input
                                    type="text"
                                    value={userPublicKey}
                                    readOnly
                                    className="w-full px-3 py-2 bg-[#22272e] border border-[#444c56] rounded-lg text-white text-sm"
                                />
                                <p className="mt-1 text-xs text-gray-500">
                                    Auto-filled from your wallet (read-only). This public key will be used for multisig operations.
                                </p>
                            </div>
                            <div className="flex gap-3 mt-6">
                                <button
                                    onClick={() => setShowAcceptModal(false)}
                                    className="flex-1 px-4 py-2 bg-[#22272e] hover:bg-[#2d333b] text-white font-medium rounded-lg transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleConfirmAccept}
                                    className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg transition-colors"
                                >
                                    Accept Invitation
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
            
            {/* Success/Error Popup */}
            {showPopup && (
                <SuccessPopup 
                    isOpen={showPopup}
                    title={popupData.title}
                    message={popupData.message}
                    type={popupData.type}
                    onClose={() => setShowPopup(false)}
                />
            )}
    </>
    );
}