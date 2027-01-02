// The beds of the Ilisos and the Kifisos, from photographs of somebody who lives in Μοσχάτο. The map has water from bank to bank, as high as the streets beside it. In truth each is a deep trench of concrete:
// the Ilisos between walls of stone full of graffiti, with trees along their tops and a trickle in the middle that gets wide only before the sea, the Kifisos twice as deep, with brown water over most of it and a bank of earth and reeds along its left wall.
// One of the `sites` in ground.js. It takes the water out of a piece and lays a bed metres below it, which goes on under the bridges; walls, railings, reeds and graffiti go into the props and the signs of that piece.
// All places in world metres, and s is always how many metres down the river from where its axis begins.
import { CHUNK, rnd, X0, Z0 } from '../../../tools/geo.mjs';
import { along, bound, lay, layer, meets, PIC, put, split } from '../../world/grounds.js';

const PLAIN = 0, BARS = 1, KERB = 0.14, Q = 1 / 50, UP = [0, 1, 0], { abs, ceil, floor, hypot, max, min, PI, sin } = Math;
const MULBERRY = 1, PINE = 2, BUSH = 6, EACH = 50; // the first three: treeKinds in src/world/props.js. EACH: metres between two numbers of `low`
/** axis: down the middle of the river (OpenStreetMap). low: how high the ground beside it is, every 50 m, never higher than further up, for water does not climb. depth: of the bed below that. half: half the width of the bed, more than
    there is between the walls, for what is under the ground nobody sees. gaps: from where to where the river is under a bridge, or under the ground. deep: from here on the sea comes up to meet it. */
