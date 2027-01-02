// A made-up family and its chats: the sample data every screen shows. Nobody real.
import { DEFAULT_MODEL_ID, HIDDEN_MODEL_IDS, type Lang } from './app'

export type ProfileColour = 'orange' | 'pink' | 'sky' | 'green' | 'violet' | 'yellow' | 'red' | 'teal'
export interface Profile {
  id: string
  name: string
  emoji: string
  color: ProfileColour
  hasPin: boolean
  isAdmin: boolean
  language: Lang
}
export interface Attachment {
  id: string
  name: string
  size: string
  kind: 'image' | 'file'
  /** A picture in design/assets. */
  src?: string
}
export interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  modelId: string
  status: 'streaming' | 'done' | 'stopped' | 'error'
  attachments?: Attachment[]
  sources?: { title: string; host: string }[]
  error?: string
}
export interface Chat {
  id: string
  /** Whose chat it is: nobody else sees it. Mai's when left out. */
  owner?: string
  title: string
  modelId: string
  group: 'today' | 'yesterday' | 'week' | 'month' | 'older'
  pinned?: boolean
  sharedBy?: string
  unseen?: boolean
  messages: Message[]
}
export interface AppState {
  /** Unset: the profile's own language. */
  lang?: Lang
  theme: 'system' | 'light' | 'dark'
  profiles: Profile[]
  profileId: string
  chats: Chat[]
  /** The open chat. */
  chatId: string
  /** The model picked for a new chat. */
  modelId: string
  defaultModelId: string
  hiddenModelIds: string[]
  sidebarHidden: boolean
  enterToSend: boolean
  about: string
}

const GPT = 'cx/gpt-6.3-astra'
const IMAGE = 'cx/gpt-image-2.6-flare'
const DEEPSEEK = 'ds/deepseek-v4-pro'

export const PROFILES: Profile[] = [
  { id: 'mai', name: 'Mai', emoji: '🦊', color: 'orange', hasPin: true, isAdmin: true, language: 'en' },
  { id: 'dad', name: 'Dad', emoji: '🐻', color: 'sky', hasPin: false, isAdmin: false, language: 'en' },
  { id: 'grandma', name: 'Bà Ngoại', emoji: '🌷', color: 'pink', hasPin: false, isAdmin: false, language: 'vi' },
  { id: 'bin', name: 'Bin', emoji: '🚀', color: 'green', hasPin: true, isAdmin: false, language: 'vi' },
]

const ask = (id: string, content: string, modelId = DEFAULT_MODEL_ID, attachments?: Attachment[]): Message => ({ id, role: 'user', content, modelId, status: 'done', attachments })
const answer = (id: string, content: string, more: Partial<Message> = {}): Message => ({ id, role: 'assistant', content, modelId: DEFAULT_MODEL_ID, status: 'done', ...more })

export const TRIP_ANSWER = `Here is an easy two-day plan. Each stop has somewhere to sit, and nothing needs more than ten minutes on foot.

## Saturday

- **Morning:** Xuân Hương Lake by horse cart, then coffee with a view.
- **Afternoon:** the flower garden. Ask for a wheelchair at the gate if Grandma gets tired.
- **Evening:** hot soy milk and grilled rice paper at the night market.

## Sunday

- **Morning:** the cable car to Trúc Lâm. It is flat at the top.
- **Lunch:** drive home after 1 pm, when the pass is clear of fog.

Bring a warm layer for everyone: nights drop to **14 °C** this week.`

const CHECKLIST = `# Packing checklist

Đà Lạt, Saturday and Sunday, five people.

## Clothes

- One warm jacket each
- Walking shoes with a soft sole
- A scarf and socks for Grandma

## Health

- Grandma's medicine for three days
- Motion sickness tablets
- Sunscreen and plasters

## Before leaving

1. Charge the camera and the power bank.
2. Water the balcony plants.
3. Turn off the gas.`

const BUDGET = `Item,Who,Cost (VND)
Hotel for one night,All,1800000
Petrol and tolls,Dad,950000
Cable car,All,500000
Food and coffee,All,1600000
Flowers to take home,Grandma,200000`

const QUIZ = `<h1>Bin's rainbow quiz</h1>
<p>Which colour is on the outside of a rainbow?</p>
<button>Violet</button>
<button>Green</button>
<button>Red</button>
<p>Hint: it is the colour of a ripe tomato.</p>`

const SLIDES = `# Why we walk every day
A talk for the residents' club
> Welcome everyone and wait until they sit down.
---
# Good for the heart
- Lowers blood pressure
- Helps you sleep
- Needs no equipment
> Ask who walked here today.
---
# Start small
- 10 minutes after breakfast
- Go with a friend
- Rest when you need to`

