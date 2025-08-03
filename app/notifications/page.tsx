'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

type Notification = {
  id: string
  title: string
  message: string
  isRead: boolean
  createdAt: string
}

export default function NotificationsPage() {
  const router = useRouter()
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchNotifications()
  }, [])

  const fetchNotifications = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/notifications')
      const data = await res.json()
      if (res.ok) {
        setNotifications(data.notifications || [])
      } else {
        console.error(data.error || 'Failed to fetch notifications')
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const markAsRead = async (id: string) => {
    try {
      const res = await fetch(`/api/notifications?id=${id}`, { method: 'PATCH' })
      if (res.ok) {
        setNotifications(prev =>
          prev.map(n => (n.id === id ? { ...n, isRead: true } : n))
        )
      }
    } catch (err) {
      console.error(err)
    }
  }

  const deleteNotification = async (id: string) => {
    try {
      const res = await fetch(`/api/notifications?id=${id}`, { method: 'DELETE' })
      if (res.ok) {
        setNotifications(prev => prev.filter(n => n.id !== id))
      }
    } catch (err) {
      console.error(err)
    }
  }

  return (
    <main className="min-h-screen bg-gray-100 p-6">
      <header className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">
          Notifications
          {notifications.some(n => !n.isRead) && (
            <span className="ml-2 text-xs bg-red-500 text-white px-2 py-0.5 rounded-full">
              {notifications.filter(n => !n.isRead).length}
            </span>
          )}
        </h1>
        <button
          onClick={() => router.push('/explore')}
          className="px-4 py-2 text-sm border rounded-xl hover:bg-black hover:text-white transition"
        >
          ← Back
        </button>
      </header>

      {loading ? (
        <p className="text-gray-500">Loading notifications…</p>
      ) : notifications.length === 0 ? (
        <p className="text-gray-500">You have no notifications.</p>
      ) : (
        <div className="space-y-4">
          {notifications.map(n => (
            <div
              key={n.id}
              className={`bg-white p-4 rounded-xl shadow flex justify-between items-center ${
                n.isRead ? 'opacity-50' : ''
              }`}
            >
              <div>
                <p className="font-semibold">{n.title}</p>
                <p className="text-sm text-gray-700">{n.message}</p>
                <p className="text-xs text-gray-400">
                  {new Date(n.createdAt).toLocaleString()}
                </p>
              </div>
              <div className="flex gap-2">
                {!n.isRead && (
                  <button
                    onClick={() => markAsRead(n.id)}
                    className="text-blue-500 hover:text-blue-700 text-sm"
                  >
                    Mark as Read
                  </button>
                )}
                <button
                  onClick={() => deleteNotification(n.id)}
                  className="text-red-500 hover:text-red-700 text-sm"
                >
                  ✕
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  )
}
