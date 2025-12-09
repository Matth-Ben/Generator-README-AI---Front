'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

/**
 * QNA Root Page
 * Redirects to the first step of the Q&A wizard
 */
export default function QNAPage() {
  const router = useRouter();

  useEffect(() => {
    // Redirect to step 1
    router.push('/qna/step-1');
  }, [router]);

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-slate-600">Loading Q&A wizard...</p>
      </div>
    </div>
  );
}
