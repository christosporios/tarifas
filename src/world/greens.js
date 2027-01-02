// Pines, scrub and dry grass where the map has nothing: Άλσος Βεΐκου, the hills, the slopes above Γαλάτσι and whatever else lies open between the houses. A satellite says what grows there, square by
// square of ten metres. Laid over the pieces of the map as they come in, like grounds.js, with the trees and the ground that are there already: no material of its own, no picture, no shape.
// tools/greens.mjs works out which squares.
import { CHUNK, pointInRing, rnd, X0, Z0 } from '../../tools/geo.mjs';
import { put, split } from './grounds.js';
import { GROUND } from '#ground';

const Q = 1 / 50, BARE = 'ground', LAID = [null, 'wood', 'site']; // layers of the ground: what is there, and what comes there under trees and where there is grass (the first is that of slopes.js, the last that of airfield.js)
const PINE = 2, CYPRESS = 3, BUSH = 6, THICKET = 7; // sorts of trees, as in grounds.js
export const CELL = 10, SIDE = CHUNK / CELL;
/** What a square can be: nothing, or earth without anything on it, with a tree or with a bush, by how far from a street that is: in metres up to each of these. And all of that once more for grass. */
export const BANDS = [28, 70, 140, 1e9], TREE = 1, LOW = TREE + BANDS.length, SORTS = LOW + BANDS.length, FIRST = 40, RUN = 4;
const laid = (v) => v && 1 + Math.floor((v - 1) / SORTS), sort = (v) => (v - 1) % SORTS;
/** How many of them are planted in each band. On phones each tree costs, and those behind the first few rows are hardly seen. */
const SHARE = [1, 1, 1, 0.35], PHONE = [0.5, 0.25, 0, 0];

/** Where in its square a tree stands. x, z: the corner of the square, in whole metres. */
export const spot = (x, z) => [x + 1.5 + 7 * rnd(x, z, 1), z + 1.5 + 7 * rnd(x, z, 2)];

/** The squares of a piece, row by row from the north-west. A letter is what so many of them in a row are. from: where they are written down, those round Athens with the pieces themselves. */
export function squares(i, j, from = GROUND.greens) {
  const out = new Uint8Array(SIDE * SIDE), s = from[`${i}_${j}`];
  if (!s) return null;
  for (let k = 0, at = 0; k < s.length; k++) { const v = s.charCodeAt(k) - FIRST; for (let n = v % RUN; n >= 0; n--) out[at++] = Math.floor(v / RUN); }
  return out;
}

/** The squares as few convex pieces, in metres from the corner of the piece, each with what is laid there. Corners at a rim are moved a little, so that nothing out there has straight edges. */
export function shapes(own, ox, oz) {
  const of = (a, b) => (a >= 0 && b >= 0 && a < SIDE && b < SIDE ? laid(own[b * SIDE + a]) : -1), done = new Uint8Array(SIDE * SIDE), out = [];
  const rim = (a, b) => a > 0 && b > 0 && a < SIDE && b < SIDE && !(of(a, b) === of(a - 1, b) && of(a, b) === of(a, b - 1) && of(a, b) === of(a - 1, b - 1));
  const corner = (a, b) => (rim(a, b) ? [a * CELL + 5 * (rnd(ox + a, oz + b, 3) - 0.5), b * CELL + 5 * (rnd(ox + a, oz + b, 4) - 0.5)] : [a * CELL, b * CELL]);
  const inner = (a, b, l) => of(a, b) === l && !done[b * SIDE + a] && !rim(a, b) && !rim(a + 1, b) && !rim(a, b + 1) && !rim(a + 1, b + 1);
  for (let b = 0; b < SIDE; b++) for (let a = 0; a < SIDE; a++) {
    const l = of(a, b);
    if (!l || done[b * SIDE + a]) continue;
    let w = 1, h = 1; // those with four quiet corners go together
    if (inner(a, b, l)) {
      while (inner(a + w, b, l)) w++;
      while (Array.from({ length: w }, (_, k) => inner(a + k, b + h, l)).every(Boolean)) h++;
    }
    for (let q = 0; q < h; q++) done.fill(1, (b + q) * SIDE + a, (b + q) * SIDE + a + w);
    out.push({ l, ring: [corner(a, b), corner(a + w, b), corner(a + w, b + h), corner(a, b + h)] });
  }
  return out;
}

