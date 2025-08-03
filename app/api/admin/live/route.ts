import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000)

  const activeUsers = await prisma.user.findMany({
    where: { lastActiveAt: { gte: fiveMinutesAgo } },
    select: { id: true, email: true, role: true, lastActiveAt: true },
  })

  const activeBots = await prisma.message.groupBy({
    by: ['botId'],
    where: { createdAt: { gte: fiveMinutesAgo } },
    _count: { botId: true },
    orderBy: { _count: { botId: 'desc' } },
  })

  const bots = await Promise.all(
    activeBots.map(async (b) => {
      const bot = await prisma.bot.findUnique({ where: { id: b.botId } })
      return {
        id: b.botId,
        name: bot?.name || 'Unknown',
        usageCount: b._count.botId,
      }
    })
  )

  return NextResponse.json({ activeUsers, bots })
}
