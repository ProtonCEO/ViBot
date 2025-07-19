'use client'

import Link from 'next/link'

const dummyBots = [
  {
    id: 'bot1',
    name: 'Startup Idea Generator',
    description: 'Get billion-dollar startup ideas powered by GPT.',
    image: 'https://placehold.co/400x200?text=Startup+Bot',
    creator: 'Ash',
    tags: ['Business', 'Ideas', 'Creative'],
  },
  {
    id: 'bot2',
    name: 'Dream Analyzer',
    description: 'Interpret your dreams using AI psychology.',
    image: 'https://placehold.co/400x200?text=Dream+AI',
    creator: 'Rhea',
    tags: ['Psychology', 'Fun', 'Dreams'],
  },
  {
    id: 'bot3',
    name: 'Fitness Coach',
    description: 'Personalized workout & diet plans by AI.',
    image: 'https://placehold.co/400x200?text=Fitness+Bot',
    creator: 'Jay',
    tags: ['Health', 'Fitness', 'Lifestyle'],
  },
]

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gray-50 flex flex-col">
      {/* 🔗 Top bar */}
      <header className="flex justify-between items-center px-6 py-4 bg-white shadow sticky top-0 z-10">
        <h1 className="text-2xl font-bold">🚀 ProtonWorld</h1>
        <div className="space-x-3">
          <Link
            href="/login"
            className="px-4 py-2 border border-black rounded-xl text-sm hover:bg-black hover:text-white transition"
          >
            Log In
          </Link>
          <Link
            href="/signup"
            className="px-4 py-2 bg-black text-white rounded-xl text-sm hover:bg-gray-900"
          >
            Sign Up
          </Link>
        </div>
      </header>

      {/* 🎯 Hero */}
      <section className="text-center px-6 py-12 bg-gradient-to-r from-black to-gray-900 text-white">
        <h2 className="text-4xl font-bold mb-4">Your Gateway to AI Creativity</h2>
        <p className="max-w-xl mx-auto mb-6">
          Discover, explore, and chat with powerful AI bots crafted by top creators. Join ProtonWorld and bring your ideas to life!
        </p>
        <Link
          href="/signup"
          className="inline-block px-6 py-3 bg-white text-black rounded-xl hover:bg-gray-200 font-medium"
        >
          Get Started →
        </Link>
      </section>

      {/* 🌟 Popular Bots */}
      <section className="px-6 py-8 flex-1">
        <h3 className="text-2xl font-semibold mb-6 text-center">🔥 Popular AI Bots</h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {dummyBots.map((bot) => (
            <div
              key={bot.id}
              className="bg-white p-4 rounded-2xl shadow hover:shadow-xl hover:scale-[1.02] transition-all flex flex-col"
            >
              <img
                src={bot.image}
                alt={bot.name}
                className="w-full h-40 object-cover rounded-xl mb-3"
              />
              <h4 className="text-lg font-bold">{bot.name}</h4>
              <p className="text-sm text-gray-600 mb-1">by {bot.creator}</p>
              <p className="text-sm text-gray-700 mb-2">{bot.description}</p>
              <div className="flex flex-wrap gap-2 mb-3">
                {bot.tags.map((tag, i) => (
                  <span
                    key={i}
                    className="bg-gray-100 text-xs px-2 py-1 rounded-full"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
              <Link
                href="/signup"
                className="mt-auto inline-block px-4 py-2 bg-black text-white rounded-xl hover:bg-gray-800 text-sm text-center"
              >
                Try This Bot →
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* 📣 Call to Action */}
      <section className="px-6 py-12 text-center bg-white">
        <h4 className="text-xl font-bold mb-2">Ready to explore more?</h4>
        <p className="mb-4 text-gray-600">
          Join thousands of creators and users on ProtonWorld today.
        </p>
        <Link
          href="/signup"
          className="px-6 py-3 bg-black text-white rounded-xl hover:bg-gray-900 font-medium"
        >
          Sign Up & Start Creating →
        </Link>
      </section>

      {/* 👣 Footer */}
      <footer className="text-center text-xs text-gray-400 py-4">
        © {new Date().getFullYear()} ProtonWorld. All rights reserved.
      </footer>
    </main>
  )
}
