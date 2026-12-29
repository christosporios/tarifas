// Τσιμισκή and Παύλου Μελά, measured on panoramas of May and August 2026 (mapillary 3349637105208460, 911001604862847, 986976314407415, 1039132305583224, 27944191305211491, 1493645985787385, 2338596416898142).
// Those of August are of a Sunday: shutters that were down then are windows here.
import { BIG, CAFE, CLOTHES, DOOR, OFFICE, PHARMACY, SMALL, ground, plate, says } from './draw.js';

const AT = [602, 316], TAVERN = 4, up = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat(), box = (o, y0, y1) => [[0, y0], [o, y0], [o, y1], [0, y1]];
const BLACK = 0x2b2d2c;
/** French windows with folded shutters beside them, one above the other. */
const tall = (f, us, y, high, n, step, col, wide = 1.1) => ({
  panes: up(n, (k) => us.map((u) => [f, u - wide / 2, u + wide / 2, y + step * k, y + step * k + high, 0.05, BIG, OFFICE, 2, k + 1])),
  boxes: up(n, (k) => us.flatMap((u) => [[f, u - wide / 2 - 0.42, u - wide / 2 - 0.02, y + step * k, y + step * k + high, 0, 0.09, col], [f, u + wide / 2 + 0.02, u + wide / 2 + 0.42, y + step * k, y + step * k + high, 0, 0.09, col]])),
});
/** Small balconies under them. */
const perch = (f, us, y, n, step, slab, iron, half = 1.05, out = 0.8) => ({
  boxes: up(n, (k) => us.map((u) => [f, u - half, u + half, y + step * k - 0.2, y + step * k, 0, out, slab])),
  rails: up(n, (k) => us.map((u) => [f, u - half, u + half, y + step * k, 0.9, out - 0.02, 'ornate', iron])),
});

