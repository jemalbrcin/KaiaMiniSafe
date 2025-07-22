"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function InviteOwnerForm({ user, wallet }) {
    const [inviteeEmail, setInviteeEmail] = useState('');
    const [formState, setFormState] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const router = useRouter();

    const handleCancel = () => {
        console.log('Cancel clicked');
        router.push('/dashboard');
    }

    const sendInvitation = async () => {
        setIsSubmitting(true);

        try {
            const response = await fetch('/api/Multisig/invite-owner', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: inviteeEmail,
                    walletId: wallet.walletID,
                    userId: user.userID
                })
            });

            const result = await response.json();

            if (response.ok) {
                router.push('/dashboard');
            } else {
                setFormState({ error: result.error });
            }
        } catch (error) {
            setFormState({ error: 'Error inviting owner.' });
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-gradient-to-br from-[#232a36] to-[#181c24] rounded-lg p-6 w-full max-w-md border border-[var(--card-border)]">
                <h2 className="text-2xl font-bold text-white mb-4">Invite Owner</h2>
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">Safe Account</label>
                        <input
                            type="text"
                            value={wallet.name}
                            readOnly
                            className="w-full px-3 py-2 bg-[#1a1a1a] border border-[var(--card-border)] rounded-lg text-gray-400 cursor-not-allowed"
                            placeholder={wallet.name}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">Invitee Email</label>
                        <input
                            type="email"
                            value={inviteeEmail}
                            onChange={(e) => setInviteeEmail(e.target.value)}
                            className="w-full px-3 py-2 bg-[#1a1a1a] border border-[var(--card-border)] rounded-lg text-white focus:border-[var(--accent)] focus:outline-none"
                            placeholder="Enter invitee's email"
                        />
                    </div>
                    {formState.error && (
                        <div className="text-red-500 text-sm">{formState.error}</div>
                    )}
                    <div className="text-sm text-gray-400">
                        <p>• The invitee will receive an email with a link to accept the invitation.</p>
                        <p>• They will need to have a Web3Auth account and be able to sign transactions.</p>
                    </div>
                </div>
                <div className="flex gap-3 mt-6">
                    <button
                        onClick={handleCancel}
                        className="flex-1 px-4 py-2 border border-[var(--card-border)] text-gray-300 rounded-lg hover:bg-[#2a2a2a] transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={sendInvitation}
                        disabled={!inviteeEmail.trim() || isSubmitting}
                        className="flex-1 px-4 py-2 border border-[var(--card-border)] text-gray-300 rounded-lg hover:bg-[#2a2a2a] transition-colors"
                    >
                        {isSubmitting ? 'Sending...' : 'Send Invitation'}
                    </button>
                </div>
            </div>
        </div>
    )
}