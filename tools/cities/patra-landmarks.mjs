// The buildings of Patra that everybody knows. Outlines are from OpenStreetMap; heights are from the map where it has them, or a guess from storeys and doors where no comment says otherwise.
import { ARCHED, GLASS, NEO, OFFICE, ROUGH, SLABS, WHITE, circle, grow, range, rect } from '../site.mjs';
import { balcony, flag } from '../centre.mjs';
import { dome, light } from '../more.mjs';
import { TOLLS } from '../../src/cities/patra/tolls.js';
import { arch, dice, gabled, lerp, mid, ring, row } from './shapes.mjs';

const far = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]), TILE = 0xa9603f, STONE = 0xc9b893, RUBBLE = 0xb8a47f, LEAD = 0x98a2a6, BRICK = 0xa5684a, GOLD = 0xd9b24a;
/** The side of a ring whose middle is nearest to p, as a face. */
const towards = (S, q, p) => S.faces(q).reduce((best, F) => (far(F.at(F.L / 2, 0), p) < far(best.at(best.L / 2, 0), p) ? F : best));
const cross = (S, [x, z], y, h, col = GOLD, t = 0.12) => {
  S.prism([[x - t, z - t], [x + t, z - t], [x + t, z + t], [x - t, z + t]], y, y + h, col, { flood: 0.9 });
  S.prism([[x - h * 0.3, z - t], [x + h * 0.3, z - t], [x + h * 0.3, z + t], [x - h * 0.3, z + t]], y + h * 0.6, y + h * 0.6 + t * 2, col, { flood: 0.9 });
};

// ---------------------------------------------------------------- the bridge
/** Its ends in the middle of the two carriageways, and what `spans` in patra.mjs says of its height. */
const SOUTH = [3929.9, -6885.4], NORTH = [2805.3, -9491.1], FROM = [3956, -6843], TO = [2806, -9493], HIGH = 40.4, BEND = 1.7, RISE = 15.2;
/** Four pylons 560 m apart, 286 m from there to the ends of the cables, and viaducts of 392 and 239 m before and after: gefyra.gr. */
const PYLONS = [632, 1192, 1752, 2312], EDGE = 12.6, CABLES = 23;
function bridge(S) {
  S.settle([SOUTH]), (S.up = 0), (S.flood = 0.55);
  const long = far(SOUTH, NORTH), d = [(NORTH[0] - SOUTH[0]) / long, (NORTH[1] - SOUTH[1]) / long], n = [-d[1], d[0]], all = far(FROM, TO), e = [(TO[0] - FROM[0]) / all, (TO[1] - FROM[1]) / all], ends = [S.H(...FROM) + RISE, S.H(...TO)];
  const flat = (u, v) => [SOUTH[0] + d[0] * u + n[0] * v, SOUTH[1] + d[1] * u + n[1] * v];
  const deck = (u) => { // over the sea; the same sum as in build-map.mjs
    const p = flat(u, 0), s = Math.max(0, Math.min(all, (p[0] - FROM[0]) * e[0] + (p[1] - FROM[1]) * e[1])), k = Math.min(1, Math.min(s, all - s) / (all / 2));
    return (ends[0] * (all - s) + ends[1] * s) / all + HIGH * (1 - (1 - k) ** BEND);
  };
  const put = (u, v, y) => { const p = flat(u, v); return [p[0], y - S.y, p[1]]; }, o = { whole: true };
  const bar = (a, b, w, col, t = w) => S.skin([a, b].map(([u, v, y], i) => { const [p, q] = [w, t].map((x) => (Array.isArray(x) ? x[i] : x) / 2); return [put(u - p, v - q, y), put(u + p, v - q, y), put(u + p, v + q, y), put(u - p, v + q, y)]; }), col, o);
  // the deck: a slab with a beam along either edge and a low rail
  const us = range(6, long - 6, 72), run = (ring, col) => S.skin(us.map((u) => ring.map(([v, h]) => put(u, v, deck(u) + h))), col, o);
  run([[-EDGE, -0.12], [EDGE, -0.12], [EDGE, -1.1], [9, -2.4], [-9, -2.4], [-EDGE, -1.1]], 0xc4c6c4);
  for (const s of [-1, 1]) run([[s * EDGE, -0.12], [s * (EDGE - 0.3), -0.12], [s * (EDGE - 0.3), 1.05], [s * EDGE, 1.05]], 0xdadcda);
  // the viaducts stand on pairs of plain piers
  for (const u of [50, 97, 144, 191, 238, 285, 338, 2604, 2652, 2700, 2748, 2796]) {
    const ground = Math.min(S.H(...flat(u, 0)), 0) - 2;
    if (deck(u) > 5) { for (const v of [-6.5, 6.5]) bar([u, v, ground], [u, v, deck(u) - 2.3], 2.2, 0xc0bfb8, 3.4); bar([u, 0, deck(u) - 4], [u, 0, deck(u) - 2.3], 2.4, 0xc0bfb8, 21); }
  }
  for (const u of PYLONS) {
    const y = deck(u), head = y - 6, join = y + 66, top = y + 104, white = 0xe9ebe9, grey = 0xcfd1cd, round = (r, h) => circle(...flat(u, 0), r, 16).map(([x, z]) => [x, h - S.y, z]);
    // the shaft stands on a cone and opens into a square head, on which the four legs stand
    S.skin([round(15, -3), round(13.4, 4), round(12, Math.max(6, head - 13))], grey, { ...o, smooth: true });
    const square = (r, h) => Array.from({ length: 16 }, (_, k) => { const a = (k / 16) * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a), m = Math.max(Math.abs(c), Math.abs(s)); return put(u + (c / m) * r, (s / m) * r, h); });
    S.skin([square(9.4, Math.max(6, head - 13)), square(20, head - 1.5), square(20, head)], grey, o);
    for (const a of [-1, 1]) for (const b of [-1, 1]) bar([u + a * 17.4, b * 17.4, head], [u + a * 2.5, b * 2.2, join], [4, 4], white);
    bar([u, 0, join - 3], [u, 0, top], [8, 6.4], white, [7.6, 6]);
    bar([u, 0, top], [u, 0, top + 5], 0.5, 0xb9bcb9);
    for (const side of [-1, 1]) for (const v of [-1, 1]) for (let k = 0; k < CABLES; k++) {
      const out = u + side * (24 + ((280 - 24) * k) / (CABLES - 1));
      bar([u + side * 3.2, v * 2.6, join + 3 + ((top - join - 7) * k) / (CABLES - 1)], [out, v * (EDGE - 0.5), deck(out) + 0.2], 0.34, 0xf7f8f7);
    }
  }
}
const BRIDGE = [[-30, -20], [-30, 20], [2870, 20], [2870, -20]].map(([u, v]) => { const l = far(SOUTH, NORTH), d = [(NORTH[0] - SOUTH[0]) / l, (NORTH[1] - SOUTH[1]) / l]; return [SOUTH[0] + d[0] * u - d[1] * v, SOUTH[1] + d[1] * u + d[0] * v]; });

