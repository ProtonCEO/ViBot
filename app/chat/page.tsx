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
      const res = await fetch(`/api/bots?botId=${botId}`)
      const data = await res.json()
      setBot(data.bot || null)
      setBotLoading(false)
    }

    const fetchHistory = async () => {
      const res = await fetch(`/api/messages?botId=${botId}`)
      const data = await res.json()
      const history = (data.messages || []).map((m: any) => ({
        sender: m.sender,
        text: m.content,
        createdAt: m.createdAt,
      }))
      setMessages(history)
    }

    fetchBot()
    fetchHistory()
  }, [botId])

  const sendMessage = async () => {
    if (!input.trim() || !botId) return
    const msgText = input.trim()

    setMessages(prev => [...prev, { sender: 'USER', text: msgText }])
    setInput('')
    setLoading(true)

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ botId, message: msgText }),
      })

      const data = await res.json()

      if (data.reply) {
        await new Promise(res => setTimeout(res, 1000))
        setMessages(prev => [
          ...prev,
          { sender: 'BOT', text: data.reply ?? '🤖 No reply.' },
        ])
      } else {
        setMessages(prev => [
          ...prev,
          { sender: 'BOT', text: '🤖 Sorry, no reply available.' },
        ])
      }
    } catch {
      setMessages(prev => [
        ...prev,
        { sender: 'BOT', text: '❌ Something went wrong.' },
      ])
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-gray-100 flex flex-col">
      {/* Header */}
      <header className="px-4 py-3 bg-white shadow flex items-center gap-4 sticky top-0 z-10">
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
      </header>

      {/* Messages */}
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
              className={`flex ${
                msg.sender === 'USER' ? 'justify-end' : 'justify-start'
              }`}
            >
              <div
                className={`max-w-[75%] p-3 rounded-xl shadow relative ${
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
              <span className="animate-bounce inline-block">Typing…</span>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </section>

      {/* Input */}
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
    </main>
  )
}
