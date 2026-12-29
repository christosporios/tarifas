// Καμάρα: Εγνατία at Γούναρη, measured on panoramas of 4 May 2026 (mapillary 1471883731330795, 2379742922531966, 1299892574966543, 1659147652094424, 952392104323882) and 11 August 2026
// (1822811815727795, 4510937195785186, 1402675895125072, 1415333814070329, 1521505905953778, 2518489565279354). All were taken on working days. See src/world/portrait.js for what the numbers are.
import { BAKERY, BIG, CAFE, CLOTHES, DOOR, OFFICE, PHARMACY, SHOP, SMALL, WINDOW, ground, plate, says } from './draw.js';

const AT = [887, 28], up = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat();
const dice = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
/** A balcony of the game's railing on a slab of its own, where the real ones are too narrow for those the game makes. */
const slabs = (list, o, col, thick = 0.2) => list.map(([f, a, z, y]) => [f, a, z, y - thick, y, 0, o, col]), irons = (list, o, col) => list.map(([f, a, z, y]) => [f, a, z, y, 0.95, o - 0.04, 'bars', col]);
const parasol = (f, u, o, half, y, col) => [[f, u - half, u + half, y, y + 0.16, o - half, o + half, col], [f, u - half * 0.62, u + half * 0.62, y + 0.16, y + 0.32, o - half * 0.62, o + half * 0.62, col], [f, u - half * 0.25, u + half * 0.25, y + 0.32, y + 0.46, o - half * 0.25, o + half * 0.25, col], [f, u - 0.05, u + 0.05, 0, y, o - 0.05, o + 0.05, 0xd8d6d0]];

// ---- the cream flats with the bakery Stratos
const CREAM = 0xf0e2c2, SALMON = 0xd6a690;
const BE = up(7, (k) => [['E', 0.7, 3.4, 5.15 + 3.05 * k], ['E', 4.4, 7.1, 5.15 + 3.05 * k]]), BN = up(7, (k) => [['N', 2.6, 5.1, 5.15 + 3.05 * k]]);
function counter(g, w, h) {
  const r = dice(17), f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#2a2119'), f.addColorStop(0.6, '#4a3826'), f.addColorStop(1, '#1d1712'), (g.fillStyle = f), g.fillRect(0, 0, w, h);
  for (let k = 0; k < w / 26; k++) (g.fillStyle = '#ffe9b4'), g.beginPath(), g.ellipse(13 + 26 * k, h * 0.09, 7, 2.5, 0, 0, 7), g.fill();
  for (const y of [0.3, 0.44, 0.58]) { (g.fillStyle = '#8a6a48'), g.fillRect(0, h * y, w, 3); for (let x = 4; x < w - 12; x += 15) (g.fillStyle = ['#d09a52', '#b87838', '#e2bd7c', '#8e5529'][Math.floor(4 * r())]), g.beginPath(), g.ellipse(x + 7, h * y - 5, 7, 5, 0, 0, 7), g.fill(); }
  (g.fillStyle = 'rgba(226,238,236,.85)'), g.fillRect(0, h * 0.72, w, h * 0.28); for (let x = 5; x < w - 12; x += 14) (g.fillStyle = ['#e9d9ae', '#a63c30', '#5a3320', '#d8a154', '#f3efe6', '#cf7f8c'][Math.floor(6 * r())]), g.fillRect(x, h * (0.8 + 0.05 * r()), 11, h * 0.1);
}
const round = (g, w, h) => { ground(g, w, h, '#e6d9bd'), (g.fillStyle = '#1b1a19'), g.beginPath(), g.arc(w / 2, h / 2, w * 0.48, 0, 7), g.fill(), says(g, 'Strátos', w / 2, h * 0.48, w * 0.8, 'slab', 25, '#f3ead6'), (g.fillStyle = '#d3a95a'), g.fillRect(w * 0.3, h * 0.64, w * 0.4, 3); };
const stratos = {
  name: 'kamara-gounari stratos', at: AT, seed: 32562, levels: 8, gf: 4.7, fh: 3.05, back: 0, first: 9, paint: CREAM, worn: 0.1,
  ring: [[17.9, 25.7, 1], [19, 33.7, 2], [9.9, 46.6, 0], [0.2, 39.6, 0], [12.7, 22.3, 1]], frames: { E: { wall: 0 }, N: { wall: 4 } }, storeys: { 0: [[8.08, 'blind']], 4: [[6.21, 'blind']] },
  plain: [['E', 0, null, -0.8, 4.7, 0, CREAM], ['N', 0, null, -0.8, 4.7, 0, CREAM]],
  panes: [['N', 0.25, 1.15, 0, 3, 0.05, DOOR], ...BE.map(([f, a, z, y], n) => [f, a + 0.6, z - 0.7, y + 0.05, y + 2.25, 0.04, WINDOW, 0, 1, (n >> 1) + 1]), ...BN.map(([f, a, z, y], n) => [f, a + 0.5, z - 0.6, y + 0.05, y + 2.25, 0.04, WINDOW, 0, 1, n + 1])],
  boxes: [
    ...slabs(BE, 1.15, SALMON), ...slabs(BN, 0.8, SALMON), ['E', 0.4, 7.5, 0.12, 0.85, 0, 0.3, 0xf0ede6], ['N', 1.7, 5, 0.12, 0.85, 0, 0.3, 0xf0ede6], ...[[0.95, 2.75], [3.65, 6.5]].flatMap(([a, z]) => [0, 1].map((k) => ['E', a + ((z - a) / 2) * k + 0.05, a + ((z - a) / 2) * (k + 1) - 0.05, 0.25, 0.72, 0.3, 0.33, 0x5b3626])), ...[0, 1].map((k) => ['N', 1.8 + 1.6 * k, 3.3 + 1.6 * k, 0.25, 0.72, 0.3, 0.33, 0x5b3626]),
    ['E', -0.1, 8.1, 4.3, 4.75, 0, 1.3, 0x2b2725], ['N', -0.1, 6.2, 4.6, 4.8, 0, 0.5, 0xd8ccb2], ['E', 0, 8.08, 26, 26.5, 0, 0.9, SALMON], ['N', 0, 6.21, 26, 26.5, 0, 0.7, SALMON], ['E', 7.2, 7.9, 5.4, 6.7, 0.02, 0.4, 0xdedfdc], ['N', 1.6, 2.3, 5.5, 6.7, 0.02, 0.4, 0xdedfdc],
    ...[1.4, -0.05].map((u) => ['N', u, u + 0.45, 0, 0.6, 0.35, 0.8, 0x2d2f31]),
  ],
  rails: [...irons(BE, 1.15, 0x6b4a3e), ...irons(BN, 0.8, 0x6b4a3e)], hedges: [['N', 1.6, 1.7, 0.58, 1.25], ['N', 0.15, 0.25, 0.58, 1.25]],
  boards: [['E', 0.95, 2.75, 0.86, 3, 0.05, 'left', 0.5], ['E', 3.65, 6.5, 0.86, 3, 0.05, 'counter', 0.5], ['N', 1.8, 4.9, 0.86, 3, 0.05, 'counter', 0.5], ['E', 2.8, 3.6, 2.7, 3.5, 0.16, 'round', 0.4], ['E', 0.2, 0.85, 0.9, 2.7, 0.05, 'menu', 0.15], ['E', 2.88, 3.52, 0.9, 2.5, 0.05, 'menu', 0.15], ['E', 6.6, 7.4, 0.9, 2.9, 0.05, 'ice', 0.2],
    ['E', 0.9, 7, 3.5, 3.85, 0.04, 'words', 0.12], ['N', 0.1, 2.8, 3.5, 3.85, 0.04, 'fewer', 0.12], ['N', 3.1, 5.2, 3.35, 4.05, 0.04, 'name', 0.15], ['E', 0.35, 7.05, 5.05, 6.4, 1.2, 'muybien', 0.2], ['E', 1, 6.9, 8.3, 9.4, 1.2, 'alma', 0.15]],
  pictures: {
    counter: [300, 214, counter], left: [190, 214, counter], round: [100, 100, round], menu: [64, 170, (g, w, h) => { ground(g, w, h, '#1f1d1b'), says(g, '1', w / 2, h * 0.4, w, 'slab', 74, '#e0b04a'), (g.fillStyle = '#e8e2d2'); for (const y of [0.1, 0.68, 0.76]) g.fillRect(w * 0.18, h * y, w * 0.64, 5); }],
    ice: [80, 200, (g, w, h) => { ground(g, w, h, '#2a211d'), (g.fillStyle = '#d6a25c'), g.beginPath(), g.moveTo(w * 0.3, h * 0.5), g.lineTo(w * 0.7, h * 0.5), g.lineTo(w * 0.5, h * 0.88), g.fill(); for (const [x, y, c] of [[0.38, 0.44, '#f1d7dd'], [0.62, 0.44, '#e9b8c4'], [0.5, 0.3, '#f7f0e2']]) (g.fillStyle = c), g.beginPath(), g.arc(w * x, h * y, 14, 0, 7), g.fill(); }],
    words: plate(610, 35, '#e6d9bd', [['COFFEE        BAKERY        GELATO        PATISSERIE', 0.55, 'wide', 20, '#26221f']]), fewer: plate(270, 35, '#e6d9bd', [['BAKERY     PATISSERIE', 0.55, 'wide', 20, '#26221f']]), name: plate(210, 70, '#e6d9bd', [['Strátos', 0.52, 'slab', 48, '#26221f']]),
    muybien: [480, 97, (g, w, h) => {
      ground(g, w, h, '#eeeeec'), (g.fillStyle = '#f3c51f'), g.beginPath(), g.moveTo(0, 0), g.lineTo(w * 0.36, 0), g.lineTo(w * 0.52, h), g.lineTo(0, h), g.fill(), (g.fillStyle = '#d8362c'), g.beginPath(), g.moveTo(w, 0), g.lineTo(w, h * 0.4), g.lineTo(w * 0.93, 0), g.fill();
      says(g, 'Ισπανικά', w * 0.15, h * 0.32, w * 0.24, 'plain', 30, '#2b2a28'), says(g, 'Español', w * 0.15, h * 0.7, w * 0.24, 'plain', 30, '#2b2a28'), says(g, 'muybien', w * 0.77, h * 0.45, w * 0.36, 'round', 48, '#3b3b3d'), (g.fillStyle = '#d8362c'), g.beginPath(), g.ellipse(w * 0.545, h * 0.45, 10, 24, 0.7, 0, 7), g.fill();
    }],
    alma: [360, 68, (g, w, h) => { ground(g, w, h, '#efeeea'), says(g, 'ΓΕΡΜΑΝΙΚΑ', w * 0.5, h * 0.24, w * 0.7, 'plain', 21, '#3a3a3c'), says(g, 'ΑΛΜΑ', w * 0.58, h * 0.68, w * 0.5, 'plain', 42, '#cf2f2b'), (g.strokeStyle = '#cf2f2b'), (g.lineWidth = 9); for (const x of [0.2, 0.26]) g.beginPath(), g.moveTo(w * x, h * 0.9), g.lineTo(w * (x + 0.06), h * 0.45), g.stroke(); }],
  },
  glows: [['E', 1.8, 1.3, 3, 2.4, 1.9, 1.1], ['E', 5, 1.3, 3.2, 2.4, 1.9, 1.1], ['N', 3.3, 1.3, 3, 2.4, 1.9, 1.1]],
};

