'use client'
import { useRouter } from 'next/navigation'

export default function LogoutButton({ redirectTo }: { redirectTo: string }) {
  const router = useRouter()

  const handleLogout = async () => {
    await fetch('/api/logout', { method: 'POST' })
    router.push(redirectTo)
  }

  return (
    <button
      onClick={handleLogout}
      className="px-4 py-2 font-semibold text-white bg-red-500 rounded-xl hover:bg-red-600"
    >
      Logout
    </button>
  )
}
