'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import toast, { Toaster } from 'react-hot-toast'

export default function UploadBotPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    name: '',
    description: '',
    prompt: '',
    imageUrl: '',
    isPublic: true,
    tags: ''
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    const res = await fetch('/api/bots', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...form,
        tags: form.tags
          .split(',')
          .map(tag => tag.trim())
          .filter(tag => tag.length > 0) // clean tags
      }),
    })

    const data = await res.json()

    if (res.ok) {
      toast.success('🚀 Bot uploaded successfully!')
      setTimeout(() => router.push('/creator-dashboard'), 1500)
    } else {
      toast.error(data.error || 'Upload failed ❌')
      setLoading(false)
    }
  }

  return (
    <main className="flex items-center justify-center min-h-screen bg-gray-50 px-4">
      <Toaster position="top-right" />
      <div className="w-full max-w-2xl p-8 bg-white shadow-2xl rounded-2xl">
        <h1 className="text-3xl font-bold mb-2 text-center">Upload New AI Bot 🤖</h1>
        <p className="text-center text-gray-500 mb-6">
          Fill in the details to create your bot and share it with the world!
        </p>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Bot Name"
            className="w-full px-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <textarea
            placeholder="Short Description"
            className="w-full px-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            required
          />
          <textarea
            placeholder="Bot Prompt (e.g. 'You are a helpful startup coach...')"
            className="w-full px-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={form.prompt}
            onChange={(e) => setForm({ ...form, prompt: e.target.value })}
            required
          />
          <input
            type="text"
            placeholder="Image URL (optional)"
            className="w-full px-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={form.imageUrl}
            onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
          />
          <input
            type="text"
            placeholder="Tags (comma-separated, e.g. 'AI, helper, creative')"
            className="w-full px-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={form.tags}
            onChange={(e) => setForm({ ...form, tags: e.target.value })}
          />
          <label className="flex items-center space-x-2 text-sm">
            <input
              type="checkbox"
              checked={form.isPublic}
              onChange={(e) => setForm({ ...form, isPublic: e.target.checked })}
            />
            <span>Make this bot public</span>
          </label>
          <button
            type="submit"
            disabled={loading}
            className="w-full px-4 py-2 font-semibold text-white bg-black rounded-xl hover:bg-gray-900 disabled:opacity-50"
          >
            {loading ? 'Uploading…' : 'Upload Bot'}
          </button>
        </form>

        <button
          onClick={() => router.push('/creator-dashboard')}
          className="mt-4 text-sm text-gray-500 hover:underline block mx-auto"
        >
          ← Back to Dashboard
        </button>
      </div>
    </main>
  )
}
