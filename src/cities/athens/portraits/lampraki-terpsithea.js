// Γρηγορίου Λαμπράκη in Piraeus, south of Βασιλέως Γεωργίου: on the west side the bank behind green glass at the corner, Marks & Spencer, the long house of Goody's and Public, the yellow block over the pedestrian street, the society of the Kefalonians and the old grey house beside it; on the east side the old
// house of an English school. Drawn by eye from Mapillary pictures of October 2018, up the street (583025829268453, 448565053111357, 313755920155163, 373613677354241, 129065825849651, 301252491569905, 287573316413247, 3051225088433963, 476865170258612, 495173405016830) and from the car's side
// (426063415232708, 483151103110362, 819215749016354, 1080429199117187, 371264354316436, 513718456452680). Nothing was straightened: widths are scaled so that each front fills the map's wall, heights go by the doors and the neighbours. Trees hide much of the ground floors; the backs are in no photograph.
import { BIG, CLOTHES, OFFICE, SMALL, entrance, ground, says } from './draw.js';

const AT = [-7530, 3910], many = (n, f) => Array.from({ length: n }, (_, k) => f(k));
const box = (g, col, x, y, w, h) => ((g.fillStyle = col), g.fillRect(x, y, w, h));
const plain = (col) => (g, w, h) => ground(g, w, h, col);
const shutters = (frame, col, dark) => (g, w, h) => { ground(g, w, h, frame); for (const x of [5, w / 2 + 1]) { box(g, col, x, 5, w / 2 - 6, h - 10); for (let y = 9; y < h - 8; y += 6) box(g, dark, x + 3, y, w / 2 - 12, 2); } };
/** Panes in a frame, across and down. */
const panes = (frame, a, b, n, m) => (g, w, h) => { ground(g, w, h, frame); for (let k = 0; k < n; k++) for (let j = 0; j < m; j++) box(g, (k * 2 + j) % 3 ? a : b, 3 + (k * (w - 3)) / n, 3 + (j * (h - 3)) / m, (w - 3) / n - 3, (h - 3) / m - 3); };
/** Letters on a plain board. */
const board = (col, text, ink, face = 'plain', high = 0.6, weight = 800) => (g, w, h) => { ground(g, w, h, col); says(g, text, w / 2, h / 2, w * 0.9, face, h * high, ink, weight); };

// --- the bank at the corner: bands of green glass before dark windows, white pillars below ---
const G1 = 5, F1 = 3.3, A1 = 14.56, B1 = 31.71, MINT = 0xa5c2ba, sides1 = [['E', A1], ['S', B1]];
const bank = {
  name: 'lampraki-terpsithea bank', at: AT, seed: 28263, levels: 7, gf: G1, fh: F1, back: 0, first: 99, paint: 0xd9d8d0, worn: 0.1,
  ring: [[-52.7, 61.4, 2], [-47.5, 65, 2], [-45.8, 62.5, 0], [-34.2, 70.5, 1], [-42.5, 82.5, 1], [-68.6, 64.5, 1], [-60.3, 52.5, 0], [-51, 58.9, 2]], frames: { E: { wall: 3 }, S: { wall: 4 } }, storeys: { 3: [[A1, 'blind']], 4: [[B1, 'blind']] },
  plain: sides1.map(([f]) => [f, 0, null, -0.8, G1, 0, 0xc9c8c0]),
  panes: [['E', 1, 4.6, 0.1, 3.4, 0.04, BIG, OFFICE, 1], ['E', 5.4, 9.2, 0.1, 3.4, 0.04, BIG, OFFICE, 2], ['E', 10, 13.6, 0.1, 3.4, 0.04, BIG, OFFICE, 3], ...many(6, (k) => ['S', 1 + k * 5.1, 5.1 + k * 5.1, 0.1, 3.4, 0.04, BIG, OFFICE, k + 1])],
  boxes: sides1.flatMap(([f, l]) => [
    ...many(Math.round(l / 4.9) + 1, (k) => { const u = Math.min((k * l) / Math.round(l / 4.9), l - 0.7); return [f, u, u + 0.7, -0.8, G1, 0, 0.5, 0xe4e3dc]; }),
    ...many(7, (k) => [f, k % 7 ? -0.05 : 0, l + 0.05, G1 + k * F1 - 0.35, G1 + k * F1 - 0.2, 0, 1.15, 0x6d7673]), ...many(6, (k) => [f, -1.15, l + 1.15, G1 + k * F1 - 0.2, G1 + k * F1 + 1.35, 1.05, 1.15, k % 2 ? MINT : 0x9bbab2]), [f, -1.15, l + 1.15, G1 + 6 * F1 - 0.2, G1 + 6 * F1 + 0.9, 1.05, 1.15, MINT],
  ]),
  boards: [...sides1.flatMap(([f, l]) => many(6, (k) => [f, 0.1, l - 0.1, G1 + k * F1 + 0.1, G1 + k * F1 + 2.9, 0.05, f === 'E' ? 'ribbon' : 'long'])), ['E', 5.2, 9.4, 3.55, 4.35, 0.08, 'alpha', 0.3], ['S', 26, 30, 3.55, 4.35, 0.08, 'alpha', 0.3]],
  pictures: { ribbon: [420, 80, panes('#8c9592', '#2c3436', '#48585a', 10, 1)], long: [900, 80, panes('#8c9592', '#2c3436', '#48585a', 22, 1)], alpha: [240, 46, board('#1f3560', 'ALPHA BANK', '#f0f1f2')] },
  glows: [['E', 7, 1.6, 4, 3, 2, 1.4]],
};

