// ASCII prints from the shop, same generator as the Figma file.
export function asciiArt(kind: string, cols: number, rows: number) {
  let s = kind.length * 99991; const R = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const out: string[] = []; const D = ' .:-=+*#%@';
  for (let y = 0; y < rows; y++) { let l = ''; for (let x = 0; x < cols; x++) { let ch = ' '; const u = x / cols, v = y / rows;
    if (kind === 'lagos') { const bw = 4; const bi = Math.floor(x / bw); const h = .35 + ((Math.sin(bi * 12.9898) * 43758.5453 % 1 + 1) % 1) * .45;
      if (v > .86) ch = (x + y) % 3 ? '~' : '-'; else if (v > 1 - h) ch = x % bw === 0 ? '|' : y % 2 === 0 && x % 2 === 1 && R() < .6 ? ':' : '#'; else ch = R() < .03 ? '.' : ' ';
      if (Math.hypot(u - .78, (v - .16) * 1.7) < .07) ch = '@'; }
    else if (kind === 'tide') { const w = Math.sin(u * 14 + v * 9) + Math.sin(u * 6 - v * 14) * .6; const k = Math.max(0, Math.min(9, Math.floor((w + 1.6) / 3.2 * 9 * (.3 + v)))); ch = D[k]; }
    else if (kind === 'sun') { const d = Math.hypot(u - .5, (v - .42) * 1.9); if (v > .62) { const k = Math.floor((Math.sin(u * 40 + v * 10) + 1) * 2 + (v - .62) * 8); ch = D[Math.min(9, k)]; } else ch = d < .2 ? '@' : d < .24 ? '%' : d < .3 ? (R() < .5 ? '*' : '+') : d < .4 ? (R() < .15 ? '.' : ' ') : ' '; }
    else if (kind === 'brainz') { const dx = (u - .5) / .36, dy = (v - .5) / .42; const bump = .06 * Math.sin(Math.atan2(dy, dx) * 7); const r = Math.hypot(dx, dy * 1.05);
      const eye = Math.hypot(u - .39, (v - .5) * 1.2) < .045 || Math.hypot(u - .61, (v - .5) * 1.2) < .045; const mouth = Math.abs(v - .66 - (u - .5) ** 2 * 1.4) < .018 && Math.abs(u - .5) < .09;
      if (r < 1 + bump * (dy < 0 ? 1 : 0)) ch = eye || mouth ? ' ' : r > .9 + bump ? '@' : D[3 + Math.floor(R() * 5)]; }
    l += ch; } out.push(l); }
  return out.join('\n');
}
export const PRINTS: Record<string, { kind: string; bg: string; fg: string }> = {
  'lagos-at-3am': { kind: 'lagos', bg: '#101010', fg: '#F3C969' },
  'low-tide': { kind: 'tide', bg: '#F3EEE3', fg: '#1F5E8C' },
  'harmattan-sun': { kind: 'sun', bg: '#F26B2A', fg: '#FFF1DC' },
  'brainz-in-type': { kind: 'brainz', bg: '#141414', fg: '#FF6B7D' },
};
