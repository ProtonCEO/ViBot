'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'

type UserProfile = {
  id: string
  name: string
  email: string
  avatarUrl?: string
}

export default function ProfilePage() {
  const [user, setUser] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState<boolean>(false)
  const [error, setError] = useState<string>('')
  const [updatedInfo, setUpdatedInfo] = useState({ name: '', email: '', avatarUrl: '' })
  const [newPassword, setNewPassword] = useState('')
  const router = useRouter()

  useEffect(() => {
    const fetchUserProfile = async () => {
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
          setError('Failed to fetch user data.')
        }
      } catch (err) {
        setError('Something went wrong while fetching user data.')
      } finally {
        setLoading(false)
      }
    }

    fetchUserProfile()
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
        alert('Avatar uploaded successfully! 🎉')
      } else {
        setError(data.error || 'Failed to upload avatar')
      }
    } catch (err) {
      console.error(err)
      setError('Error uploading avatar.')
    }
  }

  const handleSaveChanges = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...updatedInfo, newPassword }),
      })

      const data = await res.json()
      if (data.success) {
        alert('✅ Profile updated successfully!')
        router.refresh()
      } else {
        setError(data.error || 'Failed to update profile')
      }
    } catch (err) {
      setError('Error updating profile.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="px-6 py-4 bg-white shadow-sm flex justify-between items-center">
        <h1 className="text-xl font-bold">👤 Your Profile</h1>
        <button
          onClick={() => router.push('/explore')}
          className="px-4 py-2 text-sm border rounded-xl hover:bg-black hover:text-white transition"
        >
          ← Back to Explore
        </button>
      </header>

      {/* Content */}
      <section className="flex-1 flex items-center justify-center p-6">
        {loading ? (
          <p className="text-gray-500">Loading...</p>
        ) : error ? (
          <p className="text-red-500">{error}</p>
        ) : (
          user && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
              className="bg-white p-6 rounded-2xl shadow-md w-full max-w-md space-y-6"
            >
              <div className="flex flex-col items-center">
                <img
                  src={updatedInfo.avatarUrl || 'https://placehold.co/150x150?text=Avatar'}
                  alt={updatedInfo.name}
                  className="w-32 h-32 rounded-full object-cover mb-3 shadow"
                />
                <input
                  type="file"
                  onChange={handleAvatarUpload}
                  accept="image/*"
                  className="text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Name</label>
                <input
                  type="text"
                  value={updatedInfo.name}
                  onChange={(e) =>
                    setUpdatedInfo({ ...updatedInfo, name: e.target.value })
                  }
                  className="w-full border px-4 py-2 rounded-xl focus:outline-none focus:ring focus:border-black"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Email</label>
                <input
                  type="email"
                  value={updatedInfo.email}
                  onChange={(e) =>
                    setUpdatedInfo({ ...updatedInfo, email: e.target.value })
                  }
                  className="w-full border px-4 py-2 rounded-xl focus:outline-none focus:ring focus:border-black"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">New Password</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full border px-4 py-2 rounded-xl focus:outline-none focus:ring focus:border-black"
                />
              </div>

              <button
                onClick={handleSaveChanges}
                disabled={loading}
                className="w-full py-2 bg-black text-white rounded-xl hover:bg-gray-900 disabled:opacity-50"
              >
                {loading ? 'Saving...' : '💾 Save Changes'}
              </button>
            </motion.div>
          )
        )}
      </section>
    </main>
  )
}
