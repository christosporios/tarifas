// Εθνικής Αμύνης and Τσόπελα, measured on panoramas of 4 May 2026, a Monday (mapillary 1733654044713310, 1479868893086627, 1678890483123407, 1718157229358033, 2167549984011936, 996101386128582, 1282491830145843, 4264115140521998, 831955879461721), and the side of Τσόπελα on photographs of 9 June 2018 (554572885563601, 1145113612635494).
import { BIG, CAFE, OFFICE, SMALL, entrance, ground, plate, says } from './draw.js';

const AT = [774, 580], up = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat();
const frame = (f, u0, u1, y0, y1, col, o = 0.14, w = 0.12) => [[f, u0 - w, u0, y0 - w, y1 + w, 0, o, col], [f, u1, u1 + w, y0 - w, y1 + w, 0, o, col], [f, u0, u1, y1, y1 + w, 0, o, col], [f, u0, u1, y0 - w, y0, 0, o, col]];

// ---- the flats at the corner, yellow between white fins, over the café with the green awning
const YOLK = 0xf0d9a0, FIN = 0xf2ece0, SLATE = 0x4b5150, G = 4.9, H = 3.05, WL = 11.88, SL = 28.5, y = (k) => G + H * k;
const FINS = [0, 3.72, 7.55, 11.36], BAYS = [[0.5, 3.72], [4.24, 7.55], [8.07, 11.36]];
const way = entrance('W', 9.7, 11.3, 3.2, { wood: 0x5d4a35, leaves: 2, glass: 0.1, light: 0.6, jamb: 0xe0d5ba });
const cafe = {
  name: 'amynis-tsopela cafe', at: AT, seed: 7119, levels: 9, gf: G, fh: H, back: 0, first: 1, paint: YOLK, slab: [0.2, 0xf4efe4], flats: { rail: 'bars', iron: 0xf0ede4, cloth: 0xc9b294 },
  ring: [[19.6, 40.5, 2], [6.3, 30.9, 0], [8.2, 28.4, 0], [-1.6, 21.3, 1], [5.4, 11.7, 1], [28.5, 28.4, 0]], frames: { W: { wall: 3 }, S: { wall: 4 } }, storeys: { 3: [[WL, 'blind']], 4: [[23, 'flats'], [SL, 'blind']] },
  plain: [['W', 0, null, -0.8, G, 0, 0xe6dfcf, 0], ['S', 0, null, -0.8, G, 0, 0xe6dfcf, 0]],
  panes: [
    ...way.panes, ['W', 0.9, 3.5, 0.9, 3.2, 0.1, BIG, CAFE, 2], ['W', 4.2, 5.5, 0.1, 3.3, 0.1, BIG, CAFE, 2], ['W', 6.2, 8.7, 0.9, 3.2, 0.1, BIG, CAFE, 2], ['S', 23.2, 25, 0.9, 3.1, 0.08, BIG, CAFE, 2], ['S', 25.6, 27.5, 0.9, 3.1, 0.08, BIG, CAFE, 2], ['S', 20.2, 22, 0.1, 3.1, 0.08, BIG, CAFE, 2],
    ['S', 14.2, 19.2, 0.1, 3, 0.06, BIG, SMALL, 3], ['S', 7.6, 13.4, 0.1, 3, 0.06, BIG, OFFICE, 3], ['S', 0.8, 6.8, 0.1, 3, 0.06, BIG, SMALL, 3], ...up(8, (k) => BAYS.map(([a, z], n) => ['W', a + (n + k) % 2 * 0.5 + 0.5, z - 0.4 - ((n + k + 1) % 2) * 0.4, y(k) + 0.15, y(k) + 2.4, 0.05, BIG, OFFICE, 2, k + 1])),
  ],
  boxes: [
    ...way.boxes, ...FINS.map((u) => ['W', u, u + 0.52, G, y(8), 0, 1.25, FIN]), ...up(9, (k) => (k ? BAYS : [[0, WL]]).map(([a, z]) => ['W', a, z, y(k) - 0.12, y(k) + 0.1, 0, 1.2, 0xf4efe4])),
    // rolled blinds, brown and pale, at different heights
    ...up(8, (k) => BAYS.map(([a, z], n) => ['W', a + ((n + k) % 2) * 0.5 + 0.5, z - 0.4 - ((n + k + 1) % 2) * 0.4, y(k) + 2.4 - [0.3, 1.1, 0.6, 1.7][(k * 3 + n) % 4], y(k) + 2.4, 0.05, 0.12, [0x8a5f40, 0xd9cdb4, 0x96704f][(k + n) % 3]])),
    ['W', -0.6, 9.3, 4.25, 4.5, 0, 1.6, 0xe9e4d8], ['S', 19.3, SL + 1.4, 4.25, 4.5, 0, 1.5, 0xe9e4d8], ['S', 0, 19.3, 3.9, 4.15, 0, 1.3, 0xe0d9ca], ['W', 0, 0.75, -0.4, 4.25, 0, 0.22, 0xf0ece2], ['W', 9, 9.5, -0.4, 4.9, 0, 0.2, 0xf4f0e6], ['W', 11.4, WL, -0.4, 4.9, 0, 0.2, 0xf4f0e6],
    ['W', 0.75, 9, 3.35, 4.25, 0, 0.12, SLATE], ['W', 0.75, 9, -0.4, 0.85, 0, 0.16, SLATE], ...[[3.55, 4.15], [5.55, 6.15], [8.72, 9]].map(([a, z]) => ['W', a, z, -0.2, 3.35, 0, 0.16, SLATE]), ...[1.77, 2.63, 7.03, 7.87].map((u) => ['W', u - 0.03, u + 0.03, 0.85, 3.3, 0.1, 0.16, SLATE]), ...[[0.9, 3.5], [6.2, 8.7]].map(([a, z]) => ['W', a, z, 2.4, 2.47, 0.1, 0.16, SLATE]), ['W', 4.2, 5.5, 2.45, 2.55, 0.1, 0.18, SLATE], ['W', 4.2, 5.5, 0, 0.7, 0.1, 0.15, SLATE],
    ...[3.85, 5.85, 8.8].map((u) => ['W', u - 0.1, u + 0.1, 2.5, 2.9, 0.16, 0.36, 0x1f2222]),
    ...[[23.2, 25], [25.6, 27.5], [20.2, 22]].flatMap(([a, z]) => [...frame('S', a, z, a < 21 ? 0.1 : 0.9, 3.1, SLATE), ['S', a, z, 2.35, 2.42, 0.08, 0.14, SLATE]]), ...[0, 6.95, 13.6, 19.4, 22.3, 27.9].map((u) => ['S', u, u + 0.6, -0.4, 4.2, 0, 0.2, 0xf0ece2]),
    // the blind strip of the side has a small vent in every storey
    ...up(8, (k) => [['S', 25.4, 25.9, y(k) + 1.3, y(k) + 1.8, 0, 0.03, 0xb9b2a4]]),
  ],
  cloths: [['W', 0.8, 9, 4.2, 1.9, 0.75, 0x47705c, 0.25]],
  rails: up(8, (k) => BAYS.map(([a, z]) => ['W', a, z, y(k) + 0.1, 0.92, 1.18, 'bars', 0xf0ede4])),
  boards: [['W', 4.2, 5.5, 2.55, 3.35, 0.19, 'arch'], ['W', 6.7, 8.2, 3.4, 4.1, 0.14, 'arch']],
  pictures: { arch: [130, 80, (g, w, h) => { ground(g, w, h, '#4b5150'), (g.fillStyle = '#1e2426'), g.beginPath(), g.ellipse(w / 2, h, w * 0.44, h * 0.86, 0, Math.PI, 0), g.fill(), (g.strokeStyle = '#4b5150'), (g.lineWidth = 5); for (const a of [0.25, 0.5, 0.75]) g.beginPath(), g.moveTo(w / 2, h), g.lineTo(w / 2 - 70 * Math.cos(a * Math.PI), h - 80 * Math.sin(a * Math.PI)), g.stroke(); }] },
  street: [['planter', 'S', 23.6, 1], ['planter', 'S', 26.4, 1]],
  glows: [['W', 2.2, 1.6, 2.8, 2.6, 1.8, 1], ['W', 7.4, 1.6, 2.8, 2.6, 1.8, 1], ['S', 25, 1.6, 4, 2.6, 1.8, 1]],
};

