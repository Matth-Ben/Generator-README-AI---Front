'use client';

import React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Markdown } from '@/lib/hooks/useMarkdowns';
import { formatDate, formatRelativeTime } from '@/lib/utils/dateFormatting';

interface MarkdownListProps {
  markdowns: Markdown[];
  loading: boolean;
  error: string | null;
  onRefresh: () => Promise<void>;
}

export function MarkdownList({ markdowns, loading, error, onRefresh }: MarkdownListProps) {
  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-600">Loading markdowns...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-red-50 border border-red-200 rounded-md">
        <p className="text-sm text-red-700">{error}</p>
        <Button onClick={onRefresh} className="mt-2 bg-red-600 hover:bg-red-700">
          Try Again
        </Button>
      </div>
    );
  }

  if (markdowns.length === 0) {
    return (
      <div className="text-center py-12">
        <svg
          className="mx-auto h-12 w-12 text-slate-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
          />
        </svg>
        <h3 className="mt-4 text-lg font-medium text-slate-900">No markdowns yet</h3>
        <p className="mt-1 text-slate-500">Get started by creating your first README markdown</p>
        <Link href="/qna/step-1" className="mt-4 inline-block">
          <Button className="bg-blue-600 hover:bg-blue-700 text-white">
            Generate Your First README
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {markdowns.map((markdown) => (
        <Card key={markdown.id} className="p-6 hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-slate-900">{markdown.projectName}</h3>
              <p className="mt-1 text-slate-600 line-clamp-2">{markdown.description}</p>
              <div className="mt-4 flex items-center gap-4 text-sm text-slate-500">
                <span title={new Date(markdown.createdAt).toLocaleString()}>
                  Created: {formatDate(markdown.createdAt)}
                </span>
                <span title={new Date(markdown.updatedAt).toLocaleString()}>
                  Updated: {formatDate(markdown.updatedAt)} ({formatRelativeTime(markdown.updatedAt)})
                </span>
              </div>
            </div>
            <div className="flex gap-2 ml-4">
              <Link href={`/result/${markdown.id}`}>
                <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                  View
                </Button>
              </Link>
              <Link href={`/edit/${markdown.id}`}>
                <Button className="bg-slate-200 hover:bg-slate-300 text-slate-900">
                  Edit
                </Button>
              </Link>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
