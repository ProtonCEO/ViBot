'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from 'recharts'
import toast, { Toaster } from 'react-hot-toast'

type Bot = {
  id: string
  name: string
  usageCount: number
}

export default function AnalyticsPage() {
  const router = useRouter()
  const [bots, setBots] = useState<Bot[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const res = await fetch('/api/creator-bots')
      const data = await res.json()
      setBots(data.bots || [])
    } catch {
      toast.error('Failed to fetch analytics 📉')
    } finally {
      setLoading(false)
    }
  }

  const totalBots = bots.length
  const totalUsage = bots.reduce((sum, bot) => sum + bot.usageCount, 0)

  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <Toaster position="top-right" />
      <header className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">📈 Creator Analytics</h1>
        <button
          onClick={() => router.push('/creator-dashboard')}
          className="px-4 py-2 text-sm border rounded-xl hover:bg-black hover:text-white transition"
        >
          ← Back to Dashboard
        </button>
      </header>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-4 rounded-xl shadow">
          <h3 className="text-lg font-medium text-gray-700">Total Bots</h3>
          <p className="text-3xl font-bold">{loading ? '...' : totalBots}</p>
        </div>

        <div className="bg-white p-4 rounded-xl shadow">
          <h3 className="text-lg font-medium text-gray-700">Total Usage</h3>
          <p className="text-3xl font-bold">{loading ? '...' : totalUsage}</p>
        </div>

        <div className="bg-white p-4 rounded-xl shadow">
          <h3 className="text-lg font-medium text-gray-700">Top Bot</h3>
          <p className="text-xl">
            {loading
              ? '...'
              : bots.sort((a, b) => b.usageCount - a.usageCount)[0]?.name || 'N/A'}
          </p>
        </div>
      </section>

      <section className="bg-white p-6 rounded-xl shadow">
        <h2 className="text-xl font-bold mb-4">Usage by Bot</h2>

        {loading ? (
          <p className="text-center text-gray-400">Loading chart…</p>
        ) : bots.length === 0 ? (
          <p className="text-center text-gray-400">No bots found.</p>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={bots}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="usageCount" fill="#000" />
            </BarChart>
          </ResponsiveContainer>
        )}
      </section>
    </main>
  )
}
