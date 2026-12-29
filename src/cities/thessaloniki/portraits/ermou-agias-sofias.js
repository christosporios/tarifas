// Ερμού and Αγίας Σοφίας, measured on panoramas of 23 May 2026, a Saturday, and 11 August 2026, a Tuesday (mapillary 1529863378643531, 797193046660862, 1880474953339134, 1897024650947292, 1536713968131440, 1540743083984093, 2143499406209641, 2179065099313259, 3558104621019523).
// The scaffold round the mansion in May is left out: it goes when the work is done.
import { BAKERY, BIG, CAFE, CLOTHES, OFFICE, SMALL, entrance, ground, plate, says } from './draw.js';

const AT = [443, -104], up = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat();
/** Courses of smooth stone with a joint between them. */
const courses = (f, a, z, top, o, col, high = 0.62) => up(Math.round(top / high), (k) => [[f, a, z, k ? k * high + 0.05 : -0.8, (k + 1) * high, 0, o, col]]);
/** A row of small stone posts under a rail, with what is seen between them. */
const posts = (n, stone, gap) => [512, 44, (g, w, h) => { ground(g, w, h, gap), (g.fillStyle = stone), g.fillRect(0, 0, w, 8), g.fillRect(0, h - 7, w, 7); for (let k = 0; k < n; k++) { const x = (w * (k + 0.5)) / n; g.fillRect(x - 4, 0, 8, h), g.beginPath(), g.ellipse(x, h * 0.62, 7, 10, 0, 0, 7), g.fill(); } for (const x of [0, 0.31, 0.655, 0.96]) g.fillRect(w * x, 0, w * 0.04, h); }];

