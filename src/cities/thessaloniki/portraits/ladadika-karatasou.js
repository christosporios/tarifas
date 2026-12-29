// The way into Λαδάδικα, Σαλαμίνος and Καρατάσου, measured on panoramas of Saturday 8 August 2026 (mapillary 2172511263308310, 1408541261126862, 1425536419772379, 1809759437106788, 1516920919761762, 899736576092083, 4600462190238775).
import { BIG, CAFE, DOOR, OFFICE, SMALL, ground, plate, says } from './draw.js';

const AT = [-431, -356], up = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat();

// ---- the hotel with the arcade
const CREAM = 0xecd2a4, WHITE = 0xe9e7de, TRIM = 0xf3f1ea, IRON = 0x3a3b3c, G = 5.3, FH = 3.1, DEEP = 3.4;
/** Piers with a band over them. The round heads of the arches are pictures: made of steps they looked like stairs from the cab, and what is behind them lies in deep shade anyhow. `us`: the middles of the piers, `half`: half the width of one. */
const arches = (f, us, half, spring, top, back) => [...us.flatMap((u, i) => { const a = u - (i ? half : 0), z = u + (i < us.length - 1 ? half : 0); return [[f, a, z, -0.6, spring, back, 0, CREAM], [f, a - (i ? 0.09 : 0), z + (i < us.length - 1 ? 0.09 : 0), spring - 0.22, spring, back, 0.09, TRIM]]; }), [f, us[0], us.at(-1), spring, top, back, 0.02, CREAM]];
/** The head of an arch, from the middle of one pier to that of the next: all in metres. */
const head = (wide, high, half) => [Math.round(wide * 110), Math.round(high * 110), (g, w, h) => {
  const m = w / wide, r = (wide / 2 - half) * m; ground(g, w, h, '#ecd2a4'), (g.strokeStyle = '#d0b78c'), (g.lineWidth = 2);
  for (let y = 0.3; y < high; y += 0.42) g.beginPath(), g.moveTo(0, y * m), g.lineTo(w, y * m), g.stroke();
  (g.fillStyle = '#f3f1ea'), g.beginPath(), g.arc(w / 2, h, r + 0.24 * m, Math.PI, 0), g.fill(), g.fillRect(w / 2 - 0.16 * m, h - r - 0.42 * m, 0.32 * m, 0.4 * m);
  const f = g.createLinearGradient(0, h - r, 0, h); f.addColorStop(0, '#3f3a33'), f.addColorStop(1, '#7d7362'), (g.fillStyle = f), g.beginPath(), g.arc(w / 2, h, r, Math.PI, 0), g.fill();
  (g.fillStyle = '#1d1c1b'), g.fillRect(w / 2 - 1.5, h - r, 3, r * 0.5), g.fillRect(w / 2 - 10, h - r * 0.56, 20, 5), (g.fillStyle = '#ffdf9c'), g.fillRect(w / 2 - 8, h - r * 0.52, 16, 24), (g.fillStyle = '#1d1c1b'), g.fillRect(w / 2 - 1.5, h - r * 0.52, 3, 24), g.fillRect(w / 2 - 7, h - r * 0.52 + 24, 14, 4);
}];
const PIERS = Array.from({ length: 12 }, (_, k) => 0.45 + (30.2 / 11) * k), EU = [1.9, 4.4, 8.3, 10.9, 20.3, 22.9, 26.8, 29.3], SU = [1.5, 10.2, 12.4, 15.4], LOG = [['E', 12.9, 18.3], ['S', 3.2, 8.4]], TOP = G + 6 * FH;
const windows = [...EU.map((u) => ['E', u]), ...SU.map((u) => ['S', u])];
const pediment = (f, a, z) => up(6, (k) => [[f, a - 0.4 + ((z - a) / 2 + 0.4) * (k / 6.5), z + 0.4 - ((z - a) / 2 + 0.4) * (k / 6.5), TOP + 0.6 + 0.27 * k, TOP + 0.9 + 0.27 * k, -0.6, 0.75 - 0.03 * k, k % 5 ? WHITE : TRIM]]);
const hotel = {
  name: 'ladadika-karatasou hotel', at: AT, seed: 19118, levels: 7, gf: G, fh: FH, back: 0, first: 9, paint: WHITE,
  ring: [[6.8, -51.8, 0], [17.8, -41.7, 1], [-3.95, -19.46, 1], [-14.1, -29.2, 2]], frames: { I: { wall: 1 }, E: { wall: 1, from: [0, DEEP], to: [31.1, DEEP] }, S: { wall: 2 } }, storeys: { 1: [[31.2, 'blind']], 2: [[14.1, 'blind']] },
  plain: [['I', 0, null, -0.8, G, 0.02, 0xe6dcc4], ['S', 0, 14.05, -0.8, G, 0.02, CREAM], ['E', 0, 31.1, G, G + FH, 0.02, CREAM], ['E', 0, 31.1, G + FH, TOP, 0.02, WHITE], ['S', 0, 17.45, G, G + FH, 0.02, CREAM], ['S', 0, 17.45, G + FH, TOP, 0.02, WHITE]],
  panes: [
    ...up(11, (k) => { const u = (PIERS[k] + PIERS[k + 1]) / 2; return k === 5 ? [['I', u - 1, u + 1, 0, 2.7, 0.06, BIG, CAFE, 1]] : [['I', u - 0.7, u + 0.7, 0.7, 2.5, 0.06, BIG, CAFE, 1], ['I', u - 0.7, u + 0.7, 3.1, 4.4, 0.06, BIG, CAFE, 1]]; }),
    ['S', 1, 2.6, 0.1, 3, 0.06, BIG, CAFE, 1], ['S', 3.3, 7.3, 0.1, 2.7, 0.06, BIG, CAFE, 3], ['S', 3.3, 7.3, 3.3, 4.8, 0.06, BIG, CAFE, 3], ['S', 9, 10.5, 0.8, 2.2, 0.06, BIG, CAFE, 1], ['S', 9, 10.5, 3, 4.5, 0.06, BIG, CAFE, 1], ['S', 11.3, 12.8, 3, 4.5, 0.06, BIG, CAFE, 1],
    ...windows.flatMap(([f, u]) => up(6, (k) => [[f, u - 0.55, u + 0.55, G + FH * k + 0.1, G + FH * k + 2.25, 0.09, BIG, OFFICE, 1, k + 1]])),
    ...LOG.flatMap(([f, a, z]) => up(6, (k) => [[f, a + 0.5, z - 0.5, G + FH * k + 0.1, G + FH * k + 2.4, 0.06, BIG, OFFICE, 3, k + 1]])),
  ],
  boxes: [
    ['E', 0, 31.1, G, TOP, -DEEP + 0.02, 0, WHITE], ...arches('E', PIERS, 0.4, 3.7, G, -0.6), ...arches('S', [14.0, 17.45], 0.45, 3.4, G, -0.6),
    // the two arches of the side front have glass in them
    ...[8.75, 11.05].flatMap((u) => [['S', u, u + 2, 4.5, 4.7, 0, 0.12, TRIM], ['S', u, u + 0.25, -0.4, 4.5, 0, 0.12, TRIM], ['S', u + 1.75, u + 2, -0.4, 4.5, 0, 0.12, TRIM], ['S', u + 0.25, u + 0.7, 4.15, 4.5, 0, 0.11, TRIM], ['S', u + 1.3, u + 1.75, 4.15, 4.5, 0, 0.11, TRIM]]),
    // joints of the stone in the storey over the arcade, and the bands
    ...up(5, (k) => [['E', 0, 31.1, G + 0.5 + 0.52 * k, G + 0.54 + 0.52 * k, 0, 0.045, 0xd0b78c], ['S', 0, 17.45, G + 0.5 + 0.52 * k, G + 0.54 + 0.52 * k, 0, 0.045, 0xd0b78c]]),
    ...[['E', 31.1], ['S', 17.45]].flatMap(([f, w]) => [[f, 0, w, G + FH - 0.2, G + FH + 0.02, 0, 0.3, 0xdcb98a], [f, 0, w, TOP - FH - 0.15, TOP - FH + 0.1, 0, 0.4, TRIM], [f, -0.1, w + 0.1, TOP + 0.3, TOP + 0.75, -1, 0.7, TRIM], [f, 0, w, TOP - 0.35, TOP + 0.3, 0, 0.45, 0x2f3033]]),
    ...windows.flatMap(([f, u]) => up(5, (k) => [[f, u - 0.75, u + 0.75, G + FH * k + 0.02, G + FH * k + 2.45, 0.02, 0.07, TRIM]])),
    ...windows.flatMap(([f, u]) => up(4, (k) => [[f, u - 0.85, u + 0.85, G + FH * (k + 1) - 0.14, G + FH * (k + 1) + 0.04, 0, 0.75, TRIM]])),
    ...[['E', 0.9, 5.4], ['E', 7.3, 11.9], ['E', 19.3, 23.9], ['E', 25.8, 30.3], ['S', 0.6, 2.4], ['S', 9.2, 13.4], ['S', 14.4, 16.4]].map(([f, a, z]) => [f, a, z, G - 0.1, G + 0.08, 0, 0.85, TRIM]),
    // the open storeys in the middle, with four white pillars from bottom to top
    ...LOG.flatMap(([f, a, z]) => [[f, a, z, G, TOP + 0.3, 0, 0.05, 0xb9b4a6], ...up(4, (k) => { const u = a + ((z - a - 0.4) * k) / 3; return [[f, u, u + 0.4, G + FH, TOP + 0.7, 0, 0.95, TRIM]]; }), ...up(6, (k) => [[f, a, z, G + FH * k - 0.12, G + FH * k + 0.06, 0, k ? 0.8 : 1.05, TRIM]])]), ...pediment('E', 12.9, 18.3),
    // the pergola on the roof
    ...up(7, (k) => [['E', 1 + 4.7 * k, 1.1 + 4.7 * k, TOP + 0.7, TOP + 2.6, -0.6, -0.5, IRON]]), ...up(4, (k) => [['S', 1 + 4.7 * k, 1.1 + 4.7 * k, TOP + 0.7, TOP + 2.6, -0.6, -0.5, IRON]]), ['E', 0.5, 12, TOP + 2.5, TOP + 2.58, -0.6, -0.52, IRON], ['E', 19.5, 30.5, TOP + 2.5, TOP + 2.58, -0.6, -0.52, IRON], ['S', 0.5, 16, TOP + 2.5, TOP + 2.58, -0.6, -0.52, IRON],
    ['S', -1, 8.4, 3.35, 3.6, 0.1, 4.6, 0x2b2c2d], ['S', 0, 0.12, -0.3, 3.4, 4.2, 4.32, 0x2b2c2d], ['S', 7.7, 7.82, -0.3, 3.4, 4.2, 4.32, 0x2b2c2d], ['S', 0.2, 8, -0.4, 0.15, 0, 1.6, 0xd9d6cc], ['S', 2.7, 3.2, -0.4, 3.3, 0, 0.2, TRIM], ['S', 7.4, 7.9, -0.4, 3.3, 0, 0.2, TRIM],
    ['S', 11.6, 17.2, -0.4, 0.55, 2.2, 3.4, 0xe8e6df],
    ...up(6, (k) => [['E', PIERS[k + 4] + 0.4, PIERS[k + 5] - 0.4, 0.75, 0.82, -0.3, -0.22, 0x8f9496]]),
  ],
  rails: [
    ...windows.flatMap(([f, u]) => up(4, (k) => [[f, u - 0.83, u + 0.83, G + FH * (k + 1) + 0.04, 0.95, 0.73, 'ornate', IRON]])),
    ...[['E', 0.9, 5.4], ['E', 7.3, 11.9], ['E', 19.3, 23.9], ['E', 25.8, 30.3], ['S', 0.6, 2.4], ['S', 9.2, 13.4], ['S', 14.4, 16.4]].map(([f, a, z]) => [f, a, z, G + 0.08, 0.95, 0.83, 'ornate', IRON]),
    ...[['E', 0, 12.9], ['E', 18.3, 31.1], ['S', 0, 3.2], ['S', 8.4, 17.45]].map(([f, a, z]) => [f, a, z, TOP - FH + 0.1, 0.95, 0.38, 'ornate', 0x7d7566]), ...LOG.flatMap(([f, a, z]) => up(6, (k) => [[f, a + 0.1, z - 0.1, G + FH * k + 0.06, 0.95, 0.72, 'ornate', IRON]])),
  ],
  boards: [['S', 11.35, 12.75, 0.9, 2.7, 0.08, 'plaque', 0.1], ...up(11, (k) => [['E', PIERS[k], PIERS[k + 1], 3.7, G - 0.12, 0.04, 'head', 0.06]]), ['S', 14, 17.45, 3.4, G - 0.12, 0.04, 'corner', 0.06]],
  pictures: {
    plaque: [140, 180, (g, w, h) => { ground(g, w, h, '#efede6'), (g.strokeStyle = '#a09a8c'), (g.lineWidth = 4); for (const y of [0.34, 0.42, 0.5]) g.beginPath(), g.moveTo(w * 0.32, h * (y + 0.05)), g.lineTo(w * 0.5, h * (y - 0.05)), g.lineTo(w * 0.68, h * (y + 0.05)), g.stroke(); (g.fillStyle = '#a09a8c'), g.fillRect(w * 0.18, h * 0.66, w * 0.64, 6), g.fillRect(w * 0.34, h * 0.74, w * 0.32, 4); }],
    head: head(30.2 / 11, G - 3.82, 0.4), corner: head(3.45, G - 3.52, 0.45),
  },
  street: [['palm', 'E', 2.2, 2.8, 0.5], ['palm', 'E', 7.2, 2.8, 0.5], ['palm', 'E', 12.8, 2.8, 0.5], ['palm', 'E', 18.4, 2.8, 0.5], ['palm', 'E', 24, 2.8, 0.5], ['fan', 'S', 12.8, 2.8, 1], ['fan', 'S', 14.4, 2.8, 1.1], ['fan', 'S', 16, 2.8, 1]],
  glows: [...[3, 9, 15, 21, 27].map((u) => ['I', u, 1.6, 4, 2.4, 1.9, 1.1]), ['S', 5, 2, 4.5, 2.6, 2.1, 1.3]],
};

