import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { nanoid } from 'nanoid'
import { auth } from '@/lib/auth'

export async function POST(req: Request) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const { chatId } = await req.json()
    const token = nanoid(12)

    const link = await prisma.sharedChat.create({
      data: {
        chatId,
        token,
        userId: session.user.id, // ✅ Include userId from session
      },
    })

    return NextResponse.json({
      success: true,
      id: link.id, // ✅ Make sure you return link.id
      token,
    })
  } catch (err) {
    console.error('[SHARE_CHAT_ERROR]', err)
    return NextResponse.json({ success: false }, { status: 500 })
  }
}
