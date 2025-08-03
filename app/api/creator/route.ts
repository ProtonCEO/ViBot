import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const creatorId = searchParams.get("id");

  if (!creatorId) {
    return NextResponse.json({ error: "Missing creator ID" }, { status: 400 });
  }

  try {
    const creator = await prisma.user.findUnique({
      where: { id: creatorId },
    });

    const bots = await prisma.bot.findMany({
      where: { creatorId },
      include: { creator: true }, // include creator data
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ creator, bots });
  } catch (err) {
    console.error("Creator fetch failed:", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
