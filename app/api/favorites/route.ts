import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const session = await auth();
  if (!session?.user?.email) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const user = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

  const favorites = await prisma.favorite.findMany({
    where: { userId: user.id },
    include: { bot: true },
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json({ favorites });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.email) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const user = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

  const { botId } = await req.json();

  const existing = await prisma.favorite.findFirst({
    where: { userId: user.id, botId },
  });

  if (existing) {
    return NextResponse.json({ error: 'Already favorited' }, { status: 400 });
  }

  const favorite = await prisma.favorite.create({
    data: { userId: user.id, botId },
  });

  return NextResponse.json({ favorite });
}

export async function DELETE(req: Request) {
  const session = await auth();
  if (!session?.user?.email) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const user = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

  const { botId } = await req.json();

  await prisma.favorite.deleteMany({
    where: { userId: user.id, botId },
  });

  return NextResponse.json({ success: true });
}
