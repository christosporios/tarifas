// Αγγελάκη and Αλεξάνδρου Σβώλου, measured on panoramas of 4 May 2026, a Monday (mapillary 2132146310664780, 2185341268984337, 1511339820389928, 1722013622320071, 1318361060179174, 1197698980078981, 3150127638511515, 990065120384962, 976700604853611, 1316534770693272).
import { BIG, CAFE, MARKET, OFFICE, SMALL, entrance, ground, plate, says } from './draw.js';

const AT = [1068, 350], up = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat();
/** Letters that the photographs do not let one read, or that say a person's name. */
const glare = (back, col, wide = 220) => [wide, 60, (g, w, h) => { ground(g, w, h, back), (g.fillStyle = col); for (let k = 0; k < 8; k++) g.fillRect(w * (0.1 + k * 0.1), h * (0.36 + 0.06 * (k % 2)), w * 0.075, h * (0.34 - 0.08 * (k % 3))); }];
const lines = (g, x, y, w, n, col, thick = 5) => { (g.strokeStyle = col), (g.lineWidth = thick), (g.lineCap = 'round'); for (let k = 0; k < n; k++) { g.beginPath(); for (let i = 0; i <= 20; i++) { const p = x + ((w - (k % 2) * w * 0.25) * i) / 20, q = y + k * thick * 5 + Math.sin(i * 2.3 + k) * thick * 1.2; g[i ? 'lineTo' : 'moveTo'](p, q); } g.stroke(); } };
/** The big dark panes between white frames that ΕΡΤ and the supermarket share. */
const GRID = [420, 170, (g, w, h) => { const f = g.createLinearGradient(0, 0, w, h); f.addColorStop(0, '#5a646c'), f.addColorStop(0.5, '#39424a'), f.addColorStop(1, '#4b555d'), (g.fillStyle = f), g.fillRect(0, 0, w, h), (g.fillStyle = 'rgba(200,215,225,.14)'), g.fillRect(w * 0.12, 0, w * 0.2, h), g.fillRect(w * 0.6, 0, w * 0.13, h), (g.fillStyle = '#22282c'); for (let k = 0; k <= 8; k++) g.fillRect((w * k) / 8 - 2, 0, 4, h); for (const y of [0, 0.36, 0.7, 1]) g.fillRect(0, h * y - 2, w, 4); }];

