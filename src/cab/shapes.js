// What the things and the hair of the rare passengers are made of (guests.js, costumes.js): pipes, turned things, flat things and locks of hair, all of which end up in the one shape of a passenger.
// Numbers count from between the eyes: x forward, y up, z right.
import * as THREE from 'three';
import { SMALL } from '../level.js';

export const PROP = 10, GLOW = 11, STRAND = 12; // more kinds of surface, after those of passenger.js: a thing in its own colour, one that gives light, and single hairs
export const V = (...a) => new THREE.Vector3(...a), C = (h) => new THREE.Color(h), few = (n) => Math.round(n * (SMALL ? 0.45 : 1));
export const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const lerp = (a, b, t) => a + (b - a) * t;
export const line = (P, x) => { let i = 1; while (i < P.length - 1 && x > P[i][0]) i++; return lerp(P[i - 1][1], P[i][1], sm(P[i - 1][0], P[i][0], x)); };

// ---------------------------------------------------------------- things
/** Whose colour is a METAL mirrors what is round it. The surface (passenger.js) knows it by a red below nothing. */
export const METAL = (h) => Object.assign(C(h), { metal: true });
export const paint = (c, k = 1) => [(c.metal ? -1 : 1) * c.r * k, c.g * k, c.b * k];
/** Round and round an axis. rows: [height, radius, colour, shine]. m: where it stands. lift: 1 if it is in the hand, along: if on the head, from: the point of the face it moves with. */
export function lathe(out, m, rows, n = 18, slot = PROP, { lift = 1, along = 0, from = -1 } = {}) {
  out.grid(out.smooth(rows.map(([h, r, c, dull = 0.5]) => Array.from({ length: n + 1 }, (_, i) => { const w = (i / n) * Math.PI * 2, p = V(Math.cos(w) * r, h, Math.sin(w) * r).applyMatrix4(m); return { p: p.toArray(), part: [slot + dull * 0.9, ...paint(c)], from }; }))), false, along, lift);
}
/** A pipe through these places. r: how thick, or how thick at each of them. */
export function pipe(out, m, pts, r, colour, n = 7, dull = 0.4, slot = PROP, { lift = 1, along = 0, from = -1 } = {}) {
  const Q = pts.map((p) => V(...p).applyMatrix4(m)), rows = Q.map((p, i) => {
    const t = Q[Math.min(Q.length - 1, i + 1)].clone().sub(Q[Math.max(0, i - 1)]).normalize(), s = Math.abs(t.y) < 0.9 ? V(0, 1, 0).cross(t).normalize() : V(1, 0, 0).cross(t).normalize(), w = t.clone().cross(s), c = typeof colour === 'function' ? colour(i) : colour, R = typeof r === 'function' ? r(i) : r;
    return Array.from({ length: n + 1 }, (_, k) => { const a = (k / n) * Math.PI * 2; return { p: p.clone().addScaledVector(s, Math.cos(a) * R).addScaledVector(w, Math.sin(a) * R).toArray(), part: [slot + dull * 0.9, ...paint(c)], from }; });
  });
  out.grid(out.smooth(rows), false, along, lift);
}
/** A flat thing with round corners: half its width and height, how thick, its colour in front and behind. */
export function slab(out, m, [a, b, thick], corner, front, back, dull = [0.2, 0.2], slot = [PROP, PROP], { lift = 1, along = 0 } = {}) {
  const N = a + b > 0.05 ? 28 : a + b > 0.02 ? 16 : 8, edge = (k) => Array.from({ length: N + 1 }, (_, i) => { const w = (i / N) * Math.PI * 2, [c, s] = [Math.cos(w), Math.sin(w)].map((v) => (Math.abs(v) < 1e-9 ? 0 : v)), e = 2 / (2 + (Math.min(a, b) / corner) * 1.6); return [Math.sign(c) * Math.abs(c) ** e * a * k, Math.sign(s) * Math.abs(s) ** e * b * k]; });
  const z = thick / 2, B = 0.0014, ring = (k, h, c, d, s) => edge(k).map(([x, y]) => ({ p: V(x, y, h).applyMatrix4(m).toArray(), part: [s + d * 0.9, ...paint(c)] })), k1 = 1 - B / a;
  out.grid(out.smooth([ring(0.001, z, front, dull[0], slot[0]), ring(k1 * 0.97, z, front, dull[0], slot[0])]), false, along, lift);
  out.grid(out.smooth([ring(k1 * 0.97, z, back, dull[1], slot[1]), ring(k1, z, back, dull[1], slot[1]), ring(1, z - B, back, dull[1], slot[1]), ring(1, B - z, back, dull[1], slot[1]), ring(k1, -z, back, dull[1], slot[1]), ring(0.001, -z, back, dull[1], slot[1])]), false, along, lift);
}
/** A line drawn on something. line: [u, v], half: half its width there, at: (u, v) gives [where that is, outwards], step: how long a piece may be without a bend. */
export function ink(out, line, half, at, colour, dull = 0.6, { lift = 0, along = 0, step = 9, slot = PROP } = {}) {
  const pts = line.flatMap(([u, v], i) => { if (!i) return [[u, v]]; const [a, b] = line[i - 1], k = Math.ceil(Math.hypot(u - a, v - b) / step); return Array.from({ length: k }, (_, j) => [lerp(a, u, (j + 1) / k), lerp(b, v, (j + 1) / k)]); }), n = pts.length - 1, two = pts.map(([u, v], i) => {
    const [a, b] = pts[Math.min(n, i + 1)], [c, d] = pts[Math.max(0, i - 1)], l = Math.hypot(a - c, b - d) || 1;
    return [1, -1].map((e) => { const [p, o] = at(u - (e * half * (b - d)) / l, v + (e * half * (a - c)) / l); return { p: p.toArray(), n: o.toArray(), part: [slot + dull * 0.9, ...paint(colour)] }; });
  });
  out.grid(two, false, along, lift);
}
const arc = (x, y, r, from, to, n = 12, k = 1) => Array.from({ length: n + 1 }, (_, i) => { const w = lerp(from, to, i / n); return [x + Math.cos(w) * r, y + Math.sin(w) * r * k]; });
/** What can be written, each in a box of one by one. */
const GLYPHS = {
  Β: [[[0.1, 0], [0.1, 1]], [[0.1, 1], ...arc(0.45, 0.76, 0.32, 1.57, -1.57, 6, 0.75), [0.1, 0.52]], [[0.1, 0.52], ...arc(0.5, 0.26, 0.36, 1.57, -1.57, 6, 0.72), [0.1, 0]]], Ι: [[[0.5, 0], [0.5, 1]]], Ο: [arc(0.5, 0.5, 0.45, 0, 6.2832, 14, 1.1)], Γ: [[[0.15, 0], [0.15, 1]], [[0.15, 1], [0.9, 1]]], Ρ: [[[0.1, 0], [0.1, 1]], [[0.1, 1], ...arc(0.5, 0.74, 0.36, 1.57, -1.57, 6, 0.72), [0.1, 0.48]]], Κ: [[[0.1, 0], [0.1, 1]], [[0.1, 0.4], [0.9, 1]], [[0.35, 0.6], [0.95, 0]]],
  Φ: [[[0.5, 0], [0.5, 1]], arc(0.5, 0.5, 0.42, 0, 6.2832, 16, 0.72)], Ε: [[[0.1, 0], [0.1, 1]], [[0.1, 1], [0.85, 1]], [[0.1, 0.5], [0.75, 0.5]], [[0.1, 0], [0.85, 0]]], Τ: [[[0, 1], [1, 1]], [[0.5, 1], [0.5, 0]]], Α: [[[0, 0], [0.5, 1]], [[0.5, 1], [1, 0]], [[0.2, 0.35], [0.8, 0.35]]],
  Χ: [[[0.05, 0], [0.95, 1]], [[0.05, 1], [0.95, 0]]], Λ: [[[0, 0], [0.5, 1]], [[0.5, 1], [1, 0]]], Υ: [[[0, 1], [0.5, 0.5]], [[1, 1], [0.5, 0.5]], [[0.5, 0.5], [0.5, 0]]], Μ: [[[0.05, 0], [0.05, 1]], [[0.05, 1], [0.5, 0.35]], [[0.5, 0.35], [0.95, 1]], [[0.95, 1], [0.95, 0]]],
  R: [[[0.1, 0], [0.1, 1]], [[0.1, 1], ...arc(0.5, 0.74, 0.36, 1.57, -1.57, 6, 0.72), [0.1, 0.48]], [[0.45, 0.48], [0.95, 0]]], D: [[[0.1, 0], [0.1, 1]], [[0.1, 1], ...arc(0.42, 0.5, 0.48, 1.57, -1.57, 9, 1.04), [0.1, 0]]],
  8: [arc(0.5, 0.76, 0.34, 0, 6.2832, 14, 0.7), arc(0.5, 0.26, 0.4, 0, 6.2832, 14, 0.65)], 4: [[[0.72, 0], [0.72, 1]], [[0.72, 1], [0, 0.32]], [[0, 0.32], [1, 0.32]]], 1: [[[0.15, 0.74], [0.55, 1]], [[0.55, 1], [0.55, 0]]], 2: [[...arc(0.5, 0.68, 0.42, 2.9, -0.55, 10, 0.75), [0.05, 0]], [[0.05, 0], [0.95, 0]]],
};
/** text: written so high from (u, v) on, each letter so wide, with a gap. */
export function write(out, text, [u, v], [wide, high, gap], half, at, colour, dull, o) {
  [...text].forEach((c, i) => (GLYPHS[c] || []).forEach((l) => ink(out, l.map(([x, y]) => [u + i * (wide + gap) + x * wide, v + y * high]), half, at, colour, dull, o)));
}
/** A place given by where its x and y point. */
export const place = (at, x, y) => { const X = x.clone().normalize(), Z = X.clone().cross(y).normalize(); return new THREE.Matrix4().makeBasis(X, Z.clone().cross(X), Z).setPosition(at); };
export const inHand = (G, p) => V(...p).applyMatrix4(G.hand);
export const dirIn = (G, p) => V(...p).transformDirection(G.hand);
/** The glass stands upright in the hand once the arm is up. Its x points to the mouth. */
export const glassIn = (G) => { const up = G.down.clone().negate(), c = inHand(G, [G.b0, -0.024, G.R + 0.001]), x = dirIn(G, [0, 0, 1]); return place(c, x.addScaledVector(up, -x.dot(up)), up); };

