import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getToken } from 'next-auth/jwt';

export async function GET(req: NextRequest) {
  try {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (!token || token.role !== 'CREATOR') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const bots = await prisma.bot.findMany({
      where: { creatorId: token.id },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ bots });
  } catch (err) {
    console.error('[Creator Bots GET] Error:', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (!token || token.role !== 'CREATOR') {
      return NextResponse.json({ error: 'Only creators can upload bots' }, { status: 403 });
    }

    const { name, description, prompt, imageUrl, isPublic } = await req.json();

    if (!name || !description || !prompt) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const bot = await prisma.bot.create({
      data: {
        name,
        description,
        prompt,
        imageUrl: imageUrl || null,
        isPublic: !!isPublic,
        creatorId: token.id,
      },
    });

    return NextResponse.json({ success: true, bot }, { status: 201 });
  } catch (err) {
    console.error('[Creator Bots POST] Error:', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
