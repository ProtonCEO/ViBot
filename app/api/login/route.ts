import { NextResponse } from 'next/server'
import bcrypt from 'bcrypt'
import { prisma } from '@/lib/prisma'
import { generateToken } from '@/lib/token'
import { serialize } from 'cookie'

export async function POST(req: Request) {
  const { email, password, role } = await req.json()

  if (!email || !password || !role) {
    return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
  }

  const normalizedEmail = email.toLowerCase()

  const user = await prisma.user.findUnique({
    where: { email: normalizedEmail },
  })

  if (!user) {
    return NextResponse.json({ error: 'No user found with this email' }, { status: 404 })
  }

  // ✅ Only block creator login if not promoted yet
  if (role === 'CREATOR' && user.role !== 'CREATOR') {
    return NextResponse.json({
      error: 'Please upgrade your account to creator before logging in here.',
    }, { status: 403 })
  }

  const isValid = await bcrypt.compare(password, user.password)
  if (!isValid) {
    return NextResponse.json({ error: 'Incorrect password' }, { status: 401 })
  }

  const token = generateToken({
    userId: user.id,
    role: user.role,
    email: user.email,
  })

  const cookie = serialize('token', token, {
    httpOnly: true,
    path: '/',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60,
    secure: process.env.NODE_ENV === 'production',
  })

  const redirectTo = user.role === 'CREATOR' ? '/creator-dashboard' : '/explore'

  const res = NextResponse.json({ success: true, user, redirectTo })
  res.headers.set('Set-Cookie', cookie)
  return res
}