const TAG = `const { cuboid } = primitives;
const { subtract, union } = booleans;
const { translate } = transforms;

function main() {
  const plate = cuboid({ size: [70, 25, 3] });
  const hole = translate([-30, 0, 0], cuboid({ size: [5, 5, 4] }));
  const name = text.textSolid("BIN", { size: 12, height: 2 });
  return union(subtract(plate, hole), translate([-12, -6, 1.5], name));
}`

const fence = (lang: string, name: string, body: string) => `\`\`\`${lang} ${name}\n${body}\n\`\`\``

export const CHATS: Chat[] = [
  {
    id: 'medicine', title: "Grandma's medicine times", modelId: GPT, group: 'week', pinned: true,
    messages: [
      ask('med1', 'Put these in one table: amlodipine 5 mg after breakfast, metformin 500 mg after breakfast and dinner.', GPT),
      answer('med2', `| Time | Medicine | Dose |\n| --- | --- | --- |\n| After breakfast | Amlodipine | 5 mg |\n| After breakfast | Metformin | 500 mg |\n| After dinner | Metformin | 500 mg |\n\nCheck it against the label on each box, and ask the pharmacist if anything differs.`, { modelId: GPT }),
    ],
  },
  {
    id: 'meals', title: 'Meals for the week', modelId: DEFAULT_MODEL_ID, group: 'month', pinned: true,
    messages: [ask('meal1', 'What can I cook with eggs, rice and tomatoes?'), answer('meal2', `Three quick ones:\n\n1. **Trứng sốt cà chua:** fry the eggs, simmer them in tomato with a little fish sauce.\n2. **Fried rice:** use yesterday's rice, it stays loose.\n3. **Tomato and egg soup:** ready in ten minutes.`)],
  },
  {
    id: 'trip', title: 'Weekend trip to Đà Lạt', modelId: DEFAULT_MODEL_ID, group: 'today',
    messages: [
      ask('trip1', 'Plan a weekend in Đà Lạt for the five of us. Grandma is coming, so not too much walking.'),
      answer('trip2', TRIP_ANSWER, { sources: [{ title: 'Đà Lạt weather, seven days', host: 'weather.example' }, { title: 'Getting around with older travellers', host: 'dalat-guide.example' }] }),
    ],
  },
  {
    id: 'packing', title: 'Packing list and budget', modelId: GPT, group: 'today',
    messages: [
      ask('pack1', 'Make a packing checklist I can print, and a small budget for the trip.', GPT),
      answer('pack2', `Both are ready. Open one to read or change it, or download it straight away.\n\n${fence('markdown', 'packing-checklist.docx', CHECKLIST)}\n\n${fence('csv', 'trip-budget.csv', BUDGET)}\n\nThe budget comes to **5,050,000 VND**.`, { modelId: GPT }),
    ],
  },
  {
    id: 'tap', title: 'Fixing the kitchen tap', modelId: DEFAULT_MODEL_ID, group: 'today', sharedBy: 'Dad', unseen: true,
    messages: [ask('tap1', 'The kitchen tap drips all night. Can I fix it myself?'), answer('tap2', 'Usually yes. Turn off the valve under the sink first, then change the rubber washer inside the handle. It costs a few thousand đồng at any hardware shop.')],
  },
  {
    id: 'plant', title: 'Yellow leaves on the tomato', modelId: GPT, group: 'yesterday',
    messages: [
      ask('plant1', 'What is wrong with my tomato plant?', GPT, [{ id: 'a1', name: 'balcony-plant.jpg', size: '1.8 MB', kind: 'image', src: 'pictures/balcony-plant.svg' }, { id: 'a2', name: 'fertiliser-label.pdf', size: '212 KB', kind: 'file' }]),
      answer('plant2', 'Only the **lowest leaves** are yellow with brown spots, which points to too much water rather than a missing nutrient.\n\n- Water in the morning, and only when the top 2 cm of soil are dry.\n- Cut off the spotted leaves.\n- Skip the fertiliser for two weeks.', { modelId: GPT }),
    ],
  },
  {
    id: 'lantern', title: 'Lantern picture for Bin', modelId: IMAGE, group: 'yesterday',
    messages: [
      ask('lan1', 'A boy holding a star lantern on a hill at night, with more lanterns in the sky', IMAGE),
      answer('lan2', '', { modelId: IMAGE, attachments: [{ id: 'p1', name: 'picture.png', size: '1.1 MB', kind: 'image', src: 'pictures/lanterns.svg' }] }),
    ],
  },
  {
    id: 'bin', title: "Things for Bin's class", modelId: GPT, group: 'week',
    messages: [
      ask('bin1', 'Make a rainbow quiz as a web page, slides about walking for the club, and a name tag I can 3D print.', GPT),
      answer('bin2', `Here are all three.\n\n${fence('html', 'rainbow-quiz.html', QUIZ)}\n\n${fence('markdown', 'daily-walk.pptx', SLIDES)}\n\n${fence('js', 'name-tag.stl', TAG)}`, { modelId: GPT }),
    ],
  },
  {
    id: 'note', title: 'Thank-you note to the teacher', modelId: DEEPSEEK, group: 'week',
    messages: [ask('note1', 'Write a thank-you note to a teacher', DEEPSEEK), answer('note2', 'Dear Ms Hạnh,\n\nThank you for your patience with Bin this year. He now reads to his grandmother every evening, and that is your doing.\n\nWarm regards,\nMai', { modelId: DEEPSEEK })],
  },
  {
    id: 'bill', title: 'Why is the electricity bill higher', modelId: DEFAULT_MODEL_ID, group: 'month',
    messages: [ask('bill1', 'Our electricity bill went up by a third. Why?'), answer('bill2', 'The price goes up in steps, so a hot month costs more per kWh as well as using more. The air conditioner is the usual cause: each degree lower adds roughly 3 to 5%.')],
  },
]

