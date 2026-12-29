// What the grounds of the football clubs are written with, each in the colours of its own: tools/cities/thessaloniki-grounds.mjs, tools/famous.mjs and tools/seaside.mjs. No badges, no names of supporters' clubs: only colours, and the name of the club or the ground.
import { SLABS, grow } from './site.mjs';

const far = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]), mix = (a, b, t) => a.map((v, k) => v + (b[k] - v) * t);
/** n points along a line of corners, as far from one another. */
export function spread(line, n, closed = true) {
  const pts = closed ? [...line, line[0]] : line, l = pts.slice(1).map((p, k) => far(p, pts[k])), all = l.reduce((a, b) => a + b, 0);
  return Array.from({ length: n }, (_, i) => { let s = (all * i) / (closed ? n : n - 1 || 1), k = 0; while (k < l.length - 1 && s > l[k]) s -= l[k++]; return mix(pts[k], pts[k + 1], Math.min(1, s / l[k])); });
}
/** Where a ray from c through p leaves a ring. */
function leaves(c, p, ring) {
  const d = [p[0] - c[0], p[1] - c[1]];
  let t = 1;
  ring.forEach((a, i) => { const b = ring[(i + 1) % ring.length], e = [b[0] - a[0], b[1] - a[1]], w = [a[0] - c[0], a[1] - c[1]], q = d[0] * e[1] - d[1] * e[0], s = (w[0] * d[1] - w[1] * d[0]) / q; if (s >= 0 && s <= 1) t = Math.max(t, (w[0] * e[1] - w[1] * e[0]) / q); });
  return mix(c, p, t);
}
/** Seats round a pitch, in n blocks from its edge up to the rim of the ground: color(k) for each. */
export function terraces(S, inner, y1, color, n, outer) {
  const c = [0, 1].map((k) => inner.reduce((s, p) => s + p[k], 0) / inner.length), I = spread(inner, n), O = I.map((p) => leaves(c, p, grow(outer, -1.2)));
  for (let k = 0; k < n; k++) { const e = (k + 1) % n, at = (p, y) => [p[0], y, p[1]]; S.skin([[I, 1.6], [O, y1]].map(([r, y]) => [at(r[k], y), at(r[e], y), at(r[e], y - 1), at(r[k], y - 1)]), [color(k), 0x9c968a, 0x9c968a, 0x9c968a]); }
  S.prism(inner, 0, 1.9, 0xd8d5cc, { holes: [grow(inner, -0.4)] });
}
/** Seats of a straight stand, in blocks of some 5 m along it: from v0, y0 high, back to v1, y1 high. color(k, n) for each. */
export function seats(S, F, v0, v1, y0, y1, color, n = Math.round(F.L / 5.5)) {
  const w = F.L / n;
  for (let k = 0; k < n; k++) S.skin([[v0, y0], [v1, y1]].map(([v, y]) => [[k, y], [k + 1, y], [k + 1, y - 1], [k, y - 1]].map(([i, t]) => { const [x, z] = F.at(i * w, v); return [x, t, z]; })), [color(k, n), 0x9c968a, 0x9c968a, 0x9c968a]);
}
/** The outside of a round ground: a wall under the stands, slanting ribs in front of it, and a band along the top with a thin line in it. */
export function rim(S, outer, inner, h, { wall, rib, band, line, ribs = 6, gate, high = 3 }) {
  const back = grow(outer, -1.6);
  S.prism(back, 0, h - high, wall, { pat: [SLABS, 3.5, 3], holes: [grow(back, -0.6)] }), S.prism(grow(back, 0.06), 0, 1.1, rib, { holes: [grow(back, -0.5)] });
  S.prism(outer, h - high, h, band, { holes: [grow(outer, -1.7)] }), S.prism(grow(outer, 0.07), h - high, h - high + 0.35, line, { holes: [grow(outer, -0.3)] });
  for (const [i, F] of S.around(outer).entries()) {
    const n = Math.max(1, Math.round(F.L / ribs));
    for (let k = 0; k < n; k++) {
      const u = (F.L * (k + 0.5)) / n, P = (v, y) => [-0.24, 0.24].map((e) => { const p = F.at(u + e, v); return [p[0], y, p[1]]; });
      S.skin([[P(-1.6, 0), P(-1.1, 0)], [P(-1.6, h - high), P(0, h - high)]].map(([a, b]) => [a[0], a[1], b[1], b[0]]), rib);
    }
    if (F.L > 6.5 && i % 2) F.box(F.L / 2 + 1, F.L / 2 + 3.6, -1.6, -1.45, 0, 3.1, gate, { pat: [SLABS, 0.48, 3.1] });
  }
}
/** A board with a name on it, on a wall. The letters are as high as the board, or as its width lets them be. */
export function board(F, text, u, w, y0, y1, col, ink, v = 0.5) {
  F.box(u - w / 2, u + w / 2, v - 0.5, v, y0, y1, col, { flood: 0.8 }), F.sign(text, u, v, (y0 + y1) / 2, Math.min((y1 - y0) * 0.72, (w - 1.6) / (0.68 * text.length)), ink, { glow: 1 });
}
/** Flags on poles along a line, every so many metres, each in two stripes. */
export function flags(S, line, y, step, [a, b], fits = () => true, closed = true) {
  const pts = closed ? [...line, line[0]] : line, n = Math.max(2, Math.round(pts.slice(1).reduce((s, p, k) => s + far(p, pts[k]), 0) / step));
  spread(line, n, closed).filter(fits).forEach(([x, z], k) => {
    const F = S.face([x, z], [x + 0.9, z + 0.45], [x, z + 9]);
    F.box(-0.05, 0.05, -0.05, 0.05, y - 0.5, y + 4.6, 0xc9cccc);
    for (const [i, c] of (k % 2 ? [a, b, a] : [b, a, b]).entries()) F.box(0.05 + i * 0.7, 0.75 + i * 0.7, -0.02, 0.02, y + 3.1 - i * 0.08, y + 4.5 - i * 0.08, c);
  });
}
/** A roof over a straight stand that hangs from steel behind it: from v0 over the seats, y0 high, to v1 outside, y1 high. */
export function roof(S, F, v0, v1, y0, y1, steel, sheet, { n = Math.round(F.L / 8.5), foot = -3 } = {}) {
  const at = (u, v, y) => { const [x, z] = F.at(u, v); return [x, y, z]; }, bar = (u, [va, ya], [vb, yb], r) => S.skin([[va, ya], [vb, yb]].map(([v, y]) => { const l = Math.hypot(vb - va, yb - ya), dv = (-(yb - ya) / l) * r, dy = ((vb - va) / l) * r; return [at(u - r, v + dv, y + dy), at(u + r, v + dv, y + dy), at(u + r, v - dv, y - dy), at(u - r, v - dv, y - dy)]; }), steel, { flood: 0.5 });
  S.skin([[v1, y0], [(v0 + v1) / 2, (y0 + y1) / 2 + 0.8], [v0, y1]].map(([v, y]) => [at(-0.8, v, y + 0.3), at(F.L + 0.8, v, y + 0.3), at(F.L + 0.8, v, y), at(-0.8, v, y)]), [sheet, steel, 0xc4c8c8, steel], { flood: 0.5 });
  for (let k = 0; k <= n; k++) {
    const u = 0.4 + ((F.L - 0.8) * k) / n, w = v1 - 2.4;
    bar(u, [v1, foot], [v1, y0 + 2.6], 0.22), bar(u, [w, y0 - 8], [w, y0 + 0.4], 0.2), bar(u, [v1, y0 - 8], [w, y0], 0.14), bar(u, [v1, y0 + 2.6], [(v0 + v1) / 2, (y0 + y1) / 2 + 1], 0.2);
    bar(u, [w, y0 - 3], [(v0 + v1) / 2, (y0 + y1) / 2 + 0.6], 0.18);
  }
}
