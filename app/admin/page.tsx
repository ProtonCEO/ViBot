'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

type Stats = {
  users: number
  bots: number
  messages: number
  favorites: number
  liveUsers: number
  botsUsageToday: { botId: string, count: number, name: string }[]
}

type User = {
  id: string
  email: string
  role: string
}

type Bot = {
  id: string
  name: string
}

export default function AdminPage() {
  const router = useRouter()
  const [stats, setStats] = useState<Stats>({
    users: 0,
    bots: 0,
    messages: 0,
    favorites: 0,
    liveUsers: 0,
    botsUsageToday: []
  })
  const [users, setUsers] = useState<User[]>([])
  const [bots, setBots] = useState<Bot[]>([])
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState<string | null>(null)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setLoading(true)
    try {
      const [statsRes, usersRes, botsRes] = await Promise.all([
        fetch('/api/admin/stats').then(res => res.json()),
        fetch('/api/admin/users').then(res => res.json()),
        fetch('/api/admin/bots').then(res => res.json()),
      ])
      setStats(statsRes)
      setUsers(usersRes.users)
      setBots(botsRes.bots)
    } catch (err) {
      console.error(err)
      alert('Failed to load admin data.')
    } finally {
      setLoading(false)
    }
  }

  const deleteUser = async (id: string) => {
    if (!confirm('Are you sure you want to delete this user?')) return
    setProcessing(id)
    try {
      const res = await fetch(`/api/admin/users?id=${id}`, { method: 'DELETE' })
      if (res.ok) {
        setUsers(prev => prev.filter(u => u.id !== id))
      } else {
        alert('Failed to delete user.')
      }
    } catch {
      alert('Error deleting user.')
    } finally {
      setProcessing(null)
    }
  }

  const deleteBot = async (id: string) => {
    if (!confirm('Are you sure you want to delete this bot?')) return
    setProcessing(id)
    try {
      const res = await fetch(`/api/admin/bots?id=${id}`, { method: 'DELETE' })
      if (res.ok) {
        setBots(prev => prev.filter(b => b.id !== id))
      } else {
        alert('Failed to delete bot.')
      }
    } catch {
      alert('Error deleting bot.')
    } finally {
      setProcessing(null)
    }
  }

  if (loading) return <div className="p-4">Loading admin data…</div>

  return (
    <main className="p-6 space-y-6">
      <h1 className="text-3xl font-bold">Admin Dashboard</h1>

      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard title="Users" count={stats.users} />
        <StatCard title="Bots" count={stats.bots} />
        <StatCard title="Messages" count={stats.messages} />
        <StatCard title="Favorites" count={stats.favorites} />
        <StatCard title="Live Users" count={stats.liveUsers} />
      </section>

      <section>
        <h2 className="text-xl font-semibold my-4">Bots Usage Today</h2>
        {stats.botsUsageToday.length > 0 ? (
          <div className="space-y-2">
            {stats.botsUsageToday.map(b => (
              <div key={b.botId} className="bg-white p-2 rounded shadow">
                <span>
                  {b.name} — {b.count} messages today
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p>No bots used today.</p>
        )}
      </section>

      <section>
        <h2 className="text-xl font-semibold my-4">Users</h2>
        <div className="space-y-2">
          {users.map(u => (
            <div
              key={u.id}
              className="flex justify-between bg-white p-2 rounded shadow"
            >
              <span>{u.email} ({u.role})</span>
              <button
                onClick={() => deleteUser(u.id)}
                disabled={processing === u.id}
                className="text-red-500 hover:text-red-700 text-sm disabled:opacity-50"
              >
                {processing === u.id ? 'Deleting…' : 'Delete'}
              </button>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-xl font-semibold my-4">Bots</h2>
        <div className="space-y-2">
          {bots.map(b => (
            <div
              key={b.id}
              className="flex justify-between bg-white p-2 rounded shadow"
            >
              <span>{b.name}</span>
              <button
                onClick={() => deleteBot(b.id)}
                disabled={processing === b.id}
                className="text-red-500 hover:text-red-700 text-sm disabled:opacity-50"
              >
                {processing === b.id ? 'Deleting…' : 'Delete'}
              </button>
            </div>
          ))}
        </div>
      </section>
    </main>
  )
}

const StatCard = ({ title, count }: { title: string, count: number }) => (
  <div className="bg-white shadow rounded p-4 text-center">
    <h3 className="text-lg font-semibold">{title}</h3>
    <p className="text-2xl font-bold">{count}</p>
  </div>
)
