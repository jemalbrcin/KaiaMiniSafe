"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AddressForm() {
  const [formState, setFormState] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const formData = new FormData(e.target);
    const data = {
      name: formData.get('name'),
      address: formData.get('address')
    };

    try {
      const response = await fetch('/api/address', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      const result = await response.json();
      if (response.ok) {
        setFormState({});
        // Optionally show a success message before redirect
        setTimeout(() => router.push('/addressbook'), 500);
      } else {
        setFormState({ error: result.error });
      }
    } catch (error) {
      setFormState({ error: 'Error adding address in the address book.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-xs mx-auto bg-[var(--background)] p-6 rounded-xl border border-[var(--accent)] shadow-lg">
      <input
        type="text"
        name="name"
        placeholder="Full Name"
        required
        className="w-full border border-[var(--accent)] rounded-lg px-4 py-2 mb-3 text-sm text-[var(--foreground)] bg-[var(--background)] placeholder:text-[var(--accent)]"
      />
      
      <input
        type="text"
        name="address"
        placeholder="Wallet Address"
        required
        className="w-full border border-[var(--accent)] rounded-lg px-4 py-2 mb-3 text-sm text-[var(--foreground)] bg-[var(--background)] placeholder:text-[var(--accent)]"
      />
      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full border border-[var(--accent) text-[var(--text)] rounded-lg px-4 py-2 mb-3 hover:bg-white hover:text-black transition-colors disabled:opacity-50 font-bold"
      >
        {isSubmitting ? 'Adding...' : 'Add'}
      </button>
      
      {formState?.error && (
        <p className="text-[var(--accent)] text-sm mb-2">{formState.error}</p>
      )}
    </form>
  );
}
