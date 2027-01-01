// What stands between the pavement and the houses in the centre: the fences, walls and hedges of OpenStreetMap, the schools with their railings,
// their gate and a basket in the yard, and the groves, which are pines on bare earth behind a low wall and not lawns with orange trees.
// Like grounds.js it is laid over the pieces of the map as they come in: it goes into the props, the trees, the ground and the walls of the piece it stands in, and needs
// no material, no draw call and no picture of its own. Where everything is comes from tools/yards.mjs.
import { CHUNK, pointInRing, rnd, X0, Z0 } from '../../tools/geo.mjs';
import { layer, put } from './grounds.js';
import { type } from './letters.js';
import { over } from './slopes.js';
import { taken } from './works.js';
import { GROUND } from '#ground';

const Q = 1 / 50, KERB = 0.14, hyp = Math.hypot;
const PLAIN = 0, BARS = 1, HEDGE = -2, ASHLAR = -3; // pictures of the props; the last two are those of grounds.js
const [WALL, FENCE, GREEN, LOW, SCHOOL, GROVE] = [0, 1, 2, 3, 4, 5];
const ORANGE = 0, MULBERRY = 1, PINE = 2, CYPRESS = 3, PLANE = 5, BUSH = 6;
export const GATE = 1.7; // metres from the middle of a school's gate to its posts
const pick = (a, r) => a[Math.min(a.length - 1, Math.floor(r * a.length))];

const PLASTER = [0xe4dbc8, 0xd9cdb4, 0xcfc8ba, 0xe9e3d6, 0xd2bf9c, 0xbdb7ab], STONE = [0xb9ab90, 0xa89c86, 0xc4b79d];
const SCHOOLS_IN = [0xe8dcb8, 0xe6c98e, 0xf0ebe0, 0xd9a47c, 0xb9cdd6, 0xe9e0c9, 0xcfd8c0]; // ochre, cream, pale blue: what is left over at the municipality
const IRON = [0x2c4a3a, 0x3a3f42, 0x24435e, 0x5a4636, 0x8a8f90], RAILS = [0x1f4f7a, 0x2f5a45, 0x1f4f7a, 0x7d2f28, 0x4a4f52, 0xc79a2a];
/** How a line looks: base: the wall below; rail: how high the railings are above it; posts: metres between them. What a city knows of a line for certain is in its LOOKS. */
function look(kind, seed) {
  if ((kind === FENCE || kind === LOW) && GROUND.yards.LOOKS?.[seed]) return GROUND.yards.LOOKS[seed]; // read off a photograph
  const r = (k) => rnd(seed, k, 5);
  if (kind === WALL) return r(1) < 0.4 ? { base: 1.1 + 0.8 * r(2), pic: ASHLAR, wall: pick(STONE, r(3)), cap: 0xcfc6b2 } : r(1) < 0.7 ? { base: 1.5 + 0.8 * r(2), wall: pick(PLASTER, r(3)), cap: 0xc9c2b2 } : { base: 0.7 + 0.4 * r(2), wall: pick(PLASTER, r(3)), cap: 0xd9d2c2, rail: 1.1, iron: pick(IRON, r(4)) };
  if (kind === FENCE) return { base: r(1) < 0.7 ? 0.35 : 0.08, wall: 0xb8b2a4, cap: 0xb8b2a4, rail: 1.45 + 0.4 * r(2), iron: pick(IRON, r(4)), posts: 3 };
  if (kind === GREEN) return { hedge: 1.1 + 0.6 * r(2) };
  if (kind === LOW) return { base: 0.5, pic: ASHLAR, wall: pick(STONE, r(3)), cap: 0xcfc6b2 };
  if (kind === SCHOOL) return { base: 0.75 + 0.35 * r(2), wall: pick(SCHOOLS_IN, r(3)), cap: 0xd8d2c4, rail: 1.35 + 0.35 * r(5), iron: pick(RAILS, r(4)), posts: 3.2, foot: r(6) < 0.5 };
  return { base: 0.46, pic: ASHLAR, wall: pick(STONE, r(3)), cap: 0xd6cdb9 };
}

