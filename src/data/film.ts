// Product films: the hero reel (establish, then the camera zooms into real features)
// and the scroll stories on case study pages. Every screen is an export of the real
// Figma frame at 2x. Regions are [x0, y0, x1, y1] as fractions of the exported image.

export type Shot = { src: string; w: number; h: number };
export const shots = {
  'cg-dashboard': { src: '/work/real/cg-dashboard.webp', w: 3062, h: 2000 },
  'cg-assign-rooms': { src: '/work/real/cg-assign-rooms.webp', w: 3088, h: 2080 },
  'cg-rate-parity': { src: '/work/real/cg-rate-parity.webp', w: 3062, h: 2000 },
  'cg-room-charge': { src: '/work/real/cg-room-charge.webp', w: 3062, h: 2000 },
  'cg-night-audit': { src: '/work/real/cg-night-audit.webp', w: 3062, h: 2000 },
  'cg-roles': { src: '/work/real/cg-roles.webp', w: 3062, h: 2000 },
  'cg-qr-phone': { src: '/work/real/cg-qr-phone.webp', w: 744, h: 1584 },
  'crm-home': { src: '/work/real/crm-home.webp', w: 2880, h: 1800 },
  'crm-book-courier': { src: '/work/real/crm-book-courier.webp', w: 2880, h: 1800 },
  'crm-money-dispute': { src: '/work/real/crm-money-dispute.webp', w: 2880, h: 1800 },
  'crm-roles': { src: '/work/real/crm-roles.webp', w: 2880, h: 1800 },
  'store-product': { src: '/work/real/store-product.webp', w: 884, h: 5482 },
  'store-checkout': { src: '/work/real/store-checkout.webp', w: 884, h: 2728 },
  'mylo-today': { src: '/work/real/mylo-today.webp', w: 786, h: 1704 },
  'mylo-tick': { src: '/work/real/mylo-tick.webp', w: 786, h: 1704 },
  'mylo-first-badge': { src: '/work/real/mylo-first-badge.webp', w: 786, h: 1704 },
  'mylo-level': { src: '/work/real/mylo-level.webp', w: 786, h: 1704 },
  'mylo-chat': { src: '/work/real/mylo-chat.webp', w: 786, h: 1704 },
} satisfies Record<string, Shot>;
export type ShotKey = keyof typeof shots;
export type Region = [number, number, number, number];

// The store exports include a soft shadow either side, so the phone screen starts a little in.
const STORE: [number, number] = [0.0588, 0.941];
export const screenTop = (k: ShotKey): Region => k.startsWith('store-') ? [STORE[0], k === 'store-checkout' ? 0.0103 : 0, STORE[1], 1] : [0, 0, 1, 1];

export type Beat = { shot: ShotKey; device: 'browser' | 'phone'; region: Region; title: string; rows: [string, string][]; brain: string };
export type Pill = [string, number, number];
export type HeroFilm = { slug: string; accent: string; bg: [string, string, string]; beats: Beat[]; pills: Pill[] };

