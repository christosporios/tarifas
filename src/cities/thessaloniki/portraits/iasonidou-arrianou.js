// Ιασωνίδου at Αρριανού, measured on panoramas of 4 May 2026, a working day (mapillary 1720190276025227, 1745671020146490, 2158907278283014, 984690754087356, 2167716153982171, 2363763300699534, 4414717208803462, 963115346444542).
// See src/world/portrait.js for what the numbers are.
import { BIG, CAFE, DOOR, OFFICE, SMALL, WINDOW, ground, plate, says } from './draw.js';

const AT = [855, -80], up = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat();
const dice = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const roller = (g, w, h) => { ground(g, w, h, '#a3a5a2'), (g.fillStyle = '#8b8d8a'); for (let y = 3; y < h; y += 7) g.fillRect(0, y, w, 2); };
/** Tags that say nothing: fat loops in some colours. */
const tags = (seed, back, cols) => (g, w, h) => {
  ground(g, w, h, back), (g.lineCap = g.lineJoin = 'round');
  cols.forEach((col, k) => { for (const [q, c] of [[12, '#232024'], [7, col]]) { const s = dice(seed * 31 + k * 7); let x = w * (0.03 + 0.1 * k), y = h * (0.4 + 0.4 * s()); (g.lineWidth = q), (g.strokeStyle = c), g.beginPath(), g.moveTo(x, y); while (x < w * 0.94) { const a = x + 10 + 26 * s(), b = h * (0.2 + 0.65 * s()); g.quadraticCurveTo(x + 14, h * s(), a, b), (x = a); } g.stroke(); } });
};

