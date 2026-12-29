// Εγνατία at Αριστοτέλους, measured on panoramas of 23 May and 11 August 2026, a Saturday and a Tuesday (mapillary 954989450867694, 2230388651031265, 1356426906093215, 1077217181318161, 935612336236900, 37599148859731411).
import { BAKERY, BIG, CAFE, CLOTHES, OFFICE, SMALL, arcade, entrance, ground, plate, says } from './draw.js';

const up = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat(), O = 0.3, RED = 0x9c3b32, STONE = 0xd9d4c8;
/** A balcony wall of cast stone: three squares with a flower of straight lines in each. */
const cast = (n) => [n * 72, 70, (g, w, h) => {
  ground(g, w, h, '#d8cfc3'), (g.lineWidth = 3);
  for (let k = 0; k < n; k++) { const x = k * 72 + 11; (g.fillStyle = '#a8958c'), g.fillRect(x, 10, 50, 50), (g.strokeStyle = '#e6ded4'), g.strokeRect(x + 6, 16, 38, 38), g.beginPath(), g.moveTo(x + 25, 10), g.lineTo(x + 50, 35), g.lineTo(x + 25, 60), g.lineTo(x, 35), g.closePath(), g.moveTo(x, 10), g.lineTo(x + 50, 60), g.moveTo(x + 50, 10), g.lineTo(x, 60), g.stroke(); }
}];
/** The small arches of red brick in white plaster under the eaves. */
const checks = [160, 70, (g, w, h) => { ground(g, w, h, '#e9dfd3'), (g.fillStyle = '#b0685e'); for (let y = 0; y < 7; y++) for (let x = 0; x < 16; x++) if ((x + y) % 2) g.fillRect(x * 10, y * 10, 9, 9); }];
/** What one sees through the arch over the pavement: the arcade along Αριστοτέλους, with the day at its end. */
const way = [140, 290, (g, w, h) => {
  ground(g, w, h, '#8f8064');
  const quad = (col, ...p) => { (g.fillStyle = col), g.beginPath(), p.forEach(([x, y]) => g.lineTo(x, y)), g.fill(); }, X = 78, Y = 205;
  quad('#cbbd96', [0, 0], [w, 0], [X + 12, Y - 34], [X - 12, Y - 34]), quad('#8d877c', [0, h], [w, h], [X + 12, Y + 14], [X - 12, Y + 14]), quad('#5f5542', [0, 0], [X - 12, Y - 34], [X - 12, Y + 14], [0, h]), quad('#d8c999', [w, 0], [X + 12, Y - 34], [X + 12, Y + 14], [w, h]);
  for (const s of [1, 0.62, 0.38]) { const x = X + 62 * s, c = 12 * s; quad('#dfe6ea', [x - 26 * s, Y - 60 * s], [x - c, Y - 78 * s], [x - c, Y + 62 * s], [x - 26 * s, Y + 40 * s]), quad('#9c3b32', [x - c, Y - 50 * s], [x, Y - 56 * s], [x, Y + 80 * s], [x - c, Y + 68 * s]); }
  (g.fillStyle = '#eef3f5'), g.fillRect(X - 12, Y - 34, 24, 48);
}];
const louvres = (col, line) => [80, 130, (g, w, h) => { ground(g, w, h, col), (g.fillStyle = line); for (let y = 5; y < h; y += 7) g.fillRect(5, y, w / 2 - 8, 2), g.fillRect(w / 2 + 3, y, w / 2 - 8, 2); g.fillRect(w / 2 - 1, 0, 2, h); }];
const balcony = (f, a, z, y, pic, out = 1.1) => ({ boxes: [[f, a, z, y - 0.15, y + 0.9, O, O + out, 0xd8cfc3]], boards: [[f, a + 0.05, z - 0.05, y, y + 0.85, O + out + 0.02, pic]] });
const win = (f, a, z, y0, y1, storey) => ({ panes: [[f, a, z, y0, y1, O + 0.05, BIG, OFFICE, 2, storey]], boxes: [[f, a - 0.14, z + 0.14, y0 - 0.16, y0, O, O + 0.14, 0xeae4d8], [f, a - 0.14, z + 0.14, y1, y1 + 0.14, O, O + 0.12, 0xeae4d8]] });
/** Three arches over a balcony inside the wall, on short red columns; the middle one is the widest. */
const loggia = (f, a, z, y, storey) => {
  const w = z - a, open = [[a + 0.1, a + w * 0.27], [a + w * 0.33, z - w * 0.33], [z - w * 0.27, z - 0.1]], m = arcade(f, a, z, y + 1.5, open, 0xe6dcc6, O, O + 0.16, y);
  return { plain: [[f, a, z, y, m.top, O + 0.02, 0x574740]], panes: [[f, a + w * 0.36, z - w * 0.36, y + 0.1, y + 2.1, O + 0.04, BIG, OFFICE, 2, storey]], boxes: [...m.boxes, [f, a + w * 0.275, a + w * 0.325, y, y + 1.4, O + 0.1, O + 0.24, RED], [f, z - w * 0.325, z - w * 0.275, y, y + 1.4, O + 0.1, O + 0.24, RED], [f, a - 0.15, z + 0.15, y - 0.14, y, O, O + 0.3, 0xe6dcc6]] };
};
const all = (parts, what) => parts.flatMap((p) => p[what] || []);
const column = (f, a, z, spring) => ({ boxes: [[f, a + 0.04, z - 0.04, -0.8, 0.5, 0, 0.62, STONE], [f, a - 0.06, z + 0.06, spring - 0.6, spring, 0, 0.6, 0xe6e0d2]], rounds: [[f, (a + z) / 2, 0.26, Math.min(0.36, (z - a) * 0.42), 0.5, spring - 0.6, RED]] });