/** The tolls of the bridge, in Αντίρριο: a player described a photograph of them. One long, thin, white roof with a railing on it stands on round white columns over both carriageways, with a square sign over each lane. Between the
    lanes are narrow islands with striped noses, a small dark blue booth and a post with an arm. All ten lanes stay free. The lines on the ground before it are src/cities/patra/tolls.js. */
function tolls(S, [b]) {
  const q = rect(b.rings[0]), F = S.faces(q).find((f) => f.L > 40), W = far(F.at(0, 0), q.reduce((m, p) => (far(m, F.at(0, 0)) > 5 && far(m, F.at(0, 0)) < 40 ? m : p), q[0])), c = F.L / 2, m = -W / 2, t = F.d[0] > 0 ? 1 : -1, out = F.n[0] * 0.3899 + F.n[1] * 0.9209 > 0 ? 1 : -1;
  const white = 0xeceeec, grey = 0x9aa1a5, navy = 0x22365c, yellow = 0xe8b820, y0 = 5.7, y1 = 6.35;
  const at = (u, v) => [c + t * u, m + out * v]; // metres to the east of the middle, and to the north
  const box = (u, v, w, l, ...o) => { const [p, r] = at(u, v); F.box(p - w / 2, p + w / 2, r - l / 2, r + l / 2, ...o); }, post = (u, v, r, a, z, col, o) => S.prism(circle(...F.at(...at(u, v)), r, 12), a, z, col, o);
  S.settle([F.at(c, m)], 0), (S.flood = 0.8);
  F.box(0, F.L, -W + 3, -3, y0, y1, white, { roof: 0xc9cccb }), F.box(-0.12, F.L + 0.12, -W + 2.88, -2.88, y0 + 0.12, y0 + 0.24, grey);
  for (const v of [-W + 3.2, -3.2]) { F.fins(0.2, F.L - 0.2, 32, 0.05, v - 0.025, v + 0.025, y1, y1 + 0.95, grey), F.slabs(0.2, F.L - 0.2, [y1 + 0.45, y1 + 0.9], 0.05, v - 0.03, v + 0.03, grey); }
  for (const u of TOLLS.columns) for (const v of [-4.6, 4.6]) { post(u, v, 0.2, 0, y0, white); if (!TOLLS.islands.includes(u)) S.block(circle(...F.at(...at(u, v)), 0.3, 6)); }
  for (const u of TOLLS.islands) {
    const w = TOLLS.wide, l = TOLLS.long, way = u < 0 ? 1 : -1; // way: they drive north on the west side
    box(u, 0, w, 2 * l, 0, 0.2, 0xb9b8b2);
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { // the noses, in stripes that lie over each other
      const col = k % 2 ? white : yellow, a = 0.27 * k, z = a + 0.27;
      box(u, s * (l - 0.5), w, 1, a, z, col, { flood: 0.5 }), post(u, s * l, w / 2, a, z, col, { flood: 0.5 });
    }
    box(u, 0, w, 2, 0.2, 1.1, navy), box(u, 0, w - 0.06, 1.9, 1.1, 2.15, 0x2d3a42, { pat: [GLASS, 1, 1.2], from: 1.1, lit: 1 }), box(u, 0, w + 0.1, 2.2, 2.15, 2.35, navy);
    post(u, way * 2.6, 0.06, 0.2, 4.35, grey), box(u - way * -0.85, way * 2.6, 1.7, 0.08, 4.25, 4.35, grey); // an arm over the lane on their right
    S.block([[u - w / 2, -l], [u + w / 2, -l], [u + w / 2, l], [u - w / 2, l]].map((p) => F.at(...at(...p))));
  }
  for (const side of [-1, 1]) TOLLS.lanes[side < 0 ? 0 : 1].forEach((u, k) => { // over every lane a sign: how one pays there, and for those on the other side a red cross
    const come = side * (W / 2 - 2.85), leave = -come, face = (v, w, y, h, d, col, o) => box(u, v, w, d, y, y + h, col, o);
    face(come, 1.5, 4.95, 1.5, 0.16, SIGNS[k][0], { flood: 1 }), face(come, ...SIGNS[k][1], 0.22, SIGNS[k][2], { flood: 1 });
    face(leave, 1.5, 4.95, 1.5, 0.16, 0x15191c);
    for (const s of [-1, 1]) { const [p] = at(u, 0), r = at(0, leave)[1]; F.beam(p - s * 0.5, 5.2, p + s * 0.5, 6.05, 0.16, r - 0.11, r + 0.11, 0xd8362f, { flood: 1 }); }
  });
  for (const v of TOLLS.masts) { // two masts between the carriageways
    post(-0.5, v, 0.22, 0, 12, grey), post(-0.5, v, 0.15, 12, 22, grey), post(-0.5, v, 0.9, 22, 22.25, grey);
    for (let k = 0; k < 6; k++) { const a = (k / 6) * 2 * Math.PI; box(-0.5 + 1.1 * Math.cos(a), v + 1.1 * Math.sin(a), 0.55, 0.55, 21.7, 22.1, 0xf3f1e4, { flood: 1 }); }
    S.block(circle(...F.at(...at(-0.5, v)), 0.4, 6));
  }
}
/** What a sign over a lane shows: its colour, [width, height above the road, height] of what is on it, and the colour of that: a coin, a card, a transponder. */
const SIGNS = [[0x15191c, [0.3, 5.3, 0.8], 0x37c76a], [0xf0b21c, [0.95, 5.45, 0.5], 0x15191c], [0xe77a22, [0.7, 5.35, 0.7], 0xf4f4f0], [0x2660b0, [0.95, 5.45, 0.5], 0xf4f4f0], [0x2660b0, [0.7, 5.35, 0.7], 0xf0b21c]];