// ---------------------------------------------------------------- hair, one lock at a time
export const TASH = 0, FUR = 1, HEAD = 2;
/** A lock: a ribbon through these places, on which the shader draws the single hairs and frays the tip. out1: where outwards is, at each place. wide: half its width, by how far along. kind: whose colour. tone, shade: 0 to 1. */
export function lock(out, pts, away, wide, { kind, tone, shade, seed, along = 1, from = -1, lift = 0 }) {
  const n = pts.length - 1, t = V(), s = V();
  out.grid(pts.map((p, i) => {
    const k = i / n, o = away[i] || away[0];
    t.copy(pts[Math.min(n, i + 1)]).sub(pts[Math.max(0, i - 1)]).normalize(), s.crossVectors(t, o).normalize();
    return [-1, 1].map((e) => ({ p: p.clone().addScaledVector(s, e * wide(k)).toArray(), n: o.clone().addScaledVector(s, e * 0.5).normalize().toArray(), part: [STRAND + 0.9 * (typeof shade === 'function' ? shade(k) : shade), kind + 0.98 * tone, e, Math.floor(seed * 200) * 2 + Math.min(k, 0.999)], along: typeof along === 'function' ? along(k) : along, from }));
  }), false, 1, lift);
}
/** Where the skin is at (z, y), on the front of this face: how far forward, and the nearest point of it. */
export function skinAt(P, ids) {
  const cells = new Map(), key = (z, y) => Math.round(z / 0.006) * 1000 + Math.round(y / 0.006);
  for (const i of ids) { const k = key(P[i * 3 + 2], P[i * 3 + 1]); (cells.get(k) || cells.set(k, []).get(k)).push(i); }
  return (z, y, wide = 0.011) => {
    const near = [];
    for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) for (const i of cells.get(key(z + a * 0.006, y + b * 0.006)) || []) { const d = Math.hypot(P[i * 3 + 2] - z, P[i * 3 + 1] - y); if (d < wide * 1.5) near.push([d, P[i * 3], i]); }
    if (!near.length) return { x: 0, near: -1 };
    const top = near.reduce((m, [d, x]) => (d < wide ? Math.max(m, x) : m), -1), q = near.filter(([, x]) => x > top - 0.016); // not what lies folded behind it, as at the eyes and in the mouth
    let sum = 1e-9, x = 0;
    for (const [d, v] of q) { const w = Math.max(0, 1 - d / (wide * 1.5)) ** 2; (sum += w), (x += w * v); }
    return { x: x / sum, near: q.reduce((m, v) => (v[0] < m[0] ? v : m))[2] };
  };
}
/** A smooth line through these places. */
export const through = (pts) => { const c = new THREE.CatmullRomCurve3(pts, false, 'centripetal'); c.arcLengthDivisions = 80; return c; };
/** The head without its hair: how far from the middle of it to the skin, in any direction. */
export const MIDDLE = V(-0.082, 0.02, 0);
export function scalp(net) {
  const D = net.flat().map((q) => { const v = V(...q.p).sub(MIDDLE), l = v.length(); return [v.divideScalar(l), l]; });
  return (d) => { let sum = 1e-9, l = 0; for (const [v, m] of D) { const c = v.dot(d); if (c > 0.93) { const w = (c - 0.93) ** 3; (sum += w), (l += w * m); } } return l / sum; };
}
