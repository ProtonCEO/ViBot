import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';

export async function GET(req: NextRequest) {
  try {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });

    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = {
      id: token.id,
      name: token.name,
      email: token.email,
      avatarUrl: token.picture,
      role: token.role,
      hasOnboarded: token.hasOnboarded,
      interests: token.interests,
    };

    return NextResponse.json({ user });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to fetch profile data' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  return NextResponse.json({ error: 'Not implemented yet' }, { status: 501 });
}
