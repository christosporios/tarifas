// Where Τσιμισκή begins, with Πολυτεχνείου and Σαλαμίνος, measured on panoramas of 8 and 9 August 2026 (mapillary 1762539841732502, 1095201726164969, 2141833293877116, 1080417001597844, 855654857484209, 1361638225481777, 1401931535444656, 1716520306264565, 2480656815694038).
import { BIG, CAFE, CLOTHES, DOOR, MARKET, OFFICE, PHARMACY, SMALL, ground, plate, says } from './draw.js';

const AT = [-363, -433], up = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat();
/** All four of these houses stand on pillars over the pavement. The wall of the ground floor lies `deep` metres (one number for each wall) behind the outline of the map, and the upper storeys come forward as blocks. Frames: the walls behind as i0, i1 ..., the outline as o0, o1 ... */
const arcaded = (ring, deep) => {
  const n = ring.length, line = (i) => { const [A, B] = [ring[i], ring[(i + 1) % n]], l = Math.hypot(A[0] - B[0], A[1] - B[1]), r = [(A[0] - B[0]) / l, (A[1] - B[1]) / l]; return { p: [B[0] + r[1] * deep[i], B[1] - r[0] * deep[i]], r }; };
  const inner = ring.map(([, , sort], i) => { const [a, b] = [line((i + n - 1) % n), line(i)], x = a.r[0] * b.r[1] - a.r[1] * b.r[0], t = ((b.p[0] - a.p[0]) * b.r[1] - (b.p[1] - a.p[1]) * b.r[0]) / x; return [a.p[0] + a.r[0] * t, a.p[1] + a.r[1] * t, sort]; });
  const frames = {}, len = {}, storeys = {};
  deep.forEach((d, i) => {
    const [A, B] = [inner[i], inner[(i + 1) % n]], l = Math.hypot(A[0] - B[0], A[1] - B[1]), r = [(A[0] - B[0]) / l, (A[1] - B[1]) / l], on = ([x, z]) => [(x - B[0]) * r[0] + (z - B[1]) * r[1], -(x - B[0]) * r[1] + (z - B[1]) * r[0]];
    (frames['i' + i] = { wall: i }), (storeys[i] = [[l, 'blind']]), (len['i' + i] = l);
    if (d) (frames['o' + i] = { wall: i, from: on(ring[(i + 1) % n]), to: on(ring[i]) }), (len['o' + i] = Math.hypot(ring[i][0] - ring[(i + 1) % n][0], ring[i][1] - ring[(i + 1) % n][1]));
  });
  return { ring: inner, frames, storeys, len };
};
/** The storeys over the arcade: a block and the wall before it. */
const block = (f, len, y0, y1, deep, col) => ({ box: [f, 0, len, y0, y1, -deep + 0.02, 0, col], wall: [f, 0, len, y0, y1, 0.02, col] });
/** A slab that runs round the corner, from o0 to o1 out of the walls. */
const slab = (path, y0, y1, o, col) => ({ path, profile: [[0, y0], [o, y0], [o, y1], [0, y1]], col });
const MARBLE = 0xb4b0a7, SHADE = 0x5b5850;
/** Unreadable tags on a pillar. */
const tagged = (seed, back) => [70, 260, (g, w, h) => { ground(g, w, h, back); let s = seed; const die = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let k = 0; k < 7; k++) { (g.strokeStyle = ['#2c2c30', '#4a4a52', '#7a2e34'][k % 3]), (g.lineWidth = 2 + 2 * die()), g.beginPath(); let x = w * (0.15 + 0.3 * die()), y = h * (0.3 + 0.6 * die()); g.moveTo(x, y); for (let q = 0; q < 5; q++) (x += w * 0.16 * (0.4 + die())), g.quadraticCurveTo(x - 6, y - 24 * die(), x, y + 14 * (die() - 0.5)); g.stroke(); } }];