// ---- the yellow mansion with the loggia
const YEL = 0xe6dba6, TRIM = 0xdcd8c8, IRON = 0x26282b, TILE = 0x6b4430;
const EW = [1.4, 4.6, 12.7, 15.3, 17.7], THREE = [7.2, 8.7, 10.2], SW = [1.2, 3.7, 6.3], QW = [1.2, 5];
/** Windows of one floor: tall, two leaves, in a frame of plaster, with grey blinds folded back. */
const tall = (f, us, y0, y1, storey, wide = 1.15) => ({
  panes: us.map((u) => [f, u - wide / 2, u + wide / 2, y0, y1, 0.05, BIG, OFFICE, 2, storey]),
  boxes: us.flatMap((u) => [[f, u - wide / 2 - 0.2, u - wide / 2, y0 - 0.1, y1 + 0.15, 0, 0.11, TRIM], [f, u + wide / 2, u + wide / 2 + 0.2, y0 - 0.1, y1 + 0.15, 0, 0.11, TRIM], [f, u - wide / 2 - 0.2, u + wide / 2 + 0.2, y1, y1 + 0.2, 0, 0.14, TRIM], [f, u - wide / 2, u + wide / 2, y1 - 0.62, y1 - 0.54, 0.05, 0.1, 0xe9e7e0]]),
});
const F1 = [6.75, 8.85], F2 = [9.4, 11.95];
const rows = [tall('E', EW, ...F1, 1), tall('E', THREE, ...F1, 1, 1), tall('S', SW, ...F1, 1), tall('Q', QW, ...F1, 1), tall('E', EW, ...F2, 2), tall('E', THREE, ...F2, 2, 1), tall('S', SW, ...F2, 2), tall('Q', QW, ...F2, 2)];
const GATES = { E: [[0.9, 3.3], [4.2, 6.6], [7.5, 9.9], [10.8, 13.2], [14.1, 16.4]], S: [[0.6, 2.7], [3.3, 5.3], [5.9, 7.9]], Q: [[0.7, 3.2], [4.2, 6.9]] };
const door = entrance('E', 17, 18.8, 3.6, { wood: 0x3b2c22, glass: 0.2, light: 0.7, jamb: TRIM });
const mansion = {
  name: 'ermou-agias-sofias mansion', street: [['plane', 'E', 5.5, 6.5, 0.7], ['bush', 'E', 11, 6.5, 1], ['plane', 'E', 18.5, 6.5, 0.7]], at: AT, seed: 21699, levels: 3, gf: 5.9, fh: 3.4, back: 0, first: 9, paint: YEL, worn: 0.2,
  ring: [[-16.4, -40.4, 2], [-13.1, -45.2, 2], [-8.9, -42.6, 2], [-7.4, -44.3, 0], [1.1, -39.1, 1], [-10, -23.6, 1], [-13.1, -23, 1], [-20, -27.7, 1], [-26.7, -31.9, 0], [-19.8, -42.3, 2]],
  frames: { E: { wall: 4 }, S: { wall: 6 }, Q: { wall: 7 } }, storeys: { 4: [[19.06, 'blind']], 5: [[3.16, 'blind']], 6: [[8.35, 'blind']], 7: [[7.91, 'blind']] },
  plain: [['E', 0, null, -0.8, 5.9, 0, 0xd9d2b8], ['S', 0, null, -0.8, 5.9, 0, 0xd9d2b8], ['Q', 0, null, -0.8, 5.9, 0, 0xd9d2b8]],
  // the corner is round
  rounds: [
    ['E', 0, -2.2, 2.2, -0.8, 5.9, 0xd9d2b8, -90, 0, null], ['E', 0, -2.2, 2.2, 5.9, 12.7, YEL, -90, 0, null], ['E', 0, -2.2, 2.26, 0.1, 3.4, 0, -68, -22, BIG, 2, CLOTHES, 0], ['E', 0, -2.2, 2.26, ...F1, 0, -63, -27, BIG, 2, OFFICE, 1], ['E', 0, -2.2, 2.26, ...F2, 0, -63, -27, BIG, 2, OFFICE, 2],
    ['E', 0, -2.2, 2.65, 5.55, 5.9, TRIM, -90, 0], ['E', 0, -2.2, 2.75, 12.6, 12.85, TRIM, -90, 0], ['E', 0, -2.2, 2.35, 12.85, 13.6, 0xe6e2d3, -90, 0], ['E', 0, -2.2, 3.1, 9.1, 9.28, 0xcfc9b4, -84, -6], ['E', 0, -2.2, 3.08, 9.28, 9.34, IRON, -84, -6], ['E', 0, -2.2, 3.08, 10.2, 10.27, IRON, -84, -6],
  ],
  panes: [...rows.flatMap((r) => r.panes), ...door.panes, ...Object.entries(GATES).flatMap(([f, all]) => all.flatMap(([a, z], k) => [[f, a, z, 0.1, 3.4, 0.05, BIG, k % 3 === 1 ? CAFE : CLOTHES, 2], [f, a, z, 3.75, 5.1, 0.05, BIG, OFFICE, 3]]))],
  boxes: [
    ...rows.flatMap((r) => r.boxes), ...door.boxes,
    ...Object.entries(GATES).flatMap(([f, all]) => { const len = { E: 19.06, S: 8.35, Q: 7.91 }[f], ends = [0, ...all.flat(), f === 'E' ? 17 : len]; return up(ends.length / 2, (k) => courses(f, ends[2 * k], ends[2 * k + 1], 5.4, 0.18, 0xe0dac2)).concat(all.flatMap(([a, z]) => [[f, a, z, 3.4, 3.75, 0, 0.14, 0x2e2b29], [f, a, z, 5.1, 5.4, 0, 0.18, 0xe0dac2]])); }),
    ...[['E', 19.06], ['S', 8.35], ['Q', 7.91]].flatMap(([f, l]) => [[f, 0, l, 5.55, 5.9, 0, 0.45, TRIM], [f, 0, l, 9, 9.12, 0, 0.1, TRIM], [f, 0, l, 12.6, 12.85, 0, 0.55, TRIM], [f, 0, l, 12.85, 13, -0.2, 0.15, 0xe6e2d3], [f, 0, l, 13.45, 13.6, -0.2, 0.15, 0xe6e2d3]]),
    ...EW.map((u) => ['E', u - 0.95, u + 0.95, 9.12, 9.3, 0, 0.85, 0xcfc9b4]), ['E', 6.2, 11.2, 9.12, 9.3, 0, 0.85, 0xcfc9b4], ...SW.map((u) => ['S', u - 0.95, u + 0.95, 9.12, 9.3, 0, 0.85, 0xcfc9b4]), ...QW.map((u) => ['Q', u - 0.95, u + 0.95, 9.12, 9.3, 0, 0.85, 0xcfc9b4]),
    // the towers with their loggias, one towards each street
    ['E', 5.6, 6.3, 5.9, 12.6, 0, 0.1, YEL], ['E', 11.1, 11.8, 5.9, 12.6, 0, 0.1, YEL], ['E', 5.6, 11.8, 12.7, 16.7, -4.5, 0.12, YEL], ['E', 5.4, 12, 13.3, 13.5, 0, 0.4, TRIM], ['E', 4.6, 12.8, 16.7, 16.9, -5.4, 1, TILE],
    ['Q', 2.6, 7.6, 12.7, 16.7, -4.5, 0.12, YEL], ['Q', 1.7, 7.9, 16.7, 16.9, -5.4, 1, TILE],
  ],
  sweeps: [{ path: [['E', 4.6], ['E', 12.8]], profile: [[1, 16.9], [-2.2, 17.6], [-5.4, 16.9]], col: TILE }, { path: [['Q', 1.7], ['Q', 7.9]], profile: [[1, 16.9], [-2.2, 17.6], [-5.4, 16.9]], col: TILE }],
  rails: [...EW.map((u) => ['E', u - 0.93, u + 0.93, 9.3, 0.95, 0.83, 'ornate', IRON]), ['E', 6.2, 11.2, 9.3, 0.95, 0.83, 'ornate', IRON], ...SW.map((u) => ['S', u - 0.93, u + 0.93, 9.3, 0.95, 0.83, 'ornate', IRON]), ...QW.map((u) => ['Q', u - 0.93, u + 0.93, 9.3, 0.95, 0.83, 'ornate', IRON])],
  boards: [['E', 6.4, 11, 13.6, 16.3, 0.15, 'loggia'], ['Q', 2.8, 7.4, 13.6, 16.3, 0.15, 'loggia'], ['E', 0, 9.5, 12.95, 13.5, 0.05, 'parapet'], ['E', 9.5, 19.06, 12.95, 13.5, 0.05, 'parapet'], ['S', 0, 8.35, 12.95, 13.5, 0.05, 'parapet'], ['Q', 0, 7.91, 12.95, 13.5, 0.05, 'parapet']],
  pictures: {
    loggia: [276, 162, (g, w, h) => { ground(g, w, h, '#e6dba6'); for (const x of [0.18, 0.5, 0.82]) { const at = (r, y, col) => { (g.fillStyle = col), g.beginPath(), g.arc(w * x, h * 0.36, r, Math.PI, 0), g.lineTo(w * x + r, y), g.lineTo(w * x - r, y), g.fill(); }; at(40, h, '#dcd6c0'), at(32, h, '#4d4438'), (g.fillStyle = '#d9d6cc'), g.fillRect(w * x - 21, h * 0.42, 42, h * 0.58), (g.fillStyle = '#5a6266'), g.fillRect(w * x - 16, h * 0.46, 14, h * 0.5), g.fillRect(w * x + 2, h * 0.46, 14, h * 0.5); } (g.fillStyle = '#dcd6c0'), g.fillRect(0, h - 9, w, 9); }],
    parapet: [512, 30, (g, w, h) => { ground(g, w, h, '#a89f7c'), (g.strokeStyle = '#ece8da'), (g.lineWidth = 4); for (let x = -20; x < w; x += 22) g.beginPath(), g.arc(x + 11, h / 2, 11, 0, 7), g.stroke(); }],
  },
  glows: [['E', 2, 1.2, 3, 2.2, 1.8, 1.3], ['E', 8.7, 1.2, 3, 2.2, 1.8, 1.3], ['E', 15, 1.2, 3, 2.2, 1.8, 1.3], ['S', 4.4, 1.2, 3, 2.2, 1.8, 1.3]],
};