// ---- the society's house, in the colour of sand over a base of marble
const SAND = 0xe2b98a, MARBLE = 0xe4e2da, L2 = 19.12, G2 = 7.6, H2 = 4.2, COL = [2.5, 8.1, 10.8, 13.4, 17.9];
const gate = entrance('W', 2, 4.4, 3.9, { wood: 0x3a2a20, leaves: 2, glass: 0.5, light: 0, jamb: 0x5a4a3c });
const society = {
  name: 'amynis-tsopela society', at: AT, seed: 7120, levels: 6, gf: G2, fh: H2, back: 0, first: 9, paint: SAND, worn: 0.1,
  ring: [[4.4, 33.6, 2], [15.1, 41.3, 0], [7.7, 51.6, 2], [-12.8, 36.8, 1], [-1.6, 21.3, 0], [8.2, 28.4, 2]], frames: { W: { wall: 3 } }, storeys: { 3: [[L2, 'blind']] },
  plain: [['W', 0, null, -0.8, G2, 0, SAND, 0.1]],
  panes: [...gate.panes, ...up(4, (k) => COL.map((u) => ['W', u - 0.75, u + 0.75, G2 + H2 * k + 1.2, G2 + H2 * k + (k === 3 ? 2.7 : 3.6), 0.04, BIG, OFFICE, 2, k + 1])), ...[9.3, 12].map((u) => ['W', u - 0.75, u + 0.75, 2.5, 6.7, 0.04, BIG, OFFICE, 2])],
  boxes: [
    ...gate.boxes, ['W', 5.6, L2, -0.8, 2.3, 0, 0.35, MARBLE], ['W', 5.6, L2, -0.8, 0.3, 0.35, 0.4, 0x8d8f8c], ['W', 0.5, 6, 4.4, 5, 0, 1.2, 0xd9ae80], ['W', 0.5, 1.5, -0.4, 4.4, 0, 0.7, 0x7a5a42], ['W', 4.9, 5.6, -0.4, 4.4, 0, 0.7, 0xd9ae80],
    ...up(4, (k) => [['W', 0.8, 5.7 - k * 0.1, -0.4, 0.62 - k * 0.15, 0, 0.8 + k * 0.32, 0xd3cfc4]]),
    ...up(4, (k) => COL.flatMap((u) => { const a = G2 + H2 * k + 1.2, z = G2 + H2 * k + (k === 3 ? 2.7 : 3.6); return [...frame('W', u - 0.75, u + 0.75, a, z, 0xc99a6c, 0.12, 0.13), ['W', u - 0.95, u + 0.95, a - 0.25, a - 0.13, 0, 0.25, 0xe9cba4], ['W', u - 0.75, u + 0.75, z - [0.5, 2.3, 1.2, 0.3, 2.3][Math.floor(u + k) % 5] * (k === 3 ? 0.5 : 1), z, 0.05, 0.1, 0xb0744a]]; })),
    ...[9.3, 12].flatMap((u) => [...frame('W', u - 0.75, u + 0.75, 2.5, 6.7, 0xeae6da, 0.12, 0.13), ...[3.55, 4.6, 5.65].map((v) => ['W', u - 0.75, u + 0.75, v, v + 0.07, 0.04, 0.1, 0xeae6da]), ['W', u - 0.04, u + 0.04, 2.5, 6.7, 0.04, 0.1, 0xeae6da]]),
    // shallow piers between the windows in the middle, as high as three storeys
    ...[6.75, 9.3, 11.95, 14.55].map((u) => ['W', u, u + 0.32, G2 + 0.9, G2 + H2 * 3, 0, 0.16, 0xe9c49a]),
    ['W', 6.9, 14.8, G2 + 0.1, G2 + 0.35, 0, 1.2, 0xe9cba4], ['W', 16.6, L2, 4.7, 4.95, 0, 1, 0xe9cba4], ['W', 0, L2, G2 + H2 * 5 - 0.3, G2 + H2 * 5 + 0.15, 0, 0.3, 0xe9cba4],
    ...[8.4, 13.2].map((u) => ['W', u, u + 0.05, G2 + 0.6, G2 + 3.4, 1.25, 1.3, 0xd8d8d4]),
  ],
  rails: [['W', 6.95, 14.75, G2 + 0.35, 0.9, 1.15, 'ornate', 0x3a3632], ['W', 16.65, L2, 4.95, 0.9, 0.95, 'bars', 0x3a3632], ['W', 5.5, 5.55, 0.6, 0.9, 1.6, 'bars', 0x55524c]],
  boards: [['W', 15.45, 16.15, 5.6, 25.2, 0.12, 'name'], ['W', 13.25, 14.95, G2 + 2.2, G2 + 3.35, 1.28, 'greek'], ['W', 8.45, 10.05, G2 + 2.2, G2 + 3.35, 1.28, 'europe'], ['W', 4.95, 5.5, 1.5, 2.6, 0.73, 'case', 0.1]],
  pictures: {
    // bronze letters one under the other, on the wall itself
    name: [40, 1120, (g, w, h) => { ground(g, w, h, '#e0b789'), [...'ΕΤΑΙΡΕΙΑ ΜΑΚΕΔΟΝΙΚΩΝ ΣΠΟΥΔΩΝ'].forEach((c, k, all) => says(g, c, w / 2, ((k + 0.5) * h) / all.length, 34, 'didot', 36, '#5a4030')); }],
    greek: [120, 80, (g, w, h) => { ground(g, w, h, '#f2f3f4'), (g.fillStyle = '#1f55a8'); for (let k = 0; k < 9; k += 2) g.fillRect(0, (k * h) / 9, w, h / 9); g.fillRect(0, 0, (h / 9) * 5, (h / 9) * 5), (g.fillStyle = '#f2f3f4'), g.fillRect((h / 9) * 2, 0, h / 9, (h / 9) * 5), g.fillRect(0, (h / 9) * 2, (h / 9) * 5, h / 9); }],
    europe: [120, 80, (g, w, h) => { ground(g, w, h, '#22409a'), (g.fillStyle = '#f0cf3a'); for (let k = 0; k < 12; k++) g.beginPath(), g.arc(w / 2 + 25 * Math.cos(k * 0.5236), h / 2 + 25 * Math.sin(k * 0.5236), 3.2, 0, 7), g.fill(); }],
    case: [50, 100, (g, w, h) => { ground(g, w, h, '#2a2220'), (g.fillStyle = '#dcd6c8'), g.fillRect(6, 8, w - 12, h - 16), (g.fillStyle = '#7f8a94'); for (let k = 0; k < 6; k++) g.fillRect(11, 16 + k * 12, 28 - (k % 3) * 6, 4); }],
  },
  glows: [['W', 3.2, 1.8, 2.6, 3, 1.4, 0.7]],
};

