// The hills as they are. OpenStreetMap calls all of Τουρκοβούνια and half of Υμηττός a wood, and the map planted pines there: 43 % of what it takes for woods is open hillside, with scrub, grass and bare rock. A satellite says which
// squares of ten metres those are. There the pines are taken away again, the ground gets winter grass and earth, and some bushes; and the ways across the hills are trodden earth and not paving. Laid over the pieces of the map
// as they come in, like greens.js: no material of its own, no picture, no shape, and fewer trees to draw than before. tools/slopes.mjs works out which squares.
import { CHUNK, rnd, X0, Z0 } from '../../tools/geo.mjs';
import { put } from './grounds.js';
import { GROUND } from '#ground';

const Q = 1 / 50, ORANGE = 0, MULBERRY = 1, PINE = 2, CYPRESS = 3, PLANE = 5, BUSH = 6, THICKET = 7; // sorts of trees, as in grounds.js
export const CELL = 10, SIDE = CHUNK / CELL;
/** What a square of a hill is: a wood after all, or open, with scrub, with grass or with little more than stones. Twice that, and one more where the ways across it are earth. */
export const WOOD = 0, SCRUB = 1, GRASS = 2, STONE = 3, SORTS = 8, FIRST = 40, RUN = 10;
export const code = (what, earth) => what * 2 + (earth ? 1 : 0);
export const read = (v) => ({ what: v >> 1, earth: v % 2 > 0 });
/** How many squares of each kind have a bush, and of those how many are drawn so far from the nearest street of the piece: on phones each costs, and those behind the first rows are hardly seen. */
const BANDS = [28, 70, 140, 1e9], BUSHY = { [WOOD]: 0.3, [SCRUB]: 0.62, [GRASS]: 0.26, [STONE]: 0.09 }, SHARE = [1, 1, 0.8, 0.4, 0], PHONE = [0.45, 0.2, 0, 0, 0], KEPT = { [SCRUB]: 0.08, [GRASS]: 0.025, [STONE]: 0 }; // the last: how many of the map's trees stand there after all

/** The squares of a piece, row by row from the north-west: a letter is what so many of them in a row are. */
export function squares(i, j) {
  const s = GROUND.slopes?.[`${i}_${j}`];
  if (!s) return null;
  const out = new Uint8Array(SIDE * SIDE);
  for (let k = 0, at = 0; k < s.length; k++) { const v = s.charCodeAt(k) - FIRST; for (let n = v % RUN; n >= 0; n--) out[at++] = Math.floor(v / RUN); }
  return out;
}

