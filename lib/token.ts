import jwt, { JwtPayload } from 'jsonwebtoken'
import { cookies } from 'next/headers'

const SECRET = process.env.JWT_SECRET || 'your-secret'

export interface AuthPayload extends JwtPayload {
  userId: string
  role: 'USER' | 'CREATOR'
  email: string
}

export function generateToken(payload: AuthPayload) {
  return jwt.sign(payload, SECRET, { expiresIn: '7d' })
}

export function verifyToken(token: string): AuthPayload | null {
  try {
    const decoded = jwt.verify(token, SECRET)
    if (typeof decoded === 'string') return null
    return decoded as AuthPayload
  } catch (e) {
    return null
  }
}

// ✅ Async version for edge/route handlers
export async function getUserFromCookies(): Promise<AuthPayload | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get('token')?.value
  if (!token) return null
  return verifyToken(token)
}
