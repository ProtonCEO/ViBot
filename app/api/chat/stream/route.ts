import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'
import { generateUltraReply } from '@/lib/replyEngine'

export const dynamic = 'force-dynamic'

// 🧠 Set your public landing page botId (from DB or hardcoded if constant)
const landingBotId = 'landing-page-bot-id' // 🔁 replace with actual bot ID

export async function POST(req: NextRequest) {
  const { botId, message } = await req.json()
  if (!botId || !message.trim()) return new Response('Missing botId or message', { status: 400 })

  // ✅ Skip auth only for landing page bot
  const session = botId === landingBotId ? null : await auth()
  const email = session?.user?.email

  let user = null 
  if (email) {
    user = await prisma.user.findUnique({ where: { email } })
    if (!user) return new Response('User not found', { status: 404 })
  }

  const bot = await prisma.bot.findUnique({ where: { id: botId } })
  if (!bot) return new Response('Bot not found', { status: 404 })

  // Either a valid user OR anonymous landing chat
  const chatId = user ? `${user.id}-${botId}` : `guest-${botId}`

  let chat = null
  if (user) {
    chat = await prisma.chat.findUnique({
      where: {
        userId_botId: {
          userId: user.id,
          botId,
        },
      },
    })

    if (!chat) {
      chat = await prisma.chat.create({
        data: {
          id: chatId,
          userId: user.id,
          botId,
        },
      })
    }
  }

  const encoder = new TextEncoder()

  const stream = new ReadableStream({
    async start(controller) {
      const send = (text: string) => controller.enqueue(encoder.encode(`data: ${text}\n\n`))

      try {
        // Save message if user is logged in
        if (user) {
          await prisma.message.create({
            data: {
              botId,
              userId: user.id,
              chatId: chat!.id,
              content: message.trim(),
              sender: 'USER',
            },
          })
        }

        // Pull history if user is logged in
        let history: string[] = []
        if (user) {
          const pastMessages = await prisma.message.findMany({
            where: { botId, userId: user.id },
            orderBy: { createdAt: 'asc' },
            take: 10,
          })

          history = pastMessages.reduce((acc, curr, i, arr) => {
            if (curr.sender === 'USER' && i + 1 < arr.length && arr[i + 1].sender === 'BOT') {
              acc.push(`${curr.content}\n${arr[i + 1].content}`)
            }
            return acc
          }, [] as string[])
        }

        // 🧠 Generate reply using custom engine
        const reply = await generateUltraReply(message.trim(), botId, history)

        let aiReply = ''
        for (const word of reply.split(' ')) {
          send(word)
          aiReply += word + ' '
          await new Promise(r => setTimeout(r, 30))
        }

        controller.enqueue(encoder.encode(`event: end\ndata: done\n\n`))
        controller.close()

        const finalReply = aiReply.trim()

        // Save bot message if user is logged in
        if (user && finalReply) {
          await prisma.message.create({
            data: {
              botId,
              userId: user.id,
              chatId: chat!.id,
              content: finalReply,
              sender: 'BOT',
            },
          })
        }

      } catch (err) {
        console.error('❌ Streaming error:', err)
        send('[AI error while generating reply]')
        controller.enqueue(encoder.encode(`event: end\ndata: done\n\n`))
        controller.close()
      }
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    },
  })
}
