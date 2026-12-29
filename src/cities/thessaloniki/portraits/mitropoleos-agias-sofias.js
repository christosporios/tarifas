// Μητροπόλεως and Αγίας Σοφίας, measured on panoramas of 5 May 2026, a Tuesday (mapillary 1470466837881835, 2114387142470701, 983522180855524, 26581032844839213, 2177374446435070, 973907465188773, 997591796053965).
// The hoarding of the works in the middle of the crossing is left out: it goes when they end.
import { BIG, CAFE, CLOTHES, DOOR, OFFICE, SMALL, entrance, ground, plate, says } from './draw.js';

const AT = [267, 131], up = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat();

// ---- the block of the thirties with the round corner
const GREY = 0xc9c5bf, LIP = 0xe6e4df, DARK = 0x23211f;
const B0 = 6.2, BH = 3.15, BN = 6;
const strip = (f, a, z, k, n, tall = 1.55) => [f, a, z, B0 + BH * k + 1, B0 + BH * k + 1 + tall, 0.05, BIG, (k + n) % 3 ? OFFICE : 0, n, k + 1];
const round = {
  name: 'mitropoleos-agias-sofias round', at: AT, seed: 25204, levels: BN + 1, gf: B0, fh: BH, back: 0, first: 9, paint: GREY, worn: 0.35,
  ring: [[-8.1, -29, 2], [-5.8, -26.9, 2], [-4.6, -28.2, 0], [3.6, -21.2, 1], [-5.7, -10.3, 1], [-10.3, -9.9, 1], [-18.6, -16.2, 0]], frames: { A: { wall: 3 }, M: { wall: 5 } }, storeys: { 3: [[14.33, 'blind']], 4: [[4.62, 'blind']], 5: [[10.42, 'blind']] },
  plain: [['A', 0, null, -0.8, B0, 0, 0x2d2926], ['M', 0, null, -0.8, B0, 0, 0x2d2926]],
  // the corner, its windows and its balconies
  rounds: [['A', 0, -3.2, 3.2, -0.8, B0, 0x2d2926, -90, 0, null], ['A', 0, -3.2, 3.2, B0, B0 + BH * BN, GREY, -90, 0, null], ['A', 0, -3.2, 3.26, 0.2, 3.2, 0, -84, -6, BIG, 4, SMALL, 0], ['A', 0, -3.2, 4.6, 5.2, 5.9, DARK, -90, 0], ...up(BN, (k) => [['A', 0, -3.2, 3.26, B0 + BH * k + 0.9, B0 + BH * k + 2.5, 0, -72, -18, BIG, 3, OFFICE, k + 1], ...(k ? [['A', 0, -3.2, 4.4, B0 + BH * k - 0.1, B0 + BH * k + 0.95, LIP, -90, 0]] : [])]), ['A', 0, -3.2, 4.2, B0 + BH * BN - 0.1, B0 + BH * BN + 0.25, LIP, -90, 0]],
  panes: [
    ...up(BN, (k) => [strip('A', 1.4, 3.4, k, 2), strip('A', 5.8, 8, k, 3), strip('A', 9.2, 11.6, k, 2), strip('A', 12.4, 13.6, k, 1), strip('M', 1.4, 3.2, k, 2), strip('M', 5.6, 7.8, k, 3)]),
    ['A', 0.4, 4, 0.15, 3.2, 0.06, BIG, SMALL, 3], ['A', 4.6, 8, 0.15, 3.2, 0.06, BIG, CLOTHES, 3], ['A', 10.6, 13.9, 0.15, 3.2, 0.06, BIG, CAFE, 3], ['M', 0.5, 3.4, 0.15, 3.2, 0.06, BIG, SMALL, 2], ['M', 4.1, 7, 0.15, 3.2, 0.06, BIG, SMALL, 2], ['M', 7.7, 10.3, 0.15, 3.2, 0.06, BIG, SMALL, 2],
  ],
  boxes: [
    ...up(BN - 1, (k) => { const y = B0 + BH * (k + 1); return [['A', 0, 4.9, y - 0.1, y + 0.95, 0, 1.2, LIP], ['A', 8.7, 12, y - 0.1, y + 0.95, 0, 1.05, LIP], ['M', 8.9, 10.42, y - 0.1, y + 0.95, 0, 1.2, LIP]]; }),
    ['A', 0, 14.33, 5.2, 5.9, 0, 1.4, DARK], ['M', 0, 10.42, 5.2, 5.9, 0, 1.4, DARK], ['A', 0, 14.33, B0 + BH * BN - 0.1, B0 + BH * BN + 0.25, 0, 1, LIP], ['M', 0, 10.42, B0 + BH * BN - 0.1, B0 + BH * BN + 0.25, 0, 1, LIP],
    ...[['A', 0, 0.4], ['A', 4, 4.6], ['A', 8, 8.6], ['A', 10, 10.6], ['A', 13.9, 14.33], ['M', 0, 0.5], ['M', 3.4, 4.1], ['M', 7, 7.7], ['M', 10.3, 10.42]].map(([f, a, z]) => [f, a, z, -0.8, 5.2, 0, 0.25, 0x15130f]), ['A', 0, 14.33, 3.2, 4.1, 0, 0.2, 0xcbbf9f], ['M', 0, 10.42, 3.2, 4.1, 0, 0.2, 0xcbbf9f],
  ],
  boards: [['A', 0.9, 5.4, 6.05, 7.75, 0.16, 'white'], ['A', -1.95, 0.35, 3.3, 4.3, 1.42, 'tempus', 0.5], ['M', 7.6, 10.3, 3.3, 4.05, 0.24, 'tempus', 0.5]],
  pictures: { white: [90, 34, (g, w, h) => ground(g, w, h, '#e4e6e4')], tempus: [260, 90, (g, w, h) => { ground(g, w, h, '#d3c8aa'), says(g, 'TEMPUS', w / 2, h * 0.4, w * 0.84, 'didot', 50, '#6b2f2a'), says(g, 'JEWELLERY', w / 2, h * 0.78, w * 0.6, 'didot', 20, '#6b2f2a'); }] },
  glows: [['A', 2, 1.2, 3.2, 2.4, 2, 1.4], ['A', 12, 1.2, 3, 2.3, 1.9, 1.3], ['M', 2, 1.2, 3.2, 2.4, 2, 1.4], ['M', 7, 1.2, 3.2, 2.4, 2, 1.4]],
};
const hall = entrance('A', 8.65, 9.95, 2.9, { wood: 0x3a332c, glass: 0.05, light: 0.5, jamb: null });
round.boxes.push(...hall.boxes), round.panes.push(...hall.panes);

