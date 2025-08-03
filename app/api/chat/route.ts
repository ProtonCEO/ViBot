import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.email) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { botId, message } = await req.json()
  if (!botId || !message?.trim()) {
    return NextResponse.json({ error: 'Missing botId or message' }, { status: 400 })
  }

  const user = await prisma.user.findUnique({ where: { email: session.user.email } })
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

  const bot = await prisma.bot.findUnique({ where: { id: botId } })
  if (!bot) return NextResponse.json({ error: 'Bot not found' }, { status: 404 })

  await prisma.message.create({
    data: { botId, userId: user.id, content: message.trim(), sender: 'USER' },
  })

  const history = await prisma.message.findMany({
    where: { botId, userId: user.id },
    orderBy: { createdAt: 'desc' },
    take: 5,
  })

  const formattedHistory = history.reverse().map(msg => `${msg.sender}: ${msg.content}`)

  let botReply = 'Sorry, I couldn’t generate a reply.'
  try {
    const aiRes = await fetch('http://localhost:5000/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, botId, history: formattedHistory }),
    })

    const aiData = await aiRes.json()
    if (aiData.reply) botReply = aiData.reply
  } catch (err) {
    console.error('AI Backend Error:', err)
  }

  await prisma.message.create({
    data: { botId, userId: user.id, content: botReply, sender: 'BOT' },
  })

  return NextResponse.json({ reply: botReply })
}
