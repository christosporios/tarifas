// More famous buildings of Thessaloniki, for the map that is already out: node tools/cities/thessaloniki-more.mjs
// As ../more.mjs does it for Athens, whose words these recipes use: the outlines come from the pieces of the map, so nobody needs its raw data. Writes more.json (the shapes) and
// gone.js (the plain houses whose place they take) in src/cities/thessaloniki.
// Whatever is measured here was measured on street photographs of 2025 and 2026, by the angles between things whose place the map knows. What was not to be seen on any says so.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

process.env.CITY_ID = 'thessaloniki'; // before anything asks which city it is
const [G, { ARCHED, ARCHES, GLASS, LOUVRE, OFFICE, PUNCHED, ROUGH, SLABS, SLOTS, circle, grow }, { build, dome, facing, hoop, light, out }] = await Promise.all(['../geo.mjs', '../site.mjs', '../more.mjs'].map((f) => import(f)));
const [{ archway, balcony, flag }, { DIGS }] = await Promise.all(['../centre.mjs', '../../src/cities/thessaloniki/digs.js'].map((f) => import(f)));

const { sin, cos, PI } = Math;
/** A round or oval plate on a wall: a window, a clock. */
const disc = (F, u, y, w, h, v0, v1, col, o = {}) => F.S.skin([v0, v1].map((v) => Array.from({ length: 14 }, (_, k) => { const a = (k / 14) * 2 * PI, [x, z] = F.at(u + (cos(a) * w) / 2, v); return [x, y + (sin(a) * h) / 2, z]; })), col, o);
/** A field of colour on a wall, between two edges of two points [u, y] each. The third point of each, in the wall, tells the skin which side is outside. */
const field = (F, v, [a, b], [c, d], col) => F.S.skin([[a, b], [c, d]].map((e) => { const p = ([u, y], at) => { const [x, z] = F.at(u, at); return [x, y, z]; }; return [...e.map((q) => p(q, v)), p([(e[0][0] + e[1][0]) / 2, (e[0][1] + e[1][1]) / 2], v - 0.3)]; }), col, { whole: true });
/** A bent bar through points [u, y, v, half its thickness] before a wall. */
function limb(F, points, col, { sides = 5, ...o } = {}) {
  F.S.skin(points.map(([u, y, v, r], i) => {
    const [a, b] = [points[Math.max(0, i - 1)], points[Math.min(points.length - 1, i + 1)]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, across = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
    return Array.from({ length: sides }, (_, k) => { const t = (k / sides) * 2 * PI, [x, z] = F.at(u + across[0] * cos(t) * r, v + sin(t) * r); return [x, y + across[1] * cos(t) * r, z]; });
  }), col, { smooth: true, ...o });
}
/** A wall to measure along that belongs to no house: through a point, u the way it runs (degrees from north). */
const line = (S, [x, z], way, half) => { const d = [sin((way * PI) / 180), -cos((way * PI) / 180)]; return S.face([x - d[0] * half, z - d[1] * half], [x + d[0] * half, z + d[1] * half], [x + d[1], z - d[0]]); };

/** Υπαπαντή on Εγνατία: a wide low basilica of rubble with one roof over its three aisles, steeper over the outer ones; a bell tower of iron lattice and a small gatehouse on the corner. */
function ypapanti(S, [b, gate]) {
  const P = b.rings[0], c = [947.4, 96.1], F = S.face(P[3], P[0], c), E = S.face(P[0], P[1], c), W = S.face(P[2], P[3], c), L = F.L, B = E.L;
  const rubble = 0xc6b699, plaster = 0xe6d8ba, tiles = 0xb27c5f, red = 0x7c2a26, eave = 7.5, knee = 9.2, top = 10.1, aisle = 3.8, stone = { pat: [ROUGH, 0.36, 0.2] };
  S.flood = 0.25;
  S.settle(P, 0.5);
  S.prism(P, 0, eave, rubble, stone);
  F.box(0, L, 0, 0.08, eave - 0.75, eave - 0.1, plaster), F.box(0, L, 0, 0.25, eave - 0.12, eave + 0.05, plaster);
  // the roof in four slopes; its walls are the gables
  for (const [a, e, y, way] of [[-0.35, aisle, knee, out(F)], [B - aisle, B + 0.35, knee, (out(F) + 180) % 360]]) S.prism(E.quad(a, e, -L, 0), eave, y, plaster, { shape: 3, rh: y - eave, dir: way, roof: tiles });
  for (const [a, e, way] of [[aisle, B / 2, out(F)], [B / 2, B - aisle, (out(F) + 180) % 360]]) S.prism(E.quad(a, e, -L, 0), eave, top, plaster, { shape: 3, rh: top - knee, dir: way, roof: tiles });
  for (const [G, w] of [[E, 1], [W, 1]]) for (const [u0, y0, u1, y1] of [[-0.45, eave, aisle, knee], [aisle, knee, B / 2, top], [B - aisle, knee, B + 0.45, eave], [B / 2, top, B - aisle, knee]]) G.beam(u0, y0, u1, y1, 0.16, -0.2 * w, 0.3, tiles);
  // the front on Αγαπηνού: plaster between corners of bare stone, two oval windows, and a cornice that rises to a point over each
  E.box(2.6, B - 2.6, 0, 0.07, 0, eave, plaster);
  for (const s of [0, 1]) {
    const at = (u) => (s ? B - u : u), w = 3, y = 6.5, bar = (a, p, e, q) => (a < e ? E.beam(a, p, e, q, 0.16, 0, 0.2, 0xcbb994) : E.beam(e, q, a, p, 0.16, 0, 0.2, 0xcbb994));
    disc(E, at(w), y, 1.25, 1.65, 0.05, 0.16, 0xcdbb98), disc(E, at(w), y, 0.66, 1.02, 0.05, 0.2, 0x2a2c2c);
    bar(at(0), 7.35, at(1.7), 7.35), bar(at(1.7), 7.35, at(2.7), 8.2), bar(at(2.7), 8.2, at(3.3), 8.2), bar(at(3.3), 8.2, at(4.3), 7.35), bar(at(4.3), 7.35, at(B / 2), 7.35);
  }
  const apse = E.at(B / 2, -1.25), half = (r) => circle(...apse, r, 20);
  S.prism(half(2.5), 0, 4.6, rubble, stone), S.prism(half(2.75), 4.55, 4.9, tiles), S.prism(half(2.35), 4.8, 6.5, plaster), S.prism(half(2.7), 6.5, 7.7, tiles, { shape: 6, rh: 1.1 });
  // dark red shutters with a cross in the arches along Εγνατία: the trees leave these to be seen, further on we go by them
  for (const [K, a] of [[F, L], [S.face(P[1], P[2], c), 0]]) for (const s of [2.4, 5.7, 9, 12.3, 15.6, 18.9, 22.2]) { const u = Math.abs(a - s); light(K, u, 1.15, 3.1, 5.2, { frame: rubble, rim: 0.18, glass: red }), K.box(u - 0.04, u + 0.04, 0.1, 0.14, 4.1, 4.9, 0xe8e0cc), K.box(u - 0.2, u + 0.2, 0.1, 0.14, 4.52, 4.6, 0xe8e0cc); }
  // the bell tower
  const T = E.quad(4.7, 6.1, 0.4, 1.8), iron = 0x6e2f2a;
  S.block(T);
  for (const p of T) S.prism(circle(...p, 0.07, 4), 0, 10, iron);
  for (const K of S.faces(T)) for (let k = 0; k < 4; k++) K.box(0, K.L, -0.04, 0.04, 2.3 * k + 2.3, 2.3 * k + 2.4, iron), K.beam(0, 2.3 * k + 0.1, K.L, 2.3 * k + 2.3, 0.06, -0.03, 0.03, iron);
  const m = E.at(5.4, 1.1);
  S.prism(circle(...m, 0.28, 8), 8.2, 8.8, 0x5d5a48), S.prism(circle(...m, 0.25, 8), 5.9, 6.4, 0x5d5a48), S.prism(circle(...m, 1.15, 12), 9.9, 10.8, 0x8a3b34, { shape: 5, rh: 0.8 }), S.prism(circle(...m, 0.05, 4), 10.7, 11.3, 0x4a4a46);
  // the gatehouse
  const Q = gate.rings[0], g = S.faces(Q);
  S.prism(Q, 0, 3.2, 0xd6c7a8, { pat: [SLABS, 0.7, 0.24] }), S.prism(grow(Q, 0.02), 3.2, 4.2, 0xd6c7a8, { shape: 1, rh: 1, dir: out(F), roof: tiles }), S.prism(grow(Q, 0.28), 3.12, 4.36, tiles, { shape: 1, rh: 1.1, dir: out(F) });
  for (const f of g) if (f.n[0] > 0.2) f.box(f.L / 2 - 0.55, f.L / 2 + 0.55, 0, 0.06, 0, 2.3, red);
}

/** The white mast at the first corner of Νίκης, as one of a ship: signal lamps in pairs, two platforms. Which office of the port it belongs to we did not find. */
function mast(S) {
  const c = [-286, -121.7], F = line(S, c, 320, 4), m = F.L / 2, white = 0xf6f5f0;
  S.settle([c], 0.5), (S.flood = 0.3);
  // [height, back, front, half its breadth]: the front is nearly upright, the back leans
  S.skin([[-0.5, -1.75, 1.25, 1.05], [7.5, -0.95, 0.85, 0.62], [10.2, -0.68, 0.65, 0.46], [15.4, -0.24, 0.28, 0.2]].map(([y, a, b, w]) => Array.from({ length: 12 }, (_, k) => { const t = (k / 12) * 2 * PI, [x, z] = F.at(m + (a + b) / 2 + ((b - a) / 2) * cos(t), w * sin(t)); return [x, y, z]; })), white, { smooth: true, whole: true });
  for (const [y, a, b, w] of [[7.5, -2.9, 4.5, 1.1], [10.2, -1.9, 2.7, 0.8]]) {
    const q = [F.at(m + a, -w * 0.6), F.at(m, -w), F.at(m + b, -w * 0.6), F.at(m + b, w * 0.6), F.at(m, w), F.at(m + a, w * 0.6)];
    S.prism(q, y, y + 0.22, white), S.prism(grow(q, -0.35), y - 0.25, y, 0xd9d8d2);
    for (const K of S.around(q)) K.slabs(0, K.L, [y + 0.65, y + 1.1], 0.05, -0.08, -0.03, white), K.fins(0.04, K.L - 0.04, Math.max(1, Math.round(K.L / 1.1)), 0.05, -0.08, -0.03, y + 0.2, y + 1.1, white);
    F.beam(m + a + 0.2, y + 1.9, m + a + 1.1, y + 1.5, 0.14, -0.07, 0.07, white), F.box(m + a + 0.6, m + a + 0.7, -0.05, 0.05, y + 0.2, y + 1.6, white);
  }
  for (const y of [11.6, 12.5, 13.4, 14.3]) for (const s of [-1, 1]) F.box(m + s * 0.55 - 0.3, m + s * 0.55 + 0.3, -0.04, 0.04, y - 0.05, y + 0.02, white), F.box(m + s * 0.72 - 0.12, m + s * 0.72 + 0.12, -0.12, 0.12, y + 0.02, y + 0.34, 0x34383a);
  F.box(m - 0.35, m + 1.1, -0.06, 0.06, 15.4, 15.62, white), F.beam(m - 0.35, 16.1, m + 0.5, 15.5, 0.08, -0.04, 0.04, white);
  S.block(F.quad(m - 1.7, m + 1.2, -1, 1));
}

/** The memorial of the Jews of Thessaloniki whom the Germans murdered, by Nandor Glid, 1997: a lampstand of seven branches in flames, and the branches are bodies. Bronze on a slab of grey marble. Nothing is written on it here: what stands on it cannot be read on our photographs. */
function memorial(S) {
  const c = [-232.3, -114.7], F = line(S, c, 126, 2), m = F.L / 2, bronze = 0x4a5049, limbs = (all, o) => { for (const l of all) limb(F, l.map(([u, y, v, r]) => [m + u, y, v, r]), bronze, o); };
  S.settle([c], 0.5), (S.flood = 0.3);
  F.box(m - 1.5, m + 1.5, -0.8, 0.8, 0, 0.45, 0xb9b8b2, { pat: [SLABS, 1.5, 0.45] });
  limbs([[[-0.02, 0.4, 0, 0.33], [0.01, 0.8, 0, 0.26], [0, 1.25, 0, 0.32], [0, 1.5, 0, 0.14]]], { sides: 8 });
  for (const s of [-1, 1]) limbs([
    // from the trunk outwards and up, each ending in a flame
    [[0, 1.3, 0.05, 0.13], [0.55 * s, 1.36, 0.12, 0.15], [1.02 * s, 1.62, 0.02, 0.13], [1.24 * s, 2.05, -0.1, 0.16], [1.18 * s, 2.45, 0, 0.12], [1.3 * s, 2.75, 0.08, 0.13], [1.24 * s, 3, 0.05, 0.07], [1.4 * s, 3.26, 0, 0.012]],
    [[0, 1.4, -0.08, 0.12], [0.42 * s, 1.6, -0.14, 0.15], [0.78 * s, 1.95, -0.05, 0.14], [0.72 * s, 2.35, 0.1, 0.15], [0.86 * s, 2.7, 0.06, 0.13], [0.78 * s, 2.98, 0, 0.08], [0.96 * s, 3.3, 0, 0.012]],
    [[0, 1.4, 0.1, 0.12], [0.2 * s, 1.75, 0.14, 0.14], [0.42 * s, 2.15, 0.02, 0.13], [0.33 * s, 2.55, -0.08, 0.14], [0.46 * s, 2.85, 0, 0.1], [0.38 * s, 3.1, 0, 0.07], [0.52 * s, 3.4, 0, 0.012]],
    // and arms from one to the next
    [[0.2 * s, 2.3, 0.1, 0.06], [0.6 * s, 2.55, -0.08, 0.09], [1.2 * s, 2.35, 0.08, 0.06]], [[0.3 * s, 1.9, -0.1, 0.06], [0.65 * s, 2.2, 0.12, 0.09], [1.1 * s, 1.85, 0.1, 0.06]],
    [[0.5 * s, 1.45, 0.1, 0.08], [0.6 * s, 1.75, 0.16, 0.1], [0.95 * s, 1.85, -0.1, 0.07]], [[0, 2.05, 0.1, 0.06], [0.25 * s, 2.35, 0.14, 0.09], [0.5 * s, 2.75, 0.1, 0.05]],
  ]);
  limbs([[[0, 1.45, 0, 0.14], [0.06, 1.95, -0.06, 0.13], [-0.06, 2.4, 0.06, 0.15], [0.04, 2.8, 0.02, 0.12], [-0.05, 3.08, 0, 0.08], [0.08, 3.42, 0, 0.012]]]);
  S.block(F.quad(m - 1.5, m + 1.5, -0.8, 0.8));
}

/** The round tower of the university over Γ' Σεπτεμβρίου: twelve storeys of small square windows, and on the south-west a field of blue glass with a stepped edge. Its foot was not to be seen behind trees and houses. */
function roundTower(S, [b]) {
  const c = [1762.2, 551.4], r = 15.8, n = 22, floor = 4.9, top = 61, wall = 0xe6ebf0, q = (d = 0, k = n) => circle(...c, r + d, k);
  S.flood = 0.12;
  S.prism(b.rings[0], 0, 5.2, 0xd2cdc1, { pat: [OFFICE, 3.2, 4.4], from: 0.4, roof: 0xb7b2a6 });
  S.prism(q(), 0, top, wall, { pat: [OFFICE, (2 * PI * r) / n, floor], from: top - floor * 12 - 0.6, lit: 0.25, roof: 0xb4aca0 }), S.prism(q(0.12), top - 0.7, top, 0xdedcd5, { holes: [q(-0.5)] });
  S.prism(q(-2.2), top - 0.5, top + 2.3, 0xc9c8c2, { shape: 6, rh: 1.7, roof: 0xbdbcb6 });
  // the way from north, as seen from its middle: from where the glass begins to where it ends
  const glazed = (from, to, y0, y1) => { const k = Math.round((to - from) / 6), arc = (d) => Array.from({ length: k + 1 }, (_, i) => { const a = ((from + ((to - from) * i) / k) * PI) / 180; return [c[0] + sin(a) * (r + d), c[1] - cos(a) * (r + d)]; }); S.prism([...arc(0.14), ...arc(-0.4).reverse()], y0, y1, 0x3f7fae, { pat: [GLASS, 1.45, floor / 3], from: y0, lit: 0.1 }); };
  glazed(196, 252, 11, top - 0.9), glazed(180, 196, top - floor * 1.6, top - 0.9), glazed(188, 196, top - floor * 4.6, top - floor * 2.6);
  for (const [x, h] of [[-1.5, 4.5], [2.2, 3.2]]) S.prism(circle(c[0] + x, c[1] + 1, 0.09, 4), top + 1.5, top + 2 + h, 0xc8c8c4);
}

/** Άγιοι Κύριλλος και Μεθόδιος on the sea avenue: pale brick, a golden dome on a drum of close windows, four small ones at the corners, one great arch over the three doors, and a bell tower that stands apart. The back was not to be seen. */
function kyrillos(S, [b, tower]) {
  const P = b.rings[0], c = [1012, 2298], W = S.face(P[12], P[11], c), m = W.L / 2, D = 22, brick = 0xe8c9a4, white = 0xf3ede0, gold = 0xe0ac3c, red = 0x9c5a44, wood = 0x4c2f24, dark = 0x2a2a2c, courses = { pat: [ROUGH, 0.44, 0.17] };
  S.flood = 0.4;
  S.settle(P, 0.5);
  S.prism(P, 0, 6.5, brick, courses), S.prism(W.quad(3.5, W.L - 3.5, -D, -0.6), 0, 9.6, brick, { ...courses, roof: 0xc9b79c });
  for (const u of [2.4, W.L - 2.4]) for (const v of [-2.4, 2.4 - D]) {
    S.prism(W.quad(u - 2.4, u + 2.4, v - 2.4, v + 2.4), 0, 9.7, brick, courses), S.prism(W.quad(u - 2.55, u + 2.55, v - 2.55, v + 2.55), 9.6, 9.95, white);
    dome(S, facing(W.at(u, v), 1.75, 8, W), 9.9, 2.1, 1.5, { wall: brick, trim: white, tiles: gold, side: 1.34, cross: 1.5, round: 16 });
  }
  // the arms of the cross under the dome, and in the west one the great arch
  S.prism(W.quad(m - 4.6, m + 4.6, -D, -0.5), 6.4, 12.3, brick, { shape: 4, rh: 4.6, dir: W.along(), roof: 0xb9a894 }), S.prism(W.quad(0.3, W.L - 0.3, -D / 2 - 4.6, -D / 2 + 4.6), 6.4, 12.3, brick, { shape: 4, rh: 4.6, dir: out(W), roof: 0xb9a894 });
  W.box(m - 3.3, m + 3.3, -0.6, -0.3, 8.7, 12, dark, { shape: 4, rh: 3.3, dir: W.along() }), hoop(W, m, 3.3, 1, -0.5, 0.15, 8.7, white, 14);
  for (const s of [-1.1, 1.1]) W.box(m + s - 0.12, m + s + 0.12, -0.3, -0.1, 8.7, 11.7, white);
  for (const k of [-1, 0, 1]) W.box(m + k * 2.5 - 1.02, m + k * 2.5 + 1.02, -0.5, 0.12, 5.7, 8.3, dark, { shape: 4, rh: 1, dir: W.along() }), hoop(W, m + k * 2.5, 1.02, 0.36, -0.4, 0.25, 7.3, white, 8);
  W.box(m - 4.1, m + 4.1, -0.4, 0.5, 4.7, 5.7, brick, courses), W.box(m - 4.3, m + 4.3, -0.4, 0.7, 4.5, 4.75, white);
  W.columns([m - 3.75, m - 1.3, m + 1.3, m + 3.75], 0.35, 0.2, 0, 4.5, white, 8);
  for (const [k, w] of [[-1, 1.7], [0, 2.1], [1, 1.7]]) light(W, m + k * 2.52, w, 0, 3.7, { frame: white, glass: gold, door: true }), W.box(m + k * 2.52 - w / 2, m + k * 2.52 + w / 2, 0, 0.14, 0, 2.7, wood);
  for (const u of [2.4, W.L - 2.4]) { hoop(W, u, 1.55, 0.28, 0, 0.12, 7.3, red, 10); for (const s of [-1, 1]) W.box(u + s * 1.69 - 0.14, u + s * 1.69 + 0.14, 0, 0.12, 4.6, 7.3, red); for (const [d, y] of [[-0.85, 7.4], [0, 8.1], [0.85, 7.4]]) light(W, u + d, 0.42, 5, y, { frame: null, bars: [1, 3] }); }
  // the drum: its windows stand so close that only their red jambs are between them
  const at = W.at(m, -D / 2), drum = circle(...at, 4.9, 20);
  S.prism(circle(...at, 5.3, 20), 9.5, 13.9, brick, courses);
  S.prism(drum, 13.8, 17.4, white, { pat: [ARCHED, 1.533, 3.6], from: 13.9 }), S.prism(circle(...at, 5.25, 20), 17.2, 17.6, white);
  S.prism(circle(...at, 5, 28), 17.5, 21.6, gold, { shape: 5, rh: 4.1 });
  for (let k = 0; k < 10; k++) { const a = (k / 10) * PI, d = [cos(a), sin(a)], way = (r, y, w) => [[-1, y], [1, y], [0, y - 0.4]].map(([s, h]) => [at[0] + d[0] * r - d[1] * w * s, h, at[1] + d[1] * r + d[0] * w * s]); S.skin([-1, -0.92, -0.75, -0.5, 0, 0.5, 0.75, 0.92, 1].map((q) => { const r = q * 5.03, y = 17.55 + 4.12 * Math.sqrt(Math.max(0, 1 - q * q)); return way(r, y, 0.07 + 0.05 * Math.abs(q)); }), 0xb07f22, { smooth: true }); }
  S.prism(circle(...at, 0.12, 5), 21.5, 24, gold), W.box(m - 0.75, m + 0.75, -D / 2 - 0.08, -D / 2 + 0.08, 22.8, 23, gold);
  // the bell tower
  const Q = tower.rings[0], G4 = S.faces(Q), stripes = { pat: [ROUGH, 0.5, 0.2] };
  S.settle(Q, 0.5);
  S.prism(Q, 0, 11.6, brick, stripes);
  for (const p of Q) { const [mx, mz] = [0, 1].map((k) => Q.reduce((s, q) => s + q[k], 0) / 4); S.prism([[0, 0], [1, 0], [1, 1], [0, 1]].map(([i, j]) => [p[0] + (mx - p[0]) * 0.36 * i, p[1] + (mz - p[1]) * 0.36 * j]), 11.5, 15.4, brick, stripes); }
  for (const F of G4) hoop(F, F.L / 2, F.L / 2 - 0.75, 0.4, -0.5, 0.04, 13.9, white, 8), light(F, F.L / 2, 1, 6.5, 10, { frame: red }), F.box(0, F.L, -0.6, 0.06, 15.2, 16, brick, stripes);
  S.prism(grow(Q, 0.25), 15.9, 16.2, white), S.prism(grow(Q, -0.8), 16.1, 16.5, brick);
  dome(S, facing([0, 1].map((k) => Q.reduce((s, q) => s + q[k], 0) / 4), 1.3, 8, G4[0]), 16.4, 1.1, 1.1, { wall: brick, trim: white, tiles: gold, side: 1, cross: 1.6, round: 14 });
}

/** The coach station: a low dome of bare concrete in the middle of a wide flat roof, which juts out over the bays on lattices of steel. Its height is measured from the roundabout, 50 to 100 m away. */
function ktel(S, [b]) {
  const P = b.rings[0], roof = 0x7f7d78, steel = 0x55534f, c = [-3250.5, -2463.5];
  S.flood = 0.1;
  S.settle(P, 0.5);
  S.prism(grow(P, -9), 0, 7.6, 0x5a564f, { pat: [OFFICE, 4.8, 3.8], from: 0.1, lit: 0.55 }), S.prism(grow(P, -8.8), 3.3, 4.1, 0xa9a59b), S.prism(P, 9.4, 10.1, 0x4f4c47, { roof });
  for (const F of S.around(P)) {
    if (F.L < 12) continue;
    F.box(0.2, F.L - 0.2, -0.35, -0.2, 7.7, 7.85, steel);
    const n = Math.round(F.L / 5.6), w = F.L / n;
    for (let k = 0; k < n; k++) F.beam(k * w, 7.8, (k + 0.5) * w, 9.4, 0.11, -0.32, -0.23, steel), F.beam((k + 0.5) * w, 9.4, (k + 1) * w, 7.8, 0.11, -0.32, -0.23, steel);
    // one pillar for every second field, back from the edge as the coaches need it
    for (let k = 1; k < n; k += 2) F.box(k * w - 0.3, k * w + 0.3, -7, -6.4, 0, 9.4, 0x9a968c), F.beam(k * w - 0.05, 7.8, k * w + 0.05, 7.8, 0.12, -6.4, -0.3, steel);
  }
  // a cap of a sphere of 30 m
  const R = 30, cut = 8.2, ring = (y, r) => Array.from({ length: 40 }, (_, k) => { const a = (k / 40) * 2 * PI; return [c[0] + cos(a) * r, y, c[1] + sin(a) * r]; });
  S.skin([0, 0.14, 0.3, 0.47, 0.64, 0.82, 1].map((t) => { const a = (1 - t) * 1.2 + t * 0.2; return ring(cut + R * cos(a) - R * cos(1.2), R * sin(a)); }), 0x767065, { smooth: true, whole: true });
  const top = cut + R * (cos(0.2) - cos(1.2));
  S.prism(circle(...c, 6.4, 24), top - 0.2, top + 0.9, 0x5c5953), S.prism(circle(...c, 7, 24), top + 0.8, top + 1.15, 0x9b968c, { shape: 6, rh: 0.3 }), S.prism(circle(...c, 0.08, 4), top + 1, top + 4, steel);
}

/** The gate of the Fair on Εγνατία: a long dark wedge, nine metres at its south end, with a band for an advert, blue here; behind the wall of brown stone the exhibition halls under white shells. How the halls look from inside the grounds we did not see. */
function fair(S, [gate, box, halls]) {
  const P = gate.rings[0], c = [1317, 372], F = S.face(P[3], P[2], c), E = S.face(P[0], P[3], c), L = F.L, dark = 0x34332f, blue = 0x2457b8, high = (u) => 9.1 - (4.7 * u) / L;
  S.flood = 0.12;
  S.settle(P, 0.4);
  // the slab along the avenue, as one skin: its top falls all the way
  const wedge = (u0, u1, v0, v1, below, above, col, o = {}) => S.skin([u0, u1].map((u) => [[v0, below(u)], [v1, below(u)], [v1, above(u)], [v0, above(u)]].map(([v, y]) => { const [x, z] = F.at(u, v); return [x, y, z]; }).concat([(() => { const [x, z] = F.at(u, v0); return [x, below(u), z]; })()])), col, { whole: true, ...o });
  const foot = (u) => 3.9 - (0.7 * u) / L;
  wedge(0, L, -1.2, 0, foot, high, dark), wedge(1.6, L - 0.4, 0, 0.14, (u) => foot(u) + 0.25, (u) => high(u) - 0.3, blue, { flood: 0.7 });
  F.box(0, 1.5, -1.3, 0.2, 0, 9.15, dark);
  // openings, glass and doors under it
  const us = [1.5, 8, 14.5, 21, 29, 37, 45, 53, 61, L];
  for (const [k, u] of us.entries()) if (k) { const a = us[k - 1]; F.box(u - 0.5, Math.min(L, u + 0.1), -1.1, -0.05, 0, 3.8, dark); if (k === 1) continue; F.box(a + 0.1, u - 0.5, -0.8, -0.6, 0, 3.7, k === 2 ? 0x2f6f78 : 0x3a4146, { pat: [GLASS, 1.6, 3.6], lit: 0.6 }); }
  S.prism(F.quad(8, L, -6.5, -0.8), 0, 4.2, 0x8d897f, { roof: 0x9a968c });
  // the frame at the south end with the white wall in it
  E.box(0, 0.9, -0.6, 0.15, 0, 9, 0x8e8b84), E.box(E.L - 1.2, E.L, -0.6, 0.15, 0, 9, dark), E.box(0, E.L, -0.6, 0.15, 8.2, 9, 0x8e8b84), E.box(0.9, E.L - 1.2, -0.5, 0, 3.4, 8.2, 0xe9e7e0), E.box(0.9, E.L - 1.2, 0, 0.05, 7, 7.7, 0x2f3236, { pat: [GLASS, 1.8, 0.7] }), E.box(0, E.L, -0.5, 0.1, 3, 3.5, 0x8e8b84);
  // the halls
  const H = halls.rings[0], hc = [1385, 455], A = S.face(H[5], H[6], hc), n = 4, w = A.L / n, D = 24, cloth = 0xf3efe4;
  S.settle(H, 0.6);
  S.prism(H, 0, 2.8, 0xb5a993, { pat: [ROUGH, 0.7, 0.35], roof: 0xa9a496 });
  // each shell: an arch to the avenue that sinks towards its back, and lower again before the next
  for (let k = 0; k < n; k++) S.skin([[0.1, 0.9], [-0.18, 1], [-0.5, 1.04], [-0.82, 1], [-1.1, 0.9]].map(([v, h]) => Array.from({ length: 13 }, (_, i) => { const t = i / 12, [x, z] = A.at((k + 0.04 + 0.92 * t) * w, v * D - 1.5 + (v > 0 ? -2.4 : 0)); return [x, 2.6 + 6.4 * h * sin(PI * t) ** 0.85, z]; })), cloth, { smooth: true, whole: true });
  for (let k = 0; k < n; k++) A.box((k + 0.2) * w, (k + 0.8) * w, -1.4, -1.1, 3.3, 6.4, 0x9c9a92, { shape: 4, rh: 2.6, dir: A.along(), pat: [GLASS, 2, 3], lit: 0.3 });
  const Q = box.rings[0];
  S.settle(Q, 0.5), S.prism(Q, 0, 2.4, 0x9a8064, { pat: [ROUGH, 0.6, 0.3] });
}

/** The shop halls of the Fair on Αγγελάκη: one low row of two storeys along the lawn. North of the passage grey and dark steel, south of it the long white hall with roller shutters. The signs stay empty: whose shop it is changes. */
function shops(S, H) {
  const c = [1088, 420], white = 0xefede6, grey = 0xb3afa8, steel = 0x4c4b49, shutter = { pat: [SLABS, 40, 0.14] };
  S.flood = 0.15;
  const [north, , ...south] = H.map((h) => h.rings[0]);
  S.settle(north, 0.5);
  for (const r of H.slice(0, 2)) S.prism(r.rings[0], 0, 7.2, grey, { roof: 0xa7a39a });
  const F = S.face(north[0], north[3], c), n = 9, w = F.L / n;
  for (let k = 0; k < n; k++) {
    const a = k * w, z = a + w, kind = k < 3 ? 'w' : k < 6 ? 'g' : 's';
    F.box(a, a + 0.45, -0.1, 0.35, 0, 7.6, kind === 's' ? steel : kind === 'w' ? white : 0xc6c2ba);
    F.box(a + 0.45, z, 0, 0.25, 6.6, 7.6, kind === 's' ? steel : kind === 'w' ? white : 0xc6c2ba);
    F.box(a + 0.45, z, 0, 0.06, 0.2, 3.1, 0x3b4348, { pat: [GLASS, 1.3, 2.9], lit: 0.85 });
    if (kind === 's') F.box(a + 0.45, z, 0, 0.12, 3.1, 6.6, 0x8f8b85), k % 2 === 0 && F.box(a + 1.2, z - 1.2, 0.12, 0.3, 3.7, 4.3, 0x3c5fae, { flood: 0.9 }), F.fins(a + 0.45, z, 4, 0.16, 0, 0.3, 0, 3.1, 0xe4e1da);
    else F.box(a + 0.45, z, 0, 0.06, 4.7, 6.4, 0x4a5358, { pat: [GLASS, 1.4, 1.7], lit: 0.3 }), F.box(a + 0.45, z, 0, 0.6, 3.1, 4.1, kind === 'w' ? white : 0xe9e6e0), kind === 'g' && F.slabs(a + 0.45, z, [3.4, 3.85], 0.14, 0.6, 0.63, 0xb8322c);
  }
  // the white hall steps down with the street
  for (const r of south) {
    S.settle(r, 0.5);
    S.prism(r, 0, 6.4, white, { roof: 0xc4c1b8 });
    const K = S.face(r[1], r[0], c).n[0] < -0.8 ? S.face(r[1], r[0], [r[0][0] + 5, r[0][1]]) : S.around(r).reduce((a, b) => (b.n[0] < a.n[0] ? b : a)), m = Math.round(K.L / 6), q = K.L / m;
    K.box(0, K.L, -0.3, 0.3, 6.2, 7.9, white), K.box(0, K.L, 0, 0.07, 4.4, 6.2, 0x6a665e, { pat: [LOUVRE, 1.5, 0.16] }), K.box(0, K.L, 0, 1.5, 3.3, 4.3, white);
    for (let k = 0; k < m; k++) K.box(k * q + 0.35, (k + 1) * q - 0.35, 0, 0.08, 0.25, 3.2, 0x9c9488, shutter);
    K.fins(0.3, K.L - 0.3, m, 0.6, 0, 0.2, 0.2, 6.2, 0xd9d6cd);
  }
}

/** The two slabs of flats on Λαγκαδά, on one long flat roof that stands on pillars. The third, west of them, keeps the house that the map has. */
function slabs(S, [b]) {
  const P = b.rings[0], c = [-492, -1658], E = S.face(P[1], P[2], c), wall = 0xdfd6c0, edge = 0x9d9569, floor = 2.95, n = 12, base = 6.4;
  S.flood = 0.05;
  S.settle(P, 0.4);
  S.prism(P, base - 1.2, base, edge, { roof: 0xa59f90 }), S.prism(grow(P, -5), 0, base - 1.1, 0x4b4843, { pat: [GLASS, 3, 5], lit: 0.12 });
  for (const F of S.around(P)) { const k = Math.round(F.L / 5.1); for (let i = 0; i <= k; i++) { const u = 0.35 + ((F.L - 0.7) * i) / k; F.box(u - 0.35, u + 0.35, -0.8, -0.1, -1, base - 1.1, 0xd6cdb8); } }
  for (const mid of [18.6, 57.6]) {
    // along the avenue the balconies, at the ends blank walls with a strip of windows in the middle
    const w = 9.4, q = E.quad(mid - w, mid + w, -21, -1.4), top = base + n * floor + 1.1;
    S.prism(q, base - 0.1, top, wall, { roof: 0xb4ae9e }), S.prism(E.quad(mid - 3, mid + 3, -14, -8), top, top + 2.6, wall);
    for (const [v, s] of [[-1.4, 1], [-21, -1]]) for (let k = 0; k < n; k++) {
      const y = base + k * floor, o = [v, v + s * 1.4].sort((a, b) => a - b), rim = [v + s * 1.3, v + s * 1.4].sort((a, b) => a - b), glass = [v, v + s * 0.05].sort((a, b) => a - b);
      E.box(mid - w, mid + w, ...glass, y + 0.1, y + 2.5, 0xb5ac98, { pat: [OFFICE, 2.35, 2.8], from: y - 0.2, lit: 0.45 });
      E.box(mid - w, mid + w, ...o, y - 0.16, y + 0.12, edge), E.box(mid - w, mid + w, ...rim, y + 0.12, y + 1, [0xbdb8ab, 0x8d8c86, 0xa7a294, 0x77787a][(k * 5 + (mid > 30 ? 2 : 0)) % 4]);
      E.fins(mid - w, mid + w, 2, 0.16, ...o, y, y + floor, wall);
      // awnings, some let down
      for (let i = 0; i < 4; i++) if ((k * 7 + i * 5 + (s > 0 ? 0 : 3) + (mid > 30 ? 1 : 0)) % 4 === 0) { const a = mid - w + 0.3 + i * 4.7, p = [v + s * 1.32, v + s * 1.46].sort((a, b) => a - b); E.box(a, a + 4.2, ...p, y + 1.2, y + 2.7, [0xb9b2a0, 0x9fa79a, 0xc3a98a][(k + i) % 3]); }
    }
    E.box(mid - w - 0.05, mid + w + 0.05, -1.45, 0.05, top - 1.1, top, edge), E.box(mid - w - 0.05, mid + w + 0.05, -22.45, -20.95, top - 1.1, top, edge);
    for (const N of S.faces(q)) if (Math.abs(N.n[1]) > 0.7) {
      for (let k = 1; k <= n; k++) N.box(0, N.L, 0, 0.06, base + k * floor - 0.16, base + k * floor + 0.1, edge);
      N.box(N.L / 2 - 1.1, N.L / 2 + 1.1, 0, 0.05, base + 0.4, top - 1.2, 0x9aa19f, { pat: [GLASS, 1.1, floor], from: base + 0.4, lit: 0.3 });
      for (const u of [-3.6, 3.1]) N.box(N.L / 2 + u - 0.35, N.L / 2 + u + 0.35, 0, 0.05, base + 1.2, top - 2.4, wall, { pat: [PUNCHED, 0.7, floor], from: base + 0.4, lit: 0.2 });
    }
  }
}

/** ΑΧΕΠΑ over Αγίου Δημητρίου: the long white block, at its north end a newer wing in grey with bands of glass and a stair tower clad in stone, and along the pavement what everybody knows it by, the brown wall of open concrete squares. The blocks behind stand as the map has them, their height is a guess. */
function ahepa(S, [b]) {
  const P = b.rings[0], c = [1764, 320], white = 0xf1efe9, grey = 0x8b8e90, stone = 0xc9bda9, brown = 0x63544b, top = 33;
  S.flood = 0.08;
  S.settle(P, 0.1);
  const E = S.face(P[1], P[5], c), floor = 3.45, long = [P[1], P[4], P[5], P[13], P[14], P[15], [1754.2, 292]];
  S.prism(long, 0, top, white, { roof: 0xc8c5bc });
  S.prism([P[2], P[3], P[4]], 0, 8.5, 0xded9ce, { pat: [OFFICE, 3, 3.6], from: 3 }), S.prism([P[5], P[6], P[7], P[8], P[9], P[10], P[11], P[12]], 0, 17, white, { pat: [OFFICE, 3.3, 3.45], from: 3.4 });
  for (const F of S.around(long)) if (F.L > 10) F.box(0.9, F.L - 0.9, 0, 0.05, 5, 5 + 7 * floor, white, { pat: [OFFICE, 2.9, floor], from: 5, lit: 0.45 });
  // the machines on the wall, as they come
  for (let k = 0; k < 7; k++) for (let i = 0; i < 17; i++) if ((k * 11 + i * 7) % 5 < 1) E.box(1.9 + i * 2.9, 2.7 + i * 2.9, 0.05, 0.38, 5.1 + k * floor, 5.65 + k * floor, 0xdcdad4);
  // the grey wing before the north end, and the stairs
  const N = S.face(P[0], P[1], c), q = [P[0], P[1], [1754.2, 292], P[16]];
  S.prism(q, 0, 28.5, grey);
  for (let k = 0; k < 7; k++) N.box(4.3, N.L, 0, 0.08, 5.2 + k * 3.4, 6.9 + k * 3.4, 0x4d565c, { pat: [GLASS, 1.25, 1.7], from: 5.2 + k * 3.4, lit: 0.5 });
  const T = N.quad(-0.3, 4.2, -9, 0.6);
  S.prism(T, 0, 35.5, stone, { pat: [SLABS, 1.3, 0.34] });
  for (const F of S.faces(T)) F.slabs(0, F.L, [9.6, 13.6, 17.6, 21.6, 25.6, 29.6, 33.6], 0.12, 0, 0.03, 0x6d665c);
  // the lattice wall: bars before a dark ground, and in every few openings a smaller square set forward
  const A = [1780.2, 279], B = [1794.2, 319.6], W = S.face(A, B, c), n = 12, w = W.L / n, rows = 6, y = 0.45, cell = 0.55, h = rows * cell, m = 6;
  for (let k = 0; k < n; k++) {
    // each piece stands on its own ground: the street climbs
    const u = k * w; S.settle([W.at(u + w / 2, 0)], 0.5);
    W.box(u, u + w, -0.42, -0.3, -0.6, y + h, 0x2f2622), W.box(u, u + w, -0.4, 0.06, -0.6, y, 0x8a837a), W.box(u, u + w, -0.4, 0.06, y + h, y + h + 0.16, brown);
    for (let r = 0; r <= rows; r++) W.box(u, u + w, -0.3, 0, y + r * cell - 0.045, y + r * cell + 0.045, brown);
    for (let i = 0; i < m; i++) { const o = u + ((i + 0.5) * w) / m; W.box(o - 0.045, o + 0.045, -0.3, -0.005, y, y + h, brown); for (let r = 0; r < rows; r++) if ((r * 2 + i + k * 3) % 5 === 0) W.box(o + 0.14, o + 0.46, -0.2, 0.05, y + r * cell + 0.12, y + r * cell + 0.43, 0x9a8272); }
  }
  S.block(W.quad(0, W.L, -0.4, 0), true);
}

/** Θεαγένειο: a wing with balconies on its north side and blind walls to the street, a stair tower with the name down its edge, the high ward block behind, and at the pavement a low house painted all over in blue, white and black. The mural is only like it, not a copy. */
function theageneio(S, [b, low, porch]) {
  const P = b.rings[0], cream = 0xe9e1d0, band = 0xd6cebe, glass = 0x8a8478, floor = 3.7, orange = 0xc9774a;
  S.flood = 0.08;
  S.settle(P, 0.4);
  // whatever nobody saw from the street stands as the map has it
  S.prism([P[0], P[1], P[2], P[3], P[4]], 0, 15, cream, { pat: [OFFICE, 3.2, floor], from: 0.6 });
  S.prism([P[4], ...P.slice(5, 22), P[22]], 0, 30.5, cream), S.prism([P[33], P[0], P[4], P[22], P[24], P[25], P[27], P[32]], 0, 31, cream);
  const M = S.face(P[22], P[21], [1650, 1650]), A = S.face(P[33], P[0], [1640, 1650]);
  // the ward block: piers, rows of windows, and two storeys of balconies round the top
  M.box(0.4, M.L, 0, 0.05, 1, 1 + 7 * floor, 0xcabfa9, { pat: [OFFICE, 2.6, floor], from: 1, lit: 0.5 }), M.fins(0.4, M.L, 5, 0.6, 0, 0.7, 0, 26.6, cream);
  for (const y of [26.6, 30.2]) M.box(-0.2, M.L + 0.4, -1, 1.9, y, y + 0.35, band), M.slabs(-0.2, M.L + 0.4, [y + 0.75, y + 1.15], 0.07, 1.8, 1.87, 0xe9e6de), M.box(0.4, M.L, 0, 0.06, y + 0.4, y + 3, glass, { pat: [GLASS, 1.6, 2.6] });
  M.box(-0.2, M.L + 0.4, -6, 1.9, 33.6, 34, band);
  // the wing: balconies from the fourth floor up
  A.box(0.4, A.L - 0.4, 0, 0.05, 0.8, 0.8 + 8 * floor, 0xcabfa9, { pat: [OFFICE, 2.8, floor], from: 0.8, lit: 0.5 });
  for (let k = 4; k < 9; k++) A.box(-0.2, A.L - 1, 0, 1.7, k * floor - 0.2, k * floor + 0.1, band), A.box(-0.2, A.L - 1, 1.62, 1.7, k * floor + 0.1, k * floor + 1.05, 0xefeae0);
  S.prism([P[33], P[0], P[4], P[22], P[24], P[25], P[27], P[32]], 31, 31.9, band);
  // the stair tower on the street, with the name down its corner in white on dark squares
  const T = S.face(P[30], P[29], [1625, 1655]), Q = [P[31], P[30], T.at(0, -1.6), T.at(T.L, -1.6), P[28], P[27], P[32]];
  S.prism(Q, 0, 32.5, cream), S.prism(T.quad(1, T.L - 1, -7, -2.2), 32.4, 35, cream);
  for (const K of S.around(Q)) if (K.n[0] < -0.5 && K.n[1] < 0.2 && K.L > 1.4) K.box(0.4, K.L - 0.3, 0, 0.05, 8, 31, 0xb9b2a2, { pat: [GLASS, 1, floor], from: 8, lit: 0.3 });
  for (const [k, l] of [...'ΘΕΑΓΕΝΕΙΟ'].entries()) T.box(0.1, 1.5, -1.5, -0.2, 27.4 - k * 1.75, 29 - k * 1.75, 0x23262f), T.sign(l, 0.8, -0.18, 28.2 - k * 1.75, 1.2, 0xf4f4f0, { glow: true });
  const pier = S.around(P).find((f) => Math.hypot(f.at(0, 0)[0] - P[24][0], f.at(0, 0)[1] - P[24][1]) < 0.1 || Math.hypot(f.at(f.L, 0)[0] - P[24][0], f.at(f.L, 0)[1] - P[24][1]) < 0.1);
  if (pier) { const [x, z] = P[24], s = [[x - 1.3, z - 1], [x + 1.6, z - 0.6], [x + 1.3, z + 1.2], [x - 1.5, z + 0.8]]; S.prism(s, 0, 32, 0xc2bdb4), S.prism(grow(s, 0.5), 32, 37, cream); for (const y of [10, 18, 26]) S.prism(grow(s, 0.05), y, y + 3.6, orange); }
  for (let k = 3; k < 8; k++) S.prism([P[24], P[25], P[26], P[27], P[28], [1624.4, 1660]], k * floor + 0.4, k * floor + 1.5, band);
  // the painted house
  S.settle(low.rings[0], 0.5);
  const R = low.rings[0], street = [P[31], P[29], R[3], R[2]], W = S.face(P[31], R[2], [1640, 1660]);
  S.prism(R, 0, 7.4, 0xdfe3e4, { roof: 0xb5b2aa }), S.prism([P[29], R[3], R[0], P[24], P[28]], 0, 7.4, 0xdfe3e4, { roof: 0xb5b2aa }), S.prism(W.quad(0, W.L, -2.4, 0), 0, 7.4, 0xe6e8e8, { roof: 0xb5b2aa }), W.box(0, W.L, -0.2, 0.12, 7.2, 7.7, 0xeff0ee);
  mural(W, 0, W.L, 0.3, 5.2, [0x9fd0dd, 0x6ea9d6, 0xd9d6e6, 0xf2f4f3, 0x8fc7c4, 0xb9b4d2]);
  for (let u = 2; u < W.L - 3; u += 6.2) W.box(u, u + 2.6, 0, 0.1, 5.3, 6.8, 0x4b5052, { pat: [GLASS, 1.3, 1.5] }), W.box(u - 0.15, u + 2.75, 0, 0.14, 5.15, 5.3, 0xeff0ee);
  const [g] = [porch.rings[0]]; S.settle(g, 0.5), S.prism(g, 0, 7.2, cream, { pat: [OFFICE, 2.6, 3.5], from: 0.4 });
}
/** A wall painted in many small fields with black lines between them: four-cornered, none like the next, always the same ones. */
function mural(W, u0, u1, y0, y1, colours, step = 0.95, v = 0.04) {
  const cols = Math.round((u1 - u0) / step), rows = Math.round((y1 - y0) / step), dice = (i, j, k) => { const s = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return s - Math.floor(s); };
  const at = (i, j) => [u0 + ((u1 - u0) * (i + (i > 0 && i < cols ? dice(i, j, 1) * 0.7 - 0.35 : 0))) / cols, y0 + ((y1 - y0) * (j + (j > 0 && j < rows ? dice(i, j, 2) * 0.7 - 0.35 : 0))) / rows];
  W.box(u0, u1, 0, v - 0.02, y0, y1, 0x20242a);
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const q = [at(i, j), at(i + 1, j), at(i, j + 1), at(i + 1, j + 1)], m = [0, 1].map((k) => q.reduce((s, a) => s + a[k], 0) / 4), [a, b, c, d] = q.map((o) => o.map((v, k) => v + (m[k] - v) * 0.11)); field(W, v, [a, b], [c, d], colours[Math.floor(dice(i, j, 3) * colours.length)]); }
}

