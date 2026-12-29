// Στεφάνου Δραγούμη and Κασσάνδρου, behind the Διοικητήριο, measured on photos of 15 May 2024, a Wednesday, and 7 June 2018, a Thursday (mapillary 1631375334346004, 966611394752709, 352771624481565, 355932114167643, 2766804620155210, 519054022611281, 3495160080585607, 3777494019029954, 291024062665321, 288066949661058, 381648530136932, 868030513751887, 298307765130990).
import { BIG, CAFE, CLOTHES, MARKET, OFFICE, PHARMACY, SMALL, entrance, ground, plate, says } from './draw.js';

const AT = [383, -939], up = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat();
const slats = (g, x, y, w, h, col) => { (g.fillStyle = col), g.fillRect(x, y, w, h), (g.fillStyle = 'rgba(0,0,0,.22)'); for (let v = y + 4; v < y + h - 2; v += 6) g.fillRect(x + 2, v, w - 4, 2); };
/** Paint on a shutter, that says nothing: fat round strokes with a light edge. */
const tag = (g, w, h, a, b, seed) => { for (const [col, thick] of [[b, 20], [a, 12]]) { (g.strokeStyle = col), (g.lineWidth = thick), (g.lineCap = g.lineJoin = 'round'), g.beginPath(); for (let k = 0; k <= 30; k++) { const t = seed + k * 1.21; g[k ? 'lineTo' : 'moveTo'](w * (0.18 + (0.62 * k) / 30) + 16 * Math.sin(t), h * 0.6 + h * 0.2 * Math.cos(t * 1.13)); } g.stroke(); } };
const roll = (col, a, b, seed) => [220, 200, (g, w, h) => { slats(g, 0, 0, w, h, col), a && tag(g, w, h, a, b, seed); }];
const grille = [160, 180, (g, w, h) => { ground(g, w, h, '#3a332d'), (g.strokeStyle = '#6b5f54'), (g.lineWidth = 2); for (let k = -10; k < 14; k++) g.beginPath(), g.moveTo(k * 16, 0), g.lineTo(k * 16 + h * 0.6, h), g.moveTo(k * 16 + h * 0.6, 0), g.lineTo(k * 16, h), g.stroke(); (g.fillStyle = '#6b5f54'), g.fillRect(w / 2 - 3, 0, 6, h); }];
/** Rows of small strokes where the photographs do not let one read. */
const lines = (back, cols, wide = 260, high = 70) => [wide, high, (g, w, h) => { ground(g, w, h, back); cols.forEach((c, r) => { g.fillStyle = c; for (let k = 0; k < 9; k++) g.fillRect(w * (0.08 + 0.095 * k), h * (0.16 + (0.72 * r) / cols.length), w * 0.07, (h * 0.42) / cols.length + 5 * (k % 2)); }); }];

