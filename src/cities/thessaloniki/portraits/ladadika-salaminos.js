// The main gate of the port and the corner opposite, Κουντουριώτου and Σαλαμίνος, measured on panoramas of Saturday 8 August 2026 (mapillary 1985361529101866, 1076443501488298, 1608321227304341, 1336809705105181, 1043419298451528, 1556024722887394, 1920520828617760) and a photograph of 2018 (499572084514955).
import { BIG, CAFE, DOOR, OFFICE, SMALL, ground, plate, says } from './draw.js';

const AT = [-474, -307], up = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat();
/** A house that stands on pillars over the pavement. The wall of the ground floor lies `deep` metres (one number for each wall) behind the outline of the map, and the upper storeys come forward as blocks. Frames: the walls behind as i0, i1 ..., the outline as o0, o1 ... */
const arcaded = (ring, deep) => {
  const n = ring.length, line = (i) => { const [A, B] = [ring[i], ring[(i + 1) % n]], l = Math.hypot(A[0] - B[0], A[1] - B[1]), r = [(A[0] - B[0]) / l, (A[1] - B[1]) / l]; return { p: [B[0] + r[1] * deep[i], B[1] - r[0] * deep[i]], r }; };
  const inner = ring.map(([, , sort], i) => { const [a, b] = [line((i + n - 1) % n), line(i)], x = a.r[0] * b.r[1] - a.r[1] * b.r[0], t = ((b.p[0] - a.p[0]) * b.r[1] - (b.p[1] - a.p[1]) * b.r[0]) / x; return [a.p[0] + a.r[0] * t, a.p[1] + a.r[1] * t, sort]; });
  const frames = {}, len = {}, storeys = {};
  deep.forEach((d, i) => {
    const [A, B] = [inner[i], inner[(i + 1) % n]], l = Math.hypot(A[0] - B[0], A[1] - B[1]), r = [(A[0] - B[0]) / l, (A[1] - B[1]) / l], on = ([x, z]) => [(x - B[0]) * r[0] + (z - B[1]) * r[1], -(x - B[0]) * r[1] + (z - B[1]) * r[0]];
    (frames['i' + i] = { wall: i }), (storeys[i] = [[l, 'blind']]), (len['i' + i] = l);
    if (d) (frames['o' + i] = { wall: i, from: on(ring[(i + 1) % n]), to: on(ring[i]) }), (len['o' + i] = Math.hypot(ring[i][0] - ring[(i + 1) % n][0], ring[i][1] - ring[(i + 1) % n][1]));
  });
  return { ring: inner, frames, storeys, len };
};
/** The storeys over the arcade: a block and the wall before it. */
const block = (f, len, y0, y1, deep, col) => ({ box: [f, 0, len, y0, y1, -deep + 0.02, 0, col], wall: [f, 0, len, y0, y1, 0.02, col] });
/** Unreadable tags on a pillar. */
const tagged = (seed, back) => [70, 260, (g, w, h) => { ground(g, w, h, back); let s = seed; const die = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let k = 0; k < 7; k++) { (g.strokeStyle = ['#2c2c30', '#4a4a52', '#7a2e34'][k % 3]), (g.lineWidth = 2 + 2 * die()), g.beginPath(); let x = w * (0.15 + 0.3 * die()), y = h * (0.3 + 0.6 * die()); g.moveTo(x, y); for (let q = 0; q < 5; q++) (x += w * 0.16 * (0.4 + die())), g.quadraticCurveTo(x - 6, y - 24 * die(), x, y + 14 * (die() - 0.5)); g.stroke(); } }];


