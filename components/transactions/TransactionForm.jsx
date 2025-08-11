"use client";
import { useState, useEffect, useRef } from 'react';
import { useGlobal } from '../../src/context/GlobalContext';
import Web3 from 'web3';

export default function TransactionForm({ onSuccess, onClose }) {
  const { user } = useGlobal();
  const [apiUser, setApiUser] = useState(null);
  const [addressBook, setAddressBook] = useState([]);
  const [walletBalance, setWalletBalance] = useState('0.00');
  const [balanceLoading, setBalanceLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [filteredAddresses, setFilteredAddresses] = useState([]);
  const inputRef = useRef(null);

  const [formData, setFormData] = useState({
    to_address: '',
    value: '',
    data: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Fetch user info
  useEffect(() => {
    async function fetchUserFromApi() {
      try {
        const res = await fetch('/api/me');
        if (res.ok) {
          const data = await res.json();
          setApiUser({ address: data.address, privateKey: data.privateKey });
        } else {
          setApiUser(null);
        }
      } catch (e) {
        setApiUser(null);
      }
    }
    fetchUserFromApi();
  }, []);

  // Fetch address book (fix: use correct API and response shape)
  useEffect(() => {
    async function fetchAddressBook() {
      try {
        const res = await fetch('/api/address');
        if (res.ok) {
          const data = await res.json();
          // The API returns { addresses: [...] }
          setAddressBook(Array.isArray(data.addresses) ? data.addresses : []);
        }
      } catch {
        setAddressBook([]);
      }
    }
    fetchAddressBook();
  }, []);

  // Fetch balance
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
    if (apiUser?.address) fetchWalletBalance(apiUser.address);
  }, [apiUser?.address]);

  // Filter address book as user types
  useEffect(() => {
    if (!formData.to_address.trim()) {
      setFilteredAddresses(addressBook);
    } else {
      setFilteredAddresses(
        addressBook.filter(entry =>
          entry.address.toLowerCase().includes(formData.to_address.toLowerCase()) ||
          (entry.name && entry.name.toLowerCase().includes(formData.to_address.toLowerCase()))
        )
      );
    }
  }, [formData.to_address, addressBook]);

  // Show dropdown on input focus if there are addresses
  const handleInputFocus = () => {
    if (filteredAddresses.length > 0) setShowDropdown(true);
  };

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

  const handleDropdownSelect = (address) => {
    setFormData(prev => ({ ...prev, to_address: address }));
    setShowDropdown(false);
  };

  function parseKlay(amount) {
    return Web3.utils.toWei(amount, 'ether');
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      if (!Web3.utils.isAddress(formData.to_address)) {
        throw new Error('Invalid Klaytn address');
      }
      if (isNaN(Number(formData.value)) || Number(formData.value) <= 0) {
        throw new Error('Invalid amount');
      }
      if (parseFloat(formData.value) > parseFloat(walletBalance)) {
        throw new Error('Amount exceeds your wallet balance');
      }
      const addressToUse = apiUser?.address;
      const privKeyToUse = apiUser?.privateKey;
      if (!addressToUse || !privKeyToUse) {
        throw new Error('User address or private key is missing. Please ensure your account is loaded correctly.');
      }
      const response = await fetch('/api/klaytn-transfer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to_address: formData.to_address,
          value: formData.value,
          data: formData.data,
          userAddress: addressToUse,
          userPrivateKey: privKeyToUse,
        }),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || 'Failed to send transaction');
      }
      setFormData({ to_address: '', value: '', data: '' });
      if (onSuccess) {
        setTimeout(() => {
          onSuccess();
        }, 1200);
      }
    } catch (err) {
      setError(err.message || 'Failed to create transaction');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5" style={{ boxShadow: "none", background: "transparent" }}>
      <h2 className="text-2xl font-bold mb-2 text-[var(--accent)]">Create Transaction</h2>
      {error && (
        <div className="mb-2 p-2 bg-red-100 text-red-700 rounded">{error}</div>
      )}
      {(!apiUser?.address || !apiUser?.privateKey) ? (
        <div className="mb-2 p-2 bg-yellow-100 text-yellow-800 rounded">
          Warning: User address or private key is missing. Please log in or reload your account.
        </div>
      ) : null}
      <div ref={inputRef} className="relative">
        <label className="block text-sm font-medium mb-1">To Address</label>
        <input
          type="text"
          value={formData.to_address}
          onChange={(e) => {
            setFormData(prev => ({ ...prev, to_address: e.target.value }));
            setShowDropdown(true);
          }}
          onFocus={handleInputFocus}
          className="w-full p-2 border border-[#232a36] rounded focus:ring-2 focus:ring-[var(--accent)] bg-[#23262f] text-white"
          placeholder="0x..."
          required
          autoComplete="off"
        />
        {/* Address book dropdown */}
        {showDropdown && filteredAddresses.length > 0 && (
          <ul className="absolute z-10 left-0 right-0 bg-[#232a36] border border-[#232a36] rounded-lg mt-1 max-h-48 overflow-y-auto shadow-lg">
            {filteredAddresses.map((entry, idx) => (
              <li
                key={entry.address + idx}
                className="px-4 py-2 cursor-pointer hover:bg-[#2563eb] hover:text-white transition"
                onMouseDown={() => handleDropdownSelect(entry.address)}
              >
                {entry.name ? `${entry.name} (${entry.address})` : entry.address}
              </li>
            ))}
          </ul>
        )}
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Amount (KAIA)</label>
        <input
          type="number"
          step="0.000000000000000001"
          value={formData.value}
          onChange={(e) => setFormData(prev => ({ ...prev, value: e.target.value }))}
          className="w-full p-2 border border-[#232a36] rounded focus:ring-2 focus:ring-[var(--accent)] bg-[#23262f] text-white"
          placeholder="0.0"
          required
        />
        <div className="text-xs text-gray-400 mt-1">
          {balanceLoading ? "Fetching balance..." : `Balance: ${walletBalance} KAIA`}
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Data (Optional)</label>
        <textarea
          value={formData.data}
          onChange={(e) => setFormData(prev => ({ ...prev, data: e.target.value }))}
          className="w-full p-2 border border-[#232a36] rounded focus:ring-2 focus:ring-[var(--accent)] bg-[#23262f] text-white"
          placeholder="0x..."
          rows={3}
        />
      </div>
      <div className="flex justify-between mt-8 gap-2">
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="w-1/2 bg-red-600 text-white py-2 px-4 rounded hover:bg-red-700 transition-all font-semibold"
            style={{ transition: "background 0.2s, transform 0.12s" }}
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-1/2 bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700 transition-all disabled:opacity-50 font-semibold"
          style={{ transition: "background 0.2s, transform 0.12s" }}
        >
          {isSubmitting ? 'Transferring...' : 'Transfer'}
        </button>
      </div>
    </form>
  );
}