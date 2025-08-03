import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.email) return new Response('Unauthorized', { status: 401 })

  const { botId, message } = await req.json()
  if (!botId || !message.trim()) return new Response('Missing botId or message', { status: 400 })

  const user = await prisma.user.findUnique({ where: { email: session.user.email } })
  if (!user) return new Response('User not found', { status: 404 })

  const bot = await prisma.bot.findUnique({ where: { id: botId } })
  if (!bot) return new Response('Bot not found', { status: 404 })

  const chatId = `${user.id}-${botId}`

  let chat = await prisma.chat.findUnique({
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

  const encoder = new TextEncoder()

  const stream = new ReadableStream({
    async start(controller) {
      const send = (text: string) => controller.enqueue(encoder.encode(`data: ${text}\n\n`))

      try {
        // Save user message
        await prisma.message.create({
          data: {
            botId,
            userId: user.id,
            chatId: chat.id,
            content: message.trim(),
            sender: 'USER',
          },
        })

        // Build history
        const pastMessages = await prisma.message.findMany({
          where: { botId, userId: user.id },
          orderBy: { createdAt: 'asc' },
          take: 10,
        })

        const history = pastMessages.reduce((acc, curr, i, arr) => {
          if (curr.sender === 'USER' && i + 1 < arr.length && arr[i + 1].sender === 'BOT') {
            acc.push({
              user: curr.content,
              bot: arr[i + 1].content,
            })
          }
          return acc
        }, [] as { user: string; bot: string }[])

        // Call Flask AI
        const flaskRes = await fetch(`${process.env.NEXT_PUBLIC_AI_BACKEND_URL}/generate`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message, history, prompt: bot.prompt }),
        })

        if (!flaskRes.body) throw new Error('Flask response has no body')

        const reader = flaskRes.body.getReader()
        const decoder = new TextDecoder()
        let aiReply = ''

        while (true) {
          const { done, value } = await reader.read()
          if (done) break

          const chunk = decoder.decode(value, { stream: true })
          const lines = chunk.split('\n').filter(line => line.trim().startsWith('data:'))

          for (const line of lines) {
            const word = line.replace(/^data:\s*/, '').trim()

            if (word === '[END]') {
              controller.enqueue(encoder.encode(`event: end\ndata: done\n\n`))
              controller.close()

              const finalReply = aiReply.trim()
              if (finalReply) {
                await prisma.message.create({
                  data: {
                    botId,
                    userId: user.id,
                    chatId: chat.id,
                    content: finalReply,
                    sender: 'BOT',
                  },
                })
              }

              return
            } else {
              aiReply += word + ' '
              send(word)
            }
          }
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