// ---- the yellow café at the corner
const CORN = 0xe8d596, G = 5.3, KL = 13.4, DL = 15.03;
const cafe = {
  name: 'dragoumi-kassandrou cafe', at: AT, seed: 19779, levels: 8, gf: G, fh: 3.05, back: 0, first: 1, paint: 0xd9d4c8, worn: 0.3, slab: [0.2, 0xd2cdc2], flats: { rail: 'bars', iron: 0x6d6f6f, cloth: false },
  ring: [[-1.3, -27.2, 0], [8.3, -20.7, 1], [-0.2, -8.3, 1], [-11.3, -15.8, 0]], frames: { D: { wall: 1 }, K: { wall: 2 } }, storeys: { 1: [[DL, 'flats']], 2: [[KL, 'flats']] },
  plain: [['K', 0, null, -1.2, G, 0, CORN, 0.15], ['D', 0, 9, -1.9, G, 0, CORN, 0.2], ['D', 9, null, -1.9, G, 0, 0x47423d, 0.3]],
  panes: [['K', 9.2, 12.2, 0, 2.9, 0.06, BIG, CAFE, 2], ['K', 5.4, 8.6, 0, 2.9, 0.06, BIG, CAFE, 2], ['K', 0.8, 4.4, 0.1, 2.9, 0.06, BIG, SMALL, 2], ['D', 1.5, 2.7, 0.9, 3, 0.05, BIG, CAFE, 1], ['D', 4.6, 5.8, 1.4, 3, 0.05, BIG, CAFE, 1], ['D', 6.9, 8, 1.4, 3, 0.05, BIG, CAFE, 1]],
  boxes: [
    ['K', 12.4, KL, -1.2, G - 0.2, 0, 0.14, CORN], ['K', 8.65, 9.15, -1.2, 3, 0, 0.14, CORN], ['K', 4.5, 5.3, -1.2, 3, 0, 0.14, CORN], ['K', 0, 0.7, -1.2, 3, 0, 0.14, CORN], ['K', 4.4, KL, 3.05, 3.12, 0, 0.5, 0x7c2f38], ['D', 0.1, 9, 3.95, 4.1, 0, 0.1, 0xd9c585],
    ['D', 3.1, 4, 2.4, 3.9, 0.05, 0.45, 0xdedbd2], ['D', 9, 9.7, -1.9, G - 0.3, 0, 0.25, 0x8d877d], ['D', 11.9, 12.3, -1.9, G - 0.3, 0, 0.2, 0x6a645c],
    // the low wall with paintings before the tables
    ['K', 8, 12.6, -0.4, 1.2, 2.5, 2.62, 0xc9ccd0], ['K', 12.75, 14, -0.3, 0.45, 2.2, 3, 0x7d3a3d],
    ['K', 12.6, 12.75, 2.5, 2.9, 0.16, 0.34, 0x2b2b2b],
  ],
  cloths: [['K', 4.4, 12.5, 3.6, 2.3, 0.75, 0x8a2c3a, 0.16]],
  hedges: [['K', 12.9, 13.9, 2.6, 0.95]],
  boards: [['K', 5.2, 12, 2.63, 2.85, 2.52, 'moments', 0.4], ['K', 7.4, 10.4, 3.8, 5, 0.12, 'wood', 0.4], ['K', 8.1, 10.2, 0, 1.2, 2.65, 'sea'], ['K', 10.3, 12.5, 0, 1.15, 2.65, 'ikaria'], ['K', 12.75, 13.25, 3.05, 3.35, 0.18, 'plate'], ['D', 9.75, 11.85, -0.4, 3.6, 0.08, 'grille'], ['D', 12.35, 14.9, -0.4, 3.6, 0.08, 'grille']],
  pictures: {
    moments: plate(560, 30, '#8a2c3a', [['Στις στιγμές μας', 0.5, 'comic', 24, '#f2ede6']]), wood: lines('#c9a56e', ['#4a3520'], 260, 100), grille, plate: plate(60, 36, '#27406b', []),
    sea: [210, 120, (g, w, h) => { ground(g, w, h, '#2f62a6'), (g.fillStyle = '#6f8a5c'), g.beginPath(), g.moveTo(30, 92), g.quadraticCurveTo(60, 60, 110, 66), g.quadraticCurveTo(150, 34, 184, 26), g.quadraticCurveTo(170, 60, 122, 80), g.quadraticCurveTo(70, 104, 30, 92), g.fill(), (g.strokeStyle = 'rgba(255,255,255,.3)'), (g.lineWidth = 2), g.strokeRect(6, 6, w - 12, h - 12); }],
    ikaria: [220, 115, (g, w, h) => { ground(g, w, h, '#cdd1d6'), says(g, 'ΙΚΑΡΙΑ', w * 0.5, h * 0.33, w * 0.84, 'comic', 46, '#2a2c33'), (g.fillStyle = '#c8322f'), g.beginPath(), g.moveTo(112, 104), g.bezierCurveTo(70, 78, 88, 58, 112, 74), g.bezierCurveTo(136, 58, 154, 78, 112, 104), g.fill(); }],
  },
  glows: [['K', 10, 1.4, 3.4, 2.7, 2.1, 1.2], ['K', 6.8, 1.4, 3, 2.7, 2.1, 1.2]],
};

