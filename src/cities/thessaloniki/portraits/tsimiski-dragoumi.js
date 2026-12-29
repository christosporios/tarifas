// The crossing of Τσιμισκή and Ίωνος Δραγούμη, measured on panoramas of August 2026 (mapillary 1392562266088773, 1314235440560893, 908501625666602, 1074689711762893).
// They are of a Sunday: Orchestra, the pharmacy and the banks have their shutters down there and are shown as on a working day. The two shutters with the dragon are down for good.
import { BIG, CLOTHES, DOOR, OFFICE, PHARMACY, SMALL, ground, plate, says } from './draw.js';

const AT = [-175, -298], up = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat();
const far = (ring, i) => { const a = ring[i], b = ring[(i + 1) % ring.length]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
const bare = (ring, ...walls) => Object.fromEntries(walls.map((i) => [i, [[far(ring, i), 'blind']]]));
const IRON = 0x2a2b29;
/** The lace of iron at the edge of a canopy. */
const lace = [260, 30, (g, w, h) => { ground(g, w, h, '#2a2b29'), (g.strokeStyle = '#6a6c66'), (g.lineWidth = 2), g.beginPath(); for (let x = 0; x < w; x += 20) g.moveTo(x, 5), g.lineTo(x + 20, h - 5), g.moveTo(x + 20, 5), g.lineTo(x, h - 5); g.moveTo(0, 4), g.lineTo(w, 4), g.moveTo(0, h - 4), g.lineTo(w, h - 4), g.stroke(); }];
const canopy = (f, a, z, y, o) => [[f, a, z, y, y + 0.45, o - 0.1, o, IRON], [f, a, z, y + 0.18, y + 0.3, 0, o - 0.1, 0x45484a]];
const lacing = (f, a, z, y, o) => { const n = Math.max(1, Math.round((z - a) / 4)); return up(n, (k) => [[f, a + ((z - a) * k) / n, a + ((z - a) * (k + 1)) / n, y, y + 0.45, o + 0.02, 'lace']]); };

// ---- Orchestra: cream stone, a canopy of iron, a storey of blue glass on top
const STONE = 0xe3d7bd, PALE = 0xefe6d0, MARBLE = 0xd4d2cb, orRing = [[16.1, -5.9, 1], [31.8, -27.5, 1], [47.3, -12.7, 0], [33.5, 6.5, 1]], OT = far(orRing, 3), OD = far(orRing, 0);
const BT = [[0.8, 3.3], ...up(5, (k) => [[4.25 + 3.45 * k, 6.85 + 3.45 * k]])], BD = [[0.9, 3.6], [4.6, 7.3], [8.3, 11], [12.1, 14.8], [19.5, 22.3], [23.3, 25.8]];
const between = (l, b) => { const e = [0, ...b.flat(), l]; return up(b.length + 1, (k) => [[e[2 * k], e[2 * k + 1]]]); };
const OW = [...[2, 6.4, 10.7, 15, 19.4].map((u, k) => ['T', u, k % 3 === 1]), ...[2, 6.5, 11, 15.6, 20.1, 24.6].map((u, k) => ['D', u, k % 3 === 1])];
const orchestra = {
  name: 'tsimiski-dragoumi orchestra', at: AT, seed: 27730, levels: 4, gf: 7.5, fh: 4.15, back: 0, first: 9, paint: STONE, worn: 0.2, ring: orRing, frames: { D: { wall: 0 }, T: { wall: 3 } }, storeys: bare(orRing, 0, 3),
  plain: [['T', 0, null, -0.8, 7.5, 0, STONE], ['D', 0, null, -0.8, 7.5, 0, STONE]],
  panes: [
    ...BT.map(([a, z], k) => ['T', a, z, 0.4, k ? 4.6 : 3.6, 0.05, BIG, CLOTHES, 2]), ...BD.map(([a, z], k) => ['D', a, z, 0.4, k === 5 ? 3.6 : k === 3 ? 3.8 : 4.6, 0.05, BIG, k > 3 ? CLOTHES : SMALL, 2]), ['D', 16.1, 18.1, 0.1, 3.4, 0.05, DOOR],
    ...OW.flatMap(([f, u]) => [[f, u - 0.65, u + 0.65, 8.5, 11.2, 0.05, BIG, OFFICE, 2, 1], [f, u - 0.65, u + 0.65, 12.8, 15.3, 0.05, BIG, OFFICE, 2, 2], [f, u - 0.85, u - 0.1, 17.8, 18.9, 0.05, BIG, OFFICE, 1, 3], [f, u + 0.1, u + 0.85, 17.8, 18.9, 0.05, BIG, OFFICE, 1, 3]]),
  ],
  boxes: [
    ...[['T', OT, BT], ['D', OD, [...BD.slice(0, 4), [16, 18.2], ...BD.slice(4)]]].flatMap(([f, l, b]) => [...between(l, b).flatMap(([a, z]) => [[f, a, z, -0.8, 2.1, 0, 0.32, MARBLE], [f, a + 0.08, z - 0.08, 2.1, 2.7, 0, 0.18, PALE], [f, a + 0.08, z - 0.08, 2.76, 3.4, 0, 0.18, PALE], [f, a + 0.08, z - 0.08, 3.46, 4.1, 0, 0.18, PALE], [f, a + 0.08, z - 0.08, 4.16, 5, 0, 0.18, PALE]]), [f, 0, l, -0.8, 0.4, 0, 0.16, MARBLE], [f, 0, l, 6.6, 7.2, 0, 0.35, PALE], [f, 0, l, 16.2, 16.9, 0, 0.5, PALE], [f, 0, l, 19.4, 20.1, 0, 0.8, PALE], ...canopy(f, 0, l, 5.5, 2.3)]),
    ...OW.flatMap(([f, u, own]) => [...[[8.3, 11.2], [12.6, 15.3]].flatMap(([a, z]) => [[f, u - 0.95, u - 0.67, a, z, 0, 0.12, PALE], [f, u + 0.67, u + 0.95, a, z, 0, 0.12, PALE], [f, u - 1.05, u + 1.05, z, z + 0.35, 0, 0.25, PALE], [f, u - (own ? 1.35 : 1), u + (own ? 1.35 : 1), a - 0.2, a, 0, own ? 0.95 : 0.25, PALE]])]),
    // banded stone at the corner
    ...up(9, (k) => [['T', 0, 1, 7.6 + 0.95 * k, 8.4 + 0.95 * k, 0, 0.12, PALE], ['D', OD - 1, OD, 7.6 + 0.95 * k, 8.4 + 0.95 * k, 0, 0.12, PALE]]),
    // the glass storey
    ['T', 0.9, OT - 0.9, 19.9, 25, -6, -0.9, 0x6f8296], ['D', 0.9, OD - 0.9, 19.9, 25, -6, -0.9, 0x6f8296], ['T', 0, OT, 20, 20.35, -0.9, 0.1, PALE], ['D', 0, OD, 20, 20.35, -0.9, 0.1, PALE],
    ['T', 0.7, 3.4, 3.62, 4.6, 0, 0.3, 0xb5302b], ['D', 23.2, 25.9, 3.62, 4.6, 0, 0.3, 0xb5302b], ['D', 15.6, 18.6, 4.9, 5.2, 0, 0.4, PALE],
  ],
  // the canopy has a hump over the way in
  rounds: [['D', 13.4, 0.3, 1.7, 5.7, 6.05, IRON, -90, 90], ['T', 0, 0, 2.3, 5.5, 5.95, IRON, -90, 0]],
  rails: OW.filter((w) => w[2]).flatMap(([f, u]) => [[f, u - 1.3, u + 1.3, 8.3, 0.95, 0.9, 'ornate', IRON], [f, u - 1.3, u + 1.3, 12.6, 0.95, 0.9, 'ornate', IRON]]),
  boards: [
    ['T', 0.75, 3.35, 3.66, 4.56, 0.32, 'orchestra', 0.8], ['D', 23.25, 25.85, 3.66, 4.56, 0.32, 'orchestra', 0.8], ['D', 16.05, 18.15, 3.4, 4.9, 0.06, 'fan'], ['D', 12.1, 14.8, 3.85, 4.6, 0.08, 'dark'], ...lacing('T', 0, OT, 5.5, 2.3), ...lacing('D', 0, OD, 5.5, 2.3),
    ...up(4, (k) => [['T', 0.9 + ((OT - 1.8) / 4) * k, 0.9 + ((OT - 1.8) / 4) * (k + 1), 20.3, 24.9, -0.86, 'sky'], ['D', 0.9 + ((OD - 1.8) / 4) * k, 0.9 + ((OD - 1.8) / 4) * (k + 1), 20.3, 24.9, -0.86, 'sky']]),
  ],
  pictures: {
    lace, orchestra: [280, 97, (g, w, h) => { ground(g, w, h, '#b5302b'), says(g, 'ORCHESTRA', w / 2, h * 0.42, w * 0.9, 'fat', 42, '#f6efe8'), says(g, 'μόδα & βρεφανάπτυξη', w / 2, h * 0.8, w * 0.6, 'plain', 14, '#f0cfc8'); }], dark: [40, 12, (g, w, h) => ground(g, w, h, '#26241f')],
    fan: [170, 120, (g, w, h) => { ground(g, w, h, '#e3d7bd'), (g.fillStyle = '#3b3a35'), g.beginPath(), g.ellipse(w / 2, h, w * 0.46, h * 0.86, 0, Math.PI, 0), g.fill(), (g.strokeStyle = '#8b8470'), (g.lineWidth = 3); for (const a of [0.2, 0.35, 0.5, 0.65, 0.8]) g.beginPath(), g.moveTo(w / 2, h), g.lineTo(w / 2 - w * 0.45 * Math.cos(a * Math.PI), h - h * 0.84 * Math.sin(a * Math.PI)), g.stroke(); }],
    sky: [240, 215, (g, w, h) => { const f = g.createLinearGradient(0, 0, w * 0.6, h); f.addColorStop(0, '#6f9cc8'), f.addColorStop(0.5, '#94b8d8'), f.addColorStop(1, '#4f7aa6'), (g.fillStyle = f), g.fillRect(0, 0, w, h), (g.fillStyle = '#d8e2ea'); for (let x = 0; x <= 5; x++) g.fillRect((x * w) / 5 - 1.5, 0, 3, h); for (let y = 0; y <= 3; y++) g.fillRect(0, (y * h) / 3 - 1.5, w, 3); }],
  },
  glows: [['T', 2.1, 1.5, 3, 1.8, 2, 1.5], ['T', 8, 1.5, 3, 2.8, 2, 1.5], ['T', 15, 1.5, 3, 2.8, 2, 1.5], ['D', 23, 1.5, 3, 2.8, 2, 1.5]],
};

// ---- the orange corner with the pharmacy
const YOLK = 0xf0d7a2, SALMON = 0xd79f8a, LIGHT = 0xe6b9a4, SIGN = 0xe9e4d2, cut = 2.6;
const okRing = [[-7.7, -37.7, 0], [0.2, -30.5, 2], [2.1, -32.7, 0], [8, -25.6, 1], [1.4 + 0.591 * cut, -16.6 - 0.807 * cut, 1], [1.4 - 0.811 * cut, -16.6 - 0.584 * cut, 1], [-14.7, -28.2, 0]], KD = far(okRing, 3), KC = far(okRing, 4), KT = far(okRing, 5), KY = (k) => 8 + 3.5 * k;
const plainW = [['T', 4.4], ['T', 13.8], ['D', 4.4]], lodge = [['T', 0.3, 2.3], ['T', 7.2, 10.6], ['D', 6, 8.3]];
const okra = {
  name: 'tsimiski-dragoumi okra', at: AT, seed: 12176, levels: 5, gf: 8, fh: 3.5, back: 0, first: 9, paint: YOLK, worn: 0.1, ring: okRing, frames: { D: { wall: 3 }, C: { wall: 4 }, T: { wall: 5 } }, storeys: bare(okRing, 3, 4, 5),
  plain: [['D', 0, null, -0.8, 8, 0, SALMON], ['C', 0, null, -0.8, 8, 0, SIGN], ['T', 0, null, -0.8, 8, 0, SALMON]],
  panes: [
    ['T', 13, 15.6, 0.5, 3.5, 0.05, BIG, PHARMACY, 2], ['T', 16.1, KT - 0.1, 0.8, 3.5, 0.05, BIG, PHARMACY, 1], ['C', 0.7, KC - 0.7, 0.7, 3.5, 0.05, BIG, PHARMACY, 1], ['D', 0.5, 2.9, 0.7, 3.5, 0.05, BIG, PHARMACY, 1], ['D', 3.6, 5.6, 0.4, 3.5, 0.05, BIG, PHARMACY, 1], ['D', 6.2, 8, 0.4, 3.5, 0.05, BIG, SMALL, 1],
    ...[['T', 0.5, 2.1], ['T', 3.4, 5.4], ['T', 7.3, 10.5], ['T', 12.8, 14.8], ['C', 0.7, KC - 0.7], ['D', 1, 2.8], ['D', 3.5, 5.3], ['D', 6.2, 8.1]].map(([f, a, z]) => [f, a, z, 6.1, 7.5, 0.05, BIG, OFFICE, 2, 0]),
    ...up(4, (k) => [...plainW.map(([f, u]) => [f, u - 0.6, u + 0.6, KY(k) + (k === 3 ? 0.8 : 0.35), KY(k) + 2.5, 0.05, BIG, OFFICE, 2, k + 1]), ...lodge.flatMap(([f, a, z]) => { const m = (a + z) / 2, w = z - a > 3 ? 1.2 : 0.75; return [[f, m - w, m + w, KY(k) + (k === 3 ? 0.8 : 0.1), KY(k) + 2.5, 0.05, BIG, OFFICE, z - a > 3 ? 4 : 2, k + 1]]; }), ['C', 0.75, KC - 0.75, KY(k) + (k === 3 ? 0.8 : 0.1), KY(k) + 2.5, 0.05, BIG, OFFICE, 3, k + 1]]),
  ],
  rounds: [...up(3, (k) => [['C', KC / 2, -1.2, 2.55, KY(k) - 0.25, KY(k) + 0.05, SALMON, -62, 62]]), ['C', KC / 2, -1.2, 2.6, 21.5, 22.3, SALMON, -65, 65], ['C', KC / 2, -1.5, 4.55, 4.85, 5, 0x45484a, -58, 58, null], ['C', KC / 2, -1.5, 4.6, 4.7, 5.15, IRON, -58, 58, null]],
  boxes: [
    ...[['T', KT], ['D', KD]].flatMap(([f, l]) => [[f, 0, l, 7.6, 8, 0, 0.35, SALMON], [f, 0, l, 18, 18.4, 0, 0.3, SALMON], [f, 0, l, 21.5, 22.3, 0, 0.75, SALMON], ...canopy(f, 0, l, 4.7, 2.3)]),
    ...[['T', 2.5, 0.5], ['T', 6.4, 0.6], ['T', 10.9, 0.6], ['T', 16.1, 0.9], ['D', 0, 0.7], ['D', 3, 0.5], ['D', 5.7, 0.5], ['D', KD - 0.5, 0.5]].map(([f, u, w]) => [f, u, u + w, 8, 21.5, 0, 0.14, SALMON]),
    ...up(3, (k) => [...lodge.map(([f, a, z]) => [f, a, z, KY(k) - 0.2, KY(k) + 0.05, 0, 1, SALMON]), ...plainW.map(([f, u]) => [f, u - 0.8, u + 0.8, KY(k) + 2.55, KY(k) + 2.8, 0, 0.12, LIGHT])]),
    ...up(4, (k) => [...plainW, ['T', 8.9], ['D', 7.15]].flatMap(([f, u], n) => { const w = n === 3 ? 1.2 : n === 4 ? 0.75 : 0.6; return [[f, u - w - 0.5, u - w - 0.03, KY(k) + 0.4, KY(k) + 2.45, 0, 0.07, 0x4b5550], [f, u + w + 0.03, u + w + 0.5, KY(k) + 0.4, KY(k) + 2.45, 0, 0.07, 0x4b5550]]; })),
    // boards of the pharmacy, the steps, the passage
    ['T', 12.9, 15.7, 3.6, 4.6, 0, 0.12, SIGN], ['T', 16, KT, -0.8, 4.6, 0, 0.03, SIGN], ['T', 16, KT, 3.6, 4.6, 0, 0.12, SIGN], ['D', 0, 8.3, 3.6, 4.6, 0, 0.12, SIGN], ['T', 12.9, 15.7, -0.4, 0.18, 0, 0.7, 0xcfcbc0], ['T', 12.9, 15.7, 0.18, 0.4, 0, 0.35, 0xcfcbc0], ['T', 2.5, 5.7, 3.6, 4.6, 0, 0.12, SIGN], ['T', 7, 11.8, 4, 4.6, 0, 0.12, SIGN],
    ['T', 1.6, 2.4, -0.4, 0.9, 0, 0.1, 0xd9d4c8], ['T', 5.8, 6.8, -0.4, 0.9, 0, 0.1, 0xd9d4c8], ['D', 0.5, 2.9, 3.35, 3.6, 0, 0.1, 0xb8382f], ['D', 0.4, 0.55, 0.7, 3.5, 0, 0.1, 0xb8382f], ['D', 2.85, 3, 0.7, 3.5, 0, 0.1, 0xb8382f],
  ],
  rails: up(3, (k) => [...lodge.map(([f, a, z]) => [f, a + 0.05, z - 0.05, KY(k) + 0.05, 0.95, 0.94, 'ornate', 0x5a6560]), ['C', 0.3, KC - 0.3, KY(k) + 0.05, 0.95, 0.75, 'ornate', 0x5a6560]]),
  boards: [
    ['T', 13, 15.6, 3.66, 4.54, 0.14, 'pharm', 0.6], ['T', 16.1, KT - 0.05, 3.66, 4.54, 0.14, 'apo', 0.6], ['D', 0.3, 3.1, 3.66, 4.54, 0.14, 'phar', 0.6], ['C', 1, KC - 1, 3.6, 4.6, 0.06, 'snake', 0.4], ['T', 0.1, 1.5, 0.1, 3.5, 0.06, 'scales'], ['T', 2.6, 5.7, 0.1, 3.5, 0.06, 'dragon'], ['T', 2.7, 5.5, 3.7, 4.5, 0.14, 'house', 0.2], ['T', 7.1, 11.7, 0, 3.95, 0.06, 'way', 0.12],
    ...lacing('T', 0, KT, 4.7, 2.3), ...lacing('D', 0, KD, 4.7, 2.3),
  ],
  pictures: {
    lace, pharm: plate(300, 100, '#e9e4d2', [['ΦΑΡΜΑΚΕΙΟ', 0.5, 'wide', 44, '#2c6a40']]), apo: plate(170, 100, '#e9e4d2', [['Apotheke', 0.5, 'wide', 34, '#2c6a40']]), phar: plate(300, 95, '#e9e4d2', [['Pharmacy', 0.52, 'wide', 46, '#6f9a72']]),
    snake: [150, 90, (g, w, h) => { ground(g, w, h, '#e9e4d2'), (g.strokeStyle = '#2f3f34'), (g.lineWidth = 6), g.beginPath(), g.moveTo(w * 0.62, h * 0.14), g.quadraticCurveTo(w * 0.36, h * 0.1, w * 0.4, h * 0.32), g.quadraticCurveTo(w * 0.62, h * 0.42, w * 0.58, h * 0.6), g.quadraticCurveTo(w * 0.5, h * 0.74, w * 0.38, h * 0.66), g.moveTo(w * 0.36, h * 0.86), g.lineTo(w * 0.64, h * 0.86), g.stroke(); }],
    house: [260, 75, (g, w, h) => { ground(g, w, h, '#e9e4d2'), (g.strokeStyle = '#b23a2c'), (g.lineWidth = 6), g.beginPath(), g.moveTo(w * 0.14, h * 0.86), g.lineTo(w * 0.14, h * 0.42), g.lineTo(w * 0.24, h * 0.16), g.lineTo(w * 0.34, h * 0.42), g.lineTo(w * 0.34, h * 0.86), g.stroke(), (g.fillStyle = '#b23a2c'); for (const [x, k] of [[0.42, 0.06], [0.51, 0.05], [0.59, 0.07], [0.69, 0.05], [0.77, 0.06]]) g.fillRect(w * x, h * 0.45, w * k, h * 0.36); }],
    scales: [120, 260, (g, w, h) => { ground(g, w, h, '#33648a'), (g.strokeStyle = '#1f3f5c'), (g.lineWidth = 7), g.beginPath(), g.moveTo(0, h * 0.7), g.quadraticCurveTo(w * 0.8, h * 0.5, w * 0.4, h * 0.25), g.stroke(), (g.fillStyle = '#7fa04a'), g.beginPath(), g.ellipse(w * 0.4, h * 0.4, 34, 16, 0.5, 0, 7), g.fill(), (g.fillStyle = 'rgba(0,0,0,.18)'); for (let y = 0; y < h; y += 9) g.fillRect(0, y, w, 2); }],
    dragon: [280, 300, (g, w, h) => {
      ground(g, w, h, '#2f6d94'), (g.fillStyle = '#4b8bb0'); for (const [x, y] of [[0.15, 0.2], [0.75, 0.16], [0.85, 0.7], [0.2, 0.75]]) g.beginPath(), g.arc(w * x, h * y, 34, 0, 7), g.fill();
      const body = (col, wide) => { (g.strokeStyle = col), (g.lineWidth = wide), (g.lineCap = 'round'), g.beginPath(), g.moveTo(w * 0.82, h * 0.86), g.bezierCurveTo(w * 0.3, h * 1.02, w * 0.18, h * 0.62, w * 0.52, h * 0.56), g.bezierCurveTo(w * 0.88, h * 0.5, w * 0.78, h * 0.28, w * 0.5, h * 0.26), g.stroke(); };
      body('#1f3a26', 50), body('#4f8a45', 38), body('#a9b65a', 11), (g.fillStyle = '#4f8a45'), g.beginPath(), g.moveTo(w * 0.56, h * 0.18), g.lineTo(w * 0.3, h * 0.2), g.lineTo(w * 0.2, h * 0.3), g.lineTo(w * 0.36, h * 0.31), g.lineTo(w * 0.28, h * 0.38), g.lineTo(w * 0.56, h * 0.35), g.fill(), (g.fillStyle = '#e8d35a'), g.beginPath(), g.arc(w * 0.42, h * 0.235, 5, 0, 7), g.fill(), (g.fillStyle = 'rgba(0,0,0,.16)'); for (let y = 0; y < h; y += 9) g.fillRect(0, y, w, 2);
    }],
    way: [230, 200, (g, w, h) => { ground(g, w, h, '#3b3a34'), (g.fillStyle = '#23423a'), g.fillRect(0, 0, w, h * 0.16), (g.fillStyle = '#1b1a17'), g.fillRect(w * 0.3, h * 0.26, w * 0.4, h * 0.6), (g.fillStyle = '#6b675b'), g.beginPath(), g.moveTo(0, h), g.lineTo(w * 0.3, h * 0.86), g.lineTo(w * 0.7, h * 0.86), g.lineTo(w, h), g.fill(), (g.fillStyle = '#ffe9b8'), g.fillRect(w * 0.47, h * 0.3, 12, 4); }],
  },
  street: [['clear', 'T', 14, 4.6, 1.5, 'tree']], glows: [['T', 14.3, 1.5, 3, 2, 2, 1.7], ['D', 2, 1.5, 3, 2, 2, 1.5]],
};
// the green cross hangs across the pavement
okra.frames.X = { wall: 3, from: [3.25, 0.2], to: [3.25, 1.05] }, okra.frames.Y = { wall: 3, from: [3.2, 1.05], to: [3.2, 0.2] };
okra.pictures.cross = [100, 100, (g, w, h) => { ground(g, w, h, '#1c211d'), (g.fillStyle = '#2fd06a'), g.fillRect(34, 6, 32, 88), g.fillRect(6, 34, 88, 32), (g.fillStyle = '#0f5a2c'), g.fillRect(42, 14, 16, 72), g.fillRect(14, 42, 72, 16); }];
okra.boards.push(['X', 0, 0.85, 3.4, 4.25, 0.02, 'cross', 1.1], ['Y', 0, 0.85, 3.4, 4.25, 0.02, 'cross', 1.1]);

// ---- the white house with the red fields behind it, on Δραγούμη
const CHALK = 0xe9e7e2, ROSE = 0xd79488, SLATE = 0xa9b6c4, whRing = [[13.7, -44.9, 1], [18.3, -39.8, 1], [8, -25.6, 0], [2.1, -32.7, 0]], WD = far(whRing, 1), WE = far(whRing, 0), WU = [['D', 1.6], ['D', 5.1], ['D', 8.7], ['D', 12.3], ['D', 15.9], ['E', 1.8], ['E', 5]];
const chalk = {
  name: 'tsimiski-dragoumi chalk', at: AT, seed: 12178, levels: 3, gf: 6.4, fh: 4.7, back: 0, first: 9, paint: CHALK, ring: whRing, frames: { E: { wall: 0 }, D: { wall: 1 } }, storeys: bare(whRing, 0, 1), plain: [['D', 0, null, -0.8, 6.4, 0, CHALK], ['E', 0, null, -0.8, 6.4, 0, CHALK]],
  panes: WU.flatMap(([f, u], k) => [k === 2 ? [f, u - 0.8, u + 0.8, 0, 3.2, 0.05, DOOR] : [f, u - 1, u + 1, 1.5, 4.9, 0.05, BIG, SMALL, 2], [f, u - 0.6, u + 0.6, 6.9, 9.7, 0.14, BIG, OFFICE, 2, 1], [f, u - 0.6, u + 0.6, 11.6, 14, 0.14, BIG, OFFICE, 2, 2]]),
  boxes: [
    ...[['D', WD], ['E', WE]].flatMap(([f, l]) => [[f, 0, l, -0.8, 1.3, 0, 0.12, SLATE], [f, 0, l, 5.7, 6.4, 0, 0.5, CHALK], [f, 0, l, 10.6, 10.9, 0, 0.3, CHALK], [f, 0, l, 14.8, 15.3, 0, 0.7, CHALK], [f, 0, l, 15.3, 16.3, -0.3, 0.15, CHALK]]), ['D', WD / 2 - 1.6, WD / 2 + 1.6, 16.3, 17.2, -0.3, 0.2, CHALK], ['D', WD / 2 - 0.8, WD / 2 + 0.8, 17.2, 17.9, -0.3, 0.2, CHALK],
    ['D', 3.4, 14, 6.4, 14.8, 0, 0.04, ROSE], ...WU.flatMap(([f, u]) => [[f, u - 0.95, u + 0.95, 6.5, 10.1, 0, 0.1, CHALK], [f, u - 0.95, u + 0.95, 11.2, 14.4, 0, 0.1, CHALK], [f, u - 1.05, u + 1.05, 10.1, 10.35, 0, 0.3, CHALK]]), ...[3.2, 6.9, 10.5, 13.9].map((u) => ['D', u, u + 0.4, 6.4, 14.8, 0, 0.16, CHALK]), ['D', 3.6, 13.9, 6.4, 7.25, 0.7, 0.85, ROSE], ['D', 3.4, 14.1, 6.2, 6.42, 0, 0.95, CHALK],
  ],
  rails: [['D', 0.5, 2.7, 11.1, 0.95, 0.5, 'ornate', 0x8d8a84], ['D', 14.8, 17, 11.1, 0.95, 0.5, 'ornate', 0x8d8a84]], pictures: {}, boards: [], glows: [['D', 5, 1.3, 3, 2, 2, 1]],
};

// ---- the bank of concrete, and its neighbour with the white columns
const CONC = 0xd6d2c6, GREY = 0x7d7f7e, GRAN = 0xb9b7ae, piRing = [[15.9, 21.7, 0], [6.3, 34.6, 2], [3.5, 32.5, 2], [-0.9, 38.4, 0], [-10.8, 31.2, 1], [2.8, 12.4, 1]], ID = far(piRing, 4), IT = far(piRing, 5), IY = (k) => 9 + 2.9 * k;
const strip = (...t) => [330, 145, (g, w, h) => { ground(g, w, h, '#d3cfc3'), (g.fillStyle = '#bab6aa'), g.fillRect(0, h * 0.74, w, 4), g.fillRect(0, h * 0.96, w, 6); t.forEach((q, k) => { const x = 6 + k * 81, f = g.createLinearGradient(x, 0, x + 50, 90); f.addColorStop(0, `rgb(${120 * q},${152 * q},${178 * q})`), f.addColorStop(1, `rgb(${74 * q},${96 * q},${116 * q})`), (g.fillStyle = f), g.fillRect(x, 12, 75, h * 0.6), (g.fillStyle = '#e6e3da'), g.fillRect(x + 36, 12, 4, h * 0.6); }); }];
const bank = [240, 175, (g, w, h) => { const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#55585a'), f.addColorStop(0.5, '#a5a8a6'), f.addColorStop(1, '#6b6e6d'), (g.fillStyle = f), g.fillRect(0, 0, w, h), (g.fillStyle = '#fffaf0'); for (const x of [0.08, 0.4, 0.74]) g.fillRect(w * x, h * 0.1, 40, 5); (g.fillStyle = '#4b4f55'), g.fillRect(w * 0.1, h * 0.58, w * 0.36, h * 0.26), (g.fillStyle = '#f4dc1e'), g.fillRect(w * 0.7, h * 0.2, w * 0.17, h * 0.56), (g.fillStyle = '#23272b'); for (const y of [0.28, 0.33, 0.38]) g.fillRect(w * 0.73, h * y, w * 0.1, 4); for (const x of [0, 0.325, 0.655, 0.985]) g.fillRect(w * x, 0, 4, h); }];
const slash = (g, x, y, s, col) => { (g.fillStyle = col); for (let k = 0; k < 3; k++) g.beginPath(), g.moveTo(x + k * s * 0.42, y + s / 2), g.lineTo(x + k * s * 0.42 + s * 0.3, y - s / 2), g.lineTo(x + k * s * 0.42 + s * 0.52, y - s / 2), g.lineTo(x + k * s * 0.42 + s * 0.22, y + s / 2), g.fill(); };
const piraeus = {
  name: 'tsimiski-dragoumi piraeus', at: AT, seed: 17004, levels: 7, gf: 9, fh: 2.9, back: 0, first: 9, paint: CONC, worn: 0.2, ring: piRing, frames: { D: { wall: 4 }, T: { wall: 5 } }, storeys: bare(piRing, 4, 5), plain: [['D', 0, null, -0.8, 9, 0, GRAN], ['T', 0, null, -0.8, 9, 0, GRAN]],
  panes: [
    ['T', 1.2, 2.6, 0, 3.6, 0.05, DOOR], ...[['T', 1.2, 7.4], ['T', 8.6, 14.8], ['D', 1.6, 8.2], ['D', 9.4, 15.6], ['D', 16.6, 22.4]].map(([f, a, z]) => [f, a, z, 7, 8.1, 0.05, BIG, OFFICE, 5, 0]),
    ...[[1, 0, 'T'], [6, 1, 'T'], [3, 3, 'T'], [2, 2, 'D'], [9, 0, 'D'], [7, 4, 'D']].map(([n, k, f]) => { const w = (f === 'T' ? IT / 16 : ID / 24); return [f, w * 2 * n + 0.15, w * 2 * n + 0.9, IY(k) + 0.95, IY(k) + 2.65, 0.1, BIG, OFFICE, 1, k + 1]; }),
  ],
  boxes: [
    ...[['T', IT], ['D', ID]].flatMap(([f, l]) => [[f, 0, l, 8.1, 9.05, 0, 0.55, GREY], [f, 0, l, 25.7, 26.6, 0, 0.35, CONC], [f, 0, l, 4.55, 5.45, 0, 0.5, 0xe6e4da], ...up(6, (k) => [[f, 0, l, IY(k + 1) - 0.12, IY(k + 1) + 0.1, 0, 0.22, CONC]])]),
    // heavy balconies of concrete over the sign
    ...[['T', 0.9, 7.6], ['T', 8.1, 15.6], ['D', 0.6, 8.4], ['D', 8.9, 16], ['D', 16.5, 22.8]].flatMap(([f, a, z]) => [[f, a, z, 5.7, 6.05, 0, 1.1, 0xcfccc0], [f, a, z, 6.2, 6.85, 0.95, 1.15, 0xc9c5b8]]), ...[['T', 0, 1], ['T', 7.7, 8.3], ['T', IT - 0.9, IT], ['D', 0, 1.2], ['D', 8.4, 9.1], ['D', 15.8, 16.5], ['D', ID - 0.8, ID]].map(([f, a, z]) => [f, a, z, -0.8, 4.6, 0, 0.25, GRAN]), ...[['T', 0, 0.9], ['T', 7.5, 8.3], ['T', IT - 0.9, IT], ['D', 0, 1.2], ['D', 8.3, 9.2], ['D', 15.7, 16.5], ['D', ID - 0.8, ID]].map(([f, a, z]) => [f, a, z, 5.4, 8.2, 0, 0.5, GREY]),
  ],
  boards: [
    ...up(6, (k) => [...up(2, (n) => [['T', (IT / 2) * n, (IT / 2) * (n + 1), IY(k) + 0.1, IY(k + 1) - 0.12, 0.06, k === 5 ? 'loggia' : ['cool', 'grey'][(k + n) % 2]]]), ...up(3, (n) => [['D', (ID / 3) * n, (ID / 3) * (n + 1), IY(k) + 0.1, IY(k + 1) - 0.12, 0.06, k === 5 ? 'loggia' : ['grey', 'cool'][(k + n) % 2]]])]),
    ['T', 8.4, 11.2, 4.6, 5.4, 0.52, 'name', 0.9], ['D', 10.4, 13.2, 4.6, 5.4, 0.52, 'name', 0.9], ...[['T', 3.2, 4.4], ['T', 14, 15.2], ['D', 1.8, 3], ['D', 19, 20.2]].map(([f, a, z]) => [f, a, z, 4.6, 5.4, 0.52, 'mark', 0.7]),
    ['T', 3, 4.4, 0.2, 4.4, 0.06, 'cash', 0.4], ...[['T', 4.6, 7.6], ['T', 8.4, 11.6], ['T', 11.7, 15], ['D', 1.3, 4.8], ['D', 4.9, 8.3], ['D', 9.2, 12.4], ['D', 12.5, 15.7], ['D', 16.6, 19.5], ['D', 19.6, 22.4]].map(([f, a, z]) => [f, a, z, 0.05, 4.45, 0.06, 'bank', 0.4]), ['T', 0.15, 0.85, 1, 3.4, 0.27, 'blue', 0.1],
  ],
  pictures: {
    cool: strip(1, 1.15, 0.9, 1.05), grey: strip(0.85, 0.95, 1.2, 0.9), loggia: [330, 145, (g, w, h) => { ground(g, w, h, '#d3cfc3'), (g.fillStyle = '#4e4f4d'), g.fillRect(6, h * 0.3, w - 12, h * 0.42), (g.fillStyle = '#d3cfc3'); for (let k = 1; k < 4; k++) g.fillRect((k * w) / 4 - 8, h * 0.3, 16, h * 0.42); }], bank,
    name: [330, 94, (g, w, h) => { ground(g, w, h, '#f4dc1e'), slash(g, w * 0.07, h * 0.5, 44, '#23272b'), says(g, 'Piraeus', w * 0.63, h * 0.54, w * 0.62, 'slab', 58, '#23272b', 400); }], mark: [140, 94, (g, w, h) => { ground(g, w, h, '#e6e4da'), (g.fillStyle = '#f4dc1e'), g.beginPath(), g.moveTo(0, h), g.lineTo(w * 0.24, 0), g.lineTo(w, 0), g.lineTo(w * 0.76, h), g.fill(), slash(g, w * 0.32, h * 0.5, 40, '#23272b'); }],
    cash: [120, 340, (g, w, h) => { ground(g, w, h, '#8b8d8b'), (g.fillStyle = '#f4dc1e'), g.fillRect(0, 0, w, h * 0.3), slash(g, 34, h * 0.14, 38, '#23272b'), (g.fillStyle = '#d4d6d6'), g.fillRect(w * 0.16, h * 0.46, w * 0.68, h * 0.26), (g.fillStyle = '#2a4a68'), g.fillRect(w * 0.26, h * 0.49, w * 0.42, h * 0.1); }], blue: [60, 200, (g, w, h) => { ground(g, w, h, '#1f2f5c'), (g.fillStyle = '#4f9aa8'); for (const y of [0.05, 0.29, 0.53, 0.77]) g.fillRect(6, h * y, w - 12, h * 0.18); (g.fillStyle = '#e6ecf0'); for (const y of [0.1, 0.34, 0.58, 0.82]) g.fillRect(12, h * y, w - 28, 5); }],
  },
  street: [['clear', 'T', 11.8, 3.2, 2.5], ['kiosk', 'T', 11.8, 2.2, 2.2]], glows: [['T', 6, 1.4, 3.4, 2.8, 2, 1.2], ['T', 12, 1.4, 3.4, 2.8, 2, 1.2], ['D', 5, 1.4, 3.4, 3, 2, 1.2], ['D', 13, 1.4, 3.4, 3, 2, 1.2]],
};
const BUTTER = 0xf3ead0, SNOW = 0xffffff, RED = 0xd0706c, crRing = [[8.6, 38.2, 2], [13.1, 32.4, 2], [9.8, 29.9, 0], [15.9, 21.7, 1], [27.9, 30.4, 1], [17.1, 44.6, 0]], CT = far(crRing, 3), CS = far(crRing, 4), CY = (k) => 6.2 + 3.55 * k;
const pilasters = [0, 3.95, 7.25, 10.35, CT - 1], CU = [['T', 2.5], ['T', 6.1], ['T', 9.3], ['T', 12.6], ['S', 2.6], ['S', 6.8], ['S', 11], ['S', 15.2]];
const credia = {
  name: 'tsimiski-dragoumi credia', at: AT, seed: 17003, levels: 6, gf: 6.2, fh: 3.55, back: 0, first: 9, paint: BUTTER, ring: crRing, frames: { T: { wall: 3 }, S: { wall: 4 } }, storeys: bare(crRing, 3, 4), plain: [['T', 0, null, -0.8, 6.2, 0, 0xd9d8d2], ['S', 0, null, -0.8, 6.2, 0, 0xe4e2da]],
  panes: [['T', 5.2, 7.1, 0.1, 2.6, 0.05, DOOR], ...CU.flatMap(([f, u]) => up(5, (k) => [[f, u - 0.6, u + 0.6, CY(k) + (k === 0 ? 0.6 : 0.8), CY(k) + (k < 2 ? 2.9 : 2.3), 0.09, BIG, OFFICE, 2, k + 1]])), ...[2.6, 6.8, 11, 15.2].map((u) => ['S', u - 1.2, u + 1.2, 0.5, 3.8, 0.05, BIG, OFFICE, 2])],
  boxes: [
    ...pilasters.flatMap((u) => [['T', u, u + 1, -0.8, 0.5, 0, 0.42, SNOW], ['T', u + 0.08, u + 0.92, 0.5, 4.5, 0, 0.26, SNOW], ...up(4, (k) => [['T', u + 0.16 + 0.2 * k, u + 0.24 + 0.2 * k, 0.7, 4.3, 0.26, 0.32, 0xdedcd4]]), ['T', u, u + 1, 4.5, 4.9, 0, 0.42, SNOW]]),
    ...[['T', CT], ['S', CS]].flatMap(([f, l]) => [[f, 0, l, 4.9, 5.7, 0, 0.35, SNOW], [f, 0, l, 5.7, 6.2, 0, 0.8, SNOW], [f, 0, l, 16.4, 16.85, 0, 0.7, SNOW], [f, 0, l, 23.4, 23.95, 0, 0.55, SNOW]]),
    // the red strips on both sides of the middle windows, over two storeys
    ...[4.75, 6.85, 7.95, 10.05].map((u) => ['T', u, u + 0.6, 6.4, 12.9, 0, 0.16, RED]), ['T', 4.4, 11, 12.9, 13.3, 0, 0.3, SNOW],
    ...CU.flatMap(([f, u]) => up(5, (k) => [[f, u - 0.85, u + 0.85, CY(k) + (k === 0 ? 0.35 : 0.55), CY(k) + (k < 2 ? 3.1 : 2.5), 0, 0.07, SNOW]])), ['T', 1.1, 3.9, -0.4, 0.5, 0, 0.1, SNOW], ['T', 8.3, 10.3, -0.4, 0.5, 0, 0.1, SNOW], ['T', 11.4, 13.8, -0.4, 0.5, 0, 0.1, SNOW],
  ],
  boards: [...[[1.15, 3.9], [5.05, 7.2], [8.3, 10.3], [11.4, 13.8]].map(([a, z]) => ['T', a, z, 2.75, 3.6, 0.1, 'credia', 0.7]), ...[[1.15, 3.9], [5.05, 7.2], [8.3, 10.3], [11.4, 13.8]].map(([a, z]) => ['T', a, z, 3.6, 4.5, 0.06, 'pale']), ['T', 1.15, 3.9, 0.5, 2.75, 0.06, 'lilac', 0.5], ['T', 8.3, 10.3, 0.5, 2.75, 0.06, 'hall', 0.4], ['T', 11.4, 13.8, 0.5, 2.75, 0.06, 'cash', 0.4]],
  pictures: {
    credia: [230, 72, (g, w, h) => { ground(g, w, h, '#eeeeea'), says(g, 'CrediaBank', w * 0.58, h * 0.52, w * 0.72, 'round', 32, '#34343f'), (g.strokeStyle = '#34343f'), (g.lineWidth = 6), g.beginPath(), g.ellipse(w * 0.12, h * 0.5, 9, 13, 0.3, 0.5, 5.6), g.stroke(); }], pale: [60, 30, (g, w, h) => ground(g, w, h, '#a9b4b0')],
    lilac: [250, 205, (g, w, h) => { ground(g, w, h, '#59605f'), (g.fillStyle = '#8d86d6'), g.fillRect(w * 0.24, h * 0.1, w * 0.52, h * 0.8), (g.fillStyle = '#b9b3ec'); for (let y = 0.12; y < 0.9; y += 0.06) g.fillRect(w * 0.24, h * y, w * 0.52, 5); (g.fillStyle = '#f1f0fb'), g.beginPath(), g.arc(w / 2, h * 0.46, 20, 0, 7), g.fill(), (g.strokeStyle = '#34343f'), (g.lineWidth = 5), g.beginPath(), g.ellipse(w / 2, h * 0.46, 7, 10, 0.3, 0.5, 5.6), g.stroke(); }],
    hall: [170, 190, (g, w, h) => { const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#474846'), f.addColorStop(0.6, '#8b8d89'), f.addColorStop(1, '#5d5f5c'), (g.fillStyle = f), g.fillRect(0, 0, w, h), (g.fillStyle = '#fffaf0'), g.fillRect(w * 0.2, h * 0.12, 36, 5), g.fillRect(w * 0.6, h * 0.12, 36, 5), (g.fillStyle = '#c9cac6'), g.fillRect(w * 0.18, h * 0.62, w * 0.26, h * 0.26), g.fillRect(w * 0.56, h * 0.66, w * 0.3, h * 0.2); }],
    cash: [200, 188, (g, w, h) => { ground(g, w, h, '#4d5557'), (g.fillStyle = '#3b3f9a'), g.fillRect(w * 0.14, 0, w * 0.72, h * 0.62), (g.fillStyle = '#c9cdd0'), g.fillRect(w * 0.34, h * 0.42, w * 0.34, h * 0.42), (g.fillStyle = '#5fb4a2'), g.fillRect(w * 0.4, h * 0.47, w * 0.22, h * 0.14); }],
  },
  glows: [['T', 2.5, 1.3, 2.8, 1.7, 2, 1.5], ['T', 9.4, 1.3, 2.8, 1.7, 2, 1.5], ['T', 12.6, 1.3, 2.8, 1.7, 2, 1.5]],
};

export const PORTRAITS = { '20_25': { 27730: orchestra, 12176: okra, 12178: chalk, 17004: piraeus, 17003: credia } };
