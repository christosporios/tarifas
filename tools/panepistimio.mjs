// Πανεπιστημιούπολη, the campus of the University of Athens under Υμηττός: shapes of tools/more.mjs. Heights, colours and the rhythm of the fronts are from photographs for the schools of philosophy and theology, their
// library, physics and mathematics; the other blocks of the sciences were built with the same frames and bands, and their roofs are from the air. Nobody has published a front of the informatics building, the halls of
// residence, the gymnasium, the halls in the east or the small houses: those are plausible, no more. Only names that hang there in a photograph are written on a wall.
import { GLASS, GLASSY, LOUVRE, OFFICE, SLABS, circle, grow, range, rect } from './site.mjs';

const FRAME = 0xd9d0bb, PANEL = 0xc9c5bb, WHITISH = 0xe9e6dc, PALE = 0xc6ccd0, FELT = 0x6c7073, OCHRE = 0xd8b472, YELLOW = 0xe6d6a8, COPPER = 0x4d4744, DARKISH = 0x2b3238, SHEET = 0xeeede8, BLUE = 0x2c4a66;
const RED = 0xb5472f, SUN = 0xd99a34;
const mid = (r) => [0, 1].map((k) => r.reduce((s, p) => s + p[k], 0) / r.length);
/** Measured along a building that stands askew: from a corner x, z, turned by a. */
const askew = (x, z, a) => { const c = Math.cos(a), s = Math.sin(a), P = (u, v) => [x + u * c - v * s, z + u * s + v * c]; return { P, ring: (...q) => q.map(([u, v]) => P(u, v)), box: (u0, u1, v0, v1) => [P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1)] }; };
/** The longest wall that looks nearest to this way (0: east, a quarter turn more: south). */
const towards = (S, ring, h) => S.around(ring).reduce((a, b) => { const w = (F) => F.L * Math.max(0, F.n[0] * Math.cos(h) + F.n[1] * Math.sin(h)) ** 3; return w(b) > w(a) ? b : a; });
const SOUTH = Math.PI / 2;

// ---------------------------------------------------------------- the sciences, 1969 and after: one system for all
const STOREY = 3.6, FOOT = 0.7;
/** Bands of cast panels, and between them windows behind concrete posts with a strip of glass above. */
function bands(S, rings, n, { wall = FRAME, band = PANEL, roof = FELT, bay = 1.75, lit = 0.16, y = 0 } = {}) {
  const [ring, ...holes] = rings, cut = (d) => ({ holes: holes.map((h) => grow(h, -d)) });
  S.prism(grow(ring, -0.3), y, y + FOOT + n * STOREY, wall, { pat: [OFFICE, bay, STOREY], from: y + FOOT, lit, ...cut(-0.3) });
  for (let k = 0; k <= n; k++) {
    const at = y + FOOT + k * STOREY, top = k === n;
    S.prism(ring, k ? at - 0.3 : y, top ? at + 0.75 : at + 0.95, band, { roof: top ? roof : band, ...cut(0) });
    if (!top) S.prism(grow(ring, -0.24), at + 2.92, at + 3.18, GLASSY, { pat: [GLASS, bay, 0.3], from: at + 2.92, lit: lit / 2, ...cut(-0.24) });
  }
  return y + FOOT + n * STOREY + 0.75;
}
/** The plant on a roof, and for laboratories the ducts of their hoods. */
function plant(S, ring, top, labs) {
  const q = rect(ring), F = S.face(q[0], q[1], mid(q)), wide = Math.hypot(q[2][0] - q[1][0], q[2][1] - q[1][1]);
  F.box(F.L * 0.14, F.L * 0.86, -wide * 0.62, -wide * 0.4, top - 0.1, top + 1.5, 0xb9b8b0, { roof: 0xa3a39c });
  if (labs) for (const u of range(F.L * 0.2, F.L * 0.8, Math.round(F.L / 11))) F.box(u - 0.45, u + 0.45, -wide * 0.85, -wide * 0.3, top + 0.3, top + 2.2, 0xd5d4cc);
}
const block = (S, b, n = 3, { labs, q = 0.35, ...o } = {}) => { S.settle(b.rings[0], q); const top = bands(S, b.rings, n, o); if (b.area > 350) plant(S, b.rings[0], top, labs); return top; };
/** Stairs and passages between two blocks, behind yellow stones with holes in them. */
const link = (S, b, n = 3) => {
  const r = b.rings[0];
  S.settle(r, 0.35), S.prism(r, 0, FOOT + n * STOREY, YELLOW, { pat: [OFFICE, 0.62, 0.62], from: FOOT, lit: 0 });
  for (let k = 1; k <= n; k++) S.prism(grow(r, 0.14), FOOT + k * STOREY - 0.3, FOOT + k * STOREY + (k === n ? 0.65 : 0.8), PANEL, { roof: k === n ? FELT : PANEL });
};
const passage = (S, b, n = 3) => { S.settle(b.rings[0], 0.35), bands(S, b.rings, n, { bay: 2.4 }); };

