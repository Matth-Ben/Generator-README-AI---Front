'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';

export function Header() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
      router.push('/login');
    } catch (err) {
      console.error('Logout failed:', err);
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo/Brand */}
          <Link href="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">R</span>
            </div>
            <span className="font-bold text-lg text-slate-900">README AI</span>
          </Link>

          {/* Navigation and User Section */}
          <div className="flex items-center space-x-6">
            {user ? (
              <>
                {/* Navigation Links */}
                <nav className="hidden md:flex items-center space-x-6">
                  <Link href="/qna/step-1" className="text-slate-600 hover:text-slate-900 text-sm font-medium">
                    Generate
                  </Link>
                </nav>

                {/* User Info and Logout */}
                <div className="flex items-center space-x-4 pl-6 border-l border-slate-200">
                  <div className="text-right">
                    <p className="text-sm font-medium text-slate-900">{user.email}</p>
                    <p className="text-xs text-slate-500">Logged in</p>
                  </div>
                  <Button
                    onClick={handleLogout}
                    disabled={isLoggingOut}
                    variant="outline"
                    className="text-sm"
                  >
                    {isLoggingOut ? 'Logging out...' : 'Logout'}
                  </Button>
                </div>
              </>
            ) : (
              <>
                {/* Auth Links */}
                <Link href="/login" className="text-slate-600 hover:text-slate-900 text-sm font-medium">
                  Sign In
                </Link>
                <Link href="/signup">
                  <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                    Sign Up
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
