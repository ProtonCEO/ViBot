'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, LineChart, Line,
} from 'recharts'
import toast, { Toaster } from 'react-hot-toast'

type Bot = { id: string; name: string; usageCount: number }
type DailyUsage = { date: string; count: number }

export default function AnalyticsPage() {
  const router = useRouter()
  const [bots, setBots] = useState<Bot[]>([])
  const [dailyUsage, setDailyUsage] = useState<DailyUsage[]>([])
  const [totalBots, setTotalBots] = useState(0)
  const [totalUsage, setTotalUsage] = useState(0)
  const [topBot, setTopBot] = useState<Bot | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const res = await fetch('/api/creator-stats')
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed')

      setBots(data.bots || [])
      setDailyUsage(data.dailyUsage || [])
      setTotalBots(data.totalBots || 0)
      setTotalUsage(data.totalUsage || 0)
      setTopBot(data.topBot || null)
    } catch {
      toast.error('Failed to fetch analytics 📉')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <Toaster position="top-right" />
      <header className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">📊 Creator Analytics</h1>
        <button
          onClick={() => router.push('/creator-dashboard')}
          className="px-4 py-2 text-sm border rounded-xl hover:bg-black hover:text-white transition"
        >
          ← Back
        </button>
      </header>

      {/* Stats */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <StatCard title="Total Bots" value={loading ? '...' : totalBots} />
        <StatCard title="Total Usage" value={loading ? '...' : totalUsage} />
        <StatCard title="Top Bot" value={loading ? '...' : (topBot?.name || 'N/A')} />
      </section>

      {/* Leaderboard */}
      <section className="bg-white p-6 rounded-xl shadow mb-8">
        <h2 className="text-xl font-bold mb-4">🏆 Top 3 Bots</h2>
        {loading ? (
          <p className="text-center text-gray-400">Loading leaderboard…</p>
        ) : bots.length === 0 ? (
          <p className="text-center text-gray-400">No bots yet.</p>
        ) : (
          <ul className="space-y-2">
            {bots
              .sort((a, b) => b.usageCount - a.usageCount)
              .slice(0, 3)
              .map((bot, i) => (
                <li key={bot.id} className="flex justify-between">
                  <span>{i + 1}. {bot.name}</span>
                  <span>{bot.usageCount} uses</span>
                </li>
              ))}
          </ul>
        )}
      </section>

      {/* Charts */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Usage by Bot */}
        <div className="bg-white p-6 rounded-xl shadow">
          <h2 className="text-xl font-bold mb-4">📈 Usage by Bot</h2>
          {loading ? (
            <p className="text-center text-gray-400">Loading…</p>
          ) : bots.length === 0 ? (
            <p className="text-center text-gray-400">No bots yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={bots}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="usageCount" fill="#111" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Daily Usage */}
        <div className="bg-white p-6 rounded-xl shadow">
          <h2 className="text-xl font-bold mb-4">📅 Daily Usage (7d)</h2>
          {loading ? (
            <p className="text-center text-gray-400">Loading…</p>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={dailyUsage}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="count" stroke="#000" />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </section>
    </main>
  )
}

const StatCard = ({ title, value }: { title: string, value: string | number }) => (
  <div className="bg-white shadow rounded-xl p-4 text-center">
    <h3 className="text-lg font-semibold text-gray-600">{title}</h3>
    <p className="text-3xl font-bold text-black mt-2">{value}</p>
  </div>
)