// ---------------------------------------------------------------- churches
/** Άγιος Ανδρέας, 1908-1974, the largest church in the country: a cross under a dome 46 m high, with a gold cross on it, and twelve small bell towers for the other apostles. */
function andreas(S, [b]) {
  const R = b.rings[0], c = mid(rect(R)), wall = 0xe9dfc9, trim = 0xf6f1e4, band = 0xc98f6b, a0 = Math.PI / 4;
  const box = (x, y, w, l) => [[-w, -l], [w, -l], [w, l], [-w, l]].map(([p, q]) => [c[0] + (x + p) * Math.cos(a0) - (y + q) * Math.sin(a0), c[1] + (x + p) * Math.sin(a0) + (y + q) * Math.cos(a0)]);
  S.flood = 0.75;
  S.prism(grow(R, 0.5), 0, 1, 0xcfc7b5), S.prism(R, 1, 13, wall, { pat: [ARCHED, 3.2, 6], from: 1, lit: 0.3, roof: LEAD });
  for (const y of [6.9, 12.4]) S.prism(grow(R, 0.25), y, y + 0.7, trim);
  S.prism(grow(R, 0.06), 3.2, 3.6, band), S.prism(grow(R, 0.06), 9.9, 10.3, band);
  // the arms of the cross, with a great window in every end
  for (const [w, l, dir] of [[9, 24, 135], [24, 9, 45]]) {
    const q = box(0, 0, w, l);
    gabled(S, q, 12, 20, 4.2, wall, LEAD, dir);
    for (const F of S.faces(q)) if (F.L < 20) { ring(F, F.L / 2, 4.4, 0.7, -0.1, 0.3, 14.6, trim), row(F, 3, 1.9, 13.4, 17.6, { from: 4.6, to: F.L - 4.6 }); cross(S, F.at(F.L / 2, -0.5), 24, 2.4); }
  }
  S.prism(box(0, 0, 13.5, 13.5), 12, 22.5, wall, { pat: [ARCHED, 3.4, 5], from: 17, lit: 0.25, roof: LEAD }), S.prism(box(0, 0, 13.9, 13.9), 22.2, 22.9, trim);
  dome(S, circle(...c, 11.4, 24), 22.8, 11, 11.4, { wall, trim, tiles: LEAD, side: 2.98, cross: 0 });
  for (const p of circle(...c, 11.7, 24)) S.prism(circle(...p, 0.42, 6), 22.8, 33.6, trim);
  S.prism(circle(...c, 1.5, 12), 44.6, 46.6, trim), cross(S, c, 46.6, 5, GOLD, 0.2);
  // the small towers: four large ones between the arms, two on every end
  const tower = (x, y, r, y0, h) => { const p = mid(box(x, y, 1, 1)); S.prism(circle(...p, r, 8), y0, y0 + h, wall, { pat: [ARCHED, r * 0.77, h * 0.55], from: y0 + h * 0.4, lit: 0.2 }), S.prism(circle(...p, r * 1.12, 8), y0 + h, y0 + h + 0.4, trim), S.prism(circle(...p, r * 1.02, 16), y0 + h + 0.4, y0 + h + 0.4 + r * 1.25, LEAD, { shape: 5, rh: r * 1.25, roof: LEAD }), cross(S, p, y0 + h + r * 1.2 + 0.3, 1.7, GOLD, 0.07); };
  for (const x of [-1, 1]) for (const y of [-1, 1]) tower(x * 14.5, y * 14.5, 3.4, 12, 12.5), tower(x * 8.4, y * 23.2, 1.9, 12, 13), tower(x * 23.2, y * 8.4, 1.9, 12, 13);
}
/** The old church beside it, by Kaftanzoglou, 1843: a plain basilica with a low roof, on the spring of the ancient oracle. */
function oldAndreas(S, [b]) {
  const q = rect(b.rings[0]), wall = 0xeadfc6, F = towards(S, q, [-690, 411]);
  S.flood = 0.6;
  gabled(S, q, 0, 9, 2.6, wall, TILE, (F.along() + 90) % 360), S.prism(grow(q, 0.12), 0, 0.9, 0xc4b99f), S.prism(grow(q, 0.25), 8.6, 9.05, WHITE);
  for (const G of S.faces(q)) if (G.L > 25) row(G, 7, 1.5, 3.4, 6.9);
  F.box(F.L / 2 - 3, F.L / 2 + 3, -0.1, 0.35, 0, 6.6, WHITE), light(F, F.L / 2, 2.4, 0.3, 4.4, { v: 0.3, door: true, glass: 0x4a2f20 });
  for (const u of [3.4, F.L - 3.4]) light(F, u, 1.4, 3.2, 6.4), F.box(u + (u < 9 ? -3.2 : -0.8), u + (u < 9 ? 0.8 : 3.2), -4, 0.1, 9, 15, wall, { pat: [ARCHED, 4, 5], from: 9.8, lit: 0 });
}
const plainTower = (S, q, h, wall, { roof = LEAD, trim = WHITE, storeys = 3, peak = 2.4 } = {}) => {
  const c = mid(q), H = h / storeys, r = Math.sqrt(far(q[0], q[1]) * far(q[1], q[2])) / 2;
  for (let k = 0; k < storeys; k++) S.prism(grow(q, -0.12 * k), k * H, (k + 1) * H, wall, k ? { pat: [ARCHED, r * 1.9, H * 0.96], from: k * H, lit: 0 } : { pat: [SLABS, 1.1, 0.5] }), S.prism(grow(q, 0.22 - 0.12 * k), (k + 1) * H - 0.2, (k + 1) * H + 0.2, trim);
  S.prism(circle(...c, r * 0.94, 16), h + 0.2, h + 0.2 + peak, roof, { shape: 5, rh: peak, roof }), cross(S, c, h + peak, 1.6, GOLD, 0.07);
};
/** The bell tower that stands alone in front of the old church. */
const andreasBells = (S, [b]) => ((S.flood = 0.6), plainTower(S, grow(rect(b.rings[0]), 0.4), 15, 0xe8dcc2));
/** Παντοκράτορας, in the old town since 1840 where a temple of Zeus and then a mosque stood: domes covered with lead, after Saint Sophia. */
function pantokrator(S, [b]) {
  const q = rect(b.rings[0]), wall = 0xe3cfa6, c = mid(q), [A, B] = [q[0], q[1]], L = far(A, B), d = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], n = [-d[1], d[0]], at = (u, v) => [c[0] + d[0] * u + n[0] * v, c[1] + d[1] * u + n[1] * v], sq = (u, v, r) => [at(u - r, v - r), at(u + r, v - r), at(u + r, v + r), at(u - r, v + r)];
  S.flood = 0.65;
  S.prism(grow(q, 0.2), 0, 1, 0xbfb196), S.prism(q, 1, 10.5, wall, { pat: [ARCHED, 3.4, 4.7], from: 1, lit: 0.3, roof: LEAD });
  for (const y of [5.6, 10.3]) S.prism(grow(q, 0.3), y, y + 0.45, WHITE, { roof: LEAD });
  S.prism(sq(0, 0, 7.2), 10.5, 13.4, wall, { roof: LEAD });
  dome(S, circle(...c, 6.4, 20), 13.4, 4, 5.4, { wall, tiles: LEAD, side: 2, cross: 1.8 });
  for (const [u, v] of [[-12.6, -5.4], [-12.6, 5.4], [12.6, -5.4], [12.6, 5.4]]) dome(S, circle(...at(u, v), 3.1, 12), 10.7, 2.8, 2.8, { wall, tiles: LEAD, side: 1.62, round: 18 });
  for (const v of [-8, 8]) { const p = sq(16.4, v, 1.7); S.prism(p, 0, 17, wall, { pat: [ARCHED, 3.4, 4.2], from: 4.4, lit: 0 }), S.prism(grow(p, 0.25), 17, 17.5, WHITE), S.prism(circle(...mid(p), 1.6, 12), 17.5, 19.8, LEAD, { shape: 5, rh: 2.3, roof: LEAD }), cross(S, mid(p), 19.6, 1.4, GOLD, 0.06); }
}
/** Παντάνασσα, 1859: its two bell towers, of four storeys, are seen from all over the lower town. */
function pantanassa(S, [b]) {
  const R = b.rings[0], q = rect(R), wall = 0xe6d5b2, F = towards(S, q, [27, 310]);
  S.flood = 0.65;
  S.prism(grow(R, 0.2), 0, 1, 0xbfb196), S.prism(R, 1, 11, wall, { pat: [ARCHED, 3.6, 5], from: 1, lit: 0.3, roof: TILE }), S.prism(grow(R, 0.3), 10.7, 11.3, WHITE, { roof: TILE });
  const c = mid(q); dome(S, circle(...c, 6, 16), 11, 5, 4.8, { wall, tiles: TILE, side: 2.35, cross: 1.8 });
  for (const u of [2.7, F.L - 2.7]) { const p = F.quad(u - 2.3, u + 2.3, -5.4, -0.8); for (let k = 0; k < 4; k++) { const y = 5.6 * k, g = grow(p, -0.16 * k); S.prism(g, y, y + 5.6, wall, k ? { pat: [ARCHED, 2.2, 5.4], from: y, lit: 0 } : { pat: [SLABS, 1.2, 0.6] }), S.prism(grow(g, 0.28), y + 5.3, y + 5.75, WHITE); } S.prism(grow(p, -0.6), 22.6, 25.4, TILE, { shape: 2, rh: 2.7, roof: TILE }), cross(S, mid(p), 25.2, 1.6); }
  light(F, F.L / 2, 2.6, 0.3, 5.4, { door: true, glass: 0x4a2f20 }), light(F, F.L / 2, 2.2, 6.8, 9.6);
}
/** Ευαγγελίστρια, the cathedral. */
function cathedral(S, [b]) {
  const R = b.rings[0], q = rect(R), wall = 0xf0e6d0, F = towards(S, q, [86, -127]);
  S.flood = 0.6;
  S.prism(grow(R, 0.2), 0, 1, 0xc7bca5), S.prism(R, 1, 11, wall, { pat: [NEO, 3.6, 5], from: 1, lit: 0.3, roof: TILE }), S.prism(grow(R, 0.4), 10.6, 11.2, WHITE, { roof: TILE });
  dome(S, circle(...mid(q), 5.2, 16), 11, 3.8, 4.2, { wall, tiles: TILE, side: 2.03, cross: 1.6 });
  F.pediment(F.L / 2 - 6, F.L / 2 + 6, -1.4, 0.8, 11.2, 2.8, WHITE, wall), F.columns(range(F.L / 2 - 5, F.L / 2 + 5, 4), 0.9, 0.45, 0.8, 11, WHITE), F.steps(F.L / 2 - 6, F.L / 2 + 6, 1.6, 5, 0xe6e1d6), light(F, F.L / 2, 2.6, 0.8, 5.2, { door: true, glass: 0x4a2f20 });
}
/** The Catholic church on Μαιζώνος, 1937: a plain front with a gable, a round window and a small belfry. */
function catholic(S, [b]) {
  const q = rect(b.rings[0]), F = towards(S, q, [176.8, -215.5]), wall = 0xe7d9bb;
  S.flood = 0.5;
  gabled(S, q, 0, 10, 3.6, wall, TILE, (F.along() + 90) % 360), S.prism(grow(q, 0.12), 0, 1, 0xb9ad94);
  for (const G of S.faces(q)) if (G.L > 20) row(G, 5, 1.3, 4, 8);
  light(F, F.L / 2, 2.4, 0.3, 4.8, { door: true, glass: 0x4a2f20 }), ring(F, F.L / 2, 1.2, 0.35, -0.1, 0.25, 8, WHITE), F.S.prism(F.quad(F.L / 2 - 0.9, F.L / 2 + 0.9, -1.6, 0.1), 13.2, 16.2, wall, { pat: [ARCHED, 1.8, 2.6], from: 13.4, lit: 0 }), cross(S, F.at(F.L / 2, -0.7), 16.2, 1.6);
}
/** The Anglican church, 1878: a piece of an English village, of grey stone with a steep roof. */
function anglican(S, [b]) {
  const R = b.rings[0], q = rect(R.slice(3, 7)), wall = 0xb3a78e, F = towards(S, q, [236, -632]), o = { pat: [ROUGH, 0.8, 0.4] };
  S.flood = 0.5;
  gabled(S, q, 0, 5, 5.4, wall, 0x75523f, (F.along() + 90) % 360, o);
  for (const G of S.faces(q)) if (G.L > 14) { row(G, 5, 0.9, 1.9, 4.1, { frame: 0xd8ccb2 }); for (const u of range(0.4, G.L - 0.4, 6)) G.box(u - 0.35, u + 0.35, 0, 0.9, 0, 3.6, wall, o); }
  for (const G of S.faces(q)) if (G.L < 14) row(G, 3, 0.9, 3, 6.6, { from: G.L * 0.28, to: G.L * 0.72, frame: 0xd8ccb2 });
  F.box(F.L / 2 - 0.8, F.L / 2 + 0.8, -0.9, 0.15, 9.8, 12.6, wall, { pat: [ARCHED, 1.5, 2.2], from: 10.1, lit: 0 }), F.S.prism(F.quad(F.L / 2 - 1, F.L / 2 + 1, -1, 0.25), 12.6, 13.8, wall, { shape: 1, rh: 1.1, dir: (F.along() + 90) % 360 });
}

