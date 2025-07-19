'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function CreatorSignupPage() {
  const router = useRouter()
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const res = await fetch('/api/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include', // ⬅️ needed for cookie
        body: JSON.stringify({
          ...form,
          role: 'CREATOR',
        }),
      })

      if (res.redirected) {
        // ✅ Redirect to creator dashboard (token set)
        router.push(res.url)
        return
      }

      const data = await res.json()
      setLoading(false)

      if (!res.ok) {
        setError(data.error || 'Signup failed')
      }
    } catch (err) {
      setLoading(false)
      setError('Something went wrong. Try again.')
    }
  }

  return (
    <main className="flex items-center justify-center min-h-screen bg-gray-50">
      <div className="w-full max-w-md p-8 space-y-6 bg-white shadow-xl rounded-2xl">
        <h1 className="text-2xl font-bold text-center">Join as Creator</h1>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Name"
            className="w-full px-4 py-2 border rounded-xl"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <input
            type="email"
            placeholder="Email"
            className="w-full px-4 py-2 border rounded-xl"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
          <input
            type="password"
            placeholder="Password"
            className="w-full px-4 py-2 border rounded-xl"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full px-4 py-2 font-semibold text-white bg-black rounded-xl hover:bg-gray-900 disabled:opacity-50"
          >
            {loading ? 'Signing up...' : 'Join as Creator'}
          </button>
        </form>
        {error && <p className="text-red-500 text-center text-sm">{error}</p>}
        <p className="text-sm text-center text-gray-500">
          Already have an account?{' '}
          <a href="/creator-login" className="text-blue-600 underline">
            Log in
          </a>
        </p>
      </div>
    </main>
  )
}
