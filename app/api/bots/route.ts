import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getToken } from 'next-auth/jwt';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);

    const botId = searchParams.get('botId');
    const tag = searchParams.get('tag');
    const sort = searchParams.get('sort') || 'newest';
    const search = searchParams.get('search')?.toLowerCase();
    const limit = parseInt(searchParams.get('limit') || '12', 10);
    const skip = parseInt(searchParams.get('skip') || '0', 10);

    if (botId) {
      const bot = await prisma.bot.findUnique({
        where: { id: botId },
        include: { creator: { select: { name: true } } },
      });

      if (!bot) {
        return NextResponse.json({ error: 'Bot not found' }, { status: 404 });
      }

      return NextResponse.json({ bot });
    }

    const bots = await prisma.bot.findMany({
      where: {
        isPublic: true,
        ...(tag && { tags: { has: tag } }),
        ...(search && {
          OR: [
            { name: { contains: search, mode: 'insensitive' } },
            { description: { contains: search, mode: 'insensitive' } },
            { tags: { has: search } },
          ],
        }),
      },
      include: { creator: { select: { name: true } } },
      orderBy:
        sort === 'oldest'
          ? { createdAt: 'asc' }
          : sort === 'popular'
          ? { usageCount: 'desc' }
          : { createdAt: 'desc' },
      skip,
      take: limit,
    });

    return NextResponse.json({ bots });
  } catch (err) {
    console.error('[API] /bots GET error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (!token || token.role !== 'CREATOR') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { name, description, prompt, imageUrl, tags, isPublic } = await req.json();

    if (!name || !description || !prompt) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const bot = await prisma.bot.create({
      data: {
        name,
        description,
        prompt,
        imageUrl: imageUrl || null,
        tags,
        isPublic: !!isPublic,
        creatorId: token.id,
      },
    });

    return NextResponse.json({ bot });
  } catch (err) {
    console.error('[API] /bots POST error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
