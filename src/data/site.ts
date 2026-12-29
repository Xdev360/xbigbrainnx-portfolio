// One place for links and facts used across the site. Keep every line true.
export const SITE = {
  name: 'Ibraheem Oladele',
  photo: '/img/me.webp', // your photo on About, the home greeting and the top of fun mode
  email: 'xbigbrainnx@gmail.com',
  // Confirm this handle. Every "Chat on Telegram" button uses it.
  telegram: 'https://t.me/xbigbrainnx',
  brainRoomTelegram: 'https://t.me/brainroomx',
  substack: '', // add the Substack URL to show "Subscribe on Substack"
  medium: '', // add the Medium URL to show "Read on Medium"
  cv: '/cv/Ibraheem-Oladele-CV.pdf',
  socials: [
    ['Behance', 'https://behance.net/xbigbrainnx'],
    ['GitHub', 'https://github.com/Xdev360'],
    ['X', 'https://x.com/xbigbrainnx'],
    ['LinkedIn', 'https://linkedin.com/in/ibraheem-oladele-302254333'],
    ['Instagram', 'https://instagram.com/brainroomx'],
  ] as [string, string][],
};

export const NAV: [string, string, string][] = [
  ['home', 'Home', '/'],
  ['work', 'Work', '/work'],
  ['services', 'Services', '/services'],
  ['playground', 'Playground', '/playground'],
  ['shop', 'Shop', '/shop'],
  ['about', 'About', '/about'],
  ['create', "Let's create", '/create'],
];

