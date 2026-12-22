// Work and case studies. Copy comes from the Figma designs and from what Ibraheem has said
// about each project. Nothing invented: where numbers are not in yet, the page says so.
type Img = { src: string; alt: string; bg?: string };
export type Block =
  | { t: 'section'; k: string; h: string; p?: string }
  | { t: 'quote'; q: string; by: string }
  | { t: 'swatches'; items: [string, string][]; label?: string }
  | { t: 'tiles'; items: string[]; label: string }
  | { t: 'beforeAfter' }
  | { t: 'image'; label: string; src: string; h?: number; fit?: 'cover' | 'contain'; bg?: string }
  | { t: 'tools'; items: string[] }
  | { t: 'gallery'; label?: string; items: Img[] }
  | { t: 'browser'; label: string; url: string; src: string }
  | { t: 'phones'; label: string; items: string[]; bg?: string }
  | { t: 'pair'; label?: string; items: Img[] }
  | { t: 'features'; label: string; items: [string, string][] }
  | { t: 'cta'; h: string };

export type Project = {
  slug: string; name: string; kind: string; year: string; cats: string[]; img: string; fit?: 'cover' | 'contain'; bg?: string;
  cover: string; live?: [string, string]; studio?: boolean;
  line: string; meta: [string, string][]; caption?: string; stats?: [string, string][]; chapters: string[]; blocks: Block[];
};
const W = '/img/work/';
const sl = (n: string, k: number, from = 0) => Array.from({ length: k - from }, (_, i) => ({ src: `${W}${n}-${i + from}.webp`, alt: '' }));

