// Detailed ASCII prints. Same generator renders the Figma designs and the site.
// Each print returns { cols, rows, bg, rows: [[char, colour], ...][] }.
const W = 64, H = 36;
function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; }; }
function grid(bg) { return Array.from({ length: H }, () => Array.from({ length: W }, () => [' ', bg])); }
const put = (g, x, y, ch, c) => { if (x >= 0 && y >= 0 && x < W && y < H) g[y][x] = [ch, c]; };
const mix = (a, b, t) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const RAMP = ' .,:;-=+*#%@';
const ramp = (t) => RAMP[Math.max(0, Math.min(RAMP.length - 1, Math.round(t * (RAMP.length - 1))))];

function lagos() {
  const R = rng(3007), bg = '#090C18', g = grid(bg);
  // sky: faint gradient haze near horizon, stars above
  for (let y = 0; y < 22; y++) for (let x = 0; x < W; x++) {
    const v = y / 22; const r = R();
    if (v > .62 && r < (v - .62) * .9) put(g, x, y, r < .1 ? ':' : '.', mix('#1A2240', '#3B3A5E', v));
    else if (r < .035) put(g, x, y, r < .008 ? '*' : r < .015 ? '+' : '.', r < .008 ? '#FFF6D8' : mix('#8C93B8', '#C9CDE6', R()));
  }
  // moon with halo and shadowed crescent
  const mx = 50, my = 6;
  for (let y = 0; y < 14; y++) for (let x = 36; x < 64; x++) {
    const d = Math.hypot((x - mx) * .52, y - my);
    if (d < 3.3) { const crater = Math.hypot((x - mx + 1.5) * .52, y - my + .6) < .9 || Math.hypot((x - mx - 2) * .52, y - my - 1.2) < .7; const rim = (x - mx) * .52 > 1.6;
      put(g, x, y, crater ? 'o' : rim ? '%' : '@', crater ? '#BFB28C' : rim ? '#D9CCA2' : '#FFF4D6'); }
    else if (d < 4.4) put(g, x, y, R() < .5 ? ':' : '.', '#6E6A5C');
    else if (d < 6 && R() < .35) put(g, x, y, '.', '#3A3A4C');
  }
  // skyline: three depths, back to front
  const layers = [{ base: 22, min: 4, max: 9, w: [3, 6], c: '#1A2034', win: .15 }, { base: 23, min: 5, max: 13, w: [3, 7], c: '#262E48', win: .38 }, { base: 24, min: 3, max: 16, w: [3, 6], c: '#323B5A', win: .55 }];
  for (const L of layers) { let x = 0; while (x < W) { const bw = L.w[0] + Math.floor(R() * (L.w[1] - L.w[0])); const bh = L.min + Math.floor(R() * (L.max - L.min)); const top = L.base - bh;
    const tower = bh > L.max - 3 && R() < .6;
    for (let yy = top; yy < L.base; yy++) for (let xx = x; xx < Math.min(W, x + bw); xx++) {
      const edge = xx === x; const roof = yy === top;
      let ch = roof ? '_' : edge ? '|' : ((xx + yy) % 2 ? '#' : '='), col = L.c;
      if (!roof && !edge && (yy - top) % 2 === 1 && R() < L.win) { ch = R() < .3 ? '=' : ':'; col = R() < .15 ? '#FFE6A3' : mix('#E9B44C', '#F7D27A', R()); }
      if (!edge && xx === x + bw - 1 && !roof) col = mix(L.c, bg, .35); // right side in shadow
      put(g, xx, yy, ch, col); }
    if (tower) { const ax = x + Math.floor(bw / 2); for (let yy = top - 3; yy < top; yy++) put(g, ax, yy, '|', L.c); put(g, ax, top - 4, 'o', '#FF5A4F'); }
    x += bw + (R() < .3 ? 1 : 0); } }
  // Third Mainland Bridge: deck, rails, pillars, car lights
  const by = 26;
  for (let x = 0; x < W; x++) { put(g, x, by - 1, x % 2 ? '-' : '=', '#5A6488'); put(g, x, by, '=', '#7B86AD'); if (x % 7 === 3) { put(g, x, by + 1, '|', '#4A5478'); put(g, x, by + 2, '|', '#3A4466'); } }
  for (let i = 0; i < 9; i++) { const x = Math.floor(R() * W); put(g, x, by - 1, '-', i % 2 ? '#FF6B5E' : '#FFF1C4'); }
  // lagoon with broken reflections
  for (let y = by + 1; y < H; y++) for (let x = 0; x < W; x++) {
    if (g[y][x][0] !== ' ') continue; const above = g[2 * by - y - 2] && g[2 * by - y - 2][x]; const v = (y - by) / (H - by);
    const lit = above && /[:=]/.test(above[0]) && R() < .7;
    if (lit) put(g, x, y, R() < .5 ? '~' : '-', mix('#C79A3C', '#3A3424', v));
    else if (R() < .55 - v * .2) put(g, x, y, R() < .5 ? '~' : '-', mix('#2A3556', '#141A30', v));
  }
  // a canoe on the water
  const cx = 14, cy = 31; '\\____/'.split('').forEach((c, i) => put(g, cx + i, cy, c, '#B07A4A')); put(g, cx + 3, cy - 1, 'i', '#E9B44C');
  return { bg, g };
}

