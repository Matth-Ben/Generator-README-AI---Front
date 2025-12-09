'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useMarkdowns } from '@/lib/hooks/useMarkdowns';
import { MarkdownList } from '@/components/MarkdownList';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export default function MarkdownsPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { markdowns, loading, error, refetch } = useMarkdowns();

  // Redirect if not authenticated
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-slate-900">My Markdowns</h1>
              <p className="mt-2 text-slate-600">
                Manage and view your generated README files
              </p>
            </div>
            <Link href="/qna/step-1">
              <Button className="bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2">
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 4v16m8-8H4"
                  />
                </svg>
                Generate New README
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <MarkdownList
          markdowns={markdowns}
          loading={loading}
          error={error}
          onRefresh={refetch}
        />

        {/* Quick Actions Card */}
        {markdowns.length > 0 && (
          <Card className="mt-8 p-6 bg-blue-50 border-blue-200">
            <h3 className="text-lg font-semibold text-blue-900">Tips</h3>
            <ul className="mt-4 space-y-2 text-sm text-blue-800">
              <li>✨ Click "View" to see your generated README in action</li>
              <li>✏️ Click "Edit" to make changes to your markdown</li>
              <li>🔄 Generate a new README by clicking the button above</li>
              <li>💾 Your READMEs are automatically saved to your account</li>
            </ul>
          </Card>
        )}
      </div>
    </div>
  );
}