export const heroFilms: Record<string, HeroFilm> = {
  mylo: {
    slug: 'mylo', accent: '#FF9EC7', bg: ['#A66BEA', '#6A2FB0', '#2C1150'],
    pills: [['Variable reward', 300, 96], ['Goal gradient', 280, 190], ['Social proof', 1040, 88], ['Streaks, kindly', 1060, 176]],
    beats: [
      { shot: 'mylo-tick', device: 'phone', region: [0.03, 0.58, 0.97, 0.88], title: 'Every tick feels good',
        rows: [['In', 'You tick a task'], ['Out', '+20 XP and "Tuff Gang sees it too", so your room cheers'], ['Money', 'Retention is the business: day-10 retention went from 30% to 70% after the mascot'], ['Words', '"+20 XP · 3 of 5 done"']],
        brain: 'Variable reward: sometimes a rare outfit drops, never the same twice' },
      { shot: 'mylo-today', device: 'phone', region: [0.03, 0.06, 0.97, 0.5], title: 'Your people, visible',
        rows: [['In', "Your tasks and your room's progress"], ['Out', '"4 left today. Tobi is 2 ahead."'], ['Money', 'Friends pull friends back, so each new user costs less to keep'], ['Words', 'A nudge that never guilts']],
        brain: 'Social proof: effort you can see moves you' },
      { shot: 'mylo-first-badge', device: 'phone', region: [0.03, 0.12, 0.97, 0.68], title: 'Day one already shows progress',
        rows: [['In', 'Your onboarding answers'], ['Out', "A first badge and a first goal before you've done anything"], ['Money', 'People who start with progress stay past day one'], ['Words', '"Every goal you tick earns XP. Next stop: Ember."']],
        brain: 'Endowed progress: a head start makes finishing feel likely' },
      { shot: 'mylo-level', device: 'phone', region: [0.03, 0.08, 0.97, 0.64], title: 'The next step always feels close',
        rows: [['In', 'Lifetime XP, which never drops'], ['Out', '"1,660 XP to Flame" and a bar that\'s nearly full'], ['Money', 'Nothing is taken away after a miss, so people come back instead of quitting'], ['Words', '"Flame opens Games and Challenges"']],
        brain: 'Goal gradient: effort speeds up near the finish line' },
    ],
  },
  'virelle-store': {
    slug: 'virelle-store', accent: '#5FE3A1', bg: ['#46B886', '#1E6E4D', '#0E3A2B'],
    pills: [['Paystack confirms every payment', 230, 92], ['Expiry on every item', 300, 180], ['GIG · Kwik · own rider', 1010, 80], ['Vira finds the product', 1070, 160]],
    beats: [
      { shot: 'crm-home', device: 'browser', region: [0.18, 0.08, 0.72, 0.53], title: 'The whole day is one To do list',
        rows: [['In', 'Orders, payment links, disputes, stock levels'], ['Out', '6 to pack, oldest 2 hrs. 1 dispute due Sat. 2 running low'], ['Money', 'Oldest orders go first, so fewer late deliveries and refunds'], ['Words', '"6 to pack" instead of a table of statuses']],
        brain: 'Working memory holds about four things: five lines, nothing else' },
      { shot: 'crm-book-courier', device: 'browser', region: [0.665, 0, 1, 0.45], title: 'Ship in one tap, at the right price',
        rows: [['In', 'A packed order, the address, three couriers'], ['Out', 'GIG today by 6 pm ₦4,500. Kwik in 3 hrs ₦5,200. Own rider tomorrow ₦3,000'], ['Money', "Price and speed side by side, so nobody pays for speed they don't need"], ['Words', '"Book GIG · ₦4,500" puts the cost on the button']],
        brain: 'Choice overload: three options, never ten' },
      { shot: 'crm-money-dispute', device: 'browser', region: [0.665, 0, 1, 0.42], title: 'Keep the money you earned',
        rows: [['In', 'Paystack sales, fees, payouts and one dispute'], ['Out', 'Proof is gathered for you: GIG delivery, photo, her own "Thank you, it came"'], ['Money', 'A ₦96,800 dispute answered with proof before the Sat deadline'], ['Words', '"Send proof" or "Refund instead", both honest']],
        brain: 'Loss aversion: the deadline sits right on the alert' },
      { shot: 'crm-roles', device: 'browser', region: [0.285, 0.235, 0.715, 0.765], title: 'Three seats, three levels of trust',
        rows: [['In', 'Founder, Developer, Operations'], ['Out', 'Ops sees orders and couriers. Refunds stay with the founder'], ['Money', "Cash and refunds can't be touched from the wrong seat"], ['Words', '"What each role can do" as a plain grid']],
        brain: 'Mental models: one grid, ticks and dashes, read in a glance' },
    ],
  },
  chatgrow: {
    slug: 'chatgrow', accent: '#7EA2FF', bg: ['#5A78FF', '#2638A8', '#0F1944'],
    pills: [['Front desk', 300, 100], ['Housekeeping', 1030, 84], ['Kitchen · KDS', 1080, 160], ['Night audit', 290, 190], ['Channels', 980, 300]],
    beats: [
      { shot: 'cg-dashboard', device: 'browser', region: [0.675, 0.5, 0.975, 0.975], title: 'One screen runs the hotel',
        rows: [['In', 'Front desk, rooms, kitchen, POS and finance, live'], ['Out', '23 open alerts, 6 critical, each one taps straight to the fix'], ['Money', '₦187k in unsettled checks shows before guests check out'], ['Words', '"Card payment pending · do not re-charge"']],
        brain: 'Cognitive load: 5 numbers up top, detail one tap away' },
      { shot: 'cg-assign-rooms', device: 'browser', region: [0.665, 0.06, 0.98, 0.66], title: 'Housekeeping, balanced in one tap',
        rows: [['In', 'Dirty rooms, arrival times, who is on shift'], ['Out', 'Rooms split by floor, priority first, sent to each phone'], ['Money', 'Rooms are ready before 2 PM arrivals, so they sell on time'], ['Words', '"Assign & Notify" says what happens next']],
        brain: 'Good defaults: auto-assign by floor is already ticked' },
      { shot: 'cg-rate-parity', device: 'browser', region: [0.16, 0.27, 0.97, 0.68], title: 'Catch the rate that loses money',
        rows: [['In', 'Base rate against Booking.com, Expedia and Chatgrow'], ['Out', 'One violation: Deluxe Summer Promo is 4.2% off, with the likely cause'], ['Money', '"Push rates now" fixes it before guests book the wrong price'], ['Words', 'Explains why it happened, not only that it did']],
        brain: 'Pre-attentive colour: red appears only where money leaks' },
      { shot: 'cg-roles', device: 'browser', region: [0.4, 0.21, 0.97, 0.6], title: "14 roles, nobody sees what they shouldn't",
        rows: [['In', 'Staff, their jobs, 49 possible permissions'], ['Out', 'Front Desk gets 27, Waiter gets 5, built-in roles stay locked'], ['Money', 'Fewer wrong voids and refunds from the wrong login'], ['Words', '"Duplicate to edit", with the reason right above it']],
        brain: 'Recognition over recall: start from a role, never from zero' },
    ],
  },
};

