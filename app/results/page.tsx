'use client'

import { useEffect, useState, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import SkeletonCard from '@/components/SkeletonCard'
import { motion } from 'framer-motion'

type Bot = {
  id: string
  name: string
  description: string
  imageUrl?: string
  creator: { name: string }
  tags?: string[]
  createdAt: string
}

function ResultsContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const query = searchParams?.get('query') ?? ''

  const [bots, setBots] = useState<Bot[]>([])
  const [loading, setLoading] = useState(false)
  const [hasMore, setHasMore] = useState(true)
  const [page, setPage] = useState(0)

  const [tags, setTags] = useState<string[]>([])
  const [selectedTag, setSelectedTag] = useState('')
  const [selectedSort, setSelectedSort] = useState('relevance')

  const LIMIT = 12

  const fetchTags = async () => {
    const res = await fetch('/api/tags')
    const data = await res.json()
    setTags(data.tags || [])
  }

  const fetchBots = async (reset = false) => {
    if (!query.trim() || loading || (!hasMore && !reset)) return
    setLoading(true)

    const url = new URL('/api/bots', window.location.href)
    url.searchParams.append('query', query)
    url.searchParams.append('skip', String(reset ? 0 : page * LIMIT))
    url.searchParams.append('limit', String(LIMIT))
    if (selectedTag) url.searchParams.append('tag', selectedTag)
    if (selectedSort) url.searchParams.append('sort', selectedSort)

    const res = await fetch(url.toString())
    const data = await res.json()

    if (reset) {
      setBots(data.bots || [])
      setPage(1)
      setHasMore(data.bots?.length >= LIMIT)
    } else {
      setBots(prev => [...prev, ...(data.bots || [])])
      setPage(prev => prev + 1)
      if (data.bots?.length < LIMIT) setHasMore(false)
    }

    setLoading(false)
  }

  useEffect(() => {
    fetchTags()
  }, [])

  useEffect(() => {
    fetchBots(true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, selectedTag, selectedSort])

  useEffect(() => {
    const onScroll = () => {
      if (
        window.innerHeight + window.scrollY >= document.body.offsetHeight - 300 &&
        !loading
      ) {
        fetchBots()
      }
    }
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [loading, hasMore])

  return (
    <div className="flex">
      {/* 📂 Sidebar Filters */}
      <aside className="hidden md:block w-64 bg-white p-6 shadow-md sticky top-20 self-start h-fit">
        <h3 className="font-bold mb-4">Filters</h3>

        <div className="mb-6">
          <h4 className="text-sm font-medium mb-2">Tags</h4>
          <button
            onClick={() => setSelectedTag('')}
            className={`block w-full text-left py-1 px-2 rounded ${
              selectedTag === '' ? 'bg-black text-white' : 'hover:bg-gray-200'
            }`}
          >
            All
          </button>
          {tags.map(tag => (
            <button
              key={tag}
              onClick={() => setSelectedTag(tag)}
              className={`block w-full text-left py-1 px-2 rounded ${
                selectedTag === tag ? 'bg-black text-white' : 'hover:bg-gray-200'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>

        <div>
          <h4 className="text-sm font-medium mb-2">Sort By</h4>
          <select
            value={selectedSort}
            onChange={(e) => setSelectedSort(e.target.value)}
            className="w-full border rounded px-2 py-1"
          >
            <option value="relevance">Relevance</option>
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
            <option value="popular">Popular</option>
          </select>
        </div>
      </aside>

      {/* 🎯 Results */}
      <section className="flex-1 p-6">
        <h2 className="text-2xl font-bold mb-4">
          Results for: <span className="text-blue-600">{query}</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {bots.map(bot => (
            <motion.div
              key={bot.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="bg-white p-4 rounded-2xl shadow hover:shadow-lg transition-all"
            >
              <img
                src={bot.imageUrl || 'https://placehold.co/400x200?text=AI+Bot'}
                alt={bot.name}
                className="w-full h-40 object-cover rounded-xl mb-4"
              />
              <h3 className="text-lg font-semibold">{bot.name}</h3>
              <p className="text-sm text-gray-600 mb-1">by {bot.creator.name}</p>
              <p className="text-sm text-gray-700 mb-2 line-clamp-3">
                {bot.description}
              </p>
              {bot.tags && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {bot.tags.map(tag => (
                    <span
                      key={tag}
                      className="text-xs bg-gray-200 px-2 py-1 rounded-full"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
              <Link
                href={`/chat?botId=${bot.id}`}
                className="inline-block px-4 py-2 bg-black text-white rounded-xl hover:bg-gray-800 text-sm"
              >
                Try Bot →
              </Link>
            </motion.div>
          ))}

          {loading &&
            Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>

        {!loading && !hasMore && bots.length === 0 && (
          <p className="text-center mt-12 text-gray-500">No results found.</p>
        )}
      </section>
    </div>
  )
}

export default function ResultsPage() {
  const router = useRouter()

  return (
    <main className="min-h-screen bg-gray-50">
      {/* 🔝 Header */}
      <header className="flex items-center justify-between px-6 py-4 bg-white shadow sticky top-0 z-50">
        <h1
          className="text-xl font-bold text-black cursor-pointer"
          onClick={() => router.push('/explore')}
        >
          ProtonWorld
        </h1>

        <input
          type="text"
          placeholder="Search bots…"
          className="px-4 py-2 w-64 border rounded-xl shadow-sm focus:outline-none focus:ring focus:border-black"
          onKeyDown={(e) => {
            if (e.key === 'Enter' && e.currentTarget.value.trim() !== '') {
              router.push(`/results?query=${encodeURIComponent(e.currentTarget.value)}`)
            }
          }}
        />
      </header>

      <Suspense fallback={<p className="text-center text-gray-400 mt-6">Loading results…</p>}>
        <ResultsContent />
      </Suspense>
    </main>
  )
}