/** Φυσικό and Κτήριο V, two blocks in two halves each with the stairs between them; on the first the dome of the Γεροσταθοπούλειο observatory. */
function physics(S, [a, b, ...links]) {
  S.flood = 0.04;
  const [A] = [a, b].map((h) => block(S, h));
  for (const l of links) link(S, l);
  S.settle(a.rings[0], 0.35);
  const c = [4273, 773.2];
  S.prism(circle(...c, 3.5, 20), A - 0.2, A + 2, WHITISH), S.prism(circle(...c, 3.35, 20), A + 2, A + 5.4, 0xc4c9cc, { shape: 5, rh: 3.3, roof: 0xc4c9cc, flood: 0.12 });
  const F = S.face([c[0] - 0.5, c[1] + 3], [c[0] + 0.5, c[1] + 3], c);
  F.box(0.05, 0.95, -1.6, 0.1, A + 2.1, A + 4.3, 0x4a5055);
}
/** The library of the sciences and Μαθηματικό. Its name is on the band over the entrance, on the side of the road. */
function maths(S, [lib, m, east, ...links]) {
  S.flood = 0.04;
  block(S, lib), block(S, m), block(S, east);
  for (const l of links) link(S, l);
  S.settle(m.rings[0], 0.35);
  const L = askew(4146.5, 935.8, 0.1917), F = S.face(L.P(74, 16.4), L.P(94.2, 16.4), L.P(80, 0));
  F.box(8.5, 20.2, 0, 0.45, 0, FOOT + 3 * STOREY, YELLOW, { pat: [OFFICE, 0.62, 0.62], from: FOOT, lit: 0 });
  F.box(4, 20.4, 0, 2.6, FOOT + STOREY - 0.35, FOOT + STOREY + 1, PANEL), F.box(11, 16, 0.4, 0.55, 0, FOOT + 2.6, GLASSY, { pat: [GLASS, 1.25, 2.6], lit: 0.8 });
  F.sign('ΤΜΗΜΑ ΜΑΘΗΜΑΤΙΚΩΝ', 12.2, 2.62, FOOT + STOREY + 0.33, 0.62, 0x3b3f44);
}
/** The lecture halls between physics and mathematics: two broad storeys round courts, and on the roof the upper parts of the halls. */
function halls(S, [b, ...links]) {
  S.flood = 0.04, S.settle(b.rings[0], 0.5);
  const top = bands(S, b.rings, 2, { roof: 0xbdb7a8, wall: 0xd2c7ae });
  for (const [x0, x1, z0, z1] of [[4180, 4222, 846, 861], [4232, 4253, 838, 857], [4226, 4243, 878, 897], [4249, 4264, 882, 901], [4286, 4306, 890, 908]]) { const c = [(x0 + x1) / 2, (z0 + z1) / 2], L = askew(...c, 0.196), q = L.box((x0 - x1) * 0.46, (x1 - x0) * 0.46, (z0 - z1) * 0.42, (z1 - z0) * 0.42); S.prism(q, top - 0.2, top + 2.6, FRAME, { pat: [SLABS, 2.4, 2.6], roof: 0x4d5a63 }); }
  for (const l of links) link(S, l, 2);
}
/** A quarter of the sciences: blocks with their storeys, links, and long passages. */
const quarter = (blocks, links, long = 0, o = {}) => (S, own) => {
  S.flood = 0.04;
  own.forEach((b, k) => (k < blocks ? block(S, b, 3, o) : k < blocks + links ? link(S, b) : passage(S, b)));
};
/** Χημείο: its name over the door between the first two wings, on the road in the north. */
function chemistry(S, own) {
  quarter(4, 1, 2, { labs: true })(S, own.slice(0, 7)); // the last two outlines are parts of the first
  S.settle(own[0].rings[0], 0.35);
  const L = askew(4374.6, 785.2, 0.1957), F = S.face(L.P(52.9, 2.9), L.P(35.7, 2.9), L.P(44, 12));
  F.box(0.3, F.L - 0.3, 0, 1.6, FOOT + STOREY - 0.4, FOOT + STOREY + 1.1, WHITISH), F.sign('ΤΜΗΜΑ ΧΗΜΕΙΑΣ', F.L / 2, 1.62, FOOT + STOREY + 0.35, 0.8, 0x2d3f77);
}
/** What lies low in the middle of the sciences: a long white roof, lecture halls, and the museum of zoology with its single storey. */
function middle(S, [spine, hall, court, amphi, ...links]) {
  S.flood = 0.04;
  S.settle(spine.rings[0], 0.4), S.prism(grow(spine.rings[0], 0.5), bands(S, spine.rings, 3, { roof: SHEET }) - 0.1, FOOT + 3 * STOREY + 1.3, SHEET);
  for (const [b, n] of [[hall, 2], [court, 2], [amphi, 2]]) S.settle(b.rings[0], 0.5), bands(S, b.rings, n, { roof: 0xa9a79d });
  for (const l of links) link(S, l, 2);
}
function zoology(S, [b]) {
  S.flood = 0.04, S.settle(b.rings[0], 0.6);
  S.prism(b.rings[0], 0, 3.4, FRAME, { pat: [OFFICE, 2.6, 3.6], from: 0, holes: b.rings.slice(1), lit: 0.1 }), S.prism(grow(b.rings[0], 0.4), 3.4, 4.3, PANEL, { roof: FELT, holes: b.rings.slice(1) });
}

