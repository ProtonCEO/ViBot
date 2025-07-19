// app/api/me/route.ts
import { NextResponse } from 'next/server'
import { verifyToken } from '@/lib/token'

export async function GET(req: Request) {
  const token = req.headers.get('cookie')?.split('token=')[1]?.split(';')[0]
  const decoded = token ? verifyToken(token) : null

  if (!decoded) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  return NextResponse.json({ email: decoded.email })
}
