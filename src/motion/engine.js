import { SPRING, BREATH, TIME } from './config.js';
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); }, rand = (a, b) => a + Math.random() * (b - a), mod = (a, n) => ((a % n) + n) % n;
const mq = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false }; export const reduced = () => mq.matches;

// Damped harmonic spring: m x'' + c x' + k (x - target) = 0, solved exactly for each step.
// Exact means it gives the same motion at 30, 60 or 120 fps, and a new target keeps the speed it already had.
export class Spring {
  constructor(x = 0, p = SPRING.standard) { this.x = x; this.t = x; this.v = 0; this.use(p); }
  use(p) { if (this.p === p) return this; this.p = p; this.w = Math.sqrt(p.k / p.m); this.z = p.c / (2 * Math.sqrt(p.k * p.m)); this.d = this.z < 1 ? this.w * Math.sqrt(1 - this.z * this.z) : 0; return this; }
  to(t, p) { this.t = t; if (p) this.use(p); return this; }
  jump(x) { this.x = this.t = x; this.v = 0; return this; }
  step(dt) {
    const d = this.x - this.t; if (Math.abs(d) < 1e-5 && Math.abs(this.v) < 1e-4) { this.x = this.t; this.v = 0; return false; }
    if (mq.matches) { this.x = this.t + d * Math.exp(-22 * dt); this.v = 0; if (Math.abs(this.x - this.t) < 1e-3) this.x = this.t; return true; }
    const { w, z, v } = this;
    if (z < 1) { const e = Math.exp(-z * w * dt), c = Math.cos(this.d * dt), s = Math.sin(this.d * dt), q = (v + z * w * d) / this.d; this.x = this.t + e * (d * c + q * s); this.v = e * (c * (q * this.d - z * w * d) - s * (d * this.d + z * w * q)); }
    else { const e = Math.exp(-w * dt), q = v + w * d; this.x = this.t + (d + q * dt) * e; this.v = (v - w * q * dt) * e; }
    return true;
  }
  get still() { return this.x === this.t && this.v === 0; }
}

// One loop for the whole page. A job returns true while it still has something to move, then sleeps until woken.
const jobs = new Set(); let raf = 0, last = 0; export const stats = { fps: 0, n: 0, worst: 0, list: [] };
export function advance(dt) { for (const j of [...jobs]) if (j.live && !j.fn(dt)) { j.live = false; jobs.delete(j); } return jobs.size; }
function frame(now) { raf = 0; const ms = now - last; last = now; const dt = Math.min(.05, Math.max(.001, ms / 1000)); if (ms < 400) { stats.list.push(ms); if (stats.list.length > 240) stats.list.shift(); } if (advance(dt)) raf = requestAnimationFrame(frame); }
const start = () => { if (!raf && !globalThis.__manual && !document.hidden) { last = performance.now() - 16; raf = requestAnimationFrame(frame); } };
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else if (jobs.size) start(); });
export function job(fn) { const j = { fn, live: false, wake() { if (!j.dead && !j.live) { j.live = true; jobs.add(j); start(); } }, stop() { j.dead = true; j.live = false; jobs.delete(j); }, sleep() { j.live = false; jobs.delete(j); } }; return j; }

