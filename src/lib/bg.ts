// Live ASCII sea behind the glass. Islands from noise (static layer), ambient glyphs carried
// by a slow current, and pixel creatures that glide across the screen at sub-pixel speed.
// Every theme has a light and a dark version; plain Light/Dark get a monochrome sea.
import { THEMES, splitKey, type ThemeKey } from '../data/site';

const SPRITES: Record<string, string[]> = {
  turtle: ['.f....f.', '..SSSS..', '.SsSSsS.', '.SSsSSSh', '.SsSSsS.', '..SSSS..', '.f....f.'],
  fish: ['..OWO.', 'O.OWOOO', '.OOWOOk', 'O.OWOOO', '..OWO.'],
  minnow: ['OWO.', 'OOOk', 'OWO.'],
  jelly: ['.JJJJ.', 'JjJJjJ', 'JJJJJJ', '.t.t.t', 't.t.t.', '.t..t.'],
  angler: ['....L.', '...e..', '.AAAA.', 'AAAAeA', '.AAAA.'],
  clown: ['.OWOWO.', 'OOWOWOOk', '.OWOWO.'],
  yellow: ['.YY.', 'YYYYk', '.YY.'],
  seal: ['..GGGGG..', '.GgGGGGGh', 'GG.....G.'],
  penguin: ['.PP.', 'PWWP', 'PWWP', '.YY.'],
  sheep: ['wWWW.', 'WWWWk', 'WWWW.', 'k..k.'],
  hen: ['.R..', 'WWWY', 'WWW.', '.Y..'],
  bee: ['YkY', '.Y.'],
};
// y in 0..57 grid units, v in cells per second (sign = direction), o = start phase 0..1
type Cr = { s: string; y: number; v: number; o: number; m?: 'float' | 'buzz' | 'walk' };
const CRE: Record<string, Cr[]> = {
  plain: [{ s: 'fish', y: 40, v: 1.1, o: .1 }, { s: 'turtle', y: 18, v: -.6, o: .5 }, { s: 'minnow', y: 30, v: 1.6, o: .7 }, { s: 'minnow', y: 32, v: 1.6, o: .74 }, { s: 'jelly', y: 0, v: .5, o: .3, m: 'float' }],
  lagoon: [{ s: 'turtle', y: 40, v: .7, o: .2 }, { s: 'turtle', y: 16, v: -.5, o: .6 }, { s: 'fish', y: 50, v: 1.3, o: .45 }, { s: 'minnow', y: 24, v: -1.8, o: .1 }, { s: 'minnow', y: 26, v: -1.8, o: .13 }],
  deep: [{ s: 'jelly', y: 0, v: .45, o: .25, m: 'float' }, { s: 'jelly', y: 0, v: .35, o: .7, m: 'float' }, { s: 'jelly', y: 0, v: .55, o: .5, m: 'float' }, { s: 'angler', y: 46, v: -.6, o: .4 }],
  reef: [{ s: 'clown', y: 42, v: 1.2, o: .3 }, { s: 'turtle', y: 16, v: -.55, o: .7 }, { s: 'yellow', y: 50, v: 1.7, o: .1 }, { s: 'yellow', y: 22, v: -1.5, o: .55 }, { s: 'clown', y: 32, v: -1, o: .85 }],
  winter: [{ s: 'seal', y: 42, v: .9, o: .2 }, { s: 'penguin', y: 12, v: .35, o: .6, m: 'walk' }, { s: 'penguin', y: 13, v: .35, o: .63, m: 'walk' }, { s: 'minnow', y: 50, v: -1.4, o: .4 }],
  meadow: [{ s: 'sheep', y: 44, v: .3, o: .3, m: 'walk' }, { s: 'sheep', y: 47, v: .3, o: .38, m: 'walk' }, { s: 'hen', y: 18, v: -.45, o: .7, m: 'walk' }, { s: 'bee', y: 30, v: 1.4, o: .2, m: 'buzz' }, { s: 'bee', y: 20, v: -1.2, o: .6, m: 'buzz' }],
};
const ISL = [{ cx: 4, cy: 50, r: 9, sx: 1.4 }, { cx: 88, cy: 2, r: 7, sx: 1.3 }, { cx: 91, cy: 32, r: 5, sx: 0.7 }, { cx: 22, cy: 60, r: 4 }, { cx: 66, cy: 58, r: 3 }];
const mkR = (s: number) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const mkNoise = (seed: number) => { const R = mkR(seed), P: number[] = []; for (let i = 0; i < 512; i++) P.push(R()); const h = (x: number, y: number) => P[(x * 73856093 ^ y * 19349663) & 511]; const sm = (t: number) => t * t * (3 - 2 * t);
  return (x: number, y: number) => { const xi = Math.floor(x), yi = Math.floor(y), xf = sm(x - xi), yf = sm(y - yi); const a = h(xi, yi), b = h(xi + 1, yi), c = h(xi, yi + 1), d = h(xi + 1, yi + 1); return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf; }; };