// Case study scroll stories: a pinned stage whose camera moves to each chapter's region.
export type Chapter = { name: string; eyebrow: string; h2: string; body: string; rows?: [string, string][]; brain?: string; words?: string; shot: ShotKey; region: Region };
export type Film = { accent: string; bg: [string, string, string]; chapters: Chapter[] };

const cgBg: [string, string, string] = ['#3D5BEA', '#1A2A7A', '#070B22'];
const viBg: [string, string, string] = ['#2FA37A', '#14583F', '#04140E'];
const myBg: [string, string, string] = ['#9B5CE0', '#4A1F80', '#12061F'];

const crmChapters: Chapter[] = [
  { name: 'To do', eyebrow: 'The CRM · To do', h2: 'The whole day is one To do list.', body: 'Home is not a dashboard of charts. It is five lines that tell the team what to do next, oldest first.', rows: [['In', 'Orders, payment links, disputes, stock levels'], ['Out', '6 to pack, oldest 2 hrs. 1 dispute due Sat. 2 running low'], ['Money', 'Oldest orders go first, so fewer late deliveries and refunds']], brain: 'Working memory holds about four things: five lines, nothing else', words: '"6 to pack" instead of a table of statuses', shot: 'crm-home', region: [0.18, 0.08, 0.72, 0.53] },
  { name: 'Courier', eyebrow: 'The CRM · Courier', h2: 'Ship in one tap, at the right price.', body: 'Three couriers, each with time and price side by side. The customer gets the tracking link by text without anyone copying and pasting.', rows: [['In', 'A packed order, the address, three couriers'], ['Out', 'GIG today by 6 pm ₦4,500. Kwik in 3 hrs ₦5,200. Own rider tomorrow ₦3,000'], ['Money', "Nobody pays for speed the customer didn't need"]], brain: 'Choice overload: three options, never ten', words: '"Book GIG · ₦4,500" puts the cost on the button', shot: 'crm-book-courier', region: [0.665, 0, 1, 0.45] },
  { name: 'Dispute', eyebrow: 'The CRM · Dispute', h2: 'Keep the money you earned.', body: 'When a customer disputes a payment, the proof is already gathered: the courier record, the delivery photo and her own message. One tap sends it.', rows: [['In', 'Paystack sales, fees, payouts and one dispute'], ['Out', 'Proof ready: GIG delivery, photo, "Thank you, it came"'], ['Money', 'A ₦96,800 dispute answered with proof before the deadline']], brain: 'Loss aversion: the deadline sits right on the alert', words: '"Send proof" or "Refund instead", both honest', shot: 'crm-money-dispute', region: [0.665, 0, 1, 0.42] },
  { name: 'Roles', eyebrow: 'The CRM · Roles', h2: 'Three seats, three levels of trust.', body: 'The founder sees everything except the courier wallet. Operations sees orders and couriers only. Every action is logged, one line per action, with before and after.', rows: [['In', 'Founder, Developer, Operations'], ['Out', 'Ops sees orders and couriers. Refunds stay with the founder'], ['Money', "Cash and refunds can't be touched from the wrong seat"]], brain: 'Mental models: one grid, ticks and dashes', words: '"What each role can do" as a plain grid', shot: 'crm-roles', region: [0.285, 0.235, 0.715, 0.765] },
];

