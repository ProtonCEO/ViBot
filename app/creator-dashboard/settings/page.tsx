'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import toast, { Toaster } from 'react-hot-toast'
import UploadImageButton from '@/components/UploadButton'

export default function CreatorSettingsPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)

  const [name, setName] = useState('')
  const [avatarUrl, setAvatarUrl] = useState('')
  const [bio, setBio] = useState('')
  const [bannerUrl, setBannerUrl] = useState('')
  const [showBots, setShowBots] = useState(true)
  const [showStats, setShowStats] = useState(true)

  useEffect(() => {
    fetchProfile()
  }, [])

  const fetchProfile = async () => {
    try {
      const res = await fetch('/api/profile')
      const data = await res.json()
      setName(data.user?.name || '')
      setAvatarUrl(data.user?.avatarUrl || '')
      setBio(data.user?.bio || '')
      setBannerUrl(data.user?.bannerUrl || '')
      setShowBots(data.user?.showBots ?? true)
      setShowStats(data.user?.showStats ?? true)
    } catch {
      toast.error('Failed to load profile 😕')
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    setLoading(true)
    try {
      await fetch('/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          avatarUrl,
          bio,
          bannerUrl,
          showBots,
          showStats
        }),
      })
      toast.success('Profile updated ✨')
    } catch {
      toast.error('Failed to save changes 😔')
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteAccount = async () => {
    if (!confirm('Are you sure you want to delete your account? 😢')) return
    try {
      await fetch('/api/delete-account', { method: 'POST' })
      toast.success('Account deleted 👋')
      setTimeout(() => router.push('/'), 1500)
    } catch {
      toast.error('Failed to delete account 😬')
    }
  }

  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <Toaster position="top-right" />
      <header className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">⚙️ Creator Settings</h1>
        <button
          onClick={() => router.push('/creator-dashboard')}
          className="px-4 py-2 text-sm border rounded-xl hover:bg-black hover:text-white transition"
        >
          ← Back to Dashboard
        </button>
      </header>

      <section className="bg-white p-6 rounded-xl shadow max-w-xl mx-auto space-y-6">
        {/* Name */}
        <div>
          <label className="block text-sm font-medium mb-1">Name</label>
          <input
            type="text"
            className="w-full border px-4 py-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        {/* Avatar */}
        <div>
          <label className="block text-sm font-medium mb-1">Avatar Image</label>
          <UploadImageButton
            onUploadAction={(url: string) => {
              setAvatarUrl(url)
              toast.success('Avatar uploaded successfully!')
            }}
          />
          {avatarUrl && (
            <img
              src={avatarUrl}
              alt="Avatar Preview"
              className="w-20 h-20 rounded-full mt-2 object-cover"
            />
          )}
        </div>

        {/* Bio */}
        <div>
          <label className="block text-sm font-medium mb-1">Short Bio</label>
          <textarea
            rows={3}
            className="w-full border px-4 py-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Tell people about your work or vibe..."
          />
        </div>

        {/* Banner */}
        <div>
          <label className="block text-sm font-medium mb-1">Banner Image</label>
          <UploadImageButton
            onUploadAction={(url: string) => {
              setBannerUrl(url)
              toast.success('Banner uploaded successfully!')
            }}
          />
          {bannerUrl && (
            <img
              src={bannerUrl}
              alt="Banner Preview"
              className="w-full h-32 object-cover mt-2 rounded-xl"
            />
          )}
        </div>

        {/* Toggles */}
        <div className="flex items-center gap-4">
          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={showBots}
              onChange={() => setShowBots(!showBots)}
            />
            <span className="text-sm">Show my bots to public</span>
          </label>

          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={showStats}
              onChange={() => setShowStats(!showStats)}
            />
            <span className="text-sm">Show public stats</span>
          </label>
        </div>

        {/* Password placeholder */}
        <div>
          <label className="block text-sm font-medium mb-1">Password</label>
          <input
            type="password"
            placeholder="•••••••"
            className="w-full border px-4 py-2 rounded-xl"
            disabled
          />
          <p className="text-xs text-gray-400 mt-1">
            Changing password coming soon…
          </p>
        </div>

        {/* Actions */}
        <div className="flex gap-4">
          <button
            onClick={handleSave}
            disabled={loading}
            className="px-4 py-2 bg-black text-white rounded-xl hover:bg-gray-900 disabled:opacity-50"
          >
            {loading ? 'Saving…' : 'Save Changes'}
          </button>
          <button
            onClick={handleDeleteAccount}
            className="px-4 py-2 bg-red-600 text-white rounded-xl hover:bg-red-700"
          >
            Delete Account
          </button>
        </div>
      </section>
    </main>
  )
}