export const PROJECTS: Project[] = [
  {
    slug: 'mylo', name: 'Mylo', kind: 'App', year: '2026', cats: ['Apps', 'Mascots'], img: W + 'mylo-kingdom-1200.webp', cover: 'mylo', live: ['staymylo.com', 'https://staymylo.com'],
    line: 'It is hard to do it alone. So do it together.',
    meta: [['Role', 'Founder · product, brand, build'], ['Product', 'Web app (installable) and waitlist site'], ['Built with', 'Supabase, Vercel, AI'], ['Status', 'Live, invites going out in batches']],
    caption: 'Live at staymylo.com',
    stats: [['30% → 70%', 'day 10 retention after Mylo the mascot joined'], ['5', 'screens, one room'], ['7', 'outfits and accessories for Mylo']],
    chapters: ['The product', 'The problem', 'The character', 'The app', 'The waitlist'],
    blocks: [
      { t: 'section', k: 'The product', h: 'An accountability app that feels like a group chat, not a to-do list.', p: 'Mylo is a private room for the people you are building a life with: shared goals, honest check-ins, games, and an AI friend who lives inside the room.' },
      { t: 'section', k: 'The problem', h: 'Productivity apps are lonely. Social apps are loud.', p: 'To-do apps assume you will hold yourself accountable. Feeds reward performing, not doing. The people who actually keep you honest, a partner, a friend, a study buddy, live in a group chat that forgets everything by morning.' },
      { t: 'quote', q: '“Productive together. Creative together. Not always talking, but always knowing what the other person is doing.”', by: 'What Mylo is for, in one line' },
      { t: 'section', k: 'The character', h: 'Meet Mylo. Pick a persona, get a friend who shows up.', p: 'One soft, round character carries the whole product: the onboarding, the AI chat, the stickers you send, the reactions when you finish. Accessories make it yours. The first version had low retention. After Mylo joined, day 10 retention went from 30% to 70%.' },
      { t: 'image', label: 'The Mylo Kingdom', src: W + 'mylo-kingdom-1200.webp', h: 640, fit: 'cover' },
      { t: 'section', k: 'The app', h: 'Five screens. One room.', p: 'Today is the heartbeat: a streak, a progress bar with everyone’s face on it, and goals grouped by the time of day. Apps holds the games. Chat is where Mylo lives.' },
      { t: 'gallery', label: 'From the case study', items: sl('mylo-behance', 7) },
      { t: 'section', k: 'The waitlist', h: 'A waitlist that sells the feeling first.', p: 'staymylo.com leads with the emotion, shows the product without the clutter, and sends people to the room. Three plans, priced in naira, and mobile first with the answers up front.' },
      { t: 'cta', h: 'Need people to come back to your app?' },
      { t: 'tools', items: ['Figma', 'Supabase', 'Vercel', 'Claude'] },
    ],
  },
  {
    slug: 'wincaly', name: 'Wincaly', kind: 'App', year: '2026', cats: ['Apps'], img: W + 'wc-hero-top.webp', cover: 'wincaly', studio: true, live: ['wincaly.app', 'https://wincaly.app'],
    line: 'Plan with your AI. Approve once. It posts.',
    meta: [['Role', 'Founder · product, brand, design, build'], ['Product', 'Content calendar web app and website'], ['Studio', 'Built under Wintech Studio'], ['Status', 'Live at wincaly.app']],
    caption: 'A Wintech Studio product',
    stats: [['14', 'platforms it posts to'], ['1', 'approval, then it posts on time'], ['1', 'workspace per brand you run']],
    chapters: ['The product', 'The problem', 'How it works', 'The app', 'The website'],
    blocks: [
      { t: 'section', k: 'The product', h: 'Your AI plans the month. You approve once. Wincaly posts.', p: 'Wincaly shows your AI what is working on your account and in your niche, plans the month, and posts for you after one approval. It connects to Claude and ChatGPT, so the AI you already use can fill your calendar.' },
      { t: 'section', k: 'The problem', h: 'Posting is a second job.', p: 'Running a brand means planning posts, writing captions, picking the best time, then posting to every channel one by one. People who run more than one brand do it all again for each. So the calendar stays empty and the page goes quiet.' },
      { t: 'features', label: 'How it works', items: [['Connect your AI', 'Paste one link into Claude or ChatGPT.'], ['Ask for a month of content', 'Drafts land on your calendar.'], ['Approve once', 'No second approval anywhere else.'], ['Wincaly posts', 'Then it reports how it did.']] },
      { t: 'section', k: 'The app', h: 'A calendar you can read at a glance.', p: 'Every post shows its channel and status. Filter by workspace, Wintech Studio or personal or both. Open a post to edit it, check the preview, see who touched it and when.' },
      { t: 'pair', items: [{ src: W + 'wc-calendar.webp', alt: 'Wincaly calendar, month view' }, { src: W + 'wc-composer.webp', alt: 'Wincaly post composer' }] },
      { t: 'section', k: 'The website', h: 'A website that shows the product working.', p: 'The hero plays the app in use. Four steps you scroll through, pricing you can build around what you actually run, and a launch offer up front.' },
      { t: 'browser', label: 'wincaly.app', url: 'wincaly.app', src: W + 'wc-home.webp' },
      { t: 'phones', label: 'On a phone', items: [W + 'wc-phone.webp'], bg: '#EEF2FB' },
      { t: 'cta', h: 'Have a product idea you want built like this?' },
      { t: 'tools', items: ['Figma', 'Next.js', 'Supabase', 'Vercel', 'Paystack', 'Claude'] },
    ],
  },
  {
    slug: 'win360', name: 'Win360', kind: 'Website builder', year: '2026', cats: ['Apps'], img: W + 'w360-hero.webp', cover: 'win360', studio: true, live: ['win360.app', 'https://win360.app'],
    line: 'Ready-made websites for your shop.',
    meta: [['Role', 'Founder · product, brand, design'], ['Product', 'Website builder for small businesses'], ['Studio', 'Built under Wintech Studio'], ['Status', 'Live at win360.app']],
    caption: 'A Wintech Studio product',
    stats: [['3', 'steps to get online'], ['0%', 'taken from your sales'], ['₦0', 'to start, with a free web address']],
    chapters: ['The product', 'The problem', 'How it works', 'The website'],
    blocks: [
      { t: 'section', k: 'The product', h: 'Pick a template. Add your products. Start taking orders today.', p: 'Win360 gives small businesses a website made for their kind of business, with no code and no designer. Salons, fashion stores, bakeries, restaurants and events each get templates that look good on phones.' },
      { t: 'section', k: 'The problem', h: 'Most small shops sell from DMs.', p: 'A bakery in Yaba takes orders on WhatsApp, prices change in captions, and customers ask the same questions all day. A proper website costs too much and takes too long. So the shop stays in the DMs.' },
      { t: 'features', label: 'Online in three steps', items: [['Pick a template', 'Made for your kind of business.'], ['Tell the AI about your business', 'Win360 AI writes your pages.'], ['Go live and take orders', 'Orders come to your dashboard and WhatsApp.'], ['Prices in naira', 'Billed monthly, 0% of your sales.']] },
      { t: 'section', k: 'The website', h: 'A street of shops, one of them yours.', p: 'The hero draws a Lagos street where every shop is a template. Below it: templates, how it works, the AI that writes your site, your own web address and simple prices.' },
      { t: 'browser', label: 'win360.app', url: 'win360.app', src: W + 'w360-home.webp' },
      { t: 'phones', label: 'On a phone', items: [W + 'w360-phone.webp'], bg: '#E6EDF9' },
      { t: 'cta', h: 'Want a product like this for your market?' },
      { t: 'tools', items: ['Figma', 'Next.js', 'Supabase', 'Vercel', 'Paystack', 'Claude'] },
    ],
  },
  {
    slug: 'goalden', name: 'Goalden', kind: 'App', year: '2026', cats: ['Apps', 'Mascots'], img: '/img/goalden.webp', bg: '#FDF1D8', cover: 'goalden',
    line: 'Coaches that check in, so people come back.',
    meta: [['Role', 'Brand, website, app, characters'], ['Platform', 'iOS, Android and web'], ['Stage', 'V2 in testing'], ['Year', '2026']],
    caption: 'Fitness coach, one of eight',
    stats: [['~100', 'testers on V1, most didn’t stick'], ['8', 'coach characters, one per goal type'], ['3', 'things designed: brand, site, app']],
    chapters: ['Problem', 'Insight', 'Characters', 'Screens', 'What is next'],
    blocks: [
      { t: 'section', k: 'Problem', h: 'People set goals, then disappear.', p: 'V1 went to about 100 testers. Most of them did not stick. That was not a marketing problem. It was a design problem.' },
      { t: 'quote', q: '“A checklist does not care if you show up. A friend does.”', by: 'The idea behind V2' },
      { t: 'section', k: 'Insight', h: 'People don’t quit goals. They quit when nobody notices.', p: 'So the app needed people to answer to. Duolingo proved characters bring people back, so Goalden got a coach for every kind of goal.' },
      { t: 'swatches', items: [['Career', '#2E6FD8'], ['Fitness', '#E85D4A'], ['Finance', '#2FB67C'], ['Relationship', '#F28CB4'], ['Reflection', '#8E6FD8'], ['Productivity', '#F2B43C'], ['Mindfulness', '#2C9A8F'], ['Spirituality', '#C9A55A']], label: 'Coach' },
      { t: 'beforeAfter' },
      { t: 'phones', label: 'The app', items: [W + 'goalden-today.webp', W + 'goalden-focus.webp', W + 'goalden-plan.webp'], bg: '#EEF4EE' },
      { t: 'gallery', label: 'Brand and screens', items: sl('goalden-behance', 10) },
      { t: 'section', k: 'What is next', h: 'V2 is in testing now.', p: 'The retention numbers go here the day they land. Until then, here is what shipped: the brand, the website, the app and eight coaches.' },
      { t: 'tools', items: ['Figma', 'Next.js', 'Supabase', 'Vercel', 'Paystack'] },
    ],
  },
  {
    slug: 'onlyflame', name: 'OnlyFlame', kind: 'Mascot', year: '2025', cats: ['Mascots', 'Web3'], img: '/img/onlyflame.webp', cover: 'onlyflame',
    line: 'A flame people meme and share.',
    meta: [['Role', 'Mascot and launch visuals'], ['Project', 'OnlyFlame ($FLAME)'], ['Type', 'Meme coin'], ['Year', '2025']],
    chapters: ['The brief', 'The character', 'Stickers', 'Launch'],
    blocks: [
      { t: 'section', k: 'The brief', h: 'A coin needs a face people want to repost.', p: 'OnlyFlame is a meme coin. Memes travel on characters, so the job was Flame: a mascot people would screenshot, sticker and share.' },
      { t: 'section', k: 'The character', h: 'Same eyes, same face, every pose.', p: 'Flame only works if you can spot him at a glance. Every pose keeps the same eyes, face, body and hands, so a new sticker never looks like a different character.' },
      { t: 'section', k: 'Stickers', h: 'A reaction for every chat.', p: 'The sticker pack grows from the original body and hands, in brighter red and orange, made for X, Instagram and LinkedIn.' },
      { t: 'gallery', label: 'Launch visuals', items: sl('flame-behance', 3) },
      { t: 'section', k: 'Launch', h: 'Flame on the launch page.', p: 'The visuals above went out with the launch. Results go here once the numbers are in.' },
      { t: 'cta', h: 'Launching a token or a community?' },
    ],
  },
  {
    slug: 'ded-agent', name: 'DED Agent', kind: 'NFT', year: '2025', cats: ['Web3', 'Mascots'], img: '/img/ded.webp', cover: 'ded',
    line: 'Ten thousand one-of-one agents, ready to mint.',
    meta: [['Role', 'Character design, collection'], ['Type', 'NFT collection'], ['Mint', 'Free mint on Zora'], ['Year', '2025']],
    chapters: ['The idea', 'The system', 'Rarity', 'Launch'],
    blocks: [
      { t: 'section', k: 'The idea', h: 'One agent, ten thousand ways.', p: 'DED is spelled D-E-D. Every agent wears glasses, and every one is one of one. The trick is a system that stays recognisable at ten thousand.' },
      { t: 'section', k: 'The system', h: 'Four colourways, endless outfits.', p: 'Agents come in blue, orange, yellow and lemon, with glasses, hats and outfits mixed on top.' },
      { t: 'swatches', items: [['Blue', '#2E6FD8'], ['Orange', '#EE6A2C'], ['Yellow', '#F2C23C'], ['Lemon', '#D7E85A']] },
      { t: 'section', k: 'Rarity', h: 'Common to legendary.', p: 'Four tiers, with gold and white agents at the top.' },
      { t: 'tiles', items: ['Common', 'Rare', 'Epic', 'Legendary'], label: 'Tier' },
      { t: 'section', k: 'Launch', h: 'Live as a free mint on Zora.', p: 'Mint numbers go here when they land.' },
    ],
  },
  {
    slug: 'game-track', name: 'Game Track', kind: 'App', year: '2024', cats: ['Apps', 'Web3'], img: '/img/gametrack.webp', cover: 'gametrack',
    line: 'Earn for the time you spend playing.',
    meta: [['Role', 'App design'], ['Type', 'Play-to-earn app'], ['Stage', 'Concept, redesigned'], ['Year', '2024']],
    chapters: ['The idea', 'The redesign'],
    blocks: [
      { t: 'section', k: 'The idea', h: 'Your play time is worth something.', p: 'Players earn a token airdrop for the time they spend playing, streaming or watching games.' },
      { t: 'section', k: 'The redesign', h: 'Same idea, more minimal.', p: 'I designed it a while back, then came back to it and made the whole thing more minimal.' },
      { t: 'gallery', label: 'Dashboard and phone', items: sl('gametrack-behance', 5) },
    ],
  },
  {
    slug: 'monora-land', name: 'Monora Land', kind: 'Brand', year: '2025', cats: ['Brands', 'Mascots', 'Web3'], img: '/img/monora.webp', fit: 'contain', bg: '#FFFFFF', cover: 'monora',
    line: 'A flock of birds for an NFT world.',
    meta: [['Role', 'Brand, mascots, website'], ['Type', 'NFT collection'], ['Stage', 'Never minted'], ['Year', '2025']],
    chapters: ['The idea', '2D to 3D'],
    blocks: [
      { t: 'section', k: 'The idea', h: 'Made for myself, during the Monad wave.', p: 'Monora Land started in the early Monad NFT launch wave: a purple brand, a website and a cast of bird mascots. It never got minted, and this is the first time it is shown.' },
      { t: 'section', k: '2D to 3D', h: 'One bird, two worlds.', p: 'I took the 2D birds into 3D renders, then brought the 2D back in line with the 3D look so both feel like the same character.' },
      { t: 'gallery', label: 'The website', items: sl('monora-behance', 4) },
    ],
  },
  {
    slug: 'icon-pack', name: 'Icon pack', kind: 'System', year: '2026', cats: ['Brands'], img: '/img/icons.webp', fit: 'cover', bg: '#F5F3EF', cover: 'icons',
    line: 'Painted app icons and duotone UI icons, in three themes.',
    meta: [['Role', 'Icon design'], ['Themes', 'Polar Bear, Green Bird, Parrot'], ['Grid', '24px'], ['Year', '2026']],
    chapters: ['The set'],
    blocks: [
      { t: 'section', k: 'The set', h: 'Three themes, one grid.', p: 'Each theme has a painted app icon and 24 filled duotone UI icons, with gradients on both tones, all on a 24px grid.' },
      { t: 'image', label: 'All three themes', src: '/img/icons.webp', h: 1100, fit: 'contain', bg: '#F5F3EF' },
    ],
  },
  {
    slug: 'mylo-mascot', name: 'Mylo, the mascot', kind: 'Mascot', year: '2026', cats: ['Mascots'], img: W + 'mylo-mascot-hero.webp', cover: 'mylo-mascot',
    line: 'A soft, round buddy who reacts to how your week is going.',
    meta: [['Role', 'Character design'], ['Product', 'Mylo app'], ['Set', '4 colourways, 8 faces, 7 outfits'], ['Year', '2026']],
    stats: [['30% → 70%', 'day 10 retention after he joined the app'], ['4', 'colourways, front, side and back'], ['8', 'faces that fit every colourway']],
    chapters: ['The job', 'Colourways', 'Faces', 'Where he shows up'],
    blocks: [
      { t: 'section', k: 'The job', h: 'A character with a job, not a decoration.', p: 'Mylo lives in the app and carries it: he greets you, cheers you on, and sulks a little when you skip. The first version of the app had low retention. After Mylo joined, day 10 retention went from 30% to 70%.' },
      { t: 'image', label: 'Mylo in the app', src: W + 'mylo-mascot-hero.webp', h: 600, fit: 'cover', bg: '#111' },
      { t: 'section', k: 'Colourways', h: 'Plain, Berry, Zebra and Chameleon.', p: 'Four skins, each drawn from the front, side and back, so Mylo turns the same way in every colour.' },
      { t: 'pair', items: [{ src: W + 'mylo-colour-0.webp', alt: 'Plain Mylo' }, { src: W + 'mylo-colour-1.webp', alt: 'Berry Mylo with spots' }] },
      { t: 'pair', items: [{ src: W + 'mylo-colour-2.webp', alt: 'Zebra Mylo with stripes' }, { src: W + 'mylo-colour-3.webp', alt: 'Chameleon Mylo with bands' }] },
      { t: 'section', k: 'Faces', h: 'One set of faces for every colourway.', p: 'The face sits on his body, so happy, blushing, crying laughing, sad, angry, in love, surprised and crowned work on all four skins. Add headphones, glasses, a bow, a hat, a party hat, a crown or shades and he is yours.' },
      { t: 'image', label: 'Outfits', src: W + 'mylo-skins.webp', h: 520, fit: 'cover', bg: '#B1CAD2' },
      { t: 'section', k: 'Where he shows up', h: 'At the moments that matter.', p: 'Ticking a task, earning a first badge, reaching a new level. The mascot is part of the reward.' },
      { t: 'image', label: 'In the app', src: W + 'mylo-mascot-where.webp', h: 520, fit: 'contain', bg: '#000' },
      { t: 'cta', h: 'Want a mascot that brings people back?' },
    ],
  },
  {
    slug: 'graphic-design', name: 'Brands and posts', kind: 'Graphic design', year: '2025', cats: ['Graphic design', 'Brands'], img: W + 'gd-goalden-logo.webp', cover: 'graphic',
    line: 'Logos, brand systems and the social posts that launch them.',
    meta: [['Role', 'Brand identity and social design'], ['Brands', 'Goalden, CrediGo, BlackGold Studio, CueAfrica'], ['Made for', 'Launches, promos and carousels'], ['Year', '2025 to 2026']],
    chapters: ['Goalden', 'CrediGo', 'BlackGold Studio', 'CueAfrica'],
    blocks: [
      { t: 'section', k: 'Goalden', h: 'Goalden. Own product.', p: 'A calm green brand for a planning app. Rolling hills, a path forward, nothing loud.' },
      { t: 'image', label: 'Brand system and launch posts', src: W + 'gd-goalden-board.webp', h: 700, fit: 'contain', bg: '#000' },
      { t: 'section', k: 'CrediGo', h: 'CrediGo. Fintech concept.', p: 'Trustworthy blue, a C that reads as a path, and posts that explain lending in one line.' },
      { t: 'image', label: 'Brand and posts', src: W + 'gd-credigo-board.webp', h: 700, fit: 'contain', bg: '#000' },
      { t: 'section', k: 'BlackGold Studio', h: 'BlackGold Studio. Client.', p: 'Earth brown and beige for a photo studio. Feels like the room you shoot in.' },
      { t: 'image', label: 'Studio brand and promo posts', src: W + 'gd-blackgold-board.webp', h: 700, fit: 'contain', bg: '#000' },
      { t: 'section', k: 'CueAfrica', h: 'CueAfrica. Talent platform concept.', p: 'Deep green with the continent as the mark. Built to look serious next to big job boards.' },
      { t: 'image', label: 'Brand and posts', src: W + 'gd-cueafrica-board.webp', h: 700, fit: 'contain', bg: '#000' },
      { t: 'cta', h: 'Need a brand people remember?' },
    ],
  },
];

export const CATS = ['All', 'Apps', 'Mascots', 'Brands', 'Web3', 'Graphic design'];
// Order on the Work page.
export const ORDER = ['mylo', 'wincaly', 'win360', 'goalden', 'mylo-mascot', 'onlyflame', 'ded-agent', 'monora-land', 'graphic-design', 'game-track', 'icon-pack'];
export const WORK = ORDER.map((s) => PROJECTS.find((p) => p.slug === s)!).filter(Boolean);