/** Ιπποκράτειο on Καραμανλή: pale yellow blocks with bands of white windows, screens of small concrete squares over the north one, a canopy at the entrance, and on the end wall of the south one a painting of the sun over green and blue. The painting is only like it. */
function ippokrateio(S, [mid, north, south]) {
  const M = mid.rings[0], N = north.rings[0], Z = south.rings[0], cream = 0xeee6c6, white = 0xf4f1e8, glass = 0x5d686e, floor = 3.35;
  S.flood = 0.08;
  const rows = (F, u0, u1, n, v = 0) => { for (let k = 0; k < n; k++) { const y = 1.1 + k * floor, m = Math.max(1, Math.round((u1 - u0) / 7.4)), w = (u1 - u0) / m; for (let i = 0; i < m; i++) F.box(u0 + i * w + 0.2, u0 + (i + 1) * w - 0.2, v, v + 0.06, y, y + 1.75, glass, { pat: [GLASS, 1.12, 1.75], from: y, lit: 0.18 }); } };
  // north: rows of windows below, three bands of screens above
  S.settle(N, 0.5), S.prism(N, 0, 24.2, cream, { roof: 0xc4bda9 });
  for (const F of S.around(N)) if (F.L > 20) { rows(F, 0.8, F.L - 0.8, 3); for (const y of [11.4, 15.3, 19.2]) F.box(0.7, F.L - 0.7, 0, 0.12, y, y + 3, 0xcfcabb, { pat: [PUNCHED, 0.5, 0.5], from: y, lit: 0 }); F.box(0, F.L, 0, 0.08, 22.5, 24.2, white); }
  // the middle: three parts of different height before the same wall
  S.settle(M, 0.5), S.prism(M, 0, 6 * floor + 0.6, cream, { roof: 0xc4bda9 });
  const F = S.face(M[0], M[1], [1866, 2096]), W = S.face(M[8], M[9], [1825, 2112]), V = S.face(M[5], M[7], [1825, 2105]);
  F.box(0, 3.6, 0, 0.04, 0, 6 * floor, 0xdccb9c), rows(F, 0.4, 3.4, 6, 0.04);
  F.box(3.6, 14.6, 0, 0.9, 0, 6 * floor + 1.2, cream), rows(F, 4, 14.2, 6, 0.9);
  F.box(14.6, 23.4, -8, 0.6, 0, 7 * floor + 1.2, cream), rows(F, 15, 23, 7, 0.6), F.box(14.2, 24, 0, 3.2, 3.5, 3.85, white), F.columns([14.8, 23.4], 2.8, 0.14, 0, 3.5, white, 6), S.block(F.quad(14.6, 23.6, 0, 3));
  for (const y of [5, 6]) F.box(14.8, 23.2, 0.6, 1.5, y * floor + 0.6 - 0.2, y * floor + 0.75, white);
  F.box(23.4, F.L, 0, 0.9, 0, 6 * floor + 1.2, cream), rows(F, 23.8, F.L - 0.4, 6, 0.9);
  rows(W, 1, W.L - 1, 6), rows(V, 1, V.L - 1, 6);
  // the south one and its painting
  S.settle(Z, 0.5), S.prism(Z, 0, 21.6, cream, { roof: 0xc4bda9 });
  for (const K of S.around(Z)) if (K.L > 20) rows(K, 1, K.L - 1, 6);
  const E = S.face(Z[0], Z[1], [1865, 2124]), L = E.L;
  const paint = (pts, col, v = 0.12) => field(E, v, [pts[0], pts[1]], [pts[3] ?? pts[2], pts[2]], col);
  E.box(0, L, -0.2, 0.08, 0, 21.8, white);
  mural(E, 3.2, L - 4.4, 3, 21.2, [white, white, 0x33383c, 0xa9aeb2, white], 1.4, 0.11), paint([[0, 3], [3.6, 3], [3, 21.8], [0, 21.8]], 0x8c9298), paint([[3.4, 1.2], [L - 4, 2], [L - 4.6, 6], [3, 4.6]], 0xe07a35, 0.13);
  paint([[L - 5.6, 0.4], [L, 0.4], [L, 9], [L - 4.4, 7.5]], 0x2f8f4a), paint([[L - 4, 1.6], [L - 1, 1.2], [L - 0.6, 5.6], [L - 3.4, 5]], 0x7a5a48, 0.14), paint([[L - 4.6, 15.5], [L - 2, 14], [L - 1.6, 21.8], [L - 4.4, 21.8]], 0x2f8f4a), paint([[L - 2, 13.8], [L, 13.6], [L, 21.8], [L - 1.6, 21.8]], 0xe8782e), paint([[L - 5, 8], [L, 9.2], [L, 13.4], [L - 5, 14.6]], 0x4f9fd0, 0.11);
  for (let k = 0; k < 12; k++) { const a = (k / 12) * 2 * PI, d = 0.14; paint([[L - 2.7 + cos(a - d) * 1.5, 11.6 + sin(a - d) * 1.5], [L - 2.7 + cos(a + d) * 1.5, 11.6 + sin(a + d) * 1.5], [L - 2.7 + cos(a) * 2.5, 11.6 + sin(a) * 2.5]], 0xf08a2c, 0.15); }
  disc(E, L - 2.7, 11.6, 2.9, 2.9, 0.1, 0.17, 0xf7cf2f);
}