export const films: Record<string, Film> = {
  chatgrow: { accent: '#7EA2FF', bg: cgBg, chapters: [
    { name: 'Overview', eyebrow: 'The system', h2: 'A hotel runs on 12 modules. Staff need one screen.', body: "ChatGrow's designer was building the screens. I volunteered to break down and structure the information system: what lives where, who sees what, and what needs attention right now. So a front desk agent, a housekeeper and a night auditor each find their job in seconds.", rows: [['Role', 'Information architecture'], ['Scope', 'Front desk, rooms, POS, kitchen, inventory, finance, channels, settings'], ['Users', 'Managers, front desk, housekeeping, waiters, night auditors']], shot: 'cg-dashboard', region: [0, 0, 1, 1] },
    { name: 'Dashboard', eyebrow: 'Chapter 01 · Dashboard', h2: 'One screen tells the manager what needs them.', body: 'Five numbers up top, today at a glance, then a single list of what needs attention. Every alert says what happened and taps straight to the fix, so nobody hunts through modules at 7 AM.', rows: [['In', 'Live data from front desk, rooms, kitchen, POS and finance'], ['Out', '23 open alerts, 6 critical, each linked to the screen that fixes it'], ['Money', '₦187k in unsettled checks shows up before guests check out']], brain: 'Cognitive load: summary first, detail one tap away', words: '"Card payment pending · do not re-charge"', shot: 'cg-dashboard', region: [0.15, 0.13, 0.975, 0.97] },
    { name: 'Housekeeping', eyebrow: 'Chapter 02 · Housekeeping', h2: 'Balance the cleaning across the team in one tap.', body: "Priority rooms with arrivals waiting go first. The manager sets how many rooms each attendant takes, and the rest auto-assign by floor. Assignments land on each attendant's phone.", rows: [['In', 'Dirty rooms, arrival times, attendants on shift'], ['Out', 'Rooms split by floor, priority first, pushed to phones'], ['Money', 'Rooms are ready before 2 PM arrivals, so they sell on time']], brain: 'Good defaults: auto-assign by floor is already ticked', words: '"Assign & Notify" says exactly what happens next', shot: 'cg-assign-rooms', region: [0.665, 0.06, 0.98, 0.66] },
    { name: 'Rate parity', eyebrow: 'Chapter 03 · Rate parity', h2: 'Catch the rate that quietly loses money.', body: 'The channel manager compares every OTA rate with the base rate. Only a real violation turns red, and the banner explains the likely cause before offering the fix.', rows: [['In', 'Base rate against Booking.com, Expedia and Chatgrow'], ['Out', 'Deluxe Summer Promo is 4.2% off on Booking.com, with the reason'], ['Money', '"Push rates now" fixes it before guests book the wrong price']], brain: 'Pre-attentive colour: red only where money leaks', words: 'Says why it happened, not only that it did', shot: 'cg-rate-parity', region: [0.16, 0.27, 0.97, 0.68] },
    { name: 'Room charge', eyebrow: 'Chapter 04 · Room charge', h2: 'Charge dinner to Room 201 without a phone call.', body: 'The waiter types the room number, the system matches the guest and confirms the folio, then shows exactly what will be posted. Checkout cut-offs are flagged before anyone presses the button.', rows: [['In', "The check, the room number, the guest's active stay"], ['Out', "Posted to the guest's folio, usually instantly"], ['Money', 'Restaurant and bar charges reach the bill instead of being forgotten at checkout']], brain: 'Feedback before action: "Verified · match" appears before you charge', words: '"Post Room Charge · ₦34,293" puts the amount on the button', shot: 'cg-room-charge', region: [0.32, 0.24, 0.67, 0.82] },
    { name: 'Night audit', eyebrow: 'Chapter 05 · Night audit', h2: 'Close the business day with confidence.', body: 'Eighteen checks grouped into four families. Each exception says which room, which folio and how much, with the action next to it. The day can only close when everything is clear or approved.', rows: [['In', 'Arrivals, departures, folios, POS checks, cashier sessions'], ['Out', '13 of 18 passed, 4 exceptions, each with Resolve or Open trace'], ['Money', 'Every naira is posted before the date rolls over']], brain: 'Chunking: 18 checks in 4 groups, not one long list', words: '"Override requires manager approval"', shot: 'cg-night-audit', region: [0.155, 0.33, 0.66, 0.98] },
    { name: 'Roles', eyebrow: 'Chapter 06 · Roles', h2: "14 roles, and nobody sees what they shouldn't.", body: 'Built-in roles cover every job in a hotel, from waiter to revenue manager. They stay locked; to change one, you duplicate it and edit the copy, so the defaults are never broken.', rows: [['In', 'Staff, their jobs, 49 permissions'], ['Out', 'Front Desk gets 27, Waiter gets 5'], ['Money', 'Fewer wrong voids and refunds from the wrong login']], brain: 'Recognition over recall: start from a role, never from zero', words: '"Duplicate to edit", with the reason right above it', shot: 'cg-roles', region: [0.4, 0.21, 0.97, 0.6] },
  ] },
  'virelle-store': { accent: '#5FE3A1', bg: viBg, chapters: [
    { name: 'Overview', eyebrow: 'The problem', h2: 'Lagos shoppers expect fakes, expired stock and silence.', body: 'Buying supplements in Lagos means guessing. Is it original? Is it expired? When will it come? Will anyone reply at night? I designed Virelle Wellness Hub to answer each of those on the page, then designed the CRM the three-person team runs it on.', rows: [['Role', 'Brand, store and CRM, designed and built'], ['Scope', 'Store, Vira the AI product finder, checkout, CRM, emails'], ['Users', 'Shoppers in Lagos and Abuja, plus a founder, an ops lead and a developer']], shot: 'store-product', region: [0.0588, 0, 0.941, 0.17] },
    { name: 'Trust', eyebrow: 'Chapter 01 · Trust', h2: 'Every product says where it came from and when it expires.', body: 'The fear is fakes and expired stock, so the product page answers that before anything else: original, bought in the UK and US, an expiry date on every item, and a clear delivery promise.', rows: [['In', 'A product and its batch'], ['Out', 'Expiry date, origin and a 5 to 7 working day promise'], ['Money', 'Trust removes the reason to leave and buy from the vendor you know']], brain: 'Uncertainty reads as threat: answer the scary question first', words: '"Expires August 2028, about 21 months away"', shot: 'store-product', region: [0.0588, 0.006, 0.941, 0.191] },
    { name: 'Checkout', eyebrow: 'Chapter 02 · Checkout', h2: 'A checkout with as little typing as possible.', body: 'Delivery is worked out from the address and payment goes through Paystack, which confirms it on its own. Nobody waits for a person to check a transfer before the order moves.', rows: [['In', 'Name, email, address, phone'], ['Out', 'A paid order the team sees right away'], ['Money', 'Fewer people drop off between the bag and payment']], brain: 'Every field is a decision: remove the ones you can', words: '"Place order · ₦84,000" shows the total on the button', shot: 'store-checkout', region: [0.0588, 0.0103, 0.941, 0.382] },
    ...crmChapters,
  ] },
  'virelle-crm': { accent: '#5FE3A1', bg: viBg, chapters: crmChapters },
  mylo: { accent: '#FF9EC7', bg: myBg, chapters: [
    { name: 'Overview', eyebrow: 'The problem', h2: 'Goal apps get deleted by day 10. Mylo had the same problem.', body: 'Version one had low retention. Instead of piling on features, we gave people a friend: Mylo, a mascot that reacts to everything you do, plus ten habit loops built on how the brain forms habits. Day-10 retention went from 30% to 70% after the mascot.', rows: [['Role', 'Product design and the mascot system'], ['Scope', 'App, Mylo (12 faces, 16 outfits), rooms, rewards'], ['Users', 'Two or more people keeping each other accountable']], shot: 'mylo-level', region: [0, 0, 1, 0.5] },
    { name: 'The tick', eyebrow: 'Chapter 01 · The tick', h2: 'Every tick feels good.', body: 'Ticking a task gives XP, makes Mylo hop and tells your room. Sometimes a rare outfit drops. Never the same twice.', rows: [['In', 'You tick a task'], ['Out', '+20 XP and "Tuff Gang sees it too"'], ['Money', 'Retention is the business: 30% to 70% day-10 retention after the mascot']], brain: "Variable reward: the brain responds most to rewards it can't fully predict", words: '"+20 XP · 3 of 5 done"', shot: 'mylo-tick', region: [0.03, 0.58, 0.97, 0.88] },
    { name: 'Your people', eyebrow: 'Chapter 02 · Your people', h2: 'Effort you can see pulls you back.', body: 'Live dots, who is ahead, room progress. You see your friends working, so you open the app to keep up, not because a notification nagged you.', rows: [['In', "Your tasks and your room's progress"], ['Out', '"4 left today. Tobi is 2 ahead."'], ['Money', 'Friends bring friends back, so each user costs less to keep']], brain: 'Social proof: we copy the effort we can see', words: 'A nudge that never guilts', shot: 'mylo-today', region: [0.03, 0.06, 0.97, 0.5] },
    { name: 'Head start', eyebrow: 'Chapter 03 · Head start', h2: 'Day one already shows progress.', body: "Onboarding hands you a first badge and a first goal before you've done anything, so the first time you open Today, you're not starting from zero.", rows: [['In', 'Your onboarding answers'], ['Out', 'Level 1 · Spark, and a first goal set'], ['Money', 'People who start with progress stay past day one']], brain: 'Endowed progress: a head start makes finishing feel likely', words: '"Every goal you tick earns XP. Next stop: Ember."', shot: 'mylo-first-badge', region: [0.03, 0.12, 0.97, 0.68] },
    { name: 'Level', eyebrow: 'Chapter 04 · Level', h2: 'The next step always feels close.', body: 'XP only grows. Levels have names, and the bar to the next one is always visible and nearly full.', rows: [['In', 'Lifetime XP'], ['Out', '"1,660 XP to Flame"'], ['Money', 'Nothing is taken away after a miss, so people come back instead of quitting']], brain: 'Goal gradient: effort speeds up near the finish line', words: '"Flame opens Games and Challenges"', shot: 'mylo-level', region: [0.03, 0.08, 0.97, 0.64] },
    { name: 'Guardrails', eyebrow: 'Chapter 05 · Guardrails', h2: 'It pulls you back because it feels good, never because it guilts you.', body: "Quiet hours by default. No fake urgency, no shaming copy, no streak ransom. Every nudge mutes in one tap. XP is awarded on the server with a daily cap, so the fun can't be gamed.", rows: [['In', 'Every reward event'], ['Out', 'Checked on the server, capped at 300 XP a day, logged with a reason'], ['Money', 'Rewards stay meaningful, so they keep working']], brain: 'Habits stick through reward, not fear', words: '"No guilt, just a restart"', shot: 'mylo-chat', region: [0, 0, 1, 0.5] },
  ] },
};