// ---------------------------------------------------------------- the centre
/** Θέατρο Απόλλων, by Ziller, 1872: five arches below, five tall windows between half columns above, and a wall over the cornice. */
function apollon(S, [b]) {
  const q = rect(b.rings[0]), F = towards(S, q, [25.8, -31.7]), wall = 0xe9cf9a, trim = 0xf5efdf, h = 13.2, w = (F.L - 1.6) / 5;
  S.flood = 0.8;
  S.prism(grow(q, 0.12), 0, 0.8, 0xc2b69c), S.prism([F.at(0, -3.4), F.at(F.L, -3.4), ...[F.at(F.L, -30.2), F.at(0, -30.2)]], 0.8, h, wall, { pat: [NEO, 3.8, 6.2], from: 0.8, lit: 0.3, roof: TILE });
  for (const y of [6.7, h - 0.5]) for (const G of S.faces(q)) G.box(-0.2, G.L + 0.2, -0.4, 0.3, y, y + 0.5, trim);
  // the hall of the ground floor behind its arches
  F.box(0, F.L, -3.5, 0, 6.6, h, wall), F.box(0, 0.8, -3.5, 0, 0, 6.6, wall), F.box(F.L - 0.8, F.L, -3.5, 0, 0, 6.6, wall), F.box(0, F.L, -3.4, 0.4, 0, 0.45, 0xd8d0bd);
  for (let k = 0; k < 5; k++) {
    const u = 0.8 + w * (k + 0.5), r = w * 0.36;
    arch(F, u, r, -0.7, 0, 3.6, 6.65, wall), ring(F, u, r, 0.25, -0.1, 0.1, 3.6, trim);
    for (const s of [-1, 1]) F.box(u + s * (r + (w / 2 - r) / 2) - (w / 2 - r) / 2, u + s * (r + (w / 2 - r) / 2) + (w / 2 - r) / 2, -0.7, 0, 0, 6.65, wall), F.box(u + s * r - 0.12 + (s < 0 ? -0.22 : 0.22), u + s * r + 0.12 + (s < 0 ? -0.22 : 0.22), 0, 0.12, 3.4, 3.65, trim);
    light(F, u, 1.5, 0.5, 4, { v: -3.35, door: true, glass: 0x5b3b25, lit: 0.7 });
    light(F, u, 1.7, 8, 11.6, { lit: 0.6, frame: trim, rim: 0.28 }), balcony(F, u - 1.3, u + 1.3, 7.4, { out: 0.7, stone: true, col: trim });
  }
  F.columns(range(0.5, F.L - 0.5, 6), 0.2, 0.32, 7.2, h - 0.45, trim, 10);
  F.box(0.3, F.L - 0.3, -0.6, 0.1, h, h + 1.3, trim), F.box(F.L / 2 - w * 0.9, F.L / 2 + w * 0.9, -0.6, 0.2, h + 1.3, h + 2.3, trim), F.sign('ΑΠΟΛΛΩΝ', F.L / 2, 0.22, h + 1.4, 0.7, 0x5b4b33, { serif: true });
  gabled(S, [F.at(1, -4), F.at(F.L - 1, -4), F.at(F.L - 1, -29.6), F.at(1, -29.6)], h - 0.2, h + 0.2, 3.4, wall, TILE, (F.along() + 90) % 360), flag(F, F.L / 2, -0.3, h + 2.3);
}
/** One of the two fountains of Πλατεία Γεωργίου, cast in 1875: a round basin with lions round its foot, and two bowls. */
function fountain(S, x, z) {
  const c = [x, z], iron = 0x3d5148, p = (r, y0, y1, col = 0xdcd5c4, n = 24) => S.prism(circle(x, z, r, n), y0, y1, col, { flood: 0.6 });
  S.flood = 0.6, S.settle([c]);
  S.prism(circle(x, z, 5.7), 0, 0.75, 0xe2dccd, { holes: [circle(x, z, 5.1)] }), p(5.1, 0, 0.5, 0x5f97a3), p(1.3, 0, 1.4, 0xd4ccba, 8);
  for (const [a, b] of circle(x, z, 2.1, 4)) { const F = S.face(c, [a, b], [x + (b - z), z - (a - x)]); F.box(1.3, 2.7, -0.3, 0.3, 0.4, 1.5, iron), F.box(2.45, 3.05, -0.32, 0.32, 1.15, 1.95, iron); }
  p(0.35, 1.4, 3.1, iron, 10), p(1.7, 3.1, 3.35, iron), p(1.3, 2.9, 3.1, iron), p(0.24, 3.35, 4.7, iron, 10), p(1, 4.7, 4.9, iron), p(0.2, 4.9, 5.9, iron, 8);
  S.block(circle(x, z, 5.8, 8));
}
/** Ρωμαϊκό Ωδείο, of about AD 160, older than the Herodeion: rings of marble seats inside a wall of brick. */
function odeon(S, [b]) {
  const R = b.rings[0], c = [280.2, 331.6], F = S.face(R[1], R[0], mid(R));
  S.flood = 0.8, S.settle(R, 0.3);
  const o = { pat: [ROUGH, 0.36, 0.1] }, to = (k) => R.map((p) => [lerp(c[0], p[0], k), lerp(c[1], p[1], k)]);
  S.prism(R, 0, 8.6, BRICK, { ...o, holes: [to(0.93)], roof: 0xc09a7c });
  for (let k = 0; k < 11; k++) S.prism(to(0.93 - k * 0.055), 0, 7.4 - k * 0.6, 0xe9e2d2, { holes: [to(0.875 - k * 0.055)], roof: 0xf1ecdf });
  S.prism(to(0.33), 0, 0.3, 0xdcd2bd);
  F.box(1, F.L - 1, -1.2, 0, 0, 6.4, BRICK, o); for (const u of range(5, F.L - 5, 5)) F.box(u - 0.8, u + 0.8, -0.1, 0.05, 0, 3, 0x2c221c);
  S.block(R);
}
/** Θέατρον Μπάρρυ, once a storehouse for currants by the sea: stone walls with corners of brick. */
function barry(S, [b]) {
  const q = rect(b.rings[0]), o = { pat: [ROUGH, 0.7, 0.35] };
  S.flood = 0.5, gabled(S, q, 0, 7, 3, STONE, TILE, 0, o);
  for (const F of S.faces(q)) { for (const [a, e] of [[-0.05, 0.6], [F.L - 0.6, F.L + 0.05]]) F.box(a, e, -0.3, 0.08, 0, 7, BRICK, { pat: [ROUGH, 0.36, 0.1] }); row(F, 4, 1.3, 1.2, 4, { frame: BRICK }); }
}
/** Φάρος: the lighthouse at the end of Τριών Ναυάρχων, built in 1999 after the one that stood on the pier until 1972: 13 m of white tower on a broad round foot. */
function lighthouse(S, [b]) {
  const c = mid(b.rings[0].slice(1)), p = (r, y0, y1, col, o, n = 24) => S.prism(circle(...c, r, n), y0, y1, col, o);
  S.flood = 0.9;
  p(9.6, 0, 3.6, 0xd9cdb3, { pat: [ROUGH, 0.8, 0.4] }, 32), p(9.9, 3.5, 3.8, 0xeee7d8, {}, 32), S.prism(circle(...c, 9.7, 32), 3.8, 4.8, 0xf4f1ea, { holes: [circle(...c, 9.4, 32)] });
  for (const F of S.around(circle(...c, 9.6, 12))) light(F, F.L / 2, 1.8, 0.3, 2.7, { v: -0.1, frame: 0xf4f1ea, lit: 0.8, door: true });
  p(3.3, 3.6, 5, 0xd9cdb3, { pat: [ROUGH, 0.8, 0.4] });
  S.skin([[2.7, 5], [2.05, 11.6]].map(([r, y]) => circle(...c, r, 20).map(([x, z]) => [x, y, z])), 0xf6f4ee, { smooth: true, flood: 0.9 });
  p(3, 11.5, 11.8, 0xf6f4ee), S.prism(circle(...c, 2.95, 20), 11.8, 12.7, 0xf6f4ee, { pat: [ARCHED, 0.45, 0.9], from: 11.8, lit: 0, holes: [circle(...c, 2.85, 20)] });
  p(1.5, 11.8, 14, 0xf2e2a8, { pat: [GLASS, 0.8, 2.2], lit: 1, flood: 1 }, 12), p(1.75, 14, 15.4, 0x3f6d58, { shape: 5, rh: 1.4, roof: 0x3f6d58 }, 16), p(0.1, 15.3, 16.6, 0x3a3d3f, {}, 6);
  for (const [u, k] of [[7, 0], [9, 3]]) { const F = S.around(circle(...c, 2.42, 12))[k]; F.box(F.L / 2 - 0.3, F.L / 2 + 0.3, 0, 0.12, u, u + 1.1, 0x2b3238); }
}