// ---- the white flats with pink balconies, over the shop with the green awnings
const LIME = 0xebe7dc, PINK = 0xdb8c80, G2 = 5.1, H2 = 3.05, y2 = (k) => G2 + H2 * k, L2 = 26.88, S2 = 13.65;
const way = entrance('K', 13.3, 15.1, 2.75, { wood: 0x4a2c1c, jamb: 0xb59a78 });
const pink = {
  name: 'dragoumi-kassandrou pink', at: AT, seed: 9087, levels: 7, gf: G2, fh: H2, back: 0, first: 1, paint: LIME, slab: [0.5, PINK], flats: { rail: 'bars', iron: 0x4d4642, cloth: 0x5f8f78 },
  ring: [[26, -7.1, 0], [28.5, -10.8, 0], [36.7, -5.2, 0], [32.2, 1.4, 0], [35, 3.3, 0], [29.6, 11.1, 1], [7.1, -3.6, 1], [14.9, -14.8, 0]], frames: { K: { wall: 5 }, D: { wall: 6 } },
  storeys: { 5: [[5.4, 'flats'], [9.3, 'blind'], [19.2, 'flats', { cloth: 0x4f8a76 }], [22.6, 'blind'], [26.87, 'flats', { cloth: false }]], 6: [[3.4, 'flats', { cloth: false }], [10.2, 'blind'], [13.64, 'flats', { cloth: false }]] },
  plain: [['K', 0, 13.2, -1, G2, 0, 0xddd6c4], ['K', 13.2, null, -1, G2, 0, 0xcfc3a6, 0.2], ['D', 0, null, -1.9, G2, 0, 0xd8d2c6, 0.35]],
  panes: [
    ['K', 0.9, 3.4, -0.9, 2.9, 0.06, BIG, MARKET, 2], ['K', 4, 6.4, -0.8, 2.9, 0.06, BIG, SMALL, 2], ['K', 7.1, 9, -0.6, 2.8, 0.06, BIG, SMALL, 1], ['K', 15.9, 19.4, 0.1, 2.8, 0.06, BIG, SMALL, 3], ['K', 20.4, 23, 0.1, 1.5, 0.06, BIG, SMALL, 2], ['K', 23.6, 26.2, 0.1, 1.5, 0.06, BIG, SMALL, 2], ['K', 20.4, 26.2, 2.75, 4.2, 0.06, BIG, SMALL, 3], ...way.panes,
    ...up(6, (k) => [['K', 6.8, 8, y2(k) + 0.9, y2(k) + 2.3, 0.05, BIG, OFFICE, 1, k + 1], ['K', 20.3, 21.5, y2(k) + 0.9, y2(k) + 2.3, 0.05, BIG, OFFICE, 1, k + 1], ['D', 5.2, 6.2, y2(k) + 0.9, y2(k) + 2.2, 0.05, BIG, OFFICE, 1, k + 1], ['D', 8.2, 9.2, y2(k) + 0.9, y2(k) + 2.2, 0.05, BIG, OFFICE, 1, k + 1]]), ['D', 6.7, 7.6, 1.4, 2.5, 0.05, BIG, OFFICE, 1],
  ],
  boxes: [
    ...way.boxes, ['K', -0.2, 19.6, 4.7, 4.9, 0, 0.55, 0x9a5348], ['D', 9, S2 + 0.2, 4.7, 4.9, 0, 0.35, 0x9a5348],
    ['K', 0, 0.8, -1, 3.2, 0, 0.14, 0x8c7666], ['K', 3.45, 3.95, -1, 3.2, 0, 0.14, 0x8c7666], ['K', 6.45, 6.95, -1, 4.6, 0, 0.14, 0xb09577], ['K', 9.1, 9.6, -1, 4.6, 0, 0.14, 0xb09577], ['K', 12.8, 13.25, -1, 4.6, 0, 0.14, 0xb09577], ['D', 12.8, S2, -1.9, 3.3, 0, 0.14, 0x8c7666],
    // the arch in plaster over the shop
    ...[[1.9, 3.45], [2.25, 3.62], [2.55, 3.8], [2.85, 4], [3.1, 4.22], [3.3, 4.45], [3.5, 4.22], [3.75, 4], [4.05, 3.8], [4.35, 3.62], [4.7, 3.45]].map(([u, h]) => ['K', u - 0.02, u + 0.36, h, h + 0.09, 0, 0.07, 0xc4bca8]),
    // the light green front beside the door
    ['K', 15.5, 15.85, -1, 3.9, 0, 0.16, 0x86c440], ['K', 19.45, 19.8, -1, 3.9, 0, 0.16, 0x86c440], ['K', 15.5, 19.8, 2.85, 3.9, 0, 0.16, 0x86c440], ['K', 19.85, 26.87, 1.55, 1.75, 0, 0.12, 0xcfc9bb],
    ['K', 1.2, 3.1, -1.5, -0.1, 0.5, 1.1, 0x22a3ae], ['D', 9.6, 12.7, 2.95, 3.4, 0, 0.45, 0x35363b], ['D', 7.9, 8.8, 2.5, 3.2, 0.05, 0.4, 0xd9d8d2], ['D', 5, 5.9, 2.7, 3.4, 0.05, 0.4, 0xd9d8d2], ['D', 4.1, 5.6, -1.4, 0.2, 0, 0.7, 0xd5d0c5],
  ],
  cloths: [['K', 0.4, 3.7, 3.35, 2, 0.6, 0x9fd0b8, 0.15], ['K', 3.8, 6.7, 3.35, 2, 0.6, 0x9fd0b8, 0.15], ['K', 9.5, 12.9, 3.3, 1.5, 0.75, 0xb79a76, 0.15]],
  boards: [
    ['K', 1.2, 3.1, -1, -0.15, 1.13, 'ice', 0.2], ['K', 1.5, 2.3, 2.05, 2.35, 0.1, 'open', 1.2], ['K', 7, 9, 3.05, 3.9, 0.12, 'cez', 0.4], ['K', 9.7, 12.7, 3.45, 4.4, 0.12, 'works', 0.3], ['K', 9.7, 12.7, 0, 2.6, 0.08, 'shutter'], ['K', 16.4, 18.9, 3, 3.75, 0.2, 'yellow', 0.6], ['K', 20.1, 26.4, 1.75, 2.65, 0.16, 'gallo', 0.6],
    ['D', 9.8, 12.6, -0.9, 2.95, 0.1, 'sprayed'], ['D', 4.3, 5.3, 0.2, 2.3, 0.06, 'white'], ['D', 0.3, 3.7, -0.8, 2.9, 0.08, 'grille'],
  ],
  pictures: {
    ice: [190, 90, (g, w, h) => { ground(g, w, h, '#22a3ae'), (g.fillStyle = '#5a2f22'), g.beginPath(), g.arc(70, 40, 24, 0, 7), g.fill(), (g.fillStyle = '#f0e3d0'), g.beginPath(), g.arc(120, 44, 24, 0, 7), g.fill(), (g.fillStyle = '#d8a04a'), g.beginPath(), g.moveTo(140, 34), g.lineTo(180, 26), g.lineTo(172, 66), g.fill(); }],
    open: plate(80, 30, '#1a0c0e', [['OPEN', 0.54, 'tech', 24, '#ff3b46']]), cez: [200, 84, (g, w, h) => { ground(g, w, h, '#e2dccb'), (g.fillStyle = '#2b2f5c'), g.beginPath(), g.ellipse(w / 2, h / 2, 74, 26, 0, 0, 7), g.fill(), (g.strokeStyle = '#d9a23a'), (g.lineWidth = 4), g.beginPath(), g.ellipse(w / 2, h / 2, 88, 15, -0.25, 0, 7), g.stroke(), (g.fillStyle = '#d5d9ee'), [0, 1, 2].forEach((k) => g.fillRect(w / 2 - 34 + k * 25, h / 2 - 9, 17, 18)); }],
    works: plate(330, 100, '#dcd6c0', [['ΗΛΕΚΤΡΙΚΑ ΕΡΓΑ', 0.32, 'round', 34, '#2f7a58'], ['ΘΕΡΜΑΝΣΗ - ΚΛΙΜΑΤΙΣΜΟΣ', 0.72, 'round', 21, '#8a3f38']]), shutter: roll('#77675a'), yellow: lines('#f0d33a', ['#c2352c'], 240, 72),
    gallo: [600, 88, (g, w, h) => { ground(g, w, h, '#eceae6'), says(g, 'GALLO', w * 0.2, h * 0.36, w * 0.34, 'didot', 50, '#c0282c'), says(g, 'ΜΠΙΖΟΥ - ΔΩΡΑ', w * 0.2, h * 0.8, w * 0.34, 'round', 21, '#2a2a2c'), says(g, 'ΚΑΛΛΥΝΤΙΚΑ', w * 0.68, h * 0.2, w * 0.5, 'round', 21, '#c0282c'), says(g, 'ΕΙΔΗ ΚΟΜΜΩΤΗΡΙΟΥ', w * 0.68, h * 0.51, w * 0.54, 'round', 23, '#2a2a2c'), says(g, 'MAQUILLAGE', w * 0.68, h * 0.82, w * 0.5, 'round', 21, '#c0282c'); }],
    sprayed: roll('#4a4b50', '#7c2b3e', '#cfc6cc', 2), white: plate(70, 150, '#e3e0d8', []), grille,
  },
  street: [['planter', 'K', 3.7, 1.5], ['bush', 'K', 0.7, 1.6], ['planter', 'K', 5.2, 1.5]],
  glows: [['K', 2.2, 1.3, 3, 2.5, 2.5, 2.1], ['K', 5.2, 1.3, 2.8, 2.6, 2.3, 1.7], ['K', 17.6, 1.3, 3, 2.6, 2.4, 1.8]],
};