// ---- the white house with iron balconies
const IVORY = 0xeae3cd, PIL = 0xf3eddb, GREEN = 0x4c524c, SOOT = 0x2a2b2c;
const W0 = 5.9, WH = 3.7, AX = [1.6, 5.15, 8.7, 12.25, 15.8], BX = [1.7, 5.7, 9.7, 13.7];
const bays = (f, len, us) => ({
  panes: up(4, (k) => us.map((u) => [f, u - 0.6, u + 0.6, W0 + WH * k + (k === 3 ? 1 : 0.3), W0 + WH * k + 2.85, 0.05, BIG, OFFICE, 2, k + 1])),
  boxes: [
    ...up(4, (k) => us.flatMap((u) => { const a = W0 + WH * k + (k === 3 ? 1 : 0.3), z = W0 + WH * k + 2.85; return [[f, u - 1.05, u - 0.62, a, z, 0.02, 0.1, GREEN], [f, u + 0.62, u + 1.05, a, z, 0.02, 0.1, GREEN], [f, u - 0.75, u + 0.75, z, z + 0.22, 0, 0.16, PIL]]; })),
    ...up(2, (k) => us.map((u) => [f, u - 1.15, u + 1.15, W0 + WH * (k + 1) - 0.05, W0 + WH * (k + 1) + 0.15, 0, 0.95, 0xd9d3c0])), [f, 0, len, W0 - 0.1, W0 + 0.15, 0, 0.5, 0xd9d3c0],
    // pilasters over three storeys, and the great cornice under the last one
    ...[0, ...us.slice(1).map((u, n) => (u + us[n]) / 2 - 0.35), len - 0.7].map((u) => [f, u, u + 0.7, W0 + 0.15, W0 + 3 * WH - 0.2, 0, 0.16, PIL]), [f, 0, len, W0 + 3 * WH - 0.25, W0 + 3 * WH, 0, 0.5, PIL], [f, 0, len, W0 + 3 * WH, W0 + 3 * WH + 0.25, 0, 1, 0xdcd6c4], [f, 0, len, W0 + 4 * WH - 0.1, W0 + 4 * WH + 0.3, 0, 0.75, 0xdcd6c4], [f, 0, len, W0 + 4 * WH + 0.3, W0 + 4 * WH + 0.9, -0.4, 0.05, PIL],
  ],
  rails: up(2, (k) => us.map((u) => [f, u - 1.12, u + 1.12, W0 + WH * (k + 1) + 0.15, 0.95, 0.92, 'ornate', SOOT])).concat([[f, 0.2, len - 0.2, W0 + 0.15, 0.9, 0.47, 'ornate', SOOT], [f, 0.2, len - 0.2, W0 + 3 * WH + 0.25, 0.85, 0.95, 'ornate', SOOT]]),
});
const front = bays('M', 17.45, AX), side = bays('A', 15.36, BX);
const white = {
  name: 'mitropoleos-agias-sofias white', at: AT, seed: 16047, levels: 5, gf: W0, fh: WH, back: 0, first: 9, paint: IVORY, worn: 0.2,
  ring: [[28.6, 6.7, 1], [15.2, -4.4, 2], [25.1, -16.1, 0], [38.6, -5.1, 0]], frames: { M: { wall: 0 }, A: { wall: 1 } }, storeys: { 0: [[17.4, 'blind']], 1: [[15.33, 'blind']] },
  plain: [['M', 0, null, -0.8, W0, 0, 0xcfc8b4], ['A', 0, null, -0.8, W0, 0, 0xcfc8b4]],
  panes: [...front.panes, ...side.panes, ['M', 1.2, 4.4, 0.1, 3.3, 0.05, BIG, CAFE, 3], ['M', 5.3, 7, 0.1, 2.6, 0.05, BIG, CAFE, 1], ['M', 9.4, 12.6, 0.1, 3.3, 0.05, BIG, CLOTHES, 2], ['M', 13.4, 16.7, 0.1, 3.3, 0.05, BIG, SMALL, 2], ...up(4, (k) => [['A', 0.7 + 3.7 * k, 3.7 + 3.7 * k, 0.1, 3.3, 0.05, BIG, k % 2 ? CLOTHES : SMALL, 2]])],
  boxes: [...front.boxes, ...side.boxes, ...[[0, 1.2], [4.4, 5.3], [7, 7.3], [9, 9.4], [12.6, 13.4], [16.7, 17.4]].map(([a, z]) => ['M', a, z, -0.8, 4.3, 0, 0.2, 0xe6dfcb]), ...up(5, (k) => [['A', 3.7 * k, 0.6 + 3.7 * k, -0.8, 4.3, 0, 0.2, 0xb9b3a2]]), ['M', 0, 17.4, 3.3, 4.2, 0, 0.18, 0xe6dfcb], ['A', 0, 15.36, 3.4, 4.2, 0, 0.3, 0xe6dfcb], ['M', 5.3, 7, 2.6, 3.3, 0, 0.2, 0x1b1a19], ['M', 1.2, 1.9, 0.1, 3.2, 0.06, 0.1, 0xc8452f], ['M', 1.9, 2.3, 1.8, 3.2, 0.06, 0.1, 0xe7b93c],
    // the white kiosk before the house: its cap, its cloth and the machine that cools it
    ['M', 8.6, 11.2, -0.4, 2.5, 2.6, 4.6, 0xf1f0ec], ['M', 8.4, 11.4, 2.95, 3.6, 2.5, 4.7, 0xf4f3ef], ['M', 11.2, 11.95, 1.6, 2.3, 3, 3.6, 0xd9d8d2], ['M', 7.9, 11.9, 2.4, 2.5, 5.48, 5.52, 0xe9e8e4],
    // the canopy of iron and glass along the whole house
    ['M', 0, 17.4, 4.3, 4.42, 0, 1.7, 0x35383a], ['M', 0, 17.4, 4.25, 4.55, 1.68, 1.76, 0x232526], ['A', 0, 15.36, 4.3, 4.42, 0, 1.4, 0x35383a], ['A', 0, 15.36, 4.25, 4.55, 1.38, 1.46, 0x232526]],
  rails: [...front.rails, ...side.rails], cloths: [['M', 7.9, 11.9, 2.95, 0.9, 0.5, 0xf5f4f0, 4.6]],
  boards: [['M', 5.35, 6.95, 2.68, 3.22, 0.22, 'jack', 0.6], ['M', 9, 10.8, 3.02, 3.52, 4.72, 'iqos', 0.4], ['M', 8.65, 11.15, 0, 1.6, 4.62, 'scrawl'], ['M', 11.2, 12, 0, 1.5, 4.4, 'advert', 0.3]],
  pictures: {
    jack: plate(180, 60, '#1b1a19', [['JACKAROO', 0.52, 'fat', 34, '#e8b93a']]), iqos: plate(200, 56, '#f4f3ef', [['IQOS', 0.52, 'thin', 40, '#5b8f94']]),
    scrawl: [240, 154, (g, w, h) => { ground(g, w, h, '#eceae4'); for (const [col, y, high] of [['#3a3a3e', 0.32, 34], ['#c03a44', 0.78, 26]]) { (g.strokeStyle = col), (g.lineWidth = 5), (g.lineCap = 'round'); for (let k = 0; k < 6; k++) { const x = 34 + k * 31, a = h * y; g.beginPath(), g.moveTo(x, a + high * (0.6 - 0.1 * (k % 3))), g.quadraticCurveTo(x + 24 - 9 * (k % 4), a - high * 1.5, x + 16, a + high * (0.2 + 0.2 * (k % 2))), g.stroke(); if (k % 2) g.beginPath(), g.arc(x + 6, a, high * 0.36, k, k + 4), g.stroke(); } } }],
    advert: [80, 150, (g, w, h) => { const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#4f8f7a'), f.addColorStop(1, '#c9853a'), (g.fillStyle = f), g.fillRect(0, 0, w, h), (g.fillStyle = '#e9c9a4'), g.beginPath(), g.arc(w * 0.5, h * 0.36, 17, 0, 7), g.fill(), (g.fillStyle = '#b8312f'), g.fillRect(0, h * 0.86, w, h * 0.14); }],
  },
  street: [['clear', 'M', 9.5, 3.6, 3]],
  glows: [['M', 2, 1.2, 3, 2.2, 1.8, 1.4], ['M', 11, 1.2, 3, 2.2, 1.8, 1.4], ['A', 6, 1.2, 3, 2.2, 1.8, 1.4]],
};
const stairs = entrance('M', 7.35, 8.95, 3.1, { wood: 0x3d2a1d, glass: 0.4, light: 0.6, jamb: 0xd5cebb });
white.boxes.push(...stairs.boxes), white.panes.push(...stairs.panes);

// ---- brown flats, with MaxMara all round the ground floor
const BROWN = 0x8d7f6f, SLAB = 0x7c7063, SAND = 0xcdbfa3, NIGHT = 0x1b1a1a;
const X0 = 4.6, XH = 3.3;
const MB = [[0.7, 4.2], [5, 8.2], [9, 12], [12.8, 14.9], [15.7, 18.4], [19.2, 21.5]], SB = [[0.6, 3.6], [4.8, 6.6], [7.5, 10], [10.8, 13.3]];
const brown = {
  name: 'mitropoleos-agias-sofias brown', at: AT, seed: 22844, levels: 8, gf: X0, fh: XH, back: 0, first: 9, paint: BROWN, style: 0, worn: 0.45,
  ring: [[-25.9, 17.7, 0], [-43.7, 3.3, 0], [-34.7, -6.5, 1], [-17.1, 6.8, 1]], frames: { M: { wall: 2 }, S: { wall: 3 } }, storeys: { 2: [[22.06, 'blind']], 3: [[14.01, 'blind']] },
  plain: [['M', 0, null, -0.8, X0, 0, SAND], ['S', 0, null, -0.8, X0, 0, SAND]],
  panes: [
    ...up(7, (k) => { const y = X0 + XH * k; return [['M', 1.6, 2.9], ['M', 5.2, 6.7], ['M', 8.3, 9.6], ['M', 12.4, 14.2], ['M', 16, 17.4], ['M', 19, 20.6], ['S', 2, 3.6], ['S', 6.2, 7.8], ['S', 10.8, 12.2]].map(([f, a, z], n) => [f, a, z, y + (n % 3 === 1 ? 0.95 : 0.15), y + 2.4, 0.05, BIG, (n + k) % 3 ? OFFICE : 0, 2, k + 1]); }),
    ...MB.map(([a, z]) => ['M', a, z, 0.1, 3.1, 0.05, BIG, CLOTHES, 1]), ...SB.map(([a, z]) => ['S', a, z, 0.1, 3.1, 0.05, BIG, CLOTHES, 1]),
  ],
  boxes: [
    ...up(6, (k) => { const y = X0 + XH * (k + 1); return [['M', -1.2, 10.4, y - 0.18, y + 0.9, 0, 1.2, SLAB], ['S', 0.4, 14, y - 0.18, y + 0.9, 0, 1.2, SLAB], ['M', 11.7, 14.9, y - 0.18, y + 0.9, 0, 1.05, SLAB], ['M', 18.2, 21.4, y - 0.18, y + 0.9, 0, 1.05, SLAB]]; }),
    ['M', -1, 10.4, X0 - 0.15, X0 + 0.55, 0, 1, 0x74695d], ['S', 0.4, 14, X0 - 0.15, X0 + 0.55, 0, 1, 0x74695d], ['M', 11.6, 21.6, X0 - 0.15, X0 + 0.55, 0, 0.8, 0x74695d], ['M', -0.9, 22.06, X0 + 7 * XH - 0.1, X0 + 7 * XH + 0.2, 0, 0.9, SLAB], ['S', 0, 14.01, X0 + 7 * XH - 0.1, X0 + 7 * XH + 0.2, 0, 0.9, SLAB],
    ...[['M', 22.06, MB], ['S', 14.01, SB]].flatMap(([f, len, all]) => { const e = [0, ...all.flat(), len]; return up(e.length / 2, (k) => [[f, e[2 * k], e[2 * k + 1], -0.8, 4.3, 0, 0.16, SAND], ...[0.75, 1.5, 2.25, 3].map((y) => [f, e[2 * k], e[2 * k + 1], y, y + 0.03, 0.15, 0.17, 0xa99c82])]).concat([[f, 0, len, 3.1, 4.3, 0, 0.16, SAND]], all.flatMap(([a, z]) => [[f, a, a + 0.12, 0, 3.1, 0.03, 0.12, NIGHT], [f, z - 0.12, z, 0, 3.1, 0.03, 0.12, NIGHT], [f, a, z, 2.95, 3.1, 0.03, 0.12, NIGHT]])); }),
  ],
  boards: [['M', 5.2, 8, 3.35, 4.05, 0.19, 'max', 0.7], ['M', 12.4, 15.2, 3.35, 4.05, 0.19, 'max', 0.7], ['S', 10.6, 13.4, 3.35, 4.05, 0.19, 'max', 0.7], ['M', 19.32, 21.38, 0.1, 2.95, 0.09, 'black', 0.3], ['M', 15.82, 18.28, 0.1, 2.95, 0.09, 'poster', 0.35]],
  pictures: {
    max: plate(300, 75, '#a3957b', [['MaxMara', 0.52, 'didot', 62, '#ffffff']]), black: plate(230, 230, '#161515', [['MaxMara', 0.42, 'didot', 44, '#f2f0ec']]),
    // a poster behind the glass that changes with the season
    poster: [200, 224, (g, w, h) => { ground(g, w, h, '#161515'), (g.fillStyle = '#5b7480'), g.fillRect(w * 0.16, h * 0.12, w * 0.68, h * 0.72), (g.fillStyle = '#e8ddc4'), g.beginPath(), g.ellipse(w * 0.52, h * 0.5, w * 0.16, h * 0.2, 0, 0, 7), g.fill(), (g.fillStyle = '#b08a4a'), g.fillRect(w * 0.16, h * 0.7, w * 0.68, h * 0.14); }],
  },
  glows: [['M', 3, 1.2, 3, 2.4, 2.1, 1.6], ['M', 9, 1.2, 3, 2.4, 2.1, 1.6], ['M', 15.5, 1.2, 3, 2.4, 2.1, 1.6], ['S', 5, 1.2, 3, 2.4, 2.1, 1.6], ['S', 11, 1.2, 3, 2.4, 2.1, 1.6]],
};

// ---- flats with blue glass on the balconies
const blue = {
  name: 'mitropoleos-agias-sofias blue', at: AT, seed: 16046, levels: 8, gf: 5, fh: 3, back: 0, first: 1, paint: 0xd9d5cc, slab: [0.3, 0xe9e7e2], flats: { rail: 'glass', iron: 0x7f93ad, cloth: 0xc9bda2, stripes: false },
  ring: [[38.2, 14.7, 1], [28.6, 6.7, 0], [38.6, -5.1, 2], [42, -6.9, 2], [44.5, -9.7, 0], [53.2, -2.6, 0]], frames: { M: { wall: 0 } }, storeys: { 0: [[12.5, 'flats']] },
  plain: [['M', 0, null, -0.8, 5, 0, 0x4a4742]],
  panes: [['M', 5.6, 8.6, 0.1, 3, 0.05, BIG, CAFE, 3], ['M', 9, 11.4, 0.1, 3, 0.05, BIG, CAFE, 2], ['M', 5.6, 11.4, 3.5, 4.6, 0.05, BIG, OFFICE, 4, 1]],
  boxes: [['M', 0, 0.4, -0.8, 4.8, 0, 0.2, 0x37403c], ['M', 0.4, 3, -0.8, 4.8, 0, 0.1, 0xb9a37f], ['M', 5.05, 5.55, -0.8, 4.8, 0, 0.2, 0x37403c], ['M', 8.6, 9, -0.8, 3.1, 0, 0.2, 0x37403c], ['M', 11.4, 12.5, -0.8, 4.8, 0, 0.35, 0xdedcd6], ['M', 0, 12.5, 4.65, 4.95, 0, 0.9, 0xbab6ad], ['M', 5.05, 11.4, 3, 3.5, 0, 0.25, 0x2c2f30]],
  cloths: [['M', 7.6, 11.4, 3.2, 2.2, 0.6, 0xb7a988, 0.25]],
  boards: [['M', 5.2, 8.6, 3.5, 4.25, 0.9, 'gold', 0.15]], pictures: { gold: plate(340, 75, '#dfe3e6', [['ΑΓΟΡΑ - ΠΩΛΗΣΗ', 0.29, 'plain', 29, '#27407c'], ['ΧΡΥΣΑΦΙΚΩΝ', 0.72, 'plain', 31, '#27407c']]) },
  glows: [['M', 7, 1.2, 3, 2.3, 1.9, 1.3]],
};
const lobby = entrance('M', 3, 5, 3.1, { wood: 0x5b4632, glass: 0.05, light: 0.5, jamb: 0xb9a98c });
blue.boxes.push(...lobby.boxes), blue.panes.push(...lobby.panes);

// ---- MAX&Co.
const maxco = {
  name: 'mitropoleos-agias-sofias maxco', at: AT, seed: 25201, levels: 8, gf: 4.9, fh: 3.35, back: 0, first: 9, paint: 0xe3dfd6, worn: 0.25,
  ring: [[-18.1, -37.7, 2], [-8.1, -29, 0], [-18.6, -16.2, 1], [-28.9, -24.1, 0]], frames: { M: { wall: 2 } }, storeys: { 2: [[12.98, 'blind']] },
  plain: [['M', 0, null, -0.8, 4.9, 0, 0x1a1918]],
  panes: [...up(7, (k) => { const y = 4.9 + 3.35 * k; return [['M', 5.3, 7.7, y + 0.95, y + 2.4, 0.05, BIG, OFFICE, 3, k + 1], ['M', 0.8, 2.6, y + 0.15, y + 2.4, 0.05, BIG, k % 2 ? OFFICE : 0, 2, k + 1], ['M', 10.4, 12.2, y + 0.15, y + 2.4, 0.05, BIG, k % 2 ? 0 : OFFICE, 2, k + 1]]; }), ['M', 0.5, 3, 0.1, 3.1, 0.06, BIG, CLOTHES, 1], ['M', 3.3, 5.9, 0.1, 3.1, 0.06, BIG, CLOTHES, 1]],
  boxes: [...up(7, (k) => { const y = 4.9 + 3.35 * k; return [['M', 0, 3.4, y - 0.2, y, 0, 1.2, 0xd2cec4], ['M', 9.6, 12.98, y - 0.2, y, 0, 1.2, 0xd2cec4]]; }), ['M', 0, 12.98, 28.2, 28.6, 0, 0.6, 0xd2cec4], ['M', 0, 12.98, 3.15, 4.3, 0, 0.3, 0x141313], ...[0, 3, 5.95, 8.4, 11.9].map((u) => ['M', u, u + 0.45, -0.8, 3.2, 0, 0.3, 0x141313])],
  rails: up(7, (k) => { const y = 4.9 + 3.35 * k; return [['M', 0.05, 3.35, y, 1, 1.17, 'bars', 0xb9b6ae], ['M', 9.65, 12.95, y, 1, 1.17, 'bars', 0xb9b6ae]]; }),
  boards: [['M', 0.7, 4.3, 3.3, 4.15, 0.32, 'sign', 0.8], ['M', 8.6, 12.2, 3.3, 4.15, 0.32, 'sign', 0.8], ['M', 8.85, 11.9, 0.3, 3, 0.09, 'poster', 0.35]],
  pictures: { sign: plate(340, 80, '#141313', [['MAX&Co.', 0.52, 'didot', 62, '#ffffff']]), poster: [220, 195, (g, w, h) => { ground(g, w, h, '#cdbfa8'), (g.fillStyle = '#a5937a'), g.fillRect(0, h * 0.55, w, h * 0.45), (g.fillStyle = '#efe6d6'), g.beginPath(), g.ellipse(w * 0.62, h * 0.62, w * 0.1, h * 0.3, 0, 0, 7), g.fill(), (g.fillStyle = '#7b6a55'), g.beginPath(), g.arc(w * 0.62, h * 0.26, w * 0.05, 0, 7), g.fill(); }] },
  glows: [['M', 3, 1.2, 3, 2.4, 2, 1.6]],
};
const stair = entrance('M', 6.45, 8.35, 3.1, { wood: 0x4a3524, glass: 0.05, light: 0.5, jamb: null });
maxco.boxes.push(...stair.boxes), maxco.panes.push(...stair.panes);

// ---- Pinko and Falconeri
const P0 = 5, PH = 3.35;
const pinko = {
  name: 'mitropoleos-agias-sofias pinko', at: AT, seed: 22845, levels: 9, gf: P0, fh: PH, back: 0, first: 9, paint: 0xe0d6ae, worn: 0.2,
  ring: [[-43.7, 3.3, 2], [-48.9, 6.3, 2], [-58.5, -1.6, 0], [-45.4, -16.1, 1], [-34.7, -6.5, 0]], frames: { M: { wall: 3 } }, storeys: { 3: [[14.37, 'blind']] },
  plain: [['M', 0, null, -0.8, P0, 0, 0xcfcabd]],
  panes: [...up(8, (k) => [[1.2, 3], [5, 6.6], [9.2, 10.8], [12, 13.6]].map(([a, z], n) => ['M', a, z, P0 + PH * k + 0.15, P0 + PH * k + 2.4, 0.05, BIG, (n + k) % 3 ? OFFICE : 0, 2, k + 1])), ['M', 0.4, 2.9, 0.1, 4.2, 0.05, BIG, CLOTHES, 1], ['M', 6.1, 8, 0.1, 3.2, 0.05, BIG, CLOTHES, 1], ['M', 8.7, 11.4, 0.1, 2.9, 0.05, BIG, CLOTHES, 1], ['M', 12, 14, 0.1, 3, 0.05, BIG, SMALL, 2]],
  boxes: [
    ...up(8, (k) => [['M', 0.3, 7.6, P0 + PH * k - 0.2, P0 + PH * k + 0.1, 0, 1.3, 0xe9e7e0], ['M', 7.6, 14.3, P0 + PH * k - 0.2 + (k ? 0 : 0), P0 + PH * k + 0.1, 0, 1.05, 0xe9e7e0]]), ['M', 0, 14.37, P0 + 8 * PH - 0.1, P0 + 8 * PH + 0.25, 0, 1, 0xe9e7e0],
    // a frame of brass round the high window
    ['M', 0.2, 0.4, -0.8, 4.4, 0, 0.18, 0xb89a55], ['M', 2.9, 3.1, -0.8, 4.4, 0, 0.18, 0xb89a55], ['M', 0.2, 3.1, 4.2, 4.4, 0, 0.18, 0xb89a55], ['M', 3.1, 3.5, -0.8, 4.8, 0, 0.3, 0x2b2927], ['M', 5.5, 6, -0.8, 4.8, 0, 0.3, 0x2b2927], ['M', 3.5, 5.5, 3.2, 4.8, 0, 0.12, 0x8f8b80],
    ...[8, 11.4, 14].map((u) => ['M', u, u + 0.37, -0.8, 4.4, 0, 0.2, 0xd9d4c6]), ['M', 8.6, 11.5, 2.9, 3.5, 0, 0.24, 0x1f1d1c], ['M', 11.8, 14.1, 3, 3.6, 0, 0.24, 0x4a4844],
  ],
  rails: up(8, (k) => [['M', 0.3, 7.6, P0 + PH * k + 0.1, 0.95, 1.27, 'glass', 0xbfd2cb], ['M', 7.6, 14.3, P0 + PH * k + 0.1, 0.95, 1.02, 'glass', 0xd9dcd6]]),
  boards: [['M', 0.8, 2.5, 2.7, 3.2, 0.09, 'pinko', 0.7], ['M', 8.9, 11.2, 2.98, 3.42, 0.26, 'falconeri', 0.7]],
  pictures: { pinko: plate(190, 56, '#8f7f66', [['PINKO', 0.52, 'wide', 44, '#ffffff']]), falconeri: plate(260, 50, '#1f1d1c', [['FALCONERI', 0.52, 'thin', 32, '#f4f1ea']]) },
  glows: [['M', 1.7, 1.2, 3.2, 2.7, 2.2, 1.5], ['M', 9, 1.2, 3.2, 2.6, 2.2, 1.6]],
};
const lift = entrance('M', 3.55, 5.45, 3.1, { wood: 0x6b6458, glass: 0.05, light: 0.6, jamb: null });
pinko.boxes.push(...lift.boxes), pinko.panes.push(...lift.panes);

export const PORTRAITS = { '22_27': { 25204: round, 16047: white, 16046: blue }, '21_27': { 22844: brown, 25201: maxco, 22845: pinko } };