// ---- the white flats with metaFIX and Marieava
const WHITE = 0xf5f5f4, NIGHT = 0x202126;
const meta = {
  name: 'iasonidou-arrianou meta', at: AT, seed: 8249, levels: 8, gf: 4, fh: 3.1, back: 0, first: 2, paint: WHITE, slab: [0.25, 0xf2f1ed], flats: { rail: 'bars', iron: 0xdedfdd, cloth: 0xe3dfd2, stripes: false },
  ring: [[-27.8, 9, 2], [-28.3, 0.2, 2], [-22.6, -3.6, 1], [-19.7, -8.8, 0], [-12.1, -9.2, 1], [-10.5, 7.1, 1]], frames: { E: { wall: 4 }, S: { wall: 5 } }, storeys: { 4: [[4.6, 'blind'], [14, 'flats', { deep: 1.5 }], [16.38, 'blind']], 5: [[3.6, 'flats'], [17.4, 'blind']] },
  plain: [['E', 0, null, -0.8, 4, 0, 0xc9c6bd], ['S', 0, null, -0.8, 4, 0, 0xb9b6ad]],
  panes: [
    ['E', 0.7, 2, 0, 2.7, 0.05, DOOR], ['E', 2.4, 4.9, 0.4, 2.7, 0.05, BIG, OFFICE, 2], ['S', 12.6, 16.8, 0.4, 2.7, 0.05, BIG, OFFICE, 3], ['E', 5.6, 8.1, 0.2, 2.5, 0.05, BIG, OFFICE, 2], ['E', 9.2, 10.9, 0, 2.6, 0.05, BIG, CAFE, 1], ['E', 11.4, 13, 0.2, 2.6, 0.05, BIG, SMALL, 1], ['E', 14.1, 15.2, 0, 2.5, 0.05, DOOR],
    ...[[0.8, 3.8], [5, 6.4], [6.9, 9.2], [9.8, 11.9], [12.4, 14.2]].map(([a, z]) => ['E', a, z, 4.6, 6.3, 0.05, BIG, OFFICE, z - a > 2.5 ? 3 : 2, 1]),
  ],
  boxes: [
    ['E', -0.4, 5.3, 2.9, 4, 0, 0.45, NIGHT], ['S', 11.8, 17.8, 2.9, 4, 0, 0.45, NIGHT], ['E', 0, 0.65, -0.6, 2.9, 0, 0.12, NIGHT], ['E', 2.05, 2.35, -0.6, 2.9, 0, 0.12, NIGHT], ['E', 4.95, 5.35, -0.6, 2.9, 0, 0.12, NIGHT],
    ['E', 5.4, 8.4, 3.3, 4, 0, 0.5, 0xe6e4de], ['E', 5.4, 8.4, 2.6, 3.3, 0, 0.12, 0x8a7568], ['E', 8.5, 13.6, 3, 4, 0, 0.4, 0xa63a20], ['E', 8.5, 9, -0.6, 3, 0, 0.16, 0xe0b21c], ['E', 13.1, 13.6, -0.6, 3, 0, 0.16, 0xe0b21c], ['E', 7.4, 7.75, 1.1, 1.8, 0, 0.1, 0xe0b21c], ['S', 3.6, 17.4, 25.7, 26.3, -0.3, 0.1, WHITE],
    ['E', 0.65, 2.05, 2.55, 2.75, 0.05, 0.12, 0x2f8fe0], ['E', 0.65, 0.8, 0, 2.7, 0.05, 0.12, 0x2f8fe0], ['E', 1.9, 2.05, 0, 2.7, 0.05, 0.12, 0x2f8fe0],
  ],
  cloths: [['E', 8.6, 12.4, 3.05, 1.5, 0.6, 0xe0592a, 0.3]], sun: true,
  boards: [['E', -0.3, 5.2, 2.95, 3.95, 0.47, 'meta', 0.7], ['S', 12.4, 17.7, 2.95, 3.95, 0.47, 'meta', 0.7], ['E', 8.55, 11.6, 3.05, 3.95, 0.42, 'marieava', 0.6], ['E', 11.6, 13.55, 3.05, 3.95, 0.42, 'poulios', 0.5], ['E', 5.5, 8.3, 2.65, 3.25, 0.14, 'maroon', 0.15], ['E', 11.4, 13, 1.7, 2.6, 0.07, 'eggs', 0.15]],
  pictures: {
    meta: [500, 91, (g, w, h) => { ground(g, w, h, '#202126'), says(g, 'meta', w * 0.45, h * 0.5, w * 0.28, 'round', 56, '#eceef2'), says(g, 'FIX', w * 0.68, h * 0.5, w * 0.2, 'round', 56, '#3a9be8'), (g.strokeStyle = '#eceef2'), (g.lineWidth = 4), (g.lineCap = 'round'); for (const r of [13, 22]) for (const a of [-0.7, Math.PI - 0.7]) g.beginPath(), g.arc(w * 0.17, h * 0.5, r, a, a + 1.4), g.stroke(); g.beginPath(), g.arc(w * 0.17, h * 0.5, 4, 0, 7), g.stroke(); }],
    marieava: [330, 98, (g, w, h) => { ground(g, w, h, '#a63a20'), says(g, 'Marieava', w * 0.62, h * 0.4, w * 0.62, 'soft', 52, '#f0c53a'), says(g, 'coffee and breakfast', w * 0.62, h * 0.78, w * 0.6, 'plain', 17, '#f3e3d0'), (g.fillStyle = '#f0c53a'), g.beginPath(), g.arc(w * 0.16, h * 0.5, 22, 0, Math.PI), g.fill(), g.fillRect(w * 0.08, h * 0.76, 52, 5); }],
    poulios: plate(210, 98, '#a63a20', [['ΠΟΥΛΙΟΣ', 0.54, 'slab', 42, '#f1ebe2']]), maroon: plate(260, 56, '#8a7568', [['▬▬▬▬▬ ▬▬▬', 0.34, 'plain', 20, '#5a1d1c'], ['▬▬▬▬ ▬▬▬▬▬', 0.72, 'plain', 18, '#5a1d1c']]),
    eggs: [150, 84, (g, w, h) => { ground(g, w, h, '#f0c21c'), (g.fillStyle = '#f7f1e2'); for (const x of [0.3, 0.52, 0.74]) g.beginPath(), g.ellipse(w * x, h * 0.58, 13, 18, 0, 0, 7), g.fill(); }],
  },
  glows: [['E', 2.6, 1.4, 3, 1.9, 2.1, 2.4], ['E', 10.6, 1.4, 3, 2.6, 1.9, 1], ['S', 14.6, 1.4, 3, 1.9, 2.1, 2.4]],
};

