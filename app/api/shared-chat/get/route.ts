import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const chatId = searchParams.get('id');

    if (!chatId) {
      return NextResponse.json({ error: 'Missing chat ID' }, { status: 400 });
    }

    const sharedChat = await prisma.sharedChat.findUnique({
      where: {
        id: chatId,
      },
      include: {
        messages: {
          orderBy: {
            createdAt: 'asc',
          },
        },
      },
    });

    if (!sharedChat) {
      return NextResponse.json({ error: 'Shared chat not found' }, { status: 404 });
    }

    return NextResponse.json(sharedChat, { status: 200 });
  } catch (error) {
    console.error('Error fetching shared chat:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