// ---- the sand-coloured offices with the black upright bars, on pillars over the print shop
const SAND = 0xa8936f, BLACK = 0x25231f, NG = 6.3, NF = 3.05, NH = NG + 6 * NF;
const N = arcaded([[28.8, -19.2, 0], [35, -13.4, 2], [32.6, -11.2, 2], [34.4, -9.8, 0], [21.9, 3.8, 1], [14.2, -3.3, 1]], [0, 0, 0, 0, 0, 2.6]), NL = N.len.o5, KL = N.len.i4, KA = -2.6;
/** Triangles in warm colours that go over into dark green at one end: the ground of all signs of the print shop. */
const kites = (g, w, h, side, green) => { let s = 9; const die = () => (s = (s * 16807) % 2147483647) / 2147483647, warm = ['#c8352b', '#e06a2c', '#eda33a', '#d94f2c', '#a62a28', '#f0b843'], cold = ['#1f4b43', '#2f6b5c', '#56917f', '#18352f'], r = side * 0.87; ground(g, w, h, '#c8352b'); for (let y = 0, row = 0; y < h; y += r, row++) for (let x = -side, k = 0; x < w + side; x += side / 2, k++) { const of = green(x / w, y / h) ? cold : warm, flip = (k + row) % 2; (g.fillStyle = of[Math.floor(die() * of.length)]), g.beginPath(), g.moveTo(x, flip ? y : y + r), g.lineTo(x + side, flip ? y : y + r), g.lineTo(x + side / 2, flip ? y + r : y), g.fill(); } };
const print = (g, w, h) => { kites(g, w, h, 30, (x) => x > 0.82 || (x > 0.3 && x < 0.36)); g.save(), g.transform(1, 0, -0.14, 1, 8, 0); for (const [dx, col] of [[3, '#2b2320'], [0, '#f4f1ea']]) says(g, 'Νούλης', w * 0.46 + dx, h * 0.42 + dx, w * 0.42, 'round', 62, col, 800), says(g, 'ΑΕ', w * 0.72 + dx, h * 0.52 + dx, w * 0.1, 'round', 26, col, 700); g.restore(), says(g, 'intelligent printing', w * 0.47, h * 0.86, w * 0.4, 'brush', 21, '#f4f1ea'); };
const NBAR = up(17, (k) => 5.7 + 0.97 * k);
const nights = {
  name: 'ladadika-salaminos print', at: AT, seed: 3766, levels: 8, gf: NG, fh: NF, back: 1, first: 9, paint: SAND, worn: 0.45, ring: N.ring, frames: N.frames, storeys: N.storeys,
  plain: [['i5', 0, null, -0.8, NG, 0.01, 0x3b3833], ['i4', 0, null, -0.8, NG, 0.01, 0x8a9a90], ['i0', 0, null, -0.8, NG, 0, SAND], ['i3', 0, null, -0.8, NG, 0, SAND], ['o5', 0, NL, NG, NH, 0.02, SAND], ['i4', KA, KL, NG, NH, 0.02, SAND]],
  panes: [
    ...up(6, (k) => [['o5', 1.1, 4.7, NG + NF * k + 0.2, NG + NF * k + 1.5, 0.07, BIG, OFFICE, 4, k + 1], ['o5', 5.6, NL - 0.1, NG + NF * k + 0.15, NG + NF * k + 1.55, 0.06, BIG, OFFICE, 15, k + 1], ['i4', KA + 0.1, 0.9, NG + NF * k + 0.15, NG + NF * k + 1.55, 0.06, BIG, OFFICE, 3, k + 1], ['i4', 1.9, 6.6, NG + NF * k + 0.2, NG + NF * k + 1.55, 0.07, BIG, OFFICE, 4, k + 1]]),
    ['i5', 1.6, 4, 0.1, 3, 0.06, BIG, OFFICE, 1], ['i5', 5.4, 10.6, 0.1, 3, 0.06, BIG, OFFICE, 3], ['i5', 14.4, 18.8, 0.1, 3, 0.06, BIG, SMALL, 4], ['i5', 11.6, 13.4, 0, 2.6, 0.06, DOOR],
  ],
  boxes: [
    ['o5', 0, NL, NG - 0.02, NH, -2.58, 0, SAND], ...NBAR.map((u) => ['o5', u, u + 0.16, NG + 0.1, NH - 0.1, 0, 0.32, BLACK]), ...up(3, (k) => [['i4', KA + 0.2 + 1.05 * k, KA + 0.36 + 1.05 * k, NG + 0.1, NH - 0.1, 0, 0.32, BLACK]]),
    ['o5', 0, 0.9, NG, NH, 0, 0.22, SAND], ['o5', 4.85, 5.45, NG, NH, 0, 0.3, SAND], ['i4', 0.95, 1.7, NG, NH, 0, 0.3, SAND], ['i4', 6.8, KL, NG, NH, 0, 0.3, SAND],
    // the concrete band over the pillars, and the edge of the terrace on top
    ['o5', 0, NL, 5.15, NG + 0.1, 0, 0.55, 0x9c9a90], ['o5', 9, NL, NG + 0.1, NG + 0.45, 0.3, 0.55, 0xc9b43a], ['i4', KA, KL, 5.15, NG + 0.1, 0, 0.55, 0x9c9a90], ['o5', -0.1, NL + 0.5, NH - 0.05, NH + 0.95, -1.5, 0.8, SAND], ['i4', KA - 0.5, KL, NH - 0.05, NH + 0.95, -1.5, 0.8, SAND],
    ...[[4, 0], [7.5, 0], [11.4, 0], [15.2, 0], [18.8, 0]].map(([u]) => ['o5', u, u + 0.85, NH + 0.95, NH + 1.55, 0, 0.4, 0xd8d6ce]), ...[[8.6, 3], [16.4, 3], [11.6, 2], [12.5, 2], [8, 1], [9.4, 0], [12.4, 0], [15, 4]].map(([u, k]) => ['o5', u, u + 0.8, NG + NF * k + 1.5, NG + NF * k + 2.05, 0.3, 0.75, 0xd8d6ce]), ...[[0.4, 3], [1.9, 3], [0.6, 2], [4, 2], [2.6, 0], [5.8, 0]].map(([u, k]) => ['i4', u, u + 0.8, NG + NF * k - 0.1 + (k ? 0 : 0.3), NG + NF * k + 0.45 + (k ? 0 : 0.3), 0.3, 0.75, 0xd8d6ce]),
    ...[[0.05, 0.55], [11.2, 0.5], [13.6, 0.8], [17.2, 0.7], [NL - 0.95, 0.9]].map(([u, w]) => ['o5', u, u + w, -0.6, 5.2, -0.85, -0.02, 0xb3aa98]),
    // the orange of the car hire
    ['o5', 0.6, 11.2, 3.55, 5.15, -0.4, 0.3, 0xe0561c], ...[0.6, 4.3, 10.4].map((u) => ['o5', u, u + 0.85, -0.5, 3.6, -0.5, 0.1, 0xe0561c]), ['i5', 0.4, 11, 3, 3.7, 0, 0.12, 0xc4481a],
    ['o5', 13.9, NL + 0.35, 3.55, 5.0, 0.05, 0.4, 0xc8352b], ['i4', 0, 7.6, 3.5, 4.75, 0, 0.35, 0xc8352b], ...[2.75, 4.2].map((u) => ['i4', u, u + 0.05, 0, 3.4, 0, 0.05, 0x5c6a62]),
  ],
  rails: [['o5', 0, NL, NH + 0.95, 0.7, 0.5, 'bars', 0x8d8a80]],
  boards: [
    ['o5', 13.9, NL + 0.35, 3.58, 4.97, 0.42, 'print', 0.35], ['i4', 0, 7.6, 3.53, 4.72, 0.37, 'print', 0.35], ['i5', 14.3, 18.8, 3.1, 4.2, 0.08, 'print', 0.3], ['i4', 1.7, 2.5, 0, 3.5, 0.08, 'stripe', 0.05], ['i4', 6.4, 7.4, 0, 3.5, 0.08, 'stripe', 0.05], ['i4', 1.7, 2.5, 4.75, 5.15, 0.08, 'stripe', 0.05],
    ['i4', 2.6, 6.3, 0.05, 3.4, 0.03, 'panel'], ['i4', 0.2, 1.6, 0.6, 1.9, 0.06, 'notice', 0.05], ['o5', 1.2, 10.4, 3.75, 5.0, 0.32, 'hire', 0.5], ['i5', 5.4, 10.6, 3.08, 3.62, 0.14, 'again', 0.5],
    // two boxes whose signs are gone: the frames and the ribs are still there
    ['i4', KA + 0.2, 6.6, 5.3, 6.15, 0.57, 'empty'], ['o5', 15.8, NL, NG + 2 * NF - 1.35, NG + 2 * NF + 0.05, 0.62, 'empty'], ...[[13.62, 't1'], [NL - 0.93, 't2']].map(([u, n]) => ['o5', u, u + 0.75, 0, 3.4, 0.0, n]),
  ],
  pictures: {
    print: [620, 112, print], stripe: [70, 240, (g, w, h) => kites(g, w, h, 40, (x, y) => y > 0.1 && y < 0.24)],
    hire: [600, 82, (g, w, h) => { ground(g, w, h, '#e0561c'), says(g, 'SIXT', w * 0.24, h * 0.54, w * 0.26, 'wide', 62, '#1c1917', 900), says(g, 'rent a car', w * 0.62, h * 0.5, w * 0.42, 'plain', 56, '#1c1917'); }], again: plate(360, 38, '#c4481a', [['SIXT  rent a car', 0.54, 'plain', 30, '#1c1917']]),
    panel: [240, 210, (g, w, h) => { ground(g, w, h, '#8a9a90'), (g.fillStyle = '#7b8b82'); for (const x of [0, 0.48]) g.fillRect(w * x, 0, 3, h); (g.fillStyle = '#4a5f93'), g.fillRect(0, h * 0.4, w, 6), (g.fillStyle = '#3d4d78'), g.fillRect(0, h * 0.94, w, h * 0.06); }],
    notice: [110, 90, (g, w, h) => { ground(g, w, h, '#e6ebee'), (g.fillStyle = '#4d9ac4'), g.fillRect(w * 0.05, h * 0.5, w * 0.9, h * 0.4), (g.fillStyle = '#2b3036'), g.fillRect(w * 0.12, h * 0.15, w * 0.2, h * 0.55), (g.fillStyle = '#e8a53a'), g.fillRect(w * 0.6, h * 0.2, w * 0.25, h * 0.2); }],
    empty: [420, 44, (g, w, h) => { ground(g, w, h, '#77736a'), (g.fillStyle = '#dcd9cf'); for (let k = 0; k < 13; k++) g.fillRect(4 + k * 32, 5, 25, h - 10); (g.fillStyle = '#a7a398'); for (let y = 10; y < h - 6; y += 8) g.fillRect(4, y, w - 8, 2); }], t1: tagged(19, '#b3aa98'), t2: tagged(63, '#b3aa98'),
  },
  street: [['palm', 'o5', 3.6, 2.6, 0.6]],
  glows: [['o5', 6, 0.3, 3.6, 2.6, 1.5, 0.8], ['o5', 17, 0.2, 3.6, 2.4, 2, 1.4], ['i4', 4, 1.4, 3, 2, 1.7, 1.2]],
};

