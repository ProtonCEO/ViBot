'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'

export default function BotCard({
  bot,
  isFavorited,
  onToggleFavoriteAction,
}: {
  bot: {
    id: string
    name: string
    description: string
    imageUrl?: string
    creator?: { id?: string; name?: string }
    tags?: string[]
    createdAt: string
  }
  isFavorited: boolean
  onToggleFavoriteAction: (id: string) => void
}) {
  const [loading, setLoading] = useState(false)

  const handleFavorite = async () => {
    if (loading) return
    setLoading(true)
    await onToggleFavoriteAction(bot.id)
    setLoading(false)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.03 }}
      transition={{ duration: 0.2 }}
      className="bg-white rounded-xl shadow-sm hover:shadow-lg transition p-4 space-y-2 cursor-pointer relative"
    >
      {bot.imageUrl && (
        <img
          src={bot.imageUrl}
          alt={bot.name}
          className="w-full h-40 object-cover rounded-lg mb-2"
        />
      )}

      <h2 className="text-lg font-bold truncate">{bot.name}</h2>

      <p className="text-xs text-gray-500">
        by{' '}
        {bot.creator?.id ? (
          <Link
            href={`/creator?id=${bot.creator.id}`} // ✅ fixed this line
            className="text-blue-600 hover:underline"
          >
            {bot.creator.name || 'Unknown'}
          </Link>
        ) : (
          <span className="text-gray-400">Unknown</span>
        )}{' '}
        • {new Date(bot.createdAt).toLocaleDateString()}
      </p>

      <p className="text-sm text-gray-600 line-clamp-3">{bot.description}</p>

      {bot.tags && (
        <div className="flex flex-wrap gap-1">
          {bot.tags.map(tag => (
            <span
              key={tag}
              className="text-xs bg-gray-200 px-2 py-1 rounded-full"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}

      <div className="flex justify-between items-center mt-2">
        <Link
          href={`/chat?botId=${bot.id}`}
          className="inline-block px-3 py-1 bg-black text-white rounded-xl text-xs hover:bg-gray-800"
        >
          Try Bot →
        </Link>

        <button
          onClick={handleFavorite}
          disabled={loading}
          className="text-red-500 hover:text-red-700 transition text-xl"
          title="Add to favorites"
        >
          {isFavorited ? '❤️' : '🤍'}
        </button>
      </div>
    </motion.div>
  )
}