// ---- the old worn flats at the next corner
const DUST = 0xcdbb98;
const old = {
  name: 'iasonidou-arrianou old', at: AT, seed: 8250, levels: 8, gf: 4, fh: 3.05, back: 0, first: 1, paint: DUST, worn: 0.8, slab: [0.2, 0xa9a69c], flats: { rail: 'bars', iron: 0x8d9290, cloth: false },
  ring: [[-19.7, -8.8, 2], [-30.7, -16.9, 0], [-24.8, -24.4, 1], [-12.7, -16.4, 1], [-12.1, -9.2, 0]], frames: { E: { wall: 3 }, N: { wall: 2 } }, storeys: { 3: [[7.22, 'flats']], 2: [[6.4, 'flats'], [7.4, 'blind'], [14.51, 'flats']] },
  plain: [['E', 0, null, -0.8, 4, 0, 0xb8a88a, 0.8], ['N', 0, null, -0.8, 4, 0, 0xc4b393, 0.8]],
  panes: [['E', 1, 2.1, 0, 2.6, 0.05, DOOR], ['N', 8.4, 11.6, 0.2, 2.7, 0.05, BIG, OFFICE, 3], ['N', 12.6, 13.7, 0, 2.6, 0.05, DOOR]],
  boxes: [['E', 0, 7.2, 3.1, 3.9, 0, 0.3, 0x4a4a48], ['N', 8, 12, 2.8, 3.8, 0, 0.3, 0x3a2a25], ['E', 0, 7.5, 3.9, 4.05, 0, 1, 0x9a978d], ['N', -0.3, 14.5, 3.9, 4.05, 0, 1, 0x9a978d], ...[0, 6.9].map((u) => ['N', u, u + 0.35, 4, 25.3, 0, 0.25, 0x8f8b82])],
  boards: [['E', 2.8, 5, 0, 3, 0.05, 'roller'], ['E', 5.3, 7, 0, 3, 0.05, 'pink'], ['N', 0.3, 3.2, 0, 2.9, 0.05, 'pink'], ['N', 3.5, 4.8, 0, 2.6, 0.05, 'iron'], ['N', 5.1, 7.6, 0, 2.9, 0.05, 'roller'], ['N', 0.8, 3.4, 3, 3.5, 0.06, 'let'], ['N', 8.05, 11.95, 2.85, 3.75, 0.32, 'agent', 0.25]],
  pictures: { roller: [130, 160, roller], pink: [250, 250, tags(6, '#b9ad96', ['#d65c97', '#e4dfd6', '#a8355a'])], iron: [40, 80, (g, w, h) => ground(g, w, h, '#2e2c2b')], let: plate(260, 50, '#d9d1bf', [['ΕΝΟΙΚΙΑΖΕΤΑΙ', 0.54, 'plain', 32, '#b3262a']]), agent: plate(400, 92, '#3a2a25', [['ΜΕΣΙΤΙΚΟ ΓΡΑΦΕΙΟ', 0.4, 'plain', 36, '#e6dfd4'], ['▬▬▬ ▬▬▬▬ ▬▬', 0.78, 'plain', 14, '#b9a998']]) },
  glows: [['N', 10, 1.3, 2.8, 1.7, 1.7, 1.6]],
};

