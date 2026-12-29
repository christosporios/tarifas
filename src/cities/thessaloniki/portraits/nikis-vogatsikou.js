// Νίκης and Βογατσικού, measured on panoramas of Saturday 8 August 2026 (mapillary 28291627907101081, 997625709926376, 1061411809775230, 3395885790584114, 1590312775892313, 1383419140381488, 1817261409701739, 2169584616963284, 1708680493728188).
import { BIG, CAFE, DOOR, OFFICE, SMALL, ground, plate, says } from './draw.js';

const AT = [266, 295], up = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat();
const dice = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;

// ---- Achilleion: a white house of the thirties with balconies that run round the corner
const PALE = 0xdcdee0, EDGE = 0xeceded, STEEL = 0x9b9da0, A0 = 6.2, A1 = 3.1, R = 1.5, OUT = 1.45, SEAM = 18.16;
const at = (a, r) => [SEAM + r * Math.sin((a * Math.PI) / 180), -R + r * Math.cos((a * Math.PI) / 180)], T = [0, 22, 44, 66, 87.8];
const bend = (r, y0, y1, col, ...more) => ['S', SEAM, -R, r, y0, y1, col, 0, 87.8, ...more];
const tube = (f, a, z, k, o) => [0.42, 0.62, 0.82].map((y) => [f, a, z, A0 + A1 * k + y, A0 + A1 * k + y + 0.06, o - 0.05, o, 0xf2f3f3]);
const bay = [130, 90, (g, w, h) => { ground(g, w, h, '#9b9da0'), (g.fillStyle = '#e8eaec'), g.fillRect(9, 9, w - 18, h - 18), (g.fillStyle = '#4a5a66'); for (let k = 0; k < 3; k++) g.fillRect(14 + k * 35, 14, 32, h - 28); (g.fillStyle = 'rgba(210,225,235,.35)'), g.fillRect(18, 18, 12, h - 40), g.fillRect(53, 18, 12, h - 40); }];
const doors = (n) => [n * 40, 50, (g, w, h) => { ground(g, w, h, '#dcdee0'); for (let k = 0; k < n; k++) (g.fillStyle = '#eef0f0'), g.fillRect(k * 40 + 5, 4, 30, h), (g.fillStyle = k % 3 === 1 ? '#a9adb2' : '#46525a'), g.fillRect(k * 40 + 8, 7, 11, h), g.fillRect(k * 40 + 21, 7, 11, h); }];
const achilleion = {
  name: 'nikis-vogatsikou achilleion', at: AT, seed: 4873, levels: 7, gf: A0, fh: A1, back: 0, first: 9, paint: PALE,
  ring: [[12.6, -24.4, 1], [1.11, -12.54, 1], [-0.98, -12.47, 1], [-14.5, -24.6, 0], [-7.6, -31.6, 2], [-6.5, -30.4, 2], [0, -36.5, 0]],
  frames: { E: { wall: 0 }, S: { wall: 2 }, c: { wall: 1 }, ...Object.fromEntries([0, 1, 2, 3].map((k) => [`t${k}`, { wall: 2, from: at(T[k], R + OUT), to: at(T[k + 1], R + OUT) }])) },
  storeys: { 0: [[16.51, 'blind']], 1: [[2.09, 'blind']], 2: [[18.16, 'blind']] },
  plain: [['S', 0, null, -0.8, A0, 0, 0xcfccc4], ['E', 0, null, -0.8, A0, 0, 0xcfccc4], ['c', 0, null, -0.8, A0, 0, 0xcfccc4]],
  panes: [
    ['S', 0.4, 1.7, 0, 2.8, 0.05, DOOR], ['S', 2.4, 5.6, 0.6, 3.2, 0.05, BIG, CAFE, 1], ['S', 7, 12.9, 0.05, 3.2, 0.05, BIG, CAFE, 3], ['S', 14.2, 17.6, 0.05, 3.2, 0.05, BIG, CAFE, 2], ['E', 0.8, 4.2, 0.05, 3.2, 0.05, BIG, CAFE, 2], ['E', 5, 8.6, 0.05, 3.2, 0.05, BIG, CAFE, 2], ['E', 9.6, 13, 0.3, 3, 0.05, BIG, CAFE, 2], ['E', 14, 15.4, 0, 2.7, 0.05, DOOR],
    ...[[2.2, 5.8], [7.4, 12.4], [13.8, 17.4]].map(([a, z]) => ['S', a, z, 4.75, 5.5, 0.05, BIG, OFFICE, 2]), ['E', 1, 7, 4.75, 5.5, 0.05, BIG, OFFICE, 3],
    ...up(6, (k) => (k % 2 ? [['S', 9.6, 11.2, A0 + 0.05 + A1 * k, A0 + 2.3 + A1 * k, 0.06, BIG, OFFICE, 2, k + 1]] : [['E', 13.4, 15.2, A0 + 0.9 + A1 * k, A0 + 2.4 + A1 * k, 0.06, BIG, OFFICE, 2, k + 1]])),
  ],
  rounds: [
    bend(R, -0.8, A0 + 6 * A1, PALE), bend(R + 1.9, 3.75, 4.6, EDGE), bend(R + 0.02, 0.05, 3.2, 0, BIG, 2, CAFE, 0), ...up(6, (k) => [bend(R + OUT, A0 - 0.25 + A1 * k, A0 + 0.3 + A1 * k, EDGE), bend(R + 0.03, A0 + 0.7 + A1 * k, A0 + 2.4 + A1 * k, 0, BIG, 2, OFFICE, k + 1)]), bend(R + 1, A0 + 6 * A1 - 0.1, A0 + 6 * A1 + 0.35, EDGE),
  ],
  boxes: [
    ['S', 1.9, SEAM, 3.75, 4.6, 0, 1.9, EDGE], ['E', 0, 9, 3.75, 4.6, 0, 1.9, EDGE], ['S', 5.7, 6.9, -0.6, 3.3, 0, 0.16, 0xb8b3a8], ['S', 13, 14.1, -0.6, 3.3, 0, 0.16, 0xb8b3a8], ['S', 1.8, 2.3, -0.6, 3.3, 0, 0.16, 0xb8b3a8], ['S', 6.2, 6.35, 1.6, 2.5, 0.16, 0.24, 0x2a2826], ['S', 13.5, 13.65, 1.6, 2.5, 0.16, 0.24, 0x2a2826],
    ...up(6, (k) => [['S', 4.4, SEAM, A0 - 0.25 + A1 * k, A0 + 0.3 + A1 * k, 0, OUT, EDGE], ['E', 0, 3.4, A0 - 0.25 + A1 * k, A0 + 0.3 + A1 * k, 0, OUT, EDGE], ...tube('S', 4.4, SEAM, k, OUT), ...tube('E', 0, 3.4, k, OUT), ...[0, 1, 2, 3].flatMap((t) => tube(`t${t}`, 0, 1.16, k, 0)), ...[4.4, 7.8, 11.2, 14.6].map((u) => ['S', u, u + 0.06, A0 + 0.3 + A1 * k, A0 + 0.85 + A1 * k, OUT - 0.06, OUT, 0xf2f3f3]),
      // the bay at its left end, and those on the side street
      ['S', 0.4, 4.1, A0 + 0.45 + A1 * k, A0 + 2.55 + A1 * k, 0, 0.45, STEEL], ['E', 9.4, 12.4, A0 + 0.45 + A1 * k, A0 + 2.55 + A1 * k, 0, 0.45, STEEL], ['E', 5.2, 8.2, A0 - 0.2 + A1 * k, A0 + 0.3 + A1 * k, 0, 1, EDGE], ...tube('E', 5.2, 8.2, k, 1), ['E', 3.6, 16.51, A0 + 2.75 + A1 * k, A0 + 2.85 + A1 * k, 0, 0.08, STEEL]]),
    ['S', 0, SEAM, A0 + 6 * A1 - 0.1, A0 + 6 * A1 + 0.35, -0.3, 1, EDGE], ['E', 0, 16.51, A0 + 6 * A1 - 0.1, A0 + 6 * A1 + 0.35, -0.3, 1, EDGE],
  ],
  cloths: [['S', 2, 9.6, 3.72, 3, 0.7, 0x857b6e], ['S', 9.8, 18.1, 3.72, 3, 0.7, 0x857b6e], ['E', 0.4, 9, 3.72, 2.8, 0.7, 0x857b6e], ...[1, 2, 4].map((k) => ['S', 5, 17.6, A0 + A1 * (k + 1) - 0.3, 1.5, 0.5, 0xc9c1b4])],
  boards: [['S', 5, 7.8, 3.72, 4.72, 1.93, 'name', 0.4], ...up(6, (k) => [['S', 0.5, 4, A0 + 0.5 + A1 * k, A0 + 2.5 + A1 * k, 0.47, 'bay', k === 2 ? 0.1 : 0], ['E', 9.5, 12.3, A0 + 0.5 + A1 * k, A0 + 2.5 + A1 * k, 0.47, 'bay', 0], ['S', 4.8, 17.8, A0 + 0.05 + A1 * k, A0 + 2.35 + A1 * k, 0.04, 'doors', k % 3 === 1 ? 0.1 : 0], ['E', 5.4, 8, A0 + 0.05 + A1 * k, A0 + 2.35 + A1 * k, 0.04, 'pair', 0]])],
  pictures: { bay, doors: doors(7), pair: doors(2), name: [310, 110, (g, w, h) => { ground(g, w, h, '#f2f1ec'), says(g, 'ACHILLEION', w / 2, h * 0.72, w * 0.84, 'thin', 34, '#2b2a28'), (g.strokeStyle = '#2b2a28'), (g.lineWidth = 5), g.beginPath(), g.moveTo(w / 2 + 12, 14), g.quadraticCurveTo(w / 2 - 14, 18, w / 2, 32), g.quadraticCurveTo(w / 2 + 16, 44, w / 2 - 12, 52), g.stroke(); }] },
  street: [['palm', 'S', 0.6, 5, 0.55], ['palm', 'S', 8.6, 5, 0.6], ['palm', 'S', 16.4, 5, 0.6], ['mulberry', 'E', 4, 5, 0.8], ['mulberry', 'E', 10, 5, 0.8]],
  glows: [['S', 4, 1.6, 3.2, 2.6, 1.6, 0.8], ['S', 9.8, 1.6, 3.2, 2.6, 1.6, 0.8], ['S', 16, 1.6, 3.2, 2.6, 1.6, 0.8], ['E', 5, 1.6, 3.2, 2.6, 1.6, 0.8]],
};