/** Everything by the piece it stands in, the first time that somebody asks. lines: [a, b, kind, seed]; groves: their outlines. */
let pieces = null;
function piece(i, j) {
  if (!pieces) {
    pieces = new Map();
    const of = (i, j) => pieces.get(i * 100 + j) || pieces.set(i * 100 + j, { lines: [], schools: [], groves: [] }).get(i * 100 + j), at = (x, o) => Math.floor((x - o) / CHUNK);
    const points = (s) => { const out = []; let x = 0, z = 0; for (let k = 0; k + 1 < s.length; k += 2) out.push([(x += s[k]) / 10, (z += s[k + 1]) / 10]); return out; };
    for (const [kind, seed, ...s] of GROUND.yards.LINES) points(s).forEach((b, k, all) => {
      if (!k) return;
      // no stretch is longer than the ground is flat, and each is in one piece
      const a = all[k - 1], n = Math.max(1, Math.round(hyp(b[0] - a[0], b[1] - a[1]) / 7)), p = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      for (let q = 0; q < n; q++) { const m = p((q + 0.5) / n); taken(...m, 3) || of(at(m[0], X0), at(m[1], Z0)).lines.push([p(q / n), p((q + 1) / n), kind, seed]); }
    });
    for (const [seed, x, z, h, name, u, v, w] of GROUND.yards.SCHOOLS) of(at(x / 10, X0), at(z / 10, Z0)).schools.push({ seed, x: x / 10, z: z / 10, h: h / 1000, name, hoop: w === undefined ? null : [u / 10, v / 10, w / 1000] });
    for (const g of GROUND.yards.GROVES) {
      const ring = points(g), xs = ring.map((p) => p[0]), zs = ring.map((p) => p[1]);
      for (let i = at(Math.min(...xs), X0); i <= at(Math.max(...xs), X0); i++) for (let j = at(Math.min(...zs), Z0); j <= at(Math.max(...zs), Z0); j++) of(i, j).groves.push(ring);
    }
  }
  return pieces.get(i * 100 + j);
}

/** What a school is painted, walls and railings alike. */
export const painted = (seed) => pick(SCHOOLS_IN, rnd(seed, 3, 5));

/** Changes a piece of the map as it comes in: the groves get their earth and their pines, and the houses in the schools are told what they are. */
export function tend(c, i, j, fine) {
  c.taught = GROUND.yards.TAUGHT[`${i}_${j}`];
  const own = piece(i, j);
  if (!own?.groves.length) return;
  const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, inside = (x, z) => own.groves.some((r) => pointInRing(x, z, r));
  const P = c.s.grassP, I = c.s.grassI;
  if (P) {
    const earth = [], stay = [];
    for (let k = 0; k < I.length; k += 3) {
      const t = [0, 1, 2].map((e) => [P[I[k + e] * 2], P[I[k + e] * 2 + 1]]);
      if (inside(ox + ((t[0][0] + t[1][0] + t[2][0]) / 3) * Q, oz + ((t[0][1] + t[1][1] + t[2][1]) / 3) * Q)) earth.push(t);
      else stay.push(I[k], I[k + 1], I[k + 2]);
    }
    if (earth.length) put(c, 'grass', [], stay), put(c, 'forest', earth);
  }
  const T = c.s.trees ? [...c.s.trees] : [];
  for (let k = 0; k < T.length; k += 4) {
    const x = ox + T[k] * Q, z = oz + T[k + 1] * Q, kind = T[k + 2], r = rnd(T[k], T[k + 1], 41);
    if (kind > PLANE || !inside(x, z)) continue;
    if (kind === ORANGE || kind === MULBERRY || kind === PLANE) T[k + 2] = r < 0.9 ? PINE : CYPRESS;
    if (T[k + 2] === PINE) T[k + 3] = Math.round((1.15 + 0.6 * rnd(T[k], T[k + 1], 42)) * 100); // they are old, and taller than the houses opposite were once
  }
  // what has seeded itself behind the wall. The outline of a grove may reach into the street beside it
  const street = over(c, ['asphalt', 'walk']);
  for (const [a, b, kind, seed] of own.lines) {
    if (kind !== GROVE) continue;
    const l = hyp(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], side = inside(m[0] - d[1] * 1.5, m[1] + d[0] * 1.5) ? 1 : -1;
    const n = fine ? 3 : 1;
    for (let q = 0; q < n; q++) {
      const r = rnd(a[0] * 10, a[1] * 10, q + 50), t = ((q + 0.2 + 0.6 * r) / n) * l, o = (0.9 + 1.6 * rnd(a[0] * 10, a[1] * 10, q + 60)) * side, x = a[0] + d[0] * t - d[1] * o, z = a[1] + d[1] * t + d[0] * o;
      if (r < 0.3 || !inside(x, z) || x < ox || x >= ox + CHUNK || z < oz || z >= oz + CHUNK || street((x - ox) / Q, (z - oz) / Q)) continue;
      T.push(Math.round((x - ox) / Q), Math.round((z - oz) / Q), BUSH, Math.round((0.8 + 0.9 * rnd(a[0] * 10, a[1] * 10, q + 70)) * 100));
    }
  }
  c.s.trees = Int16Array.from(T);
}

