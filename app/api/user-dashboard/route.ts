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

  const favorites = await prisma.favorite.findMany({
    where: { userId: user.id },
    include: { bot: true },
  })

  const history = await prisma.history.findMany({
    where: { userId: user.id },
    include: { bot: true },
    orderBy: { createdAt: 'desc' },
    take: 20,
  })

  const totalMessages = await prisma.message.count({
    where: { userId: user.id },
  })

  const topBot = await prisma.message.groupBy({
    by: ['botId'],
    where: { userId: user.id },
    _count: { botId: true },
    orderBy: { _count: { botId: 'desc' } },
    take: 1,
  })

  const mostUsedBot =
    topBot.length > 0
      ? await prisma.bot.findUnique({ where: { id: topBot[0].botId } })
      : null

  return NextResponse.json({
    favorites,
    history,
    stats: {
      totalMessages,
      mostUsedBot: mostUsedBot ? mostUsedBot.name : null,
    },
  })
}