export type ThemeKey = 'light' | 'dark' | 'lagoon' | 'lagoon-dark' | 'deep' | 'deep-light' | 'reef' | 'reef-dark' | 'winter' | 'winter-dark' | 'meadow' | 'meadow-dark';
export const WORLDS = ['plain', 'lagoon', 'deep', 'reef', 'winter', 'meadow'] as const;
export function themeKey(world: string, mode: string): ThemeKey { if (world === 'plain') return mode as ThemeKey; if (world === 'deep') return (mode === 'dark' ? 'deep' : 'deep-light'); return (mode === 'dark' ? world + '-dark' : world) as ThemeKey; }
export function splitKey(k: string) { if (k === 'light' || k === 'dark') return { world: 'plain', mode: k }; if (k === 'deep') return { world: 'deep', mode: 'dark' }; if (k === 'deep-light') return { world: 'deep', mode: 'light' }; const [w, m] = k.split('-'); return { world: w, mode: m === 'dark' ? 'dark' : 'light' }; }
type Theme = {
  name: string; plain?: boolean; dark?: boolean; base?: string; ink: string; ink2: string; glass: string; glassO: number;
  stroke: string; strokeO: number; hl: string; hlO: number; acc: string; accInk: string; chip: string; chipO: number;
  navOn?: string; aiBg?: string; water: [number, string][]; sh?: number;
  amb?: string; ambO?: number; ambC?: string; ambD?: number; isl?: string[]; gly?: string; glyO?: number; islC?: string;
  spr?: Record<string, string>;
};
export const THEMES: Record<ThemeKey, Theme> = {
  light: { name: 'Light', plain: true, base: '#FFFFFF', ink: '#111111', ink2: '#686868', glass: '#FFFFFF', glassO: 0.74, stroke: '#E8E8E8', strokeO: 1, hl: '#111111', hlO: 0.07, acc: '#111111', accInk: '#FFFFFF', chip: '#FFFFFF', chipO: 1, navOn: '#F2F2F1', aiBg: '#111111', water: [[0, '#FFFFFF'], [1, '#EDEDED']], sh: 0.07, amb: '#111111', ambO: 0.12, ambC: '.·:+', ambD: 0.05 },
  dark: { name: 'Dark', plain: true, dark: true, base: '#0A0A0A', ink: '#F4F4F4', ink2: '#8C8C8C', glass: '#181818', glassO: 0.72, stroke: '#262626', strokeO: 1, hl: '#FFFFFF', hlO: 0.1, acc: '#F4F4F4', accInk: '#0A0A0A', chip: '#1A1A1A', chipO: 1, navOn: '#242424', aiBg: '#1C1C1C', water: [[0, '#2A2A2A'], [1, '#0A0A0A']], sh: 0.4, amb: '#FFFFFF', ambO: 0.14, ambC: '.·:+', ambD: 0.05 },
  lagoon: { name: 'Lagoon', water: [[0, '#B9F3F1'], [0.55, '#6FD6DF'], [1, '#33AFC9']], amb: '#FFFFFF', ambO: 0.42, ambC: '..::~', ambD: 0.07, isl: ['#A8EEE8', '#EED9A0', '#A3D67C', '#6EB85C'], gly: '#24502F', glyO: 0.5, islC: 't%;:$S', spr: { S: '#F49AAB', s: '#D9607E', f: '#F7B7C3', h: '#F7B7C3', O: '#FFA24C', W: '#FFFFFF', k: '#2B2B2B' }, ink: '#0E3A48', ink2: '#5C8B96', glass: '#FFFFFF', glassO: 0.42, stroke: '#FFFFFF', strokeO: 0.75, hl: '#3DDBC6', hlO: 0.4, acc: '#0E3A48', accInk: '#FFFFFF', chip: '#FFFFFF', chipO: 0.7 },
  deep: { name: 'Deep Sea', dark: true, water: [[0, '#0D3B5E'], [0.6, '#06223D'], [1, '#020B18']], amb: '#7CF5E6', ambO: 0.28, ambC: '.·:°', ambD: 0.06, isl: ['#0F3550', '#164B66', '#1F6A7A', '#2E8F8C'], gly: '#8FFFE9', glyO: 0.55, islC: '#*%+:', spr: { J: '#C9A2FF', j: '#F2E4FF', t: '#B98CFF', L: '#FFE27A', A: '#2A4E6E', e: '#9BFFF1' }, ink: '#E8FBFF', ink2: '#86B4C6', glass: '#0A2A44', glassO: 0.42, stroke: '#9BFFF1', strokeO: 0.22, hl: '#6FF7E0', hlO: 0.28, acc: '#6FF7E0', accInk: '#04182B', chip: '#0E3352', chipO: 0.7 },
  reef: { name: 'Coral Reef', water: [[0, '#7FE3F2'], [0.5, '#2BB3D4'], [1, '#0B6E98']], amb: '#FFFFFF', ambO: 0.35, ambC: '.o°:', ambD: 0.06, isl: ['#8FE0EC', '#FF9E80', '#FF6F61', '#FFC857'], gly: '#7A2E2E', glyO: 0.42, islC: '&%#@*', spr: { O: '#FF7A2F', W: '#FFFFFF', k: '#1C1C1C', Y: '#FFD23F', b: '#2C64D8', S: '#7DCB6B', s: '#3F8F4E', h: '#A9E08F', f: '#A9E08F' }, ink: '#0B3550', ink2: '#4C7A93', glass: '#FFFFFF', glassO: 0.48, stroke: '#FFFFFF', strokeO: 0.8, hl: '#FFC857', hlO: 0.5, acc: '#FF6F61', accInk: '#FFFFFF', chip: '#FFFFFF', chipO: 0.72 },
  winter: { name: 'Winter Tide', water: [[0, '#F6FBFE'], [0.55, '#D6ECF7'], [1, '#A9D2E8']], amb: '#6FA6C6', ambO: 0.4, ambC: '*.·+', ambD: 0.07, isl: ['#E4F3FA', '#FFFFFF', '#EAF5FB', '#CFE6F2'], gly: '#7AA6C0', glyO: 0.55, islC: '*+=-', spr: { G: '#7E8C99', g: '#B7C3CD', k: '#1E2A33', h: '#9AA8B4', P: '#22303B', W: '#FFFFFF', Y: '#FFB547' }, ink: '#1D3E55', ink2: '#6E90A6', glass: '#FFFFFF', glassO: 0.5, stroke: '#FFFFFF', strokeO: 0.9, hl: '#9FD3F0', hlO: 0.5, acc: '#1D3E55', accInk: '#FFFFFF', chip: '#FFFFFF', chipO: 0.75 },
  meadow: { name: 'Meadow', water: [[0, '#D9F3FF'], [0.38, '#CDEFC4'], [1, '#7EC46A']], amb: '#3E7D3A', ambO: 0.38, ambC: ",'/\\|", ambD: 0.09, isl: ['#A8DDF0', '#F3EBC4', '#FFE08A', '#F6B3C8'], gly: '#6B5A2E', glyO: 0.4, islC: '*o%;', spr: { W: '#FFFFFF', w: '#E9EEF2', k: '#33302C', R: '#E85D4A', Y: '#FFC93C', B: '#8C5A3C' }, ink: '#24432A', ink2: '#64836A', glass: '#FFFFFF', glassO: 0.48, stroke: '#FFFFFF', strokeO: 0.85, hl: '#C9F27A', hlO: 0.55, acc: '#24432A', accInk: '#FFFFFF', chip: '#FFFFFF', chipO: 0.72 },
  'lagoon-dark': { name: 'Lagoon', dark: true, water: [[0, '#0E3A44'], [0.55, '#0A2A36'], [1, '#06161F']], amb: '#7FE3DA', ambO: 0.25, ambC: '..::~', ambD: 0.07, isl: ['#1D4A4E', '#5A5038', '#2F5A2E', '#244A22'], gly: '#9FE8C0', glyO: 0.35, islC: 't%;:$S', spr: { S: '#C97A8A', s: '#9A4A5E', f: '#C98E9A', h: '#C98E9A', O: '#E0883C', W: '#DDE8EA', k: '#0A0A0A' }, ink: '#E3FAF8', ink2: '#7FB3B8', glass: '#0B2A33', glassO: 0.5, stroke: '#9BFFF1', strokeO: 0.18, hl: '#3DDBC6', hlO: 0.3, acc: '#7FE3DA', accInk: '#06222A', chip: '#0E3540', chipO: 0.7 },
  'deep-light': { name: 'Deep Sea', water: [[0, '#BFE6F5'], [0.6, '#7FC2DE'], [1, '#3A8DB5']], amb: '#FFFFFF', ambO: 0.4, ambC: '.·:°', ambD: 0.06, isl: ['#9AD3E6', '#7FC6D9', '#5FB3C4', '#3E9AA8'], gly: '#0E4A5A', glyO: 0.45, islC: '#*%+:', spr: { J: '#B98CFF', j: '#F2E4FF', t: '#9A6FE0', L: '#FFD23F', A: '#2A4E6E', e: '#E8FFFB' }, ink: '#082A40', ink2: '#4A7A92', glass: '#FFFFFF', glassO: 0.45, stroke: '#FFFFFF', strokeO: 0.8, hl: '#6FF7E0', hlO: 0.5, acc: '#082A40', accInk: '#FFFFFF', chip: '#FFFFFF', chipO: 0.72 },
  'reef-dark': { name: 'Coral Reef', dark: true, water: [[0, '#0B3A52'], [0.5, '#082A40'], [1, '#041826']], amb: '#7FE3F2', ambO: 0.25, ambC: '.o°:', ambD: 0.06, isl: ['#174A5A', '#6A3A30', '#7A2E2A', '#6A5426'], gly: '#FFC8A0', glyO: 0.35, islC: '&%#@*', spr: { O: '#E86A28', W: '#E6EEF2', k: '#0A0A0A', Y: '#E8C03A', b: '#3A74E0', S: '#6AB85C', s: '#3A7A46', h: '#8FC878', f: '#8FC878' }, ink: '#E6F7FF', ink2: '#8AB4C9', glass: '#082636', glassO: 0.5, stroke: '#7FE3F2', strokeO: 0.2, hl: '#FFC857', hlO: 0.3, acc: '#FF8A7E', accInk: '#1A0806', chip: '#0C3044', chipO: 0.7 },
  'winter-dark': { name: 'Winter Tide', dark: true, water: [[0, '#1C2B3A'], [0.55, '#132130'], [1, '#0A1520']], amb: '#BFE3F7', ambO: 0.3, ambC: '*.·+', ambD: 0.08, isl: ['#2A3B4C', '#3A4C5E', '#304252', '#22303E'], gly: '#9FC3DA', glyO: 0.4, islC: '*+=-', spr: { G: '#8E9CA9', g: '#C7D3DD', k: '#0A0F14', h: '#AAB8C4', P: '#0E161C', W: '#F2F6F8', Y: '#FFB547' }, ink: '#EAF4FA', ink2: '#8EA9BC', glass: '#132232', glassO: 0.55, stroke: '#BFE3F7', strokeO: 0.16, hl: '#9FD3F0', hlO: 0.3, acc: '#CFE8F7', accInk: '#0E1C28', chip: '#18293A', chipO: 0.7 },
  'meadow-dark': { name: 'Meadow', dark: true, water: [[0, '#14243A'], [0.38, '#162E28'], [1, '#0E1E14']], amb: '#C9F27A', ambO: 0.3, ambC: ".·'*", ambD: 0.05, isl: ['#1E3A4A', '#3A3826', '#4A4420', '#4A2A38'], gly: '#A8C98A', glyO: 0.3, islC: '*o%;', spr: { W: '#E6EAE2', w: '#C9CFC6', k: '#0A0A08', R: '#C84A3A', Y: '#F2C23C', B: '#7A4E34' }, ink: '#EEF6E6', ink2: '#8FA88F', glass: '#14261A', glassO: 0.55, stroke: '#C9F27A', strokeO: 0.14, hl: '#C9F27A', hlO: 0.3, acc: '#C9F27A', accInk: '#16240E', chip: '#1A2E20', chipO: 0.7 },
};
export const WATER_ICON: Record<string, string> = { lagoon: 'waves', deep: 'moon', reef: 'fish', winter: 'snow', meadow: 'sprout' };