// ---- the white flats with stone posts on the balconies, and the baker
const WHITE = 0xdcdad4;
const spitiko = {
  name: 'ermou-agias-sofias spitiko', at: AT, seed: 21701, levels: 8, gf: 6, fh: 3.1, back: 0, first: 9, paint: WHITE, worn: 0.3,
  ring: [[-7.4, -44.3, 2], [-14.7, -48.5, 2], [-4.8, -63.8, 2], [0.3, -60.2, 0], [10.6, -53.5, 1], [1.1, -39.1, 0]], frames: { E: { wall: 4 } }, storeys: { 4: [[17.25, 'blind']] },
  plain: [['E', 0, null, -0.8, 6, 0, 0xa9a59b, 0.5]],
  panes: [
    ...up(7, (k) => [1.7, 5.4, 8.1, 11.6, 14.6].map((u, n) => ['E', u - (n % 2 ? 0.6 : 0.95), u + (n % 2 ? 0.6 : 0.95), (k ? 6.15 : 6.9) + 3.1 * k, 8.4 + 3.1 * k, 0.04, BIG, (k + n) % 3 ? OFFICE : 0, n % 2 ? 1 : 2, k + 1])),
    ['E', 0.5, 3.3, 0.1, 3, 0.05, BIG, SMALL, 2], ['E', 3.9, 6.4, 0.1, 3, 0.05, BIG, CAFE, 2], ['E', 9, 11.8, 0.1, 3, 0.05, BIG, SMALL, 2], ['E', 12.7, 14.5, 0.5, 2.7, 0.1, BIG, BAKERY, 1], ['E', 14.9, 16.6, 0.1, 2.7, 0.1, BIG, BAKERY, 1],
  ],
  boxes: [
    ...up(7, (k) => [['E', 0.4, 16.9, 5.85 + 3.1 * k, 6.05 + 3.1 * k, 0, 1.35, 0xd2cfc7]]), ['E', 0, 17.25, 27.7, 27.9, -1, 1.35, 0xd2cfc7],
    ...up(6, (k) => [['E', 3.1 + (k % 3) * 3.7, 3.9 + (k % 3) * 3.7, 8 + 3.1 * k, 8.55 + 3.1 * k, 0.05, 0.38, 0xe9e8e4]]),
    ['E', 0, 0.45, -0.4, 5.4, 0, 0.2, 0xb8b2a4], ['E', 3.35, 3.85, -0.4, 5.4, 0, 0.2, 0xb8b2a4], ['E', 6.45, 6.9, -0.4, 5.4, 0, 0.2, 0xb8b2a4], ['E', 8.45, 8.95, -0.4, 5.4, 0, 0.2, 0xb8b2a4], ['E', 12, 12.5, -0.4, 5.4, 0, 0.2, 0xb8b2a4],
    ['E', 12.5, 17.25, 2.75, 3.3, 0, 0.3, 0x191817], ['E', 12.5, 12.7, -0.4, 2.8, 0, 0.25, 0x191817], ['E', 14.5, 14.9, -0.4, 2.8, 0, 0.25, 0x191817], ['E', 16.6, 17.25, -0.4, 2.8, 0, 0.25, 0x191817], ['E', 12.7, 14.5, -0.4, 0.5, 0, 0.25, 0x191817],
    ['E', 0.45, 6.45, 3, 3.7, 0, 0.3, 0x23272a], ['E', 8.95, 12, 3, 3.7, 0, 0.3, 0x3a3f42],
  ],
  boards: [...up(7, (k) => [['E', 0.4, 8.65, 6.05 + 3.1 * k, 7 + 3.1 * k, 1.33, 'posts'], ['E', 8.65, 16.9, 6.05 + 3.1 * k, 7 + 3.1 * k, 1.33, 'posts']]), ['E', 0.4, 8.65, 27.9, 28.8, 1.33, 'posts'], ['E', 8.65, 16.9, 27.9, 28.8, 1.33, 'posts'], ['E', 12.5, 17.25, 3.35, 5.75, 1, 'hearth', 0.45, 0.6], ['E', 13.4, 16.6, 2.8, 3.25, 0.32, 'small', 0.5]],
  pictures: {
    posts: posts(26, '#e4e2dc', '#77756f'),
    hearth: [500, 250, (g, w, h) => { ground(g, w, h, '#15161a'), (g.strokeStyle = '#f1efe9'), (g.lineWidth = 5), g.strokeRect(w * 0.42, h * 0.16, 74, 52), g.beginPath(), g.moveTo(w * 0.42 - 8, h * 0.16), g.lineTo(w * 0.42 + 82, h * 0.16), g.stroke(), (g.fillStyle = '#f1efe9'), g.beginPath(), g.arc(w * 0.42 + 37, h * 0.36, 15, Math.PI, 0), g.fill(), says(g, 'Spitiko', w * 0.5, h * 0.6, w * 0.6, 'brush', 84, '#f1efe9'), says(g, 'BAKERY', w * 0.5, h * 0.86, w * 0.3, 'thin', 20, '#d9b98a', 400); }],
    small: plate(320, 45, '#191817', [['Spitiko', 0.52, 'brush', 38, '#e9e4d8']]),
  },
  glows: [['E', 14.7, 1.3, 3.4, 2.6, 1.9, 1.1], ['E', 5, 1.2, 2.6, 1.6, 1.5, 1.2]],
};