// ---- the warehouse of yellow plaster and red brick
const OCHRE = 0xd6a654, BRICK = 0x745143, DARK = 0x33251f, EAVE = 8.2, NU = [2.1, 6, 10.2, 13.9, 18.7, 23.4], WU = [2.95, 5.85, 8.75];
const opening = (f, u, y0, y1, w) => [[f, u - w - 0.28, u + w + 0.28, y0 - 0.02, y1 + 0.12, 0, 0.09, BRICK], [f, u - w - 0.05, u + w + 0.05, y1 + 0.12, y1 + 0.34, 0, 0.12, BRICK], [f, u - w - 0.35, u + w + 0.35, y0 - 0.14, y0 - 0.02, 0, 0.16, 0xd8d0c0]];
/** The gable in steps, brick with the yellow wall reaching up into it. */
const steps = (f, w) => [[w / 2, 8.2, 8.9], [w / 2 - 1.1, 8.9, 9.45], [w / 2 - 2.1, 9.45, 10], [w / 2 - 3.1, 10, 10.55], [1.75, 10.55, 11.15]].flatMap(([r, a, z]) => [[f, w / 2 - r, w / 2 + r, a, z, -0.5, 0.12, BRICK], [f, w / 2 - r + 0.75, w / 2 + r - 0.75, a - 0.35, z - 0.35, 0, 0.14, OCHRE]]);
const rover = (g, w, h) => { ground(g, w, h, '#d6a654'), says(g, 'THE', w * 0.13, h * 0.42, w * 0.2, 'plain', 26, '#2a211c'), says(g, 'ROVER', w * 0.58, h * 0.36, w * 0.72, 'wide', 64, '#2a211c', 900), (g.fillStyle = '#2a211c'); for (let k = 0; k < 11; k++) g.fillRect(w * (0.24 + 0.063 * k), h * 0.74, w * 0.04, h * 0.12); };
const store = {
  name: 'ladadika-karatasou warehouse', at: AT, seed: 3764, levels: 2, gf: 4.3, fh: 3.9, back: 0, first: 9, paint: OCHRE, worn: 0.15, style: 1,
  ring: [[49.5, -9.9, 0], [55.7, 0.2, 2], [34, 11.6, 1], [26.9, 2.2, 1]], frames: { E: { wall: 0 }, S: { wall: 1 }, W: { wall: 2 }, N: { wall: 3 } }, storeys: { 0: [[11.85, 'blind']], 1: [[24.6, 'blind']], 2: [[11.8, 'blind']], 3: [[25.7, 'blind']] },
  plain: [['N', 0, null, -0.8, 4.3, 0, OCHRE], ['W', 0, null, -0.8, 4.3, 0, OCHRE], ['S', 0, null, -0.8, 4.3, 0, OCHRE], ['E', 0, null, -0.8, 4.3, 0, OCHRE]],
  panes: [
    ...NU.map((u) => ['N', u - 0.5, u + 0.5, 4.75, 6.75, 0.11, BIG, CAFE, 1, 1]), ...NU.map((u, k) => ['N', u - (k === 5 ? 0.75 : 0.55), u + (k === 5 ? 0.75 : 0.55), 0, 2.6, 0.11, BIG, CAFE, 1]),
    ...WU.map((u) => ['W', u - 0.5, u + 0.5, 4.85, 6.85, 0.11, BIG, CAFE, 1, 1]), ...WU.map((u) => ['W', u - (u === 5.85 ? 0.75 : 0.5), u + (u === 5.85 ? 0.75 : 0.5), 0, 2.55, 0.11, BIG, CAFE, 1]),
    ...up(6, (k) => [['S', 2.5 + 3.9 * k, 3.5 + 3.9 * k, 4.75, 6.75, 0.11, BIG, CAFE, 1, 1], ['S', 2.4 + 3.9 * k, 3.6 + 3.9 * k, 0, 2.6, 0.11, BIG, CAFE, 1]]),
  ],
  boxes: [
    ...NU.flatMap((u, k) => [...opening('N', u, 4.75, 6.75, 0.5), ...opening('N', u, 0, 2.6, k === 5 ? 0.75 : 0.55)]), ...WU.flatMap((u) => [...opening('W', u, 4.85, 6.85, 0.5), ...opening('W', u, 0, 2.55, u === 5.85 ? 0.75 : 0.5)]), ...up(6, (k) => [...opening('S', 3 + 3.9 * k, 4.75, 6.75, 0.5), ...opening('S', 3 + 3.9 * k, 0, 2.6, 0.6)]),
    ...[['N', 25.65], ['W', 11.78], ['S', 24.5], ['E', 11.85]].flatMap(([f, w]) => [[f, 0, w, 4.15, 4.5, 0, 0.13, BRICK], [f, 0, w, 4.5, 4.6, 0, 0.2, 0x8e6350], [f, 0, w, 3.55, 3.65, 0, 0.05, BRICK], [f, 0, w, 1.75, 1.85, 0, 0.05, BRICK], [f, -0.12, 0.75, -0.6, EAVE, 0, 0.16, BRICK], [f, w - 0.75, w + 0.12, -0.6, EAVE, 0, 0.16, BRICK]]),
    ['N', 11.75, 12.5, -0.6, EAVE, 0, 0.16, BRICK], ['N', 12.6, 12.72, 0, EAVE, 0, 0.14, 0xe9c98a],
    // the teeth of brick under the eaves
    ...['N', 'S'].flatMap((f) => [[f, 0, 24.5, 7.75, 7.95, 0, 0.15, BRICK], [f, -0.1, f === 'N' ? 25.75 : 24.6, 8.05, 8.25, 0, 0.32, BRICK], ...up(28, (k) => [[f, 0.2 + 0.87 * k, 0.55 + 0.87 * k, 7.6, 8.05, 0, 0.22, 0x8e6350]])]),
    ...steps('W', 11.78), ...steps('E', 11.85),
    // the brick corbels under the band of the gable
    ...[0.75, 10.4].flatMap((u, n) => up(3, (k) => [['W', u + (n ? 0.22 * k : 0), u + 0.66 - (n ? 0 : 0.22 * k), 3.9 - 0.25 * k, 4.15 - 0.25 * k, 0, 0.1, BRICK]])),
    ['N', 22.3, 24.5, 2.85, 2.95, 0, 0.9, DARK],
    // the terrace of the cafe: a low fence, a dark roof on posts
    ['N', 1.2, 21.5, -0.2, 0.9, 5.4, 5.48, 0x4b3226], ['N', 1.2, 1.28, -0.2, 0.9, 1, 5.48, 0x4b3226], ['N', 21.42, 21.5, -0.2, 0.9, 1.4, 5.48, 0x4b3226], ...[7.4, 12.4].flatMap((u) => [2, 5].map((o) => ['N', u, u + 0.1, -0.2, 2.6, o, o + 0.1, 0x2a2523])), ['N', 7, 12.9, 2.6, 2.75, 1.6, 5.5, 0x2f2a29], ['N', 8, 11.9, 2.75, 3, 2.4, 4.7, 0x2f2a29],
    ...[3, 5, 8.4, 10.6, 15.5, 18.5].map((u) => ['N', u, u + 0.7, 0.68, 0.74, 3.1, 3.8, 0x6b4a34]), ...[3, 5, 8.4, 10.6, 15.5, 18.5].map((u) => ['N', u + 0.31, u + 0.39, -0.2, 0.68, 3.41, 3.49, 0x2a2523]),
  ],
  // the umbrellas are closed in the pictures, and in winter
  rounds: [16.8, 20].flatMap((u) => [['N', u, 3.4, 0.17, 0.9, 2.9, 0x34343a], ['N', u, 3.4, 0.05, -0.2, 3.1, 0x55555a]]),
  sweeps: ['N', 'S'].map((f) => ({ path: [[f, 0.3], [f, 24.4]], profile: [[0.45, 8.22], [-5.9, 10.2]], col: 0x613f33 })),
  boards: [['N', 19.9, 22.2, 2.15, 2.95, 0.14, 'rover', 0], ['W', 4.75, 6.95, 3.05, 3.8, 0.14, 'rover', 0], ['N', 1.2, 5, 3.0, 3.42, 0.06, 'cup', 0], ['W', 5.1, 6.6, 9, 10.3, 0.17, 'eye'], ['N', 7.2, 12.7, 2.35, 2.55, 5.52, 'bulbs', 1.3], ['N', 12.7, 21, 2.2, 2.4, 5.5, 'bulbs', 1.3]],
  pictures: {
    rover: [250, 90, rover], cup: plate(330, 40, '#d6a654', [['THE BLUE CUP', 0.54, 'wide', 34, '#2f2a26']]),
    eye: [130, 115, (g, w, h) => { ground(g, w, h, '#745143'), (g.fillStyle = '#d6a654'), g.beginPath(), g.arc(w / 2, h * 0.52, h * 0.5, Math.PI, 0), g.lineTo(w * 0.94, h), g.lineTo(w * 0.06, h), g.fill(), (g.fillStyle = '#745143'), g.beginPath(), g.moveTo(w / 2, h * 0.2), g.lineTo(w * 0.74, h * 0.5), g.lineTo(w / 2, h * 0.8), g.lineTo(w * 0.26, h * 0.5), g.fill(), (g.fillStyle = '#2b201c'), g.beginPath(), g.arc(w / 2, h * 0.5, h * 0.15, 0, 7), g.fill(); }],
    bulbs: [400, 14, (g, w, h) => { ground(g, w, h, '#241d19'), (g.fillStyle = '#ffd890'); for (let k = 0; k < 14; k++) g.beginPath(), g.arc(14 + k * 28.6, h / 2, 5, 0, 7), g.fill(); }],
  },
  street: [['palm', 'N', 11, 6.6, 0.8], ['palm', 'N', 20.5, 7, 0.6], ['palm', 'W', 1.6, 6.5, 0.8], ['orange', 'N', 2.4, 6.8, 0.9]],
  glows: [['N', 5, 2.6, 4, 2.4, 1.8, 0.9], ['N', 10, 3.2, 4, 2.6, 1.9, 1], ['N', 17, 2.6, 4, 2.2, 1.7, 0.9], ['W', 5.8, 1.6, 3.6, 2, 1.6, 0.9]],
};

