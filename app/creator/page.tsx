// app/creator/page.tsx
'use client';

import { Suspense } from 'react';
import CreatorContent from './CreatorContent';

export default function CreatorPage() {
  return (
    <Suspense fallback={<div>Loading creator page...</div>}>
      <CreatorContent />
    </Suspense>
  );
}
  