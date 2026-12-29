// Νίκης and Στρατηγού Καλλάρη, measured on panoramas of Saturday 8 August 2026 (mapillary 1675098171285747, 2183568599243008, 1404070608305457, 1063854473149633, 3983125875326149, 2109355160465448, 1060579016523070, 2197544521104544).
import { BIG, CAFE, CLOTHES, DOOR, OFFICE, SMALL, ground, plate, says } from './draw.js';

const AT = [487, 494], up = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat();
const dice = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
/** Doors of glass, curtains and shutters behind a long balcony. Painted, for the windows of the game are small ones in a wall. */
const row = (seed, wall, glass, cloth, n) => [n * 34, 44, (g, w, h) => {
  ground(g, w, h, wall); const r = dice(seed);
  for (let k = 0; k < n; k++) { const x = k * 34 + 3, q = r(); if (q < 0.12) continue; (g.fillStyle = q < 0.62 ? glass : cloth), g.fillRect(x, 4, 28, h - 4), (g.fillStyle = 'rgba(255,255,255,.16)'), g.fillRect(x + 2, 6, 10, h * 0.5), (g.fillStyle = 'rgba(0,0,0,.4)'), g.fillRect(x + 13, 4, 2, h); }
}];

// ---- the corner of Timberland: white concrete, balconies that change from storey to storey
const W = 0xeceae4, WALL = 0xdedcd5, SHADE = 0xc9c6bd, G0 = 5.2, FH = 3;
const scene = (kind) => (g, w, h) => {
  const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, ['#c9a640', '#5d6a3c', '#7f9ab0', '#a9b7c4', '#b9a184', '#cfae86'][kind]), f.addColorStop(1, ['#6b5a1c', '#2f3520', '#26343c', '#3a3f3c', '#54493f', '#a87f55'][kind]), (g.fillStyle = f), g.fillRect(0, 0, w, h);
  const r = dice(kind * 7 + 3);
  if (kind < 2) for (let k = 0; k < 26; k++) (g.fillStyle = k % 3 ? '#2e2a16' : '#e0c868'), g.fillRect(w * r(), h * r() * 0.5, 3 + 4 * r(), h);
  else if (kind < 4) { (g.fillStyle = kind === 2 ? '#3d5a3a' : '#6b5648'), g.beginPath(), g.moveTo(0, h * 0.7); for (let k = 0; k <= 7; k++) g.lineTo((w * k) / 7, h * (k % 2 ? 0.2 + 0.25 * r() : 0.55)); g.lineTo(w, h * 0.7), g.fill(), (g.fillStyle = kind === 2 ? '#86a6b8' : '#33392f'), g.fillRect(0, h * 0.7, w, h * 0.3); }
  else if (kind === 4) { (g.fillStyle = '#3f3a36'); for (let k = 0; k < 12; k++) g.fillRect(w * 0.08 * k, h * (0.35 + 0.25 * r()), w * 0.06, h); }
  else { (g.fillStyle = '#6d3f22'); for (const x of [0.3, 0.5, 0.68]) g.fillRect(w * x, h * 0.35, w * 0.07, h * 0.4), g.fillRect(w * x, h * 0.68, w * 0.12, h * 0.12); }
  (g.fillStyle = '#3a3a3a'), g.fillRect(0, 0, 3, h), g.fillRect(w - 3, 0, 3, h);
};
const timber = (back) => (g, w, h) => {
  ground(g, w, h, back); for (const [d, col] of [[3, '#8d8b85'], [0, '#ffffff']]) { says(g, 'Timberland', w * 0.41 + d, h * 0.54 + d, w * 0.76, 'slab', 64, col); }
  const x = w * 0.89, y = h * 0.5; (g.fillStyle = '#ffffff'), g.beginPath(), g.arc(x, y, 30, 0, 7), g.fill(), (g.strokeStyle = '#8d8b85'), (g.lineWidth = 4), g.beginPath(), g.moveTo(x, y + 24), g.lineTo(x, y - 4); for (const s of [-1, 1]) for (const t of [6, 15, 23]) g.moveTo(x, y + 4), g.quadraticCurveTo(x + s * t * 0.6, y - 4, x + s * t, y - 20 + t * 0.6); g.stroke(), g.beginPath(), g.moveTo(x - 18, y + 22), g.lineTo(x + 18, y + 22), g.stroke();
};
/** Boxes of concrete with slots, as the house has them on every other storey. */
const teeth = (n) => (g, w, h) => { ground(g, w, h, '#e6e4dd'); const a = w / (n + 0.35); for (let k = 0; k < n; k++) (g.fillStyle = '#a5a29a'), g.fillRect(a * (k + 0.35), h * 0.1, a * 0.68, h * 0.8), (g.fillStyle = '#6f6d67'), g.fillRect(a * (k + 0.47), h * 0.2, a * 0.48, h * 0.7); };
const y = (k) => G0 + FH * k, even = [1, 3, 5], odd = [0, 2, 4, 6];
const corner = {
  name: 'nikis-kallari timberland', at: AT, seed: 22611, levels: 8, gf: G0, fh: FH, back: 0, first: 9, paint: WALL, worn: 0.15,
  ring: [[35.9, 1.1, 0], [25.6, 13.9, 1], [12.3, 2, 1], [20.2, -7.5, 1], [35.4, -8.7, 0]], frames: { N: { wall: 1 }, K: { wall: 2 }, B: { wall: 3 } }, storeys: { 1: [[17.85, 'blind']], 2: [[12.36, 'blind']], 3: [[3, 'blind'], [12, 'flats', { rail: 'wall', cloth: false }], [15.25, 'blind']] },
  plain: [['N', 0, null, -0.8, G0, 0, WALL], ['K', 0, null, -0.8, G0, 0, 0xcac3b6], ['B', 0, null, -0.8, G0, 0, SHADE, 0.3]],
  panes: [
    ['N', 0.15, 2, 0.45, 2.8, 0.05, BIG, CLOTHES, 1], ['N', 2.8, 7.1, 0.1, 2.8, 0.05, BIG, CLOTHES, 3], ['N', 8.5, 11.2, 0.1, 2.75, 0.05, BIG, CLOTHES, 1], ['N', 12.8, 16.1, 0, 2.7, 0.05, DOOR], ['K', 9.3, 12.2, 0.45, 2.9, 0.05, BIG, CLOTHES, 1], ['B', 3, 6, 0.4, 2.8, 0.05, BIG, SMALL, 2], ['B', 9, 10.4, 0, 2.6, 0.05, DOOR],
    ...up(7, (k) => (k % 3 === 1 ? [['N', 8.2, 10.4, y(k) + 0.1, y(k) + 2.4, 0.06, BIG, OFFICE, 2, k + 1]] : k % 3 === 0 ? [['K', 8.2, 11.6, y(k) + 0.1, y(k) + 2.4, 0.06, BIG, OFFICE, 2, k + 1]] : [])),
  ],
  boxes: [
    ['N', 0, 17.85, -0.8, 0.12, 0, 0.1, SHADE], ['K', 3.4, 12.36, -0.8, 0.4, 0, 0.1, SHADE], ['N', 2.1, 2.7, -0.4, 3, 0, 0.18, W], ['N', 7.2, 8.4, -0.4, 5, 0, 0.18, W], ['N', 11.4, 12.7, -0.4, 5, 0, 0.12, W], ['N', 16.2, 17.2, -0.4, 5, 0, 0.35, W],
    ['N', 7.5, 11.4, 2.95, 3.8, 0, 1, W], ['N', 12, 16.6, 3.35, 4.2, 0, 1.2, W],
    // the balconies: round the corner on every other storey, boxes with slots between
    ...odd.flatMap((k) => [['N', -1.35, 6.6, y(k) - 0.25, y(k) + 0.6, 0, 1.4, W], ['K', 3.2, 13.7, y(k) - 0.25, y(k) + 0.6, 0, 1.4, W], ['N', 0.4, 0.95, y(k) + 0.6, y(k) + 1.25, 1.1, 1.42, W], ['K', 9.2, 9.75, y(k) + 0.6, y(k) + 1.25, 1.1, 1.42, W]]),
    ...even.flatMap((k) => [['N', 3.9, 6.7, y(k) - 0.25, y(k) + 1.15, 0, 1.45, W], ['K', 4.4, 7.6, y(k) - 0.25, y(k) + 1.15, 0, 1.5, W], ['K', 7.6, 12.9, y(k) - 0.25, y(k) + 0.5, 0, 1.1, W], ['N', -1, 1.6, y(k) - 0.25, y(k) + 0.5, 0, 1, W]]),
    ...up(7, (k) => [['N', 7.4, 13.3, y(k) - 0.25, y(k) + 0.45, 0, 1.55, W], ['N', 7.4, 7.6, y(k) + 0.45, y(k) + 1.2, 1.2, 1.55, W], ['N', 13.1, 13.3, y(k) + 0.45, y(k) + 1.2, 1.2, 1.55, W], ['N', 13.6, 16.5, y(k) - 0.25, y(k) + 1.2, 0, 1.3, W], ['N', 17.1, 17.85, y(k) - 0.2, y(k) + 0.1, 0, 0.6, W]]), ['N', 0, 17.85, 26, 26.5, -0.3, 0.8, W], ['K', 0, 12.36, 26, 26.5, -0.3, 0.8, W],
  ],
  sweeps: [{ path: [['K', 1.6], ['K'], ['N', 7.3]], col: W, profile: [[0, 3.05], [1, 3.05], [1, 4.05], [0, 4.07]] }, { path: [['K', 1.8], ['K'], ['N', 7.1]], col: 0x3a3a3b, profile: [[0, 4.07], [0.62, 4.07], [0.62, 5.0], [0, 5.02]] }],
  rails: [...odd.flatMap((k) => [['N', 0.95, 6.6, y(k) + 0.6, 0.65, 1.36, 'glass', 0xd3d9d6], ['K', 3.2, 9.2, y(k) + 0.6, 0.65, 1.36, 'glass', 0xd3d9d6], ['K', 9.75, 13.7, y(k) + 0.6, 0.65, 1.36, 'glass', 0xd3d9d6]]), ...even.flatMap((k) => [['K', 7.6, 12.9, y(k) + 0.5, 0.65, 1.06, 'glass', 0xd3d9d6]]), ...up(7, (k) => [['N', 7.6, 13.1, y(k) + 0.45, 0.7, 1.5, 'glass', 0xd3d9d6]])],
  boards: [
    ['K', 4.6, 8.4, 3.12, 3.98, 1.02, 'timberland', 0.8], ['N', 1.6, 5.4, 3.12, 3.98, 1.02, 'timberland', 0.8], ['K', 3.8, 8.6, 0.1, 2.9, 0.08, 'boot', 0.2],
    ...[[2, 4.5, 'wood'], [4.55, 7.1, 'trees'], [7.15, 9.8, 'lake'], [9.85, 12.4, 'hills']].map(([a, z, n]) => ['K', a, z, 4.12, 4.95, 0.64, n, 0.1]), ['N', 0.3, 3.6, 4.12, 4.95, 0.64, 'bridge', 0.1], ['N', 3.65, 7, 4.12, 4.95, 0.64, 'boots', 0.1],
    ['N', 12.1, 16.5, 3.42, 4.13, 1.22, 'relief', 0], ...even.flatMap((k) => [['N', 3.95, 6.65, y(k) - 0.15, y(k) + 1.1, 1.47, 'teeth', 0], ['K', 4.45, 7.55, y(k) - 0.15, y(k) + 1.1, 1.52, 'teeth', 0]]), ...up(7, (k) => [['N', 13.75, 16.35, y(k) + 0.05, y(k) + 1.08, 1.32, k > 2 ? 'teeth' : 'frame', 0]]),
    ...up(7, (k) => [['N', 0.4, 6.8, y(k) + 0.05, y(k) + 2.4, 0.04, k % 2 ? 'rowA' : 'rowB', k % 3 === 0 ? 0.1 : 0], ['N', 7.8, 13, y(k) + 0.05, y(k) + 2.4, 0.04, 'rowB', 0], ['N', 13.9, 16.2, y(k) + 0.9, y(k) + 2.4, 0.04, 'one', 0], ['K', 4, 12, y(k) + 0.05, y(k) + 2.4, 0.04, k % 2 ? 'rowB' : 'rowA', k % 3 === 2 ? 0.1 : 0]]),
  ],
  pictures: {
    timberland: [420, 95, timber('#aaa79e')], teeth: [130, 60, teeth(3)], rowA: row(5, '#d3d0c8', '#4e6468', '#b9b2a4', 6), rowB: row(9, '#d3d0c8', '#46595e', '#8f8a80', 6), one: [60, 40, (g, w, h) => { ground(g, w, h, '#4a5d61'), (g.fillStyle = '#d3d0c8'), g.fillRect(28, 0, 4, h); }],
    frame: [130, 54, (g, w, h) => { ground(g, w, h, '#e9e7e0'), (g.fillStyle = '#8fa9a8'), g.fillRect(9, 9, w - 18, h - 18), (g.fillStyle = 'rgba(255,255,255,.35)'), g.fillRect(20, 9, 26, h - 18); }],
    relief: [430, 70, (g, w, h) => { ground(g, w, h, '#e4e1d9'); for (const [a, z] of [[14, 172], [196, 256], [276, 336], [356, 416]]) (g.fillStyle = '#8d897f'), g.fillRect(a, 14, z - a, 42), (g.fillStyle = '#c4c0b5'), g.fillRect(a + 9, 24, z - a - 9, 32); }],
    boot: [420, 245, (g, w, h) => {
      ground(g, w, h, '#17181a'), says(g, 'THE ORIGINAL', w / 2, h * 0.24, w * 0.62, 'tight', 44, '#c9c7bd'), says(g, 'YELLOW BOOT', w / 2, h * 0.42, w * 0.62, 'tight', 44, '#c9c7bd');
      (g.fillStyle = '#8f6330'), g.beginPath(), g.moveTo(180, 134), g.lineTo(232, 134), g.lineTo(236, 176), g.quadraticCurveTo(290, 184, 292, 208), g.lineTo(180, 208), g.fill(), (g.fillStyle = '#4a321a'), g.fillRect(178, 207, 116, 9);
    }],
    wood: [200, 66, scene(0)], trees: [200, 66, scene(1)], lake: [200, 66, scene(2)], hills: [200, 66, scene(3)], bridge: [240, 60, scene(4)], boots: [240, 60, scene(5)],
  },
  street: [['orange', 'N', 1.8, 4.2, 1], ['orange', 'N', 6.6, 4.2, 1.1], ['orange', 'N', 11.4, 4.2, 0.7], ['bush', 'K', 3.4, 4, 1.1]],
  glows: [['K', 10.8, 1.3, 3, 2.4, 2.1, 1.7], ['N', 4.6, 1.4, 3.2, 2.4, 2.1, 1.7], ['N', 9.8, 1.3, 3, 2.2, 2, 1.6]],
};

