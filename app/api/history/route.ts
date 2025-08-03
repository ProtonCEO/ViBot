import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.email) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const user = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

  const { botId, message } = await req.json();

  if (!botId || !message) {
    return NextResponse.json({ error: 'botId and message are required' }, { status: 400 });
  }

  const bot = await prisma.bot.findUnique({ where: { id: botId } });
  if (!bot) return NextResponse.json({ error: 'Bot not found' }, { status: 404 });

  const history = await prisma.history.create({
    data: { userId: user.id, botId, message },
  });

  return NextResponse.json({ history });
}

export async function GET() {
  const session = await auth();
  if (!session?.user?.email) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const user = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

  const history = await prisma.history.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'desc' },
    include: { bot: true },
    take: 50,
  });

  return NextResponse.json({ history });
}

export async function DELETE() {
  const session = await auth();
  if (!session?.user?.email) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const user = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

  await prisma.history.deleteMany({
    where: { userId: user.id },
  });

  return NextResponse.json({ success: true });
}
