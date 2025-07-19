import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request) {
  const { name, email, password, role } = await req.json();

  if (!name || !email || !password || !role) {
    return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
  }

  const normalizedEmail = email.toLowerCase();

  const existing = await prisma.user.findUnique({
    where: { email: normalizedEmail },
  });

  if (existing) {
    if (role === 'CREATOR') {
      if (existing.role === 'CREATOR') {
        return NextResponse.json(
          { error: 'Email already signed up as creator' },
          { status: 400 }
        );
      }

      // promote USER → CREATOR
      await prisma.user.update({
        where: { email: normalizedEmail },
        data: {
          role: 'CREATOR',
          becameCreatorAt: new Date(),
        },
      });

      return NextResponse.json({
        ok: true,
        message: 'Promoted to CREATOR. Please login.',
      });
    }

    return NextResponse.json({ error: 'Email already in use' }, { status: 400 });
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  await prisma.user.create({
    data: {
      name,
      email: normalizedEmail,
      password: hashedPassword,
      role,
      becameCreatorAt: role === 'CREATOR' ? new Date() : undefined,
    },
  });

  return NextResponse.json({ ok: true, message: 'User created. Please login.' });
}