// ---- Ηπειρωτική Εστία over Goody's
const E0 = 6.3, IRONY = 0x34312e, MARBLE = 0x51392f;
const estia = {
  name: 'nikis-kallari estia', at: AT, seed: 14845, levels: 8, gf: E0, fh: FH, back: 0, first: 9, paint: 0x6d655c,
  ring: [[25.6, 13.9, 0], [35.9, 1.1, 0], [48, 10.4, 0], [36.7, 23.5, 1]], frames: { N: { wall: 3 } }, storeys: { 3: [[12.8, 'blind'], [14.68, 'blind', { tint: 0xb5b1a8 }]] },
  plain: [['N', 0, 3.3, -0.8, E0, 0, 0xcdc8bc], ['N', 3.3, 12.9, -0.8, E0, 0, IRONY], ['N', 12.9, null, -0.8, E0, 0, 0x8d8a83]],
  panes: [
    ['N', 0.4, 1.6, 0, 2.6, 0.05, DOOR], ['N', 0.4, 2.8, 3.85, 5, 0.05, BIG, OFFICE, 2], ['N', 3.6, 6, 0.1, 2.7, 0.05, BIG, CAFE, 1], ['N', 6.8, 9.2, 0, 2.7, 0.05, BIG, CAFE, 2], ['N', 10, 12.6, 0.1, 2.7, 0.05, BIG, CAFE, 1],
    ['N', 3.6, 6, 4.2, 5.5, 0.05, BIG, CAFE, 1], ['N', 6.8, 9.2, 4.2, 5.5, 0.05, BIG, CAFE, 1], ['N', 10, 12.6, 4.2, 5.5, 0.05, BIG, CAFE, 1], ...up(7, (k) => [['N', 13.1, 14.4, E0 + 0.8 + FH * k, E0 + 2.2 + FH * k, 0.05, BIG, OFFICE, 1, k + 1]]),
  ],
  boxes: [
    ['N', 1.75, 3.3, -0.4, 2.95, 0, 0.12, MARBLE], ['N', 0, 0.35, -0.4, 2.95, 0, 0.12, MARBLE], ['N', 0, 3.4, 2.95, 3.35, 0, 0.8, 0x94695c], ['N', 6.05, 6.75, -0.4, 2.8, 0, 0.15, 0x9d978b], ['N', 9.25, 9.95, -0.4, 2.8, 0, 0.15, 0x9d978b], ['N', 6.05, 6.75, 4.1, 5.6, 0, 0.12, 0x8a857a], ['N', 9.25, 9.95, 4.1, 5.6, 0, 0.12, 0x8a857a],
    ['N', 3.3, 12.9, 3.15, 4.1, 0, 0.35, 0x36383a], ['N', 0, 14.5, 6, 6.15, 0, 2, 0xc3bfb4], ['N', 0, 14.5, 6.0, 7.1, 1.85, 2.05, 0xe2dccd], ['N', 2.8, 3.5, 4.3, 5.7, 0.2, 0.9, 0x6a5442], ['N', 13, 13.6, 4.3, 5.7, 0.2, 0.9, 0x6a5442],
    ...up(6, (k) => [['N', 0, 12.8, E0 - 0.25 + FH * (k + 1), E0 + 0.35 + FH * (k + 1), 0, 1.8, 0xe4e0d4]]), ...up(7, (k) => [['N', 12.8, 14.6, E0 - 0.2 + FH * k, E0 + 0.1 + FH * k, 0, 0.8, 0xdedacf]]), ['N', 0, 14.6, 27.1, 27.6, 0, 1.6, 0xe4e0d4], ['N', 4.9, 4.95, 7.1, 9, 1.95, 2, 0xd8d8d4],
  ],
  rails: [['N', 0, 12.8, 7.1, 0.5, 1.95, 'bars', 0xe8e6e0], ...up(6, (k) => [['N', 0, 12.8, E0 + 0.35 + FH * (k + 1), 0.6, 1.74, 'bars', 0xe8e6e0]]), ...up(7, (k) => [['N', 12.8, 14.6, E0 + 0.1 + FH * k, 0.9, 0.76, 'glass', 0x8fa6a8]])],
  cloths: [['N', 3.3, 12.9, 3.15, 1, 0.4, 0x2a2b2c], ['N', 1, 7, E0 + FH * 3 - 0.3, 1.8, 0.8, 0xc9c0ad], ['N', 6.5, 12.6, E0 + FH * 5 - 0.3, 1.8, 0.8, 0xb9ad98]],
  boards: [
    ['N', 0.9, 11.2, 6.25, 6.95, 2.07, 'estia', 0], ['N', 3.4, 12.8, 3.2, 4.05, 0.37, 'goodys', 0.7], ['N', 6.12, 6.68, 1.5, 2, 0.17, 'small', 0.3], ['N', 9.32, 9.88, 1.5, 2, 0.17, 'small', 0.3], ['N', 4.95, 5.95, 8.25, 8.95, 1.97, 'flag', 0],
    ...up(7, (k) => [['N', 0.2, 12.7, E0 + 0.1 + FH * k, E0 + 2.5 + FH * k, 0.04, k % 2 ? 'rowA' : 'rowB', k % 3 === 1 ? 0.1 : 0]]),
  ],
  pictures: {
    rowA: row(15, '#5b544c', '#262b2e', '#8d867a', 11), rowB: row(29, '#5b544c', '#262b2e', '#a39a8b', 11),
    // letters of an old hand, epsilon and sigma round and omega small, as they stand on the canopy
    estia: [820, 56, (g, w, h) => { ground(g, w, h, '#e2dccd'), says(g, 'ΗΠЄΙΡωΤΙΚΗ', w * 0.31, h * 0.54, w * 0.6, 'didot', 52, '#8d7f68'), says(g, 'ЄCΤΙΑ', w * 0.83, h * 0.54, w * 0.3, 'didot', 52, '#8d7f68'); }],
    goodys: [820, 74, (g, w, h) => { ground(g, w, h, '#322f2d'), says(g, "GOODY'S", w / 2, h * 0.52, 190, 'fat', 56, '#e23b2c'); for (const x of [0.2, 0.8]) says(g, 'BURGER HOUSE', w * x, h * 0.54, 180, 'plain', 27, '#f2f0ea'), says(g, '★', w * x - 104, h * 0.54, 24, 'plain', 24, '#e23b2c'), says(g, '★', w * x + 104, h * 0.54, 24, 'plain', 24, '#e23b2c'); }],
    small: plate(70, 62, '#a49e92', [["GOODY'S", 0.4, 'fat', 15, '#d2382a'], ['BURGER HOUSE', 0.72, 'plain', 8, '#4a4640']]),
    flag: [90, 62, (g, w, h) => { ground(g, w, h, '#f0f2f4'), (g.fillStyle = '#2a5ea8'); for (let k = 0; k < 9; k += 2) g.fillRect(0, (h * k) / 9, w, h / 9); g.fillRect(0, 0, 35, (h * 5) / 9), (g.fillStyle = '#f0f2f4'), g.fillRect(14, 0, 7, (h * 5) / 9), g.fillRect(0, 14, 35, 7); }],
  },
  street: [['orange', 'N', 3.6, 4.4, 0.7], ['orange', 'N', 13.2, 4.4, 0.8]],
  glows: [['N', 4.8, 1.4, 3, 2.4, 1.8, 1.1], ['N', 8, 1.4, 3, 2.4, 1.8, 1.1], ['N', 11.3, 1.4, 3, 2.4, 1.8, 1.1]],
};

