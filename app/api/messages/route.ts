// app/api/messages/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'
import { checkAndAwardBadges } from '@/lib/badges' // add badges logic here

export async function GET(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.email) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const botId = req.nextUrl.searchParams.get('botId')
  if (!botId) {
    return NextResponse.json({ error: 'Missing botId' }, { status: 400 })
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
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

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.email) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { botId, message } = await req.json()
  if (!botId || !message) {
    return NextResponse.json({ error: 'botId and message are required' }, { status: 400 })
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
  })
  if (!user) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 })
  }

  const bot = await prisma.bot.findUnique({ where: { id: botId } })
  if (!bot) {
    return NextResponse.json({ error: 'Bot not found' }, { status: 404 })
  }

  const newMessage = await prisma.message.create({
    data: {
      userId: user.id,
      botId,
      content: message,
      sender: 'USER',
    },
  })

  // 🔥 Award badges if needed
  await checkAndAwardBadges(user.id)

  return NextResponse.json({ message: newMessage })
}