// ---- the grey flats with the cheese shop; in August a blue net hung before all its storeys
const RED = 0x8c1a1e;
function cheeses(g, w, h) {
  const r = dice(5); ground(g, w, h, '#2a100e'), (g.fillStyle = '#ffe2a2'); for (let x = 30; x < w; x += 78) g.beginPath(), g.ellipse(x, h * 0.05, 20, 5, 0, 0, 7), g.fill();
  for (let y = 0.17; y < 0.72; y += 0.09) { (g.fillStyle = '#5a2c18'), g.fillRect(0, h * y + 9, w, 4); for (let x = 12; x < w; x += 25) (g.fillStyle = ['#e8a62c', '#d98a20', '#f0bd4a', '#c8541e'][Math.floor(4 * r())]), g.beginPath(), g.ellipse(x, h * y, 11, 8, 0, 0, 7), g.fill(); }
  (g.fillStyle = '#8f1a1c'), g.fillRect(0, h * 0.76, w, h * 0.24), (g.fillStyle = '#3a1514'); for (const x of [0.32, 0.66]) g.fillRect(w * x, 0, 7, h * 0.76);
}
const gouda = {
  name: 'kamara-gounari gouda', at: AT, seed: 13125, levels: 8, gf: 5, fh: 2.95, back: 0, first: 1, paint: 0xcbc7bc, worn: 0.7, slab: [0.2, 0xbdb9ae], flats: { rail: 'bars', iron: 0x4b4d4d, cloth: false },
  ring: [[-9.1, 33.1, 0], [3.3, 16, 1], [12.7, 22.3, 0], [0.2, 39.6, 2]], frames: { N: { wall: 1 } }, storeys: { 1: [[1.6, 'blind'], [6.2, 'flats'], [11.32, 'flats']] },
  plain: [['N', 0, 5.9, -0.8, 5, 0, RED, 0], ['N', 5.9, null, -0.8, 5, 0, 0xb5b0a5, 0.3]],
  panes: [['N', 6.05, 6.95, 0, 2.7, 0.05, DOOR], ['N', 9.95, 10.75, 0, 2.7, 0.05, SHOP, SMALL]],
  boxes: [
    ['N', 0, 0.55, -0.8, 5, 0, 0.16, RED], ['N', 4.9, 5.9, -0.8, 5, 0, 0.16, RED], ['N', 0.55, 4.9, 3.35, 5, 0, 0.16, RED], ['N', 0, 5.95, 4.95, 5.15, 0, 0.75, 0x7c1518], ['N', 7, 8.6, 2.9, 3.35, 0, 0.12, 0xd9d6cc], ['N', 7.2, 8.4, 3.35, 3.6, 0, 0.12, 0xd9d6cc], ['N', 7.45, 8.15, 3.6, 3.85, 0, 0.12, 0xd9d6cc], ['N', 7.65, 7.95, 3.85, 4.05, 0, 0.12, 0xd9d6cc],
    ['N', 8.65, 8.85, -0.6, 4.4, 0, 0.12, 0x8d8b86], ['N', 10.8, 11.3, -0.6, 4.4, 0, 0.12, 0x8d8b86], ['N', 5.95, 11.3, 4.75, 5, 0, 0.9, 0x9b978d],
    // the scaffold: its tubes on the pavement and the boards that keep things from falling
    ...[0.3, 2.9, 5.6, 8.3, 11].map((u) => ['N', u, u + 0.06, -0.2, 5.3, 1.5, 1.56, 0x8a8f94]), ['N', 0.1, 11.2, 5.2, 5.32, 0.2, 1.75, 0x8a7c62],
  ],
  rails: [['N', 0.1, 11.2, 5.3, 21, 1.6, 'net', 0x2f6fd6]],
  boards: [['N', 0.75, 5.7, 3.65, 4.65, 0.18, 'sign', 0.7], ['N', 0.55, 4.9, 0, 3.35, 0.05, 'cheeses', 0.6], ['N', 7.05, 8.55, 0, 2.6, 0.05, 'grille'], ['N', 7.05, 8.55, 2.6, 2.9, 0.06, 'clocks'], ['N', 7.6, 8, 3.38, 3.78, 0.15, 'clock'], ['N', 9, 10.75, 3.3, 4.1, 0.05, 'yaola', 0.5], ['N', 8.9, 9.95, 0, 2.7, 0.05, 'purple', 0.3],
    ['N', 6.6, 10.4, 21, 25.4, 1.68, 'roof'], ['N', 7.2, 10.6, 8.6, 12.4, 1.68, 'keten']],
  pictures: {
    sign: [500, 101, (g, w, h) => { ground(g, w, h, '#9c1c20'), says(g, 'GOUDALUCK', w * 0.42, h * 0.54, w * 0.78, 'slab', 74, '#f2ead8'), (g.fillStyle = '#eda62a'); for (const [x, y, r] of [[0.9, 0.38, 27], [0.95, 0.66, 22]]) g.beginPath(), g.arc(w * x, h * y, r, 0, 7), g.fill(); }], cheeses: [360, 274, cheeses],
    grille: [150, 260, (g, w, h) => { ground(g, w, h, '#4a4a46'), (g.strokeStyle = '#8e8b82'), (g.lineWidth = 2); for (let x = -h; x < w; x += 15) g.beginPath(), g.moveTo(x, 0), g.lineTo(x + h, h), g.moveTo(x + h, 0), g.lineTo(x, h), g.stroke(); }], clocks: plate(150, 30, '#2c2b28', [['ΩΡΟΛΟΓΙΑ - ΚΟΣΜΗΜΑΤΑ', 0.55, 'plain', 13, '#d9c68e']]),
    clock: [44, 44, (g, w, h) => { ground(g, w, h, '#d9d6cc'), (g.fillStyle = '#f7f5ee'), (g.strokeStyle = '#3a3936'), (g.lineWidth = 3), g.beginPath(), g.arc(22, 22, 18, 0, 7), g.fill(), g.stroke(), g.beginPath(), g.moveTo(22, 10), g.lineTo(22, 22), g.lineTo(30, 26), g.stroke(); }],
    yaola: [210, 96, (g, w, h) => { ground(g, w, h, '#b5b0a5'), (g.fillStyle = '#28242c'), g.fillRect(w * 0.28, h * 0.42, w * 0.66, h * 0.4), says(g, 'YA', w * 0.2, h * 0.36, w * 0.36, 'wide', 44, '#e2574e'), says(g, 'OLA', w * 0.64, h * 0.42, w * 0.52, 'wide', 46, '#7d62c4'); }],
    purple: [110, 270, (g, w, h) => { ground(g, w, h, '#392a63'), (g.fillStyle = '#e8a92e'), g.beginPath(), g.moveTo(0, 0), g.lineTo(w * 0.7, 0), g.lineTo(w, h * 0.3), g.lineTo(0, h * 0.42), g.fill(), says(g, 'YO!', w / 2, h * 0.78, w * 0.8, 'wide', 34, '#e2574e'); }],
    roof: [120, 139, (g, w, h) => { ground(g, w, h, '#e9ecdf'), says(g, 'ΤΟΠΟΘΕΤΗΣΕΙΣ', w / 2, h * 0.12, w * 0.9, 'plain', 14, '#4f7d33'), (g.fillStyle = '#b3262a'), g.fillRect(w * 0.16, h * 0.36, w * 0.68, h * 0.09), (g.fillStyle = '#8a8d80'), g.beginPath(), g.moveTo(w * 0.12, h * 0.8), g.lineTo(w * 0.5, h * 0.56), g.lineTo(w * 0.88, h * 0.8), g.fill(); }],
    keten: [190, 212, (g, w, h) => { ground(g, w, h, '#eceeed'), says(g, 'Κετέν', w * 0.58, h * 0.13, w * 0.7, 'plain', 40, '#3c4046'), (g.fillStyle = '#d23a34'), g.fillRect(8, h * 0.05, 22, 30), g.fillRect(0, h * 0.87, w, h * 0.13), ['ΜΕΛΕΤΗ - ΕΠΙΒΛΕΨΗ', 'ΑΝΑΚΑΙΝΙΣΕΙΣ', 'ΘΕΡΜΟΠΡΟΣΟΨΗ'].forEach((s, k) => says(g, s, w / 2, h * (0.42 + 0.16 * k), w * 0.9, 'plain', 22, '#4a4d52')); }],
  },
  glows: [['N', 2.8, 1.3, 3.4, 2.6, 1.7, 0.9], ['N', 9.8, 1.2, 2.4, 1.9, 1.6, 2]],
};

