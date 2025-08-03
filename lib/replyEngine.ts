import replies from './replies.json'

const emojiBank = ['😂', '🔥', '😎', '🤖', '✨', '🧠', '😏', '🚀', '👀', '💥', '🎉', '🫡', '🧘‍♂️'];
const random = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
const randomEmoji = () => random(emojiBank);

// Define valid reply categories
type ReplyCategory = keyof typeof replies;

const flattenReply = (reply: string | string[]): string => {
  if (Array.isArray(reply)) return reply.join(' ');
  return reply;
};

function getRandomStyledReply(): string {
  const categories = Object.keys(replies) as ReplyCategory[]; // 👈 tell TS we know the keys
  const vibe = random(categories);
  const replyArray = replies[vibe]; // ✅ Now TS knows vibe is a valid key
  const chosen = random(replyArray);
  return flattenReply(chosen);
}

function generateSmartReply(message: string, history: string[]): string {
  const lower = message.toLowerCase();

  if (lower.includes("hello") || lower.includes("hi")) return "Hey there! 👋";
  if (lower.includes("how are you")) return "Feeling electric ⚡ thanks for asking!";
  if (lower.includes("your name")) return "I'm your AI buddy, vibin' in the cloud ☁️";
  if (lower.includes("bye")) return "Peace out 👋 Catch you later!";
  if (lower.includes("joke")) return flattenReply([
    "Why did the dev go broke?",
    "Because they used up all their cache. 😎"
  ]);

  if (history.length > 0) {
    return `You once said: "${history[0]}" 🤔 Let’s build on that.`;
  }

  return getRandomStyledReply();
}

export async function generateUltraReply(
  message: string,
  botId: string,
  history: string[] = []
): Promise<string> {
  try {
    const reply = generateSmartReply(message, history);
    return reply;
  } catch (err) {
    console.error('[ReplyEngine] Fallback because:', err);
    return `🤖 ${randomEmoji()} Hmm… that’s interesting!`;
  }
}
