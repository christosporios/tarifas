// Αλεξάνδρου Σβώλου and Παλαιών Πατρών Γερμανού, where Ναυαρίνου begins, measured on panoramas of 11 August 2026, a Tuesday (mapillary 1570590194774545, 1187459383594923, 892299750243664, 28493196600318966, 1064174229304387, 1385091037168450, 1031592783181315), 23 May 2026 (963406966583185) and 4 May 2026 (989755010206783).
import { BAKERY, BIG, CAFE, CLOTHES, OFFICE, SMALL, entrance, ground, plate, says } from './draw.js';

const AT = [698, 74], up = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat();
/** Letters that the photographs do not let one read. */
const glare = (back, col, wide = 220) => [wide, 60, (g, w, h) => { ground(g, w, h, back), (g.fillStyle = col); for (let k = 0; k < 8; k++) g.fillRect(w * (0.1 + k * 0.1), h * (0.36 + 0.06 * (k % 2)), w * 0.075, h * (0.34 - 0.08 * (k % 3))); }];
const scrawl = (g, x0, wide, y0, high, col, thick) => { (g.strokeStyle = col), (g.lineWidth = thick), (g.lineJoin = g.lineCap = 'round'), g.beginPath(); for (let k = 0; k <= 26; k++) { const t = k * 1.35 + x0, x = x0 + (wide * k) / 26 + high * 0.35 * Math.sin(t), y = y0 + high * 0.5 * Math.cos(t * 1.1); g[k ? 'lineTo' : 'moveTo'](x, y); } g.stroke(); };
const slats = (g, x, y, w, h, col) => { (g.fillStyle = col), g.fillRect(x, y, w, h), (g.fillStyle = 'rgba(0,0,0,.2)'); for (let v = y + 4; v < y + h - 2; v += 5) g.fillRect(x + 2, v, w - 4, 1.8); };
/** A big umbrella of a café: a pole, a square cloth and its raised middle. */
const shade = (f, u, o, col, r = 1.6) => [[f, u - r, u + r, 2.6, 2.72, o - r, o + r, col], [f, u - r * 0.55, u + r * 0.55, 2.72, 2.95, o - r * 0.55, o + r * 0.55, col], [f, u - 0.04, u + 0.04, -0.2, 2.65, o - 0.04, o + 0.04, 0x8d8a82]];