export const RIVERS = [
  { name: 'Ιλισός', stone: true, depth: 3.2, half: 19, deep: 1925, gaps: [[-50, 10.5], [121.5, 124], [448.5, 451], [706.5, 709], [1233, 1247], [1598.5, 1600.5], [1836.5, 1838.5], [2075, 2154], [2182, 2300]],
    axis: [-3399.7, 1909.5, -3411.6, 1916.7, -3435.3, 1932.1, -3468.4, 1954.9, -3517.6, 1989.4, -3568.8, 2027.7, -3594.1, 2047, -3633.4, 2078.6, -3657.1, 2098.6, -3678.4, 2116.8, -3747.9, 2176.5, -3785.8, 2212.4, -3815.1, 2240.5,
      -3907.3, 2332.9, -3944.7, 2372.6, -3980.5, 2414.1, -4021.4, 2463.7, -4070.4, 2525, -4112.2, 2580.3, -4133.9, 2610.6, -4208.1, 2718.2, -4266.7, 2815.3, -4337.9, 2950.2, -4388.1, 3052.4, -4437, 3163.3, -4578.5, 3560.5, -4614.1, 3657.8, -4631, 3700.1],
    low: [25.5, 24.1, 23, 22.2, 21.4, 20.9, 20.5, 20.3, 19.8, 19, 18.1, 17.4, 17.4, 17.4, 17.1, 16.1, 14.8, 13.8, 13.3, 13.3, 13.3, 13, 12.8, 12.6, 11.7, 10.6, 10.2, 10.2, 10.2, 9.9, 9.3, 8.7, 8.5, 8.5, 8.5, 8.3, 7.8, 7.3, 7, 6.6, 6.1, 5.3, 5, 3.7, 1.9] },
  { name: 'Κηφισός', stone: false, depth: 5, half: 21, deep: Infinity, gaps: [[-50, 119.5], [1048.5, 1050.5], [1360, 1450]],
    axis: [-5155.9, 653.1, -5097.3, 756.9, -4986.6, 942.5, -4972.9, 976.1, -4966.1, 1003.1, -4961.8, 1030.9, -4961.7, 1058.9, -4963.4, 1073.4, -4966.1, 1085.9, -4976.8, 1132, -5078.5, 1425.4, -5136.7, 1593.6, -5178.4, 1715.2, -5202.7, 1786, -5226, 1853.5, -5238.5, 1887.9, -5250.4, 1924.4],
    low: [18.4, 18.4, 18.4, 18.2, 17.7, 17.1, 16.5, 15.9, 15.6, 15.6, 15.6, 15.6, 15.4, 14.2, 12.9, 12.4, 12.4, 12.4, 12.4, 12.4, 12.4, 12.4, 12.3, 11.3, 10.3, 9.9, 9.9, 9.7] },
];
const CHANNEL = { from: 120, to: 300, beams: 148, at: 6, bank: 13 }; // metres down the Kifisos, and to the right of its middle: from where to where a wall parts it, up to where there are beams, and where that wall and the bank are
const SEA = 0.3, WIDE = 6; // the bed never lies lower than this. A bridge wider than that is dark below
for (const r of RIVERS) {
  const A = r.axis, n = A.length / 2, dir = [];
  (r.s = [0]), (r.box = bound(A));
  for (let k = 1; k < n; k++) { const x = A[k * 2] - A[k * 2 - 2], z = A[k * 2 + 1] - A[k * 2 - 1], l = hypot(x, z); dir.push([x / l, z / l]), r.s.push(r.s[k - 1] + l); }
  r.dir = dir, r.long = r.s[n - 1];
  r.n = Array.from({ length: n }, (_, k) => { const a = dir[max(0, k - 1)], b = dir[min(n - 2, k)], x = a[0] + b[0], z = a[1] + b[1], l = hypot(x, z); return [-z / l, x / l]; }); // square to the river at each bend
}
/** s metres down a river and o metres to the right of whoever looks down it. */
export function spot(r, s, o) {
  let k = 0;
  while (k + 2 < r.s.length && s > r.s[k + 1]) k++;
  const d = s - r.s[k], t = max(0, min(1, d / (r.s[k + 1] - r.s[k]))), n = [0, 1].map((e) => r.n[k][e] + (r.n[k + 1][e] - r.n[k][e]) * t);
  return [r.axis[k * 2] + r.dir[k][0] * d + n[0] * o, r.axis[k * 2 + 1] + r.dir[k][1] * d + n[1] * o];
}
/** The other way round: [s, how far from the axis, which way the river goes there]. */
export function project(r, x, z) {
  let best = null;
  for (let k = 0; k < r.dir.length; k++) {
    const [u, v] = r.dir[k], dx = x - r.axis[k * 2], dz = z - r.axis[k * 2 + 1], along = dx * u + dz * v, t = k && along < 0 ? 0 : k < r.dir.length - 1 ? min(along, r.s[k + 1] - r.s[k]) : along, d = hypot(dx - u * t, dz - v * t);
    if (!best || d < best[1]) best = [r.s[k] + t, d, r.dir[k]];
  }
  return best;
}
/** How high the bed lies s metres down the river. */
export const bed = (r, s) => { const k = max(0, min(r.low.length - 1.001, s / EACH)), i = floor(k); return max(SEA, r.low[i] + (r.low[i + 1] - r.low[i]) * (k - i) - r.depth); };
const nearest = (x, z) => RIVERS.map((r) => [r, ...project(r, x, z)]).sort((a, b) => a[2] - b[2])[0];
const level = (x, z) => { const [r, s] = nearest(x, z); return bed(r, s); };
/** Where the water is, from the right of the middle to the left of it. It wanders, and here and there it has made a pool. */
function stream(r, s) {
  const wave = (a, b) => sin(s / a) * 0.6 + sin(s / b + 2) * 0.4;
  if (s > r.deep) return [-r.half, r.half];
  if (r.stone) { const mid = 1.5 + wave(31, 12.7), half = 0.75 + 0.3 * wave(17, 7.3) + 1.7 * max(0, wave(83, 29) - 0.45) + max(0, 1 - (r.deep - s) / 60) * 8; return [mid - half, mid + half]; }
  return [-5.5 - 1.8 * wave(61, 19), r.half];
}

