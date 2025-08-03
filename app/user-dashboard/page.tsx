'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

type Favorite = {
  id: string
  bot: {
    id: string
    name: string
    imageUrl?: string
  }
}

type HistoryItem = {
  id: string
  bot: {
    id: string
    name: string
    imageUrl?: string
  }
  createdAt: string
}

type Stats = {
  totalMessages: number
  mostUsedBot: string | null
}

export default function UserDashboard() {
  const router = useRouter()
  const [favorites, setFavorites] = useState<Favorite[]>([])
  const [history, setHistory] = useState<HistoryItem[]>([])
  const [stats, setStats] = useState<Stats>({ totalMessages: 0, mostUsedBot: null })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const res = await fetch('/api/user-dashboard')
      const data = await res.json()
      setFavorites(data.favorites || [])
      setHistory(data.history || [])
      setStats(data.stats || {})
    } catch (err) {
      console.error(err)
      alert('Failed to load dashboard 🚨')
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <div className="p-4">Loading your dashboard…</div>

  return (
    <main className="min-h-screen bg-gray-50 p-6 space-y-8">
      <h1 className="text-3xl font-bold">🚀 Your Dashboard</h1>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-4 rounded shadow">
          <h3 className="text-lg font-medium text-gray-700">Total Messages</h3>
          <p className="text-2xl font-bold">{stats.totalMessages}</p>
        </div>
        <div className="bg-white p-4 rounded shadow">
          <h3 className="text-lg font-medium text-gray-700">Most Used Bot</h3>
          <p className="text-xl">{stats.mostUsedBot || 'N/A'}</p>
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-bold my-4">⭐ Favorites</h2>
        {favorites.length === 0 ? (
          <p className="text-gray-500">No favorites yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {favorites.map(fav => (
              <div
                key={fav.id}
                className="bg-white p-4 rounded shadow flex justify-between items-center"
              >
                <div className="flex items-center gap-3">
                  {fav.bot.imageUrl && (
                    <img src={fav.bot.imageUrl} alt="" className="w-8 h-8 rounded-full" />
                  )}
                  <span>{fav.bot.name}</span>
                </div>
                <button
                  onClick={() => router.push(`/chat?botId=${fav.bot.id}`)}
                  className="text-sm bg-black text-white px-2 py-1 rounded hover:bg-gray-800"
                >
                  Chat
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="text-2xl font-bold my-4">📜 History</h2>
        {history.length === 0 ? (
          <p className="text-gray-500">No history yet.</p>
        ) : (
          <div className="space-y-2">
            {history.map(h => (
              <div
                key={h.id}
                className="bg-white p-3 rounded shadow flex justify-between"
              >
                <div>
                  <span className="font-medium">{h.bot.name}</span>
                  <p className="text-xs text-gray-500">
                    {new Date(h.createdAt).toLocaleString()}
                  </p>
                </div>
                <button
                  onClick={() => router.push(`/chat?botId=${h.bot.id}`)}
                  className="text-sm bg-black text-white px-2 py-1 rounded hover:bg-gray-800"
                >
                  Continue
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}
