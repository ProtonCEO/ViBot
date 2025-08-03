import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { getToken } from 'next-auth/jwt'

const PUBLIC_PATHS = [
  '/login',
  '/signup',
  '/creator-login',
  '/creator-signup',
  '/favicon.ico',
  '/api/auth',
]

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl

  if (PUBLIC_PATHS.some(path => pathname.startsWith(path))) {
    return NextResponse.next()
  }

  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET })

  if (!token) {
    console.log('🚫 No token — redirecting to login')
    const loginUrl = new URL('/login', req.url)
    loginUrl.searchParams.set('callbackUrl', req.nextUrl.pathname)
    return NextResponse.redirect(loginUrl)
  }

  // 🔥 log it
  console.log('🔐 Authenticated:', {
    email: token.email,
    role: token.role,
    path: pathname
  })

  // 🧹 Fire & forget activity ping
  if (token.email) {
    fetch(`${req.nextUrl.origin}/api/active-ping`, {
      method: 'POST',
      body: JSON.stringify({ email: token.email }),
      headers: { 'Content-Type': 'application/json' },
    }).catch((err) => console.error('Failed to ping activity:', err))
  }

  if (pathname.startsWith('/creator-dashboard')) {
    if (token.role !== 'CREATOR') {
      console.log('🚫 Not a CREATOR — redirecting to creator-login')
      const creatorLoginUrl = new URL('/creator-login', req.url)
      creatorLoginUrl.searchParams.set('callbackUrl', req.nextUrl.pathname)
      return NextResponse.redirect(creatorLoginUrl)
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/explore',
    '/creator-dashboard/:path*',
    '/admin/:path*',
  ],
}
