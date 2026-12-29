// Εγνατία and Ελένης Σβορώνου, measured on panoramas of 2026 (mapillary 1784415252735783, 1363627419265395, 1369147905300067, 4490296747896919, 1038683828928303, 1541907930260055, 1690480335320075, 2161721674372750, 1622840238829165).
import { BIG, CAFE, CLOTHES, DOOR, OFFICE, PHARMACY, SMALL, ground, plate, says } from './draw.js';

const AT = [-288, -774], up = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat();
const roll = (col, line, tag) => [200, 170, (g, w, h) => {
  ground(g, w, h, col), (g.fillStyle = line); for (let y = 5; y < h; y += 8) g.fillRect(0, y, w, 2);
  (g.lineCap = 'round');
  for (const [paint, thick, y0, q] of tag) { (g.strokeStyle = paint), (g.lineWidth = thick), g.beginPath(), g.moveTo(w * 0.08, h * y0); for (let k = 0; k < 7; k++) g.quadraticCurveTo(w * (0.13 + 0.12 * k), h * (y0 + (k % 2 ? q : -q)), w * (0.19 + 0.12 * k), h * (y0 + ((k * 5) % 3) * 0.04)); g.stroke(); }
}];
/** Red letters of lamps that run over a black strip. */
const lamps = (word) => [260, 40, (g, w, h) => { ground(g, w, h, '#1a0a0a'), says(g, word, w / 2, h * 0.54, w * 0.94, 'tech', 30, '#ff4030'); }];

