// Τσιμισκή and Εθνικής Αμύνης, measured on panoramas of May and August 2026 (mapillary 1384636943688363, 1638607437257651, 2448431645578863, 1030475216522284, 1077654384916871, 2092998788240728, 1267420095109291).
// The photographs lie some metres off the map here, so shops are placed by their share of the front, not by where a photograph puts them.
import { BIG, CLOTHES, DOOR, OFFICE, PHARMACY, SMALL, WINDOW, ground, plate, says } from './draw.js';

const AT = [834, 496], up = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat(), box = (o, y0, y1) => [[0, y0], [o, y0], [o, y1], [0, y1]];
const TOOLS = 12, BOOKS = 9;

// ---- Μαρμαρίδης, with the college over it
const CONCRETE = 0xc6bcb0, BROWN = 0x453c37, G = 9.6, H = 3.05, TOP = G + 6 * H;
/** A stretch of the college's banner under its blue scallops. */
const banner = (w, h, draw) => [w, h, (g) => { ground(g, w, h, '#2b293f'), draw(g), (g.fillStyle = '#24508f'), g.fillRect(0, 0, w, h * 0.14); const n = Math.round(w / 90); for (let k = 0; k < n; k++) g.beginPath(), g.moveTo((k * w) / n, 0), g.lineTo((k * w) / n, h * 0.3), g.quadraticCurveTo(((k + 0.5) * w) / n, -h * 0.02, ((k + 1) * w) / n, h * 0.3), g.lineTo(((k + 1) * w) / n, 0), g.fill(); }];
const campus = banner(440, 150, (g) => {
  says(g, 'ASSOCIATE CAMPUS OF THE', 190, 76, 330, 'plain', 27, '#e9e7ef', 400), says(g, 'UNIVERSITY OF SUNDERLAND', 190, 112, 350, 'plain', 27, '#ffffff');
  (g.fillStyle = '#e9e7ef'); for (let k = -2; k < 3; k++) g.save(), g.translate(402, 92), g.rotate(k * 0.5), g.beginPath(), g.moveTo(-6, 0), g.lineTo(0, -34), g.lineTo(6, 0), g.fill(), g.restore(); g.beginPath(), g.moveTo(378, 98), g.lineTo(402, 104), g.lineTo(426, 98), g.lineTo(402, 134), g.fill();
});
/** One bay of the dark glass front, all its storeys. */
const glass = [90, 620, (g, w, h) => { ground(g, w, h, '#22282a'); for (let k = 0; k < 7; k++) for (let n = 0; n < 3; n++) { const y = (k * h) / 7, t = 46 + ((k * 7 + n * 5) % 4) * 9; (g.fillStyle = `rgb(${t},${t + 9},${t + 8})`), g.fillRect(3 + n * 29, y + 5, 26, 50), (g.fillStyle = `rgb(${t - 14},${t - 8},${t - 8})`), g.fillRect(3 + n * 29, y + 59, 26, 25); } }];
const college = {
  name: 'tsimiski-ethnikis-amynis college', at: AT, seed: 29387, levels: 7, gf: G, fh: H, back: 0, first: 9, paint: CONCRETE, worn: 0.25,
  ring: [[-19.6, -31.5, 0], [-12.7, -40.4, 2], [-8.3, -37, 2], [-5.3, -40.9, 2], [-2.8, -39, 2], [0, -42.6, 0], [8.5, -36.4, 1], [-4.1, -19.7, 1]],
  frames: { T: { wall: 7 }, A: { wall: 6 } }, storeys: { 7: [[17.7, 'blind', { tint: BROWN }], [19.48, 'blind']], 6: [[1.5, 'blind'], [8.3, 'blind', { tint: BROWN }], [11, 'blind'], [14.5, 'blind', { tint: BROWN }], [20.95, 'blind']] },
  plain: [['T', 0, null, -0.8, G, 0, 0x8d877f], ['A', 0, null, -0.8, G, 0, 0x8d877f]],
  panes: [
    ...up(6, (k) => [['T', 0, 17.7, G + H * k + 1.25, G + H * k + 2.75, 0.04, BIG, OFFICE, 12, k + 1], ['A', 1.5, 8.3, G + H * k + 1.25, G + H * k + 2.75, 0.04, BIG, OFFICE, 6, k + 1], ['A', 11, 14.5, G + H * k + 1.25, G + H * k + 2.75, 0.04, BIG, OFFICE, 3, k + 1]]),
    ['T', 0.3, 18.4, 0.15, 3.15, 0.05, BIG, SMALL, 6], ['T', 0.3, 18.4, 4.35, 5.95, 0.05, BIG, SMALL, 6], ['A', 1, 7.7, 0.15, 3.15, 0.05, BIG, SMALL, 3], ['A', 1, 7.7, 4.35, 5.95, 0.05, BIG, SMALL, 3],
    ['A', 8.9, 10.7, 0, 2.7, 0.05, DOOR], ['A', 11.4, 14.3, 0.1, 2.95, 0.05, BIG, PHARMACY, 2], ['A', 8.5, 11, 4.4, 5.7, 0.05, BIG, OFFICE, 2], ['A', 11.4, 14.3, 4.4, 5.7, 0.05, BIG, OFFICE, 2], ['A', 15.2, 20.7, 0.1, 3.4, 0.05, BIG, BOOKS, 3],
  ],
  boxes: [
    ...[0, 3.5, 7, 10.5, 14].map((u) => ['T', u, u + 0.65, G, TOP, 0, 0.45, CONCRETE]), ['T', 17.7, 19.42, G, TOP, 0, 0.45, 0xcfc5ba], ['A', -0.45, 1.5, G, TOP, 0, 0.45, 0xcfc5ba],
    ...[3.6, 5.85, 8.25].map((u) => ['A', u, u + 0.6, G, TOP, 0, 0.45, CONCRETE]), ['A', 8.85, 11, G, TOP + 0.4, 0, 0.45, 0xcfc5ba], ['A', 12.5, 13, G, TOP, 0, 0.45, CONCRETE], ['A', 14.4, 14.9, G, TOP + 0.4, 0, 0.45, CONCRETE],
    ['T', 0, 17.7, TOP - 0.9, TOP + 0.5, 0, 0.95, 0x24508f], ['A', 1.5, 8.85, TOP - 0.9, TOP + 0.5, 0, 0.95, 0x24508f], ['A', 11, 14.4, TOP - 0.9, TOP + 0.5, 0, 0.95, 0x24508f],
    // the white pillars of the shop, over both of its floors
    ...[0, 4.4, 8.8, 13.2].map((u) => ['T', u, u + 0.7, -0.8, 6, 0, 0.25, 0xd8d5cf]), ['T', 18.4, 19.42, -0.8, 6, 0, 0.25, 0xe0ddd7], ['A', -0.25, 1, -0.8, 6, 0, 0.25, 0xe0ddd7], ['A', 7.7, 8.6, -0.8, 6, 0, 0.25, 0xd8d5cf], ['A', 10.95, 11.35, -0.8, 6, 0, 0.25, 0xd8d5cf], ['A', 14.4, 14.9, -0.8, 6, 0, 0.25, 0xd8d5cf],
    ['A', 8.5, 11.1, 3.2, 4.35, 0, 1.3, 0xc9c0b2], ['A', 11.3, 14.6, 3, 3.9, 0, 0.9, 0xe4e1d8], ['A', 8.3, 14.9, 5.9, 7, 0, 0.3, 0xe6e2da],
    ...[15.3, 17.35, 19.4].map((u) => ['A', u, u + 0.32, 5.4, TOP, 0, 0.24, 0xc4bcb0]), ['A', 14.9, 20.84, TOP - 0.3, TOP + 0.4, 0, 0.42, 0xc4bcb0], ['A', 14.9, 20.84, 3.7, 5.4, 0, 0.5, 0xa39a8c], ...[17, 20.4].map((u) => ['A', u, u + 0.4, -0.8, 3.7, 0, 0.35, 0xb0a594]),
  ],
  sweeps: [{ path: [['T', 0], ['T'], ['A', 8.3]], profile: box(1.1, 3.2, 4.3), col: 0x968c84 }, { path: [['T', 0], ['T'], ['A', 8.3]], profile: box(0.35, 6, 7.05), col: 0xa81f20 }, { path: [['T', 0], ['T'], ['A', 14.9]], profile: box(0.32, 7.05, G), col: 0x24508f }],
  boards: [
    ['T', 11.2, 19.4, 7.08, 9.58, 0.36, 'campus', 0.35], ['T', 1.6, 11.2, 7.08, 9.58, 0.36, 'dei', 0.35], ['A', 0, 8.2, 7.08, 9.58, 0.36, 'dei', 0.35], ['A', 8.2, 14.85, 7.08, 9.58, 0.36, 'campus', 0.35],
    ['T', 12.4, 18.9, 6.05, 7, 0.37, 'web', 0.4], ['A', 0.5, 7, 6.05, 7, 0.37, 'web', 0.4], ['A', 7.1, 8.1, 6.05, 7, 0.37, 'seal', 0.4],
    ['T', 5.4, 13, 3.24, 4.26, 1.13, 'name', 0.1], ['T', 13.8, 18.6, 3.24, 4.26, 1.13, 'epipla', 0.1], ['A', 0.3, 7.9, 3.24, 4.26, 1.13, 'name', 0.1],
    ['A', 0, 1.35, 11.6, 17.4, 0.48, 'high', 0.3], ['A', 12, 14.2, 3.05, 3.8, 0.93, 'farm', 1], ['A', 12.7, 13.2, 3.95, 4.55, 0.95, 'cross', 1.6], ['A', 8.6, 8.85, 1, 3, 0.4, 'flag', 0.3],
    ...[14.95, 15.72, 17.77, 19.82].map((u, k) => ['A', u, k ? Math.min(20.82, u + 1.63) : 15.3, 5.4, TOP - 0.3, 0.05, 'glass']), ['A', 15, 20.7, 3.8, 5.3, 0.53, 'diakonia', 0.15],
  ],
  pictures: {
    campus, dei: banner(500, 150, (g) => { says(g, 'DEI', 92, 92, 150, 'didot', 84, '#e6e4ec'), says(g, 'COLLEGE', 298, 96, 230, 'thin', 62, '#dcdae6', 400), (g.strokeStyle = '#e6e4ec'), (g.lineWidth = 4), g.beginPath(), g.moveTo(432, 62), g.lineTo(478, 62), g.lineTo(478, 104), g.quadraticCurveTo(474, 126, 455, 134), g.quadraticCurveTo(436, 126, 432, 104), g.closePath(), g.stroke(), says(g, 'IE', 455, 94, 36, 'didot', 36, '#e6e4ec'); }),
    web: plate(420, 62, '#a81f20', [['www.marmaridis.gr', 0.52, 'plain', 42, '#fff6f0']]), seal: [64, 62, (g, w, h) => { ground(g, w, h, '#a81f20'), (g.strokeStyle = '#f3c9c0'), (g.lineWidth = 3); for (const r of [27, 19]) g.beginPath(), g.arc(w / 2, h / 2, r, 0, 7), g.stroke(); g.beginPath(), g.moveTo(w * 0.32, h * 0.6), g.lineTo(w / 2, h * 0.36), g.lineTo(w * 0.68, h * 0.6), g.stroke(); }],
    name: [620, 84, (g, w, h) => { ground(g, w, h, '#968c84'), says(g, 'ΜΑΡΜΑΡΙΔΗΣ', w / 2 + 3, h / 2 + 5, w * 0.95, 'wide', 74, '#5a1210'), says(g, 'ΜΑΡΜΑΡΙΔΗΣ', w / 2, h / 2 + 2, w * 0.95, 'wide', 74, '#b31c1a'); }],
    epipla: [400, 84, (g, w, h) => { ground(g, w, h, '#968c84'), says(g, 'ΕΠΙΠΛΑ', w / 2 + 3, h / 2 + 5, w * 0.92, 'wide', 74, '#5a1210'), says(g, 'ΕΠΙΠΛΑ', w / 2, h / 2 + 2, w * 0.92, 'wide', 74, '#b31c1a'); }],
    high: [80, 340, (g, w, h) => { ground(g, w, h, '#c4bab0'); 'DEI'.split('').forEach((c, k) => { says(g, c, w / 2 + 5, 60 + k * 110 + 4, 74, 'didot', 100, '#3d3b45'), says(g, c, w / 2, 60 + k * 110, 74, 'didot', 100, '#f4f2f0'); }); }],
    farm: plate(230, 78, '#e4e1d8', [['ΦΑΡΜΑΚΕΙΟ', 0.52, 'plain', 38, '#1f9a4c']]), cross: [60, 72, (g, w, h) => { ground(g, w, h, '#17402a'), (g.fillStyle = '#3df08a'), g.fillRect(w * 0.36, 6, w * 0.28, h - 12), g.fillRect(6, h * 0.38, w - 12, h * 0.24); }],
    flag: [30, 200, (g, w, h) => { ground(g, w, h, '#2f3f9a'), (g.fillStyle = '#e8e8f2'), g.fillRect(8, 30, 14, 120); }], glass,
    diakonia: [600, 158, (g, w, h) => { ground(g, w, h, '#a39a8c'), (g.fillStyle = 'rgba(70,60,48,.22)'); for (let x = 0; x < w; x += 12) g.fillRect(x, 0, 4, h); says(g, 'ΑΠΟΣΤΟΛΙΚΗ ΔΙΑΚΟΝΙΑ', w * 0.56, 34, w * 0.82, 'slab', 46, '#7a3b2c'), says(g, 'ΤΗΣ ΕΚΚΛΗΣΙΑΣ ΤΗΣ ΕΛΛΑΔΟΣ', w * 0.56, 80, w * 0.6, 'slab', 24, '#7a3b2c'), says(g, 'ΒΙΒΛΙΟΠΩΛΕΙΟ', w * 0.56, 122, w * 0.5, 'slab', 38, '#7a3b2c'), (g.strokeStyle = '#4b3a30'), (g.lineWidth = 5), g.beginPath(), g.arc(46, 48, 28, 0, 7), g.moveTo(46, 22), g.lineTo(46, 74), g.moveTo(28, 48), g.lineTo(64, 48), g.stroke(); }],
  },
  street: [['clear', 'T', 15.1, 4.7, 1.2, 'tree'], ['clear', 'T', 21.5, 4.4, 2.6, 'tree']],
  glows: [['T', 4, 1.6, 3, 2.6, 2.2, 2], ['T', 10, 1.6, 3, 2.6, 2.2, 2], ['T', 16, 1.6, 3, 2.6, 2.2, 2], ['A', 4.3, 1.6, 3, 2.6, 2.2, 2], ['A', 12.8, 1.4, 2.8, 1.9, 1.8, 1.6]],
};
const FINS = Array.from({ length: 13 }, (_, k) => 0.35 + 2.08 * k);
const fins = {
  name: 'tsimiski-ethnikis-amynis fins', at: AT, seed: 21388, levels: 8, gf: 5.4, fh: 3.2, back: 0, first: 9, paint: 0xd8cebf, worn: 0.25,
  ring: [[-1.9, -44, 0], [14.2, -65.9, 0], [24.6, -58.2, 1], [8.5, -36.4, 0]], frames: { A: { wall: 2 } }, storeys: { 2: [[27.15, 'blind', { tint: 0x3a3d3c }]] },
  plain: [['A', 0, null, -0.8, 5.4, 0, 0x4c4a47]],
  panes: [['A', 0.5, 10, 0.1, 3.4, 0.05, BIG, BOOKS, 5], ['A', 11, 13, 0, 2.8, 0.05, DOOR], ['A', 13.6, 26.6, 0.1, 3.4, 0.05, BIG, OFFICE, 6], ...[[1, 1], [4, 0], [7, 3], [9, 5], [2, 4], [11, 2], [6, 6]].map(([b, k]) => ['A', FINS[b] + 0.48, FINS[b] + 2, 5.9 + 3.2 * k, 7.6 + 3.2 * k, 0.09, BIG, OFFICE, 2, k + 1])],
  boxes: [...FINS.map((u) => ['A', u, u + 0.32, 5.4, 27.8, 0, 0.24, 0xc4bcb0]), ['A', 0, 27.15, 27.5, 28.2, 0, 0.42, 0xc4bcb0], ['A', 0, 10.4, 3.7, 5.4, 0, 0.5, 0xa39a8c], ['A', 10.4, 27.15, 4, 4.45, 0, 2, 0x8f8a82], ['A', 10.4, 27.15, 4.45, 5.4, 0, 0.3, 0xa39a8c], ...[3.4, 6.8, 10.2, 13.2, 17.6, 22, 26.7].map((u) => ['A', u, u + 0.42, -0.8, 4, 0, 0.35, 0xb0a594])],
  boards: [...FINS.map((u) => ['A', u + 0.32, Math.min(27.1, u + 2.08), 5.4, 27.5, 0.05, 'tsimiski-ethnikis-amynis pane'])], pictures: { 'tsimiski-ethnikis-amynis pane': glass },
  glows: [['A', 5, 1.4, 3, 2.4, 1.8, 1], ['A', 18, 1.4, 3, 2.4, 1.8, 1]],
};

