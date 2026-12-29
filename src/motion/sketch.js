// Every project page opens as a blue outline on paper. Then the team's cursors drag boxes over it and the scene fills in inside them.
import { job, clamp, reduced } from './engine.js'; import { draft, BLUE } from './draft.js';
const out = (t) => 1 - (1 - t) ** 3; export const BOX0 = .72;
/** K: the stage kit. data: lines traced from the first picture, in stage units. done: called when the whole scene is real. */
export function sketch(K, data, o = {}) {
  if (reduced() || globalThis.__nosketch) { o.mid?.(); return { stop() {} }; }
  const cv = document.createElement('canvas'), c = cv.getContext('2d'); cv.className = 'sk'; K.stage.append(cv); const night = o.night; let t = 0, mid = false, L = null, dead = false, D = null, fast = false;
  const set = (a) => { L = a.l.map((q) => { const n = (q.length - 3) / 2, p = new Float32Array(n * 2); let x = 0, y = 0; for (let i = 0; i < n; i++) { p[i * 2] = (x += q[3 + i * 2]); p[i * 2 + 1] = (y += q[4 + i * 2]); } return { t: q[0], d: q[1], w: q[2], n, p }; }); L.m = a.m; };
  const paint = () => { const w = K.stage.clientWidth, h = K.stage.clientHeight, r = Math.min(2, devicePixelRatio || 1); if (cv.width !== Math.round(w * r)) { cv.width = Math.round(w * r); cv.height = Math.round(h * r); D = null; }
    if (!D) { const wide = w > 860, b = wide ? [[.33, -.02, .39, .60, 0], [.70, -.02, .32, .56, 1], [.33, .55, .36, .47, 3], [.66, .52, .36, .50, 2], [-.02, -.02, .37, 1.04, 0]] : [[-.02, -.02, .56, .58, 0], [.50, -.02, .52, .54, 1], [-.02, .52, .52, .50, 3], [.46, .50, .56, .52, 2]]; D = draft(b.map(([x, y, bw, bh, from]) => ({ x: x * w, y: y * h, w: bw * w, h: bh * h, from })), { W: w, H: h, t0: BOX0, gap: .15, d: .34, come: .46, night, sfx: o.sfx }); }
    c.setTransform(r, 0, 0, r, 0, 0); c.globalCompositeOperation = 'source-over'; c.fillStyle = night ? '#0e1016' : '#fff'; c.fillRect(0, 0, w, h);
    if (L) { const f = K.sketchMap?.(L.m) || [1, 0, 0], ox = K.root.offsetLeft, oy = h / 2 + K.oy, k = K.k * f[0], ax = ox + (f[1] - 300) * K.k, ay = oy + (f[2] - 300) * K.k, u = Math.max(.7, Math.min(1.5, K.k)); c.strokeStyle = BLUE(night); c.lineCap = c.lineJoin = 'round';
      for (const l of L) { const a = clamp((t - l.t * .42) / (l.d * .6)); if (!a) continue; const P = l.p; let len = 0; for (let i = 1; i < l.n; i++) len += Math.hypot(P[i * 2] - P[i * 2 - 2], P[i * 2 + 1] - P[i * 2 - 1]); let left = len * out(a); c.globalAlpha = [0, .42, .66, .95][l.w]; c.lineWidth = [0, .9, 1.2, 1.7][l.w] * u; c.beginPath(); for (let i = 0; i < l.n; i++) { let x = P[i * 2], y = P[i * 2 + 1], end = false; if (i) { const px = P[i * 2 - 2], py = P[i * 2 - 1], s = Math.hypot(x - px, y - py); if (s > left) { const q = left / (s || 1); x = px + (x - px) * q; y = py + (y - py) * q; end = true; } left -= s; } i ? c.lineTo(ax + x * k, ay + y * k) : c.moveTo(ax + x * k, ay + y * k); if (end) break; } c.stroke(); } c.globalAlpha = 1; }
    for (const q of D.rects(t)) c.clearRect(...q); D.draw(c, t, 1 - clamp((t - D.end - .06) / .24)); if (t > D.end * .8 && !mid) { mid = true; o.mid?.(); } };
  const j = job((dt) => { if (dead) return false; if (L || t < .2) t += Math.min(dt, .034) * (fast ? 3 : 1); else t += dt * .001; if (D && t > D.end + .32) { end(); return false; } paint(); return true; });
  const end = () => { if (dead) return; dead = true; j.stop(); cv.remove(); if (!mid) { mid = true; o.mid?.(); } o.done?.(); };
  Promise.race([data, new Promise((_, no) => setTimeout(no, 1400))]).then((a) => { t = 0; set(a); o.sfx?.('draw', { v: .5 }); }).catch(end); paint(); j.wake(); cv.addEventListener('pointerdown', () => { fast = true; });
  return { stop: end, skip() { end(); } };
}