const rgba = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${+a.toFixed(3)})`;
};
// CSS variables for every theme, emitted once into <style>.
export function themeCSS() {
  return (Object.keys(THEMES) as ThemeKey[]).map((k) => {
    const T = THEMES[k];
    const water = `linear-gradient(180deg, ${T.water.map(([p, c]) => `${c} ${p * 100}%`).join(', ')})`;
    const v: Record<string, string> = {
      '--ink': T.ink, '--ink2': T.ink2, '--acc': T.acc, '--acc-ink': T.accInk,
      '--glass': rgba(T.glass, T.glassO * 0.55), '--card': rgba(T.glass, Math.min(0.94, T.glassO + 0.3)), '--card2': rgba(T.glass, Math.min(0.94, T.glassO + 0.5)),
      '--side': rgba(T.glass, T.glassO), '--stroke': rgba(T.stroke, T.strokeO), '--chip': rgba(T.chip, T.chipO),
      '--nav-on': T.navOn || rgba(T.chip, Math.min(1, T.chipO + 0.2)), '--hl': rgba(T.hl, T.hlO), '--ai': rgba(T.aiBg || (T.dark ? '#0B2033' : '#111111'), 0.94),
      '--soft': rgba(T.ink, T.dark ? 0.08 : 0.05), '--line': rgba(T.ink, 0.1), '--water': water, '--base': T.base || T.water[0][1],
      '--sh': String(T.plain ? T.sh ?? 0.1 : 0.12), '--glow': T.dark ? '0' : '1',
    };
    return `[data-theme="${k}"]{${Object.entries(v).map(([a, b]) => `${a}:${b}`).join(';')};color-scheme:${T.dark ? 'dark' : 'light'}}`;
  }).join('\n');
}