// ---- the tall house on the east side
const EAST = 0xe4d9bd, SOOT = 0xc3b7a2, HE = (k) => 7.6 + 3.25 * k, WA = [[1.3, 3.8], [4.7, 7.3], [9, 11.1], [12, 14.5]], EA = [[12.3, 14.9]], SW = 4.3;
const west = arcade('W', 0, 15.29, SW, WA, EAST, 0, O), gate = arcade('E', 12.2, 16.94, SW, EA, SOOT, 0, O);
const rows = up(4, (k) => [
  ...[[1.3, 4.1], [4.9, 7.7], ...(k < 3 ? [[8.7, 11.6], [11.8, 14.8]] : [])].flatMap(([a, z]) => [balcony('W', a, z, HE(k), 'cast3'), win('W', (a + z) / 2 - 0.55, (a + z) / 2 + 0.55, HE(k) + 0.1, HE(k) + 2.3, k + 1)]),
  ...[[0.2, 3.3, 'cast3'], [4.1, 8.7, 'cast5'], [9.5, 11.9, 'cast3'], [12.9, 15.2, 'cast3']].flatMap(([a, z, pic]) => [balcony('E', a, z, HE(k), pic), ...(z - a > 4 ? [win('E', a + 0.7, a + 1.8, HE(k) + 0.1, HE(k) + 2.3, k + 1), win('E', z - 1.9, z - 0.8, HE(k) + 0.1, HE(k) + 2.3, k + 1)] : [win('E', (a + z) / 2 - 0.55, (a + z) / 2 + 0.55, HE(k) + 0.1, HE(k) + 2.3, k + 1)])]),
]);
const east = [...rows, loggia('W', 9, 14.5, HE(3) + 0.2, 4), column('W', 3.8, 4.7, SW), column('W', 11.1, 12, SW), balcony('E', 3.7, 8.4, 4.75, 'cast5', 0.9), balcony('E', 9.4, 11.8, 4.75, 'cast3', 0.9), win('E', 4.8, 5.9, 5, 6.7, 1), win('E', 7, 8.1, 5, 6.7, 1), win('E', 10.2, 11, 5, 6.7, 1)];
const corner = {
  name: 'egnatia-aristotelous corner', at: [312, -363], seed: 25304, levels: 5, gf: 7.6, fh: 3.25, back: 0, first: 9, paint: EAST,
  ring: [[10.9, 24.5, 0], [2.3, 37, 0], [-11.9, 27.3, 1], [-3.1, 14.8, 1]], frames: { W: { wall: 2 }, E: { wall: 3 } }, storeys: { 2: [[15.29, 'blind']], 3: [[17.03, 'blind']] },
  plain: [['W', 0, null, -0.8, 7.6, 0, 0x6e6455], ['E', 0, 12.2, -0.8, 4.6, 0, 0xdccb97], ['E', 12.2, null, -0.8, 7.6, 0, 0x7d7361], ['W', -O, 15.29, west.top, 20.6, O, EAST], ['E', 0, 17.03 + O, 7.2, 20.6, O, EAST], ['E', 0, 12.2, 4.6, 7.2, O, SOOT], ['E', 12.2, 17.03 + O, gate.top, 7.2, O, SOOT], ...all(east, 'plain')],
  rounds: all(east, 'rounds'),
  panes: [...all(east, 'panes'), ...WA.map(([a, z], k) => ['W', a, z, 0.1, 3.4, 0.04, BIG, [SMALL, CAFE, CLOTHES, CAFE][k], 1]), ['E', 0.1, 2.2, 0.2, 3, 0.05, BIG, SMALL, 1], ['E', 2.6, 6, 0.1, 3, 0.05, BIG, SMALL, 2], ['E', 7.2, 10.6, 0.1, 3, 0.05, BIG, BAKERY, 2]],
  boxes: [
    ...all(east, 'boxes'), ...west.boxes, ...gate.boxes, ['E', 0, 12.2, 4.2, 4.5, 0, 0.9, 0xd8cfba], ['E', 2.25, 2.55, -0.8, 4.2, 0, 0.2, 0xd6c48e], ['E', 6.1, 6.9, -0.8, 4.2, 0, 0.2, 0xd6c48e], ['E', 10.8, 12.2, -0.8, 4.2, 0, 0.2, 0xd6c48e],
    // the eaves on their brackets, and the terrace with its beams
    ['W', -1, 15.29, 20.5, 20.9, 0, 1.2, 0xe9e0c8], ['E', 0, 17.5, 20.5, 20.9, 0, 1.2, 0xe9e0c8], ...up(20, (k) => [['W', 0.2 + 0.76 * k, 0.45 + 0.76 * k, 20.1, 20.5, O, 1.05, 0xe2d7bd]]), ...up(22, (k) => [['E', 0.2 + 0.76 * k, 0.45 + 0.76 * k, 20.1, 20.5, O, 1.05, 0xe2d7bd]]),
    ['W', 2, 15, 20.9, 23.4, -12, -2.6, 0xd9cdb0], ...up(17, (k) => [['W', 0.6 + 0.85 * k, 0.72 + 0.85 * k, 23.4, 23.6, -9, -0.4, 0x8c7c66]]), ...[0.8, 4.8, 8.8, 12.8].map((u) => ['W', u, u + 0.3, 20.9, 23.4, -0.9, -0.6, 0xe4d9bd]), ['W', 0.6, 14.6, 23.2, 23.4, -0.9, -0.6, 0x8c7c66],
    ...[4.4, 9.3, 11.9].map((u) => ['E', u, u + 0.85, 5.1 + (u > 11 ? 3 : 0), 5.7 + (u > 11 ? 3 : 0), O, O + 0.4, 0xe9e7e0]),
  ],
  boards: [...all(east, 'boards'), ['E', 0, 2.25, 3.2, 4.1, 0.08, 'optika', 0.4], ['E', 2.6, 6, 3.2, 4.1, 0.08, 'mavroudis', 0.3], ['E', 7.6, 9.6, 3.2, 4.1, 0.08, 'bougatsa', 0.4], ['W', 9.1, 11, 3.45, 4.1, 0.08, 'lime', 0.7], ['E', 12.2, 15, 0, 5.8, 0.03, 'way', 0.25]],
  pictures: {
    way, cast3: cast(3), cast5: cast(5), optika: plate(225, 90, '#4a4440', [['optika egnatia', 0.52, 'thin', 34, '#e9e4dc']]), mavroudis: plate(330, 88, '#dccb97', []),
    bougatsa: plate(200, 90, '#e6d6a4', [['BOUGATSA', 0.54, 'slab', 34, '#4a3322']]), lime: [190, 65, (g, w, h) => { ground(g, w, h, '#1c211b'), (g.fillStyle = '#9ed63a'); for (let k = 0; k < 6; k++) g.fillRect(22 + k * 25, 20 + 5 * (k % 2), 17, 24); }],
  },
  street: [['kiosk', 'E', 10, 6.5, 2.8]],
  glows: [['E', 4.4, 1.4, 3, 2.2, 2, 1.6], ['W', 3, 1.4, 3.4, 2.3, 2, 1.5], ['W', 11.5, 1.4, 3.4, 2.3, 2, 1.5]],
};
// ---- concrete balconies beside it, over the trees
const RAW = 0xb9ac99, FN = 2.95, GN = 4.8;
const flats = {
  name: 'egnatia-aristotelous flats', at: [312, -363], seed: 25305, levels: 7, gf: GN, fh: FN, back: 0, first: 9, paint: 0x9b8f7f,
  ring: [[10.9, 24.5, 1], [20.8, 31.4, 2], [12.1, 43.9, 0], [2.3, 37, 0]], frames: { E: { wall: 0 } }, storeys: { 0: [[12.09, 'blind']] },
  plain: [['E', 0, null, -0.8, GN, 0, 0x3a3432], ['E', 9.9, null, GN, 22.5, 0.02, 0xd3cab8]],
  panes: [['E', 4.9, 8.6, 0.1, 3, 0.05, BIG, CLOTHES, 2], ['E', 0.2, 1.4, 0.1, 2.8, 0.05, BIG, SMALL, 1], ['E', 9.3, 11.8, 0.1, 2.9, 0.05, BIG, CLOTHES, 1], ...up(6, (k) => [['E', 0.4, 9.6, GN + FN * k + 0.1, GN + FN * k + 2.3, 0.05, BIG, OFFICE, 6, k + 1], ['E', 10.4, 11.2, GN + FN * k + 0.6, GN + FN * k + 2.5, 0.05, BIG, OFFICE, 1, k + 1]])],
  boxes: [...entrance('E', 1.9, 4.1, 2.9, { wood: 0x3c3633, glass: 0.1, light: 0.5, jamb: 0x5a5049 }).boxes, ['E', 0, 12.09, 3.9, 4.6, 0, 0.7, 0x4a413c], ...up(7, (k) => [['E', 0.1, 9.8, GN + FN * k - 0.3, GN + FN * k + 0.4, 0, 1.6, RAW]]), ...up(6, (k) => [['E', 0.1, 9.8, GN + FN * k + 0.98, GN + FN * k + 1.06, 1.45, 1.53, 0xe9e9e6]])],
  rails: up(6, (k) => [['E', 0.1, 9.8, GN + FN * k + 0.4, 0.6, 1.5, 'glass', 0xb9c4c4]]),
  boards: [['E', 4.4, 9, 3.15, 3.85, 0.08, 'black', 0.1], ['E', 0.1, 1.5, 3, 3.8, 0.08, 'rust', 0.1]],
  pictures: { black: [220, 34, (g, w, h) => ground(g, w, h, '#1b191a')], rust: [70, 40, (g, w, h) => ground(g, w, h, '#7a3b34')] },
  glows: [['E', 6.8, 1.4, 3, 2.3, 2.1, 1.7]],
};
flats.panes.push(...entrance('E', 1.9, 4.1, 2.9).panes);