// ---------------------------------------------------------------- Φιλοσοφική
/** Nine storeys from the lowest corner in the west to the roof, five at the cemetery: the hill climbs up in front of the walls. Towers with frames as deep as a room is high, blind gables with slits, and here and there a panel in red or ochre. */
function philosophy(S, [{ rings }]) {
  S.flood = 0.05, S.settle(rings[0], 0); // everything from the lowest corner: the floors run through the whole house
  const L = askew(3938.5, 643.8, 0.2015), H = 3.8, FOOT0 = 16.2, floors = (n) => FOOT0 + n * H;
  const look = { pat: [GLASS, 1.75, H], from: 1, lit: 0.12 };
  S.prism(grow(rings[0], -0.7), 0, FOOT0, DARKISH, { ...look, holes: rings.slice(1).map((h) => grow(h, 0.7)) });
  for (let y = 1; y < FOOT0 + 1; y += H) S.prism(rings[0], y ? y - 0.35 : 0, y + 1.15, FRAME, { holes: rings.slice(1), roof: y + H > FOOT0 + 1 ? FELT : FRAME });
  const tower = (ring, n, { roof = FELT, holes = [] } = {}) => {
    const top = 1 + (4 + n) * H;
    S.prism(grow(ring, -0.7), FOOT0 - 0.5, top, DARKISH, { ...look, holes: holes.map((h) => grow(h, 0.7)) });
    for (let k = 1; k <= n; k++) S.prism(ring, 1 + (4 + k) * H - 0.35, 1 + (4 + k) * H + (k === n ? 1 : 1.15), FRAME, { roof: k === n ? roof : FRAME, holes });
    return top;
  };
  const W = L.ring([15.6, 46.7], [33.6, 46.7], [33.6, 58], [64, 58], [64, 91.4], [33.4, 91.4], [33.4, 76.1], [15.6, 76.1]), NW = L.box(40.4, 69.8, 0.6, 32), MAIN = L.ring([64.2, 58.2], [78.8, 58.2], [78.8, 32.4], [157.6, 32.4], [157.6, 77.2], [121, 80.4], [77.5, 80.4], [64.2, 73.5]);
  const N = L.ring([105.7, -21.5], [128.3, -21.5], [128.3, -11], [131.2, -11], [131.2, -21.5], [153.6, -21.4], [153.6, -11.3], [156.5, -11.3], [156.5, -21.2], [177.6, -21.2], [177.6, -2.6], [185.8, -2.6], [185.8, 32.2], [105.7, 32.2]), E = L.box(134.2, 171.2, 77.4, 113), holes = rings.slice(2);
  const top = tower(W, 4);
  tower(NW, 4), tower(MAIN, 4), tower(N, 4, { holes }), tower(E, 4);
  tower(L.box(40.4, 78.6, 32.2, 57.8), 3, { roof: 0xd6cfc0 }), tower(L.box(157.8, 179.4, 32.4, 61.5), 3), tower(L.ring([157.8, 61.7], [192.9, 61.7], [192.8, 92], [171.4, 92], [171.4, 77.2], [157.8, 77.2]), 2, { roof: 0xd6cfc0 });
  tower(L.box(186, 200.2, -2.6, 12.7), 2, { roof: 0xe4dfd2 }), tower(L.box(186, 200.3, 18.9, 33.8), 2, { roof: 0xe4dfd2 });
  // the stairs between the towers: a blue sheet of a roof on posts, and a blue mast of a lift beside the lecture halls
  S.prism(L.box(46, 64, 36, 54), top - 0.6, top + 0.1, BLUE), S.prism(L.box(49, 61, 39, 51), top - 4, top - 0.6, DARKISH, { pat: [GLASS, 2, 3], lit: 0.1 });
  S.prism(L.box(101, 104, -4.7, -2.3), 0, FOOT0 + 13, BLUE, { pat: [GLASS, 1, 3.8], lit: 0.1 });
  // the lecture halls towards the road in the north are low, plastered and ochre
  S.prism(L.box(69.6, 105.8, -3.9, 15.2), 0, FOOT0 + 1.6, OCHRE, { roof: 0x8a8880 }), S.prism(L.box(70.4, 88, -3.2, 14), FOOT0 + 1.5, FOOT0 + 5.6, OCHRE, { shape: 3, rh: 3.8, dir: 101, roof: 0xcaa765 });
  const front = S.face(L.P(69.6, -3.9), L.P(105.7, -3.9), L.P(88, 5));
  for (const u of [5, 20]) front.box(u, u + 9, -0.2, 0.06, FOOT0 - 5, FOOT0 - 1.4, DARKISH, { pat: [GLASS, 0.9, 3.6], lit: 0.1 });
  const walls = [[W, 4], [NW, 4], [N, 4], [E, 4], [MAIN, 4]].flatMap(([r, n], t) => S.around(r).map((F, k) => ({ F, n, k: k + t * 7 }))).filter(({ F }) => F.L > 9);
  for (const { F, n, k } of walls) {
    const y0 = F.L > 26 || F.n[1] < -0.8 ? 1 + 4 * H : 1 + 3 * H, y1 = 1 + (4 + n) * H - 0.3;
    if (F.L < 24 && k % 2 === 0) { // a gable
      F.box(0, F.L, -0.5, 0.05, y0, y1, 0xddd4bf, { pat: [SLABS, F.L, H], from: 1 });
      for (const u of [1.6, F.L - 1.6]) F.box(u - 0.35, u + 0.35, 0, 0.08, y0 + 0.5, y1 - 0.4, 0x3a3c3b, { pat: [LOUVRE, 0.7, H], lit: 0 });
      continue;
    }
    const w = F.L / Math.round(F.L / 3.5);
    // posts only where people look from the road and from the terrace: they are half of what this house costs to draw
    if (F.n[0] < -0.9 || F.n[1] < -0.9) F.fins(w, F.L - w, Math.max(1, Math.round(F.L / 7) - 1), 0.4, -0.7, 0.05, y0, y1, FRAME);
    for (let e = 0; e < Math.floor(F.L / 12); e++) { const u = w * ((e * 5 + k * 3) % Math.round(F.L / 3.5)), y = 1 + (4 + ((e * 3 + k) % n)) * H; F.box(u + 0.2, u + w - 0.2, -0.3, 0.04, y - 0.3, y + 1.1, [RED, SUN][(e + k) % 2]); }
  }
  // the way in from the terrace in the west
  const door = S.face(L.P(15.6, 74), L.P(15.6, 48), L.P(30, 60));
  door.box(6, 20, 0, 4.2, 4.6, 5.2, FRAME), door.box(7, 19, -0.3, 0.1, 1, 4.6, GLASSY, { pat: [GLASS, 1.7, 3.6], lit: 0.8 });
}

