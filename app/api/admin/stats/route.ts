import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const [usersCount, botsCount, messagesCount, favoritesCount] = await Promise.all([
    prisma.user.count(),
    prisma.bot.count(),
    prisma.message.count(),
    prisma.favorite.count()
  ])

  const liveUsersCount = await prisma.user.count({
    where: {
      lastActiveAt: {
        gte: new Date(Date.now() - 5 * 60 * 1000) // last 5 minutes
      }
    }
  })

  const botsUsageTodayRaw = await prisma.message.groupBy({
    by: ['botId'],
    _count: { botId: true },
    where: {
      createdAt: {
        gte: new Date(new Date().setHours(0, 0, 0, 0)) // today
      }
    }
  })

  // Fetch bot names in parallel
  const botIds = botsUsageTodayRaw.map(b => b.botId)
  const bots = await prisma.bot.findMany({
    where: { id: { in: botIds } },
    select: { id: true, name: true }
  })

  const botsUsageToday = botsUsageTodayRaw.map(b => {
    const bot = bots.find(x => x.id === b.botId)
    return {
      botId: b.botId,
      name: bot?.name ?? 'Unknown Bot',
      count: b._count.botId
    }
  })

  return NextResponse.json({
    users: usersCount,
    bots: botsCount,
    messages: messagesCount,
    favorites: favoritesCount,
    liveUsers: liveUsersCount,
    botsUsageToday
  })
}
