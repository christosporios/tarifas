// Small things to do with the line of a street, for the tools that draw roads.

/** The points of a street as seen from the junction n: { pts, cum (metres to each), back: it is the other way round }. */
export function fromNode(e, n) {
  const back = e.a !== n, pts = back ? [...e.pts].reverse() : [...e.pts], cum = [0];
  for (let k = 1; k < pts.length; k++) cum.push(cum[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
  return { pts, cum, back };
}
/** A place every so many metres along a line up to `end`: { x, z, dx, dz, s }. The way it goes changes smoothly at its corners. */
export function resample(pts, step, end) {
  const cum = [0];
  for (let k = 1; k < pts.length; k++) cum.push(cum[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
  const L = cum.at(-1), at = (s) => {
    let k = 1;
    while (k < pts.length - 1 && cum[k] < s) k++;
    const t = Math.min(1, Math.max(0, (s - cum[k - 1]) / (cum[k] - cum[k - 1] || 1)));
    return [pts[k - 1][0] + (pts[k][0] - pts[k - 1][0]) * t, pts[k - 1][1] + (pts[k][1] - pts[k - 1][1]) * t];
  }, n = Math.max(1, Math.round(Math.min(end, L) / step)), out = [];
  for (let k = 0; k <= n; k++) {
    const s = (Math.min(end, L) * k) / n, [x, z] = at(s), a = at(Math.max(0, s - 2.5)), b = at(Math.min(L, s + 2.5)), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    out.push({ x, z, dx: (b[0] - a[0]) / l, dz: (b[1] - a[1]) / l, s });
  }
  return out;
}
/** So many metres to the right of such a place. */
export const side = ({ x, z, dx, dz }, d) => [x - dz * d, z + dx * d];
