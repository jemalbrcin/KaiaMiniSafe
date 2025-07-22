import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "../../components/Navbar"; 
import SidebarWrapper from '../../components/SidebarWrapper';
import { Providers } from '../context/Providers';

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Kaia Mini Safe",
  description: "Kaia",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ background: 'var(--background)', color: 'var(--foreground)' }}>
        <Providers>
          <Navbar />
          <div style={{ display: 'flex', flex: 1 }}>
            <SidebarWrapper />
            <div style={{ flex: 1 }}>
              {children}
            </div>
          </div>
        </Providers>
      </body>
    </html>
  );
}


