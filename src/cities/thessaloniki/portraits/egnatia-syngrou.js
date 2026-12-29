// Εγνατία and Συγγρού, measured on panoramas of 23 May 2026, a Saturday, and 11 August 2026, a Tuesday (mapillary 1768664290607693, 1929784604400121, 832493849520402, 2173059983251398, 4671960123032212, 2089164978365042, 1024305530683687, 1294636392593288, 27067892226217088).
// The upright signs MINERVA PREMIER and MODERN REVIVAL hang on these houses already, see egnatia.js.
import { BIG, CAFE, CLOTHES, OFFICE, PHARMACY, SMALL, ground, plate, says } from './draw.js';

const AT = [-44, -605], up = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat();
/** Letters that the photographs do not let one read. */
const glare = (back, col, wide = 220) => [wide, 60, (g, w, h) => { ground(g, w, h, back), (g.fillStyle = col); for (let k = 0; k < 8; k++) g.fillRect(w * (0.1 + k * 0.1), h * (0.36 + 0.06 * (k % 2)), w * 0.075, h * (0.34 - 0.08 * (k % 3))); }];
/** A line of paint that says nothing. */
const scrawl = (g, x0, wide, y0, high, col, thick) => { (g.strokeStyle = col), (g.lineWidth = thick), (g.lineJoin = g.lineCap = 'round'), g.beginPath(); for (let k = 0; k <= 26; k++) { const t = k * 1.35 + x0, x = x0 + (wide * k) / 26 + high * 0.35 * Math.sin(t), y = y0 + high * 0.5 * Math.cos(t * 1.1); g[k ? 'lineTo' : 'moveTo'](x, y); } g.stroke(); };
const slats = (g, x, y, w, h, col) => { (g.fillStyle = col), g.fillRect(x, y, w, h), (g.fillStyle = 'rgba(0,0,0,.2)'); for (let v = y + 4; v < y + h - 2; v += 5) g.fillRect(x + 2, v, w - 4, 1.8); };
/** A tall window with its shutters folded back on both sides, or with a door of six panes. */
const leaves = (wall, wood, frame) => [130, 150, (g, w, h) => { ground(g, w, h, wall), slats(g, 2, 6, 30, h - 8, wood), slats(g, w - 32, 6, 30, h - 8, wood), (g.fillStyle = frame), g.fillRect(34, 4, w - 68, h - 4); for (const x of [38, 67]) for (const [y, t] of [[8, 34], [46, 48], [98, 48]]) (g.fillStyle = '#46525a'), g.fillRect(x, y, 25, t), (g.fillStyle = 'rgba(190,210,220,.35)'), g.fillRect(x, y, 25, t * 0.35); }];
const sash = (wall, frame) => [90, 140, (g, w, h) => { ground(g, w, h, wall), (g.fillStyle = frame), g.fillRect(6, 4, w - 12, h - 6); for (const x of [11, 47]) for (const [y, t] of [[9, 32], [46, 88]]) (g.fillStyle = '#55636c'), g.fillRect(x, y, 32, t), (g.fillStyle = 'rgba(200,215,225,.4)'), g.fillRect(x, y, 32, t * 0.3); }];
/** A row of small panes in white frames, as both corner houses have them under the first storey. */
const panes = (n, wall) => [n * 34, 60, (g, w, h) => { ground(g, w, h, wall); for (let k = 0; k < n; k++) { (g.fillStyle = '#f1efe9'), g.fillRect(k * 34 + 2, 3, 31, h - 6), (g.fillStyle = '#39444b'); for (const [x, y] of [[5, 7], [19, 7], [5, 31], [19, 31]]) g.fillRect(k * 34 + x, y, 11, 21); } }];
const bills = (back, n, wide = 300) => [wide, 140, (g, w, h) => {
  ground(g, w, h, back);
  for (let k = 0; k < n * 4; k++) { const x = ((k % n) * w) / n + 2 + ((k * 7) % 5), y = h * (0.12 + 0.22 * Math.floor(k / n)) + ((k * 5) % 6), a = w / n - 6, b = h * 0.2; (g.fillStyle = ['#d9d3c8', '#b9584e', '#e2ddd2', '#c79a6c', '#cfc9c0'][(k * 7 + (k >> 2)) % 5]), g.fillRect(x, y, a, b), (g.fillStyle = 'rgba(40,30,40,.5)'), g.fillRect(x + a * 0.12, y + b * 0.16, a * 0.76, b * 0.16), g.fillRect(x + a * 0.12, y + b * 0.5, a * 0.5, b * 0.1); }
}];
const cross = [70, 70, (g, w, h) => { ground(g, w, h, '#0c1a12'), (g.fillStyle = '#35e07a'), g.fillRect(w * 0.36, h * 0.08, w * 0.28, h * 0.84), g.fillRect(w * 0.08, h * 0.36, w * 0.84, h * 0.28); }];