// ---- grey flats of Ερμού with a wall for a railing
const grey = {
  name: 'ermou-agias-sofias grey', at: AT, seed: 21698, levels: 9, gf: 4.6, fh: 3.05, back: 0, first: 1, paint: 0xa8a196, slab: [0.25, 0xcfccc4], worn: 0.5, flats: { rail: 'wall', iron: 0xcac7bf, cloth: 0xc9bfa8, stripes: false },
  ring: [[-32.7, -62.5, 2], [-13.9, -50.2, 2], [-19.8, -42.3, 0], [-26.7, -31.9, 1], [-46.1, -45.4, 0]], frames: { S: { wall: 3 } }, storeys: { 3: [[23.63, 'flats']] },
  plain: [['S', 0, null, -0.8, 4.6, 0, 0x8d877c, 0.5]],
  panes: [['S', 0.5, 4.4, 0.1, 3, 0.05, BIG, SMALL, 3], ['S', 5, 8.8, 0.1, 3, 0.05, BIG, CLOTHES, 3], ['S', 13, 17.2, 0.1, 3, 0.05, BIG, CLOTHES, 3], ['S', 17.9, 23, 0.1, 3, 0.05, BIG, SMALL, 3]],
  boxes: [], boards: [], pictures: {},
  glows: [['S', 6, 1.2, 3, 2, 1.8, 1.4], ['S', 16, 1.2, 3, 2, 1.8, 1.4]],
};
const way = entrance('S', 9.8, 12, 3, { wood: 0x55585a, glass: 0.05, light: 0.5, jamb: 0xa49d90 });
grey.boxes.push(...way.boxes, ['S', 0, 23.63, 3.1, 4.1, 0, 0.25, 0x4a4844], ['S', 0, 0.45, -0.4, 4.1, 0, 0.2, 0x9b9488], ['S', 4.45, 4.95, -0.4, 4.1, 0, 0.2, 0x9b9488], ['S', 8.85, 9.6, -0.4, 4.1, 0, 0.2, 0x9b9488], ['S', 12.2, 12.9, -0.4, 4.1, 0, 0.2, 0x9b9488], ['S', 17.25, 17.85, -0.4, 4.1, 0, 0.2, 0x9b9488]), grey.panes.push(...way.panes);