// ---- the hotel Astoria, white, with its balconies like a chessboard
const PALE = 0xd9d4c6, LIGHT = 0xe4e0d4, JOINT = 0xa49f92, AG = 4.4, AF = 2.72, AH = AG + 7 * AF;
const A = arcaded([[-40.2, 14.6, 2], [-34.9, 9.1, 2], [-50.9, -4.5, 1], [-42.8, -14.6, 1], [-24.8, -0.5, 1], [-23.2, 12.6, 1], [-32.2, 21.7, 0]], [0, 0, 0, 2.6, 2.6, 2.6, 0]);
const ALEN = { o3: A.len.o3, o4: A.len.o4, o5: A.len.o5 }, AROUND = [['o5', 0], ['o5'], ['o4'], ['o3']];
/** Balconies [u0, u1] of the storeys that go with the lowest row, and those between. */
const ROWS = { o4: [[[1.9, 6.2], [8.2, 12.3]], [[2, 3.6], [4.9, 9.3], [10.4, 12.2]]], o3: [[[1.8, 3.6], [5.5, 10.3], [11.8, 16.8], [17.9, 21]], [[2.4, 7.1], [8.7, 13.6], [14.9, 20.2]]], o5: [[[4, 6.6], [7.6, 10.2]], [[4.4, 10]]] };
const rows = (f) => up(6, (k) => ROWS[f][k % 2].map(([a, z]) => [f, a, z, AG + AF * (k + 1), k + 1])), BAL = ['o3', 'o4', 'o5'].flatMap(rows);
const RIB = { o3: [[2, 4.4], [5, 9.2], [9.9, 13], [13.6, 16.9], [17.5, 20.5]], o4: [[1.9, 4], [4.5, 7], [7.6, 10.2], [10.7, 12.5]], o5: [[4.6, 7], [7.8, 10.2]] };
const hotel = {
  name: 'tsimiski-polytechneiou hotel', at: AT, seed: 19120, levels: 9, gf: AG, fh: AF, back: 0, first: 9, paint: PALE, ring: A.ring, frames: A.frames, storeys: A.storeys,
  plain: [...['i3', 'i4', 'i5'].map((f) => [f, 0, null, -0.8, AG, 0.01, 0x8d887b]), ...['i0', 'i1', 'i2'].map((f) => [f, 0, null, -0.8, AG, 0, PALE]), ...Object.entries(ALEN).map(([f, l]) => block(f, l, AG, AG + 8 * AF, 2.6, PALE).wall)],
  panes: [
    ['i4', 0.6, 2.8, 0.2, 2.7, 0.06, BIG, CAFE, 2], ['i4', 3.4, 7.6, 0.1, 2.8, 0.06, BIG, CAFE, 4], ['i4', 8.2, 10.4, 0.2, 2.7, 0.06, BIG, CAFE, 2], ['i3', 1.5, 6.5, 0.3, 2.6, 0.06, BIG, CAFE, 3], ['i3', 8, 11, 0.3, 2.6, 0.06, BIG, CAFE, 2], ['i3', 12, 13.2, 0, 2.5, 0.06, DOOR], ['i3', 1.5, 13, 3.1, 4.1, 0.06, BIG, OFFICE, 7], ['i5', 3, 9.5, 0.3, 2.6, 0.06, BIG, CAFE, 4],
    ...Object.entries(RIB).flatMap(([f, of]) => of.map(([a, z]) => [f, a, z, AG + 0.95, AG + 2.35, 0.08, BIG, OFFICE, Math.round((z - a) / 0.62), 1])),
    ...BAL.flatMap(([f, a, z, y, k]) => (z - a > 3 ? [[f, a + 0.35, a + 1.5, y + 0.08, y + 2.15, 0.06, BIG, OFFICE, 1, k + 1], [f, z - 1.5, z - 0.35, y + 0.08, y + 2.15, 0.06, BIG, OFFICE, 1, k + 1]] : [[f, a + 0.3, z - 0.3, y + 0.08, y + 2.15, 0.06, BIG, OFFICE, 1, k + 1]])),
    ['o3', 1.5, ALEN.o3 - 1, AH + 0.4, AH + 2.3, 0.06, BIG, OFFICE, 12, 8], ['o4', 1.5, ALEN.o4 - 1.5, AH + 0.4, AH + 2.3, 0.06, BIG, OFFICE, 6, 8], ['o5', 1, ALEN.o5 - 1.5, AH + 0.4, AH + 2.3, 0.06, BIG, OFFICE, 6, 8],
  ],
  boxes: [
    ...Object.entries(ALEN).map(([f, l]) => block(f, l, AG, AG + 8 * AF, 2.6, PALE).box),
    ...BAL.flatMap(([f, a, z, y]) => [[f, a, z, y - 0.14, y + 0.16, 0, 1.3, LIGHT], [f, a, a + 0.06, y + 0.16, y + 0.95, 0.05, 1.28, 0xcfcabc], [f, z - 0.06, z, y + 0.16, y + 0.95, 0.05, 1.28, 0xcfcabc]]),
    // lighter strips of slabs at the corners, and the joints of the band over the pillars
    ...[['o3', 0.1], ['o4', ALEN.o4 - 1.45], ['o4', 0.1], ['o5', ALEN.o5 - 1.45]].flatMap(([f, u]) => [[f, u, u + 1.35, AG, AH, 0, 0.1, LIGHT], ...up(9, (k) => [[f, u, u + 1.35, AG + 2.1 * k + 0.5, AG + 2.1 * k + 0.53, 0.1, 0.12, JOINT]])]), ...Object.entries(ALEN).flatMap(([f, l]) => up(Math.floor(l / 1.05), (k) => [[f, 0.9 + 1.05 * k, 0.93 + 1.05 * k, AG + 0.05, AG + 0.68, 0.1, 0.13, JOINT]])),
    ...Object.entries(ALEN).map(([f, l]) => [f, 0, l, AG, AG + 0.7, 0, 0.1, LIGHT]),
    ...[['o4', 0.2, 1.5], ['o4', 11.6, 13], ['o3', 4.8, 6], ['o3', 10.8, 12], ['o3', 16.6, 17.8], ['o3', 21.6, 22.8], ['o5', 1.2, 2.4], ['o5', 6.8, 7.9]].map(([f, a, z]) => [f, a, z, -0.6, AG, -0.95, -0.02, 0xc2bcab]),
    // the porch
    ['o4', 3.5, 10.3, 3.1, 3.75, -2.5, 1.5, LIGHT], ['o4', 3.5, 4.1, -0.5, 3.1, 0.7, 1.4, LIGHT], ['o4', 9.7, 10.3, -0.5, 3.1, 0.7, 1.4, LIGHT], ['o4', 3, 10.8, -0.5, 0.12, -2.5, 1.6, 0xbdb9ae], ...[5, 7, 9].map((u) => ['o4', u, u + 0.08, -0.3, 6.6, 3.1, 3.18, 0xc9ccce]),
    ['o4', 5.02, 5.06, 5, 6.5, 3.2, 3.75, 0x2f59a8], ['o4', 7.02, 7.06, 5, 6.5, 3.2, 3.7, 0xe6e6e2], ['o4', 9.02, 9.06, 5, 6.5, 3.2, 3.7, 0x2c4fa0],
    ...[7.6, 13, 18.5].map((u) => ['o3', u, u + 2.6, -0.4, 0.55, 0.3, 1, 0xd6d3c9]),
  ],
  sweeps: [slab(AROUND, AH - 0.1, AH + 0.35, 1.7, LIGHT), slab(AROUND, AG + 8 * AF - 0.05, AG + 8 * AF + 0.2, 1.75, 0x3b3a38)],
  rails: [...BAL.map(([f, a, z, y]) => [f, a, z, y + 0.16, 0.85, 1.28, 'bars', 0xb9b4a6]), ...Object.entries(ALEN).map(([f, l]) => [f, -0.6, l + 0.6, AH + 0.35, 0.95, 1.6, 'bars', 0xb9b4a6])],
  boards: [['o4', 5, 9.2, 3.78, 4.66, 0.32, 'astoria', 0.6]],
  pictures: { astoria: [460, 96, (g, w, h) => { ground(g, w, h, '#a29b8a'), says(g, 'AST', w * 0.21, h * 0.54, w * 0.38, 'thin', 84, '#fbfaf5', 400), says(g, 'RIA', w * 0.8, h * 0.54, w * 0.36, 'thin', 84, '#fbfaf5', 400), (g.strokeStyle = '#3a3632'), (g.lineWidth = 5), g.beginPath(), g.arc(w * 0.5, h * 0.42, 27, 0, 7), g.stroke(), (g.fillStyle = '#3a3632'), g.fillRect(w * 0.47, h * 0.36, w * 0.06, h * 0.34), g.fillRect(w * 0.445, h * 0.74, w * 0.11, 7); }] },
  street: [['clear', 'i4', -1.3, 5, 1.5, 'tree'], ['clear', 'o4', 6.6, 5.5, 4, 'tree'], ['clear', 'i4', 10.3, 13.4, 1.5, 'tree'], ['fan', 'o5', 3.4, 1.6, 0.9], ['fan', 'o3', 19.8, 0.65, 0.7]],
  glows: [['o4', 7, 1.2, 4.5, 2.4, 2.1, 1.5], ['o3', 5, 0.5, 3.6, 2, 1.7, 1.1]],
};

