// Ηρώων Πολυτεχνείου in Piraeus, west side: from the block of flats by the square of the Municipal Theatre past the domed bank (iroon-polytechniou-h2.js) to the Bar Association (iroon-polytechniou-h1.js). Drawn by eye from Mapillary panoramas of October 2022, which were not straightened:
// 1378688562537623, 535927334722793 and 546295453507683 (flats), 8624915930882502 and 681324270175961 (blue shutters), 189900670226712 and 689077792523639 (mirrors), 202758505482402 and 3505523169704317 (white offices).
// Widths are scaled so that each front fills the map's wall, heights go by the doors and by the two neighbours that were measured before. The backs are in no photograph.
import { BIG, CLOTHES, OFFICE, SMALL, ground, plate, says } from './draw.js';

const AT = [-7810, 3715], many = (n, f) => Array.from({ length: n }, (_, k) => f(k));
const box = (g, col, x, y, w, h) => ((g.fillStyle = col), g.fillRect(x, y, w, h));
const dice = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const roller = (g, w, h) => { ground(g, w, h, '#77797a'); for (let y = 0; y < h; y += 5) box(g, '#5b5d5e', 0, y, w, 1.7); };
/** Panes that mirror the sky, n in a row and m rows, each a little different. */
const mirrors = (n, m, pale, deep, bar, seed) => (g, w, h) => {
  const r = dice(seed), a = w / n, b = h / m; ground(g, w, h, bar);
  for (let k = 0; k < n; k++) for (let j = 0; j < m; j++) { const f = g.createLinearGradient(k * a, j * b, (k + 1) * a, (j + 1) * b), t = r(); f.addColorStop(0, t < 0.72 ? pale : deep), f.addColorStop(1, t < 0.3 ? pale : deep), (g.fillStyle = f), g.fillRect(k * a + 1.6, j * b + 1.6, a - 3.2, b - 3.2); }
};