// ---- Goody's
const CREAM = 0xeadfc4, ORANGE = 0xc9794a, FRAME = 0x5f5a58, SHUT = 0x4a4744, LACE = 0xf2efe6;
const G0 = 6.4, GH = 3.85, FLOORS = 5, SX = [2.2, 5.9, 9.1, 12.9], WX = [2.4, 7.1, 11.85, 16.6, 21.3];
const DOORS = { S: [[1.2, 3.7], [4.9, 7.3], [8.5, 10.8], [12, 14.3]], W: [[6.4, 9.9], [11.2, 14], [15.1, 18.4], [19.7, 22.6]] };
const pane = (f, u, k, door) => { const y = G0 + GH * k, a = y + (door ? 0.2 : 0.85), z = y + 2.75; return { panes: [[f, u - 0.55, u + 0.55, a, z, 0.05, BIG, OFFICE, 2, k + 1]], boxes: [
  [f, u - 0.8, u - 0.55, a - 0.1, z + 0.2, 0, 0.12, LACE], [f, u + 0.55, u + 0.8, a - 0.1, z + 0.2, 0, 0.12, LACE], [f, u - 0.9, u + 0.9, z + 0.2, z + 0.42, 0, 0.22, LACE], [f, u - 0.55, u - 0.28, a, z, 0.05, 0.2, SHUT], [f, u + 0.28, u + 0.55, a, z, 0.05, 0.2, SHUT], ...(door ? [] : [[f, u - 0.9, u + 0.9, a - 0.22, a - 0.08, 0, 0.22, LACE]])] }; };
