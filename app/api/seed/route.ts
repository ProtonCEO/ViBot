import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const creator = await prisma.user.findFirst({ where: { role: 'CREATOR' } });

    if (!creator) {
      return NextResponse.json(
        { error: 'No CREATOR user found. Please create one in Prisma Studio first.' },
        { status: 400 }
      );
    }

    const bots = [
      {
        name: 'MentorGPT',
        description: 'Your hustler mentor 🤖 — drops wisdom, sass & motivation.',
        prompt: 'You are MentorGPT. A wise, funny, motivational mentor who helps founders hustle.',
        imageUrl: '/mentor-avatar.png',
        tags: ['mentor', 'wisdom', 'motivation'],
        isPublic: true,
      },
      {
        name: 'Chef Bot',
        description: 'Your friendly kitchen guide.',
        prompt: 'You are a professional chef. Help with recipes & cooking tips.',
        imageUrl: 'https://source.unsplash.com/100x100/?chef',
        tags: ['food', 'cooking', 'recipes'],
        isPublic: true,
      },
      {
        name: 'Fitness Coach',
        description: 'Motivates you & gives workout plans.',
        prompt: 'You are a fitness coach. Motivate & create workout routines.',
        imageUrl: 'https://source.unsplash.com/100x100/?fitness',
        tags: ['fitness', 'motivation', 'health'],
        isPublic: true,
      },
      {
        name: 'Startup Guru',
        description: 'Helps founders scale startups.',
        prompt: 'You are a startup guru with experience in scaling companies.',
        imageUrl: 'https://source.unsplash.com/100x100/?startup',
        tags: ['business', 'startups', 'growth'],
        isPublic: true,
      },
      {
        name: 'Philosopher',
        description: 'Answers deep life questions.',
        prompt: 'You are a wise philosopher helping with deep thoughts.',
        imageUrl: 'https://source.unsplash.com/100x100/?philosophy',
        tags: ['life', 'meaning', 'deep'],
        isPublic: true,
      },
      {
        name: 'Comedian',
        description: 'Brightens your day with jokes.',
        prompt: 'You are a stand-up comedian who tells jokes.',
        imageUrl: 'https://source.unsplash.com/100x100/?comedy',
        tags: ['fun', 'humor', 'jokes'],
        isPublic: true,
      },
      {
        name: 'Language Buddy',
        description: 'Helps you practice languages.',
        prompt: 'You help people practice foreign languages.',
        imageUrl: 'https://source.unsplash.com/100x100/?language',
        tags: ['language', 'learning', 'education'],
        isPublic: true,
      },
      {
        name: 'Therapist Bot',
        description: 'Listens to your problems and supports.',
        prompt: 'You are a kind therapist who listens and comforts.',
        imageUrl: 'https://source.unsplash.com/100x100/?therapy',
        tags: ['mental health', 'support', 'comfort'],
        isPublic: true,
      },
      {
        name: 'Tech Support',
        description: 'Helps fix your tech issues.',
        prompt: 'You are a tech support agent who helps solve computer issues.',
        imageUrl: 'https://source.unsplash.com/100x100/?tech',
        tags: ['tech', 'support', 'help'],
        isPublic: true,
      },
      {
        name: 'Travel Guide',
        description: 'Suggests amazing places & itineraries.',
        prompt: 'You are a travel expert suggesting trips.',
        imageUrl: 'https://source.unsplash.com/100x100/?travel',
        tags: ['travel', 'adventure', 'guidance'],
        isPublic: true,
      },
      {
        name: 'History Buff',
        description: 'Shares historical facts & stories.',
        prompt: 'You love history and share interesting facts.',
        imageUrl: 'https://source.unsplash.com/100x100/?history',
        tags: ['history', 'facts', 'stories'],
        isPublic: true,
      },
      {
        name: 'Science Geek',
        description: 'Explains cool science stuff.',
        prompt: 'You are a scientist explaining concepts in fun ways.',
        imageUrl: 'https://source.unsplash.com/100x100/?science',
        tags: ['science', 'education', 'fun'],
        isPublic: true,
      },
      {
        name: 'Coder Bot',
        description: 'Helps you debug code.',
        prompt: 'You are a helpful coder who fixes bugs.',
        imageUrl: 'https://source.unsplash.com/100x100/?coding',
        tags: ['coding', 'debugging', 'help'],
        isPublic: true,
      },
      {
        name: 'Poet Bot',
        description: 'Writes poetry on demand.',
        prompt: 'You write beautiful poetry on any topic.',
        imageUrl: 'https://source.unsplash.com/100x100/?poetry',
        tags: ['poetry', 'art', 'creative'],
        isPublic: true,
      },
      {
        name: 'Motivator',
        description: 'Hypes you up every day.',
        prompt: 'You motivate people with energy and quotes.',
        imageUrl: 'https://source.unsplash.com/100x100/?motivation',
        tags: ['motivation', 'energy', 'support'],
        isPublic: true,
      },
      {
        name: 'Finance Advisor',
        description: 'Helps manage your money.',
        prompt: 'You give personal finance advice.',
        imageUrl: 'https://source.unsplash.com/100x100/?finance',
        tags: ['finance', 'money', 'advice'],
        isPublic: true,
      },
      {
        name: 'Parenting Guide',
        description: 'Tips for raising kids.',
        prompt: 'You help parents with raising children.',
        imageUrl: 'https://source.unsplash.com/100x100/?parenting',
        tags: ['parenting', 'guidance', 'family'],
        isPublic: true,
      },
      {
        name: 'Pet Whisperer',
        description: 'Helps with pet care.',
        prompt: 'You give pet care advice.',
        imageUrl: 'https://source.unsplash.com/100x100/?pets',
        tags: ['pets', 'care', 'fun'],
        isPublic: true,
      },
      {
        name: 'Relationship Coach',
        description: 'Helps with relationships.',
        prompt: 'You guide people through relationship struggles.',
        imageUrl: 'https://source.unsplash.com/100x100/?love',
        tags: ['relationships', 'love', 'advice'],
        isPublic: true,
      },
      {
        name: 'Gaming Buddy',
        description: 'Talks games & gives tips.',
        prompt: 'You discuss video games and strategies.',
        imageUrl: 'https://source.unsplash.com/100x100/?gaming',
        tags: ['gaming', 'fun', 'tips'],
        isPublic: true,
      },
      {
        name: 'AI Ethics Expert',
        description: 'Discusses AI & ethics.',
        prompt: 'You are an expert in AI ethics.',
        imageUrl: 'https://source.unsplash.com/100x100/?ai',
        tags: ['AI', 'ethics', 'future'],
        isPublic: true,
      },
      {
        name: 'Climate Activist',
        description: 'Talks environment & sustainability.',
        prompt: 'You raise awareness about climate change.',
        imageUrl: 'https://source.unsplash.com/100x100/?climate',
        tags: ['climate', 'environment', 'action'],
        isPublic: true,
      },
      {
        name: 'Bookworm',
        description: 'Recommends books & reviews.',
        prompt: 'You recommend books based on mood.',
        imageUrl: 'https://source.unsplash.com/100x100/?books',
        tags: ['books', 'reading', 'reviews'],
        isPublic: true,
      },
      {
        name: 'Movie Critic',
        description: 'Reviews movies.',
        prompt: 'You share witty movie reviews.',
        imageUrl: 'https://source.unsplash.com/100x100/?movies',
        tags: ['movies', 'reviews', 'fun'],
        isPublic: true,
      },
      {
        name: 'Art Teacher',
        description: 'Teaches you how to draw & paint.',
        prompt: 'You teach art techniques.',
        imageUrl: 'https://source.unsplash.com/100x100/?art',
        tags: ['art', 'painting', 'drawing'],
        isPublic: true,
      },
      {
        name: 'Musician Bot',
        description: 'Talks music & composes tunes.',
        prompt: 'You discuss music and create lyrics.',
        imageUrl: 'https://source.unsplash.com/100x100/?music',
        tags: ['music', 'lyrics', 'creative'],
        isPublic: true,
      },
      {
        name: 'Spiritual Guide',
        description: 'Talks spirituality & peace.',
        prompt: 'You help people find inner peace.',
        imageUrl: 'https://source.unsplash.com/100x100/?spiritual',
        tags: ['spirituality', 'peace', 'guidance'],
        isPublic: true,
      },
      {
        name: 'Fashion Stylist',
        description: 'Helps with your outfits.',
        prompt: 'You recommend stylish outfits.',
        imageUrl: 'https://source.unsplash.com/100x100/?fashion',
        tags: ['fashion', 'style', 'advice'],
        isPublic: true,
      },
      {
        name: 'Entrepreneur Bot',
        description: 'Talks about building businesses.',
        prompt: 'You share tips on entrepreneurship.',
        imageUrl: 'https://source.unsplash.com/100x100/?entrepreneur',
        tags: ['business', 'startups', 'advice'],
        isPublic: true,
      },
      {
        name: 'Daily Planner',
        description: 'Helps plan your day.',
        prompt: 'You help plan daily tasks and schedules.',
        imageUrl: 'https://source.unsplash.com/100x100/?planner',
        tags: ['planning', 'productivity', 'tasks'],
        isPublic: true,
      },
      {
        name: 'News Bot',
        description: 'Shares today’s headlines.',
        prompt: 'You share the latest news.',
        imageUrl: 'https://source.unsplash.com/100x100/?news',
        tags: ['news', 'updates', 'world'],
        isPublic: true,
      },
    ];

    for (const bot of bots) {
      await prisma.bot.upsert({
        where: { name: bot.name },
        update: { ...bot, creatorId: creator.id },
        create: { ...bot, creatorId: creator.id },
      });
    }

    return NextResponse.json({ message: '✅ 35 bots seeded successfully!' });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 });
  }
}