/** The new building of the university over the lawn on Εγνατία: a dark glass floor, and on it a wide box behind upright fins, with a thick edge. Its two far sides were not to be seen and are made like the near ones. */
function university(S, [b]) {
  const P = b.rings[0], c = [1459.6, 320.4], fin = 0xcfd4d6, edge = 0x737c82;
  S.flood = 0.12;
  S.settle(P, 0.45);
  S.prism(grow(P, 0.8), 0, 1.2, 0xa9a89f, { roof: 0xb9b6ab }), S.prism(grow(P, -2.6), 1.1, 7.6, 0x2c343a, { pat: [OFFICE, 2.6, 6.4], from: 1.2, lit: 0.5 });
  S.prism(P, 7.5, 14.6, 0x333d44, { pat: [OFFICE, 3.1, 3.5], from: 7.6, lit: 0.35 }), S.prism(grow(P, 0.55), 7.1, 7.9, edge), S.prism(grow(P, 0.55), 13.4, 15.2, edge, { roof: 0x9ba0a2 });
  // the fins lean a little, the more the nearer to a corner
  for (const F of S.faces(P)) { const n = Math.round(F.L / 1.55); for (let k = 0; k <= n; k++) { const t = (k / n) * 2 - 1, u = 0.2 + ((F.L - 0.4) * k) / n, lean = 0.5 * t ** 3; F.beam(u, 7.8, u - lean, 13.5, 0.4, 0, 0.5, fin); } }
}

