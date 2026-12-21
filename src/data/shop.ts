// Shop items and prices from the Figma Shop page.
export type Item = { slug: string; name: string; meta: string; price: number; cat: string; desc: string; gets: [string, string][]; sizes?: string[] };
const PRINT_GETS: [string, string][] = [['download', 'Instant download after payment'], ['file', 'Print-ready PDF and PNG'], ['check', 'A3 and A2 sizes, ready for any print shop']];
export const ITEMS: Item[] = [
  { slug: 'lagos-at-3am', name: 'Lagos at 3am', meta: 'ASCII print · A3 + A2', price: 12, cat: 'ASCII prints', desc: 'The city skyline drawn in type. Made for a wall that needs something quiet.', gets: PRINT_GETS, sizes: ['A3', 'A2', 'Both'] },
  { slug: 'low-tide', name: 'Low tide', meta: 'ASCII print · A3 + A2', price: 12, cat: 'ASCII prints', desc: 'Water drawn in type, darker as it gets deeper.', gets: PRINT_GETS, sizes: ['A3', 'A2', 'Both'] },
  { slug: 'harmattan-sun', name: 'Harmattan sun', meta: 'ASCII print · A3 + A2', price: 12, cat: 'ASCII prints', desc: 'A low orange sun over dusty air, drawn in type.', gets: PRINT_GETS, sizes: ['A3', 'A2', 'Both'] },
  { slug: 'brainz-in-type', name: 'Brainz, in type', meta: 'ASCII print · A3 + A2', price: 15, cat: 'ASCII prints', desc: 'Brainz, the mascot of this site, drawn in type.', gets: PRINT_GETS, sizes: ['A3', 'A2', 'Both'] },
  { slug: 'waitlist', name: 'Waitlist', meta: 'Next.js template', price: 39, cat: 'Website templates', desc: 'A one-page waitlist site you can put your product name on and ship.', gets: [['code', 'Next.js source code'], ['download', 'Instant download after payment'], ['check', 'Light and dark']] },
  { slug: 'studio-folio', name: 'Studio folio', meta: 'Next.js + Figma', price: 49, cat: 'Website templates', desc: 'A portfolio site for a studio or a solo designer, with the Figma file.', gets: [['code', 'Next.js source code'], ['file', 'The Figma file'], ['download', 'Instant download after payment']] },
  { slug: 'duo-icon-kit', name: 'Duo icon kit', meta: 'Figma · 36 icons', price: 19, cat: 'Figma kits', desc: 'The brain-shaped duotone icons from this site, as a Figma kit.', gets: [['file', '36 icons in Figma'], ['palette', 'Mono and duo versions'], ['download', 'Instant download after payment']] },
  { slug: 'brainz-stickers', name: 'Brainz stickers', meta: 'Telegram + WhatsApp', price: 5, cat: 'Brainz packs', desc: 'Brainz in four colours, as stickers for your chats.', gets: [['send', 'Telegram sticker pack'], ['check', 'WhatsApp sticker pack'], ['download', 'Instant download after payment']] },
];
export const SHOP_CATS = ['All', 'ASCII prints', 'Website templates', 'Figma kits', 'Brainz packs'];