// ---- the white corner with the telephone shop
const WHITE = 0xe4e4e1, G = 6.2, H = 4.1, y = (k) => G + H * k, NN = [2.4, 5.2, 8.1, 10.9, 13.7, 16.6], EE = [2, 5.1, 8.3, 11.4];
const white = {
  name: 'egnatia-syngrou white', at: AT, seed: 18268, levels: 3, gf: G, fh: H, back: 0, first: 9, paint: WHITE, worn: 0.1,
  ring: [[-15.5, 3.8, 1], [-23.4, 15.2, 0], [-35, 6.3, 2], [-33.3, 3.7, 2], [-36.6, 1.4, 0], [-31.2, -6.6, 1]], frames: { E: { wall: 0 }, N: { wall: 5 } }, storeys: { 0: [[13.87, 'blind']], 5: [[18.82, 'blind']] },
  plain: [['N', 0, null, -0.8, G, 0, WHITE], ['E', 0, null, -0.8, G, 0, WHITE]],
  panes: [['N', 3.1, 6, 0, 2.7, 0.06, BIG, SMALL, 2], ['N', 7.1, 10.2, 0.2, 2.6, 0.06, BIG, SMALL, 2], ['N', 11.3, 13.7, 0.3, 2.8, 0.06, BIG, SMALL, 2], ['E', 10.8, 13.5, 0.1, 2.7, 0.06, BIG, SMALL, 1], ['E', 5.9, 9.8, 0.1, 2.8, 0.06, BIG, CAFE, 2], ['E', 0.8, 4.6, 0.1, 2.8, 0.06, BIG, CAFE, 2], ['N', 14.9, 17.6, 0.1, 2.8, 0.06, BIG, SMALL, 2]],
  boxes: [
    ...[['N', 18.82], ['E', 13.87]].flatMap(([f, l]) => [[f, 0, l, G - 0.35, G - 0.05, 0, 0.35, 0xe6e6e2], [f, 0, l, y(1) + 3.55, y(1) + 3.95, 0, 0.35, 0xe6e6e2], [f, 0, l, y(2), y(2) + 0.9, -0.3, 0.06, WHITE], [f, 0, l, 5.35, 5.5, 0, 0.1, 0xe6e6e2]]),
    // the wall stands forward a little between two windows
    ...[0, 6.3, 12, 17.9].map((u) => ['N', u, u + 0.9, G, y(2) + 1.2, 0, 0.14, 0xdededb]), ...[0, 6.3, 12.97].map((u) => ['E', u, u + 0.9, G, y(2) + 1.2, 0, 0.14, 0xdededb]),
    ['N', -1.6, 18.82, 3.65, 3.85, 0, 1.6, 0x26282a], ['E', 0, 13.87, 3.65, 3.85, 0, 1.6, 0x26282a],
    ['N', 0.7, 3.1, -0.4, 3.6, 0, 0.12, 0xa3c93a], ['N', 6, 6.75, -0.4, 3.6, 0, 0.12, 0xa3c93a], ['N', 3.1, 6, 2.7, 3.6, 0, 0.12, 0xa3c93a], ['E', 13.45, 13.87, -0.4, 3.6, 0, 0.12, 0xa3c93a], ['E', 10.5, 13.5, 2.7, 3.6, 0, 0.12, 0xa3c93a],
    ['N', 6.8, 10.5, -0.4, 3.6, 0, 0.05, 0x2c2c2e], ['N', 10.6, 11.25, -0.4, 3.6, 0, 0.16, 0x86382a], ['N', 13.75, 14.4, -0.4, 3.6, 0, 0.16, 0x86382a], ['N', 11.25, 13.75, 2.85, 3.6, 0, 0.14, 0x86382a], ['N', 14.4, 18.4, -0.4, 3.6, 0, 0.05, 0x33302e],
    ...[2.9, 5.6, 12.9].map((u) => ['N', u, u + 0.85, 4, 4.6, 0.1, 0.5, 0xe2e0da]),
  ],
  boards: [
    ...up(2, (k) => [...NN.map((u) => ['N', u]), ...EE.map((u) => ['E', u])].flatMap(([f, u]) => [[f, u - 0.7, u + 0.7, y(k) + 0.95, y(k) + 3.15, 0.04, 'sash'], ...(k ? [] : [[f, u - 1.05, u + 1.05, y(k) + 0.05, y(k) + 0.88, 0.06, 'lace']])])),
    ['N', 1.6, 4.4, 4.25, 5.25, 0.04, 'rows'], ['N', 5, 7.8, 4.25, 5.25, 0.04, 'rows'], ['N', 8.6, 11.8, 4.1, 5.3, 0.04, 'half'], ['N', 12.6, 15.4, 4.25, 5.25, 0.04, 'rows'], ['E', 1.4, 4.2, 4.25, 5.25, 0.04, 'rows'], ['E', 5.2, 8, 4.25, 5.25, 0.04, 'rows'], ['E', 9, 11.8, 4.25, 5.25, 0.04, 'rows'],
    ['N', 3.2, 5.9, 2.85, 3.45, 0.14, 'phones', 0.9], ['N', 1.6, 2.9, 0.1, 2.9, 0.14, 'yellow', 0.5], ['N', 6.05, 6.7, 0.2, 3, 0.14, 'strip', 0.5], ['N', 0.95, 1.4, 1.2, 3.1, 0.14, 'blue', 1], ['E', 10.8, 13.4, 2.85, 3.45, 0.14, 'phones', 0.9],
    ['N', 7, 10.3, 2.7, 3.55, 0.12, 'crest', 0.6], ['N', 11.5, 13.5, 2.95, 3.45, 0.16, 'crest', 0.5], ['E', 5.9, 9.8, 2.95, 3.5, 0.1, 'dark', 0.5],
  ],
  pictures: {
    sash: sash('#d9d9d6', '#f2f1ee'), rows: panes(4, '#d9d9d6'), half: [190, 70, (g, w, h) => { ground(g, w, h, '#d9d9d6'), (g.fillStyle = '#efeeea'), g.beginPath(), g.ellipse(w / 2, h, w * 0.49, h * 0.96, 0, Math.PI, 0), g.fill(), (g.fillStyle = '#39444b'), g.beginPath(), g.ellipse(w / 2, h, w * 0.44, h * 0.84, 0, Math.PI, 0), g.fill(), (g.fillStyle = '#efeeea'); for (const x of [0.3, 0.5, 0.7]) g.fillRect(w * x - 2, 0, 4, h); }],
    // a lattice of diamonds pierced in the stone
    lace: [150, 58, (g, w, h) => { ground(g, w, h, '#e4e4e0'), (g.strokeStyle = '#8f9290'), (g.lineWidth = 3); for (let k = 0; k < 6; k++) for (const v of [16, 42]) g.beginPath(), g.moveTo(k * 25 + 3, v), g.lineTo(k * 25 + 12, v - 11), g.lineTo(k * 25 + 21, v), g.lineTo(k * 25 + 12, v + 11), g.closePath(), g.stroke(); }],
    phones: [270, 60, (g, w, h) => { ground(g, w, h, '#9cc83a'), (g.fillStyle = '#17181a'), g.fillRect(w * 0.27, h * 0.2, w * 0.46, h * 0.6), (g.fillStyle = '#e9f5cf'); for (const x of [0.06, 0.8]) g.fillRect(w * x, h * 0.2, 16, 34), g.fillRect(w * x + 22, h * 0.34, 14, 24); }],
    yellow: [110, 230, (g, w, h) => { ground(g, w, h, '#e3cc2a'), (g.fillStyle = '#b4d24a'), g.fillRect(0, h * 0.5, w, h * 0.5); for (let k = 0; k < 4; k++) (g.fillStyle = ['#c23a4a', '#2c3a2a'][k % 2]), g.fillRect(w * 0.14, h * (0.06 + 0.24 * k), w * 0.6, 12), (g.fillStyle = '#6a50a0'), g.fillRect(w * 0.3, h * (0.13 + 0.24 * k), w * 0.4, 24); }],
    strip: [44, 190, (g, w, h) => { ground(g, w, h, '#a8cf3f'), (g.fillStyle = '#e8e04a'); for (let k = 0; k < 9; k++) g.fillRect(12, 10 + k * 20, 20, 12); }], blue: [40, 150, (g, w, h) => { ground(g, w, h, '#142a6a'), (g.fillStyle = '#58b4ff'); for (let k = 0; k < 5; k++) g.fillRect(9, 10 + k * 28, 22, 18); }],
    crest: [280, 74, (g, w, h) => { ground(g, w, h, '#e6e4de'), (g.fillStyle = '#a8332c'), g.beginPath(), g.arc(w / 2, h * 0.42, 11, 0, 7), g.fill(), g.fillRect(w / 2 - 5, h * 0.55, 10, 13), (g.fillStyle = '#5c5a56'); for (const x of [0.07, 0.62]) for (let k = 0; k < 3; k++) g.fillRect(w * x, h * (0.24 + 0.2 * k), w * 0.3 - 12 * k, 5); }], dark: glare('#2a2a2c', '#d8d2c6'),
  },
  glows: [['N', 4.5, 1.4, 3.6, 2.4, 2.6, 1.7], ['N', 12.5, 1.2, 2.6, 1.9, 1.5, 1.2], ['E', 7.8, 1.3, 3, 2.3, 1.9, 1.4]],
};