// Finger or mouse. Movement is reported straight away, speed is measured over the last 90 ms.
export function drag(el, h, opt = {}) {
  let id = null, sx = 0, sy = 0, moved = false, s = [];
  const vel = () => { const t = performance.now(); s = s.filter((p) => t - p[2] < 90); if (s.length < 2) return [0, 0]; const a = s[0], b = s[s.length - 1], d = Math.max(8, b[2] - a[2]) / 1000; return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; };
  const dn = (e) => { if (id !== null || e.button) return; if (opt.skip && e.target.closest(opt.skip)) return; id = e.pointerId; sx = e.clientX; sy = e.clientY; moved = false; s = [[sx, sy, performance.now()]]; h.start?.(e); addEventListener('pointermove', mv, { passive: true }); addEventListener('pointerup', up); addEventListener('pointercancel', cancel); };
  const mv = (e) => { if (e.pointerId !== id) return; const dx = e.clientX - sx, dy = e.clientY - sy; if (!moved && Math.hypot(dx, dy) > (opt.slop ?? 5)) moved = true; s.push([e.clientX, e.clientY, performance.now()]); if (s.length > 12) s.shift(); if (moved) h.move?.(dx, dy, e); };
  const off = () => { id = null; removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', cancel); };
  const up = (e) => { if (e.pointerId !== id) return; const v = vel(), m = moved; off(); if (m) { const stop = (c) => { c.stopPropagation(); c.preventDefault(); }; addEventListener('click', stop, { capture: true, once: true }); setTimeout(() => removeEventListener('click', stop, true), 0); h.end?.(v[0], v[1], e); } else h.tap?.(e); h.done?.(); };
  const cancel = (e) => { if (e.pointerId !== id) return; off(); h.end?.(0, 0, e); h.done?.(); };
  el.addEventListener('pointerdown', dn); return () => { off(); el.removeEventListener('pointerdown', dn); };
}
export const breathe = (t, k = 1) => { const s = Math.sin(t * Math.PI * 2 / TIME.breath); return [1 + BREATH.x * s * k, 1 + BREATH.y * s * k]; };
export const buzz = (n = 8) => { try { if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(n); } catch {} };

// A thing on stage: position, size, turn and opacity, each on its own spring. Transform and opacity only.
export class Node {
  constructor(el, w, h, o = {}) { this.el = el; this.w = w; this.h = h; const p = SPRING[o.spring || 'standard']; this.k = { x: new Spring(o.x ?? 300, p), y: new Spring(o.y ?? 300, p), s: new Spring(o.s ?? 1, p), r: new Spring(o.r ?? 0, p), o: new Spring(o.o ?? 1, SPRING.responsive), q: new Spring(0, SPRING.expressive), f: new Spring(o.f ?? 0, p) }; this.br = o.breathe || 0; this.ph = Math.random() * 9; this.wait = []; el.style.width = w + 'px'; el.style.height = h + 'px'; this.last = ''; this.ox = o.origin || ''; if (this.ox) el.style.transformOrigin = this.ox; }
  to(o, p, delay = 0) { if (delay && !reduced()) { this.wait.push([delay, o, p]); return this; } const q = p ? SPRING[p] : null; for (const n in o) this.k[n]?.to(o[n], q || undefined); return this; }
  now(o) { this.wait.length = 0; for (const n in o) this.k[n]?.jump(o[n]); return this; }
  hold(o) { for (const n in o) { const s = this.k[n]; s.x = s.t = o[n]; s.v = 0; } return this; }
  kick(o) { for (const n in o) this.k[n].v += o[n]; return this; }
  hop(v = 700) { this.k.y.v -= v; this.k.q.v += 5; return this; }
  squash(v = 6) { this.k.q.v += v; return this; }
  step(dt, t) {
    let go = !!this.br; for (let i = 0; i < this.wait.length; i++) { const w = this.wait[i]; if ((w[0] -= dt) <= 0) { this.wait.splice(i--, 1); this.to(w[1], w[2]); } go = true; }
    const k = this.k; for (const n in k) go = k[n].step(dt) || go;
    const q = clamp(k.q.x, -.3, .3), b = this.br && !reduced() ? breathe(t + this.ph, this.br) : [1, 1], sx = k.s.x * (1 + q * .7) * b[0], sy = k.s.x * (1 - q) * b[1];
    const f = k.f.x, tr = `translate3d(${(k.x.x - this.w / 2).toFixed(2)}px,${(k.y.x - this.h / 2).toFixed(2)}px,0)` + (f ? ` perspective(900px) rotateY(${f.toFixed(1)}deg)` : '') + ` rotate(${k.r.x.toFixed(2)}deg) scale(${sx.toFixed(4)},${sy.toFixed(4)})`;
    if (tr !== this.last) { this.last = tr; this.el.style.transform = tr; } const o = clamp(k.o.x).toFixed(3); if (o !== this.lo) { this.lo = o; this.el.style.opacity = o; this.el.style.visibility = +o < .01 ? 'hidden' : ''; } return go;
  }
}
