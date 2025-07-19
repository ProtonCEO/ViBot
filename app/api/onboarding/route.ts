import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { prisma } from '@/lib/prisma';

export async function POST(req: NextRequest) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });

  if (!token || !token.id) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  const { interests } = await req.json();

  if (!Array.isArray(interests) || interests.length === 0) {
    return NextResponse.json({ ok: false, error: 'No interests selected' }, { status: 400 });
  }

  await prisma.user.update({
    where: { id: token.id },
    data: {
      interests,
      hasOnboarded: true,
    },
  });

  return NextResponse.json({ ok: true, message: 'Onboarding complete' });
}
