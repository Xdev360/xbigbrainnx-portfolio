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
  | { t: 'agents' }
  | { t: 'worlds' }
  | { t: 'fits' }
  | { t: 'film'; src: string; poster: string; label: string }
  | { t: 'play'; k: 'ded' | 'flame' | 'monora' | 'mylo' | 'goalden' }
  | { t: 'proto'; k: 'flame' | 'goalden' | 'monora'; label: string }
  | { t: 'cards'; label: string; items: Img[] }
  | { t: 'cta'; h: string };

export type Project = {
  slug: string; name: string; kind: string; year: string; cats: string[]; img: string; fit?: 'cover' | 'contain'; bg?: string;
  cover: string; app?: boolean; play?: 'ded' | 'flame' | 'monora' | 'mylo' | 'goalden'; live?: [string, string]; studio?: boolean;
  line: string; meta: [string, string][]; caption?: string; stats?: [string, string][]; chapters: string[]; blocks: Block[];
};
const W = '/img/work/';
const P = '/img/play/';
const sl = (n: string, k: number, from = 0) => Array.from({ length: k - from }, (_, i) => ({ src: `${W}${n}-${i + from}.webp`, alt: '' }));

export const PROJECTS: Project[] = [
  {
    slug: 'mylo', name: 'Mylo', kind: 'App', year: '2026', cats: ['Apps', 'Mascots'], img: W + 'mylo-kingdom-1200.webp', cover: 'mylo', app: true, live: ['staymylo.com', 'https://staymylo.com'],
    line: 'It is hard to do it alone. So do it together.',
    meta: [['Role', 'Founder · product, brand, build'], ['Product', 'App for phone and desktop, plus the website'], ['Built with', 'Figma, Next.js, Supabase'], ['Status', 'Live, invites going out in batches']],
    stats: [['30% → 70%', 'day 10 retention after Mylo the mascot joined'], ['300+', 'screens designed, in light and dark'], ['8', 'levels, from Spark to Supernova']],
    chapters: ['The problem', 'The loop', 'The character', 'The website', 'The film'],
    blocks: [
      { t: 'section', k: 'The problem', h: 'Productivity apps are lonely. Social apps are loud.', p: 'To-do apps assume you will hold yourself accountable. Feeds reward performing, not doing. The people who actually keep you honest, a partner, a friend, a gym crew, live in a group chat that forgets everything by morning.' },
      { t: 'quote', q: '“Productive together. Creative together. Not always talking, but always knowing what the other person is doing.”', by: 'What Mylo is for, in one line' },
      { t: 'section', k: 'The loop', h: 'Half of Mylo gets things done. The other half makes you come back.', p: 'Everything in the app feeds one loop, so no screen is there for decoration.' },
      { t: 'features', label: 'How a week works', items: [['Plan the day', 'Tasks, quick to-dos and routines land in one list. Type it, say it, or let Mylo AI draft it.'], ['Tick it', 'Every tick earns XP and marks the day as active.'], ['Show up with people', 'Your room sees who showed up. They cheer, nudge and dare you. Private tasks stay private.'], ['Open the chest', 'Five active days earn a key. On Sunday it opens a chest: wood, then silver, then gold.']] },
      { t: 'section', k: 'The character', h: 'One soft, round friend carries the whole product.', p: 'Mylo greets you, drafts your plans, sits in your chats as stickers and celebrates when you finish. The first version of the app had low retention. After he joined, day 10 retention went from 30% to 70%.' },
      { t: 'fits' },
      { t: 'section', k: 'The website', h: 'A waitlist page you can play with.', p: 'Every picture on staymylo.com is a live vector, so it stays sharp at any size. There is a board where you crack eggs, drop outfits on Mylo and open chests before you ever sign up.' },
      { t: 'browser', label: 'The home page', url: 'staymylo.com', src: W + 'mylo-site-home.webp' },
      { t: 'gallery', label: 'The playground', items: [{ src: W + 'mylo-site-play.webp', alt: 'The Mylo playground page: a board of cards, chests, eggs and pets you can drag' }] },
      { t: 'section', k: 'The film', h: '42 seconds to say what it is.', p: 'The launch film, with sound. Script, motion and characters.' },
      { t: 'film', src: '/video/mylo-film.mp4', poster: '/video/mylo-film.webp', label: 'Mylo, launch film' },
      { t: 'cta', h: 'Need people to come back to your app?' },
      { t: 'tools', items: ['Figma', 'Next.js', 'React', 'Supabase', 'Vercel'] },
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
    slug: 'goalden', name: 'Goalden', kind: 'App', year: '2026', cats: ['Apps', 'Mascots'], img: P + 'cover-goalden.webp', cover: 'goalden', play: 'goalden',
    line: 'Coaches that check in, so people come back.',
    meta: [['Role', 'Brand, website, app, characters'], ['Platform', 'iOS, Android and web'], ['Stage', 'V2 in testing'], ['Year', '2026']],
    stats: [['~100', 'testers on V1, most didn’t stick'], ['11', 'coaches, one face system'], ['3', 'things designed: brand, site, app']],
    chapters: ['Problem', 'Insight', 'The app', 'What is next'],
    blocks: [
      { t: 'section', k: 'Problem', h: 'People set goals, then disappear.', p: 'V1 went to about 100 testers. Most of them did not stick. That was not a marketing problem. It was a design problem.' },
      { t: 'quote', q: '“A checklist does not care if you show up. A friend does.”', by: 'The idea behind V2' },
      { t: 'section', k: 'Insight', h: 'People don’t quit goals. They quit when nobody notices.', p: 'So the app needed people to answer to. Duolingo proved characters bring people back, so Goalden got a coach for every kind of goal, each one in the place where they do the work.' },
      { t: 'beforeAfter' },
      { t: 'section', k: 'The app', h: 'Plan the day. Do one thing. Tell your coach the truth.', p: 'Today shows what is next. Focus locks you into one task. The coach checks in after, and if you missed it, tomorrow’s plan changes.' },
      { t: 'proto', k: 'goalden', label: 'The app, working' },
      { t: 'section', k: 'What is next', h: 'V2 is in testing now.', p: 'The retention numbers go here the day they land. Until then, here is what is done: the brand, the website, the app and the coaches.' },
      { t: 'cta', h: 'Need people to come back to your app?' },
      { t: 'tools', items: ['Figma', 'Next.js', 'Supabase', 'Vercel', 'Paystack'] },
    ],
  },
  {
    slug: 'onlyflame', name: 'OnlyFlame', kind: 'Mascot', year: '2025', cats: ['Mascots', 'Web3'], img: P + 'cover-onlyflame.webp', cover: 'onlyflame', play: 'flame',
    line: 'A flame people meme and share.',
    meta: [['Role', 'Mascot, stickers, app, launch visuals'], ['Project', 'OnlyFlame ($FLAME)'], ['Type', 'Meme coin'], ['Year', '2025']],
    chapters: ['The brief', 'The character', 'The app', 'Launch'],
    blocks: [
      { t: 'section', k: 'The brief', h: 'A coin needs a face people want to repost.', p: 'OnlyFlame is a meme coin. Memes travel on characters, so the job was Flame: a mascot people would screenshot, sticker and share.' },
      { t: 'section', k: 'The character', h: 'Same body, same hands, twelve moods.', p: 'Flame only works if you can spot him at a glance. Every pose keeps the same head, body and hands, so a new sticker never looks like a different character. Then he went 3D, for the coin, the app icon and the launch.' },
      { t: 'pair', items: [{ src: P + 'fl-hero.webp', alt: 'Flame in 3D', bg: '#FFE9DF' }, { src: P + 'fl-rocket.webp', alt: 'Flame riding a rocket in 3D', bg: '#FFD9CB' }] },
      { t: 'section', k: 'The app', h: 'Tell Flame a name. He launches the token.', p: 'No code and no crypto know-how. Flame sets up the token, the logo and the fan page, then turns up everywhere: in chat, on the leaderboard, in the stickers.' },
      { t: 'proto', k: 'flame', label: 'The app, working. Numbers are sample data' },
      { t: 'section', k: 'Launch', h: 'We are live.', p: 'The visuals that went out with the launch.' },
      { t: 'gallery', items: [{ src: P + 'fl-live.webp', alt: 'We are live, OnlyFlame launch banner' }, { src: P + 'fl-launch.webp', alt: 'Launch your own tokens with Only Flame today' }, { src: P + 'fl-live2.webp', alt: 'Only Flame now live banner' }] },
      { t: 'cta', h: 'Launching a token or a community?' },
    ],
  },
  {
    slug: 'ded-agent', name: 'DED Agent', kind: 'NFT', year: '2025', cats: ['Web3', 'Mascots'], img: P + 'cover-ded.webp', cover: 'ded', play: 'ded',
    line: 'Ten thousand one-of-one agents, ready to mint.',
    meta: [['Role', 'Character design, trait system, collection'], ['Type', 'NFT collection'], ['Mint', 'Free mint on Zora'], ['Year', '2025']],
    stats: [['10,000', 'agents, every one is one of one'], ['4', 'tiers: common, rare, epic, legendary'], ['441', 'mixes in the builder above']],
    chapters: ['The idea', 'The system', 'The Director'],
    blocks: [
      { t: 'section', k: 'The idea', h: 'One agent, ten thousand ways.', p: 'DED is spelled D-E-D. One hand-drawn bird in a suit, built so the feathers, the tailoring and the accessories all swap without ever losing the character.' },
      { t: 'section', k: 'The system', h: 'Suits, shades, pearls, fedoras and gold.', p: 'Commons are 80% of supply. Rares are 13%, epics 6%, and legendaries 1%. The recruit button above uses the same odds.' },
      { t: 'agents' },
      { t: 'gallery', label: 'The collection', items: [{ src: P + 'ded-10k.webp', alt: 'The collection' }] },
      { t: 'section', k: 'The Director', h: 'Gold, one of one.', p: 'Agent #0000 runs the agency. He comes in a white suit and a black one, and nobody else gets the gold.' },
      { t: 'gallery', label: 'DED Agent #0000', items: [{ src: P + 'ded-dir.webp', alt: 'DED Agent #0000' }] },
      { t: 'cta', h: 'Building a collection people want to hold?' },
    ],
  },
  {
    slug: 'game-track', name: 'Game Track', kind: 'App', year: '2024', cats: ['Apps', 'Web3'], img: P + 'gt-desk.webp', cover: 'gametrack',
    line: 'Earn for the time you spend playing.',
    meta: [['Role', 'App design'], ['Type', 'Play-to-earn app'], ['Stage', 'Concept, redesigned'], ['Year', '2024']],
    chapters: ['The idea', 'On desktop', 'On a phone'],
    blocks: [
      { t: 'section', k: 'The idea', h: 'Your play time is worth something.', p: 'Players earn a token airdrop for the time they spend playing, streaming or watching games.' },
      { t: 'section', k: 'On desktop', h: 'Your games, your friends and your hours, in one place.', p: 'The dashboard puts the game you are playing first, then who is online, then the hours that turn into tokens.' },
      { t: 'gallery', items: [{ src: P + 'gt-desk.webp', alt: 'Game Track desktop dashboard' }] },
      { t: 'section', k: 'On a phone', h: 'Play, watch, claim.', p: 'Every second you play or watch adds up. Slide to claim it, then cash out, subscribe or gift a streamer from the wallet.' },
      { t: 'gallery', items: [{ src: P + 'gt-m1.webp', alt: 'Game Track phone: new games, welcome and statistics' }, { src: P + 'gt-m2.webp', alt: 'Game Track phone: live now, session earnings and wallet' }] },
      { t: 'cta', h: 'Designing a product people open every day?' },
    ],
  },
  {
    slug: 'monora-land', name: 'Monora Land', kind: 'Brand', year: '2025', cats: ['Brands', 'Mascots', 'Web3'], img: P + 'cover-monora.webp', cover: 'monora', play: 'monora',
    line: 'Round birds. Real holders.',
    meta: [['Role', 'Brand, mascots, website'], ['Type', 'NFT collection'], ['Stage', 'Never minted'], ['Year', '2025']],
    stats: [['12', 'colours'], ['12', 'worlds, one for every colour'], ['10', 'hats and accessories, cut to fit']],
    chapters: ['The idea', 'The crew', 'The website'],
    blocks: [
      { t: 'section', k: 'The idea', h: 'Made for myself, during the Monad wave.', p: 'Monora Land started in the early Monad NFT launch wave: a purple brand, a website and a cast of birds. It never got minted, and this is the first time it is shown.' },
      { t: 'section', k: 'The crew', h: 'Same bird, whole new worlds.', p: 'Every Monora shares the same body, eyes and belly. Soft light and shadow took the flat drawing to 3D, every hat is cut to the head so nothing floats, and each colour got its own place to live.' },
      { t: 'worlds' },
      { t: 'section', k: 'The website', h: 'Five pages, from first look to mint.', p: 'Home, collection, bird page, mint and roadmap.' },
      { t: 'proto', k: 'monora', label: 'The website, working. Prices and numbers are sample data' },
      { t: 'cta', h: 'Want a brand with a character people remember?' },
    ],
  },
  {
    slug: 'icon-pack', name: 'Icon pack', kind: 'System', year: '2026', cats: ['Brands'], img: P + 'cover-icons.webp', cover: 'icons',
    line: 'Painted app icons and duotone UI icons, in three themes.',
    meta: [['Role', 'Icon design'], ['Themes', 'Polar Bear, Green Bird, Parrot'], ['Grid', '24px'], ['Year', '2026']],
    chapters: ['The set'],
    blocks: [
      { t: 'section', k: 'The set', h: 'Three themes, one grid.', p: 'Each theme has a painted app icon and 24 filled duotone UI icons, with gradients on both tones, all on a 24px grid.' },
      { t: 'gallery', label: 'All three themes', items: [{ src: P + 'icons.webp', alt: 'Polar Bear, Green Bird and Parrot icon themes' }] },
      { t: 'cta', h: 'Need icons that feel like your brand?' },
    ],
  },
  {
    slug: 'mylo-mascot', name: 'Mylo, the mascot', kind: 'Mascot', year: '2026', cats: ['Mascots'], img: P + 'cover-mylo-mascot.webp', cover: 'mylo-mascot', play: 'mylo',
    line: 'A soft, round buddy who reacts to how your week is going.',
    meta: [['Role', 'Character design'], ['Product', 'Mylo app'], ['Set', '10 colours, 12 faces, 30 outfit cards'], ['Year', '2026']],
    stats: [['30% → 70%', 'day 10 retention after he joined the app'], ['12', 'faces that fit every colour'], ['30', 'outfits to collect in Season 1']],
    chapters: ['The job', 'The wardrobe', 'Animal skins', 'Where he shows up'],
    blocks: [
      { t: 'section', k: 'The job', h: 'A character with a job, not a decoration.', p: 'Mylo lives in the app and carries it: he greets you, cheers you on, and sulks a little when you skip. The first version of the app had low retention. After Mylo joined, day 10 retention went from 30% to 70%.' },
      { t: 'section', k: 'The wardrobe', h: '30 outfits. Each card says where it comes from.', p: 'Show up for the week and a chest opens. Commons drop from any chest, epics and legendaries only from gold, so there is always a reason to come back on Sunday.' },
      { t: 'cards', label: 'Outfit cards, Season 1. Drag to see more', items: ['cozy', 'studio', 'chef', 'king', 'galaxy', 'festival', 'night', 'queen', 'garden', 'newyear'].map((n, i) => ({ src: `${P}mc-${n}.webp`, alt: ['Winter Cozy', 'Studio Vibes', 'Head Chef', 'Mylo King', 'Galaxy Drip', 'Festival Vibes', 'Night Study', 'Mylo Queen', 'Garden Party', 'New Year Sparkle'][i] + ' outfit card' })) },
      { t: 'fits' },
      { t: 'section', k: 'Animal skins', h: 'Berry, Zebra and Chameleon.', p: 'Each skin is drawn from the front, side and back, so he turns the same way in every one. Open the Skin tab above and drag him around.' },
      { t: 'section', k: 'Where he shows up', h: 'At the moments that matter.', p: 'Ticking a task, earning a first badge, reaching a new level. The mascot is part of the reward.' },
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
