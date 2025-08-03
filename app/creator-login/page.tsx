'use client';

import { useState } from 'react';
import { signIn } from 'next-auth/react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';

export default function CreatorLoginPage() {
  const router = useRouter();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCredentialsLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const res = await signIn('credentials', {
      redirect: false,
      email: form.email,
      password: form.password,
      callbackUrl: '/creator-dashboard',
    });

    setLoading(false);

    if (res?.error) {
      setError(res.error);
    } else {
      router.push('/creator-dashboard');
    }
  };

  const handleOAuth = () => {
    signIn('google', {
      callbackUrl: '/creator-dashboard',
      prompt: 'select_account',
    });
  };

  return (
    <main className="flex items-center justify-center min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="w-full max-w-md bg-white shadow-2xl rounded-2xl p-8 space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-extrabold text-black">Creator Login </h1>
          <p className="text-gray-600 text-sm mt-1">Log in to manage your bots</p>
        </div>

        <form onSubmit={handleCredentialsLogin} className="space-y-4">
          <input
            type="email"
            placeholder="Email"
            className="w-full px-4 py-3 border rounded-xl shadow-sm focus:outline-none focus:ring focus:border-black"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
          <input
            type="password"
            placeholder="Password"
            className="w-full px-4 py-3 border rounded-xl shadow-sm focus:outline-none focus:ring focus:border-black"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 font-semibold text-white bg-black rounded-xl hover:bg-gray-900 disabled:opacity-50"
          >
            {loading ? 'Logging in…' : 'Log In as Creator →'}
          </button>
        </form>

        <div className="flex items-center gap-2 text-gray-400 text-sm">
          <div className="flex-1 h-px bg-gray-200" />
          OR
          <div className="flex-1 h-px bg-gray-200" />
        </div>

        <button
          onClick={handleOAuth}
          className="w-full flex items-center justify-center gap-3 px-4 py-3 font-medium text-black bg-gray-100 rounded-xl hover:bg-gray-200 border"
        >
          <Image
            src="/google.svg"
            alt="Google"
            width={20}
            height={20}
          />
          Continue with Google
        </button>

        {error && (
          <p className="text-red-500 text-center text-sm mt-2">{error}</p>
        )}

        <p className="text-center text-sm text-gray-600">
          Don’t have a creator account?{' '}
          <Link href="/creator-signup" className="text-black font-medium hover:underline">
            Sign Up
          </Link>
        </p>
      </div>
    </main>
  );
}