/** What is left of the water of each piece: its banks, [a, b, which way the water is, river, s, the bridge that begins there or null]. */
const banks = new Map(), key = (i, j) => `${i}_${j}`;
function outline(c, P, mine) {
  const most = CHUNK / Q, edges = new Map(), out = [], at = (k) => [P[k * 2], P[k * 2 + 1]], id = (p) => p[0] * 65536 + p[1];
  for (const t of mine) for (let e = 0; e < 3; e++) { const [a, b, o] = [at(t[e]), at(t[(e + 1) % 3]), at(t[(e + 2) % 3])], k = [id(a), id(b)].sort((p, q) => p - q).join(); edges.has(k) ? edges.set(k, null) : edges.set(k, [a, b, o]); }
  const wet = (x, z) => mine.some((t) => { const [a, b, o] = t.map(at), side = (p, q) => (q[0] - p[0]) * (z - p[1]) - (q[1] - p[1]) * (x - p[0]), s = [side(a, b), side(b, o), side(o, a)]; return s.every((v) => v >= 0) || s.every((v) => v <= 0); });
  for (const e of edges.values()) {
    if (!e) continue;
    let [a, b, o] = e;
    if ([0, 1].some((k) => a[k] === b[k] && (a[k] <= 1 || a[k] >= most - 1))) continue; // the river goes on in the next piece
    const l = hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
    if (l < 2) continue;
    if ((o[0] - a[0]) * n[0] + (o[1] - a[1]) * n[1] < 0) (n[0] *= -1), (n[1] *= -1);
    if (wet((a[0] + b[0]) / 2 - n[0] * 8, (a[1] + b[1]) / 2 - n[1] * 8)) continue;
    if ((b[0] - a[0]) * n[1] - (b[1] - a[1]) * n[0] < 0) [a, b] = [b, a]; // a is on the left of whoever looks at the wall from the water
    const [A, B] = [a, b].map((p) => [c.ox + p[0] * Q, c.oz + p[1] * Q]), [r, s, , d] = nearest((A[0] + B[0]) / 2, (A[1] + B[1]) / 2);
    const gap = abs(n[0] * d[0] + n[1] * d[1]) > 0.7 && r.gaps.find(([f, t]) => s > f - 14 && s < t + 14);
    out.push([A, B, n, r, s, gap || null]);
  }
  return out;
}

const within = (P, I, x, z) => { for (let k = 0; k < I.length; k += 3) { let in0 = 0; for (let e = 0; e < 3; e++) { const a = I[k + e] * 2, b = I[k + ((e + 1) % 3)] * 2; in0 += (P[b] - P[a]) * (z - P[a + 1]) - (P[b + 1] - P[a + 1]) * (x - P[a]) >= 0 ? 1 : -1; } if (abs(in0) === 3) return true; } return false; };
export function tend(c, i, j, fine) {
  const { waterP: P, waterI: I } = c.s, { ox, oz } = c, most = CHUNK / Q;
  if (!P || !RIVERS.some((r) => meets(r.box, ox, oz, r.half))) return;
  const mine = [], others = [];
  for (let k = 0; k < I.length; k += 3) {
    const t = [I[k], I[k + 1], I[k + 2]], [r, s, d] = nearest(ox + ((P[t[0] * 2] + P[t[1] * 2] + P[t[2] * 2]) / 3) * Q, oz + ((P[t[0] * 2 + 1] + P[t[1] * 2 + 1] + P[t[2] * 2 + 1]) / 3) * Q);
    if (d < r.half && s > -5 && s < r.long + 5) mine.push(t); else others.push(...t);
  }
  if (!mine.length) return;
  const list = outline(c, P, mine), [a, b, o] = mine[0].map((k) => [P[k * 2], P[k * 2 + 1]]), turned = (b[0] - a[0]) * (o[1] - a[1]) - (b[1] - a[1]) * (o[0] - a[0]) < 0, all = [[0, 0], [most, 0], [most, most], [0, most]], tris = [];
  banks.set(key(i, j), list);
  if (others.length) c.s.waterI = Uint32Array.from(others); else delete c.s.waterP, delete c.s.waterI;
  const strip = (r, step, f) => { for (let s = -10; s < r.long + 10; s += step) { const m = spot(r, s, 0); if (meets([m[0], m[1], m[0], m[1]], ox, oz, r.half * 2)) f(s, s + step); } };
  for (const r of RIVERS) strip(r, 10, (s, t) => {
    const quad = [[s, -r.half], [t, -r.half], [t, r.half], [s, r.half]].map(([v, o]) => { const [x, z] = spot(r, v, o); return [(x - ox) / Q, (z - oz) / Q]; }), [p] = split(turned ? quad.reverse() : quad, all);
    if (p) for (let e = 2; e < p.length; e++) tris.push([p[0], p[e - 1], p[e]]);
  });
  put(c, 'bed', tris);
  for (const r of RIVERS) strip(r, r.stone ? 5 : 10, (s, t) => { const [a0, a1] = stream(r, s + 1e-6), [b0, b1] = stream(r, t); lay(c, ox, oz, 'brook', ['bed'], [spot(r, s, a0), spot(r, t, b0), spot(r, t, b1), spot(r, s, a1)].flat()); });
  // earth and weeds between the water of the Kifisos and its left wall
  for (const r of RIVERS) if (!r.stone) strip(r, 5, (s, t) => { const [a, b] = [s + 1e-6, t].map((v) => stream(r, v)[0] + 0.7 * (rnd(Math.round(v), 13, 3) - 0.4)); lay(c, ox, oz, 'shoal', ['bed', 'brook'], [spot(r, s, -r.half), spot(r, t, -r.half), spot(r, t, b), spot(r, s, a)].flat()); });
  c.sunk = { ...c.sunk, bed: level, brook: level, shoal: (x, z) => level(x, z) + 0.08 };
  // trees along the top of the walls of the Ilisos, also out of the pavement, but never where somebody drives
  const T = [...(c.s.trees || [])], old = (k) => T.some((v, q) => q % 4 === 2 && v === k), on = (names, x, z) => names.some((l) => c.s[l + 'P'] && within(c.s[l + 'P'], c.s[l + 'I'], x, z));
  for (const [a, b, n, r, , gap] of list) if (r.stone && !gap) along([...a, ...b], 1.3, (x, z) => {
    const dice = (k) => rnd(Math.round(x * 3), Math.round(z * 3), 500 + k), back = 1.05 + 0.5 * dice(0), u = (x - n[0] * back - ox) / Q, v = (z - n[1] * back - oz) / Q;
    if (dice(1) > (fine ? 0.75 : 0.3) || u < 20 || v < 20 || u > most - 20 || v > most - 20) return;
    const tall = dice(2) < 0.6, kind = fine ? (!tall ? BUSH : dice(3) < 0.7 ? PINE : MULBERRY) : old(PINE) || !old(MULBERRY) ? PINE : MULBERRY, room = tall ? 170 : 75;
    for (let q = 0; q < T.length; q += 4) if (hypot(T[q] - u, T[q + 1] - v) < (T[q + 2] === BUSH ? 50 : room)) return;
    if (on(['ground', 'grass', 'forest', 'walk', 'ped'], u, v) && ![[35, 0], [-35, 0], [0, 35], [0, -35]].some(([p, q]) => on(['asphalt'], u + p, v + q))) T.push(Math.round(u), Math.round(v), kind, Math.round(tall ? 75 + 55 * dice(4) : 80 + 60 * dice(4)));
  });
  c.s.trees = Int16Array.from(T);
}
/** Nobody drives into a river. */
export const walls = (i, j) => (banks.get(key(i, j)) || []).map(([a, b]) => [...a, ...b]);

