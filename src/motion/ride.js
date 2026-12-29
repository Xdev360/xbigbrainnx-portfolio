// The ride between classic and fun. The danfo in the switch does the changeover itself.
//   classic to fun: it drives in as a line drawing, knocks the page off the screen and parks. Fun mode then paints it.
//   fun to classic: the painted danfo drives through and drops the classic page back into place.
// The two pages are separate documents, so a small note in sessionStorage tells the next page how to begin.
import INK from '../danfo/ink.json'; import PART from './ride-parts.js';
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, rnd = (a, b) => a + Math.random() * (b - a), wait = (ms) => new Promise((r) => setTimeout(r, ms));
export const still = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
export const note = { set(o) { try { sessionStorage.setItem('ride', JSON.stringify({ ...o, t: Date.now() })); } catch {} }, take(to) { try { const v = JSON.parse(sessionStorage.getItem('ride')); if (!v || v.to !== to || Date.now() - v.t > 20000) return null; sessionStorage.removeItem('ride'); return v; } catch { return null; } } };

/* ---------------------------------------------------------------- the same camera as fun mode, without the 3D engine */
const D2 = Math.PI / 180, TAN = Math.tan(12 * D2), YA = 34 * D2, PI = 8.5 * D2, FW = [-Math.sin(YA) * Math.cos(PI), -Math.sin(PI), -Math.cos(YA) * Math.cos(PI)], L0 = Math.hypot(FW[0], FW[2]), RT = [-FW[2] / L0, 0, FW[0] / L0], UP = [RT[1] * FW[2] - RT[2] * FW[1], RT[2] * FW[0] - RT[0] * FW[2], RT[0] * FW[1] - RT[1] * FW[0]];
let W = 0, H = 0, V = null;
function view() { W = innerWidth; H = innerHeight; if (W < 860) { const s = Math.min(1.16 * W, .64 * H), hu = 6.25; V = { d: hu * (H / Math.min(s, W * 1.13)) / (2 * TAN), x: -.42, y: 2.66, cx: .53 * W, cy: 68 + s * .5 }; } else V = { d: Math.max(6.02, 5.5 * H / (W * .5)) / (2 * TAN), x: -.36, y: 2.55, cx: .5 * W, cy: .5 * H }; V.f = H / 2 / TAN; }
const P = [0, 0, 1]; function pj(x, y, z) { x -= V.x; y -= V.y; const k = V.f / Math.max(1.5, V.d + x * FW[0] + y * FW[1] + z * FW[2]); P[0] = V.cx + (x * RT[0] + z * RT[2]) * k; P[1] = V.cy - (x * UP[0] + y * UP[1] + z * UP[2]) * k; P[2] = k; return P; }

