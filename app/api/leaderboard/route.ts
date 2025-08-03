import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  // Top 10 bots by usage (messages count)
  const topBots = await prisma.bot.findMany({
    take: 10,
    orderBy: {
      messages: {
        _count: 'desc',
      },
    },
    select: {
      id: true,
      name: true,
      creatorId: true,
      _count: {
        select: { messages: true },
      },
    },
  });

  // Top 10 creators by total bot usage
  const topCreators = await prisma.user.findMany({
    where: { role: 'CREATOR' },
    take: 10,
    orderBy: {
      bots: {
        _count: 'desc',
      },
    },
    select: {
      id: true,
      email: true,
      bots: {
        select: {
          _count: { select: { messages: true } },
        },
      },
    },
  });

  const formattedCreators = topCreators.map(creator => {
    const totalUsage = creator.bots.reduce(
      (sum, b) => sum + b._count.messages,
      0
    );
    return {
      id: creator.id,
      email: creator.email,
      totalUsage,
    };
  }).sort((a, b) => b.totalUsage - a.totalUsage);

  return NextResponse.json({ topBots, topCreators: formattedCreators });
}