// --- flats over an arcade, the eyewear shop in red and white under them ---
const G1 = 5.3, F1 = 3.05, WALL = 0xdccfc2, PINK = 0xc79a88, PILLAR = 0xd2c8bc, top1 = G1 + 8 * F1;
const flats = {
  name: 'iroon-polytechniou-theatro flats', at: AT, seed: 27266, style: 0, levels: 9, gf: G1, fh: F1, back: 1, first: 1, paint: WALL, worn: 0.15, flats: { rail: 'bars', iron: 0xd9d5cb, cloth: 0xcfc3b0 },
  ring: [[22, -30.5, 2], [21.3, -29.6, 2], [22.6, -28.7, 2], [23.2, -29.6, 0], [29.8, -25.2, 1], [18.4, -8.3, 1], [-8.1, -26.5, 0], [1.5, -40.3, 2], [12.7, -32.6, 2], [11.5, -30.8, 2], [12.6, -30, 2], [15.8, -34.7, 2]],
  frames: { F: { wall: 4 }, S: { wall: 5 } },
  storeys: { 4: [[0.9, 'blind'], [20.39, 'flats']], 5: [[25.4, 'flats'], [32.15, 'blind']] },
  plain: [['F', 0, null, -0.8, G1, 0, 0x4d4845], ['S', 0, null, -0.8, G1, 0, 0x5a524d], ['S', 25.4, null, G1, top1, 0.02, PINK], ['F', 0, 0.9, G1, top1, 0.02, PINK]],
  panes: [['F', 1.3, 9.2, 0.1, 3, 0.04, BIG, SMALL, 4], ['F', 1.3, 9.2, 4, 5, 0.04, BIG, OFFICE, 4], ['F', 16.6, 20, 0.1, 3.2, 0.04, BIG, CLOTHES, 2], ...many(5, (k) => ['S', 1.2 + k * 5, 5 + k * 5, 0.1, 3.4, 0.04, BIG, [SMALL, CLOTHES, OFFICE][k % 3], 2]), ['S', 27, 31.4, 0.1, 3, 0.04, BIG, SMALL, 2]],
  boxes: [
    ['F', 0.9, 20.39, G1 - 0.4, G1 - 0.03, 0, 1.36, 0xd8d0c4], ['S', 0, 32.15, G1 - 0.4, G1 - 0.03, 0, 1.36, 0xd8d0c4],
    ['F', -0.1, 0.9, -0.8, G1 - 0.4, 0, 0.3, PILLAR], ['F', 9.4, 9.9, -0.8, G1 - 0.4, 0, 0.25, 0xe8e6e1], ['F', 12.8, 13.3, -0.8, G1 - 0.4, 0, 0.2, 0x8f8a84], ['F', 16, 16.5, -0.8, G1 - 0.4, 0, 0.2, 0xd6cfc4],
    ...many(3, (k) => ['F', 3.1 + k * 2.05, 3.3 + k * 2.05, 0, 3, 0.05, 0.14, 0xb5202c]), ['F', 0.9, 9.4, 3.05, 3.95, 0, 0.4, 0xeceae6], ['F', 13.4, 16, 3.2, 3.9, 0, 0.25, 0x2b2c2e],
    ...many(7, (k) => ['S', 0.4 + k * 5.2, 1 + k * 5.2, -0.8, G1 - 0.4, 0.5, 1.1, PILLAR]),
  ],
  cloths: [['F', 16.4, 20.3, 4.3, 1.6, 1.5, 0xe4dcd2]],
  boards: [['F', 0.95, 9.35, 3.08, 3.92, 0.43, 'ottika', 0.3], ['F', 10, 12.7, 0, 3.6, 0.05, 'shut'], ['F', 13.4, 15.9, 0, 3.2, 0.05, 'shut'], ['F', 10, 12.7, 3.7, 4.6, 0.12, 'pale'], ['F', 16.5, 20, 3.1, 3.6, 0, 'moda', 0, 'cloth']],
  pictures: {
    ottika: [430, 43, (g, w, h) => { ground(g, w, h, '#efedea'); for (const x of [0.2, 0.72]) { says(g, 'Ottika', w * x, h * 0.52, w * 0.2, 'slab', h * 0.76, '#b5202c'); (g.strokeStyle = '#b5202c'), (g.lineWidth = 4), g.beginPath(), g.ellipse(w * (x - 0.13), h * 0.5, 15, 9, 0, 0, 7), g.stroke(); } }],
    shut: [120, 150, roller], pale: plate(150, 50, '#dcd8d0', []), moda: plate(220, 32, '#e4dcd2', [['Moda', 0.5, 'didot', 24, '#b0554e']]),
  },
  glows: [['F', 5, 1.4, 4, 3, 2.3, 2.1], ['F', 18, 1.3, 2.6, 2, 1.7, 1.2]],
  street: [['mulberry', 'F', 7.5, 3.6, 0.65], ['mulberry', 'F', 14.5, 3.6, 0.7]],
};

