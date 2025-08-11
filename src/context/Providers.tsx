"use client";

import { ReactNode } from 'react';
import { GlobalProvider } from './GlobalContext';

interface ProvidersProps {
  children: ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  return (
    <GlobalProvider>
      {children}
    </GlobalProvider>
  );
}