// ---- offices behind white slabs over the chemist, and the long house with the upright bars next to it
const OG = 4.4, OF = 2.9, OH = OG + 7 * OF, BAND = 0xdfdedb, GLASS = 0x59636c;
const R = arcaded([[26.4, 31.4, 0], [16.6, 42.8, 2], [9, 36.4, 0], [-0.6, 28.6, 0], [-1.2, 22.2, 1], [12.7, 20.8, 1]], [0, 0, 0, 0, 2.6, 2.6]), RLEN = { o5: R.len.o5, o4: R.len.o4 }, RROUND = [['o5', 0], ['o5'], ['o4']];
const point = {
  name: 'tsimiski-polytechneiou point', at: AT, seed: 19138, levels: 8, gf: OG, fh: OF, back: 0, first: 9, paint: 0xc9c9c7, ring: R.ring, frames: R.frames, storeys: R.storeys,
  plain: [['i4', 0, null, -0.8, OG, 0.01, SHADE], ['i5', 0, null, -0.8, OG, 0.01, SHADE], ...['i0', 'i1', 'i2'].map((f) => [f, 0, null, -0.8, OG, 0, 0xc9c9c7]), ...Object.entries(RLEN).map(([f, l]) => block(f, l, OG, OH, 2.6, GLASS).wall)],
  panes: [
    ...Object.entries(RLEN).flatMap(([f, l]) => up(7, (k) => [[f, 0.15, l - 0.15, OG + OF * k + 1, OG + OF * k + 2.72, 0.08, BIG, OFFICE, Math.round(l / 1.15), k + 1]])),
    ['i4', 5.4, 9.6, 0.1, 2.6, 0.1, BIG, PHARMACY, 3], ['i4', 10.6, 12, 0, 2.6, 0.06, DOOR], ['i4', 0.6, 4.2, 0.1, 2.8, 0.06, BIG, SMALL, 3], ['i5', 1, 6, 0.1, 2.8, 0.06, BIG, CLOTHES, 4], ['i5', 7.2, 14.6, 0.1, 2.8, 0.06, BIG, SMALL, 5],
  ],
  boxes: [
    ...Object.entries(RLEN).map(([f, l]) => block(f, l, OG, OH, 2.6, 0xc9c9c7).box),
    // thin fins between the slabs
    ...Object.entries(RLEN).flatMap(([f, l]) => up(Math.floor(l / 2.3), (k) => [[f, 1.1 + 2.3 * k, 1.17 + 2.3 * k, OG + 1, OH, 0, 0.95, 0xe9e9e7]])),
    ...[['o4', 0.2], ['o4', 6.3], ['o4', 12.4], ['o5', 0.4], ['o5', 5.6], ['o5', 11]].map(([f, u]) => [f, u, u + 0.95, -0.6, OG, -0.95, -0.02, MARBLE]),
    ['i4', 4.9, 5.4, -0.4, 3.9, 0, 0.12, 0x6fc489], ['i4', 9.6, 10.2, -0.4, 3.9, 0, 0.12, 0x6fc489], ['i4', 5.4, 9.6, 2.6, 3.9, 0, 0.12, 0x33463c],
    ...[[3, 1], [7.5, 2], [10, 4], [5, 5]].map(([u, k]) => ['o4', u, u + 0.8, OG + OF * k + 0.5, OG + OF * k + 1.05, 0.3, 0.75, 0xdededa]),
  ],
  sweeps: [slab(RROUND, OG - 0.02, OG + 0.95, 1.05, BAND), ...up(6, (k) => [slab(RROUND, OG + OF * (k + 1) - 0.12, OG + OF * (k + 1) + 0.42, 1.05, BAND)]), slab(RROUND, OH - 0.15, OH + 0.3, 1.05, BAND)],
  rails: Object.entries(RLEN).map(([f, l]) => [f, 0, l, OH + 0.3, 0.8, 0.95, 'bars', 0xb9bcbd]),
  boards: [['o4', 4.4, 11.4, OG + 0.1, OG + 0.85, 1.07, 'alfa', 0.4], ['i4', 5.5, 9.5, 3.3, 3.85, 0.15, 'koncept', 0.9], ['i4', 5.7, 9.3, 2.68, 3.2, 0.15, 'neon', 1.8], ['o4', 13.2, 13.9, 3.2, 3.9, 0.12, 'cross', 1.5]],
  pictures: {
    alfa: [600, 66, (g, w, h) => { ground(g, w, h, '#dfdedb'), says(g, 'Alfa Point', w * 0.34, h * 0.52, w * 0.48, 'didot', 58, '#23337a', 700), says(g, 'INSURANCE', w * 0.79, h * 0.58, w * 0.34, 'plain', 28, '#33448a'); }],
    koncept: plate(400, 55, '#33463c', [['KONCEPT PHARM', 0.54, 'wide', 40, '#f3f6f2']]), neon: plate(360, 52, '#0b2a14', [['ΦΑΡΜΑΚΕΙΟ', 0.54, 'plain', 46, '#4dff78']]),
    cross: [64, 64, (g, w, h) => { ground(g, w, h, '#0d2415'), (g.fillStyle = '#4dff78'), g.fillRect(w * 0.36, h * 0.08, w * 0.28, h * 0.84), g.fillRect(w * 0.08, h * 0.36, w * 0.84, h * 0.28); }],
  },
  glows: [['o4', 7.5, 0.4, 3.4, 1.2, 2.4, 1.4], ['o5', 4, 0.4, 3.2, 2, 1.8, 1.4]],
};
const CONCRETE = 0xcfcbc0, L = arcaded([[-0.6, 28.6, 0], [9, 36.4, 2], [-18, 62.9, 2], [-31.5, 53.1, 1], [-1.2, 22.2, 0]], [0, 0, 0, 2.6, 0]), LL = L.len.o3, WL = L.len.i2;
const long = {
  name: 'tsimiski-polytechneiou long', at: AT, seed: 19139, levels: 8, gf: OG, fh: OF, back: 0, first: 9, paint: CONCRETE, worn: 0.35, ring: L.ring, frames: L.frames, storeys: L.storeys,
  plain: [['i3', 0, null, -0.8, OG, 0.01, 0x4d4a44], ['i2', 0, null, -0.8, OG, 0, CONCRETE], ['i1', 0, null, -0.8, OG, 0, CONCRETE], ['i0', 0, null, -0.8, OG, 0, CONCRETE], block('o3', LL, OG, OH, 2.6, 0x8d918f).wall],
  panes: [
    ...up(7, (k) => [['o3', 0.3, 2.7, OG + OF * k + 0.75, OG + OF * k + 2.75, 0.07, BIG, OFFICE, 2, k + 1], ...[0, 1, 2].map((n) => ['o3', 3.5 + 13.1 * n, 16.6 + 13.1 * n, OG + OF * k + 0.75, OG + OF * k + 2.75, 0.07, BIG, OFFICE, 11, k + 1]), ['i2', 1.2, WL - 1.2, OG + OF * k + 0.75, OG + OF * k + 2.75, 0.07, BIG, OFFICE, 10, k + 1]]),
    ['i3', 0.5, 2.8, 0, 2.6, 0.06, DOOR], ['i3', 5.8, 11.8, 0.1, 2.5, 0.06, BIG, SMALL, 4], ['i3', 19, 23.4, 0.1, 3, 0.06, BIG, CLOTHES, 3], ['i3', 24.4, 27.4, 0.1, 2.7, 0.06, BIG, SMALL, 2], ['i3', 28.4, 32.2, 0.1, 2.7, 0.06, BIG, SMALL, 3], ['i3', 37, 42.6, 0.1, 2.6, 0.12, BIG, MARKET, 4], ['i2', 1.4, 5.6, 0.1, 2.6, 0.14, BIG, MARKET, 3], ['i2', 7, 14.6, 0.1, 2.8, 0.06, BIG, SMALL, 5],
  ],
  boxes: [
    block('o3', LL, OG, OH, 2.6, CONCRETE).box, ['o3', 0, LL, OG - 0.05, OG + 0.72, 0, 0.3, CONCRETE], ['o3', 0, LL, OH - 0.12, OH + 0.75, -0.4, 0.28, CONCRETE], ['i2', 0, WL, OH - 0.12, OH + 0.75, -0.4, 0.28, CONCRETE], ...up(7, (k) => [['i2', 0, WL, OG + OF * k - 0.12, OG + OF * k + 0.72, 0, 0.14, CONCRETE], ...(k ? [['o3', 0, LL, OG + OF * k - 0.12, OG + OF * k + 0.72, 0, 0.14, CONCRETE]] : [])]), ['i2', 0, 1.1, 0, OH, 0, 0.24, CONCRETE], ['i2', WL - 1.1, WL, 0, OH, 0, 0.24, CONCRETE],
    // the upright bars of aluminium
    ...up(17, (k) => [['o3', 3.42 + 2.38 * k, 3.5 + 2.38 * k, OG + 0.7, OH, 0.1, 0.24, 0xe6e6e2]]), ['o3', 2.75, 3.4, OG, OH, 0, 0.3, CONCRETE], ['o3', LL - 0.5, LL, OG, OH, 0, 0.3, CONCRETE],
    ...[[5, 6], [8.5, 5], [12, 6], [12.8, 6], [5.6, 4], [8.8, 4], [12.4, 3], [9, 2], [6, 1], [17.4, 6], [18.3, 6], [17.8, 5], [24, 6], [26, 5], [29, 6], [31, 4], [35.4, 5], [38, 6], [22.4, 3], [10, 0], [36, 2], [28, 2]].map(([u, k]) => ['o3', u, u + 0.85, OG + OF * k + 0.1, OG + OF * k + 0.7, 0.14, 0.6, 0xdad8d0]),
    ...[2.7, 6.4, 13.2, 20, 26.8, 33.6, 41.9].map((u, k) => ['o3', u, u + (k ? 0.85 : 1.1), -0.6, OG, -0.9, -0.02, k === 6 ? 0x6d6c69 : MARBLE]),
    // the shop of all hours, yellow inside and out
    ['i3', 35.8, LL, 2.6, OG, 0, 0.1, 0xe8b21c], ['i3', 36, 37, -0.4, 2.6, 0, 0.1, 0xe8b21c], ['o3', 34.6, 41.8, 3.45, OG - 0.06, -0.12, 0.02, 0xe8b21c], ['i2', 0.05, 6.4, 2.65, 4.3, 0, 0.12, 0xe8b21c], ['i2', 1.1, 6.4, -0.4, 2.65, 0, 0.1, 0xe8b21c],
    ['i3', 5.4, 12.2, 2.55, 3.5, 0, 0.35, 0xcfc4ae], ['i3', 14.6, 17.8, 2.75, 3.4, 0, 0.3, 0xd8d4ca],
  ],
  boards: [
    ['i3', 5.5, 12.1, 2.62, 3.42, 0.37, 'copy', 0.5], ['i3', 14.7, 17.7, 0, 2.7, 0.04, 'shutter'], ['i3', 33, 35.4, 0, 2.8, 0.04, 'shutter'], ['i3', 19, 23.4, 3.1, 3.7, 0.06, 'dark', 0.1],
    ['o3', 37.6, 39.8, 3.32, 4.28, 0.05, 'yes', 1], ['i3', 39, 40.8, 2.72, 3.4, 0.13, 'yes', 1], ['i2', 2.6, 4.8, 2.9, 3.85, 0.15, 'yes', 1], ['o3', 40.1, 41.7, 3.6, 4.15, 0.05, 'open', 0.8], ['o3', 34.9, 37, 3.6, 4.15, 0.05, 'open', 0.8],
    ...[[6.42, 't1'], [13.22, 't2'], [20.02, 't1'], [33.62, 't2']].map(([u, n]) => ['o3', u, u + 0.81, 0, 3, 0.0, n]),
  ],
  pictures: {
    copy: [620, 76, (g, w, h) => { ground(g, w, h, '#cfc4ae'), says(g, 'STUDIO COPY SPEED', w / 2, h * 0.54, w * 0.9, 'wide', 50, '#4b2030', 800); }],
    yes: [200, 90, (g, w, h) => { ground(g, w, h, '#1b1b1e'), [['Y', 0.16, '#f39a1e'], ['E', 0.38, '#e0322e'], ['S', 0.6, '#2f7fd6'], ['!', 0.82, '#7ccf3a']].forEach(([c, x, col]) => says(g, c, w * x, h * 0.42, w * 0.25, 'round', 72, col, 900)), says(g, 'STORES', w * 0.4, h * 0.88, w * 0.6, 'wide', 15, '#f2f2f0'); }],
    open: plate(150, 52, '#1b1b1e', [['open', 0.3, 'round', 26, '#f4f4f2'], ['24 hours', 0.72, 'round', 27, '#f4f4f2']]),
    shutter: [200, 180, (g, w, h) => { ground(g, w, h, '#5f4d49'), (g.fillStyle = '#4a3b38'); for (let y = 0; y < h; y += 7) g.fillRect(0, y, w, 2); }], dark: [200, 30, (g, w, h) => { ground(g, w, h, '#1c1b1b'), (g.fillStyle = '#8b8984'); for (let k = 0; k < 7; k++) g.fillRect(w * (0.18 + 0.09 * k), h * 0.3, w * 0.05, h * 0.42); }],
    t1: tagged(11, '#b4b0a7'), t2: tagged(77, '#b4b0a7'),
  },
  street: [['palm', 'o3', 13, 2.4, 0.8]],
  glows: [['o3', 39, 0.3, 4, 2.6, 2, 0.8], ['i2', 3.5, 1.4, 3.6, 2.6, 2, 0.8], ['o3', 9, 0, 3, 1.8, 1.6, 1.2], ['o3', 25, 0, 3, 1.8, 1.5, 1.1]],
};