// ---- the white house with pink balconies and red shutters, over the café with the cream umbrellas
const MILK = 0xf1e9dd, ROSE = 0xd9a9a2, RED = 0xa23a2e, G = 4, H = 3.1, y = (k) => G + H * k, SL = 21.95, CL = 5.32, WL = 19;
const win = (f, u, w, k) => ({ pane: [f, u - w / 2, u + w / 2, y(k) + 0.12, y(k) + 2.4, 0.05, BIG, OFFICE, 2, k + 1], boxes: [[f, u - w / 2 - 0.45, u - w / 2, y(k) + 0.12, y(k) + 2.4, 0, 0.1, RED], [f, u + w / 2, u + w / 2 + 0.45, y(k) + 0.12, y(k) + 2.4, 0, 0.1, RED]] });
const WIN = up(6, (k) => [['W', 3.4, 1.2], ['W', 8.6, 1.2], ['W', 12.2, 1.2], ['W', 16.6, 1.2], ['C', 2.66, 1.7], ['S', 2.6, 1.2], ['S', 5.6, 1.2], ['S', 9.6, 1], ['S', 12.8, 1], ['S', 16.4, 1], ['S', 19.8, 1]].map(([f, u, w]) => win(f, u, w, k)));
const LEDGES = [['W', 1.4, 5.6, 1.1], ['W', 10.4, WL, 1.1], ['C', 0, CL, 1.1], ['S', 1, 7.4, 1.1], ['S', 8.7, 10.5, 0.7], ['S', 11.9, 13.7, 0.7], ['S', 15.5, 17.3, 0.7], ['S', 18.9, 20.7, 0.7]];
const door = entrance('S', 7.4, 9, 2.9, { wood: 0x5a3324, leaves: 2, glass: 0.4, light: 0.5, jamb: 0xb04a40 });
const pink = {
  name: 'navarinou-svolou pink', at: AT, seed: 8244, levels: 7, gf: G, fh: H, back: 0, first: 9, paint: MILK, worn: 0.15,
  ring: [[15.2, -26.9, 0], [25.9, -23.2, 0], [28.9, -13.9, 1], [8, -7.2, 1], [4.5, -11.2, 1]], frames: { S: { wall: 2 }, C: { wall: 3 }, W: { wall: 4 } }, storeys: { 2: [[SL, 'blind']], 3: [[CL, 'blind']], 4: [[WL, 'blind']] },
  plain: [['S', 0, null, -0.8, G, 0, 0xe3dace, 0.2], ['C', 0, null, -0.8, G, 0, 0xe8dfd2, 0], ['W', 0, null, -0.8, G, 0, 0xe8dfd2, 0.1]],
  panes: [...WIN.map((v) => v.pane), ...door.panes, ['C', 0.5, 2.4, 0.1, 2.8, 0.06, BIG, CAFE, 2], ['C', 2.9, 4.8, 0.8, 2.8, 0.06, BIG, CAFE, 2], ['S', 0.6, 3.4, 0.8, 2.7, 0.06, BIG, CAFE, 3], ['S', 3.9, 6.8, 0.1, 2.7, 0.06, BIG, CAFE, 3], ['S', 18.8, 21.4, 0.1, 2.8, 0.06, BIG, SMALL, 2], ['W', 13.8, 18.4, 0.7, 2.8, 0.06, BIG, CAFE, 4], ['W', 9.4, 12.8, 0.1, 2.8, 0.06, BIG, CAFE, 3], ['W', 1, 4, 0.1, 2.8, 0.06, BIG, SMALL, 2], ['W', 5, 8.4, 0.1, 2.8, 0.06, BIG, SMALL, 2]],
  boxes: [
    ...WIN.flatMap((v) => v.boxes), ...door.boxes, ...up(6, (k) => LEDGES.map(([f, a, z, o]) => [f, a, z, y(k) - 0.16, y(k) - 0.1, 0, o, ROSE])), ...up(6, (k) => LEDGES.map(([f, a, z, o]) => [f, a - 0.02, z + 0.02, y(k) - 0.1, y(k) + 0.08, 0, o + 0.03, MILK])),
    ...[['C', 0, CL], ['S', 0, SL], ['W', 0, WL]].flatMap(([f, a, z]) => [[f, a, z, y(6) - 0.2, y(6) + 0.1, 0, 0.7, ROSE], [f, a, z, y(6) + 0.1, y(6) + 0.7, -0.2, 0, MILK]]),
    ['S', 0, 7.1, 2.75, 3.3, 0, 0.12, 0x4a3022], ['C', 0, CL, 2.85, 3.3, 0, 0.12, 0x4a3022], ['W', 9.2, WL, 2.85, 3.3, 0, 0.12, 0x4a3022], ...[0, 4.9].map((u) => ['C', u, u + 0.42, -0.4, 2.85, 0, 0.12, 0xf4efe6]), ['C', 2.45, 2.85, -0.4, 2.85, 0, 0.12, 0xf4efe6], ['S', 0.2, 7.1, -0.2, 0.75, 0, 0.1, 0xf4efe6],
    ...shade('C', 0.9, 2.2, 0xeadfc4), ...shade('C', 4.4, 2.4, 0xeadfc4), ...shade('S', 4.6, 2.9, 0xeadfc4, 1.3),
    // chairs, orange and white
    ...up(8, (k) => { const f = k < 4 ? 'C' : 'S', u = k < 4 ? 0.5 + k * 1.15 : 1 + (k - 4) * 1.4, o = 1.5 + (k % 2) * 0.9, col = k % 3 ? 0xc9502c : 0xeeeae2; return [[f, u, u + 0.42, 0.38, 0.46, o, o + 0.42, col], [f, u, u + 0.42, 0.46, 0.9, o, o + 0.05, col], [f, u + 0.02, u + 0.06, -0.1, 0.4, o + 0.02, o + 0.4, 0xb9b7b0], [f, u + 0.36, u + 0.4, -0.1, 0.4, o + 0.02, o + 0.4, 0xb9b7b0]]; }),
  ],
  cloths: [['S', 0.1, 7.1, 3.35, 1.7, 0.7, 0x8a5a44, 0.22], ['C', 0, CL, 3.35, 1.4, 0.6, 0xe6dabd, 0.22], ['W', 9.3, WL, 3.35, 1.4, 0.6, 0xe6dabd, 0.22]],
  rails: up(6, (k) => LEDGES.map(([f, a, z, o]) => [f, a + 0.03, z - 0.03, y(k) + 0.08, 0.92, o - 0.05, 'bars', k > 2 ? 0xb5483c : 0xcfa39c])),
  boards: [['S', 9.6, 18.2, 0, 2.7, 0.05, 'mural'], ['S', 0.1, 7.1, 2.7, 3.3, 1, 'brown', 0, 'cloth'], ['S', 18.8, 21.4, 2.9, 3.6, 0.1, 'shop', 0.3], ['W', 1, 8.4, 2.95, 3.6, 0.1, 'shop', 0.3]],
  pictures: {
    // big letters of whoever sits there, left without words
    mural: [560, 176, (g, w, h) => { ground(g, w, h, '#2a2a2c'), (g.fillStyle = '#e6e3dc'); for (let k = 0; k < 8; k++) { const x = 24 + k * 66; if (k === 4) { g.beginPath(); for (let i = 0; i < 10; i++) g.lineTo(x + 24 + (i % 2 ? 11 : 27) * Math.sin(i * 0.6283), h * 0.52 - (i % 2 ? 11 : 27) * Math.cos(i * 0.6283)); g.save(), (g.fillStyle = '#b8322a'), g.fill(), g.restore(); continue; } g.fillRect(x, h * 0.2, 48, h * 0.62), g.save(), (g.fillStyle = '#2a2a2c'), g.fillRect(x + 14, h * (0.32 + 0.07 * (k % 3)), 20, h * 0.14), g.fillRect(x + 14 + (k % 2) * 20, h * 0.6, 20, h * 0.12), g.restore(); } scrawl(g, 30, 200, h * 0.9, 16, '#8f9aa0', 4), scrawl(g, 330, 170, h * 0.1, 14, '#a86a5a', 4); }],
    brown: [420, 40, (g, w, h) => { ground(g, w, h, '#8a5a44'), (g.fillStyle = '#e4d8c4'); for (let k = 0; k < 28; k++) g.fillRect(k * 15, 0, 6, h); }], shop: glare('#5a6a6e', '#e2e0d6', 300),
  },
  glows: [['S', 3.6, 1.5, 5, 2.7, 2.3, 1.4], ['C', 2.6, 1.5, 4, 2.7, 2.4, 1.6], ['W', 14, 1.6, 7, 2.7, 2.4, 1.6]],
};

