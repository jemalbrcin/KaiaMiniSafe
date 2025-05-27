"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function RegisterForm() {
  const [formState, setFormState] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const formData = new FormData(e.target);
    const data = {
      name: formData.get('name'),
      email: formData.get('email'),
      address: formData.get('address')
    };

    try {
      const response = await fetch('/api', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });

      const result = await response.json();
      
      if (response.ok) {
        router.push('/homepage');
      } else {
        setFormState({ error: result.error });
      }
    } catch (error) {
      setFormState({ error: 'Registration failed. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-xs mx-auto">
      <input
        type="text"
        name="name"
        placeholder="Full Name"
        required
        className="w-full border border-gray-300 rounded-lg px-4 py-2 mb-3 text-sm text-black placeholder:text-gray-400"
      />
      <input
        type="email"
        name="email"
        placeholder="name@example.com"
        required
        className="w-full border border-gray-300 rounded-lg px-4 py-2 mb-3 text-sm text-black placeholder:text-gray-400"
      />
      <input
        type="text"
        name="address"
        placeholder="Wallet Address"
        required
        className="w-full border border-gray-300 rounded-lg px-4 py-2 mb-3 text-sm text-black placeholder:text-gray-400"
      />
      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full bg-lime-400 text-black rounded-lg px-4 py-2 mb-3 hover:bg-lime-500 transition-colors disabled:opacity-50"
      >
        {isSubmitting ? 'Registering...' : 'Register'}
      </button>
      
      {formState?.error && (
        <p className="text-red-500 text-sm mb-2">{formState.error}</p>
      )}
    </form>
  );
}