/** The library of the school, 2018: one long hall under a sheet and a barrel of copper, a dark sail over the entrance, the lecture hall with its white roof, and the bridge that takes everybody to the terrace of Φιλοσοφική. */
function library(S, [{ rings: [R] }, { rings: [A] }]) {
  S.flood = 0.06, S.settle([...R, ...A], 0);
  const L = askew(3779, 691.5, 0.2116), P = L.P, white = 0xdfe0dc, hall = L.box(6.2, 84, 1.2, 25.1), T = 11;
  S.prism(hall, 0, T, white, { roof: 0xb4b2aa });
  const N = S.face(P(84, 1.2), P(6.2, 1.2), P(40, 12)), Z = S.face(P(6.2, 25.1), P(84, 25.1), P(40, 12)), Wst = S.face(P(6.2, 1.2), P(6.2, 25.1), P(40, 12));
  for (const F of [N, Z]) {
    F.box(1, F.L - 1, -0.1, 0.06, 7.2, 8.9, GLASSY, { pat: [GLASS, 1.6, 1.7], lit: 0.5 }), F.box(1, F.L - 1, -0.1, 0.06, 2, 5.6, GLASSY, { pat: [GLASS, 3.2, 3.6], lit: 0.5 });
    F.fins(0.4, F.L - 0.4, 12, 0.5, 0, 0.7, 0, 9.3, 0xd2d2cc), F.box(0, F.L, 0, 0.9, 9.2, T + 0.3, white);
  }
  Wst.box(3, 21, -0.1, 0.08, 2, 9.8, GLASSY, { pat: [GLASS, 1.8, 2.6], lit: 0.5 });
  S.prism(L.box(2, 80, 4, 12.4), T, T + 3.1, COPPER, { shape: 3, rh: 1.9, dir: 192, roof: COPPER });
  S.prism(L.box(4, 84, 14, 26.2), T - 0.4, T + 5, COPPER, { shape: 4, rh: 5, dir: 12, roof: COPPER }), S.prism(L.box(83.6, 84.1, 14.6, 25.6), T - 0.4, T + 4.5, GLASSY, { pat: [GLASS, 1.4, 1.4], shape: 4, rh: 4.7, dir: 12, lit: 0.6 });
  // offices in the east, lower, and the wall with the name
  const low = L.ring([84, 6.5], [100.6, 6.5], [100.6, 15.2], [114.8, 15.6], [114.8, 22.6], [84, 22.2]);
  S.prism(low, 0, 8.4, white), S.prism(grow(low, 0.5), 8.2, 9.2, white, { roof: 0xa7a49c });
  for (const F of S.around(low)) if (F.L > 12 && F.n[1] > 0) F.box(2, F.L - 2, -0.1, 0.07, 5.4, 7.4, GLASSY, { pat: [GLASS, 1.5, 2], lit: 0.4 });
  S.prism(L.box(84, 98, 6.5, 15), 0, T + 1.6, white, { roof: 0xa7a49c });
  const name = S.face(P(98, 15), P(98, 6.5), P(90, 10));
  ['ΒΙΒΛΙΟΘΗΚΗ', 'ΦΙΛΟΣΟΦΙΚΗΣ', 'ΣΧΟΛΗΣ'].forEach((t, k) => name.sign(t, name.L / 2, 0.02, T + 0.6 - k * 0.95, 0.72, 0x4a4d50));
  // the sail over the entrance, on thin posts
  S.prism(L.ring([50, 1], [83, -15.6], [83, 1]), 7, 8.3, COPPER, { shape: 3, rh: 0.9, dir: 192, roof: COPPER });
  S.prism(L.ring([56, 1.2], [80, -10.5], [80, 1.2]), 0, 7, GLASSY, { pat: [GLASS, 1.7, 3.5], lit: 0.7 });
  // the lecture hall
  S.prism(A, 0, 7.6, 0xb7bfc4, { pat: [SLABS, 1.2, 7.6], shape: 3, rh: 2.4, dir: 282, roof: SHEET }), S.prism(grow(A, 0.35), 5, 8, SHEET, { shape: 3, rh: 2.4, dir: 282, roof: SHEET });
  // the bridge. A tower of stairs holds it at the library; over the road it stays 4 m high, a lorry's height
  S.prism(L.box(84, 90, 0.4, 6.2), 0, T + 3, 0x3c4146, { pat: [SLABS, 1.5, 1.5] });
  const B = S.face(P(90, 1.8), P(152, 1.8), P(120, 4)), M = S.face(P(90, 5.6), P(152, 5.6), P(120, 3)), deck = 9.6;
  B.box(0, 34, -3.8, 0, deck - 0.5, deck, white), B.box(-0.3, 34, -4.3, 0.5, deck + 2.7, deck + 2.95, SHEET);
  for (const F of [B, M]) F.box(0, 34, -0.12, 0, deck, deck + 2.7, 0xc6c0ac, { pat: [SLABS, 1.2, 2.7] });
  B.beam(34, deck - 0.5, 62, 6, 0.5, -3.8, 0, white);
  for (const F of [B, M]) F.beam(34, deck - 0.5, 62, 6, 1.7, -0.2, 0, white);
  for (const u of [3, 12, 21, 30]) for (const F of [B, M]) F.box(u - 0.2, u + 0.2, -0.5, -0.1, 0, deck - 0.4, 0x34393d);
  for (const q of [hall, L.box(84, 90, 0.4, 6.2), low, ...[3, 12, 21, 30].map((u) => L.box(89.7 + u, 90.3 + u, 1.8, 5.6))]) S.block(q);
  B.sign('ΕΣΤΙΑΤΟΡΙΟ', 45, 0.02, deck - 1, 0.8, 0x1f4f7a);
}