// ---- the hotel of brown plaster, from the shop with cloth to the watches at the corner
const H0 = 5.6, HH = 3.1, TAUPE = 0x9c8674, DEEP = 0x8597a6;
/** The columns of windows on Εγνατία; the second and the last but one stand forward and end higher. */
const COLS = [[0.75, 2.75], [3.7, 6.2], [7.1, 9.5], [10.3, 12.4], [13.1, 15.2], [15.9, 18], [18.9, 21.4], [22.3, 24.4]], TALL = [1, 6], WEST = up(9, (k) => [[0.9 + 3.05 * k, 3.2 + 3.05 * k]]);
const hotel = {
  name: 'egnatia-svoronou hotel', at: AT, seed: 8584, levels: 9, gf: H0, fh: HH, back: 0, first: 12, paint: TAUPE,
  ring: [[-22.7, 36, 1], [-24.8, 7.8, 1], [-21.6, 3.5, 1], [-1.3, 18.2, 0], [-10.7, 30.9, 2], [-12.1, 29.8, 2], [-11.7, 35.2, 0]], frames: { S: { wall: 2 }, C: { wall: 1 }, W: { wall: 0 } }, storeys: { 0: [[28.28, 'blind']], 1: [[5.36, 'blind']], 2: [[25.06, 'blind']] },
  plain: [['S', 0, null, -0.8, H0, 0, 0x4d4640, 0.4], ['C', 0, null, -0.8, H0, 0, 0x54281f], ['W', 0, null, -0.8, H0, 0, 0x5c534b, 0.5]],
  panes: [
    ...up(8, (k) => [...COLS.map(([a, z], n) => ['S', a, z, H0 + HH * k + 0.45, H0 + HH * k + 2.45, TALL.includes(n) ? 0.5 : 0.04, BIG, OFFICE, 3, k + 1]), ['C', 1, 4.4, H0 + HH * k + 0.45, H0 + HH * k + 2.45, 0.04, BIG, OFFICE, 3, k + 1], ...WEST.map(([a, z]) => ['W', a, z, H0 + HH * k + 0.45, H0 + HH * k + 2.45, 0.04, BIG, OFFICE, 3, k + 1])]),
    ['S', 0.5, 3.1, 0.2, 3, 0.05, BIG, CLOTHES, 2], ['S', 6.6, 8.8, 0.3, 2.9, 0.05, BIG, SMALL, 2], ['S', 9.7, 11.7, 0.05, 3.1, 0.05, BIG, CAFE, 2], ['S', 12.3, 14.5, 0.05, 3.1, 0.05, BIG, CAFE, 2], ['S', 15.3, 17.3, 0.3, 2.9, 0.05, BIG, SMALL, 1], ['S', 17.9, 19.3, 0.3, 2.8, 0.05, BIG, SMALL, 1], ['S', 19.6, 21, 0.3, 2.8, 0.05, BIG, SMALL, 1], ['S', 22, 24.6, 0.4, 2.7, 0.05, BIG, SMALL, 2],
    ['C', 1, 4.2, 0.4, 2.7, 0.05, BIG, SMALL, 2], ...[3, 9, 15, 21].map((u) => ['W', u, u + 3.6, 0.3, 2.9, 0.05, BIG, SMALL, 2]),
  ],
  boxes: [
    ...TALL.flatMap((n) => { const [a, z] = COLS[n], c = a - 0.5, d = z + 0.5; return [['S', c, d, H0, H0 + 8 * HH + 0.9, 0, 0.45, 0xa58e7b]]; }), ['S', 0, 25.06, H0 + 8 * HH, H0 + 8 * HH + 0.4, -0.3, 0.12, 0xb09a87], ['C', 0, 5.36, H0 + 8 * HH, H0 + 8 * HH + 0.4, -0.3, 0.12, 0xb09a87], ['W', 0, 28.28, H0 + 8 * HH, H0 + 8 * HH + 0.4, -0.3, 0.12, 0xb09a87],
    ['S', 0, 25.06, H0 - 0.35, H0, 0, 1.2, 0x6f655b], ['C', 0, 5.36, H0 - 0.35, H0, 0, 1.6, 0x6f655b], ['W', 0, 28.28, H0 - 0.35, H0, 0, 1.2, 0x6f655b],
    ...[[0, 0.35, 0x6c6863], [3.25, 3.6, 0x6c6863], [6.05, 6.45, 0x2b2d31], [8.95, 9.3, 0x2b2d31], [14.9, 15.15, 0xc9bfa8], [17.45, 17.75, 0xc9bfa8], [19.38, 19.52, 0xb9b8b2], [21.1, 21.7, 0x54281f], [24.7, 25.06, 0x54281f]].map(([a, z, c]) => ['S', a, z, -0.4, 5.1, 0, 0.18, c]),
    ['S', 0.3, 3.3, 3.2, 4.3, 0, 0.3, 0x5b4a42], ['S', 9.3, 14.9, 3.35, 4.15, 0, 0.9, 0x3a2a18], ['S', 15.15, 17.45, 3, 4.2, 0, 0.25, 0xd6ccb4], ['S', 21.6, 25.06, 3, 5.1, 0, 0.35, 0x54281f], ['C', 0, 5.36, 3, 5.1, 0, 0.35, 0x54281f], ['C', 0, 0.8, -0.4, 5.1, 0, 0.36, 0x6d2f24],
  ],
  rails: [...COLS.flatMap(([a, z], n) => up(8, (k) => [['S', a, z, H0 + HH * k + 0.45, 0.75, TALL.includes(n) ? 0.6 : 0.14, 'glass', DEEP]]))],
  boards: [
    ['S', 0.4, 3.2, 3.3, 4.2, 0.32, 'cloth', 0.1], ['S', 3.6, 6.05, 0.1, 3, 0.06, 'coins', 0.6], ['S', 3.6, 6.05, 3.05, 5.1, 0.1, 'gold', 0.8], ['S', 6.45, 8.95, 3, 3.55, 0.12, 'optics', 0.5], ['S', 6.45, 8.95, 3.6, 5.1, 0.12, 'glasses', 0.4],
    ['S', 9.35, 14.85, 3.4, 4.1, 0.92, 'imperial', 1.1], ['S', 9.35, 9.45, 0, 3.35, 0.2, 'neon', 1.6], ['S', 11.95, 12.07, 0, 5.2, 0.2, 'neon', 1.6], ['S', 14.7, 14.8, 0, 3.35, 0.2, 'neon', 1.6],
    ['S', 17.8, 19.4, 3, 4.1, 0.2, 'casio', 0.4], ['S', 19.5, 21.1, 3, 4.1, 0.2, 'jewel', 0.5], ['S', 21.9, 24.5, 4.1, 4.9, 0.37, 'watches', 0.15], ['C', 0.05, 0.75, 0.4, 5, 0.38, 'seiko', 0.35], ['C', 1.1, 4.4, 4.1, 4.9, 0.37, 'watches', 0.15],
  ],
  pictures: {
    cloth: [240, 78, (g, w, h) => { ground(g, w, h, '#6a5a50'), (g.fillStyle = '#8f2f2a'); for (let k = 0; k < 9; k++) g.fillRect(14 + k * 24, 18, 7 + (k % 3) * 3, 42), k % 2 && g.fillRect(14 + k * 24, 36, 18, 6); }],
    gold: [230, 190, (g, w, h) => { ground(g, w, h, '#1f55b8'), (g.fillStyle = '#f2b62e'), g.beginPath(), g.moveTo(w * 0.1, h * 0.5), g.lineTo(w * 0.3, h * 0.12), g.lineTo(w * 0.42, h * 0.5), g.fill(), says(g, 'GOLD', w * 0.7, h * 0.3, w * 0.5, 'fat', 48, '#ffffff'), (g.fillStyle = '#ffffff'), g.fillRect(w * 0.1, h * 0.72, w * 0.8, h * 0.1); }],
    coins: [180, 210, (g, w, h) => { ground(g, w, h, '#a9b8e2'); for (const x of [0.25, 0.75]) (g.fillStyle = '#e0953a'), g.beginPath(), g.arc(w * x, h * 0.2, 29, 0, 7), g.fill(), (g.fillStyle = '#fbe9c8'), g.fillRect(w * x - 17, h * 0.17, 34, 5), g.fillRect(w * x - 13, h * 0.22, 26, 5); (g.fillStyle = '#5a68a8'); for (const [x, y, q] of [[0.1, 0.42, 0.3], [0.1, 0.5, 0.24], [0.6, 0.42, 0.3], [0.6, 0.5, 0.26]]) g.fillRect(w * x, h * y, w * q, 8); (g.fillStyle = '#e6bf52'), g.fillRect(w * 0.1, h * 0.66, w * 0.3, h * 0.2), g.fillRect(w * 0.6, h * 0.66, w * 0.3, h * 0.2), (g.fillStyle = '#23305f'), g.fillRect(w * 0.49, 0, 5, h); }],
    optics: plate(260, 56, '#16181c', [['ΟΠΤΙΚΑ ΒΗΣΣΑΡΗΣ', 0.54, 'wide', 34, '#e8eaee']]),
    glasses: [230, 130, (g, w, h) => { ground(g, w, h, '#d9dcda'), (g.strokeStyle = '#1b1c20'), (g.lineWidth = 9), g.beginPath(), g.arc(w * 0.3, h * 0.45, 32, 0, 7), g.moveTo(w * 0.7 + 32, h * 0.45), g.arc(w * 0.7, h * 0.45, 32, 0, 7), g.moveTo(w * 0.44, h * 0.42), g.quadraticCurveTo(w / 2, h * 0.3, w * 0.56, h * 0.42), g.stroke(), says(g, 'ΦΑΚΟΙ ΕΠΑΦΗΣ', w / 2, h * 0.89, w * 0.8, 'plain', 18, '#3a3d42'); }],
    imperial: [540, 70, (g, w, h) => { const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#8a5a22'), f.addColorStop(1, '#5a3410'), (g.fillStyle = f), g.fillRect(0, 0, w, h), says(g, 'HOTEL', w * 0.13, h * 0.58, w * 0.18, 'plain', 30, '#ffdf9c'), says(g, 'IMPERIAL', w * 0.52, h * 0.44, w * 0.4, 'didot', 50, '#ffeec4'), says(g, 'PLUS', w * 0.82, h * 0.5, w * 0.14, 'didot', 27, '#ffdf9c'), (g.fillStyle = '#ffdf9c'); for (const x of [0.48, 0.52, 0.56]) g.beginPath(), g.arc(w * x, h * 0.88, 4, 0, 7), g.fill(); }],
    neon: [8, 60, (g, w, h) => ground(g, w, h, '#ff9a4a')],
    casio: plate(170, 115, '#1d1e21', [['CASIO', 0.76, 'wide', 36, '#c9ccd2'], ['• • •', 0.3, 'plain', 24, '#8f939a']]), jewel: [170, 115, (g, w, h) => { ground(g, w, h, '#e6e6e2'), (g.strokeStyle = '#24262a'), (g.lineWidth = 4), g.beginPath(), g.arc(w * 0.17, h * 0.48, 22, 0.8, 5.4), g.stroke(), says(g, 'ΑΠΟΣΤΟΛΟΥ', w * 0.54, h * 0.48, w * 0.82, 'plain', 34, '#24262a'), says(g, 'jewellery', w * 0.7, h * 0.74, w * 0.4, 'plain', 17, '#44474c', 400); }],
    watches: plate(260, 76, '#54281f', [['ΣΕΒΑΣΤΙΔΗΣ', 0.52, 'slab', 42, '#d3c7b8']]),
    seiko: [70, 420, (g, w, h) => { ground(g, w, h, '#6d2f24'); [...'SEIKO'].forEach((c, k) => says(g, c, w / 2, h * (0.12 + 0.19 * k), w * 0.8, 'wide', 64, '#e6ded6')); }],
  },
  glows: [['S', 4.8, 1.4, 3, 2, 1.8, 1.2], ['S', 12.1, 1.5, 3.2, 3.6, 2, 1.1], ['S', 20.4, 1.4, 3, 2.4, 1.7, 1.6]],
};

// ---- offices between ribs of aluminium, over the shoe shop and the yellow gold market
const O0 = 5.9, OH = 3.35, RIB = 0x8d8a84;
const office = {
  name: 'egnatia-svoronou office', at: AT, seed: 8583, levels: 8, gf: O0, fh: OH, back: 0, first: 12, paint: 0xaaa59a, worn: 0.25,
  ring: [[-10.7, 30.9, 0], [-1.3, 18.2, 1], [11, 27, 0], [2.3, 40.1, 2]], frames: { S: { wall: 1 } }, storeys: { 1: [[15.12, 'blind']] },
  plain: [['S', 0, 9.2, -0.8, O0, 0, 0xe4e2dc], ['S', 9.2, null, -0.8, O0, 0, 0xd8bc52]],
  panes: [...up(7, (k) => [['S', 0.75, 15.05, O0 + OH * k + 1.05, O0 + OH * k + 2.95, 0.05, BIG, OFFICE, 12, k + 1]]), ['S', 0.5, 4, 0.15, 4.4, 0.05, BIG, CLOTHES, 2], ['S', 5.25, 8.8, 0.15, 2.75, 0.05, BIG, CLOTHES, 2], ['S', 5.25, 8.8, 3.5, 4.8, 0.05, BIG, CLOTHES, 2]],
  boxes: [['S', 0, 0.7, O0, O0 + 7 * OH + 0.3, 0, 0.3, 0xcfcbc0], ...up(13, (k) => [['S', 0.72 + 1.19 * k, 0.8 + 1.19 * k, O0, O0 + 7 * OH, 0, 0.17, RIB]]), ...up(7, (k) => [['S', 0.7, 15.12, O0 + OH * k + 2.95, O0 + OH * k + 3.03, 0, 0.12, RIB]]),
    // the machines that cool the offices, one here and one there
    ...[[1, 6], [6, 6], [9, 6], [2, 5], [4, 5], [7, 5], [8, 5], [3, 4], [7, 4], [6, 3], [9, 2], [2, 1], [8, 0]].map(([c, k]) => ['S', 0.95 + 1.19 * c, 1.8 + 1.19 * c, O0 + OH * k + 0.35, O0 + OH * k + 1, 0.12, 0.5, 0xd9d8d3]),
    ['S', 0, 15.12, O0 - 0.3, O0 + 0.25, 0, 1.3, 0xbab4a5], ['S', 0, 15.12, O0 + 7 * OH, O0 + 7 * OH + 0.6, -0.3, 0.3, 0xa39d92], ['S', 4.05, 5.2, -0.4, 5, 0, 0.12, 0x232428], ['S', 9.2, 10, -0.8, O0 - 0.3, 0, 0.14, 0xdfc35a], ['S', 14.4, 15.12, -0.8, O0 - 0.3, 0, 0.14, 0xdfc35a], ['S', 10, 14.4, 2.85, 3.2, 0, 0.3, 0x1a0a0a]],
  boards: [['S', 5.25, 8.8, 2.8, 3.45, 0.1, 'olympic', 0.3], ['S', 4.1, 5.15, 0.6, 2.7, 0.14, 'os', 0.3], ['S', 4.1, 5.15, 3.2, 4.7, 0.14, 'social', 0.2], ['S', 10, 14.4, 2.85, 3.2, 0.32, 'lamps', 1.6], ['S', 10, 14.4, 3.25, 5.1, 0.1, 'market', 0.3], ['S', 10, 14.4, 0, 2.85, 0.05, 'vitrine', 0.5]],
  pictures: {
    olympic: plate(330, 60, '#e4e2dc', [['OS OLYMPIC STORES', 0.55, 'wide', 34, '#6d6c6a']]), lamps: lamps('ΧΡΥΣΩΝ ΚΟΣΜΗΜΑΤΩΝ'),
    os: [90, 180, (g, w, h) => { ground(g, w, h, '#232428'), (g.strokeStyle = '#f0f0ee'), (g.lineWidth = 5), g.beginPath(), g.arc(w * 0.33, h * 0.4, 17, 0, 7), g.stroke(), says(g, 'S', w * 0.7, h * 0.42, 40, 'round', 52, '#f0f0ee', 400), (g.fillStyle = '#c9c9c6'), g.fillRect(w * 0.2, h * 0.66, w * 0.6, 6), g.fillRect(w * 0.28, h * 0.74, w * 0.44, 5); }],
    social: [90, 130, (g, w, h) => { ground(g, w, h, '#2a2b2f'), (g.fillStyle = '#c23a3a'), g.fillRect(w * 0.25, h * 0.12, w * 0.5, h * 0.3), (g.fillStyle = '#d9d9d6'); for (const y of [0.55, 0.67, 0.79]) g.fillRect(w * 0.2, h * y, w * 0.6, 7); }],
    market: [370, 156, (g, w, h) => { ground(g, w, h, '#cdb45a'), (g.fillStyle = '#23282a'), g.beginPath(), g.ellipse(w / 2, h, w * 0.46, h * 0.88, 0, Math.PI, 0), g.fill(), (g.strokeStyle = '#e0c66a'), (g.lineWidth = 4), g.stroke(), (g.fillStyle = '#d9b552'), g.beginPath(), g.arc(w / 2, h * 0.4, 21, 0, 7), g.fill(), says(g, 'ΑΓΟΡΑ ΧΡΥΣΟΥ', w / 2, h * 0.7, w * 0.6, 'slab', 32, '#e9d9a0'), says(g, 'GOLD MARKET', w / 2, h * 0.89, w * 0.5, 'slab', 21, '#e9d9a0'); }],
    vitrine: [280, 180, (g, w, h) => { ground(g, w, h, '#1f2022'), (g.fillStyle = '#f0dfae'), g.fillRect(12, 14, w - 24, h * 0.72), (g.fillStyle = '#caa53c'); for (let r = 0; r < 4; r++) for (let c = 0; c < 13; c++) g.beginPath(), g.arc(30 + c * 18, 34 + r * 30, 4 + ((c * r) % 3), 0, 7), g.fill(); (g.fillStyle = '#6a5a34'); for (let r = 1; r < 4; r++) g.fillRect(12, 18 + r * 30, w - 24, 3); g.fillRect(w * 0.66, 0, 8, h); }],
  },
  glows: [['S', 4.6, 1.5, 3.4, 4.4, 2, 1.8], ['S', 12.2, 1.4, 2.8, 2.4, 1.7, 1.1]],
};

// ---- Εγνατία, north side: the cream house of the pharmacy, with a tower that stands back
const P0 = 5.2, PH = 3.7, CREAM = 0xe0cf9c, LIGHT = 0xebdfbb, SALMON = 0xc98a6c, SHUT = 0x6d7a8c, ROOF = P0 + 2 * PH, PG = 0x1f5a4a, BACK = 1.8;
// The walls are those of the tower, which stands back: nothing may rise far above the walls of its house, so the low front is what is built out.
const forth = (at, list) => list.map((q) => q.map((v, i) => (at.includes(i) ? v + BACK : v)));
const pharmacy = {
  name: 'egnatia-svoronou pharmacy', at: AT, seed: 19908, levels: 7, gf: P0, fh: (2 * PH + 12.4) / 6, back: 0, first: 12, paint: CREAM, worn: 0.2,
  ring: [[-6.8, -23.8, 1], [-18.2, -31.6, 0], [-9.8, -43.8, 2], [1.7, -35.9, 0]], frames: { S: { wall: 0 } }, storeys: { 0: [[13.81, 'blind']] },
  plain: [['S', 0, null, -0.8, P0, 0, 0xdcc98f, 0.3]],
  panes: forth([5], [
    ...up(2, (k) => [['S', 4.4, 9.4, P0 + PH * k + 0.15, P0 + PH * k + 2.75, 0.05, BIG, OFFICE, 4, k + 1]]), ['S', 1, 4, 0.1, 2.9, 0.05, BIG, PHARMACY, 2], ['S', 5.9, 7.6, 0, 2.7, 0.05, DOOR], ['S', 9.4, 12.2, 0.2, 2.8, 0.05, BIG, SMALL, 2], ['S', 2.2, 3.6, 3.9, 4.7, 0.05, BIG, SMALL, 2], ['S', 6.2, 8, 3.9, 4.7, 0.05, BIG, SMALL, 2], ['S', 10.6, 12.2, 3.9, 4.7, 0.05, BIG, SMALL, 2],
    ...up(4, (k) => [[4.3, 6.4], [7.4, 9.5]].map(([a, z]) => ['S', a, z, ROOF + 3 * k + 0.3, ROOF + 3 * k + 2.4, -1.72, BIG, OFFICE, 2, 2])),
  ]),
  boxes: forth([5, 6], [
    ['S', 0, 13.81, -0.8, P0, -BACK, 0, 0xdcc98f], ['S', 0, 13.81, P0, ROOF, -BACK, 0, CREAM],
    // wings that stand forward beside the balconies
    ...[[0, 3.9], [9.9, 13.81]].flatMap(([a, z]) => [['S', a, z, P0 + 0.1, ROOF + 0.9, 0, 0.7, CREAM], ['S', a, z, ROOF + 0.9, ROOF + 1.2, 0, 0.85, LIGHT]]), ['S', 0, 13.81, P0 - 0.2, P0 + 0.1, 0, 0.9, LIGHT], ['S', 0, 13.81, ROOF, ROOF + 0.9, -0.2, 0.4, LIGHT],
    ...up(2, (k) => [1.95, 11.85].flatMap((u) => [['S', u - 0.75, u - 0.02, P0 + PH * k + 1, P0 + PH * k + 2.9, 0.7, 0.78, SHUT], ['S', u + 0.02, u + 0.75, P0 + PH * k + 1, P0 + PH * k + 2.9, 0.7, 0.78, SHUT], ...[-0.8, -0.35, 0.1, 0.55].map((d) => ['S', u + d, u + d + 0.25, P0 + PH * k + 0.25, P0 + PH * k + 0.75, 0.7, 0.76, LIGHT])])), ['S', 3.9, 9.9, P0 + PH - 0.2, P0 + PH, 0, 1, LIGHT],
    // the tower
    ['S', 4.1, 9.7, ROOF, ROOF + 12, -1.8, -1.76, SALMON], ['S', 0, 13.81, ROOF + 12.4, ROOF + 12.8, -2.1, -1.6, LIGHT],
    ...up(4, (k) => [[3.9, 6.7], [7.1, 9.9]].map(([a, z]) => ['S', a, z, ROOF + 3 * k + 2.75, ROOF + 3 * k + 3.15, -1.8, -0.5, 0xf2efe8])), ...up(4, (k) => [2.6, 10.6].map((u) => ['S', u, u + 0.8, ROOF + 3 * k + 0.8, ROOF + 3 * k + 2.3, -1.8, -1.72, SHUT])),
    ['S', 0, 13.81, 3.45, 3.7, 0, 1.5, 0x2e2b28], ['S', 0.6, 5.5, 2.95, 3.45, 0, 0.25, 0x23302e], ['S', 4.1, 5.7, -0.4, 1, 0, 0.1, PG], ['S', 0, 0.9, -0.4, 1, 0, 0.1, PG], ['S', 7.8, 9.3, -0.4, 2.9, 0, 0.1, 0xb9c4b4], ['S', 12.3, 13.6, -0.4, 2.9, 0, 0.1, 0xb9c4b4],
  ]),
  rails: forth([5], [...up(2, (k) => [['S', 3.9, 9.9, P0 + PH * k + 0.02, 0.95, 0.9, 'bars', 0x2c2a2a]]), ...up(4, (k) => [[3.9, 6.7], [7.1, 9.9]].map(([a, z]) => ['S', a, z, ROOF + 3 * k + 3.15, 0.9, -0.55, 'bars', 0x3a3636]))]),
  boards: forth([5], [['S', 0.7, 5.4, 2.98, 3.42, 0.27, 'sign', 0.7], ['S', 4.15, 5.65, 0.15, 0.95, 0.12, 'small', 0.15], ['S', 6, 6.9, 3.75, 4.65, 1.4, 'cross', 1], ['S', 7.85, 9.25, 0.3, 2.8, 0.12, 'face', 0.3], ['S', 12.35, 13.55, 0.3, 2.8, 0.12, 'face', 0.3], ['S', 9.4, 12.2, 2.85, 3.35, 0.1, 'lens', 0.4]]),
  pictures: {
    sign: [430, 46, (g, w, h) => { ground(g, w, h, '#23302e'), says(g, 'ΦΑΡΜΑΚΕΙΟ', w / 2, h * 0.55, w * 0.62, 'wide', 38, '#f2f4f0'), (g.fillStyle = '#2f8f6c'); for (const x of [0.07, 0.93]) g.beginPath(), g.arc(w * x, h / 2, 17, 0, 7), g.fill(); }], small: plate(150, 80, '#1f5a4a', [['PHARMACY', 0.4, 'wide', 24, '#e9efe6']]),
    cross: [90, 90, (g, w, h) => { ground(g, w, h, '#dcc98f'), (g.fillStyle = '#1f8f5a'), g.fillRect(w * 0.33, 4, w * 0.34, h - 8), g.fillRect(4, h * 0.33, w - 8, h * 0.34); }], face: [110, 190, (g, w, h) => { ground(g, w, h, '#1d5a48'), (g.fillStyle = '#9fc0ae'), g.beginPath(), g.ellipse(w / 2, h * 0.42, 30, 42, 0, 0, 7), g.fill(), (g.fillStyle = '#17241f'), g.fillRect(w * 0.24, h * 0.34, 24, 15), g.fillRect(w * 0.54, h * 0.34, 24, 15), g.fillRect(w * 0.44, h * 0.36, 12, 4); }],
    lens: [260, 46, (g, w, h) => { ground(g, w, h, '#d6cfb4'), (g.strokeStyle = '#2f3a36'), (g.lineWidth = 5), g.beginPath(), g.arc(w * 0.42, h / 2, 15, 0, 7), g.moveTo(w * 0.58 + 15, h / 2), g.arc(w * 0.58, h / 2, 15, 0, 7), g.moveTo(w * 0.48, h / 2), g.lineTo(w * 0.52, h / 2), g.stroke(); }],
  },
  glows: forth([2], [['S', 2.8, 1.4, 3, 2.4, 1.9, 1.7], ['S', 10.8, 1.4, 3, 1.8, 1.8, 1.7]]),
};

// ---- the old corner house with the rounded balcony
const Q0 = 7.4, QH = 3.8, OLD = 0xd9cdae, TRIM = 0xe9e0c8, BROWN = 0x54402f, QT = Q0 + 2 * QH, WALL = 0xd8c58d;
const SW = [1.3, 4.1, 6.9, 9.7], NW = [2.2, 5.2, 8.2, 11, 13.8];
const shutters = (f, u, y, o = 0) => [[f, u - 0.62, u - 0.02, y, y + 2.3, o, o + 0.08, BROWN], [f, u + 0.02, u + 0.62, y, y + 2.3, o, o + 0.08, BROWN], [f, u - 0.8, u + 0.8, y + 2.4, y + 2.6, o, o + 0.2, TRIM]];
const old = {
  name: 'egnatia-svoronou old', at: AT, seed: 19911, levels: 3, gf: Q0, fh: QH, back: 0, first: 12, paint: OLD, worn: 0.35,
  ring: [[13, -28.1, 1], [4.2, -15.1, 1], [2.3, -15, 1], [-7.8, -22.3, 0], [-1.2, -31.8, 2], [1.8, -29.6, 2], [3.1, -31.3, 2], [1.7, -32.3, 2], [3.3, -34.7, 2], [5, -33.7, 0]], frames: { S: { wall: 2 }, C: { wall: 1 }, N: { wall: 0 } }, storeys: { 0: [[15.7, 'blind']], 1: [[1.9, 'blind']], 2: [[12.46, 'blind']] },
  plain: [['S', 0, null, -0.8, Q0, 0, WALL, 0.3], ['C', 0, null, -0.8, Q0, 0, WALL, 0.3], ['N', 0, null, -0.8, Q0, 0, WALL, 0.3]],
  panes: [
    ['S', 0.5, 3.2, 0.1, 2.9, 0.05, BIG, OFFICE, 2], ['S', 3.5, 6, 0.1, 2.9, 0.05, BIG, OFFICE, 2], ['S', 9.1, 10.5, 0.9, 2.8, 0.05, BIG, CAFE, 1], ['S', 11.2, 12.2, 0, 2.7, 0.05, DOOR], ['S', 7, 7.9, 0, 2.7, 0.05, DOOR],
    ['N', 0.6, 2.6, 0.1, 2.8, 0.05, BIG, CAFE, 2], ['N', 4.6, 6.6, 0, 2.9, 0.05, BIG, CAFE, 2], ['N', 7.4, 9.4, 0, 2.9, 0.05, BIG, CAFE, 2], ['N', 10.6, 12.2, 0, 2.7, 0.05, DOOR], ['N', 13, 15, 0.3, 2.8, 0.05, BIG, SMALL, 2],
    ...SW.map((u) => ['S', u - 0.8, u + 0.8, 4.9, 6.2, 0.05, BIG, SMALL, 2]), ...NW.map((u) => ['N', u - 0.9, u + 0.9, 4.9, 6.2, 0.05, BIG, SMALL, 2]),
  ],
  boxes: [
    ...up(2, (k) => [...SW.flatMap((u) => shutters('S', u, Q0 + QH * k + 0.35)), ...NW.flatMap((u) => shutters('N', u, Q0 + QH * k + 0.35))]), ...[['S', 12.46], ['C', 1.9], ['N', 15.7]].flatMap(([f, len]) => [[f, 0, len, Q0 - 0.25, Q0, 0, 0.25, TRIM], [f, 0, len, QT - 0.5, QT - 0.1, 0, 0.35, TRIM], [f, 0, len, QT - 0.1, QT + 0.2, 0, 0.75, 0x8a5a44], [f, 0, len, 3.7, 3.9, 0, 1.4, 0x34302c]]),
    ...up(2, (k) => [...[4.1, 9.7].map((u) => ['S', u - 1, u + 1, Q0 + QH * k - 0.02, Q0 + QH * k + 0.18, 0, 0.9, 0x8a6a4c]), ...[8.2, 11, 13.8].map((u) => ['N', u - 1, u + 1, Q0 + QH * k - 0.02, Q0 + QH * k + 0.18, 0, 0.9, 0x8a6a4c])]),
    ['S', 6.3, 8.6, 2.9, 3.65, 0, 0.3, 0x17181a],
  ],
  // the bay over the corner, closed by a half-round of iron
  rounds: [['C', 0.95, 0, 1.35, Q0 - 0.3, QT + 0.1, OLD, -90, 90], ['C', 0.95, 0, 1.6, Q0 - 0.5, Q0, TRIM, -90, 90], ['C', 0.95, 0, 1.42, Q0 + QH - 0.15, Q0 + QH + 0.1, TRIM, -90, 90], ['C', 0.95, 0, 1.7, QT + 0.1, QT + 0.4, 0x8a5a44, -90, 90], ...up(2, (k) => [-52, 0, 52].map((d) => ['C', 0.95, 0, 1.4, Q0 + QH * k + 0.5, Q0 + QH * k + 2.7, BROWN, d - 13, d + 13]))],
  rails: up(2, (k) => [...[4.1, 9.7].map((u) => ['S', u - 1, u + 1, Q0 + QH * k + 0.18, 0.95, 0.88, 'ornate', 0x26221f]), ...[8.2, 11, 13.8].map((u) => ['N', u - 1, u + 1, Q0 + QH * k + 0.18, 0.95, 0.88, 'ornate', 0x26221f])]),
  boards: [['S', 0.5, 4.5, 2.95, 3.65, 0.1, 'allwyn', 0.6], ['S', 4.5, 6.1, 2.95, 3.65, 0.1, 'opap', 0.8], ['S', 6.35, 8.55, 2.95, 3.6, 0.32, 'gold', 0.7], ['S', 6.3, 6.95, 0.1, 2.85, 0.08, 'poster', 0.4], ['S', 7.95, 8.6, 0.1, 2.85, 0.08, 'poster', 0.4], ['N', 0.7, 2.5, 2.9, 3.25, 0.1, 'lamps', 1.4], ['N', 3.2, 4.1, 1.7, 2.6, 0.06, 'menu', 0.1]],
  pictures: {
    allwyn: plate(330, 60, '#23262b', [['allwyn', 0.5, 'round', 46, '#f2f3f4']]), opap: plate(150, 64, '#1c8fb0', [['ΟΠΑΠ', 0.54, 'round', 40, '#ffffff']]), gold: plate(250, 72, '#17181a', [['ΑΓΟΡΑ ΧΡΥΣΟΥ', 0.54, 'plain', 36, '#f3e6d8']]), lamps: lamps('ΚΑΦΕ'),
    poster: [70, 260, (g, w, h) => { const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#c98a24'), f.addColorStop(1, '#7a4212'), (g.fillStyle = f), g.fillRect(0, 0, w, h), (g.fillStyle = '#f4dc9a'); for (const [x, y, r] of [[0.4, 0.3, 15], [0.6, 0.5, 19], [0.35, 0.68, 12]]) g.beginPath(), g.arc(w * x, h * y, r, 0, 7), g.fill(); }],
    menu: plate(80, 80, '#2f6b4e', [['▪▪▪', 0.35, 'plain', 20, '#e6e2cf'], ['▪▪', 0.65, 'plain', 20, '#e6e2cf']]),
  },
  glows: [['S', 3.2, 1.4, 3, 2.8, 1.8, 1.7], ['S', 7.5, 1.3, 2.8, 1.2, 1.7, 1.3], ['N', 6, 1.4, 3, 3, 1.6, 1.2]],
};

// ---- the tall flats across Σβορώνου, with the lit shop of kitchen things round their corner
const T0 = 5.1, TH = 3.05, SAND = 0xd8c79c;
const tall = {
  name: 'egnatia-svoronou tall', at: AT, seed: 16149, levels: 9, gf: T0, fh: TH, back: 0, first: 1, paint: 0xcfc3a6, slab: [0.4, SAND], flats: { rail: 'bars', iron: 0x55534e, cloth: 0xcdbd95, stripes: false },
  ring: [[40.6, -17.7, 2], [34.5, -18, 2], [32.9, -15.3, 2], [36.4, -13.3, 0], [27.1, -0.6, 1], [15.2, -8.86, 1], [14.3, -12.7, 1], [26.1, -31.5, 1], [40.2, -31.7, 0]], frames: { S: { wall: 4 }, C: { wall: 5 }, W: { wall: 6 } }, storeys: { 4: [[14.49, 'flats']], 5: [[3.94, 'flats']], 6: [[22.2, 'flats']] },
  plain: [['S', 0, null, -0.8, T0, 0, 0x4b4742, 0.4], ['C', 0, null, -0.8, T0, 0, 0x5c5a57], ['W', 0, null, -0.8, T0, 0, 0x5c5a57, 0.3]],
  panes: [['S', 0.3, 4.2, 0.4, 2.7, 0.05, BIG, SMALL, 3], ['S', 6, 8.3, 0.1, 2.8, 0.05, BIG, SMALL, 2], ['C', 0.4, 3.5, 0.3, 2.7, 0.05, BIG, SMALL, 3], ['W', 17.8, 21.8, 0.3, 2.7, 0.05, BIG, SMALL, 3], ['W', 16.2, 17.4, 0, 2.6, 0.05, DOOR], ['W', 10.8, 15.4, 0.3, 2.7, 0.05, BIG, CLOTHES, 3], ['W', 5.6, 9.8, 0.3, 2.7, 0.05, BIG, SMALL, 3], ['W', 0.6, 4.6, 0.3, 2.7, 0.05, BIG, CLOTHES, 3], ['S', 4.8, 5.8, 0, 2.6, 0.05, DOOR]],
  boxes: [['S', 0, 4.6, 3, 3.88, 0, 0.45, 0x8d8b88], ['C', 0, 3.94, 3, 3.88, 0, 0.45, 0x8d8b88], ['W', 15.6, 22.2, 3, 3.88, 0, 0.45, 0x8d8b88], ['S', 0, 14.49, T0 - 0.3, T0, 0, 1.4, SAND], ['C', 0, 3.94, T0 - 0.3, T0, 0, 1.4, SAND], ['W', 0, 22.2, T0 - 0.3, T0, 0, 1.4, SAND], ['S', 8.4, 8.8, -0.4, T0 - 0.3, 0, 0.2, 0xb7ad98], ['S', 11.6, 11.9, -0.4, T0 - 0.3, 0, 0.2, 0xb7ad98], ['S', 14.2, 14.49, -0.4, T0 - 0.3, 0, 0.2, 0xb7ad98], ...[5, 10.2, 15.5].map((u) => ['W', u, u + 0.4, -0.4, T0 - 0.3, 0, 0.2, 0xb7ad98])],
  cloths: [['S', 0, 4.6, 3.02, 1.1, 0.45, 0xddd3bb], ['C', 0, 3.94, 3.02, 1.1, 0.45, 0xddd3bb]],
  boards: [
    ['S', 0.2, 4.4, 3.02, 3.85, 0.47, 'atamian', 0.8], ['W', 17.7, 22, 3.02, 3.85, 0.47, 'atamian', 0.8], ['C', 0.05, 3.9, 3.08, 3.72, 0.47, 'line', 0.5], ['S', 0.2, 4.4, 3.92, 4.75, 0.08, 'kitchen', 0.2], ['C', 0.2, 3.7, 3.92, 4.75, 0.08, 'kitchen', 0.2],
    ['S', 4.7, 5.9, 2.7, 3.3, 0.1, 'casio', 0.5], ['S', 6, 8.35, 3, 3.6, 0.15, 'pink', 0.4], ['S', 8.8, 11.6, 0, 2.9, 0.05, 'grey', 0], ['S', 8.8, 11.6, 3, 3.6, 0.2, 'liza', 0.4], ['S', 11.9, 14.2, 0, 3.1, 0.05, 'tag', 0], ['S', 9, 11.2, 3.7, 4.75, 0.2, 'phone', 0.1],
  ],
  pictures: {
    atamian: plate(420, 82, '#8d8b88', [['atamian', 0.47, 'fat', 84, '#d8382f']]), line: [120, 22, (g, w, h) => { ground(g, w, h, '#8d8b88'), (g.fillStyle = '#d8382f'), g.fillRect(0, 8, w, 6); }],
    kitchen: [320, 74, (g, w, h) => { ground(g, w, h, '#e4e4da'), (g.fillStyle = '#c9cf3a'), g.beginPath(), g.ellipse(w * 0.74, h * 0.6, 60, 26, -0.2, 0, 7), g.fill(), (g.fillStyle = '#eef0c0'), g.beginPath(), g.ellipse(w * 0.72, h * 0.6, 26, 14, -0.2, 0, 7), g.fill(), (g.fillStyle = '#2f2f31'), g.fillRect(w * 0.16, h * 0.42, 34, 32), g.fillRect(w * 0.13, h * 0.36, 50, 8); }],
    casio: plate(130, 64, '#1f3f8f', [['CASIO', 0.54, 'wide', 32, '#ffffff']]), pink: [220, 56, (g, w, h) => { ground(g, w, h, '#d9708c'), (g.fillStyle = '#7a2238'), g.fillRect(w * 0.12, 16, 24, 24), g.fillRect(w * 0.32, 22, w * 0.52, 12); }],
    liza: plate(270, 58, '#2458b0', [['Liza Mobiles', 0.52, 'plain', 38, '#ffffff']]), phone: [200, 96, (g, w, h) => { ground(g, w, h, '#ddd8ce'), says(g, 'THIREOS', w * 0.5, h * 0.27, w * 0.66, 'didot', 30, '#7a3a30'), says(g, 'PHONE Cards', w * 0.42, h * 0.7, w * 0.6, 'plain', 22, '#35312e'), (g.fillStyle = '#c8342c'), g.beginPath(), g.arc(w * 0.88, h * 0.76, 14, 0, 7), g.fill(); }],
    grey: roll('#77756f', '#5c5a55', [['#26262a', 5, 0.45, 0.14], ['#d9d6cc', 4, 0.75, 0.1]]), tag: roll('#4d4b48', '#3a3937', [['#d9d6cc', 13, 0.5, 0.22], ['#1c1b1d', 6, 0.5, 0.22], ['#b8483a', 5, 0.78, 0.1]]),
  },
  // the white kiosk shuts the view of half this front, as it does there
  street: [['clear', 'S', 9.6, 4.6, 2.4, 'tree'], ['kiosk', 'S', 9.6, 4.6, 2.8]],
  glows: [['S', 2.3, 1.4, 2.9, 2.8, 2, 1.8], ['C', 2, 1.4, 2.9, 2, 2, 1.8], ['W', 19, 1.4, 2.9, 2.6, 1.8, 1.6]],
};

export const PORTRAITS = { '19_23': { 8584: hotel, 19908: pharmacy, 19911: old, 16149: tall }, '19_24': { 8583: office } };