// ---- the cream house next to it: two rows of balconies, ribs between them, and a round-ended window on each side of the door
const CREAM = 0xf2dfb6, MILK = 0xf8ebcd, B0 = 5.8;
const pill = (side) => [230, 120, (g, w, h) => {
  ground(g, w, h, '#f2dfb6'); const c = side < 0 ? 58 : w - 58, sq = side < 0 ? w - 6 : 6, path = (q) => { g.beginPath(), g.arc(c, h / 2, 54 - q, side < 0 ? Math.PI / 2 : -Math.PI / 2, side < 0 ? 1.5 * Math.PI : Math.PI / 2), side < 0 ? (g.lineTo(sq - q, 6 + q), g.lineTo(sq - q, h - 6 - q)) : (g.lineTo(sq + q, h - 6 - q), g.lineTo(sq + q, 6 + q)), g.fill(); };
  (g.fillStyle = '#f4efe2'), path(0), (g.fillStyle = '#4c5963'), path(8), (g.fillStyle = '#d9d8d2'); for (let k = 0; k < 5; k++) g.fillRect(44 + k * 32, 14, 18, h - 28);
}];
const cream = {
  name: 'nikis-vogatsikou cream', at: AT, seed: 4874, levels: 7, gf: B0, fh: A1, back: 0, first: 9, paint: CREAM, worn: 0.1,
  ring: [[-14.5, -24.6, 1], [-26.1, -35, 0], [-15.5, -45.3, 2], [-14, -44.3, 2], [-11.6, -46.9, 2], [-10.7, -46, 2], [-8.4, -48.7, 2], [-1.3, -41.6, 2], [-1, -38.3, 0]], frames: { S: { wall: 0 } }, storeys: { 0: [[15.58, 'blind']] },
  plain: [['S', 0, null, -0.8, B0, 0, 0xf5e7c8]],
  panes: [['S', 0.6, 2.2, 0.2, 2.4, 0.05, BIG, CAFE, 2], ['S', 2.9, 4.7, 0.2, 2.4, 0.05, BIG, CAFE, 2], ['S', 8.4, 9.9, 0.2, 2.4, 0.05, BIG, CAFE, 2], ['S', 10.7, 12.6, 0.05, 2.4, 0.05, BIG, CAFE, 2], ['S', 13.4, 15, 0.2, 2.4, 0.05, BIG, CAFE, 2], ...up(6, (k) => [['S', k % 2 ? 1.2 : 11.6, k % 2 ? 2.9 : 13.3, B0 + 0.05 + A1 * k, B0 + 2.3 + A1 * k, 0.06, BIG, OFFICE, 2, k + 1]])],
  boxes: [
    ['S', 3.6, 10.4, 5.05, 5.3, 0, 1.5, MILK], ['S', 4.6, 9.4, 5.05, 5.3, 1.5, 1.9, MILK], ['S', 5.6, 8, 0, 0.12, 0, 0.4, 0xc9c3b6],
    ...up(6, (k) => [['S', 0.2, 5, B0 - 0.1 + A1 * k, B0 + 0.75 + A1 * k, 0, 1.35, MILK], ['S', 8.1, 13.9, B0 - 0.1 + A1 * k, B0 + 0.75 + A1 * k, 0, 1.35, MILK]]), ...[5.35, 5.95, 6.55, 7.15, 7.6].map((u) => ['S', u, u + 0.24, B0, B0 + 6 * A1 - 0.6, 0, 0.35, MILK]), ['S', 0, 15.58, B0 + 6 * A1 - 0.3, B0 + 6 * A1 + 0.1, -0.3, 1.1, MILK],
  ],
  rounds: [['S', 4.4, 1.35, 0.2, 3.3, 5.05, MILK], ['S', 9.5, 1.35, 0.2, 3.3, 5.05, MILK]],
  rails: up(6, (k) => [['S', 0.2, 5, B0 + 0.75 + A1 * k, 0.28, 1.3, 'bars', 0x8fa5bb], ['S', 8.1, 13.9, B0 + 0.75 + A1 * k, 0.28, 1.3, 'bars', 0x8fa5bb]]),
  cloths: [['S', 0, 5.4, 3.2, 2.8, 0.6, 0xc9cbca], ['S', 8, 15.5, 3.2, 2.8, 0.6, 0xc9cbca], ...[[1, 8.3], [2, 0.4], [4, 8.3], [3, 0.4]].map(([k, a]) => ['S', a, a + 4.4, B0 + A1 * (k + 1) - 0.2, 1.3, 0.55, 0xd9d0bd])],
  boards: [['S', 0.3, 3.3, 3.45, 5, 0.06, 'left', 0], ['S', 10.4, 13.4, 3.45, 5, 0.06, 'right', 0], ['S', 5.75, 7.75, 0.1, 3.4, 0.06, 'iron', 0.1], ['S', 5.9, 7.6, 3.9, 4.8, 0.06, 'oval', 0], ...up(6, (k) => [['S', 0.5, 4.8, B0 + 0.05 + A1 * k, B0 + 2.4 + A1 * k, 0.04, 'doors', 0], ['S', 8.4, 13.6, B0 + 0.05 + A1 * k, B0 + 2.4 + A1 * k, 0.04, 'doors', k === 2 ? 0.1 : 0], ['S', 6.24, 6.5, B0 + 0.5 + A1 * k, B0 + 2 + A1 * k, 0.05, 'slit', 0], ['S', 6.84, 7.1, B0 + 0.5 + A1 * k, B0 + 2 + A1 * k, 0.05, 'slit', 0]])],
  pictures: {
    left: pill(-1), right: pill(1), slit: [16, 60, (g, w, h) => ground(g, w, h, '#3a4248')], doors: [170, 70, (g, w, h) => { ground(g, w, h, '#ecd9b2'); for (const [x, col] of [[12, '#8d959b'], [66, '#3d484f'], [116, '#8d959b']]) (g.fillStyle = '#f4efe2'), g.fillRect(x, 6, 42, h), (g.fillStyle = col), g.fillRect(x + 4, 10, 16, h), g.fillRect(x + 22, 10, 16, h); }],
    iron: [130, 215, (g, w, h) => { ground(g, w, h, '#17211e'), (g.fillStyle = '#3f5a55'), g.fillRect(12, 40, 48, 160), g.fillRect(70, 40, 48, 160), (g.strokeStyle = '#17211e'), (g.lineWidth = 4); for (let y = 50; y < 200; y += 24) for (const x of [36, 94]) g.beginPath(), g.arc(x, y, 14, 0, 7), g.stroke(); }],
    oval: [120, 64, (g, w, h) => { ground(g, w, h, '#e9e2d0'), (g.fillStyle = '#b8a98a'), g.beginPath(), g.ellipse(w / 2, h / 2, 52, 27, 0, 0, 7), g.fill(), (g.fillStyle = '#3b3a34'), g.beginPath(), g.ellipse(w / 2, h / 2, 44, 20, 0, 0, 7), g.fill(); }],
  },
  street: [['orange', 'S', 4.4, 4.6, 0.8], ['orange', 'S', 12.2, 4.6, 0.8]],
  glows: [['S', 3, 1.5, 3, 2.4, 1.6, 0.8], ['S', 11.5, 1.5, 3, 2.4, 1.6, 0.8]],
};