// ---------------------------------------------------------------- Θεολογική
/** The concrete of Θεολογική has a blue in it, and its rooms lie in the dark behind it. */
const FROST = 0xb6c4cd, SHADE = 0x2c353b;
/** 1976, Καλυβίτης and Λεονάρδος: cells and courts like a monastery's. The wing on the road has a barrel of concrete with blue glass over every other room, in groups; the ones behind are lower, with lights in rows on the roofs. */
function theology(S, [{ rings }]) {
  S.flood = 0.05, S.settle(rings[0], 0);
  const L = askew(3585.3, 677.7, 0.2094), holes = rings.slice(1), back = 11.6, H = 3.5, T = 14.6, white = 0xc6c4bb;
  // the ground floor and the rooms on the road lie back, or there is nothing dark behind the frame
  const [o, d] = [L.P(0, 0), L.P(0, 1)], N = [d[0] - o[0], d[1] - o[1]], core = rings[0].map((p) => { const v = (p[0] - o[0]) * N[0] + (p[1] - o[1]) * N[1]; return v < 0 ? p.map((q, k) => q + N[k] * (0.2 - v)) : p; });
  S.prism(grow(core, -0.3), 0, back, PALE, { pat: [OFFICE, 2.7, H], from: 1.2, lit: 0.14, holes });
  for (const y of [4.3, 7.8]) S.prism(core, y, y + 0.9, FROST, { holes });
  S.prism(grow(core, 0.1), back - 0.3, back + 0.7, FROST, { holes, roof: white });
  const south = L.box(19.6, 109.4, 78.4, 92.4);
  S.prism(grow(south, -0.25), 4, 14.6, PALE, { pat: [OFFICE, 2.7, H], from: 1.2, lit: 0.14 }), S.prism(grow(south, 0.1), 14.4, 15.4, FROST, { roof: white });
  S.prism(circle(...L.P(105.6, 83), 2.4, 14), 15.3, 18, 0xa4503e, { shape: 5, rh: 1.8, roof: 0xa4503e });
  // the wing on the road: the rooms lie deep behind a frame of concrete, and what stands on the ground is only its pillars
  const wing = L.box(19.7, 109.5, -2.4, 11), F = S.face(L.P(109.5, -4.3), L.P(19.7, -4.3), L.P(60, 5)), w = 4.4;
  S.prism(wing, 4, T, SHADE, { pat: [GLASS, w / 2, 3.6], from: 4, lit: 0.18, roof: white }), F.box(0, F.L, -4.8, -4.2, 0, 4.2, 0x23282c), F.box(0, F.L, -4, 0.2, 3.9, 4.2, FROST);
  for (const y of [4, 7.6, 11.2]) F.box(0, F.L, -1.95, 0.7, y, y + 0.85, FROST);
  F.box(0, F.L, -1.95, 0.5, T - 0.7, T + 0.3, FROST);
  // seen from a cab the vaults are what tells this house from any other: each has a room under it, and its end is glass in light blue
  for (const [u0, n] of [[0.6, 3], [15.2, 2], [30.6, 4], [51.6, 4], [71.4, 4]]) {
    F.fins(u0, u0 + n * w, n, 0.5, -1.95, 1.05, 0, T + 1.4, FROST);
    for (let k = 0; k < n; k++) {
      const a = u0 + k * w, o = { shape: 4, dir: F.along() };
      F.box(a + 0.04, a + w - 0.04, -8, 1, T, T + 4.5, FROST, { ...o, rh: 2.15, roof: 0xdfe5e8 }), F.box(a + 0.5, a + w - 0.5, 0.9, 1.08, T + 0.5, T + 4.05, 0x74b9cc, { ...o, rh: 1.7, pat: [GLASS, 1.7, 1.75], lit: 0.2 });
    }
  }
  for (const [a, b, c] of [[24.4, 30, 0xb99a7a], [48.6, 51.2, 0xb99a7a], [69.6, 71, 0xb08468]]) for (const y of [8.5, 12]) F.box(a, b, -1.9, -0.1, y, y + 2, c);
  F.box(24.4, 30, 0, 1.2, 7.4, 8.6, FROST);
  // the same frame, lower, on the ends of the cells in the west and along the road in the south
  const frame = (f, top) => {
    const n = Math.max(2, Math.round(f.L / 4.6));
    f.fins(0.25, f.L - 0.25, n, 0.5, 0, 0.95, 0, top + 0.5, FROST), f.box(0.5, f.L - 0.5, 0, 0.12, 1.2, top - 0.4, SHADE, { pat: [GLASS, (f.L - 1) / n / 2, H], from: 1.2, lit: 0.16 });
    for (let y = 4.3; y < top; y += H) f.box(0, f.L, 0, 0.7, y, y + 0.85, FROST);
  };
  for (const [z0, z1, top] of [[-2.4, 11.1, T], [22.7, 37.9, back], [47.7, 71.8, back], [78.4, 92.4, T]]) frame(S.face(L.P(19.5, z0), L.P(19.5, z1), L.P(40, z0 + 5)), top);
  frame(S.face(L.P(19.6, 92.4), L.P(109.4, 92.4), L.P(60, 80)), T);
  // lights on the lower roofs
  for (const [u0, n, v0, v1] of [[56, 6, 49, 64], [80, 7, 49, 64], [21, 3, 25, 36], [21, 3, 50, 64]]) for (let k = 0; k < n; k++) S.prism(L.box(u0 + k * 3.9, u0 + k * 3.9 + 3.5, v0, v1), back + 0.6, back + 2.3, white, { shape: 4, rh: 1.6, dir: 102, roof: 0xaeb2b2 });
}
/** The open theatre beside it: rows round a floor of stone, and behind the last one a white frame against the trees. */
function theatre(S, [{ rings: [R] }]) {
  S.flood = 0.08, S.settle(R, 0.5);
  const L = askew(3680.1, 735.6, 0.201), eye = L.P(9, 13), seats = L.ring([7.7, -1.6], [27, -1.6], [33.4, 5.1], [33.3, 15], [21.2, 27.8], [7.7, 27.7]), n = 8, at = (t) => seats.map((p) => p.map((v, k) => eye[k] + (v - eye[k]) * t));
  S.prism(R, 0, 0.12, 0xbdb6a4, { pat: [SLABS, 1.6, 1.6] });
  for (let k = 0; k < n; k++) S.prism(at(1 - (n - 1 - k) * 0.085), 0, 0.55 + k * 0.46, k % 2 ? 0xa9b0b4 : 0xb6bcbe, { holes: [at(1 - (n - k) * 0.085)] });
  const top = 0.55 + 7 * 0.46;
  for (const F of S.around(seats).filter((F) => F.n[0] > 0.1 || Math.abs(F.n[1]) > 0.9)) {
    F.fins(0.2, F.L - 0.2, Math.max(1, Math.round(F.L / 2.4)), 0.35, -0.5, 0, top, top + 2.3, 0xe9ecec), F.box(0, F.L, -0.6, 0.1, top + 2.3, top + 2.75, 0xe9ecec);
  }
}