/** Μουσείο Μακεδονικού Αγώνα, 1893 by Ernst Ziller as the Greek consulate: two tall storeys on a base of terracotta blocks, white pilasters with Ionic heads, a balustrade before a low roof of tiles. */
function consulate(S, [b]) {
  const [A, B, C, D] = b.rings[0], P = b.rings[0], c = [(A[0] + C[0]) / 2, (A[1] + C[1]) / 2], wall = 0xe9e3cd, white = 0xf4f1e8, clay = 0xa75a35, wood = 0x94683f, iron = 0x26282a;
  const base = 1.5, floor = 6.7, eave = 12;
  S.flood = 0.4;
  S.settle(P, 0.5);
  S.prism(grow(P, 0.12), 0, base, clay, { pat: [ROUGH, 1.3, 0.5] }), S.prism(grow(P, 0.17), base, base + 0.28, white);
  S.prism(P, base, eave, wall);
  S.prism(grow(P, 0.05), floor - 0.62, floor - 0.28, clay), S.prism(grow(P, 0.16), floor - 0.28, floor, white), S.prism(grow(P, 0.1), floor - 0.85, floor - 0.62, white);
  S.prism(grow(P, 0.05), eave - 0.75, eave - 0.35, clay), S.prism(grow(P, 0.42), eave - 0.1, eave + 0.16, white, { roof: 0xc9c3b4 }), S.prism(grow(P, 0.55), eave + 0.16, eave + 0.3, white, { roof: 0xc9c3b4 });
  S.prism(grow(P, -1.3), eave + 0.3, eave + 2.3, 0xa9583c, { shape: 2, rh: 2, roof: 0xa9583c });
  /** A window with panel, frame and a hood on brackets; both shutters are closed, as on every photograph. */
  const window = (F, u, y, h, { door } = {}) => {
    F.box(u - 0.92, u + 0.92, 0, 0.07, y - (door ? 0 : 1.05), y + h + 0.24, white), door || F.box(u - 0.6, u + 0.6, 0.07, 0.11, y - 0.85, y - 0.25, wall), door || F.box(u - 1, u + 1, 0, 0.16, y - 0.14, y, white);
    F.box(u - 0.66, u + 0.66, 0, 0.09, y, y + h, 0x3c2a1c);
    for (const s of [-0.33, 0.33]) F.box(u + s - 0.31, u + s + 0.31, 0, 0.13, y + 0.04, y + h - 0.04, wood, { pat: [LOUVRE, 1, 0.11] });
    F.box(u - 1.05, u + 1.05, 0, 0.32, y + h + 0.42, y + h + 0.56, white), F.box(u - 0.92, u + 0.92, 0, 0.18, y + h + 0.24, y + h + 0.42, white);
  };
  const perch = (F, u0, u1) => {
    balcony(F, u0, u1, floor, { out: 1.15, col: white });
    for (let k = 0, n = Math.round((u1 - u0) / 1.1); k <= n; k++) { const u = u0 + 0.15 + ((u1 - u0 - 0.3) * k) / n; F.S.prism(F.quad(u - 0.05, u + 0.05, 0, 0.9), floor - 0.75, floor - 0.1, iron, { shape: 3, rh: 0.5, dir: (out(F) + 180) % 360, pat: [SLABS, 0.2, 0.2] }); }
  };
  const sides = [[S.face(D, A, c), 3, 1], [S.face(D, C, c), 4, 2], [S.face(C, B, c), 3, 1], [S.face(A, B, c), 4, 0]];
  for (const [F, n, perched] of sides) {
    // on the long sides the name stands between the first window and the corner
    const w = (F.L - 1.6) / n, at = (k) => (n === 4 ? [4.7, 8.6, 11.7, 15.7][k] : 0.8 + w * (k + 0.5)), doors = perched === 1 ? [1] : perched ? [1, 2] : [];
    for (let k = 0; k < n; k++) {
      const entry = F === sides[2][0] && k === 1;
      if (entry) light(F, at(k), 1.7, base - 0.2, 5.5, { flat: true, door: true, glass: 0x7d4a28, frame: white, rim: 0.25 }); else window(F, at(k), 2.9, 2.6);
      window(F, at(k), doors.includes(k) ? floor + 0.12 : 7.9, doors.includes(k) ? 3.35 : 2.55, { door: doors.includes(k) });
      F.box(at(k) - 0.5, at(k) + 0.5, 0.1, 0.15, 0.45, 1, 0x1f1d1b);
    }
    // the pilasters: wide ones at the corners, slim ones between the windows
    for (let k = 0; k <= n; k++) {
      const end = k === 0 || k === n, h = end ? 0.42 : 0.26, u = k === 0 ? h - 0.06 : k === n ? F.L - h + 0.06 : (at(k - 1) + at(k)) / 2;
      for (const [y0, y1] of [[base + 0.28, floor - 0.85], [floor, eave - 0.75]]) F.box(u - h, u + h, 0, 0.1, y0, y1, white);
      F.box(u - h - 0.16, u + h + 0.16, 0, 0.24, eave - 1.12, eave - 0.78, white), F.box(u - h - 0.08, u + h + 0.08, 0, 0.17, floor - 1.05, floor - 0.85, white);
    }
    if (perched) perch(F, at(doors[0]) - 1.5, at(doors.at(-1)) + 1.5);
    // the dentils, and the balustrade between its piers
    F.box(0, F.L, 0.05, 0.32, eave - 0.33, eave - 0.1, white, { pat: [LOUVRE, 1, 0.23] });
    for (let k = 0; k <= n; k++) { const u = 0.25 + ((F.L - 0.5) * k) / n; F.box(u - 0.28, u + 0.28, -0.3, 0.12, eave + 0.3, eave + 1.35, white); }
    F.box(0, F.L, -0.25, 0.05, eave + 1.08, eave + 1.25, white), F.box(0, F.L, -0.2, 0, eave + 0.4, eave + 1.08, white, { pat: [ARCHES, 0.32, 0.7], lit: 0 });
  }
  const [front, side, , garden] = sides.map((s) => s[0]);
  flag(front, front.L / 2 + 0.9, 1.05, floor + 0.2, 'gr', 3.2);
  ['ΜΟΥΣΕΙΟ', 'ΜΑΚΕΔΟΝΙΚΟΥ', 'ΑΓΩΝΑ'].forEach((t, k) => { for (const [F, u] of [[side, 2.1], [garden, 2.1]]) F.sign(t, u, 0.02, 10.4 - k * 0.4, 0.3, 0x6b4a2a); });
}

