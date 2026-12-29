// The four things every project page says: the problem, why it matters, what I made, what changed.
// Facts only. Where a number is not in yet, it says so.
export const BEATS = ['The problem', 'Why it matters', 'What I made', 'What changed'];
export const STORIES = [
  { slug: 'mylo', name: 'Mylo', kind: 'App', line: 'A house you share with the friends who keep you going.', bg: '#ECE7FF', ink: '#5B45C9', role: 'Founder. Product, brand and build', live: ['staymylo.com', 'https://staymylo.com'], beats: [
    ['On your own, it is easy to stop.', 'Day one you tick everything. By day four you tick nothing, and nobody says a word. Tick a few and see who cares.'],
    ['So I put your friends in the house.', '<a href="@goalden">Goalden</a>, my first goal app, was something you did alone. What was missing was somebody who would notice. Mylo is built around that person.'],
    ['Everyone can see who showed up.', 'You do your thing and your light comes on. Still dark? A friend can nudge you. When the whole house is up, the streak grows and Sunday’s chest opens. Tap a dark room.'],
    ['Day 10 retention went from 30% to 70%.', 'That is after the character himself moved in. Ten houses, day ten. Drag him across and count the lights.']] },
  { slug: 'wincaly', name: 'Wincaly', kind: 'App', line: 'Plan with your AI. Approve once. It posts.', bg: '#E4ECFF', ink: '#1457FF', role: 'Founder. Product, brand, design and build', studio: 1, live: ['wincaly.app', 'https://wincaly.app'], beats: [
    ['Posting is a second job.', 'Plan it, write it, pick a time, then post it to every channel. One by one. Try it, press post.'],
    ['And every brand starts again from zero.', 'Run more than one brand and you repeat the whole thing for each. So the calendar stays empty and the page goes quiet.'],
    ['Your AI plans the month.', 'Connect Claude or ChatGPT, ask for a month of content, and the drafts land on your calendar.'],
    ['One approval. Fourteen platforms.', 'You approve in one place and Wincaly posts on time. There is no second approval anywhere.']] },
  { slug: 'win360', name: 'Win360', kind: 'Website builder', line: 'Ready-made websites for your shop.', bg: '#FFEFD9', ink: '#C24A1C', role: 'Founder. Product, brand and design', studio: 1, live: ['win360.app', 'https://win360.app'], beats: [
    ['Most small shops sell from DMs.', 'Prices sit in captions and customers ask the same questions all day. Tap to send one more.'],
    ['A proper website costs too much and takes too long.', 'So the shop stays in the DMs, and good customers get tired of waiting.'],
    ['A shop that is already built.', 'Pick a template, tell the AI about your business, go live. Pull the shutter up.'],
    ['Orders land where you already are.', 'They come to your dashboard and your WhatsApp. ₦0 to start, and 0% taken from your sales.']] },
  { slug: 'goalden', name: 'Goalden', kind: 'App', line: 'Coaches that check in, so people come back.', bg: '#DFF3E5', ink: '#178048', role: 'Brand, website, app and characters', beats: [
    ['People set goals, then disappear.', 'About 100 people tested the first version. Most of them did not stick.'],
    ['They don’t quit goals. They quit when nobody notices.', 'A checklist does not care if you show up. A friend does.'],
    ['A coach who asks.', 'There is a coach for every kind of goal, each in the place where they do the work. This is Kian. Answer him.'],
    ['Version two is in testing.', 'The brand, the website, the app and all eleven coaches are done. It is with testers now.']] },
  { slug: 'mylo-mascot', name: 'Mylo, the mascot', kind: 'Mascot', line: 'A soft, round buddy who reacts to how your week is going.', bg: '#FFE4EE', ink: '#C93A72', role: 'Character design', beats: [
    ['The app worked, but nothing in it cared.', 'The first version of Mylo had low retention. It did its job and people still left.'],
    ['A face gives you someone to come back to.', 'So I gave the app a character with a job. He greets you, cheers you on, and sulks a little when you skip. Poke him.'],
    ['One body, and a wardrobe you earn.', '10 colours, 12 faces and 30 outfits. Finish your week, open a chest, dress him up.'],
    ['He carried the number up.', 'Day 10 retention went from 30% to 70% after he joined. Every cushion is ten percent. Tap one to drop him back.']] },
  { slug: 'onlyflame', name: 'OnlyFlame', kind: 'Mascot', line: 'A flame people meme and share.', bg: '#FFDDD0', ink: '#D23B17', role: 'Mascot, stickers, app and launch visuals', beats: [
    ['A coin with no face gets scrolled past.', 'Flip it. There is nothing on either side to remember.'],
    ['Memes travel on characters.', 'People don’t repost a logo. They repost a face that says what they feel.'],
    ['Same body, same hands, twelve moods.', 'So a new sticker never looks like a different character. Spin the wheel.'],
    ['He went everywhere.', 'Stickers, 3D, the app icon and the launch. Tap anywhere to slap one on the moon, then throw them around.']] },
  { slug: 'ded-agent', name: 'DED Agent', kind: 'NFT', line: 'Ten thousand one-of-one agents, ready to mint.', bg: '#17140F', dark: 1, ink: '#E8B64C', role: 'Character design, trait system and collection', beats: [
    ['Ten thousand agents, and no two can match.', 'Draw one and copy it, and you get this. Nobody holds a copy.'],
    ['So the system had to do the drawing.', 'Every agent needed to feel hand made, without me making ten thousand of them by hand.'],
    ['One bird, built to swap.', 'Feathers, tailoring and accessories all change, and you still know it is him. Pull the lever.'],
    ['10,000 agents in four tiers.', '80% common, 13% rare, 6% epic and 1% legendary. This button uses the same odds.']] },
  { slug: 'monora-land', name: 'Monora Land', kind: 'Brand', line: 'Round birds with whole worlds of their own.', bg: '#EFE3FF', ink: '#6B3BD8', role: 'Brand, mascots and website', beats: [
    ['A collection has to feel like one family.', 'And still surprise you every time. One plain bird does neither.'],
    ['I wanted to see how far one bird could go.', 'I made this for myself during the early Monad wave. Pick a colour and paint her.'],
    ['Same bird, whole new worlds.', '12 colours, and each one got its own place to live. Drag her across.'],
    ['It never got minted. The system stayed.', '12 colours, 12 worlds and 10 accessories, every one cut to fit. Drop a hat on her.']] },
  { slug: 'graphic-design', name: 'Brands and posts', kind: 'Graphic design', line: 'Logos, brand systems and the posts that launch them.', bg: '#F3E9DA', ink: '#8A4B22', role: 'Brand identity and social design', beats: [
    ['Every business looks the same in a feed.', 'Same grey box, same stock words, and a thumb that never stops.'],
    ['People decide with their eyes first.', 'Before they read a word, the colour and the mark have already spoken.'],
    ['One mark, one colour, one system.', 'Goalden, CrediGo, BlackGold Studio and CueAfrica. Switch between them.'],
    ['Posts you can tell apart from across the room.', 'These are the real ones. Pick them up and throw them.']] },
  { slug: 'game-track', name: 'Game Track', kind: 'App', line: 'Earn for the time you spend playing.', bg: '#DBE9FF', ink: '#1F62D6', role: 'App design. Concept, redesigned', beats: [
    ['Players give games their hours.', 'The clock runs, and at the end of it they have nothing to show.'],
    ['Play time is worth something.', 'Streams, matches, late nights with friends. It just never gets counted.'],
    ['So the app counts every second.', 'Playing, streaming and watching all add up. Press and hold the pad.'],
    ['Slide to claim it.', 'Then cash out, subscribe, or gift it to a streamer. This one is a concept I designed in 2024 and redesigned since.']] },
  { slug: 'icon-pack', name: 'Icon pack', kind: 'System', line: 'Painted app icons and duotone UI icons, in three themes.', bg: '#E2EEFF', ink: '#2A5BD0', role: 'Icon design', beats: [
    ['Icons borrowed from three places look borrowed.', 'Different weights, different corners, different moods, all on one screen.'],
    ['Small things carry the feeling.', 'When every icon sits on the same grid, the whole app reads as one thing.'],
    ['Three themes, one 24px grid.', 'Each theme has 24 filled icons, with gradients on both tones. Switch the theme.'],
    ['Polar Bear, Green Bird and Parrot.', 'One painted app icon each, and a full set that belongs to it. Tap one.']] },
];
export const story = (slug) => STORIES.find((s) => s.slug === slug);