// ---------------------------------------------------------------- between the schools
/** Διδασκαλείο Νέας Ελληνικής Γλώσσας: two slabs, with squares of yellow and red under the windows. */
function teaching(S, [{ rings: [R] }]) {
  S.flood = 0.05, S.settle(R, 0.3);
  const L = askew(3848.5, 808.8, -0.5786), beige = 0xdccfb0, A = L.box(-18.3, 42.9, 28, 37), B = L.box(-18.3, 35.6, 44.4, 51.4), H = 3.5;
  S.prism(L.ring([-14.6, 36.8], [28.2, 36.8], [28.2, 44.6], [-14.6, 44.6]), 0, 11, beige, { roof: FELT }), S.prism(L.box(-14.3, -4, 51.2, 62.8), 0, 4.6, WHITISH, { roof: 0xdedacd }), S.prism(L.box(-10.8, -4, 62.8, 68.9), 0, 4.6, WHITISH, { roof: 0xdedacd });
  for (const [ring, n, roof] of [[A, 5, 0x77797a], [B, 4, SHEET]]) {
    const top = 0.6 + n * H;
    S.prism(ring, 0, top, beige, { pat: [OFFICE, 3.4, H], from: 0.6, lit: 0.14 }), S.prism(grow(ring, 0.15), top - 0.1, top + 0.8, beige, { roof }), S.prism(grow(ring, 0.5), 0.6 + H - 0.4, 0.6 + H + 0.35, WHITISH);
    for (const F of S.faces(ring)) if (F.L > 20) {
      const m = Math.round(F.L / 3.4), w = F.L / m;
      F.fins(0.2, F.L - 0.2, Math.round(m / 2), 0.35, 0, 0.35, 0.6 + H, top, beige);
      for (let f = 1; f < n; f++) for (let k = f % 2; k < m; k += 2) F.box(k * w + 0.5, (k + 1) * w - 0.5, 0, 0.1, 0.6 + f * H + 0.35, 0.6 + f * H + 1.05, (k + f * 3) % 4 ? 0xe3a62c : 0xc24a30);
    }
  }
  S.block(A), S.block(B);
  S.prism(L.box(0, 26, 30, 35), 0.6 + 5 * H + 0.7, 0.6 + 5 * H + 3.2, 0xc9c1ab, { roof: 0xa8a69c });
}
const plain = (n, o = {}) => (S, own) => { S.flood = 0.04; for (const b of own) { S.settle(b.rings[0], o.q ?? 0.35); bands(S, b.rings, n, { wall: WHITISH, band: 0xdcd6c6, roof: 0xb9b4a6, bay: 2.6, ...o }); } };
/** The nursery: low, white, with a coloured board over the windows. */
function nursery(S, [{ rings: [R] }]) {
  S.flood = 0.05, S.settle(R, 0.5);
  S.prism(R, 0, 4.1, 0xeee6d3, { pat: [OFFICE, 2.8, 3.8], from: 0, lit: 0.1 }), S.prism(grow(R, 0.7), 4, 4.6, WHITISH, { roof: 0xb5afa1 });
  S.around(R).forEach((F, k) => F.L > 6 && F.box(0.4, F.L - 0.4, 0, 0.12, 3.2, 3.7, [0xd9a13a, 0x4f86a8, 0x7fa05a, 0xc65a3c][k % 4]));
}