// ---- the banded flats over the café with the high dark front
const IRON = 0x55575a;
const breads = (g, w, h) => {
  const r = dice(19), f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#6a3a1e'), f.addColorStop(1, '#8a4e26'), (g.fillStyle = f), g.fillRect(0, 0, w, h);
  for (let k = 0; k < 26; k++) { const x = w * r(), y = h * r(), a = r() * 0.7 - 0.35, q = 24 + 12 * r(); for (const [d, c] of [[1, ['#c9853f', '#b5682c', '#dba55a', '#9c5426'][k % 4]], [0.6, ['#e3b06a', '#cf8b45', '#efcb8c', '#bd7238'][k % 4]]]) (g.fillStyle = c), g.beginPath(), g.ellipse(x, y - (1 - d) * 5, q * d, q * 0.52 * d, a, 0, 7), g.fill(); (g.strokeStyle = '#7d4218'), (g.lineWidth = 2.5); for (const d of [-0.45, -0.1, 0.25]) g.beginPath(), g.moveTo(x + q * d, y - q * 0.3), g.lineTo(x + q * (d + 0.22), y + q * 0.22), g.stroke(); }
};
const cafe = {
  name: 'iasonidou-arrianou cafe', at: AT, seed: 8245, levels: 8, gf: 5.6, fh: 2.9, back: 0, first: 1, paint: 0xa58a78, worn: 0.2, slab: [0.5, 0xe2dac9], flats: { rail: 'bars', iron: 0x33363a, cloth: 0xcfc4ae, stripes: false },
  ring: [[-20.1, 20.8, 1], [-9.6, 19.7, 1], [-3.1, 24.6, 1], [-1.8, 30.9, 0], [-14.5, 33.1, 2], [-15.4, 28.4, 2], [-18.5, 29, 0]], frames: { N: { wall: 0 }, C: { wall: 1 }, E: { wall: 2 } },
  storeys: { 0: [[10.56, 'flats', { deep: 1.4 }]], 1: [[8.14, 'flats', { deep: 1.4 }]], 2: [[5.2, 'flats', { deep: 1.4 }], [6.43, 'blind', { tint: 0xe2dac9 }]] },
  plain: ['N', 'C', 'E'].map((f) => [f, 0, null, -0.8, 5.6, 0, IRON]),
  panes: [
    ...[['E', 2.5, 5.9], ['C', 0.7, 3.7], ['C', 4.5, 7.5], ['N', 0.7, 3.4], ['N', 4.1, 6.8], ['N', 7.5, 10]].flatMap(([f, a, z]) => [[f, a, z, 0.1, 2.7, 0.05, BIG, CAFE, 2], [f, a, z, 3.7, 5.1, 0.05, BIG, CAFE, 2]]), ['E', 0.5, 1.7, 0, 2.7, 0.05, DOOR],
  ],
  boxes: [...[['E', 2], ['E', 5.95], ['C', 0.1], ['C', 3.85], ['C', 7.55], ['N', 0.1], ['N', 3.5], ['N', 6.9], ['N', 10.1]].map(([f, u]) => [f, u, u + 0.45, -0.6, 5.3, 0, 0.3, 0x47494b]), ['E', 0, 1.95, 2.8, 5.3, 0, 0.1, 0xb9ab95], ...['N', 'C', 'E'].map((f) => [f, -0.3, f === 'N' ? 10.6 : f === 'C' ? 8.4 : 6.7, 5.25, 5.6, 0, 1.2, 0xe2dac9])],
  boards: [['E', 2.5, 5.9, 2.75, 3.65, 0.07, 'breads', 0.2], ['C', 4.5, 7.5, 2.75, 3.65, 0.07, 'breads', 0.2], ['E', 2.5, 3.6, 0.1, 2.7, 0.07, 'breads2', 0.2], ['C', 1.3, 3.1, 2.8, 4.6, 0.36, 'cup', 0.6], ['N', 4.5, 6.3, 2.8, 4.6, 0.36, 'cup', 0.6]],
  pictures: { breads: [330, 88, breads], breads2: [110, 260, breads], cup: [150, 150, (g, w, h) => { ground(g, w, h, '#3d3f41'), (g.fillStyle = '#e9e5da'), g.beginPath(), g.arc(w / 2, h / 2, w * 0.47, 0, 7), g.fill(), (g.fillStyle = '#2a2c2e'), g.beginPath(), g.arc(w / 2, h / 2, w * 0.41, 0, 7), g.fill(), (g.fillStyle = '#e9e5da'), g.beginPath(), g.arc(w * 0.47, h * 0.46, w * 0.18, 0, Math.PI), g.fill(), g.fillRect(w * 0.28, h * 0.68, w * 0.4, 6), (g.lineWidth = 6), (g.strokeStyle = '#e9e5da'), g.beginPath(), g.arc(w * 0.68, h * 0.52, 10, 0, 7), g.stroke(), (g.fillStyle = '#7fae3c'), g.fillRect(w * 0.3, h * 0.26, w * 0.36, 7); }] },
  glows: [['E', 4, 1.4, 3, 2.6, 1.9, 1.1], ['C', 2.4, 1.4, 3, 2.6, 1.9, 1.1], ['C', 6, 1.4, 3, 2.6, 1.9, 1.1], ['N', 5, 1.4, 3, 2.6, 1.9, 1.1]],
};
const lattice = {
  name: 'iasonidou-arrianou lattice', at: AT, seed: 8246, levels: 8, gf: 4.6, fh: 3, back: 0, first: 1, paint: 0xdad5ca, worn: 0.3, slab: [0.25, 0xe9e6dd], flats: { rail: 'ornate', iron: 0xefeee9, cloth: 0xe6dfcd, stripes: false },
  ring: [[-1.8, 30.9, 1], [0.3, 41.4, 0], [-9.6, 43.1, 2], [-10.1, 40.4, 2], [-13.4, 41, 2], [-14.5, 33.1, 0]], frames: { E: { wall: 0 } }, storeys: { 0: [[5.3, 'flats'], [10.71, 'flats']] },
  plain: [['E', 0, null, -0.8, 4.6, 0, 0x3b423f]],
  panes: [['E', 0.6, 4.4, 0.1, 2.8, 0.05, BIG, SMALL, 3], ['E', 5.2, 8.2, 0.1, 2.6, 0.05, BIG, OFFICE, 2], ['E', 9, 10.2, 0, 2.6, 0.05, DOOR], ['E', 0.6, 4.4, 3.8, 4.4, 0.05, BIG, OFFICE, 3]],
  boxes: [['E', 0.3, 4.7, 2.9, 3.7, 0, 0.2, 0x22302b], ['E', 5, 8.5, 2.7, 3.1, 0, 0.2, 0x2b7fc0], ['E', 8.6, 10.7, -0.6, 4.5, 0, 0.1, 0xc9bfae], ['E', 4.6, 5, -0.6, 4.5, 0, 0.14, 0x565b58]],
  boards: [['E', 0.6, 4.4, 2.95, 3.65, 0.22, 'sign', 0.4]], pictures: { sign: plate(300, 55, '#22302b', [['▬▬ ▬▬▬▬ ▬', 0.52, 'plain', 28, '#4fa36a']]) },
  glows: [['E', 2.5, 1.3, 3, 2, 2.2, 1.8], ['E', 6.6, 1.3, 2.8, 1.9, 2, 2.1]],
};