// ---- white, with brick patterns under its eaves
const MILK = 0xefe7dc, HM = (k) => 7.3 + 3.3 * k, MA = [1.6, 4.9, 8.3, 11.7, 15.1, 18.6].map((u) => [u, u + 2.5]), milk = arcade('W', 0, 21.97, 4.2, MA, 0xe9ddc0, 0, O);
const mid = [
  ...[1, 5.1, 9, 12.9, 16.8, 20].flatMap((u) => [win('W', u, u + 1.15, HM(0) + 0.4, HM(0) + 2.4, 1)]), ...[1, 5, 16.2, 19.9].map((u) => win('W', u, u + 1.15, HM(1) + 0.4, HM(1) + 2.4, 2)), ...[5, 8.6, 12.6, 16.4].map((u) => win('W', u, u + 1, HM(2) + 0.5, HM(2) + 2.2, 3)), win('W', 9.9, 12.3, HM(2) + 0.5, HM(2) + 2.2, 3),
  loggia('W', 8.5, 13.4, HM(1) + 0.3, 2), loggia('W', 0.2, 3.2, HM(2) + 0.3, 3), loggia('W', 18.6, 21.6, HM(2) + 0.3, 3), balcony('W', 8.3, 16.4, HM(0), 'cast5', 0.8), balcony('W', 4.5, 7.4, HM(1), 'cast3', 0.8), balcony('W', 15.6, 18.6, HM(1), 'cast3', 0.8), ...[4.1, 7.4, 10.8, 14.2, 17.6].map((u) => column('W', u, u + 0.7, 4.2)),
];
const white = {
  name: 'egnatia-aristotelous white', at: [312, -363], seed: 24175, levels: 4, gf: 7.3, fh: 3.3, back: 0, first: 9, paint: MILK,
  ring: [[-10.6, 55.3, 0], [-24.5, 45.3, 1], [-11.9, 27.3, 0], [2.3, 37, 0]], frames: { W: { wall: 1 } }, storeys: { 1: [[21.97, 'blind']] },
  plain: [['W', 0, null, -0.8, 7.3, 0, 0x6e6455], ['W', 0, null, milk.top, 17.2, O, MILK], ...all(mid, 'plain')], rounds: all(mid, 'rounds'),
  panes: [...all(mid, 'panes'), ...MA.map(([a, z], k) => ['W', a, z, 0.1, 3.4, 0.04, BIG, [CAFE, CLOTHES, CAFE, SMALL, CAFE, CLOTHES][k], 1])],
  boxes: [...all(mid, 'boxes'), ...milk.boxes, ['W', 0, 21.97, 17.2, 17.6, -2, 1.5, 0xe9ddcf], ['W', 0, 21.97, 7, 7.2, O, O + 0.14, 0xe4d9c8], ...[4, 11, 17.5].map((u) => ['W', u, u + 1.4, 17.6, 19, -3, -1.6, MILK])],
  boards: [...all(mid, 'boards'), ...[[3.4, 4.8], [6.3, 8.3], [13.9, 16.1]].map(([a, z]) => ['W', a, z, HM(2) + 1.5, HM(2) + 2.7, O + 0.03, 'checks']), ...[[1, 0], [5.1, 0], [9, 0], [1, 1], [5, 1], [5, 2]].map(([u, k]) => ['W', u, u + 1.15, HM(k) + 0.45, HM(k) + 2.35, O + 0.08, 'ochre'])],
  pictures: { cast3: cast(3), cast5: cast(5), checks, ochre: louvres('#d2a354', '#a97c34') },
  glows: [['W', 6, 1.5, 4, 2.3, 2, 1.5], ['W', 16, 1.5, 4, 2.3, 2, 1.5]],
};
// ---- the west side: cream, with loggias of red columns
const SAND = 0xe9dcb4, LIME = 0xe8e2cc, HW = (k) => 7.2 + 3.8 * k, SPR = 4;
const SA = [[0.4, 3.4], [4.9, 9.1], [10, 14.2]], NA = [[1.4, 4.4]], LA = Array.from({ length: 11 }, (_, k) => [1.1 + 3.86 * k, 4.1 + 3.86 * k]);
const south = arcade('S', 0, 15.91, SPR - 0.4, SA, SAND, 0, O), north = arcade('N', 0, 5.4, SPR, NA, SAND, 0, O), long = arcade('L', 0, 43.57, SPR, LA, SAND, 0, O);
const wide = [
  // towards the statue
  win('S', 5, 6.3, HW(0) + 0.5, HW(0) + 2.7, 1), win('S', 10.1, 11.4, HW(0) + 0.5, HW(0) + 2.7, 1), win('S', 1, 2.2, HW(0) + 0.5, HW(0) + 2.7, 1), win('S', 1, 2.2, HW(1) + 0.5, HW(1) + 2.7, 2), balcony('S', 3.8, 7.6, HW(0), 'cast3', 0.9), balcony('S', 8.9, 12.6, HW(0), 'cast3', 0.9), loggia('S', 4, 11.4, HW(1) + 0.4, 2), win('S', 3.7, 4.7, HW(2) + 0.6, HW(2) + 2.7, 3), win('S', 5.9, 8.8, HW(2) + 0.6, HW(2) + 2.7, 3), win('S', 9.7, 10.7, HW(2) + 0.6, HW(2) + 2.7, 3), column('S', 9.1, 10, SPR - 0.4),
  // on Εγνατία
  ...up(3, (k) => [win('N', 2, 3.2, HW(k) + 0.5, HW(k) + 2.6, k + 1), ...[6.9, 10.2, 12.2, 15.6].map((u) => win('N', u, u + 1.2, HW(k) + 0.1, HW(k) + 2.6, k + 1))]),
  // along the garden
  ...up(2, (k) => [1.5, 7.5, 11.5, 15.6, 20.3, ...(k ? [] : [24.6, 28]), 32.6, 36.6, 41].map((u) => win('L', u, u + 1.4, HW(k) + 0.5, HW(k) + 2.6, k + 1))), ...[1.5, 4, 19.5, 23.4, 25, 28, 31.6].map((u) => win('L', u, u + 1.2, HW(2) + 0.6, HW(2) + 2.6, 3)),
  loggia('L', 23.7, 29.2, HW(1) + 0.4, 2), loggia('L', 6.8, 11.5, HW(2) + 0.4, 3), loggia('L', 11.7, 16.4, HW(2) + 0.4, 3), loggia('L', 34.4, 38.9, HW(2) + 0.4, 3), loggia('L', 39, 43.4, HW(2) + 0.4, 3), ...[[18.6, 22.6], [30.8, 34.4], [10.4, 14.2]].map(([a, z]) => balcony('L', a, z, HW(1), 'cast3', 0.9)), balcony('L', 23.4, 30.4, HW(0), 'cast5', 0.9),
  ...LA.slice(1).map(([a]) => column('L', a - 0.82, a - 0.04, SPR)),
];
const cream = {
  name: 'egnatia-aristotelous cream', at: [265, -395], seed: 23171, levels: 4, gf: 7.2, fh: 3.8, back: 0, first: 9, paint: LIME, worn: 0.2,
  ring: [[-1.8, 15, 1], [-11, 28, 2], [-15.1, 25.1, 1], [-15.9, 26.2, 2], [-11.8, 29.1, 1], [-37, 64.6, 2], [-52.8, 53.7, 2], [-50, 49.7, 2], [-52.8, 47.8, 2], [-46.4, 38.8, 2], [-40.2, 43, 2], [-37.4, 39, 2], [-39.5, 37.6, 2], [-29, 22.5, 2], [-25.2, 25.2, 2], [-21.5, 19.7, 2], [-25.1, 17.3, 0], [-16.9, 5, 1]],
  frames: { S: { wall: 0 }, L: { wall: 4 }, N: { wall: 17 } }, storeys: { 0: [[15.93, 'blind']], 4: [[43.54, 'blind']], 17: [[18.12, 'blind']] },
  plain: [['S', 0, null, -0.8, 7.2, 0, 0xc98f2e], ['N', 0, 5.4, -0.8, 7.2, 0, 0x6e5a3c], ['N', 5.4, null, -0.8, 7.2, 0, SAND], ['L', 0, null, -0.8, 7.2, 0, 0x6e6455], ['S', -0.1, 15.93 + O, south.top, 6.9, O, SAND], ['S', -0.1, 15.93 + O, 6.9, 18.6, O, LIME], ['N', -O, 5.4, north.top, 6.9, O, SAND], ['N', 5.4, null, 5.6, 6.9, O, SAND], ['N', -O, null, 6.9, 18.6, O, LIME], ['L', 0, null, long.top, 18.6, O, SAND], ...all(wide, 'plain')],
  rounds: all(wide, 'rounds'),
  panes: [...all(wide, 'panes'), ...SA.map(([a, z]) => ['S', a, z, 0.1, 3.3, 0.04, BIG, BAKERY, 2]), ['N', 1.4, 4.4, 0.1, 3.4, 0.04, BIG, BAKERY, 1], ['N', 6.4, 11, 0.1, 3.4, 0.05, BIG, BAKERY, 3], ['N', 11.8, 17.4, 0.1, 3.4, 0.05, BIG, BAKERY, 3], ...LA.map(([a, z], k) => ['L', a, z, 0.1, 3.4, 0.04, BIG, [CAFE, OFFICE, OFFICE, SMALL, OFFICE][k % 5], 1])],
  boxes: [
    ...all(wide, 'boxes'), ...south.boxes, ...north.boxes, ...long.boxes, ...[['S', 15.93], ['N', 18.12], ['L', 43.54]].map(([f, z]) => [f, 0, z, 6.8, 7, O, O + 0.14, 0xe4dabd]), ['S', 0, 17.4, 18.6, 19, -3, 1.6, 0xe6dfcb], ['N', -1.5, 18.12, 18.6, 19, -3, 1.6, 0xe6dfcb], ['L', 0, 43.54, 18.6, 19, -3, 1.6, 0xe6dfcb],
    ['N', 5.4, 18.12, 3.7, 5.6, 0, 0.7, 0xf1efe8], ['N', 5.4, 6.2, -0.8, 3.7, 0, O, SAND], ['N', 11.1, 11.7, -0.8, 3.7, 0, O, 0xe4dcc6], ['N', 17.5, 18.12, -0.8, 3.7, 0, O, 0xe4dcc6], ...up(3, (k) => [['N', 6.3, 17.6, HW(k) - 0.12, HW(k) + 0.06, 0, 1.3, 0xd9d2be]]),
  ],
  rails: up(3, (k) => [['N', 6.3, 17.6, HW(k) + 0.06, 0.95, 1.27, 'ornate', 0x2b2c2e]]),
  boards: [
    ...all(wide, 'boards'), ['N', 6, 8.6, 4.1, 5.1, 0.72, 'oval', 0.4], ['N', 11.2, 15, 4, 5.3, 0.72, 'oval', 0.4], ...[7.2, 10.9, 14.7].map((u) => ['N', u, u + 2, 5.75, 6.75, O + 0.04, 'fan', 0.2]),
    ...[['S', 0.3, 3.2], ['S', 12.4, 15.5], ['N', 0.1, 1.7], ['N', 3.7, 6.2], ['L', 17.4, 19.2], ['L', 21, 23.1], ['L', 29.5, 31.3], ['L', 32.9, 34.2]].map(([f, a, z]) => [f, a, z, HW(2) + 1.8, HW(2) + 3.2, O + 0.03, 'checks']),
  ],
  pictures: {
    cast3: cast(3), cast5: cast(5), checks, oval: [260, 90, (g, w, h) => { ground(g, w, h, '#f1efe8'), (g.strokeStyle = '#4a372b'), (g.lineWidth = 5), g.beginPath(), g.ellipse(w / 2, h * 0.55, w * 0.34, h * 0.36, 0, Math.PI, 0), g.stroke(), (g.lineWidth = 3), g.beginPath(), g.moveTo(w * 0.2, h * 0.8), g.lineTo(w * 0.8, h * 0.8), g.stroke(); }],
    fan: [120, 60, (g, w, h) => { ground(g, w, h, '#e9dcb4'), (g.fillStyle = '#8f9fb0'), g.beginPath(), g.arc(w / 2, h, 54, Math.PI, 0), g.fill(), (g.strokeStyle = '#eef0f0'), (g.lineWidth = 3); for (const a of [-2.35, -1.57, -0.79]) g.beginPath(), g.moveTo(w / 2, h), g.lineTo(w / 2 + 54 * Math.cos(a), h + 54 * Math.sin(a)), g.stroke(); g.beginPath(), g.arc(w / 2, h, 27, Math.PI, 0), g.stroke(); }],
  },
  street: [['clear', 'S', 18.7, 19.4, 2, 'tree']],
  glows: [['S', 7, 1.6, 4.4, 3, 2.1, 1], ['S', 12, 1.6, 4.4, 3, 2.1, 1], ['N', 9, 1.5, 4, 2.6, 2.1, 1.4], ['L', 38, 1.5, 4, 2.3, 2, 1.5], ['L', 20, 1.5, 4, 2.3, 2, 1.5]],
};
export const PORTRAITS = { '22_25': { 25304: corner, 25305: flats, 24175: white }, '21_25': { 23171: cream } };