// ---------------------------------------------------------------- the west
/** Πληροφορική with the lecture hall whose roof comes down in steps, the network centre and the computing centre. */
function informatics(S, [main, hall, net, comp]) {
  S.flood = 0.05;
  const o = { wall: WHITISH, band: 0xe4e0d4, roof: 0xcfcabd, bay: 2.1, lit: 0.3 };
  S.settle(main.rings[0], 0.4);
  const top = bands(S, main.rings, 3, o), L = askew(2765.3, 748.2, 0.0871);
  S.prism(L.box(48, 84, 6, 26), top - 0.1, top + 2.4, WHITISH, { pat: [LOUVRE, 2, 0.5], lit: 0, roof: 0xd9d6cb });
  const F = towards(S, main.rings[0], SOUTH);
  F.box(F.L / 2 - 5, F.L / 2 + 5, 0, 2.6, 3.6, 4.1, WHITISH), F.box(F.L / 2 - 4, F.L / 2 + 4, 0.02, 0.2, 0, 3.6, GLASSY, { pat: [GLASS, 1.6, 3.4], lit: 0.9 });
  for (const b of [net, comp]) S.settle(b.rings[0], 0.4), bands(S, b.rings, 2, o);
  S.settle(hall.rings[0], 0.4), S.prism(hall.rings[0], 0, 5.4, WHITISH, { roof: 0xcfcabd });
  const A = askew(2743.1, 776.1, 0.0669);
  for (let k = 0; k < 5; k++) S.prism(A.box(2.6, 15.4, 2.4 + k * 4.2, 6.5 + k * 4.2), 5.2, 6 + k * 0.55, WHITISH, { roof: 0xb7bcbd });
}
/** A hall of residence: rooms behind balconies on both sides. */
function rooms(S, ring, n, { H = 3.1, wall = 0xe6ddc8, rail = 0xd2c8b1, base = 1 } = {}) {
  const q = rect(ring), top = base + n * H;
  S.prism(ring, 0, top, wall, { pat: [OFFICE, 3.3, H], from: base, lit: 0.3 }), S.prism(grow(ring, 0.15), top - 0.1, top + 0.9, wall, { roof: 0xc4beb0 });
  for (const F of S.faces(q)) {
    if (F.L < 25) { F.box(0.3, F.L - 0.3, 0, 0.06, 0, top, wall), F.box(F.L / 2 - 0.9, F.L / 2 + 0.9, 0, 0.1, base + 0.6, top - 0.4, GLASSY, { pat: [GLASS, 0.9, H], from: base, lit: 0.3 }); continue; }
    const m = Math.round(F.L / 6.6);
    F.fins(0.1, F.L - 0.1, m, 0.2, 0, 1.25, base, top + 0.3, wall);
    for (let f = 0; f < n; f++) F.box(0.1, F.L - 0.1, 0, 1.2, base + f * H - 0.2, base + f * H, wall), F.box(0.1, F.L - 0.1, 1.12, 1.22, base + f * H, base + f * H + 0.95, f % 2 ? rail : 0xcdbf9f);
  }
  const F = S.face(q[0], q[1], mid(q)), wide = Math.hypot(q[2][0] - q[1][0], q[2][1] - q[1][1]);
  for (const u of [0.22, 0.72]) F.box(F.L * u - 2.6, F.L * u + 2.6, -wide * 0.7, -wide * 0.3, top + 0.7, top + 3.3, wall);
}
const residences = (n) => (S, own) => { S.flood = 0.05; for (const b of own) S.settle(b.rings[0], 0.4), rooms(S, b.rings[0], n); };
/** Α΄ ΦΕΠΑ, the big one: a slab between two lower wings, and the dining hall behind it. */
function residenceA(S, [{ rings: [R] }]) {
  S.flood = 0.05, S.settle(R, 0.5);
  const L = askew(2188.5, 145.4, 0.5384);
  S.prism(L.box(101, 129.6, 11.6, 61.7), 0, 5.2, WHITISH, { pat: [OFFICE, 3.2, 4.4], from: 0.6, lit: 0.3, roof: 0xcac5b8 }), S.prism(L.box(106, 126, 17, 50), 5.1, 7.4, WHITISH, { pat: [GLASS, 2, 2], roof: 0xd8d3c6 });
  for (const [q, n] of [[L.box(79, 101, -19.8, 89.2), 8], [L.box(58.3, 133.2, -35, -20.6), 5], [L.box(66, 132.6, 90.2, 107.2), 5]]) rooms(S, q, n), S.block(q);
}
/** The new house of history and philosophy of science, 2023 and after, as its plans show it: two grey storeys behind blades on a ground floor that is mostly glass, and a white box on top. */
function science(S, [{ rings: [R] }]) {
  S.flood = 0.05, S.settle(R, 0.5);
  const top = 11;
  S.block(rect(R));
  S.prism(grow(R, -1.4), 0, 4, GLASSY, { pat: [GLASS, 1.8, 4], lit: 0.3 }), S.prism(R, 4, top, 0x8f9699, { pat: [OFFICE, 2.6, 3.5], from: 4, lit: 0.25, roof: 0xb9b8b2 });
  for (const F of S.faces(rect(R))) F.fins(0.3, F.L - 0.3, Math.round(F.L / 5), 0.4, -0.7, -0.3, 0, 4, WHITISH), F.slabs(0, F.L, [5.2, 6.1, 8.7, 9.6], 0.14, 0, 0.5, 0xd4d7d6);
  S.prism(grow(R, 0.3), 3.8, 4.25, WHITISH), S.prism(grow(R, 0.3), top - 0.1, top + 0.6, WHITISH, { roof: 0xb9b8b2 }), S.prism(grow(R, -4), top + 0.5, top + 3.4, 0xf0f0ec);
}
/** Halls with a white roof of sheet metal. */
const sheds = (h, rh = 1.4, wall = WHITISH) => (S, own) => {
  S.flood = 0.04;
  for (const b of own) {
    const r = rect(b.rings[0]);
    S.settle(r, 0.4), S.prism(r, 0, h, wall), S.prism(grow(r, 0.5), h - 0.1, h + 0.5 + rh, SHEET, { shape: 1, rh });
    for (const F of S.faces(r)) F.fins(0.2, F.L - 0.2, Math.max(1, Math.round(F.L / 6)), 0.4, 0, 0.18, 0, h, 0xd5d0c2), F.L > 20 && F.box(0.6, F.L - 0.6, 0, 0.08, h - 2.1, h - 0.6, GLASSY, { pat: [GLASS, 1.5, 1.5], lit: 0.12 });
  }
};
/** What heats the sciences: four halls, with tanks and flues behind them. */
function works(S, own) {
  sheds(7.4, 0.9, 0xd8d4c8)(S, own);
  for (const [x, z] of [[4695, 924], [4693, 934], [4691, 944]]) S.settle([[x, z]]), S.prism(circle(x, z, 0.55, 10), 0, 13, 0xb8bcbd), S.prism(circle(x, z, 0.75, 10), 12.6, 13.2, 0x6f7476), S.block(circle(x, z, 0.8, 6));
}
/** The lodge with a tiled roof. */
function lodge(S, [house]) {
  S.flood = 0.05;
  const q = rect(house.rings[0]);
  S.settle(q, 0.5), S.prism(q, 0, 6.8, 0xe8d9b8, { pat: [OFFICE, 3.4, 3.2], from: 0.4, lit: 0.3 }), S.prism(grow(q, 0.6), 6.7, 9, 0x5d4a3c, { shape: 2, rh: 2.1, roof: 0x8f5a45 });
}