// ---- the long pink and white flats without shops, painted over at the foot
const BLUSH = 0xe9e0da, ROSE = 0xc7aea9;
const blush = {
  name: 'iasonidou-arrianou blush', at: AT, seed: 23392, levels: 8, gf: 3.6, fh: 3.1, back: 1, first: 2, paint: BLUSH, worn: 0.25, slab: [0.25, ROSE], flats: { rail: 'wall', iron: ROSE, cloth: 0xd9d2c4, stripes: false },
  ring: [[6.8, -53.3, 2], [10, -48.8, 1], [17.8, -58.5, 0], [28.4, -51.5, 1], [15.7, -26.6, 1], [2.6, -24.2, 1], [-3.9, -51, 1]], frames: { W: { wall: 5 }, S: { wall: 4 }, E: { wall: 3 } },
  storeys: { 5: [[9.6, 'flats'], [11.4, 'blind'], [20.4, 'flats'], [27.58, 'blind']], 4: [[1.2, 'blind'], [8.6, 'flats'], [13.32, 'blind']], 3: [[2, 'blind'], [12.6, 'flats'], [15, 'blind'], [26, 'flats'], [27.95, 'blind']] },
  plain: [['W', 0, null, -0.8, 3.6, 0, BLUSH, 0.5], ['S', 0, null, -0.8, 3.6, 0, BLUSH, 0.4], ['E', 0, null, -0.8, 3.6, 0, BLUSH, 0.4]],
  panes: [
    ...[1.5, 4.8, 8, 12.4, 15.6, 18.6, 22.4, 25].flatMap((u) => [['W', u, u + 1.1, 1.9, 3, 0.05, WINDOW, 0, 1, 0]]), ...up(6, (k) => [['W', 22.2, 23.4, 7.6 + 3.1 * k, 9 + 3.1 * k, 0.04, WINDOW, 0, 1, k + 2], ['W', 25.2, 26.4, 7.6 + 3.1 * k, 9 + 3.1 * k, 0.04, WINDOW, 0, 1, k + 2], ['S', 10.2, 11.4, 7.6 + 3.1 * k, 9 + 3.1 * k, 0.04, WINDOW, 0, 1, k + 2]]),
    ...[1.4, 4.4, 7.8, 12.2, 15.4, 18.4, 22.2, 25.2].map((u) => ['W', u, u + 1.4, 4.2, 6, 0.05, WINDOW, 0, 1, 1]), ...[1.8, 4.4, 7, 10.2].flatMap((u) => [['S', u, u + 1.2, 1.4, 2.9, 0.05, WINDOW, 0, 1, 0], ['S', u, u + 1.2, 4.2, 6, 0.05, WINDOW, 0, 1, 1]]), ...[2.6, 6, 9.4, 15.6, 19, 22.4].flatMap((u) => [['E', u, u + 1.2, 1.4, 2.9, 0.05, WINDOW, 0, 1, 0], ['E', u, u + 1.2, 4.2, 6, 0.05, WINDOW, 0, 1, 1]]), ['E', 13, 14.4, 0, 2.7, 0.05, DOOR],
  ],
  boxes: [['W', 24.6, 27.6, -0.6, 0.75, 0, 0.1, 0xb8322e], ['S', 0, 2, -0.6, 0.75, 0, 0.1, 0xb8322e], ['W', 0, 27.6, 3.45, 3.6, 0, 0.1, 0xb9aaa4], ['S', 0, 13.3, 3.45, 3.6, 0, 0.1, 0xb9aaa4], ...[[2, 3.6], [8.2, 9.8], [15.2, 16.8]].flatMap(([a, z]) => [['W', a - 2, a, 4.05, 4.9, 0, 0.7, ROSE]])],
  boards: [['W', 0.2, 9.6, 0, 1.6, 0.04, 'tags'], ['W', 14.6, 24, 0, 1.6, 0.04, 'more']], pictures: { tags: [640, 110, tags(4, '#d8cec7', ['#6cb0d6', '#c64a86', '#e8e2da'])], more: [640, 110, tags(15, '#d8cec7', ['#c64a4a', '#7fbcd8', '#6f3f8a'])] },
};

export const PORTRAITS = { '24_26': { 8249: meta, 8250: old, 8245: cafe, 8246: lattice, 23392: blush } };