// ---- the hotel Minerva over SOLAi
const MILK = 0xe3dfd6, STONE = 0xefece4, EAVE = 0x64818f, IRON = 0x2f3133, G1 = 5.7, H1 = 3.6, y1 = (k) => G1 + H1 * k, NL = 23.04, WL = 15.54;
const DOORS = [...up(8, (k) => [['N', 1.6 + 2.84 * k]]), ['W', 2.3], ['W', 5.8], ['W', 9.6], ['W', 13.2]];
const minerva = {
  name: 'egnatia-syngrou minerva', at: AT, seed: 9452, levels: 4, gf: G1, fh: H1, back: 0, first: 9, paint: MILK, worn: 0.08,
  ring: [[-18.4, 20.6, 1], [-9.3, 8, 1], [9.6, 21.2, 0], [1, 34.3, 0]], frames: { W: { wall: 0 }, N: { wall: 1 } }, storeys: { 0: [[WL, 'blind']], 1: [[23.05, 'blind']] },
  plain: [['N', 0, null, -0.8, G1, 0, MILK], ['W', 0, null, -0.8, G1, 0, MILK]],
  panes: [['N', 2.5, 5, 0, 2.75, 0.06, BIG, CLOTHES, 2], ['N', 5.8, 8.5, 0, 2.75, 0.06, BIG, CLOTHES, 2], ['N', 9.1, 11.9, 0.3, 3, 0.06, BIG, SMALL, 2], ['N', 12.7, 15.3, 0.3, 3, 0.06, BIG, SMALL, 2], ['N', 16.2, 19.2, 0.3, 2.9, 0.06, BIG, SMALL, 2], ['N', 20.2, 22.2, 0.1, 2.7, 0.06, BIG, OFFICE, 1], ['W', 0.3, 4.4, 0.7, 2.5, 0.06, BIG, 2, 2], ['W', 5.7, 8, 0, 2.6, 0.06, BIG, CAFE, 1], ['W', 8.6, 11.8, 0.1, 2.5, 0.06, BIG, CAFE, 2], ['W', 12.6, 14.9, 0, 2.6, 0.06, BIG, OFFICE, 1]],
  boxes: [
    ['N', -2.2, NL, 3.95, 4.25, 0, 2.2, 0xd8d2c6], ['W', 0, WL, 3.95, 4.25, 0, 2.2, 0xd8d2c6], ['N', 0, NL, 5.5, 5.7, 0, 0.2, STONE], ['W', 0, WL, 5.5, 5.7, 0, 0.2, STONE],
    ...[2, 5.15, 8.6, 12, 15.45, 19.4, 22.4].map((u) => ['N', u, u + 0.55, -0.4, 3.95, 0, 0.3, STONE]), ...[4.5, 8.05, 11.9, 15].map((u) => ['W', u, u + 0.5, -0.4, 3.95, 0, 0.3, STONE]), ...[2, 8.6, 15.45, 22.4].flatMap((u) => [0.15, 0.4].map((d) => ['N', u + d - 0.05, u + d + 0.05, 3.55, 3.95, 0.3, 1.5, STONE])),
    // the eave of tin on its brackets, and the ornaments of the roof
    ['N', -1, NL, y1(3) - 0.1, y1(3) + 0.15, 0, 1.15, STONE], ['W', 0, WL + 0.4, y1(3) - 0.1, y1(3) + 0.15, 0, 1.15, STONE], ['N', -1.2, NL, y1(3) + 0.15, y1(3) + 0.55, 0, 1.3, EAVE], ['W', 0, WL + 0.4, y1(3) + 0.15, y1(3) + 0.55, 0, 1.3, EAVE], ...up(9, (k) => [['N', 0.1 + 2.84 * k, 0.28 + 2.84 * k, y1(3) - 0.65, y1(3) - 0.1, 0, 0.9, STONE]]), ...up(5, (k) => [['W', 0.6 + 3.6 * k, 0.78 + 3.6 * k, y1(3) - 0.65, y1(3) - 0.1, 0, 0.9, STONE]]),
    ...[2, 9.5, 17, 21.6].flatMap((u) => [['N', u, u + 1.2, y1(3) + 0.55, y1(3) + 1.3, -0.4, 0.2, STONE], ['N', u + 0.35, u + 0.85, y1(3) + 1.3, y1(3) + 1.6, -0.4, 0.2, STONE]]), ['W', 0.2, 1.4, y1(3) + 0.55, y1(3) + 1.3, -0.4, 0.2, STONE], ['W', 7, 8.2, y1(3) + 0.55, y1(3) + 1.3, -0.4, 0.2, STONE],
    ...up(3, (k) => DOORS.map(([f, u]) => [f, u - 1.05, u + 1.05, y1(k) - 0.12, y1(k) + 0.08, 0, 0.95, STONE])), ...DOORS.flatMap(([f, u]) => [[f, u - 0.8, u - 0.6, y1(0) - 0.4, y1(0) - 0.12, 0, 0.7, STONE], [f, u + 0.6, u + 0.8, y1(0) - 0.4, y1(0) - 0.12, 0, 0.7, STONE], [f, u - 1.05, u - 0.8, y1(0) + 0.08, y1(0) + 0.9, 0.7, 0.95, STONE], [f, u + 0.8, u + 1.05, y1(0) + 0.08, y1(0) + 0.9, 0.7, 0.95, STONE]]), ...DOORS.map(([f, u]) => [f, u - 0.75, u + 0.75, y1(2) + 2.75, y1(2) + 2.95, 0, 0.14, STONE]),
  ],
  rails: up(3, (k) => DOORS.map(([f, u]) => [f, u - (k ? 1.03 : 0.8), u + (k ? 1.03 : 0.8), y1(k) + 0.08, 0.85, 0.9, 'ornate', IRON])),
  cloths: [['W', 0.2, 4.5, 3.75, 1.9, 0.75, 0xd8d0c0, 0.05], ['W', 5.5, 8.1, 3.75, 1.7, 0.7, 0xd8d0c0, 0.05], ['W', 8.5, 11.9, 3.75, 1.9, 0.75, 0xd8d0c0, 0.05]],
  boards: [
    ...up(3, (k) => DOORS.map(([f, u]) => [f, u - 1, u + 1, y1(k) + 0.1, y1(k) + 2.7, 0.03, 'leaves'])), ...up(6, (k) => [['N', 0.5 + 3.75 * k, 3.4 + 3.75 * k, 4.5, 5.35, 0.04, 'rows']]), ...up(4, (k) => [['W', 0.5 + 3.75 * k, 3.4 + 3.75 * k, 4.5, 5.35, 0.04, 'rows']]),
    ['N', 0.1, 1.8, 0, 3.7, 0.05, 'arch', 0.05], ['N', 2.55, 5.05, 2.8, 3.4, 0.12, 'elef', 0.4], ['N', 5.8, 8.5, 2.8, 3.4, 0.12, 'elef', 0.4], ['N', 10.3, 14, 3.1, 3.85, 0.34, 'solai', 0.6], ['N', 16.2, 19.2, 3.05, 3.65, 0.1, 'heart', 0.4], ['N', 20.2, 22.2, 2.85, 3.5, 0.1, 'dim'], ['N', 20.5, 21.7, 1.3, 1.9, 0.09, 'note'],
    ['W', 0.9, 2.2, 3.12, 3.62, 0.5, 'oval', 0, 'cloth'], ['W', 9.5, 10.8, 3.12, 3.62, 0.5, 'oval', 0, 'cloth'], ['W', 12.6, 14.9, 2.75, 3.35, 0.1, 'hotel', 0.8],
  ],
  pictures: {
    leaves: leaves('#e3dfd6', '#b9bfbc', '#f1efe9'), rows: panes(4, '#e3dfd6'),
    arch: [120, 250, (g, w, h) => { ground(g, w, h, '#d9d4ca'), (g.fillStyle = '#202224'), g.beginPath(), g.moveTo(w * 0.1, h), g.lineTo(w * 0.1, h * 0.22), g.ellipse(w / 2, h * 0.22, w * 0.4, h * 0.19, 0, Math.PI, 0), g.lineTo(w * 0.9, h), g.fill(), says(g, 'OUTLET', w / 2, h * 0.3, w * 0.62, 'didot', 22, '#cfccc4'); (g.fillStyle = '#3a3f42'), g.fillRect(w * 0.16, h * 0.42, w * 0.32, h * 0.56), g.fillRect(w * 0.52, h * 0.42, w * 0.32, h * 0.56); }],
    elef: [280, 64, (g, w, h) => { ground(g, w, h, '#2f333c'), (g.fillStyle = '#d9d6cf'), g.fillRect(16, 12, 26, 40), (g.fillStyle = '#2f333c'), g.fillRect(24, 20, 10, 24), says(g, 'ΕΛΕΥΘΕΡΙΑΔΗΣ', w * 0.58, h * 0.52, w * 0.72, 'round', 30, '#e6e3dc', 400); }],
    solai: [390, 80, (g, w, h) => { ground(g, w, h, '#8f8778'), says(g, 'SOLAi', w * 0.5, h * 0.54, w * 0.7, 'round', 72, '#ffffff'); }],
    heart: [300, 60, (g, w, h) => { ground(g, w, h, '#ece8df'), (g.strokeStyle = '#c23a42'), (g.lineWidth = 6), g.beginPath(), g.moveTo(46, 50), g.bezierCurveTo(6, 26, 26, 2, 46, 20), g.bezierCurveTo(66, 2, 86, 26, 46, 50), g.stroke(), says(g, 'γκιότλη', w * 0.62, h * 0.5, w * 0.56, 'round', 38, '#4a4644'); }], dim: plate(200, 64, '#d9d4c9', [['DIM', 0.52, 'plain', 42, '#6b665d']]), note: [120, 60, (g, w, h) => { ground(g, w, h, '#e9e7e0'), (g.fillStyle = '#4a4a4a'); for (let k = 0; k < 4; k++) g.fillRect(12, 9 + k * 12, 96 - ((k * 23) % 30), 5); }],
    oval: [120, 46, (g, w, h) => { ground(g, w, h, '#d8d0c0'), (g.strokeStyle = '#6b6458'), (g.lineWidth = 3), g.beginPath(), g.ellipse(w / 2, h / 2, 44, 17, 0, 0, 7), g.stroke(), says(g, 'e', w / 2, h / 2 - 2, 30, 'soft', 32, '#6b6458'); }], hotel: plate(220, 60, '#1f2422', [['HOTEL', 0.54, 'wide', 40, '#e9e3cf']]),
  },
  street: [['planter', 'W', 4.8, 1.2], ['planter', 'W', 12.2, 1.2]],
  glows: [['N', 5.5, 1.4, 3.6, 2.7, 2.3, 1.7], ['N', 12.2, 1.4, 3.8, 2.8, 2.5, 1.9], ['N', 17.7, 1.4, 3, 2.7, 2.2, 1.5], ['W', 2.4, 1.4, 3.4, 2.8, 2, 1], ['W', 10.2, 1.4, 3.2, 2.7, 2, 1.1]],
};

