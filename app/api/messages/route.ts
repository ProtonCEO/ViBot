// app/api/messages/route.ts
import { NextRequest, NextResponse } from 'next/server'
import {prisma} from '@/lib/prisma'
import { auth } from '@/lib/auth'

export async function GET(req: NextRequest) {
  const session = await auth()
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const botId = req.nextUrl.searchParams.get('botId')
  if (!botId) {
    return NextResponse.json({ error: 'Missing botId' }, { status: 400 })
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user?.email! },
  })

  if (!user) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 })
  }

  const messages = await prisma.message.findMany({
    where: { botId, userId: user.id },
    orderBy: { createdAt: 'asc' },
  })

  return NextResponse.json({ messages })
}