// ---- the bank: cream stone with rose stripes, green shutters
const STONE = 0xbdae9f, ROSE = 0x7a4a3d, BG = 6.6, BH = 3.1, REL = 0.38, SILL = 0x4c6a50;
const A_BAYS = Array.from({ length: 12 }, (_, k) => 1.1 + 3.52 * k), T_BAYS = Array.from({ length: 6 }, (_, k) => 1.1 + 3.52 * k);
const stripe = (y) => ({ path: [['A', 0], ['A'], ['T']], profile: box(REL + 0.03, y, y + 0.2), col: ROSE });
const bays = (f, us, end) => [
  ...us.map((u, k) => [f, k ? us[k - 1] + 2.5 : f === 'T' ? -0 : 0, u, -0.8, BG, 0, REL, STONE]), [f, us.at(-1) + 2.5, end, -0.8, BG, 0, REL, STONE],
  ...us.map((u, k) => [f, k ? us[k - 1] + 1.95 : 0, u + 0.5, BG, BG + 5 * BH, 0, REL, STONE]), [f, us.at(-1) + 1.95, end, BG, BG + 5 * BH, 0, REL, STONE],
  ...us.map((u, k) => [f, k ? us[k - 1] + 2.3 : 0, u + 0.2, BG + 5 * BH, BG + 6 * BH, 0, REL, STONE]), [f, us.at(-1) + 2.3, end, BG + 5 * BH, BG + 6 * BH, 0, REL, STONE],
  // short stripes on the pillars of the ground floor, and a lamp on each second one
  ...us.flatMap((u, k) => [0.5, 1.7, 2.9, 4.5, 5.5].map((y) => [f, k ? us[k - 1] + 2.5 : 0, u, y, y + 0.18, 0, REL + 0.03, ROSE])), ...us.map((u) => [f, u - 0.6, u - 0.35, 2.4, 3, REL, REL + 0.3, 0x7d8d86]),
  ...us.map((u) => [f, u, u + 2.5, 3.25, 3.5, 0.02, 0.2, SILL]),
];
const bank = {
  name: 'tsimiski-ethnikis-amynis bank', at: AT, seed: 10421, levels: 7, gf: BG, fh: BH, back: 0, first: 9, paint: STONE,
  ring: [[-61.2, 25.1, 0], [-35.9, -10.3, 1], [-17.8, 2.5, 1], [-43, 37.9, 0]], frames: { T: { wall: 1 }, A: { wall: 2 } }, storeys: { 1: [[22.2, 'blind']], 2: [[43.5, 'blind']], 0: [[43.5, 'blind']], 3: [[22.2, 'blind']] },
  plain: [['T', 0, null, -0.8, BG, 0, 0x55604f], ['A', 0, null, -0.8, BG, 0, 0x55604f]],
  panes: [
    ...[['T', T_BAYS], ['A', A_BAYS]].flatMap(([f, us]) => [
      ...us.map((u) => [f, u, u + 2.5, 3.5, 6, 0.05, BIG, OFFICE, 2, 0]),
      ...up(5, (k) => us.map((u) => [f, u + 0.5, u + 1.95, BG + 0.75 + BH * k, BG + 2.6 + BH * k, 0.05, BIG, OFFICE, 1, k + 1])), ...us.map((u) => [f, u + 0.2, u + 2.3, BG + 5 * BH + 1, BG + 5 * BH + 2.2, 0.05, BIG, OFFICE, 2, 6]),
    ]),
    ['A', A_BAYS[6], A_BAYS[6] + 2.5, 0, 2.8, 0.06, BIG, OFFICE, 2], ['T', T_BAYS[2], T_BAYS[2] + 2.5, 0, 2.7, 0.06, BIG, OFFICE, 2],
  ],
  boxes: [
    ...bays('T', T_BAYS, 22.17), ...bays('A', A_BAYS, 43.51),
    ['T', 5, 15.5, 3.3, 3.55, REL, 2, 0x3f5a45], ['A', 14.6, 29.7, 3.3, 3.55, REL, 1.6, 0x3f5a45],
  ],
  sweeps: [
    ...[0, 1, 2, 3, 4, 5].flatMap((k) => [{ path: [['A', 0], ['A'], ['T']], profile: box(REL + 0.01, BG + BH * k - (k ? 0.5 : 0.6), BG + BH * k + (k < 5 ? 0.75 : 1)), col: STONE }, stripe(BG + BH * k - (k ? 0.5 : 0.6)), stripe(BG + BH * k + 0.5)]),
    { path: [['A', 0], ['A'], ['T']], profile: box(REL + 0.01, BG + 6 * BH - 0.9, BG + 6 * BH + 0.5), col: STONE }, { path: [['A', 0], ['A'], ['T']], profile: box(0.75, BG + 6 * BH + 0.5, BG + 6 * BH + 0.75), col: ROSE },
  ],
  rails: [['A', 0.5, 43, BG + 6 * BH + 0.75, 0.7, 0.3, 'bars', 0x31473a], ['T', 0.5, 21.7, BG + 6 * BH + 0.75, 0.7, 0.3, 'bars', 0x31473a]],
  boards: [
    ...A_BAYS.filter((_, k) => k !== 6).map((u) => ['A', u, u + 2.5, -0.1, 3.25, 0.07, 'shut']), ...T_BAYS.filter((_, k) => k !== 2).map((u) => ['T', u, u + 2.5, -0.1, 3.25, 0.07, 'shut']),
    ['A', A_BAYS[6], A_BAYS[6] + 2.5, 2.7, 3.25, 0.3, 'bank', 1], ['T', T_BAYS[2], T_BAYS[2] + 2.5, 2.65, 3.25, 0.3, 'bank', 1], ['A', 21.1, 25.2, BG - 0.55, BG + 0.45, REL + 0.05, 'letters', 0.2],
  ],
  pictures: {
    shut: [125, 168, (g, w, h) => { ground(g, w, h, '#5d6f58'); for (let y = 0; y < h; y += 7) (g.fillStyle = '#4a5a47'), g.fillRect(0, y, w, 3); (g.fillStyle = '#7d8c74'), g.fillRect(0, h - 10, w, 5); }],
    bank: [250, 60, (g, w, h) => { ground(g, w, h, '#f3c316'), says(g, 'Piraeus', w * 0.6, h * 0.54, w * 0.6, 'plain', 38, '#1d2b45'), (g.fillStyle = '#1d2b45'); for (let k = 0; k < 3; k++) g.save(), g.translate(38 + k * 13, h / 2), g.transform(1, 0, -0.35, 1, 0, 0), g.fillRect(-4, -14, 7, 28), g.restore(); }],
    letters: [330, 80, (g, w, h) => { ground(g, w, h, '#bdae9f'), says(g, 'Piraeus', w * 0.58, h * 0.52, w * 0.62, 'plain', 56, '#2a2f38'), (g.fillStyle = '#2a2f38'); for (let k = 0; k < 3; k++) g.save(), g.translate(40 + k * 17, h / 2), g.transform(1, 0, -0.35, 1, 0, 0), g.fillRect(-5, -19, 9, 38), g.restore(); }],
  },
  street: [['clear', 'A', 41.5, 6.5, 4, 'tree']],
  glows: [['A', A_BAYS[6] + 1.2, 1.5, 3, 2, 2, 1.7], ['T', T_BAYS[2] + 1.2, 1.5, 3, 2, 2, 1.6]],
};