// ---- the salmon house of MAN2MAN and FRATTELI TSARK
const PEACH = 0xe3cfb2, SALMON = 0xd6937a, BRICK = 0x9c4a38, G2 = 4.6, H2 = 3.9, y2 = (k) => G2 + H2 * k, PL = 26.6, AX = up(11, (k) => [1.6 + 2.34 * k]);
const salmon = {
  name: 'egnatia-syngrou salmon', at: AT, seed: 9454, levels: 5, gf: G2, fh: H2, back: 0, first: 9, paint: PEACH, worn: 0.15,
  ring: [[9.6, 21.2, 1], [31.5, 36.3, 0], [23.7, 47.3, 2], [18.8, 48.9, 2], [2.1, 37.3, 2], [2.4, 32.2, 0]], frames: { N: { wall: 0 } }, storeys: { 0: [[26.6, 'blind']] },
  plain: [['N', 0, null, -0.8, G2, 0, 0xd9d3c8]],
  panes: [['N', 6.3, 8.4, 0.1, 2.7, 0.06, BIG, CLOTHES, 1], ['N', 8.9, 10.8, 0, 2.7, 0.06, BIG, CLOTHES, 1], ['N', 11.3, 14.2, 0.1, 2.7, 0.06, BIG, CLOTHES, 2], ['N', 18, 20.8, 0.1, 2.8, 0.06, BIG, CLOTHES, 2], ['N', 21.4, 23.1, 0, 2.8, 0.06, BIG, CLOTHES, 1], ['N', 23.7, 26, 0.1, 2.8, 0.06, BIG, CLOTHES, 1], ...[18, 21.4, 23.7].map((u, k) => ['N', u, [20.8, 23.1, 26][k], 3.5, 4.3, 0.06, BIG, OFFICE, 2])],
  boxes: [
    ...AX.flatMap((u) => [['N', u - 1.17 - 0.16, u - 1.17 + 0.16, y2(0), y2(2) + 3.5, 0, 0.16, SALMON]]), ['N', PL - 0.4, PL, y2(0), y2(4), 0, 0.16, SALMON], ...[0, 1, 2, 3].map((k) => ['N', 0, PL, y2(k) - 0.2, y2(k) + 0.1, 0, k === 3 ? 0.7 : 0.25, 0xefe3cd]), ...[1, 2].map((k) => ['N', 0, PL, y2(k) + 0.1, y2(k) + 0.7, 0, 0.08, SALMON]),
    // the loggia of the last storey between two pavilions
    ['N', 5.9, 20.7, y2(3) + 0.1, y2(3) + 1, 0, 0.5, 0xefe3cd], ...up(7, (k) => [['N', 6 + 2.4 * k, 6.35 + 2.4 * k, y2(3) + 1, y2(3) + 3.2, 0.1, 0.5, 0xefe3cd]]), ['N', 0, PL, y2(3) + 3.2, y2(4) + 0.1, 0, 0.75, 0xefe3cd], ['N', 0, PL, y2(4) + 0.1, y2(4) + 0.5, 0, 1, 0xd9c8a8],
    ['N', 0, 1.4, -0.4, 4.3, 0, 0.1, 0x2b1d16], ['N', 1.5, 2.4, -0.4, 4.6, 0, 0.3, BRICK], ['N', 4.9, 5.9, -0.4, 4.6, 0, 0.3, BRICK], ['N', 2.4, 4.9, 3.6, 4.6, 0, 0.3, BRICK], ['N', 14.5, 15.2, -0.4, 4.6, 0, 0.3, BRICK], ['N', 16.9, 17.6, -0.4, 4.6, 0, 0.3, BRICK], ['N', 15.2, 16.9, 3.9, 4.6, 0, 0.3, BRICK],
    ...[5.9, 8.45, 10.85, 14.2].map((u) => ['N', u, u + 0.35, -0.4, 4.5, 0, 0.2, 0xe6e2d9]), ...[17.65, 20.85, 23.2, 26.05].map((u) => ['N', u, u + 0.5, -0.4, 4.5, 0, 0.22, 0xe6e2d9]), ['N', 6.2, 14.3, 2.75, 3.75, 0, 0.12, 0x18181a],
  ],
  rails: up(2, (k) => [3.94, 10.96, 13.3, 15.64, 22.66].map((u) => ['N', u - 1, u + 1, y2(k + 1) + 0.1, 0.85, 0.5, 'ornate', 0x3a3a38])),
  boards: [
    ...up(3, (k) => AX.map((u) => ['N', u - 0.75, u + 0.75, y2(k) + 0.75, y2(k) + 3.25, 0.1, 'leaves'])), ...AX.map((u, k) => ['N', u - 0.7, u + 0.7, y2(3) + 0.9, y2(3) + 3, 0.05, k > 1 && k < 8 ? 'shade' : 'leaves']),
    ['N', 2.4, 4.9, 0, 3.6, 0.08, 'niche'], ['N', 15.2, 16.9, 0, 3.9, 0.08, 'gate'], ['N', 6.3, 8.4, 2.8, 3.5, 0.14, 'man', 0.6], ['N', 8.75, 10.95, 2.8, 4.2, 0.24, 'mark', 0.6], ['N', 11.3, 14.2, 2.8, 3.5, 0.14, 'man', 0.6], ['N', 18, 20.8, 2.85, 3.45, 0.1, 'frat', 0.4], ['N', 23.6, 26.1, 2.85, 3.45, 0.1, 'frat', 0.4],
  ],
  pictures: {
    leaves: leaves('#e3cfb2', '#c7cbc6', '#f3f0e8'), shade: [60, 90, (g, w, h) => { ground(g, w, h, '#8a5a48'), (g.fillStyle = '#4a3a34'), g.fillRect(8, 8, w - 16, h - 8), (g.fillStyle = 'rgba(200,205,205,.4)'), g.fillRect(13, 14, 14, h - 20), g.fillRect(33, 14, 14, h - 20); }],
    niche: [120, 170, (g, w, h) => { ground(g, w, h, '#9c4a38'), (g.fillStyle = '#5e2f26'), g.beginPath(), g.moveTo(6, h), g.lineTo(6, h * 0.3), g.ellipse(w / 2, h * 0.3, w / 2 - 6, h * 0.27, 0, Math.PI, 0), g.lineTo(w - 6, h), g.fill(), slats(g, 18, h * 0.42, w - 36, h * 0.58, '#6f4a40'); }],
    gate: [90, 200, (g, w, h) => { ground(g, w, h, '#9c4a38'), (g.fillStyle = '#1f1c1b'), g.beginPath(), g.moveTo(4, h), g.lineTo(4, h * 0.24), g.ellipse(w / 2, h * 0.24, w / 2 - 4, h * 0.2, 0, Math.PI, 0), g.lineTo(w - 4, h), g.fill(), (g.strokeStyle = '#8a7a5c'), (g.lineWidth = 2), g.strokeRect(12, h * 0.42, w / 2 - 14, h * 0.55), g.strokeRect(w / 2 + 2, h * 0.42, w / 2 - 14, h * 0.55), (g.fillStyle = '#c9a35c'), g.fillRect(14, h * 0.28, w - 28, 12); }],
    man: plate(260, 70, '#161618', [['MAN2MAN', 0.52, 'slab', 38, '#efeeea']]), mark: [220, 140, (g, w, h) => { ground(g, w, h, '#161618'), (g.strokeStyle = '#efeeea'), (g.lineWidth = 6), g.beginPath(), g.moveTo(w * 0.36, h * 0.52), g.lineTo(w * 0.36, h * 0.14), g.lineTo(w * 0.5, h * 0.36), g.lineTo(w * 0.64, h * 0.14), g.lineTo(w * 0.64, h * 0.52), g.stroke(), says(g, 'MAN2MAN', w / 2, h * 0.74, w * 0.8, 'slab', 32, '#efeeea'); }],
    frat: plate(270, 64, '#e6e2d9', [['FRATTELI', 0.3, 'didot', 30, '#4a443c'], ['TSARK', 0.74, 'didot', 27, '#4a443c']]),
  },
  glows: [['N', 10.2, 1.4, 4, 2.5, 2.3, 2], ['N', 19.4, 1.4, 3.2, 2.7, 2.3, 1.8], ['N', 24.8, 1.4, 3.2, 2.7, 2.3, 1.8]],
};

