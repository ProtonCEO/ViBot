import { prisma } from "@/lib/prisma";

export const checkAndAwardBadges = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      bots: { include: { messages: true } },
      history: true,
    },
  });

  if (!user) return;

  const newBadges = new Set(user.badges);

  const historyCount = user.history.length;
  const botCount = user.bots.length;

  // chats
  if (historyCount >= 1) newBadges.add("👋 Newbie");
  if (historyCount >= 10) newBadges.add("💬 Chatter");
  if (historyCount >= 50) newBadges.add("🧠 Veteran");

  // bots
  if (botCount >= 1) newBadges.add("🤖 Creator");
  if (botCount >= 5) newBadges.add("🚀 Pro Creator");

  // both
  if (historyCount > 0 && botCount > 0) newBadges.add("🎯 All-Rounder");

  // used 3 different bots
  const uniqueBots = new Set(user.history.map(h => h.botId));
  if (uniqueBots.size >= 3) newBadges.add("🔀 Explorer");

  // account age 7+ days
  const diffDays =
    (Date.now() - new Date(user.createdAt).getTime()) / (1000 * 60 * 60 * 24);
  if (diffDays >= 7) newBadges.add("🕒 Loyalist");

  // star bot maker — bot with 10+ messages
  const hasStarBot = user.bots.some(
    bot => bot.messages.filter(m => m.sender === "USER").length >= 10
  );
  if (hasStarBot) newBadges.add("🌟 Star Bot Maker");

  await prisma.user.update({
    where: { id: userId },
    data: {
      badges: Array.from(newBadges),
    },
  });
};
