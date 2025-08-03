import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const botId = searchParams.get('botId')

  if (!botId) return NextResponse.json({ error: 'No botId provided' }, { status: 400 })

  const currentBot = await prisma.bot.findUnique({ where: { id: botId } })
  if (!currentBot) return NextResponse.json({ error: 'Bot not found' }, { status: 404 })

  const similarBots = await prisma.bot.findMany({
    where: {
      id: { not: botId },
      tags: {
        hasSome: currentBot.tags,
      },
      isPublic: true,
    },
    take: 6,
    orderBy: { usageCount: 'desc' },
  })

  return NextResponse.json({ bots: similarBots })
}