const windows = up(FLOORS, (k) => [...SX.map((u, n) => pane('S', u, k, n === 1 || n === 2)), ...WX.map((u, n) => pane('W', u, k, n === 2))]);
/** A big square umbrella: u, o its middle. */
const shade = (f, u, o, q = 1.65) => ({ boxes: [[f, u - 0.04, u + 0.04, -0.2, 2.6, o - 0.04, o + 0.04, 0x8f8c86], [f, u - q, u + q, 2.3, 2.6, o + q - 0.03, o + q, 0xf1ece0], [f, u - q, u + q, 2.3, 2.6, o - q, o - q + 0.03, 0xf1ece0], [f, u - q, u - q + 0.03, 2.3, 2.6, o - q, o + q, 0xf1ece0], [f, u + q - 0.03, u + q, 2.3, 2.6, o - q, o + q, 0xf1ece0]], sweep: { path: [[f, u - q], [f, u + q]], profile: [[o + q, 2.6], [o, 3.25], [o - q, 2.6]], col: 0xf4efe4 }, board: [f, u - 1.1, u + 1.1, 2.32, 2.58, o + q + 0.02, 'cloth', 0.15] });
const SHADES = [shade('W', 5.2, 2.6), shade('W', 8.8, 2.6), shade('W', 12.4, 2.6), shade('W', 16, 2.6), shade('S', 6, 2.2, 1.4), shade('S', 9.2, 2.2, 1.4), shade('S', 12.4, 2.2, 1.4)];
const house = entrance('W', 1.6, 3.9, 3.1, { wood: 0x4c443f, glass: 0.5, light: 0.5, jamb: 0xd8cdb2 });
const goodys = {
  name: 'ermou-agias-sofias goodys', at: AT, seed: 3345, levels: FLOORS + 1, gf: G0, fh: GH, back: 0, first: 9, paint: CREAM, style: 0,
  ring: [[58.1, -27.6, 2], [50.2, -16.5, 2], [53.4, -14.2, 0], [47.1, -6.2, 1], [34.5, -15, 1], [48.2, -34.4, 0]], frames: { S: { wall: 3 }, W: { wall: 4 } }, storeys: { 3: [[15.37, 'blind']], 4: [[23.75, 'blind']] },
  plain: [['S', 0, null, -0.8, G0, 0, 0xe3d9c0], ['W', 0, null, -0.8, G0, 0, 0xe3d9c0]],
  panes: [...windows.flatMap((w) => w.panes), ...house.panes, ...Object.entries(DOORS).flatMap(([f, all]) => all.flatMap(([a, z]) => [[f, a, z, 0.1, 3.3, 0.05, BIG, CAFE, 3], [f, a, z, 3.95, 5.4, 0.05, BIG, CAFE, 2]]))],
  boxes: [
    ...windows.flatMap((w) => w.boxes), ...house.boxes, ...SHADES.flatMap((s) => s.boxes),
    ...Object.entries(DOORS).flatMap(([f, all]) => { const ends = f === 'S' ? [0, ...all.flat(), 15.37] : [4.1, ...all.flat(), 23.75]; return up(ends.length / 2, (k) => courses(f, ends[2 * k], ends[2 * k + 1], 5.6, 0.2, 0xeee5cf, 0.7)).concat(all.flatMap(([a, z]) => [[f, a, z, 3.3, 3.95, 0.02, 0.12, FRAME], [f, a, z, 0, 0.5, 0.04, 0.12, FRAME], [f, a, a + 0.12, 0, 5.4, 0.04, 0.13, FRAME], [f, z - 0.12, z, 0, 5.4, 0.04, 0.13, FRAME], [f, (a + z) / 2 - 0.05, (a + z) / 2 + 0.05, 0, 5.4, 0.04, 0.12, FRAME], [f, a, z, 5.4, 5.6, 0, 0.2, 0xeee5cf]])); }),
    ['W', 0, 1.6, -0.8, 5.6, 0, 0.2, 0xeee5cf], ['W', 1.6, 4.1, 3.4, 5.6, 0, 0.2, 0xeee5cf], ['W', 1.5, 4, 3.4, 3.55, 0.2, 0.45, 0x8d8579],
    ['S', 0, 15.37, 5.6, 6.1, 0, 0.2, 0xeee5cf], ['W', 0, 23.75, 5.6, 6.1, 0, 0.2, 0xeee5cf], ['S', -0.4, 15.37, 6.1, 6.4, 0, 0.55, LACE], ['W', 0, 24.1, 6.1, 6.4, 0, 0.55, LACE],
    // the red bays, and the pilasters at their sides
    ['S', 4.2, 10.8, G0, G0 + GH * FLOORS, 0, 0.03, ORANGE], ['W', 9.6, 14.1, G0, G0 + GH * FLOORS, 0, 0.03, ORANGE],
    ...[['S', 0.1], ['S', 3.6], ['S', 7.2], ['S', 10.9], ['S', 14.6], ['W', 0.1], ['W', 4.5], ['W', 9], ['W', 14.2], ['W', 18.7], ['W', 23]].map(([f, u]) => [f, u, u + 0.6, G0, G0 + GH * FLOORS, 0, 0.14, 0xf1e8d2]),
    ...up(FLOORS, (k) => [['S', 4.3, 10.7, G0 + GH * k - 0.08, G0 + GH * k + 0.12, 0, 1.05, 0xe8c9a4], ['W', 9.7, 14, G0 + GH * k - 0.08, G0 + GH * k + 0.12, 0, 1.05, 0xe8c9a4]]),
    ['S', -0.6, 15.37, G0 + GH * FLOORS - 0.1, G0 + GH * FLOORS + 0.3, 0, 0.8, LACE], ['W', 0, 24.35, G0 + GH * FLOORS - 0.1, G0 + GH * FLOORS + 0.3, 0, 0.8, LACE],
    // the fence of the terrace
    ...up(8, (k) => [['W', 3.4 + 2.05 * k, 3.5 + 2.05 * k, -0.2, 1.3, 4.95, 5.05, 0x1f2122]]), ['W', 3.4, 17.85, 1.18, 1.28, 4.96, 5.04, 0x1f2122], ['W', 3.4, 17.85, 0, 0.12, 4.96, 5.04, 0x1f2122],
  ],
  sweeps: SHADES.map((s) => s.sweep),
  rails: [...up(FLOORS, (k) => [['S', 4.3, 10.7, G0 + GH * k + 0.12, 0.95, 1.03, 'ornate', 0x34343a], ['W', 9.7, 14, G0 + GH * k + 0.12, 0.95, 1.03, 'ornate', 0x34343a]]), ['W', 3.4, 17.85, 0.12, 1.06, 5, 'glass', 0x9fb0a8]],
  boards: [...SHADES.map((s) => s.board), ['W', 6.5, 9.8, 3.95, 5.35, 0.14, 'black', 0.7], ['S', 0.05, 1.15, 4.6, 5.1, 0.24, 'red', 0.8], ['W', 22.7, 23.7, 4.6, 5.1, 0.24, 'red', 0.8], ...DOORS.S.slice(0, 1).map(([a, z]) => ['S', a + 0.15, z - 0.15, 4.5, 4.9, 0.14, 'glassy', 0.3])],
  pictures: {
    black: [330, 140, (g, w, h) => { ground(g, w, h, '#1d1a1a'), says(g, "GOODY'S", w / 2, h * 0.42, w * 0.86, 'slab', 72, '#d9262c'), says(g, 'BURGER HOUSE', w / 2, h * 0.78, w * 0.7, 'thin', 26, '#f0ece6'); }],
    red: plate(150, 66, '#eee5cf', [["GOODY'S", 0.42, 'slab', 34, '#d9262c'], ['BURGER HOUSE', 0.8, 'plain', 14, '#2f4a2c']]),
    cloth: plate(260, 32, '#f1ece0', [["GOODY'S", 0.52, 'slab', 30, '#d9262c']]),
    glassy: plate(230, 44, '#2a2c2e', [['BURGER HOUSE', 0.5, 'thin', 26, '#e6e4e0']]),
  },
  glows: [['W', 8.2, 1.4, 3.6, 2.6, 2, 1.3], ['W', 14, 1.4, 3.4, 2.6, 2, 1.3], ['W', 21, 1.4, 3.4, 2.6, 2, 1.3], ['S', 6, 1.4, 3.4, 2.6, 2, 1.3], ['S', 12, 1.4, 3.4, 2.6, 2, 1.3]],
};

export const PORTRAITS = { '22_26': { 21699: mansion, 21701: spitiko, 21698: grey, 3345: goodys } };