// ---------------------------------------------------------------- the castles
const rough = { pat: [ROUGH, 0.9, 0.42], roof: 0xa89a78 };
/** A wall of rubble that goes up and down with its hill, and has lost pieces of its top. */
function rampart(S, pts, { h = 7, t = 1.4, col = RUBBLE, seed = 5, ruin = 1, teeth = false, drop = 1.5 } = {}) {
  const r = dice(seed);
  for (let k = 1; k < pts.length; k++) {
    const L = far(pts[k - 1], pts[k]), n = Math.max(1, Math.round(L / 9));
    for (let i = 0; i < n; i++) {
      const [a, b] = [i / n, (i + 1) / n].map((f) => [lerp(pts[k - 1][0], pts[k][0], f), lerp(pts[k - 1][1], pts[k][1], f)]);
      if (far(a, b) < 0.5) continue;
      const F = S.face(a, b, [a[0] + (b[1] - a[1]), a[1] - (b[0] - a[0])]), y = h + (r() - 0.5) * ruin, z = y - r() * ruin;
      S.settle([a, b], 0);
      if (teeth) { F.box(-0.4, F.L + 0.4, -t, t, -drop, h, col, rough); for (let u = 0.3; u + 1.2 < F.L; u += 2.2) F.box(u, u + 1.2, 0, t, h, h + 1.1, col, rough); }
      else F.slope(-0.4, F.L + 0.4, -t, t, -drop, y, z, col, rough);
    }
  }
}
/** The castle of Patra: Justinian built it after the earthquake of 551 out of what had fallen of the ancient city, and everybody mended it until 1828. The keep stands in the corner towards the mountain, inside a wall of its own. */
function castle(S, [b]) {
  const R = b.rings[0].slice(0, 23);
  S.flood = 0.85;
  rampart(S, [...R, R[0]], { h: 8.4, ruin: 2.2, seed: 11 }), S.block(R);
  for (const [k, r, h] of [[8, 6, 10], [15, 5, 10], [4, 4.6, 9.4], [0, 5.4, 11]]) { const m = mid(R), L = far(R[k], m), c = [0, 1].map((i) => lerp(R[k][i], m[i], 2.2 / L)); S.settle([c], 0), S.prism(circle(...c, r, 14), -2, h, RUBBLE, rough), S.prism(circle(...c, r + 0.15, 14), h - 1.6, h - 1.1, STONE); } // a little inwards: a street runs along the wall
  // the inner castle, with its towers and the high keep
  const inner = [[742, 90], [690, 80], [676, 118], [709.5, 139.5], [742, 90]];
  rampart(S, inner, { h: 12.5, ruin: 0.6, seed: 23, teeth: true });
  for (const [x, z, r, h] of [[690, 80, 5, 15.5], [676, 118, 5.4, 15], [709.5, 139.5, 4.6, 14]]) { S.settle([[x, z]], 0), S.prism(circle(x, z, r, 8), -2, h, RUBBLE, rough); for (const F of S.around(circle(x, z, r, 8))) F.box(F.L * 0.15, F.L * 0.6, -0.9, 0.05, h, h + 1.1, RUBBLE, rough); }
  const keep = [[726, 88], [738, 95], [731, 107], [719, 100]];
  S.settle(keep, 0), S.prism(keep, -2, 20, 0xc2ae88, rough), S.prism(grow(keep, 0.2), 9.6, 10, STONE), S.prism(grow(keep, 0.35), 19.4, 20, STONE);
  for (const F of S.faces(keep)) { for (let u = 0.2; u + 1.4 < F.L; u += 2.5) F.box(u, u + 1.4, -0.9, 0.3, 20, 21.3, 0xc2ae88, rough); F.box(F.L / 2 - 0.4, F.L / 2 + 0.4, 0, 0.06, 13, 15, 0x2a2622); }
  flag(S.faces(keep)[0], 6, -5, 20, 'gr', 7);
}
/** The castle of Ρίο, by Bayezid II in 1499, in three months: low and thick, against guns, with a ditch full of sea round it. */
function rioCastle(S, all) {
  S.flood = 0.8;
  for (const b of all) {
  const R = b.rings[0], H = b.rings.slice(1);
  S.prism(R, -1, 6.4, 0xc4b48f, { ...rough, holes: H }), S.prism(grow(R, 0.25), 5.2, 5.6, STONE, { holes: H });
  for (const F of S.around(R)) if (F.L > 6) for (let u = 1.4; u + 3 < F.L; u += 5.4) F.box(u, u + 3, -1.6, 0, 6.4, 7.7, 0xc4b48f, rough);
  }
}