// ---- the white flats that are offices, over a place with its shutters down
const WHITE = 0xe6e6e3, WG = 6.2, WF = 3.05, TEAL = 0x8fc0c0;
const portrait = {
  name: 'ladadika-salaminos white', at: AT, seed: 3767, levels: 8, gf: WG, fh: WF, back: 0, first: 9, paint: WHITE, worn: 0.15,
  ring: [[34.4, -9.8, 2], [35.6, -8.7, 2], [36.7, -9.9, 2], [47.5, -0.5, 0], [33.5, 14.6, 1], [21.9, 3.8, 0]], frames: { S: { wall: 4 } }, storeys: { 4: [[15.8, 'blind']] },
  plain: [['S', 0, null, -0.8, WG, 0, 0x222325]],
  panes: [
    ...up(7, (k) => [0, 1, 2, 3].map((n) => ['S', 0.35 + 3.9 * n, 3.85 + 3.9 * n, WG + WF * k + (k % 3 === 1 ? 0.25 : 0.65), WG + WF * k + 2.6, k % 3 === 1 ? 0.05 : 0.07, BIG, OFFICE, k % 3 === 0 ? 5 : 3, k + 1])),
    ['S', 1.2, 3.5, 0, 2.6, 0.06, BIG, SMALL, 2], ['S', 0.4, 3.9, 3.6, 5.3, 0.06, BIG, SMALL, 3],
  ],
  boxes: [
    ...up(8, (k) => [['S', 0, 15.85, WG + WF * k - 0.28, WG + WF * k + (k % 3 === 1 ? 0.12 : 0.62), 0, k % 3 === 1 ? 0.85 : 0.16, WHITE]]), ...up(5, (k) => [['S', 3.9 * k, 3.9 * k + 0.32, WG, WG + 7 * WF, 0, 0.16, WHITE]]), ['S', 0, 15.85, WG + 7 * WF, WG + 7 * WF + 0.9, -0.3, 0.16, WHITE],
    ...[[4.6, 0], [6.2, 0], [7.8, 0], [12.8, 0], [14.2, 0]].map(([u]) => ['S', u, u + 0.85, WG + 0.35, WG + 0.95, 0.3, 0.8, 0xd9d9d3]),
    // the wide black roof over the shutters, and the narrow shop with its gallery beside it
    ['S', 4.4, 15.6, 5.1, 6, 0, 1.5, 0x19191b], ['S', 4.5, 15.4, 4.55, 4.75, 0, 1.3, 0xe2e2de], ['S', 4.5, 15.4, 4.75, 5.1, 0, 0.5, 0x222325], ...[4.4, 9.2, 11.2, 15.2].map((u) => ['S', u, u + 0.2, -0.4, 4.6, 0, 0.14, 0x161617]), ['S', 0, 4.3, 5.4, 6, 0, 0.9, 0xe9e9e5], ['S', 0, 4.3, 2.8, 3.4, 0, 0.95, 0x4a4b4d],
  ],
  rails: [['S', 0.05, 4.25, 3.4, 0.9, 0.93, 'bars', 0xd6d8d8], ...[1, 4].map((k) => ['S', 0.1, 15.75, WG + WF * k + 0.12, 0.95, 0.83, 'glass', TEAL])],
  boards: [['S', 0.5, 3.8, 5.45, 5.95, 0.92, 'name', 0.3], ['S', 4.6, 9.2, 0, 4.5, 0.05, 'shutter'], ['S', 9.4, 11.2, 0, 4.5, 0.05, 'plain'], ['S', 11.4, 15.2, 0, 4.5, 0.05, 'plain']],
  pictures: {
    name: plate(300, 46, '#e9e9e5', [['PORTRAIT', 0.54, 'thin', 40, '#2b2b2d']]),
    plain: [240, 260, (g, w, h) => { ground(g, w, h, '#7d796f'), (g.fillStyle = '#635f57'); for (let y = 0; y < h; y += 6) g.fillRect(0, y, w, 2); (g.fillStyle = 'rgba(70,64,56,.35)'), g.fillRect(0, h * 0.44, w, h * 0.16); }],
    shutter: [300, 260, (g, w, h) => { ground(g, w, h, '#7d796f'), (g.fillStyle = '#635f57'); for (let y = 0; y < h; y += 6) g.fillRect(0, y, w, 2); (g.strokeStyle = '#2b2a2a'), (g.lineWidth = 3); for (const [x, y, s] of [[0.2, 0.42, 9], [0.1, 0.72, 15], [0.42, 0.7, 17]]) g.beginPath(), g.moveTo(w * x, h * y + s), g.lineTo(w * x + s * 0.7, h * y - s), g.lineTo(w * x + s * 1.3, h * y + s), g.quadraticCurveTo(w * x + s * 2.6, h * y - s * 1.6, w * x + s * 3, h * y + s), g.lineTo(w * x + s * 4.4, h * y - s * 0.6), g.stroke(); }],
  },
  glows: [['S', 2.3, 1.3, 2.8, 1.9, 1.8, 1.5]],
};