// ---- across the little garden: Mikel in the point of the white house, Levante further on
const P0 = 5.9, PH = 2.85, YELLOWISH = 0xddd6c2, TAUPE = 0x7d7466;
const mikel = {
  name: 'nikis-kallari mikel', at: AT, seed: 14818, levels: 8, gf: P0, fh: PH, back: 0, first: 9, paint: 0xe4e2db,
  ring: [[-8.9, -29, 1], [-5.7, -32.5, 2], [-6.6, -33.4, 1], [7.9, -49.3, 0], [16.8, -40.7, 2], [13.4, -37.1, 2], [13.5, -35, 2], [15.8, -34.5, 2], [19, -34.8, 2], [19.3, -35.8, 2], [23.7, -35.8, 0], [24.6, -24.6, 1], [-1.9, -22.5, 1]],
  frames: { S: { wall: 11 }, T: { wall: 12 }, X: { wall: 0 }, V: { wall: 2 } },
  storeys: { 11: [[2.7, 'blind'], [22, 'blind', { tint: YELLOWISH }], [26.58, 'blind', { tint: 0x9c8a78 }]], 12: [[5.6, 'blind', { tint: YELLOWISH }], [9.55, 'blind']], 0: [[4.74, 'blind', { tint: YELLOWISH }]], 2: [[1, 'blind'], [20.5, 'flats', { rail: 'wall', cloth: false }], [21.52, 'blind']] },
  plain: [['S', 0, null, -0.8, P0, 0, 0x55504a], ['T', 0, null, -0.8, P0, 0, 0x3a3734], ['X', 0, null, -0.8, P0, 0, 0x3a3734], ['V', 0, null, -0.8, P0, 0, 0x8d887d, 0.3]],
  panes: [
    ...[[0.4, 2.8], [3.2, 5.6], [6.2, 9]].map(([a, z]) => ['T', a, z, 0.1, 3, 0.05, BIG, CAFE, 2]), ...[[0.4, 3.6], [4.2, 7.6], [8.2, 11.4], [12, 15.4]].map(([a, z]) => ['S', a, z, 0.1, 3, 0.05, BIG, CAFE, 2]), ['S', 16.6, 18.9, 0.1, 2.9, 0.05, BIG, CAFE, 2], ['S', 19.3, 21.8, 0.1, 2.9, 0.05, BIG, CAFE, 2], ['S', 22.8, 25.8, 0.1, 2.8, 0.05, BIG, SMALL, 2], ['V', 3, 8, 0.2, 2.8, 0.05, BIG, SMALL, 3], ['V', 11, 16, 0.2, 2.8, 0.05, BIG, SMALL, 3],
    ...up(7, (k) => [['S', 0.4, 2.4, P0 + 0.4 + PH * k, P0 + 2.1 + PH * k, 0.05, BIG, OFFICE, 2, k + 1]]),
  ],
  boxes: [
    ['T', -0.2, 9.8, 3.55, 4.55, 0, 0.6, TAUPE], ['S', -0.4, 15.8, 3.55, 4.55, 0, 0.6, 0x6a665e], ['X', 0, 4.74, 3.55, 4.55, 0, 0.6, TAUPE], ['S', 16.4, 22.2, 3.3, 4.5, 0, 0.6, 0x3b2a20], ['T', 0, 9.55, 4.55, P0, 0, 0.05, YELLOWISH], ['S', 0, 22, 4.55, P0, 0, 0.05, YELLOWISH],
    ...up(7, (k) => [['T', -0.3, 5.6, P0 - 0.2 + PH * k, P0 + 0.25 + PH * k, 0, 1.4, W], ['S', 2.7, 22, P0 - 0.2 + PH * k, P0 + 0.25 + PH * k, 0, 1.4, W], ['S', 22.4, 26.2, P0 - 0.2 + PH * k, P0 + PH * k, 0, 1, 0xa08c78]]), ['S', 0, 22, 25.7, 26.2, -0.3, 1.4, W], ['T', 0, 9.55, 25.7, 26.2, -0.3, 0.6, W],
    // white posts from balcony to balcony, all the way up
    ...[2.7, 7.5, 12.3, 17.1, 21.9].map((u) => ['S', u, u + 0.1, P0, 25.7, 1.3, 1.4, 0xeeede8]), ...[-0.2, 2.6, 5.5].map((u) => ['T', u, u + 0.1, P0, 25.7, 1.3, 1.4, 0xeeede8]),
  ],
  rails: up(7, (k) => [['T', -0.3, 5.6, P0 + 0.25 + PH * k, 0.75, 1.35, 'glass', 0xb4c9c2], ['S', 2.7, 22, P0 + 0.25 + PH * k, 0.75, 1.35, 'glass', 0xb4c9c2], ['S', 22.4, 26.2, P0 + PH * k, 0.95, 0.96, 'ornate', 0x4a3d34]]),
  cloths: [['T', 0, 9.4, 3.55, 2.6, 0.75, 0xcfc8b6], ['S', 0.2, 7.8, 3.55, 2.6, 0.75, 0x4b4740], ['S', 8, 15.7, 3.55, 2.6, 0.75, 0x4b4740], ['S', 16.4, 23, 3.3, 2.2, 0.6, 0xe6e2d8], ...[[1, 3, 8], [2, 8, 16], [4, 13, 21], [5, 3, 11]].map(([k, a, z]) => ['S', a, z, P0 + PH * (k + 1) - 0.25, 1.4, 0.6, 0xd6cbb4])],
  boards: [
    ['T', 0.4, 4.4, 3.62, 4.48, 0.62, 'mikel', 0.2], ['T', 5, 9, 3.62, 4.48, 0.62, 'chalk', 0], ['S', 0.5, 4.5, 3.62, 4.48, 0.62, 'chalk', 0], ['S', 8, 12, 3.62, 4.48, 0.62, 'mikel', 0.2], ['S', 17, 21.6, 3.42, 4.4, 0.62, 'levante', 0.5], ['T', 3.6, 5.2, 2.55, 2.8, 0.09, 'neon', 1.6],
    ...[[0.4, 5], [5.8, 9.2]].map(([a, z]) => ['T', a, z, 4.75, 5.6, 0.07, 'slits', 0]), ...[[3, 8], [8.5, 13.5], [14.5, 20.5]].map(([a, z]) => ['S', a, z, 4.75, 5.6, 0.07, 'slits', 0]),
    ...up(7, (k) => [['T', 0.2, 5.3, P0 + 0.05 + PH * k, P0 + 2.3 + PH * k, 0.04, 'rowS', k % 3 === 0 ? 0.1 : 0], ['S', 3, 21.8, P0 + 0.05 + PH * k, P0 + 2.3 + PH * k, 0.04, k % 2 ? 'rowA' : 'rowB', k % 3 === 1 ? 0.1 : 0], ['S', 22.7, 26, P0 + 0.05 + PH * k, P0 + 2.3 + PH * k, 0.04, 'old', 0]]),
  ],
  pictures: {
    rowA: row(35, '#d5cdb8', '#4a5458', '#b7ab94', 15), rowB: row(51, '#d5cdb8', '#4a5458', '#8d7f69', 15), rowS: row(63, '#d5cdb8', '#4a5458', '#c4c0b4', 4), old: row(71, '#8f7d6c', '#33302d', '#5b4a3c', 3),
    mikel: [400, 86, (g, w, h) => { ground(g, w, h, '#7d7466'), says(g, 'mikel coffee', w * 0.4, h * 0.5, 250, 'comic', 42, '#ece8dc'), (g.strokeStyle = '#d8d2c4'), (g.lineWidth = 2.5), g.beginPath(), g.moveTo(300, 60), g.quadraticCurveTo(330, 20, 350, 56), g.moveTo(364, 30), g.arc(356, 30, 8, 0, 7), g.stroke(); }],
    chalk: [400, 86, (g, w, h) => { ground(g, w, h, '#736b5f'), (g.strokeStyle = '#cfc9bb'), (g.lineWidth = 2.5); const r = dice(21); for (let k = 0; k < 9; k++) { const x = 20 + k * 42, q = 24 + 30 * r(); g.beginPath(), k % 3 ? (g.moveTo(x, q), g.quadraticCurveTo(x + 14, q - 24 * r(), x + 28, q + 8)) : g.arc(x + 12, q, 9, 0, 7), g.stroke(); } }],
    levante: [460, 98, (g, w, h) => { ground(g, w, h, '#3b2a20'), says(g, 'Levante', w * 0.58, h * 0.46, 280, 'brush', 70, '#e8c48a'), (g.strokeStyle = '#e8c48a'), (g.lineWidth = 5), g.beginPath(); for (let k = 0; k < 4; k++) g.moveTo(86 + k * 5, 74), g.quadraticCurveTo(52 + k * 12, 46, 66 + k * 14, 18); g.stroke(); }],
    slits: [220, 38, (g, w, h) => { ground(g, w, h, '#ddd6c2'), (g.fillStyle = '#6e7270'); for (let k = 0; k < 4; k++) g.fillRect(8 + k * 54, 6, 42, h - 12); (g.fillStyle = '#eeece4'); for (let x = 12; x < w; x += 9) g.fillRect(x, 6, 2, h - 12); }],
    neon: plate(160, 25, '#160606', [['MIKEL', 0.54, 'tech', 20, '#ff3a2c']]),
  },
  street: [['palm', 'T', 11.4, 7, 0.7], ['palm', 'S', 4.4, 6.6, 0.6], ['bush', 'S', 1, 5.6, 0.9], ['fan', 'S', 3, 6.2, 0.8], ['bush', 'S', 7, 6.4, 0.7], ['mulberry', 'S', 12, 7, 1.2]],
  glows: [['T', 4, 1.8, 3.4, 2.6, 1.7, 0.9], ['S', 4, 1.8, 3.4, 2.6, 1.7, 0.9], ['S', 11, 1.8, 3.4, 2.6, 1.7, 0.9], ['S', 19.4, 1.6, 3.4, 2.6, 1.7, 0.8]],
};

export const PORTRAITS = { '23_28': { 22611: corner }, '23_29': { 14845: estia }, '22_28': { 14818: mikel } };
