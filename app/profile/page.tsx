'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'

type UserProfile = {
  id: string
  name: string
  email: string
  avatarUrl?: string
  badges?: string[]
}

export default function ProfilePage() {
  const [user, setUser] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [updatedInfo, setUpdatedInfo] = useState({ name: '', email: '', avatarUrl: '' })
  const [newPassword, setNewPassword] = useState('')
  const router = useRouter()

  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true)
      try {
        const res = await fetch('/api/profile')
        const data = await res.json()
        if (data.user) {
          setUser(data.user)
          setUpdatedInfo({
            name: data.user.name,
            email: data.user.email,
            avatarUrl: data.user.avatarUrl || '',
          })
        } else {
          setError('Failed to load profile.')
        }
      } catch {
        setError('Something went wrong fetching your profile.')
      } finally {
        setLoading(false)
      }
    }
    fetchProfile()
  }, [])

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const formData = new FormData()
    formData.append('avatar', file)

    try {
      const res = await fetch('/api/upload-avatar', {
        method: 'POST',
        body: formData,
      })
      const data = await res.json()
      if (res.ok && data.url) {
        setUpdatedInfo({ ...updatedInfo, avatarUrl: data.url })
        alert('✅ Avatar updated!')
      } else {
        setError(data.error || 'Failed to upload avatar.')
      }
    } catch {
      setError('Error uploading avatar.')
    }
  }

  const saveChanges = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...updatedInfo, newPassword }),
      })
      const data = await res.json()
      if (data.success) {
        alert('✅ Profile updated!')
        router.refresh()
      } else {
        setError(data.error || 'Could not update profile.')
      }
    } catch {
      setError('Error saving changes.')
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <p className="p-6 text-center">Loading…</p>

  if (error) return <p className="p-6 text-red-500 text-center">{error}</p>

  return (
    <main className="min-h-screen bg-gray-50 flex flex-col">
      <header className="px-6 py-4 bg-white shadow flex justify-between items-center">
        <h1 className="text-xl font-bold">👤 Your Profile</h1>
        <button
          onClick={() => router.push('/explore')}
          className="px-4 py-2 text-sm border rounded-xl hover:bg-black hover:text-white"
        >
          ← Back
        </button>
      </header>

      <section className="flex-1 flex flex-col items-center justify-center p-6">
        {user && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="bg-white p-6 rounded-2xl shadow w-full max-w-md space-y-6"
          >
            <div className="flex flex-col items-center gap-2">
              <img
                src={updatedInfo.avatarUrl || '/default-avatar.png'}
                alt={updatedInfo.name}
                className="w-32 h-32 rounded-full shadow"
              />
              <input type="file" onChange={handleAvatarUpload} accept="image/*" className="text-sm" />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Name</label>
              <input
                type="text"
                value={updatedInfo.name}
                onChange={(e) => setUpdatedInfo({ ...updatedInfo, name: e.target.value })}
                className="w-full border px-4 py-2 rounded-xl focus:ring"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Email</label>
              <input
                type="email"
                value={updatedInfo.email}
                onChange={(e) => setUpdatedInfo({ ...updatedInfo, email: e.target.value })}
                className="w-full border px-4 py-2 rounded-xl focus:ring"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">New Password</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full border px-4 py-2 rounded-xl focus:ring"
              />
            </div>

            <button
              onClick={saveChanges}
              disabled={loading}
              className="w-full py-2 bg-black text-white rounded-xl hover:bg-gray-800"
            >
              {loading ? 'Saving…' : '💾 Save Changes'}
            </button>

            {user.badges && user.badges.length > 0 && (
              <div>
                <h2 className="text-lg font-bold mt-4 mb-2">🏅 Badges</h2>
                <div className="flex flex-wrap gap-2">
                  {user.badges.map((badge, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 bg-gradient-to-r from-yellow-100 to-yellow-200 text-yellow-800 rounded-full text-sm shadow"
                    >
                      {badge}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </section>
    </main>
  )
}
