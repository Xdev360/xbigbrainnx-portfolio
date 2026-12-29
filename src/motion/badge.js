import { BADGES } from './badges.data.js'; import { Spring, job, lerp, clamp, reduced } from './engine.js'; import { SPRING } from './config.js';
let uid = 0;
/** One project badge: a cached picture with live eyes on top. */
export function badgeHTML(slug) { const b = BADGES[slug], p = 'e' + uid++ + '_', ns = (s) => s.replace(/(id="|url\(#|href="#)/g, `$1${p}`); return `<span class="bd-f"><img alt="" draggable="false" data-badge="${slug}"><svg viewBox="-12 -12 264 264" fill="none" aria-hidden="true"><g class="ey">${ns(b.eyes)}</g><g class="cl">${ns(b.zz)}</g></svg></span>`; }
export function loadBadges(root, asset) { root.querySelectorAll('img[data-badge]').forEach((i) => { const s = asset(`/motion/b-${i.dataset.badge}.webp`); if (typeof s === 'string') i.src = s; else s.then((u) => (i.src = u)); i.removeAttribute('data-badge'); }); }
export const badgeColor = (slug) => BADGES[slug].bg;
export function blink(el) { if (el.classList.contains('zz')) return; el.classList.add('bl'); setTimeout(() => el.classList.remove('bl'), 120); if (Math.random() < .2) setTimeout(() => { el.classList.add('bl'); setTimeout(() => el.classList.remove('bl'), 100); }, 230); }
export function look(el, x, y) { const g = el._ey ||= el.querySelector('.ey'); x = Math.round(x * 4) / 4; y = Math.round(y * 4) / 4; if (el._lx === x && el._ly === y) return; el._lx = x; el._ly = y; g.setAttribute('transform', `translate(${x} ${y})`); }

/** Picks a badge up from where it is and sticks it somewhere that may be moving.
 *  from: {x,y,size}  to: () => ({x,y,size,r})  Both are page-fixed centres. */
export function flyBadge(slug, from, to, { asset, turns = 1, onLand, onStart } = {}) {
  const el = document.createElement('div'); el.className = 'bd fly'; el.innerHTML = `<span class="fl2">${badgeHTML(slug)}<span class="bk"><b>BIG<br>BRAIN</b></span></span>`; el.style.width = el.style.height = from.size + 'px'; document.body.append(el); loadBadges(el, asset); const inn = el.firstChild;
  const p = new Spring(0, SPRING.expressive), a = new Spring(0, SPRING.responsive); a.to(1); let t = 0, landed = false; onStart?.();
  const j = job((dt) => { t += dt; a.step(dt); if (t > .13) p.to(1); p.step(dt); if (reduced()) p.jump(1); const g = to(), k = clamp(p.x, 0, 1.06), arc = Math.sin(clamp(k) * Math.PI), pre = (1 - clamp(k * 5)) * a.x; /* a small dip first, then it goes */
    const x = lerp(from.x, g.x, k), y = lerp(from.y, g.y, k) - arc * 120 + pre * 14, s = lerp(1, g.size / from.size, k) * (1 + arc * .28 - pre * .06);
    el.style.transform = `translate3d(${x - from.size / 2}px,${y - from.size / 2}px,0) scale(${s})`; inn.style.transform = `rotateY(${k * 360 * turns}deg) rotate(${lerp(0, g.r || 0, k) + arc * -14}deg)`;
    if (!landed && k > .985) { landed = true; el.remove(); onLand?.(); return false; } return true; }); j.wake(); return () => { j.stop(); el.remove(); };
}
