'use client';

import { ReactNode } from 'react';
import { AuthProvider } from '@/context/AuthContext';
import { Header } from '@/components/Header';

export function RootLayoutClient({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <Header />
      {children}
    </AuthProvider>
  );
}
