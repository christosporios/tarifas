// The white office tower on Κηφισίας with the Κωτσόβολος pavilion at its foot. Measured on Mapillary 406739538223466, 450217683687471, 524944222724459 and 5327592224022120 (July 2022).
// The ring is the core of the tower alone, so that from afar it has the right shape; the pavilion and the low wings of the map's outline are boxes round it.
import { BIG, OFFICE, SHOP, SMALL, ground, says } from './draw.js';

const AT = [2948, -2220];
/** a: metres along the avenue from the north end of the map's front, d: metres behind that front. */
const at = (a, d, sort) => [+(5.4 - 0.366 * a + 0.93 * d).toFixed(2), +(-13.7 + 0.93 * a + 0.366 * d).toFixed(2), sort];
const dice = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;

const MARBLE = 0xb3a9a0, DARK = 0x35322f, PLUM = 0x4d4954, LOUVRE = '#b39b6f';
const GF = 7.7, FH = 3.35, BAND = 2.2, OUT = 1.7;
const bands = Array.from({ length: 15 }, (_, k) => +(GF + FH * k).toFixed(2));

function marble(g, w, h) {
  ground(g, w, h, '#b3a9a0'); const r = dice(23);
  for (let k = 0; k < 150; k++) (g.fillStyle = ['rgba(120,104,92,.10)', 'rgba(255,250,240,.12)', 'rgba(150,120,105,.10)'][k % 3]), g.fillRect(w * r(), h * 0.5 * r() * (k % 2), 2 + 7 * r(), h);
  for (const x of [0.07, 0.36, 0.64, 0.93]) (g.fillStyle = '#8d847b'), g.fillRect(w * x, 0, 2, h), (g.fillStyle = '#dcd6cd'), g.fillRect(w * x - 2, h * 0.72, 6, h * 0.28);
  (g.fillStyle = 'rgba(60,50,45,.25)'), g.fillRect(0, h - 3, w, 3);
}
function sign(g, w, h) {
  ground(g, w, h, '#c4122f'); g.save(), g.translate(w / 2, h * 0.53), g.scale(1, 1.35), says(g, 'ΚΩΤΟΒΟΛΟΣ', 0, 0, w * 0.9, 'plain', h * 0.62, '#f6f3f1', 900), g.restore();
}
function strip(g, w, h) { // its line of small print cannot be read
  ground(g, w, h, '#b3132c'); const r = dice(5); (g.fillStyle = 'rgba(245,235,235,.8)'); for (let x = w * 0.06; x < w * 0.93;) { const a = 6 + 20 * r(); g.fillRect(x, h * 0.4, a, h * 0.24), (x += a + 5); }
}
const slats = (g, w, h) => { ground(g, w, h, '#6d5d42'); (g.fillStyle = LOUVRE); for (let y = 1; y < h; y += 6) g.fillRect(0, y, w, 3.6); (g.strokeStyle = LOUVRE), (g.lineWidth = 6), g.strokeRect(0, 0, w, h); };
const lattice = (g, w, h) => { ground(g, w, h, '#4a4d50'); (g.fillStyle = '#b9bcbc'); for (let y = 2; y < h; y += 8) g.fillRect(0, y, w, 4); };
const panel = (g, w, h) => { ground(g, w, h, '#aaa9ab'); (g.strokeStyle = '#85848a'), (g.lineWidth = 2); g.strokeRect(1, 1, w - 2, h - 2), g.beginPath(), g.moveTo(w * 0.5, 0), g.lineTo(w * 0.5, h), g.stroke(); };
const poster = (back, a, b) => (g, w, h) => {
  ground(g, w, h, '#6b2832'), (g.fillStyle = back), g.fillRect(w * 0.1, h * 0.07, w * 0.8, h * 0.86);
  (g.fillStyle = a), g.beginPath(), g.ellipse(w * 0.5, h * 0.55, w * 0.22, h * 0.14, 0, 0, 7), g.fill(), (g.fillStyle = b), g.fillRect(w * 0.2, h * 0.16, w * 0.6, h * 0.09), g.fillRect(w * 0.1, h * 0.82, w * 0.8, h * 0.1);
};

// [frame, from, to] of the bands of marble; they pass each other at the corners without lying in one another
const round = [['N', -OUT, 23.4], ['L', OUT, 22], ['M', -OUT, 3.3], ['K', 0, 22.8], ['R', -OUT, 25 + OUT], ['S', 0, 22.3], ['T', 0, 22.5]];
const faces = [['N', -OUT, 23.4], ['L', OUT, 23.7], ['K', -OUT, 24.5], ['S', -OUT, 22.3], ['T', 0, 24.2]];
// the long south side is cut in two (S, T): everything must stand within 20 m of a corner of the ring
const glass = [['N', 0.3, 21.4, 7], ['L', 0.3, 21.7, 7], ['M', 0.3, 3, 1], ['K', 0.3, 22.5, 7], ['R', 0.3, 24.7, 8], ['S', 0.3, 22, 7], ['T', 0.3, 22.2, 7]];

