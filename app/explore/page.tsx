'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signOut } from 'next-auth/react';
import BotCard from '@/components/BotCard';
import SkeletonCard from '@/components/SkeletonCard';
import { motion, AnimatePresence } from 'framer-motion';
import { FaBars } from 'react-icons/fa';
import { IoMdClose } from 'react-icons/io';
import { FiLogOut } from 'react-icons/fi';

type Bot = {
  id: string;
  name: string;
  description: string;
  imageUrl?: string;
  creator: { id: string; name: string }; 
  tags?: string[];
  createdAt: string;
  _count?: { messages: number }; // for leaderboard
};

type User = {
  email: string;
  avatarUrl?: string;
};

export default function ExplorePage() {
  const router = useRouter();
  const [bots, setBots] = useState<Bot[]>([]);
  const [topBots, setTopBots] = useState<Bot[]>([]);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [user, setUser] = useState<User | null>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [cursor, setCursor] = useState<string | null>(null);
  const [initialLoading, setInitialLoading] = useState(true);

  const observer = useRef<IntersectionObserver | null>(null);

  const lastBotRef = useCallback(
    (node: HTMLDivElement | null) => {
      if (loadingMore) return;
      if (observer.current) observer.current.disconnect();
      observer.current = new IntersectionObserver(entries => {
        if (entries[0].isIntersecting && hasMore) {
          loadMoreBots();
        }
      });
      if (node) observer.current.observe(node);
    },
    [loadingMore, hasMore]
  );

  useEffect(() => {
    fetchBots();
    fetchUser();
    fetchFavorites();
    fetchTopBots();
  }, []);

  const fetchBots = async () => {
    setInitialLoading(true);
    const res = await fetch('/api/bots');
    const data = await res.json();
    setBots(data.bots || []);
    if (data.bots.length < 20) setHasMore(false);
    else setCursor(data.bots[data.bots.length - 1]?.id || null);
    setInitialLoading(false);
  };

  const loadMoreBots = async () => {
    if (!hasMore || loadingMore) return;
    setLoadingMore(true);
    const res = await fetch(`/api/bots?cursor=${cursor}`);
    const data = await res.json();
    if (data.bots.length === 0) {
      setHasMore(false);
    } else {
      setBots(prev => [...prev, ...data.bots]);
      setCursor(data.bots[data.bots.length - 1]?.id || null);
    }
    setLoadingMore(false);
  };

  const fetchUser = async () => {
    const res = await fetch('/api/profile');
    if (res.ok) {
      const data = await res.json();
      setUser(data.user || null);
    }
  };

  const fetchFavorites = async () => {
    try {
      const res = await fetch('/api/favorites');
      const data = await res.json();
      if (res.ok && Array.isArray(data.favorites)) {
        setFavorites(new Set(data.favorites.map((fav: any) => fav.botId)));
      }
    } catch {
      setFavorites(new Set());
    }
  };

  const fetchTopBots = async () => {
    try {
      const res = await fetch('/api/leaderboard');
      const data = await res.json();
      setTopBots(data.topBots || []);
    } catch {
      setTopBots([]);
    }
  };

  const toggleFavoriteAction = async (botId: string) => {
    if (!favorites.has(botId)) {
      const res = await fetch('/api/favorites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ botId }),
      });
      if (res.ok) setFavorites(new Set(favorites).add(botId));
    } else {
      const res = await fetch(`/api/favorites/${botId}`, { method: 'DELETE' });
      if (res.ok) {
        const newSet = new Set(favorites);
        newSet.delete(botId);
        setFavorites(newSet);
      }
    }
  };

  const handleLogout = async () => {
    await signOut({ callbackUrl: '/login', redirect: true });
  };

  const becomeCreator = async () => {
    const res = await fetch('/api/upgrade-to-creator', { method: 'POST' });
    const data = await res.json();

    if (data.success) {
      await fetch('/api/auth/session?update');
      window.location.href = '/creator-dashboard';
    } else {
      alert(data.error || 'Failed to upgrade.');
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 pb-12">
      <header className="flex items-center justify-between px-4 py-3 bg-white shadow sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <button onClick={() => setMenuOpen(true)} className="text-xl">
            <FaBars />
          </button>
          <h1
            className="text-xl font-bold text-black cursor-pointer"
            onClick={() => router.push('/explore')}
          >
            ViBot
          </h1>
        </div>

        <div className="flex items-center gap-4">
          <input
            type="text"
            placeholder="Search bots…"
            className="px-4 py-1 w-48 border rounded-xl shadow-sm text-sm focus:outline-none focus:ring focus:border-black"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && e.currentTarget.value.trim() !== '') {
                router.push(`/results?query=${encodeURIComponent(e.currentTarget.value)}`);
              }
            }}
          />

          {user && (
            <div>
              <img
                src={user.avatarUrl || '/default-avatar.png'}
                alt="Avatar"
                className="w-8 h-8 rounded-full cursor-pointer"
                onClick={() => setDropdownOpen(!dropdownOpen)}
              />
              <AnimatePresence>
                {dropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="absolute right-4 mt-2 w-48 bg-white rounded-xl shadow-lg py-2 px-4 z-50"
                  >
                    <p className="text-xs mb-1">{user.email}</p>
                    <Link href="/profile" className="block py-1 text-sm hover:text-black">
                      Settings
                    </Link>
                    <Link href="/upgrade" className="block py-1 text-sm hover:text-black">
                      Upgrade
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="w-full text-left py-1 text-sm text-red-600 hover:text-red-800"
                    >
                      Logout
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ x: -300 }}
            animate={{ x: 0 }}
            exit={{ x: -300 }}
            className="fixed inset-y-0 left-0 w-64 bg-white shadow-lg z-50 flex flex-col p-4"
          >
            <button onClick={() => setMenuOpen(false)} className="self-end mb-4">
              <IoMdClose size={24} />
            </button>
            <Link href="/favorites" className="py-2 text-lg hover:font-medium">🤍 Favorites</Link>
            <Link href="/history" className="py-2 text-lg hover:font-medium">🕒 History</Link>
            <Link href="/profile" className="py-2 text-lg hover:font-medium">👤 Profile</Link>
            <Link href="/upgrade" className="py-2 text-lg hover:font-medium">🚀 Upgrade</Link>
            <button
              onClick={handleLogout}
              className="py-2 text-lg text-red-600 hover:font-medium flex items-center gap-1"
            >
              <FiLogOut /> Logout
            </button>
          </motion.div> 
        )}
      </AnimatePresence>
      {/* 🏆 Leaderboard */}
