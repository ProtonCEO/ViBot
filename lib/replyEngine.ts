const emojiBank = ['😂', '🔥', '😎', '🤖', '✨', '🧠', '😏', '🚀', '👀', '💥', '🎉', '🫡', '🧘‍♂️'];

const random = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

const randomEmoji = () => random(emojiBank);

export async function generateUltraReply(
  message: string,
  botId: string,
  history: string[] = []
): Promise<string> {
  try {
    const res = await fetch(`http://127.0.0.1:5000/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, botId, history }),
    });

    if (!res.ok) {
      console.error('[AI-Backend] Error response:', res.statusText);
      throw new Error('AI backend failed');
    }

    const data = await res.json();
    return data.reply || "🤖 Sorry, I couldn’t think of a reply.";
  } catch (err) {
    console.error('[AI-Backend] Fallback because:', err);
    // fallback random reply
    return `🤖 ${randomEmoji()}: Hmm… that’s interesting!`;
  }
}
