import { NextResponse } from 'next/server'
import { v4 as uuidv4 } from 'uuid'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '../../api/auth/[...nextauth]/route'

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  const user = session?.user

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { chatId } = await req.json()

  if (!chatId) {
    return NextResponse.json({ error: 'Missing chatId' }, { status: 400 })
  }

  const token = uuidv4()

  const sharedChat = await prisma.sharedChat.create({
    data: {
      chatId,
      userId: user.id,
      token,
    },
  })

  return NextResponse.json({
    success: true,
    link: `${process.env.NEXT_PUBLIC_APP_URL}/shared?id=${sharedChat.id}&token=${token}`,
  })
}