// ---- the ochre corner of the hotel Modern under its canopy of iron
const OCHRE = 0xcaa868, PALE = 0xe2cf9f, WOOD = 0x9aa5ac, G3 = 5.1, H3 = 4, y3 = (k) => G3 + H3 * k, SL = 20, CL = 5.34, FL = 20.26;
const AXES = [...up(6, (k) => [['S', 1.9 + 3.25 * k]]), ['C', CL / 2], ...up(6, (k) => [['E', 1.9 + 3.3 * k]])];
const ochre = {
  name: 'egnatia-syngrou ochre', at: AT, seed: 31843, levels: 4, gf: G3, fh: H3, back: 0, first: 9, paint: OCHRE, worn: 0.15,
  ring: [[23.4, -35.2, 1], [11.5, -18.8, 1], [6.3, -17.6, 1], [-10.2, -28.9, 0], [-1.4, -41.2, 2], [1.7, -39, 2], [6.9, -34.7, 2], [6.8, -47.1, 0]], frames: { E: { wall: 0 }, C: { wall: 1 }, S: { wall: 2 } }, storeys: { 0: [[FL, 'blind']], 1: [[CL, 'blind']], 2: [[SL, 'blind']] },
  plain: [['S', 0, null, -0.8, G3, 0, 0xddd9d0], ['C', 0, null, -0.8, G3, 0, 0xddd9d0], ['E', 0, null, -0.8, G3, 0, 0xddd9d0]],
  panes: [['S', 2.6, 5.1, 0.1, 3.2, 0.06, BIG, CLOTHES, 2], ['S', 6.4, 9.1, 0.1, 3.2, 0.06, BIG, CLOTHES, 2], ['S', 10.3, 13.6, 0.9, 3.4, 0.06, BIG, CAFE, 3], ['S', 14.2, 18, 0.9, 3.4, 0.06, BIG, CAFE, 4], ['S', 18.7, 19.5, 0.6, 3.4, 0.06, BIG, CAFE, 1], ['C', 0.5, CL - 0.5, 0.9, 3.4, 0.06, BIG, CAFE, 4], ...[1, 5, 9, 13, 16.8].map((u, k) => ['E', u, u + 2.9, 0.9, 3.4, 0.06, BIG, k % 2 ? SMALL : CAFE, 3]), ['S', 0.2, 1.7, 0.1, 3.2, 0.06, BIG, SMALL, 1]],
  boxes: [
    ...[['S', SL], ['C', CL], ['E', FL]].flatMap(([f, l]) => [[f, 0, l, G3 - 0.1, G3 + 0.2, 0, 0.25, PALE], [f, 0, l, y3(2) - 0.55, y3(2) - 0.2, 0, 0.45, PALE], [f, 0, l, y3(2) - 0.2, y3(2) + 0.05, 0, 0.85, PALE], [f, 0, l, y3(3) - 0.35, y3(3), 0, 0.7, PALE], [f, 0, l, y3(3), y3(3) + 0.8, -0.3, 0.05, 0xd4b67a],
      // the canopy: beams, a lace of iron at its edge, and dirty glass on top
      [f, -1, l + 1, 4.55, 4.75, 2.95, 3.1, 0x26282a], [f, -0.6, l + 0.6, 4.75, 4.8, 0.1, 3, 0x8f8a76], ...up(Math.round(l / 1.7), (k) => [[f, 0.2 + 1.7 * k, 0.28 + 1.7 * k, 4.45, 4.75, 0, 3, 0x26282a]]), ...[1, 2].map((o) => [f, -0.4, l + 0.4, 4.6, 4.72, o, o + 0.06, 0x26282a])]),
    // ribbed pilasters over two storeys
    ...AXES.flatMap(([f, u]) => [u - 1.5, u + 1.2].flatMap((a) => [0, 0.17].map((d) => [f, a + d, a + d + 0.1, G3 + 0.2, y3(2) - 0.55, 0, 0.14, PALE]))), ...AXES.map(([f, u]) => [f, u - 0.9, u + 0.9, y3(2) + 0.5, y3(2) + 0.65, 0, 0.18, PALE]), ['S', 8.4, 11.6, y3(3) + 0.8, y3(3) + 1.5, -0.3, 0.05, PALE],
    ...[[0, 0.2], [1.75, 2.5], [5.2, 6.3], [9.2, 10.2], [13.6, 14.2], [18.05, 18.6], [19.55, 20]].map(([a, z]) => ['S', a, z, -0.4, 4.4, 0, 0.22, 0xe8e4dc]), ...[[0.2, 0.95], [3.95, 4.95], [7.95, 8.95], [11.95, 12.95], [15.95, 16.75], [19.75, 20.2]].map(([a, z]) => ['E', a, z, -0.4, 4.4, 0, 0.22, 0xe8e4dc]),
    ...[['S', 10.25, 13.6], ['S', 14.2, 18.05], ['C', 0.45, CL - 0.45], ...[1, 5, 9, 13, 16.8].map((u) => ['E', u - 0.05, u + 2.95])].flatMap(([f, a, z]) => [[f, a, z, -0.4, 0.9, 0, 0.1, WOOD], [f, a, z, 2.55, 2.67, 0, 0.12, WOOD], ...up(4, (k) => [[f, a + ((z - a - 0.1) * k) / 3, a + ((z - a - 0.1) * k) / 3 + 0.1, 0.9, 3.45, 0, 0.12, WOOD]])]),
  ],
  rails: [['S', -1, SL + 1, 4.05, 0.5, 3.08, 'ornate', 0x26282a], ['C', -1, CL + 1, 4.05, 0.5, 3.08, 'ornate', 0x26282a], ['E', -1, FL + 1, 4.05, 0.5, 3.08, 'ornate', 0x26282a], ...[5.15, 11.65, 14.9].map((u) => ['S', u - 1.05, u + 1.05, y3(1) + 0.1, 0.9, 0.5, 'ornate', 0x3a332a])],
  boards: [...up(3, (k) => AXES.map(([f, u]) => [f, u - 0.85, u + 0.85, y3(k) + 0.75, y3(k) + (k === 2 ? 2.9 : 3.15), 0.04, 'sash'])), ['C', 1.1, 4.25, 3.45, 4.4, 0.12, 'modern', 0.4], ['S', 6.5, 9, 3.4, 4.2, 0.08, 'script'], ['S', 18.7, 19.5, 2.6, 3.4, 0.24, 'red', 0.4], ['S', 10.6, 11.8, 3.6, 4.1, 0.06, 'vent'], ['S', 14.4, 15.6, 3.6, 4.1, 0.06, 'vent']],
  pictures: {
    sash: sash('#caa868', '#efe9da'), modern: [330, 100, (g, w, h) => { ground(g, w, h, '#ddd9d0'), (g.strokeStyle = '#b08a52'), (g.lineWidth = 3); for (const x of [-9, 9]) for (const r of [8, 4]) g.beginPath(), g.moveTo(w / 2 + x - r, 34), g.lineTo(w / 2 + x - r, 14), g.arc(w / 2 + x, 14, r, Math.PI, 0), g.lineTo(w / 2 + x + r, 34), g.stroke(); says(g, 'MODERN', w / 2, h * 0.56, w * 0.8, 'wide', 34, '#3a3a3c'), says(g, 'LUXURY HOTEL', w / 2, h * 0.86, w * 0.6, 'round', 17, '#5a5a5c', 400); }],
    script: [240, 76, (g, w, h) => { ground(g, w, h, '#ddd9d0'), (g.strokeStyle = '#b3ab9d'), (g.lineWidth = 4), g.beginPath(), g.moveTo(40, 58), g.bezierCurveTo(60, 0, 80, 0, 66, 58), g.bezierCurveTo(40, 66, 90, 60, 104, 34), g.bezierCurveTo(108, 70, 128, 64, 134, 36), g.bezierCurveTo(136, 74, 166, 20, 160, 74), g.bezierCurveTo(150, 30, 190, 20, 196, 56), g.stroke(); }],
    red: [50, 50, (g, w, h) => { ground(g, w, h, '#f0eee8'), (g.strokeStyle = '#7d2a2a'), (g.lineWidth = 6), g.strokeRect(3, 3, w - 6, h - 6), (g.fillStyle = '#a83a32'), g.beginPath(), g.arc(w / 2, h * 0.44, 11, 0, 7), g.fill(); }], vent: [80, 36, (g, w, h) => { ground(g, w, h, '#8d8b85'), slats(g, 4, 4, w - 8, h - 8, '#6f6e6a'); }],
  },
  glows: [['S', 7.7, 1.5, 3, 2.7, 2.2, 1.5], ['S', 14, 1.6, 3.8, 2.8, 2.1, 1.1], ['C', 2.6, 1.6, 3.4, 2.8, 2.1, 1.1], ['E', 9, 1.6, 4, 2.7, 2.1, 1.3]],
};

