// Πατησίων, the red and green louvred block with brick arches (16_22/8471). Measured on Mapillary 1255903853071130, 1792673404722608, 1575177437247961, 890018090208422 and 951699301139711 (December 2025);
// 6434812713246593 (June 2023) still shows the scaffold. The green half goes on in the next house of the map: only its first strip, with the lit entrance, falls on this ring.
import { BIG, OFFICE, ground, plate, says } from './draw.js';

const AT = [-465, -1051];
const GF = 5.6, FH = 2.886, TOP = GF + 7 * FH, JOINT = 18.9;
const dice = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;

/** Long thin bricks, no two neighbours alike: from the road they read as a flicker of browns. */
const bricks = (g, w, h, tones, seed) => {
  const r = dice(seed); ground(g, w, h, '#5f554b');
  for (let y = 0, row = 0; y < h; y += 7, row++) for (let x = -r() * 34; x < w; x += 35) (g.fillStyle = tones[Math.floor(r() * tones.length)]), g.fillRect(x, y, 34, 5.8);
};
const EAST = ['#4c3b2f', '#5a4838', '#675442', '#3e3128', '#524133'], SOUTH = ['#4b4641', '#59534d', '#666059', '#3e3a36', '#524c46'];
const arch = (g, x, a, top, foot) => { g.beginPath(), g.moveTo(x, foot), g.lineTo(x, top + a / 2), g.arc(x + a / 2, top + a / 2, a / 2, Math.PI, 0), g.lineTo(x + a, foot), g.closePath(); };
const bronze = (g, x, a) => { const f = g.createLinearGradient(x, 0, x + a, 0); f.addColorStop(0, '#463620'), f.addColorStop(0.3, '#231a10'), f.addColorStop(1, '#352918'), (g.fillStyle = f); };

/** One bay: the reveal is a metre deep, so the glass sits off centre in it. kind: 'door', 'curtain', 'dark' */
const bay = (wide, a, high, tones, kind, seed) => (g, w, h) => {
  const m = w / wide, x = (w - a * m) / 2, b = a * m, top = h - high * m; bricks(g, w, h, tones, seed);
  arch(g, x, b, top, h), bronze(g, x, b), g.fill();
  const ix = x + b * 0.2, ib = b * 0.74, it = top + m * 0.28; arch(g, ix, ib, it, h - m * 0.08), (g.fillStyle = kind === 'dark' ? '#0d0c0b' : '#0e1010'), g.fill();
  g.save(), arch(g, ix, ib, it, h - m * 0.08), g.clip();
  if (kind === 'curtain') { (g.fillStyle = '#34423b'), g.fillRect(ix + ib * 0.36, 0, ib, h); (g.fillStyle = 'rgba(20,30,26,.35)'); for (let k = 0; k < 9; k++) g.fillRect(ix + ib * (0.38 + 0.07 * k), 0, 3, h); }
  if (kind === 'door') {
    (g.fillStyle = '#3d301c'), g.fillRect(ix, h - m * 2.6, ib, m * 0.1), g.fillRect(ix + ib * 0.3, h - m * 2.6, m * 0.07, m * 2.6), g.fillRect(ix + ib * 0.72, h - m * 2.6, m * 0.07, m * 2.6);
    (g.fillStyle = 'rgba(225,150,70,.75)'), g.fillRect(ix + ib * 0.2, it + m * 0.75, ib * 0.5, m * 0.06);
  }
  g.restore(), arch(g, ix, ib, it, h), (g.strokeStyle = '#5e4a2a'), (g.lineWidth = 2), g.stroke();
};

/** The shop window goes round the corner without a pillar, so each half is open on that side. at: metres of brick beyond it */
const corner = (wide, at, high, tones, left, seed) => (g, w, h) => {
  const m = w / wide, top = h - high * m, R = m * 0.9; bricks(g, w, h, tones, seed);
  if (left) g.save(), g.translate(w, 0), g.scale(-1, 1);
  const open = (x, y, r) => { g.beginPath(), g.moveTo(x, h), g.lineTo(x, y + r), g.arc(x + r, y + r, r, Math.PI, Math.PI * 1.5), g.lineTo(w, y), g.lineTo(w, h), g.closePath(); };
  open(at * m, top, R), bronze(g, at * m, w - at * m), g.fill();
  open((at + 0.65) * m, top + m * 0.3, R * 0.8), (g.fillStyle = '#15120f'), g.fill(), g.save(), g.clip();
  (g.fillStyle = '#211c16'), g.fillRect(0, h - m * 1, w, m);
  (g.strokeStyle = '#f0a552'), (g.lineWidth = m * 0.06); for (const k of [0.7, 1.15]) g.beginPath(), g.moveTo((at + 0.9) * m, top + m * (k + 0.35)), g.lineTo(w, top + m * k), g.stroke();
  (g.fillStyle = 'rgba(200,215,215,.12)'), g.fillRect(w * 0.55, top, m * 0.3, h), g.fillRect(w * 0.72, top, m * 0.12, h), g.restore();
  open((at + 0.65) * m, top + m * 0.3, R * 0.8), (g.strokeStyle = '#5e4a2a'), (g.lineWidth = 2), g.stroke();
  (g.fillStyle = '#141312'), g.fillRect(w - m * 0.09, top, m * 0.09, h); if (left) g.restore();
};