// ---- the white flats with the dress shops
const WHITE = 0xe9e8e5, GREY = 0x6b6d6c, STEP = 0xa4807a;
const shops = {
  name: 'tsimiski-ethnikis-amynis dresses', at: AT, seed: 13022, levels: 8, gf: 4.4, fh: 3.1, back: 1, first: 1, paint: WHITE, slab: [0.28, 0xe3ded2], flats: { rail: 'ornate', iron: 0x8d8a84, cloth: 0x2f9c84, stripes: false },
  ring: [[37.9, 0.4, 0], [31.4, 9.4, 1], [13.9, -4.3, 1], [19.9, -12.5, 0]], frames: { T: { wall: 1 }, A: { wall: 2 } },
  storeys: { 1: [[4.9, 'blind'], [13, 'flats', { tint: 0xd8ccb0 }], [14.8, 'blind'], [20.6, 'flats', { tint: 0xd8ccb0 }], [22.3, 'blind']], 2: [[6.2, 'flats', { cloth: false }], [10.2, 'blind']] },
  plain: [['T', 0, null, -0.8, 4.4, 0, GREY], ['A', 0, null, -0.8, 4.4, 0, GREY]],
  panes: [
    ['T', 0.5, 2.35, 0.3, 3.1, 0.05, BIG, CLOTHES, 1], ['T', 2.75, 4.6, 0.3, 3.1, 0.05, BIG, CLOTHES, 1], ['T', 5.3, 8.5, 0.6, 3.4, 0.05, BIG, CLOTHES, 2], ['T', 8.8, 10.9, 0.6, 3.4, 0.05, BIG, CLOTHES, 1], ['T', 11.4, 12.9, 0.3, 2.9, 0.05, DOOR], ['T', 14, 17.2, 0.5, 3, 0.05, BIG, CLOTHES, 2], ['T', 18.4, 21.2, 0.6, 3, 0.05, BIG, OFFICE, 2],
    ['A', 7.2, 9.6, 0.3, 3.1, 0.05, BIG, CLOTHES, 2], ['A', 0.4, 3, 0.2, 3, 0.05, BIG, CLOTHES, 2], ['A', 3.5, 6.6, 0.2, 3, 0.05, BIG, CLOTHES, 2],
    ...up(7, (k) => [[0.9, 2.1], [3, 4.1]].map(([a, z]) => ['T', a - 0.2, z + 0.2, 5.2 + 3.1 * k, 7.1 + 3.1 * k, 0.04, WINDOW, 0, 1, k + 1])),
  ],
  boxes: [
    ['T', 0, 22.18, 4.15, 4.42, 0, 1.3, 0xdcd8ce], ['A', 0, 11.44, 4.15, 4.42, 0, 1.3, 0xdcd8ce], ['T', 4.9, 11.1, 3.45, 4.1, 0, 0.12, 0x4c4d4c], ['T', 11.05, 11.35, -0.4, 4.15, 0, 0.1, 0xcfc9bd], ['T', 13, 13.8, -0.4, 4.15, 0, 0.1, 0xcfc9bd], ['T', 17.4, 18.3, -0.4, 3.2, 0, 0.12, 0xdedbd3], ['T', 21.3, 22.18, -0.4, 3.2, 0, 0.12, 0xdedbd3],
    ...[0, 2.42, 4.68].map((u) => ['T', u, u + 0.25, -0.4, 4.1, 0, 0.12, 0xb9b8b4]), ['A', 9.75, 10.14, -0.4, 4.1, 0, 0.12, 0xb9b8b4], ['A', 6.75, 7.05, -0.4, 4.1, 0, 0.12, 0xb9b8b4],
    ...[0, 1, 2].map((k) => ['T', 5.2 - 0.1 * k, 11 + 0.1 * k, -0.4, 0.51 - 0.17 * k, 0, 0.4 + 0.35 * k, STEP]), ...[0, 1].map((k) => ['T', 13.9, 21.3, -0.4, 0.42 - 0.2 * k, 0, 0.35 + 0.35 * k, 0xc9c5bb]),
  ],
  cloths: [['T', -0.6, 5, 4.12, 1.3, 0.3, 0xe6dfd0], ['A', 5.6, 10.7, 4.12, 1.3, 0.3, 0xe6dfd0]],
  boards: [
    ['T', 0.55, 1.75, 3.15, 3.55, 0.1, 'princess', 0.6], ['A', 7.4, 8.6, 3.15, 3.55, 0.1, 'princess', 0.6], ['T', 5.6, 9, 3.5, 4.05, 0.14, 'strokes', 0.15], ['T', 13.9, 17.3, 3.1, 4, 0.12, 'morel', 0.5],
    ['T', 18.4, 21.3, 3.1, 4.1, 0.12, 'deh', 0.4], ['T', 17.55, 18.15, 0.5, 3, 0.14, 'side', 0.15], ['T', 21.45, 22.05, 0.5, 3, 0.14, 'side', 0.15], ['T', 18.6, 21, 0.7, 1.5, 0.08, 'red', 0.2],
  ],
  pictures: {
    princess: plate(140, 46, '#6b6d6c', [['Princess', 0.5, 'slab', 32, '#d8443c']]), morel: plate(340, 90, '#6f2f1f', [['morel', 0.5, 'didot', 62, '#c98a72']]),
    // raised letters in the colour of the board: nobody can read them from the road
    strokes: [320, 54, (g, w, h) => { ground(g, w, h, '#4c4d4c'), (g.fillStyle = '#6a6b69'); for (const x of [40, 90, 140, 190, 240]) g.fillRect(x, 12, 8, 30), g.fillRect(x, 12, 26, 6), g.fillRect(x, 36, 26, 6); }],
    deh: [310, 106, (g, w, h) => { ground(g, w, h, '#efe9d6'), says(g, 'ΣΧΕΔΙΑ ΔΕΗ', w / 2, 32, w * 0.9, 'plain', 42, '#2b2a28'), says(g, 'ΗΛΕΚΤΡΟΛΟΓΟΣ', w / 2, 64, w * 0.7, 'plain', 21, '#2b2a28'), (g.fillStyle = '#26262a'), g.fillRect(0, 80, w, 26), says(g, 'ΑΛΛΑΓΕΣ ΟΝΟΜΑΤΟΣ', w / 2, 94, w * 0.8, 'plain', 17, '#e9e6dd'); }],
    side: [66, 260, (g, w, h) => { ground(g, w, h, '#f1efe9'), (g.strokeStyle = '#a8382e'), (g.lineWidth = 4), g.strokeRect(4, 4, w - 8, h - 8); 'ΣΧΕΔΙΑ ΔΕΗ'.split('').forEach((c, k) => says(g, c, w / 2, 24 + k * 24, 40, 'slab', 24, '#a8382e')); }],
    red: [240, 80, (g, w, h) => { ground(g, w, h, '#f3f1ec'), (g.fillStyle = '#c8302a'), g.fillRect(8, 8, 90, 34); for (const [x, y, q] of [[110, 14, 116], [110, 32, 90], [10, 54, 210]]) (g.fillStyle = y > 50 ? '#55555a' : '#c8302a'), g.fillRect(x, y, q, 9); }],
  },
  glows: [['T', 2.5, 1.4, 3, 2.3, 2, 1.7], ['T', 8, 1.4, 3, 2.6, 2, 1.7], ['T', 15.6, 1.4, 3, 2, 2, 1.7], ['T', 19.8, 1.3, 3, 1.6, 1.8, 1.3], ['A', 8.4, 1.4, 3, 1.8, 1.9, 1.6]],
};
const HONEY = 0xcfae72;
const honey = {
  name: 'tsimiski-ethnikis-amynis honey', at: AT, seed: 13021, levels: 8, gf: 4.4, fh: 3.1, back: 0, first: 1, paint: HONEY, slab: [0.3, 0xd9bd84], flats: { rail: 'bars', iron: 0xe9dfcd, cloth: 0x2b3a5e, stripes: false },
  ring: [[19.9, -12.5, 1], [31.1, -28.1, 0], [49.1, -15.2, 0], [37.9, 0.4, 0]], frames: { A: { wall: 0 } }, storeys: { 0: [[18.5, 'flats', { tint: HONEY }], [19.25, 'blind']] },
  plain: [['A', 0, null, -0.8, 4.4, 0, 0x7f8482]],
  panes: [['A', 0.5, 3, 0.2, 3, 0.05, BIG, OFFICE, 2], ['A', 3.6, 6, 0.2, 3, 0.05, BIG, SMALL, 2], ['A', 6.6, 8.2, 0, 2.7, 0.05, DOOR], ['A', 8.8, 11.4, 0.9, 2.9, 0.05, BIG, TOOLS, 2], ['A', 12.3, 15.4, 0.2, 3.1, 0.05, BIG, OFFICE, 2], ['A', 16.3, 18.7, 0.2, 3, 0.05, BIG, SMALL, 2]],
  boxes: [['A', 0, 19.17, 4.1, 4.42, 0, 1.3, 0xddd3c0], ['A', 8.5, 11.7, 3, 4, 0, 0.12, 0x1d2747], ['A', 12, 15.7, 3.2, 4, 0, 0.12, 0x74807d], ['A', 15.7, 16.2, -0.4, 4.1, 0, 0.2, 0x5b5c5c], ['A', 18.8, 19.17, -0.4, 4.1, 0, 0.2, 0x5b5c5c], ['A', 8.8, 11.4, -0.4, 0.9, 0, 0.1, 0x33429a]],
  boards: [['A', 16.4, 18.6, 3.05, 3.3, 0.1, 'led', 1.2], ['A', 14.1, 15.2, 1.2, 2.9, 0.09, 'list', 0.15]],
  pictures: { led: [220, 26, (g, w, h) => { ground(g, w, h, '#1b0d0d'), (g.fillStyle = '#ff3a34'); for (let x = 8; x < w - 12; x += 15) g.fillRect(x, 6, 9, 3), g.fillRect(x, 16, 9, 3), g.fillRect(x + ((x * 7) % 3) * 3, 6, 3, 13); }], list: [110, 170, (g, w, h) => { ground(g, w, h, '#56625f'), says(g, 'ΤΕΧΝΙΚΗ ΕΤΑΙΡΕΙΑ', w / 2, 14, w * 0.94, 'plain', 15, '#f2f2ee'), (g.fillStyle = '#e4e6e2'); for (let k = 0; k < 9; k++) g.fillRect(14, 34 + k * 14, 40 + ((k * 23) % 38), 5); }] },
  glows: [['A', 4.8, 1.3, 3, 1.8, 1.8, 1.4], ['A', 13.8, 1.3, 3, 1.8, 1.8, 1.4], ['A', 17.5, 1.3, 3, 1.5, 1.8, 1.4]],
};