// ---- Hondos Center: three shafts with reeds and hanging plants
const IVORY = 0xe6e0d2, BAYS = [[1.1, 4.4], [5.3, 9.1], [10, 13.6]], HL = 15.17;
const hondos = {
  name: 'egnatia-syngrou hondos', at: AT, seed: 31835, levels: 6, gf: 4.7, fh: 3.7, back: 0, first: 9, paint: IVORY,
  ring: [[-16.1, -46.7, 2], [-14, -45.2, 2], [-7.1, -54.9, 2], [1.9, -48.6, 2], [-2.4, -42.4, 2], [-1.4, -41.2, 0], [-10.2, -28.9, 1], [-22.7, -37.5, 0]], frames: { S: { wall: 6 } }, storeys: { 6: [[HL, 'blind']] },
  plain: [['S', 0, null, -0.8, 4.7, 0, IVORY, 0]], panes: BAYS.map(([a, z], k) => ['S', a, z, 0.1, 3.1, 0.06, BIG, k ? SMALL : CLOTHES, 3]),
  boxes: [
    ...BAYS.flatMap(([a, z]) => [[a - 0.12, a], [z, z + 0.12]].map(([p, q]) => ['S', p, q, -0.2, 3.2, 0, 0.12, 0x2b2725])), ...BAYS.map(([a, z]) => ['S', a, z, 3.1, 3.25, 0, 0.12, 0x2b2725]),
    // the wall is built out round the shafts, so that they lie deep in it
    ...[[0, 1.1], [4.4, 5.3], [9.1, 10], [13.6, HL]].map(([a, z]) => ['S', a, z, 4.5, 21.2, 0, 0.55, IVORY]), ['S', 0, HL, 21.2, 24, 0, 0.55, IVORY], ['S', 0, HL, 3.6, 4.7, 0, 0.55, IVORY], ...up(3, (k) => BAYS.map(([a, z]) => ['S', a, z, 8.7 + 4.15 * k, 9 + 4.15 * k, 0, 0.45, 0x8a8172])),
    ...[0.5, 4.8, 9.5, 14.2].map((u) => ['S', u, u + 0.14, 2.7, 3.1, 0, 0.14, 0x3a3532]),
  ],
  boards: [...up(4, (k) => BAYS.map(([a, z]) => ['S', a, z, 4.75 + 4.15 * k, (k === 3 ? 8.9 : 8.7) + 4.15 * k, 0.04, 'reeds'])), ...up(4, (k) => BAYS.map(([a, z], n) => ['S', a + 0.1 * n, z - 0.12 * ((n + k) % 3), 3.95 + 4.15 * k + (k ? 0 : 0.6), 5.15 + 4.15 * k, 0.6, 'green'])), ['S', 9.9, 13.7, 3.7, 4.5, 0.58, 'name', 0.4], ['S', 4.45, 5.25, 1.5, 2.1, 0.08, 'plate']],
  pictures: {
    reeds: [150, 170, (g, w, h) => { ground(g, w, h, '#5e5247'); for (let k = 0; k < 40; k++) (g.fillStyle = ['#8b7a68', '#a3937e', '#6f6054', '#b7a88f'][(k * 7) % 4]), g.fillRect(k * 3.8, 0, 2.2, h); (g.fillStyle = 'rgba(30,25,22,.5)'), g.fillRect(w * 0.32, h * 0.2, 5, h * 0.8), g.fillRect(w * 0.66, h * 0.2, 5, h * 0.8); }],
    green: [150, 50, (g, w, h) => { ground(g, w, h, '#4a5a34'); for (let k = 0; k < 90; k++) (g.fillStyle = ['#5f7a3c', '#7c9a4e', '#38482a', '#6d8a44'][(k * 5) % 4]), g.beginPath(), g.ellipse((k * 37) % w, (k * 17) % h, 9, 4, k, 0, 7), g.fill(); }],
    name: plate(380, 80, '#e6e0d2', [['Hondos Center', 0.52, 'slab', 48, '#a8443a']]), plate: plate(40, 30, '#2b2725', []),
  },
  street: [['planter', 'S', 14.3, 0.9], ['planter', 'S', 9.5, 0.9]],
  glows: [['S', 2.7, 1.4, 3, 2.5, 2, 1.4], ['S', 7.2, 1.4, 3.4, 2.7, 2.2, 1.5], ['S', 11.8, 1.4, 3.4, 2.7, 2.2, 1.5]],
};