// ---- the grey honeycomb over the arcade, with the white and orange house beside it
const CG = 4.6, CF = 3.05, CH = CG + 8 * CF, GREY = 0x7b7f80, ORANGE = 0xb4523c, CREAMY = 0xdcd8cb;
const C = arcaded([[55.7, 22.5, 1], [13.4, -7.3, 1], [12.7, -24.3, 0], [62.7, 13.8, 0]], [2.7, 2.7, 0, 0]), CL = C.len.o0, HL = C.len.o1, GRID = 37;
const CELLS = [...up(9, (k) => [['o0', 0.35 + 4.06 * k, k % 2]]), ['o1', 8.85, 0], ['o1', 12.95, 1]], CW = 3.65;
/** A cell of the grid: a window with round corners deep in the concrete, two black boxes of cooling at the pillar it shares with its neighbour. */
const cell = (left) => [185, 125, (g, w, h) => {
  ground(g, w, h, '#7b7f80');
  const round = (x, y, a, b, r) => { g.beginPath(), g.moveTo(x + r, y), g.lineTo(x + a - r, y), g.quadraticCurveTo(x + a, y, x + a, y + r), g.lineTo(x + a, y + b - r), g.quadraticCurveTo(x + a, y + b, x + a - r, y + b), g.lineTo(x + r, y + b), g.quadraticCurveTo(x, y + b, x, y + b - r), g.lineTo(x, y + r), g.quadraticCurveTo(x, y, x + r, y), g.fill(); };
  (g.fillStyle = '#5f6263'), round(4, 4, w - 8, h - 8, 26), (g.fillStyle = '#3f4a52'), round(14, 16, w - 26, h - 22, 20);
  (g.fillStyle = '#1f2123'), g.fillRect(left ? 6 : w - 66, h - 40, 60, 32), (g.fillStyle = '#34373a'); for (let k = 0; k < 4; k++) g.fillRect((left ? 10 : w - 62), h - 36 + 7 * k, 52, 2);
}];
const TH = [[0.7, 3.95], [4.3, 7.6]];
const comb = {
  name: 'tsimiski-polytechneiou comb', at: AT, seed: 18025, levels: 9, gf: CG, fh: CF, back: 0, first: 9, paint: GREY, ring: C.ring, frames: C.frames, storeys: C.storeys,
  plain: [['i0', 0, null, -0.8, CG, 0.01, 0x4a4844], ['i1', 0, null, -0.8, CG, 0.01, 0x6b665d], ['i3', 0, null, -0.8, CG, 0, GREY], ['o0', 0, GRID, CG, CH, 0.02, GREY], ['o0', GRID, CL, CG, CH, 0.02, CREAMY], ['o1', 0, 8.5, CG, CH, 0.02, CREAMY], ['o1', 8.5, HL, CG, CH, 0.02, GREY]],
  panes: [
    ...CELLS.flatMap(([f, u]) => up(8, (k) => [[f, u + 0.55, u + CW - 0.55, CG + CF * k + 1.05, CG + CF * k + 2.45, 0.08, BIG, OFFICE, 3, k + 1]])),
    ...TH.flatMap(([a, z]) => up(8, (k) => [['o1', a, z, CG + CF * k + 1.15, CG + CF * k + 2.7, 0.06, BIG, OFFICE, 3, k + 1]])),
    ...up(8, (k) => [['o0', 37.8, 41.6, CG + CF * k + 1.4, CG + CF * k + 2.6, 0.06, BIG, OFFICE, 3, k + 1], ['o0', 42.2, 46, CG + CF * k + 1.4, CG + CF * k + 2.6, 0.06, BIG, OFFICE, 3, k + 1], ['o0', 46.6, 51.2, CG + CF * k + 1.4, CG + CF * k + 2.6, 0.06, BIG, OFFICE, 4, k + 1]]),
    ['i1', 0.4, 5.6, 1, 2.6, 0.06, BIG, CAFE, 3], ['i1', 6.2, 7.7, 0, 2.7, 0.06, BIG, SMALL, 2], ['i1', 9.2, 11.6, 0.1, 2.7, 0.06, BIG, CAFE, 2], ['i1', 12.4, 14.2, 0.1, 2.9, 0.06, BIG, CAFE, 2],
    ['i0', 0.4, 6.4, 0.1, 2.9, 0.06, BIG, CAFE, 4], ['i0', 7.4, 13, 0.1, 3, 0.06, BIG, CAFE, 4], ['i0', 14.4, 21.6, 0.1, 2.7, 0.06, BIG, SMALL, 5], ['i0', 22.6, 30, 0.1, 2.7, 0.06, BIG, SMALL, 5], ['i0', 31, 34, 0.1, 2.8, 0.06, BIG, SMALL, 2], ['i0', 35.4, 40.8, 0.1, 2.6, 0.06, BIG, SMALL, 3], ['i0', 41.8, 48.2, 0.1, 3.2, 0.06, BIG, CAFE, 4],
  ],
  boxes: [
    block('o0', CL, CG, CH, 2.7, GREY).box, block('o1', HL, CG, CH, 2.7, GREY).box,
    // the concrete between the cells stands out
    ...up(10, (k) => [['o0', 4.06 * k, 4.06 * k + 0.34, CG, CH, 0, 0.5, GREY]]), ...[8.5, 12.6, HL - 0.42].map((u) => ['o1', u, u + 0.34, CG, CH, 0, 0.5, GREY]), ...up(9, (k) => [['o0', 0, GRID - 0.12, CG + CF * k - (k ? 0.2 : 0), CG + CF * k + 0.25, 0, 0.46, GREY], ['o1', 8.5, HL, CG + CF * k - (k ? 0.2 : 0), CG + CF * k + 0.25, 0, 0.46, GREY]]),
    ...up(9, (k) => [['o1', 0.4, 7.9, CG + CF * k - 0.05, CG + CF * k + 0.3, 0, 0.2, CREAMY]]), ...TH.flatMap(([a, z]) => up(8, (k) => [['o1', a, z, CG + CF * k + 0.35, CG + CF * k + 1.1, 0, 0.1, k % 3 === 1 && a > 4 ? 0xc26a50 : ORANGE]])), ['o1', 0, 0.55, CG, CH, 0, 0.26, CREAMY], ['o1', 3.97, 4.28, CG, CH, 0, 0.24, CREAMY], ['o1', 7.75, 8.5, CG, CH, 0, 0.3, CREAMY],
    ...[[6.4, 6], [6.5, 5], [6.4, 3], [6.5, 1], [2.9, 4], [6.4, 7]].map(([u, k]) => ['o1', u, u + 0.85, CG + CF * k + 0.45, CG + CF * k + 1.05, 0.1, 0.5, 0xe2e0d8]), ['o1', 0.4, 7.9, CH + 1.8, CH + 2, -1.6, 0.1, CREAMY], ...[0.6, 4, 7.4].map((u) => ['o1', u, u + 0.25, CH + 0.2, CH + 1.8, -0.2, 0.05, CREAMY]),
    ...[37.2, 41.75, 46.15, CL - 0.4].map((u) => ['o0', u, u + 0.35, CG, CH, 0, 0.22, 0x9fa9b4]), ...up(8, (k) => [['o0', 39.6, 42.6, CG + CF * k + 0.75, CG + CF * k + 1.35, 0.1, 1, 0xd5d6d3], ['o0', 45.6, 49, CG + CF * k + 0.75, CG + CF * k + 1.35, 0.1, 1, 0xd5d6d3]]),
    ...[[0.1, 0.9], [8.1, 0.95], [16.2, 0.95], [24.4, 0.95], [32.4, 0.95], [37, 1.1], [45.4, 0.9]].map(([u, w]) => ['o0', u, u + w, -0.6, CG, -0.95, -0.02, MARBLE]), ['o1', 8.4, 9.5, -0.6, CG, -0.95, -0.02, MARBLE], ['o1', 12.4, 13.3, -0.6, CG, -0.95, -0.02, MARBLE], ['o1', 0.1, 0.8, -0.6, CG, -0.95, -0.02, CREAMY],
    ['i1', 0.3, 5.7, -0.4, 1, 0, 0.12, 0xe6d9b8], ['i1', 9, 11.8, 2.75, 4.3, 0, 0.1, 0xc9b98f], ['i0', 14.2, 21.8, 2.75, 3.75, 0, 0.3, 0xc4562a], ['i0', 22.4, 30.2, 2.75, 3.75, 0, 0.3, 0xc4562a], ['i0', 35.2, 41, 3.1, 4.1, 0, 0.35, 0x2f86c9], ['i0', 35.2, 41, 2.6, 3.1, 0, 0.2, 0x1d2226],
  ],
  cloths: [['o1', 0.9, 6.3, 4.5, 1.7, 1.7, 0xddd5be], ['o1', 13.2, HL, 4.5, 1.2, 0.55, 0xe5b32c], ['o0', 0, 8, 4.5, 1.2, 0.55, 0xe5b32c], ['o0', 8.6, 16.6, 4.5, 1, 0.45, 0xd68a3a], ['o0', 16.8, 24.8, 4.5, 1, 0.45, 0xdedbd2], ['o0', 25, 33, 4.5, 1, 0.45, 0xd68a3a]],
  boards: [
    ...CELLS.flatMap(([f, u, n]) => up(8, (k) => [[f, u, u + CW, CG + CF * k + 0.27, CG + CF * (k + 1) - 0.21, 0.05, n ? 'left' : 'right']])),
    ['o1', 2.4, 4.8, 3.05, 4.25, 0, 'panda', 0, 'cloth'], ['i1', 0.5, 5.5, 0, 0.95, 0.14, 'pastel', 0.05], ['i1', 9.9, 10.9, 3, 4, 0.12, 'round', 0.9], ['i1', 12.2, 14.4, 3, 3.65, 0.06, 'bruno', 0.8], ['i0', 1.2, 4.4, 3, 3.75, 0.06, 'bruno', 0.8],
    ['i0', 8, 12.4, 3.1, 3.8, 0.06, 'dim', 0.15], ['i0', 14.3, 21.7, 2.8, 3.7, 0.32, 'stihl', 0.5], ['i0', 22.5, 30.1, 2.8, 3.7, 0.32, 'ingco', 0.5], ['i0', 35.3, 40.9, 3.15, 4.05, 0.37, 'opap', 0.9], ['i0', 42.8, 47.2, 3.35, 4.1, 0.06, 'bar', 0.4],
    ...[[8.12, 't1'], [16.22, 't2'], [24.42, 't3'], [32.42, 't1']].map(([u, n]) => ['o0', u, u + 0.9, 0, 3.2, 0, n]), ['o0', 37.05, 38.05, 1.6, 4, 0, 'play', 0.1],
  ],
  pictures: {
    left: cell(true), right: cell(false), t1: tagged(5, '#b4b0a7'), t2: tagged(42, '#b4b0a7'), t3: tagged(1234, '#b4b0a7'),
    // the bear on the awning
    panda: [200, 140, (g, w, h) => { ground(g, w, h, '#ddd5be'), (g.fillStyle = '#4c7d74'); for (const [x, y, r] of [[0.36, 0.16, 13], [0.64, 0.16, 13]]) g.beginPath(), g.arc(w * x, h * y, r, 0, 7), g.fill(); g.beginPath(), g.ellipse(w / 2, h * 0.74, 44, 32, 0, 0, 7), g.fill(), (g.fillStyle = '#eee8d6'), g.beginPath(), g.ellipse(w / 2, h * 0.36, 38, 32, 0, 0, 7), g.fill(), g.beginPath(), g.ellipse(w / 2, h * 0.76, 24, 20, 0, 0, 7), g.fill(), (g.fillStyle = '#4c7d74'); for (const x of [0.42, 0.58]) g.beginPath(), g.ellipse(w * x, h * 0.34, 9, 11, 0, 0, 7), g.fill(); g.beginPath(), g.arc(w / 2, h * 0.47, 5, 0, 7), g.fill(); }],
    pastel: [350, 66, (g, w, h) => { ground(g, w, h, '#e6d9b8'); for (const [x, col] of [[0.02, '#6b3a5e'], [0.3, '#e3b53c'], [0.55, '#79b7bd'], [0.8, '#6b3a5e']]) (g.fillStyle = col), g.beginPath(), g.arc(w * x + 20, h, 34, 0, 7), g.fill(); }],
    round: [90, 90, (g, w, h) => { ground(g, w, h, '#c9b98f'), (g.fillStyle = '#f0c22e'), g.beginPath(), g.arc(w / 2, h / 2, 40, 0, 7), g.fill(), (g.strokeStyle = '#3a3222'), (g.lineWidth = 4), g.beginPath(), g.arc(w / 2, h / 2, 30, 0, 7), g.stroke(), (g.fillStyle = '#3a3222'), g.fillRect(w * 0.4, h * 0.34, w * 0.2, h * 0.32); }],
    bruno: plate(260, 66, '#23211e', [['BRUNO', 0.54, 'wide', 54, '#ece8df']]), dim: [220, 36, (g, w, h) => { ground(g, w, h, '#1c1b1a'), (g.fillStyle = '#77736a'); for (let k = 0; k < 5; k++) g.fillRect(w * (0.24 + 0.11 * k), h * 0.25, w * 0.07, h * 0.5); }],
    stihl: [560, 70, (g, w, h) => { ground(g, w, h, '#c4562a'), g.save(), g.transform(1, 0, -0.18, 1, 10, 0), says(g, 'STIHL', w * 0.34, h * 0.42, w * 0.3, 'wide', 52, '#f6efe6', 900), g.restore(), says(g, 'ΜΗΧΑΝΗΜΑΤΑ ΔΑΣΟΥΣ ΚΗΠΟΥ', w * 0.5, h * 0.87, w * 0.62, 'plain', 14, '#f6efe6'); }],
    ingco: [560, 68, (g, w, h) => { ground(g, w, h, '#c4562a'), says(g, 'INGCO', w * 0.36, h * 0.54, w * 0.3, 'wide', 54, '#2a1c16', 900); (g.fillStyle = '#e9ded2'), g.fillRect(w * 0.03, h * 0.16, w * 0.13, h * 0.68), (g.fillStyle = '#8a4a34'), g.fillRect(w * 0.05, h * 0.3, w * 0.09, h * 0.12), g.fillRect(w * 0.05, h * 0.56, w * 0.07, h * 0.12); }],
    opap: [420, 68, (g, w, h) => { ground(g, w, h, '#2f86c9'), says(g, 'ΟΠΑΠ', w * 0.58, h * 0.54, w * 0.3, 'round', 50, '#ffffff', 800), (g.lineWidth = 7); for (const [x, col] of [[0.36, '#e8b32a'], [0.4, '#ffffff']]) (g.strokeStyle = col), g.beginPath(), g.moveTo(w * x - 12, h * 0.25), g.lineTo(w * x + 8, h * 0.78), g.stroke(); }],
    bar: plate(280, 50, '#1a1918', [['B A R', 0.54, 'thin', 34, '#cfc9ba']]), play: [80, 190, (g, w, h) => { ground(g, w, h, '#b4b0a7'); for (let k = 0; k < 6; k++) (g.fillStyle = ['#2f86c9', '#e9eef2', '#e0a93a'][k % 3]), g.fillRect(4 + (k % 2) * 38, 8 + (k >> 1) * 58, 34, 52); }],
  },
  glows: [['o1', 10.6, 0.3, 3, 2.6, 2, 1], ['o1', 14.6, 0.4, 3.4, 2.6, 2, 1.1], ['o0', 4, 0.3, 3.6, 2.6, 2, 1.1], ['o0', 11, 0, 3, 2, 1.5, 0.9], ['o0', 20, 0, 3.4, 2.2, 1.9, 1.5], ['o0', 28, 0, 3.4, 2.2, 1.9, 1.5], ['o0', 40, 0, 3.2, 1.6, 2, 2.4]],
};
const tail = {
  name: 'tsimiski-polytechneiou tail', at: AT, seed: 18024, levels: 9, gf: CG, fh: CF, back: 0, first: 1, paint: CREAMY, flats: { rail: 'wall', iron: 0xd2cdc0, cloth: false },
  ring: [[12.7, -24.3, 1], [22.6, -29, 1], [56.2, -2.7, 2], [50.6, 4.6, 0]], frames: { N: { wall: 0 }, B: { wall: 1 } }, storeys: { 0: [[10.9, 'blind']], 1: [[42.6, 'flats']] },
  plain: [['N', 0, null, -0.8, CG, 0, CREAMY], ['B', 0, null, -0.8, CG, 0, 0x8f8a7e]],
  panes: [...[[3.2, 6.6], [7, 10.4]].flatMap(([a, z]) => up(8, (k) => [['N', a, z, CG + CF * k + 1.15, CG + CF * k + 2.7, 0.06, BIG, OFFICE, 3, k + 1]])), ['N', 3.2, 9.8, 0.1, 2.9, 0.06, BIG, SMALL, 4], ...up(5, (k) => [['B', 1.6 + 8 * k, 7.6 + 8 * k, 0.1, 2.9, 0.06, BIG, SMALL, 4]])],
  boxes: [...[[3.2, 6.6], [7, 10.4]].flatMap(([a, z]) => up(8, (k) => [['N', a, z, CG + CF * k + 0.35, CG + CF * k + 1.1, 0, 0.1, ORANGE]])), ...up(9, (k) => [['N', 2.6, 10.9, CG + CF * k - 0.05, CG + CF * k + 0.3, 0, 0.2, CREAMY]]), ['N', 6.62, 6.98, CG, CH, 0, 0.24, CREAMY], ['N', 0, 10.9, 3.3, 4.3, 0, 0.2, 0xbdb8aa], ['B', 0, 42.6, 3.3, 4.3, 0, 0.2, 0xbdb8aa]],
  boards: [], pictures: {},
};

