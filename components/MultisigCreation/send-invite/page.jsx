"use client";

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import SuccessPopup from '../../ui/SuccessPopup.jsx';

export default function InviteOwnerForm({ user, wallet }) {
    const [inviteeEmail, setInviteeEmail] = useState('');
    const [formState, setFormState] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showPopup, setShowPopup] = useState(false);
    const [popupData, setPopupData] = useState({ title: '', message: '', type: 'success' });
    const [addressBook, setAddressBook] = useState([]);
    const [showDropdown, setShowDropdown] = useState(false);
    const [filteredEmails, setFilteredEmails] = useState([]);
    const inputRef = useRef(null);
    const router = useRouter();
    const mailtoRef = useRef(null); 
    useEffect(() => {
        // Fetch addressbook on mount
        const fetchAddressBook = async () => {
            try {
                const res = await fetch('/api/address');
                const data = await res.json();
                if (Array.isArray(data.addresses)) {
                    setAddressBook(data.addresses);
                }
            } catch (err) {
                // ignore
            }
        };
        fetchAddressBook();
    }, []);

    useEffect(() => {
        // Filter emails as user types
        if (inviteeEmail.trim() === "") {
            setFilteredEmails(addressBook);
        } else {
            setFilteredEmails(
                addressBook.filter(entry =>
                    entry.email &&
                    entry.email.toLowerCase().includes(inviteeEmail.toLowerCase())
                )
            );
        }
    }, [inviteeEmail, addressBook]);

    // Hide dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (inputRef.current && !inputRef.current.contains(event.target)) {
                setShowDropdown(false);
            }
        };
        if (showDropdown) {
            document.addEventListener("mousedown", handleClickOutside);
        }
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [showDropdown]);

    const handleCancel = () => {
        router.push('/dashboard');
    };

    const handleDropdownSelect = (email) => {
        setInviteeEmail(email);
        setShowDropdown(false);
    };

    const handleInputFocus = () => {
        setShowDropdown(true);
    };

    const sendInvitation = async () => {
        setIsSubmitting(true);
        setFormState({});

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
                setPopupData({
                    title: 'Invitation Sent!',
                    message: `Invitation has been sent successfully to ${inviteeEmail}. They will receive an email with instructions to join the Safe Account.`,
                    type: 'success'
                });
                setShowPopup(true);

                // Set mailto link in ref before clearing email
                const subject = `Invitation to join Safe Account: ${wallet.name}`;
                const body = `Hello,\n\nYou have been invited to join the Safe Account "${wallet.name}".\n\nPlease click on the following link to accept the invitation:\nhttp://localhost:3000\nBest regards,\n${user.name}`;
                mailtoRef.current = `mailto:${encodeURIComponent(inviteeEmail)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

                setInviteeEmail('');
            } else {
                setPopupData({
                    title: 'Invitation Failed',
                    message: result.error || 'Failed to send invitation. Please try again.',
                    type: 'error'
                });
                setShowPopup(true);
                setFormState({ error: result.error });
            }
        } catch (error) {
            setPopupData({
                title: 'Error',
                message: 'Network error occurred. Please check your connection and try again.',
                type: 'error'
            });
            setShowPopup(true);
            setFormState({ error: 'Error inviting owner.' });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-black via-[#23272f] to-[#23272f] text-[var(--foreground)] flex flex-col font-sans">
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
                        <div ref={inputRef} className="relative">
                            <label className="block text-sm font-medium text-gray-300 mb-2">Invitee Email</label>
                            <input
                                type="email"
                                value={inviteeEmail}
                                onChange={(e) => setInviteeEmail(e.target.value)}
                                onFocus={handleInputFocus}
                                className="w-full px-3 py-2 bg-[#1a1a1a] border border-[var(--card-border)] rounded-lg text-white focus:border-[var(--accent)] focus:outline-none"
                                placeholder="Enter invitee's email"
                                autoComplete="off"
                            />
                            {showDropdown && filteredEmails.length > 0 && (
                                <ul className="absolute z-10 left-0 right-0 bg-[#232a36] border border-[#232a36] rounded-lg mt-1 max-h-48 overflow-y-auto shadow-lg">
                                    {filteredEmails.map((entry) => (
                                        <li
                                            key={entry.email}
                                            className="px-4 py-2 cursor-pointer hover:bg-[#2563eb] hover:text-white transition"
                                            onClick={() => handleDropdownSelect(entry.email)}
                                        >
                                            {entry.email ? `${entry.email} (${entry.name})` : entry.name}
                                        </li>
                                    ))}
                                </ul>
                            )}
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
                {/* Success/Error Popup */}
                {showPopup && (
                    <SuccessPopup
                        isOpen={showPopup}
                        title={popupData.title}
                        message={popupData.message}
                        type={popupData.type}
                        onClose={() => {
                            setShowPopup(false);
                            if (mailtoRef.current) {
                                window.location.href = mailtoRef.current;
                                mailtoRef.current = null;
                            }
                        }}
                    />
                )}
            </div>
        </div>
    );
}