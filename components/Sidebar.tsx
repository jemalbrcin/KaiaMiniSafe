"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useGlobal } from '../src/context/GlobalContext';
import { useRouter } from 'next/navigation';

const navItems = [
  { name: 'Dashboard', href: '/dashboard' },
  { name: 'Addressbook', href: '/addressbook' },
];

const sidebarBg = '#a7a79b'; // Match Navbar color
const activeBg = '#888'; // Slightly darker for active

export default function Sidebar() {
  const pathname = usePathname();
  const { user, isConnected, disconnect } = useGlobal();
  const router = useRouter();

  const deleteCookie = async () => {
    try {
      const response = await fetch('/api/logout', {
        method: 'POST',
        credentials: 'include', // Important for cookies
      });
      
      if (!response.ok) {
        throw new Error('Failed to delete cookie');
      }
    } catch (error) {
      console.error('Error deleting cookie:', error);
    }
  };

  const handleDisconnect = async () => {
    try {
      await deleteCookie();
      await disconnect();
      router.push('/');
    } catch (error) {
      console.error("Error disconnecting:", error);
    }
  };

  return (
    <aside
      className="bg-[var(--sidebar)] text-[var(--foreground)] border-r-4 border-[var(--accent)]"
      style={{
        width: '220px',
        height: '100vh',
        minHeight: '100%',
        padding: '32px 0',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '2px 0 8px rgba(0,0,0,0.05)',
        justifyContent: 'space-between',
      }}
    >
      <nav style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {navItems.map(item => (
          <Link key={item.name} href={item.href}>
            <span style={{
              padding: '12px 32px',
              background: pathname === item.href ? activeBg : 'none',
              borderRadius: 8,
              color: '#444',
              textDecoration: 'none',
              fontWeight: pathname === item.href ? 'bold' : 'normal',
              transition: 'background 0.2s',
              display: 'block',
            }}>
              {item.name}
            </span>
          </Link>
        ))}
      </nav>
      {isConnected && user && (
        <button
          onClick={handleDisconnect}
          style={{ margin: '24px', marginTop: 'auto' }}
          className="bg-red-600 hover:bg-red-800 text-white px-4 py-2 rounded-lg transition-colors border border-red-600"
        >
          Disconnect
        </button>
      )}
    </aside>
  );
}