<section className="px-6 pt-6">
  <h2 className="text-xl font-semibold mb-2">🏆 Trending Bots</h2>
  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mb-6">
    {topBots.length > 0 ? (
      topBots.map((bot, idx) => (
        <div key={bot.id} className="bg-white p-4 rounded-xl shadow-md">
          <div className="flex justify-between items-center mb-2">
            <span className="font-medium">
              #{idx + 1} - {bot.name}
            </span>
            <span className="text-sm text-gray-500">
              {bot._count?.messages ?? 0} uses
            </span>
          </div>
          <Link
            href={`/chat?botId=${bot.id}`}
            className="text-sm text-blue-600 hover:underline"
          >
            Chat Now →
          </Link>
        </div>
      ))
    ) : (
      <p className="text-sm text-gray-500">No trending bots yet.</p>
    )}
  </div>
</section>


      <section className="px-6 pt-10">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold">Explore AI Bots</h2>
          <button
            onClick={becomeCreator}
            className="px-4 py-2 bg-black text-white rounded-xl shadow hover:bg-gray-800"
          >
            Become a Creator 🚀
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {initialLoading
            ? Array.from({ length: 9 }).map((_, idx) => <SkeletonCard key={idx} />)
            : bots.map((bot, idx) => (
                <div key={bot.id} ref={idx === bots.length - 1 ? lastBotRef : null}>
                  <BotCard
                    bot={bot}
                    isFavorited={favorites.has(bot.id)}
                    onToggleFavoriteAction={toggleFavoriteAction}
                  />
                </div>
              ))}
        </div>

        {loadingMore && (
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {Array.from({ length: 3 }).map((_, idx) => (
              <SkeletonCard key={idx} />
            ))}
          </div>
        )}

        {!hasMore && !initialLoading && (
          <p className="text-center text-sm text-gray-500 mt-6">
            🎉 You’ve reached the end!
          </p>
        )}
      </section>
    </main>
  );
}
