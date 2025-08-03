'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'

type Message = { sender: 'user' | 'bot'; text: string }

export default function HomePage() {
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(false)
  const chatEndRef = useRef<HTMLDivElement>(null)
  const defaultBotId = 'cmdvjh77z0003upi07shlumis'

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const sendMessage = async () => {
    if (!input.trim()) return
    const userMessage = input.trim()
    setMessages(prev => [...prev, { sender: 'user', text: userMessage }])
    setInput('')
    setLoading(true)

    const res = await fetch('/api/chat/stream', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: userMessage, botId: defaultBotId }),
    })

    const reader = res.body?.getReader()
    const decoder = new TextDecoder()
    let botMessage = ''
    setMessages(prev => [...prev, { sender: 'bot', text: '' }])

    while (true) {
      const { value, done } = await reader!.read()
      if (done) break

      const chunk = decoder.decode(value)
      const lines = chunk.split('\n').filter(Boolean)

      for (const line of lines) {
        if (line.startsWith('data:')) {
          const word = line.replace('data:', '').trim()
          if (word === '[END]') {
            scrollToBottom()
            setLoading(false)
            return
          }

          botMessage += word + ' '
          setMessages(prev => {
            const updated = [...prev]
            updated[updated.length - 1] = { sender: 'bot', text: botMessage.trim() }
            return updated
          })
        }
      }
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-200 flex flex-col">
      {/* Header */}
      <header className="flex justify-between items-center px-6 py-4 bg-black text-white shadow sticky top-0 z-10">
        <h1 className="text-2xl font-bold">ViBot</h1>
        <div className="space-x-3">
          <Link href="/login" className="px-4 py-2 border border-white rounded-xl text-sm hover:bg-white hover:text-black transition">
            Log In
          </Link>
          <Link href="/signup" className="px-4 py-2 bg-white text-black rounded-xl text-sm hover:bg-gray-100">
            Sign Up
          </Link>
        </div>
      </header>

      {/* Chat Section */}
      <section className="flex-1 px-4 py-10 w-full">
        <h2 className="text-2xl font-bold mb-6 text-center">Chat Instantly with ViBot 🤖</h2>
        <div className="bg-white rounded-xl shadow-inner p-6 space-y-4 min-h-[60vh] max-w-2xl mx-auto border">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex items-start gap-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
              {msg.sender === 'bot' && (
                <Image
                  src="/bot-avatar.svg"
                  width={32}
                  height={32}
                  alt="Bot"
                  className="rounded-full"
                />
              )}
              <div
                className={`max-w-[75%] px-4 py-3 rounded-2xl text-sm whitespace-pre-wrap leading-relaxed font-medium ${
                  msg.sender === 'user'
                    ? 'bg-black text-white rounded-br-none'
                    : 'bg-gray-100 text-black rounded-bl-none'
                }`}
              >
                {msg.text}
              </div>
              {msg.sender === 'user' && (
                <Image
                  src="/user-avatar.svg"
                  width={32}
                  height={32}
                  alt="User"
                  className="rounded-full"
                />
              )}
            </div>
          ))}
          {loading && <div className="text-sm text-gray-400">Bot is typing…</div>}
          <div ref={chatEndRef} />
        </div>
        <div className="flex gap-3 mt-6 max-w-2xl mx-auto">
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && sendMessage()}
            placeholder="Type your message..."
            className="flex-1 px-4 py-3 border rounded-2xl focus:outline-none focus:ring focus:border-black bg-white shadow"
          />
          <button
            onClick={sendMessage}
            disabled={loading}
            className="px-6 py-3 bg-black text-white rounded-2xl hover:bg-gray-900 disabled:opacity-50"
          >
            Send
          </button>
        </div>
      </section>

      {/* Bots Grid */}
      <section className="px-6 py-12 bg-white">
        <h3 className="text-3xl font-semibold mb-10 text-center text-gray-800">🔥 Popular Bots on ViBot</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
          {['bot1', 'bot2', 'bot3'].map((id, i) => (
            <div key={id} className="bg-gray-100 p-5 rounded-3xl shadow-lg hover:shadow-2xl hover:scale-[1.02] transition-all flex flex-col">
              <img
                src={`https://placehold.co/400x200?text=Bot+${i + 1}`}
                alt={`Bot ${i + 1}`}
                className="w-full h-40 object-cover rounded-xl mb-4"
              />
              <h4 className="text-xl font-bold mb-1">Bot {i + 1}</h4>
              <p className="text-sm text-gray-600 mb-1">by Creator {i + 1}</p>
              <p className="text-sm text-gray-700 mb-3">Explore the capabilities of this amazing AI bot!</p>
              <Link
                href="/login"
                className="mt-auto inline-block px-4 py-2 bg-black text-white rounded-xl hover:bg-gray-900 text-sm text-center"
              >
                Sign In to Chat →
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="px-6 py-16 text-center bg-gradient-to-tr from-white to-gray-100">
        <h4 className="text-2xl font-bold mb-3">Ready to explore more?</h4>
        <p className="mb-5 text-gray-600 text-sm">
          Join thousands of creators and users on <strong>ViBot</strong> today.
        </p>
        <Link
          href="/signup"
          className="px-6 py-3 bg-black text-white rounded-2xl hover:bg-gray-900 text-sm font-medium"
        >
          Sign Up & Start Creating →
        </Link>
      </section>

      {/* Footer */}
      <footer className="text-center text-xs text-gray-400 py-4">
        © {new Date().getFullYear()} ViBot. All rights reserved.
      </footer>
    </main>
  )
}