// --- Marks & Spencer: white, a tall bay of glass under an arch in the middle ---
const PALE = 0xe0ded5, G2 = 6, F2 = 3.7, TOP2 = G2 + 3 * F2, L2 = 13.46;
const spencer = {
  name: 'lampraki-terpsithea spencer', at: AT, seed: 28266, levels: 4, gf: G2, fh: F2, back: 0, first: 99, paint: PALE, worn: 0.2,
  ring: [[-34.2, 70.5, 2], [-60.3, 52.5, 1], [-52.6, 41.5, 0], [-26.5, 59.4, 1]], frames: { E: { wall: 3 } }, storeys: { 3: [[L2, 'blind']] },
  plain: [['E', 0, null, -0.8, G2, 0, 0xcfcdc4]],
  panes: [['E', 1.9, 4.6, 0, 3.3, 0.04, BIG, CLOTHES, 1], ['E', 5, 8.5, 0, 3.3, 0.04, BIG, CLOTHES, 2], ['E', 8.9, 11.6, 0, 3.3, 0.04, BIG, CLOTHES, 3]],
  boxes: [
    ...[0.2, 12.2].map((u) => ['E', u, u + 1, -0.8, 4.4, 0, 0.5, PALE]), ...[4.62, 8.52].map((u) => ['E', u, u + 0.36, -0.8, 4.2, 0, 0.7, 0xd2d0c7]), ['E', 0, L2, 3.4, 4.1, 0, 0.3, 0xbab8af], ['E', 0, L2, 4.1, 4.6, 0, 1.2, PALE], ['E', 0.6, L2 - 0.6, 4.6, 6, 0, 1.4, 0xf0efea],
    // the bay, its arch in steps, and flat pillars to both sides
    ['E', 4.5, 9, 6.3, 13.2, 0, 0.55, 0xc9c5b6], ...many(5, (k) => { const a = ((k + 0.5) / 5) * 1.45, x = 2.25 * Math.cos(a); return ['E', 6.75 - x, 6.75 + x, 13.2 + k * 0.42, 13.62 + k * 0.42, 0, 0.4, 0xc9c5b6]; }),
    ...[3.7, 9].map((u) => ['E', u, u + 0.75, 6, TOP2 - 0.4, 0, 0.35, PALE]), ['E', -0.05, L2 + 0.05, TOP2 - 0.4, TOP2, 0, 0.3, PALE], ['E', 3.2, 10.3, TOP2 - 1.6, TOP2 + 1.3, 0.4, 0.6, 0xf0efea], ['E', 0, L2, TOP2, TOP2 + 0.9, -0.4, 0, PALE],
  ],
  boards: [['E', 4.7, 8.8, 6.5, 13.1, 0.58, 'bay', 0.5], ...[1.2, 10.7].map((u) => ['E', u, u + 1.6, 7, 13, 0.05, 'tall']), ['E', 11.1, 11.9, 14.6, 16, 0.05, 'dark'], ['E', 1, 12.4, 4.7, 5.9, 1.43, 'name', 0.1], ['E', 3.3, 10.2, TOP2 - 1.5, TOP2 + 1.2, 0.63, 'two', 0.1]],
  pictures: {
    bay: [150, 240, panes('#a5a79e', '#b9b49a', '#8d9a9a', 4, 7)], tall: [60, 220, panes('#d2d2ca', '#a9b8b8', '#93a4a6', 2, 5)], dark: [40, 70, plain('#6a675e')], name: [480, 52, board('#f0efea', 'MARKS & SPENCER', '#1e1f21', 'plain', 0.6, 500)],
    two: [260, 102, (g, w, h) => { ground(g, w, h, '#f0efea'), says(g, 'MARKS &', w / 2, h * 0.29, w * 0.8, 'plain', h * 0.36, '#1e1f21', 500), says(g, 'SPENCER', w / 2, h * 0.71, w * 0.8, 'plain', h * 0.36, '#1e1f21', 500); }],
  },
  glows: [['E', 6.7, 1.7, 4.5, 3, 2.1, 1.7], ['E', 6.7, 9.5, 2, 3, 1.4, 1]],
};