// ---- the yellow house behind the kiosk
const CORN = 0xcfb273, G4 = 4.7, H4 = 3.7, y4 = (k) => G4 + H4 * k, CC = 19.51;
const corn = {
  name: 'egnatia-syngrou corn', at: AT, seed: 18724, levels: 4, gf: G4, fh: H4, back: 0, first: 9, paint: CORN, worn: 0.35,
  ring: [[-36.6, 1.4, 2], [-52.8, -9.7, 0], [-47.5, -17.4, 1], [-31.2, -6.6, 0]], frames: { N: { wall: 2 } }, storeys: { 2: [[19.55, 'blind']] },
  plain: [['N', 0, null, -0.8, G4, 0, 0x4a4540]],
  panes: [['N', 8, 11.6, 0.1, 2.8, 0.06, BIG, PHARMACY, 2], ['N', 14.7, 16.5, 0.1, 2.7, 0.06, BIG, SMALL, 1], ['N', 16.9, 19.2, 0.1, 2.7, 0.06, BIG, SMALL, 1], ['N', 4.6, 7.3, 0.1, 2.8, 0.06, BIG, SMALL, 2]],
  boxes: [
    ...up(3, (k) => [['N', 0, CC, y4(k) - 0.15, y4(k) + 0.1, 0, 0.18, 0xe0c88f]]), ['N', 7.6, 11.9, y4(0), y4(3) - 0.1, 0, 0.8, CORN], ['N', 0, CC, y4(3) - 0.1, y4(3) + 0.25, 0, 0.6, 0xe0c88f], ['N', 7.2, 12.3, y4(3) + 0.25, y4(3) + 1.1, -0.3, 1, 0xdcc182], ...[0, 6, 13, 18.9].map((u) => ['N', u, u + 0.6, y4(3) + 0.25, y4(3) + 0.9, -0.3, 0.1, 0xe0c88f]),
    ...up(3, (k) => [2.4, 5.6, 14.2, 17.3].map((u) => ['N', u - 1, u + 1, y4(k) + 0.02, y4(k) + 0.2, 0, 0.9, 0xe0c88f])), ...[[7.5, 8], [11.6, 12.1], [13.9, 14.6], [16.5, 16.9], [19.2, 19.5], [0, 0.4]].map(([a, z]) => ['N', a, z, -0.4, 4.4, 0, 0.2, 0xb8ad98]),
  ],
  rails: up(3, (k) => [2.4, 5.6, 14.2, 17.3].map((u) => ['N', u - 0.98, u + 0.98, y4(k) + 0.2, 0.9, 0.86, 'ornate', 0x33302a])),
  boards: [
    ...up(3, (k) => [...[2.4, 5.6, 14.2, 17.3].map((u) => ['N', u - 0.7, u + 0.7, y4(k) + 0.25, y4(k) + 2.9, 0.04, 'brown']), ...[8.7, 10.8].map((u) => ['N', u - 0.6, u + 0.6, y4(k) + 0.7, y4(k) + 2.8, 0.83, 'brown'])]),
    ['N', 8.1, 11.5, 2.95, 3.65, 0.12, 'pharmacy', 1.4], ['N', 11.7, 12.2, 2.1, 2.7, 0.4, 'cross', 2], ['N', 12.1, 13.9, 0, 2.7, 0.08, 'shut'], ['N', 12.1, 13.9, 2.75, 3.45, 0.1, 'atlas', 0.3], ['N', 14.65, 16.5, 2.75, 3.75, 0.1, 'buys', 0.5], ['N', 16.9, 19.2, 2.75, 3.75, 0.1, 'jewels', 0.5], ['N', 0.4, 4.2, 0, 3, 0.08, 'shut'], ['N', 4.6, 7.3, 2.9, 3.6, 0.1, 'pale', 0.4],
  ],
  pictures: {
    brown: [80, 150, (g, w, h) => { ground(g, w, h, '#cfb273'), slats(g, 6, 6, 33, h - 8, '#5f4030'), slats(g, 41, 6, 33, h - 8, '#573a2c'); }], pharmacy: plate(360, 76, '#22302a', [['ΦΑΡΜΑΚΕΙΟ', 0.52, 'fat', 52, '#39e27c']]), cross, shut: [190, 140, (g, w, h) => { slats(g, 0, 0, w, h, '#7d7a72'), scrawl(g, 26, w - 70, h * 0.6, 44, '#3a3836', 6); }],
    atlas: plate(180, 70, '#d9d5ca', [['ATLAS', 0.52, 'fat', 44, '#3a3a44']]), buys: plate(190, 100, '#3b4256', [['ΑΓΟΡΕΣ', 0.24, 'round', 32, '#e9e6de'], ['&', 0.5, 'round', 20, '#e9e6de'], ['ΠΩΛΗΣΕΙΣ', 0.76, 'round', 30, '#e9e6de']]), jewels: plate(240, 100, '#2a2524', [['ΚΟΣΜΗΜΑΤΑ', 0.3, 'round', 34, '#e6dcc2'], ['ΑΓΟΡΑ ΧΡΥΣΟΥ', 0.7, 'round', 28, '#e6dcc2']]), pale: glare('#cfc8ba', '#5a4a3c'),
  },
  street: [['clear', 'N', 4.2, 4, 2.4], ['kiosk', 'N', 4.2, 4, 2.8]],
  glows: [['N', 9.8, 1.4, 3.4, 1.5, 2.8, 1.9], ['N', 17, 1.3, 3.2, 2.6, 2.2, 1.6]],
};