// ---- the office block with blue ribbons of glass, partytura and the café under a frame of black steel
const BAND = 0xd9d2c2, STEEL = 0x26282a, E3 = 19.34, G3 = 7, H3 = 3.1, N3 = 26.8;
const offices = {
  name: 'amynis-tsopela offices', at: AT, seed: 26266, levels: 8, gf: G3, fh: H3, back: 0, first: 9, paint: BAND, worn: 0.25,
  ring: [[-15, -49.4, 1], [6.8, -33.8, 1], [-4.5, -18.1, 2], [-12.6, -23.9, 2], [-6.5, -32.3, 0], [-20.2, -42.1, 1]], frames: { N: { wall: 0 }, E: { wall: 1 }, S: { wall: 2 } }, storeys: { 0: [[N3, 'blind']], 1: [[E3, 'blind']], 2: [[9.96, 'blind']] },
  plain: [['E', 0, null, -0.8, G3, 0, 0xc9c2b3, 0.3], ['N', 0, null, -0.8, G3, 0, 0xbab3a5, 0.3]],
  panes: [
    ['E', 8.6, 13.2, 0, 3.1, 0.06, BIG, CAFE, 4], ['E', 13.9, 18.6, 0, 3.1, 0.06, BIG, CAFE, 4], ['E', 8.4, 18.9, 4.15, 6.5, 0.06, BIG, CAFE, 6, 1], ['N', 0.8, 6, 0, 3.1, 0.06, BIG, CAFE, 4], ['N', 7, 12.6, 0.1, 3, 0.06, BIG, SMALL, 3], ['N', 13.6, 19.2, 0.1, 3, 0.06, BIG, SMALL, 3], ['N', 20.2, 25.8, 0.1, 3, 0.06, BIG, SMALL, 3],
    ...up(7, (k) => [['E', 1.6 + ((k * 5) % 9), 2.95 + ((k * 5) % 9), G3 + H3 * k + 1, G3 + H3 * k + 2.6, 0.1, BIG, OFFICE, 1, k + 1], ['E', 13.6 + ((k * 3) % 4), 14.95 + ((k * 3) % 4), G3 + H3 * k + 1, G3 + H3 * k + 2.6, 0.1, BIG, OFFICE, 1, k + 1], ['N', 8, 25.6, G3 + H3 * k + 1, G3 + H3 * k + 2.6, 0.05, BIG, OFFICE, 11, k + 1]]),
  ],
  boxes: [
    ...up(8, (k) => [['E', 0, E3, G3 + H3 * k - 0.35, G3 + H3 * k + 0.12, 0, 0.45, 0xe2dbcb]]), ...up(7, (k) => [['E', 0, E3, G3 + H3 * k + 0.12, G3 + H3 * k + 0.95, 0, 0.1, 0x8b8c88], ...[2.2, 7.4, 12.1, 16.6].filter((_, n) => (k + n) % 3).map((u, n) => ['E', u + ((k + n) % 2) * 0.9, u + 0.85 + ((k + n) % 2) * 0.9, G3 + H3 * k + 0.2, G3 + H3 * k + 0.8, 0.1, 0.75, 0xe4e2dc])]),
    ['E', 0, 0.5, -0.4, G3 + H3 * 7, 0, 0.5, 0xddd5c4], ['E', E3 - 0.5, E3, G3, G3 + H3 * 7, 0, 0.5, 0xddd5c4],
    // ground floor: the closed front of the bar in brown mosaic under a black board, the old bands over it
    ['E', 0.5, 8, 2.75, 3.6, 0, 0.35, 0x232425], ['E', 0, 8.2, 3.6, 4.15, 0, 1.4, 0xcfc7b6], ['E', 0.5, 8, 5.9, 6.6, 0, 0.3, 0xd6cebd], ['E', 3.6, 4.1, 4.15, 5.9, 0, 0.3, 0xd6cebd], ['E', 0.2, 0.5, -0.4, 2.75, 0, 0.3, 0x3a3532], ['E', 4.1, 4.4, -0.4, 2.75, 0, 0.3, 0x3a3532], ['E', 7.9, 8.4, -0.4, 3.6, 0, 0.4, STEEL],
    // the terrace: floor, posts and beams
    ['E', 8.2, E3 + 1.2, 3.5, 3.95, 0, 3, STEEL], ['E', 8.2, E3 + 1.2, 6.65, 6.9, 2.75, 3, STEEL], ...[8.2, 12, 15.9, E3 + 0.95].flatMap((u) => [['E', u, u + 0.22, 3.95, 6.9, 2.78, 3, STEEL], ['E', u, u + 0.18, 6.68, 6.88, 0, 2.8, STEEL]]), ...up(9, (k) => [['E', 9 + k * 1.2, 9.08 + k * 1.2, 6.75, 6.85, 0, 2.8, 0x3a3d40]]), ...[8.4, 13.3, 18.8].map((u) => ['E', u, u + 0.35, -0.4, 3.5, 0, 0.35, STEEL]), ...[12, E3 + 0.9].map((u) => ['E', u, u + 0.2, -0.4, 3.5, 2.6, 2.8, STEEL]),
    ...up(8, (k) => [['N', 7.4, N3, G3 + H3 * k - 0.35, G3 + H3 * k + 0.12, 0, 0.3, 0xe2dbcb]]), ['N', 0, N3, 3.5, 4.1, 0, 0.8, 0x8d8678], ...[0, 6.3, 13, 19.6, 26.3].map((u) => ['N', u, u + 0.5, -0.4, 3.5, 0, 0.25, 0x6d675c]),
  ],
  rails: [['E', 8.4, E3 + 1.2, 3.95, 1.1, 2.9, 'glass', 0x7fa6bc]],
  boards: [
    ...up(7, (k) => [['E', 0.5, E3 - 0.5, G3 + H3 * k + 0.95, G3 + H3 * k + 2.7, 0.06, 'ribbon']]), ['E', 0.5, 4.1, 0, 2.75, 0.12, 'mosaic'], ['E', 4.4, 7.9, 0, 2.75, 0.12, 'mosaic'], ['E', 1.1, 3.4, 2.9, 3.45, 0.38, 'party', 0.5], ['E', 0.5, 3.6, 4.2, 5.85, 0.06, 'ribbon'], ['E', 4.1, 8, 4.2, 5.85, 0.06, 'ribbon'],
  ],
  pictures: {
    ribbon: [560, 54, (g, w, h) => { const f = g.createLinearGradient(0, 0, w, h); f.addColorStop(0, '#3d5876'), f.addColorStop(0.35, '#26384c'), f.addColorStop(0.7, '#466788'), f.addColorStop(1, '#2a3d52'), (g.fillStyle = f), g.fillRect(0, 0, w, h), (g.fillStyle = 'rgba(190,212,232,.3)'); for (const k of [2, 5, 6, 11, 14]) g.fillRect(k * 35, 0, 33, h * 0.45); (g.fillStyle = '#1b2229'); for (let k = 0; k <= 16; k++) g.fillRect(k * 35 - 2, 0, 4, h); }],
    mosaic: [250, 190, (g, w, h) => { ground(g, w, h, '#4a2f1f'); for (let r = 0; r < 14; r++) for (let k = 0; k < 18; k++) (g.fillStyle = ['#7a5030', '#5f3c25', '#8d6240', '#6b4429'][(k * 7 + r * 5 + ((k * r) % 3)) % 4]), g.fillRect(k * 14 + (r % 2) * 7, r * 14, 12, 12); }],
    party: plate(240, 58, '#232425', [['partytura', 0.5, 'didot', 42, '#d9d2c0']]),
  },
  glows: [['E', 11, 1.8, 4.6, 2.9, 2.2, 1.4], ['E', 16.2, 1.8, 4.6, 2.9, 2.2, 1.4], ['N', 3.4, 1.6, 4, 2.8, 1.8, 1]],
};