// ---- the corner shop with the triangles
const SLATE = 0x565b60;
const mark = (g, x, y, q) => { for (const [col, a, b, r, s] of [['#2fb6cf', 0, 0, 1, 1], ['#6cc04a', 0.62, 0, 0.62, 1], ['#1f8f9f', 0.66, 0.95, 0.4, -1]]) (g.fillStyle = col), g.beginPath(), g.moveTo(x + a * q, y + b * q), g.lineTo(x + (a + r) * q, y + b * q), g.lineTo(x + (a + r / 2) * q, y + (b + 0.9 * r * s) * q), g.fill(); };
const digas = {
  name: 'tsimiski-ethnikis-amynis triangles', at: AT, seed: 13026, levels: 8, gf: 4.4, fh: 3.1, back: 1, first: 1, paint: WHITE, slab: [0.28, 0xe3ded2], flats: { rail: 'ornate', iron: 0x8d8a84, cloth: 0x2f9c84, stripes: false },
  ring: [[41.5, -4.7, 0], [52.9, 4, 1], [42.4, 18, 1], [31.4, 9.4, 0]], frames: { D: { wall: 1 }, T: { wall: 2 } }, storeys: { 2: [[7.2, 'flats'], [14, 'blind']], 1: [[4, 'blind'], [17.5, 'flats']] },
  plain: [['T', 0, null, -0.8, 4.4, 0, SLATE], ['D', 0, null, -0.8, 4.4, 0, SLATE]],
  panes: [['T', 0.5, 4.1, 0.1, 2.9, 0.05, BIG, TOOLS, 2], ['T', 4.9, 6.2, 0.1, 2.7, 0.05, DOOR], ['T', 8.1, 8.7, 0.2, 2.9, 0.05, BIG, SMALL, 1], ['D', 13.8, 16.4, 0.2, 2.9, 0.05, BIG, SMALL, 2], ...up(7, (k) => [['T', 9.3, 11.3, 5.2 + 3.1 * k, 7.1 + 3.1 * k, 0.04, WINDOW, 0, 1, k + 1]])],
  boxes: [['T', 0, 13.9, 4.1, 4.42, 0, 1, 0x7a7e82], ['D', -1, 17.5, 4.1, 4.42, 0, 1, 0x7a7e82], ['T', 0, 4.4, 3, 4, 0, 0.15, 0x26292c], ['T', 0.1, 0.45, -0.4, 3, 0, 0.12, 0x2b4a45], ['T', 4.15, 4.45, -0.4, 3, 0, 0.12, 0x2b4a45], ['T', 4.45, 6.6, 2.9, 4.1, 0, 0.12, 0xe0d9c8], ['T', 4.45, 4.85, -0.4, 2.9, 0, 0.12, 0xb7a58c], ['T', 6.25, 6.6, -0.4, 2.9, 0, 0.12, 0xb7a58c]],
  boards: [['T', 7.4, 13.2, 3.05, 4.05, 0.05, 'sign', 0.7], ['D', 10.6, 16.4, 3.05, 4.05, 0.05, 'sign', 0.7], ['T', 6.65, 7.95, 0.2, 3, 0.12, 'tall', 0.4], ['T', 8.8, 12.7, 0.3, 2.9, 0.06, 'film', 0.5], ['D', 9, 13, 0.3, 2.9, 0.06, 'film', 0.5], ['T', 13.05, 13.75, 0.1, 2.9, 0.12, 'edge', 0.4]],
  pictures: {
    sign: [600, 104, (g, w, h) => { ground(g, w, h, '#565b60'), mark(g, 12, 14, 84), says(g, 'ΔίγκαςΥ', w * 0.6, h * 0.52, w * 0.64, 'soft', 78, '#f4f6f6'); }],
    tall: [130, 280, (g, w, h) => { ground(g, w, h, '#1fa3c4'), (g.fillStyle = '#f7f9fa'), g.fillRect(8, 44, w - 16, h - 72), mark(g, 14, 10, 24), says(g, 'ΔίγκαςΥ', 86, 24, 72, 'soft', 20, '#fff'), says(g, 'www.digas.gr', w / 2, h - 14, w * 0.8, 'plain', 14, '#fff'), (g.fillStyle = '#3a4046'); for (const [x, y, a, b] of [[24, 62, 26, 16], [76, 58, 30, 22], [22, 104, 34, 20], [80, 102, 12, 34], [24, 150, 24, 40], [70, 160, 40, 18], [30, 212, 28, 24], [82, 200, 16, 38]]) g.fillRect(x, y, a, b); }],
    film: [390, 260, (g, w, h) => { ground(g, w, h, '#1fa3c4'), (g.fillStyle = '#eef3f2'), g.fillRect(12, 26, w - 24, h - 52), mark(g, 120, 160, 34), says(g, 'ΔίγκαςΥ', 232, 176, 130, 'soft', 36, '#6d7478'); }],
    edge: [70, 280, (g, w, h) => { ground(g, w, h, '#f4f6f6'), mark(g, 16, h - 50, 34), g.save(), g.translate(w / 2, h * 0.42), g.rotate(-Math.PI / 2), says(g, 'ΔίγκαςΥ', 0, 0, 190, 'soft', 46, '#2f7f92'), g.restore(); }],
  },
  glows: [['T', 10.5, 1.4, 3, 2.2, 2, 1.7], ['T', 2.3, 1.3, 2.8, 1.8, 1.7, 1.2], ['D', 13, 1.4, 3, 2.2, 1.9, 1.5]],
};

export const PORTRAITS = { '24_28': { 29387: college, 21388: fins, 13022: shops, 13021: honey }, '24_29': { 10421: bank, 13026: digas } };