// ---- the office of the accountant and Cosmo Dent, under curved balconies
const PUTTY = 0xd9d0bb, G3 = 4.9, H3 = 3.2, y3 = (k) => G3 + H3 * k, L3 = 10.15, hall = entrance('K', 4.2, 6.2, 3, { wood: 0x3b2418, jamb: 0x7d3f33 });
const dent = {
  name: 'dragoumi-kassandrou dent', at: AT, seed: 9157, levels: 5, gf: G3, fh: H3, back: 0, first: 9, paint: PUTTY, worn: 0.4,
  ring: [[37, 0.4, 0], [40.7, 2.9, 0], [42.7, 0, 0], [46.1, 2.3, 0], [45.4, 6.2, 0], [38.1, 16.6, 1], [29.6, 11.1, 0]], frames: { K: { wall: 5 } }, storeys: { 5: [[10.12, 'blind']] },
  plain: [['K', 0, null, -0.8, G3, 0, 0xcfc5b0, 0.4]], panes: [...hall.panes, ['K', 0.6, 3.6, 0.1, 2.7, 0.06, BIG, OFFICE, 2], ['K', 6.8, 9.7, 0.1, 2.5, 0.06, BIG, PHARMACY, 2]],
  boxes: [...hall.boxes, ...up(4, (k) => [['K', 0.4, 9.7, y3(k) - 0.16, y3(k) + 0.1, 0, 1.1, 0xcabfa9], ['K', 0.4, 9.7, y3(k) + 0.1, y3(k) + 0.4, 1, 1.1, 0xcabfa9], ['K', 4.95, 5.3, y3(k) + 0.1, y3(k) + 3.05, 0, 0.35, PUTTY]]), ['K', 0, L3, y3(4) - 0.1, y3(4) + 0.15, 0, 0.8, 0xcabfa9], ['K', 0, 0.35, -0.8, 4.5, 0, 0.15, 0xc2b7a1], ['K', 3.75, 4.15, -0.8, 4.5, 0, 0.15, 0xc2b7a1], ['K', 6.3, 6.7, -0.8, 4.5, 0, 0.15, 0xc2b7a1], ['K', 9.8, 10.12, -0.8, 4.5, 0, 0.15, 0xc2b7a1]],
  rails: up(4, (k) => [['K', 0.45, 9.65, y3(k) + 0.4, 0.65, 1.06, 'bars', 0x5a3a2c]]),
  boards: [...up(4, (k) => [1.1, 3.2, 5.6, 7.7].map((u) => ['K', u, u + 1.3, y3(k) + 0.12, y3(k) + 2.7, 0.04, 'brown'])), ['K', 0.4, 3.9, 3.2, 4.2, 0.18, 'office', 0.4], ['K', 6.6, 10, 2.85, 3.75, 0.18, 'cosmo', 0.6]],
  pictures: {
    brown: [80, 150, (g, w, h) => { ground(g, w, h, '#d5ccb7'), slats(g, 4, 4, 34, h - 4, '#6b4334'), slats(g, 42, 4, 34, h - 4, '#6b4334'); }], office: plate(360, 100, '#2f5fb0', [['ΛΟΓΙΣΤΙΚΟ ΓΡΑΦΕΙΟ', 0.4, 'round', 40, '#f3f3ef'], ['ΦΟΡΟΤΕΧΝΙΚΑ', 0.8, 'round', 20, '#f3f3ef']]),
    cosmo: [350, 92, (g, w, h) => { ground(g, w, h, '#f1f0ec'), says(g, 'Cosmo Dent', w * 0.5, h * 0.52, w * 0.86, 'comic', 52, '#1f2126', 400), (g.fillStyle = '#4a9fd0'), g.beginPath(), g.arc(w * 0.575, h * 0.24, 6, 0, 7), g.fill(); }],
  },
  glows: [['K', 8.2, 1.3, 2.8, 2.7, 2.6, 2.4]],
};