export function build(P, i, j, H, fine) {
  const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, none = { glows: [], spots: [] }, STONE = layer(PIC.ashlar, fine);
  for (const [a, b, n, r, , gap] of banks.get(key(i, j)) || []) {
    const l = hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], N = [n[0], 0, n[1]], BACK = [-n[0], 0, -n[1]], street = [a, b].map((p) => H(...p) + KERB), deep = [a, b].map((p) => level(...p) - 0.3);
    /** From one height to another, each given for a and for b, o metres out over the water. */
    const at = (e, o, y) => { const p = e ? b : a; return [p[0] - ox + n[0] * o, y, p[1] - oz + n[1] * o]; };
    const face = (o, y0, y1, pic, col, u = 1, v = 1) => P.quad(at(0, o, y0[0]), at(1, o, y0[1]), at(1, o, y1[1]), at(0, o, y1[0]), N, pic, col, u, v), rear = (o, y0, y1, pic, col, u = 1, v = 1) => P.quad(at(1, o, y0[1]), at(0, o, y0[0]), at(0, o, y1[0]), at(1, o, y1[1]), BACK, pic, col, u, v);
    const flat = (o0, o1, y, col) => P.quad(at(0, o0, y[0]), at(1, o0, y[1]), at(1, o1, y[1]), at(0, o1, y[0]), UP, PLAIN, col), up = (y, h) => y.map((v) => v + h), high = (street[0] + street[1] - deep[0] - deep[1]) / 2;
    if (gap) {
      // the edge of the deck, a railing on it, and below it the river goes on: one sees through under a narrow bridge, and under a wide one it is dark
      const wide = gap[1] - gap[0] > WIDE, far = wide ? 0.9 : (gap[1] - gap[0]) / 2 + 0.3, under = up(street, wide ? -0.9 : -0.5);
      face(0.03, under, up(street, 0.06), PLAIN, 0xb9b4a6), flat(0.03, -0.3, up(street, 0.06), 0xc4c0b2), face(0, up(street, 0.05), up(street, 1.05), BARS, r.stone ? 0x6f7a72 : 0x9a9c98, l / 1.3);
      if (wide) face(-far, deep, under, PLAIN, 0x15171a);
      for (const [p, s] of [[a, 1], [b, -1]]) { const q = (o, y) => [p[0] - ox + n[0] * o, y, p[1] - oz + n[1] * o], y = p === a ? 0 : 1, [o, e] = s > 0 ? [-far, 0] : [0, -far]; P.quad(q(o, deep[y]), q(e, deep[y]), q(e, under[y]), q(o, under[y]), [d[0] * s, 0, d[1] * s], r.stone ? STONE : PLAIN, 0x6d675b, far / 1.4, high / 1.1); }
      for (let t = 5; wide && t < l - 3; t += 6) P.box([a[0] - ox + d[0] * t - n[0] * 0.5, min(...deep), a[1] - oz + d[1] * t - n[1] * 0.5], d, n, 0.4, 0.35, max(...under) - min(...deep), PLAIN, 0x8f8b80);
      continue;
    }
    if (r.stone) {
      const top = up(street, 0.38), stone = [0x948c7c, 0x8b8271, 0x9c9180, 0x857f73][floor(rnd(floor(a[0]), floor(a[1]), 5) * 4)];
      face(0, deep, top, STONE, stone, l / 0.85, (high + 0.38) / 0.95), rear(-0.45, up(street, -0.4), top, STONE, stone, l / 0.85, 0.8);
      face(0.07, top, up(top, 0.13), PLAIN, 0xc2bcae), flat(0.07, -0.52, up(top, 0.13), 0xcbc6b8), rear(-0.52, top, up(top, 0.13), PLAIN, 0xc2bcae);
      face(0.012, deep, up(deep, 0.62 + 0.25 * rnd(floor(a[0]), floor(a[1]), 7)), STONE, 0x56574a, l / 0.85, 0.9); // where the water has been
    } else {
      const top = up(street, 0.2);
      face(0, deep, top, PLAIN, 0xa39f94), face(0.012, deep, up(deep, 0.95), PLAIN, 0x5f6151), face(0.01, up(deep, 0.95), up(deep, 1.9), PLAIN, 0x8a877b), rear(-0.4, up(street, -0.4), top, PLAIN, 0xb5b1a6), flat(0, -0.4, top, 0xbdb9ae);
      // the joints of the concrete with what has run down beside them. The rail is beside the lanes: tools/kifisos.mjs
      if (fine) for (let t = 2.4; t < l - 1; t += 4.8) {
        const g = rnd(floor(a[0] + t), floor(a[1]), 9), w = 0.25 + 0.9 * g, y = (e) => deep[0] + ((deep[1] - deep[0]) * e) / l, p = (e, h) => [a[0] - ox + d[0] * e + n[0] * 0.02, h, a[1] - oz + d[1] * e + n[1] * 0.02], hi = street[0] + ((street[1] - street[0]) * t) / l;
        P.quad(p(t - 0.03, y(t)), p(t + 0.03, y(t)), p(t + 0.03, hi), p(t - 0.03, hi), N, PLAIN, 0x6e6b62), g > 0.35 && P.quad(p(t + 0.1, y(t) + 1.9), p(t + 0.1 + w * 0.5, y(t) + 1.9), p(t + 0.1 + w, hi), p(t + 0.1, hi), N, PLAIN, 0x8f8b7f);
      }
    }
  }
  // the concrete is wet and green beside the trickle
  for (const r of RIVERS) if (fine && r.stone && banks.get(key(i, j))?.some((e) => e[3] === r)) for (let s = -10; s < r.deep - 60; s += 5) {
    const [x, z] = spot(r, s + 2.5, 1.5);
    if (x < ox || z < oz || x >= ox + CHUNK || z >= oz + CHUNK) continue;
    for (const e of [0, 1]) { const p = (v, out) => { const k = e ? 1 : -1, o = stream(r, v + 1e-6)[e] + k * (out ? 0.25 + 0.7 * rnd(Math.round(v), 11, e) : -0.05), [X, Z] = spot(r, v, o); return [X - ox, bed(r, v) + 0.03, Z - oz]; }; const q = [p(s, 0), p(s + 5, 0), p(s + 5, 1), p(s, 1)]; P.quad(...(e ? q.reverse() : q), UP, PLAIN, 0x4b4c3c); }
  }
  // the channel beside its right wall, just below the street that closes it: a wall in the river, and beams from there to the bank
  for (const r of RIVERS) if (!r.stone) for (let s = CHANNEL.from; s < CHANNEL.to; s += 4) {
    const [x, z] = spot(r, s + 2, CHANNEL.at);
    if (x < ox || z < oz || x >= ox + CHUNK || z >= oz + CHUNK) continue;
    const [u, v] = project(r, x, z)[2], y = bed(r, s), street = H(...spot(r, s, CHANNEL.bank)) + KERB, beams = s < CHANNEL.beams, top = beams ? street - 1.2 : y + 2.4;
    P.box([x - ox, y - 0.3, z - oz], [u, v], [-v, u], 2, 0.3, top - y + 0.3, PLAIN, 0xaaa598);
    if (beams) { const [X, Z] = spot(r, s + 2, (CHANNEL.at + CHANNEL.bank) / 2); P.box([X - ox, top - 0.05, Z - oz], [-v, u], [u, v], (CHANNEL.bank - CHANNEL.at) / 2, 0.55, 0.75, PLAIN, 0xb3aea1); }
  }
  // reeds: a strip of them where the Kifisos runs dry, and the odd tuft in the bed of the Ilisos
  for (const r of RIVERS) if (banks.get(key(i, j))?.some((e) => e[3] === r)) for (let s = 3; s < r.long; s += r.stone ? 4.7 : fine ? 1.1 : 5) {
    if (s > r.deep - 40 || r.gaps.some(([f, t]) => s > f - 1 && s < t + 1)) continue;
    const dice = (k) => rnd(Math.round(s * 10), 700 + k, r.half), edge = stream(r, s)[r.stone ? 1 : 0], o = r.stone ? edge + 0.2 : edge - 0.2 - 4.8 * dice(0), [x, z] = spot(r, s, o), y = bed(r, s);
    if (x < ox || z < oz || x >= ox + CHUNK || z >= oz + CHUNK || dice(1) > (r.stone ? 0.3 : 0.9)) continue;
    const high = r.stone ? 0.35 + 0.4 * dice(2) : 0.7 + 1.5 * dice(2) ** 2, w = 0.25 + high * 0.3, tint = (r.stone ? [0x8fa060, 0x7c9354, 0xa3a262] : [0x7f9a44, 0x6d8c3c, 0x97a04e])[floor(dice(3) * 3)];
    const X = x - ox, Z = z - oz;
    // blades, each leaning its own way, every other one short and broad
    for (let k = 0; k < (fine ? (r.stone ? 6 : 9) : 3); k++) {
      const t = dice(10 + k) * 2 * PI, c = Math.cos(t), e = sin(t), u = w * dice(20 + k), short = k % 2, v = u + high * (short ? 0.3 : 0.1 + 0.25 * dice(30 + k)), top = high * (short ? 0.3 + 0.3 * dice(40 + k) : 0.7 + 0.5 * dice(40 + k)), half = (fine ? 0.03 : 0.07) * (short ? 2 : 1);
      P.quad([X + c * u + e * half, y, Z + e * u - c * half], [X + c * u - e * half, y, Z + e * u + c * half], [X + c * v - e * 0.008, y + top, Z + e * v + c * 0.008], [X + c * v + e * 0.008, y + top, Z + e * v - c * 0.008], [c * 0.5, 0.8, e * 0.5], PLAIN, k % 5 ? tint : 0xb3a676);
    }
  }
  return none;
}

