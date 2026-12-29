import { uniq } from './kit.js';
export const TICK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.500 4.500 4.500L19 7.500"/></svg>';
/** Mylo, drawn from the app's own parts: d = mylo.json, then colour, face and outfit. */
export const face = (d, c, f, o, vb = '0 -74 310 444') => { const [a, b] = d.col[c]; const base = d.base.replaceAll('{A}', a).replaceAll('{B}', b).replace(/<mask id="([^"]+)"[^>]*>([\s\S]*?)<\/mask>/g, '<clipPath id="$1">$2</clipPath>').replace(/mask="url/g, 'clip-path="url'); return uniq(`<svg viewBox="${vb}" fill="none"><g>${base}</g><g class="fc">${d.face[f] || ''}</g><g class="of">${d.out[o] || ''}</g></svg>`); };