// ---- the pharmacy with the green door beside it
const EGG = 0xe6dcc0, G4 = 4.7, L4 = 13.17, green = entrance('K', 6.9, 9, 2.9, { wood: 0xe5e8e2, jamb: 0x3f7a4a, leaves: 1 });
const pharmacy = {
  name: 'dragoumi-kassandrou pharmacy', at: AT, seed: 9158, levels: 8, gf: G4, fh: 3.05, back: 0, first: 1, paint: EGG, worn: 0.25, slab: [0.22, 0xe0d6bd], flats: { rail: 'bars', iron: 0x565a55, cloth: 0xd8cda8 },
  ring: [[44.8, 8.6, 0], [48.6, 3.2, 0], [58.6, 10.1, 0], [49.2, 23.8, 1], [38.1, 16.6, 0]], frames: { K: { wall: 3 } }, storeys: { 3: [[13.23, 'flats']] },
  plain: [['K', 0, null, -0.8, G4, 0, 0xddd2b2, 0.2]], panes: [['K', 1.2, 2.2, 0.1, 2.6, 0.06, BIG, PHARMACY, 1], ['K', 4.6, 6, 0, 2.7, 0.06, BIG, PHARMACY, 1], ...green.panes, ['K', 9.7, 12.7, 0.1, 2.7, 0.06, BIG, SMALL, 3]],
  boxes: [...green.boxes, ['K', 0.2, 6.5, 3.85, 4.1, 0, 0.3, 0xd2c7a5], ['K', 6.65, 9.2, 2.95, 3.6, 0, 0.14, 0x3f7a4a], ['K', 9.35, 9.65, -0.8, 3.6, 0, 0.16, 0x3f7a4a], ['K', 12.75, 13.1, -0.8, 3.6, 0, 0.16, 0x3f7a4a], ['K', 9.35, 13.1, 2.8, 3.6, 0, 0.16, 0x5b8f62], ['K', 0.1, 0.45, -0.8, 3.9, 0, 0.12, 0xd2c7a5]],
  boards: [['K', 0.6, 6.2, 2.95, 3.8, 0.1, 'name', 0.7], ['K', 2.4, 4.4, 0.1, 2.7, 0.07, 'mint', 0.4]],
  pictures: { name: plate(520, 80, '#d9d0b0', [['ΦΑΡΜΑΚΕΙΟ', 0.54, 'slab', 58, '#3d5a3c']]), mint: [170, 210, (g, w, h) => { ground(g, w, h, '#bfe0c4'), (g.fillStyle = '#2f8a4e'), g.fillRect(74, 84, 22, 62), g.fillRect(54, 104, 62, 22), (g.strokeStyle = '#5aa870'), (g.lineWidth = 5), g.beginPath(), g.arc(w / 2, 150, 118, 3.7, 5.7), g.stroke(); }] },
  glows: [['K', 4, 1.4, 3.2, 2.2, 2.7, 2.3]],
};