const tower = {
  name: 'kifisias-h1 tower', at: AT, seed: 9982, levels: 15, gf: GF, fh: FH, back: 0, first: 1, paint: DARK, slab: [0.1, DARK],
  ring: [at(25.6, 3.7, 1), at(3.9, 3.7, 2), at(3.9, 25.7, 2), at(0.6, 25.7, 2), at(0.6, 48.5, 2), at(25.6, 48.5, 2), at(25.6, 26, 2)],
  frames: { N: { wall: 0 }, L: { wall: 1 }, M: { wall: 2 }, K: { wall: 3 }, R: { wall: 4 }, T: { wall: 5 }, S: { wall: 6 }, P: { wall: 0, from: [-5.9, 3.7], to: [27.9, 3.7] } },
  storeys: { 0: [[21.7, 'blind']], 1: [[22, 'blind']], 2: [[3.3, 'blind']], 3: [[22.8, 'blind']], 4: [[25, 'blind']], 5: [[22.5, 'blind']], 6: [[22.3, 'blind']] },
  plain: ['N', 'L', 'M', 'K', 'R', 'S', 'T'].map((f) => [f, 0, null, -0.8, GF, 0, 0x6f6a66]),
  panes: [
    ...bands.slice(0, 14).flatMap((y, k) => glass.map(([f, a, z, n]) => [f, a, z, y + BAND - 0.3, y + FH, 0.04, BIG, OFFICE, n, k + 1])),
    ['N', 0.3, 21.4, 6.35, GF, 0.04, BIG, OFFICE, 7],
    ['P', 8.3, 12.6, 0.05, 4.1, 0.05, SHOP, SMALL, 3], ['P', 13.1, 16.6, 0.05, 4.1, 0.05, SHOP, SMALL, 2], ['P', 16.8, 19, 0.05, 4.1, 0.05, BIG, SMALL, 2], ['P', 19.2, 23.5, 0.05, 4.1, 0.05, SHOP, SMALL, 3],
  ],
  boxes: [
    ...bands.flatMap((y) => round.map(([f, a, z]) => [f, a, z, y, y + BAND, 0, OUT, MARBLE])),
    ['P', 0, 33.8, -0.8, 6.3, -20, 0, PLUM],
    // the low wings behind, which only the map shows
    ['P', -7.2, 2.6, -0.8, 4, -62.3, -20.02, 0xb9b2a6], ['P', 2.62, 32.4, -0.8, 4, -69, -48.52, 0xb9b2a6],
    ['P', 6.4, 26.5, 4.12, 4.32, 0, 0.9, 0x3b3841], ['P', 10.8, 22, 5.2, 7.4, 0, 0.3, 0xa50f27],
    ...[12.65, 16.62, 19.02].map((u) => ['P', u, u + 0.16, -0.4, 4.12, 0, 0.12, 0x2b292e]),
  ],
  boards: [
    ...bands.flatMap((y) => faces.map(([f, a, z]) => [f, a, z, y, y + BAND, OUT + 0.03, 'kifisias-h1 marble'])),
    ['P', 10.8, 22, 5.2, 7.4, 0.33, 'kifisias-h1 sign', 0.6], ['P', 12.8, 19.7, 4.36, 4.7, 0.95, 'kifisias-h1 strip', 0.2],
    ['P', 0.4, 1.7, 0.7, 5.6, 0.05, 'kifisias-h1 slats'], ['P', 1.7, 9.4, 4.95, 5.6, 0.05, 'kifisias-h1 row'], ['P', 23.4, 31.6, 4.95, 5.6, 0.05, 'kifisias-h1 row'], ['P', 31.6, 33.2, 0.7, 5.6, 0.05, 'kifisias-h1 slats'],
    ['P', 6.7, 8.3, 0, 4.1, 0.05, 'kifisias-h1 panel'], ['P', 23.7, 26.3, 0, 4.1, 0.05, 'kifisias-h1 panel'],
    ['P', 8.3, 12.6, 0.1, 1.3, 0.08, 'kifisias-h1 lattice'], ['P', 19.2, 23.5, 0.1, 1.3, 0.08, 'kifisias-h1 lattice'],
    ['P', 2.4, 3.6, 2, 3.9, 0.06, 'kifisias-h1 white'], ['P', 4.1, 5.3, 2, 3.9, 0.06, 'kifisias-h1 blue'], ['P', 27.3, 28.5, 2, 3.9, 0.06, 'kifisias-h1 green'], ['P', 29.1, 30.3, 2, 3.9, 0.06, 'kifisias-h1 white'],
  ],
  pictures: {
    'kifisias-h1 marble': [700, 62, marble], 'kifisias-h1 sign': [700, 138, sign], 'kifisias-h1 strip': [480, 24, strip], 'kifisias-h1 slats': [80, 270, slats], 'kifisias-h1 row': [460, 40, slats],
    'kifisias-h1 panel': [120, 220, panel], 'kifisias-h1 lattice': [200, 60, lattice],
    'kifisias-h1 white': [110, 170, poster('#dfe3e4', '#7f8e95', '#a8232f')], 'kifisias-h1 blue': [110, 170, poster('#2f86c4', '#e9cf45', '#e9cf45')], 'kifisias-h1 green': [110, 170, poster('#58b56a', '#e7efe6', '#d2455a')],
  },
  rails: [['P', 1, 8, 0.1, 1.05, 12.7, 'bars', 0x2a3350], ['P', 9.5, 19, 0.15, 1.1, 9, 'bars', 0x3b2a28], ['P', 21.5, 32.5, 0.15, 1.1, 9, 'bars', 0x3b2a28], ['P', -0.4, 3.3, 0.1, 0.9, 9, 'bars', 0xc9a92e]],
  street: [['clear', 'P', -1.9, 16, 4, 'stuff'], ['clear', 'P', 33, 14, 3, 'stuff'], ['planter', 'P', 5, 9.9]],
  glows: [['P', 16, 1.4, 5, 3, 2.4, 1.4]],
};

export const PORTRAITS = { '29_18': { 9982: tower } };