const rgba = (hex: string, a: number) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; };

let raf = 0, stop = () => {}, cur = '', curCanvas: HTMLCanvasElement | null = null;
export function startBg(canvas: HTMLCanvasElement, key: ThemeKey) {
  if (cur === key && curCanvas === canvas) return;
  cur = key; curCanvas = canvas;
  stop();
  const T = THEMES[key] as any;
  const world = splitKey(key).world;
  const plain = !!T.plain;
  const ctx = canvas.getContext('2d')!;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dpr = Math.min(2, devicePixelRatio || 1);
  // Monochrome palette for plain Light/Dark: every sprite letter becomes ink at low alpha.
  const mono = (ch: string) => rgba(T.ink, 'Wwjegk'.includes(ch) ? (T.dark ? .05 : .03) : (T.dark ? .09 : .05));
  const ambC = T.ambC || '.·:+', ambD = T.ambD || .05, ambO = T.ambO ?? .07, amb0 = T.amb || T.ink;
  let W = 0, H = 0, cols = 0, rows = 0, cell = 16;
  let amb: { x: number; y: number; ch: string; ph: number; sp: number }[] = [];
  const layer = document.createElement('canvas');
  function build() {
    W = innerWidth; H = innerHeight; cell = W < 700 ? 14 : 16;
    canvas.width = W * dpr; canvas.height = H * dpr;
    cols = Math.ceil(W / cell); rows = Math.ceil(H / cell);
    const R = mkR(21), N = mkNoise(21);
    amb = [];
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) if (R() < ambD) amb.push({ x: x * cell, y: y * cell, ch: ambC[R() * ambC.length | 0], ph: R() * 6.28, sp: 4 + R() * 6 });
    // Static island layer, drawn once per resize.
    layer.width = W * dpr; layer.height = H * dpr;
    const l = layer.getContext('2d')!; l.setTransform(dpr, 0, 0, dpr, 0, 0); l.clearRect(0, 0, W, H);
    if (plain) return;
    const grid = new Int8Array(cols * rows).fill(-1);
    const sx = cols / 90, sy = rows / 57;
    for (const I0 of ISL) { const I = { cx: I0.cx * sx, cy: I0.cy * sy, r: I0.r * Math.min(sx, sy), s: I0.sx || 1 };
      for (let y = Math.max(0, I.cy - I.r - 3 | 0); y < Math.min(rows, I.cy + I.r + 3); y++) for (let x = Math.max(0, I.cx - I.r * 1.6 - 3 | 0); x < Math.min(cols, I.cx + I.r * 1.6 + 3); x++) {
        const dx = (x - I.cx) / I.s, dy = y - I.cy; const d = Math.sqrt(dx * dx + dy * dy) / I.r + (N(x * .22, y * .22) - .5) * .75;
        const L = d < .5 ? 3 : d < .72 ? 2 : d < .9 ? 1 : d < 1.04 ? 0 : -1; if (L > grid[y * cols + x]) grid[y * cols + x] = L; } }
    for (let L = 0; L < 4; L++) { l.fillStyle = T.isl[L]; for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) if (grid[y * cols + x] === L) l.fillRect(x * cell + 1, y * cell + 1, cell - 2, cell - 2); }
    l.font = `400 ${cell * .78}px "Geist Mono", ui-monospace, monospace`; l.textAlign = 'center'; l.textBaseline = 'middle'; l.fillStyle = rgba(T.gly, T.glyO);
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) if (grid[y * cols + x] > 0 && R() < .85) l.fillText(T.islC[R() * T.islC.length | 0], x * cell + cell / 2, y * cell + cell / 2);
  }
  function sprite(c: Cr, k: number, t: number) {
    const sp = SPRITES[c.s], w = Math.max(...sp.map((r) => r.length)), h = sp.length, s = t / 1000;
    let px: number, py: number, flip = c.v < 0;
    if (c.m === 'float') {
      // Jellies rise slowly, pulsing, and wrap from bottom to top.
      const span = rows + h * 2; const yy = (((c.o * span - c.v * s) % span) + span) % span - h;
      px = (cols * (.2 + .6 * ((k * .37 + c.o) % 1)) + Math.sin(s * .4 + k) * 2) * cell;
      py = (yy + Math.sin(s * 2.4 + k) * .25) * cell; flip = false;
    } else {
      const span = cols + w * 2 + 6; const xx = (((c.o * span + c.v * s) % span) + span) % span - w - 3;
      px = xx * cell;
      const bob = c.m === 'buzz' ? Math.sin(s * 5 + k) * 1.4 + Math.sin(s * 1.3 + k) * 2 : c.m === 'walk' ? Math.abs(Math.sin(s * 3 + k)) * -.25 : Math.sin(s * 1.1 + k * 1.7) * .9;
      py = (c.y * rows / 57 + bob) * cell;
    }
    const pulse = c.m === 'float' ? 1 + Math.sin(s * 2.4 + k) * .06 : 1;
    for (let dy = 0; dy < h; dy++) { const row = sp[dy];
      // Tail sway: rows away from the middle shift a little, so the body reads as swimming.
      const sway = c.m ? 0 : Math.sin(s * 6 + k + dy) * .12 * Math.abs(dy - (h - 1) / 2);
      for (let dx = 0; dx < row.length; dx++) { const ch = row[flip ? row.length - 1 - dx : dx]; if (!ch || ch === '.') continue;
        const col = plain ? mono(ch) : T.spr?.[ch]; if (!col) continue; ctx.fillStyle = col;
        const tail = flip ? dx > w * .6 : dx < w * .4;
        ctx.fillRect(px + (dx + (tail ? sway : 0)) * cell * pulse + .5, py + dy * cell + .5, cell * pulse - 1, cell - 1); } }
  }
  function draw(t: number) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    if (!plain) { const g = ctx.createRadialGradient(W * .5, -H * .1, 0, W * .5, -H * .1, W * .6); g.addColorStop(0, `rgba(255,255,255,${T.dark ? .06 : .3})`); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
    ctx.font = `400 ${cell * .78}px "Geist Mono", ui-monospace, monospace`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const s = t / 1000;
    // Ambient glyphs ride a slow current to the right and wrap.
    for (const a of amb) { const o = ambO * (.55 + .45 * Math.sin(s * 1.1 + a.ph)); ctx.fillStyle = rgba(amb0, o);
      const x = ((a.x + s * a.sp) % (W + cell)) + cell / 2 - cell / 2, y = a.y + cell / 2 + Math.sin(s * .7 + a.x * .02) * 2.5;
      ctx.fillText(a.ch, x, y); }
    (plain && W < 1024 ? [] : CRE[plain ? 'plain' : world] || []).forEach((c, k) => sprite(c, k, t));
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(layer, 0, 0);
  }
  build();
  const loop = (t: number) => { draw(t); raf = requestAnimationFrame(loop); };
  if (reduce) draw(0); else raf = requestAnimationFrame(loop);
  const onR = () => { build(); draw(performance.now()); };
  addEventListener('resize', onR);
  const vis = () => { cancelAnimationFrame(raf); if (!document.hidden && !reduce) raf = requestAnimationFrame(loop); };
  document.addEventListener('visibilitychange', vis);
  stop = () => { cancelAnimationFrame(raf); removeEventListener('resize', onR); document.removeEventListener('visibilitychange', vis); };
}