// ---- the grey house of the thirties with white stripes, over the café in the green
const DOVE = 0xb9bfc9, STRIPE = 0xeceae6, NL = 11.37, EL = 10.4, G2 = 4.1, H2 = 3.08, y2 = (k) => G2 + H2 * k;
const cafeDoor = entrance('S', 7.6, 9.4, 2.9, { wood: 0xe9e7e1, leaves: 2, glass: 0.3, light: 0.4, jamb: null, room: CAFE });
const grey = {
  name: 'navarinou-svolou grey', at: AT, seed: 31592, levels: 6, gf: G2, fh: H2, back: 0, first: 9, paint: DOVE, worn: 0.2,
  ring: [[-13.1, -20.7, 2], [-9.9, -18.5, 2], [-8.7, -20.2, 0], [-3.4, -16.5, 1], [-9.8, -7.1, 1], [-18.3, -13.1, 0]], frames: { E: { wall: 3 }, S: { wall: 4 } }, storeys: { 3: [[NL, 'blind']], 4: [[EL, 'blind']] },
  plain: [['S', 0, null, -0.8, G2, 0, 0xd5d3cc, 0.1], ['E', 0, null, -0.8, G2, 0, 0xdad8d0, 0.1]],
  panes: [
    ...cafeDoor.panes, ['S', 0.5, 3.4, 0.7, 2.8, 0.06, BIG, CAFE, 3], ['S', 3.9, 7.2, 0.7, 2.8, 0.06, BIG, CAFE, 3], ['E', 3.6, 6.2, 1.15, 2.8, 0.06, BIG, CAFE, 3], ['E', 7, 9.6, 1.15, 2.8, 0.06, BIG, CAFE, 3], ['E', 1.2, 2.4, 0.1, 2.8, 0.06, BIG, CAFE, 1],
    ...up(5, (k) => [['S', 0.7, 2.2, y2(k) + 0.8, y2(k) + 2.45, 0.05, BIG, OFFICE, 2, k + 1], ['S', 3.9, 6.3, y2(k) + 0.8, y2(k) + 2.45, 0.56, BIG, OFFICE, 3, k + 1], ['S', 7.4, 8.9, y2(k) + 0.1, y2(k) + 2.4, 0.05, BIG, OFFICE, 2, k + 1], ['E', 1.6, 3.1, y2(k) + 0.1, y2(k) + 2.4, 0.05, BIG, OFFICE, 2, k + 1], ['E', 4.5, 6.2, y2(k) + 0.8, y2(k) + 2.45, 0.05, BIG, OFFICE, 2, k + 1], ['E', 7.6, 9.4, y2(k) + 0.8, y2(k) + 2.45, 0.05, BIG, OFFICE, 2, k + 1]]),
  ],
  boxes: [
    ...cafeDoor.boxes, ...[2.85, 3.3].map((u) => ['S', u, u + 0.22, G2, y2(5) - 0.1, 0, 0.62, STRIPE]), ...[6.65, 7.1].map((u) => ['E', u, u + 0.22, G2, y2(5) - 0.1, 0, 0.14, STRIPE]),
    ...up(5, (k) => [
      ['S', 3.5, 6.7, y2(k) - 0.1, y2(k + 1) - 0.1, 0, 0.5, DOVE], ['S', 3.7, 6.5, y2(k) + 0.62, y2(k) + 0.76, 0.5, 0.62, STRIPE], ['S', 3.7, 6.5, y2(k) + 2.48, y2(k) + 2.6, 0.5, 0.62, STRIPE], ['S', 0.5, 2.4, y2(k) + 0.62, y2(k) + 0.76, 0, 0.12, STRIPE],
      ['S', 6.7, EL + 1.1, y2(k) - 0.12, y2(k) + 0.12, 0, 1.15, STRIPE], ['E', 0, 3.7, y2(k) - 0.12, y2(k) + 0.12, 0, 1.15, STRIPE], ['S', 6.7, EL + 1.1, y2(k) + 0.12, y2(k) + 0.4, 1.07, 1.15, STRIPE], ['E', 0, 3.7, y2(k) + 0.12, y2(k) + 0.4, 1.07, 1.15, STRIPE], ['E', 9.9, NL, y2(k) - 0.12, y2(k) + 0.12, 0, 1, STRIPE],
      ...[4.5, 7.6].map((u) => ['E', u - 0.15, u + 1.95, y2(k) + 0.62, y2(k) + 0.76, 0, 0.12, STRIPE]), ...[[4.3, 4.45], [6.25, 6.4], [7.4, 7.55], [9.45, 9.6]].map(([a, z]) => ['E', a, z, y2(k) + 0.76, y2(k) + 2.55, 0, 0.09, STRIPE]),
      // grey shutters, some of them down
      ...((k * 2) % 3 ? [['E', 4.5, 6.2, y2(k) + 0.8, y2(k) + 2.45, 0.05, 0.09, 0x8d929b]] : []), ...(k % 2 ? [['E', 7.6, 9.4, y2(k) + 0.8, y2(k) + 2.45, 0.05, 0.09, 0xd9cdb6]] : [['S', 3.9, 6.3, y2(k) + 0.8, y2(k) + 2.45, 0.56, 0.6, 0x8d929b]]),
    ]),
    ['S', 0, EL + 0.2, y2(5) - 0.15, y2(5) + 0.4, 0, 0.7, STRIPE], ['E', -0.2, NL, y2(5) - 0.15, y2(5) + 0.4, 0, 0.7, STRIPE],
    ...[0, 3.45, 7.25, 9.5].map((u) => ['S', u, u + 0.4, -0.4, 3.4, 0, 0.16, 0xe6e4dd]), ...[0, 2.7, 6.35, 9.8].map((u) => ['E', u, u + 0.6, -0.4, 3.4, 0, 0.12, 0xe6e4dd]), ...[[3.4, 6.3], [6.95, 9.8]].map(([a, z]) => ['E', a, z, 0.8, 1.1, 0, 0.14, 0x5d625f]), ['E', 0.2, 0.42, 2.3, 2.75, 0.12, 0.34, 0xffd28a], ['E', 0, NL, 3.4, 3.65, 0, 0.3, STRIPE],
  ],
  cloths: [['S', 0, EL, 3.5, 2.9, 0.75, 0x33363a, 0.22]],
  rails: up(5, (k) => [['S', 6.7, EL + 1.1, y2(k) + 0.4, 0.55, 1.11, 'bars', 0xdcdad4], ['E', 0, 3.7, y2(k) + 0.4, 0.55, 1.11, 'bars', 0xdcdad4], ['E', 9.9, NL, y2(k) + 0.12, 0.85, 0.96, 'bars', 0xdcdad4]]),
  street: [['thicket', 'S', 1.2, 2.7, 0.9], ['bush', 'S', 2.9, 2.7, 1], ['thicket', 'S', 4.6, 2.7, 0.9], ['bush', 'S', 6.3, 2.7, 1]],
  boards: [['E', 0.95, 1.15, 0.9, 1.5, 0.14, 'menu', 0.3]], pictures: { menu: [40, 90, (g, w, h) => { ground(g, w, h, '#2b3230'), (g.fillStyle = '#dcd6c2'); for (let k = 0; k < 7; k++) g.fillRect(6, 8 + k * 11, 28 - ((k * 11) % 14), 4); }] },
  glows: [['S', 3.6, 1.6, 5.5, 2.7, 2, 1.2], ['S', 8.5, 1.5, 2.6, 2.7, 2.1, 1.3], ['E', 6.5, 1.9, 5.5, 2, 1.9, 1]],
};

