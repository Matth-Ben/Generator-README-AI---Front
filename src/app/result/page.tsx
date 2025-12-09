'use client';

import { Suspense } from 'react';
import ResultContent from '@/components/result/ResultContent';

export default function ResultPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ResultContent />
    </Suspense>
  );
}
