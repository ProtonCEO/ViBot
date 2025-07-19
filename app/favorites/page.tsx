'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import SkeletonCard from '@/components/SkeletonCard'

type Bot = {
  id: string
  name: string
  description: string
  imageUrl?: string
  creator: { name: string }
  tags?: string[]
  createdAt: string
}

export default function FavoritesPage() {
  const router = useRouter()
  const [bots, setBots] = useState<Bot[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/favorites')
      .then(res => res.json())
      .then(data => setBots(data.bots))
      .finally(() => setLoading(false))
  }, [])

  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <header className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Your Favorites</h1>
        <button
          onClick={() => router.push('/explore')}
          className="px-4 py-2 text-sm border rounded-xl hover:bg-black hover:text-white transition"
        >
          ← Back to Explore
        </button>
      </header>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, idx) => (
            <SkeletonCard key={idx} />
          ))}
        </div>
      ) : bots.length === 0 ? (
        <p className="text-center text-gray-500">No favorites yet.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {bots.map(bot => (
            <div
              key={bot.id}
              className="bg-white p-4 rounded-2xl shadow hover:shadow-lg transition-all"
            >
              <img
                src={bot.imageUrl || 'https://placehold.co/400x200?text=AI+Bot'}
                alt={bot.name}
                className="w-full h-40 object-cover rounded-xl mb-4"
              />
              <h3 className="text-lg font-semibold">{bot.name}</h3>
              <p className="text-sm text-gray-600 mb-1">by {bot.creator.name}</p>
              <p className="text-sm text-gray-700 mb-2">{bot.description}</p>
              <Link
                href={`/chat?botId=${bot.id}`}
                className="inline-block px-4 py-2 bg-black text-white rounded-xl hover:bg-gray-800 text-sm"
              >
                Chat →
              </Link>
            </div>
          ))}
        </div>
      )}
    </main>
  )
}
 