/** Changes a piece of the map as it comes in. */
export function tend(c, i, j, fine) {
  const own = squares(i, j, c.greens);
  if (!own) return;
  const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, P = c.s[BARE + 'P'], I = c.s[BARE + 'I'];
  if (P) {
    const by = Array.from({ length: SIDE * SIDE }, () => []), at = (v) => Math.max(0, Math.min(SIDE - 1, Math.floor((v * Q) / CELL)));
    for (const { l, ring } of shapes(own, ox, oz)) {
      const r = ring.map((p) => p.map((v) => v / Q)), xs = r.map((p) => p[0]), zs = r.map((p) => p[1]), b = [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)], s = { l, r, b };
      for (let u = at(b[0]); u <= at(b[2]); u++) for (let v = at(b[1]); v <= at(b[3]); v++) by[v * SIDE + u].push(s);
    }
    const add = [null, [], []], left = [], stay = [], most = (fine ? 12 : 40) / (Q * Q);
    for (let k = 0; k < I.length; k += 3) {
      const t = [0, 1, 2].map((e) => [P[I[k + e] * 2], P[I[k + e] * 2 + 1]]), xs = t.map((p) => p[0]), zs = t.map((p) => p[1]), b = [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)], near = new Set();
      for (let u = at(b[0]); u <= at(b[2]); u++) for (let v = at(b[1]); v <= at(b[3]); v++) for (const s of by[v * SIDE + u]) if (s.b[0] < b[2] && s.b[2] > b[0] && s.b[1] < b[3] && s.b[3] > b[1]) near.add(s);
      if (!near.size) { stay.push(I[k], I[k + 1], I[k + 2]); continue; }
      // small ones are not cut: they go to where their middle is
      if (Math.abs((t[1][0] - t[0][0]) * (t[2][1] - t[0][1]) - (t[1][1] - t[0][1]) * (t[2][0] - t[0][0])) < 2 * most) {
        const mid = [0, 1].map((e) => (t[0][e] + t[1][e] + t[2][e]) / 3);
        const s = [...near].find((s) => pointInRing(...mid, s.r));
        if (s) add[s.l].push(t);
        else stay.push(I[k], I[k + 1], I[k + 2]);
        continue;
      }
      let rest = [t], hit = false;
      for (const s of near) rest = rest.flatMap((p) => { const [inn, out] = split(p, s.r); if (!inn) return [p]; hit = true; add[s.l].push(...fan(inn)); return out; });
      if (hit) left.push(...rest.flatMap(fan));
      else stay.push(I[k], I[k + 1], I[k + 2]);
    }
    put(c, BARE, left, stay);
    for (const l of [1, 2]) if (add[l].length) put(c, LAID[l], add[l]);
  }
  // on phones each sort in each piece is drawn by itself: only pines and one low sort, the one that is there already
  const T = [...(c.s.trees || [])], old = (kind) => T.some((v, k) => k % 4 === 2 && v === kind), low = !fine && old(BUSH) && !old(THICKET) ? BUSH : THICKET;
  own.forEach((v, k) => {
    const what = v ? sort(v) : 0;
    if (!what) return;
    const x = ox + (k % SIDE) * CELL, z = oz + Math.floor(k / SIDE) * CELL, tall = what < LOW, band = what - (tall ? TREE : LOW), r = (n) => rnd(x, z, n), [px, pz] = spot(x, z);
    if (r(5) >= (fine ? SHARE : PHONE)[band]) return;
    const kind = tall ? (fine && r(6) < 0.13 ? CYPRESS : PINE) : fine && r(6) < 0.6 ? BUSH : low;
    T.push(Math.round((px - ox) / Q), Math.round((pz - oz) / Q), kind, Math.round(100 * (tall ? 0.95 + 0.6 * r(7) : 0.7 + 0.8 * r(7))));
  });
  c.s.trees = Int16Array.from(T);
}
const fan = (p) => p.slice(2).map((q, k) => [p[0], p[k + 1], q]);
