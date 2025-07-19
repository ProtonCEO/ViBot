import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'
import { generateUltraReply } from '@/lib/replyEngine'

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { botId, message } = await req.json()

  if (!botId || !message.trim()) {
    return NextResponse.json({ error: 'Missing botId or message' }, { status: 400 })
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email! },
  })

  if (!user) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 })
  }

  const bot = await prisma.bot.findUnique({ where: { id: botId } })
  if (!bot) {
    return NextResponse.json({ error: 'Bot not found' }, { status: 404 })
  }

  // Save USER message
  const userMsg = await prisma.message.create({
    data: {
      botId,
      userId: user.id,
      content: message.trim(),
      sender: 'USER',
    },
  })

  // Use UltraReplyEngine
  const botReplyText = generateUltraReply(message.trim(), bot.name || 'Bot')

  // Save BOT reply
  const botMsg = await prisma.message.create({
    data: {
      botId,
      userId: user.id,
      content: botReplyText,
      sender: 'BOT',
    },
  })

  return NextResponse.json({
    success: true,
    reply: botReplyText,
    userMessage: userMsg,
    botMessage: botMsg,
  })
}