const W = (n) => `w${n}`;
export const PANEPISTIMIO = [
  ['Φιλοσοφική Σχολή', [4043, 705], ['r17818065'], philosophy, 2800],
  ['Βιβλιοθήκη Φιλοσοφικής Σχολής', [3835, 711], [W(865227538), W(1300124951)], library, 1400],
  ['Θεολογική Σχολή', [3637, 734], ['r17818066'], theology, 1600],
  ['Υπαίθριο θέατρο Θεολογικής', [3698, 747], [W(800680557)], theatre, 500],
  ['Διδασκαλείο Νέας Ελληνικής Γλώσσας', [3879, 845], [W(534646680)], teaching, 1200],
  ['Παιδικός Σταθμός ΕΚΠΑ', [3910, 769], [W(1452272202)], nursery, 500],
  ['Κτίριο με αίθριο', [3813, 826], [W(1201259442)], plain(2, { q: 0.5 }), 700],
  ['Κτίρια στην πύλη', [3548, 834], [W(1300124940)], plain(2, { q: 0.4 }), 700],
  ['Τμήμα Φυσικής', [4245, 790], [W(261796287), W(261796291), W(261796293), 'w261801047'], physics, 1600],
  ['Αίθουσες Θετικών Επιστημών', [4231, 876], ['r3515196', W(261796294), W(261796295)], halls, 1000],
  ['Τμήμα Μαθηματικών', [4220, 940], [W(261796290), W(261796292), W(261801046)], maths, 1400],
  ['Τμήμα Χημείας', [4430, 820], ['r19859330', W(261834634), W(263887134), W(263887138), W(261834638), W(261834633), W(261834636), W(1452317822), W(1452317823)], chemistry, 1600],
  ['Τμήμα Φαρμακευτικής', [4548, 860], [W(261834630), W(261834632), W(263887140), W(261834637), W(261834639)], quarter(3, 2, 0, { labs: true }), 1400],
  ['Μέση των Θετικών Επιστημών', [4470, 914], [W(263887141), 'r3545443', 'r3545444', W(263887135), W(263887136), W(263887139), W(263887137), W(1300124952)], middle, 1000],
  ['Τμήμα Γεωλογίας', [4400, 975], [W(261834631), W(261834629), W(1076773181), W(261834635)], quarter(3, 1), 1400],
  ['Τμήμα Βιολογίας', [4518, 985], [W(263733726), W(263733727), W(263733728), W(263733729), W(263733730)], quarter(3, 2), 1400],
  ['Μουσείο Ζωολογίας', [4470, 1008], ['r14333294'], zoology, 700],
  ['Εγκαταστάσεις Πανεπιστημιούπολης', [4664, 950], [W(1300124938), W(1300124937), W(1300124939), W(1300124936)], works, 900],
  ['Τμήμα Πληροφορικής και Τηλεπικοινωνιών', [2811, 772], ['r17818064', W(965866116), W(85826570), W(203264511)], informatics, 1300],
  ['Πανεπιστημιακό Γυμναστήριο', [2615, 403], [W(85876727), W(85876728)], sheds(8.2), 1000],
  ['Α΄ ΦΕΠΑ', [2256, 227], [W(85873459)], residenceA, 1800],
  ['Β΄ ΦΕΠΑ', [2737, 416], [W(85876723)], residences(5), 1200],
  ['Γ΄ και Δ΄ ΦΕΠΑ', [2702, 436], [W(85876724), W(85876729)], residences(6), 1300],
  ['Νέο Κτήριο ΙΦΕ', [2254, 409], [W(1300124954)], science, 900],
  ['Γραφεία ΙΦΕ', [2179, 380], [W(226961340), W(658130922)], plain(1), 600],
  ['Φυλάκιο Α΄ ΦΕΠΑ', [2187, 292], [W(226961342)], lodge, 500],
  ['Κτίσματα στην Ούλωφ Πάλμε', [2960, 848], [W(486076324), W(486076323)], plain(1), 500],
];