// --- the long house of Goody's: cream fins and brick red pillars over one balcony, a dark red pergola on the roof; and Public at its northern end ---
const CREAM = 0xd9cfa8, BRICK = 0x9c4f35, G3 = 4.8, F3 = 5.2, TOP3 = G3 + F3, L3 = 37.37, P3 = 27.6;
const arcade = {
  name: 'lampraki-terpsithea arcade', at: AT, seed: 29920, levels: 2, gf: G3, fh: F3, back: 0, first: 99, paint: CREAM, worn: 0.25,
  ring: [[-31.4, 10.7, 2], [-5.2, 28.7, 1], [-26.5, 59.4, 0], [-52.6, 41.5, 1]], frames: { E: { wall: 1 } }, storeys: { 1: [[L3, 'blind']] },
  plain: [['E', 0, null, -0.8, G3, 0, 0x8d8468]],
  panes: [...many(5, (k) => ['E', 0.7 + k * 5.4, 5.3 + k * 5.4, 0, 3, 0.04, BIG, SMALL, k + 1]), ['E', 28.6, 32.2, 0, 3.4, 0.04, BIG, SMALL, 7], ['E', 32.8, 36.6, 0, 3.4, 0.04, BIG, SMALL, 8]],
  boxes: [
    ...many(6, (k) => ['E', k * 5.4, k * 5.4 + 0.55, -0.8, 3.9, 0, 0.25, CREAM]), ['E', 0, P3, 3.1, 3.9, 0, 0.3, 0x3b2f2a], ['E', 0, P3, G3 - 0.25, G3, 0, 1.3, 0xe0d8b8],
    // the bays of the upper storey
    ...many(16, (k) => ['E', 0.1 + k * 1.72, 0.42 + k * 1.72, G3, TOP3 - 0.4, 0, 0.4, 0xe3dbb8]), ...[5, 11.9, 18.8, 25.7].map((u) => ['E', u, u + 1.05, G3, TOP3 - 0.4, 0, 0.5, BRICK]), ['E', 0, P3, TOP3 - 0.4, TOP3, 0, 0.75, 0xe0d8b8], ['E', 0, P3, TOP3, TOP3 + 0.15, 0, 0.85, 0x7d8a90],
    // on the roof
    ...many(6, (k) => ['E', 0.6 + k * 5.2, 1.2 + k * 5.2, TOP3 + 0.15, TOP3 + 2.3, -0.7, -0.1, 0xe9e7de]), ['E', 0, P3, TOP3 + 2.3, TOP3 + 2.5, -5, 0.3, 0x5b2622], ['E', 0, P3, TOP3 + 0.15, TOP3 + 2.3, -5.2, -5, 0x6d3a30],
    // Public
    ['E', P3, L3, TOP3 - 0.5, TOP3 + 2.6, -9, 0, CREAM], ['E', P3, L3, 3.5, 4.4, 0, 0.8, 0xc2482a], ['E', P3 - 0.1, L3 + 0.05, TOP3 + 2.6, TOP3 + 2.85, -9, 0.3, 0xe0d8b8], ['E', P3, P3 + 0.5, -0.8, TOP3 + 2.6, 0, 0.35, CREAM], ['E', L3 - 0.5, L3, -0.8, TOP3 + 2.6, 0, 0.35, CREAM],
  ],
  rails: [['E', 0.05, P3 - 0.05, G3, 0.95, 1.2, 'bars', 0x23221f]],
  cloths: [['E', 0.6, 5.4, 3.9, 1.5, 0.7, 0x8f908c], ['E', 16.8, 21.4, 3.9, 1.5, 0.7, 0x5a2a26]],
  boards: [
    ...many(16, (k) => k).filter((k) => ![3, 7, 11, 15].includes(k)).map((k) => ['E', 0.45 + k * 1.72, 1.8 + k * 1.72, G3 + 0.05, G3 + 2.5, 0.05, 'door']), ['E', 8.5, 14, 3.15, 3.85, 0.33, 'goodys', 0.3],
    ...[29.3, 31.9, 34.5].map((u) => ['E', u - 0.6, u + 0.6, G3 + 0.4, G3 + 2, 0.05, 'door']), ['E', 29.6, 31.1, 5.2, 12, 0.5, 'banner', 0.1], ['E', 33.2, 34.7, 5.2, 12, 0.5, 'banner', 0.1], ['E', 28.4, 36.6, 3.6, 4.35, 0.83, 'public', 0.3],
  ],
  pictures: {
    door: [66, 120, panes('#e6e4da', '#77868a', '#4c5a5e', 2, 3)], goodys: [300, 38, board('#3b2f2a', "GOODY'S", '#d2352b', 'brush', 0.9)], public: [420, 38, board('#c2482a', 'Public', '#f5f1ea', 'soft', 0.8)],
    banner: [70, 316, (g, w, h) => { ground(g, w, h, '#c2482a'), g.save(), g.translate(w / 2, h * 0.6), g.rotate(-Math.PI / 2), says(g, 'Public', 0, 0, h * 0.5, 'soft', w * 0.62, '#f5f1ea', 700), g.restore(); }],
  },
  glows: [['E', 11, 1.6, 5, 3, 2.1, 1.7], ['E', 32.5, 1.7, 4.5, 3, 2.1, 1.7]],
};