// ---- the cream flats at the corner: ΜΟΝΑΛΙΣΑ in green, Γρηγόρης, Ζώγια
const CREAM = 0xdfcfa8, MOSS = 0x3d5c49, SAGE = 0x64806b, G = 4.2, NL = 16.1, EL = 15.07;
const way = entrance('E', 8.1, 9.8, 2.75, { wood: 0x5a4a3c, leaves: 2, glass: 0.05, light: 0.5, jamb: 0x9c968a });
const mona = {
  name: 'angelaki-svolou mona', at: AT, seed: 13089, levels: 9, gf: G, fh: 3.05, back: 0, first: 1, paint: CREAM, worn: 0.2, slab: [0.22, 0xe3dccb], flats: { rail: 'bars', iron: 0x7f7d74, cloth: 0xd9d2c0 },
  ring: [[-27.4, 20.5, 2], [-27.4, 9.4, 2], [-31.4, 9.4, 0], [-31.8, 6.6, 0], [-23.1, -4, 1], [-10.1, 5.5, 1], [-11.6, 20.5, 0]], frames: { N: { wall: 4 }, E: { wall: 5 } }, storeys: { 4: [[NL, 'flats']], 5: [[EL, 'flats']] },
  plain: [['N', 0, null, -0.8, G, 0, 0xb9b8a8, 0], ['E', 0, null, -0.8, G, 0, 0x9b978b, 0]],
  panes: [
    ...way.panes, ['E', 0.8, 2.65, 0.35, 3, 0.09, BIG, CAFE, 1], ['E', 13.2, 14.6, 0.05, 2.9, 0.1, BIG, CAFE, 1],
    ['N', 1.4, 4.6, 0.7, 2.9, 0.08, BIG, CAFE, 2], ['N', 5.7, 8.2, 0.05, 2.9, 0.08, BIG, CAFE, 2], ['N', 11, 14, 0.05, 3.1, 0.06, BIG, CAFE, 1],
  ],
  boxes: [
    ...way.boxes,
    // the shop of ΜΟΝΑΛΙΣΑ is one green piece of joinery, with the first balcony over it boxed in as well
    ['E', 0, 7.8, 3.05, 4, 0, 0.14, MOSS], ['E', 0, 0.8, -0.4, 3.05, 0, 0.14, MOSS], ['E', 2.65, 3.15, -0.4, 3.05, 0, 0.14, MOSS], ['E', 4.75, 5.35, -0.4, 3.05, 0, 0.14, MOSS], ['E', 7.3, 7.8, -0.4, 3.05, 0, 0.14, MOSS], ['E', 0.8, 2.65, -0.4, 0.35, 0, 0.14, MOSS], ['E', 5.35, 7.3, -0.4, 0.55, 0, 0.14, MOSS], ['E', 3.15, 4.75, 2.65, 3.05, 0, 0.14, MOSS],
    ['E', -0.1, 9, 3.95, 5, 1.62, 1.78, 0x4f7f60], ...[4.1, 4.8].map((y) => ['E', -0.1, 9, y, y + 0.03, 1.78, 1.8, 0xc9b26a]), ...up(7, (k) => [['E', k * 1.48, k * 1.48 + 0.03, 4, 4.95, 1.78, 1.8, 0xc9b26a]]),
    ...[2.85, 5].map((u) => ['E', u, u + 0.09, 1.5, 2.2, 0.14, 0.24, 0xf0dca0]),
    ['E', 10.1, 13.1, -0.4, 3.1, 0, 0.1, SAGE], ['E', 14.65, EL, -0.4, 3.1, 0, 0.1, SAGE], ['E', 10.1, EL, 3.1, 3.95, 0, 0.4, 0xdcd9cd], ['E', 10.2, 10.9, 2.6, 3.7, 0.4, 0.75, 0xd5d3cc],
    ['N', 0, 1.35, -0.4, 3.1, 0, 0.14, SAGE], ['N', 1.35, 4.65, -0.4, 0.7, 0, 0.14, SAGE], ['N', 4.65, 5.65, -0.4, 3.1, 0, 0.14, SAGE], ['N', 0, 8.3, 3.1, 3.7, 0, 0.45, 0xe2e0d6], ['N', 9.6, 10.9, -0.4, 3.9, 0, 0.16, SAGE], ['N', 14, NL, -0.4, 3.9, 0, 0.16, SAGE], ['N', 10.9, 14, 3.1, 3.9, 0, 0.16, 0x55705c],
    ['N', 0, NL, 3.72, 3.95, 0, 0.9, 0x3b3d3e],
    ...[[0.8, 3.4], [4.6, 3.4]].map(([u, o]) => ['N', u, u + 0.09, -0.2, 2.6, o, o + 0.09, 0xd8d5cb]),
  ],
  cloths: [['N', -0.2, 5.8, 3.1, 3.7, 0.45, 0x3c3e40, 0.25]],
  rails: [['N', 0.2, 5.4, -0.05, 1.05, 3.55, 'glass', 0xaab5b0]],
  boards: [
    ['E', 3, 4.95, 3.12, 3.6, 0.17, 'lisa', 0.8], ['E', 3.2, 4.7, 0, 2.65, 0.08, 'deco', 0.35], ['E', 5.4, 7.25, 0.55, 3.05, 0.17, 'poster', 0.55], ['E', 5.6, 7.1, 3.12, 3.38, 0.2, 'pink', 1.6], ['E', 11, 13, 1.1, 2, 0.12, 'words', 0.05],
    ['E', 12.2, 14.2, 3.2, 3.85, 0.44, 'grigoris', 1.4], ['N', 2.6, 5.2, 3.12, 3.68, 0.48, 'grigoris', 1.4],
    ['N', 8.35, 9.45, 0.2, 3.1, 0.3, 'atm', 0.9], ['N', 14.1, 15.35, 1.6, 3.35, 0.2, 'zogia', 0.5], ['N', 14.3, 15.2, 0.8, 1.5, 0.19, 'cards', 0.1],
  ],
  pictures: {
    lisa: plate(230, 56, '#3d5c49', [['ΜΟΝΑΛΙΣΑ', 0.52, 'didot', 46, '#e8c465']]),
    deco: [170, 300, (g, w, h) => { ground(g, w, h, '#1c1a16'), (g.strokeStyle = '#c0a260'), (g.lineWidth = 5); for (let s = 0; s < 2; s++) { g.save(), g.translate(s ? w : 0, 0), g.scale(s ? -1 : 1, 1); for (let k = 0; k < 6; k++) g.beginPath(), g.moveTo(4, 20 + k * 22), g.lineTo(w / 2 - 3, 100 + k * 22), g.stroke(), g.beginPath(), g.moveTo(4, h - 14 - k * 22), g.lineTo(w / 2 - 3, h - 94 - k * 22), g.stroke(); g.restore(); } g.beginPath(), g.arc(w / 2, h * 0.52, 34, 0, 7), g.stroke(), g.fillRect(w / 2 - 3, 0, 6, h); }],
    poster: [190, 250, (g, w, h) => { const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#d8582c'), f.addColorStop(1, '#b8322a'), (g.fillStyle = f), g.fillRect(0, 0, w, h), (g.fillStyle = '#e88a3a'), g.beginPath(), g.arc(w * 0.62, h * 0.24, 70, 0, 7), g.fill(), (g.fillStyle = '#1d1512'), g.beginPath(), g.ellipse(w * 0.48, h * 0.27, 30, 42, 0, 0, 7), g.fill(), g.beginPath(), g.moveTo(w * 0.1, h), g.lineTo(w * 0.28, h * 0.45), g.lineTo(w * 0.7, h * 0.45), g.lineTo(w * 0.9, h), g.fill(), (g.fillStyle = '#e0532e'); for (let r = 0; r < 3; r++) for (let k = 0; k < 9; k++) if (k !== 5) g.fillRect(16 + k * 18, h * (0.58 + r * 0.13), 13, 20 + ((k * 5 + r) % 3) * 3); }],
    pink: glare('#2b1826', '#ff4fd0', 200), words: [220, 100, (g, w, h) => { ground(g, w, h, '#64806b'), lines(g, 14, 26, w - 30, 3, '#dfe8dc', 4); }],
    grigoris: plate(270, 80, '#dcd9cd', [['Γρηγόρης', 0.52, 'fat', 62, '#23b52e']]),
    atm: [120, 300, (g, w, h) => { ground(g, w, h, '#dfe4e2'), says(g, 'ATM', w / 2, 34, 90, 'fat', 34, '#2f8f86'), says(g, 'ATM', w / 2, 82, 90, 'round', 26, '#3f7f9a'), (g.fillStyle = '#f2c8f0'), g.fillRect(12, 112, 96, 188), (g.fillStyle = '#272b33'), g.fillRect(20, 120, 80, 180), (g.fillStyle = '#3f5ea8'), g.fillRect(30, 136, 60, 44), (g.fillStyle = '#8e949c'), g.fillRect(30, 196, 60, 30); }],
    zogia: [140, 200, (g, w, h) => { ground(g, w, h, '#4a2c20'), (g.fillStyle = '#e9dcc4'), g.fillRect(8, 8, w - 16, h - 16), (g.fillStyle = '#2f3f2c'), g.beginPath(), g.ellipse(w / 2, 48, 52, 28, 0, 0, 7), g.fill(), says(g, 'Ζώγια', w / 2, 49, 86, 'fat', 32, '#f0e6d0'), (g.fillStyle = '#5a3626'), g.beginPath(), g.ellipse(w / 2, 140, 34, 22, 0, 0, 7), g.fill(), g.fillRect(w / 2 - 28, 108, 56, 30), (g.fillStyle = '#f6efe2'), g.fillRect(w / 2 - 28, 104, 56, 8); }],
    cards: [110, 84, (g, w, h) => { ground(g, w, h, '#64806b'); for (let k = 0; k < 6; k++) (g.fillStyle = ['#e9e4e6', '#c8486a', '#e6d9b0'][k % 3]), g.fillRect(6 + (k % 3) * 35, 6 + (k > 2) * 40, 29, 33); }],
  },
  street: [['planter', 'N', 0.4, 3.2]],
  glows: [['E', 1.7, 1.4, 2.4, 2.8, 1.8, 1], ['E', 13.9, 1.4, 2.8, 2.7, 2.4, 1.7], ['N', 3, 1.4, 3.2, 2.7, 2.3, 1.6], ['N', 7, 1.4, 3, 2.7, 2.2, 1.4], ['N', 12.5, 1.5, 3, 2.6, 1.9, 1]],
};

// ---- next in Σβώλου: the rest of Ζώγια in green, with the shutters of its door and its window
const NL2 = 8.65;
const zogia = {
  name: 'angelaki-svolou zogia', at: AT, seed: 13090, levels: 8, gf: G, fh: 3.05, back: 0, first: 1, paint: 0xe9ddb8, worn: 0.15, slab: [0.22, 0xeae6da], flats: { rail: 'bars', iron: 0xa9a79f, cloth: 0xe2ddcf },
  ring: [[-31.8, 6.6, 0], [-31.4, 9.4, 2], [-36, 9.4, 0], [-35.8, -2.9, 0], [-30.1, -9.1, 1], [-23.1, -4, 0]], frames: { N: { wall: 4 } }, storeys: { 4: [[8.66, 'flats']] },
  plain: [['N', 0, null, -0.8, G, 0, SAGE, 0]],
  panes: [['N', 0.15, 2, 0.1, 3, 0.06, BIG, CAFE, 3], ['N', 5.75, 8.15, 1.1, 2.55, 0.1, BIG, CAFE, 2]],
  boxes: [
    ['N', 0, 0.15, -0.4, 3.1, 0, 0.16, 0x4a3324], ...[0.72, 1.36, 2].map((u) => ['N', u - 0.05, u + 0.07, 0, 3.05, 0, 0.16, 0x4a3324]), ['N', 0.1, 2.05, 3, 3.15, 0, 0.16, 0x4a3324], ['N', 0.1, 2.05, 0, 0.8, 0, 0.13, 0x4a3324], ['N', 0.1, 2.05, 2.3, 2.42, 0, 0.15, 0x4a3324],
    ['N', 2.4, 4.2, 0, 3.1, 0, 0.1, 0xd9d3b9], ['N', 5.55, 5.75, 0.95, 3.1, 0, 0.16, 0xe3dcc2], ['N', 8.15, 8.35, 0.95, 3.1, 0, 0.16, 0xe3dcc2], ['N', 5.55, 8.35, 0.95, 1.1, 0, 0.22, 0xe3dcc2], ['N', 5.55, 8.35, 2.55, 2.7, 0, 0.16, 0xe3dcc2], ['N', 5.75, 8.15, 2.7, 3.1, 0, 0.08, 0x2c3330],
    ...[0.6, 1.25, 1.9].map((y) => ['N', 4.3, 5.5, y, y + 0.03, 0, 0.015, 0x4d6654]), ['N', 0, NL2, 3.65, 3.95, 0, 0.9, 0x46494a],
  ],
  boards: [['N', 2.55, 4.05, 0.05, 3.05, 0.12, 'leaf'], ['N', 2.08, 2.38, 1.4, 1.95, 0.05, 'card'], ['N', 4.6, 5.2, 1.4, 2.05, 0.05, 'card'], ['N', 7, 8.05, 1.5, 2.3, 0.12, 'menu', 0.4]],
  pictures: {
    leaf: [140, 260, (g, w, h) => { ground(g, w, h, '#d9d3b9'), (g.fillStyle = '#4a4f48'), g.fillRect(14, 12, w - 28, 34); for (const x of [14, 74]) { (g.fillStyle = '#c9c3a8'), g.fillRect(x, 56, 52, h - 60), (g.fillStyle = '#5d625a'); for (let y = 66; y < 190; y += 13) g.fillRect(x + 6, y, 40, 7); } }],
    card: [50, 60, (g, w, h) => { ground(g, w, h, '#dfe6ea'), (g.fillStyle = '#5a9ac8'), g.fillRect(6, 6, w - 12, 30), (g.fillStyle = '#c9a24a'), g.fillRect(6, 42, w - 12, 8); }],
    menu: [110, 84, (g, w, h) => { ground(g, w, h, '#23292b'), says(g, 'COFFEE', w / 2, 16, 70, 'round', 15, '#e8e8e0'), lines(g, 24, 38, 60, 3, '#dfe2da', 3); }],
  },
  street: [['bench', 'N', 6.6, 1.9, 0]],
  glows: [['N', 1.1, 1.4, 2.4, 2.5, 1.8, 1], ['N', 7, 1.6, 2.6, 2.2, 1.9, 1.1]],
};

// ---- Gino's, the falafel, a door of wood, a hairdresser and the café behind its plants
const NL3 = 16.38, BRICK = 0xb5451f;
const door = entrance('N', 7.5, 9.6, 2.9, { wood: 0x8a5a30, leaves: 2, glass: 0.45, light: 0.55, jamb: 0xcfc6b0 });
const side = entrance('W', 5.6, 7.6, 2.8, { wood: 0x3f4240, leaves: 2, glass: 0.05, light: 0.5 });
const ginos = {
  name: 'angelaki-svolou ginos', at: AT, seed: 13094, levels: 8, gf: G, fh: 3.05, back: 0, first: 1, paint: 0xeadfbd, worn: 0.15, slab: [0.22, 0xece8dc], flats: { rail: 'bars', iron: 0xa9a79f, cloth: 0xddd8ca },
  ring: [[-47.7, -2.9, 1], [-48, -16.4, 1], [-43.3, -18.8, 1], [-30.1, -9.1, 0], [-35.8, -2.9, 0]], frames: { W: { wall: 0 }, C: { wall: 1 }, N: { wall: 2 } }, storeys: { 0: [[13.5, 'flats']], 1: [[5.28, 'flats']], 2: [[NL3, 'flats']] },
  plain: [['N', 0, null, -0.8, G, 0, 0xcfc6ae, 0], ['C', 0, null, -0.8, G, 0, 0x4a4038, 0], ['W', 0, null, -0.8, G, 0, 0xc4bba5, 0.3]],
  panes: [
    ...door.panes, ...side.panes, ['N', 0.35, 2.95, 0.1, 2.15, 0.08, BIG, CAFE, 2], ['N', 3.7, 6.9, 0.1, 2.25, 0.08, BIG, CAFE, 2], ['N', 10.8, 13.4, 0.1, 2.75, 0.08, BIG, SMALL, 1], ['N', 14.3, 16.2, 0.1, 2.9, 0.06, BIG, CAFE, 1],
    ['C', 0.4, 4.9, 0.1, 2.9, 0.06, BIG, CAFE, 2], ['W', 9.6, 13, 0.1, 2.8, 0.06, BIG, CAFE, 2], ['W', 1, 4, 0.1, 2.8, 0.06, BIG, SMALL, 2],
  ],
  boxes: [
    ...door.boxes, ...side.boxes, ['N', 0, 0.35, -0.4, 3.75, 0, 0.18, BRICK], ['N', 2.95, 3.3, -0.4, 3.75, 0, 0.18, BRICK], ['N', 0.35, 2.95, 2.15, 3.75, 0, 0.14, BRICK], ['N', 1.6, 1.72, 0, 2.15, 0, 0.16, BRICK], ['N', 0.1, 3.2, 3.6, 3.95, 0, 0.7, 0x4a2c22],
    ...up(4, (k) => [['N', 0.62 + 0.32 * k, 0.84 + 0.32 * k, 2.95, 3.4, 0.14, 0.16, 0x5a2212]]),
    ['N', 3.3, 3.7, -0.4, 3.9, 0, 0.16, 0x1d1b1a], ['N', 6.9, 7.3, -0.4, 3.9, 0, 0.16, 0x1d1b1a], ['N', 3.7, 6.9, 2.25, 3.9, 0, 0.14, 0x1d1b1a], ['N', 3.6, 7, 2.3, 2.42, 0.14, 0.9, 0xb9bcb2],
    ['N', 10.2, 10.75, -0.4, 3.9, 0, 0.18, 0xe2dcc8], ['N', 13.45, 14, -0.4, 3.9, 0, 0.18, 0xe2dcc8], ['N', 10.75, 13.45, 2.8, 3.9, 0, 0.18, 0xe2dcc8], ['N', 14, NL3, 2.95, 3.95, 0, 0.5, 0x2b2724],
    ['N', 7.5, 8.4, 3.2, 3.8, 0.04, 0.4, 0xd5d3cc], ['N', 14.2, NL3, -0.2, 0.95, 2.4, 2.52, 0x3a2a1e],
  ],
  cloths: [['N', 14, 16.3, 3.6, 2.5, 0.5, 0x2f2b28, 0.25], ['C', 0, 5.28, 3.6, 2.2, 0.5, 0x2f2b28, 0.25]],
  boards: [
    ['N', 0.3, 3, 2.2, 2.85, 0.2, 'gino', 0.5], ['N', 3.9, 6.6, 2.55, 3.85, 0.2, 'falafel', 0.8], ['N', 3.75, 4.5, 0.2, 1.7, 0.12, 'menu', 0.3], ['N', 11.6, 12.6, 2.9, 3.8, 0.21, 'round', 0.2], ['N', 10.85, 12, 0.9, 2.7, 0.11, 'blind'], ['N', 14.2, NL3, -0.1, 0.95, 2.54, 'lattice'], 
  ],
  pictures: {
    gino: [270, 66, (g, w, h) => { ground(g, w, h, '#191716'), says(g, 'NEW YORK STYLE', w * 0.33, h * 0.62, w * 0.5, 'round', 22, '#d9d4c6'), says(g, 'GINO’S', w * 0.8, h * 0.3, w * 0.34, 'fat', 25, '#e8e2d2'), says(g, 'PIZZA', w * 0.8, h * 0.72, w * 0.34, 'fat', 25, '#e8e2d2'); }],
    falafel: [270, 130, (g, w, h) => { ground(g, w, h, '#1a1817'), (g.fillStyle = '#a9211c'), g.beginPath(), g.ellipse(w / 2, h / 2, 112, 54, 0, 0, 7), g.fill(), (g.fillStyle = '#efe2c4'), g.beginPath(), g.ellipse(w / 2, h / 2, 102, 45, 0, 0, 7), g.fill(), (g.fillStyle = '#231a17'), g.beginPath(), g.ellipse(w / 2, h / 2, 97, 41, 0, 0, 7), g.fill(), (g.fillStyle = '#b8261f'), g.fillRect(18, 44, w - 36, 42), says(g, 'Falafel', w / 2, 65, 200, 'fat', 48, '#f6ead0'), (g.fillStyle = '#d9a83a'); for (let k = 0; k < 5; k++) g.beginPath(), g.arc(w / 2 - 32 + k * 16, 102, 5, 0, 7), g.fill(); }],
    menu: [70, 130, (g, w, h) => { ground(g, w, h, '#2b2724'); for (let k = 0; k < 8; k++) (g.fillStyle = ['#c8502a', '#e0b43a', '#6f8f3a', '#efe6d2'][k % 4]), g.fillRect(6 + (k % 2) * 31, 6 + (k >> 1) * 31, 27, 26); }],
    round: [100, 90, (g, w, h) => { ground(g, w, h, '#e2dcc8'), (g.fillStyle = '#22201e'), g.beginPath(), g.arc(w / 2, h / 2, 38, 0, 7), g.fill(), (g.strokeStyle = '#e9e3d2'), (g.lineWidth = 6), g.beginPath(), g.moveTo(32, 60), g.lineTo(38, 30), g.lineTo(50, 30), g.moveTo(52, 62), g.lineTo(62, 30), g.lineTo(72, 62), g.stroke(); }],
    blind: [110, 160, (g, w, h) => { ground(g, w, h, '#59605c'), (g.fillStyle = '#d5d6cd'); for (let y = 4; y < h; y += 14) g.fillRect(0, y, w, 8); }],
    lattice: [220, 105, (g, w, h) => { ground(g, w, h, '#241a13'), (g.strokeStyle = '#6a4a30'), (g.lineWidth = 4); for (let k = -6; k < 16; k++) g.beginPath(), g.moveTo(k * 16, 0), g.lineTo(k * 16 + h, h), g.moveTo(k * 16 + h, 0), g.lineTo(k * 16, h), g.stroke(); }],
  },
  street: [['planter', 'N', 14.8, 2.9], ['planter', 'N', 15.9, 2.9], ['bench', 'N', 12, 1.6, 0]],
  glows: [['N', 1.6, 1.3, 2.8, 2.2, 2, 1.2], ['N', 5.3, 1.3, 3, 2.2, 2.3, 1.7], ['N', 12.1, 1.4, 2.6, 2.6, 2, 1.1], ['C', 2.6, 1.4, 4, 2.6, 1.9, 1]],
};

// ---- the cream flats with edges of terracotta over AEOLOS and the driving school
const TERRA = 0xa9604a, EL4 = 14.37, AZUR = 0x1b66a8;
const aeolos = {
  name: 'angelaki-svolou aeolos', at: AT, seed: 13088, levels: 9, gf: 3.9, fh: 3.05, back: 0, first: 1, paint: 0xe6d8b8, worn: 0.2, slab: [0.24, TERRA], flats: { rail: 'bars', iron: 0x8a6a5e, cloth: false },
  ring: [[-27.3, 35.1, 2], [-27.4, 20.5, 0], [-11.6, 20.5, 1], [-13, 34.8, 0]], frames: { E: { wall: 2 } }, storeys: { 2: [[1.2, 'blind'], [EL4, 'flats']] },
  plain: [['E', 0, null, -0.8, 3.9, 0, 0x8f887a, 0.3]],
  panes: [['E', 0.6, 3.6, 0.1, 2.45, 0.08, BIG, OFFICE, 2], ['E', 4, 5.9, 0.1, 2.45, 0.08, BIG, OFFICE, 2], ['E', 6.6, 8.5, 0.1, 2.5, 0.06, BIG, SMALL, 1], ['E', 10.6, 13, 0.1, 2.4, 0.08, BIG, OFFICE, 2], ['E', 9, 9.7, 0.1, 2.4, 0.08, BIG, OFFICE, 1]],
  boxes: [
    ['E', 0.1, 0.55, -0.4, 2.5, 0, 0.3, AZUR], ['E', 3.6, 4, -0.4, 2.5, 0, 0.3, AZUR], ['E', 5.95, 6.4, -0.4, 2.5, 0, 0.3, AZUR], ['E', 0.1, 6.4, 2.45, 3.45, 0, 0.45, AZUR], ['E', 6.5, EL4, 3.35, 3.6, 0, 1, 0x9a6656], ['E', 6.5, 8.8, 2.5, 3.3, 0, 0.12, 0x4c4038],
    ['E', 8.8, EL4, 2.45, 3.3, 0, 0.3, 0x1f2142], ['E', 13.1, EL4, -0.4, 2.45, 0, 0.16, 0x5a5650], ['E', 8.6, 8.95, -0.4, 2.45, 0, 0.16, 0x5a5650],
  ],
  boards: [
    ['E', 0.15, 6.35, 2.55, 3.4, 0.48, 'school', 0.7], ['E', 0.8, 3.4, 1.3, 2.2, 0.11, 'list', 0.3], ['E', 3.65, 3.95, 1.75, 2.05, 0.33, 'stop', 0.3], ['E', 10, 12.2, 2.5, 3.25, 0.33, 'aeolos', 0.9], ['E', 9.75, 10.5, 0.1, 2.4, 0.14, 'tall', 0.7], ['E', 13.2, 14.2, 0.9, 2.3, 0.18, 'rules'],
  ],
  pictures: {
    school: [560, 78, (g, w, h) => { ground(g, w, h, '#1b66a8'), says(g, 'Σχολή', w * 0.2, h * 0.3, 120, 'fat', 32, '#e8584e'), says(g, 'Οδηγών', w * 0.2, h * 0.74, 140, 'fat', 32, '#e8584e'), says(g, 'L', w * 0.4, h * 0.52, 40, 'fat', 62, '#e23a30'), (g.strokeStyle = '#121a2c'), (g.lineWidth = 9), g.beginPath(), g.arc(w * 0.56, h * 1.2, 74, 3.5, 5.5), g.stroke(), (g.strokeStyle = '#e9e6da'), (g.lineWidth = 2), g.setLineDash([9, 7]), g.beginPath(), g.arc(w * 0.56, h * 1.2, 74, 3.5, 5.5), g.stroke(), g.setLineDash([]), says(g, 'Παντσιούκας', w * 0.74, h * 0.56, w * 0.44, 'fat', 38, '#dfe6ee'); }],
    list: [220, 78, (g, w, h) => { ground(g, w, h, '#20303e'), says(g, 'ΣΕΜΙΝΑΡΙΑ Π.Ε.Ι.', w / 2, 20, w * 0.7, 'round', 18, '#e6ebee'), says(g, 'ΑΥΤΟΚΙΝΗΤΙΣΤΙΚΕΣ ΥΠΗΡΕΣΙΕΣ', w / 2, 50, w * 0.94, 'round', 16, '#e6ebee'); }],
    stop: [60, 60, (g, w, h) => { ground(g, w, h, '#1b66a8'), (g.fillStyle = '#d8342c'), g.beginPath(); for (let k = 0; k < 8; k++) g.lineTo(30 + 28 * Math.cos((k + 0.5) * 0.7854), 30 + 28 * Math.sin((k + 0.5) * 0.7854)); g.fill(), says(g, 'STOP', 30, 31, 44, 'tight', 20, '#fff'); }],
    aeolos: plate(240, 82, '#c8c23e', [['AEOLOS', 0.36, 'fat', 48, '#1c2454'], ['rent a car', 0.8, 'round', 21, '#1c2454']]),
    tall: [70, 220, (g, w, h) => { ground(g, w, h, '#c8c23e'), [...'AEOLOS'].forEach((c, k) => says(g, c, w / 2, 22 + k * 35, 48, 'fat', 34, '#1c2454')); }],
    rules: [100, 140, (g, w, h) => { ground(g, w, h, '#2a2d58'), (g.fillStyle = '#d6d8e6'); for (let k = 0; k < 9; k++) g.fillRect(10, 10 + k * 14, 80 - ((k * 23) % 40), 5); }],
  },
  glows: [['E', 2.2, 1.4, 3, 2.3, 1.7, 0.7], ['E', 11.6, 1.4, 3, 2.3, 1.9, 1]],
};

// ---- the white flats of the other corner, over the green shop
const WHITE = 0xdcd9d2, GREEN = 0x4fae3a, SL = 18.32, E5 = 17.98;
const hall = entrance('S', 10.4, 12, 2.75, { wood: 0x6a5a44, leaves: 2, glass: 0.1, light: 0.5, jamb: 0xe6d8b6 });
const white = {
  name: 'angelaki-svolou white', at: AT, seed: 29481, levels: 8, gf: 4, fh: 3.05, back: 0, first: 1, paint: WHITE, worn: 0.2, slab: [0.24, 0xe9e7e1], flats: { rail: 'bars', iron: 0xb9b9b4, cloth: 0xcfcac0 },
  ring: [[-6.2, -34.3, 1], [-7.9, -16.4, 1], [-10.2, -15.4, 1], [-25, -26.2, 0], [-17.6, -38.9, 0]], frames: { E: { wall: 0 }, C: { wall: 1 }, S: { wall: 2 } }, storeys: { 0: [[8.6, 'flats'], [10, 'blind'], [E5, 'flats']], 1: [[2.51, 'flats']], 2: [[5.6, 'flats'], [7, 'blind'], [12.2, 'flats'], [13.4, 'blind'], [SL, 'flats']] },
  plain: [['E', 0, null, -0.8, 4, 0, 0x6d706e, 0.2], ['C', 0, null, -0.8, 4, 0, 0xb9b9b2, 0], ['S', 0, null, -0.8, 4, 0, 0xd5cfbf, 0.2]],
  panes: [
    ...hall.panes, ['S', 15.6, 18, 0.35, 2.45, 0.08, BIG, SMALL, 2], ['C', 0.35, 2.15, 0.35, 2.45, 0.08, BIG, SMALL, 1], ['E', 0.4, 1.7, 0.05, 2.45, 0.08, BIG, SMALL, 1], ['E', 1.9, 3.2, 0.35, 2.45, 0.08, BIG, SMALL, 1],
    ['E', 3.9, 6.6, 0.1, 2.4, 0.06, BIG, SMALL, 2], ['E', 7.2, 9.6, 0.1, 2.4, 0.06, BIG, SMALL, 2], ['E', 10.3, 12.9, 0.1, 2.4, 0.06, BIG, OFFICE, 2], ['E', 13.6, 17.3, 0.1, 2.4, 0.06, BIG, OFFICE, 3], ['S', 0.6, 3.6, 0.1, 2.6, 0.06, BIG, SMALL, 2], ['S', 12.6, 15, 0.1, 2.5, 0.06, BIG, CAFE, 2],
  ],
  boxes: [
    ...hall.boxes, ...[['S', 15.4, SL], ['C', 0, 2.51], ['E', 0, 3.5]].flatMap(([f, a, z]) => [[f, a, z, 2.75, 3.55, 0, 0.32, GREEN], [f, a, z, -0.4, 0.35, 0, 0.12, 0xb9bcb4]]), ['E', 3.3, 3.6, -0.4, 2.75, 0, 0.14, 0xb9bcb4], ['S', 15.3, 15.55, -0.4, 2.75, 0, 0.14, 0xb9bcb4], ['E', 1.72, 1.88, 0, 2.7, 0, 0.12, 0xb9bcb4],
    ...[3.6, 6.8, 9.8, 13.1, 17.5].map((u) => ['E', u, u + 0.32, -0.4, 3.7, 0, 0.18, 0x5c605f]), ['S', 12.4, 15.3, 2.55, 3.5, 0, 0.3, 0x3f4144], ['S', 9.6, 10.35, -0.4, 3.6, 0, 0.14, 0xd9c9a4], ['S', 12.05, 12.4, -0.4, 3.6, 0, 0.14, 0xd9c9a4], ...up(4, (k) => [['S', 13 + k * 0.45, 13.22 + k * 0.45, 2.05, 2.27, 0.2, 0.42, 0xffd58a]]), ['S', 0, 15.3, 3.6, 3.85, 0, 1.2, 0xcfcabd],
  ],
  cloths: [['S', 15.4, SL, 2.85, 0.9, 0.3, 0x5fae52, 0.2], ['E', 0, 3.5, 2.85, 0.9, 0.3, 0x5fae52, 0.2]],
  rails: [],
  boards: [
    ['E', 0.5, 2.9, 2.85, 3.45, 0.35, 'led', 0.9], ['S', 15.6, 18.1, 2.85, 3.45, 0.35, 'green', 0.5], ['E', 3.9, 6.7, 2.6, 3.5, 0.12, 'dim', 0.1], ['E', 7.1, 9.8, 2.6, 3.4, 0.12, 'blue', 0.2], ['E', 10.2, 13.1, 2.6, 3.2, 0.12, 'black', 0.3], ['E', 13.4, 17.5, 2.55, 3.6, 0.2, 'rites', 0.4],
    ['S', 4.4, 7.6, 0, 3, 0.06, 'shop'], ['S', 13.1, 14.6, 2.7, 3.35, 0.32, 'oval', 0.4],
  ],
  pictures: {
    oval: [130, 56, (g, w, h) => { ground(g, w, h, '#3f4144'), (g.strokeStyle = '#dcdad2'), (g.lineWidth = 3), g.beginPath(), g.ellipse(w / 2, h / 2, 56, 22, 0, 0, 7), g.stroke(), (g.fillStyle = '#dcdad2'); for (let k = 0; k < 6; k++) g.fillRect(28 + k * 13, 22, 9, 12); }],
    led: glare('#4fae3a', '#d8322a'), green: glare('#4fae3a', '#eef6e6'), dim: glare('#33393a', '#8f9896'), blue: [230, 70, (g, w, h) => { ground(g, w, h, '#3f6f9a'), (g.fillStyle = '#d6cdb6'), g.fillRect(8, 8, w - 16, h - 16), (g.fillStyle = '#35618c'); for (let k = 0; k < 7; k++) g.fillRect(24 + k * 27, 22, 19, 26); }],
    black: plate(300, 62, '#141414', [['ΠΑΥΛΙΔΗΣ', 0.54, 'wide', 34, '#dfe0dc']]), rites: plate(380, 100, '#77858e', [['ΟΙΚΟΣ ΤΕΛΕΤΩΝ', 0.22, 'round', 22, '#eef1f0'], ['ΠΑΥΛΙΔΗΣ', 0.65, 'wide', 54, '#eef1f0']]),
    shop: [260, 230, (g, w, h) => { ground(g, w, h, '#8e8f88'), (g.fillStyle = 'rgba(0,0,0,.2)'); for (let y = 40; y < h; y += 8) g.fillRect(6, y, w - 12, 2); (g.fillStyle = '#3a3f40'), g.fillRect(0, 0, w, 34); }],
  },
  glows: [['E', 1.6, 1.4, 2.8, 2.3, 2.3, 1.6], ['S', 16.8, 1.4, 2.8, 2.3, 2.2, 1.4], ['E', 5.2, 1.4, 2.4, 2.2, 1.8, 0.8]],
};

// ---- ΕΡΤ, low and white, and the supermarket in the same house
const CHALK = 0xe9e3d4, L6 = 77.52, BAYS = [36.1, 44.45, 52.8, 61.15, 69.5];
const ert = {
  name: 'angelaki-svolou ert', at: AT, seed: 27259, levels: 1, gf: 4.9, fh: 3.4, back: 0, first: 9, paint: CHALK,
  ring: [[30.6, -82.2, 2], [51, -81, 2], [50.4, -72.5, 2], [39.8, -73.1, 2], [31.9, -4.1, 1], [21.6, -5.2, 1]], frames: { S: { wall: 4 }, W: { wall: 5 } }, storeys: {},
  plain: [['W', 0, null, -0.8, 4.9, 0, CHALK, 0], ['S', 0, null, -0.8, 4.9, 0, CHALK, 0]],
  panes: [['W', 18, 30, 0.1, 2.9, 0.06, BIG, MARKET, 5], ['W', 34.6, 43.6, 0.1, 2.9, 0.06, BIG, MARKET, 4], ['W', 53.6, 56.6, 0.1, 2.9, 0.09, BIG, OFFICE, 2]],
  boxes: [
    // the upper storey ends before the corner
    ['W', 0, 69.5, 4.9, 8.4, -10, 0, CHALK], ['W', 0, 69.5, 7.75, 8.4, 0, 0.35, CHALK], ['W', 0, 69.5, 4.05, 4.75, 0, 0.35, CHALK], ['W', 69.5, L6, 4.4, 5.15, -0.3, 0.35, CHALK], ['W', 44.45, L6, -0.8, 0.75, 0, 0.35, CHALK],
    ...[0, 8.7, 17.2, 26.8, 36.1, 44.45, 52.8, 61.15, 69.2].map((u) => ['W', u, u + 0.6, -0.8, 8.4, 0, 0.4, CHALK]), ['W', L6 - 0.6, L6, -0.8, 5.15, 0, 0.4, CHALK],
    ['W', 53, 58.6, 3.35, 3.7, 0, 3.2, 0xe4dccb], ['W', 53.2, 53.6, -0.4, 3.35, 2.6, 3, CHALK], ['W', 57.9, 58.3, -0.4, 3.35, 2.6, 3, CHALK], ['W', 30.3, 34.2, -0.4, 2.95, 0, 0.12, 0xc9c5ba],
    ['W', 45, 52, 8.4, 9.2, -6, -3, 0xb08a6c],
    // the mast, 21.8 m over the street and 7 m behind the front, by three panoramas: a lattice of thin irons, a pole on it and two aerials
    ...up(8, (k) => { const v = 8.4 + k * 1.25, col = k % 2 ? 0xe8e6e0 : 0xb8685c; return [...[[64.5, -7.3], [64.88, -7.3], [64.5, -6.92], [64.88, -6.92]].map(([u, o]) => ['W', u, u + 0.06, v, v + 1.25, o, o + 0.06, col]), ...[0.05, 0.67].flatMap((d) => [['W', 64.5, 64.94, v + d, v + d + 0.06, -6.92, -6.86, col], ['W', 64.5, 64.94, v + d, v + d + 0.06, -7.3, -7.24, col], ['W', 64.5, 64.56, v + d, v + d + 0.06, -7.3, -6.86, col], ['W', 64.88, 64.94, v + d, v + d + 0.06, -7.3, -6.86, col]])]; }),
    ['W', 64.67, 64.77, 18.4, 21.8, -7.13, -7.03, 0xeeeae2], ['W', 64.8, 66, 18.6, 18.67, -7.03, -6.96, 0xc9cbc9], ['W', 65.9, 66.02, 18.45, 18.85, -7.05, -6.93, 0xc9cbc9], ['W', 65, 65.7, 12.2, 12.27, -7.03, -6.96, 0xc9cbc9],
  ],
  cloths: [['W', 17.4, 43.9, 3.95, 2.6, 0.9, 0x8d7f74, 0.2]],
  rails: [['W', 17.6, 43.8, 0, 0.95, 3.1, 'bars', 0x9aa0a2]],
  boards: [
    ...[0, 8.7, 17.2, 26.8, 36.1, 44.45, 52.8, 61.15].map((u, k, all) => ['W', u + 0.65, (all[k + 1] ?? 69.5) - 0.1, 5, 7.7, 0.05, 'grid', 0.06]), ...[44.45, 61.15, 69.5].map((u) => ['W', u + 0.65, u + (u > 69 ? 7.3 : 8.3), 0.8, u > 69 ? 4.35 : 4, 0.05, 'grid', 0.06]), ['W', 56.8, 61.1, 0.8, 4, 0.05, 'grid', 0.06],
    ['W', 22.6, 34.6, 5.35, 7.1, 0.42, 'masoutis', 0.9], ['W', 22.8, 34.4, 4.8, 5.32, 0.42, 'motto', 0.7], ['W', 30.6, 33.9, 0.6, 2.5, 0.15, 'offers', 0.1], ['W', 1.4, 7.8, 0.6, 3.6, 0.05, 'slats'], ['W', 10, 16.4, 0.6, 3.6, 0.05, 'slats'],
    ['W', 63.6, 66.8, 4, 4.8, 0.4, 'ert3', 0.9], ['W', 72, 74.4, 3.7, 4.75, 0.4, 'ert', 0.9], ['S', 1.2, 9.2, 0.9, 4, 0.05, 'grid', 0.06],
  ],
  pictures: {
    grid: GRID, slats: [260, 120, (g, w, h) => { ground(g, w, h, '#d3c5a4'), (g.fillStyle = 'rgba(0,0,0,.16)'); for (let y = 5; y < h; y += 7) g.fillRect(0, y, w, 2); (g.fillStyle = '#e9e3d4'), g.fillRect(w / 2 - 6, 0, 12, h); }],
    masoutis: [900, 131, (g, w, h) => { ground(g, w, h, '#39424a'), (g.fillStyle = '#22282c'); for (let k = 0; k < 13; k++) g.fillRect(k * 75, 0, 4, h); (g.lineJoin = 'round'), says(g, 'μασούτης', w / 2, h * 0.46, w * 0.94, 'soft', 146, '#d5202c', 900); }],
    motto: plate(700, 32, '#1f4f9c', [['ΟΙΚΟΝΟΜΙΚΑ ΚΑΙ ΕΛΛΗΝΙΚΑ', 0.54, 'round', 27, '#f2f4f6']]),
    offers: [160, 92, (g, w, h) => { ground(g, w, h, '#c9c5ba'); for (let k = 0; k < 2; k++) (g.fillStyle = '#efe9dc'), g.fillRect(8 + k * 76, 6, 68, 80), (g.fillStyle = '#c23a34'); for (let k = 0; k < 8; k++) g.fillRect(16 + (k % 4) * 36 + (k % 4 > 1) * 6, 14 + (k >> 2) * 36, 24, 24); }],
    ert3: [300, 76, (g, w, h) => { ground(g, w, h, '#e9e3d4'), (g.fillStyle = '#fbfaf6'), g.beginPath(), g.roundRect(4, 4, w - 8, h - 8, 34), g.fill(), says(g, 'ΕΡΤ', w * 0.4, h * 0.54, 120, 'fat', 50, '#6f757a'), (g.fillStyle = '#7f9a5a'), g.fillRect(w * 0.64, 16, 46, 46), says(g, '3', w * 0.64 + 23, 41, 40, 'fat', 42, '#fff'); }],
    ert: [230, 100, (g, w, h) => { ground(g, w, h, '#e9e3d4'), (g.fillStyle = '#28348f'), g.beginPath(), g.roundRect(4, 4, w - 8, h - 8, 42), g.fill(), says(g, 'ΕΡΤ', w / 2, h * 0.54, 160, 'fat', 66, '#fff'); }],
  },
  glows: [['W', 24, 1.5, 9, 2.8, 2.4, 1.7], ['W', 39, 1.5, 7, 2.8, 2.4, 1.7], ['W', 55, 1.5, 3, 2.8, 1.8, 0.9]],
};

export const PORTRAITS = { '25_28': { 13089: mona, 13090: zogia, 13094: ginos, 13088: aeolos, 29481: white, 27259: ert } };