const RED = 0x9c4a35, RIB = 0xa9583f, SLAT = 0x7a3626, OLIVE = 0x45432f, SAGE = 0x5c6f60, MOSS = 0x33423a;
const floors = [0, 1, 2, 3, 4, 5, 6].map((k) => GF + FH * k);
const ribs = (f, a, z, n, col) => Array.from({ length: n + 1 }, (_, k) => a + ((z - a - 0.07) * k) / n).map((u) => [f, u, u + 0.07, GF, TOP, 0, 0.42, col]);
const bands = (f, a, z, col, slat) => floors.flatMap((y) => [[f, a, z, y - 0.02, y + 0.1, 0, 0.36, col], ...[2.05, 2.3, 2.55].map((s) => [f, a, z, y + s, y + s + 0.09, 0.12, 0.34, slat])]);

const zara = {
  name: 'patision-h23 louvres', at: AT, seed: 8471, levels: 8, gf: GF, fh: FH, back: 0, first: 1, paint: RED, slab: [0.2, RIB],
  ring: [[-17.9, -14.7, 0], [1.8, -11, 1], [-2.1, 10, 2], [-21.8, 6.4, 0]],
  frames: { E: { wall: 1 }, S: { wall: 2 } },
  storeys: { 1: [[JOINT, 'blind'], [21.42, 'blind', { tint: OLIVE }]], 2: [[20.07, 'blind']] },
  plain: [['E', 0, null, -0.8, GF, 0, 0x524133], ['S', 0, null, -0.8, GF, 0, 0x524c46]],
  panes: floors.flatMap((y, k) => [
    ...[[1.3, 3.6, 3], [7.8, 11.1, 4], [13.8, 17.4, 4], [19.1, 21.3, 3]].map(([a, z, n]) => ['E', a, z, y + 0.12, y + 1.95, 0.04, BIG, OFFICE, n, k + 1]),
    ['S', 11.9, 12.3, y + 0.12, y + 1.95, 0.04, BIG, OFFICE, 1, k + 1],
  ]),
  boxes: [
    ...ribs('E', 0, JOINT, 28, RIB), ...ribs('E', JOINT + 0.06, 21.42, 4, SAGE), ...ribs('S', 0, 20.07, 29, RIB),
    ...bands('E', 0, JOINT, RIB, SLAT), ...bands('E', JOINT + 0.06, 21.42, SAGE, MOSS), ...bands('S', 0, 20.07, RIB, SLAT),
    ['E', 0, JOINT, GF - 0.22, GF - 0.03, 0, 0.46, RIB], ['E', JOINT + 0.06, 21.42, GF - 0.22, GF - 0.03, 0, 0.46, SAGE], ['S', 0, 20.07, GF - 0.22, GF - 0.03, 0, 0.46, RIB],
    ['E', JOINT - 0.03, JOINT + 0.03, -0.4, GF - 0.22, 0, 0.08, 0x1d1a18], ['E', 11.55, 11.95, 3.1, 3.5, 0, 0.3, 0x141312],
  ],
  boards: [
    ['E', 0, 4.6, 0, GF - 0.2, 0.06, 'patision-h23 east', 0.12],
    ...['door', 'door', 'curtain', 'curtain'].map((name, k) => ['E', 4.6 + 3.575 * k, 4.6 + 3.575 * (k + 1), 0, GF - 0.2, 0.06, `patision-h23 ${name}`, name === 'door' ? 0.08 : 0]),
    ['E', JOINT + 0.04, 21.42, 0, GF - 0.2, 0.06, 'patision-h23 entrance'], ['E', 19.6, 20.75, 2.75, 3.25, 0.12, 'patision-h23 zara', 1], ['E', 11.57, 11.93, 3.2, 3.4, 0.32, 'patision-h23 zara', 0.6],
    ...[0, 1, 2, 3].map((k) => ['S', 3.9 * k, 3.9 * (k + 1), 0, GF - 0.2, 0.06, 'patision-h23 south']), ['S', 15.6, 20.07, 0, GF - 0.2, 0.06, 'patision-h23 show', 0.12],
  ],
  pictures: {
    'patision-h23 east': [414, 486, corner(4.6, 0.8, 4.1, EAST, true, 5)], 'patision-h23 show': [402, 486, corner(4.47, 0.6, 4.1, SOUTH, false, 6)],
    'patision-h23 door': [322, 486, bay(3.575, 2.6, 4.1, EAST, 'door', 7)], 'patision-h23 curtain': [322, 486, bay(3.575, 2.4, 4.05, EAST, 'curtain', 8)],
    'patision-h23 entrance': [220, 486, bay(2.48, 1.95, 4, EAST, 'dark', 9)], 'patision-h23 south': [351, 486, bay(3.9, 3, 4.05, SOUTH, 'curtain', 10)],
    'patision-h23 zara': plate(150, 65, '#0d0c0b', [['ZARA', 0.55, 'slab', 58, '#f4f2ee']]),
  },
  glows: [['E', 2, 1.2, 3, 2.8, 2, 1.2], ['S', 18, 1.2, 3, 2.8, 2, 1.2]],
  rails: [['E', 0.4, 16.7, -0.1, 0.95, 7.55, 'bars', 0x23221f]],
  street: [['clear', 'E', 2.4, 7.1, 1.5, 'tree'], ['clear', 'E', 11.9, 7.1, 1.5, 'tree'], ['clear', 'E', 21.4, 7.2, 1.5, 'tree'], ['mulberry', 'E', 5.9, 7, 1.1], ['mulberry', 'E', 11.7, 7, 1.1], ['mulberry', 'E', 21.2, 7, 1.1]],
};

