// Work and case studies. Copy comes from the Figma designs and from what Ibraheem has said
// about each project. Nothing invented: where numbers are not in yet, the page says so.
export type Block =
  | { t: 'section'; k: string; h: string; p?: string }
  | { t: 'quote'; q: string; by: string }
  | { t: 'swatches'; items: [string, string][]; label?: string }
  | { t: 'tiles'; items: string[]; label: string }
  | { t: 'beforeAfter' }
  | { t: 'image'; label: string; src: string; h?: number; fit?: 'cover' | 'contain'; bg?: string }
  | { t: 'tools'; items: string[] };

export type Project = {
  slug: string; name: string; kind: string; year: string; cats: string[]; img: string; fit?: 'cover' | 'contain'; bg?: string;
  line: string; meta: [string, string][]; caption?: string; stats?: [string, string][]; chapters: string[]; blocks: Block[];
};

export const PROJECTS: Project[] = [
  {
    slug: 'goalden', name: 'Goalden', kind: 'App', year: '2026', cats: ['Apps', 'Mascots'], img: '/img/goalden.webp', bg: '#FDF1D8',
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
      { t: 'image', label: 'Screens', src: '/img/goalden-screen.webp', h: 640, fit: 'contain', bg: '#F4F4F2' },
      { t: 'section', k: 'What is next', h: 'V2 is in testing now.', p: 'The retention numbers go here the day they land. Until then, here is what shipped: the brand, the website, the app and eight coaches.' },
      { t: 'tools', items: ['Figma', 'Next.js', 'Supabase', 'Vercel', 'Paystack'] },
    ],
  },
  {
    slug: 'onlyflame', name: 'OnlyFlame', kind: 'Mascot', year: '2025', cats: ['Mascots', 'Web3'], img: '/img/onlyflame.webp',
    line: 'A flame people meme and share.',
    meta: [['Role', 'Mascot and launch visuals'], ['Project', 'OnlyFlame ($FLAME)'], ['Type', 'Meme coin'], ['Year', '2025']],
    chapters: ['The brief', 'The character', 'Stickers', 'Launch'],
    blocks: [
      { t: 'section', k: 'The brief', h: 'A coin needs a face people want to repost.', p: 'OnlyFlame is a meme coin. Memes travel on characters, so the job was Flame: a mascot people would screenshot, sticker and share.' },
      { t: 'section', k: 'The character', h: 'Same eyes, same face, every pose.', p: 'Flame only works if you can spot him at a glance. Every pose keeps the same eyes, face, body and hands, so a new sticker never looks like a different character.' },
      { t: 'section', k: 'Stickers', h: 'A reaction for every chat.', p: 'The sticker pack grows from the original body and hands, in brighter red and orange, made for X, Instagram and LinkedIn.' },
      { t: 'section', k: 'Launch', h: 'Flame on the launch page.', p: 'The cover above is the launch visual. Results go here once the numbers are in.' },
    ],
  },
  {
    slug: 'ded-agent', name: 'DED Agent', kind: 'NFT', year: '2025', cats: ['Web3', 'Mascots'], img: '/img/ded.webp',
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
    slug: 'game-track', name: 'Game Track', kind: 'App', year: '2024', cats: ['Apps', 'Web3'], img: '/img/gametrack.webp',
    line: 'Earn for the time you spend playing.',
    meta: [['Role', 'App design'], ['Type', 'Play-to-earn app'], ['Stage', 'Concept, redesigned'], ['Year', '2024']],
    chapters: ['The idea', 'The redesign'],
    blocks: [
      { t: 'section', k: 'The idea', h: 'Your play time is worth something.', p: 'Players earn a token airdrop for the time they spend playing, streaming or watching games.' },
      { t: 'section', k: 'The redesign', h: 'Same idea, more minimal.', p: 'I designed it a while back, then came back to it and made the whole thing more minimal.' },
    ],
  },
  {
    slug: 'monora-land', name: 'Monora Land', kind: 'Brand', year: '2025', cats: ['Brands', 'Mascots', 'Web3'], img: '/img/monora.webp', fit: 'contain', bg: '#FFFFFF',
    line: 'A flock of birds for an NFT world.',
    meta: [['Role', 'Brand, mascots, website'], ['Type', 'NFT collection'], ['Stage', 'Never minted'], ['Year', '2025']],
    chapters: ['The idea', '2D to 3D'],
    blocks: [
      { t: 'section', k: 'The idea', h: 'Made for myself, during the Monad wave.', p: 'Monora Land started in the early Monad NFT launch wave: a purple brand, a website and a cast of bird mascots. It never got minted, and this is the first time it is shown.' },
      { t: 'section', k: '2D to 3D', h: 'One bird, two worlds.', p: 'I took the 2D birds into 3D renders, then brought the 2D back in line with the 3D look so both feel like the same character.' },
    ],
  },
  {
    slug: 'icon-pack', name: 'Icon pack', kind: 'System', year: '2026', cats: ['Brands'], img: '/img/icons.webp', fit: 'cover', bg: '#F5F3EF',
    line: 'Painted app icons and duotone UI icons, in three themes.',
    meta: [['Role', 'Icon design'], ['Themes', 'Polar Bear, Green Bird, Parrot'], ['Grid', '24px'], ['Year', '2026']],
    chapters: ['The set'],
    blocks: [
      { t: 'section', k: 'The set', h: 'Three themes, one grid.', p: 'Each theme has a painted app icon and 24 filled duotone UI icons, with gradients on both tones, all on a 24px grid.' },
      { t: 'image', label: 'All three themes', src: '/img/icons.webp', h: 1100, fit: 'contain', bg: '#F5F3EF' },
    ],
  },
];
export const CATS = ['All', 'Apps', 'Mascots', 'Brands', 'Web3'];
