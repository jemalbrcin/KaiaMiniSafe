"use client";
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

const navItems = [
  { name: 'Dashboard', href: '/dashboard', icon: '📊' },
  { name: 'Address Book', href: '/addressbook', icon: '📒' },
  { name: 'Transactions', href: '/transactions', icon: '💸' },
  { name: 'Profile', href: '/profile', icon: '👤' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(true);

  return (
    <aside
      onMouseEnter={() => setCollapsed(false)}
      onMouseLeave={() => setCollapsed(true)}
      style={{
        background: "#181A20",
        width: collapsed ? 68 : 220,
        minWidth: collapsed ? 68 : 220,
        height: '100vh',
        padding: '32px 0',
        display: 'flex',
        flexDirection: 'column',
        transition: 'width 0.25s cubic-bezier(.4,2,.6,1), min-width 0.25s cubic-bezier(.4,2,.6,1)',
        borderRight: '1px solid #232a36',
        zIndex: 20,
      }}
    >
      <nav
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 4,
          flex: 1,
          justifyContent: 'flex-start',
        }}
      >

      {navItems.map(item => (
        <Link key={item.href} href={item.href} legacyBehavior>
          <a
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              padding: collapsed ? '12px 0 12px 0' : '12px 32px',
              borderRadius: 12,
              background: pathname === item.href ? '#232a36' : 'transparent',
              color: pathname === item.href ? '#fff' : '#b0b3b8',
              fontWeight: 600,
              fontSize: 18,
              textDecoration: 'none',
              margin: '2px 8px',
              transition: 'background 0.18s, color 0.18s, padding 0.25s cubic-bezier(.4,2,.6,1)',
              position: 'relative',
              minHeight: 48,
              justifyContent: collapsed ? 'center' : 'flex-start',
              cursor: 'pointer',
            }}
            onMouseEnter={e => {
              if (pathname !== item.href) {
                (e.currentTarget as HTMLElement).style.background = "#232a36";
                (e.currentTarget as HTMLElement).style.color = "#fff";
              }
            }}
            onMouseLeave={e => {
              if (pathname !== item.href) {
                (e.currentTarget as HTMLElement).style.background = "transparent";
                (e.currentTarget as HTMLElement).style.color = "#b0b3b8";
              }
            }}
          >
            <span style={{ fontSize: 22, minWidth: 28, textAlign: 'center' }}>{item.icon}</span>
            {!collapsed && <span style={{ whiteSpace: 'nowrap', transition: 'opacity 0.18s' }}>{item.name}</span>}
          </a>
        </Link>
        ))}
      </nav>
    </aside>
  );
}