// ---- the school in brick and blue glass, and the grey hotel that leans on it
const BRICK = 0x8a523f, STONE = 0xd9cfae, KG = 5.9, KF = 3.1, KH = KG + 7 * KF, BLUE = 0x5c86ae;
/** Mirror glass that shows the sky, in square panes. */
const sky = (nx, ny) => (g, w, h) => { const f = g.createLinearGradient(0, 0, w * 0.4, h); f.addColorStop(0, '#7f9dbd'), f.addColorStop(0.35, '#4f78a6'), f.addColorStop(0.7, '#7a9cc0'), f.addColorStop(1, '#3d6796'), (g.fillStyle = f), g.fillRect(0, 0, w, h), (g.fillStyle = 'rgba(226,234,240,.3)'); for (const [x, y, a, b] of [[0.7, 0.25, 0.3, 0.05], [0.4, 0.42, 0.38, 0.04], [0.75, 0.62, 0.3, 0.06]]) g.beginPath(), g.ellipse(w * x, h * y, w * a, h * b, -0.5, 0, 7), g.fill(); (g.fillStyle = '#2c3d50'); for (let k = 0; k <= nx; k++) g.fillRect((w * k) / nx - 1, 0, 2, h); for (let k = 0; k <= ny; k++) g.fillRect(0, (h * k) / ny - 1, w, 2); };
const school = {
  name: 'ladadika-salaminos school', at: AT, seed: 7394, levels: 8, gf: KG, fh: KF, back: 0, first: 9, paint: 0x8f8878,
  ring: [[33.5, 14.6, 0], [45.5, 1.4, 2], [56.4, 10.3, 2], [60.7, 5.8, 0], [63.6, 8.4, 0], [46.8, 26.6, 1]], frames: { S: { wall: 5 } }, storeys: { 5: [[17.9, 'blind']] },
  plain: [['S', 0, 12.4, -0.8, KG, 0, STONE], ['S', 12.4, null, -0.8, KG + KF, 0.02, 0xdeddd8], ['S', 0, 12.4, KG, KH, 0.02, BRICK], ['S', 12.4, null, KG + KF, KG + 4 * KF, 0.02, 0x6d7075]],
  panes: [
    // rooms with a lamp on behind the mirror glass
    ...[[4.4, 0], [6.4, 1], [8.8, 1], [5.6, 3], [9.6, 4], [7.2, 5]].map(([u, k]) => ['S', u, u + 1.2, KG + KF * k + 0.9, KG + KF * k + 2.6, 0.09, BIG, OFFICE, 1, k + 1]),
    ...up(3, (k) => [['S', 13.4, 14.8, KG + KF * (k + 4) + 1, KG + KF * (k + 4) + 2.2, 0.06, BIG, OFFICE, 2, k + 5]]), ...up(3, (k) => [['S', 13.2, 15, KG + KF * (k + 1) + 1, KG + KF * (k + 1) + 2.3, 0.08, BIG, OFFICE, 2, k + 2], ['S', 16, 17.8, KG + KF * (k + 1) + 1, KG + KF * (k + 1) + 2.3, 0.08, BIG, OFFICE, 2, k + 2]]),
    ['S', 13.2, 14.8, KG + 0.3, KG + 1.9, 0.08, BIG, OFFICE, 2, 1], ['S', 15.7, 17.8, KG + 0.3, KG + 1.9, 0.08, BIG, OFFICE, 2, 1], ['S', 13.4, 14.9, 0, 3.2, 0.06, DOOR], ['S', 15.6, 17.8, 0.1, 3.3, 0.06, BIG, CAFE, 2], ['S', 4.6, 10.8, 0.1, 3, 0.06, BIG, OFFICE, 4], ['S', 0.1, 2.8, 0.1, 3, 0.06, BIG, OFFICE, 2],
  ],
  boxes: [
    ...[[3, 4], [11.4, 12.4]].flatMap(([a, z]) => [['S', a, z, 1.6, KH, 0, 0.35, BRICK], ['S', a - 0.05, z + 0.05, -0.5, 1.6, 0, 0.42, 0xd2a99b]]), ['S', 0, 12.4, KH - 3.1, KH - 2.4, 0, 0.5, STONE], ['S', 0, 12.4, KH, KH + 0.8, -0.4, 0.55, STONE], ['S', 4, 11.4, KG + 0.1, KG + 1, 0, 0.12, STONE],
    ['S', 0, 12.6, 4, 4.4, 0, 1.6, STONE], ['S', 3, 12.6, 4.4, 6.3, 1.3, 1.5, 0xdfe5e8], ['S', 4.2, 11.2, 3, 3.5, 0, 0.35, 0x3f4a4c],
    // the bay of glass comes out of the wall in three sides
    ['S', 0, 2.8, KG + 1.6, KH - 3.4, 0, 1, BLUE],
    ['S', 12.45, 17.96, KG + 4 * KF - 0.1, KG + 4 * KF + 0.15, 0, 0.15, 0x55585c], ...up(3, (k) => [['S', 15.9, 17.9, KG + KF * (k + 4) + 0.2, KG + KF * (k + 4) + 2.95, 0, 0.3, 0x86a6b8]]),
  ],
  boards: [
    ['S', 4, 11.4, KG + 1, KH - 3.15, 0.06, 'glass', 0.03], ['S', 4, 11.4, KH - 2.35, KH - 0.1, 0.06, 'top', 0.03], ['S', 0.03, 2.77, KG + 1.65, KH - 3.45, 1.03, 'bay', 0.03],
    ['S', 3.05, 12.55, 4.45, 6.25, 1.53, 'akmi', 0.7], ['S', 3.1, 3.9, 1.9, 3, 0.38, 'face', 0.4],
  ],
  pictures: {
    glass: [240, 560, sky(6, 15)], top: [240, 74, sky(6, 2)], bay: [90, 440, sky(3, 11)],
    akmi: [620, 116, (g, w, h) => { ground(g, w, h, '#dfe5e8'), (g.fillStyle = '#27408c'), g.fillRect(w * 0.02, h * 0.14, w * 0.12, h * 0.72), (g.fillStyle = '#dfe5e8'), g.beginPath(), g.moveTo(w * 0.1, h * 0.14), g.quadraticCurveTo(w * 0.07, h * 0.4, w * 0.1, h * 0.5), g.lineTo(w * 0.09, h * 0.7), g.lineTo(w * 0.14, h * 0.86), g.lineTo(w * 0.14, h * 0.14), g.fill(), says(g, 'ΑΚΜΗ', w * 0.35, h * 0.54, w * 0.36, 'wide', 92, '#27408c', 900), says(g, 'Ο ΗΓΕΤΗΣ ΣΤΗΝ', w * 0.77, h * 0.34, w * 0.38, 'plain', 32, '#4a94c4'), says(g, 'ΕΚΠΑΙΔΕΥΣΗ', w * 0.77, h * 0.7, w * 0.38, 'plain', 32, '#4a94c4'); }],
    face: [90, 124, (g, w, h) => { ground(g, w, h, '#e8edf0'), (g.fillStyle = '#4a86c4'), g.fillRect(8, 8, w - 16, h * 0.62), (g.fillStyle = '#27408c'), g.beginPath(), g.moveTo(8, 8), g.lineTo(w * 0.55, 8), g.quadraticCurveTo(w * 0.45, h * 0.3, w * 0.62, h * 0.36), g.lineTo(w * 0.5, h * 0.5), g.lineTo(w * 0.56, h * 0.68), g.lineTo(8, h * 0.68), g.fill(), says(g, 'ΑΚΜΗ', w / 2, h * 0.85, w * 0.8, 'wide', 24, '#27408c', 900); }],
  },
  glows: [['S', 7.6, 1.8, 3.6, 2, 2.1, 2.3], ['S', 16.6, 1.3, 3, 2.3, 1.8, 1]],
};