/** What stops a cab: [ax, az, bx, bz] of all that stands in this piece. */
export function walls(i, j) {
  const own = piece(i, j);
  return own ? [...own.lines.map(([a, b]) => [...a, ...b]), ...own.schools.map(({ x, z, h }) => [x - Math.cos(h) * GATE, z - Math.sin(h) * GATE, x + Math.cos(h) * GATE, z + Math.sin(h) * GATE])] : [];
}

/** Everything that is built, as `build` in grounds.js. */
export function build(P, i, j, H, fine) {
  const own = piece(i, j), ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, glows = [], spots = [], ground = (x, z) => H(x, z) + KERB;
  if (!own) return { glows, spots };
  for (const [a, b, kind, seed] of own.lines) {
    const K = look(kind, seed), l = hyp(b[0] - a[0], b[1] - a[1]) || 1, d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = [d[1], 0, -d[0]], ya = ground(...a), yb = ground(...b);
    const at = (p, y, o, h) => [p[0] - ox + n[0] * o, y + h, p[1] - oz + n[2] * o];
    /** A strip along the line between two edges, each so far out to the side and up. */
    const strip = (o0, h0, o1, h1, N, pic, col, u = 1, v = 1) => P.quad(at(b, yb, o0, h0), at(a, ya, o0, h0), at(a, ya, o1, h1), at(b, yb, o1, h1), N, layer(pic, fine), col, u, v);
    const back = [-n[0], 0, -n[2]], up = [0, 1, 0];
    if (K.hedge) {
      strip(0.35, -0.1, 0.3, K.hedge, n, HEDGE, 0xffffff, l / 1.5), strip(-0.3, K.hedge, -0.35, -0.1, back, HEDGE, 0xffffff, l / 1.5), strip(0.3, K.hedge - 0.04, -0.3, K.hedge - 0.04, up, HEDGE, 0xb8c4a8, l / 1.5, 0.6);
      continue;
    }
    if (K.beam) { // a guard rail
      strip(0.05, K.beam - 0.31, 0.05, K.beam, n, PLAIN, K.iron), strip(-0.05, K.beam, -0.05, K.beam - 0.31, back, PLAIN, K.iron), strip(0.05, K.beam, -0.05, K.beam, up, PLAIN, K.iron);
      if (fine) for (let k = 0, m = Math.max(1, Math.round(l / K.posts)); k < m; k++) { const t = k / m, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; P.box([x - ox, ground(x, z) - 0.3, z - oz], d, [n[0], n[2]], 0.04, 0.04, K.beam + 0.2, PLAIN, K.iron); }
      continue;
    }
    const pic = K.pic ?? PLAIN, u = K.pic ? l / 1.1 : 1, v = K.pic ? (K.base + 0.3) / 0.9 : 1;
    strip(0.12, -0.3, 0.12, K.base, n, pic, K.wall, u, v), strip(-0.12, K.base, -0.12, -0.3, back, pic, K.wall, u, v);
    if (fine && !K.rail) strip(0.17, K.base - 0.01, 0.17, K.base + 0.07, n, PLAIN, K.cap), strip(-0.17, K.base + 0.07, -0.17, K.base - 0.01, back, PLAIN, K.cap);
    strip(0.17, K.base + 0.07, -0.17, K.base + 0.07, up, PLAIN, K.cap);
    if (K.foot && fine) strip(0.135, -0.3, 0.135, 0.3, n, PLAIN, K.iron), strip(-0.135, 0.3, -0.135, -0.3, back, PLAIN, K.iron); // the lowest part in the colour of the railings, where it gets dirty
    if (!K.rail) continue;
    strip(0, K.base + 0.07, 0, K.base + 0.07 + K.rail, n, BARS, K.iron, l / 1.55);
    if (K.pillars) P.box([a[0] - ox, ya - 0.3, a[1] - oz], d, [n[0], n[2]], 0.26, 0.2, K.pillars + 0.3, layer(pic, fine), K.wall), P.box([a[0] - ox, ya + K.pillars, a[1] - oz], d, [n[0], n[2]], 0.31, 0.25, 0.12, PLAIN, K.cap);
    if (K.posts && fine) for (let k = 0, m = Math.max(1, Math.round(l / K.posts)); k < m; k++) { const t = k / m, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; P.box([x - ox, ground(x, z), z - oz], d, [n[0], n[2]], 0.035, 0.035, K.base + K.rail + 0.12, PLAIN, K.iron); }
  }
  for (const { seed, x, z, h, name, hoop } of own.schools) {
    // the gate: two posts, iron leaves, and over it a beam for the name (boards)
    const K = look(SCHOOL, seed), d = [Math.cos(h), Math.sin(h)], n = [d[1], -d[0]], y = ground(x, z), at = (u, o, w) => [x - ox + d[0] * u + n[0] * o, y + w, z - oz + d[1] * u + n[1] * o], N = [n[0], 0, n[1]];
    for (const u of [-GATE, GATE]) P.box(at(u, 0, -0.3), d, n, 0.2, 0.2, 3.35, PLAIN, K.wall), P.box(at(u, 0, 3.05), d, n, 0.26, 0.26, 0.1, PLAIN, K.cap);
    P.quad(at(-GATE, 0, 0.1), at(GATE, 0, 0.1), at(GATE, 0, 2.15), at(-GATE, 0, 2.15), N, BARS, K.iron, 2.2), P.quad(at(-GATE, 0.02, 0.1), at(GATE, 0.02, 0.1), at(GATE, 0.02, 0.85), at(-GATE, 0.02, 0.85), N, PLAIN, K.iron);
    if (fine) for (const u of [-GATE + 0.22, -0.03, 0.03, GATE - 0.22]) P.box(at(u, 0, 0.05), d, n, 0.03, 0.03, 2.2, PLAIN, K.iron);
    if (name) P.box(at(0, 0, 2.42), d, n, GATE, 0.05, 0.6, PLAIN, 0x2a3a4a);
    // the flag that every school has
    P.box(at(GATE, 0, 3.1), d, n, 0.025, 0.025, 2.9, PLAIN, 0xd9d9d4);
    if (!hoop) continue;
    const [hx, hz, a] = hoop, f = [Math.cos(a), Math.sin(a)], r = [-f[1], f[0]], g = ground(hx, hz), o = (u, v, w) => [hx - ox + f[0] * u + r[0] * v, g + w, hz - oz + f[1] * u + r[1] * v], F = [f[0], 0, f[1]];
    P.box(o(-0.9, 0, 0), r, f, 0.07, 0.07, 3.3, PLAIN, 0x4a6a8a), P.box(o(-0.45, 0, 3.15), r, f, 0.04, 0.45, 0.08, PLAIN, 0x4a6a8a);
    P.box(o(0, 0, 2.9), r, f, 0.9, 0.025, 1.05, PLAIN, 0xf2f1ec);
    P.quad(o(0.035, 0.3, 3.05), o(0.035, -0.3, 3.05), o(0.035, -0.3, 3.5), o(0.035, 0.3, 3.5), F, PLAIN, 0xb23a2a), P.quad(o(0.045, 0.24, 3.1), o(0.045, -0.24, 3.1), o(0.045, -0.24, 3.44), o(0.045, 0.24, 3.44), F, PLAIN, 0xf2f1ec);
    P.box(o(0.27, 0, 3.03), r, f, 0.23, 0.23, 0.03, PLAIN, 0xd8562a);
    if (fine) for (const [u, v, U, V] of [[0.05, -0.22, 0.05, 0.22], [0.49, 0.22, 0.49, -0.22], [0.05, 0.22, 0.49, 0.22], [0.49, -0.22, 0.05, -0.22]]) P.quad(o(u * 0.6 + 0.1, v * 0.6, 2.62), o(U * 0.6 + 0.1, V * 0.6, 2.62), o(U, V, 3.03), o(u, v, 3.03), F, BARS, 0xf2f1ec, 0.5, 1);
    spots.push(hx - f[0] * 0.9, hz - f[1] * 0.9, 0.2);
  }
  return { glows, spots };
}

