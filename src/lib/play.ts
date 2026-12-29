// Interactive characters for the case pages. Artwork is the original Figma vectors.
import { play } from './sensory';
type El = HTMLElement;
const cache: Record<string, Promise<any>> = {};
const load = (n: string) => (cache[n] ??= fetch(`/play/${n}.json`).then((r) => { if (!r.ok) throw new Error(n); return r.json(); }));
const pick = <T,>(a: T[], not?: T): T => { let x = a[Math.floor(Math.random() * a.length)]; if (a.length > 1) while (x === not) x = a[Math.floor(Math.random() * a.length)]; return x; };
const $ = (r: Element, s: string) => r.querySelector(s) as El;
const once = (el: El, c: string, ms: number) => { el.classList.remove(c); void el.offsetWidth; el.classList.add(c); el.classList.remove('idle'); clearTimeout((el as any)['_' + c]); (el as any)['_' + c] = setTimeout(() => { el.classList.remove(c); el.classList.add('idle'); }, ms); };
const SVG = 'xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" fill="none"';

function look(stage: El, cb: (x: number, y: number) => void) {
  stage.addEventListener('pointermove', (e) => { const r = stage.getBoundingClientRect(); cb(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1); });
  stage.addEventListener('pointerleave', () => cb(0, 0));
}
function burst(fx: El, colors: string[], n = 16, y = 45) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for (let i = 0; i < n; i++) { const d = document.createElement('i'), a = Math.random() * 6.28, r = 90 + Math.random() * 170, s = 6 + Math.random() * 9;
    d.style.cssText = `left:50%;top:${y}%;width:${s}px;height:${s}px;border-radius:${Math.random() < .5 ? 50 : 20}%;background:${pick(colors)}`; fx.append(d);
    d.animate([{ transform: 'translate(-50%,-50%) scale(.3)', opacity: 1 }, { transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r - 40}px) scale(1) rotate(${r}deg)`, opacity: 1, offset: .6 }, { transform: `translate(${Math.cos(a) * r * 1.1}px,${Math.sin(a) * r + 60}px) scale(.6)`, opacity: 0 }], { duration: 1000 + Math.random() * 400, easing: 'cubic-bezier(.2,.7,.4,1)' }).onfinish = () => d.remove(); }
}
async function save(name: string, w: number, h: number, bg: (c: CanvasRenderingContext2D) => Promise<void> | void, svg: string, box: number[]) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d')!; await bg(x);
  await draw(x, 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg), box);
  const b = await new Promise<Blob | null>((r) => c.toBlob(r, 'image/png')); if (!b) return;
  const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name + '.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); play('success');
}
const draw = (x: CanvasRenderingContext2D, src: string, b: number[]) => new Promise<void>((ok, no) => { const i = new Image(); i.onload = () => { x.drawImage(i, b[0], b[1], b[2], b[3]); ok(); }; i.onerror = no; i.src = src; });
const grad = (x: CanvasRenderingContext2D, w: number, h: number, a: string, b: string) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(0, 0, w, h); };

type Ctx = { root: El; stage: El; bg: El; art: El; fx: El; panel: El; hint: El };
const chips = (items: [string, string][], on: (k: string) => boolean, attr: string) => items.map(([k, l]) => `<button type="button" class="ch${on(k) ? ' on' : ''}" data-${attr}="${k}" aria-pressed="${on(k)}">${l}</button>`).join('');
const sws = (items: [string, string, string][], cur: string, attr: string) => items.map(([k, l, c]) => `<button type="button" class="sw${k === cur ? ' on' : ''}" data-${attr}="${k}" aria-pressed="${k === cur}" aria-label="${l}" title="${l}" style="background:${c}"></button>`).join('');

/* ---------- DED Agent ---------- */
async function ded({ stage, bg, art, fx, panel, root }: Ctx) {
  const d = await load('ded'); const ks = Object.keys(d.info); let f = 'midas', o = 'midas', busy = false;
  const svg = (box = '-4 -10 368 382') => { let n = 0, s = '';
    d.runs.forEach(([g, ps]: [string, string[]], i: number) => { if (i === d.under) s += `<g class="g bd">${d.acc[o][0]}</g>`;
      s += `<g class="g ${g === 'r' ? 'wr' : g === 'l' ? 'wl' : g === 'h' ? 'hd' : 'bd'}">`;
      for (const p of ps) { const c = d.pal[d.cols[g === 's' ? o : f][n++]]; if (c) s += `<path d="${p}" fill="#${c}"/>`; } s += '</g>'; });
    return `<svg ${SVG} viewBox="${box}" preserveAspectRatio="xMaxYMax slice">${s}<g class="g hd ac">${d.acc[o][1]}</g></svg>`; };
  art.innerHTML = '<button type="button" class="hit idle" aria-label="Flap his wings"></button>'; const hit = $(art, '.hit');
  const paint = (full = true) => { const i = d.info[f], j = d.info[o], own = f !== o;
    hit.innerHTML = svg();
    bg.style.background = `linear-gradient(180deg,${i.bg[0]},${i.bg[1]})`; bg.innerHTML = i.tier === 'Common' ? '' : `<img src="/play/ded-${i.tier.toLowerCase()}.svg" alt="">`;
    if (!full) return;
    const [tier] = own ? ['One of one'] : [i.tier];
    panel.innerHTML = `<span class="badge ${own ? '' : i.tier}">${tier}</span><div class="nm"><b>${own ? i.n + ' × ' + j.n : i.n}</b><span>${j.t.replace(/^(Fem|M)ale · /, '')}</span><span>${own ? 'Your own mix' : `${i.no} · ${i.s.split(' · ')[1]}`}</span></div>
      <div class="grp"><div class="lab">Feathers<span>${i.n}</span></div><div class="sws">${sws(ks.map((k) => [k, d.info[k].n, d.info[k].f]), f, 'f')}</div></div>
      <div class="grp" style="flex:1"><div class="lab">Outfit<span>${j.n}</span></div><div class="scr"><div class="chs">${chips(ks.map((k) => [k, d.info[k].t.replace(/^(Fem|M)ale · /, '')]), (k) => k === o, 'o')}</div></div></div>
      <button type="button" class="btn dark sm foot" data-mint>Recruit a random agent</button>`; };
  const flap = () => { once(hit, 'flap', 1400); play('pop'); };
  // Same odds as the collection: 80 / 13 / 6 / 1.
  const mint = async () => { if (busy) return; busy = true; const r = Math.random() * 100, tier = r < 1 ? 'Legendary' : r < 7 ? 'Epic' : r < 20 ? 'Rare' : 'Common'; const end = pick(ks.filter((k) => d.info[k].tier === tier), f);
    for (let i = 0; i < 9; i++) { f = o = pick(ks, f); paint(false); play('tick'); await new Promise((q) => setTimeout(q, 60 + i * 18)); }
    f = o = end; paint(); flap(); play('success'); burst(fx, [d.info[end].f, '#fff', d.info[end].bg[0]], tier === 'Common' ? 14 : 34); busy = false; };
  panel.addEventListener('click', (e) => { const b = (e.target as El).closest('button') as El; if (!b || busy) return; if (b.dataset.f) { f = b.dataset.f; play('tick'); keep(paint); } else if (b.dataset.o) { o = b.dataset.o; play('tick'); keep(paint); } else mint(); });
  const keep = (fn: () => void) => { const t = $(panel, '.scr').scrollTop, a = document.activeElement as El, ds = a?.dataset || {}; const sel = ds.f ? `[data-f="${ds.f}"]` : ds.o ? `[data-o="${ds.o}"]` : ''; fn(); $(panel, '.scr').scrollTop = t; if (sel) $(panel, sel)?.focus({ preventScroll: true }); };
  hit.addEventListener('click', flap);
  look(stage, (x, y) => { hit.querySelectorAll<El>('.hd').forEach((h) => (h.style.transform = `translate(${x * 5}px,${y * 3}px)`)); });
  $(root, '[data-shuffle]').addEventListener('click', () => { if (busy) return; f = pick(ks, f); o = pick(ks, o); paint(); flap(); });
  $(root, '[data-save]').addEventListener('click', () => { const i = d.info[f]; save(`ded-${f}-${o}`, 1472, 1520, async (x) => { grad(x, 1472, 1520, i.bg[0], i.bg[1]); if (i.tier !== 'Common') await draw(x, `/play/ded-${i.tier.toLowerCase()}.svg`, [0, 0, 1472, 1520]); }, svg().replace('<svg ', '<svg width="1472" height="1520" '), [0, 0, 1472, 1520]); });
  paint();
}

/* ---------- Monora ---------- */
async function monora({ stage, bg, art, panel, root }: Ctx) {
  const d = await load('monora'); const cs = Object.keys(d.col); const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
  const world: Record<string, string> = { purple: 'Neon city', yellow: 'Beach', grey: 'Rainy city', blue: 'Above the clouds', red: 'Autumn park', green: 'Forest', pink: 'Cherry blossom', black: 'Space', orange: 'Desert sunset', teal: 'Lagoon', gold: 'Golden fields', ice: 'Snowy peaks' };
  const HAT = ['bucket', 'cap', 'beanie', 'bandana', 'crown'], EX = ['shades', 'headphones', 'chain', 'scarf', 'tee'];
  let c = 'purple', w = 'purple', hat = 'bucket', ex = new Set<string>(), last = '';
  const ORD = ['tee', 'scarf', 'chain', 'HAT', 'shades', 'headphones'];
  const wear = () => ORD.map((k) => (k === 'HAT' ? hat : ex.has(k) ? k : '')).filter(Boolean).map((k) => `<g class="${k === last ? 'pop' : ''}">${d.acc[k]}</g>`).join('');
  const bird = () => { const [l, dk] = d.col[c]; let b: string = d.bird.replaceAll('{L}', l).replaceAll('{D}', dk).replaceAll('{W}', c === 'purple' ? '#8564CF' : dk);
    b = b.replace('id="Group 1543"', 'class="g mw1"').replace('id="Group 1544"', 'class="g mw2"').replace(/id="Group 1539"/, 'class="g ey"').replace(/id="Group 1540"/, 'class="g ey"').replace('id="Ellipse 2586"', 'class="msh"');
    const i = b.indexOf('</g>') + 4, j = b.lastIndexOf('</g><defs>'); // shadow stays on the ground, the rest flies
    return `<svg ${SVG} viewBox="0 0 315 385">${b.slice(0, i)}<g class="g mbody">${b.slice(i, j)}${wear()}</g>${b.slice(j)}</svg>`; };
  art.innerHTML = '<button type="button" class="hit idle" aria-label="Make her fly"></button>'; const hit = $(art, '.hit');
  const paint = () => { hit.innerHTML = bird(); if (bg.dataset.w !== w) { bg.dataset.w = w; const im = new Image(); im.src = `/play/monora/w-${w}.svg`; im.alt = ''; im.className = 'in'; bg.append(im); while (bg.children.length > 2) bg.firstElementChild!.remove(); }
    const a = document.activeElement as El, key = a && panel.contains(a) ? Object.entries(a.dataset)[0] : null;
    panel.innerHTML = `<div class="grp"><div class="lab">Colour<span>${cap(c)}</span></div><div class="sws">${sws(cs.map((k) => [k, cap(k), `linear-gradient(160deg,${d.col[k][0]},${d.col[k][1]})`]), c, 'c')}</div></div>
      <div class="grp"><div class="lab">Hat</div><div class="chs">${chips([['', 'None'], ...HAT.map((h) => [h, cap(h)] as [string, string])], (k) => k === hat, 'h')}</div></div>
      <div class="grp"><div class="lab">Drip<span>Mix and match</span></div><div class="chs">${chips([['shades', 'Shades'], ['headphones', 'Headphones'], ['chain', 'Gold chain'], ['scarf', 'Scarf'], ['tee', 'Black tee']], (k) => ex.has(k), 'x')}</div></div>
      <div class="grp" style="flex:1"><div class="lab">World<span>${world[w]}</span></div><div class="scr"><div class="chs">${chips(cs.map((k) => [k, world[k]]), (k) => k === w, 'w')}</div></div></div>`;
    if (key) $(panel, `[data-${key[0]}="${key[1]}"]`)?.focus({ preventScroll: true }); last = ''; };
  panel.addEventListener('click', (e) => { const b = (e.target as El).closest('button') as El; if (!b) return; const s = b.dataset; play('tick');
    if (s.c) c = w = s.c; if (s.h !== undefined) last = hat = s.h; if (s.w) w = s.w; if (s.x) { ex.has(s.x) ? ex.delete(s.x) : (ex.add(s.x), (last = s.x)); if (s.x === 'chain') ex.delete('scarf'); if (s.x === 'scarf') ex.delete('chain'); } paint(); });
  const fly = () => { once(hit, 'flap', 1350); play('pop'); }; hit.addEventListener('click', fly);
  look(stage, (x, y) => hit.querySelectorAll<El>('.ey').forEach((e) => (e.style.transform = `translate(${x * 5}px,${y * 5}px)`)));
  $(root, '[data-shuffle]').addEventListener('click', () => { c = w = pick(cs, c); hat = pick(HAT, hat); ex = new Set(EX.filter((k) => Math.random() < .35)); if (ex.has('chain')) ex.delete('scarf'); paint(); fly(); });
  $(root, '[data-save]').addEventListener('click', () => save(`monora-${c}`, 1200, 1500, (x) => draw(x, `/play/monora/w-${w}.svg`, [0, 0, 1200, 1500]), bird().replace('<svg ', '<svg width="900" height="1100" '), [150, 370, 900, 1100]));
  paint();
}

/* ---------- Mylo ---------- */
async function mylo({ stage, bg, art, fx, panel, root }: Ctx) {
  const d = await load('mylo'); const C = Object.keys(d.col), F = Object.keys(d.face), O = ['None', ...Object.keys(d.out)], S = Object.keys(d.scene), SK = ['Berry', 'Zebra', 'Chameleon'];
  let c = 'Peach', f = 'Happy', o = 'Flowers', s = 'Sky', sk = '', tab = 'Colour', mood = '', idle = 0, ang = 0;
  const TABS = ['Colour', 'Face', 'Outfit', 'Skin', 'Scene'];
  const body = (cc: string, ff: string, oo: string, id = '') => { const [a, b] = d.col[cc]; let x = `${d.base.replaceAll('{A}', a).replaceAll('{B}', b)}<g class="g fc">${d.face[ff]}</g>${d.out[oo] ? `<g class="${id ? '' : 'pop'}">${d.out[oo]}</g>` : ''}`; if (id) x = x.replace(/(id="|url\(#|href="#)/g, `$1${id}`); return x; };
  const svg = () => `<svg ${SVG} viewBox="0 -74 310 444"><g class="g mb">${body(c, mood || f, o)}</g></svg>`;
  const face = () => { const h = $(art, '.fc'); if (h) h.innerHTML = d.face[mood || f]; };
  const nap = () => { clearTimeout(idle); idle = window.setTimeout(() => { if (!sk && document.contains(art)) { mood = 'Sleepy'; face(); } }, 9000); };
  const wake = () => { if (mood === 'Sleepy') { mood = ''; face(); } nap(); };
  const poke = () => { const hit = $(art, '.hit'); mood = pick(['Laugh', 'Wow', 'Love', 'Starry', 'Wink'], mood); face(); once(hit, 'poke', 560); play('pop'); setTimeout(() => { if (mood !== 'Sleepy') { mood = ''; face(); } }, 1500); nap(); };
  const frame = () => { const n = ((Math.round(ang / 90) % 4) + 4) % 4, im = $(art, '.turn img') as HTMLImageElement; if (!im) return; im.src = `/img/play/sk-${sk.toLowerCase()}-${['front', 'side', 'back', 'side'][n]}.webp`; im.style.transform = n === 3 ? 'scaleX(-1)' : ''; };
  const stageUp = () => { if (sk) { bg.style.background = '#F5F5F7'; art.innerHTML = `<div class="turn" role="img" aria-label="${sk} Mylo, drag to turn him"><img alt=""></div>`; frame(); const t = $(art, '.turn'); let x0 = 0, a0 = 0, on = false;
      t.addEventListener('pointerdown', (e) => { on = true; x0 = e.clientX; a0 = ang; t.setPointerCapture(e.pointerId); }); t.addEventListener('pointermove', (e) => { if (!on) return; const p = Math.round(ang / 90); ang = a0 + (x0 - e.clientX) * .9; if (Math.round(ang / 90) !== p) { frame(); play('tick'); } }); t.addEventListener('pointerup', () => (on = false)); }
    else { bg.style.background = `linear-gradient(180deg,${d.scene[s][0]},${d.scene[s][1]})`; art.innerHTML = '<button type="button" class="hit idle" aria-label="Poke Mylo"></button>'; const h = $(art, '.hit'); h.innerHTML = svg(); h.addEventListener('click', poke); } };
  const tile = (k: string, on: boolean, inner: string, attr: string) => `<button type="button" class="tile${on ? ' on' : ''}" data-${attr}="${k}" aria-pressed="${on}">${inner}${k}</button>`;
  const ui = () => { const a = document.activeElement as El, key = a && panel.contains(a) ? Object.entries(a.dataset)[0] : null, st = panel.querySelector('.scr')?.scrollTop || 0;
    const T: Record<string, () => string> = {
      Colour: () => `<div class="lab">Body colour<span>${sk || c}</span></div><div class="sws" style="gap:12px">${C.map((k) => `<button type="button" class="sw${k === c && !sk ? ' on' : ''}" style="width:46px;height:46px;background:linear-gradient(180deg,${d.col[k][0]},${d.col[k][1]})" data-c="${k}" aria-label="${k}" title="${k}"></button>`).join('')}</div>`,
      Face: () => `<div class="tg">${F.map((k) => tile(k, k === f && !sk, `<svg ${SVG} viewBox="76 180 150 100">${d.face[k].replace(/(id="|url\(#)/g, '$1t')}</svg>`, 'f')).join('')}</div>`,
      Outfit: () => `<div class="tg">${O.map((k) => tile(k, k === o && !sk, `<svg ${SVG} viewBox="-20 -100 350 470">${body(c, 'Happy', k, 't' + k)}</svg>`, 'o')).join('')}</div>`,
      Skin: () => `<div class="lab">Animal skins<span>Drag him to turn</span></div><div class="tg">${tile('Plain', !sk, `<svg ${SVG} viewBox="0 30 300 340">${body('Cloud', 'Happy', '', 'tp')}</svg>`, 'k')}${SK.map((k) => tile(k, k === sk, `<img src="/img/play/sk-${k.toLowerCase()}-front.webp" alt="">`, 'k')).join('')}</div>`,
      Scene: () => `<div class="lab">Background<span>${s}</span></div><div class="tg">${S.map((k) => `<button type="button" class="tile${k === s && !sk ? ' on' : ''}" data-s="${k}"><span style="width:100%;height:62px;border-radius:11px;background:linear-gradient(180deg,${d.scene[k][0]},${d.scene[k][1]})"></span>${k}</button>`).join('')}</div>`,
    };
    panel.innerHTML = `<div class="tabs" role="group" aria-label="What to change">${TABS.map((t) => `<button type="button" data-t="${t}" class="${t === tab ? 'on' : ''}" aria-pressed="${t === tab}">${t}</button>`).join('')}</div><div class="scr grp">${T[tab]()}</div>`;
    if (key) { if (key[0] !== 't') $(panel, '.scr').scrollTop = st; $(panel, `[data-${key[0]}="${key[1]}"]`)?.focus({ preventScroll: true }); } };
  panel.addEventListener('click', (e) => { const b = (e.target as El).closest('button') as El; if (!b) return; const x = b.dataset; play('tick'); mood = '';
    if (x.t) { tab = x.t; ui(); return; } if (x.k) { sk = x.k === 'Plain' ? '' : x.k; ang = 0; } else sk = ''; if (x.c) c = x.c; if (x.f) f = x.f; if (x.o) o = x.o; if (x.s) s = x.s; stageUp(); ui(); nap(); });
  look(stage, (x, y) => { const h = $(art, '.fc'); if (h) h.style.transform = `translate(${x * 9}px,${y * 6}px)`; if (x || y) wake(); });
  $(root, '[data-shuffle]').addEventListener('click', () => { sk = ''; mood = ''; c = pick(C, c); f = pick(F, f); o = pick(O, o); s = pick(S, s); stageUp(); ui(); once($(art, '.hit'), 'poke', 560); burst(fx, d.col[c], 14); play('pop'); nap(); });
  $(root, '[data-save]').addEventListener('click', async () => { if (sk) return save(`mylo-${sk.toLowerCase()}`, 1200, 1200, (x) => { x.fillStyle = '#F5F5F7'; x.fillRect(0, 0, 1200, 1200); return draw(x, ($(art, '.turn img') as HTMLImageElement).src, [280, 240, 640, 760]); }, `<svg ${SVG} width="1" height="1"/>`, [0, 0, 1, 1]);
    save('my-mylo', 1200, 1200, (x) => grad(x, 1200, 1200, d.scene[s][0], d.scene[s][1]), svg().replace('<svg ', '<svg width="820" height="1100" '), [190, 30, 820, 1100]); });
  stageUp(); ui(); nap();
}

/* ---------- Flame ---------- */
async function flame({ stage, art, fx, panel, root }: Ctx) {
  const M = ['Love', 'Laughing', 'Starstruck', 'Money eyes', 'Shocked', 'Sleepy', 'Wink', 'Thinking', 'Party', 'Pleading', 'Hyped', 'GM']; const src = (m: string) => `/play/flame/${m.toLowerCase().replace(' ', '-')}.svg`;
  M.forEach((m) => { new Image().src = src(m); });
  let m = 'Wink', fed = 0, taps: number[] = [], idle = 0, rub = 0, sy = 0;
  art.innerHTML = `<div class="say" aria-live="polite"></div><button type="button" class="hit idle" aria-label="Poke Flame"><img alt="" draggable="false"></button><img class="coin" src="/img/play/fl-coin.webp" alt="A $FLAME coin. Drag it to Flame." draggable="false" style="height:auto">`;
  const hit = $(art, '.hit'), im = hit.firstElementChild as HTMLImageElement, coin = $(art, '.coin'), say = $(art, '.say');
  panel.innerHTML = `<div class="grp" style="flex:1"><div class="lab">12 moods<span data-m></span></div><div class="scr"><div class="tg">${M.map((k) => `<button type="button" class="tile" data-k="${k}"><img src="${src(k)}" alt="" style="height:70px">${k}</button>`).join('')}</div></div></div>
    <p class="cnt" data-fed>Drag the coin to Flame to feed him.</p><form class="foot"><input name="t" placeholder="Say gm to Flame" aria-label="Say something to Flame" maxlength="40" autocomplete="off"><button class="btn dark sm">Send</button></form>`;
  const set = (k: string, line = '', move = true) => { m = k; im.src = src(k); say.textContent = line; $(panel, '[data-m]').textContent = k; panel.querySelectorAll<El>('[data-k]').forEach((b) => { b.classList.toggle('on', b.dataset.k === k); b.setAttribute('aria-pressed', String(b.dataset.k === k)); }); if (move) once(hit, 'poke', 520); clearTimeout(idle); idle = window.setTimeout(() => { if (document.contains(art)) set('Sleepy', 'zzz', false); }, 12000); };
  const eat = () => { fed++; set('Money eyes', fed === 5 ? 'Best. Fan. Ever.' : '+1 $FLAME'); play('success'); burst(fx, ['#FFC531', '#FFE28A', '#fff'], 20); $(panel, '[data-fed]').textContent = `You fed Flame ${fed} $FLAME.`; if (fed % 5 === 0) setTimeout(() => { set('Party', 'Party time!'); burst(fx, ['#FFC531', '#FF7AA8', '#7AC7FF', '#fff'], 40); }, 1100); };
  hit.addEventListener('click', () => { if (rub > 260) { rub = 0; return; } const n = Date.now(); taps = taps.filter((t) => n - t < 1600).concat(n); play('pop'); if (taps.length >= 6) { taps = []; set('Hyped', 'Okay, now it’s on.'); burst(fx, ['#FFC531', '#FF9A3D', '#fff'], 26); } else set(taps.length >= 3 ? 'Shocked' : pick(['Laughing', 'Wink', 'Starstruck'], m)); });
  hit.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && !e.buttons) return; rub += Math.abs(e.movementX || e.clientX - sy); sy = e.clientX; if (rub > 260 && m !== 'Love') { set('Love', '', false); play('pop'); burst(fx, ['#FF5D7E', '#FFB3C4', '#fff'], 12); } });
  hit.addEventListener('pointerdown', (e) => { rub = 0; sy = e.clientX; });
  let g: number[] | null = null;
  coin.addEventListener('pointerdown', (e) => { g = [e.clientX, e.clientY, 0]; coin.classList.remove('back'); coin.setPointerCapture(e.pointerId); set('Pleading', '', false); e.preventDefault(); });
  coin.addEventListener('pointermove', (e) => { if (!g) return; g[2] = 1; coin.style.transform = `translate(${e.clientX - g[0]}px,${e.clientY - g[1]}px) rotate(${(e.clientX - g[0]) * .4}deg)`; });
  const drop = (e: PointerEvent) => { if (!g) return; const moved = g[2]; g = null; const r = hit.getBoundingClientRect(); const ok = !moved || (e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom);
    if (ok && !moved) { const c = coin.getBoundingClientRect(); coin.classList.add('back'); coin.style.transform = `translate(${r.left + r.width / 2 - c.left - c.width / 2}px,${r.top + r.height * .45 - c.top}px) scale(.5)`; setTimeout(() => { eat(); coin.style.transform = ''; }, 380); return; }
    if (ok) { eat(); coin.style.transform = 'scale(0)'; setTimeout(() => { coin.classList.add('back'); coin.style.transform = ''; }, 260); } else { coin.classList.add('back'); coin.style.transform = ''; set('Pleading', 'Hey. That was mine.', false); } };
  coin.addEventListener('pointerup', drop); coin.addEventListener('pointercancel', drop);
  panel.addEventListener('click', (e) => { const b = (e.target as El).closest('[data-k]') as El; if (b) { set(b.dataset.k!); play('tick'); } });
  panel.querySelector('form')!.addEventListener('submit', (e) => { e.preventDefault(); const t = (e.target as HTMLFormElement).querySelector('input')!, v = t.value.trim().toLowerCase(); if (!v) return; t.value = ''; play('pop');
    const R: [RegExp, string, string][] = [[/\bgm\b|morning/, 'GM', 'gm'], [/love|cute|sweet|fine/, 'Love', 'Stop it. Keep going.'], [/sleep|night|\bgn\b|tired/, 'Sleepy', 'gn'], [/money|token|coin|rich|\$|launch/, 'Money eyes', 'What are we launching?'], [/lol|haha|funny|joke/, 'Laughing', ''], [/party|birthday|congrat/, 'Party', 'Let’s go!'], [/\?|why|how|what/, 'Thinking', 'Hmm.'], [/moon|pump|lfg|fire|go/, 'Hyped', 'LFG!'], [/no|bad|ugly|hate|rug/, 'Shocked', 'Excuse me?']];
    const r = R.find(([x]) => x.test(v)); set(r ? r[1] : 'Starstruck', r ? r[2] : 'Say less.'); });
  $(root, '[data-shuffle]').addEventListener('click', () => { set(pick(M, m)); play('tick'); });
  set('GM', 'gm', false);
}

/* ---------- Goalden coaches ---------- */
async function goalden({ bg, art, fx, panel, root }: Ctx) {
  // Where each head starts, so every thumbnail frames the face.
  const TOP: Record<string, number> = { zayn: 74, kian: 112, omar: 68, maya: 65, jude: 105, rafi: 50, noor: 82, soma: 126, sana: 72, ali: 72, ali2: 72 };
  // Names, roles and lines are from the Goalden coach screens.
  const K: Record<string, [string, string, string]> = { kian: ['Kian', 'Fitness Coach', 'Gym at 6:00 PM, 30 minutes. I’ll check in at 6:30, don’t leave me waiting.'], rafi: ['Rafi', 'Productivity Coach', 'Deep Work was due at 9:00. Did it happen? Be honest, I’ll fix the plan either way.'], zayn: ['Zayn', 'Career Coach', 'Update Portfolio was on for today. Did it happen?'], omar: ['Omar', 'Finance Coach', 'Finance is behind this week. Did you do the review?'], maya: ['Maya', 'Relationship Coach', 'Did you call Mom today?'], jude: ['Jude', 'Reflection Coach', 'Did you read your pages today?'], soma: ['Soma', 'Mindfulness Coach', 'Did you get your meditation in this morning?'], sana: ['Sana', 'Mindfulness Coach', 'Did you get your quiet time in today?'], ali: ['Ali', 'Spirituality Coach', 'Did you pray Fajr this morning?'], noor: ['Noor', 'Spirituality Coach', 'Did you make time for prayer today?'], ali2: ['Ali', 'Spirituality Coach', 'Did you say your morning prayer today?'] };
  const A: [string, string, string][] = [['yes', 'Done, crushed it', 'Nice. Your streak is safe. See you tomorrow.'], ['late', 'Started late, give me 30 min', 'Okay, 30 minutes. I’ll check back.'], ['no', 'Missed it, move to tomorrow', 'Thanks for being honest. It’s on tomorrow’s plan.']];
  const ids = Object.keys(K); let k = 'kian', a = '';
  art.innerHTML = '<button type="button" class="hit idle" aria-label="Say hi to the coach"><img alt=""></button>'; const hit = $(art, '.hit');
  const coach = () => { (hit.firstElementChild as HTMLImageElement).src = `/play/goalden/${k}.svg`; bg.innerHTML = `<img class="in" src="/play/goalden/s-${k}.svg" alt="">`; once(hit, 'in2', 520); };
  const ui = () => { const f = document.activeElement as El, key = f && panel.contains(f) ? Object.entries(f.dataset)[0] : null; const [n, r, l] = K[k];
    panel.innerHTML = `<div class="cos">${ids.map((i) => `<button type="button" class="co${i === k ? ' on' : ''}" data-c="${i}" aria-label="${K[i][0]}, ${K[i][1]}" title="${K[i][0]}, ${K[i][1]}" aria-pressed="${i === k}"><img style="top:${10 - TOP[i] * 1.217}%" src="/play/goalden/${i}.svg" alt=""></button>`).join('')}</div>
      <div class="bubble" aria-live="polite"><b>${n}</b><span class="muted">${r}</span>${a ? A.find((x) => x[0] === a)![2] : l}</div>
      <div class="grp"><div class="lab">How did it go?</div>${A.map(([i, t]) => `<button type="button" class="ans${i === a ? ' on' : ''}" data-a="${i}">${t}</button>`).join('')}</div>`;
    if (key) $(panel, `[data-${key[0]}="${key[1]}"]`)?.focus({ preventScroll: true }); };
  panel.addEventListener('click', (e) => { const b = (e.target as El).closest('button') as El; if (!b) return; if (b.dataset.c) { k = b.dataset.c; a = ''; coach(); play('tick'); } else { a = b.dataset.a!; if (a === 'yes') { once(hit, 'yes', 820); burst(fx, ['#F7B733', '#1FA25A', '#fff', '#3D8BFF'], 30, 34); play('success'); } else { once(hit, 'no', 620); play(a === 'no' ? 'miss' : 'pop'); } } ui(); });
  hit.addEventListener('click', () => { once(hit, 'yes', 820); play('pop'); });
  $(root, '[data-shuffle]').addEventListener('click', () => { k = pick(ids, k); a = ''; coach(); ui(); play('tick'); });
  coach(); ui();
}

const KIND: Record<string, (c: Ctx) => Promise<void>> = { ded, monora, mylo, flame, goalden };
export function mountPlay() {
  // The Ask Brainz bar steps aside while a play section or a prototype is mid-screen.
  const seen = new Set<Element>(); delete document.documentElement.dataset.playing;
  const mid = new IntersectionObserver((es) => { es.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target))); if (seen.size) document.documentElement.dataset.playing = '1'; else delete document.documentElement.dataset.playing; }, { rootMargin: '-45% 0px -45% 0px' });
  document.querySelectorAll('.pl,.pt').forEach((x) => mid.observe(x));
  document.querySelectorAll<El>('[data-play]:not([data-up])').forEach((root) => {
    const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; io.disconnect(); if (root.dataset.up) return; root.dataset.up = '1';
      const c: Ctx = { root, stage: $(root, '[data-stage]'), bg: $(root, '[data-bg]'), art: $(root, '[data-art]'), fx: $(root, '[data-fx]'), panel: $(root, '[data-panel]'), hint: $(root, '[data-hint]') };
      KIND[root.dataset.play!](c).catch(() => { c.panel.innerHTML = '<p class="cnt">This one didn’t load. Refresh the page to try again.</p>'; });
      root.addEventListener('pointerdown', () => c.hint.classList.add('off'), { once: true });
    }, { rootMargin: '500px' });
    io.observe(root);
  });
}