/** From far away, before the props are there: the bare walls. */
export function draw(i, j, H, fine, quad) {
  for (const [a, b, n, r, , gap] of banks.get(key(i, j)) || []) {
    const wide = gap && gap[1] - gap[0] > WIDE, p = ([x, z], y) => [x - n[0] * (gap ? 1 : 0.06), y, z - n[1] * (gap ? 1 : 0.06)], [ya, yb] = [a, b].map((q) => H(...q) + KERB + (gap ? -0.6 : 0.1)), [da, db] = [a, b].map((q) => level(...q) - 0.3);
    if (!gap || wide) quad(p(a, da), p(b, db), p(b, yb), p(a, ya), [n[0], 0, n[1]], gap ? 0x15171a : r.stone ? 0x8b8271 : 0x97938a);
  }
}

/** What is painted on the walls of the Ilisos: [words, colour of the letters, of their rim, of the wall behind them]. Socrates did sit here with his feet in the water (Plato, Phaedrus 230b). */
export const WORDS = [['ΜΟΣΧΑΤΟ', '#f2c230', '#1b1b1f', '#3d6f9e'], ['ΕΔΩ ΕΙΝΑΙ ΠΟΤΑΜΙ', '#e9e6df', '#22262b', '#8a8478'], ['ΤΑΥΡΟΣ', '#d8432f', '#f4f1ea', '#2b2d33'], ['Ο ΣΩΚΡΑΤΗΣ ΕΒΑΖΕ ΤΑ ΠΟΔΙΑ ΤΟΥ ΕΔΩ', '#2a2a2e', '#b9b2a2', '#a79f8d'],
  ['ΙΛΙΣΟΣ', '#6fd0c4', '#17202b', '#7a3f78'], ['ΠΟΥ ΠΗΓΕ ΤΟ ΝΕΡΟ;', '#8f2626', '#c3bba9', '#aaa291'], ['ΚΑΛΛΙΘΕΑ', '#f4f1ea', '#b3322c', '#4b4f54']];
