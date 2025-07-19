'use client'

import { Suspense } from 'react'
import ChatContent from './content'

export default function ChatPage() {
  return (
    <Suspense fallback={<div className="p-4 text-center">Loading chat…</div>}>
      <ChatContent />
    </Suspense>
  )
}