// ---- the computer shop with the large white letters
const DG = 7, DF = 3.05, DH = DG + 7 * DF, SAND = 0xd8c9a2, SILL = 0xe2d7b8;
const cosmo = {
  name: 'tsimiski-polytechneiou cosmodata', at: AT, seed: 26793, levels: 8, gf: DG, fh: DF, back: 0, first: 9, paint: SAND,
  ring: [[-14.9, -46.3, 1], [-13.5, -46.2, 1], [-12.8, -38.4, 1], [-19.3, -29.5, 1], [-31.8, -38.6, 0], [-27.8, -44.2, 1], [-25.2, -42.2, 1], [-21.3, -47.6, 1], [-17.2, -45.1, 2]],
  frames: { E: { wall: 1 }, F: { wall: 2 }, T: { wall: 3 } }, storeys: { 1: [[7.83, 'blind']], 2: [[11.02, 'blind']], 3: [[15.45, 'blind']] },
  plain: [['E', 0, null, -0.8, DG, 0, 0x8f897b], ['F', 0, null, -0.8, DG, 0, 0x8f897b], ['T', 0, null, -0.8, DG, 0, 0x8f897b]],
  panes: [
    ...up(7, (k) => [['F', 0.15, 4.7, DG + DF * k + 0.75, DG + DF * k + 2.7, 0.06, BIG, OFFICE, 4, k + 1], ['E', 0.4, 7.7, DG + DF * k + 0.75, DG + DF * k + 2.7, 0.06, BIG, OFFICE, 6, k + 1], ['T', 0.3, 15.3, DG + DF * k + 0.75, DG + DF * k + 2.7, 0.06, BIG, OFFICE, 12, k + 1]]),
    ['F', 0.2, 10.8, 4.6, 6.6, 0.06, BIG, OFFICE, 7], ['T', 0.3, 15.2, 4.6, 6.6, 0.06, BIG, OFFICE, 10], ['E', 0.3, 7.6, 4.6, 6.6, 0.06, BIG, OFFICE, 5], ['F', 2.7, 5.2, 0.1, 3, 0.06, BIG, SMALL, 2], ['F', 6.2, 7.8, 0.1, 3, 0.06, BIG, SMALL, 1], ['F', 5.25, 6.15, 0, 2.7, 0.06, DOOR], ['E', 0.8, 4, 0.1, 2.8, 0.06, BIG, SMALL, 2], ['T', 11.6, 15, 0.1, 3, 0.06, BIG, SMALL, 3], ['T', 5.6, 9.6, 0.1, 3, 0.06, BIG, SMALL, 3],
  ],
  boxes: [
    ...up(8, (k) => [['E', 0, 7.83, DG + DF * k - 0.2, DG + DF * k + 0.7, 0, 0.12, SILL], ['T', 0, 15.45, DG + DF * k - 0.2, DG + DF * k + 0.7, 0, 0.12, SILL], ['F', 0, 4.85, DG + DF * k - 0.2, DG + DF * k + 0.7, 0, 0.12, SILL]]), ['F', 4.85, 11.02, DG, DH + 0.7, 0, 0.2, SAND],
    ...[[2.3, 5], [3.1, 2], [0.5, 3]].map(([u, k]) => ['F', u, u + 0.85, DG + DF * k + 0.75, DG + DF * k + 1.3, 0.1, 0.5, 0xe6e4dc]), ...[[2, 4], [3.6, 3], [5.6, 3], [1.2, 2]].map(([u, k]) => ['E', u, u + 0.85, DG + DF * k + 0.75, DG + DF * k + 1.3, 0.1, 0.5, 0xe6e4dc]),
    ...[['F', 11.02], ['T', 15.45], ['E', 7.83]].flatMap(([f, l]) => [[f, 0, l, 3.75, 4.35, 0, 0.9, 0x343a7c], [f, 0, l, 4.35, 4.45, 0, 1, 0xd6d8dc], [f, 0, l, 3.1, 3.7, 0, 0.25, 0x5b5750]]),
    // the scaffold that carries the letters
    ...up(5, (k) => [['F', 0.5 + 2.4 * k, 0.56 + 2.4 * k, 4.45, 7, 0.75, 0.81, 0xc9cbcc]]), ['F', 0.3, 10.3, 6.9, 6.97, 0.75, 0.81, 0xc9cbcc], ...[0.2, 7.9].map((u) => ['F', u, u + 0.45, -0.4, 3.1, 0, 0.2, 0xb9b4a6]),
  ],
  boards: [['F', 0.3, 10.2, 4.6, 6.5, 0.95, 'big', 1.1], ['T', 9.6, 15.2, 4.75, 6.3, 0.95, 'big', 1.1], ['F', 0.2, 10.8, 3.15, 3.65, 0.27, 'line', 0.3], ['T', 0.3, 15.2, 3.15, 3.65, 0.27, 'line', 0.3], ['F', 0.7, 2.6, 0, 3.05, 0.04, 'shutter'], ['F', 8.4, 10.7, 0, 3.05, 0.04, 'shutter'], ['T', 1, 5, 0, 3.05, 0.04, 'shutter'], ['T', 9.9, 11.4, 0, 3.05, 0.04, 'shutter'], ['F', 0.2, 4.6, DG + 0.78, DG + 2.65, 0.08, 'film', 0.05]],
  pictures: {
    big: [640, 122, (g, w, h) => { ground(g, w, h, '#394347'), (g.font = says(g, '', 0, 0, 1, 'wide', 112, '#fff', 900) || g.font), (g.strokeStyle = '#3440c8'), (g.lineWidth = 8), (g.lineJoin = 'round'), g.strokeText('Cosmodata', w / 2, h * 0.54, w * 0.96), says(g, 'Cosmodata', w / 2, h * 0.54, w * 0.96, 'wide', 112, '#ffffff', 900); }],
    line: plate(640, 32, '#5b5750', [['COMPUTERS    cosmodata    PERIPHERALS & IT SOLUTIONS', 0.54, 'plain', 20, '#e8e5dc']]),
    shutter: [180, 200, (g, w, h) => { ground(g, w, h, '#a9a69c'), (g.fillStyle = '#8f8c82'); for (let y = 0; y < h; y += 7) g.fillRect(0, y, w, 2); }],
    // pale film with large letters on the panes over the sign, the middle ones run into each other
    film: [300, 128, (g, w, h) => { ground(g, w, h, '#cfccc4'), (g.strokeStyle = '#56565a'), (g.lineWidth = 15); g.beginPath(), g.moveTo(w * 0.08, h * 0.28), g.lineTo(w * 0.27, h * 0.74), g.moveTo(w * 0.27, h * 0.28), g.lineTo(w * 0.08, h * 0.74), g.stroke(), g.beginPath(), g.ellipse(w * 0.43, h * 0.52, 25, 20, 0.5, 0, 7), g.stroke(), g.beginPath(), g.ellipse(w * 0.59, h * 0.52, 25, 20, 0.5, 0, 7), g.stroke(), g.beginPath(), g.moveTo(w * 0.76, h * 0.76), g.lineTo(w * 0.76, h * 0.28), g.lineTo(w * 0.93, h * 0.74), g.lineTo(w * 0.93, h * 0.26), g.stroke(); (g.fillStyle = '#e2d7b8'); for (const x of [0.25, 0.5, 0.75]) g.fillRect(w * x - 2, 0, 4, h); }],
  },
  glows: [['F', 5, 1.2, 4, 2.2, 2.2, 2.3], ['T', 12, 1.2, 3.4, 2.2, 2.2, 2.2]],
};

export const PORTRAITS = { '19_25': { 19120: hotel, 19138: point, 19139: long, 18025: comb, 18024: tail, 26793: cosmo } };