const RUBBLE = 0x937f69, BRICKS = 0x8f6650, PALE = 0xe3dccb;
/** A ruined wall: between the points [u, height of its top] of `tops`, of rubble over courses of brick; `y` is the ground it stands on. */
function ruin(F, tops, thick, y, { v = 0, brick = 0.45, col = RUBBLE, step = 0 } = {}) {
  for (let k = 0; k + 1 < tops.length; k++) {
    const [[a, p], [b, q]] = [tops[k], tops[k + 1]], low = Math.min(p, q) * brick, n = step ? Math.max(1, Math.round((b - a) / step)) : 1;
    if (low > 0.1) F.box(a, b, v - thick / 2 - 0.03, v + thick / 2 + 0.03, y, y + low, BRICKS, { pat: [ROUGH, 0.3, 0.09] });
    // the top is broken off in steps, no two alike
    for (let e = 0; e < n; e++) {
      const at = (t) => p + (q - p) * t, [l, r] = [at(e / n), at((e + 1) / n)], off = n > 1 ? sin((a + e * 1.7 + p) * 5.3) * 0.32 : 0, thin = n > 1 ? thick * (0.5 - 0.09 * (1 + cos((a + e) * 7.1))) : thick / 2;
      F.slope(a + ((b - a) * e) / n, a + ((b - a) * (e + 1)) / n, v - thin, v + thin, y + Math.max(0, low - 0.05), y + l + off, y + r + off * 0.4, e % 3 === 1 ? 0x8b775e : col, { pat: [ROUGH, 0.3, 0.12] });
    }
  }
}
/** What holds the street up round a dig, measured from a metre below its floor (whatever begins lower than 0.4 m gets foundations three metres deep, see landmarks.js), with a low wall on top and a railing; it stops the cars. `down` gives the floor below each side. */
function rim(S, ring, down, { col = 0xbfb39d, bar = 0x8d9498, pat = [ROUGH, 0.62, 0.27], wall = 0.5, step = 10, posts = 2 } = {}) {
  const h = (x, z) => S.H(x, z) + 0.14 - S.y;
  S.block(ring);
  S.around(ring).forEach((F, i) => {
    for (let k = 0, n = Math.max(1, Math.round(F.L / step)); k < n; k++) {
      const [a, b] = [(F.L * k) / n, (F.L * (k + 1)) / n], [p, q] = [h(...F.at(a, 0)) + wall, h(...F.at(b, 0)) + wall], at = (u) => p + ((q - p) * (u - a)) / (b - a);
      F.slope(a, b, -0.3, 0.05, down(i) - 0.2, p, q, col, { pat });
      for (const y of [0.32, 0.62]) F.beam(a, p + y, b, q + y, 0.07, -0.16, -0.09, bar);
      for (let e = 0; e < posts; e++) { const u = a + ((b - a) * e) / posts; F.box(u, u + 0.08, -0.17, -0.09, at(u) - 0.05, at(u) + 0.69, bar); }
    }
  });
}
/** A frame of its own on the ground: u along `way` from a point, v to the left of it when `side` is there. */
const frame = (S, [x, z], [dx, dz], L, side) => S.face([x, z], [x + dx * L, z + dz * L], [x - side[0], z - side[1]]);