// --- the yellow block of offices at the pedestrian street: rows of windows, each with its air conditioner ---
const LEMON = 0xddd59a, G4 = 4.7, F4 = 3.15, TOP4 = G4 + 5 * F4, L4 = 38.41, M4 = 31.73;
const us4 = many(14, (k) => 1.6 + k * 2.71), ns4 = many(11, (k) => 1.9 + k * 2.79), mid4 = (u) => u > 15 && u < 23.5;
const lemon = {
  name: 'lampraki-terpsithea lemon', at: AT, seed: 28046, style: 5, levels: 6, gf: G4, fh: F4, back: 0, first: 99, paint: LEMON, worn: 0.3,
  ring: [[-12.1, 19.4, 2], [-21.1, 13.2, 2], [-23.2, 16.3, 0], [-31.4, 10.7, 1], [-9.5, -20.8, 2], [16.6, -2.9, 1], [-5.2, 28.7, 0], [-14.3, 22.5, 2]], frames: { E: { wall: 5 }, N: { wall: 4 } }, storeys: { 5: [[L4, 'blind']], 4: [[M4, 'blind']] },
  plain: [['E', 0, null, -0.8, G4, 0, 0xc9c0a0], ['N', 0, null, -0.8, G4, 0, 0xc9c0a0]],
  panes: [...many(8, (k) => ['E', 0.8 + k * 4.75, 4.6 + k * 4.75, 0, 3, 0.04, BIG, k % 3 ? SMALL : CLOTHES, k + 1]), ['N', 0.7, 4.8, 0, 3, 0.04, BIG, SMALL, 9], ...[7, 12, 17, 22, 27].map((u, k) => ['N', u, u + 3.6, 0, 2.9, 0.04, BIG, k % 2 ? CLOTHES : SMALL, k + 1])],
  boxes: [
    ...[['E', L4], ['N', M4]].flatMap(([f, l]) => [[f, 0, l, G4 - 0.4, G4 - 0.1, 0, 0.35, 0xb5ab88], [f, -0.5, l + 0.5, TOP4 - 0.05, TOP4 + 0.15, 0, 0.8, 0x6f6448]]), ['E', 32.6, L4 + 0.1, 3, 4.2, 0, 0.5, 0x3a3b3d], ['N', -0.1, 5.3, 3, 4.2, 0, 0.5, 0x3a3b3d],
    ...many(5, (f) => us4.filter((u) => !mid4(u)).filter((u, k) => (k * 3 + f) % 4).map((u) => ['E', u - 0.42, u + 0.42, G4 + f * F4 + 0.25, G4 + f * F4 + 0.8, 0.05, 0.42, 0xd0cfc6])).flat(), ...many(5, (f) => ns4.filter((u, k) => (k + f) % 3).map((u) => ['N', u - 0.42, u + 0.42, G4 + f * F4 + 0.25, G4 + f * F4 + 0.8, 0.05, 0.42, 0xd0cfc6])).flat(),
    ...many(4, (f) => ['E', 15.6, 22.9, G4 + (f + 1) * F4 - 0.2, G4 + (f + 1) * F4, 0, 1.2, 0xd6cd98]),
  ],
  rails: many(4, (f) => ['E', 15.65, 22.85, G4 + (f + 1) * F4, 0.95, 1.15, 'plain', 0xd6cd98]), cloths: [['E', 32.8, L4 - 0.1, 4.2, 1.9, 1, 0x55575a]],
  boards: [...many(5, (f) => us4.map((u) => ['E', u - 0.6, u + 0.6, G4 + f * F4 + (mid4(u) && f ? 0.05 : 0.95), G4 + f * F4 + 2.5, 0.04, 'window'])).flat(), ...many(5, (f) => ns4.map((u) => ['N', u - 0.6, u + 0.6, G4 + f * F4 + 0.95, G4 + f * F4 + 2.5, 0.04, 'window'])).flat(), ['N', 0.3, 5, 3.1, 4.1, 0.53, 'everest', 0.3]],
  pictures: { window: [62, 80, panes('#dcdacb', '#6d7a7c', '#465457', 2, 2)], everest: [240, 52, board('#3a3b3d', 'everest', '#d8283a', 'soft', 0.8)] },
  glows: [['E', 35.5, 1.6, 3.5, 3, 2.1, 1.6], ['N', 2.5, 1.6, 3.5, 3, 2.1, 1.6]],
};

