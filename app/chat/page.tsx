'use client'

import { Suspense, useState, useEffect, useRef } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { motion } from 'framer-motion'

type Message = {
  sender: 'USER' | 'BOT'
  text: string
  createdAt?: string
}

type Bot = {
  id: string
  name: string
  description: string
  prompt: string
  imageUrl?: string
  tags?: string[]
}

export default function ChatPage() {
  return (
    <Suspense fallback={<div className="p-4 text-center">Loading chat…</div>}>
      <ChatContent />
    </Suspense>
  )
}

function ChatContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const botId = searchParams?.get('botId') ?? ''

  const [input, setInput] = useState('')
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(false)
  const [bot, setBot] = useState<Bot | null>(null)
  const [botLoading, setBotLoading] = useState(true)
  const [similarBots, setSimilarBots] = useState<Bot[]>([])
  const [userId, setUserId] = useState('') // ✅ NEW: userId state
  const chatEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    setTimeout(() => {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, 100)
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  useEffect(() => {
    if (!botId) return

    const fetchBot = async () => {
      try {
        const res = await fetch(`/api/bots?botId=${botId}`)
        const data = await res.json()
        setBot(data.bot || null)
      } catch (err) {
        console.error(err)
      } finally {
        setBotLoading(false)
      }
    }

    const fetchHistory = async () => {
      try {
        const res = await fetch(`/api/messages?botId=${botId}`)
        const data = await res.json()
        const history = (data.messages || []).map((m: any) => ({
          sender: m.sender,
          text: m.content,
          createdAt: m.createdAt,
        }))
        setMessages(history)
      } catch (err) {
        console.error(err)
      }
    }

    const fetchSimilarBots = async () => {
      try {
        const res = await fetch(`/api/bots/similar?botId=${botId}`)
        const data = await res.json()
        setSimilarBots(data.bots || [])
      } catch (err) {
        console.error(err)
      }
    }

    const fetchUser = async () => {
      try {
        const res = await fetch('/api/me')
        const data = await res.json()
        setUserId(data.userId)
      } catch (err) {
        console.error('Failed to fetch user ID:', err)
      }
    }

    fetchBot()
    fetchHistory()
    fetchSimilarBots()
    fetchUser() // ✅ call it here

  }, [botId])

  const sendMessage = async () => {
    if (!input.trim() || !botId) return
    const msgText = input.trim()

    setMessages(prev => [...prev, { sender: 'USER', text: msgText }])
    setInput('')
    setLoading(true)

    try {
      const res = await fetch('/api/chat/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ botId, message: msgText }),
      })

      const reader = res.body?.getReader()
      const decoder = new TextDecoder()
      let botReply = ''

      setMessages(prev => [...prev, { sender: 'BOT', text: '' }])

      while (true) {
        const { value, done } = await reader!.read()
        if (done) break

        const chunk = decoder.decode(value)
        const lines = chunk.split('\n').filter(Boolean)

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const text = line.replace('data: ', '').trim()
            if (text === 'done') {
              scrollToBottom()
              return
            }

            botReply += text + ' '

            setMessages(prev => {
              const updated = [...prev]
              updated[updated.length - 1] = { sender: 'BOT', text: botReply.trim() }
              return updated
            })

            scrollToBottom()
          }
        }
      }
    } catch (err) {
      console.error(err)
      setMessages(prev => [
        ...prev,
        { sender: 'BOT', text: '❌ Error receiving reply.' },
      ])
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-gray-100 flex flex-col md:flex-row">
      <div className="w-full md:w-[70%] flex flex-col">
        <header className="px-4 py-3 bg-white shadow flex items-center gap-4 justify-between sticky top-0 z-10">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push('/explore')}
              className="text-sm text-gray-600 hover:text-black"
            >
              ← Back
            </button>
            {bot?.imageUrl && (
              <img
                src={bot.imageUrl}
                alt={bot.name}
                className="w-10 h-10 rounded-full"
              />
            )}
            <div>
              <h1 className="text-lg font-bold">
                {botLoading ? 'Loading…' : bot ? bot.name : 'Chat'}
              </h1>
              {bot?.description && (
                <p className="text-xs text-gray-500">{bot.description}</p>
              )}
              {bot?.tags && (
                <div className="flex gap-1 flex-wrap mt-1">
                  {bot.tags.map(tag => (
                    <span
                      key={tag}
                      className="text-[10px] px-2 py-0.5 bg-gray-200 rounded-full"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Share icon button */}
          <button
            onClick={async () => {
              try {
                const res = await fetch('/api/share-chat', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    messages,
                    chatId: `${botId}-${userId}`, // ✅ now works
                  }),
                })

                const data = await res.json()

                if (!res.ok) throw new Error(data.error || 'Failed to create link')

                const url = `${window.location.origin}/shared?id=${data.id}&token=${data.token}`
                await navigator.clipboard.writeText(url)
                alert('✅ Share link copied to clipboard!')
              } catch (err) {
                console.error(err)
                alert('❌ Could not generate share link.')
              }
            }}
            title="Share chat"
            className="text-gray-600 hover:text-black text-xl"
          >
            🔗
          </button>
        </header>

        <section className="flex-1 px-4 py-6 overflow-y-auto space-y-2">
          {botLoading ? (
            <p className="text-center text-gray-400">Loading bot…</p>
          ) : messages.length === 0 ? (
            <p className="text-center text-gray-400">
              Start chatting with {bot?.name}…
            </p>
          ) : (
            messages.map((msg, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${msg.sender === 'USER' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[75%] p-3 rounded-xl shadow relative whitespace-pre-wrap ${
                    msg.sender === 'USER'
                      ? 'bg-black text-white rounded-br-none'
                      : 'bg-white border rounded-bl-none'
                  }`}
                >
                  <p>{msg.text}</p>
                  {msg.createdAt && (
                    <span className="text-[10px] text-gray-400 absolute bottom-1 right-2">
                      {new Date(msg.createdAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  )}
                </div>
              </motion.div>
            ))
          )}

          {loading && (
            <div className="flex justify-start">
              <div className="px-4 py-2 bg-gray-300 rounded-xl animate-pulse">
                <span className="inline-block animate-bounce">Bot is typing…</span>
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </section>

        <footer className="p-3 bg-white shadow flex gap-2">
          <input
            type="text"
            placeholder="Type a message…"
            className="flex-1 px-4 py-2 border rounded-xl focus:outline-none focus:ring focus:border-black"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && sendMessage()}
            disabled={loading || botLoading}
          />
          <button
            onClick={sendMessage}
            disabled={loading || botLoading}
            className="px-4 py-2 bg-black text-white rounded-xl hover:bg-gray-900 disabled:opacity-50"
          >
            {loading ? '...' : 'Send'}
          </button>
        </footer>
      </div>

      <div className="hidden md:block w-full md:w-[30%] bg-gray-50 border-l border-gray-200 p-4 overflow-y-auto">
        <h2 className="text-md font-semibold mb-3">🧠 Bots Like This</h2>
        {similarBots.length === 0 ? (
          <p className="text-sm text-gray-500">No similar bots found.</p>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {similarBots.map((b) => (
              <div
                key={b.id}
                onClick={() => router.push(`/chat?botId=${b.id}`)}
                className="cursor-pointer border rounded-lg p-3 bg-white hover:shadow transition"
              >
                {b.imageUrl && (
                  <img
                    src={b.imageUrl}
                    alt={b.name}
                    className="w-full h-32 object-cover rounded mb-2"
                  />
                )}
                <h3 className="text-sm font-bold truncate">{b.name}</h3>
                <p className="text-xs text-gray-500 line-clamp-2">{b.description}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
