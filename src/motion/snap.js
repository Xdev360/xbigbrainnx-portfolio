// Takes a picture of the page exactly as it stands, so the danfo has something real to drive through.
// The page is copied, everything it needs (fonts, pictures, canvases) is packed inside it, and the browser draws it once.
const memo = new Map(), RAF = window.requestAnimationFrame.bind(window);
const data = (u) => { if (!memo.has(u)) memo.set(u, fetch(u).then((r) => (r.ok ? r.blob() : Promise.reject(r.status))).then((b) => new Promise((ok, no) => { const f = new FileReader(); f.onload = () => ok(f.result); f.onerror = no; f.readAsDataURL(b); })).catch(() => '')); return memo.get(u); };
const CSSURL = /url\(\s*(["']?)(?!data:|#)([^"')]+)\1\s*\)/g;
const inView = (r, m = 0, w = window) => r.width > 0 && r.height > 0 && r.bottom > -m && r.right > -m && r.top < w.innerHeight + m && r.left < w.innerWidth + m;

/** Every style rule on the page as text, with only the fonts that are really in use. */
async function styles(D = document) {
  const live = new Set([...D.fonts].filter((f) => f.status === 'loaded').map((f) => [f.family.replace(/["']/g, ''), f.weight, f.style, f.unicodeRange].join('|'))), out = [];
  const add = async (rules, base) => { const parts = []; for (const r of rules) {
    if (r.type === 5) { const g = (k, d) => r.style.getPropertyValue(k) || d, key = [g('font-family').replace(/["']/g, ''), g('font-weight', 'normal'), g('font-style', 'normal'), g('unicode-range', 'U+0-10FFFF')].join('|'); if (![...live].some((k) => k.toLowerCase().replace(/\s/g, '') === key.toLowerCase().replace(/\s/g, ''))) continue; }
    if (r.type === 7 || r.type === 8) continue; parts.push([r.cssText, r.parentStyleSheet?.href || base]); } return parts; };
  for (const s of D.styleSheets) { try { out.push(...await add(s.cssRules, s.href || D.baseURI)); } catch {} }
  const done = await Promise.all(out.map(async ([t, b]) => { if (/woff2/.test(t)) t = t.replace(/,\s*url\([^)]*\.woff["']?\)\s*format\([^)]*\)/g, ''); const f = [...t.matchAll(CSSURL)]; for (const m of f) { const d = await data(new URL(m[2], b).href); t = t.split(m[0]).join(d ? `url("${d}")` : 'none'); } return t; }));
  return done.join('\n').replace(/:root\b/g, 'html');
}
let sheet = null; /** Gets the slow part ready early, when the pointer is on its way to the switch. */
export const ready = () => { sheet ||= styles(); document.querySelectorAll('img').forEach((i) => { if (i.currentSrc && !i.currentSrc.startsWith('data:') && inView(i.getBoundingClientRect(), 80)) data(i.currentSrc); }); return sheet; };

/** win: which window to draw. Little windows inside the page (the village, the Mylo app) are drawn the same way, one level down. */
export async function snap({ skip = null, max = 2880, win = window } = {}) {
  const top = win === window, document = win.document, getComputedStyle = win.getComputedStyle.bind(win), W = win.innerWidth, H = win.innerHeight, css = await (top ? sheet || ready() : styles(document)), html = document.documentElement, stuck = [], scrollX = win.scrollX, scrollY = win.scrollY;
  /* canvases that draw with WebGL only hold their picture inside the frame that drew it */
  const shots = await new Promise((ok) => (top ? RAF : win.requestAnimationFrame.bind(win))(() => { const m = new Map(); document.querySelectorAll('canvas').forEach((c) => { if (c.id === 'ride' || !inView(c.getBoundingClientRect(), 0, win)) return; try { m.set(c, c.toDataURL()); } catch {} }); ok(m); }));
  document.querySelectorAll('body *').forEach((e) => { if (getComputedStyle(e).position === 'sticky') { const a = e.getBoundingClientRect().top, o = e.style.position; e.style.position = 'relative'; const t = e.style.top; e.style.top = '0px'; stuck.push([e, a - e.getBoundingClientRect().top]); e.style.position = o; e.style.top = t; } });
  const copy = html.cloneNode(true), A = [...html.querySelectorAll('*')], B = [...copy.querySelectorAll('*')], to = new Map(A.map((e, i) => [e, B[i]])), jobs = [], dead = [];
  /* anything halfway through an animation is frozen where it is */
  const moving = new Set(); document.getAnimations().forEach((a) => { const e = a.effect?.target; if (e && !a.effect.pseudoElement && !(skip && skip === e)) moving.add(e); }); moving.forEach((e) => { const c = to.get(e), s = getComputedStyle(e); if (!c?.style) return; for (const k of ['opacity', 'transform', 'translate', 'rotate', 'scale', 'filter', 'clip-path', 'background-color', 'color', 'stroke-dashoffset']) c.style.setProperty(k, s.getPropertyValue(k), 'important'); });
  stuck.forEach(([e, d]) => { const c = to.get(e); c.style.setProperty('position', 'relative', 'important'); c.style.setProperty('top', d + 'px', 'important'); });
  A.forEach((e, i) => {
    const c = B[i], t = e.tagName; if (/^(SCRIPT|NOSCRIPT|TEMPLATE|STYLE|LINK|META|TITLE|BASE)$/.test(t) || e.id === 'ride') { dead.push(c); return; }
    if (e.scrollTop > 0 && e !== document.body && c.firstElementChild) c.firstElementChild.style.marginTop = `calc(${getComputedStyle(e.firstElementChild).marginTop} - ${e.scrollTop}px)`;
    const own = e.getAttribute('style'); if (own && /url\(/.test(own)) jobs.push(Promise.all([...own.matchAll(CSSURL)].map(async (m) => { const d = await data(new URL(m[2], document.baseURI).href), now = c.getAttribute('style'); c.setAttribute('style', now.split(m[2]).join(d || '')); })));
    if (t === 'INPUT' || t === 'TEXTAREA') { c.setAttribute('value', e.value); if (t === 'TEXTAREA') c.textContent = e.value; if (e.checked) c.setAttribute('checked', ''); return; }
    if (!/^(IMG|CANVAS|VIDEO|IFRAME|SOURCE)$/.test(t)) return; if (t === 'SOURCE') { dead.push(c); return; }
    const r = e.getBoundingClientRect(), im = (u) => { const n = document.createElement('img'), s = getComputedStyle(e); for (const a of c.attributes) if (!/^(src|srcset|srcdoc|allow|sandbox|loading)$/.test(a.name)) n.setAttribute(a.name, a.value); for (const k of ['width', 'height', 'object-fit', 'position', 'top', 'right', 'bottom', 'left', 'margin', 'transform', 'transform-origin', 'translate', 'rotate', 'scale', 'border-radius', 'z-index', 'max-width', 'min-width', 'max-height', 'opacity', 'filter']) n.style.setProperty(k, s.getPropertyValue(k), 'important'); if (s.display === 'inline') n.style.display = 'inline-block'; if (u) n.src = u; c.replaceWith(n); };
    if (t === 'IMG') { c.removeAttribute('srcset'); c.removeAttribute('sizes'); c.removeAttribute('loading'); c.removeAttribute('decoding'); if (!inView(r, 4, win)) { c.setAttribute('width', e.offsetWidth); c.setAttribute('height', e.offsetHeight); c.style.width = getComputedStyle(e).width; c.style.height = getComputedStyle(e).height; c.removeAttribute('src'); } else if (!e.currentSrc.startsWith('data:')) jobs.push(data(e.currentSrc).then((d) => c.setAttribute('src', d))); return; }
    if (t === 'CANVAS') return im(shots.get(e)); if (t === 'VIDEO') { let u = ''; try { if (inView(r, 0, win) && e.readyState > 1) { const k = document.createElement('canvas'); k.width = e.videoWidth; k.height = e.videoHeight; k.getContext('2d').drawImage(e, 0, 0); u = k.toDataURL('image/jpeg', .9); } } catch {} if (!u && e.poster && inView(r, 0, win)) return jobs.push(data(e.poster).then(im)); return im(u); }
    /* a window inside the page */
    if (!top || !inView(r, 0, win) || !e.contentDocument?.body) return im(''); jobs.push(Promise.race([snap({ win: e.contentWindow, max: Math.min(1600, e.contentWindow.innerWidth * 2) }).then((p) => p.src), new Promise((k) => setTimeout(() => k(''), 900))]).catch(() => '').then(im)); });
  await Promise.all(jobs); dead.forEach((e) => e.remove()); const w = document.createTreeWalker(copy, NodeFilter.SHOW_COMMENT), cm = []; while (w.nextNode()) cm.push(w.currentNode); cm.forEach((n) => n.remove());
  const st = document.createElement('style'); st.textContent = css + `\nhtml,body{overflow:hidden!important}html{display:block;width:${W}px;height:${H}px;position:relative}body{position:relative;top:${-scrollY}px;left:${-scrollX}px;min-height:${H}px;width:${html.clientWidth}px}*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}`; copy.querySelector('head').append(st);
  const x = new XMLSerializer().serializeToString(copy).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, ''), svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><foreignObject x="0" y="0" width="${W}" height="${H}">${x}</foreignObject></svg>`;
  const img = new Image(); await new Promise((ok, no) => { img.onload = ok; img.onerror = () => no(new Error('the page could not be drawn')); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); }); try { await img.decode(); } catch {}
  const r = Math.min(Math.min(2, window.devicePixelRatio || 1), max / W), c = document.createElement('canvas'); c.width = Math.round(W * r); c.height = Math.round(H * r); const g = c.getContext('2d'); g.fillStyle = getComputedStyle(html).getPropertyValue('--base').trim() || (/, 0\)$/.test(getComputedStyle(document.body).backgroundColor) ? '#fff' : getComputedStyle(document.body).backgroundColor); g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
  return { src: c.toDataURL('image/jpeg', .93), W, H, r };
}