// --- the society of the Kefalonians: white frames round yellow loggias, over a band with its name ---
const SNOW = 0xe6e6e1, SUN = 0xd3bf3e, G5 = 7.6, F5 = 3.1, L5 = 13.75, TOP5 = G5 + 4 * F5;
const society = {
  name: 'lampraki-terpsithea society', at: AT, seed: 16455, levels: 6, gf: G5, fh: F5, back: 0, first: 99, paint: SNOW, worn: 0,
  ring: [[29.6, -45.2, 0], [40.2, -38.2, 1], [32.5, -26.7, 0], [21.9, -33.8, 2]], frames: { E: { wall: 1 } }, storeys: { 1: [[L5, 'blind']] },
  plain: [['E', 0, null, -0.8, G5, 0, 0xcfcfca]],
  panes: [['E', 0.4, 3.4, 0, 2.7, 0.04, BIG, CLOTHES, 1], ['E', 4, 8, 0, 2.7, 0.04, BIG, CLOTHES, 2], ['E', 8.6, 12.9, 0, 2.7, 0.04, BIG, CLOTHES, 3], ['E', 3.9, 12.9, 4, 5.6, 0.04, BIG, OFFICE, 4]],
  boxes: [
    ['E', 0.2, 3.6, 2.9, 5.3, 0, 0.55, 0x6d2f3a], ['E', 0, L5, 3.4, 3.8, 0, 0.35, SNOW], ['E', 2.8, L5 + 0.05, 5.9, 7.6, 0, 1.3, SNOW], ...many(4, (k) => ['E', 8.4 + k * 0.62, 13 - k * 0.62, 3.5 + k * 0.42, 3.92 + k * 0.42, 0, 0.75, 0xeeeeea]),
    ['E', 2.8, L5, G5, G5 + 2.8, 0, 0.03, SUN], ...many(3, (f) => ['E', 2.8, L5, G5 + (f + 1) * F5 - 0.12, G5 + (f + 1) * F5 + 1, 0, 0.75, f % 2 ? 0xcab83c : SUN]), ['E', 0, 2.8, G5, TOP5 + 1.6, 0, 0.2, SNOW],
    ...many(5, (k) => { const u = 2.8 + (k * (L5 - 3.15)) / 4; return ['E', u, u + 0.35, G5, TOP5 + 0.1, 0, 1.3, SNOW]; }), ['E', 2.8, L5, TOP5, TOP5 + 0.35, 0, 1.3, SNOW], ['E', 0, L5, TOP5 + F5 - 0.2, TOP5 + F5 + 0.1, 0, 0.9, SNOW],
  ],
  rails: [['E', 2.85, L5, TOP5 + 0.35, 0.9, 1.25, 'glass', 0xb9c9c6]], cloths: [['E', 3.9, 8.1, 3.4, 1.3, 0.7, 0xb0aa9b], ['E', 8.5, 13, 3.4, 1.3, 0.7, 0xb0aa9b]],
  boards: [...many(4, (f) => many(4, (k) => { const u = 3.2 + (k * (L5 - 3.15)) / 4; return ['E', u + 0.2, u + 2.05, G5 + f * F5 + (f ? 1 : 0.9), G5 + f * F5 + 2.7, 0.06, 'dark']; })).flat(), ...many(3, (f) => ['E', 0.8, 1.9, G5 + f * F5 + 0.9, G5 + f * F5 + 2.3, 0.22, 'dark']), ['E', 3.6, L5 - 0.4, 6.05, 7.45, 1.33, 'name'], ['E', 0.4, 3.4, 3, 3.8, 0.58, 'nodus', 0.2]],
  pictures: {
    dark: [70, 70, panes('#8f8f88', '#33393b', '#4e595b', 2, 1)], nodus: [190, 50, board('#6d2f3a', 'nodus', '#e2566a', 'soft', 0.9)],
    name: [560, 80, (g, w, h) => { ground(g, w, h, '#e6e6e1'), says(g, 'ΑΔΕΛΦΟΤΗΤΑ', w * 0.26, h * 0.28, w * 0.36, 'slab', h * 0.34, '#4c4d4e', 600), says(g, 'ΚΕΦΑΛΛΗΝΩΝ ΚΑΙ ΙΘΑΚΗΣΙΩΝ ΠΕΙΡΑΙΩΣ', w * 0.5, h * 0.72, w * 0.94, 'slab', h * 0.34, '#4c4d4e', 600); }],
  },
  glows: [['E', 7.5, 1.4, 5, 2.6, 2, 1.5]],
};