// ---- the low white house between them, on round red pillars
const RED = 0xa3392c, SNOW = 0xe6e3dc, E4 = 9.16, G4 = 4.1;
const glass = entrance('E', 7.4, 8.9, 3, { wood: 0xdedcd6, leaves: 2, glass: 0.03, light: 0.6, jamb: null, room: CAFE });
const club = {
  name: 'amynis-tsopela club', at: AT, seed: 28262, levels: 2, gf: G4, fh: 3.9, back: 0, first: 9, paint: SNOW, worn: 0.2,
  ring: [[-10.6, -8, 2], [-32.4, -23.7, 1], [-27.1, -31.1, 2], [-5.2, -15.4, 1]], frames: { E: { wall: 3 } }, storeys: { 3: [[E4, 'blind']] },
  plain: [['E', 0, null, -0.8, G4, 0, 0xdad6cc, 0.2]],
  panes: [...glass.panes, ['E', 3, 4.5, 1, 2.7, 0.06, BIG, CAFE, 2], ['E', 4.9, 6.4, 1, 2.7, 0.06, BIG, CAFE, 2], ['E', 0.5, 1.6, 1, 2.7, 0.06, BIG, OFFICE, 1], ...[[3.2, 4], [4.9, 5.7], [6.6, 8.3]].map(([a, z]) => ['E', a, z, G4 + 1.2, G4 + 3, 0.05, BIG, OFFICE, z - a > 1 ? 2 : 1, 1])],
  boxes: [
    ...glass.boxes, ...[[3, 4.5], [4.9, 6.4]].map(([a, z]) => ['E', a, z, 2.1, 2.75, 0.06, 0.16, 0xc9c5bb]), ...[[3.2, 4], [4.9, 5.7], [6.6, 8.3]].flatMap(([a, z]) => frame('E', a, z, G4 + 1.2, G4 + 3, 0xd3cfc6, 0.1, 0.09)),
    ['E', 0, E4, 3.2, 3.5, 0, 1.3, 0xd6d1c5], ['E', 3.4, 6.7, G4, G4 + 1.05, 0, 0.2, RED], ['E', 0, E4, G4 + 3.7, G4 + 4.1, 0, 0.35, SNOW], ...up(3, (k) => [['E', 1.4, 9.1, -0.5, 0.42 - 0.14 * k, 0, 1.5 + 0.35 * k, 0xd3cfc5]]), ['E', 0, 1.4, -0.4, 0.95, 0, 0.2, 0xd6d2c8],
  ],
  rounds: [['E', 2.1, 1.15, 0.28, -0.3, G4, RED], ['E', 6.95, 1.15, 0.28, -0.3, G4, RED]],
  boards: [['E', 6.5, 7.1, 1.7, 2.3, 0.05, 'disc'], ['E', 2.35, 2.75, 1.3, 2.1, 0.05, 'plum', 0.1]],
  pictures: { disc: [70, 70, (g, w, h) => { ground(g, w, h, '#dad6cc'), (g.fillStyle = '#3f3428'), g.beginPath(), g.arc(35, 35, 32, 0, 7), g.fill(), (g.strokeStyle = '#a08a62'), (g.lineWidth = 3), g.beginPath(), g.arc(35, 35, 24, 0, 7), g.stroke(); }], plum: [50, 90, (g, w, h) => { ground(g, w, h, '#8c2a4a'), (g.fillStyle = '#e6d6dc'); for (let k = 0; k < 4; k++) g.fillRect(8, 12 + k * 17, 34 - (k % 2) * 10, 6); }] },
  glows: [['E', 8.1, 1.5, 2.2, 2.7, 1.8, 1]],
};

