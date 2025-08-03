import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await auth()
  if (!session?.user?.email) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
  })

  if (!user) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 })
  }

  // Fetch creator’s bots
  const bots = await prisma.bot.findMany({
    where: { creatorId: user.id },
    select: { id: true, name: true, usageCount: true },
  })

  const totalBots = bots.length
  const totalUsage = bots.reduce((sum, bot) => sum + bot.usageCount, 0)
  const topBot = bots.sort((a, b) => b.usageCount - a.usageCount)[0] || null

  // Fetch daily usage (last 7 days)
  const now = new Date()
  const last7 = new Date(now)
  last7.setDate(now.getDate() - 6)

  const dailyUsageRaw = await prisma.message.groupBy({
    by: ['createdAt'],
    where: {
      bot: { creatorId: user.id },
      createdAt: { gte: last7 },
    },
    _count: true,
  })

  const dailyUsage = Array.from({ length: 7 }, (_, i) => {
    const day = new Date(last7)
    day.setDate(last7.getDate() + i)
    const isoDate = day.toISOString().slice(0, 10)

    const found = dailyUsageRaw.find(d =>
      d.createdAt.toISOString().slice(0, 10) === isoDate
    )
    return { date: isoDate, count: found?._count || 0 }
  })

  return NextResponse.json({
    totalBots,
    totalUsage,
    topBot,
    bots,
    dailyUsage,
  })
}