// --- the old grey house: white stones at its corners and round its windows, tiles along the edge ---
const LEAD = 0x7d8087, CHALK = 0xe2e2dc, G6 = 4.7, F6 = 4.1, TOP6 = G6 + F6, L6 = 9.88, ms6 = [1.9, 4.94, 7.98];
const grey = {
  name: 'lampraki-terpsithea grey', at: AT, seed: 16461, style: 1, levels: 2, gf: G6, fh: F6, back: 0, first: 99, paint: LEAD, worn: 0.1,
  ring: [[53.9, -58.5, 1], [48.3, -50.3, 0], [35.2, -59.1, 0], [40.7, -67.3, 0]], frames: { E: { wall: 0 } }, storeys: { 0: [[L6, 'blind']] },
  plain: [['E', 0, null, -0.8, G6, 0, CHALK]],
  panes: ms6.map((m, k) => ['E', m - 0.75, m + 0.75, 0.1, 3.1, 0.04, BIG, SMALL, k + 1]),
  boxes: [
    ...many(9, (k) => (k % 2 ? 0.45 : 0.7)).flatMap((w, k) => [['E', 0, w, -0.2 + k * 0.98, 0.72 + k * 0.98, 0, 0.1, CHALK], ['E', L6 - w, L6, -0.2 + k * 0.98, 0.72 + k * 0.98, 0, 0.1, CHALK]]), ['E', 0, L6, G6 - 0.3, G6 - 0.08, 0, 0.2, CHALK], ['E', -0.05, L6 + 0.05, TOP6 - 0.35, TOP6, 0, 0.45, CHALK],
    ...ms6.flatMap((m) => [['E', m - 0.85, m - 0.6, G6 + 0.35, G6 + 3.05, 0, 0.12, CHALK], ['E', m + 0.6, m + 0.85, G6 + 0.35, G6 + 3.05, 0, 0.12, CHALK], ['E', m - 0.95, m + 0.95, G6 + 3.05, G6 + 3.3, 0, 0.22, CHALK]]), ['E', 3.6, 6.3, G6 - 0.08, G6 + 0.1, 0, 0.95, CHALK], ['E', 6.9, 9.1, 3.35, 4.15, 0, 0.18, 0xf0f1ee],
  ],
  rails: [['E', 3.65, 6.25, G6 + 0.1, 0.95, 0.9, 'ornate', 0x2f3234]],
  boards: [...ms6.map((m, k) => ['E', m - 0.6, m + 0.6, G6 + (k === 1 ? 0.12 : 0.4), G6 + 3.05, 0.05, 'sash']), ['E', 7, 9, 3.4, 4.1, 0.21, 'cosmote', 0.3], ...[0.55, 3.4, 6.45].map((u) => ['E', u, u + 0.5, 0.2, 3, 0.07, 'green'])],
  pictures: { sash: [66, 136, panes('#dcdcd6', '#7d8a8d', '#56646a', 2, 3)], cosmote: [170, 60, board('#f0f1ee', 'COSMOTE', '#3f9b45', 'soft', 0.5)], green: [40, 180, (g, w, h) => { ground(g, w, h, '#f0f1ee'), (g.fillStyle = '#7ec242'), g.beginPath(), g.ellipse(w * 0.5, h * 0.72, w * 0.3, h * 0.22, 0.3, 0, 7), g.fill(); }] },
  glows: [['E', 5, 1.6, 3.5, 2.6, 2, 1.4]],
};

