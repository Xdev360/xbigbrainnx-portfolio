// Live ASCII sea behind the glass. Port of the Figma "bg" builder: islands from noise,
// ambient glyphs that shimmer, pixel creatures that drift. Plain themes get a flat colour.
import { THEMES, type ThemeKey } from '../data/site';

const SPRITES: Record<string, string[]> = {
  turtle: ['.f....f.', '..SSSS..', '.SsSSsS.', '.SSsSSSh', '.SsSSsS.', '..SSSS..', '.f....f.'],
  turtleL: ['.f....f.', '..SSSS..', '.SsSSsS.', 'hSSSsSS.', '.SsSSsS.', '..SSSS..', '.f....f.'],
  fish: ['.OWO.', 'OOWOOO', '.OWO.'],
  jelly: ['.JJJJ.', 'JjJJjJ', 'JJJJJJ', '.t.t.t', 't.t.t.', '.t..t.'],
  angler: ['....L', '...e.', '.AAA.', 'AAeAA', '.AAA.'],
  clown: ['.OWOWO.', 'OOWOWOOk', '.OWOWO.'],
  yellow: ['.YY.', 'YYYYk', '.YY.'],
  seal: ['..GGGGG..', '.GgGGGGGh', 'GG.....G.'],
  penguin: ['.PP.', 'PWWP', 'PWWP', '.YY.'],
  sheep: ['wWWW.', 'WWWWk', 'WWWW.', 'k..k.'],
  hen: ['.R..', 'WWWY', 'WWW.', '.Y..'],
  bee: ['YkY', '.Y.'],
};
const ISL = [{ cx: 4, cy: 50, r: 9, sx: 1.4 }, { cx: 88, cy: 2, r: 7, sx: 1.3 }, { cx: 91, cy: 32, r: 5, sx: 0.7 }, { cx: 22, cy: 60, r: 4 }, { cx: 66, cy: 58, r: 3 }];
const CRE: Record<string, { s: string; x: number; y: number }[]> = {
  lagoon: [{ s: 'turtle', x: 44, y: 40 }, { s: 'turtleL', x: 74, y: 16 }, { s: 'fish', x: 58, y: 50 }, { s: 'fish', x: 30, y: 22 }],
  deep: [{ s: 'jelly', x: 46, y: 36 }, { s: 'jelly', x: 76, y: 14 }, { s: 'angler', x: 62, y: 48 }, { s: 'jelly', x: 30, y: 20 }],
  reef: [{ s: 'clown', x: 46, y: 42 }, { s: 'turtle', x: 74, y: 16 }, { s: 'yellow', x: 60, y: 50 }, { s: 'yellow', x: 31, y: 22 }, { s: 'clown', x: 84, y: 34 }],
  winter: [{ s: 'seal', x: 44, y: 42 }, { s: 'penguin', x: 78, y: 12 }, { s: 'penguin', x: 81, y: 13 }, { s: 'fish', x: 60, y: 50 }],
  meadow: [{ s: 'sheep', x: 44, y: 44 }, { s: 'sheep', x: 52, y: 47 }, { s: 'hen', x: 74, y: 18 }, { s: 'bee', x: 62, y: 30 }, { s: 'bee', x: 33, y: 20 }],
};
const mkR = (s: number) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const mkNoise = (seed: number) => { const R = mkR(seed), P: number[] = []; for (let i = 0; i < 512; i++) P.push(R()); const h = (x: number, y: number) => P[(x * 73856093 ^ y * 19349663) & 511]; const sm = (t: number) => t * t * (3 - 2 * t);
  return (x: number, y: number) => { const xi = Math.floor(x), yi = Math.floor(y), xf = sm(x - xi), yf = sm(y - yi); const a = h(xi, yi), b = h(xi + 1, yi), c = h(xi, yi + 1), d = h(xi + 1, yi + 1); return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf; }; };