/* ---------------------------------------------------------------- the danfo as lines */
const HUB = { a: -1, b: 1.1 }; let LN = null;
function lines() { return (LN ||= INK.map((a, j) => { const n = (a.length - 3) / 3, p = new Float32Array(n * 3), c = PART[j]; let x = 0, y = 0, z = 0; for (let i = 0; i < n; i++) { p[i * 3] = (x += a[3 + i * 3]) / 250; p[i * 3 + 1] = (y += a[4 + i * 3]) / 250; p[i * 3 + 2] = (z += a[5 + i * 3]) / 250; } return { t: a[0], w: a[2], n, p, q: new Float32Array(n * 2), hub: HUB[c], g: c === 'a' || c === 'b' ? 1 : +c }; })); }
const wob = (i, k) => { const s = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return s - Math.floor(s) - .5; };
function hull(pts) { pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const c = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), half = (s) => { const h = []; for (const p of s) { while (h.length > 1 && c(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop(); h.push(p); } h.pop(); return h; }; return half(pts).concat(half(pts.reverse())); }
/** s: { x, y, r, wh, t } position along the road, bounce, nose angle, wheel angle, clock */
function drawInk(c, s, dark) {
  const u = Math.max(.62, Math.min(W * (W < 860 ? 1.5 : .62), H) / 860), boil = Math.floor(s.t * 9), G = [], cr = Math.cos(s.r), sr = Math.sin(s.r), ch = Math.cos(s.wh), sh = Math.sin(s.wh); c.lineCap = c.lineJoin = 'round';
  for (const L of lines()) { const Q = L.q, g = L.g < 9 ? (G[L.g] ||= []) : null; let far = 0; for (let i = 0; i < L.n; i++) { let x = L.p[i * 3], y = L.p[i * 3 + 1]; const z = L.p[i * 3 + 2]; if (L.hub != null) { const a = x - L.hub, b = y - .42; x = L.hub + a * ch + b * sh; y = .42 - a * sh + b * ch; } else if (y > .5 || z < .7) { const b = y - .5; y = .5 + x * sr + b * cr + s.y; x = x * cr - b * sr; } pj(x + s.x, y, z); if (P[2] > V.f / 1.6) far = 1; Q[i * 2] = P[0] + wob(i + L.t * 91, boil) * 1.1 * u; Q[i * 2 + 1] = P[1] + wob(i + L.t * 57, boil + 3) * 1.1 * u; if (g && !(i % 3)) g.push([P[0], P[1]]); } L.no = far; }
  /* white card behind each part, so the drawing covers what it drives over */
  c.fillStyle = c.strokeStyle = dark ? '#0c0d11' : '#fff'; c.lineWidth = 11 * u; c.beginPath(); for (const g of G) { if (!g || g.length < 3) continue; const h = hull(g); h.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); } c.stroke(); c.fill('nonzero');
  c.strokeStyle = dark ? '#f5f5f6' : '#15151a'; for (const L of LN) { if (L.no) continue; const Q = L.q; c.lineWidth = [0, 1.15, 1.75, 2.7][L.w] * u; c.beginPath(); c.moveTo(Q[0], Q[1]); for (let i = 1; i < L.n; i++) c.lineTo(Q[i * 2], Q[i * 2 + 1]); c.stroke(); }
}
/* ---------------------------------------------------------------- the danfo painted: a picture of the real model, with wheels that turn */
const HB = [[.32893, .82962, .37216, .8388, .3283, .77696], [.59949, .88709, .65072, .89797, .59989, .83001]]; let bus = null, hub = null;
const pic = (u) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = u; });
export const loadPaint = async (asset) => { if (!bus) [bus, hub] = await Promise.all([pic(await asset('/motion/ride-bus.webp')), pic(await asset('/motion/ride-hub.webp'))]); return bus; };
function drawPaint(c, s) { if (!bus) return; pj(V.x + s.x, V.y, 0); const S = P[2] / .148542, x = P[0], y = P[1]; c.save(); c.translate(x, y + S * .37); c.rotate(-s.r * .8); c.scale(1 + s.y * .25, 1 - s.y * .35); c.translate(-S / 2, -S * .87 - s.y * P[2] * .4); c.drawImage(bus, 0, 0, S, S); if (hub) for (const h of HB) { c.save(); c.transform((h[2] - h[0]) * S, (h[3] - h[1]) * S, (h[4] - h[0]) * -S, (h[5] - h[1]) * -S, h[0] * S, h[1] * S); c.rotate(s.wh); c.drawImage(hub, -1, -1, 2, 2); c.restore(); } c.restore(); }