// ---- behind it the tall beige flats over the grill houses
const NL3 = 13.45, SANDY = 0xd8c6ab;
const grill = {
  name: 'navarinou-svolou grill', at: AT, seed: 31593, levels: 9, gf: 4.2, fh: 3.05, back: 0, first: 1, paint: SANDY, worn: 0.25, slab: [0.22, 0xe6dccb], flats: { rail: 'bars', iron: 0xcfc6b6, cloth: 0xd8ccb2 },
  ring: [[-8.7, -20.2, 2], [-7.9, -21.4, 2], [-13.2, -24.8, 2], [-6.6, -34.8, 0], [4.2, -27.6, 1], [-3.4, -16.5, 0]], frames: { E: { wall: 4 } }, storeys: { 4: [[2.2, 'blind'], [8, 'flats'], [NL3, 'blind']] },
  plain: [['E', 0, null, -0.8, 4.2, 0, 0xcfc4b2, 0.2]],
  panes: [['E', 0.6, 3.6, 0.1, 2.7, 0.06, BIG, CAFE, 2], ['E', 4.3, 8, 0.1, 2.7, 0.06, BIG, CAFE, 3], ['E', 8.8, 10.6, 0.1, 2.7, 0.06, BIG, SMALL, 1], ['E', 11, 13, 0.1, 2.7, 0.06, BIG, CAFE, 2], ...up(8, (k) => [['E', 9.4, 10.6, 5.1 + 3.05 * k, 6.6 + 3.05 * k, 0.05, BIG, OFFICE, 2, k + 1]])],
  boxes: [...[0, 3.7, 8.2, 10.65, 13.05].map((u) => ['E', u, u + 0.35, -0.4, 4, 0, 0.2, 0xb8ac9a]), ...up(8, (k) => (k % 3 ? [['E', 9.4, 10, 5.1 + 3.05 * k, 6.6 + 3.05 * k, 0.05, 0.1, 0x7a6048], ['E', 8.9, 9.4, 5.1 + 3.05 * k, 6.6 + 3.05 * k, 0, 0.08, 0x7a6048]] : [['E', 9.4, 10.6, 5.1 + 3.05 * k, 6.6 + 3.05 * k, 0.05, 0.1, 0x7a6048]]))],
  cloths: [['E', 0.3, 8.2, 3, 1.5, 0.4, 0xe9e2d2, 0.2]],
  boards: [['E', 0.4, 4, 3.05, 3.95, 0.24, 'black', 0.6], ['E', 4.3, 8, 3.05, 3.95, 0.24, 'brown', 0.6], ['E', 8.7, 10.6, 3, 3.6, 0.1, 'teal', 0.4], ['E', 11, 13, 3, 3.6, 0.1, 'teal', 0.4]],
  pictures: { black: glare('#e9e4da', '#2a2624', 330), brown: glare('#33231c', '#d9622c', 330), teal: glare('#4a6a6c', '#e6e4da', 190) },
  glows: [['E', 2.2, 1.5, 3.4, 2.6, 2.3, 1.5], ['E', 6.2, 1.5, 3.8, 2.6, 2.3, 1.5]],
};