/** Changes a piece of the map as it comes in. */
export function tend(c, i, j, fine) {
  const own = squares(i, j);
  if (!own) return;
  const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, to = (v) => Math.max(0, Math.min(SIDE - 1, Math.floor((v * Q) / CELL))), at = (u, v) => read(own[to(v) * SIDE + to(u)]);
  /** Gives the triangles of a layer to others, by what lies in their middle. Whole ones: both kinds of ground are earth, and nobody sees where one of them ends. */
  const give = (from, where) => {
    const P = c.s[from + 'P'], I = c.s[from + 'I'], stay = [], go = {};
    if (!P) return;
    for (let k = 0; k < I.length; k += 3) {
      const [a, b, d] = [0, 1, 2].map((e) => I[k + e] * 2), l = where(at((P[a] + P[b] + P[d]) / 3, (P[a + 1] + P[b + 1] + P[d + 1]) / 3));
      if (l) (go[l] ??= []).push([[P[a], P[a + 1]], [P[b], P[b + 1]], [P[d], P[d + 1]]]);
      else stay.push(I[k], I[k + 1], I[k + 2]);
    }
    if (!Object.keys(go).length) return;
    const kept = new Map(), left = []; // without the corners that nobody needs any more: they would lie in the memory of the graphics card
    c.s[from + 'I'] = Uint32Array.from(stay, (v) => kept.get(v) ?? (kept.set(v, left.length / 2), left.push(P[v * 2], P[v * 2 + 1]), left.length / 2 - 1));
    c.s[from + 'P'] = P.constructor.from(left);
    for (const [l, tris] of Object.entries(go)) put(c, l, tris);
  };
  give('forest', ({ what }) => (what === STONE ? 'rock' : what === WOOD ? 'wood' : 'site')); // wood: needles, and the grass that winter brings; the floor of the map's woods is as pale as a beach
  give('ped', ({ earth }) => (earth ? 'earth' : null));

  const T = [], old = c.s.trees || [], open = over(c, ['site', 'rock', 'wood']);
  for (let k = 0; k < old.length; k += 4) {
    const [u, v, kind, size] = old.slice(k, k + 4), { what } = at(u, v);
    if (what > WOOD && open(u, v) && rnd(u, v, 42) > KEPT[what]) continue; // those on a pavement stay
    T.push(u, v, what === WOOD && open(u, v) && (kind === ORANGE || kind === MULBERRY || kind === PLANE) ? (rnd(u, v, 41) < 0.85 ? PINE : CYPRESS) : kind, size); // nobody plants bitter oranges in a wood
  }
  const street = far(c);
  own.forEach((s, k) => {
    const { what } = read(s), band = BANDS.findIndex((m) => street[k] < m);
    const x = ox + (k % SIDE) * CELL, z = oz + Math.floor(k / SIDE) * CELL, r = (n) => rnd(x, z, n), [px, pz] = spot(x, z);
    if (r(11) >= BUSHY[what] * (fine ? SHARE : PHONE)[what === WOOD ? band + 1 : band] || !open((px - ox) / Q, (pz - oz) / Q)) return;
    T.push(Math.round((px - ox) / Q), Math.round((pz - oz) / Q), fine && r(12) < 0.3 ? BUSH : THICKET, Math.round(100 * (0.3 + 0.45 * r(13) * r(14))));
  });
  c.s.trees = Int16Array.from(T);
}
/** How many squares it is to the nearest street, there and back again. */
function far(c) {
  const d = new Float32Array(SIDE * SIDE).fill(1e6), P = c.s.asphaltP || [], N = SIDE * SIDE;
  for (let k = 0; k < P.length; k += 2) { const u = Math.floor((P[k] * Q) / CELL), v = Math.floor((P[k + 1] * Q) / CELL); if (u >= 0 && v >= 0 && u < SIDE && v < SIDE) d[v * SIDE + u] = 0; }
  for (const s of [1, -1]) for (let n = 0; n < N; n++) { const k = s > 0 ? n : N - 1 - n, x = k % SIDE; if (s > 0 ? x : x < SIDE - 1) d[k] = Math.min(d[k], d[k - s] + CELL); if (d[k - s * SIDE] < d[k]) d[k] = Math.min(d[k], d[k - s * SIDE] + CELL); }
  return d;
}
/** Where in its square a bush stands. */
const spot = (x, z) => [x + 1 + 8 * rnd(x, z, 15), z + 1 + 8 * rnd(x, z, 16)];
/** Whether a place, in the units of the piece, lies on one of these layers. Each square of ten metres knows its triangles, for a hill has hundreds of trees. */
export function over(c, layers) {
  const by = Array.from({ length: SIDE * SIDE }, () => []), to = (v) => Math.max(0, Math.min(SIDE - 1, Math.floor((v * Q) / CELL)));
  for (const l of layers) {
    const P = c.s[l + 'P'], I = c.s[l + 'I'];
    for (let k = 0; P && k < I.length; k += 3) {
      const t = [0, 1, 2].flatMap((e) => [P[I[k + e] * 2], P[I[k + e] * 2 + 1]]);
      for (let z = to(Math.min(t[1], t[3], t[5])); z <= to(Math.max(t[1], t[3], t[5])); z++) for (let x = to(Math.min(t[0], t[2], t[4])); x <= to(Math.max(t[0], t[2], t[4])); x++) by[z * SIDE + x].push(t);
    }
  }
  return (x, z) => by[to(z) * SIDE + to(x)].some(([a, b, d, e, f, g]) => {
    const m = (d - a) * (z - b) - (e - b) * (x - a), n = (f - d) * (z - e) - (g - e) * (x - d), o = (a - f) * (z - g) - (b - g) * (x - f);
    return (m >= 0 && n >= 0 && o >= 0) || (m <= 0 && n <= 0 && o <= 0);
  });
}
