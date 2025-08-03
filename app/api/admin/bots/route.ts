import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'

export async function GET() {
  const session = await auth()
  if (!session || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const bots = await prisma.bot.findMany({
    orderBy: { createdAt: 'desc' },
    include: { creator: true },
  })

  return NextResponse.json({ bots })
}

export async function POST(req: Request) {
  const session = await auth()
  if (!session || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { name, description, prompt, imageUrl, creatorId } = await req.json()

  if (!name || !prompt || !creatorId) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }

  const bot = await prisma.bot.create({
    data: {
      name,
      description: description || '',
      prompt,
      imageUrl: imageUrl || '',
      creatorId,
    },
  })

  return NextResponse.json({ bot })
}

export async function DELETE(req: Request) {
  const session = await auth()
  if (!session || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { botId } = await req.json()

  if (!botId) {
    return NextResponse.json({ error: 'Missing botId' }, { status: 400 })
  }

  await prisma.bot.delete({
    where: { id: botId },
  })

  return NextResponse.json({ success: true })
}
