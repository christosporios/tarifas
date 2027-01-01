// What the squares, the parks and the sea front of Volos are built with: whoever has a plan of such places (squares-plan.js, seafront-plan.js) gets from here what a site in ground.js needs. After ../larissa/squares.js.
import earcut from 'earcut';
import { CELL, CHUNK, rnd, X0, Z0 } from '../../../tools/geo.mjs';
import { bound, HEDGE, here, lay, layer, meets, PIC, put, split } from '../../world/grounds.js';
import { PAVED } from '../../world/slabs.js';

const Q = 1 / 50, KERB = 0.14, hyp = Math.hypot, TAU = Math.PI * 2;
export const PLAIN = 0, SLATS = 13, GLOBE = 14, BENCH = 5, BIN = 7, MULBERRY = 1, PINE = 2, CYPRESS = 3, PALM = 4, PLANE = 5, BUSH = 6, FAN = 8;
const LAWN = ['grass', 'forest', 'ground', 'ped', 'sand'], FROM = [...LAWN, ...PAVED];
const IRON = 0x22272a, GREEN = 0x23392f, PALE = 0xc9ccca, WOOD = 0x7a5a3c, FLOWERS = [0xd9b23a, 0xc23b4a, 0xe8e2ef];

export const pairs = (flat) => Array.from({ length: flat.length / 2 }, (_, k) => [flat[k * 2], flat[k * 2 + 1]]);
export const within = (ring, x, z) => ring.reduce((odd, a, i) => { const b = ring[(i + 1) % ring.length]; return a[1] > z !== b[1] > z && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0] ? !odd : odd; }, false);
const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
/** A ring as triangles: `lay` takes nothing hollow. */
const ears = (ring) => { const I = earcut(ring.flat()); return Array.from({ length: I.length / 3 }, (_, k) => [0, 1, 2].flatMap((e) => ring[I[k * 3 + e]])); };
const turned = (flat) => { const R = pairs(flat); return R.reduce((s, a, k) => s + cross([0, 0], a, R[(k + 1) % R.length]), 0) > 0 ? R : R.reverse(); };
/** The stretches of a line: where each begins and ends, how long it is and which way it goes. */
export const legs = (flat) => pairs(flat).slice(1).map((b, k) => { const a = [flat[k * 2], flat[k * 2 + 1]], l = hyp(b[0] - a[0], b[1] - a[1]); return { a, b, l, r: [(b[0] - a[0]) / l, (b[1] - a[1]) / l] }; }).filter((s) => s.l > 0.01);
/** A band along a line as one flat piece for each stretch, cut at the corners so that they neither gape nor overlap. */
export const band = (half, flat) => {
  const L = legs(flat), at = (k) => { const e = L[k - 1] || L[k], f = L[k] || e, n = [-(e.r[1] + f.r[1]), e.r[0] + f.r[0]], s = (2 * half) / (n[0] ** 2 + n[1] ** 2); return [n[0] * s, n[1] * s]; };
  return L.map(({ a, b }, k) => { const m = at(k), n = at(k + 1); return [a[0] + m[0], a[1] + m[1], b[0] + n[0], b[1] + n[1], b[0] - n[0], b[1] - n[1], a[0] - m[0], a[1] - m[1]]; });
};
/** Places along a line, `off` metres to the right of whoever goes along it; 'both': now on one side and now on the other. */
export const along = (flat, every, off = 0, both = false) => legs(flat).flatMap(({ a, l, r }, leg) => { const n = Math.max(1, Math.round(l / every)); return Array.from({ length: n }, (_, k) => { const u = (l * (k + 0.5)) / n, o = both && (k + leg) % 2 ? -off : off; return [a[0] + r[0] * u - r[1] * o, a[1] + r[1] * u + r[0] * o, r]; }); });
/** How far a place is from the sides of a ring, or from a line. */
export const edge = (ring, x, z, open = false) => Math.min(...ring.slice(0, open ? -1 : undefined).map((a, k) => { const b = ring[(k + 1) % ring.length], d = [b[0] - a[0], b[1] - a[1]], t = Math.max(0, Math.min(1, ((x - a[0]) * d[0] + (z - a[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2 || 1))); return hyp(a[0] + d[0] * t - x, a[1] + d[1] * t - z); }));
export const round = (x, z, r, n = 16) => Array.from({ length: n }, (_, k) => [x + r * Math.cos((k / n) * TAU), z + r * Math.sin((k / n) * TAU)]).flat();
/** Sharp corners of a bed cut off, as masons do: the rims and hedges of two sides that nearly meet would run through each other. */
const blunt = (ring) => ring.flatMap((p, k) => {
  const [a, b] = [ring[(k + ring.length - 1) % ring.length], ring[(k + 1) % ring.length]].map((q) => [q[0] - p[0], q[1] - p[1], hyp(q[0] - p[0], q[1] - p[1])]), cos = (a[0] * b[0] + a[1] * b[1]) / (a[2] * b[2]);
  return cos < 0.55 ? [p] : [a, b].map(([x, z, l]) => { const d = Math.min(l * 0.3, 0.55 / Math.sqrt((1 - cos) / 2)); return [p[0] + (x / l) * d, p[1] + (z / l) * d]; });
});
const sides = (ring) => ring.map((a, k) => [a, ring[(k + 1) % ring.length]]), half = ([a, b]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];

const area = (p) => Math.abs(p.reduce((s, a, k) => s + cross([0, 0], a, p[(k + 1) % p.length]), 0)) / 2, GONE = 'gone';
/** Whether any of a street is in a convex piece. */
const street = (c, R) => ['asphalt', 'walk', 'water'].some((l) => { const P = c.s[l + 'P'], I = c.s[l + 'I'] || []; for (let k = 0; k < I.length; k += 3) { const t = [0, 1, 2].map((e) => [P[I[k + e] * 2], P[I[k + e] * 2 + 1]]); if (![0, 1].some((m) => Math.max(...t.map((p) => p[m])) <= Math.min(...R.map((p) => p[m])) || Math.min(...t.map((p) => p[m])) >= Math.max(...R.map((p) => p[m]))) && split(t, R)[0]) return true; } return false; });
/** Lays the first of the stones, with as few triangles as will do: see the one of the same name in ../larissa/squares.js. */
function first(c, ox, oz, what, poly, size = CELL, [x0, z0, x1, z1] = bound(poly), R = turned(poly)) {
  for (let x = Math.max(ox, Math.floor(x0 / size) * size); x < Math.min(ox + CHUNK, x1); x += size) for (let z = Math.max(oz, Math.floor(z0 / size) * size); z < Math.min(oz + CHUNK, z1); z += size) {
    const whole = split([[x, z], [x + size, z], [x + size, z + size], [x, z + size]], R)[0];
    if (!whole || area(whole) < 0.01) continue;
    lay(c, ox, oz, GONE, FROM, whole.flat());
    const P = c.s[GONE + 'P'], I = c.s[GONE + 'I'] || [], old = Array.from({ length: I.length / 3 }, (_, k) => [0, 1, 2].map((e) => [P[I[k * 3 + e] * 2], P[I[k * 3 + e] * 2 + 1]]));
    delete c.s[GONE + 'P'], delete c.s[GONE + 'I'];
    if (!old.length) continue; // houses, or nothing at all: by the sea the ground ends
    if (!street(c, whole.map(([a, b]) => [(a - ox) / Q, (b - oz) / Q])) && old.reduce((s, t) => s + area(t), 0) * Q * Q > 0.985 * area(whole)) {
      const halves = [[[x, z], [x + size, z], [x, z + size]], [[x + size, z], [x + size, z + size], [x, z + size]]].map((t) => split(t, R)[0]).filter(Boolean); // along the line where the ground bends: `makeHeight` in tools/geo.mjs
      put(c, what, halves.flatMap((h) => h.slice(2).map((p, k) => [h[0], p, h[k + 1]].map(([a, b]) => [(a - ox) / Q, (b - oz) / Q]))));
    } else { put(c, what, old); if (size > 4 && old.length > 8) first(c, ox, oz, what, whole.flat(), size / 2, [x, z, x + size, z + size]); }
  }
}

/** The tools that put boxes and round things into the props of a piece. */
export function smith(P, ox, oz, H, fine) {
  const ground = (x, z) => H(x, z) + KERB;
  /** A long thing beside a line, from o0 on its outer side to o1, both to the right of it, and from v0 to v1 over the ground. */
  const run = (a, b, o0, o1, v0, v1, col, pic = PLAIN, back = fine) => {
    const l = hyp(b[0] - a[0], b[1] - a[1]), r = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = [r[1], -r[0]], N = Math.max(1, Math.ceil(l / 9));
    for (let k = 0; k < N; k++) {
      const p = (t, o, v) => { const x = a[0] + r[0] * l * t, z = a[1] + r[1] * l * t; return [x + n[0] * o - ox, ground(x, z) + v, z + n[1] * o - oz]; }, t0 = k / N, t1 = (k + 1) / N, u = l / N / 1.4;
      P.quad(p(t1, o0, v0), p(t0, o0, v0), p(t0, o0, v1), p(t1, o0, v1), [n[0], 0, n[1]], pic, col, u, Math.min(1, (v1 - v0) / 1.4)), P.quad(p(t1, o0, v1), p(t0, o0, v1), p(t0, o1, v1), p(t1, o1, v1), [0, 1, 0], pic, col, u, Math.min(1, (o0 - o1) / 1.4));
      if (back) P.quad(p(t0, o1, v0), p(t1, o1, v0), p(t1, o1, v1), p(t0, o1, v1), [-n[0], 0, -n[1]], pic, col, u, Math.min(1, (v1 - v0) / 1.4));
    }
  };
  /** Something round: [height, radius] from its foot up. */
  const turn = (x, z, shape, col, n = fine ? 8 : 5, pic = PLAIN, y = ground(x, z)) => {
    for (let e = 1; e < shape.length; e++) for (let k = 0; k < n; k++) {
      const [[h0, r0], [h1, r1]] = [shape[e - 1], shape[e]], [a, b] = [k, k + 1].map((q) => (q / n) * TAU), p = (t, r, h) => [x - ox + Math.cos(t) * r, y + h, z - oz + Math.sin(t) * r], s = hyp(h1 - h0, r1 - r0) || 1, out = (h1 - h0) / s, m = (a + b) / 2;
      P.quad(p(b, r0, h0), p(a, r0, h0), p(a, r1, h1), p(b, r1, h1), [Math.cos(m) * out, (r0 - r1) / s, Math.sin(m) * out], pic, col);
    }
  };
  /** Boxes that belong together: so far ahead of the middle and to its right, and over the ground; half their sizes, and how high. */
  const set = (x, z, h) => { const f = [Math.cos(h), Math.sin(h)], r = [-f[1], f[0]], y = ground(x, z); return (u, v, up, hu, hv, high, col, pic = PLAIN) => P.box([x - ox + f[0] * u + r[0] * v, y + up, z - oz + f[1] * u + r[1] * v], f, r, hu, hv, high, pic, col); };
  return { ground, run, turn, set };
}

/**
 * A site made of places. What a place can have, all in world metres, rings and lines as flat lists x, z, x, z:
 * own: the ring in which the trees, benches and lamps of the map go; paved: [stone, ...ring] of any shape, a later one over an earlier one; bands: [stone, half its width, ...line];
 * lawns: rings of grass; beds: { ring, high, stone, hedge, flowers, open }: grass with a rim, and open if nothing grows in it but that; grove: { rings, every, kinds: [[share, kind, size]], off: lines and how far from them };
 * trees: [x, z, kind, size]; rows: [line, every, off, kind, size]; benches: [x, z, which way they look, sort]; seats: [line, every, off, turn, sort]; bins: [x, z]; lamps: [x, z, way, sort]; lights: [line, every, off, sort, both];
 * boxes: [x, z, way, half its length]: tubs of concrete with flowers; keep: the trees of the map stay, except where something of ours stands, and the same for its benches and lamps;
 * clearings: [x, z, r]: no trees there, because a statue stands in the middle;
 * basins: { x, z, r, high, stone, jets }; parasols: [x, z, colour, way]; masts: [x, z, height, stripes]; blocks: [height, stone, ...ring].
 */
export function site(PLACES) {
  const all = Object.values(PLACES).map((s) => ({ paved: [], bands: [], lawns: [], beds: [], trees: [], rows: [], benches: [], seats: [], bins: [], lamps: [], lights: [], basins: [], parasols: [], masts: [], blocks: [], boxes: [], ...s, own: pairs(s.own) }));
  const beds = all.flatMap((s) => s.beds.map((b) => ({ high: 0.35, stone: 0xb9b4a8, ...b, ring: blunt(turned(b.ring)) }))), lawns = all.flatMap((s) => s.lawns.map(turned)), green = [...beds.map((b) => b.ring), ...lawns];
  const basins = all.flatMap((s) => s.basins), blocks = all.flatMap((s) => s.blocks).map(([high, stone, ...ring]) => ({ high, stone, ring: turned(ring) }));
  const solid = [...blocks.map((b) => b.ring), ...basins.map((b) => pairs(round(b.x, b.z, b.r)))];
  const clear = (x, z, r) => ![...beds.map((b) => b.ring), ...solid].some((ring) => within(ring, x, z) || edge(ring, x, z) < r);
  const apart = (x, z, L, r) => !L.some((b) => hyp(b[0] - x, b[1] - z) < r);

  const PARASOLS = all.flatMap((s) => s.parasols), MASTS = all.flatMap((s) => s.masts), BOXES = all.flatMap((s) => s.boxes);
  const BENCHES = all.flatMap((s) => [...s.benches, ...s.seats.flatMap(([line, every, off, turn, sort]) => along(line, every, off).map(([x, z, r]) => [x, z, Math.atan2(r[1], r[0]) + turn, sort]))]).filter(([x, z], k, L) => clear(x, z, 0.5) && apart(x, z, L.slice(0, k), 2.2) && apart(x, z, PARASOLS, 2.4));
  const LAMPS = all.flatMap((s) => [...s.lamps.map(([x, z, h, sort]) => [x, z, [Math.cos(h), Math.sin(h)], sort]), ...s.lights.flatMap(([line, every, off, sort, both]) => along(line, every, off, both).map((l) => [...l, sort]))])
    .filter(([x, z], k, L) => clear(x, z, 0.35) && apart(x, z, [...BENCHES, ...PARASOLS], 1.7) && apart(x, z, L.slice(0, k), 7));
  const BINS = all.flatMap((s) => s.bins).filter(([x, z]) => clear(x, z, 0.4) && apart(x, z, [...BENCHES, ...PARASOLS], 1.5) && apart(x, z, LAMPS, 0.8));
  const OPEN = all.flatMap((s) => s.clearings || []), shut = (x, z) => OPEN.some(([u, v, r]) => hyp(u - x, v - z) < r);
  const TREES = all.flatMap((s) => [...s.trees, ...s.rows.flatMap(([line, every, off, kind, size]) => along(line, every, off).map(([x, z]) => [x, z, kind, size * (0.9 + 0.2 * rnd(x, z, 3))]))]).filter(([x, z]) => apart(x, z, [...BENCHES, ...PARASOLS], 1.6) && apart(x, z, LAMPS, 1.6) && !shut(x, z) && !solid.some((r) => within(r, x, z)));
  for (const s of all) for (const { rings, every, kinds, off = [] } of s.grove || []) for (const ring of rings.map(turned)) {
    const [x0, z0, x1, z1] = bound(ring.flat()), ways = off.map(([far, ...line]) => [far, pairs(line)]);
    for (let x = x0 + every / 4; x < x1; x += every) for (let z = z0 + every / 4; z < z1; z += every) {
      const p = [x + every * 0.6 * rnd(x, z, 1), z + every * 0.6 * rnd(x, z, 2)], q = rnd(x, z, 4), k = kinds.find((e, n) => q < kinds.slice(0, n + 1).reduce((m, f) => m + f[0], 0));
      if (!k || shut(...p) || !within(ring, ...p) || edge(ring, ...p) < 1.4 || ways.some(([far, line]) => edge(line, ...p, true) < far) || !apart(...p, TREES.filter((t) => t[2] !== BUSH), every * 0.55) || !apart(...p, [...LAMPS, ...BENCHES], 1.7) || solid.some((r) => within(r, ...p) || edge(r, ...p) < 1.5)) continue;
      TREES.push([...p, k[1], k[2] * (0.85 + 0.3 * rnd(x, z, 3))]);
    }
  }
  for (const { ring, open, shrubs = 0, tree } of beds) {
    const [x0, z0, x1, z1] = bound(ring.flat());
    if (tree) for (let x = x0 + 1; x < x1; x += tree[0]) for (let z = z0 + 1; z < z1; z += tree[0]) { const p = [x + 2 * rnd(x, z, 5), z + 2 * rnd(x, z, 6)]; if (within(ring, ...p) && edge(ring, ...p) > 1 && apart(...p, TREES, tree[0] * 0.8)) TREES.push([...p, tree[1], tree[2] * (0.85 + 0.3 * rnd(x, z, 7))]); }
    if (shrubs && !open) for (let x = x0; x < x1; x += shrubs) for (let z = z0; z < z1; z += shrubs) { const p = [x + rnd(x, z, 8), z + rnd(x, z, 9)]; if (within(ring, ...p) && edge(ring, ...p) > 0.7 && apart(...p, TREES, 1)) TREES.push([...p, BUSH, 60 + 50 * rnd(x, z, 10)]); }
  }
  /** A pit of dark soil round each tree that stands in the paving. */
  const PITS = TREES.filter(([x, z, k]) => k !== BUSH && clear(x, z, 0.9) && !lawns.some((r) => within(r, x, z) || edge(r, x, z) < 0.9) && all.some((s) => s.paved.some(([, ...ring]) => within(pairs(ring), x, z)))).map(([x, z]) => [x - 0.7, z - 0.7, x + 0.7, z - 0.7, x + 0.7, z + 0.7, x - 0.7, z + 0.7]);
  const OURS = [...BENCHES, ...LAMPS, ...BINS, ...BOXES, ...PARASOLS].map(([x, z]) => [x, z, 1.7]).concat(OPEN);
  const PAINT = all.map((s) => ({ own: s.own, keep: s.keep, b: bound([...s.own.flat(), ...s.paved.flatMap((p) => p.slice(1))]), paved: s.paved.flatMap(([what, ...ring]) => (convex(ring) ? [[what, ring]] : ears(turned(ring)).map((t) => [what, t]))), bands: s.bands.flatMap(([what, wide, ...line]) => band(wide, line).map((p) => [what, p])) }));

  /** Changes a piece of the map as it comes in. */
  function tend(c, i, j, fine) {
    const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, on = (p) => meets(bound(p), ox, oz), mine = PAINT.filter((s) => meets(s.b, ox, oz));
    if (!mine.length) return;
    for (const { paved } of mine) for (const [k, [what, p]] of paved.entries()) if (on(p)) k && !convex(p) ? lay(c, ox, oz, what, FROM, p) : first(c, ox, oz, what, p);
    for (const { bands } of mine) for (const [what, p] of bands) if (on(p)) lay(c, ox, oz, what, FROM, p);
    for (const ring of green) if (on(ring.flat())) for (const t of convex(ring.flat()) ? [ring.flat()] : ears(ring)) lay(c, ox, oz, 'grass', FROM, t);
    for (const p of PITS) if (on(p)) lay(c, ox, oz, 'forest', FROM, p);
    const near = OURS.filter(([x, z]) => meets([x - 9, z - 9, x + 9, z + 9], ox, oz)), free = (x, z) => !mine.some((s) => within(s.own, x, z) && (!s.keep || near.some(([u, v, r]) => hyp(u - x, v - z) < r)));
    for (const l of ['trees', 'stuff', 'lamps']) { // four numbers each, the place first
      const T = c.s[l];
      if (T) c.s[l] = T.filter((_, k) => { const n = k - (k % 4); return free(ox + T[n] * Q, oz + T[n + 1] * Q); });
    }
    const add = (l, list) => { if (list.length) c.s[l] = Int16Array.from([...(c.s[l] || []), ...list.flat()]); }, at = (x, z) => [Math.round((x - ox) / Q), Math.round((z - oz) / Q)];
    const grown = TREES.filter(([x, z, kind]) => here(x, z, ox, oz) && (fine || kind !== BUSH)).map(([x, z, kind, size]) => [...at(x, z), kind, Math.round(size)]);
    if (grown.length) c.rooted = new Set([...(c.rooted || []), ...grown.map(([x, z]) => `${x},${z}`)]);
    add('trees', grown), add('stuff', BINS.filter(([x, z]) => here(x, z, ox, oz)).map(([x, z, h = 0]) => [...at(x, z), Math.round(h * 1000), BIN]));
  }

  /** What stops a cab: [ax, az, bx, bz]. */
  function walls(i, j) {
    const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, post = ([x, z], s = 0.15) => sides([[x - s, z - s], [x + s, z - s], [x + s, z + s], [x - s, z + s]]);
    return [...beds.flatMap((b) => sides(b.ring)), ...solid.flatMap(sides), ...BOXES.flatMap(([x, z, h, l = 0.9]) => { const c = Math.cos(h) * l, d = Math.sin(h) * l; return [[[x - c, z - d], [x + c, z + d]]]; }), ...MASTS.flatMap((m) => post(m)), ...LAMPS.flatMap((m) => post(m))].filter((s) => here(...half(s), ox, oz)).map((s) => s.flat());
  }

  /** Everything that is built, as `build` in ../thessaloniki/centre.js. */
  function build(P, i, j, H, fine) {
    const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, glows = [], spots = [];
    if (!PAINT.some((s) => meets(s.b, ox, oz))) return { glows, spots };
    const mine = (x, z) => here(x, z, ox, oz), { ground, run, turn, set } = smith(P, ox, oz, H, fine);
    for (const [n, { ring, high, stone, hedge, flowers, courses }] of beds.entries()) for (const side of sides(ring)) {
      const [a, b] = side, l = hyp(b[0] - a[0], b[1] - a[1]);
      if (!mine(...half(side)) || l < 0.05) continue;
      run(a, b, 0, -0.3, -0.3, high, stone, courses ? layer(PIC.ashlar, fine) : PLAIN);
      if (l < 2.2) continue;
      const t = (hedge ? 1.05 : 0.7) / l, on = (u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
      if (hedge) run(on(t), on(1 - t), -0.42, -1, 0, high + hedge, 0xffffff, layer(HEDGE, fine));
      if (flowers) run(on(t), on(1 - t), hedge ? -1.1 : -0.4, hedge ? -1.6 : -1, 0, high + 0.12, FLOWERS[n % FLOWERS.length], 7);
    }
    for (const { high, stone, ring } of blocks) {
      if (!mine(...half([ring[0], ring[ring.length >> 1]]))) continue;
      const top = Math.max(...ring.map(([x, z]) => ground(x, z))) + high;
      for (const [a, b] of sides(ring)) { const l = hyp(b[0] - a[0], b[1] - a[1]); P.quad([b[0] - ox, top - high - 0.6, b[1] - oz], [a[0] - ox, top - high - 0.6, a[1] - oz], [a[0] - ox, top, a[1] - oz], [b[0] - ox, top, b[1] - oz], [(b[1] - a[1]) / l, 0, -(b[0] - a[0]) / l], PLAIN, stone); }
      for (const t of ears(ring)) { const [p, q, r] = pairs(t).map(([x, z]) => [x - ox, top, z - oz]); P.quad(r, q, p, p, [0, 1, 0], PLAIN, stone); }
    }
    for (const { x, z, r, high, stone, wet = true } of basins) if (mine(x, z)) {
      const n = fine ? 28 : 14;
      turn(x, z, [[-0.3, r], [high, r], [high, r - 0.35], [high - 0.35, r - 0.36]], stone, n), wet && turn(x, z, [[high - 0.16, r - 0.34], [high - 0.15, 0.01]], 0x3f6f78, n);
      spots.push(x, z, r + 0.3);
    }
    for (const [x, z, h, sort = 'wood'] of BENCHES) if (mine(x, z)) {
      const box = set(x, z, h);
      if (sort === 'stone') box(0, 0, 0, 0.24, 0.9, 0.44, 0xd5d0c4);
      else { box(0, 0, 0.4, 0.22, 0.9, 0.05, WOOD, SLATS), box(-0.24, 0, 0.52, 0.03, 0.9, 0.4, WOOD, SLATS); for (const v of [-0.7, 0.7]) box(-0.02, v, 0, 0.22, 0.04, 0.4, IRON); }
      spots.push(x, z, 0.8);
    }
    for (const [x, z, r, sort] of LAMPS) if (mine(x, z)) {
      const box = set(x, z, Math.atan2(r[1], r[0])), y = ground(x, z), n = fine ? 8 : 5;
      let up = 4.6;
      if (sort === 'hat' || sort === 'cap') { const col = sort === 'hat' ? PALE : IRON; up = 5.4, turn(x, z, [[0, 0.14], [0.5, 0.12], [0.5, 0.08], [5, 0.06]], col, 6), turn(x, z, [[5, 0.12], [5.5, 0.24]], 0xffffff, n, GLOBE), turn(x, z, [[5.5, 0.24], [5.52, 0.5], [5.62, 0.46], [5.74, 0.05]], col, n); }
      else if (sort === 'arms') { // cast iron painted dark green, with four lanterns that hang round a fifth
        turn(x, z, [[0, 0.2], [0.25, 0.2], [0.3, 0.12], [1.1, 0.1], [1.1, 0.06], [4.3, 0.05]], GREEN, 6);
        for (const [u, v, k] of fine ? [[0.62, 0, 0], [-0.62, 0, 0], [0, 0.62, 0], [0, -0.62, 0], [0, 0, 0.55]] : [[0.62, 0, 0], [-0.62, 0, 0], [0, 0, 0.55]]) {
          const px = x + r[0] * u - r[1] * v, pz = z + r[1] * u + r[0] * v;
          if (!k) box(u / 2, v / 2, 3.72, Math.abs(u) / 2 || 0.025, Math.abs(v) / 2 || 0.025, 0.05, GREEN);
          turn(px, pz, [[3.76 + k, 0.09], [4.14 + k, 0.17]], 0xffffff, 4, GLOBE, y), turn(px, pz, [[4.14 + k, 0.21], [4.34 + k, 0.03]], GREEN, 4, PLAIN, y);
        }
      } else if (sort === 'hooks') { // two arms that bend over, and a lamp under each
        up = 5.2, turn(x, z, [[0, 0.11], [1, 0.1], [1, 0.06], [5.9, 0.045]], GREEN, 5), box(0, 0, 5.78, 0.75, 0.025, 0.05, GREEN);
        for (const s of [-1, 1]) { const px = x + r[0] * 0.75 * s, pz = z + r[1] * 0.75 * s; turn(px, pz, [[5.35, 0.27], [5.5, 0.22], [5.62, 0.06], [5.82, 0.03]], GREEN, n, PLAIN, y), turn(px, pz, [[5.18, 0.05], [5.24, 0.15], [5.35, 0.17]], 0xffffff, n, GLOBE, y); }
      } else if (sort === 'tall') { up = 8.6, turn(x, z, [[0, 0.16], [9.2, 0.08]], 0x3a4044, 6); for (const s of [-1, 1]) box(s * 0.4, 0, 9, 0.34, 0.16, 0.1, 0x3a4044), box(s * 0.4, 0, 8.97, 0.3, 0.13, 0.03, 0xffffff, GLOBE); }
      else up = 4.1, turn(x, z, [[0, 0.075], [4.3, 0.045]], IRON, 5), turn(x, z, [[4.18, 0.06], [4.3, 0.3], [4.42, 0.06]], 0xffffff, n, GLOBE);
      glows.push(x - ox, y + up - 0.6, z - oz, sort === 'tall' ? 13 : 9, 2.1, 1.7, 1.15), spots.push(x, z, 0.35);
    }
    for (const [n, [x, z, col, h = 0.55]] of PARASOLS.entries()) if (mine(x, z)) { // square ones, 4.1 m wide, so that many of them make one roof
      const box = set(x, z, h), w = 2.02, f = [Math.cos(h), Math.sin(h)], y = ground(x, z), p = (u, v, up) => [x - ox + f[0] * u - f[1] * v, y + up, z - oz + f[1] * u + f[0] * v], C = [[-w, -w], [w, -w], [w, w], [-w, w]];
      for (let k = 0; k < 4; k++) {
        const [a, b] = [C[k], C[(k + 1) % 4]], m = [(a[0] + b[0]) / 2 / w, (a[1] + b[1]) / 2 / w], out = [f[0] * m[0] - f[1] * m[1], f[1] * m[0] + f[0] * m[1]];
        P.quad(p(...b, 2.42), p(...a, 2.42), p(0, 0, 3.15), p(0, 0, 3.15), [out[0] * 0.34, 0.94, out[1] * 0.34], PLAIN, col), P.quad(p(...a, 2.4), p(...b, 2.4), p(0, 0, 3.12), p(0, 0, 3.12), [0, -1, 0], PLAIN, col), P.quad(p(...b, 2.2), p(...a, 2.2), p(...a, 2.42), p(...b, 2.42), [out[0], 0, out[1]], PLAIN, col);
      }
      box(0, 0, 0, 0.035, 0.035, 2.9, 0xb9b4a8);
      for (const s of [-1, 1]) {
        box(s, 0, 0.7, 0.36, 0.36, 0.04, 0x6b513a);
        if (fine) { box(s, 0, 0, 0.04, 0.04, 0.7, IRON); for (const v of [-0.62, 0.62]) box(s, v, 0.4, 0.2, 0.2, 0.05, 0x9a7a52), box(s, v * 1.3, 0.45, 0.2, 0.025, 0.4, 0x9a7a52); }
      }
      if (n % 6 === 2) glows.push(x - ox, y + 2.1, z - oz, 7, 1.9, 1.4, 0.85);
      spots.push(x, z, 1.8);
    }
    for (const [n, [x, z, h, long = 0.9]] of BOXES.entries()) if (mine(x, z)) {
      const box = set(x, z, h);
      box(0, 0, 0, long, 0.28, 0.46, 0xc9c4b7), box(0, 0, 0.46, long - 0.08, 0.2, 0.2, n % 3 ? 0xffffff : FLOWERS[(n / 3) % 3 | 0], n % 3 ? layer(HEDGE, fine) : 7), spots.push(x, z, long * 0.8);
    }
    for (const [x, z, tall, stripes] of MASTS) if (mine(x, z)) {
      turn(x, z, [[0, 0.09], [tall, 0.04]], 0xe6e6e2, 5);
      if (stripes) { const box = set(x, z, 0.4); for (let k = 0; k < 9; k++) box(0.85, 0, tall - 1.5 + k * 0.14, 0.8, 0.012, 0.14, k % 2 ? 0xf2f2ee : 0x1f56a8); box(0.32, 0, tall - 0.94, 0.27, 0.016, 0.7, 0x1f56a8), box(0.32, 0, tall - 0.66, 0.27, 0.02, 0.14, 0xf2f2ee), box(0.32, 0, tall - 0.94, 0.07, 0.02, 0.7, 0xf2f2ee); }
      spots.push(x, z, 0.2);
    }
    return { glows, spots };
  }
  return { BENCHES, BINS, BOXES, LAMPS, MASTS, PARASOLS, TREES, beds, basins, blocks, tend, walls, build };
}
export function convex(flat) { const R = pairs(flat), t = R.map((a, k) => cross(a, R[(k + 1) % R.length], R[(k + 2) % R.length])); return t.every((v) => v > -1e-6) || t.every((v) => v < 1e-6); }