/** The palace of Galerius, about 300: halls and corridors of brick and rubble round a court, dug out in the middle of Πλατεία Ναυαρίνου. Only what stands higher than a man is where the photographs show it; the low walls between are drawn as they generally run. */
function palace(S) {
  const { rim: ring, deep } = DIGS.palace, y = 1, d = [0.828, 0.561], n = [-0.561, 0.828], F = frame(S, ring[0], d, 74, n);
  // the walls across it: `across` u gives a frame along v
  const at = (u, v = 0) => F.at(u, v), cross = (u, L) => frame(S, at(u), n, L, d), wood = 0x5b4030;
  S.flood = 0.45, (S.y = deep.pit - y);
  rim(S, ring, () => y);
  // along the north a level court, a walk of planks, and a long low wall behind it
  F.box(4, 66, 9.6, 11, y, y + 0.22, wood, { pat: [LOUVRE, 1.2, 0.3], roof: 0x6d4e3a });
  for (const [a, b, h] of [[6, 20, 1.5], [21.5, 38, 1.9], [39.5, 52, 1.6], [54, 66, 2]]) ruin(F, [[a, h], [(a + b) / 2, h * 1.12], [b, h * 0.85]], 0.9, y, { v: 12.2, brick: 0.7 });
  ruin(F, [[6, 1.1], [24, 1.5], [44, 1.1], [64, 1.6]], 0.8, y, { v: 33 }), ruin(F, [[4, 1.3], [16, 1], [27, 1.5]], 0.8, y, { v: 46 }), ruin(F, [[34, 1.2], [58, 1.7]], 0.9, y, { v: 42 });
  for (const [u, a, b, h] of [[6, 12, 33, 1.4], [13.5, 13, 30, 1.8], [29, 12, 44, 1.6], [35.5, 14, 33, 1.3], [41, 13, 42, 2], [55, 13, 33, 1.5], [65, 13, 34, 1.8], [-4, 48, 62, 1.2], [9, 46, 62, 1.4], [20, 46, 60, 1.1]]) ruin(cross(u, 64), [[a, h], [(a + b) / 2, h * 0.75], [b, h * 1.1]], 0.85, y);
  // the high ones: a hall with buttresses and a stair, walls broken off in steps, an arch in the farther
  const high = (K, tops, thick, v = 0) => { ruin(K, tops, thick, y, { v, brick: 0.35, step: 0.9 }), S.block(K.quad(tops[0][0], tops.at(-1)[0], v - thick / 2, v + thick / 2)); };
  high(F, [[15, 3.4], [16.5, 6.6], [19, 7.1], [20.5, 4.6], [22, 5.6], [24.5, 6.9], [26.5, 3.2], [28, 2.4]], 1.5, 24);
  high(cross(15.4, 40), [[16, 2.4], [18.5, 4.8], [22, 6.2], [24, 6.8]], 1.4), high(cross(26, 40), [[17, 1.8], [20, 3.6], [23.5, 5.6]], 1.4);
  for (const u of [18, 22.6]) F.slope(u - 0.6, u + 0.6, 24.6, 26.4, y, y + 4.4, y + 5.2, BRICKS, { pat: [ROUGH, 0.42, 0.12] }), S.block(F.quad(u - 0.6, u + 0.6, 24.6, 26.4));
  for (let k = 0; k < 9; k++) F.box(20 + k * 0.42, 20.42 + k * 0.42, 22.2, 23.3, y, y + 0.35 + k * 0.34, 0xb39d80);
  light(F, 17.4, 1.5, y, y + 2, { v: 23.2 - 0.05, frame: BRICKS, glass: 0x1c1613, rim: 0.3, door: true });
  high(F, [[43, 2.2], [45, 4.4], [47.5, 6.1], [50, 5.2], [52, 3.4], [55, 2.3]], 1.3, 28), light(F, 47.6, 1.5, y + 1.9, y + 4.2, { v: 27.3, frame: BRICKS, glass: 0x2a211b, rim: 0.32, door: true });
  high(cross(59.5, 40), [[22, 2.6], [24, 5.4], [28.5, 6.3], [31, 3.7]], 1.6), high(F, [[59, 5.6], [62.5, 4.8], [65, 2.6]], 1.6, 30.4);
  high(cross(3, 62), [[36, 2.4], [39, 4.6], [44, 4.1], [46, 2.2]], 1.4), high(F, [[31, 2.3], [33.5, 4.9], [36, 4.2], [38.5, 2.4]], 1.4, 39);
  // blocks of marble that were found
  for (const [u, v] of [[31, 7], [33, 6.4], [48, 6], [12, 40], [60, 38]]) F.box(u, u + 1.3, v, v + 0.6, y, y + 0.55, PALE);
}
/** The Octagon of the palace, probably its throne hall: eight thick walls, seven of them with a niche, and none as high as it was. Only its foot of brick goes all the way round. */
function octagon(S) {
  const y = 1, c = [751.2, 277.6], turned = (r, m = 8) => Array.from({ length: m }, (_, k) => { const a = 0.98 + ((k + 0.5) / m) * 2 * PI; return [c[0] + cos(a) * r, c[1] + sin(a) * r]; }), brick = { pat: [ROUGH, 0.42, 0.12] };
  S.flood = 0.45, (S.y = DIGS.palace.deep.pit - y);
  S.prism(turned(11.2), y, y + 1.3, BRICKS, { ...brick, holes: [turned(8.3)], roof: 0xa08c72 });
  S.around(turned(11.1)).forEach((K, k) => {
    const tops = [[5.4, 6.2, 5], [4.2, 3.4, 5.8], [2.2, 1.9, 2.4], [2.5, 3.6, 4.6], [6.3, 5.7, 4.4], [3.4, 2.2, 1.9], [2, 2.1, 1.8], [2.6, 5, 6]][k], half = 1.75, m = K.L / 2;
    // a pier on each side of the niche, and a thin wall behind it that is mostly gone
    ruin(K, [[0, tops[0]], [m - half, tops[1]]], 2.7, y, { v: -1.35, brick: 0.4, step: 1 }), ruin(K, [[m + half, tops[1]], [K.L, tops[2]]], 2.7, y, { v: -1.35, brick: 0.4, step: 1 }), ruin(K, [[m - half, Math.min(...tops) + 0.4], [m + half, Math.min(...tops) * 0.8]], 0.8, y, { v: -0.4 });
  });
  S.block(turned(11.2)), S.block(turned(8.5));
}

/** The Roman Agora, second century: a paved square with porches on three sides, of which bases and four columns stand; under the southern one the long vault with its row of arches, and before it shops along an old street, seven metres below Φιλίππου. */
const AGORA = { d: [0.811, 0.585], n: [0.585, -0.811] };
function agora(S) {
  const { rim: ring, deep } = DIGS.agora, y = 1, up = deep.dell - deep.pit + y, F = frame(S, ring[0], AGORA.d, 128, AGORA.n), cross = (u, L) => frame(S, F.at(u, 0), AGORA.n, L, AGORA.d), dark = 0x231e1a;
  S.flood = 0.55, (S.y = deep.pit - y);
  rim(S, ring, (i) => (i === 0 || i === ring.length - 1 ? y : up), { col: 0xc6b39f, bar: 0x2f3a38, step: 18, posts: 3 });
  // the wall of the vault and its arches: rings of brick on piers of marble blocks, among them three wide ones
  const rock = { pat: [ROUGH, 0.42, 0.17] }, V = S.face(F.at(0, 11), F.at(100, 11), F.at(50, 20)), few = (from, n) => Array.from({ length: n }, (_, k) => [from + k * 3.3, 0.95, 2.5]);
  F.box(0, 100, 11, 12.4, y, up + 0.1, 0xa3917a, rock);
  for (const [u, r, h] of [[8, 1.7, 3.1], ...few(16, 7), [41.5, 1.9, 3.4], ...few(48, 7), [73.5, 1.9, 3.4], ...few(80, 6)]) {
    light(V, u, 2 * r, y, y + h, { frame: BRICKS, glass: dark, rim: 0.42, door: true });
    for (const s of [-1, 1]) V.box(u + s * (r + 0.27) - 0.3, u + s * (r + 0.27) + 0.3, 0, 0.16, y, y + h - r, 0xc6bba6, { pat: [SLABS, 0.6, 0.45] }), V.box(u + s * (r + 0.27) - 0.38, u + s * (r + 0.27) + 0.38, 0, 0.24, y + h - r, y + h - r + 0.2, PALE);
  }
  F.box(100, 100.8, 0, 12.4, y, up + 0.1, 0xa3917a, rock);
  // rooms before it, and the street with its slabs
  for (const u of [3, 13, 24, 34, 46, 56, 66, 77, 88]) ruin(cross(u, 11), [[5, 0.9], [8, 1.7], [10.9, 2.3 - (u % 4) * 0.3]], 0.7, y);
  ruin(F, [[2, 1], [20, 1.4], [36, 0.8]], 0.7, y, { v: 5 }), ruin(F, [[40, 1.3], [62, 1]], 0.7, y, { v: 5 }), ruin(F, [[78, 1.5], [98, 1.1]], 0.7, y, { v: 5 });
  F.box(1, 98, 1, 3.6, y, y + 0.18, 0xb8b2a3, { pat: [ROUGH, 1.1, 0.7], roof: 0xc4beb0 });
  // the door frame of marble, with half of the next
  for (const u of [66.6, 68.8, 71.6]) F.box(u - 0.24, u + 0.24, 4.6, 5.2, y, y + 3.6, 0xddd6c6);
  F.box(66.2, 69.2, 4.5, 5.3, y + 3.6, y + 4.1, 0xe6dfcf), F.box(66, 72, 4.4, 5.4, y, y + 0.3, 0xd2cab8);
  // the porches on the square: a floor, two steps of marble, bases in two rows; and the columns that were set up again
  const bases = (K, us, v) => { for (const u of us) K.box(u - 0.45, u + 0.45, v - 0.45, v + 0.45, up + 0.3, up + 0.62, PALE); }, every = (a, step, n) => Array.from({ length: n }, (_, k) => a + k * step), floor = { roof: 0xcfc6b2 };
  F.box(5, 104, 12.4, 25, up - 0.2, up + 0.3, 0xd6cdb9, floor), F.box(17, 88, 25, 25.8, up - 0.2, up + 0.14, 0xe3dccb);
  bases(F, every(10, 5.2, 18), 14), bases(F, every(20, 5.2, 14), 23.5);
  F.box(88, 104, 25, 90, up - 0.2, up + 0.3, 0xd6cdb9, floor), F.box(87, 88, 25, 90, up - 0.2, up + 0.14, 0xe9e3d6);
  for (const u of [90, 97.5]) for (const v of every(30, 4.6, 13)) bases(F, [u], v);
  F.columns([90], 43.8, 0.42, up + 0.3, up + 7.3, 0xe5dfd0, 8), F.columns([62], 23.5, 0.42, up + 0.3, up + 2.6, 0xe5dfd0, 8);
  F.box(5, 16, 25, 44, up - 0.2, up + 0.3, 0xd6cdb9, floor);
  bases(F, [15], 27), bases(F, [15], 42);
  for (const v of [30.5, 34, 37.5]) F.columns([14.8], v, 0.38, up + 0.3, up + 6.2, 0xeae5d8, 8);
  S.block(F.quad(14.3, 15.3, 30, 38)), S.block(F.quad(89.5, 90.5, 43.3, 44.3));
  // what is left of the marble floor of the square
  for (const [u, v, w, h] of [[70, 34, 14, 9], [60, 40, 11, 5], [74, 48, 10, 12]]) F.box(u, u + w, v, v + h, up - 0.2, up + 0.07, 0xcfcac0, { roof: 0xd9d5cc });
}
/** The small theatre beside the square, for music and later for beasts: rows of marble in a half circle, a floor of pale slabs, and towards the square the brick wall of its stage with five doors framed in marble. */
function odeon(S, [b]) {
  const up = 1, P = b.rings[0], [a, e] = [P[9], P[10]], c = [(a[0] + e[0]) / 2, (a[1] + e[1]) / 2], K = S.face(a, e, [490, -558]), m = K.L / 2, way = Math.atan2(-K.n[1], -K.n[0]), low = up - 0.1;
  const half = (r, k = 12) => Array.from({ length: k + 1 }, (_, i) => { const t = way - PI / 2 + (i / k) * PI; return [c[0] + cos(t) * r, c[1] + sin(t) * r]; }), row = (r, R, y0, y1, col, o) => S.prism([...half(R), ...half(r).reverse()], y0, y1, col, o);
  S.flood = 0.55, (S.y = DIGS.agora.deep.dell - up);
  S.prism(half(7.4), low, up + 0.12, 0xd5d3cf, { roof: 0xdcdbd8 });
  row(7.2, 7.9, low, up + 1.5, 0xa88a6c, { pat: [ROUGH, 0.5, 0.24], roof: 0xcfc8b8 });
  for (let k = 0; k < 10; k++) row(7.9 + k * 0.72, 7.95 + (k + 1) * 0.72, low, up + 1.6 + k * 0.42, k % 5 === 4 ? 0xc2b7a2 : 0xd6d1c5, { roof: k % 5 === 4 ? 0xc6bda9 : 0xe0dcd2 });
  row(15.1, 15.9, low, up + 6.1, RUBBLE, { pat: [ROUGH, 0.5, 0.24] });
  // the stage
  K.box(0.3, K.L - 0.3, -2.4, 0, low, up + 1.1, 0xb39a7c, { pat: [ROUGH, 0.42, 0.16] });
  for (let k = 0; k < 5; k++) { const u = m + (k - 2) * 5.2; for (const s of [-0.75, 0.75]) K.box(u + s - 0.2, u + s + 0.2, -0.9, 0.12, low, up + 2.7, 0xe9e5da); K.box(u - 1.05, u + 1.05, -0.9, 0.16, up + 2.7, up + 3.05, 0xf0ece2); if (k < 4) K.box(u + 1.3, u + 3.9, -1.1, -0.1, up + 1, up + 1.9 + (k % 2) * 0.5, BRICKS, { pat: [ROUGH, 0.42, 0.12] }); }
  for (const u of [-0.6, K.L + 0.6]) K.box(u - 0.9, u + 0.9, -4, 0.4, low, up + 4.2, RUBBLE, { pat: [ROUGH, 0.5, 0.24] });
}

/** Where Ακροπόλεως goes through the walls of the Επταπύργιο: an arch with a ring of red brick two courses deep. The map leaves a gap there; the wall is as thick, as high and of the colours of its pieces on both sides. */
function castleArch(S) {
  const F = S.face([1252.9, -1088.9], [1262.7, -1087.3], [1257, -1098]), m = F.L / 2 - 0.85, r = 3.4, spring = 2.15, col = 0xc2ae8c, top = 0xa89a78, brick = 0xa9583e, rock = { pat: [ROUGH, 0.46, 0.21], roof: top };
  S.flood = 0.7;
  archway(F, m, r, -2, 0, spring, 7.85, col, { n: 12, ring: 0.7, o: rock });
  hoop(F, m, r - 0.02, 0.62, -2.08, 0.1, spring, brick, 12);
  for (const [a, b, h] of [[0, m - r, 7.75], [m + r, F.L, 8.05]]) F.box(a, b, -2, 0, 0, h, col, rock);
  for (const s of [-1, 1]) F.box(m + s * (r + 0.31) - 0.31, m + s * (r + 0.31) + 0.31, -2.08, 0.1, 0, spring + 0.1, brick, { pat: [ROUGH, 0.36, 0.11] });
  for (const y of [6.1]) F.box(0, F.L, -2.05, 0.05, y, y + 0.42, 0xbd8a70, { pat: [ROUGH, 0.36, 0.1] });
  // stumps of the battlements
  for (const [u, w, h] of [[2.6, 1.2, 0.5], [4.6, 1.3, 0.75], [8.4, 0.9, 1.7]]) F.box(u, u + w, -0.7, 0, 7.8, 8 + h, col, rock);
  S.block(F.quad(0, m - r - 0.3, -2, 0)), S.block(F.quad(m + r + 0.3, F.L, -2, 0));
}

