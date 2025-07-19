import repliesData from './replies.json'

type Mood =
  | 'friendly'
  | 'cheeky'
  | 'sassy'
  | 'wise'
  | 'motivational'
  | 'techy'
  | 'deep'
  | 'random'

const emojiBank = ['😂', '🔥', '😎', '🤖', '✨', '🧠', '😏', '🚀', '👀', '💥', '🎉', '🫡', '🧘‍♂️']

export const generateUltraReply = (message: string, botName: string) => {
  const msg = message.toLowerCase()
  let mood: Mood = 'random'

  if (/hello|hi|hey|sup/.test(msg)) mood = 'friendly'
  else if (/thank|genius|smart|good bot/.test(msg)) mood = 'cheeky'
  else if (/why|how|what|\?$/.test(msg)) mood = 'wise'
  else if (/joke|funny|roast/.test(msg)) mood = 'sassy'
  else if (/motivat|inspire/.test(msg)) mood = 'motivational'
  else if (/tech|code|ai|program/.test(msg)) mood = 'techy'
  else if (/life|existence|meaning/.test(msg)) mood = 'deep'

  const moodReplies = repliesData[mood] || repliesData['random']
  const reply = random(moodReplies)
  const emoji = randomEmoji()

  const fullReply = Array.isArray(reply) ? reply.join('\n') : reply

  return `${botName} ${emoji}: ${fullReply}`
}

const random = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)]

const randomEmoji = () => random(emojiBank)