// ---- the white flats at the corner of Γούναρη
const YELLOW = 0xf2c613, NAVY = 0x2b2c5c, FLAT = 0xdedcd3;
const union = (small) => (g, w, h) => { ground(g, w, h, '#f5c914'), (g.fillStyle = '#1d1c1a'); const x = h * 0.18, s = h * 0.5; for (const d of [0, 0.42]) g.beginPath(), g.moveTo(x + d * s, h * 0.3), g.lineTo(x + (d + 0.26) * s, h * 0.3), g.lineTo(x + (d + 0.56) * s, h * 0.74), g.lineTo(x + (d + 0.4) * s, h * 0.74), g.fill(); says(g, 'Western', w * (small ? 0.68 : 0.62), h * 0.35, w * 0.56, 'plain', h * 0.34, '#1d1c1a'), says(g, 'Union', w * (small ? 0.62 : 0.55), h * 0.68, w * 0.5, 'plain', h * 0.34, '#1d1c1a'); };
const union1 = {
  name: 'kamara-gounari union', at: AT, seed: 13126, levels: 8, gf: 4.8, fh: 3, back: 0, first: 1, paint: FLAT, worn: 0.35, slab: [0.2, 0xd2cfc5], flats: { rail: 'bars', iron: 0x3a3c3e, cloth: false },
  ring: [[-22.5, 24.4, 1], [-10.8, 6.7, 1], [3.3, 16, 0], [-9.1, 33.1, 2]], frames: { N: { wall: 1 }, W: { wall: 0 } }, storeys: { 1: [[8.4, 'flats'], [16.89, 'flats']], 0: [[7, 'flats'], [14, 'flats'], [21.22, 'flats']] },
  plain: [['N', 0, null, -0.8, 4.8, 0, 0xb9b4a8], ['W', 0, null, -0.8, 4.8, 0, 0x8f8c86]],
  panes: [['N', 0.75, 3.5, 0.1, 3.1, 0.05, BIG, PHARMACY, 2], ['N', 9.1, 11.8, 0.3, 3, 0.05, BIG, CLOTHES, 2], ['N', 13, 16.6, 0.1, 2.7, 0.05, BIG, OFFICE, 2], ['W', 0.4, 4.3, 0.1, 2.7, 0.05, BIG, OFFICE, 2], ['W', 5.8, 7.6, 0, 2.7, 0.05, DOOR]],
  boxes: [
    ['N', 0.1, 0.7, -0.6, 4.4, 0, 0.18, 0xb51d22], ['N', 3.55, 4.15, -0.6, 4.4, 0, 0.18, 0xb51d22], ['N', 0.1, 4.15, 3.15, 4.4, 0, 0.18, 0x8e181d], ['N', 4.05, 4.2, 3.15, 4, 0.2, 0.9, 0x26a35a], ['N', 0, 16.9, 4.55, 4.8, 0, 1, 0xc9c5ba], ['W', 0, 21, 4.55, 4.8, 0, 1, 0xc9c5ba],
    ['N', 8.5, 9.05, -0.6, 4, 0, 0.14, 0x7d3a34], ['N', 11.85, 12.4, -0.6, 4, 0, 0.14, 0x2b5566],
    ['N', 12.7, 16.9, 2.8, 3.4, 0, 0.3, YELLOW], ['N', 12.7, 17.2, 3.4, 4.5, 0, 0.9, YELLOW], ['W', -0.9, 5, 3.4, 4.5, 0, 0.9, YELLOW], ['W', 0, 5, 2.8, 3.4, 0, 0.3, YELLOW], ['W', 5, 7.4, 3.4, 4.5, 0, 0.9, NAVY], ['W', 7.4, 10.4, 3.4, 4.5, 0, 0.9, YELLOW], ['W', 4.4, 5.7, -0.4, 3.4, 0, 0.35, NAVY], ['W', 11.6, 16.6, 2.9, 4.4, 0, 0.3, 0x23242c],
    ['N', 12.4, 12.7, -0.6, 3.4, 0, 0.2, YELLOW], ['W', 7.8, 8.1, -0.6, 3.4, 0, 0.2, YELLOW],
  ],
  boards: [['N', 0.4, 3.9, 3.3, 4.15, 0.2, 'pharmacy', 0.5], ['N', 4.35, 8.4, 0, 3.6, 0.05, 'dark'], ['N', 4.35, 8.4, 3.6, 4.4, 0.06, 'roll'], ['N', 9.1, 11.8, 3.1, 4, 0.06, 'mosaic', 0.15],
    ['N', 13.4, 16.6, 3.45, 4.45, 0.92, 'union', 0.7], ['W', 0.3, 4.6, 3.45, 4.45, 0.92, 'union', 0.7], ['W', 7.6, 10.2, 3.45, 4.45, 0.92, 'union2', 0.7], ['W', 5.1, 7.3, 3.45, 4.45, 0.92, 'capital', 0.5], ['W', 4.5, 5.6, 0.3, 3.2, 0.37, 'pole', 0.3], ['W', 8.2, 10.9, 0.3, 3.2, 0.05, 'pay', 0.25], ['W', 12, 15.6, 3.2, 4.1, 0.32, 'lab', 0.4], ['W', 11.8, 16.4, 0.1, 2.85, 0.05, 'dark']],
  pictures: {
    pharmacy: plate(400, 97, '#8e181d', [['ΦΑΡΜΑΚΕΙΑ', 0.52, 'plain', 58, '#f0eee8']]), dark: [200, 180, (g, w, h) => { const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#0e0e0f'), f.addColorStop(1, '#2b2a29'), (g.fillStyle = f), g.fillRect(0, 0, w, h); }], roll: [200, 40, (g, w, h) => { ground(g, w, h, '#77766f'), (g.fillStyle = '#5c5b55'); for (let y = 4; y < h; y += 7) g.fillRect(0, y, w, 2); }],
    mosaic: [270, 90, (g, w, h) => { const r = dice(9); ground(g, w, h, '#6d3a34'); for (let k = 0; k < 260; k++) (g.fillStyle = ['#b8463a', '#2f7d95', '#e0a33c', '#1f3f5c', '#d9d2c0'][k % 5]), g.beginPath(), g.arc(w * r(), h * r(), 4 + 4 * r(), 0, 7), g.fill(); (g.fillStyle = '#efeee9'), g.fillRect(w * 0.2, h * 0.22, w * 0.6, h * 0.5), (g.strokeStyle = '#3a3a3c'), (g.lineWidth = 3), g.beginPath(), g.arc(w * 0.34, h * 0.47, 14, 0, 7), g.stroke(), (g.fillStyle = '#3a3a3c'), g.fillRect(w * 0.44, h * 0.42, w * 0.28, 7); }],
    union: [400, 95, union(false)], union2: [240, 92, union(true)], capital: [230, 104, (g, w, h) => { ground(g, w, h, '#2b2c5c'), says(g, 'CAPITAL', w * 0.58, h * 0.5, w * 0.7, 'plain', 38, '#eef0f4'), (g.strokeStyle = '#eef0f4'), (g.lineWidth = 6), g.beginPath(), g.arc(w * 0.13, h * 0.5, 14, 0.7, 5.6), g.stroke(); }],
    pole: [90, 240, (g, w, h) => { ground(g, w, h, '#2b2c5c'), (g.strokeStyle = '#eef0f4'), (g.lineWidth = 3), g.save(), g.translate(w * 0.28, h / 2), g.rotate(-Math.PI / 2), says(g, 'EXCHANGE', 0, 0, h * 0.8, 'plain', 25, '#eef0f4'), g.restore(); for (const [y, c] of [[0.2, '$'], [0.4, '€'], [0.6, '£'], [0.8, '¥']]) g.strokeRect(w * 0.52, h * y - 14, 30, 28), says(g, c, w * 0.52 + 15, h * y + 1, 24, 'plain', 22, '#eef0f4'); }],
    pay: [250, 270, (g, w, h) => { ground(g, w, h, '#1f2230'), (g.fillStyle = '#e8cc1c'), g.fillRect(w * 0.06, h * 0.05, w * 0.88, h * 0.13), says(g, 'PayLink', w / 2, h * 0.12, w * 0.6, 'plain', 28, '#1f2230'), (g.fillStyle = '#cdd3da'); for (let k = 0; k < 16; k++) g.fillRect(w * (0.09 + 0.22 * (k % 4)), h * (0.3 + 0.16 * (k >> 2)), w * 0.16, h * 0.1); }],
    lab: plate(180, 45, '#23242c', [['▪▪ ▪▪▪', 0.5, 'round', 26, '#e9ebf2']]),
  },
  street: [['bush', 'W', 13, 3, 1], ['bush', 'W', 17, 3, 1]],
  glows: [['N', 2.2, 1.3, 3, 2.2, 2.3, 2], ['N', 10.5, 1.3, 2.6, 2.4, 1.9, 1.2], ['N', 14.8, 1.5, 3, 2.6, 2.1, 0.9], ['W', 3, 1.5, 3.2, 2.6, 2.1, 0.9], ['W', 8.6, 1.5, 3, 2.6, 2.1, 0.9]],
};

// ---- behind the little church: turquoise flats and yellow ones
const TURQ = 0x8cc6c6;
const turquoise = {
  name: 'kamara-gounari turquoise', at: AT, seed: 13128, levels: 8, gf: 4.2, fh: 3.05, back: 0, first: 1, paint: TURQ, slab: [0.2, 0xe9e4d2], flats: { rail: 'bars', iron: 0x5b6f70, cloth: false },
  ring: [[-20.4, 25.7, 2], [-30.6, 41.1, 2], [-45, 32.7, 0], [-35.4, 18.2, 1], [-23.8, 26.2, 2], [-22.5, 24.4, 0]], frames: { N: { wall: 3 } }, storeys: { 3: [[1, 'blind', { tint: 0xe9e4d2 }], [6.6, 'flats'], [7.6, 'blind', { tint: 0xe9e4d2 }], [13.2, 'flats'], [14.09, 'blind', { tint: 0xe9e4d2 }]] },
  plain: [['N', 0, null, -0.8, 4.2, 0, 0xc9cdc6, 0.4]], panes: [['N', 1.2, 4.6, 0.1, 2.9, 0.05, BIG, SMALL, 2], ['N', 5.6, 6.9, 0, 2.6, 0.05, DOOR], ['N', 8.2, 12.8, 0.1, 2.9, 0.05, BIG, OFFICE, 3]], boxes: [['N', 0, 14, 3.1, 3.7, 0, 0.3, 0xe9e4d2]], boards: [], pictures: {},
};
const PALE = 0xf0c763;
const yellow = {
  name: 'kamara-gounari yellow', at: AT, seed: 13129, levels: 8, gf: 4.3, fh: 3.05, back: 0, first: 1, paint: PALE, slab: [0.28, 0xeae3cf], flats: { rail: 'bars', iron: 0x24272a, cloth: false },
  ring: [[-48.2, 30.9, 0], [-57.3, 21.3, 1], [-40.4, 15.9, 1], [-35.4, 18.2, 0], [-45, 32.7, 2]], frames: { N: { wall: 1 }, E: { wall: 2 } },
  storeys: { 1: [[5.6, 'flats', { tint: PALE, deep: 1.2 }], [11.6, 'flats', { tint: 0xd9d5c9, deep: 1.2 }], [17.74, 'flats', { tint: PALE, deep: 1.2 }]], 2: [[5.5, 'flats', { tint: PALE, deep: 1.2 }]] },
  plain: [['N', 0, null, -0.8, 4.3, 0, 0x26282a], ['E', 0, null, -0.8, 4.3, 0, 0x6c6a64]],
  panes: [['N', 4.9, 8.6, 0.1, 2.8, 0.05, BIG, OFFICE, 3], ['N', 9.4, 13, 0.1, 2.8, 0.05, BIG, OFFICE, 3], ['N', 14, 17.2, 0.1, 2.9, 0.05, BIG, PHARMACY, 2]],
  boxes: [['N', 4.6, 13.3, 2.9, 3.9, 0, 0.25, 0x18191b], ['N', 0, 17.7, 4.05, 4.3, 0, 1.15, 0xd9d2be], ['N', 13.7, 17.5, 3, 3.9, 0, 0.2, 0xdfe4df], ['N', 16.2, 16.45, 3.1, 3.8, 0.2, 0.3, 0x25a854], ['N', 15.98, 16.67, 3.33, 3.57, 0.2, 0.3, 0x25a854]],
  boards: [['N', 0.4, 4.3, 0, 3, 0.05, 'roll'], ['N', 1, 3.6, 3.1, 3.7, 0.05, 'red', 0.2], ['N', 4.9, 8.7, 3, 3.8, 0.27, 'agent', 0.4], ['N', 9.3, 13.1, 3, 3.8, 0.27, 'agent', 0.4]],
  pictures: { roll: [200, 150, (g, w, h) => { ground(g, w, h, '#6d837f'), (g.fillStyle = '#566a67'); for (let y = 4; y < h; y += 7) g.fillRect(0, y, w, 2); }], red: plate(200, 46, '#b3282c', [['▬ ▬▬ ▬', 0.5, 'plain', 24, '#e8d9d2']]), agent: plate(400, 84, '#18191b', [['ΜΕΣΙΤΙΚΟ', 0.52, 'tech', 56, '#efeeea']]) },
  glows: [['N', 6.8, 1.3, 3, 2, 2, 1.8], ['N', 15.6, 1.3, 3, 1.6, 2.4, 1.9]],
};

// ---- Μεταμόρφωση του Σωτήρος, which stands below the pavement: little more than its roofs and its drum is seen over the bushes
const BRICK = 0x927260, TILE = 0x9a6148;
function masonry(g, w, h) { const r = dice(3); ground(g, w, h, '#ab9883'); for (let y = 0; y < h; y += 5) for (let x = -5 * (y % 2); x < w; x += 9) (g.fillStyle = Math.floor(y / 5) % 6 < 3 ? ['#87604e', '#946b57', '#7b5747'][Math.floor(3 * r())] : ['#ab9d89', '#9c907c', '#b5a893'][Math.floor(3 * r())]), g.fillRect(x + 1, y + 1, 8, 4); }
function arched(g, w, h) { masonry(g, w, h); for (const x of [0.28, 0.72]) for (const [q, c] of [[19, '#7c4634'], [14, '#d8cdb8'], [10, '#23201f']]) (g.fillStyle = c), g.beginPath(), g.arc(w * x, h * 0.42, q, Math.PI, 0), g.lineTo(w * x + q, h * 0.86), g.lineTo(w * x - q, h * 0.86), g.fill(); }
const chapel = {
  name: 'kamara-gounari chapel', at: AT, seed: 2598, levels: 1, gf: 2.6, fh: 2.6, back: 0, first: 9, paint: BRICK, worn: 0.4,
  ring: [[-30.2, 16.9, 1], [-27.3, 12.6, 1], [-21, 16.8, 2], [-23.9, 21.1, 2]], frames: { N: { wall: 1 }, W: { wall: 0 }, E: { wall: 2 }, S: { wall: 3 }, D: { wall: 1, from: [2.6, -1.35], to: [5, -1.35] }, DW: { wall: 0, from: [1.4, -2.55], to: [3.8, -2.55] } }, storeys: { 0: [[5.19, 'blind']], 1: [[7.57, 'blind']], 2: [[5.19, 'blind']], 3: [[7.57, 'blind']] },
  plain: ['N', 'W', 'E', 'S'].map((f) => [f, 0, null, -0.8, 2.6, 0, BRICK]),
  boxes: [['D', 0, 2.4, 2.6, 5.2, -2.4, 0, BRICK], ['D', -0.15, 2.55, 5.2, 5.4, -2.55, 0.15, TILE], ['D', 0.3, 2.1, 5.4, 5.75, -2.1, -0.3, TILE], ['D', 0.75, 1.65, 5.75, 6.05, -1.65, -0.75, TILE], ['D', 1.17, 1.23, 6.05, 6.7, -1.23, -1.17, 0x2f2f31], ['D', 0.98, 1.42, 6.42, 6.48, -1.23, -1.17, 0x2f2f31]],
  cloths: [['N', -0.2, 7.77, 3.6, 1.6, 1.05, TILE, -1.3], ['S', -0.2, 7.77, 3.6, 1.6, 1.05, TILE, -1.3], ['W', -0.2, 5.4, 3.6, 2.8, 1.05, TILE, -2.5], ['E', -0.2, 5.4, 3.6, 2.8, 1.05, TILE, -2.5]],
  boards: [['N', 0, 7.57, 0, 2.5, 0.03, 'wall'], ['W', 0, 5.19, 0, 2.5, 0.03, 'wall'], ['D', 0.02, 2.38, 3.3, 5.15, 0.03, 'arched'], ['DW', 0.02, 2.38, 3.3, 5.15, 0.03, 'arched']], pictures: { wall: [240, 80, masonry], arched: [170, 133, arched] },
  street: [['clear', 'N', 3.8, 4, 4, 'tree'], ['clear', 'N', 3.8, 9, 3, 'tree'], ['bush', 'N', 0.6, 2.4, 0.6], ['bush', 'N', 7.4, 2.4, 0.6]],
};

// ---- the college across Γούναρη
const SHELL = 0xdfe2e3, SEA = 0x3b86b6;
const sky = (g, w, h) => { const f = g.createLinearGradient(0, 0, w, h); f.addColorStop(0, '#9fc3de'), f.addColorStop(0.5, '#5f93bd'), f.addColorStop(1, '#3f709c'), (g.fillStyle = f), g.fillRect(0, 0, w, h), (g.fillStyle = '#2c4a66'); for (const x of [0, 0.333, 0.666, 1]) g.fillRect(w * x - 2, 0, 4, h); for (const y of [0, 0.5, 1]) g.fillRect(0, h * y - 2, w, 4); };
const statue = (g, x, y, s) => { g.lineWidth = s * 0.06, g.strokeStyle = g.fillStyle = '#f0f2f5', g.strokeRect(x, y, s * 0.8, s), g.beginPath(), g.moveTo(x + s * 0.28, y + s * 0.7), g.lineTo(x + s * 0.36, y + s * 0.35), g.lineTo(x + s * 0.2, y + s * 0.12), g.lineTo(x + s * 0.28, y + s * 0.1), g.lineTo(x + s * 0.44, y + s * 0.26), g.lineTo(x + s * 0.58, y + s * 0.36), g.lineTo(x + s * 0.6, y + s * 0.7), g.fill(), says(g, 'NYC', x + s * 0.4, y + s * 0.85, s * 0.7, 'plain', s * 0.2, '#f0f2f5'); };
const nyc = (col, right) => (g, w, h) => { ground(g, w, h, col), statue(g, right ? w - h * 0.85 : h * 0.1, h * 0.08, h * 0.84); const x = right ? (w - h) / 2 : h + (w - h) / 2; says(g, 'NEW YORK COLLEGE', x, h * 0.37, (w - h) * 0.94, 'plain', h * 0.44, '#eef1f5'), says(g, 'THE INTERNATIONAL COLLEGE OF GREECE', x, h * 0.78, (w - h) * 0.94, 'plain', h * 0.22, '#eef1f5'); };
const college = {
  name: 'kamara-gounari college', at: AT, seed: 8238, levels: 8, gf: 4.6, fh: 3.02, back: 0, first: 9, paint: SHELL,
  ring: [[-55.6, -23.4, 1], [-40.8, -13.5, 1], [-47.3, -4, 1], [-53.5, -2, 0], [-55.7, -10, 0], [-62, -13.4, 0]], frames: { S: { wall: 0 }, E: { wall: 1 }, B: { wall: 2 } }, storeys: { 0: [[17.81, 'blind']], 1: [[11.51, 'blind']], 2: [[6.51, 'flats']] },
  plain: [['S', 0, null, -0.8, 4.6, 0, 0x1b1c1f], ['E', 0, null, -0.8, 4.6, 0, 0x1b1c1f], ['B', 0, null, -0.8, 4.6, 0, 0x8d8b85]],
  panes: [['S', 0.9, 3.9, 0.15, 3, 0.05, BIG, OFFICE, 1], ['S', 4.8, 8, 0.15, 3, 0.05, BIG, OFFICE, 1], ['S', 10, 13, 0.15, 3, 0.05, BIG, SMALL, 2], ['S', 14, 17, 0.15, 3, 0.05, BIG, SMALL, 2], ['E', 2, 4.6, 0.15, 3, 0.05, BIG, OFFICE, 1], ['E', 5.4, 10.4, 0.15, 3, 0.05, BIG, OFFICE, 2],
    ...up(7, (k) => [['E', 1.2, 2.3, 5.5 + 3.02 * k, 6.9 + 3.02 * k, 0.04, WINDOW, 0, 1, k + 1], ['E', 6.2, 7.3, 5.5 + 3.02 * k, 6.9 + 3.02 * k, 0.04, WINDOW, 0, 1, k + 1], ...[7, 10.6, 14.2].map((u) => ['S', u, u + 1.5, 5.5 + 3.02 * k, 6.9 + 3.02 * k, 0.04, WINDOW, 0, 1, k + 1])])],
  boxes: [['S', -0.35, 9, 3.15, 4.6, 0, 0.35, 0x2d2b5f], ['E', 1.4, 11.85, 3.15, 4.6, 0, 0.35, SEA], ['S', 9, 17.8, 3.15, 4.3, 0, 0.25, 0x8f9294], ['S', 8.4, 9.5, -0.6, 3.15, 0, 0.2, 0x4a4b4e], ['S', 13.2, 13.8, -0.6, 3.15, 0, 0.2, 0x8f9294], ['S', 0, 17.8, 25.7, 26.6, -0.3, 0.12, SHELL], ['E', 0, 11.5, 25.7, 26.6, -0.3, 0.12, SHELL], ['S', 5, 5.3, 4.6, 25.7, 0, 0.12, 0xc3c8ca]],
  boards: [...up(7, (k) => [['S', 0.02, 5, 4.62 + 3.02 * k, 7.62 + 3.02 * k, 0.05, 'sky'], ['E', 9.7, 11.49, 4.62 + 3.02 * k, 7.62 + 3.02 * k, 0.05, 'edge']]), ['S', -0.3, 8.95, 3.2, 4.55, 0.37, 'south', 0.5], ['E', 1.45, 11.8, 3.2, 4.55, 0.37, 'east', 0.5], ['S', 1.5, 4, 19.4, 22.6, 0.08, 'mark', 0.3]],
  pictures: { sky: [200, 120, sky], edge: [80, 120, sky], south: [560, 82, nyc('#2d2b5f', false)], east: [600, 78, nyc('#3b86b6', true)], mark: [110, 140, (g, w, h) => { ground(g, w, h, '#2d4f86'), statue(g, 8, 8, h - 20); }] },
  glows: [['S', 2.5, 1.4, 3, 2.1, 2.1, 2], ['S', 6.4, 1.4, 3, 2.1, 2.1, 2], ['E', 7.8, 1.4, 3.4, 2.1, 2.1, 2]],
};

// ---- the side of the arch: offices of the sixties over the cafés, and the grey flats on the square
const PANEL = 0xe2e0d6, GOLD = 0x75603a, NIGHT = 0x26262a, FL = 3.05;
const lattice = (g, w, h) => { ground(g, w, h, '#e2e0d6'), (g.fillStyle = '#77756d'); for (let x = 8; x < w - 8; x += 26) g.fillRect(x, h * 0.18, 9, h * 0.64), g.fillRect(x + 12, h * 0.18, 6, h * 0.26), g.fillRect(x + 12, h * 0.56, 6, h * 0.26); };
const WB = [[0.8, 5.2], [5.9, 10.3], [11, 15.4]], SB = [[0.35, 2.75], [3.15, 5.6]];
const island = {
  name: 'kamara-gounari island', at: AT, seed: 20901, levels: 8, gf: 5, fh: FL, back: 0, first: 9, paint: PANEL, worn: 0.3,
  ring: [[10.9, -28, 1], [6, -31.4, 1], [0.8, -52.9, 1], [6.1, -60.4, 1], [12.6, -56, 2], [15.3, -44.9, 2], [18.3, -42.7, 2], [16.2, -39.3, 2], [17.9, -38.4, 0]], frames: { S: { wall: 0 }, W: { wall: 1 }, N: { wall: 2 } }, storeys: { 0: [[5.96, 'blind']], 1: [[22.12, 'blind']], 2: [[9.18, 'blind']] },
  plain: [['S', 0, null, -0.8, 5, 0, NIGHT], ['W', 0, null, -0.8, 5, 0, NIGHT], ['N', 0, null, -0.8, 5, 0, 0x8f8d86, 0.5]],
  panes: [...up(7, (k) => [...WB.map(([a, z]) => ['W', a, z, 6.35 + FL * k, 7.8 + FL * k, 0.05, BIG, OFFICE, 3, k + 1]), ...SB.map(([a, z]) => ['S', a, z, 6.35 + FL * k, 7.8 + FL * k, 0.05, BIG, OFFICE, 2, k + 1]), ['N', 1, 8.2, 6.35 + FL * k, 7.8 + FL * k, 0.05, BIG, OFFICE, 4, k + 1]]),
    ['S', 0.4, 2.6, 0.1, 3.1, 0.05, BIG, CAFE, 1], ['S', 3.2, 5.6, 0.1, 3.1, 0.05, BIG, CAFE, 1], ['W', 17.4, 21.6, 0.1, 3.1, 0.05, BIG, CAFE, 2], ['W', 9.6, 16.4, 0.1, 3.1, 0.05, BIG, CAFE, 3], ['W', 3.4, 8.6, 0.1, 3.1, 0.05, BIG, CAFE, 2], ['W', 1.2, 2.6, 0, 2.8, 0.05, DOOR], ['N', 1, 8, 0.3, 2.9, 0.05, BIG, SMALL, 3]],
  boxes: [...up(7, (k) => WB.map(([a, z]) => ['W', a, z, 5.15 + FL * k, 6.3 + FL * k, 0, 0.1, k ? PANEL : GOLD])), ...up(8, (k) => [['W', 0, 22.12, 4.95 + FL * k, 5.12 + FL * k, 0, 0.16, 0xd3d0c4], ['S', 0, 5.96, 4.95 + FL * k, 5.12 + FL * k, 0, 0.16, 0xd3d0c4]]), ...[0.3, 5.3, 10.4, 15.5].map((u) => ['W', u, u + 0.4, 5, 26.3, 0, 0.22, 0xe9e7de]), ...[0, 2.8, 5.6].map((u) => ['S', u, u + 0.33, 5, 26.3, 0, 0.22, 0xe9e7de]),
    ['W', 2.8, 22.3, 3.3, 4.9, 0, 0.4, NIGHT], ['S', -0.4, 5.9, 3.3, 4.9, 0, 0.4, NIGHT], ['W', 9.4, 9.55, -0.4, 3.3, 0, 0.2, 0xb0332c], ['W', 0.1, 1, -0.6, 4.9, 0, 0.12, 0xd9d6cb], ['S', 2.75, 3.05, -0.4, 3.3, 0, 0.12, 0x3a3432],
    ...parasol('W', 6, 4, 1.6, 2.7, 0x39363a), ...parasol('W', 12.5, 4, 1.6, 2.7, 0x39363a), ...parasol('S', 3.4, 4.6, 1.6, 2.7, 0x39363a)],
  cloths: [['S', 0, 5.9, 3.35, 1.7, 0.6, 0x8b8580, 0.4], ['W', 16.6, 22, 3.35, 1.7, 0.6, 0x4a4546, 0.4], ['W', 3, 9.2, 3.35, 1.5, 0.55, 0x2d2b2e, 0.4]], sun: true,
  boards: [...up(7, (k) => (k ? WB.map(([a, z]) => ['W', a, z, 5.2 + FL * k, 6.25 + FL * k, 0.12, 'lattice']) : [])), ...up(7, (k) => SB.map(([a, z]) => ['S', a, z, 5.2 + FL * k, 6.25 + FL * k, 0.05, 'lattice'])), ['S', 0.05, 5.8, 3.4, 4.85, 0.42, 'loaded', 0.6], ['W', 20.1, 22.2, 3.4, 4.85, 0.42, 'leaf', 0.4], ['W', 5.4, 6.8, 3.4, 4.8, 0.42, 'four', 0.5], ['W', 13.4, 14.8, 3.4, 4.8, 0.42, 'four', 0.5], ...[0.32, 2.62, 3.1, 5.62].map((u) => ['S', u, u + 0.06, 0.1, 3.2, 0.14, 'neon', 1.6])],
  pictures: {
    lattice: [220, 52, lattice], neon: [8, 60, (g, w, h) => ground(g, w, h, '#ffb066')],
    loaded: [560, 141, (g, w, h) => { ground(g, w, h, '#26262a'), (g.fillStyle = '#e8702a'), g.beginPath(), g.moveTo(w * 0.84, 0), g.lineTo(w, 0), g.lineTo(w, h), g.lineTo(w * 0.74, h), g.fill(), says(g, 'COFFEE ISLAND', w * 0.42, h * 0.3, w * 0.56, 'plain', 42, '#f2efe9'), says(g, 'LOADED', w * 0.42, h * 0.7, w * 0.56, 'plain', 62, '#e8702a'); }],
    leaf: [200, 138, (g, w, h) => { ground(g, w, h, '#26262a'), (g.fillStyle = '#e8702a'); for (let k = 0; k < 5; k++) { g.save(), g.translate(w / 2, h / 2), g.rotate((k * 2 * Math.PI) / 5), g.beginPath(), g.ellipse(0, -20, 9, 19, 0, 0, 7), g.fill(), g.restore(); } }],
    four: [140, 140, (g, w, h) => { ground(g, w, h, '#26262a'), (g.fillStyle = '#c8322c'), g.beginPath(), g.arc(w / 2, h / 2, w * 0.45, 0, 7), g.fill(), (g.strokeStyle = '#f2eee6'), (g.lineWidth = 4), g.beginPath(), g.arc(w / 2, h / 2, w * 0.38, 0, 7), g.stroke(), (g.fillStyle = '#f2eee6'); for (const x of [0.3, 0.44, 0.58]) g.fillRect(w * x, h * 0.36, w * 0.09, h * 0.28); }],
  },
  glows: [['S', 1.6, 1.4, 3, 2.7, 1.9, 1], ['S', 4.6, 1.4, 3, 2.7, 1.9, 1], ['W', 13, 1.6, 3.6, 2.5, 1.7, 1], ['W', 6, 1.6, 3.4, 2.5, 1.7, 1]],
};
const GREY = 0xd3d1c9, SAIL = 0xe9e4d6;
const square = {
  name: 'kamara-gounari square', at: AT, seed: 20899, levels: 8, gf: 4.1, fh: 3.05, back: 0, first: 1, paint: GREY, worn: 0.35, slab: [0.2, 0xc9c6bc], flats: { rail: 'bars', iron: 0x565a5c, cloth: 0xe6e0d0, stripes: false },
  ring: [[20.3, -41.8, 2], [29.7, -35.5, 2], [30.9, -37.4, 0], [42.6, -29.5, 1], [31.9, -13.8, 1], [10.9, -28, 0]], frames: { S: { wall: 4 }, E: { wall: 3 } }, storeys: { 4: [[1, 'blind'], [6.4, 'flats'], [14.6, 'flats', { deep: 1.7 }], [15.2, 'blind'], [22.4, 'flats'], [25.35, 'blind']], 3: [[2.4, 'blind'], [9.5, 'flats'], [16.4, 'flats'], [19, 'blind']] },
  plain: [['S', 0, null, -0.8, 4.1, 0, 0xdcd6c6], ['E', 0, null, -0.8, 4.1, 0, 0xdcd6c6]],
  panes: [...[[0.6, 5.2], [6, 10.6], [11.4, 16], [16.8, 20.6], [21.4, 24]].map(([a, z], k) => ['S', a, z, 0.05, 3, 0.05, BIG, CAFE, k < 3 ? 3 : 2]), ['E', 1.2, 3.8, 0.05, 3, 0.05, BIG, CAFE, 2], ['E', 4.8, 7.6, 0.05, 3, 0.05, BIG, CAFE, 2], ['E', 9.4, 10.8, 0, 2.7, 0.05, DOOR], ['E', 12, 17, 0.1, 2.9, 0.05, BIG, SMALL, 3]],
  boxes: [...[[5.3, 5.9], [10.7, 11.3], [16.1, 16.7], [20.7, 21.3]].map(([a, z]) => ['S', a, z, -0.6, 3.2, 0, 0.14, 0x3b3a38]), ['S', 24.1, 25.3, -0.4, 0.9, 0, 0.1, 0x5d7050], ...parasol('S', 8, 5, 1.8, 2.7, SAIL), ...parasol('S', 13, 5, 1.8, 2.7, SAIL), ...parasol('S', 18, 5, 1.8, 2.7, SAIL)],
  cloths: [['S', 0.3, 10.8, 3.6, 2.4, 0.7, SAIL], ['S', 11, 24.6, 3.6, 2.4, 0.7, SAIL], ['E', 0.8, 8, 3.6, 2, 0.7, SAIL]], sun: true,
  hedges: [['E', 1, 8, 2.8, 1.1]], boards: [], pictures: {},
  glows: [['S', 3, 1.4, 3.4, 2.5, 2, 1.3], ['S', 8.4, 1.4, 3.4, 2.5, 2, 1.3], ['S', 13.6, 1.4, 3.4, 2.5, 2, 1.3], ['S', 19, 1.4, 3.4, 2.5, 2, 1.3], ['E', 4, 1.4, 3.4, 2.5, 2, 1.3]],
};

export const PORTRAITS = { '24_27': { 32562: stratos, 13125: gouda, 13126: union1, 13128: turquoise, 13129: yellow, 2598: chapel, 8238: college }, '24_26': { 20901: island, 20899: square } };