// ---- the cream flats on the corner of the Διοικητήριο
const BUTTER = 0xead9ad, G5 = 4.9, L5 = 19.83, M5 = 17.59;
const corner = {
  name: 'dragoumi-kassandrou corner', at: AT, seed: 28978, levels: 6, gf: G5, fh: 3.05, back: 0, first: 1, paint: BUTTER, worn: 0.25, slab: [0.24, 0xc9988c], flats: { rail: 'bars', iron: 0x5b4a44, cloth: false },
  ring: [[22.4, 24.4, 0], [16.5, 32.9, 0], [7.4, 35.5, 0], [-4, 27.5, 1], [6.1, 13.1, 1]], frames: { D: { wall: 3 }, K: { wall: 4 } }, storeys: { 3: [[M5, 'flats']], 4: [[13, 'flats'], [16.2, 'blind'], [L5, 'flats']] },
  plain: [['K', 0, null, -0.8, G5, 0, 0xe0cf9f, 0.25], ['D', 0, null, -1.2, G5, 0, 0xe0cf9f, 0.25]],
  panes: [['K', 1.2, 4.8, 0.7, 3.2, 0.06, BIG, SMALL, 2], ['K', 13.2, 15.9, 0.7, 3.2, 0.06, BIG, CLOTHES, 2], ['K', 16.7, 19.3, 0.3, 3.2, 0.06, BIG, CLOTHES, 2], ['D', 0.6, 3.4, 0.3, 3.2, 0.06, BIG, CLOTHES, 2], ['D', 4.2, 7.4, 0.3, 3.2, 0.06, BIG, CLOTHES, 2], ['D', 9, 12, 0.3, 3, 0.06, BIG, SMALL, 2], ['K', 14.2, 15.2, G5 + 0.9, G5 + 2.3, 0.05, BIG, OFFICE, 1, 1], ...up(4, (k) => [['K', 14.2, 15.2, G5 + 3.95 + 3.05 * k, G5 + 5.35 + 3.05 * k, 0.05, BIG, OFFICE, 1, k + 2]])],
  boxes: [['K', 11.6, L5 + 1.2, 4.1, 4.75, 0, 1.3, 0xdad2c4], ['D', -1.2, 8, 4.1, 4.75, 0, 1.3, 0xdad2c4], ['K', 0, 0.8, -0.8, 4.6, 0, 0.12, 0xa9a196], ['K', 5, 5.5, -0.8, 4.6, 0, 0.12, 0xd9b45e], ['K', 7.9, 8.3, -0.8, 4.6, 0, 0.12, 0xd9c68f], ['K', 12.6, 13.1, -0.8, 4.1, 0, 0.14, 0xd9c68f], ['K', 16, 16.6, -0.8, 4.1, 0, 0.14, 0xd9c68f], ['K', 19.35, L5, -0.8, 4.1, 0, 0.2, 0xe8d8a4], ['D', 0, 0.5, -1.2, 4.1, 0, 0.2, 0xe8d8a4], ['D', 3.5, 4.1, -1.2, 4.1, 0, 0.14, 0xd9c68f], ['D', 7.5, 8, -1.2, 4.1, 0, 0.14, 0xd9c68f]],
  boards: [['K', 5.6, 7.8, 0, 3.5, 0.07, 'grille'], ['K', 8.4, 12.5, 0, 3.4, 0.07, 'cream'], ['K', 13.4, 15.7, 3.3, 3.95, 0.1, 'brown', 0.3], ['D', 12.8, 15.6, 0, 3, 0.07, 'grille']],
  pictures: { grille, cream: roll('#ddcfa4'), brown: lines('#5a4428', ['#d9a53a'], 230, 64) },
  glows: [['K', 14.5, 1.4, 3, 2.6, 2.3, 1.7], ['K', 18, 1.4, 3, 2.6, 2.3, 1.7], ['D', 3.8, 1.4, 3.4, 2.6, 2.3, 1.7]],
};