// ---------------------------------------------------------------- later than the war
/** The new archaeological museum, 2009, by Bobotis: long walls of fair concrete, and a dome of titanium in a pool. */
function museum(S, [b]) {
  const R = b.rings[0], glad = { pat: [SLABS, 3, 1.5] };
  S.flood = 0.6, S.prism(R, 0, 8.4, 0xd3cfc4, { ...glad, roof: 0xb9b5aa }), S.prism(grow(R, 0.1), 0, 3.4, 0x2d3a42, { pat: [GLASS, 2.4, 3.4], lit: 0.7 });
  for (const F of S.around(R)) if (F.L > 18) F.box(1, F.L - 1, 0, 0.5, 3.8, 8, 0x9a5f3c, { pat: [SLABS, 0.4, 4] });
  const p = [1478.7, -1889]; // in the round bay of the long wall, with the pool of the map before it. The road to Rio passes 40 m away
  S.prism(circle(...p, 10.6, 28), 0, 10.4, 0xbfc7cc, { shape: 5, rh: 10.2, roof: 0xbfc7cc, flood: 0.8 }), S.block(circle(...p, 10.8, 10));
}

export const LANDMARKS = [
  ['Γέφυρα Χαρίλαος Τρικούπης', BRIDGE, bridge, 9999],
  ['Διόδια Αντιρρίου', ['w142762033'], tolls, 1500],
  ['Άγιος Ανδρέας', ['w10933620'], andreas, 9999],
  ['Παλαιός Άγιος Ανδρέας', ['w50061840'], oldAndreas, 500],
  ['Κωδωνοστάσιο Αγίου Ανδρέα', ['w1300563537'], andreasBells, 700],
  ['Παντοκράτορας', ['w10755028'], pantokrator, 1500],
  ['Παντάνασσα', ['w434914470'], pantanassa, 1500],
  ['Ευαγγελίστρια', ['w208917853'], cathedral, 700],
  ['Καθολική Εκκλησία Αγίου Ανδρέα', ['w208917850'], catholic, 500],
  ['Αγγλικανική Εκκλησία', ['w156060368'], anglican, 400],
  ['Θέατρο Απόλλων', ['w151678149'], apollon, 700],
  ['Σιντριβάνι Πλατείας Γεωργίου, δυτικά', circle(-24.3, -24.7, 6, 8), (S) => fountain(S, -24.3, -24.7), 400],
  ['Σιντριβάνι Πλατείας Γεωργίου, ανατολικά', circle(29.8, 29.1, 6, 8), (S) => fountain(S, 29.8, 29.1), 400],
  ['Ρωμαϊκό Ωδείο', ['w434914468'], odeon, 500],
  ['Θέατρον Μπάρρυ', ['w170480534'], barry, 400],
  ['Φάρος', ['w154525274'], lighthouse, 2500],
  ['Κάστρο της Πάτρας', ['w482489961'], castle, 2500],
  ['Κάστρο του Ρίου', ['r2066909', 'w153109157', 'w153109159'], rioCastle, 1500],
  ['Αρχαιολογικό Μουσείο', ['w151683359'], museum, 700],
];
