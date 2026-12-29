// The very first thing fun mode shows after classic: the same page, as a picture, already trembling.
// It runs before any styles or code have loaded, so there is no blank moment. The 3D scene takes over from it.
(function () {
  var w = window, d = document, h = d.documentElement, n, src = '';
  try { n = JSON.parse(sessionStorage.getItem('ride')); } catch (e) {}
  if (!n || n.to !== 'fun' || Date.now() - n.t > 2e4) return;
  h.classList.add('ride'); if (n.dark) h.classList.add('n');
  if (!n.pic || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  try { src = sessionStorage.getItem('ride-pic') || ''; sessionStorage.removeItem('ride-pic'); } catch (e) {}
  if (!src) return; try { sessionStorage.removeItem('ride'); } catch (e) {}
  var el = d.createElement('div'), img = new Image(), k = [], i, a; el.id = 'wall'; el.setAttribute('aria-hidden', 'true');
  el.style.cssText = 'position:fixed;inset:0;z-index:2147483000;overflow:hidden;background:' + (n.dark ? '#0b0b0c' : '#fff');
  img.decoding = 'sync'; img.alt = ''; img.src = src; img.style.cssText = 'position:absolute;left:0;top:0;width:' + n.W + 'px;height:' + n.H + 'px;max-width:none'; el.appendChild(img); d.body.appendChild(el);
  for (i = 0; i < 41; i++) { a = .25 + .75 * Math.min(1, i / 30); k.push({ translate: ((Math.random() * 2 - 1) * a).toFixed(2) + 'px ' + ((Math.random() * 2 - 1) * a).toFixed(2) + 'px' }); }
  img.animate(k, { duration: 1500, iterations: Infinity, direction: 'alternate' });
  // On a slow connection the headlights start breathing behind the page, so the wait feels like something on its way.
  var g = d.createElement('div'), u = Math.min(innerWidth, innerHeight), b = function (x) { return 'radial-gradient(circle at calc(50% + ' + x + 'px) 64%, rgba(255,226,160,.95), rgba(255,206,120,.42) ' + u * .07 + 'px, rgba(255,206,120,0) ' + u * .3 + 'px)'; };
  g.style.cssText = 'position:absolute;inset:0;opacity:0;background:' + b(-u * .1) + ',' + b(u * .1); el.appendChild(g);
  var br = g.animate([{ opacity: 0 }, { opacity: .85, offset: .55 }, { opacity: .25 }], { duration: 1500, delay: 900, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' });
  w.__wall = { el: el, img: img, src: src, note: n, off: function () { var o = getComputedStyle(g).opacity; img.remove(); el.style.background = 'none'; el.style.pointerEvents = 'none'; br.cancel(); if (+o < .02) el.remove(); else g.animate([{ opacity: o }, { opacity: 0 }], { duration: 420, easing: 'ease-out' }).finished.then(function () { el.remove(); }); } };
})();