// The neuroscience section.
export const brainCards: [string, string, string, string, string][] = [
  ['Attention', 'The eye notices difference before it reads.', 'Colour, motion and size are spotted in a fraction of a second. So red appears only where money is leaking, and motion only where something changed.', 'ChatGrow rate parity: only the violation turns red.', '#FF6B8A'],
  ['Working memory', 'People hold about four things at once.', 'Past that, they start forgetting and making mistakes. So screens show a handful of chunks and hide the rest one tap away.', 'Virelle Home: five lines in the To do list, nothing else.', '#5FE3A1'],
  ['Reward', "The brain lights up most for rewards it didn't fully expect.", 'Dopamine follows surprise, not just the reward itself. Small, varied wins keep a habit alive longer than a fixed prize.', 'Mylo: a tick sometimes drops a rare outfit, never the same twice.', '#FF9EC7'],
  ['Goal gradient', 'Effort speeds up near the finish line.', "A bar that's nearly full pulls harder than one that just started. A head start counts as progress too.", 'Mylo: "1,660 XP to Flame" and a first badge on day one.', '#FFD27A'],
  ['Loss aversion', 'Losing feels about twice as strong as winning.', "That pull is powerful, so it's used gently: show what's at stake, never take things away to punish.", 'Virelle disputes show the deadline. Mylo never drops your level after a miss.', '#7EA2FF'],
  ['Defaults and load', 'Every choice costs a little energy.', 'Good defaults remove decisions people would make the same way anyway, so their energy goes to the ones that matter.', 'ChatGrow: auto-assign by floor is already ticked.', '#B9A6FF'],
];