let raf = 0, stop = () => {}, cur = '', curCanvas: HTMLCanvasElement | null = null;
export function startBg(canvas: HTMLCanvasElement, key: ThemeKey) {
  if (cur === key && curCanvas === canvas) return;
  cur = key; curCanvas = canvas;
  stop();
  const T = THEMES[key] as any;
  const ctx = canvas.getContext('2d')!;
  if (T.plain) { ctx.clearRect(0, 0, canvas.width, canvas.height); return; }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W = 0, H = 0, cols = 0, rows = 0, cell = 16, grid: Int8Array, amb: { x: number; y: number; ch: string; ph: number }[] = [], isl: { x: number; y: number; ch: string }[] = [];
  const dpr = Math.min(2, devicePixelRatio || 1);
  function build() {
    W = innerWidth; H = innerHeight; cell = W < 700 ? 14 : 16;
    canvas.width = W * dpr; canvas.height = H * dpr;
    cols = Math.ceil(W / cell); rows = Math.ceil(H / cell);
    const R = mkR(21), N = mkNoise(21); grid = new Int8Array(cols * rows).fill(-1);
    const sx = cols / 90, sy = rows / 57;
    for (const I0 of ISL) { const I = { cx: I0.cx * sx, cy: I0.cy * sy, r: I0.r * Math.min(sx, sy), s: I0.sx || 1 };
      for (let y = Math.max(0, I.cy - I.r - 3 | 0); y < Math.min(rows, I.cy + I.r + 3); y++) for (let x = Math.max(0, I.cx - I.r * 1.6 - 3 | 0); x < Math.min(cols, I.cx + I.r * 1.6 + 3); x++) {
        const dx = (x - I.cx) / I.s, dy = y - I.cy; const d = Math.sqrt(dx * dx + dy * dy) / I.r + (N(x * .22, y * .22) - .5) * .75;
        const L = d < .5 ? 3 : d < .72 ? 2 : d < .9 ? 1 : d < 1.04 ? 0 : -1; if (L > grid[y * cols + x]) grid[y * cols + x] = L; } }
    amb = []; isl = [];
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { const L = grid[y * cols + x];
      if (L >= 0) { if (L > 0 && R() < .85) isl.push({ x, y, ch: T.islC[R() * T.islC.length | 0] }); }
      else if (R() < T.ambD) amb.push({ x, y, ch: T.ambC[R() * T.ambC.length | 0], ph: R() * 6.28 }); }
  }
  const rgba = (hex: string, a: number) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; };
  function draw(t: number) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    const g = ctx.createRadialGradient(W * .5, -H * .1, 0, W * .5, -H * .1, W * .6); g.addColorStop(0, `rgba(255,255,255,${key === 'deep' ? .06 : .3})`); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.font = `400 ${cell * .78}px "Geist Mono", ui-monospace, monospace`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const a of amb) { const o = T.ambO * (.55 + .45 * Math.sin(t / 900 + a.ph + a.x * .15)); ctx.fillStyle = rgba(T.amb, o); ctx.fillText(a.ch, a.x * cell + cell / 2, a.y * cell + cell / 2 + Math.sin(t / 1400 + a.x * .3) * 1.5); }
    for (let L = 0; L < 4; L++) { ctx.fillStyle = T.isl[L]; for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) if (grid[y * cols + x] === L) ctx.fillRect(x * cell + 1, y * cell + 1, cell - 2, cell - 2); }
    ctx.fillStyle = rgba(T.gly, T.glyO); for (const i of isl) ctx.fillText(i.ch, i.x * cell + cell / 2, i.y * cell + cell / 2);
    const sx = cols / 90, sy = rows / 57;
    (CRE[key] || []).forEach((c, k) => { const sp = SPRITES[c.s]; const drift = reduce ? 0 : Math.round(Math.sin(t / 3000 + k * 1.7) * 3); const bob = reduce ? 0 : Math.round(Math.sin(t / 1800 + k) * .6);
      sp.forEach((row, dy) => [...row].forEach((ch, dx) => { if (ch === '.') return; const col = T.spr[ch]; if (!col) return; ctx.fillStyle = col;
        ctx.fillRect((Math.round(c.x * sx) + dx + drift) * cell + .5, (Math.round(c.y * sy) + dy + bob) * cell + .5, cell - 1, cell - 1); })); });
  }
  build();
  let last = 0;
  const loop = (t: number) => { if (t - last > 66) { draw(t); last = t; } raf = requestAnimationFrame(loop); };
  if (reduce) draw(0); else raf = requestAnimationFrame(loop);
  const onR = () => { build(); draw(performance.now()); };
  addEventListener('resize', onR);
  const vis = () => { if (document.hidden) cancelAnimationFrame(raf); else if (!reduce) raf = requestAnimationFrame(loop); };
  document.addEventListener('visibilitychange', vis);
  stop = () => { cancelAnimationFrame(raf); removeEventListener('resize', onR); document.removeEventListener('visibilitychange', vis); };
}