/* ---------------------------------------------------------------- the stage it all happens on */
function sheet() { const e = document.createElement('canvas'); e.id = 'ride'; e.setAttribute('aria-hidden', 'true'); e.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:2147483000;pointer-events:none'; document.body.append(e); const c = e.getContext('2d'); const fit = () => { view(); const r = Math.min(2, devicePixelRatio || 1); e.width = W * r; e.height = H * r; c.setTransform(r, 0, 0, r, 0, 0); }; fit(); addEventListener('resize', fit); return { e, c, off() { removeEventListener('resize', fit); e.remove(); } }; }
const live = new Set();
/** One danfo on one canvas. mode: 'ink' or 'paint'. */
export function danfo({ mode = 'ink', x = 0, dark = false, road = 0 } = {}) {
  const sh = sheet(), c = sh.c, s = { x, y: 0, r: 0, wh: 0, t: 0, v: 0 }, puffs = [], hits = [], wind = []; let vy = 0, vr = 0, raf = 0, last = 0, tick = null, pt = 0, show = true, dead = false, ov = 0, rd = road, rdT = road, front = -99;
  const ink = dark ? '#f5f5f6' : '#15151a', pap = dark ? '#0c0d11' : '#fff', puff = (n = 1, big = 1) => { while (n--) puffs.push({ x: s.x - 1.95, y: .42, z: rnd(.2, .9), vx: -rnd(.6, 2.2) + s.v * .12, vy: rnd(.3, 1.1), r: rnd(.13, .26) * big, l: 0, d: rnd(.5, .95), s: Math.random() * 9 }); };
  function frame(n) {
    if (dead) return; raf = requestAnimationFrame(frame); const dt = Math.min(.034, Math.max(.001, (n - last) / 1000)); last = n; s.t += dt; const x0 = s.x; tick?.(dt); s.v = (s.x - x0) / dt; const acc = cl((s.v - ov) / dt, -90, 90); ov = s.v; s.wh += (s.x - x0) / .42;
    /* suspension: it leans back when it pulls off, the nose dips when it brakes */
    vr += (-150 * (s.r - acc * .0011) - 9 * vr) * dt; s.r += vr * dt; vy += (-260 * s.y - 11 * vy) * dt; s.y += vy * dt; const mv = Math.abs(s.v); if (Math.random() < mv * dt * .5) vy -= rnd(.2, .7);
    pt -= dt * (1 + mv * .9); if (pt < 0 && show) { pt = mv > 2 ? .9 : .62; puff(1, mv > 2 ? rnd(1.1, 1.7) : .8); } if (mv > 8 && wind.length < 9 && Math.random() < .6) wind.push({ x: s.x - rnd(1.9, 3), y: rnd(.5, 4.6), z: rnd(-1, 1.2), l: 0, n: rnd(1.4, 4) }); front = Math.max(front, s.x);
    c.clearRect(0, 0, W, H); rd += (rdT - rd) * Math.min(1, dt * 5);
    if (rd > .01) { c.fillStyle = dark ? '#8a8ea0' : '#c9c9d2'; for (const z of [2.15, -2.15]) for (let i = -9; i < 5; i++) { const a = i * 2.6, b = a + 1.352, f = Math.hypot((a + b) * .45, z), al = cl((7.5 - f) / 5.3); if (al <= 0 || a > front + 1.5) continue; c.globalAlpha = al * al * (3 - 2 * al) * rd; c.beginPath(); [[a, z - .075], [b, z - .075], [b, z + .075], [a, z + .075]].forEach(([q, w], j) => { pj(q, 0, w); j ? c.lineTo(P[0], P[1]) : c.moveTo(P[0], P[1]); }); c.fill(); } c.globalAlpha = 1; }
    c.lineCap = 'round'; for (let i = wind.length; i--;) { const w = wind[i]; w.l += dt; if (w.l > .3) { wind.splice(i, 1); continue; } const k = w.l / .3; c.strokeStyle = ink; c.globalAlpha = .5 * (1 - k); pj(w.x - w.n * k, w.y, w.z); const a = P[0], b = P[1]; c.lineWidth = 2.2; pj(w.x - w.n, w.y, w.z); c.beginPath(); c.moveTo(a, b); c.lineTo(P[0], P[1]); c.stroke(); } c.globalAlpha = 1;
    for (let i = puffs.length; i--;) { const p = puffs[i]; p.l += dt; if (p.l > p.d) { puffs.splice(i, 1); continue; } const k = p.l / p.d; p.x += p.vx * dt; p.y += p.vy * dt; pj(p.x, p.y, p.z); const r = p.r * (.5 + 1.5 * (1 - (1 - k) ** 3)) * P[2]; c.globalAlpha = 1 - k ** 3; c.fillStyle = pap; c.strokeStyle = ink; c.lineWidth = 2 * (1 - k * .5); const nb = 6; c.beginPath(); for (let j = 0; j < nb; j++) { const a = j / nb * 6.283 + p.s + k * .7, q = r * (.62 + .1 * Math.sin(j * 2.3 + p.s * 3)), e = r * .5; c.arc(P[0] + Math.cos(a) * q, P[1] + Math.sin(a) * q, e, a - 1.25, a + 1.25); } c.closePath(); c.fill(); c.stroke(); } c.globalAlpha = 1;
    if (show) mode === 'ink' ? drawInk(c, s, dark) : drawPaint(c, s);
    for (let i = hits.length; i--;) { const q = hits[i]; q.l += dt; if (q.l > .26) { hits.splice(i, 1); continue; } const k = q.l / .26; c.strokeStyle = ink; c.lineWidth = 3.4 * (1 - k * .6); c.beginPath(); for (let j = 0; j < 7; j++) { const a = q.a + j * .9, r0 = 14 + 34 * k, r1 = r0 + 20 * (1 - k) * (j % 2 ? 1.5 : 1); c.moveTo(q.x + Math.cos(a) * r0, q.y + Math.sin(a) * r0); c.lineTo(q.x + Math.cos(a) * r1, q.y + Math.sin(a) * r1); } c.stroke(); }
  }
  last = performance.now(); raf = requestAnimationFrame((n) => { last = n - 16; frame(n); }); if (mode === 'ink') drawInk(c, s, dark);
  const me = { s, puff, get front() { return pj(s.x + 1.95, 1.2, .9)[0]; }, get roof() { const a = pj(s.x - .2, 3.4, 0); return [a[0], a[1]]; }, get W() { return W; }, get H() { return H; }, hit(x, y) { if (hits.some((h) => Math.hypot(h.x - x, h.y - y) < 150)) return; hits.push({ x, y, l: 0, a: Math.random() * 6 }); }, bump(v = 1.4) { vy -= v; }, road(v) { rdT = v; }, onTick(f) { tick = f; },
    /** Drive to x with an easing over T seconds. */
    drive(to, T, ease, each) { const from = s.x; let t = 0; return new Promise((ok) => { tick = (dt) => { t += dt; const p = cl(t / T); s.x = lerp(from, to, ease(p)); each?.(p); if (p >= 1) { tick = null; ok(); } }; }); },
    /** The drawing goes, the last of the smoke stays until it is gone. */
    end() { show = false; rdT = rd = 0; setTimeout(() => me.kill(), 900); }, kill() { dead = true; cancelAnimationFrame(raf); sh.off(); live.delete(me); } }; live.add(me); return me;
}
/** How far left and right the danfo has to be to sit just off the page. */
export function ends() { view(); let a = -7, b = 5; while (a > -60 && pj(a + 2.2, 1, 1)[0] > -50) a -= .5; while (b < V.d / .62 && pj(b - 3.1, 1, 0)[0] < W + 60) b += .4; return [a, b]; }

/* ---------------------------------------------------------------- taking a page apart, and putting it back */
/** Finds the things on a page a person would call "a thing": a card, a button, a line of text. */
export function pieces(root) {
  view(); const out = [], A = W * H, inline = (d) => /^inline$|^contents$|^none$/.test(d), clear = (c) => !c || c === 'transparent' || /, 0\)$/.test(c), walk = (e) => {
    if (out.length > 70 || /^(SCRIPT|STYLE|TEMPLATE|NOSCRIPT|LINK)$/.test(e.tagName)) return; const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < .06) return;
    if (s.display !== 'contents') { const q = e.getBoundingClientRect(); if (q.bottom < 4 || q.top > H - 4 || q.right < 4 || q.left > W - 4) return;
      const x0 = Math.max(0, q.left), y0 = Math.max(0, q.top), r = { left: x0, top: y0, width: Math.min(W, q.right) - x0, height: Math.min(H, q.bottom) - y0 }, a = r.width * r.height, frame = e.matches('.app,.side,.sheet,.inner,.topbar'), solid = !frame && (!clear(s.backgroundColor) || s.backgroundImage !== 'none' || s.boxShadow !== 'none' || e.matches('a,button,p,h1,h2,h3,img,video,canvas')), kids = [...e.children].filter((k) => !inline(getComputedStyle(k).display));
      if (q.width && q.height && !frame && !inline(s.display) && (solid || !kids.length || (a < A * .045) || (kids.length < 2 && a < A * .2))) { const cut = q.height - r.height > 2 || q.width - r.width > 2; out.push({ e, r, o: cut ? `${r.left - q.left + r.width / 2}px ${r.top - q.top + r.height / 2}px` : '' }); return; } }
    for (const k of e.children) walk(k); }; walk(root); return out;
}
const run = []; const anim = (e, k, o) => { const a = e.animate(k, { fill: 'both', ...o }); run.push(a); return a; };
/** Shakes a thing because something big is coming. */
const rattle = (p, ms) => { const k = [...Array(9)].map((_, i) => { const a = 3.2 * (i / 8) ** 1.5; return { translate: `${rnd(-a, a)}px ${rnd(-a, a)}px`, rotate: rnd(-a, a) * .28 + 'deg' }; }); return anim(p.e, k, { duration: ms * rnd(.85, 1), easing: 'steps(9)' }); };
/** Knocks a thing into the air. Gravity does the rest. */
function fling(p, vx, vy, spin, grow) { const g = 3300, y1 = H - p.r.top + 220, T = Math.min(1.5, (-vy + Math.sqrt(vy * vy + 2 * g * y1)) / g), k = []; for (let i = 0; i <= 12; i++) { const t = i / 12 * T; k.push({ translate: `${(vx * t).toFixed(1)}px ${(vy * t + g * t * t / 2).toFixed(1)}px`, rotate: (spin * t).toFixed(1) + 'deg', scale: (1 + grow * t).toFixed(3) }); } p.e.style.zIndex = 60; if (p.o) p.e.style.transformOrigin = p.o; return anim(p.e, k, { duration: T * 1000, easing: 'linear' }); }
/** Throws a thing from the roof of the danfo to its place on the page, where it lands. */
function land(p, from, delay = 0) { const x0 = from[0] - p.r.left - p.r.width / 2, y0 = from[1] - p.r.top - p.r.height / 2, g = 3600, T = .5 + Math.min(.16, Math.abs(y0) / 5000), vy = (-y0 - g * T * T / 2) / T, all = T + .34, sp = rnd(50, 150) * (Math.random() < .5 ? -1 : 1), k = [], S = Math.min(.42, 150 / Math.max(p.r.width, 1)); for (let i = 0; i <= 10; i++) { const q = i / 10, t = q * T; k.push({ offset: t / all, opacity: i ? 1 : 0, translate: `${(x0 * (1 - q)).toFixed(1)}px ${(y0 + vy * t + g * t * t / 2).toFixed(1)}px`, rotate: (sp * (1 - q) ** 1.2).toFixed(1) + 'deg', scale: lerp(S, 1, q ** .7).toFixed(3) }); } const b = (o, y, r, s) => k.push({ offset: (T + o) / all, opacity: 1, translate: `0px ${y}px`, rotate: r + 'deg', scale: s }), w = Math.min(1, 90 / Math.max(40, p.r.height)); b(.06, 0, 0, `${1 + .05 * w} ${1 - .13 * w}`); b(.17, -9 * w, sp * .012, `${1 - .02 * w} ${1 + .04 * w}`); b(.27, 0, 0, `${1 + .012 * w} ${1 - .025 * w}`); b(.34, 0, 0, '1 1'); if (p.o) p.e.style.transformOrigin = p.o; return anim(p.e, k, { duration: all * 1000, delay, easing: 'linear', fill: 'both' }); }
const undo = () => { run.splice(0).forEach((a) => a.cancel()); [...live].forEach((d) => d.kill()); };
const brake = (p) => 1 - (1 - p) ** 2.5, pass = (p) => p * (.82 + .18 * p);

