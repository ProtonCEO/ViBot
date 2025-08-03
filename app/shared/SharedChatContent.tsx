// app/shared/SharedChatContent.tsx
'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';

type Message = {
  id: string;
  text: string;
  createdAt?: string;
  sender?: string;
};

export default function SharedChatContent() {
  const searchParams = useSearchParams();
  const [messages, setMessages] = useState<Message[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!searchParams) return;

    const fetchShared = async () => {
      const id = searchParams.get('id');
      const token = searchParams.get('token');

      if (!id || !token) {
        setError('❌ Invalid or missing chat link.');
        setLoading(false);
        return;
      }

      try {
        const res = await fetch(`/api/shared-chat/get?id=${id}&token=${token}`);
        const data = await res.json();

        if (res.ok) {
          setMessages(data.messages);
        } else {
          setError(data.error || 'Something went wrong.');
        }
      } catch (err) {
        console.error(err);
        setError('Failed to load messages.');
      } finally {
        setLoading(false);
      }
    };

    fetchShared();
  }, [searchParams]);

  return (
    <div className="max-w-2xl mx-auto p-4">
      <h1 className="text-2xl font-bold mb-6">🔗 Shared Chat</h1>

      {error && (
        <div className="text-red-600 bg-red-50 p-3 rounded-md border border-red-200">
          {error}
        </div>
      )}

      {loading && !error ? (
        <p className="text-gray-500">⏳ Loading messages...</p>
      ) : null}

      {!loading && !error && messages.length === 0 && (
        <p className="text-gray-500">💬 No messages in this chat yet.</p>
      )}

      <div className="space-y-3">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className="bg-gray-100 p-3 rounded-md shadow-sm"
          >
            <p className="text-gray-800">{msg.text}</p>
            {msg.sender && (
              <p className="text-xs text-gray-500 mt-1">👤 {msg.sender}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
