import { NextResponse, NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";
import { prisma } from "@/lib/prisma";

export const GET = async (req: NextRequest) => {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  if (!token) {
    return NextResponse.json({ ok: false, error: "No token" }, { status: 401 });
  }

  const dbUser = await prisma.user.findUnique({
    where: { id: token.id as string },
  });

  if (!dbUser) {
    return NextResponse.json({ ok: false, error: "User not found" }, { status: 404 });
  }

  return NextResponse.json({
    ok: true,
    user: {
      id: dbUser.id,
      email: dbUser.email,
      role: dbUser.role,
      hasOnboarded: dbUser.hasOnboarded,
      interests: dbUser.interests,
    },
  });
};
