'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { signOut } from 'next-auth/react'
import { motion, AnimatePresence } from 'framer-motion'
import toast, { Toaster } from 'react-hot-toast'
import { LogOut } from 'lucide-react'

type Bot = {
  id: string
  name: string
  description: string
  imageUrl?: string
  isPublic: boolean
  createdAt?: string
}

export default function CreatorDashboard() {
  const [bots, setBots] = useState<Bot[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const router = useRouter()

  useEffect(() => {
    const fetchBots = async () => {
      try {
        const res = await fetch('/api/creator-bots')
        if (!res.ok) throw new Error('Failed to fetch bots')
        const data = await res.json()
        setBots(data.bots || [])
      } catch (err) {
        console.error(err)
        setError('Failed to load your bots. Please try again later.')
        toast.error('Failed to load bots 🤕')
      } finally {
        setLoading(false)
      }
    }

    fetchBots()
  }, [])

  const handleLogout = async () => {
    toast.success('Logging out...')
    await signOut({ redirect: false })
    router.push('/explore')
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <Toaster position="top-right" />

      {/* Topbar */}
      <header className="flex items-center justify-between px-4 py-3 bg-black text-white">
        <h1 className="text-xl font-bold">Creator Dashboard</h1>
        <button
          onClick={() => setMenuOpen(true)}
          className="text-white focus:outline-none md:hidden"
        >
          ☰
        </button>

        <nav className="hidden md:flex space-x-6">
          <Link href="/creator-dashboard/analytics" className="hover:underline">Analytics</Link>
          <Link href="/creator-dashboard/settings" className="hover:underline">Settings</Link>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 rounded-md hover:bg-red-500 hover:text-white transition duration-200 text-red-600"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </nav>
      </header>

      {/* Animated Drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.aside
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ duration: 0.3 }}
            className="fixed inset-y-0 left-0 w-64 bg-black text-white p-6 z-50 md:hidden"
          >
            <button
              onClick={() => setMenuOpen(false)}
              className="text-white text-2xl absolute top-3 right-4"
            >
              ✕
            </button>
            <nav className="flex flex-col space-y-4 mt-12">
              <Link href="/creator-dashboard/analytics" onClick={() => setMenuOpen(false)}>Analytics</Link>
              <Link href="/creator-dashboard/settings" onClick={() => setMenuOpen(false)}>Settings</Link>
              <button
                onClick={async () => {
                  setMenuOpen(false)
                  await handleLogout()
                }}
              >
                Logout
              </button>
            </nav>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main content */}
      <section className="px-6 py-8">
        <div className="flex justify-between items-center mb-6 flex-wrap gap-4">
          <h2 className="text-2xl font-semibold">Your AI Bots</h2>
          <Link
            href="/creator-dashboard/upload"
            className="px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            + Upload New Bot
          </Link>
        </div>

        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="bg-white p-4 rounded-2xl shadow animate-pulse"
              >
                <div className="w-full h-40 bg-gray-200 rounded-xl mb-4"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-3/4"></div>
              </div>
            ))}
          </div>
        )}

        {!loading && error && (
          <p className="text-center text-red-500">{error}</p>
        )}

        {!loading && !error && bots.length === 0 && (
          <p className="text-center text-gray-500">
            You haven’t uploaded any bots yet. 🚀
          </p>
        )}

        {!loading && !error && bots.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {bots.map((bot) => (
              <div
                key={bot.id}
                className="bg-white p-4 rounded-2xl shadow hover:shadow-lg transition"
              >
                <img
                  src={bot.imageUrl || 'https://placehold.co/400x200?text=AI+Bot'}
                  alt={bot.name}
                  className="w-full h-40 object-cover rounded-xl mb-4"
                />
                <h3 className="text-lg font-semibold">{bot.name}</h3>
                <p className="text-sm text-gray-600 mb-2">{bot.description}</p>
                <div className="flex justify-between items-center text-xs text-gray-500">
                  <span>{bot.isPublic ? '🌎 Public' : '🔒 Private'}</span>
                  {bot.createdAt && (
                    <span>
                      {new Date(bot.createdAt).toLocaleDateString()}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}