// ---- the house that is being rebuilt: steel posts over the pavement, burnt boards, and a printed cloth above
const POST = 0xb3b2ad, HOLE = 0x1f1c19, OLDWALL = 0x463c2f;
const boards = (seed) => (g, w, h) => { ground(g, w, h, '#4a2e1e'); const r = dice(seed); for (let y = 0; y < h; y += 11) for (let x = -20 * r(); x < w; ) { const l = 60 + 90 * r(); (g.fillStyle = ['#45301f', '#38261a', '#574030', '#2a1d15', '#66503a'][Math.floor(5 * r())]), g.fillRect(x, y, l, 10); (g.fillStyle = 'rgba(20,12,8,.5)'), g.fillRect(x + l * r(), y + 3, 14, 3), (x += l + 1); } };
const cloth = (n, words) => (g, w, h) => {
  ground(g, w, h, '#cfd0cf'); g.strokeStyle = '#a9acac', g.lineWidth = 2; const a = w / n;
  for (let k = 0; k < n; k++) for (const y of [0.1, 0.42, 0.72]) { const x = a * (k + 0.5) - 20; g.strokeRect(x, h * y, 40, h * 0.17), g.strokeRect(x + 7, h * y + 7, 26, h * 0.17 - 7), g.beginPath(), g.moveTo(x - 8, h * y - 5), g.lineTo(x + 20, h * y - 16), g.lineTo(x + 48, h * y - 5), g.closePath(), g.stroke(); }
  for (const y of [0.35, 0.66]) g.beginPath(), g.moveTo(0, h * y), g.lineTo(w, h * y), g.stroke();
  words.forEach(([t, x, y, size]) => says(g, t, w * x, h * y, w * 0.7, 'wide', size, '#3b3d3f')), says(g, 'FIDIRIKOS', w * 0.2, h * 0.94, 130, 'thin', 20, '#5a5c5e'), says(g, 'ZAFIDO', w * 0.82, h * 0.94, 90, 'thin', 20, '#5a5c5e');
};
const mesh = [180, 72, (g, w, h) => { ground(g, w, h, '#182019'), (g.strokeStyle = '#3d4a42'), (g.lineWidth = 1); for (let x = 0; x < w; x += 6) g.beginPath(), g.moveTo(x, 0), g.lineTo(x, h), g.stroke(); for (let y = 0; y < h; y += 9) g.beginPath(), g.moveTo(0, y), g.lineTo(w, y), g.stroke(); (g.strokeStyle = '#a9aeaa'), (g.lineWidth = 4); for (let k = 0; k < 3; k++) g.strokeRect(k * 60, 0, 60, h); }];
const X = [200, 56, (g, w, h) => { ground(g, w, h, '#1f160e'), (g.strokeStyle = '#c2c1bc'), (g.lineWidth = 6), g.beginPath(), g.moveTo(0, 4), g.lineTo(w / 2, h - 4), g.lineTo(w, 4), g.moveTo(0, h - 4), g.lineTo(w / 2, 4), g.lineTo(w, h - 4), g.moveTo(w / 2, 0), g.lineTo(w / 2, h), g.stroke(), (g.lineWidth = 9), g.strokeRect(0, 0, w, h); }];
const SP = [0, 5.05, 10.1, 15.0], WP = [0.2, 6.2, 12.2, 18.2, 24.2, 30.4];
const site = {
  name: 'nikis-vogatsikou site', at: AT, seed: 28350, levels: 6, gf: 7.4, fh: 3.05, back: 0, first: 9, paint: OLDWALL, worn: 0.7,
  ring: [[45.9, -11.4, 2], [25.2, 11.6, 1], [14, 1.3, 1], [34.3, -21.6, 0]], frames: { S: { wall: 1 }, W: { wall: 2 } }, storeys: { 1: [[15.22, 'blind']], 2: [[30.6, 'blind']] },
  plain: [['S', 0, null, -0.8, 7.4, 0, OLDWALL, 0.9], ['W', 0, null, -0.8, 7.4, 0, OLDWALL, 0.9]],
  boxes: [
    ...SP.map((u) => ['S', u, u + 0.26, -0.8, 9.6, 1.45, 1.71, POST]), ...WP.map((u) => ['W', u, u + 0.26, -0.8, 9.6, 1.45, 1.71, POST]), ['S', -1.6, 15.22, 9.45, 9.65, 1.4, 1.72, POST], ['W', 0, 32.2, 9.45, 9.65, 1.4, 1.72, POST], ['S', -1.6, 15.22, 7.35, 7.5, 0, 1.72, POST], ['W', 0, 32.2, 7.35, 7.5, 0, 1.72, POST],
    ...[2, 6.8, 11.8].flatMap((u) => [['S', u, u + 1.5, 0.4, 4.6, 0, 0.04, HOLE]]), ...[3, 9, 15, 21, 27].flatMap((u) => [['W', u, u + 1.6, 0.2, 4.4, 0, 0.04, HOLE]]),
    // the tube that the rubble goes down
    ...up(9, (k) => [['W', 5 + 0.08 * k, 5.6 + 0.08 * k, 9.8 + 1.35 * k, 11 + 1.35 * k, 1.3, 1.85, k % 2 ? 0xd8452c : 0xc23a24]]),
  ],
  boards: [
    ['S', -1.55, 15.2, 7.5, 9.45, 1.6, 'woodS', 0], ['W', 0.1, 32.1, 7.5, 9.45, 1.6, 'woodW', 0], ['S', -1.2, 15.2, 9.65, 22.6, 1.2, 'clothS', 0], ['W', 0, 31.8, 9.65, 22.6, 1.2, 'clothW', 0],
    ...[0, 1, 2].map((k) => ['S', SP[k] + 0.26, SP[k + 1], 5.7, 7.3, 1.58, 'cross', 0]), ...[0, 1, 2, 3, 4].map((k) => ['W', WP[k] + 0.26, WP[k + 1], 5.7, 7.3, 1.58, 'cross', 0]), ...[0, 1, 2].map((k) => ['S', SP[k] + 0.26, SP[k + 1], 0, 2.4, 1.2, 'mesh', 0]), ...[1, 2, 3, 4].map((k) => ['W', WP[k] + 0.26, WP[k + 1], 0, 2.4, 1.2, 'mesh', 0]),
  ],
  pictures: { woodS: [420, 50, boards(5)], woodW: [640, 44, boards(19)], cross: X, mesh, clothS: [420, 330, cloth(4, [['MAKE', 0.42, 0.26, 62], ['IT', 0.42, 0.44, 62], ['HAPPEN', 0.42, 0.62, 62]])], clothW: [700, 290, cloth(7, [['MAKE', 0.5, 0.24, 72], ['IT', 0.5, 0.45, 72], ['HAPPEN', 0.5, 0.66, 72]])] },
  street: [['kiosk', 'S', 10.6, 4.6, 2.8], ['orange', 'S', 2, 4.4, 0.8]],
};