// ---- the port: the watchman's house, the pillars of the gate with their lanterns, and the shed with the red roof
const HUT = [[-22.5, 4, 0], [-19.5, 0.7, 1], [-16.5, 3.4, 1], [-19.5, 6.7, 1]], CREAM = 0xd8d2c2, BASE = 0x643d34, IRON = 0x24282a;
/** A place given in metres from AT, as [u, o] of the front of the watchman's house that looks at the crossing. */
const at = (x, z) => { const [A, B] = [HUT[1], HUT[2]], l = Math.hypot(A[0] - B[0], A[1] - B[1]), r = [(A[0] - B[0]) / l, (A[1] - B[1]) / l]; return [(x - B[0]) * r[0] + (z - B[1]) * r[1], -(x - B[0]) * r[1] + (z - B[1]) * r[0]]; };
const post = ([u, o], high, w = 0.36) => [['E', u - w, u + w, -0.4, high, o - w, o + w, CREAM], ['E', u - w - 0.08, u + w + 0.08, high, high + 0.18, o - w - 0.08, o + w + 0.08, 0xe6e1d3], ['E', u - 0.03, u + 0.03, high + 0.18, high + 0.45, o - 0.03, o + 0.03, IRON], ['E', u - 0.17, u + 0.17, high + 0.45, high + 0.9, o - 0.17, o + 0.17, 0xf0dca8], ['E', u - 0.24, u + 0.24, high + 0.9, high + 1, o - 0.24, o + 0.24, IRON], ['E', u - 0.06, u + 0.06, high + 1, high + 1.2, o - 0.06, o + 0.06, IRON]];
const GATE = [at(-10, 19), at(-12.9, 16.3), at(-14.7, 14.4), at(-20.2, 8.2)];
const guard = {
  name: 'ladadika-salaminos gate', at: AT, seed: 15323, levels: 1, gf: 2.75, fh: 3, back: 0, first: 9, paint: 0xe0dccf, style: 1, ring: HUT, frames: { E: { wall: 1 }, S: { wall: 2 }, N: { wall: 0 }, W: { wall: 3 } }, storeys: Object.fromEntries([4.4, 4, 4.4, 4].map((l, i) => [i, [[l, 'blind']]])),
  plain: ['E', 'S', 'N', 'W'].map((f) => [f, 0, null, -0.8, 2.75, 0, 0xe0dccf]), panes: ['E', 'S', 'N'].map((f) => [f, 0.6, 3.5, 1, 2.3, 0.07, BIG, OFFICE, 3]),
  boxes: [...['E', 'S', 'N', 'W'].flatMap((f) => [[f, 0, 4, -0.5, 0.75, 0, 0.08, BASE], [f, 0.45, 3.65, 0.9, 2.42, 0, 0.05, 0x4b3329], [f, -0.4, 4.4, 2.62, 2.78, 0, 0.55, 0x4b3329]]), ...GATE.flatMap((q) => post(q, 3.5))],
  sweeps: [{ path: [['E', 0], ['E'], ['N'], ['W'], ['S']], profile: [[0.6, 2.78], [-1.95, 3.9]], col: 0x4c322b }],
  boards: [], pictures: {}, glows: GATE.map(([u, o]) => ['E', u, o, 3.2, 1.7, 1.4, 0.8]),
};
const RED = 0x763f2e, METAL = 0xc7c4b8, SE = 5, RIDGE = 9.6, SW = 27.39;
const shed = {
  name: 'ladadika-salaminos shed', at: AT, seed: 26070, levels: 1, gf: SE, fh: 3, back: 0, first: 9, paint: METAL, worn: 0.5, style: 1,
  ring: [[-100.7, 4.5, 2], [-88.8, -8.3, 2], [-81.1, -1.1, 2], [-70.5, -12.5, 2], [-70.9, -12.9, 2], [-68, -16, 2], [-65.5, -13.6, 2], [-47.8, -32.5, 1], [-27.7, -13.9, 1], [-70.8, 32.2, 2]], frames: { N: { wall: 7 }, E: { wall: 8 }, B: { wall: 6 } }, storeys: { 7: [[27.39, 'blind']], 8: [[63.1, 'blind']], 6: [[25.85, 'blind']] },
  plain: [['N', 0, null, -0.8, SE, 0, METAL], ['E', 0, null, -0.8, SE, 0, METAL], ['B', 0, null, -0.8, SE, 0, METAL]], panes: up(9, (k) => [['E', 3 + 6.8 * k, 5.2 + 6.8 * k, 2.6, 4, 0.07, BIG, SMALL, 3]]),
  boxes: [['N', 0, SW, -0.5, 1, 0, 0.1, BASE], ['E', 0, 63.1, -0.5, 1, 0, 0.1, BASE], ...up(30, (k) => { const u = (SW * (k + 0.5)) / 30, y = SE + (RIDGE - SE) * (1 - Math.abs(u / (SW / 2) - 1)); return [['N', u - 0.46, u + 0.46, SE - 1.2, y, -0.12, 0.06 + 0.06 * (k % 2), k % 2 ? METAL : 0xb5b1a3]]; }), ['N', 10.6, 16.8, -0.4, 3.9, 0, 0.16, 0x6d7470], ...up(10, (k) => [['E', 0.2 + 6.8 * k, 0.75 + 6.8 * k, -0.4, SE, 0, 0.2, 0xd8d5ca]])],
  // two slopes, the far one on a front of its own along the back
  sweeps: [{ path: [['E', 0], ['E', 63.1]], profile: [[0.7, SE - 0.12], [-SW / 2, RIDGE]], col: RED }, { path: [['X', 0], ['X']], profile: [[0.7, SE - 0.12], [-SW / 2, RIDGE]], col: RED }],
  boards: [], pictures: {},
};
shed.frames.X = { wall: 8, from: [63.1, -SW], to: [0, -SW] };

export const PORTRAITS = { '19_25': { 3766: nights, 3767: portrait, 7394: school, 15323: guard }, '18_25': { 26070: shed } };