// ---- the cream flats with edges of pink over ΟΠΑΠ, the cobbler and the bakery
const CREAM = 0xeadfc2, BLUSH = 0xb9685a, L4 = 16.04, L5 = 12.49, BLOCK = 0xaeb0ae;
const hall = entrance('E', 5.4, 6.6, 2.7, { wood: 0x6a3a24, leaves: 2, glass: 0.4, light: 0.4, jamb: 0xa8a49a });
const BET = [420, 74, (g, w, h) => { ground(g, w, h, '#1f63b0'); for (let k = 0; k < 16; k++) (g.fillStyle = ['#2f7ac8', '#174f96', '#3f8ad4'][k % 3]), g.beginPath(), g.moveTo((k * 97) % w, (k * 31) % h), g.lineTo(((k * 97) % w) + 34, ((k * 31) % h) + 10), g.lineTo(((k * 97) % w) + 12, ((k * 31) % h) + 30), g.fill(); (g.strokeStyle = '#d8322c'), (g.lineWidth = 8), g.beginPath(), g.moveTo(w * 0.36, 18), g.lineTo(w * 0.44, 56), g.moveTo(w * 0.44, 18), g.lineTo(w * 0.36, 56), g.stroke(), says(g, 'οπαπ', w * 0.62, h * 0.48, w * 0.32, 'soft', 50, '#f2f5f8'); }];
const opap = {
  name: 'navarinou-svolou opap', at: AT, seed: 29528, levels: 8, gf: 4, fh: 3.05, back: 0, first: 1, paint: CREAM, worn: 0.15, slab: [0.24, BLUSH], flats: { rail: 'bars', iron: 0x3a3634, cloth: 0xc9b89a },
  ring: [[0, 40.2, 2], [-10.9, 33.2, 2], [-14.6, 20.6, 1], [-2.7, 16.8, 1], [10.3, 26.2, 0]], frames: { N: { wall: 2 }, E: { wall: 3 } }, storeys: { 2: [[L5, 'flats']], 3: [[5.4, 'flats'], [6.4, 'blind'], [L4, 'flats']] },
  plain: [['E', 0, null, -0.8, 4, 0, 0xa8a49a, 0.3], ['N', 0, null, -0.8, 4, 0, BLOCK, 0]],
  panes: [
    ...hall.panes, ['E', 0.9, 1.9, 0, 2.5, 0.1, BIG, SMALL, 1], ['E', 3, 5.1, 0.1, 2.5, 0.06, BIG, SMALL, 2], ['E', 8, 10.4, 0.1, 2.7, 0.06, BIG, CLOTHES, 1], ['E', 12.3, 15.2, 0.35, 2.75, 0.06, BIG, SMALL, 1],
    ['N', 1, 2.2, 0, 2.4, 0.05, BIG, SMALL, 1], ['N', 2.8, 6, 0.75, 2.75, 0.06, BIG, SMALL, 2], ['N', 6.8, 9.9, 0.1, 2.75, 0.06, BIG, CAFE, 3], ['N', 10.4, L5, 0.1, 2.6, 0.06, BIG, BAKERY, 2],
  ],
  boxes: [
    ...hall.boxes, ['E', 0, 0.9, -0.4, 3.1, 0, 0.1, 0xa82c22], ['E', 1.9, 2.75, -0.4, 3.1, 0, 0.1, 0xa82c22], ['E', 0, 2.75, 3.3, 3.75, 0, 0.2, 0x211c1b], ['E', 2.75, 3, -0.4, 3.75, 0, 0.12, 0x2a2826], ['E', 5.1, 5.35, -0.4, 3.75, 0, 0.12, 0x2a2826], ['E', 2.75, 5.35, 2.55, 3.75, 0, 0.1, 0x8f918c],
    ['E', 7.6, 8, -0.4, 3.75, 0, 0.18, 0x201d1c], ['E', 10.4, 11.5, -0.4, 3.75, 0, 0.18, 0x201d1c], ['E', 8, 10.4, 2.75, 3.75, 0, 0.18, 0x201d1c], ['E', 11.6, 12.2, -0.4, 3.8, 0, 0.14, BLOCK], ['E', 15.3, L4 + 0.14, -0.4, 3.8, 0, 0.14, BLOCK], ['N', -0.14, 0.9, -0.4, 3.8, 0, 0.14, BLOCK], ['N', 2.3, 2.75, -0.4, 3.8, 0, 0.14, BLOCK], ['N', 6.1, 6.7, -0.4, 3.8, 0, 0.14, BLOCK], ['N', 6.7, 10, 2.8, 3.7, 0, 0.12, 0x2b2927], ['N', 10, 10.4, -0.4, 3.8, 0, 0.16, 0x3c2a1e], ['N', 10.4, L5, 2.65, 3.7, 0, 0.16, 0x3c2a1e], ['N', 6.8, 9.9, 0.1, 0.75, 0.06, 0.1, 0xe4e2dc],
    ['N', 6.3, 7.3, 3, 3.6, 0.14, 0.5, 0xd5d3cc], ...up(6, (k) => (k % 2 ? [['E', 11.2, 13, 4.1 + 3.05 * k, 6.75 + 3.05 * k, 0, 0.03, 0xa8503f]] : [['E', 7.2, 8.8, 4.1 + 3.05 * k, 6.75 + 3.05 * k, 0, 0.03, 0xa8503f]])),
    ...shade('N', 8.4, 3, 0xb5603e, 1.7), ['N', 7.4, 9.4, 2.74, 2.97, 2, 4, 0xe9dfcc],
  ],
  boards: [
    ['E', 12.1, 15.4, 2.95, 3.6, 0.18, 'opap', 0.9], ['N', 0.9, 6.2, 2.95, 3.65, 0.18, 'opap', 0.9], ['E', 12.4, 13.3, 0.5, 2.7, 0.1, 'screen', 0.9], ['N', 3.3, 5.9, 0.85, 2.3, 0.1, 'allwyn', 0.6], ['N', 1.1, 2.1, 2.45, 2.9, 0.07, 'grey'],
    ['E', 0.05, 2.7, 2.55, 3.3, 0.22, 'keys', 0.5], ['E', 0.12, 0.8, 0.4, 2.4, 0.12, 'spanner'], ['E', 1.98, 2.68, 0.4, 2.4, 0.12, 'spanner'], ['E', 3.05, 5.05, 2.7, 3.6, 0.12, 'spiral', 0.1], ['E', 6.7, 7.55, 0.3, 2.9, 0.05, 'bills'], ['E', 8.4, 9.9, 2.95, 3.55, 0.2, 'white', 0.7], ['E', 9.2, 10.3, 0.2, 1.3, 0.1, 'five', 0.3], ['N', 10.7, 12, 3, 3.65, 0.85, 'oven', 0.2, 'cloth'], ['N', 10.45, 12.45, 0.1, 1.2, 0.1, 'loaves', 0.4],
  ],
  pictures: {
    opap: BET, screen: [100, 240, (g, w, h) => { const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#1a4fc0'), f.addColorStop(0.5, '#3f9ae8'), f.addColorStop(1, '#1a3f9a'), (g.fillStyle = f), g.fillRect(0, 0, w, h), (g.fillStyle = 'rgba(235,245,255,.7)'), g.beginPath(), g.ellipse(50, 80, 26, 40, 0.3, 0, 7), g.fill(); }],
    allwyn: [250, 140, (g, w, h) => { ground(g, w, h, '#1b2028'), (g.fillStyle = '#d9a92c'), g.fillRect(24, 14, 96, 42), (g.fillStyle = '#3a78c8'), g.beginPath(), g.arc(66, 92, 17, 0, 7), g.fill(), says(g, 'allwyn', 158, 92, 140, 'soft', 42, '#eef1f4'), (g.fillStyle = '#4a9ad8'), g.beginPath(), g.ellipse(200, 126, 30, 12, 0, 0, 7), g.fill(); }], grey: [90, 40, (g, w, h) => { ground(g, w, h, '#c4c6c4'), (g.fillStyle = '#7a7c7a'); for (let k = 0; k < 3; k++) g.fillRect(10, 8 + k * 10, 68 - k * 12, 4); }],
    keys: [280, 80, (g, w, h) => { ground(g, w, h, '#a82c22'), (g.fillStyle = '#211c1b'), g.fillRect(0, 0, w, 32), (g.fillStyle = '#d8d2c6'); for (let k = 0; k < 7; k++) g.fillRect(16 + k * 13, 12, 9, 8); (g.fillStyle = '#d8382c'), g.beginPath(), g.ellipse(w * 0.52, 18, 20, 9, -0.5, 0, 7), g.fill(), says(g, 'ΤΣΑΓΚΑΡΑΔΙΚΟ', w * 0.29, 57, w * 0.5, 'tight', 27, '#f2ece0'), says(g, 'ΚΛΕΙΔΑΡΑΔΙΚΟ', w * 0.76, 57, w * 0.44, 'tight', 27, '#f2ece0'); }],
    spanner: [60, 170, (g, w, h) => { ground(g, w, h, '#a82c22'), (g.strokeStyle = '#ece6da'), (g.lineWidth = 7), g.beginPath(), g.arc(30, 34, 14, 0, 7), g.moveTo(30, 48), g.lineTo(30, 140), g.moveTo(30, 122), g.lineTo(44, 122), g.moveTo(30, 138), g.lineTo(46, 138), g.stroke(); }],
    spiral: [210, 95, (g, w, h) => { ground(g, w, h, '#8f918c'), (g.strokeStyle = '#33342f'), (g.lineWidth = 4), g.beginPath(); for (let k = 0; k < 80; k++) g.lineTo(150 + k * 0.42 * Math.cos(k * 0.25), 48 + k * 0.42 * Math.sin(k * 0.25)); g.stroke(), (g.fillStyle = '#33342f'); for (let r = 0; r < 2; r++) for (let k = 0; k < 6; k++) g.fillRect(16 + k * 15, 30 + r * 24, 10, 12); }],
    bills: [90, 260, (g, w, h) => { ground(g, w, h, '#9d9a90'); for (let k = 0; k < 14; k++) (g.fillStyle = ['#d9d3c8', '#c0606a', '#7f97b8', '#e0d49a', '#4a4a4c'][(k * 3) % 5]), g.fillRect(4 + (k % 2) * 42 + (k % 3) * 2, 6 + (k >> 1) * 36, 38, 31), (g.fillStyle = 'rgba(40,30,40,.5)'), g.fillRect(10 + (k % 2) * 42, 14 + (k >> 1) * 36, 24, 5); }],
    white: [170, 68, (g, w, h) => { ground(g, w, h, '#eceeed'), (g.strokeStyle = '#26282a'), (g.lineWidth = 6), g.beginPath(), g.moveTo(58, 44), g.lineTo(58, 28), g.arc(71, 26, 12, Math.PI, 0), g.lineTo(83, 40), g.moveTo(83, 28), g.arc(96, 26, 12, Math.PI, 0), g.lineTo(108, 44), g.stroke(), (g.fillStyle = '#26282a'); for (let k = 0; k < 6; k++) g.fillRect(48 + k * 13, 50, 9, 7); }], five: [110, 110, (g, w, h) => { ground(g, w, h, '#3a3230'), (g.strokeStyle = '#d8c2a8'), (g.lineWidth = 15), g.beginPath(), g.arc(56, 68, 26, -1.9, 2.4), g.moveTo(44, 42), g.lineTo(46, 14), g.lineTo(84, 14), g.stroke(); }],
    oven: [220, 86, (g, w, h) => { ground(g, w, h, '#45464a'), (g.fillStyle = '#d9a43a'), g.beginPath(), g.ellipse(w / 2, h / 2, 96, 34, 0, 0, 7), g.fill(), (g.fillStyle = '#4a2c18'); for (let k = 0; k < 8; k++) g.fillRect(w / 2 - 66 + k * 17, 36 + (k % 2) * 3, 12, 15); }], loaves: [220, 120, (g, w, h) => { ground(g, w, h, '#4a3322'); for (let r = 0; r < 3; r++) { (g.fillStyle = '#8a6a48'), g.fillRect(0, 34 + r * 40, w, 5); for (let k = 0; k < 7; k++) (g.fillStyle = ['#c98a42', '#b8742f', '#daa45a'][(k + r) % 3]), g.beginPath(), g.ellipse(17 + k * 31, 26 + r * 40, 14, 9, 0, 0, 7), g.fill(); } }],
  },
  cloths: [['N', 10.1, L5, 3.7, 1.4, 0.75, 0x45464a, 0.22]],
  street: [['clear', 'E', 13.6, 2, 1.3, 'tree']],
  glows: [['E', 1.4, 1.4, 2.4, 2.4, 2, 1.3], ['E', 9.2, 1.4, 2.8, 2.6, 2.3, 1.5], ['E', 13.8, 1.4, 3.2, 2.6, 2.4, 1.7], ['N', 4, 1.4, 4.4, 2.6, 2.4, 1.7], ['N', 11.4, 1.4, 2.4, 2.5, 2.3, 1.6]],
};

// ---- round the corner in Ναυαρίνου: the shop in sea green and the lit shelves under the beige house
const L6 = 11.23, L7 = 7.36, BEIGE = 0xd9cdb7;
const shelves = {
  name: 'navarinou-svolou shelves', at: AT, seed: 10627, levels: 8, gf: 4, fh: 3.05, back: 0, first: 1, paint: BEIGE, worn: 0.25, slab: [0.22, 0xe4dbc8], flats: { rail: 'bars', iron: 0xc9c2b4, cloth: 0xcfc3a8 },
  ring: [[-13.4, 24.7, 2], [-14.5, 25.1, 2], [-14.3, 29.4, 0], [-27.7, 34.5, 1], [-29.1, 30.3, 1], [-25.3, 24, 1], [-14.6, 20.6, 0]], frames: { W: { wall: 4 }, N: { wall: 5 } }, storeys: { 4: [[1.6, 'blind'], [L7, 'flats']], 5: [[8.4, 'flats'], [L6, 'blind']] },
  plain: [['N', 0, null, -0.8, 4, 0, 0x2f2823, 0], ['W', 0, null, -0.8, 4, 0, 0xb5aa96, 0.4]],
  panes: [['N', 0, 1.6, 0.1, 2.6, 0.06, BIG, BAKERY, 1], ['N', 2.4, 5.2, 0.5, 2.6, 0.1, BIG, OFFICE, 2], ['N', 6.1, 8.6, 0.1, 2.8, 0.06, BIG, SMALL, 2], ['N', 8.9, 10.9, 0.1, 2.8, 0.06, BIG, SMALL, 2], ['W', 0.8, 3.2, 0.1, 2.7, 0.06, BIG, SMALL, 2], ['W', 4, 6.8, 0.1, 2.7, 0.06, BIG, CAFE, 2], ...up(7, (k) => [['N', 9.2, 10.4, 4.95 + 3.05 * k, 6.35 + 3.05 * k, 0.05, BIG, OFFICE, 2, k + 1]])],
  boxes: [
    ['N', 0, 1.7, 2.65, 3.7, 0, 0.16, 0x3c2a1e], ['N', 1.75, 2.35, -0.4, 3.7, 0, 0.16, 0x4f9a8c], ['N', 5.25, 5.75, -0.4, 3.7, 0, 0.16, 0x4f9a8c], ['N', 2.35, 5.25, 2.65, 3.7, 0, 0.16, 0x4f9a8c], ['N', 2.35, 5.25, -0.4, 0.45, 0, 0.16, 0xd9dcd8], ['N', 5.75, 6.05, -0.4, 3.7, 0, 0.14, 0x211c19], ['N', 8.62, 8.88, -0.4, 3.7, 0, 0.14, 0x211c19], ['N', 10.95, L6, -0.4, 3.7, 0, 0.14, 0x211c19],
    ...[[6.1, 8.6], [8.9, 10.9]].flatMap(([a, z]) => [0.8, 1.45, 2.1].map((v) => ['N', a, z, v, v + 0.05, 0.08, 0.2, 0xe0b878])), ['W', 0, L7, 2.8, 3.5, 0, 0.12, 0x5a5148], ['W', 3.3, 3.9, -0.4, 2.8, 0, 0.12, 0x8a8070],
  ],
  cloths: [['N', 5.8, L6, 3.65, 1.5, 0.8, 0x57514b, 0.22]],
  boards: [['N', 2.6, 5, 2.85, 3.55, 0.2, 'sea', 0.4], ['N', 7.9, 9, 2.95, 3.55, 0.8, 'mark', 0, 'cloth']],
  pictures: { sea: [240, 70, (g, w, h) => { ground(g, w, h, '#4f9a8c'), (g.fillStyle = '#1f3f3a'); for (let k = 0; k < 6; k++) g.fillRect(24 + k * 33, 12, 24, 18), g.fillRect(24 + k * 33, 40, 24, 12); }], mark: [90, 60, (g, w, h) => { ground(g, w, h, '#57514b'), (g.strokeStyle = '#e4ded0'), (g.lineWidth = 4), g.beginPath(), g.arc(45, 30, 22, 0, 7), g.moveTo(45, 14), g.lineTo(45, 46), g.stroke(); }] },
  glows: [['N', 3.8, 1.4, 3, 2.4, 1.9, 1], ['N', 7.4, 1.4, 2.8, 2.7, 2.5, 1.9], ['N', 9.9, 1.4, 2.4, 2.7, 2.5, 1.9]],
};

// ---- 4all, black with a red line, under the blue-grey house with the round corner
const STEEL = 0x8b93a4, INK = 0x35373d, L8 = 17.38, L9 = 12.5, BLUE = 12.2;
const DISC = (g, x, z, r) => { (g.fillStyle = '#d23c2c'), g.beginPath(), g.arc(x, z, r, 0, 7), g.fill(), says(g, '4all', x, z, r * 1.7, 'fat', r * 0.95, '#f4efe8'); };
const four = {
  name: 'navarinou-svolou 4all', at: AT, seed: 9403, levels: 7, gf: 3.9, fh: 3.05, back: 0, first: 1, paint: STEEL, worn: 0.2, slab: [0.26, 0xc3c8d0], flats: { rail: 'bars', iron: 0xd2d5da, cloth: 0xb9bcc0 },
  ring: [[-51.6, -3.7, 0], [-44.4, -13.1, 1], [-30.4, -2.8, 1], [-37.9, 7.2, 1], [-46.7, 10.1, 0]], frames: { N: { wall: 1 }, E: { wall: 2 }, S: { wall: 3 } }, storeys: { 1: [[4.4, 'flats'], [7.2, 'blind'], [BLUE, 'flats'], [L8, 'flats', { tint: 0xe2cf9c }]], 2: [[8.6, 'flats'], [L9, 'blind']] },
  plain: [['N', 0, null, -0.8, 3.9, 0, 0xe2ded4, 0.1], ['E', 0, null, -0.8, 3.9, 0, INK, 0]],
  panes: [
    ['N', 1, 3, 0.1, 2.6, 0.08, BIG, SMALL, 2], ['E', 9.2, 11.5, 0.9, 2.5, 0.08, BIG, SMALL, 2], ['N', 3.9, 6.6, 0.9, 2.7, 0.06, BIG, CAFE, 2], ['N', 7, 8.6, 0.1, 2.7, 0.06, BIG, CAFE, 2], ['N', 9.2, 11.8, 0.9, 2.7, 0.06, BIG, CAFE, 2], ['N', 13, 16.6, 0.1, 2.7, 0.06, BIG, SMALL, 2],
    ...up(6, (k) => [['N', 5, 6.6, 4.75 + 3.05 * k, 6.3 + 3.05 * k, 0.06, BIG, OFFICE, 2, k + 1], ['E', 10, 11.6, 4.75 + 3.05 * k, 6.3 + 3.05 * k, 0.06, BIG, OFFICE, 2, k + 1]]),
  ],
  boxes: [
    ['N', -0.1, 3.5, 2.7, 3.7, 0, 0.16, INK], ['N', -0.1, 0.95, -0.4, 2.7, 0, 0.16, INK], ['N', 3.05, 3.5, -0.4, 2.7, 0, 0.16, INK], ['E', 6, L9 + 0.1, 2.7, 3.7, 0, 0.1, INK], ['N', -0.1, 3.5, 2.6, 2.72, 0.16, 0.24, 0xc8382a], ['E', 9, L9 + 0.1, 2.6, 2.72, 0.1, 0.24, 0xc8382a],
    ...up(6, (k) => [['N', 4.8, 6.8, 4.55 + 3.05 * k, 4.7 + 3.05 * k, 0, 0.14, 0xc3c8d0], ['E', 9.8, 11.8, 4.55 + 3.05 * k, 4.7 + 3.05 * k, 0, 0.14, 0xc3c8d0], ...(k % 2 ? [['N', 5, 6.6, 5.4 + 3.05 * k, 6.3 + 3.05 * k, 0.06, 0.11, 0xeceae4]] : [['E', 10, 11.6, 5 + 3.05 * k, 6.3 + 3.05 * k, 0.06, 0.11, 0xeceae4]])]),
    ['N', 3.5, 3.85, -0.4, 3.7, 0, 0.14, 0xe9e6de], ['N', 6.65, 6.95, -0.4, 3.7, 0, 0.14, 0xe9e6de], ['N', 8.65, 9.15, -0.4, 3.7, 0, 0.14, 0xe9e6de], ['N', 11.85, 12.4, -0.4, 3.7, 0, 0.14, 0xe9e6de], ['N', 12.5, L8, 2.8, 3.6, 0, 0.12, 0xc9b98a], ['E', 7.4, 8.3, 2.5, 3.1, 0.1, 0.5, 0xd5d3cc],
    // the glass screens and folded green umbrellas of the café
    ...up(5, (k) => [['N', 4 + k * 2, 4.08 + k * 2, -0.2, 1.75, 2.6, 2.68, 0x2b2e2f]]), ['N', 4, 12.1, -0.2, 0.35, 2.62, 2.66, 0x2b2e2f], ...[6.6, 10.4].flatMap((u) => [['N', u - 0.16, u + 0.16, 1.3, 3.1, 2, 2.32, 0x24604a], ['N', u - 0.03, u + 0.03, -0.2, 3.3, 2.13, 2.19, 0x8d8a82]]),
  ],
  cloths: [['E', 8.6, 12.4, 2.98, 1.1, 0.3, 0x55585e, 0.16]],
  rails: [['N', 4.05, 12, 0.35, 1.35, 2.64, 'glass', 0x9fb0a8]],
  boards: [
    ['N', 0.1, 3.4, 2.78, 3.62, 0.2, 'band', 0.8], ['E', 7.6, 9.6, 3.05, 3.65, 0.16, 'word', 0.8], ['E', 11.2, 12, 3.05, 3.65, 0.16, 'disc', 0.7], ['E', 6.6, 8.6, 0.1, 2.6, 0.06, 'art'], ['E', 0.6, 5.8, 0, 3.2, 0.06, 'mural'], ['E', 9.25, 11.45, 0.95, 1.5, 0.12, 'word', 0.5],
  ],
  pictures: {
    band: [380, 96, (g, w, h) => { ground(g, w, h, '#35373d'), DISC(g, 46, 50, 38), DISC(g, w - 46, 50, 38), says(g, '4all', w / 2, 50, 160, 'fat', 72, '#d8412f'); }], word: plate(210, 62, '#35373d', [['4all', 0.5, 'fat', 56, '#d8412f']]), disc: [90, 68, (g, w, h) => { ground(g, w, h, '#35373d'), DISC(g, 45, 34, 31); }],
    art: [210, 260, (g, w, h) => { ground(g, w, h, '#35373d'), DISC(g, 60, 36, 30), scrawl(g, 26, w - 90, h * 0.6, 90, '#4fa08e', 24), scrawl(g, 26, w - 90, h * 0.6, 90, '#d99a9a', 7), scrawl(g, 40, w - 110, h * 0.88, 30, '#c8cac6', 5); }],
    mural: [440, 270, (g, w, h) => { ground(g, w, h, '#3d3f46'), (g.fillStyle = '#c8553a'), g.beginPath(), g.moveTo(20, 20), g.lineTo(170, 0), g.lineTo(130, 120), g.fill(), (g.fillStyle = '#4a8ac0'), g.beginPath(), g.moveTo(0, 90), g.lineTo(120, 130), g.lineTo(40, 250), g.fill(), (g.fillStyle = '#d9d4c4'), g.beginPath(), g.moveTo(170, 40), g.lineTo(260, 90), g.lineTo(150, 170), g.fill(), scrawl(g, 40, 220, h * 0.72, 70, '#d9c04a', 12), scrawl(g, 250, 140, h * 0.5, 100, '#6ab0a0', 16), scrawl(g, 250, 130, h * 0.5, 100, '#2a2c30', 4), scrawl(g, 60, 300, h * 0.93, 20, '#cfd2cf', 4); }],
  },
  street: [['clear', 'N', 1.4, 2.2, 1.4, 'tree']],
  glows: [['N', 2, 1.4, 2.4, 2.4, 2.5, 1.9], ['E', 10.4, 1.4, 2.6, 2.4, 2.5, 1.9], ['N', 6.6, 1.5, 5, 2.6, 1.9, 1]],
};

// ---- the blue house of Aroma
const L10 = 8.88, L11 = 10.59, FLAG = 0x6f8fc0;
const way = entrance('S', 4.9, 7.1, 3, { wood: 0xb5b2a8, leaves: 2, glass: 0.03, light: 0.5, jamb: 0x8f8b80 });
const aroma = {
  name: 'navarinou-svolou aroma', at: AT, seed: 29529, levels: 7, gf: 4, fh: 3.05, back: 0, first: 1, paint: 0xe6e2d8, worn: 0.2, slab: [0.24, 0xeae6dc], flats: { rail: 'bars', iron: 0xb5b2a8, cloth: 0xc9c2b0 },
  ring: [[27.8, 20, 1], [24.3, 10, 1], [40.9, 4.6, 0], [44.3, 14.2, 0], [35, 25.2, 1]], frames: { W: { wall: 0 }, N: { wall: 1 }, S: { wall: 4 } }, storeys: { 0: [[L11, 'flats']], 1: [[17.45, 'flats']], 4: [[4.9, 'flats', { tint: FLAG }], [L10, 'flats']] },
  plain: [['S', 0, null, -0.8, 4, 0, 0x8f8b80, 0.2], ['W', 0, null, -0.8, 4, 0, 0xdcd8ce, 0.1], ['N', 0, null, -0.8, 4, 0, 0xc4beb0, 0.4]],
  panes: [...way.panes, ['S', 0.8, 4.2, 0.15, 2.65, 0.08, BIG, SMALL, 2], ['S', 7.4, 8.7, 1.1, 2.7, 0.06, BIG, SMALL, 1], ['W', 6.6, 9.8, 0.1, 2.7, 0.06, BIG, CLOTHES, 2], ['W', 1.4, 5.6, 0.1, 2.7, 0.06, BIG, CLOTHES, 3], ['N', 1.2, 5, 0.1, 2.7, 0.06, BIG, SMALL, 2], ['N', 6.6, 10.4, 0.1, 2.7, 0.06, BIG, CAFE, 2], ['N', 12, 15.8, 0.1, 2.7, 0.06, BIG, SMALL, 2]],
  boxes: [
    ...way.boxes, ['S', 0, 0.7, -0.4, 3.7, 0, 0.16, 0x54326a], ['S', 4.25, 4.5, -0.4, 3.7, 0, 0.16, 0x54326a], ['S', 0.7, 4.25, 3.3, 3.7, 0, 0.16, 0x2f2238], ['S', 0, L10, 3.75, 3.98, 0, 0.8, 0x7a7870], ['S', 7.3, L10, -0.4, 1, 0, 0.14, 0xe6e2d8], ['S', 0.2, 0.42, 2.5, 2.62, 0.16, 0.3, 0xffd9f0],
    ...[0.5, 5.8, 10].map((u) => ['W', u, u + 0.55, -0.4, 3.7, 0, 0.18, 0xeeebe3]), ['W', 1.05, 5.8, 2.8, 3.6, 0, 0.14, 0xd5d1c6], ['W', 6.35, 10, 2.8, 3.6, 0, 0.14, 0xd5d1c6], ...[0.4, 5.4, 10.8, 16.3].map((u) => ['N', u, u + 0.5, -0.4, 3.7, 0, 0.16, 0xb0aa9c]), ['N', 0.4, 16.8, 2.85, 3.5, 0, 0.1, 0x6a655c],
  ],
  boards: [['S', 0.8, 4.2, 2.68, 3.28, 0.2, 'aroma', 0.7], ['W', 6.6, 9.8, 2.9, 3.5, 0.18, 'pale', 0.3]],
  pictures: { aroma: [340, 60, (g, w, h) => { ground(g, w, h, '#33281c'), (g.fillStyle = '#8a6f2e'), g.fillRect(0, 0, w, 5), g.fillRect(0, h - 5, w, 5), says(g, 'Aroma', w * 0.52, h * 0.52, w * 0.6, 'didot', 46, '#e8d27a'); }], pale: glare('#e2dfd6', '#55585a', 300) },
  glows: [['S', 2.5, 1.4, 3.4, 2.6, 2.1, 1.4], ['W', 3.5, 1.4, 4, 2.6, 2, 1.1], ['W', 8.2, 1.4, 3.2, 2.6, 2, 1.1]],
};

export const PORTRAITS = { '23_27': { 8244: pink, 31592: grey, 31593: grill, 29528: opap, 10627: shelves, 9403: four, 29529: aroma } };