// --- the old house of the English school, across the street: two storeys of about 1900 behind the trees ---
const IVORY = 0xd2cab2, G7 = 4.6, F7 = 4.2, TOP7 = G7 + F7, L7 = 12.68, ms7 = [1.7, 4.8, 7.9, 11];
const school = {
  name: 'lampraki-terpsithea school', at: AT, seed: 1157, style: 5, levels: 2, gf: G7, fh: F7, back: 0, first: 99, paint: IVORY, worn: 0.3,
  ring: [[69.1, -17.9, 0], [57.1, -26.1, 1], [64.2, -36.6, 0], [76.3, -27.7, 2]], frames: { W: { wall: 1 } }, storeys: { 1: [[L7, 'blind']] },
  plain: [['W', 0, null, -0.8, G7, 0, IVORY]],
  panes: [['W', 0.6, 3.4, 0, 2.9, 0.04, BIG, SMALL, 1], ['W', 6.4, 9.2, 0, 2.9, 0.04, BIG, SMALL, 2], ['W', 9.7, 12.2, 0, 2.9, 0.04, BIG, SMALL, 3], ...entrance('W', 4.2, 5.6, 3.1, { wood: 0x4c4138, jamb: 0xe2dcc8 }).panes],
  boxes: [
    ...entrance('W', 4.2, 5.6, 3.1, { wood: 0x4c4138, jamb: 0xe2dcc8 }).boxes, ['W', 0, L7, G7 - 0.3, G7 - 0.05, 0, 0.2, 0xe2dcc8], ['W', -0.05, L7 + 0.05, TOP7 - 0.4, TOP7, 0, 0.5, 0xe2dcc8], ['W', 0.2, L7 - 0.2, TOP7, TOP7 + 1.3, -0.1, 0.15, 0xe4e3dc],
    ...ms7.flatMap((m) => [['W', m - 0.88, m - 0.62, G7 + 0.1, G7 + 2.9, 0, 0.12, 0xe2dcc8], ['W', m + 0.62, m + 0.88, G7 + 0.1, G7 + 2.9, 0, 0.12, 0xe2dcc8], ['W', m - 1, m + 1, G7 + 2.9, G7 + 3.12, 0, 0.28, 0xe2dcc8]]), ['W', 3.9, 8.8, G7 - 0.05, G7 + 0.13, 0, 0.95, 0xe2dcc8],
  ],
  rails: [['W', 3.95, 8.75, G7 + 0.13, 0.95, 0.9, 'ornate', 0x34383a]],
  boards: [...ms7.map((m) => ['W', m - 0.62, m + 0.62, G7 + 0.16, G7 + 2.9, 0.05, 'shut']), ['W', 0.4, L7 - 0.4, TOP7 + 0.1, TOP7 + 1.2, 0.18, 'english', 0.1]],
  pictures: { shut: [66, 136, shutters('#e2dcc8', '#50565c', '#3a3f45')], english: [520, 48, board('#e4e3dc', 'English Academy', '#6d7f93', 'slab', 0.8)] },
};

/** By piece of the map, and there by the number the map has for the house. */
export const PORTRAITS = { '-13_42': { 28263: bank, 28266: spencer, 29920: arcade, 28046: lemon }, '-12_42': { 16455: society, 16461: grey, 1157: school } };
