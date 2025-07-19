'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

type HistoryItem = {
  id: string
  message: string
  createdAt: string
  bot: {
    id: string
    name: string
    imageUrl?: string
  }
}

export default function HistoryPage() {
  const [history, setHistory] = useState<HistoryItem[]>([])
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    fetchHistory()
  }, [])

  const fetchHistory = async () => {
    try {
      const res = await fetch('/api/history', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`, // or your auth flow
        },
      })
      const data = await res.json()
      setHistory(data.history || [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <p className="text-center mt-10">Loading history...</p>
  }

  if (history.length === 0) {
    return <p className="text-center mt-10">No history found.</p>
  }

  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <header className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Your History</h1>
        <button
          onClick={() => router.push('/explore')}
          className="px-4 py-2 border rounded-xl hover:bg-black hover:text-white transition"
        >
          ← Back
        </button>
      </header>

      <section className="grid gap-4">
        {history.map((item) => (
          <div
            key={item.id}
            className="bg-white rounded-xl shadow-sm p-4 flex gap-4 hover:shadow-md transition"
          >
            <img
              src={item.bot.imageUrl || '/default-bot.png'}
              alt={item.bot.name}
              className="w-16 h-16 object-cover rounded-lg"
            />
            <div className="flex-1">
              <h2 className="font-semibold">{item.bot.name}</h2>
              <p className="text-gray-600 text-sm">{item.message}</p>
              <p className="text-gray-400 text-xs">
                {new Date(item.createdAt).toLocaleString()}
              </p>
            </div>
            <button
              onClick={() => router.push(`/chat?botId=${item.bot.id}`)}
              className="px-3 py-1 bg-black text-white rounded-xl text-xs hover:bg-gray-800 h-fit"
            >
              Chat Again →
            </button>
          </div>
        ))}
      </section>
    </main>
  )
}