// ---- the hut of rubble with the hipped roof, and the coffee house behind it
const TILES = 0x5b3b2f;
/** Rubble in the shade of the eaves: stones of all greys and browns, thrown by a fixed die. */
const rubble = (g, w, h) => { ground(g, w, h, '#5d5247'); let s = 7; const die = () => (s = (s * 16807) % 2147483647) / 2147483647, tones = ['#8d7f6e', '#786a5b', '#9b8f7f', '#6c5a4c', '#84705c', '#a59a89', '#7a5443']; for (let y = 0; y < h; y += 13) for (let x = -10 * die(); x < w; ) { const a = 12 + 20 * die(); (g.fillStyle = tones[Math.floor(die() * 7)]), g.beginPath(), g.ellipse(x + a / 2, y + 6 + 2 * die(), a / 2 - 1, 4.6 + 1.6 * die(), 0.3 * die() - 0.15, 0, 7), g.fill(), (x += a); } };
const hole = (f, u, w, top) => [[f, u - w - 0.22, u + w + 0.22, -0.4, top + 0.2, 0, 0.14, 0x7b4a3a]];
const hut = {
  name: 'ladadika-karatasou hut', at: AT, seed: 3765, levels: 1, gf: 3.1, fh: 3, back: 0, first: 9, paint: 0x776a5c, worn: 0.4, style: 1,
  ring: [[25.8, 9.2, 0], [32, 26.9, 2], [20.7, 32.1, 1], [12.9, 15, 1]], frames: { E: { wall: 0 }, S: { wall: 1 }, W: { wall: 2 }, N: { wall: 3 } }, storeys: { 0: [[18.8, 'blind']], 1: [[12.5, 'blind']], 2: [[18.79, 'blind']], 3: [[14.2, 'blind']] },
  plain: ['N', 'W', 'S', 'E'].map((f) => [f, 0, null, -0.8, 3.1, 0, 0x776a5c]),
  panes: [['N', 4.3, 5.3, 0.3, 2.3, 0.17, BIG, SMALL, 1], ['N', 8.6, 9.6, 0.3, 2.3, 0.17, BIG, SMALL, 1], ['W', 7.2, 8.2, 0, 2.2, 0.17, DOOR], ['W', 13, 13.9, 0.7, 2.1, 0.17, BIG, SMALL, 1]],
  boxes: [...hole('N', 1.6, 0.7, 2.2), ...hole('N', 4.8, 0.55, 2.35), ...hole('N', 9.1, 0.55, 2.35), ...hole('W', 7.7, 0.5, 2.2), ...hole('W', 13.45, 0.45, 2.1), ['N', 0.9, 2.3, 0, 2.2, 0.1, 0.17, 0x9a8a74], ...[['N', 14.14], ['W', 18.79]].map(([f, w]) => [f, -0.35, w + 0.35, 3.0, 3.16, 0, 0.55, 0x3b2c26])],
  sweeps: [{ path: [['N', 0], ['N'], ['W'], ['S'], ['E']], profile: [[0.6, 3.14], [-5.8, 5.3]], col: TILES }],
  floors: [['N', [[5.8, -5.8], [8.3, -5.8], [8.3, -13], [5.8, -13]], 5.3, true, TILES]],
  boards: [['N', 0.02, 7, -0.3, 3.1, 0.04, 'stones'], ['N', 7, 14.05, -0.3, 3.1, 0.04, 'stones'], ...[0, 6.25, 12.5].map((u) => ['W', u + 0.02, u + 6.25, -0.3, 3.1, 0.04, 'stones'])],
  pictures: { stones: [450, 220, rubble] },
  street: [['palm', 'N', 7, 3.6, 0.8]],
};
const VU = [1.5, 4.5, 7.5, 10.5, 13.4], BLACK = 0x2b2422, IVORY = 0xe3dcca;
const coffee = {
  name: 'ladadika-karatasou coffee', at: AT, seed: 22020, levels: 2, gf: 3.7, fh: 3.1, back: 0, first: 9, paint: IVORY, style: 1,
  ring: [[42, 13.8, 0], [46.4, 22.5, 0], [33.1, 29.1, 0], [28.7, 20.4, 1]], frames: { N: { wall: 3 }, S: { wall: 1 } }, storeys: { 3: [[14.9, 'blind']] },
  plain: [['N', 0, null, -0.8, 3.7, 0, IVORY]],
  panes: [...VU.map((u) => ['N', u - 0.5, u + 0.5, 4.1, 5.9, 0.12, BIG, OFFICE, 1, 1]), ['N', 1, 2, 0.6, 2.4, 0.12, BIG, CAFE, 1], ['N', 3.6, 5.4, 0, 2.4, 0.12, BIG, CAFE, 1], ['N', 6.9, 8, 0.2, 2.4, 0.12, BIG, CAFE, 1]],
  boxes: [...VU.map((u) => ['N', u - 0.7, u + 0.7, 3.95, 6.1, 0, 0.09, BLACK]), ['N', 0.8, 2.2, 0.4, 2.6, 0, 0.09, BLACK], ['N', 3.4, 5.6, -0.4, 2.6, 0, 0.09, BLACK], ['N', 6.7, 8.2, 0, 2.6, 0, 0.09, BLACK], ['N', 0, 14.8, 3.05, 3.15, 0, 0.06, BLACK], ['N', 0, 14.8, 6.5, 6.7, 0, 0.35, 0xf1ece0], ['N', 0, 14.8, 6.35, 6.5, 0, 0.12, BLACK], ['N', 3.3, 5.7, 2.65, 2.75, 0, 0.7, BLACK]],
  sweeps: ['N', 'S'].map((f) => ({ path: [[f, 0], [f]], profile: [[0.5, 6.72], [-4.9, 8.3]], col: 0x613f33 })),
  boards: [['N', 2.7, 6.3, 3.2, 3.75, 0.05, 'name', 0.2], ['N', 3.5, 5.5, 2.78, 3.02, 0.05, 'roast', 0.2]],
  pictures: { name: plate(360, 55, '#e3dcca', [['V A L E N I O', 0.55, 'didot', 48, '#2b2422']]), roast: plate(200, 24, '#e3dcca', [['coffee roasters', 0.5, 'thin', 20, '#2b2422']]) },
  glows: [['N', 4.5, 1.2, 3, 2.3, 1.8, 1]],
};

