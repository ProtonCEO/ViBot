// app/shared/page.tsx
'use client';

import { Suspense } from 'react';
import SharedChatContent from './SharedChatContent';

export default function SharedChatPage() {
  return (
    <Suspense fallback={<div>Loading shared chat...</div>}>
      <SharedChatContent />
    </Suspense>
  );
}