// ---- across Τσόπελα the low house of the University behind a fence of painted sheets, and the books of the stand at the corner
const FL = 16.36;
const fence = {
  name: 'amynis-tsopela fence', at: AT, seed: 27868, levels: 2, gf: 3.6, fh: 3.6, back: 0, first: 9, paint: 0xdedad0, worn: 0.3,
  ring: [[52.2, -6.1, 2], [48.3, -0.6, 1], [45.3, -2.7, 1], [32.3, 15.4, 1], [17.5, 4.8, 1], [24.9, -5.5, 1], [19.5, -9.3, 1], [29, -22.6, 2]], frames: { N: { wall: 6 }, W: { wall: 4 }, E: { wall: 5 } }, storeys: {},
  panes: [],
  boxes: [['N', 0, 7.4, -0.3, 2.3, 1, 1.06, 0xc9b52c], ['N', 7.4, FL, -0.3, 2.5, 1, 1.06, 0x3f7358], ['N', FL - 3.4, FL - 0.4, -0.2, 2.2, 1.06, 1.7, 0x6a5038], ['N', FL - 3.6, FL, 2.45, 2.6, 1.06, 2.5, 0xb8322a], ['N', FL - 3.6, FL, 2.2, 2.5, 2.44, 2.5, 0xb8322a]],
  boards: [['N', 0, 7.4, -0.1, 2.3, 1.08, 'sheets'], ['N', 7.4, FL - 3.4, -0.1, 2.5, 1.08, 'green'], ['N', FL - 3.3, FL - 0.5, 0.2, 2.1, 1.72, 'books', 0.2]],
  pictures: {
    sheets: [520, 150, (g, w, h) => { ground(g, w, h, '#cdb92e'); for (let k = 0; k < 6; k++) (g.strokeStyle = '#26251f'), (g.lineWidth = 15), g.beginPath(), g.ellipse(52 + k * 84, 82, 34, 42, 0.2 * (k % 3), 0.4 * k, 0.4 * k + 5), g.stroke(), (g.strokeStyle = '#d9d6cc'), (g.lineWidth = 4), g.stroke(); (g.fillStyle = 'rgba(0,0,0,.13)'); for (let x = 0; x < w; x += 9) g.fillRect(x, 0, 4, h); }],
    green: [200, 100, (g, w, h) => { ground(g, w, h, '#3f7358'); for (let x = 0; x < w; x += 6) (g.fillStyle = x % 12 ? '#35624b' : '#4c8468'), g.fillRect(x, 0, 3, h); }],
    books: [280, 190, (g, w, h) => { ground(g, w, h, '#4a3626'); for (let r = 0; r < 5; r++) { (g.fillStyle = '#8a6a48'), g.fillRect(0, 34 + r * 38, w, 4); for (let k = 0; k < 30; k++) { const t = 18 + ((k * 7 + r * 5) % 11); (g.fillStyle = ['#c9bfa8', '#8a3a30', '#3f5a7a', '#d9cfae', '#5a6a48', '#b87a3a'][(k * 5 + r) % 6]), g.fillRect(3 + k * 9.2, 34 + r * 38 - t, 7.5, t); } } }],
  },
};

export const PORTRAITS = { '24_29': { 7119: cafe, 7120: society, 26266: offices, 28262: club, 27868: fence } };