// --- the old house with blue shutters, 1890s, restored ---
const ROSE = 0xe2cdbb, TRIM = 0xeae5da, SKY = 0x5f8da6, SLATE = 0x62666c, axes = [2.75, 6.65, 10.55], LV = [3.3, 7.9, 11.9, 14.8];
const leaves = (glass) => (g, w, h) => {
  ground(g, w, h, '#5f8da6'); const f = g.createLinearGradient(0, 0, w, h); f.addColorStop(0, '#c4cdcd'), f.addColorStop(1, '#6d7b80');
  for (const x of [0, w / 2]) { (g.fillStyle = glass ? f : '#527e96'), g.fillRect(x + 6, 6, w / 2 - 12, h * 0.2), g.fillRect(x + 6, h * 0.2 + 12, w / 2 - 12, h * 0.5), box(g, '#527e96', x + 6, h * 0.8, w / 2 - 12, h * 0.17); if (!glass) for (let y = 10; y < h * 0.78; y += 6) box(g, '#44697d', x + 6, y, w / 2 - 12, 2); }
};
const blue = {
  name: 'iroon-polytechniou-theatro blue', at: AT, seed: 9427, style: 2, levels: 4, gf: LV[0], fh: (LV[3] - LV[0]) / 3, back: 0, first: 99, paint: ROSE,
  ring: [[-1.5, 20.5, 0], [-14.8, 11.2, 0], [-7.3, 0.4, 0], [6.1, 9.6, 1]], frames: { E: { wall: 3 } }, storeys: { 3: [[13.29, 'blind']] },
  plain: [['E', 0, null, -0.8, LV[0], 0, SLATE]],
  panes: [['E', 1.1, 4.5, 0.4, 2.5, 0.05, BIG, CLOTHES, 1], ['E', 8.9, 12.2, 0.4, 2.5, 0.05, BIG, CLOTHES, 1]],
  boxes: [
    // two shop windows in white frames, the courses of the plinth, the tall door in marble
    ...[[1.1, 4.5], [8.9, 12.2]].flatMap(([a, z]) => [['E', a - 0.25, a, -0.8, 2.75, 0, 0.14, TRIM], ['E', z, z + 0.25, -0.8, 2.75, 0, 0.14, TRIM], ['E', a, z, 2.5, 2.75, 0, 0.14, TRIM], ['E', a, z, -0.8, 0.4, 0, 0.14, TRIM]]),
    ...[0.55, 1.15, 1.75, 2.35, 2.95].flatMap((y) => [['E', 0, 0.8, y, y + 0.04, 0, 0.02, 0x4a4e54], ['E', 4.8, 5.4, y, y + 0.04, 0, 0.02, 0x4a4e54], ['E', 7.9, 8.6, y, y + 0.04, 0, 0.02, 0x4a4e54], ['E', 12.5, 13.29, y, y + 0.04, 0, 0.02, 0x4a4e54]]),
    ['E', 0, 5.4, 3.1, 3.32, 0, 0.2, TRIM], ['E', 7.9, 13.29, 3.1, 3.32, 0, 0.2, TRIM], ['E', 5.45, 5.85, -0.8, 5.5, 0, 0.24, 0xe6e3dd], ['E', 7.45, 7.85, -0.8, 5.5, 0, 0.24, 0xe6e3dd], ['E', 5.4, 7.9, 5.1, 6, 0, 0.26, 0xe6e3dd], ['E', 5.2, 8.1, 6, 6.2, 0, 0.55, TRIM], ['E', 5.3, 8, -0.6, 0.12, 0, 0.5, 0xd9d6cf],
    // frames, lintels and little balconies
    ...[0, 2].flatMap((k) => { const m = axes[k]; return [['E', m - 0.95, m - 0.68, 3.5, 6.9, 0, 0.12, TRIM], ['E', m + 0.68, m + 0.95, 3.5, 6.9, 0, 0.12, TRIM], ['E', m - 0.95, m + 0.95, 6.9, 7.15, 0, 0.14, TRIM], ['E', m - 1.3, m + 1.3, 3.32, 3.48, 0, 0.75, TRIM], ['E', m - 1.1, m - 0.85, 2.95, 3.32, 0.05, 0.5, TRIM], ['E', m + 0.85, m + 1.1, 2.95, 3.32, 0.05, 0.5, TRIM]]; }),
    ...axes.flatMap((m) => [['E', m - 0.85, m - 0.62, 8.05, 10.6, 0, 0.12, TRIM], ['E', m + 0.62, m + 0.85, 8.05, 10.6, 0, 0.12, TRIM], ['E', m - 1, m + 1, 10.85, 11, 0, 0.3, TRIM], ['E', m - 0.85, m + 0.85, 10.6, 10.85, 0, 0.12, TRIM], ['E', m - 1.35, m + 1.35, 7.85, 8.02, 0, 0.85, TRIM], ['E', m - 1.15, m - 0.9, 7.45, 7.85, 0.05, 0.6, TRIM], ['E', m + 0.9, m + 1.15, 7.45, 7.85, 0.05, 0.6, TRIM]]),
    // the cornice with its teeth, the attic in courses, the edge of the roof
    ['E', 0, 13.29, 11.55, 11.7, 0, 0.14, 0x9aa7ab], ...many(38, (k) => ['E', 0.06 + k * 0.35, 0.24 + k * 0.35, 11.7, 11.88, 0, 0.26, TRIM]), ['E', -0.1, 13.39, 11.88, 12.06, 0, 0.45, TRIM],
    ...[12.5, 13, 13.5, 14].map((y) => ['E', 0, 13.29, y, y + 0.03, 0, 0.012, 0xb9a593]), ...axes.flatMap((m) => [['E', m - 0.78, m - 0.58, 12.4, 14, 0, 0.12, TRIM], ['E', m + 0.58, m + 0.78, 12.4, 14, 0, 0.12, TRIM], ['E', m - 0.78, m + 0.78, 14, 14.2, 0, 0.12, TRIM], ['E', m - 0.78, m + 0.78, 12.25, 12.42, 0, 0.16, TRIM]]),
    ['E', -0.1, 13.39, 14.6, 14.85, 0, 0.4, 0xe6d8c8], ...[0.1, 4.6, 8.4, 12.7].map((u) => ['E', u, u + 0.5, 14.85, 15.25, -0.4, 0.1, TRIM]),
  ],
  rails: [...[0, 2].map((k) => ['E', axes[k] - 1.28, axes[k] + 1.28, 3.48, 0.95, 0.72, 'ornate', 0x2a2d30]), ...axes.map((m) => ['E', m - 1.33, m + 1.33, 8.02, 0.95, 0.82, 'ornate', 0x2a2d30])],
  boards: [['E', 5.85, 7.45, 0.1, 5.1, 0.08, 'door'], ['E', axes[0] - 0.68, axes[0] + 0.68, 3.5, 6.9, 0.05, 'open'], ['E', axes[2] - 0.68, axes[2] + 0.68, 3.5, 6.9, 0.05, 'open'], ...axes.map((m) => ['E', m - 0.62, m + 0.62, 8.05, 10.6, 0.05, 'open']), ...axes.map((m) => ['E', m - 0.58, m + 0.58, 12.42, 14, 0.05, 'shut'])],
  pictures: {
    open: [84, 200, leaves(true)], shut: [84, 116, leaves(false)],
    door: [100, 312, (g, w, h) => { ground(g, w, h, '#5f8da6'); (g.lineWidth = 3); for (const x of [6, w / 2 + 4]) for (let j = 0; j < 6; j++) box(g, '#527c93', x, 8 + j * 50, w / 2 - 10, 42), (g.strokeStyle = '#7ba6bc'), g.strokeRect(x + 5, 13 + j * 50, w / 2 - 20, 32); box(g, '#3f6377', w / 2 - 1.5, 0, 3, h); box(g, '#c9a85a', w / 2 + 4, h * 0.62, 4, 16); }],
  },
  street: [['mulberry', 'E', 2.4, 3.3, 0.6], ['mulberry', 'E', 11.8, 3.3, 0.7]], hedges: [['E', 0.6, 3.6, 3, 1.1], ['E', 9.6, 12.4, 3, 1.1]], glows: [['E', 2.8, 1.2, 2.4, 1.7, 1.5, 1.2]],
};