/** Classic to fun. Ends with the drawn danfo parked where fun mode will paint it. */
export async function knock({ root, dark = false, sfx = () => {}, park = true }) {
  const html = document.documentElement; if (still()) { root.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' }); return wait(160); }
  const ps = pieces(root), sb = innerWidth - html.clientWidth, [a, b] = ends(); html.style.overflow = 'hidden'; if (sb) html.style.paddingRight = sb + 'px'; const rt = ps.map((p) => rattle(p, 560)); await wait(240);
  const d = danfo({ x: a, dark, road: 0 }); d.road(.55); sfx('horn', { v: .9 }); sfx('run', { v: .8 }); let left = ps.length, gust = false; const go = (p, f = 1) => { p.gone = true; left--; const i = ps.indexOf(p); rt[i].cancel(); const low = p.r.top > H * .62, big = cl(p.r.width * p.r.height / 60000, .2, 1); fling(p, rnd(420, 1250) * f, low ? -rnd(700, 1300) : -rnd(880, 1560), rnd(90, 420) * (Math.random() < .35 ? -1 : 1) * (1.25 - big * .7), rnd(-.1, .7)); };
  let n = 0; html.classList.add('rd');
  await d.drive(0, 1.32, brake, (p) => { const f = d.front; for (const q of ps) if (!q.gone && f > q.r.left + Math.min(60, q.r.width * .3)) { go(q); if (n++ % 3 === 0) { d.hit(q.r.left + 20, q.r.top + q.r.height / 2); d.bump(.5); sfx(['bonk', 'pop', 'boing', 'thud'][n % 4], { v: .55, r: rnd(.85, 1.3) }); } }
    if (p > .5 && !gust) { gust = true; sfx('screech', { v: .45 }); d.puff(4, 1.6); ps.filter((q) => !q.gone).forEach((q) => setTimeout(() => !q.gone && go(q, 1.35), Math.max(0, (q.r.left - f) * .42))); } });
  anim(root, [{ opacity: 1 }, { opacity: 0 }], { duration: 120 }); await wait(park ? 90 : 60); void b; void left; return d;
}
/** The danfo idles where knock() left it, while the next page gets ready. */
export function hold(dark) { return danfo({ x: 0, dark, road: .55 }); }

/** Fun to classic, first half: words and buttons get pulled along by the wind of the danfo leaving. */
export function pull(els) { view(); els.forEach((e) => { const r = e.getBoundingClientRect(); if (!r.width || r.top > H) return; const near = 1 - cl((r.left + r.width / 2) / W), k = rnd(.7, 1.3); anim(e, [{ translate: '0 0', rotate: '0deg', easing: 'cubic-bezier(.3,0,.2,1)' }, { translate: `${-16 * k}px 0`, rotate: `${-1.6 * k}deg`, offset: .3, easing: 'cubic-bezier(.7,0,.9,.4)' }, { translate: `${W * 1.15}px ${rnd(-80, 160)}px`, rotate: `${rnd(6, 26)}deg` }], { duration: 640, delay: 60 + near * 180 * k }); }); }
/** From inside a story: the danfo comes through and takes the whole page with it. */
export async function shove(page, { dark = false, asset, sfx = () => {} }) { await loadPaint(asset); const [a, b] = ends(), d = danfo({ mode: 'paint', x: a, dark }); sfx('run', { v: .9 }); sfx('horn', { v: .7 }); let h = 0; await d.drive(b, 1.15, pass, () => { const f = Math.max(0, d.front - 70); if (f && !h) { h = 1; d.bump(1.2); sfx('thud'); } page.style.transform = `translate3d(${f}px,0,0)`; }); page.style.visibility = 'hidden'; d.end(); }

/** Fun to classic, second half: it drives through and drops every piece back in its place. */
export async function deliver({ root, asset, dark = false, sfx = () => {} }) {
  const html = document.documentElement, done = () => { html.classList.remove('rd', 'rd-in'); html.style.overflow = ''; }; if (still()) { done(); root.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160 }); return; }
  html.style.overflow = 'hidden'; await Promise.race([loadPaint(asset), wait(1500)]); html.classList.remove('rd-in'); const ps = pieces(root), [a, b] = ends(), d = danfo({ mode: 'paint', x: a, dark }), hide = ps.map((p) => anim(p.e, [{ opacity: 0 }, { opacity: 0 }], { duration: 1 })); let n = 0, skip = false, open = false; const all = []; sfx('run', { v: .8 });
  const quick = () => { skip = true; }; addEventListener('pointerdown', quick, { once: true, capture: true }); addEventListener('keydown', quick, { once: true, capture: true });
  const put = (p, i, f) => { p.in = true; const w = land(p, f); hide[i].cancel(); all.push(w.finished.catch(() => 0)); w.finished.then(() => { if (n++ % 4 === 0) sfx(['pop', 'thud', 'tick'][n % 3], { v: .4, r: rnd(.9, 1.25) }); }).catch(() => 0); };
  await d.drive(b, 1.45, pass, (q) => { const m = d.roof; if (skip) { ps.forEach((p, i) => !p.in && put(p, i, m)); } ps.forEach((p, i) => { if (!p.in && m[0] > p.r.left + p.r.width * .5 - 40) { put(p, i, m); if (i % 3 === 0) d.bump(.45); } }); if (q > .42 && !open) { open = true; html.classList.remove('rd'); sfx('horn', { v: .6 }); } });
  ps.forEach((p, i) => !p.in && put(p, i, [W, H * .3])); d.end(); await Promise.all(all); ps.forEach((p) => { if (p.o) p.e.style.transformOrigin = ''; }); html.classList.remove('rd'); html.style.overflow = ''; run.splice(0).forEach((x) => x.cancel()); removeEventListener('pointerdown', quick, true); removeEventListener('keydown', quick, true);
}
/* Coming back with the browser's Back button shows the page as it was left, in the middle of the ride. Put it together again. */
addEventListener('pageshow', (e) => { if (!e.persisted) return; if (document.getElementById('gl')) location.reload(); else { undo(); document.documentElement.classList.remove('rd', 'rd-in'); document.documentElement.style.overflow = document.documentElement.style.paddingRight = ''; dispatchEvent(new CustomEvent('ride-undo')); } });
