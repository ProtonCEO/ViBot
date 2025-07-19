'use client'

import { useState, Suspense, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { signIn } from 'next-auth/react'

function PromoteHandler() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [error, setError] = useState('')

  useEffect(() => {
    const promote = searchParams?.get('promote')
    if (promote === 'true') {
      const upgrade = async () => {
        try {
          const res = await fetch('/api/upgrade-to-creator', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
          })

          if (!res.ok) {
            const data = await res.json()
            throw new Error(data.error || 'Failed to upgrade')
          }

          console.log('🔥 Upgraded to CREATOR!')
          router.push('/creator-dashboard')
        } catch (err) {
          console.error(err)
          setError('Failed to upgrade to creator. Please try again.')
        }
      }

      upgrade()
    }
  }, [searchParams, router])

  if (error) {
    return <p className="text-red-500 text-center text-sm">{error}</p>
  }

  return null
}

export default function CreatorLogin() {
  const router = useRouter()

  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ ...form, role: 'CREATOR' }),
      })
      const data = await res.json()
      setLoading(false)

      if (res.ok && data.redirectTo) {
        router.push(data.redirectTo)
      } else {
        setError(data.error || 'Login failed')
      }
    } catch (err) {
      console.error(err)
      setError('Something went wrong. Please try again.')
      setLoading(false)
    }
  }

  const handleOAuth = () => {
    signIn('google', {
      callbackUrl: `${window.location.origin}/creator-login?promote=true`,
    })
  }

  return (
    <main className="flex items-center justify-center min-h-screen bg-gray-50">
      <div className="w-full max-w-md p-8 space-y-6 bg-white shadow-xl rounded-2xl">
        <h1 className="text-2xl font-bold text-center">Creator Login</h1>

        <Suspense fallback={<p className="text-center text-gray-400">Loading…</p>}>
          <PromoteHandler />
        </Suspense>

        <form className="space-y-4" onSubmit={handleSubmit}>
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
            {loading ? 'Logging in…' : 'Log In as Creator'}
          </button>
        </form>

        <div className="flex items-center justify-center">
          <span className="text-gray-400 text-sm">or</span>
        </div>

        <button
          onClick={handleOAuth}
          className="w-full px-4 py-2 font-semibold text-black bg-gray-100 rounded-xl hover:bg-gray-200 border"
        >
          Continue with Google
        </button>

        {error && (
          <p className="text-red-500 text-center text-sm">{error}</p>
        )}
      </div>
    </main>
  )
}