function tide() {
  const R = rng(1209), bg = '#F4EFE4', g = grid(bg);
  // morning sky with a low pale sun and gulls
  for (let y = 0; y < 12; y++) for (let x = 0; x < W; x++) { if (R() < .05) put(g, x, y, '.', mix('#C9C2B2', '#E4DCCB', R())); }
  for (let y = 3; y < 12; y++) for (let x = 0; x < W; x++) { const d = Math.hypot((x - 44) * .52, y - 10.5); if (d < 3.4) put(g, x, y, d < 2.3 ? '@' : d < 2.9 ? '%' : '*', d < 2.3 ? '#F2A65B' : d < 2.9 ? '#F5B979' : '#F7CC98'); else if (d < 5.2 && R() < .4) put(g, x, y, R() < .5 ? '.' : ':', '#EBCB9F'); }
  [[12, 4], [17, 3], [22, 5]].forEach(([x, y]) => { put(g, x, y, 'v', '#5E6B7A'); });
  // sea bands, darker and denser further out, foam lines
  for (let y = 12; y < 24; y++) for (let x = 0; x < W; x++) {
    const v = (y - 12) / 12; const w = Math.sin(x * .42 + y * 2.1) + Math.sin(x * .13 - y * .9) * .6;
    const col = mix('#1B4F78', '#8CC0DB', v);
    if (w > 1.25) put(g, x, y, '^', '#FFFFFF');
    else if (w > .55) put(g, x, y, '~', mix(col, '#FFFFFF', .25));
    else if (w > -.2) put(g, x, y, '-', col);
    else if (w > -.9) put(g, x, y, R() < .5 ? '_' : '-', mix(col, '#0E3550', .35));
    else put(g, x, y, '.', mix(col, '#0E3550', .5));
  }
  // shoreline foam and wet sand reflection
  for (let x = 0; x < W; x++) { const s = 24 + Math.round(Math.sin(x * .18) * 1.2); put(g, x, s, '~', '#FFFFFF'); put(g, x, s + 1, R() < .6 ? '-' : '.', '#B9D3DF');
    for (let y = s + 2; y < H; y++) { const v = (y - s) / (H - s); if (R() < .5 - v * .25) put(g, x, y, R() < .3 ? '_' : R() < .5 ? ',' : '.', mix('#C9B48E', '#A88B5E', v)); } }
  // canoe with its shadow, a starfish, footprints
  '\\______/'.split('').forEach((c, i) => put(g, 30 + i, 20, c, '#7A4B2A')); '~~~~~~'.split('').forEach((c, i) => put(g, 31 + i, 21, c, '#2E6E96'));
  put(g, 51, 31, '*', '#E9805B'); [[10, 33], [12, 32], [14, 33], [16, 32], [18, 33]].forEach(([x, y]) => put(g, x, y, 'o', '#9C8462'));
  return { bg, g };
}