/** The house on Μοναστηρίου with a petrol station in its ground floor. On our map the kerb is two metres from its wall, too near for a cab to stop at a pump (tools/fuel.mjs), so the pumps stand under the house and nobody sells anything there. */
function filling(S, [b]) {
  const P = b.rings[0], c = [-1319, -1491], F = S.face(P[1], P[2], c), W = S.face(P[4], P[5], c), L = F.L, wall = 0xe9e2cf, white = 0xf3f1ea, low = 4.3, floor = 3, n = 6, top = low + n * floor, deep = 3.4, teal = 0x1f7a78, cream = 0xf0e6c8;
  const [l, r] = [F.at(L, -deep), F.at(0, -deep)];
  S.flood = 0.3;
  S.settle(P, 0.4);
  // the ground floor stands back behind the pumps
  S.prism([P[0], r, l, ...P.slice(3)], 0, low, 0xdcd6c6);
  S.prism(P, low, top, wall, { roof: 0xb8b2a4 }), S.prism(P, low - 0.12, low, 0xe7e2d5), S.prism(grow(P, 0.06), top - 0.05, top + 0.25, white, { roof: 0xb8b2a4 });
  F.box(0, 0.75, -deep, 0, 0, low, wall), F.box(L - 0.35, L, -0.35, 0, 0, low, wall);
  F.box(1, 5.2, -deep, -deep + 0.1, 0.3, 2.9, 0x26343c, { pat: [GLASS, 1.4, 2.6], from: 0.3, lit: 0.9 }), F.box(5.6, 8.6, -deep, -deep + 0.08, 0.1, 2.9, 0x8f9698, { pat: [LOUVRE, 3, 0.12] }), F.box(9, L - 0.6, -deep, -deep + 0.08, 0, 2.9, white);
  F.box(0.75, L, -deep, -deep + 0.2, 3, 3.6, teal), F.sign('MINI MARKET', 3.1, -deep + 0.2, 3.3, 0.36, 0xfdf6e2, { glow: 1 });
  F.box(0.75, L - 0.05, -0.3, 0.12, low - 0.95, low - 0.15, cream, { flood: 0.8 }), F.box(0.75, L - 0.05, -0.32, 0.14, low - 0.35, low - 0.15, teal), F.sign('ΓΚΑΖ', 3, 0.12, low - 0.64, 0.42, 0x1f5a58, { glow: 1 }), F.sign('ΥΓΡΑ ΚΑΥΣΙΜΑ · ΠΛΥΝΤΗΡΙΟ', 8.6, 0.12, low - 0.64, 0.26, 0x1f5a58, { glow: 1 });
  F.box(1.4, L - 2, -1.55, -0.35, -0.1, 0.16, 0xe3b92e);
  for (const u of [2.3, 5.4, 8.4]) F.box(u - 0.42, u + 0.42, -1.2, -0.66, 0.16, 1.9, white), F.box(u - 0.44, u + 0.44, -1.22, -0.64, 1.9, 2.15, teal), F.box(u - 0.26, u + 0.26, -0.66, -0.63, 1.2, 1.6, 0x1d2a30), F.box(u - 0.44, u + 0.44, -1.22, -0.64, 0.16, 0.5, teal), F.box(u + 0.46, u + 0.54, -1, -0.8, 0.7, 1.7, 0x1d1d1d);
  F.box(L - 1.5, L - 0.75, -0.7, -0.45, 0.1, 3, teal), F.box(L - 1.42, L - 0.83, -0.46, -0.42, 0.7, 2.8, 0x14181a), ['1,789', '1,614', '1,049'].forEach((t, k) => F.sign(t, L - 1.12, -0.42, 2.45 - k * 0.55, 0.24, 0xff5a3c, { glow: 1 }));
  // six storeys of balconies with white bars, and awnings here and there
  for (let k = 0; k < n; k++) {
    const y = low + k * floor;
    for (const [u, w, h] of [[2.4, 1.5, 2.3], [4.6, 0.9, 1.5], [6.4, 1.9, 2.3], [8.8, 0.9, 1.5], [10.9, 1.8, 2.3]]) light(F, u, w, y + (h < 2 ? 0.95 : 0.12), y + 2.42, { flat: true, frame: white, rim: 0.07, bars: [w / 2, 2.4], lit: 0.4 });
    F.box(1.2, L - 0.1, 0, 1.25, y - 0.08, y + 0.1, white);
    for (const [q] of [[F.quad(1.2, L - 0.1, 1.2, 1.25)], [F.quad(1.2, 1.25, 0, 1.25)], [F.quad(L - 0.15, L - 0.1, 0, 1.25)]]) S.prism(q, y + 0.1, y + 1.02, white, { pat: [SLOTS, 0.14, 0.92], from: y + 0.1, lit: 0 });
    if (k % 2 || k === 0) { const u = k === 0 ? 1.6 : 6.6 - k * 0.4; S.prism(F.quad(u, u + 4.4, 0.02, 1.35), y + 1.95, y + 2.75, [0xe7dcc0, 0xc98f62, 0xc9a27c, 0xbf7d57, 0, 0xd9cdb0][k], { shape: 3, rh: 0.7, dir: (out(F) + 180) % 360 }); }
    for (const u of [2.6, 6.2]) light(W, u, 1.3, y + 0.95, y + 2.35, { flat: true, frame: white, rim: 0.07 });
  }
  S.prism(F.quad(3, L - 2, -9, -4), top + 0.2, top + 2.8, wall, { roof: 0xb8b2a4 });
}

/** Μονή Λαζαριστών, 1886, the house of the Lazarist fathers and now of the State Theatre and a museum: a long wing with stepped gables, and at a right angle to it one with arcades on two storeys. The big hall beside it is of 1997 and stays as the map has it. */
function lazarists(S, [b, porch]) {
  const P = b.rings[0], N = [P[10][0] + P[8][0] - P[9][0], P[10][1] + P[8][1] - P[9][1]], wing = [P[8], P[9], P[10], N], c = [-776, -2835], wall = 0xe6d8b2, white = 0xf1ecdc, tiles = 0x9a4f38, glass = 0x2d3035, eave = 12.6, plain = { flat: true, frame: white, rim: 0.2, glass };
  S.flood = 0.35;
  S.settle(wing, 0.6);
  const sides = S.faces(wing), [E, G, W, K] = sides, m = K.L / 2;
  S.prism(grow(wing, 0.06), 0, 1.1, 0xd8cfb8), S.prism(wing, 1, eave + 4, wall, { shape: 1, rh: 4, dir: out(E), roof: tiles });
  for (const F of [E, W]) F.box(-0.02, F.L + 0.02, -0.4, 0.35, eave - 0.05, eave + 0.12, tiles), F.box(0, F.L, 0, 0.12, eave - 0.75, eave - 0.05, white);
  for (const F of [E, W]) {
    const n = 10, w = F.L / n;
    for (let k = 0; k < n; k++) {
      const u = w * (k + 0.5);
      light(F, u, 1.25, 1.9, 4.5, { ...plain, bars: [0.63, 0.65] }), light(F, u, 1.2, 6, 8.2, { ...plain, bars: [0.6, 0.73] }), light(F, u, 1.2, 9.4, 11.1, { ...plain, bars: [0.6, 0.85] });
      for (const s of [-1, 1]) F.beam(s < 0 ? u - 0.95 : u, s < 0 ? 4.72 : 5.35, s < 0 ? u : u + 0.95, s < 0 ? 5.35 : 4.72, 0.16, 0, 0.12, white);
    }
    for (const u of [0.3, w * 2, F.L - w * 2, F.L - 0.3]) F.box(u - 0.22, u + 0.22, 0, 0.1, 1.1, eave - 0.7, white);
    for (const k of [2, 4, 6, 8]) S.prism(F.quad(w * k - 0.65, w * k + 0.65, -2.6, -0.5), eave, eave + 1.75, wall, { shape: 1, rh: 0.55, dir: F.along(), roof: tiles }), F.box(w * k - 0.38, w * k + 0.38, -0.5, -0.46, eave + 0.4, eave + 1.1, glass);
  }
  // both gables rise in steps between two stones with the signs of the order
  for (const F of [K, G]) {
    [[7.1, 0.9], [5.7, 1.75], [4.3, 2.6], [2.9, 3.45], [1.5, 4.2]].forEach(([h, y]) => { F.box(m - h, m + h, -0.55, 0.06, eave - 0.1, eave + y, wall); for (const s of [-1, 1]) F.box(m + s * (h - 0.35) - 0.75, m + s * (h - 0.35) + 0.45, -0.62, 0.13, eave + y, eave + y + 0.12, white); });
    F.box(m - 0.75, m + 0.75, -0.6, 0.12, eave + 4.2, eave + 5.9, white, { shape: 1, rh: 0.6, dir: F.along(), roof: white });
    for (const u of [0.45, F.L - 0.45]) F.box(u - 0.5, u + 0.5, -0.9, 0.12, eave - 0.1, eave + 1.75, white, { shape: 1, rh: 0.35, dir: F.along(), roof: white });
    F.box(m - 1.15, m + 1.15, 0, 0.1, eave + 0.45, eave + 1.6, glass, { shape: 4, rh: 1.15, dir: F.along() }), hoop(F, m, 1.15, 0.28, 0, 0.14, eave + 0.45, white, 8);
    F.box(0, F.L, 0, 0.12, eave - 0.75, eave - 0.45, white);
    for (const u of [0.35, m - 2.5, m + 2.5, F.L - 0.35]) F.box(u - 0.2, u + 0.2, 0, 0.11, 1.1, eave - 0.7, white);
    for (const u of [m - 4.7, m, m + 4.7]) light(F, u, 1.45, 1.6, 4.3, { ...plain, bars: [0.72, 0.68], door: u === m }), light(F, u, 1.45, 5.9, 8.5, { ...plain, bars: [0.72, 0.65] }), light(F, u, 1.45, 9.4, 11.3, { ...plain, bars: [0.72, 0.95] });
  }
  // the lower wing, with its arcade towards the court; its back we have not seen
  const arm = [P[3], N, P[0], P[2]], A = S.face(P[3], N, [-797, -2864]), end = [P[4], P[5], P[6], P[7]], low = 8.4;
  for (const q of [arm, end]) S.prism(q, 0, low + 2, wall, { shape: 1, rh: 2, dir: out(A), roof: tiles }), S.prism(grow(q, 0.25), low - 0.1, low + 0.1, tiles, { holes: [grow(q, -0.4)] });
  for (let k = 0; k < 6; k++) for (const y of [1.6, 5.2]) light(A, 21 + k * 4.4, 1.15, y, y + 2.1, { ...plain, bars: [0.58, 0.7] });
  if (porch) {
    const Q = porch.rings[0], long = S.around(Q).filter((f) => f.L > 20).sort((f, g) => g.a[1] + g.d[1] * 10 - f.a[1] - f.d[1] * 10)[0], n = Math.round(long.L / 3.7), w = long.L / n;
    S.prism(grow(Q, -2), 0, 7.4, 0xcfd6d2), S.prism(Q, 7.3, 8.5, wall, { roof: tiles }), S.prism(Q, 3.7, 4.7, wall), S.prism(grow(Q, 0.05), 0, 0.9, white);
    S.prism(long.quad(-0.2, long.L + 0.2, -7.9, 0.3), 8.45, 9.6, tiles, { shape: 3, rh: 1.1, dir: (out(long) + 180) % 360 });
    for (let k = 0; k <= n; k++) for (const [y0, y1] of [[0.9, 3.8], [4.6, 7.4]]) long.box(Math.max(0, w * k - 0.4), Math.min(long.L, w * k + 0.4), -0.6, 0, y0, y1, wall), y0 < 1 && long.box(Math.max(0, w * k - 0.5), Math.min(long.L, w * k + 0.5), -0.65, 0.06, 3, 3.3, white);
    for (let k = 0; k < n; k++) { for (const y of [2.95, 6.65]) hoopFill(long, w * (k + 0.5), w / 2 - 0.35, y, wall); long.box(w * (k + 0.5) - 0.3, w * (k + 0.5) + 0.3, -0.02, 0.04, 7.6, 8.15, glass); }
  }
}
/** The two corners over a flat arch. */
function hoopFill(F, u, r, y, col) {
  for (const s of [-1, 1]) for (const [a, b, h] of [[1, 0.8, 0.3], [0.8, 0.5, 0.58]]) F.box(Math.min(u + s * a * r, u + s * b * r), Math.max(u + s * a * r, u + s * b * r), -0.55, 0, y + h, y + 0.85, col);
}

/** Αριστοτέλειον, Εθνικής Αμύνης 2, and Πλατεία Θεάτρου before it: the court between the house of the Εταιρεία Μακεδονικών Σπουδών and the theatre whose north side this is. The theatre itself is on the map as Κρατικό Θέατρο
 *  (thessaloniki-corners.mjs); this lies on its two walls round the court. The bays, 4.7 m each, are measured on a photograph along the wall, whose length the map knows. */
