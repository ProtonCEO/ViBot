// app/creator/CreatorContent.tsx
'use client';

import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import Image from 'next/image';

type Bot = {
  id: string;
  name: string;
  description: string;
  imageUrl: string | null;
  creator: {
    name: string;
    avatarUrl: string | null;
  };
};

type Creator = {
  name: string;
  avatarUrl: string | null;
  bannerImage?: string | null;
  bio?: string;
};

export default function CreatorContent() {
  const searchParams = useSearchParams();
  const creatorId = searchParams?.get('id');

  const [creator, setCreator] = useState<Creator | null>(null);
  const [bots, setBots] = useState<Bot[]>([]);

  useEffect(() => {
    if (!creatorId) return;

    const fetchData = async () => {
      try {
        const res = await fetch(`/api/creator?id=${creatorId}`);
        const data = await res.json();
        setCreator(data.creator);
        setBots(data.bots);
      } catch (err) {
        console.error('Error fetching creator page data:', err);
      }
    };

    fetchData();
  }, [creatorId]);

  if (!creator) return <div className="p-4">Loading creator info...</div>;

  return (
    <div className="min-h-screen">
      {/* 🖼️ Banner */}
      <div className="w-full h-48 md:h-64 bg-gray-200 relative">
        <Image
          src={creator.bannerImage || '/default-banner.jpg'}
          alt="Creator Banner"
          layout="fill"
          objectFit="cover"
          className="z-0"
        />
        <div className="absolute bottom-[-40px] left-6 z-10 flex items-center space-x-4">
          <Image
            src={creator.avatarUrl || '/default-avatar.png'}
            alt="Creator Avatar"
            width={80}
            height={80}
            className="rounded-full border-4 border-white shadow-xl"
          />
          <div>
            <h1 className="text-2xl font-bold text-white drop-shadow">{creator.name}</h1>
            {creator.bio && <p className="text-sm text-white drop-shadow">{creator.bio}</p>}
          </div>
        </div>
      </div>

      {/* 🧠 Creator Bots */}
      <div className="mt-20 px-6 py-10">
        <h2 className="text-xl font-semibold mb-6">Uploaded Bots</h2>

        {bots.length === 0 ? (
          <p className="text-gray-500">No bots uploaded yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {bots.map((bot) => (
              <div key={bot.id} className="border rounded-lg p-4 shadow-md hover:shadow-lg transition">
                {bot.imageUrl && (
                  <Image
                    src={bot.imageUrl}
                    alt={bot.name}
                    width={400}
                    height={200}
                    className="w-full h-48 object-cover rounded mb-3"
                  />
                )}
                <h2 className="text-lg font-semibold truncate">{bot.name}</h2>
                <p className="text-sm text-gray-600 line-clamp-2">{bot.description}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
