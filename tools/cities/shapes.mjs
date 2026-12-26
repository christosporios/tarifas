// What the recipes for the buildings of Thessaloniki share: arches one can look through, gables, rows of windows.
import { grow } from '../site.mjs';
import { light } from '../more.mjs';

/** The corner of a ring that is nearest to a point: corners in line with their neighbours are left out of the outlines, so their numbers say nothing. */
export const corner = (R, p) => R.reduce((best, q, i) => (Math.hypot(q[0] - p[0], q[1] - p[1]) < Math.hypot(R[best][0] - p[0], R[best][1] - p[1]) ? i : best), 0);
export const lerp = (a, b, t) => a + (b - a) * t, mid = (r) => [0, 1].map((k) => r.reduce((s, p) => s + p[k], 0) / r.length);
/** The same numbers every time, for what must not look ruled. */
export const dice = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

/** A wall with a round opening in it, from the spring of the arch up to `top`; between v0 and v1. One part, however many steps. */
export function arch(F, u, r, v0, v1, spring, top, col, { n = 10, flat = 1, ...o } = {}) {
  F.S.skin(Array.from({ length: n + 1 }, (_, k) => {
    const a = (Math.PI * k) / n, x = u - r * Math.cos(a), y = spring + r * Math.sin(a) * flat, [p, q] = [F.at(x, v1), F.at(x, v0)];
    return [[p[0], top, p[1]], [q[0], top, q[1]], [q[0], y, q[1]], [p[0], y, p[1]]];
  }), col, o);
}
/** The stones round a round opening, t wide, a little in front of the wall. */
export function ring(F, u, r, t, v0, v1, spring, col, { n = 10, ...o } = {}) {
  F.S.skin(Array.from({ length: n + 1 }, (_, k) => {
    const a = (Math.PI * k) / n, at = (q, v) => { const p = F.at(u - q * Math.cos(a), v); return [p[0], spring + q * Math.sin(a), p[1]]; };
    return [at(r + t, v1), at(r + t, v0), at(r, v0), at(r, v1)];
  }), col, o);
}
/** A ring whose corners from `line` on are drawn back by d: what lies behind an arcade. */
export function behind(R, line, d) {
  const inner = grow(R, -d), on = new Set(line);
  return R.map((p, i) => {
    if (!on.has(i)) return p;
    const n = R.length, before = on.has((i + n - 1) % n), after = on.has((i + 1) % n);
    if (before && after) return inner[i];
    // at the end of the arcade: straight back along the neighbour's wall
    const q = R[(i + (before ? 1 : n - 1)) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    return [p[0] + ((q[0] - p[0]) / l) * d, p[1] + ((q[1] - p[1]) / l) * d];
  });
}
/** Points at even distances along a line of corners. */
export function pace(line, step) {
  const far = [0];
  for (let k = 1; k < line.length; k++) far.push(far[k - 1] + Math.hypot(line[k][0] - line[k - 1][0], line[k][1] - line[k - 1][1]));
  const n = Math.max(1, Math.round(far.at(-1) / step));
  return Array.from({ length: n + 1 }, (_, i) => {
    const s = (far.at(-1) * i) / n, k = Math.max(1, far.findIndex((f) => f >= s - 1e-6)), t = (s - far[k - 1]) / (far[k] - far[k - 1] || 1);
    return [lerp(line[k - 1][0], line[k][0], t), lerp(line[k - 1][1], line[k][1], t)];
  });
}

/** How far along a wall a point is, and how far out of it. */
export const uv = (F, p) => [(p[0] - F.a[0]) * F.d[0] + (p[1] - F.a[1]) * F.d[1], (p[0] - F.a[0]) * F.n[0] + (p[1] - F.a[1]) * F.n[1]];
/** Windows with round heads, evenly along a wall. */
export const row = (F, n, w, y0, y1, o = {}) => { for (let k = 0; k < n; k++) { const a = o.from ?? 0, e = o.to ?? F.L; light(F, a + ((e - a) * (k + 0.5)) / n, w, y0, y1, o); } };
/** Walls and a roof with two slopes over them; the gables look along `dir` and are of the wall's own stuff, with the edge of the tiles round them. */
export function gabled(S, q, y0, y1, rh, wall, tiles, dir, o = {}) {
  S.prism(q, y0, y1 + rh, wall, { shape: 1, rh, dir, roof: tiles, ...o });
  S.prism(grow(q, 0.35), y1 - 0.02, y1 + rh + 0.2, tiles, { shape: 1, rh: rh + 0.08, dir });
  for (const F of S.faces(q)) if (Math.abs(Math.cos(((F.along() - dir) * Math.PI) / 180)) > 0.9) S.prism(F.quad(0.12, F.L - 0.12, 0.3, 0.38), y1 - 0.3, y1 + rh - 0.05, wall, { shape: 1, rh: rh - 0.05, dir, ...o });
}
