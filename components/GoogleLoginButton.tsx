'use client'

import { signIn, signOut, useSession } from 'next-auth/react'

export default function GoogleLoginButton() {
  const { data: session } = useSession()

  if (session) {
    return (
      <div className="flex items-center gap-4">
        <img
          src={session.user?.image || '/default-avatar.png'}
          alt="avatar"
          className="w-8 h-8 rounded-full"
        />
        <span>{session.user?.name || session.user?.email}</span>
        <button
          onClick={() => signOut()}
          className="px-3 py-1 bg-red-500 text-white rounded-md"
        >
          Logout
        </button>
      </div>
    )
  }

  return (
    <button
      onClick={() => signIn('google')}
      className="px-4 py-2 bg-black text-white rounded-xl hover:bg-gray-800"
    >
      Sign in with Google
    </button>
  )
}