// ---- the flats over the small shops, with the jeweller
const SHELL = 0xe4d8bb, G6 = 4.6, L6 = 21.33, dark = entrance('K', 8.9, 10.8, 2.8, { wood: 0x5a3620, jamb: 0xcfc3a8 });
const shops = {
  name: 'dragoumi-kassandrou shops', at: AT, seed: 28986, levels: 7, gf: G6, fh: 3.05, back: 0, first: 1, paint: SHELL, worn: 0.3, slab: [0.24, 0xd9cdb2], flats: { rail: 'bars', iron: 0x4f4c47, cloth: 0xcfc3a0 },
  ring: [[22.4, 24.4, 1], [39.9, 36.6, 0], [28.5, 52.8, 0], [15.6, 43.9, 0], [13.7, 36.9, 0]], frames: { K: { wall: 0 } }, storeys: { 0: [[21.33, 'flats']] },
  plain: [['K', 0, null, -0.8, G6, 0, 0xd6caa9, 0.3]],
  panes: [...dark.panes, ['K', 0.6, 3.8, 0.1, 2.7, 0.06, BIG, SMALL, 2], ['K', 4.8, 8, 0.1, 2.7, 0.06, BIG, SMALL, 2], ['K', 11.4, 13.4, 0.1, 2.7, 0.06, BIG, SMALL, 1], ['K', 14.1, 17.2, 0.1, 2.7, 0.06, BIG, SMALL, 2], ['K', 18, 20.8, 0.1, 2.7, 0.06, BIG, CLOTHES, 2]],
  boxes: [...dark.boxes, ['K', 0, L6, 4.1, 4.4, 0, 1.1, 0xd2c6a8], ...[0, 4.1, 8.4, 10.95, 13.55, 17.4, 20.95].map((u) => ['K', u, u + 0.38, -0.8, 4.1, 0, 0.16, 0xe6dfc9])],
  boards: [['K', 11.3, 13.5, 2.85, 3.95, 0.14, 'orange', 0.4], ['K', 14, 17.3, 2.85, 3.85, 0.14, 'jewels', 0.5], ['K', 17.8, 20.9, 2.85, 3.8, 0.14, 'pale', 0.4], ['K', 0.5, 3.9, 2.85, 3.7, 0.12, 'plain', 0.3]],
  pictures: { orange: lines('#e09a2c', ['#3a2a1c', '#a8322a', '#3a2a1c'], 220, 110), jewels: plate(330, 100, '#6b2320', [['ΚΟΣΜΗΜΑΤΑ', 0.32, 'didot', 40, '#e6d9b8'], ['ΡΟΛΟΓΙΑ', 0.74, 'didot', 36, '#e6d9b8']]), pale: lines('#e9ddb0', ['#b8452c', '#5a4a30'], 300, 92), plain: lines('#cfd3d4', ['#4a5258'], 300, 76) },
  glows: [['K', 15.6, 1.3, 2.8, 2.7, 2.4, 1.7], ['K', 19.4, 1.3, 2.8, 2.7, 2.4, 1.7]],
};

// ---- the flats with solid pink balconies on Κασσάνδρου
const L7 = 17.5, stone = entrance('K', 6.2, 8, 2.8, { wood: 0x3d3a36, jamb: 0x8f8a80 });
const solid = {
  name: 'dragoumi-kassandrou solid', at: AT, seed: 10099, levels: 6, gf: 4.9, fh: 3.05, back: 0, first: 1, paint: 0xe3dac6, worn: 0.3, slab: [0.24, 0xc98f8a], flats: { rail: 'wall', iron: 0xc98f8a, cloth: 0x8fb9a8 },
  ring: [[-11.3, -15.8, 1], [-25.8, -25.6, 0], [-21.4, -32.1, 0], [-17.1, -35, 0], [-4.1, -26.3, 0]], frames: { K: { wall: 0 } }, storeys: { 0: [[L7, 'flats']] },
  plain: [['K', 0, null, -0.8, 4.9, 0, 0xdccfae, 0.3]], panes: [...stone.panes, ['K', 8.8, 11.6, 1.2, 3.3, 0.06, BIG, OFFICE, 3], ['K', 12.2, 15, 1.2, 3.3, 0.06, BIG, OFFICE, 3], ['K', 15.5, 17.2, 0.2, 3, 0.06, BIG, SMALL, 1]],
  boxes: [...stone.boxes, ['K', 8.4, L7, 4, 4.4, 0, 1.4, 0xe0d9cc], ['K', 0, 8.3, 4.2, 4.4, 0, 0.6, 0xcfc4a8], ['K', 0, 0.3, -0.8, 4.1, 0, 0.14, 0xc9bfa4], ['K', 2.95, 3.25, -0.8, 4.1, 0, 0.14, 0xc9bfa4], ['K', 5.85, 6.15, -0.8, 4.1, 0, 0.14, 0xc9bfa4], ['K', 8.1, 8.7, -0.8, 4, 0, 0.2, 0xb4ac9c], ['K', 11.65, 12.15, -0.8, 4, 0, 0.2, 0xb4ac9c], ['K', 15.05, 15.45, -0.8, 4, 0, 0.2, 0xb4ac9c], ['K', 8.7, 15.05, 0.9, 1.15, 0, 0.18, 0xd5cfc2]],
  boards: [['K', 0.35, 2.9, 0, 3, 0.08, 'black'], ['K', 3.3, 5.8, 0, 3, 0.08, 'white']],
  pictures: { black: roll('#2a2b2e', '#1a1b1e', '#e4e4e0', 1), white: roll('#3a3b3e', '#d9dad6', '#1f2023', 4) },
};