// ---- Zakcret, in the white house with the iron canopy
const CREAM = 0xe8e2d0, LEAF = 0x3f6b4c, Z = 5.7, ZH = 3.6, ZTOP = Z + 4 * ZH;
const zM = [2, 5.9, 9.8, 13.7, 17.5], zT = [2.6, 6.5, 10.4], zF = [2.2, 6.1, 10, 13.9, 17.8, 21.7, 25.4];
const zall = [['M', zM], ['T', zT], ['F', zF]], zw = zall.flatMap(([f, us]) => [tall(f, us, Z + 0.25, 2.5, 3, ZH, LEAF), perch(f, us, Z + 0.2, 2, ZH, 0xd9d2bf, BLACK)]);
const zak = {
  name: 'tsimiski-pavlou-mela zak', at: AT, seed: 28401, levels: 5, gf: Z, fh: ZH, back: 0, first: 9, paint: CREAM, worn: 0.3,
  ring: [[5.4, -24.3, 1], [1.4, -43.4, 0], [14, -46.1, 2], [18.8, -42, 2], [21.7, -45.7, 0], [31.6, -38.5, 1], [15.6, -16.2, 1]],
  frames: { M: { wall: 0 }, T: { wall: 6 }, F: { wall: 5 } }, storeys: { 0: [[19.52, 'blind']], 6: [[13.04, 'blind']], 5: [[27.46, 'blind']] },
  plain: [['M', 0, null, -0.8, Z, 0, CREAM], ['T', 0, null, -0.8, Z, 0, CREAM], ['F', 0, null, -0.8, Z, 0, CREAM]],
  panes: [...zw.flatMap((q) => q.panes || []), ...zall.flatMap(([f, us]) => us.map((u, k) => [f, u - 1.3, u + 1.3, 0.35, 3.1, 0.05, BIG, f === 'F' && k > 3 ? SMALL : CLOTHES, 2])), ...zall.flatMap(([f, us]) => us.map((u) => [f, u - 0.6, u + 0.6, Z + 3 * ZH + 0.25, Z + 3 * ZH + 2.1, 0.05, BIG, OFFICE, 2, 4]))],
  boxes: [
    ...zw.flatMap((q) => q.boxes),
    ...zall.flatMap(([f, us]) => us.flatMap((u, k) => [[f, k ? us[k - 1] + 1.3 : 0, u - 1.3, -0.8, 0.9, 0, 0.14, 0xd6d1c6], [f, u - 1.3, u + 1.3, 3.1, 3.85, 0, 0.1, 0x1f2a27]])), ['M', 18.8, 19.5, -0.8, 0.9, 0, 0.14, 0xd6d1c6], ['T', 11.7, 13.02, -0.8, 0.9, 0, 0.14, 0xd6d1c6], ['F', 26.7, 27.45, -0.8, 0.9, 0, 0.14, 0xd6d1c6],
  ],
  rounds: zall.flatMap(([f, us]) => us.map((u) => [f, u, 0, 1, Z + 3 * ZH - 0.22, Z + 3 * ZH, 0xd9d2bf, -90, 90, undefined, 4])),
  rails: [...zw.flatMap((q) => q.rails || []), ['M', 0, null, Z + 3 * ZH + 0.02, 0.9, 0.98, 'ornate', BLACK], ['T', 0, null, Z + 3 * ZH + 0.02, 0.9, 0.98, 'ornate', BLACK], ['F', 0, null, Z + 3 * ZH + 0.02, 0.9, 0.98, 'ornate', BLACK]],
  sweeps: [
    { path: [['M', 0], ['M'], ['T'], ['F']], profile: box(1.5, 3.95, 4.12), col: 0x2f3a36 }, { path: [['M', 0], ['M'], ['T'], ['F']], profile: box(0.22, Z - 0.3, Z - 0.05), col: 0xdad3c0 },
    { path: [['M', 0], ['M'], ['T'], ['F']], profile: box(1, Z + 3 * ZH - 0.2, Z + 3 * ZH), col: 0xd9d2bf }, { path: [['M', 0], ['M'], ['T'], ['F']], profile: box(0.6, ZTOP - 0.1, ZTOP + 0.3), col: 0xe2dcc9 }, { path: [['M', 0], ['M'], ['T'], ['F']], profile: box(0.12, ZTOP + 0.3, ZTOP + 1), col: CREAM },
  ],
  boards: [...zall.flatMap(([f, us]) => us.map((u) => [f, u - 1.35, u + 1.35, 4.15, 5.35, 0.06, 'arch'])), ...zall.flatMap(([f, us]) => us.map((u) => [f, u - 0.7, u + 0.7, Z + 3 * ZH + 2.1, Z + 3 * ZH + 2.75, 0.06, 'arch'])), ...['M', 'T', 'F'].flatMap((f) => [['M', 13.7], ['M', 17.5], ['T', 2.6], ['T', 10.4], ['F', 2.2], ['F', 10]].filter(([q]) => q === f).map(([, u]) => [f, u - 1.25, u + 1.25, 3.2, 3.75, 0.13, 'zak', 0.9])), ['T', 9.2, 10.1, 0.6, 2.9, 0.08, 'screen', 0.9]],
  pictures: {
    zak: [270, 60, (g, w, h) => { ground(g, w, h, '#1f2a27'), says(g, 'ZAKCRET', w * 0.57, h * 0.54, w * 0.72, 'wide', 40, '#ffffff'), (g.fillStyle = '#ffffff'), g.beginPath(), g.arc(29, h / 2, 19, 0, 7), g.fill(), (g.fillStyle = '#1f2a27'), g.beginPath(), g.moveTo(20, 40), g.lineTo(32, 16), g.lineTo(38, 40), g.fill(); }],
    arch: [130, 58, (g, w, h) => { ground(g, w, h, '#ddd6c4'), (g.fillStyle = '#26332d'), g.beginPath(), g.ellipse(w / 2, h, w * 0.47, h * 0.9, 0, Math.PI, 0), g.fill(), (g.strokeStyle = '#4d6156'), (g.lineWidth = 3); for (const x of [0.2, 0.35, 0.5, 0.65, 0.8]) g.beginPath(), g.moveTo(w * x, h * 0.08), g.lineTo(w * x, h), g.stroke(); }],
    screen: [70, 170, (g, w, h) => { const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#9fc4ee'), f.addColorStop(0.55, '#5f7fd0'), f.addColorStop(0.75, '#c8506a'), f.addColorStop(1, '#5a2238'), (g.fillStyle = f), g.fillRect(0, 0, w, h); }],
  },
  street: [['plane', 'T', 4.6, 5.4, 1.1]],
  glows: [['T', 6.5, 1.8, 3, 2.6, 2.4, 2], ['M', 12, 1.8, 3, 2.6, 2.4, 2], ['F', 6, 1.8, 3, 2.6, 2, 1.6], ['F', 16, 1.8, 3, 2.6, 2, 1.4]],
};

// ---- Skechers: pale grey, a stone balustrade round the corner
const PALE = 0xd9d8d3, SHUT = 0x8a8c88, K = 5.4, KH = 3.5, kW = [2.2, 6.2, 10.4], kF = [2, 6.2, 10.8];
const kall = [['F', kF], ['W', kW]], kw = kall.flatMap(([f, us]) => [tall(f, us, K + 0.2, 2.5, 4, KH, SHUT), perch(f, us, K + KH + 0.15, 3, KH, 0xcfcec8, 0x33363a)]);
const frame = (f, a, z) => [[f, a - 0.18, a, -0.4, 5, 0, 0.12, 0x5b6056], [f, z, z + 0.18, -0.4, 5, 0, 0.12, 0x5b6056]];
const skechers = {
  name: 'tsimiski-pavlou-mela skechers', at: AT, seed: 10075, levels: 5, gf: K, fh: KH, back: 0, first: 9, paint: PALE, worn: 0.45,
  ring: [[22, -11, 1], [30.1, -21.2, 0], [40.2, -14.9, 0], [33.8, -6.1, 0], [26.3, 3.2, 1], [24.8, 1.3, 1]], frames: { F: { wall: 0 }, W: { wall: 5 }, C: { wall: 4 } },
  storeys: { 0: [[13.03, 'blind']], 5: [[12.62, 'blind']], 4: [[2.43, 'blind']] },
  plain: [['F', 0, null, -0.8, K, 0, 0xcfcdc6], ['W', 0, null, -0.8, K, 0, 0xcfcdc6], ['C', 0, null, -0.8, K, 0, 0xcfcdc6]],
  panes: [
    ...kw.flatMap((q) => q.panes || []), ['C', 0.7, 1.7, K + 0.2, K + 2.7, 0.05, BIG, OFFICE, 1, 1],
    ['W', 1.3, 3.1, 0.3, 3.4, 0.05, BIG, CLOTHES, 1], ['W', 3.25, 5.75, 0.1, 3.4, 0.05, BIG, CLOTHES, 2], ['W', 5.9, 7.7, 0.3, 3.4, 0.05, BIG, CLOTHES, 1], ['W', 1.3, 7.7, 4.1, 5, 0.05, BIG, OFFICE, 3], ['W', 9, 11.8, 0.6, 3.5, 0.05, BIG, CLOTHES, 2], ['W', 9, 11.8, 4.2, 5, 0.05, BIG, OFFICE, 2],
    ['C', 0.4, 2, 0.6, 3.2, 0.05, BIG, CLOTHES, 1], ['F', 1, 3.6, 0.5, 3.2, 0.05, BIG, SMALL, 2], ['F', 5, 7.4, 0.5, 3.2, 0.05, BIG, CLOTHES, 2], ['F', 9.2, 12.2, 0.5, 3.4, 0.05, BIG, CLOTHES, 2],
  ],
  boxes: [
    ...kw.flatMap((q) => q.boxes), ...frame('W', 1.3, 7.7), ...frame('W', 9, 11.8), ...frame('F', 9.2, 12.2), ['W', 3.1, 3.25, -0.4, 5, 0, 0.12, 0x5b6056], ['W', 5.75, 5.9, -0.4, 5, 0, 0.12, 0x5b6056],
    ...[[0, 0.9], [8, 8.7], [12.05, 12.6]].map(([a, z]) => ['W', a, z, -0.8, K - 0.3, 0, 0.16, 0xdedcd5]), ['W', 0, 12.65, -0.8, 0.3, 0, 0.18, 0xb8b7b3],
  ],
  rails: [...kw.flatMap((q) => q.rails || []), ['W', 8.6, 13, 3.95, 0.35, 1.3, 'ornate', 0x3c403c]],
  // the balustrade: a slab, a rail and the small pillars between them
  sweeps: [
    { path: [['F', 8.5], ['F'], ['W']], profile: box(0.95, K - 0.2, K + 0.05), col: 0xd2d0c8 }, { path: [['W', 0], ['W'], ['C']], profile: [[0.8, K + 0.85], [1, K + 0.85], [1, K + 1], [0.8, K + 1]], col: 0xd9d7cf }, { path: [['W', 0], ['W'], ['C']], profile: box(0.95, K - 0.2, K + 0.05), col: 0xd2d0c8 },
    { path: [['F', 0], ['F'], ['W'], ['C']], profile: box(0.5, K + 4 * KH - 0.1, K + 4 * KH + 0.25), col: 0xd2d0c8 },
    { path: [['W', 8.6], ['W'], ['C']], profile: [[1.28, 3.93], [1.36, 3.93], [1.36, 3.98], [1.28, 3.98]], col: 0x3c403c },
  ],
  boards: [['W', 1.2, 7.8, 3.45, 4.15, 0.34, 'skechers', 0.5], ['C', 0.55, 1.85, 3.35, 4.25, 0.16, 's', 0.8], ['F', 1, 7.4, 3.3, 3.8, 0.1, 'play', 0.4], ...Array.from({ length: 5 }, (_, k) => ['W', 0.1 + 2.5 * k, 2.6 + 2.5 * k, K + 0.05, K + 0.85, 0.93, 'balusters'])],
  pictures: {
    skechers: [620, 66, (g, w, h) => { ground(g, w, h, '#4b5049'), g.save(), g.transform(1, 0, -0.2, 1, 8, 0), says(g, 'SKECHERS', w / 2 + 4, h * 0.6, w * 0.92, 'wide', 62, '#23262a'), says(g, 'SKECHERS', w / 2, h * 0.54, w * 0.92, 'wide', 62, '#f4f5f6'), g.restore(); }],
    s: [130, 90, (g, w, h) => { ground(g, w, h, '#5b6056'), (g.strokeStyle = '#f4f5f6'), (g.lineWidth = 6), g.beginPath(), g.moveTo(26, 12), g.lineTo(112, 12), g.lineTo(104, 78), g.lineTo(18, 78), g.closePath(), g.stroke(), says(g, 'S', w / 2, h * 0.52, 70, 'wide', 60, '#f4f5f6'); }],
    play: plate(400, 32, '#dcdcd8', [['play', 0.5, 'round', 26, '#3a3d40']]),
    balusters: [200, 64, (g, w, h) => { ground(g, w, h, '#7d7e7a'), (g.fillStyle = '#dbd9d1'), g.fillRect(0, h - 8, w, 8), g.fillRect(0, 0, 16, h); for (let x = 26; x < w; x += 18) g.fillRect(x, 0, 7, h), g.beginPath(), g.ellipse(x + 3.5, h * 0.6, 6.5, 14, 0, 0, 7), g.fill(); }],
  },
  glows: [['W', 4.4, 1.6, 3.2, 2.6, 2.4, 2], ['W', 10.4, 1.6, 3.2, 2, 2.2, 1.8], ['F', 6, 1.6, 3, 2.6, 2, 1.5]],
};

// ---- the red house of the optician, and the pink flats next to it
const RED = 0x7d352e, RH = 3.25, RG = 4.6;
const optical = {
  name: 'tsimiski-pavlou-mela optical', at: AT, seed: 8228, levels: 5, gf: RG, fh: RH, back: 0, first: 9, paint: RED,
  ring: [[34.5, 9.6, 1], [26.3, 3.2, 0], [33.8, -6.1, 0], [42.2, -0.1, 0]], frames: { T: { wall: 0 } }, storeys: { 0: [[10.4, 'blind']] },
  plain: [['T', 0, null, -0.8, RG, 0, RED]],
  panes: [
    ['T', 0.7, 2.5, 0.1, 3, 0.05, DOOR], ['T', 3.3, 6.4, 0.3, 3, 0.05, BIG, SMALL, 2], ['T', 6.6, 9.9, 0.3, 3, 0.05, BIG, SMALL, 2],
    ...up(4, (k) => [['T', 4.1, 6.5, RG + 0.9 + RH * k, RG + 2.6 + RH * k, 0.05, BIG, OFFICE, 3, k + 1], ['T', 1.1, 2.3, RG + 0.15 + RH * k, RG + 2.5 + RH * k, 0.05, BIG, OFFICE, 2, k + 1], ['T', 8.1, 9.3, RG + 0.15 + RH * k, RG + 2.5 + RH * k, 0.05, BIG, OFFICE, 2, k + 1]]),
  ],
  boxes: [
    ['T', 0.1, 0.65, -0.4, 3.5, 0, 0.1, 0xe4e0da], ['T', 2.55, 3.1, -0.4, 3.5, 0, 0.1, 0xe4e0da], ['T', 0.1, 3.1, 3.05, 3.6, 0, 0.12, 0xe4e0da], ['T', 3.1, 10.1, 3.05, 4, 0, 0.16, 0x1b1c1d], ['T', 0, 10.4, 4.15, 4.4, 0, 1, 0xe2ded7], ['T', 3.1, 10.2, -0.4, 0.3, 0, 0.25, 0xd9d6cf],
    // white surrounds of the wide window, and the white slabs of the balconies
    ...up(4, (k) => [['T', 3.9, 6.7, RG + 2.6 + RH * k, RG + 2.8 + RH * k, 0, 0.18, 0xe9e6e0], ['T', 3.9, 6.7, RG + 0.7 + RH * k, RG + 0.9 + RH * k, 0, 0.18, 0xe9e6e0], ['T', 3.9, 4.1, RG + 0.9 + RH * k, RG + 2.6 + RH * k, 0, 0.12, 0xe9e6e0], ['T', 6.5, 6.7, RG + 0.9 + RH * k, RG + 2.6 + RH * k, 0, 0.12, 0xe9e6e0], ['T', 0.4, 3, RG - 0.1 + RH * k, RG + 0.1 + RH * k, 0, 1, 0xe9e6e0], ['T', 7.4, 10, RG - 0.1 + RH * k, RG + 0.1 + RH * k, 0, 1, 0xe9e6e0]]), ['T', 0, 10.4, RG + 4 * RH, RG + 4 * RH + 0.3, 0, 0.45, 0xe9e6e0],
  ],
  rails: up(4, (k) => [['T', 0.4, 3, RG + 0.1 + RH * k, 0.9, 0.98, 'ornate', 0x2c2d2f], ['T', 7.4, 10, RG + 0.1 + RH * k, 0.9, 0.98, 'ornate', 0x2c2d2f]]),
  boards: [['T', 3.4, 9.8, 3.12, 3.95, 0.18, 'grand', 0.7], ['T', 3.9, 5.8, 1.6, 2.1, 0.09, 'max', 0.3], ['T', 7.3, 9.2, 1.6, 2.1, 0.09, 'max', 0.3]],
  pictures: {
    grand: [600, 78, (g, w, h) => { ground(g, w, h, '#1b1c1d'), says(g, 'GRAND', w * 0.3, h * 0.53, w * 0.33, 'round', 50, '#d8dad6', 400), says(g, 'PTICAL', w * 0.735, h * 0.53, w * 0.35, 'round', 50, '#d8dad6', 400), (g.strokeStyle = '#a8c23a'), (g.lineWidth = 9), g.beginPath(), g.arc(w * 0.51, h * 0.5, 24, 0, 7), g.stroke(); }],
    max: [190, 50, (g, w, h) => { ground(g, w, h, '#17181a'), says(g, 'max', w * 0.23, h / 2, 74, 'round', 36, '#f0f0ee'), says(g, 'optika', w * 0.68, h / 2, 104, 'round', 32, '#e4e4e2', 400), (g.strokeStyle = '#c23a3a'), (g.lineWidth = 3), g.beginPath(), g.arc(w * 0.44, h / 2, 18, 0.9, 5.3), g.stroke(); }],
  },
  glows: [['T', 6.6, 1.5, 3, 2.8, 2, 1.8]],
};
const PINK = 0xc99686;
const pink = {
  name: 'tsimiski-pavlou-mela pink', at: AT, seed: 8227, levels: 8, gf: 4.6, fh: 3.1, back: 1, first: 1, paint: PINK, slab: [0.25, 0xdcb3a4], flats: { rail: 'ornate', iron: 0x57413c, cloth: 0xb8623e, stripes: false },
  ring: [[42.8, 16, 1], [34.5, 9.6, 0], [42.2, -0.1, 0], [50.5, 5.9, 0]], frames: { T: { wall: 0 } }, storeys: { 0: [[10.48, 'flats', { tint: PINK }]] },
  plain: [['T', 0, null, -0.8, 4.6, 0, 0xe0ddd8]],
  panes: [['T', 0.6, 2.2, 0.4, 3.1, 0.05, BIG, OFFICE, 1], ['T', 2.3, 3.4, 0.1, 3.1, 0.05, BIG, OFFICE, 1], ['T', 3.5, 4.8, 0.4, 3.1, 0.05, BIG, OFFICE, 1]],
  boxes: [['T', 0.3, 5.1, 3.2, 3.5, 0, 0.5, 0x25304e], ['T', 5.4, 10.48, 3.3, 4.1, 0, 0.15, 0x2a3040], ['T', 5.1, 5.45, -0.4, 4.1, 0, 0.12, 0xe9e6e0], ['T', 8.6, 8.85, -0.4, 3.3, 0, 0.12, 0x3a4152]],
  boards: [['T', 5.5, 8.6, 0, 3.3, 0.06, 'down'], ['T', 8.85, 10.4, 0, 3.3, 0.06, 'down2']],
  pictures: {
    down: [220, 230, (g, w, h) => { ground(g, w, h, '#3b3a38'); for (let y = 0; y < h; y += 8) (g.fillStyle = '#4b4a47'), g.fillRect(0, y, w, 3); (g.strokeStyle = '#a7a07c'), (g.lineWidth = 7), g.beginPath(), g.moveTo(24, 170), g.bezierCurveTo(40, 90, 70, 200, 88, 120), g.bezierCurveTo(110, 90, 120, 200, 150, 130), g.bezierCurveTo(170, 100, 180, 190, 200, 140), g.stroke(); }],
    down2: [110, 230, (g, w, h) => { ground(g, w, h, '#6d6a66'); for (let y = 0; y < h; y += 8) (g.fillStyle = '#7d7a75'), g.fillRect(0, y, w, 3); (g.strokeStyle = '#d9d6cc'), (g.lineWidth = 6), g.beginPath(), g.moveTo(16, 190), g.lineTo(38, 130), g.lineTo(56, 180), g.lineTo(76, 120), g.lineTo(94, 176), g.stroke(); }],
  },
  glows: [['T', 2.7, 1.4, 3, 2.2, 1.8, 1.3]],
};

// ---- across: the yellowish house behind the kiosk
const YELLOW = 0xe6dab8, ROOF = 0x9c7058;
const yT = [2, 5.4, 9, 11.8], yw = [tall('E', yT, 5, 2.2, 3, 3.3, 0x7d6a55, 1), tall('S', [2.2], 5, 2.2, 3, 3.3, 0x7d6a55, 1), perch('E', [5.4, 11.6], 4.95, 3, 3.3, 0xc9a58e, 0x5d4a40)];
const yellow = {
  name: 'tsimiski-pavlou-mela yellow', at: AT, seed: 27327, levels: 4, gf: 4.6, fh: 3.3, back: 0, first: 9, paint: YELLOW, worn: 0.35,
  ring: [[-21.6, -5.1, 1], [-19.4, -3.3, 1], [-16.8, 9.3, 1], [-13.6, 12.3, 0], [-24.1, 24.5, 2], [-37.2, 14.1, 0]], frames: { N: { wall: 0 }, E: { wall: 1 }, S: { wall: 2 } }, storeys: { 0: [[2.84, 'blind']], 1: [[12.86, 'blind']], 2: [[4.38, 'blind']] },
  plain: [['N', 0, null, -0.8, 4.6, 0, 0xd9cfb4], ['E', 0, null, -0.8, 4.6, 0, 0xd9cfb4], ['S', 0, null, -0.8, 4.6, 0, 0xd9cfb4]],
  panes: [...yw.flatMap((q) => q.panes || []), ['S', 0.5, 3.6, 0.4, 3, 0.05, BIG, CLOTHES, 2], ['E', 0.3, 2, 0, 2.9, 0.05, DOOR], ['E', 5.4, 7.6, 0.7, 3, 0.05, BIG, SMALL, 2], ['E', 10, 12.5, 0.2, 3, 0.05, BIG, SMALL, 2], ['N', 0.4, 2.4, 0.2, 3, 0.05, BIG, SMALL, 1]],
  boxes: [...yw.flatMap((q) => q.boxes), ['S', 0.2, 0.5, -0.4, 3.3, 0, 0.12, 0xeeece6], ['S', 3.6, 3.9, -0.4, 3.3, 0, 0.12, 0xeeece6], ['S', 0.2, 3.9, 3, 3.3, 0, 0.12, 0xeeece6], ['E', 9.8, 12.8, 3.1, 3.8, 0, 0.12, 0x2a2c2e], ['N', 0, 2.8, 3.1, 3.8, 0, 0.12, 0x2a2c2e]],
  rails: yw.flatMap((q) => q.rails || []),
  sweeps: [{ path: [['S', 0], ['S'], ['E'], ['N']], profile: box(1.3, 3.95, 4.2), col: 0xcdbf9f }, { path: [['S', 0], ['S'], ['E'], ['N']], profile: [[0, 14.4], [1, 14.4], [1, 14.55], [0, 15]], col: ROOF }],
  boards: [['E', 3, 4.7, 1.1, 2.9, 0.08, 'led', 1], ['E', 8, 9.6, 1.1, 2.9, 0.08, 'led', 1]],
  pictures: { led: [150, 160, (g, w, h) => { ground(g, w, h, '#efe9f3'), (g.strokeStyle = '#6a48a8'), (g.lineWidth = 9), g.strokeRect(0, 0, w, h), (g.fillStyle = '#c4304a'), g.beginPath(), g.arc(w / 2, h * 0.46, 40, 0, 7), g.fill(), (g.fillStyle = '#2a1b2a'), g.beginPath(), g.arc(w * 0.56, h * 0.36, 30, 0, 7), g.fill(), (g.fillStyle = '#8b7fa0'); for (const y of [0.8, 0.88]) g.fillRect(w * 0.2, h * y, w * 0.6, 5); }] },
  street: [['kiosk', 'E', 10.4, 4.4, 2.8], ['bench', 'N', 1.6, 3.6]],
  glows: [['E', 6, 1.4, 3, 2.4, 1.9, 1.5], ['S', 2, 1.4, 3, 1.8, 1.8, 1.5]],
};

// ---- grey flats with glass balconies, a dark awning on Παύλου Μελά
const ASH = 0xd2d4d3;
const flats = {
  name: 'tsimiski-pavlou-mela flats', at: AT, seed: 16039, levels: 8, gf: 4.6, fh: 3.1, back: 1, first: 1, paint: ASH, slab: [0.3, 0xdadcda], flats: { rail: 'glass', iron: 0xbfd3d6, cloth: 0xe9e4d8, stripes: false },
  ring: [[-16.8, 34.5, 2], [-19.8, 23.1, 2], [-21.7, 21.6, 0], [-13.6, 12.3, 1], [-4.1, 20.3, 1], [-1.9, 33.2, 0]], frames: { T: { wall: 3 }, M: { wall: 4 } }, storeys: { 3: [[9.5, 'flats'], [12.44, 'blind']], 4: [[13.1, 'flats']] },
  plain: [['T', 0, null, -0.8, 4.6, 0, 0x77797a], ['M', 0, null, -0.8, 4.6, 0, 0x5c5b5a]],
  panes: [['T', 0.6, 2.8, 0.2, 3, 0.05, BIG, OFFICE, 2], ['T', 3.4, 8.2, 0.2, 3, 0.05, BIG, OFFICE, 3], ['T', 9.4, 11.9, 0.3, 2.9, 0.05, BIG, SMALL, 2], ['M', 0.6, 12.2, 0.1, 3.2, 0.05, BIG, TAVERN, 5]],
  boxes: [['T', 0, 12.42, 4.3, 4.62, 0, 1, 0xc6c8c7], ['T', 2.85, 3.3, -0.4, 4.3, 0, 0.15, 0x8b8d8d], ['T', 8.3, 8.8, -0.4, 4.3, 0, 0.15, 0x8b8d8d], ['T', 9, 12.3, 3, 4.1, 0, 0.15, 0xb8322a], ['T', 9, 9.35, -0.4, 3, 0, 0.12, 0xb8322a], ['T', 11.95, 12.3, -0.4, 3, 0, 0.12, 0xb8322a]],
  cloths: [['M', 0.2, 12.8, 4.3, 3, 1.5, 0x4b4b4e]],
  boards: [['T', 9.1, 12.2, 3.05, 4.05, 0.17, 'kati', 0.5]],
  pictures: { kati: [310, 100, (g, w, h) => { ground(g, w, h, '#b8322a'), says(g, 'Κάτι', w / 2, h * 0.36, w * 0.6, 'brush', 58, '#fbf3ee'), says(g, 'ΟΠΤΙΚΟ', w / 2, h * 0.8, w * 0.6, 'wide', 24, '#fbf3ee'); }] },
  glows: [['M', 4, 1.8, 2.8, 2.6, 2.3, 1.9], ['M', 9, 1.8, 2.8, 2.6, 2.3, 1.9], ['T', 10.6, 1.4, 3, 1.8, 1.8, 1.6]],
};

// ---- beige flats over the café with the striped awning
const SAND = 0xded3b8, FOG = 0x8c9a9d, TEAL = 0x68787b;
const cafe = {
  name: 'tsimiski-pavlou-mela cafe', at: AT, seed: 8222, levels: 8, gf: 4.7, fh: 3.1, back: 1, first: 1, paint: SAND, slab: [0.35, 0xc9ccca], flats: { rail: 'glass', iron: 0xa9bcc0, cloth: false },
  ring: [[17.6, 30.7, 1], [25, 28.9, 1], [37.3, 38.2, 0], [32, 44.4, 2], [31.1, 44.8, 0], [20.8, 46.9, 1]], frames: { C: { wall: 0 }, T: { wall: 1 }, M: { wall: 5 } }, storeys: { 0: [[7.6, 'blind']], 1: [[14.4, 'flats'], [15.42, 'blind']], 5: [[4, 'blind'], [16.5, 'flats']] },
  plain: [['C', 0, null, -0.8, 4.7, 0, TEAL], ['T', 0, null, -0.8, 4.7, 0, 0x4a4d4e], ['M', 0, null, -0.8, 4.7, 0, TEAL]],
  panes: [['C', 0.7, 3.6, 0.5, 3.3, 0.05, BIG, CAFE, 2], ['C', 4.1, 7, 0.1, 3.3, 0.05, BIG, CAFE, 2], ['T', 10.6, 12.6, 0.5, 3.3, 0.05, BIG, CAFE, 2], ['T', 13.1, 15, 0.5, 3.3, 0.05, BIG, CAFE, 2], ['T', 5.2, 9.6, 0.3, 3, 0.05, BIG, CLOTHES, 3], ['T', 0.5, 4.3, 0.2, 3, 0.05, BIG, OFFICE, 2], ['M', 0.6, 3.6, 0.5, 3.3, 0.05, BIG, CAFE, 2], ['M', 4.4, 7.4, 0.5, 3.3, 0.05, BIG, CAFE, 2], ['M', 9, 15.6, 0.3, 3, 0.05, BIG, OFFICE, 4]],
  boxes: [
    ...up(7, (k) => [['C', 3.2, 3.9, 6 + 3.1 * k, 6.5 + 3.1 * k, 0, 0.05, 0x9a9484]]), ['T', 4.6, 10.1, 3, 3.95, 0, 0.15, 0x26282a], ['T', 10.1, 10.5, -0.4, 3.5, 0, 0.2, TEAL],
    // wooden frames of the café
    ...[['C', 0.7, 3.6], ['C', 4.1, 7], ['T', 10.6, 12.6], ['T', 13.1, 15], ['M', 0.6, 3.6], ['M', 4.4, 7.4]].flatMap(([f, a, z]) => [[f, a - 0.1, a, 0.4, 3.4, 0, 0.12, 0xb98a55], [f, z, z + 0.1, 0.4, 3.4, 0, 0.12, 0xb98a55], [f, a, z, 2.55, 2.65, 0, 0.1, 0xb98a55]]),
  ],
  sweeps: [{ path: [['T', 10.1], ['T'], ['C'], ['M', 8]], profile: box(1.1, 3.55, 4.35), col: FOG }, { path: [['T', 0], ['T', 10.1]], profile: box(1.1, 3.95, 4.3), col: 0x5b6163 }],
  boards: [['T', 5, 9.7, 3.08, 3.88, 0.17, 'andreadis', 0.4], ['C', 0, 7.55, 4.3, 5.1, 0.95, 'stripes', 0, 0.7], ['T', 10.2, 15.36, 4.3, 5.1, 0.95, 'stripes', 0, 0.7], ['M', 0, 7.5, 4.3, 5.1, 0.95, 'stripes', 0, 0.7]],
  pictures: { andreadis: plate(470, 80, '#26282a', [['ΑΝΔΡΕΑΔΗΣ', 0.53, 'tech', 56, '#a9b4b6']]), stripes: [480, 54, (g, w, h) => { ground(g, w, h, '#e3e1db'), (g.fillStyle = '#8d8f91'); for (let x = 0; x < w; x += 24) g.fillRect(x, 0, 12, h); }] },
  glows: [['C', 3.8, 1.5, 3, 2.6, 2.3, 2], ['T', 12.8, 1.5, 3, 2.2, 2.2, 2], ['M', 4, 1.5, 3, 2.6, 2.2, 1.9], ['T', 7.4, 1.4, 3, 2, 1.8, 1.4]],
};

// ---- the ornate white house of the pharmacy
const IVORY = 0xe6e2d6, PG = 4.8, PH = 3.5, pT = [2.2, 11.2], pw = [tall('T', pT, PG + 0.2, 2.5, 5, PH, 0xb9b3a4, 1.1), perch('T', pT, PG + PH + 0.15, 4, PH, 0xd8d3c4, 0x4c4c4c)];
const ornate = {
  name: 'tsimiski-pavlou-mela ornate', at: AT, seed: 25354, levels: 6, gf: PG, fh: PH, back: 0, first: 9, paint: IVORY, worn: 0.4,
  ring: [[-32, -13.7, 1], [-21.6, -5.1, 0], [-36, 12.5, 2], [-46.6, 3.1, 0]], frames: { T: { wall: 0 } }, storeys: { 0: [[13.5, 'blind']] },
  plain: [['T', 0, null, -0.8, PG, 0, IVORY]],
  panes: [
    ...pw.flatMap((q) => q.panes || []), ...up(5, (k) => [['T', 5.5, 6.4, PG + 0.3 + PH * k, PG + 2.8 + PH * k, k && k < 4 ? 0.5 : 0.05, BIG, OFFICE, 1, k + 1], ['T', 7.1, 8, PG + 0.3 + PH * k, PG + 2.8 + PH * k, k && k < 4 ? 0.5 : 0.05, BIG, OFFICE, 1, k + 1]]),
    ['T', 0.4, 4.8, 0.2, 3, 0.05, BIG, CLOTHES, 3], ['T', 5.4, 7, 0.3, 3, 0.05, BIG, SMALL, 1], ['T', 7.6, 10.3, 0.2, 3, 0.05, BIG, PHARMACY, 2], ['T', 11.4, 12.8, 0.1, 2.7, 0.05, DOOR],
  ],
  boxes: [
    ...pw.flatMap((q) => q.boxes), ['T', 4.6, 8.9, PG + PH, PG + 4 * PH, 0, 0.46, IVORY], ['T', 0.2, 5, 3.05, 3.8, 0, 0.14, 0x35383a], ['T', 5.2, 7.2, 3.05, 3.8, 0, 0.14, 0xe9e9e6], ['T', 7.4, 10.6, 3.05, 3.8, 0, 0.14, 0x222527], ['T', 0, 13.5, PG - 0.4, PG - 0.1, 0, 0.35, 0xd8d3c4],
    ['T', 0.7, 3.7, PG - 0.1, PG + 0.1, 0, 0.85, 0xd8d3c4], ['T', 9.8, 12.8, PG - 0.1, PG + 0.1, 0, 0.85, 0xd8d3c4], ['T', 0, 13.5, PG + 5 * PH, PG + 5 * PH + 0.35, 0, 0.9, 0xd2ccbc], ['T', 10.7, 11.3, -0.8, 3.2, 0, 0.16, 0xd8d3c4], ['T', 12.9, 13.45, -0.8, 3.2, 0, 0.16, 0xd8d3c4],
  ],
  // four columns before the middle, and its half-round balconies
  rounds: [...[4.8, 6.75, 8.7].map((u) => ['T', u, 0.85, 0.2, PG + PH + 0.1, PG + 4 * PH, 0xf0ede4]), ...[1, 2, 3, 4].map((k) => ['T', 6.75, 0, 2.3, PG + PH * k - 0.15, PG + PH * k + 0.1, 0xd8d3c4, -90, 90])],
  rails: pw.flatMap((q) => q.rails || []),
  boards: [['T', 0.7, 3.7, PG + 0.1, PG + 0.95, 0.83, 'balusters'], ['T', 9.8, 12.8, PG + 0.1, PG + 0.95, 0.83, 'balusters'], ['T', 5, 8.5, PG + 0.1, PG + 0.95, 0.5, 'balusters'], ['T', 8.4, 10.5, 3.12, 3.72, 0.16, 'farm', 0.8], ['T', 7.45, 8.3, 3.1, 3.75, 0.17, 'cross', 1.2], ['T', 11.2, 13, 2.75, 3.75, 0.1, 'fan']],
  pictures: {
    balusters: [240, 68, (g, w, h) => { ground(g, w, h, '#8b887e'), (g.fillStyle = '#e4e0d3'), g.fillRect(0, h - 8, w, 8), g.fillRect(0, 0, w, 9); for (let x = 4; x < w; x += 20) g.fillRect(x, 0, 7, h), g.beginPath(), g.ellipse(x + 3.5, h * 0.62, 7, 15, 0, 0, 7), g.fill(); }],
    farm: plate(230, 64, '#222527', [['ΦΑΡΜΑΚΕΙΟ', 0.53, 'plain', 36, '#f4f5f4']]), cross: [80, 62, (g, w, h) => { ground(g, w, h, '#222527'), (g.fillStyle = '#2fae66'), g.fillRect(30, 5, 20, 52), g.fillRect(14, 21, 52, 20); }],
    fan: [180, 100, (g, w, h) => { ground(g, w, h, '#e6e2d6'), (g.fillStyle = '#54524c'), g.beginPath(), g.ellipse(w / 2, h, w * 0.42, h * 0.8, 0, Math.PI, 0), g.fill(), (g.strokeStyle = '#d8d3c4'), (g.lineWidth = 4); for (let a = 1; a < 6; a++) g.beginPath(), g.moveTo(w / 2, h), g.lineTo(w / 2 - Math.cos((a * Math.PI) / 6) * 78, h - Math.sin((a * Math.PI) / 6) * 82), g.stroke(); }],
  },
  glows: [['T', 9, 1.4, 3, 2, 1.9, 1.8], ['T', 2.6, 1.4, 3, 2.2, 1.9, 1.5]],
};

export const PORTRAITS = { '23_28': { 28401: zak, 10075: skechers, 8228: optical, 8227: pink, 27327: yellow, 16039: flats, 8222: cafe, 25354: ornate } };