// ---- the block that stands in green nets
const DIRTY = 0xcfc4ba, NET = 0x3f7d62, G5 = 4.9, H5 = 3, y5 = (k) => G5 + H5 * k, MAGENTA = 0xb02a5c;
const nets = {
  name: 'egnatia-syngrou nets', at: AT, seed: 1916, levels: 7, gf: G5, fh: H5, back: 0, first: 9, paint: DIRTY, worn: 0.85,
  ring: [[43, -13.2, 2], [39.8, -13.5, 2], [41.3, -8.9, 0], [33, 3.4, 1], [23.3, -3.4, 1], [22.1, -9.7, 1], [32.2, -21.9, 0]], frames: { S: { wall: 3 }, W: { wall: 4 }, V: { wall: 5 } }, storeys: { 3: [[11.85, 'blind']], 4: [[6.41, 'blind']], 5: [[15.84, 'blind']] },
  plain: [['S', 0, null, -0.8, G5, 0, 0x57504a, 0.7], ['W', 0, null, -0.8, G5, 0, 0x4a4541, 0.7], ['V', 0, null, -0.8, G5, 0, 0x6d665e, 0.8]],
  panes: [['S', 8.7, 11.5, 0.1, 2.7, 0.06, BIG, PHARMACY, 2]],
  boxes: [
    ...up(6, (k) => [['S', 11.85, 0], ['W', 6.41, 0.15], ['V', 9, 0]].flatMap(([f, l]) => [[f, 0, l, y5(k) - 0.15, y5(k) + 0.85, 0.9, 1.05, 0xd6ccc2], [f, 0, l, y5(k) - 0.15, y5(k), 0, 1, 0xb7ada2], [f, 0, l, y5(k) + 0.85, y5(k) + 0.93, 0.85, 1.1, 0xa8564a]])), ...[['S', 11.85], ['W', 6.41], ['V', 15.84]].map(([f, l]) => [f, 0, l, y5(6), y5(6) + 0.5, 0, 1.2, 0xd6ccc2]),
    ['S', 0, 0.75, -0.4, 4.7, 0, 0.2, MAGENTA], ['W', 5.6, 6.41, -0.4, 4.7, 0, 0.2, MAGENTA], ['W', 1.2, 2, -0.4, 4.7, 0, 0.2, MAGENTA], ['W', 2, 5.6, 3, 4.7, 0, 0.2, 0x5a1a30], ['W', 0, 1.2, -0.4, 4.7, 0, 0.12, 0xd8b03a], ['S', 4.15, 4.6, -0.4, 4.7, 0, 0.2, 0xa39c8f], ['S', 7.75, 8.3, -0.4, 4.7, 0, 0.2, 0xa39c8f], ['S', 4.6, 7.75, 3, 4.7, 0, 0.1, 0xa39c8f], ['S', 8.3, 11.85, 2.8, 4.7, 0, 0.12, 0x33302e], ['W', 2, 5.6, 2.75, 3, 0, 0.8, 0xc9c5bb],
  ],
  rails: [...[['S', 0, 11.85, 3], ['W', 0, 6.41, 1], ['V', 0, 9, 2]].flatMap(([f, a, z, n]) => up(n, (k) => [[f, a + ((z - a) * k) / n, a + ((z - a) * (k + 1)) / n - 0.15 * (k % 2), y5(0) + 1.2 + 3 * ((k * 2 + n) % 3), y5(6) - y5(0) - 1.4 - 3 * ((k * 2 + n) % 3), 1.2 + 0.05 * k, 'net', NET]]))],
  boards: [
    ...up(6, (k) => [1.6, 4.6, 7.4, 10.2].map((u) => ['S', u - 0.8, u + 0.8, y5(k) + 0.1, y5(k) + 2.4, 0.04, 'hole'])), ...up(6, (k) => [1.7, 4.7].map((u) => ['W', u - 0.8, u + 0.8, y5(k) + 0.1, y5(k) + 2.4, 0.04, 'hole'])), ...up(6, (k) => [2, 6].map((u) => ['V', u - 0.8, u + 0.8, y5(k) + 0.1, y5(k) + 2.4, 0.04, 'hole'])),
    ['S', 0.8, 4.1, 3.1, 4.3, 0.1, 'body', 0.2], ['S', 0.8, 4.1, 0, 3.05, 0.08, 'bills'], ['S', 4.7, 7.7, 3.1, 4.1, 0.13, 'grey'], ['S', 4.6, 7.75, 0, 3, 0.08, 'more'], ['S', 8.5, 11.7, 3.4, 4.3, 0.15, 'pharmacy', 1.4], ['S', 8.8, 11.4, 2.85, 3.2, 0.15, 'line', 1.6], ['S', 8.33, 8.62, 0.8, 2.7, 0.14, 'line'],
    ['W', 2.05, 5.55, 3.1, 4.4, 0.23, 'gold', 0.2], ['W', 2, 5.6, 0, 2.7, 0.08, 'paper'], ['V', 1, 6, 0, 3.2, 0.06, 'bills'], ['V', 8, 13, 0, 3.2, 0.06, 'more'],
  ],
  pictures: {
    hole: [60, 90, (g, w, h) => { ground(g, w, h, '#a8564a'), (g.fillStyle = '#3a3634'), g.fillRect(5, 5, w - 10, h - 5), (g.fillStyle = '#8a8279'), g.fillRect(8, 8, 20, h - 8); }],
    body: [340, 120, (g, w, h) => { const f = g.createLinearGradient(0, 0, w, h); f.addColorStop(0, '#7a2c6a'), f.addColorStop(0.5, '#a24a8c'), f.addColorStop(1, '#6a2258'), (g.fillStyle = f), g.fillRect(0, 0, w, h), (g.strokeStyle = '#d9b9d2'), (g.lineWidth = 3), g.strokeRect(8, 8, w - 16, h - 16), says(g, 'Body', w * 0.34, h * 0.38, w * 0.4, 'brush', 56, '#f3e6ef'), says(g, 'Room', w * 0.64, h * 0.66, w * 0.44, 'brush', 56, '#f3e6ef'); }],
    bills: bills('#8f8880', 6, 300), more: bills('#4a3a36', 6, 280), grey: glare('#cfcac0', '#3a8a84'), pharmacy: plate(340, 90, '#22302a', [['ΦΑΡΜΑΚΕΙΟ', 0.52, 'fat', 58, '#39e27c']]), line: glare('#0c1a12', '#35e07a', 160),
    gold: plate(330, 110, '#5a1a30', [['GOLD HELLAS', 0.32, 'didot', 40, '#c9b48a'], ['ΑΓΟΡΑ ΧΡΥΣΟΥ', 0.74, 'round', 28, '#c9b48a']]), paper: [280, 170, (g, w, h) => { ground(g, w, h, '#b7b0a0'), (g.fillStyle = '#d6d0c2'), g.fillRect(w * 0.06, h * 0.12, w * 0.3, h * 0.86), (g.fillStyle = '#e3dfd3'), g.fillRect(w * 0.42, h * 0.2, w * 0.24, h * 0.6), g.fillRect(w * 0.7, h * 0.2, w * 0.24, h * 0.6), (g.fillStyle = '#6a645a'); for (const x of [0.45, 0.73]) for (let k = 0; k < 6; k++) g.fillRect(w * x, h * (0.27 + 0.08 * k), w * 0.17 - ((k * 9) % 14), 4); }],
  },
  glows: [['S', 10, 1.4, 3.4, 1.4, 2.8, 1.9]],
};

export const PORTRAITS = { '20_24': { 18268: white, 9452: minerva, 9454: salmon, 31843: ochre, 31835: hondos, 18724: corn, 1916: nets } };