// --- the tower of mirrors over the telephone shop, its right part further back over a passage ---
const GRANITE = 0x87796d, G3 = 6.2, F3 = 3.05, T3 = G3 + 4 * F3;
const tower = {
  name: 'iroon-polytechniou-theatro mirrors', at: AT, seed: 9428, style: 2, levels: 5, gf: G3, fh: F3, back: 0, first: 99, paint: GRANITE,
  ring: [[-2.5, 19.7, 1], [-9.5, 29.6, 0], [-33.5, 13, 1], [-26.6, 3.1, 0]], frames: { E: { wall: 0 } }, storeys: { 0: [[12.12, 'blind']] },
  plain: [['E', 0, null, -0.8, G3, 0, 0x6b6058]],
  boxes: [
    ['E', 0, 8.9, G3 - 0.35, T3 + 0.3, 0, 0.9, GRANITE], ['E', -0.05, 9.2, G3 - 0.7, G3 - 0.35, 0, 1.6, 0x9a8d80], ['E', 0, 0.5, -0.8, G3 - 0.7, 0, 0.6, GRANITE], ['E', 4.3, 4.75, -0.8, G3 - 0.7, 0, 0.5, GRANITE], ['E', 8.4, 8.9, -0.8, G3 - 0.7, 0, 0.6, GRANITE], ['E', 0.5, 8.4, 2.95, 3.95, 0, 0.7, 0xe9ebea],
    ['E', 8.9, 12.12, 5, 5.5, 0, 0.3, 0x5b524b], ['E', 11.8, 12.12, -0.8, T3, 0, 0.25, GRANITE],
    // two storeys more, further back
    ['E', 0.6, 11.9, T3, T3 + 4.6, -14, -4, 0x98897c], ['E', 0, 8.9, T3 + 0.3, T3 + 0.9, 0.55, 0.9, GRANITE],
  ],
  boards: [['E', 0.35, 8.55, G3 - 0.2, T3 + 0.05, 0.93, 'sky', 0.02], ['E', 8.95, 11.78, 5.55, T3 - 0.1, 0.05, 'deep', 0.02], ['E', 0.9, 11.6, T3 + 0.5, T3 + 4.2, -3.96, 'sky', 0.02], ['E', 0.55, 4.25, 0, 2.9, 0.06, 'shut'], ['E', 4.8, 8.35, 0, 2.9, 0.06, 'shut'], ['E', 0.52, 8.38, 2.98, 3.92, 0.73, 'phones', 0.25], ['E', 0.6, 8.3, 4.2, 5.2, 0.05, 'small'], ['E', 9, 11.75, 0, 4.9, 0.05, 'passage']],
  pictures: {
    sky: [440, 660, mirrors(11, 12, '#7d9db2', '#486377', '#33383b', 71)], deep: [170, 620, mirrors(4, 12, '#43596a', '#1f2b34', '#1c2023', 23)], shut: [150, 120, roller],
    phones: [400, 48, (g, w, h) => { ground(g, w, h, '#eceeed'), says(g, 'COSMOTE', w * 0.4, h * 0.52, w * 0.36, 'plain', h * 0.6, '#3f9b6b', 800); (g.lineWidth = 6), (g.strokeStyle = '#2f6fa5'), g.beginPath(), g.arc(w * 0.17, h * 0.5, 13, 2, 5.6), g.stroke(), (g.strokeStyle = '#7dbb4a'), g.beginPath(), g.arc(w * 0.17, h * 0.5, 13, 5.7, 8.2), g.stroke(); (g.fillStyle = '#9cc24f'), g.beginPath(), g.moveTo(w * 0.76, h), g.quadraticCurveTo(w * 0.83, h * 0.2, w, 0), g.lineTo(w, h), g.fill(); (g.fillStyle = '#2f5f95'), g.beginPath(), g.moveTo(w * 0.86, h), g.quadraticCurveTo(w * 0.92, h * 0.5, w, h * 0.35), g.lineTo(w, h), g.fill(); }],
    small: [320, 42, (g, w, h) => { ground(g, w, h, '#7b6e64'); for (let k = 0; k < 6; k++) box(g, '#2c2f32', w * (0.03 + k * 0.165), 4, w * 0.1, h - 8); }], passage: [120, 210, (g, w, h) => { const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#231b16'), f.addColorStop(0.3, '#0c0a09'), f.addColorStop(1, '#1d1a17'), (g.fillStyle = f), g.fillRect(0, 0, w, h); box(g, '#4d463c', w * 0.38, h * 0.42, w * 0.24, h * 0.4); }],
  },
  street: [['mulberry', 'E', 2, 3.4, 0.75]], hedges: [['E', 3.4, 8.4, 3.1, 1.1]],
};

// --- white offices, a shop with a blue sign ---
const SNOW = 0xe9e9e7, G4 = 4.1, F4 = 3.2, piers = [0, 4.25, 8.5, 12.55];
const white = {
  name: 'iroon-polytechniou-theatro white', at: AT, seed: 10904, style: 2, levels: 5, gf: G4, fh: F4, back: 0, first: 99, paint: SNOW,
  ring: [[-7.5, 31, 1], [-15, 41.8, 0], [-30.2, 31.3, 2], [-26.4, 25.9, 2], [-33.4, 21.1, 0], [-29.6, 15.7, 0]], frames: { E: { wall: 0 } }, storeys: { 0: [[13.15, 'blind']] },
  plain: [['E', 0, null, -0.8, G4, 0, 0xd9d9d6]],
  panes: [['E', 0.7, 4.2, 0, 2.7, 0.04, BIG, SMALL, 2], ['E', 4.9, 8.4, 0, 2.7, 0.04, BIG, SMALL, 2]],
  boxes: [
    ...piers.map((u) => ['E', u, u + 0.6, -0.8, G4 + 4 * F4, 0, 0.45, SNOW]), ['E', 0, 13.15, G4 - 0.25, G4 + 0.05, 0, 0.45, SNOW], ['E', 0, 13.15, G4 + 2 * F4 - 0.3, G4 + 2 * F4 + 0.1, 0, 0.5, SNOW], ['E', 0, 13.15, G4 + 4 * F4 - 0.5, G4 + 4 * F4 + 0.5, 0, 0.5, SNOW],
    ...[1, 3].map((k) => ['E', 0.6, 12.55, G4 + k * F4 - 0.25, G4 + k * F4 + 0.25, 0, 0.12, 0x8d979c]), ['E', 0.6, 8.5, 2.75, 3.7, 0, 0.5, 0x3f8fd0],
  ],
  boards: [...[0, 1, 2, 3].flatMap((k) => [0, 1, 2].map((b) => ['E', piers[b] + 0.62, piers[b + 1] - 0.02, G4 + k * F4 + 0.12, G4 + (k + 1) * F4 - 0.28, 0.06, k === 3 && b !== 1 ? (b ? 'day' : 'new') : k > 1 ? 'light' : 'dim', 0.02])), ['E', 0.62, 8.48, 2.78, 3.67, 0.53, 'lilly', 0.2], ['E', 9.15, 12.5, 0, 3.6, 0.06, 'space']],
  pictures: {
    light: [150, 114, mirrors(3, 3, '#7f9db1', '#4a6577', '#d7dadb', 5)], dim: [150, 114, mirrors(3, 3, '#526a79', '#2b3840', '#c3c8ca', 9)],
    new: [150, 114, (g, w, h) => { mirrors(3, 3, '#7f9db1', '#4a6577', '#d7dadb', 5)(g, w, h), says(g, 'New', w / 2, h * 0.32, w * 0.8, 'plain', 38, '#58b7d8', 800); }], day: [150, 114, (g, w, h) => { mirrors(3, 3, '#7f9db1', '#4a6577', '#d7dadb', 5)(g, w, h), says(g, 'DAY', w / 2, h * 0.32, w * 0.8, 'plain', 38, '#d8553c', 800); }],
    lilly: [330, 38, (g, w, h) => { ground(g, w, h, '#3f8fd0'); const r = dice(12); for (let k = 0; k < 46; k++) (g.fillStyle = k % 2 ? '#8fc4ea' : '#e9f2f8'), g.beginPath(), g.arc(w * r(), h * r(), 2 + 3 * r(), 0, 7), g.fill(); box(g, '#f3f6f7', w * 0.27, 4, w * 0.4, h - 8), says(g, 'lilly', w * 0.47, h * 0.5, w * 0.3, 'plain', 27, '#2f6fae', 800); }],
    space: [160, 172, (g, w, h) => { ground(g, w, h, '#1f4a63'), says(g, 'RETAIL', w / 2, h * 0.38, w * 0.8, 'plain', 34, '#eef2f3'), says(g, 'SPACE', w / 2, h * 0.6, w * 0.7, 'plain', 34, '#eef2f3'); }],
  },
  glows: [['E', 4.5, 1.4, 3.6, 2.4, 2.2, 2]], street: [['mulberry', 'E', 3.2, 3.4, 0.8], ['mulberry', 'E', 9.6, 3.4, 0.85]],
};

/** By piece of the map, and there by the number the map has for the house. */
export const PORTRAITS = { '-14_41': { 27266: flats, 9427: blue, 9428: tower, 10904: white } };