CHATS.push(
  { id: 'dad-route', owner: 'dad', title: 'Best time to leave for Đà Lạt', modelId: DEFAULT_MODEL_ID, group: 'today', messages: [ask('dr1', 'When should we leave on Saturday to miss the traffic?'), answer('dr2', 'Before **5:30**. The road out of the city fills up after 7.')] },
  { id: 'dad-tap', owner: 'dad', title: 'Fixing the kitchen tap', modelId: DEFAULT_MODEL_ID, group: 'yesterday', messages: [ask('dt1', 'The kitchen tap drips all night. Can I fix it myself?'), answer('dt2', 'Usually yes. Turn off the valve under the sink first, then change the rubber washer inside the handle.')] },
  { id: 'gm-tea', owner: 'grandma', title: 'Cách ủ trà sen', modelId: DEFAULT_MODEL_ID, group: 'today', messages: [ask('gt1', 'Ủ trà sen thế nào cho thơm?'), answer('gt2', 'Dùng nước khoảng **80 °C**, ủ 3 phút, tráng ấm trước bằng nước nóng.')] },
  { id: 'gm-story', owner: 'grandma', title: 'Kể chuyện Tấm Cám cho cháu', modelId: DEFAULT_MODEL_ID, group: 'week', messages: [ask('gs1', 'Kể ngắn chuyện Tấm Cám cho cháu 8 tuổi.'), answer('gs2', 'Ngày xưa có cô Tấm hiền lành, chăm chỉ. Nhờ Bụt giúp, Tấm đi trẩy hội, đánh rơi một chiếc giày và được vua tìm đến.')] },
)
/** The chats of one person. */
export const chatsOf = (state: Pick<AppState, 'chats' | 'profileId'>) => state.chats.filter((chat) => (chat.owner ?? 'mai') === state.profileId)

export const initialState: AppState = {
  theme: 'light',
  profiles: PROFILES,
  profileId: 'mai',
  chats: CHATS,
  chatId: 'trip',
  modelId: DEFAULT_MODEL_ID,
  defaultModelId: DEFAULT_MODEL_ID,
  hiddenModelIds: HIDDEN_MODEL_IDS,
  sidebarHidden: false,
  enterToSend: true,
  about: '',
}

/** The default chats with one of them changed, for a frame that shows a state. */
export const withChat = (id: string, change: Partial<Chat>): Partial<AppState> => ({ chatId: id, chats: CHATS.map((chat) => (chat.id === id ? { ...chat, ...change } : chat)) })
/** The trip chat with its answer in another state. */
export const tripReply = (change: Partial<Message>): Partial<AppState> => {
  const trip = CHATS.find((chat) => chat.id === 'trip')!
  return withChat('trip', { messages: [trip.messages[0], { ...trip.messages[1], ...change }] })
}
/** The most people a family can have. */
export const EIGHT: Profile[] = [
  ...PROFILES,
  { id: 'uncle', name: 'Uncle Sơn', emoji: '🎸', color: 'violet', hasPin: false, isAdmin: false, language: 'vi' },
  { id: 'aunt', name: 'Aunt Phượng', emoji: '🌻', color: 'yellow', hasPin: true, isAdmin: false, language: 'vi' },
  { id: 'tom', name: 'Tom', emoji: '🐼', color: 'teal', hasPin: false, isAdmin: false, language: 'en' },
  { id: 'grandpa', name: 'Ông Nội', emoji: '🍵', color: 'red', hasPin: false, isAdmin: false, language: 'vi' },
]
export const LANTERN = CHATS.find((chat) => chat.id === 'lantern')!.messages
export const ABOUT = "I'm the one who cooks. Grandma is diabetic, so suggest low-sugar meals. Keep answers short."