function harmattan() {
  const R = rng(4421), bg = '#E8622A', g = grid(bg);
  // dusty sky: haze gets heavier near the ground
  for (let y = 0; y < 26; y++) for (let x = 0; x < W; x++) { const v = y / 26; if (R() < .12 + v * .35) put(g, x, y, R() < .7 ? '.' : ':', mix('#F59A5E', '#FFD3A6', v * R())); }
  // sun: hot core, layered rings, soft corona
  const sx = 32, sy = 13;
  for (let y = 0; y < 26; y++) for (let x = 0; x < W; x++) { const d = Math.hypot((x - sx) * .5, y - sy);
    if (d < 4.5) put(g, x, y, d < 2.2 ? '@' : d < 3.4 ? '%' : '#', d < 2.2 ? '#FFF6E0' : d < 3.4 ? '#FFE2B0' : '#FFC98A');
    else if (d < 6.2) put(g, x, y, R() < .6 ? '*' : '+', '#FFB878');
    else if (d < 8.5 && R() < .55) put(g, x, y, R() < .5 ? '+' : ':', mix('#FFAA6E', '#F7834A', (d - 6.2) / 2.3)); }
  // rooftops and palms in silhouette, with a lighter rim facing the sun
  const ground = 27;
  let hx = 0; while (hx < W) { const hw = 6 + Math.floor(R() * 5), hh = 3 + Math.floor(R() * 4), top = ground - hh;
    for (let i = 0; i < hw; i++) { const x = hx + i; const peak = Math.min(i, hw - 1 - i); put(g, x, top - Math.min(2, peak), i < hw / 2 ? '/' : '\\', '#8A3416');
      for (let y = top - Math.min(2, peak) + 1; y < H; y++) { const win = y > top + 1 && y < ground - 1 && i % 3 === 1 && (y - top) % 2 === 0; put(g, x, y, win ? ':' : (x + y) % 3 ? '#' : '=', win ? '#F7B27A' : mix('#6A2410', '#2E0E05', (y - top) / 12)); } }
    hx += hw; }
  for (const [px, ph] of [[9, 12], [54, 14]]) { for (let k = 0; k < ph; k++) put(g, px + Math.round(Math.sin(k * .35) * .8), ground - 3 - k, k % 2 ? ')' : '(', '#3E1308');
    const ty = ground - 3 - ph; ['__   __', '  \\ /  ', '--=@=--', ' / | \\ ', '/  |  \\'].forEach((row, i) => row.split('').forEach((c, j) => c !== ' ' && put(g, px - 3 + j, ty - 2 + i, c, '#3E1308'))); }
  // dust drifting across the foreground
  for (let y = ground; y < H; y++) for (let x = 0; x < W; x++) if (R() < .08) put(g, x, y, '.', '#C9531F');
  return { bg, g };
}

const BOUT = 'M70.78 30.37C70.78 50.48 64.85 73.12 35.43 73.12C8.13 73.12 .09 50.48 .09 30.37C.09 26.92 -.75 24.66 2.63 21.48C2.21 18.1 3.48 11.96 8.13 11.33C9.4 7.94 12.79 3.07 20.2 3.92C22.53 .96 28.66 -2.01 35.43 1.8C36.7 .53 44.96 -2.22 50.25 3.71C55.54 2.65 60.62 6.46 62.31 11.11C65.91 11.96 68.45 16.62 67.81 21.48C69.72 22.54 71.2 26.99 70.78 30.37Z';
const BFOLD = [[8.13, 11.33, 8.13, 15.13, 10.89, 18.1, 14.7, 15.77], [20.2, 3.92, 19.36, 5.71, 19.2, 7.09, 19.14, 8.79], [50.25, 3.71, 47.29, 5.61, 46.86, 8.79, 44.75, 9.42], [19.14, 8.79, 22.02, 10.01, 22.39, 10.88, 22.53, 13.44], [44.75, 9.42, 43.55, 11.06, 42.86, 11.87, 41.36, 12.81], [54.91, 14.29, 58.23, 15, 59.02, 16.25, 59.56, 19.16]];
function bez(p0, p1, p2, p3, t) { const u = 1 - t; return u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3; }
function outlinePoly() { const nums = BOUT.match(/-?\d*\.?\d+/g).map(Number); const pts = []; let i = 2, x = nums[0], y = nums[1];
  while (i + 5 < nums.length) { const [a, b, c, d, e, f] = nums.slice(i, i + 6); for (let k = 1; k <= 12; k++) { const t = k / 12; pts.push([bez(x, a, c, e, t), bez(y, b, d, f, t)]); } x = e; y = f; i += 6; } return pts; }