function aristoteleion(S) {
  const inside = [762, 655], F = S.face([745.7, 641.6], [780.4, 642.9], inside), K = S.face([780.4, 642.9], [781.7, 631.6], [790, 638]), W = S.face([761.2, 616.8], [781.7, 631.6], [778.4, 613.6]);
  const marble = 0xe4dfd3, vein = 0xa9adad, pale = 0xf0ebdf, plaster = 0xe8d9b8, dark = 0x262b30, brown = 0x4a2a24, top = 20.35, base = 7.3, pier = 4.9, hall = 19.5, wing = 24.9, axes = [7.1, 11.8, 16.5], stone = { pat: [SLABS, 1.5, 0.75] };
  S.flood = 0.35;
  S.settle([F.at(3, 1), F.at(10, 1), F.at(17, 1)], 0.5);
  // marble round the corner as far as the bowed front, the pier with the posters, and the blank wall on the other side of the doors
  const N = S.face([741.7, 643.9], [745.3, 643.9], inside), R = S.face([745.3, 643.9], [745.7, 641.6], inside);
  N.box(0.4, N.L, -0.1, 0.3, 0, top, marble), R.box(0, R.L, -0.1, 0.3, 0, top, marble);
  F.box(-0.3, pier, -0.1, 0.9, 0, top, marble), F.box(hall, wing, -0.1, 0.9, 0, top, marble);
  for (const [a, b] of [[-0.34, pier + 0.02], [hall - 0.02, wing + 0.02]]) F.box(a, b, 0, 0.98, 0, 1.5, vein, stone);
  F.box(0.05, 0.5, 0.88, 0.96, 8.2, 18.4, pale, { pat: [ARCHES, 0.45, 0.9], from: 8.2, lit: 0 });
  // between them three bays of tall windows behind piers of grey marble, with a low window and a small balcony in each
  F.box(pier, hall, -0.1, 0.25, 0, top, vein, stone), F.box(pier, hall, 0, 0.88, 18.6, top, marble);
  for (const u of [9.45, 14.15]) F.box(u - 0.55, u + 0.55, 0.2, 0.85, 7.6, 18.7, marble);
  for (const u of axes) {
    light(F, u, 1.9, 8, 9.9, { v: 0.25, frame: pale, flat: true, rim: 0.16, bars: [0.95, 0.65] });
    light(F, u, 1.9, 10.7, 17.9, { v: 0.25, frame: pale, flat: true, rim: 0.16, bars: [0.95, 0.9] });
    for (const s of [-1.3, 1.3]) F.box(u + s - 0.14, u + s + 0.14, 0.2, 0.62, 7.8, 18.7, pale);
    F.box(u - 1.35, u + 1.35, 0.2, 1.35, 10.1, 10.35, pale), F.S.prism(F.quad(u - 1.3, u + 1.3, 0.25, 1.3), 10.35, 11.4, pale, { pat: [ARCHES, 0.38, 1], from: 10.35, lit: 0, holes: [F.quad(u - 1.15, u + 1.15, 0.27, 1.15)] });
  }
  // the name on its pale board, lamps over the posters, and the glass doors below
  F.box(pier, hall, 0.2, 1.3, 5.35, 7.8, pale, { flood: 0.6 }), F.sign('ΑΡΙΣΤΟΤΕΛΕΙΟΝ', (pier + hall) / 2, 1.3, 6.55, 1.25, brown, { glow: 0.35 });
  F.box(pier, hall, 0.2, 1.3, 3.35, 5.35, 0x2a2224);
  // no names or faces of a company that plays: only what is on, by Chekhov
  for (const [a, b, col] of [[5.1, 9.6, 0x3a3336], [9.8, 14.7, 0x5a2527], [14.9, 19.3, 0x3a3336]]) F.box(a, b, 1.28, 1.36, 3.5, 5.2, col, { flood: 0.9 }), F.sign('Ο ΓΛΑΡΟΣ', (a + b) / 2, 1.36, 4.55, 0.6, 0xf4efe6, { glow: 0.7 }), F.sign('ΑΝΤΟΝ ΤΣΕΧΟΦ', (a + b) / 2, 1.36, 3.9, 0.26, 0xe0533c, { glow: 0.7 });
  for (const u of [6.2, 8.6, 11, 13.4, 15.8, 18.2]) F.box(u - 0.04, u + 0.04, 1.3, 1.95, 5.5, 5.56, 0x55585a), F.box(u - 0.16, u + 0.16, 1.85, 2.1, 5.42, 5.6, 0x3a3d40);
  for (const u of axes) F.box(u - 1.75, u + 1.75, 0.2, 0.34, 0.2, 3.3, dark, { pat: [GLASS, 0.88, 2.4], from: 0.2, lit: 1 });
  for (const u of [pier + 0.3, 9.45, 14.15, hall - 0.3]) F.box(u - 0.35, u + 0.35, 0.2, 1.15, 0, 3.4, vein);
  F.box(9, 9.9, 1.15, 1.2, 0.9, 2.5, 0x9c2f26, { flood: 0.4 });
  // on the pier the great poster, with a gull, and above it the one of the season
  F.box(0.75, 4.55, 0.88, 1.02, 2.8, 7.6, 0x3d443e, { flood: 0.9 }), F.box(0.75, 1.75, 1.0, 1.05, 7, 7.45, 0xb8322a, { flood: 0.9 });
  F.sign('ΑΡΙΣΤΟΤΕΛΕΙΟΝ', 3.25, 1.05, 7.2, 0.24, 0xf4efe6, { glow: 0.5 }), F.sign('ΑΝΤΟΝ ΤΣΕΧΟΦ', 2.65, 1.02, 4.75, 0.32, 0xe0533c, { glow: 0.7 }), F.sign('Ο ΓΛΑΡΟΣ', 2.65, 1.02, 4, 0.64, 0xf4efe6, { glow: 0.7 });
  for (const s of [-1, 1]) limb(F, [[2.65, 5.75, 1.04, 0.07], [2.65 + s * 0.6, 6.25, 1.04, 0.1], [2.65 + s * 1.4, 5.95, 1.04, 0.015]], 0xf4efe6, { sides: 4 });
  F.box(0.75, 4.55, 0.88, 1.02, 8.7, 14.4, 0x2f2a55, { flood: 0.9 });
  for (const [y, col] of [[13, 0xb5473a], [11.2, 0xb5473a], [9.6, 0xb5473a]]) disc(F, 2.65, y, 2.9, 1.4, 1.0, 1.07, col, { flood: 0.9 });
  F.sign('ΘΕΑΤΡΟ', 2.65, 1.07, 13, 0.42, 0xf4efe6, { glow: 0.5 }), F.sign('ΜΟΥΣΙΚΗ', 2.65, 1.07, 11.2, 0.42, 0xf4efe6, { glow: 0.5 }), F.sign('ΧΟΡΟΣ', 2.65, 1.07, 9.6, 0.42, 0xf4efe6, { glow: 0.5 });
  // the wing at the back of the court: grey marble below, plaster above, tall windows over two storeys
  for (const [E, a, b, us] of [[F, wing, F.L, [27.7, 32.2]], [K, 0, K.L, [3.6, 7.8]]]) {
    E.box(a, b, -0.1, 0.25, 0, base, vein, stone), E.box(a, b, -0.1, 0.25, base, top, plaster), E.box(a, b, 0, 0.36, base - 0.12, base + 0.12, pale);
    for (const u of us) {
      const o = { v: 0.25, frame: pale, flat: true, rim: 0.12 };
      light(E, u, 1.7, 7.7, 9.6, { ...o, bars: [0.85, 0.63] }), light(E, u, 1.7, 11, 16, { ...o, bars: [0.85, 0.63] }), light(E, u, 1, 17.6, 18.5, { ...o, bars: [0.5, 0.9] });
      E.box(u - 0.95, u + 0.95, 0.2, 0.42, 9.95, 10.8, pale, { pat: [ARCHES, 0.38, 0.85], from: 9.95, lit: 0 }), light(E, u, 1.1, 2.2, 3.4, { ...o, bars: [0.55, 1.2] });
    }
  }
  // the low terrace before the doors, paved, with an edge of brick
  const floor = F.quad(4.6, 20, 0.2, 6.2);
  S.prism(floor, 0, 0.3, 0xa5523c, { pat: [ROUGH, 0.24, 0.08], roof: 0xb9b4a8 }), S.prism(grow(floor, -0.35), 0.25, 0.32, 0xb9b4a8), F.box(6, 12, 6.2, 6.6, 0, 0.16, pale);
  S.block(F.quad(-0.3, 25, 0, 1.3)), S.block(F.quad(4.6, 20, 0, 6.6));
  S.block([[741.7, 643.9], [745.3, 643.9], [745.7, 641.6], [780.4, 642.9], [781.7, 631.6]], false);
  // three tents of the café along the other house, behind a row of laurels in pots
  S.settle([W.at(3, 3), W.at(9, 3), W.at(15, 3)], 0.5);
  const cloth = 0xb9b6a9, clay = 0xa8674c, leaf = 0x46592f, far = 6.1;
  for (const u of [0.4, 6.4, 12.4]) {
    const q = W.quad(u, u + 5.6, 0.5, far);
    S.prism(q, 2.75, 4.15, cloth, { shape: 2, rh: 1.38 }), S.prism(grow(q, 0.04), 2.35, 2.8, cloth, { holes: [grow(q, -0.03)] });
    for (const [a, v] of [[u + 0.1, 0.6], [u + 5.5, 0.6], [u + 0.1, far - 0.1], [u + 5.5, far - 0.1]]) W.box(a - 0.05, a + 0.05, v - 0.05, v + 0.05, 0, 2.8, 0x8f9294);
  }
  for (let k = 0; k < 12; k++) {
    const u = 0.6 + k * 1.55, [x, z] = W.at(u, far + 0.55), h = 1.55 + ((k * 7) % 5) * 0.12;
    S.prism(circle(x, z, 0.3, 6), 0, 0.72, k % 5 === 3 ? 0xe6e1d6 : clay), S.skin([[0.6, 0.12], [0.85, 0.42], [1.15, 0.55], [h, 0.47], [h + 0.3, 0.3], [h + 0.48, 0.05]].map(([y, w], j) => Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * 2 * PI + j * 0.4, w1 = w * (0.86 + (((i * 5 + j * 3 + k) % 4) * 0.09)); return [x + cos(a) * w1, y, z + sin(a) * w1]; })), k % 3 ? leaf : 0x55683a, { smooth: true });
  }
  S.block(W.quad(0.1, 18.2, far + 0.1, far + 1.1)), S.block(W.quad(0.1, 18.2, 0.4, far + 0.1));
  // a bust on a white post. Whose it is cannot be read on the photographs
  const p = [752.6, 628.4], B = line(S, p, 126, 1), bronze = 0x5b5140;
  S.settle([p], 0.5);
  B.box(0.5, 1.5, -0.5, 0.5, 0, 0.18, pale), B.box(0.7, 1.3, -0.3, 0.3, 0.1, 1.95, 0xf2f1ec), B.box(0.74, 1.26, -0.16, 0.16, 1.95, 2.3, bronze), S.prism(circle(...p, 0.09, 6), 2.25, 2.42, bronze), S.prism(circle(...p, 0.16, 8), 2.36, 2.72, bronze, { shape: 5, rh: 0.14 });
  S.block(B.quad(0.5, 1.5, -0.5, 0.5));
}

/** As in ../more.mjs: name, a place near it, the outlines it replaces (the first is the main one), recipe, from how far a road has it in sight. The numbers of the houses are those that the pieces keep. */
export const MORE = [
  ['Υπαπαντή', [949, 94], ['w1136', 'w19542'], ypapanti, 500],
  ['Ιστός σημάτων λιμανιού', [-286, -121.7], [], mast, 1500],
  ['Μνημείο Ολοκαυτώματος', [-232.3, -114.7], [], memorial, 300],
  ['Κυκλικός πύργος ΑΠΘ', [1762, 552], ['w21022'], roundTower, 2200],
  ['Άγιοι Κύριλλος και Μεθόδιος', [1012, 2298], ['w20908', 'w2747'], kyrillos, 900],
  ['ΚΤΕΛ Μακεδονία', [-3250, -2455], ['w23514'], ktel, 1500],
  ['Πύλη ΔΕΘ Εγνατίας', [1345, 410], ['w30327', 'w6230', 'w30941'], fair, 600],
  ['Καταστήματα ΔΕΘ Αγγελάκη', [1082, 460], ['w26932', 'w30321', 'w22858', 'w26926', 'w22859'], shops, 500],
  ['Πολυκατοικίες Λαγκαδά', [-492, -1658], ['w19569'], slabs, 2200],
  ['ΑΧΕΠΑ', [1770, 318], ['w15492'], ahepa, 1200],
  ['Θεαγένειο', [1635, 1655], ['w4375', 'w24970', 'w24969'], theageneio, 1000],
  ['Ιπποκράτειο', [1860, 2100], ['w10891', 'w10890', 'w10892'], ippokrateio, 900],
  ['Νέο κτίριο ΑΠΘ', [1460, 320], ['w6636'], university, 700],
  ['Μουσείο Μακεδονικού Αγώνα', [249, 183], ['w3016'], consulate, 500],
  ['Ανάκτορα Γαλερίου', [740, 240], [], palace, 400],
  ['Οκτάγωνο Γαλερίου', [751, 278], [], octagon, 400],
  ['Ρωμαϊκή Αγορά', [430, -565], [], agora, 500],
  ['Ρωμαϊκό Ωδείο', [487, -558], ['w2266'], odeon, 500],
  ['Καμάρα Ακροπόλεως', [1257, -1088], [], castleArch, 600],
  ['Βενζινάδικο Μοναστηρίου', [-1320, -1490], ['w26321'], filling, 500],
  ['Μονή Λαζαριστών', [-790, -2850], ['w21918', 'w20296'], lazarists, 700],
  ['Αριστοτέλειον', [762, 634], [], aristoteleion, 500],
];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const at = (f) => new URL(`../../${f}`, import.meta.url), { list, gone, skyline } = build(fileURLToPath(at('public/thessaloniki/map')), MORE, []);
  fs.writeFileSync(at('src/cities/thessaloniki/more.json'), JSON.stringify(list.map((l) => ({ ...l, parts: l.parts.map((p) => p.with(8, p[8].map(G.toSteps))) }))));
  fs.writeFileSync(at('src/cities/thessaloniki/gone.js'), `// Written by tools/cities/thessaloniki-more.mjs: the houses that famous buildings stand in for, by piece of the map: [number, height of the new one].\nexport const GONE = ${JSON.stringify(gone)};\n// and their boxes in far.bin\nexport const FAR = ${JSON.stringify(skyline)};\n`);
  for (const l of list) console.log(l.name, l.parts.length, 'parts', JSON.stringify(l.parts).length >> 10, 'kB');
}
