// The crossing of Τσιμισκή and Βενιζέλου, measured on panoramas of August 2026 (mapillary 2021990361757580, 1040614385551020, 1741313253679432, 2085993725337330, 1698756061383501).
// They are of a Sunday: the bank and the computer shop have their shutters down there and are shown open, as on a working day. The shop «to let» and the one beside the passage are empty in truth.
import { BAKERY, BIG, CAFE, CLOTHES, DOOR, OFFICE, SMALL, ground, plate, says } from './draw.js';

const AT = [-97, -244], up = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat();
const far = (ring, i) => { const a = ring[i], b = ring[(i + 1) % ring.length]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
const bare = (ring, ...walls) => Object.fromEntries(walls.map((i) => [i, [[far(ring, i), 'blind']]]));
/** Letters without a board: the board has the colour of the wall behind. */
const letters = (w, h, back, text, face, size, col) => plate(w, h, back, [[text, 0.54, face, size, col]]);
const down = (text, w, h, back, face, size, col) => [w, h, (g) => { ground(g, w, h, back); [...text].forEach((c, k) => says(g, c, w / 2, (h * (k + 0.5)) / text.length, w * 0.9, face, size, col)); }];
const arch = (wall, glass, bars) => [150, 130, (g, w, h) => {
  ground(g, w, h, wall), (g.fillStyle = '#f4f0e4'), g.beginPath(), g.ellipse(w / 2, h * 0.98, w * 0.49, h * 0.94, 0, Math.PI, 0), g.fill();
  (g.fillStyle = glass), g.beginPath(), g.ellipse(w / 2, h * 0.98, w * 0.41, h * 0.8, 0, Math.PI, 0), g.fill();
  (g.fillStyle = bars); for (const x of [0.22, 0.4, 0.58, 0.76]) g.fillRect(w * x, h * 0.3, 4, h); g.fillRect(w * 0.1, h * 0.66, w * 0.8, 4);
}];

// ---- the arcade of Goody's. The map has the narrow house beside it in the same outline: that one is the front O here.
const IVORY = 0xe6dec8, WHITE = 0xf3f0e8, MOULD = 0xefe8d6, OLIVE = 0xa9a68c, IRON = 0x2b2c2c;
const arcadeRing = [[9.8, -27.6, 1], [-0.2, -15.8, 1], [-20.7, -30.5, 0], [-9.1, -46, 2]];
const WHOLE = far(arcadeRing, 1), LO = 7.2, LT = WHOLE - LO, LV = far(arcadeRing, 0);
/** A column with its foot and its head. */
const column = (f, u, o = 0.5) => ({ round: [f, u, o, 0.4, 1.1, 4.9, WHITE], boxes: [[f, u - 0.58, u + 0.58, -0.5, 1.1, 0, o + 0.55, WHITE], [f, u - 0.52, u + 0.52, 4.85, 5.3, 0, o + 0.5, WHITE]] });
const cols = [...[0.6, 5.5, 9.5, 13.4, LT - 0.6].map((u) => column('T', u)), ...[0.6, 3.9, 7.7, 11.2, LV - 0.6].map((u) => column('V', u))];
/** One of the three corner bays that stand forward and carry a gable. */
const tower = (f, a, z) => { const m = (a + z) / 2; return [
  [f, a, z, 5.3, 17.2, 0, 0.35, IVORY], [f, a, a + 0.75, 8.8, 17.2, 0.35, 0.55, WHITE], [f, z - 0.75, z, 8.8, 17.2, 0.35, 0.55, WHITE],
  [f, a, z, 17.9, 21.2, 0, 0.3, IVORY], [f, a, z, 21.2, 21.7, 0, 0.75, MOULD], [f, m - 1.5, m + 1.5, 21.7, 23, -1.2, 0.45, IVORY], [f, m - 1.05, m + 1.05, 23, 24.3, -1, 0.4, MOULD], [f, m - 0.45, m + 0.45, 24.3, 25.1, -0.7, 0.35, WHITE],
]; };
const TOWERS = [['T', 0, 4.7], ['T', LT - 4.7, LT], ['V', 0, 4.2], ['V', LV - 3.9, LV]], PAIRS = [['T', 5.35, 6.95], ['T', 7.25, 8.85], ['T', 9.55, 11.15], ['T', 11.45, 13.05], ['V', 4.5, 5.9], ['V', 6.3, 7.7], ['V', 8.2, 9.6], ['V', 10, 11.4]].map(([f, a, z]) => [f, a + 0.25, z - 0.25]);
const inTower = TOWERS.map(([f, a, z]) => [f, (a + z) / 2 - 0.65, (a + z) / 2 + 0.65]);
const arcade = {
  name: 'tsimiski-venizelou arcade', at: AT, seed: 27727, levels: 4, gf: 9, fh: 4.1, back: 0, first: 9, paint: IVORY, worn: 0.15, ring: arcadeRing, frames: { V: { wall: 0 }, T: { wall: 1, from: [LO, 0], to: [WHOLE, 0] }, O: { wall: 1, from: [0, 0], to: [LO, 0] } }, storeys: bare(arcadeRing, 0, 1),
  plain: [['T', 0, null, -0.8, 9, 0, IVORY], ['O', 0, null, -0.8, 9, 0, 0xdad7cf], ['V', 0, null, -0.8, 9, 0, IVORY]],
  panes: [
    ['T', 6.3, 8.8, 0.6, 3.3, 0.06, BIG, CAFE, 2], ['T', 10.2, 12.7, 0.6, 3.3, 0.06, BIG, CAFE, 2], ['V', 4.6, 7, 0.2, 3.4, 0.06, BIG, CAFE, 2], ['V', 8.4, 10.6, 0.2, 3.4, 0.06, BIG, CAFE, 2], ['V', 11.9, LV - 1.3, 0.2, 3.4, 0.06, BIG, CAFE, 1],
    ['O', 0.2, 2.6, 0.1, 3.3, 0.05, BIG, SMALL, 2], ['O', 3.4, 7, 0.1, 2.9, 0.05, BIG, SMALL, 2], ['O', 3.4, 7, 4.8, 5.7, 0.05, BIG, OFFICE, 3], ...up(4, (k) => [1.6, 5].map((u) => ['O', u - 0.7, u + 0.7, 6.8 + 3.6 * k, 9.2 + 3.6 * k, 0.05, BIG, OFFICE, 2, k + 1])),
    ...PAIRS.flatMap(([f, a, z]) => [[f, a, z, 9.6, 11.8, 0.05, BIG, OFFICE, 2, 1], [f, a, z, 13, 15.8, 0.05, BIG, OFFICE, 2, 2], [f, a, z, 18.2, 20, 0.05, BIG, OFFICE, 2, 3]]),
    ...inTower.flatMap(([f, a, z]) => [[f, a, z, 9.6, 11.8, 0.4, BIG, OFFICE, 2, 1], [f, a, z, 13, 15.9, 0.4, BIG, OFFICE, 2, 2]]),
  ],
  rounds: cols.map((c) => c.round),
  boxes: [
    ...cols.flatMap((c) => c.boxes), ['T', 0, LT, 5.3, 5.75, 0, 1.05, MOULD], ['V', 0, LV, 5.3, 5.75, 0, 1.05, MOULD],
    ...TOWERS.flatMap(([f, a, z]) => tower(f, a, z)), ...[['T', LT], ['V', LV]].flatMap(([f, l]) => [[f, 0, l, 8.45, 8.8, 0, 0.7, MOULD], [f, 0, l, 16.7, 17.3, 0, 0.8, MOULD], [f, 0, l, 17.3, 17.9, 0, 1.15, WHITE], [f, 0, l, 21, 21.6, -0.3, 0.2, MOULD]]),
    ['T', 8.95, 9.45, 8.8, 16.7, 0, 0.22, WHITE], ['V', 7.75, 8.15, 8.8, 16.7, 0, 0.22, WHITE],
    ['O', 0, 3, 3.5, 3.8, 0, 1.1, 0xd2cfc6], ['O', 0, 0.2, -0.8, 9, 0, 0.12, 0xe9e6de], ['O', 2.7, 3.3, -0.8, 6, 0, 0.2, 0xcfccc4], ['O', 3.3, 7.1, 5.95, 6.15, 0, 1.7, 0x8b8880], ['O', 3.4, 7, 3.75, 4.55, 0, 0.35, 0x2196c8], ['O', 3.4, 7, 3.05, 3.65, 0, 0.3, 0x2196c8], ...up(4, (k) => [1.6, 5].map((u) => ['O', u - 1.2, u + 1.2, 6.5 + 3.6 * k, 6.75 + 3.6 * k, 0, 0.8, 0xe9e6de])), ['O', 0, LO, 20.8, 21.4, 0, 0.6, 0xe9e6de],
    // balustrades of stone on the lower storey
    ...[...PAIRS, ...inTower].map(([f, a, z], k) => [f, a - 0.15, z + 0.15, 8.8, 9.55, k < 8 ? 0.55 : 0.75, k < 8 ? 0.7 : 0.9, WHITE]), ...[...PAIRS, ...inTower].map(([f, a, z], k) => [f, a - 0.2, z + 0.2, 12.6, 12.85, 0, k < 8 ? 0.75 : 1.05, MOULD]),
    // the olive piers beside the two arches
    ['T', 13.95, 14.5, -0.4, 5.3, 0, 0.2, OLIVE], ['T', 16.4, 17, -0.4, 5.3, 0, 0.2, OLIVE], ['V', 1.1, 1.5, -0.4, 5.3, 0, 0.2, OLIVE], ['V', 2.95, 3.4, -0.4, 5.3, 0, 0.2, OLIVE],
    ['T', 6, 9, -0.4, 0.55, 0, 0.2, WHITE], ['T', 9.95, 12.95, -0.4, 0.55, 0, 0.2, WHITE], ['V', 4.45, LV - 1.1, 3.5, 3.65, 0, 3, 0x55575a],
  ],
  cloths: [['T', 6.1, 8.95, 4.2, 0.9, 0.95, 0x47474a], ['T', 10.05, 12.9, 4.2, 0.9, 0.95, 0x47474a]],
  rails: [...up(4, (k) => [1.6, 5].map((u) => ['O', u - 1.15, u + 1.15, 6.75 + 3.6 * k, 0.95, 0.75, 'ornate', IRON])), ...PAIRS.map(([f, a, z]) => [f, a - 0.15, z + 0.15, 12.85, 0.95, 0.72, 'ornate', IRON]), ...inTower.map(([f, a, z]) => [f, a - 0.15, z + 0.15, 12.85, 0.95, 1.02, 'ornate', IRON]), ['T', 4.8, LT - 4.8, 17.9, 0.95, 1.05, 'ornate', IRON], ['V', 4.3, LV - 4, 17.9, 0.95, 1.05, 'ornate', IRON]],
  boards: [
    ['O', 3.45, 6.95, 3.8, 4.5, 0.37, 'opap', 0.8], ['O', 3.45, 6.95, 3.1, 3.6, 0.32, 'line', 0.5], ['O', 0.3, 2.6, 4.1, 5.8, 0.06, 'low'],
    ['T', 1.1, 4.9, 0, 4.9, 0.07, 'let', 0.12], ['T', 6.3, 8.8, 4.25, 5.2, 0.07, 'wheels'], ['T', 10.2, 12.7, 4.25, 5.2, 0.07, 'wheels'], ['T', 14.5, 16.4, 0, 5.1, 0.08, 'gate', 0.12], ['V', 1.5, 2.95, 0, 5.1, 0.08, 'gate', 0.12],
    ['T', 6.4, 8.8, 5.95, 6.4, 0.06, 'burger', 0.3], ['T', 10.1, 12.8, 5.9, 6.6, 0.06, 'goodys', 0.45], ['V', 0.7, 3.4, 5.9, 6.6, 0.4, 'goodys', 0.45], ['T', 9.05, 9.95, 3.4, 4.3, 0.96, 'flag', 0.8],
    ...[['T', 5.4, 7.6], ['T', 7.8, 10], ['T', 10.4, 12.6], ['V', 4.4, 6], ['V', 6.2, 7.8], ['V', 8.1, 9.7], ['V', 9.9, 11.5]].map(([f, a, z]) => [f, a, z, 6.75, 8.3, 0.07, 'low']), ...TOWERS.flatMap(([f, a, z]) => [[f, (a + z) / 2 - 1.1, (a + z) / 2 + 1.1, 6.75, 8.3, 0.4, 'low'], [f, (a + z) / 2 - 1.15, (a + z) / 2 + 1.15, 18.1, 20.4, 0.34, 'low'], [f, (a + z) / 2 - 0.55, (a + z) / 2 + 0.55, 21.9, 23, 0.48, 'round']]),
  ],
  pictures: {
    opap: [330, 66, (g, w, h) => { ground(g, w, h, '#2196c8'), says(g, 'οπαπ', w * 0.86, h * 0.56, w * 0.2, 'round', 36, '#ffffff', 400), (g.fillStyle = '#ffffff'), g.fillRect(0, h * 0.88, w, 3), (g.fillStyle = '#7d3b52'), g.fillRect(w * 0.14, 4, 52, h - 8), (g.fillStyle = '#f0c23a'), g.beginPath(); for (let k = 0; k < 10; k++) { const a = (k * Math.PI) / 5 - Math.PI / 2, r = k % 2 ? 10 : 23; g[k ? 'lineTo' : 'moveTo'](w * 0.14 + 26 + r * Math.cos(a), h / 2 + r * Math.sin(a)); } g.fill(); }],
    line: [240, 34, (g, w, h) => { ground(g, w, h, '#2196c8'), (g.fillStyle = '#dff0f8'); for (let k = 0; k < 6; k++) g.fillRect(w * 0.18 + k * 21, h * 0.3, 11, h * 0.4); }],
    goodys: letters(270, 70, '#e6dec8', "GOODY'S", 'fat', 58, '#d81f2a'), burger: letters(240, 45, '#e6dec8', 'BURGER HOUSE', 'plain', 30, '#3a3632'), low: arch('#e6dec8', '#3a3a36', '#9a927c'),
    round: [80, 80, (g, w, h) => { ground(g, w, h, '#e6dec8'), (g.fillStyle = '#f6f3ea'), g.beginPath(), g.arc(w / 2, h / 2, 37, 0, 7), g.fill(), (g.fillStyle = '#4a4a46'), g.beginPath(), g.arc(w / 2, h / 2, 23, 0, 7), g.fill(); }],
    wheels: [250, 95, (g, w, h) => { ground(g, w, h, '#26231f'), (g.strokeStyle = '#8b8470'), (g.lineWidth = 4); for (const x of [0.17, 0.5, 0.83]) g.beginPath(), g.arc(w * x, h / 2, 21, 0, 7), g.moveTo(w * (x - 0.16), h / 2), g.lineTo(w * x - 21, h / 2), g.moveTo(w * x + 21, h / 2), g.lineTo(w * (x + 0.16), h / 2), g.moveTo(w * x, 0), g.lineTo(w * x, h / 2 - 21), g.moveTo(w * x, h / 2 + 21), g.lineTo(w * x, h), g.stroke(); g.strokeRect(2, 2, w - 4, h - 4); }],
    gate: [140, 360, (g, w, h) => { ground(g, w, h, '#a9a68c'), (g.fillStyle = '#2a2927'), g.beginPath(), g.arc(w / 2, h * 0.2, w * 0.48, Math.PI, 0), g.lineTo(w * 0.98, h), g.lineTo(w * 0.02, h), g.fill(), (g.fillStyle = '#8f8b7d'), g.fillRect(w * 0.14, h * 0.3, w * 0.72, h * 0.7), (g.fillStyle = '#1b1d1f'), g.fillRect(w * 0.2, h * 0.34, w * 0.27, h * 0.62), g.fillRect(w * 0.53, h * 0.34, w * 0.27, h * 0.62); }],
    flag: plate(90, 90, '#26231f', [["GOODY'S", 0.5, 'fat', 20, '#e8452f']]),
    let: [380, 480, (g, w, h) => {
      ground(g, w, h, '#efeadf'), (g.strokeStyle = '#c9c1ab'), (g.lineWidth = 6); for (const x of [0.18, 0.5, 0.82]) g.beginPath(), g.arc(w * x, h * 0.14, 25, 0, 7), g.stroke(); g.strokeRect(8, h * 0.04, w - 16, h * 0.2), (g.fillStyle = '#c9c1ab'), g.fillRect(8, h * 0.135, w - 16, 5);
      (g.fillStyle = '#6f7770'), g.fillRect(8, h * 0.45, w * 0.33, h * 0.5), g.fillRect(w * 0.68, h * 0.45, w * 0.3, h * 0.5), (g.fillStyle = '#2e3230'), g.fillRect(w * 0.42, h * 0.48, w * 0.2, h * 0.42);
      for (const [x, y, c] of [[0.08, 0.34, '#d8a79a'], [0.16, 0.38, '#8f6a72'], [0.25, 0.34, '#c98b6a'], [0.31, 0.39, '#6d7d58'], [0.7, 0.35, '#c97f6a'], [0.79, 0.38, '#d9b28f'], [0.88, 0.34, '#87606d'], [0.94, 0.39, '#6d7d58']]) (g.fillStyle = c), g.beginPath(), g.arc(w * x, h * y, 17, 0, 7), g.fill();
      (g.fillStyle = '#a8d3c6'), g.fillRect(w * 0.36, h * 0.28, w * 0.3, h * 0.15), (g.fillStyle = '#f0c3bf'), g.fillRect(w * 0.38, h * 0.295, w * 0.26, h * 0.1), says(g, 'Μωracles', w * 0.51, h * 0.345, w * 0.24, 'didot', 24, '#7a3f45', 400);
      (g.fillStyle = '#f7f7f4'), g.fillRect(w * 0.09, h * 0.52, w * 0.22, h * 0.09), says(g, 'ΕΝΟΙΚΙΑΖΕΤΑΙ', w * 0.2, h * 0.565, w * 0.2, 'plain', 17, '#c4202a');
    }],
  },
  street: [['clear', 'V', 7, 3, 2.6, 'stuff']], glows: [['T', 7.5, 1.4, 2.9, 1.8, 2, 1.4], ['T', 11.4, 1.4, 2.9, 1.8, 2, 1.4], ['V', 7, 1.6, 3, 2.6, 2.2, 1.6]],
};

// ---- the office block of dark glass
const F0 = 5.5, FH = 3.4, FAWN = 0xb9ac95, PALE = 0xd6d3cb;
const glassRing = [[44.9, -13.2, 2], [40.6, -7.7, 2], [45.9, -3.7, 0], [35.8, 9.6, 1], [15.3, -5.2, 1], [30.4, -24.2, 0]], GT = far(glassRing, 3), GV = far(glassRing, 4);
/** Three bays of a storey: a wide and a narrow pane in turn, a low one under each. Painted, because the panes of the game are lighter than this glass. */
const band = (...light) => [330, 136, (g, w, h) => {
  ground(g, w, h, '#4b463f'); let x = 4;
  [66, 34, 66, 34, 66, 34].forEach((b, k) => { const t = light[k], f = g.createLinearGradient(x, 0, x + b, 110); f.addColorStop(0, `rgb(${66 * t},${74 * t},${82 * t})`), f.addColorStop(1, `rgb(${46 * t},${50 * t},${54 * t})`), (g.fillStyle = f), g.fillRect(x, 10, b, 80), (g.fillStyle = `rgb(${40 * t},${40 * t},${41 * t})`), g.fillRect(x, 95, b, 30), (x += b + 5); });
}];
const glass = {
  name: 'tsimiski-venizelou glass', at: AT, seed: 28081, levels: 9, gf: F0, fh: FH, back: 0, first: 10, paint: 0x6d675d, ring: glassRing, frames: { T: { wall: 3 }, V: { wall: 4 } }, storeys: bare(glassRing, 3, 4),
  plain: [['T', 0, null, -0.8, F0, 0, 0x37342f], ['V', 0, null, -0.8, F0, 0, 0x2f2d2a]],
  panes: [
    ['T', 0.7, 3.5, 0.1, 3.7, 0.05, BIG, CAFE, 2], ['V', GV - 8.6, GV - 5.2, 0.1, 3.7, 0.05, BIG, CAFE, 2], ['V', GV - 4.9, GV - 1.3, 0.1, 3.7, 0.05, BIG, CAFE, 2],
    ['T', 15.4, 18.3, 0.1, 2.75, 0.05, DOOR], ['T', 15.4, 18.3, 3.4, 5, 0.05, BIG, OFFICE, 2],
    ['T', 19.5, 21.7, 0.1, 3.6, 0.05, BIG, CLOTHES, 1], ['T', 21.9, GT - 0.4, 0.1, 3.6, 0.05, BIG, CLOTHES, 2], ['V', 1, 6.6, 0.1, 3.4, 0.05, BIG, SMALL, 3], ['V', 7.4, 14.6, 0.1, 3.4, 0.05, BIG, SMALL, 4],
    ...[[2, 0], [5, 2], [1, 4], [6, 5], [3, 6]].flatMap(([n, k]) => [['T', 0.9 + 3.02 * n, 2.7 + 3.02 * n, F0 + FH * k + 1.12, F0 + FH * (k + 1) - 0.28, 0.1, BIG, OFFICE, 1, k + 1], ['V', 0.2 + 2.68 * n, 1.8 + 2.68 * n, F0 + FH * k + 1.12, F0 + FH * (k + 1) - 0.28, 0.1, BIG, OFFICE, 1, k + 1]]),
  ],
  boxes: [
    ...up(9, (k) => [['T', 0.6, GT, F0 + FH * k - 0.16, F0 + FH * k + 0.1, 0, 0.45, FAWN], ['V', 0, GV - 2.7, F0 + FH * k - 0.16, F0 + FH * k + 0.1, 0, 0.45, FAWN]]),
    // the plain slab of stone at the corner, up the whole house
    ['V', GV - 2.7, GV, F0 - 0.3, 33.4, 0, 0.55, PALE], ['T', 0, 0.6, F0 - 0.3, 33.4, 0, 0.55, PALE], ['V', GV - 1, GV, -0.5, F0, 0, 0.45, PALE], ['T', 0, 0.5, -0.5, F0, 0, 0.45, PALE], ['T', 3.7, 4.2, -0.5, F0, 0, 0.3, PALE],
    ['T', 0, GT, 4.95, F0 + 0.05, 0, 0.35, PALE], ['V', 0, GV, 4.95, F0 + 0.05, 0, 0.35, PALE], ['T', 14.6, 15.2, -0.5, 5, 0, 0.35, PALE], ['T', 18.5, 19.1, -0.5, 5, 0, 0.35, PALE], ['T', 15.2, 18.5, 2.85, 3.3, 0, 0.3, 0xe9e7e2], ['T', 4.4, 14.4, 3.6, 4.65, 0, 0.3, 0x3d2337],
    ['V', 7, 14.8, 3.6, 4.7, 0, 0.3, 0x1f6b3a], ['T', 13.2, 14.4, -0.4, 3.6, 0, 0.12, 0x3d2337],
  ],
  cloths: [['T', 0.6, 3.6, 4.85, 1.2, 0.35, 0xe0a56c], ['V', GV - 8.8, GV - 1.2, 4.85, 1.2, 0.35, 0xe6cda6], ['T', 19.2, GT - 0.2, 4.9, 1.7, 1, 0x6b7480]],
  boards: [
    ...up(8, (k) => up(4, (n) => [['T', 0.6 + ((GT - 0.6) / 4) * n, 0.6 + ((GT - 0.6) / 4) * (n + 1), F0 + FH * k + 0.1, F0 + FH * (k + 1) - 0.16, 0.06, ['dim', 'mixed', 'dull'][(2 * k + n + (k >> 1)) % 3]], ['V', ((GV - 2.7) / 4) * n, ((GV - 2.7) / 4) * (n + 1), F0 + FH * k + 0.1, F0 + FH * (k + 1) - 0.16, 0.06, ['mixed', 'dull', 'dim'][(2 * k + n + (k >> 1)) % 3]]])),
    ['T', 1.2, 2.7, 2.5, 4, 0.09, 'mikel', 0.7], ['V', GV - 3.4, GV - 1.9, 2.5, 4, 0.09, 'mikel', 0.7], ['T', 4.4, 14.4, 3.6, 4.65, 0.32, 'optima', 0.35], ['T', 4.5, 9.1, 0.05, 3.55, 0.06, 'bank', 0.45], ['T', 9.4, 13.1, 0.05, 3.55, 0.06, 'bank', 0.45], ['T', 13.25, 14.35, 0.1, 3.4, 0.14, 'cash', 0.4], ['T', 15.3, 17.4, 2.88, 3.27, 0.32, 'hall', 0.1], ['T', 19.3, GT - 0.3, 3.62, 3.88, 1.72, 'promoda', 0.15], ['T', 21.75, 21.83, 0.1, 3.6, 0.12, 'neon', 1.6],
  ],
  pictures: {
    dim: band(0.8, 1, 0.9, 0.7, 1.1, 0.8), mixed: band(1, 0.8, 1.9, 1.7, 0.9, 1.1), dull: band(1.3, 0.9, 0.75, 1, 0.8, 1.4), neon: [8, 60, (g, w, h) => ground(g, w, h, '#ffe3c0')],
    optima: [680, 72, (g, w, h) => { ground(g, w, h, '#3d2337'), says(g, 'Optima', w * 0.68, h * 0.42, 190, 'fat', 48, '#f08a35'), says(g, 'bank', w * 0.76, h * 0.86, 60, 'round', 17, '#f08a35'); }],
    // a bank by day: a pale hall behind clean glass, a band of its own colour
    bank: [230, 175, (g, w, h) => { const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#5c5a58'), f.addColorStop(0.5, '#a39d95'), f.addColorStop(1, '#6d6862'), (g.fillStyle = f), g.fillRect(0, 0, w, h), (g.fillStyle = '#fff6e4'); for (const x of [0.1, 0.4, 0.7]) g.fillRect(w * x, h * 0.1, 40, 5); (g.fillStyle = '#4d3a48'), g.fillRect(w * 0.12, h * 0.6, w * 0.34, h * 0.22), (g.fillStyle = '#3d2337'), g.fillRect(0, h * 0.44, w, h * 0.07), (g.fillStyle = '#f08a35'), g.fillRect(w * 0.7, h * 0.2, w * 0.17, h * 0.6), (g.fillStyle = '#f6e9dc'), g.fillRect(w * 0.73, h * 0.27, w * 0.11, h * 0.14), (g.fillStyle = '#2a2826'); for (const x of [0, 0.325, 0.655, 0.985]) g.fillRect(w * x, 0, 4, h); }], hall: letters(210, 39, '#e9e7e2', 'ΜΕΓΑΡΟΝ ΒΟΓΑ', 'plain', 23, '#4a4038'), promoda: letters(560, 26, '#59626e', 'P R O M O D A', 'didot', 22, '#d9dde0'),
    cash: [110, 330, (g, w, h) => { ground(g, w, h, '#3d2337'), (g.fillStyle = '#f08a35'), g.save(), g.translate(w * 0.72, h * 0.3), g.rotate(-0.12), g.fillRect(-9, -70, 22, 200), g.restore(), g.fillRect(8, h * 0.72, 22, 34), g.fillRect(40, h * 0.8, 30, 24), (g.fillStyle = '#d5d7d8'), g.fillRect(w * 0.18, h * 0.42, w * 0.5, h * 0.27), (g.fillStyle = '#28486a'), g.fillRect(w * 0.26, h * 0.45, w * 0.34, h * 0.1); }],
    mikel: [150, 150, (g, w, h) => { ground(g, w, h, '#26211d'), (g.fillStyle = '#a82a2c'), g.beginPath(), g.arc(w / 2, h * 0.44, 62, 0, 7), g.fill(), (g.fillStyle = '#f5f1e8'), g.beginPath(), g.arc(w / 2, h * 0.44, 41, 0, 7), g.fill(), (g.fillStyle = '#1f1b1a'), g.beginPath(), g.ellipse(w * 0.5, h * 0.33, 27, 12, 0, 0, 7), g.ellipse(w * 0.5, h * 0.58, 20, 17, 0, 0, 7), g.fill(), g.fillRect(w * 0.37, h * 0.42, 14, 4), g.fillRect(w * 0.54, h * 0.42, 14, 4), says(g, 'Mikel', w / 2 + 2, h * 0.83 + 2, w * 0.9, 'brush', 54, '#1f1b1a'), says(g, 'Mikel', w / 2, h * 0.83, w * 0.9, 'brush', 54, '#f2b84a'); }],
  },
  street: [['clear', 'V', GV - 8.2, 4, 2.6, 'stuff'], ['clear', 'V', GV - 8.2, 4, 2, 'tree'], ['kiosk', 'V', GV - 8.2, 4, 3]],
  glows: [['T', 2, 1.4, 3.2, 1.8, 2, 1.5], ['V', GV - 5, 1.6, 3.2, 3.2, 2.2, 1.7], ['T', 9, 1.3, 3, 3, 2, 1.2], ['T', 22, 1.6, 3.2, 2.4, 2, 1.7]],
};

// ---- the hotel with its round corner: flat here, its balconies and its cornice round
const STONE = 0xa8a9a4, UPPER = 0xc6c0b0, CORN = 0xd2cdbf, BLACK = 0x232324;
const cut = 3.2, palaceRing = [[9.1, 35.4, 2], [5.1, 32.4, 2], [-1.5, 40.2, 0], [-14.3, 30.4, 1], [-0.5 - 0.592 * cut, 11.6 + 0.806 * cut, 1], [-0.5 + 0.798 * cut, 11.6 + 0.603 * cut, 1], [17.1, 24.9, 2]];
const PV = far(palaceRing, 3), PC = far(palaceRing, 4), PT = far(palaceRing, 5), Y = (k) => 8.9 + 3.6 * k;
const PW = [...[1.5, 4.9, 8.3, 11.7, 15.1].map((u) => ['T', u, u + 1.4]), ...[3, 6.4, 9.8, 13.2, 16.6].map((u) => ['V', u, u + 1.4])];
const palace = {
  name: 'tsimiski-venizelou palace', at: AT, seed: 236, levels: 5, gf: 8.6, fh: 3.6, back: 0, first: 9, paint: UPPER, worn: 0.2, ring: palaceRing,
  frames: { V: { wall: 3 }, C: { wall: 4 }, T: { wall: 5 }, ST: { wall: 5, from: [PT - 0.55, 0.25], to: [PT - 0.55, 1.05] }, SB: { wall: 5, from: [PT - 0.62, 1.05], to: [PT - 0.62, 0.25] }, SV: { wall: 3, from: [1.7, 0.25], to: [1.7, 1.05] }, SW: { wall: 3, from: [1.63, 1.05], to: [1.63, 0.25] } },
  storeys: bare(palaceRing, 3, 4, 5), plain: [['V', 0, null, -0.8, 8.6, 0, STONE], ['C', 0, null, -0.8, 8.6, 0, STONE], ['T', 0, null, -0.8, 8.6, 0, STONE]],
  panes: [
    ['T', 0.3, 3.3, 0.1, 2.9, 0.05, BIG, CAFE, 2], ['T', 3.9, 5.3, 0.1, 2.9, 0.05, BIG, SMALL, 1], ['T', 9, 12.2, 0.1, 3.3, 0.05, BIG, SMALL, 2], ['T', 14.9, PT - 1.2, 0.4, 3.2, 0.05, BIG, CLOTHES, 2], ['V', 1.5, 6.6, 0.5, 3.3, 0.05, BIG, CLOTHES, 3], ['V', 8, 12.6, 0.5, 3.3, 0.05, BIG, CLOTHES, 2], ['V', 14, 18.6, 0.5, 3.3, 0.05, BIG, SMALL, 2],
    ...[['T', 0.6, 3.2], ['T', 4.6, 7.6], ['T', 9, 12], ['T', 14.6, 17.8], ['C', 0.8, PC - 0.8], ['V', 1.8, 5], ['V', 7, 10], ['V', 12, 15], ['V', 16.4, 19]].map(([f, a, z]) => [f, a, z, 5.7, 7.6, 0.05, BIG, OFFICE, 3, 0]),
    ...up(4, (k) => [...PW.map(([f, a, z]) => [f, a, z, Y(k) + 0.05, Y(k) + 2.45, 0.05, BIG, OFFICE, 2, k + 1]), ['C', 0.7, PC - 0.7, Y(k) + 0.05, Y(k) + 2.5, 0.05, BIG, OFFICE, 4, k + 1]]),
  ],
  rounds: [...up(4, (k) => [['C', PC / 2, -1.6, 2.65, Y(k) - 0.22, Y(k), CORN, -58, 58]]), ['C', PC / 2, -1.6, 2.9, 22.7, 23.2, CORN, -62, 62]],
  boxes: [
    ...up(9, (k) => [[PT - 1.1, PT, 'T'], [0, 1.2, 'V'], [0, 0.55, 'C'], [PC - 0.55, PC, 'C'], [13.6, 14.6, 'T'], [6.8, 7.8, 'V'], [12.8, 13.8, 'V']].map(([a, z, f]) => [f, a, z, k ? 0.93 * k - 0.35 : -0.7, 0.93 * k + 0.52, 0, 0.12, 0xb4b5b0])),
    ...[['T', PT], ['V', PV]].flatMap(([f, l]) => [[f, 0, l, 8.45, 8.9, 0, 1, CORN], [f, 0, l, 19.2, 19.45, 0, 0.2, CORN], [f, 0, l, 22.7, 23.2, 0, 0.7, CORN]]), ...up(6, (k) => [['T', 1 + 3.4 * k, 1.4 + 3.4 * k, 7.9, 8.45, 0, 0.7, CORN], ['V', 1 + 3.6 * k, 1.4 + 3.6 * k, 7.9, 8.45, 0, 0.7, CORN]]),
    ...up(3, (k) => PW.map(([f, a, z]) => [f, a - 0.4, z + 0.4, Y(k + 1) - 0.2, Y(k + 1), 0, 0.6, CORN])),
    // the marquee of the hotel, the long canopy over the shops beside it
    ['T', 0, 3.6, 3.05, 3.9, 0, 1.7, BLACK], ['T', 3.8, 13.5, 4, 4.3, 0, 1.6, 0x3b3631], ['T', 5.4, 5.8, -0.4, 4, 0, 0.12, 0xb9ac92], ['T', 8.4, 8.9, -0.4, 4, 0, 0.12, 0xb9ac92], ['T', 12.3, 12.8, -0.4, 4, 0, 0.12, 0xb9ac92], ['ST', 0, 0.8, 9.6, 19.6, -0.07, 0, BLACK], ['SV', 0, 0.8, 9.6, 19.6, -0.07, 0, BLACK],
  ],
  rails: [['T', 0.2, PT, 8.9, 0.95, 0.95, 'ornate', BLACK], ['V', 0, PV - 0.2, 8.9, 0.95, 0.95, 'ornate', BLACK], ...up(4, (k) => [['C', 0.15, PC - 0.15, Y(k), 0.95, 0.72, 'ornate', BLACK]]), ...up(3, (k) => PW.map(([f, a, z]) => [f, a - 0.35, z + 0.35, Y(k + 1), 0.95, 0.56, 'ornate', BLACK]))],
  boards: [
    ['T', 0.15, 3.45, 3.12, 3.82, 1.72, 'hotel', 0.7], ['T', 5.8, 8.4, 0, 3.7, 0.06, 'shut'], ['C', 0.7, PC - 0.7, 0, 3.1, 0.06, 'tag'], ['C', 0.7, PC - 0.7, 3.45, 3.95, 0.06, 'calC', 0.35], ['T', 14.9, PT - 1.2, 3.3, 3.85, 0.07, 'cal', 0.5], ['V', 1.6, 6.5, 3.4, 3.95, 0.07, 'cal', 0.5], ['V', 8.1, 12.5, 3.4, 3.95, 0.07, 'cal', 0.5],
    ...['ST', 'SB', 'SV', 'SW'].map((f) => [f, 0.03, 0.77, 9.65, 19.55, 0.02, 'tall', 0.6]),
  ],
  pictures: {
    hotel: plate(330, 70, '#232324', [['LE PALACE HÔTEL', 0.54, 'wide', 34, '#f1efe9']]), tall: down('HOTEL LE PALACE', 56, 700, '#2a2a2b', 'wide', 44, '#f1efe9'), cal: letters(400, 50, '#3a3c3c', 'CALLIOPE', 'thin', 44, '#f4f4f2'), calC: letters(300, 50, '#a8a9a4', 'CALLIOPE', 'thin', 44, '#6d6f6c'),
    shut: [130, 185, (g, w, h) => { ground(g, w, h, '#6f6a62'), (g.fillStyle = '#5b564f'); for (let y = 0; y < h; y += 7) g.fillRect(0, y, w, 2); }],
    tag: [330, 310, (g, w, h) => {
      ground(g, w, h, '#a3a5a2'), (g.fillStyle = '#8b8d8a'); for (let y = 0; y < h; y += 11) g.fillRect(0, y, w, 3);
      const blob = (col, line, pts) => { (g.fillStyle = col), (g.strokeStyle = line), (g.lineWidth = 6), g.beginPath(), g.moveTo(w * pts[0][0], h * pts[0][1]); for (const [a, b, x, y] of pts.slice(1)) g.quadraticCurveTo(w * a, h * b, w * x, h * y); g.closePath(), g.fill(), g.stroke(); };
      blob('#d9a3cf', '#a8324a', [[0.03, 0.9], [0, 0.4, 0.16, 0.24], [0.4, 0.2, 0.42, 0.5], [0.3, 0.6, 0.42, 0.82], [0.2, 0.98, 0.03, 0.9]]), blob('#8fa8dd', '#a8324a', [[0.62, 0.2], [0.98, 0.2, 0.97, 0.55], [0.95, 0.9, 0.66, 0.92], [0.8, 0.6, 0.62, 0.2]]), blob('#6cc0c4', '#3a4a6a', [[0.34, 0.6], [0.34, 0.3, 0.52, 0.3], [0.72, 0.34, 0.68, 0.64], [0.5, 0.74, 0.34, 0.6]]), blob('#b9d27a', '#3a4a6a', [[0.36, 0.72], [0.5, 0.68, 0.64, 0.86], [0.5, 0.92, 0.36, 0.72]]);
      (g.strokeStyle = '#3a4a6a'), (g.lineWidth = 4), g.beginPath(), g.arc(w * 0.45, h * 0.46, 15, 0, 7), g.moveTo(w * 0.6, h * 0.44), g.arc(w * 0.57, h * 0.46, 13, 0, 7), g.stroke();
    }],
  },
  street: [['clear', 'T', 13.6, 3, 2.4], ['kiosk', 'T', 13.6, 2.9, 2.6]], glows: [['T', 1.8, 1.6, 2.8, 1.8, 2, 1.7], ['T', 10.6, 1.4, 3, 1.8, 2, 1.4], ['T', 16.4, 1.3, 3, 2, 2, 1.3], ['V', 4, 1.3, 3, 2.8, 2, 1.5]],
};

// ---- the ivory offices with the fins
const CREAM = 0xe8dfca, TRIM = 0xf2ecdc, LEAD = 0x8d9096, cut2 = 2;
const finsRing = [[-38.7, 8.9, 2], [-34.7, 3.7, 2], [-38.6, 0.7, 2], [-41.6, 4.6, 0], [-52.4, -3.9, 1], [-41.9, -17.7, 1], [-18.1 - 0.795 * cut2, 0.5 - 0.607 * cut2, 1], [-18.1 - 0.613 * cut2, 0.5 + 0.79 * cut2, 1], [-29.9, 15.7, 0]];
const NT = far(finsRing, 5), NC = far(finsRing, 6), NV = far(finsRing, 7), NW = far(finsRing, 4), K0 = 7, KH = 3.55;
const wing = (f, a, z) => up(5, (k) => [0.3, 0.7].map((q) => { const m = a + (z - a) * q; return [f, m - 0.5, m + 0.5, K0 + KH * k + 0.75, K0 + KH * k + 2.6, 0.55, BIG, OFFICE, 1, k + 1]; }));
const MT = up(5, (k) => 9.1 + 2.35 * k), MV = [7, 9.1];
const lintel = (f, a, z) => [[f, a, z, K0, K0 + 5 * KH + 0.2, 0, 0.5, CREAM], [f, a - 0.35, z + 0.35, K0 + 4 * KH - 0.25, K0 + 4 * KH + 0.55, 0.5, 1.7, TRIM], [f, a - 0.35, z + 0.35, K0 + 5 * KH + 0.1, K0 + 5 * KH + 0.55, 0, 1.8, TRIM]];
const PIERS = [0, 5.5, 10.3, 16.3, 20.9, NT - 0.7];
const fins = {
  name: 'tsimiski-venizelou fins', at: AT, seed: 6373, levels: 6, gf: K0, fh: KH, back: 0, first: 9, paint: CREAM, ring: finsRing, frames: { T: { wall: 5 }, C: { wall: 6 }, V: { wall: 7 }, W: { wall: 4 } }, storeys: bare(finsRing, 4, 5, 6, 7),
  plain: [['W', 0, null, -0.8, K0, 0, 0x6d6a65], ['T', 0, null, -0.8, K0, 0, CREAM], ['C', 0, null, -0.8, K0, 0, CREAM], ['V', 0, null, -0.8, K0, 0, 0x57534e]],
  panes: [
    ['T', 6.3, 10.1, 0.1, 3, 0.05, BIG, SMALL, 2], ['T', 21.8, NT - 0.8, 0.1, 3, 0.05, BIG, SMALL, 3], ['T', 21.8, NT - 0.8, 4, 5.4, 0.05, BIG, OFFICE, 4], ['T', 14.4, 16.1, 0.1, 2.9, 0.05, BIG, OFFICE, 1], ['C', 0.5, NC - 0.5, 0, 2.7, 0.05, DOOR], ['V', NV - 5.6, NV - 4, 0.1, 2.9, 0.05, BIG, BAKERY, 1], ['V', 1, 5.4, 0.1, 3, 0.05, BIG, SMALL, 2], ['V', 6.4, 11, 0.1, 3, 0.05, BIG, SMALL, 2],
    ...wing('T', 0.2, 7.6), ...wing('T', NT - 7.6, NT - 0.2), ...wing('V', 0.2, 6), ...wing('W', 0.2, 6), ['W', 0.9, 6.2, 0.1, 3, 0.05, BIG, SMALL, 3], ['W', 0.9, 6.2, 4, 5.4, 0.05, BIG, OFFICE, 4], ...up(5, (k) => [8, 10.3, 12.6, 14.9].map((u) => ['W', u - 0.5, u + 0.5, K0 + KH * k + 0.7, K0 + KH * k + 2.8, 0.05, BIG, OFFICE, 1, k + 1])), ...wing('V', 10.9, NV - 0.2), ...up(5, (k) => [...MT.map((u) => ['T', u - 0.55, u + 0.55, K0 + KH * k + 0.7, K0 + KH * k + 2.8, 0.05, BIG, OFFICE, 1, k + 1]), ...MV.map((u) => ['V', u - 0.45, u + 0.45, K0 + KH * k + 0.7, K0 + KH * k + 2.8, 0.05, BIG, OFFICE, 1, k + 1])]),
  ],
  boxes: [
    ...PIERS.map((u) => ['T', u, u + 0.7, -0.8, 5.6, 0, 0.4, TRIM]), ['C', 0, 0.45, -0.8, 5.6, 0, 0.35, TRIM], ['C', NC - 0.45, NC, -0.8, 5.6, 0, 0.35, TRIM], ['V', NV - 0.6, NV, -0.8, 5.6, 0, 0.4, TRIM], ['V', NV - 6.4, NV - 5.8, -0.8, 5.6, 0, 0.4, TRIM], ['V', 0, 0.6, -0.8, 5.6, 0, 0.4, TRIM],
    ...[['T', NT], ['C', NC], ['V', NV], ['W', NW]].flatMap(([f, l]) => [[f, 0, l, 5.55, 6.75, 0, 0.6, TRIM], [f, 0, l, 6.75, 7, 0, 0.8, TRIM]]),
    ...lintel('T', 0, 7.8), ...lintel('W', 0, 6.2), ...[0, 6.3, 11.4, NW - 0.7].map((u) => ['W', u, u + 0.7, -0.8, 5.6, 0, 0.4, TRIM]), ['W', 0.7, 6.3, 3.05, 3.95, 0, 0.3, 0xd8291f], ...[6.85, 9.15, 11.45, 13.75, 16].map((u) => ['W', u - 0.25, u + 0.25, K0, K0 + 5 * KH + 0.9, 0, 0.6, TRIM]), ...lintel('T', NT - 7.8, NT), ...lintel('V', 0, 6.2), ...lintel('V', 10.7, NV), ['C', 0, NC, K0, K0 + 5 * KH + 0.2, 0, 0.45, CREAM], ['C', -0.4, NC + 0.4, K0 + 5 * KH + 0.1, K0 + 5 * KH + 0.55, 0, 1.6, TRIM], ['C', -0.4, NC + 0.4, K0 + 4 * KH - 0.25, K0 + 4 * KH + 0.55, 0.4, 1.5, TRIM],
    // the fins end above the roof, stepped to the middle
    ...up(6, (k) => { const u = 7.95 + 2.35 * k, h = K0 + 5 * KH + 0.9 + 0.35 * Math.min(k, 5 - k); return [['T', u - 0.28, u + 0.28, K0, h, 0, 0.7, TRIM]]; }), ...[6.35, 8.05, 9.75].map((u, k) => ['V', u - 0.2, u + 0.2, K0, K0 + 5 * KH + 1 + (k === 1 ? 0.5 : 0), 0, 0.7, TRIM]), ...up(5, (k) => MT.map((u) => ['T', u - 0.55, u + 0.55, K0 + KH * k - 0.1, K0 + KH * k + 0.6, 0, 0.12, 0xd8bd84])),
    ['T', 7.95, NT - 7.95, K0 + 5 * KH, K0 + 5 * KH + 0.7, -0.3, 0.1, CREAM],
    ['T', 0.7, 5.5, 3.65, 3.85, 0, 0.5, 0x2a2422], ['T', 6.2, 10.3, 3, 3.75, 0, 0.12, 0x4a4b4e], ['T', 10.95, 11.4, -0.4, 5.5, 0, 0.25, TRIM], ['T', 16.8, 21.2, 3.5, 4, 0, 1.1, 0xdcd4c2], ['T', 21.6, NT - 0.7, 3.05, 3.95, 0, 0.3, 0xd8291f], ['V', NV - 5.8, NV - 0.6, 3.65, 3.85, 0, 0.5, 0x2a2422],
    ...[[1.3, 4], [2.9, 4.1], [2.9, 4.8]].map(([u, y]) => ['T', u, u + 1, y, y + 0.68, 0.1, 0.45, 0xd9d6cc]), ['T', 4.2, 5.4, 3.9, 5.5, 0, 0.25, 0x7d7b76],
  ],
  boards: [
    ['T', 0.75, 5.45, 0.1, 2.75, 0.07, 'bread', 0.5], ['T', 0.75, 5.45, 2.78, 3.62, 0.09, 'loved', 0.6], ['T', 0.75, 5.45, 3.88, 5.5, 0.06, 'ribs'], ['C', 0.45, NC - 0.45, 2.75, 5.4, 0.07, 'heart', 0.4], ['V', NV - 3.9, NV - 0.7, 0.1, 2.75, 0.07, 'flour', 0.4], ['V', NV - 5.7, NV - 0.7, 2.78, 3.62, 0.09, 'loved', 0.6], ['V', NV - 5.7, NV - 0.7, 3.88, 5.5, 0.06, 'ribs'],
    ['T', 6.4, 10, 3.06, 3.7, 0.14, 'swan', 0.8], ['T', 6.4, 10.1, 3.9, 5.3, 0.06, 'pale', 0.1], ['T', 11.4, 14.2, 0, 4.5, 0.06, 'way', 0.15], ['T', 17.1, 20.8, 0.1, 3.4, 0.06, 'empty', 0.05], ['T', 17.1, 20.8, 4.1, 5.4, 0.06, 'pale'], ['T', 21.8, NT - 0.9, 3.12, 3.88, 0.32, 'laptop', 0.9], ['W', 0.8, 6.2, 3.12, 3.88, 0.32, 'laptop', 0.9], ['V', 1, 11, 3.2, 3.9, 0.08, 'dark'],
  ],
  pictures: {
    loved: [420, 76, (g, w, h) => { ground(g, w, h, '#2a2220'), says(g, 'Αγαπ', w * 0.36, h * 0.45, w * 0.34, 'brush', 62, '#efe6da'), says(g, 'τός', w * 0.73, h * 0.45, w * 0.2, 'brush', 62, '#efe6da'), (g.strokeStyle = '#d23a3e'), (g.lineWidth = 6), g.beginPath(), g.moveTo(w * 0.58, h * 0.72), g.bezierCurveTo(w * 0.47, h * 0.35, w * 0.55, h * 0.02, w * 0.58, h * 0.3), g.bezierCurveTo(w * 0.61, h * 0.02, w * 0.69, h * 0.35, w * 0.58, h * 0.72), g.stroke(), (g.fillStyle = '#a79c90'); for (let k = 0; k < 24; k++) g.fillRect(w * 0.3 + 8 * k, h * 0.86, 5, 4); }],
    heart: [150, 260, (g, w, h) => { ground(g, w, h, '#57504b'), (g.fillStyle = '#6a635d'); for (let x = 0; x < w; x += 10) g.fillRect(x, 0, 4, h); (g.strokeStyle = '#d8343a'), (g.lineWidth = 13), (g.lineCap = 'round'), g.beginPath(), g.moveTo(w * 0.5, h * 0.62), g.bezierCurveTo(w * -0.12, h * 0.36, w * 0.24, h * 0.12, w * 0.5, h * 0.34), g.bezierCurveTo(w * 0.76, h * 0.12, w * 1.12, h * 0.36, w * 0.56, h * 0.6), g.stroke(), says(g, 'Αγαπητός', w / 2, h * 0.78, w * 0.92, 'brush', 44, '#f2ebe0'); }],
    bread: [470, 265, (g, w, h) => { ground(g, w, h, '#c98a4c'); for (const [y, t, a, b] of [[0.05, 0.3, '#f0c890', '#b56a30'], [0.4, 0.26, '#f6dcae', '#c27a3c'], [0.72, 0.3, '#e8b878', '#a55c28']]) { const f = g.createLinearGradient(0, h * y, 0, h * (y + t)); f.addColorStop(0, b), f.addColorStop(0.4, a), f.addColorStop(1, b), (g.fillStyle = f), g.save(), g.translate(w / 2, h * (y + t / 2)), g.rotate(0.32), g.beginPath(), g.ellipse(0, 0, w * 0.62, h * t * 0.55, 0, 0, 7), g.fill(), (g.strokeStyle = '#9a5526'), (g.lineWidth = 4); for (let k = -3; k < 4; k++) g.beginPath(), g.moveTo(k * 62 - 12, -h * t * 0.4), g.quadraticCurveTo(k * 62 + 18, 0, k * 62 + 4, h * t * 0.4), g.stroke(); g.restore(); } }],
    flour: [240, 200, (g, w, h) => { ground(g, w, h, '#eee7db'), (g.fillStyle = '#cf5a3c'); for (const [x, y, r] of [[0.3, 0.3, 26], [0.45, 0.42, 34], [0.62, 0.34, 24], [0.55, 0.6, 28], [0.35, 0.62, 20]]) g.beginPath(), g.arc(w * x, h * y, r, 0, 7), g.fill(); (g.fillStyle = '#e8c090'), g.beginPath(), g.ellipse(w * 0.5, h * 0.82, 70, 18, 0, 0, 7), g.fill(); }],
    ribs: [200, 64, (g, w, h) => { ground(g, w, h, '#4d4744'), (g.fillStyle = '#6b6460'); for (let x = 0; x < w; x += 8) g.fillRect(x, 0, 4, h); }],
    swan: [330, 60, (g, w, h) => { ground(g, w, h, '#4a4b4e'), says(g, 'SWAROVSKI', w * 0.58, h * 0.54, w * 0.72, 'slab', 36, '#f3f3f2'), (g.strokeStyle = '#f3f3f2'), (g.lineWidth = 4), g.beginPath(), g.moveTo(w * 0.13, h * 0.36), g.quadraticCurveTo(w * 0.09, h * 0.12, w * 0.08, h * 0.38), g.quadraticCurveTo(w * 0.12, h * 0.55, w * 0.08, h * 0.72), g.lineTo(w * 0.16, h * 0.78), g.quadraticCurveTo(w * 0.2, h * 0.55, w * 0.17, h * 0.4), g.stroke(), g.fillRect(w * 0.1, h * 0.6, 20, 9); }],
    laptop: plate(470, 72, '#d8291f', [['e-Lenovo.gr', 0.52, 'fat', 60, '#ffffff']]), pale: [150, 60, (g, w, h) => { const f = g.createLinearGradient(0, 0, w, h); f.addColorStop(0, '#a9b9b4'), f.addColorStop(1, '#8b9b97'), (g.fillStyle = f), g.fillRect(0, 0, w, h); }], dark: [60, 20, (g, w, h) => ground(g, w, h, '#4a4642')],
    empty: [170, 150, (g, w, h) => { ground(g, w, h, '#83857f'), (g.fillStyle = '#6d706b'), g.fillRect(w * 0.06, h * 0.05, w * 0.42, h * 0.9), g.fillRect(w * 0.52, h * 0.05, w * 0.42, h * 0.9), (g.fillStyle = '#f1f0ec'), g.fillRect(w * 0.68, h * 0.42, w * 0.17, h * 0.28), (g.fillStyle = '#5d5f62'); for (const y of [0.5, 0.55, 0.6]) g.fillRect(w * 0.71, h * y, w * 0.11, 3); }],
    way: [160, 247, (g, w, h) => { ground(g, w, h, '#8f887b'), (g.fillStyle = '#6a645b'), g.beginPath(), g.moveTo(0, 0), g.lineTo(w * 0.25, h * 0.3), g.lineTo(w * 0.75, h * 0.3), g.lineTo(w, 0), g.fill(), (g.fillStyle = '#2b2927'), g.fillRect(w * 0.25, h * 0.3, w * 0.5, h * 0.62), (g.fillStyle = '#a49c8d'), g.beginPath(), g.moveTo(0, h), g.lineTo(w * 0.25, h * 0.92), g.lineTo(w * 0.75, h * 0.92), g.lineTo(w, h), g.fill(), (g.fillStyle = '#ffeccb'), g.fillRect(w * 0.46, h * 0.12, 13, 4), g.fillRect(w * 0.47, h * 0.22, 9, 3); }],
  },
  glows: [['T', 3, 1.4, 2.8, 2.4, 2, 1.7], ['T', 8.2, 1.3, 2.9, 1.9, 2, 1.8], ['T', 24, 1.3, 2.9, 2.4, 2, 1.7], ['V', NV - 3.4, 1.3, 2.8, 2.2, 2, 1.6]],
};

export const PORTRAITS = { '20_25': { 27727: arcade, 28081: glass }, '20_26': { 236: palace, 6373: fins } };
