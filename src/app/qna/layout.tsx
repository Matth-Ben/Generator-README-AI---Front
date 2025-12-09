'use client';

import { Stepper } from '@/components/qna/Stepper';
import { ProtectedRoute } from '@/components/ProtectedRoute';

const STEPS = [
  { id: 1, label: 'General Info', href: '/qna/step-1' },
  { id: 2, label: 'Tech Stack', href: '/qna/step-2' },
  { id: 3, label: 'Auth', href: '/qna/step-3' },
  { id: 4, label: 'Features', href: '/qna/step-4' },
  { id: 5, label: 'Entities', href: '/qna/step-5' },
  { id: 6, label: 'API', href: '/qna/step-6' },
  { id: 7, label: 'Tests', href: '/qna/step-7' },
  { id: 8, label: 'Summary', href: '/qna/summary' },
];

export default function QnaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-slate-50">
        {/* Header */}
        <header className="bg-white border-b border-slate-200 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex items-center gap-3">
              <div className="text-2xl">📋</div>
              <h1 className="text-2xl font-bold text-slate-900">
                Project Configuration Wizard
              </h1>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid lg:grid-cols-4 gap-8">
            {/* Sidebar - Stepper */}
            <aside className="lg:col-span-1">
              <Stepper steps={STEPS} />
            </aside>

            {/* Main Content Area */}
            <main className="lg:col-span-3">
              <div className="bg-white rounded-lg shadow-md p-8">
                {children}
              </div>
            </main>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