// ---- the brown offices over Hertz
const SANDY = 0xa39064, H0 = 5.9, HF = 3.05, HW = [[1.45, 5.55], [6.2, 10.35], [11, 15.1]], KW = [[1.3, 4.9], [5.7, 9.3]], HK = [...HW.map((w) => ['H', ...w]), ...KW.map((w) => ['K', ...w])];
const hertz = {
  name: 'ladadika-karatasou hertz', at: AT, seed: 23845, levels: 8, gf: H0, fh: HF, back: 0, first: 9, paint: SANDY, worn: 0.35,
  ring: [[-2.9, 17.8, 1], [5, 25.2, 0], [-3.6, 34.3, 2], [-5.3, 32.7, 2], [-8, 35.6, 0], [-14.2, 29.8, 1]], frames: { K: { wall: 0 }, H: { wall: 5 } }, storeys: { 0: [[10.9, 'blind']], 5: [[16.5, 'blind']] },
  plain: [['H', 0, null, -0.8, H0, 0, 0x6d6250], ['K', 0, null, -0.8, H0, 0, 0x6d6250]],
  panes: [
    ...HK.flatMap(([f, a, z]) => up(7, (k) => [[f, a, z, H0 + HF * k + 1, H0 + HF * k + 2.6, 0.06, BIG, OFFICE, 3, k + 1]])),
    ['H', 1.1, 4.2, 0.1, 2.9, 0.08, BIG, OFFICE, 2], ['H', 6.2, 7.7, 0.1, 2.7, 0.08, BIG, SMALL, 1], ['K', 7.2, 10.2, 0.1, 2.9, 0.08, BIG, OFFICE, 2], ['K', 1, 5.8, 0.1, 2.9, 0.08, BIG, SMALL, 3],
  ],
  boxes: [
    // pillars from the first storey to the roof, and under each window a darker panel
    ...[0, 5.6, 10.4, 15.15].map((u, k) => ['H', u, [1.4, 6.15, 10.95, 16.47][k], H0, H0 + 7 * HF, 0, 0.32, SANDY]), ...[0, 4.95, 9.35].map((u, k) => ['K', u, [1.25, 5.65, 10.82][k], H0, H0 + 7 * HF, 0, 0.32, SANDY]),
    ...up(8, (k) => [['H', 0, 16.47, H0 + HF * k - 0.25, H0 + HF * k + 0.2, 0, 0.28, 0xae9b6e], ['K', 0, 10.82, H0 + HF * k - 0.25, H0 + HF * k + 0.2, 0, 0.28, 0xae9b6e]]), ...HK.flatMap(([f, a, z]) => up(7, (k) => [[f, a, z, H0 + HF * k + 0.2, H0 + HF * k + 0.95, 0, 0.1, 0x6e6047]])),
    ['H', 0, 16.47, H0 + 7 * HF + 0.1, H0 + 7 * HF + 0.8, -0.3, 0.45, SANDY], ['K', 0, 10.82, H0 + 7 * HF + 0.1, H0 + 7 * HF + 0.8, -0.3, 0.45, SANDY],
    ...[[5.6, 1], [10.4, 0], [5.5, 2], [10.4, 3], [5.7, 4], [10.3, 5], [5.6, 6], [10.4, 6]].map(([u, k]) => ['H', u, u + 0.75, H0 + HF * k + 0.45, H0 + HF * k + 1, 0.32, 0.65, 0xd9d8d2]), ...[[4.8, 1], [4.9, 3], [4.8, 4], [4.9, 6]].map(([u, k]) => ['K', u, u + 0.75, H0 + HF * k + 0.45, H0 + HF * k + 1, 0.32, 0.65, 0xd9d8d2]),
    ['H', -0.95, 7.6, 4.25, 5.6, 0, 0.95, 0xf3bd1a], ['K', 5.8, 11.77, 4.25, 5.6, 0, 0.95, 0x24479b],
    // marble pillars before the shop
    ['H', -0.9, -0.2, -0.5, 4.25, 0.25, 0.9, 0xb5b0a6], ['H', 7, 7.65, -0.5, 5.65, 0, 0.9, 0xa8a298], ['H', 10.9, 11.6, -0.5, 5.65, 0, 0.9, 0xa8a298], ['H', 0.4, 5.9, 3.0, 3.55, 0, 0.3, 0xf3bd1a], ['K', 6.4, 10.8, 3.0, 3.55, 0, 0.3, 0xf3bd1a],
    ['H', 11.6, 16.47, 4.1, 5.6, 0, 0.8, 0xc9ccd0],
  ],
  boards: [
    ['H', -0.9, 7.55, 4.3, 5.55, 0.97, 'hertz', 0.7], ['K', 8.2, 11.7, 4.3, 5.55, 0.97, 'thrifty', 0.6], ['K', 5.85, 8.15, 4.3, 5.55, 0.97, 'yellow', 0.5], ['H', 7.7, 10.85, 0, 5.6, 0.03, 'passage'], ['H', 11.7, 16.4, 4.2, 5.5, 0.82, 'blue', 0.2], ['H', 11.8, 16.3, 0, 4, 0.05, 'shutter'],
    ['H', 1.5, 5.5, H0 + 1.05, H0 + 2.55, 0.08, 'moon', 0.05], ['H', 6.25, 10.3, H0 + 1.05, H0 + 2.55, 0.08, 'com', 0.05], ['H', 11.05, 15.05, H0 + 1.05, H0 + 2.55, 0.08, 'pass', 0.05],
  ],
  pictures: {
    hertz: [680, 100, (g, w, h) => { ground(g, w, h, '#f3bd1a'), (g.fillStyle = '#c99a10'), g.fillRect(0, h - 5, w, 5), g.save(), g.transform(1, 0, -0.12, 1, 12, 0), says(g, 'Hertz', w * 0.27, h * 0.5, w * 0.36, 'round', 84, '#2a2620', 700), g.restore(); }],
    thrifty: plate(300, 100, '#24479b', [['Thrifty', 0.52, 'brush', 78, '#ffffff']]), yellow: plate(180, 100, '#f3bd1a', [['Hertz', 0.52, 'round', 58, '#2a2620']]),
    passage: [160, 280, (g, w, h) => { const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#1d1a17'), f.addColorStop(1, '#3a342c'), (g.fillStyle = f), g.fillRect(0, 0, w, h), (g.fillStyle = '#54493a'), g.fillRect(w * 0.14, h * 0.45, w * 0.3, h * 0.5), (g.fillStyle = '#6d6250'); for (let k = 0; k < 4; k++) g.fillRect(w * 0.5, h * (0.8 + 0.045 * k), w * 0.45, 4); }],
    // the shop beside the passage is shut in the pictures of a Saturday; its name could not be read
    blue: [420, 120, (g, w, h) => { ground(g, w, h, '#c9ccd0'), (g.fillStyle = '#2d3a78'), g.beginPath(), g.moveTo(w * 0.2, h * 0.2), g.lineTo(w * 0.34, h * 0.42), g.lineTo(w * 0.26, h * 0.84), g.lineTo(w * 0.12, h * 0.6), g.fill(), g.fillRect(w * 0.44, h * 0.3, w * 0.46, h * 0.1), g.fillRect(w * 0.44, h * 0.56, w * 0.36, h * 0.07); }],
    shutter: [230, 200, (g, w, h) => { ground(g, w, h, '#45433f'), (g.fillStyle = '#35332f'); for (let y = 0; y < h; y += 7) g.fillRect(0, y, w, 2); }],
    moon: [280, 105, (g, w, h) => { ground(g, w, h, '#2f2f2e'), (g.strokeStyle = '#d9d5cc'), (g.lineWidth = 7), g.beginPath(), g.arc(w * 0.62, h * 0.5, 30, 0.7, 5.6), g.stroke(), g.beginPath(), g.arc(w * 0.65, h * 0.5, 16, 0.7, 5.6), g.stroke(), (g.fillStyle = '#6e6047'); for (const x of [0.33, 0.66]) g.fillRect(w * x - 3, 0, 6, h); }],
    com: [280, 105, (g, w, h) => { ground(g, w, h, '#4a463f'), ['C', 'O', 'M'].forEach((c, k) => says(g, c, w * (0.17 + 0.33 * k), h * 0.54, w, 'plain', 74, '#d9cfb8')), (g.fillStyle = '#6e6047'); for (const x of [0.33, 0.66]) g.fillRect(w * x - 3, 0, 6, h); }],
    pass: [280, 105, (g, w, h) => { ground(g, w, h, '#4a463f'), ['P', 'A', 'S S'].forEach((c, k) => says(g, c, w * (0.17 + 0.33 * k), h * 0.54, w * 0.3, 'plain', 74, '#d9cfb8')), (g.fillStyle = '#6e6047'); for (const x of [0.33, 0.66]) g.fillRect(w * x - 3, 0, 6, h); }],
  },
  street: [['palm', 'H', 8.6, 3.6, 0.6], ['orange', 'K', 8.4, 4, 1.1]],
  glows: [['H', 2.8, 1.4, 3, 2.2, 2.1, 1.7], ['K', 8.6, 1.4, 3, 2.2, 2.1, 1.7]],
};

// ---- behind it the black house with the blue glass, and a piece of the brick one with the white bands
const BLACKISH = 0x2b2c30, BF = 3.05, BG = 3.8;
const black = {
  name: 'ladadika-karatasou black', at: AT, seed: 23904, levels: 7, gf: BG, fh: BF, back: 0, first: 9, paint: BLACKISH, worn: 0,
  ring: [[10.3, 46.8, 2], [-3.6, 34.3, 0], [5, 25.2, 1], [18.5, 37.8, 2]], frames: { E: { wall: 2 }, N: { wall: 3 } }, storeys: { 2: [[18.4, 'blind']], 3: [[12.2, 'blind']], 0: [[18.6, 'blind']] },
  plain: [['E', 0, null, -0.8, BG, 0, 0x232427], ['N', 0, null, -0.8, BG, 0, 0x232427]],
  panes: [['E', 0.6, 6.4, 0.1, 2.9, 0.06, BIG, CAFE, 3], ['E', 7.6, 17.8, 0.1, 2.9, 0.06, BIG, CAFE, 5], ...up(6, (k) => [['E', 0.4, 4.9, BG + BF * k + 0.95, BG + BF * k + 2.8, 0.07, BIG, OFFICE, 4, k + 1], ['E', 8.2, 10.2, BG + BF * k + 1, BG + BF * k + 2.4, 0.07, BIG, OFFICE, 2, k + 1], ...(k > 1 && k < 5 ? [['E', 11.4, 18.4, BG + BF * k + 0.08, BG + BF * k + 2.97, 1.13, BIG, OFFICE, 7, k + 1]] : [['E', 12.4, 14.4, BG + BF * k + 1, BG + BF * k + 2.4, 0.07, BIG, OFFICE, 2, k + 1], ['E', 15.6, 17.6, BG + BF * k + 1, BG + BF * k + 2.4, 0.07, BIG, OFFICE, 2, k + 1]])])],
  boxes: [
    ...up(7, (k) => [['E', 0, 5.4, BG + BF * k - 0.2, BG + BF * k + 0.85, 0, 0.35, 0xd9d2c0]]), ['E', 5.4, 6.7, 0, BG + 6 * BF, 0, 0.3, 0x874f3e], ['E', 11.3, 18.44, BG + 2 * BF, BG + 5 * BF, 0, 1.1, 0x46545f],
    ...up(4, (k) => [['E', 11.3, 18.44, BG + BF * (k + 2) - 0.05, BG + BF * (k + 2) + 0.06, 1.1, 1.17, 0x3a4650]]),
    // the top leans back in slanting slabs
    ['E', 7.5, 18.4, BG + 6 * BF, BG + 6 * BF + 0.5, -3, 0.8, 0x33343a], ['E', 10.2, 18.4, BG + 6 * BF + 2.4, BG + 6 * BF + 2.9, -5, -0.4, 0x33343a], ['E', 10.8, 18.2, BG + 6 * BF + 0.5, BG + 6 * BF + 2.4, -5, -1.4, 0x20262c],
    ['E', 7.2, 18.2, 3.15, 3.35, 0, 1.8, 0xdad8d2],
  ],
  boards: [], pictures: {},
  glows: [['E', 12, 2, 4, 2.2, 1.7, 1]],
};

export const PORTRAITS = { '19_25': { 19118: hotel, 3764: store, 3765: hut, 22020: coffee, 23845: hertz, 23904: black } };