// ---- the yellow house with the two apes that play the saxophone
const YOLK = 0xd6bd84, GREY = 0xa3a39c, C0 = 3.2, C1 = 3.3;
const ape = (dir) => [190, 180, (g, w, h) => {
  ground(g, w, h, '#ecebe6'), g.save(), g.translate(w / 2, 0), g.scale(dir, 1), (g.fillStyle = '#17171a');
  // hunched, the head low between the shoulders, one arm down to the horn
  g.beginPath(), g.moveTo(8, 18), g.quadraticCurveTo(26, 18, 27, 36), g.quadraticCurveTo(28, 48, 18, 54), g.quadraticCurveTo(34, 66, 36, 84), g.lineTo(46, 104), g.lineTo(34, 112), g.lineTo(20, 98), g.quadraticCurveTo(20, 118, 12, 128), g.lineTo(26, 142), g.lineTo(22, 162), g.lineTo(36, 168), g.lineTo(4, 170), g.lineTo(0, 146), g.lineTo(-14, 140), g.lineTo(-26, 164), g.lineTo(-14, 171), g.lineTo(-50, 170), g.lineTo(-44, 132), g.quadraticCurveTo(-64, 104, -50, 72), g.quadraticCurveTo(-40, 46, -14, 40), g.quadraticCurveTo(-12, 20, 8, 18), g.fill();
  (g.strokeStyle = '#c99a3a'), (g.lineWidth = 7), (g.lineCap = 'round'), g.beginPath(), g.moveTo(20, 56), g.quadraticCurveTo(40, 72, 34, 108), g.quadraticCurveTo(38, 140, 58, 116), g.stroke(), (g.fillStyle = '#c99a3a'), g.beginPath(), g.moveTo(52, 122), g.lineTo(56, 94), g.lineTo(76, 98), g.fill(), g.restore();
}];
const yolk = {
  name: 'nikis-vogatsikou yolk', at: AT, seed: 14805, levels: 6, gf: C0, fh: C1, back: 0, first: 9, paint: YOLK, worn: 0.35,
  ring: [[32.5, 3.4, 2], [33.7, 4.5, 2], [37.2, 0.8, 2], [38.1, 1.6, 2], [44, -4.6, 2], [41.6, -6.9, 0], [45, -10.6, 0], [55.4, -0.7, 2], [53.5, 1.3, 2], [52.2, 0.1, 2], [50, 2.4, 2], [49.5, 1.9, 2], [43.2, 8.5, 2], [43.9, 9.2, 0], [34, 19.6, 1], [25.2, 11.6, 0]],
  frames: { S: { wall: 14 } }, storeys: { 14: [[11.89, 'blind']] },
  plain: [['S', 0, null, -0.8, C0, 0, GREY, 0.4]],
  panes: [['S', 0.3, 1.2, 0, 2.6, 0.05, DOOR], ['S', 9.9, 11.6, 0.1, 2.5, 0.05, BIG, SMALL, 2], ...up(4, (k) => [['S', k % 2 ? 2.4 : 6.8, k % 2 ? 3.9 : 8.3, C0 + 0.2 + C1 * (k + 1), C0 + 2.5 + C1 * (k + 1), 0.06, BIG, OFFICE, 2, k + 2]])],
  boxes: [
    ['S', 1.6, 5.7, 2.75, 3.75, 0, 0.8, 0xc9c7be], ['S', 6.3, 8.8, 2.75, 3, 0, 0.8, 0xc9c7be], ['S', 9.6, 9.9, -0.4, 2.7, 0, 0.1, 0xb87a3a], ['S', 11.6, 11.89, -0.4, 2.7, 0, 0.1, 0xb87a3a], ['S', 9.6, 11.89, 2.5, 2.75, 0, 0.1, 0xb87a3a], ['S', 0, 11.89, C0 - 0.05, C0 + 0.1, 0, 0.12, 0xe6e0d0],
    ...up(4, (k) => [['S', 1.6, 4.9, C0 - 0.15 + C1 * (k + 1), C0 + 0.2 + C1 * (k + 1), 0, 1.1, 0xece9e0], ['S', 6.2, 9, C0 - 0.15 + C1 * (k + 1), C0 + 0.2 + C1 * (k + 1), 0, 1.1, 0xece9e0], ['S', 9.6, 11.89, C0 + 2.7 + C1 * k, C0 + 2.85 + C1 * k, 0, 0.12, 0xece9e0]]), ['S', 0, 11.89, C0 + 5 * C1 - 0.3, C0 + 5 * C1 + 0.1, -0.3, 0.9, 0xece9e0],
  ],
  rounds: up(4, (k) => [['S', 1.6, 0, 1.1, C0 - 0.15 + C1 * (k + 1), C0 + 0.2 + C1 * (k + 1), 0xece9e0, -90, 0], ['S', 9, 0, 1.1, C0 - 0.15 + C1 * (k + 1), C0 + 0.2 + C1 * (k + 1), 0xece9e0, 0, 90]]),
  rails: [['S', 6.3, 8.8, 3, 0.8, 0.77, 'ornate', 0x26282a], ...up(4, (k) => [['S', 1, 4.9, C0 + 0.2 + C1 * (k + 1), 0.85, 1.06, 'bars', 0xe6e4de], ['S', 6.2, 9.6, C0 + 0.2 + C1 * (k + 1), 0.85, 1.06, 'bars', 0xe6e4de]])],
  cloths: [['S', 9.4, 11.89, 3.15, 1.5, 0.6, 0xa8382a]],
  boards: [['S', 2.3, 4.8, 0.3, 2.45, 0.05, 'apeA', 0], ['S', 6.3, 8.8, 0.3, 2.45, 0.05, 'apeB', 0], ['S', 2, 5.3, 3, 3.5, 0.82, 'slot', 0], ...up(5, (k) => [2, 6.4, 10].map((u) => ['S', u, u + (u === 10 ? 1.5 : 2.4), C0 + 0.2 + C1 * k + (k ? 0 : 0.35), C0 + 2.6 + C1 * k, 0.04, 'wood', 0]))],
  pictures: { apeA: ape(1), apeB: ape(-1), slot: [200, 32, (g, w, h) => { ground(g, w, h, '#c9c7be'), (g.fillStyle = '#5a5850'), g.fillRect(8, 6, w - 16, h - 12); }], wood: [140, 130, (g, w, h) => { ground(g, w, h, '#ece4d0'), (g.fillStyle = '#2f2b26'), g.fillRect(6, 6, w - 12, h), (g.fillStyle = '#b58a4a'); for (let k = 0; k < 4; k++) g.fillRect(9 + k * 32, 9, 26, h); (g.fillStyle = 'rgba(60,35,10,.45)'); for (let y = 13; y < h; y += 7) g.fillRect(9, y, 122, 2); (g.fillStyle = '#2f2b26'), g.fillRect(w / 2 - 6, 6, 12, h); }] },
  street: [['plane', 'S', 1, 4.6, 0.9], ['plane', 'S', 6.6, 4.6, 0.9]],
  glows: [['S', 10.7, 1.2, 2.6, 1.8, 1.8, 1.4]],
};

export const PORTRAITS = { '22_28': { 4873: achilleion, 4874: cream, 28350: site, 14805: yolk } };