/* The green half, up to Βερανζέρου: it was the big store Μινιόν, and whoever asks for that means this block. No photograph shows the old name on it. */
const LONG = 30.22, NORTH = 20.14, GREEN = ['E', 'N', 'notch', 'turn', 'yard', 'court'], lengths = { E: LONG, N: NORTH, notch: 3.16, turn: 4.79, yard: 6.82, court: 3.26 };
const minion = {
  name: 'patision-h23 minion', at: AT, seed: 8462, levels: 8, gf: GF, fh: FH, back: 0, first: 1, paint: OLIVE, slab: [0.2, SAGE],
  ring: [[-15.7, -44.2, 0], [-17.3, -44.4, 0], [-16.5, -48.4, 1], [3.3, -44.7, 1], [2.7, -41.6, 1], [7.4, -40.7, 1], [1.8, -11, 0], [-17.9, -14.7, 2], [-16.6, -21.4, 2], [-19.8, -22, 0]],
  frames: { E: { wall: 5 }, N: { wall: 2 }, notch: { wall: 3 }, turn: { wall: 4 }, yard: { wall: 7 }, court: { wall: 8 } },
  storeys: { 5: [[LONG, 'blind']], 2: [[NORTH, 'blind']], 3: [[lengths.notch, 'blind']], 4: [[lengths.turn, 'blind']], 7: [[lengths.yard, 'blind']], 8: [[lengths.court, 'blind']] },
  plain: GREEN.map((f) => [f, 0, null, -0.8, GF, 0, 0x524133]),
  panes: floors.flatMap((y, k) => [...[[2.2, 7.4, 5], [10.2, 14, 4], [17.4, 22.6, 5], [25, 28.8, 4]].map(([a, z, n]) => ['E', a, z, y + 0.12, y + 1.95, 0.04, BIG, OFFICE, n, k + 1]), ...[[2, 6, 4], [9, 13, 4], [15, 18, 3]].map(([a, z, n]) => ['N', a, z, y + 0.12, y + 1.95, 0.04, BIG, OFFICE, n, k + 1])]),
  boxes: ['E', 'N', 'notch', 'turn'].flatMap((f) => [...ribs(f, 0, lengths[f], Math.round(lengths[f] / 0.675), SAGE), ...bands(f, 0, lengths[f], SAGE, MOSS), [f, 0, lengths[f], GF - 0.22, GF - 0.03, 0, 0.46, SAGE]]).concat([['E', 26.7, 30.1, 3.2, 3.35, 0, 1.8, 0x1b1a18]]),
  boards: [
    ...Array.from({ length: 8 }, (_, k) => ['E', (LONG / 8) * k, (LONG / 8) * (k + 1), 0, GF - 0.2, 0.06, `patision-h23 ${k % 3 ? 'curtain' : 'door'}`, k % 3 ? 0 : 0.08]), ...Array.from({ length: 5 }, (_, k) => ['N', (NORTH / 5) * k, (NORTH / 5) * (k + 1), 0, GF - 0.2, 0.06, 'patision-h23 curtain']),
    ['E', 24, 25.15, 4.35, 4.85, 0.12, 'patision-h23 zara', 1],
  ],
  pictures: Object.fromEntries(['door', 'curtain', 'zara'].map((k) => [`patision-h23 ${k}`, zara.pictures[`patision-h23 ${k}`]])),
  glows: [['E', 8, 1.2, 3, 2.8, 2, 1.2], ['E', 21, 1.2, 3, 2.8, 2, 1.2]],
};

export const PORTRAITS = { '16_22': { 8471: zara, 8462: minion } };
