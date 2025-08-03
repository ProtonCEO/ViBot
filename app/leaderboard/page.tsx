'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

type Bot = {
  id: string;
  name: string;
  creatorId: string;
  _count: { messages: number };
};

type Creator = {
  id: string;
  email: string;
  totalUsage: number;
};

export default function LeaderboardPage() {
  const [bots, setBots] = useState<Bot[]>([]);
  const [creators, setCreators] = useState<Creator[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      const res = await fetch('/api/leaderboard');
      const data = await res.json();
      setBots(data.topBots);
      setCreators(data.topCreators);
      setLoading(false);
    };
    fetchLeaderboard();
  }, []);

  if (loading) return <p className="p-4">Loading leaderboard…</p>;

  return (
    <main className="min-h-screen p-6 space-y-8">
      <h1 className="text-3xl font-bold">🏆 Leaderboard</h1>

      <section>
        <h2 className="text-xl font-semibold mb-2">Top Bots</h2>
        <div className="space-y-2">
          {bots.map((bot, i) => (
            <div key={bot.id} className="flex justify-between bg-white p-2 rounded shadow">
              <span>#{i + 1} - {bot.name}</span>
              <span>{bot._count.messages} uses</span>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-xl font-semibold my-4">Top Creators</h2>
        <div className="space-y-2">
          {creators.map((creator, i) => (
            <div key={creator.id} className="flex justify-between bg-white p-2 rounded shadow">
              <span>#{i + 1} - {creator.email}</span>
              <span>{creator.totalUsage} bot uses</span>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
