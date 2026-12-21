// One place for links and facts used across the site. Keep every line true.
export const SITE = {
  name: 'Ibraheem Oladele',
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

export type ThemeKey = 'light' | 'dark' | 'lagoon' | 'deep' | 'reef' | 'winter' | 'meadow';
type Theme = {
  name: string; plain?: boolean; dark?: boolean; base?: string; ink: string; ink2: string; glass: string; glassO: number;
  stroke: string; strokeO: number; hl: string; hlO: number; acc: string; accInk: string; chip: string; chipO: number;
  navOn?: string; aiBg?: string; water: [number, string][]; sh?: number;
  amb?: string; ambO?: number; ambC?: string; ambD?: number; isl?: string[]; gly?: string; glyO?: number; islC?: string;
  spr?: Record<string, string>;
};
export const THEMES: Record<ThemeKey, Theme> = {
  light: { name: 'Light', plain: true, base: '#FFFFFF', ink: '#111111', ink2: '#7A7A7A', glass: '#FFFFFF', glassO: 0.74, stroke: '#E8E8E8', strokeO: 1, hl: '#111111', hlO: 0.07, acc: '#111111', accInk: '#FFFFFF', chip: '#FFFFFF', chipO: 1, navOn: '#F2F2F1', aiBg: '#111111', water: [[0, '#FFFFFF'], [1, '#EDEDED']], sh: 0.07 },
  dark: { name: 'Dark', plain: true, dark: true, base: '#0A0A0A', ink: '#F4F4F4', ink2: '#8C8C8C', glass: '#181818', glassO: 0.72, stroke: '#262626', strokeO: 1, hl: '#FFFFFF', hlO: 0.1, acc: '#F4F4F4', accInk: '#0A0A0A', chip: '#1A1A1A', chipO: 1, navOn: '#242424', aiBg: '#1C1C1C', water: [[0, '#2A2A2A'], [1, '#0A0A0A']], sh: 0.4 },
  lagoon: { name: 'Lagoon', water: [[0, '#B9F3F1'], [0.55, '#6FD6DF'], [1, '#33AFC9']], amb: '#FFFFFF', ambO: 0.42, ambC: '..::~', ambD: 0.07, isl: ['#A8EEE8', '#EED9A0', '#A3D67C', '#6EB85C'], gly: '#24502F', glyO: 0.5, islC: 't%;:$S', spr: { S: '#F49AAB', s: '#D9607E', f: '#F7B7C3', h: '#F7B7C3', O: '#FFA24C', W: '#FFFFFF', k: '#2B2B2B' }, ink: '#0E3A48', ink2: '#5C8B96', glass: '#FFFFFF', glassO: 0.42, stroke: '#FFFFFF', strokeO: 0.75, hl: '#3DDBC6', hlO: 0.4, acc: '#0E3A48', accInk: '#FFFFFF', chip: '#FFFFFF', chipO: 0.7 },
  deep: { name: 'Deep Sea', dark: true, water: [[0, '#0D3B5E'], [0.6, '#06223D'], [1, '#020B18']], amb: '#7CF5E6', ambO: 0.28, ambC: '.·:°', ambD: 0.06, isl: ['#0F3550', '#164B66', '#1F6A7A', '#2E8F8C'], gly: '#8FFFE9', glyO: 0.55, islC: '#*%+:', spr: { J: '#C9A2FF', j: '#F2E4FF', t: '#B98CFF', L: '#FFE27A', A: '#2A4E6E', e: '#9BFFF1' }, ink: '#E8FBFF', ink2: '#86B4C6', glass: '#0A2A44', glassO: 0.42, stroke: '#9BFFF1', strokeO: 0.22, hl: '#6FF7E0', hlO: 0.28, acc: '#6FF7E0', accInk: '#04182B', chip: '#0E3352', chipO: 0.7 },
  reef: { name: 'Coral Reef', water: [[0, '#7FE3F2'], [0.5, '#2BB3D4'], [1, '#0B6E98']], amb: '#FFFFFF', ambO: 0.35, ambC: '.o°:', ambD: 0.06, isl: ['#8FE0EC', '#FF9E80', '#FF6F61', '#FFC857'], gly: '#7A2E2E', glyO: 0.42, islC: '&%#@*', spr: { O: '#FF7A2F', W: '#FFFFFF', k: '#1C1C1C', Y: '#FFD23F', b: '#2C64D8', S: '#7DCB6B', s: '#3F8F4E', h: '#A9E08F', f: '#A9E08F' }, ink: '#0B3550', ink2: '#4C7A93', glass: '#FFFFFF', glassO: 0.48, stroke: '#FFFFFF', strokeO: 0.8, hl: '#FFC857', hlO: 0.5, acc: '#FF6F61', accInk: '#FFFFFF', chip: '#FFFFFF', chipO: 0.72 },
  winter: { name: 'Winter Tide', water: [[0, '#F6FBFE'], [0.55, '#D6ECF7'], [1, '#A9D2E8']], amb: '#6FA6C6', ambO: 0.4, ambC: '*.·+', ambD: 0.07, isl: ['#E4F3FA', '#FFFFFF', '#EAF5FB', '#CFE6F2'], gly: '#7AA6C0', glyO: 0.55, islC: '*+=-', spr: { G: '#7E8C99', g: '#B7C3CD', k: '#1E2A33', h: '#9AA8B4', P: '#22303B', W: '#FFFFFF', Y: '#FFB547' }, ink: '#1D3E55', ink2: '#6E90A6', glass: '#FFFFFF', glassO: 0.5, stroke: '#FFFFFF', strokeO: 0.9, hl: '#9FD3F0', hlO: 0.5, acc: '#1D3E55', accInk: '#FFFFFF', chip: '#FFFFFF', chipO: 0.75 },
  meadow: { name: 'Meadow', water: [[0, '#D9F3FF'], [0.38, '#CDEFC4'], [1, '#7EC46A']], amb: '#3E7D3A', ambO: 0.38, ambC: ",'/\\|", ambD: 0.09, isl: ['#A8DDF0', '#F3EBC4', '#FFE08A', '#F6B3C8'], gly: '#6B5A2E', glyO: 0.4, islC: '*o%;', spr: { W: '#FFFFFF', w: '#E9EEF2', k: '#33302C', R: '#E85D4A', Y: '#FFC93C', B: '#8C5A3C' }, ink: '#24432A', ink2: '#64836A', glass: '#FFFFFF', glassO: 0.48, stroke: '#FFFFFF', strokeO: 0.85, hl: '#C9F27A', hlO: 0.55, acc: '#24432A', accInk: '#FFFFFF', chip: '#FFFFFF', chipO: 0.72 },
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