// ---- the garage, one storey of rooms over its gate
const L8 = 12.37;
const garage = {
  name: 'dragoumi-kassandrou garage', at: AT, seed: 9086, levels: 3, gf: 4.4, fh: 3, back: 0, first: 1, paint: 0xcfc8ba, worn: 0.5, slab: [0.24, 0xc9c1b2], flats: { rail: 'bars', iron: 0x6f7371, cloth: false },
  ring: [[44.1, -9.8, 0], [39.5, -3.3, 0], [28.5, -10.8, 0], [26, -7.1, 0], [14.9, -14.8, 1], [21.9, -25, 0]], frames: { D: { wall: 4 } }, storeys: { 4: [[L8, 'flats']] },
  plain: [['D', 0, null, -1.9, 4.4, 0, 0xa39b8d, 0.5]],
  boxes: [['D', 0, L8, 3.9, 4.2, 0, 1.2, 0xb7ae9f], ...[0, 3.3, 5.6, 11.95].map((u) => ['D', u, u + 0.4, -1.9, 3.9, 0, 0.2, 0xb5ac9d]), ['D', 1.2, 1.35, 4.6, 7.4, 1.1, 1.8, 0xe6d27a]],
  boards: [['D', 6, 11.9, -0.9, 2.9, 0.05, 'gate', 0], ['D', 6, 11.9, 3, 3.75, 0.22, 'name', 0.4], ['D', 0.45, 3.25, -0.7, 3, 0.08, 'sprayed'], ['D', 3.75, 5.55, -0.5, 2.8, 0.06, 'door'], ['D', 0.9, 1.7, 4.6, 7.4, 1.82, 'post', 0.6]],
  pictures: {
    gate: [330, 210, (g, w, h) => { ground(g, w, h, '#17181a'), (g.fillStyle = '#2b2c2e'), g.beginPath(), g.moveTo(0, h), g.lineTo(w * 0.3, h * 0.55), g.lineTo(w * 0.7, h * 0.55), g.lineTo(w, h), g.fill(), (g.fillStyle = '#4a4a44'); for (let k = 0; k < 3; k++) g.fillRect(w * (0.32 + 0.14 * k), h * 0.18, w * 0.08, 5); }],
    name: plate(560, 72, '#cbbfae', [['ΠΑΡΚΙΝΓΚ  PARKING', 0.54, 'wide', 44, '#8f3a30']]), sprayed: roll('#8a8c8a', '#d5d6d0', '#3a3d44', 5), door: plate(100, 170, '#4b463f', []),
    post: [56, 196, (g, w, h) => { ground(g, w, h, '#eadb9a'), [...'PARKING'].forEach((c, k) => says(g, c, w / 2, 20 + k * 26, 40, 'round', 27, '#a8322a')); }],
  },
};

// ---- the pink school building up the hill
const school = {
  name: 'dragoumi-kassandrou school', at: AT, seed: 19780, levels: 2, gf: 4, fh: 3.2, back: 0, first: 9, paint: 0xd9a59a, worn: 0.3,
  ring: [[12.8, -27.4, 1], [8.3, -20.7, 0], [-12.3, -35.5, 0], [-9.7, -39.3, 0]], frames: { D: { wall: 0 } }, storeys: { 0: [[8.07, 'blind']] },
  plain: [['D', 0, null, -1.9, 4, 0, 0xd3b3a6, 0.4]], panes: [1, 3.3, 5.6].map((u) => ['D', u, u + 1.5, 4.9, 6.4, 0.05, BIG, OFFICE, 2, 1]),
  boxes: [['D', 0, 8.07, 3.9, 4.05, 0, 0.12, 0x9a4f45], ['D', 1.2, 4.4, -1.9, 0.1, 0, 1.6, 0x8d877c], ['D', 1.5, 4.4, 0.1, 0.4, 0, 1.2, 0x97917f], ['D', 1.8, 4.4, 0.4, 0.7, 0, 0.8, 0x97917f]],
  boards: [['D', 2.2, 4, 0.7, 3, 0.05, 'door']], pictures: { door: plate(110, 140, '#6d7f8c', []) },
};

export const PORTRAITS = { '22_23': { 19779: cafe, 9087: pink, 9157: dent, 9158: pharmacy, 28978: corner, 28986: shops, 10099: solid, 9086: garage, 19780: school } };
