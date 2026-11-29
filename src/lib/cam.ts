// Camera maths for the product films. A "view" is the part of a screen image that fills a
// viewport. Regions are fractions [x0, y0, x1, y1] of the image.
export type R = [number, number, number, number];

// Grow a region so it fills a viewport of aspect `a` (w/h) without stretching.
// anchor 'c' grows around the centre, 't' keeps the top edge (phones scroll from the top).
export function cover(r: R, a: number, W: number, H: number, anchor: 'c' | 't' = 'c'): R {
  let [x0, y0, x1, y1] = r;
  let rw = (x1 - x0) * W, rh = (y1 - y0) * H;
  const cx = (x0 + x1) / 2 * W, cy = (y0 + y1) / 2 * H;
  if (rw / rh > a) rh = rw / a; else rw = rh * a;
  rw = Math.min(rw, W); rh = Math.min(rh, H);
  let nx0 = cx - rw / 2, ny0 = anchor === 't' ? y0 * H : cy - rh / 2;
  nx0 = Math.max(0, Math.min(W - rw, nx0)); ny0 = Math.max(0, Math.min(H - rh, ny0));
  return [nx0 / W, ny0 / H, (nx0 + rw) / W, (ny0 + rh) / H];
}

// CSS for an <img> inside an overflow:hidden viewport so that region `v` fills it.
export const imgStyle = (v: R) => {
  const w = v[2] - v[0], h = v[3] - v[1];
  return { left: `${(-v[0] / w) * 100}%`, top: `${(-v[1] / h) * 100}%`, width: `${100 / w}%` };
};
export const imgCss = (v: R) => { const s = imgStyle(v); return `left:${s.left};top:${s.top};width:${s.width}`; };