function paint(g, [words, ink, rim, wall], seed) {
  const W = 512, h = 128, r = (k) => rnd(seed, k, 31);
  g.fillStyle = wall, g.fillRect(0, 0, W, h);
  for (let k = 0; k < 26; k++) (g.fillStyle = k % 2 ? 'rgba(255,250,235,.10)' : 'rgba(20,18,14,.12)'), g.fillRect(r(k) * W - 40, r(k + 40) * h, 40 + 120 * r(k + 80), 3 + 16 * r(k + 120)); // the roller, and the years
  const bold = words.length < 10;
  let size = bold ? 104 : 58;
  const font = () => (g.font = `900 ${size}px "Arial Black", "Helvetica Neue", Arial, sans-serif`), wide = () => [...words].reduce((s, t) => s + g.measureText(t).width, 0);
  for (font(); wide() > W - 36; font()) size -= 2;
  let x = (W - wide()) / 2;
  (g.textAlign = 'center'), (g.textBaseline = 'middle'), (g.lineJoin = 'round'), (g.lineWidth = bold ? 15 : 4), (g.strokeStyle = rim);
  const letters = [...words].map((t, k) => { const w = g.measureText(t).width, p = [t, x + w / 2, h / 2 + 4 + (r(k + 200) - 0.5) * (bold ? 18 : 7), (r(k + 240) - 0.5) * (bold ? 0.24 : 0.1)]; x += w; return p; });
  for (const f of ['strokeText', 'fillText']) for (const [t, a, b, turn] of letters) g.save(), g.translate(a, b), g.rotate(turn), (g.fillStyle = ink), g[f](t, 0, 0), g.restore();
  if (bold) { g.fillStyle = 'rgba(255,255,255,.45)'; for (const [, a, b] of letters) g.fillRect(a - 12, b - size * 0.3, 12, 4); }
}
export function boards(i, j) {
  const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, out = [];
  for (const [a, b, n, r, , gap] of banks.get(key(i, j)) || []) {
    const l = hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    if (!r.stone || gap || l < 5) continue;
    for (let t = 3; t < l - 2.6; t += 5.6) {
      const x = a[0] + d[0] * t, z = a[1] + d[1] * t, dice = (k) => rnd(Math.round(x), Math.round(z), 600 + k), which = floor(dice(1) * WORDS.length), hw = 1.7 + 0.8 * dice(2);
      if (dice(0) > 0.6) continue;
      out.push({ key: `ilisos${which}`, w: 512, h: 128, draw: (g) => paint(g, WORDS[which], which), x: x - ox + n[0] * 0.03, y: level(x, z) + 1.25 + 0.5 * dice(3), z: z - oz + n[1] * 0.03, r: d, hw, hh: hw / 4 * 1.25, lit: 0 });
    }
  }
  return out;
}