/** The names of the schools and their flags, as `boards` in seafront.js. */
export function boards(i, j, H) {
  const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, out = [];
  for (const { x, z, h, name } of piece(i, j)?.schools || []) {
    const d = [Math.cos(h), Math.sin(h)], n = [d[1], -d[0]], y = H(x, z) + KERB, r = d;
    if (name) out.push({ key: `school ${name}`, w: 320, h: 56, draw: (g) => paintName(g, 320, 56, name), x: x - ox + n[0] * -0.06, y: y + 2.72, z: z - oz + n[1] * -0.06, r, hw: GATE - 0.24, hh: 0.27, lit: 0.12, gap: 0 });
    out.push({ key: 'flag', w: 96, h: 64, draw: (g) => paintFlag(g, 96, 64), x: x - ox + d[0] * (GATE + 0.52), y: y + 5.6, z: z - oz + d[1] * (GATE + 0.52), r, hw: 0.5, hh: 0.34, lit: 0, gap: 0.004 });
  }
  return out;
}
function paintName(g, W, H, name) {
  (g.fillStyle = '#1d3f74'), g.fillRect(0, 0, W, H), (g.strokeStyle = '#e9e6da'), (g.lineWidth = 2), g.strokeRect(4, 4, W - 8, H - 8);
  (g.fillStyle = '#f4f1e6'), (g.textAlign = 'center');
  const words = name.split(' '), lines = [''];
  if (name.length > 26) { const half = name.length / 2; for (const w of words) (lines.length < 2 && lines[0].length + w.length / 2 > half && lines[0] && lines.push('')), (lines[lines.length - 1] = `${lines.at(-1)} ${w}`.trim()); } else lines[0] = name;
  g.font = type('plain', lines.length > 1 ? 19 : 25);
  lines.forEach((t, k) => g.fillText(t, W / 2, lines.length > 1 ? 24 + k * 22 : 37, W - 22));
}
function paintFlag(g, W, H) {
  const s = H / 9;
  for (let k = 0; k < 9; k++) (g.fillStyle = k % 2 ? '#f2f2ee' : '#1f5fae'), g.fillRect(0, k * s, W, s + 0.5);
  (g.fillStyle = '#1f5fae'), g.fillRect(0, 0, s * 5, s * 5), (g.fillStyle = '#f2f2ee'), g.fillRect(s * 2, 0, s, s * 5), g.fillRect(0, s * 2, s * 5, s);
}