function inPoly(P, x, y) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; }
function brainz() {
  const R = rng(777), bg = '#F6EDE6', g = grid(bg), P = outlinePoly();
  const ox = 9, oy = 4, sx = 1.6, sy = 1.6 / .52; // svg units per cell
  const toSvg = (x, y) => [(x - ox) * sx, (y - oy) * sy];
  const ins = (x, y) => { const [u, v] = toSvg(x + .5, y + .5); return inPoly(P, u, v); };
  // ground shadow
  for (let x = 0; x < W; x++) for (let y = 26; y < 31; y++) { const d = Math.hypot((x - 32) / 20, (y - 28) / 1.6); if (d < 1 && R() < .95 - d * .5) put(g, x, y, d < .55 ? ':' : '.', mix('#B89A92', '#E6D6CE', d)); }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!ins(x, y)) continue;
    const edge = !ins(x - 1, y) || !ins(x + 1, y) || !ins(x, y - 1) || !ins(x, y + 1);
    const [u, v] = toSvg(x + .5, y + .5); const light = Math.max(0, Math.min(1, 1.05 - (u / 71) * .35 - (v / 73) * .5 + (R() - .5) * .1));
    if (edge) put(g, x, y, '@', '#2A0E12'); else put(g, x, y, ramp(.45 + (1 - light) * .5), mix('#A3202F', '#F2707F', light));
  }
  // folds
  for (const f of BFOLD) for (let k = 0; k <= 10; k++) { const t = k / 10; const u = bez(f[0], f[2], f[4], f[6], t), v = bez(f[1], f[3], f[5], f[7], t); put(g, Math.floor(u / sx + ox), Math.floor(v / sy + oy), '~', '#4A0E18'); }
  // eyes, highlights, cheeks, smile
  for (const [ex, ey] of [[23.5, 37], [47.8, 37]]) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const [u, v] = toSvg(x + .5, y + .5); const d = Math.hypot((u - ex) / 6.4, (v - ey) / 6.6); if (d < 1) put(g, x, y, d > .8 ? '@' : '#', '#120707'); }
  for (const [hx, hy] of [[25.7, 35], [50, 35]]) { put(g, Math.floor(hx / sx + ox), Math.floor(hy / sy + oy), 'o', '#FFFFFF'); put(g, Math.floor(hx / sx + ox) - 1, Math.floor(hy / sy + oy), '.', '#FFFFFF'); }
  for (const [cx2, cy2] of [[14, 47], [57, 47]]) for (let k = -2; k <= 2; k++) put(g, Math.floor(cx2 / sx + ox) + k, Math.floor(cy2 / sy + oy), '=', '#FF7A92');
  for (let k = 0; k <= 12; k++) { const t = k / 12; const u = 28 + 15 * t, v = 52 + 12 * t * (1 - t) * 2; put(g, Math.floor(u / sx + ox), Math.floor(v / sy + oy), t < .3 ? '\\' : t > .7 ? '/' : '_', '#120707'); }
  return { bg, g };
}
export const PRINT_ART = { 'lagos-at-3am': lagos, 'low-tide': tide, 'harmattan-sun': harmattan, 'brainz-in-type': brainz };
export const PRINT_SIZE = { cols: W, rows: H };
// Runs of same-coloured characters per row, for compact rendering.
export function printRuns(slug) { const { bg, g } = PRINT_ART[slug](); return { bg, rows: g.map((row) => { const out = []; for (const [ch, c] of row) { const l = out[out.length - 1]; if (l && l[1] === c) l[0] += ch; else out.push([ch, c]); } return out; }) }; }
