// Μητροπόλεως and Κούσκουρα with the bishop's palace, measured on panoramas of 5 May 2026, a Tuesday (mapillary 1318451290191608, 1524377075965540, 3110888575772444, 1167746305442995, 2230950454375476, 1546137386855537, 26845562505073152, 1626305831783301).
import { BIG, CAFE, CLOTHES, OFFICE, SMALL, arcade, entrance, ground, plate, says } from './draw.js';

const AT = [346, 194], up = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat();

// ---- the bishop's palace
const WALL = 0xeed9aa, ARCH = 0xf0d9a6, COPE = 0xe9d9b4, EAVE = 0xd9c9a0, TILE = 0xa9623f, WOOD = 0x4a3322;
const G0 = 5.6, F1 = [6.7, 8.6], F2 = [10.5, 13], TOP = 14.2, HIGH = 17.3;
/** A dark opening of an arcade that one cannot walk into: painted, the depth comes from the arches before it. */
const deep = (tone) => [120, 180, (g, w, h) => { const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, tone[0]), f.addColorStop(1, tone[1]), (g.fillStyle = f), g.fillRect(0, 0, w, h), (g.fillStyle = 'rgba(20,12,8,.55)'), g.fillRect(w * 0.3, h * 0.38, w * 0.4, h * 0.62); }];
/** A small window with its shutters shut or ajar, in a plain frame. */
const small = (f, u, y0, y1, storey, wide = 1.25) => ({ panes: [[f, u - wide / 2, u + wide / 2, y0, y1, 0.05, BIG, OFFICE, 2, storey]], boxes: [[f, u - wide / 2 - 0.16, u - wide / 2, y0 - 0.1, y1 + 0.14, 0, 0.1, EAVE], [f, u + wide / 2, u + wide / 2 + 0.16, y0 - 0.1, y1 + 0.14, 0, 0.1, EAVE], [f, u - wide / 2 - 0.16, u + wide / 2 + 0.16, y1, y1 + 0.16, 0, 0.1, EAVE], [f, u - wide / 2 - 0.2, u + wide / 2 + 0.2, y0 - 0.2, y0, 0, 0.16, EAVE], [f, u - wide / 2, u - wide / 2 + 0.34, y0, y1, 0.05, 0.1, WOOD], [f, u + wide / 2 - 0.34, u + wide / 2, y0, y1, 0.05, 0.1, WOOD]] });
const BLIND = [2, 5.9, 9.6, 17.2], openN = [...BLIND.slice(0, 3).map((u) => [u - 1.55, u + 1.55]), [12.3, 14.5], [15.65, 18.75]];
const north = arcade('N', 0, 19.6, 2.7, openN, ARCH, 0, 0.24), inner = arcade('N', 0, 19.6, 2.7, openN.map(([a, z]) => [a + 0.28, z - 0.28]), WALL, 0, 0.12);
const openE = [[0.8, 4], [4.8, 8], [8.8, 12]], openQ = up(6, (k) => [[0.75 + 3.8 * k, 3.75 + 3.8 * k]]);
/** The wings with open arcades on two floors and slim columns on the third. */
const wing = (f, len, open) => {
  const low = arcade(f, 0, len, 2.9, open, ARCH, 0, 0.3), mid = arcade(f, 0, len, 3, open, ARCH, 0, 0.3, 0.9).boxes.map(([g, a, z, y0, y1, ...more]) => [g, a, z, y0 + 5.2, y1 + 5.2, ...more]);
  return { boxes: [...low.boxes, ...mid, [f, 0, len, 5, 6.1, 0, 0.36, WALL], [f, 0, len, 9.8, 10.6, 0, 0.36, WALL], ...up(Math.round(len / 1.05), (k) => [[f, 0.4 + 1.05 * k, 0.58 + 1.05 * k, 10.6, 13.3, 0.12, 0.3, COPE]]), [f, 0, len, 13.3, TOP, 0, 0.3, WALL]], boards: open.flatMap(([a, z]) => [[f, a, z, -0.2, 4.6, 0.03, 'below'], [f, a, z, 6.1, 9.8, 0.03, 'above']]).concat([[f, 0, len, 10.6, 13.3, 0.05, 'gallery']]) };
};
const east = wing('E', 12.75, openE), south = wing('Q', 23.65, openQ);
const windows = [...[2, 5.9, 9.6, 13.4, 17.2, 24.7].map((u) => small('N', u, ...F1, 1)), small('N', 24.7, 10.7, 12.6, 2), ...BLIND.map((u) => small('N', u, 1.5, 3.2, 0, 1.4)), ...[17.6, 21.2, 24.8].map((u) => small('N', u, 15, 16.4, 3, 1.1))];
const gate = entrance('N', 12.5, 14.3, 3.1, { wood: 0x5b3822, glass: 0.45, light: 0.5, jamb: 0xd9c08a });
const OUT = 3.4, PILLARS = [0.2, 11.4, 15, 21.4, 27];
const palace = {
  name: 'mitropoleos-kouskoura palace', at: AT, seed: 24956, levels: 3, gf: G0, fh: 4.3, back: 0, first: 9, paint: WALL,
  ring: [[-11.1, 3.6, 0], [-13.4, 6.2, 0], [-11.1, 8.2, 1], [-19.6, 17.7, 2], [-21.4, 16.1, 1], [-23.8, 18.7, 2], [-26.1, 16.6, 1], [-41.9, 34.2, 2], [-39.6, 36.2, 1], [-44.3, 41.4, 1], [-64.9, 23.2, 2], [-60.1, 17.9, 2], [-58.6, 19.2, 2], [-54.4, 14.5, 2], [-47.2, 20.9, 2], [-40.4, 13.4, 2], [-49.5, 5.3, 2], [-31.6, -14.6, 1]],
  frames: { N: { wall: 17 }, E: { wall: 2 }, Q: { wall: 6 }, C: { wall: 0 } }, storeys: { 17: [[27.41, 'blind']], 2: [[12.75, 'blind']], 6: [[23.65, 'blind']], 0: [[3.47, 'blind']] },
  plain: [['N', 0, null, -0.8, G0, 0, WALL], ['E', 0, null, -0.8, G0, 0, WALL], ['Q', 0, null, -0.8, G0, 0, WALL], ['C', 0, null, -0.8, G0, 0, WALL]],
  panes: [...windows.flatMap((w) => w.panes), ...gate.panes, ...up(5, (k) => [['N', 0.6 + 3.8 * k, 3.9 + 3.8 * k, ...F2, 0.05, BIG, OFFICE, 4, 2]])],
  boxes: [
    ...north.boxes, ...inner.boxes, ['N', 0, 19.6, north.top, G0, 0, 0.24, ARCH], ['N', 0, 27.41, G0 - 0.12, G0 + 0.08, 0, 0.3, COPE], ...east.boxes, ...south.boxes, ...windows.flatMap((w) => w.boxes), ...gate.boxes,
    // the row of narrow windows between small columns right under the eaves
    ...up(5, (k) => [[0, 0.62], [0.82, 0.1], [1.65, 0.1], [2.47, 0.1]].map(([d, w], n) => ['N', (n ? 0.6 : 0) + 3.8 * k + d, (n ? 0.7 : 0) + 3.8 * k + d + (n ? 0.08 : w), F2[0], F2[1], 0, n ? 0.16 : 0.2, n ? COPE : WALL])), ['N', 0, 19.4, F2[0] - 0.25, F2[0], 0, 0.28, COPE], ['N', 0, 19.4, F2[1], F2[1] + 0.2, 0, 0.24, COPE], ['N', 18.95, 19.4, F2[0], F2[1], 0, 0.2, WALL],
    ['N', 14.6, 27.41, TOP, HIGH, -11, 0, WALL],
    // the canopy over the door, and the shutter of the garage with its half round window
    ['N', 12.2, 14.6, 3.55, 3.68, 0, 1.1, 0x33261c],
    // the yard: a low wall with a railing between pillars
    ...[[0.2, 12.1], [14.5, 21.4]].flatMap(([a, z]) => [['N', a, z, -0.4, 0.85, OUT - 0.15, OUT + 0.15, WALL], ['N', a, z, 0.85, 0.97, OUT - 0.2, OUT + 0.2, COPE]]),
    ...PILLARS.flatMap((u) => [['N', u - 0.32, u + 0.32, -0.4, 2.2, OUT - 0.32, OUT + 0.32, WALL], ['N', u - 0.4, u + 0.4, 2.2, 2.35, OUT - 0.4, OUT + 0.4, COPE]]), ['N', 21.8, 26.6, 0.1, 1.05, OUT - 0.05, OUT + 0.05, 0x5b3a2c],
    ...[0.2, 21.4].flatMap((u) => [['N', u - 0.05, u + 0.05, 2.35, 2.95, OUT - 0.05, OUT + 0.05, 0x26231f], ['N', u - 0.16, u + 0.16, 2.95, 3.35, OUT - 0.16, OUT + 0.16, 0xe9dfc2], ['N', u - 0.2, u + 0.2, 3.35, 3.45, OUT - 0.2, OUT + 0.2, 0x26231f]]),
  ],
  sweeps: [
    ...[[[['Q', 0], ['Q', 23.65], ['E', 0], ['E', 12.75], ['N', 0], ['N', 27.41]], TOP], [[['N', 13.4], ['N', 28.6]], HIGH]].flatMap(([path, y]) => [{ path, profile: [[-0.05, y], [1.45, y], [1.45, y + 0.16]], col: EAVE }, { path, profile: [[1.45, y + 0.16], [y === HIGH ? -5.5 : -4, y + (y === HIGH ? 1.8 : 1.5)]], col: TILE }]),
  ],
  rails: [['N', 0.5, 12, 0.97, 0.95, OUT, 'bars', 0x3b2e26], ['N', 14.6, 21.1, 0.97, 0.95, OUT, 'bars', 0x3b2e26], ['N', 12.1, 14.4, 0.1, 1.7, OUT, 'bars', 0x3b2e26], ['N', 21.8, 26.6, 1.05, 0.85, OUT, 'bars', 0x3b2e26], ...openE.map(([a, z]) => ['E', a, z, 6.1, 0.95, 0.1, 'bars', 0x3b2e26]), ...openQ.map(([a, z]) => ['Q', a, z, 6.1, 0.95, 0.1, 'bars', 0x3b2e26])],
  boards: [...east.boards, ...south.boards, ['N', 22.8, 26.6, 0, 5, 0.06, 'garage']],
  pictures: {
    below: deep(['#3b2a1c', '#6d5236']), above: deep(['#5a4226', '#8a6a42']),
    gallery: [600, 130, (g, w, h) => { ground(g, w, h, '#5b452c'); for (let k = 0; k < 12; k++) (g.fillStyle = k % 3 ? '#33291f' : '#7f684a'), g.fillRect(k * 50 + 8, h * 0.12, 34, h * 0.74); (g.fillStyle = '#b49a6a'), g.fillRect(0, h * 0.86, w, h * 0.14); }],
    garage: [230, 300, (g, w, h) => { ground(g, w, h, '#eed9aa'); const r = w * 0.44, y = h * 0.42; (g.fillStyle = '#d9c9a0'), g.beginPath(), g.arc(w / 2, y, r + 9, Math.PI, 0), g.lineTo(w / 2 + r + 9, h), g.lineTo(w / 2 - r - 9, h), g.fill(), (g.fillStyle = '#3a3128'), g.beginPath(), g.arc(w / 2, y, r, Math.PI, 0), g.fill(), (g.strokeStyle = '#8b7d63'), (g.lineWidth = 3); for (const a of [0.2, 0.4, 0.6, 0.8]) g.beginPath(), g.moveTo(w / 2, y), g.lineTo(w / 2 - r * Math.cos(a * Math.PI), y - r * Math.sin(a * Math.PI)), g.stroke(); (g.fillStyle = '#cdb98a'), g.fillRect(w / 2 - r, y + 4, 2 * r, h - y), (g.fillStyle = 'rgba(90,70,40,.35)'); for (let v = y + 12; v < h; v += 9) g.fillRect(w / 2 - r, v, 2 * r, 2); }],
  },
  street: [['clear', 'N', 4, OUT, 2.5], ['clear', 'N', 9, OUT, 2.5], ['clear', 'N', 13.4, OUT, 2.5], ['clear', 'N', 18, OUT, 2.5], ['clear', 'N', 24, OUT, 2.5]],
  glows: [['N', 13.4, 1.2, 2.4, 1.6, 1.3, 0.8]],
};

const put = (p, ...doors) => { for (const d of doors) p.boxes.push(...d.boxes), p.panes.push(...d.panes); return p; };
// ---- white flats over the bank
const PALE = 0xe3e1da, BLUE = 0x0b3fae, STEEL = 0x8b8c8b;
const bank = put({
  name: 'mitropoleos-kouskoura bank', at: AT, seed: 20465, levels: 7, gf: 8, fh: 3.02, back: 0, first: 1, paint: PALE, slab: [0.3, 0xefede7], worn: 0.2, flats: { rail: 'wall', iron: 0xeceae4, cloth: 0xd3cdbd, stripes: false },
  ring: [[1, 28.4, 1], [11.2, 17.1, 1], [24.2, 28.8, 0], [14, 40.1, 0]], frames: { K: { wall: 0 }, M: { wall: 1 } }, storeys: { 0: [[2.2, 'flats'], [3.4, 'blind'], [15.22, 'flats']], 1: [[3.9, 'flats', { rail: 'wall' }], [9.4, 'blind'], [17.49, 'flats']] },
  plain: [['K', 0, null, -0.8, 8, 0, 0x6f7071], ['M', 0, null, -0.8, 8, 0, 0x6f7071]],
  panes: [
    ...up(4, (k) => [['M', 1.1 + 4.1 * k, 4.8 + 4.1 * k, 5.7, 7.6, 0.05, BIG, OFFICE, 3, 1]]), ...up(4, (k) => [['K', 0.4 + 3.7 * k, 3.7 + 3.7 * k, 5.7, 7.6, 0.05, BIG, OFFICE, 3, 1]]),
    ['M', 0.6, 5.4, 0.1, 3, 0.05, BIG, SMALL, 3], ['K', 7, 9.8, 0.1, 3, 0.05, BIG, CAFE, 2], ['K', 10.4, 14.6, 0.1, 3, 0.05, BIG, CAFE, 3], ['K', 5.2, 14.6, 3.9, 5.2, 0.05, BIG, OFFICE, 6, 1],
  ],
  boxes: [
    // blue glass between pale piers, a grille of louvres between two white bands, and the blue band of the bank
    ...[0, 4.8, 8.9, 13, 17.1].map((u) => ['M', u, u + 0.39, 6.2, 8.6, 0, 0.12, 0xd9d6cd]), ...[0, 3.7, 7.4, 11.1, 14.82].map((u) => ['K', u, u + 0.4, 6.2, 8.6, 0, 0.12, 0xd9d6cd]),
    ...[['M', 7, 17.9], ['K', -0.4, 4.6]].flatMap(([f, a, z]) => [[f, a, z, 4.95, 5.6, 0, 0.45, 0xeceae5], [f, a, z, 3.4, 3.85, 0, 0.45, 0xeceae5], [f, a, z, 3.85, 4.95, 0, 0.3, 0x35332f], ...up(6, (k) => [[f, a, z, 3.91 + 0.18 * k, 3.99 + 0.18 * k, 0.3, 0.42, 0x77736d]]), [f, a, z, 2.6, 3.4, 0, 0.42, BLUE], [f, a, z, 2.55, 2.61, 0, 0.44, 0x2fae6b]]),
    ...[['M', 7.2, 9.8], ['M', 10.2, 12.8], ['M', 13.2, 15.8], ['K', 1.5, 2.9], ['K', 3.2, 4.4]].flatMap(([f, a, z]) => [[f, a, z, 0, 2.6, 0, 0.1, STEEL], ...up(11, (k) => [[f, a, z, 0.12 + 0.23 * k, 0.15 + 0.23 * k, 0.1, 0.115, 0x6e6f6f]])]), ['M', 16, 17.9, -0.8, 2.6, 0, 0.4, 0x9a9a97], ['K', -0.4, 0.25, -0.8, 2.6, 0, 0.4, 0x9a9a97], ['K', 0.25, 1.3, -0.8, 2.6, 0, 0.36, 0x173f9c], ['M', 15.8, 16, -0.8, 2.6, 0, 0.2, 0x9a9a97], ['K', 2.9, 3.2, -0.8, 2.6, 0, 0.2, 0xa9a9a5],
    ['M', 0, 5.9, 3.1, 4.6, 0, 0.3, 0x3a3836], ['K', 6.6, 15.22, 3, 3.6, 0, 1.6, 0x77756f], ...[6.4, 9.85, 14.7].map((u) => ['K', u, u + 0.5, -0.8, 5.8, 0, 0.2, 0x8c8a84]),
  ],
  cloths: [['M', 0.3, 5.7, 3.5, 1.4, 0.6, 0x4a4743, 0.32]],
  boards: [['M', 11, 15.4, 2.66, 3.38, 0.44, 'bank', 0.8], ['K', 0.7, 4.3, 2.68, 3.3, 0.44, 'bank', 0.8], ['K', 0.3, 1.25, 0.1, 2.5, 0.38, 'atm', 0.5]],
  pictures: {
    bank: [430, 72, (g, w, h) => { ground(g, w, h, '#0b3fae'), (g.fillStyle = '#ffffff'), g.beginPath(), g.ellipse(w * 0.12, h * 0.5, 20, 24, 0, 0, 7), g.fill(), (g.fillStyle = '#2fae6b'), g.beginPath(), g.ellipse(w * 0.105, h * 0.5, 9, 20, 0, 0, 7), g.fill(), (g.fillStyle = '#0b3fae'), g.fillRect(w * 0.135, h * 0.3, 7, h * 0.4), says(g, 'CrediaBank', w * 0.58, h * 0.52, w * 0.72, 'round', 50, '#ffffff'); }],
    atm: [95, 240, (g, w, h) => { ground(g, w, h, '#123a9a'), says(g, 'CrediaBank', w / 2, h * 0.07, w * 0.8, 'round', 15, '#ffffff'), (g.fillStyle = '#55585c'), g.fillRect(w * 0.12, h * 0.14, w * 0.76, h * 0.42), (g.fillStyle = '#9fc3e6'), g.fillRect(w * 0.24, h * 0.19, w * 0.44, h * 0.13), (g.fillStyle = '#c9cccd'), g.fillRect(w * 0.24, h * 0.4, w * 0.36, h * 0.08), (g.fillStyle = '#eef3f0'), g.fillRect(0, h * 0.68, w, h * 0.32), (g.fillStyle = '#2fae6b'), g.beginPath(), g.arc(w * 0.7, h * 0.84, 20, 0, 7), g.fill(); }],
  },
  glows: [['K', 0.8, 1.1, 2.2, 1, 1.5, 2.2], ['K', 10, 1.3, 3, 2.2, 1.8, 1.2]],
}, entrance('K', 4.75, 6.4, 3, { wood: 0x4d4a45, glass: 0.05, light: 0.5, jamb: null }));

// ---- the yellow house of the thirties with the corner cut off
const YOLK = 0xefd694, CREAMY = 0xf1ead4, IRON = 0x2b2a2c, OX = 0x9c3428;
const Y0 = 4.9, YH = 3.4;
const pane = (f, u, k, wide, sill) => { const y = Y0 + YH * k; return { panes: [[f, u - wide / 2, u + wide / 2, y + sill, y + 2.6, 0.05, BIG, OFFICE, 2, k + 1]], boxes: [[f, u - wide / 2 - 0.45, u - wide / 2, y + sill, y + 2.6, 0.02, 0.1, 0xc9c0a4], [f, u + wide / 2, u + wide / 2 + 0.45, y + sill, y + 2.6, 0.02, 0.1, 0xc9c0a4], [f, u - wide / 2 - 0.5, u + wide / 2 + 0.5, y + 2.6, y + 2.8, 0, 0.16, CREAMY]] }; };
const MU = [2, 5.8, 9.2, 12.4, 16], KU = [2.2, 5.4, 8.6];
const eyes = up(4, (k) => [...MU.map((u, n) => pane('M', u, k, 1.2, n % 2 ? 0.2 : 0.9)), ...KU.map((u, n) => pane('K', u, k, 1.2, n % 2 ? 0.2 : 0.9)), pane('C', 2.2, k, 1.3, 0.2)]);
const yolk = {
  name: 'mitropoleos-kouskoura yolk', at: AT, seed: 20478, levels: 5, gf: Y0, fh: YH, back: 0, first: 9, paint: YOLK, worn: 0.2,
  ring: [[21.6, 9.5, 1], [22.6, 5.2, 1], [29.7, -2.4, 1], [37.6, -4.8, 0], [41.7, 8.7, 2], [38.5, 9.4, 2], [33.6, 9.6, 2], [33.8, 11, 2], [42.5, 11.2, 0], [35.2, 21.2, 1]], frames: { C: { wall: 0 }, K: { wall: 1 }, Q: { wall: 2 }, M: { wall: 9 } }, storeys: { 0: [[4.41, 'blind']], 1: [[10.4, 'blind']], 2: [[8.26, 'blind']], 9: [[17.94, 'blind']] },
  plain: [['C', 0, null, -0.8, Y0, 0, YOLK], ['K', 0, null, -0.8, Y0, 0, 0xe6d3a0], ['M', 0, null, -0.8, Y0, 0, 0xe6d3a0], ['Q', 0, null, -0.8, Y0, 0, 0xe6d3a0]],
  panes: [
    ...eyes.flatMap((e) => e.panes), ...up(4, (k) => [['Q', 1.4, 2.8, Y0 + YH * k + 0.9, Y0 + YH * k + 2.6, 0.05, BIG, OFFICE, 2, k + 1], ['Q', 5.2, 6.6, Y0 + YH * k + 0.9, Y0 + YH * k + 2.6, 0.05, BIG, OFFICE, 2, k + 1]]),
    ['C', 0.6, 3.8, 0.1, 3, 0.05, BIG, CAFE, 3], ['M', 0.5, 2.8, 0.1, 3, 0.05, BIG, CAFE, 2], ['M', 3.6, 7.4, 0.1, 3, 0.05, BIG, CAFE, 3], ['K', 7.6, 9.9, 0.1, 3, 0.05, BIG, CAFE, 2], ['K', 4.4, 7, 0.1, 3, 0.05, BIG, CAFE, 2], ['K', 0.6, 3.6, 0.1, 3, 0.05, BIG, SMALL, 2], ['M', 8.8, 11.6, 0.1, 2.7, 0.05, BIG, SMALL, 2], ['M', 12.4, 15.2, 0.1, 2.7, 0.05, BIG, SMALL, 2], ['M', 8.8, 11.6, 3.1, 4.4, 0.05, BIG, OFFICE, 2], ['M', 12.4, 15.2, 3.1, 4.4, 0.05, BIG, OFFICE, 2],
  ],
  boxes: [
    ...eyes.flatMap((e) => e.boxes),
    // the ledge of the first floor, the great cornice under the last, and the roof over that
    ...[['M', 17.94], ['K', 10.4], ['C', 4.41], ['Q', 8.26]].flatMap(([f, l]) => [[f, 0, l, Y0 - 0.15, Y0 + 0.1, 0, 1, CREAMY], [f, 0, l, Y0 + 3 * YH - 0.2, Y0 + 3 * YH + 0.1, 0, 0.9, CREAMY], [f, 0, l, Y0 + 4 * YH - 0.1, Y0 + 4 * YH + 0.25, 0, 0.8, CREAMY]]),
    // bays that stand out over two storeys, at the corner and along the street
    ...[['M', 4.6, 7], ['M', 11.2, 13.6], ['K', 4.2, 6.6], ['C', 0.6, 3.8]].flatMap(([f, a, z]) => up(2, (k) => [[f, a, z, Y0 + YH * (k + 1) - 0.12, Y0 + YH * (k + 1) + 0.95, 0.85, 0.95, k ? CREAMY : YOLK], [f, a, z, Y0 + YH * (k + 1) - 0.12, Y0 + YH * (k + 1) + 0.05, 0, 0.95, CREAMY]])), ...[['M', 0], ['M', 7.6], ['M', 10.4], ['M', 14.2], ['M', 17.44], ['K', 0], ['K', 3.5], ['K', 7], ['K', 9.9]].map(([f, u]) => [f, u, u + 0.5, Y0 + 0.1, Y0 + 3 * YH, 0, 0.18, CREAMY]),
    ...[['M', 0, 0.5], ['M', 2.8, 3.4], ['M', 5.8, 6.4], ['C', 0, 0.6], ['C', 1.65, 1.95], ['C', 2.5, 2.8], ['C', 3.8, 4.41], ['K', 9.9, 10.4], ['K', 7, 7.6]].flatMap(([f, a, z]) => [[f, a, z, -0.8, 4.3, 0, 0.2, YOLK], [f, a, z, 0.2, 2.9, 0.2, 0.24, OX]]), ...[['M', 0.5, 5.8], ['C', 0.6, 3.8], ['K', 4.4, 9.9]].flatMap(([f, a, z]) => [[f, a, z, 3, 3.25, 0, 0.18, OX], [f, a, z, 0, 0.35, 0.04, 0.14, OX]]),
    ...[[8.1, 8.8], [11.6, 12.4], [15.2, 16.1], [17.5, 17.94]].flatMap(([a, z]) => up(7, (k) => [['M', a, z, k ? 0.62 * k + 0.04 : -0.8, 0.62 * (k + 1), 0, 0.16, 0xe3d3a4]])), ['M', 8.8, 15.2, 2.7, 3.1, 0, 0.1, 0x2b3550], ...[0.4, 3.4, 6.4, 9.4, 12.4, 15.6].map((u) => ['M', u, u + 0.24, 4.2, 4.75, 0, 0.9, 0x9a4634]), ['K', 0.4, 3.8, 3, 3.8, 0, 0.3, 0x3c3a37],
  ],
  rails: [['M', 0, 17.94, Y0 + 0.1, 0.95, 0.97, 'ornate', IRON], ['K', 0, 10.4, Y0 + 0.1, 0.95, 0.97, 'ornate', IRON], ['C', 0, 4.41, Y0 + 0.1, 0.95, 0.97, 'ornate', IRON], ['M', 0, 17.94, Y0 + 3 * YH + 0.1, 0.85, 0.86, 'ornate', IRON], ['K', 0, 10.4, Y0 + 3 * YH + 0.1, 0.85, 0.86, 'ornate', IRON], ['C', 0, 4.41, Y0 + 3 * YH + 0.1, 0.85, 0.86, 'ornate', IRON]],
  cloths: [['M', 3.4, 7.6, 4.3, 1.6, 1.1, 0xe9e3d3]],
  boards: [['M', 0, 3.2, 3.05, 4.45, 1.75, 'stripes', 0, 1.7], ['C', 0, 4.41, 3.05, 4.45, 1.75, 'stripes', 0, 1.7], ['K', 4.3, 10.4, 3.05, 4.45, 1.75, 'stripes', 0, 1.7]],
  pictures: { stripes: [360, 120, (g, w, h) => { ground(g, w, h, '#e4e6e2'); (g.fillStyle = '#7d94a3'); for (let x = 0; x < w; x += 18) g.fillRect(x, 0, 9, h); (g.fillStyle = '#5f7381'), g.fillRect(0, h - 12, w, 3); }] },
  glows: [['C', 2.2, 1.3, 3.2, 2.6, 1.8, 0.9], ['M', 4, 1.3, 3, 2.6, 1.8, 0.9], ['M', 12, 1.2, 2.8, 2, 1.7, 1.2]],
};
put(yolk, entrance('M', 16.15, 17.45, 3.1, { wood: 0x4b2e1c, glass: 0.4, light: 0.6, jamb: 0xe6cf95 }));

// ---- yellow frames before cream walls, and the pink shops
const FRAME = 0xedd98d, MILK = 0xece5d2, PINK = 0xd61a78;
const K0 = 4.4, KH = 3.06;
const pink = put({
  name: 'mitropoleos-kouskoura pink', at: AT, seed: 16042, levels: 8, gf: K0, fh: KH, back: 0, first: 9, paint: MILK, worn: 0.15,
  ring: [[-12.9, -25.1, 0], [-2.3, -37.1, 2], [-0.3, -35.6, 2], [1.3, -37.8, 2], [4.1, -35.6, 2], [2.3, -32.6, 2], [2.7, -31.8, 2], [8.2, -31.6, 0], [12.3, -16.6, 1], [1.4, -13.2, 1]], frames: { K: { wall: 8 }, S: { wall: 9 } }, storeys: { 8: [[11.42, 'blind']], 9: [[18.6, 'blind']] },
  plain: [['K', 0, null, -0.8, K0, 0, 0xddd6c5], ['S', 0, null, -0.8, K0, 0, 0xddd6c5]],
  panes: [
    ...up(7, (k) => { const y = K0 + KH * k; return [['S', 1.6, 3.2], ['S', 5, 6.6], ['S', 9.4, 11], ['S', 13, 14.4], ['S', 16.4, 17.6], ['K', 1.4, 3], ['K', 5, 6.6], ['K', 8.6, 10.2]].map(([f, a, z], n) => [f, a, z, y + 0.15, y + 2.35, 0.05, BIG, (n + k) % 3 ? OFFICE : 0, 2, k + 1]); }),
    ['S', 1.9, 4.4, 0.1, 2.9, 0.05, BIG, CLOTHES, 1], ['S', 5.5, 7.3, 0.1, 2.7, 0.05, BIG, CLOTHES, 1], ['S', 11.7, 14.3, 0.1, 2.5, 0.05, BIG, SMALL, 1], ['S', 15.3, 18.3, 0.1, 3, 0.05, BIG, SMALL, 2], ['K', 0.4, 4.6, 0.1, 3, 0.05, BIG, CAFE, 3], ['K', 7.2, 10.8, 0.1, 3, 0.05, BIG, SMALL, 3],
  ],
  boxes: [
    ...up(8, (k) => [['S', 0, 18.6, K0 + KH * k - 0.2, K0 + KH * k + 0.12, 0, 1.2, FRAME], ['K', 0, 11.42, K0 + KH * k - 0.2, K0 + KH * k + 0.12, 0, 1.2, FRAME]]), ...[0, 7.6, 15.1, 18.35].map((u) => ['S', u, u + 0.25, K0, K0 + KH * 7, 0, 1.2, FRAME]), ...[5.6, 11.17].map((u) => ['K', u, u + 0.25, K0, K0 + KH * 7, 0, 1.2, FRAME]),
    ...up(6, (k) => [['S', 3.6 + 4.2 * (k % 3), 4.4 + 4.2 * (k % 3), K0 + KH * k + 1.95, K0 + KH * k + 2.5, 0.05, 0.36, 0xe9e8e4]]),
    // a white frame, and beside it a pink one
    ['S', 0, 1.45, -0.8, 3.9, 0, 0.14, 0xf1efec], ['S', 1.45, 1.9, -0.8, 3.1, 0, 0.2, 0xf1efec], ['S', 4.4, 4.85, -0.8, 3.1, 0, 0.2, 0xf1efec], ['S', 1.45, 4.85, 3, 3.9, 0, 0.22, 0xf1efec], ['S', 1.9, 2, 0, 3, 0.03, 0.14, PINK], ['S', 4.3, 4.4, 0, 3, 0.03, 0.14, PINK], ...up(9, (k) => [['S', 2 + 0.26 * k, 2.02 + 0.26 * k, 0.1, 2.2, 0.06, 0.08, 0xd9cfc4]]), ...up(6, (k) => [['S', 2, 4.3, 0.4 + 0.34 * k, 0.42 + 0.34 * k, 0.06, 0.08, 0xd9cfc4]]),
    ['S', 5, 5.5, -0.8, 3.3, 0, 0.24, PINK], ['S', 7.3, 7.7, -0.8, 3.3, 0, 0.24, PINK], ['S', 5, 7.7, 2.7, 3.5, 0, 0.26, PINK], ['S', 4.85, 7.9, 3.5, 3.9, 0, 0.16, 0xf1efec],
    ['S', 10.9, 11.6, -0.8, 3.8, 0, 0.16, 0xefece4], ['S', 14.3, 15.1, -0.8, 3.8, 0, 0.16, 0xefece4], ['S', 10.9, 15.1, 3.3, 3.9, 0, 0.18, 0xefece4], ['S', 15.1, 18.6, 3, 4, 0, 0.25, 0x26263a], ['K', 0, 5, 3, 3.8, 0, 0.25, 0x33322f], ['K', 6.8, 11.42, 3, 3.8, 0, 0.25, 0x4a4741],
  ],
  rails: up(7, (k) => [['S', 0.25, 18.35, K0 + KH * k + 0.12, 0.95, 1.17, 'bars', 0xe8e3cf], ['K', 0, 11.2, K0 + KH * k + 0.12, 0.95, 1.17, 'bars', 0xe8e3cf]]),
  cloths: [['S', 10.9, 15.1, 3.95, 1.3, 0.45, 0xf5f3ee, 0.2], ['K', 0, 4.9, 3.7, 1.8, 0.7, 0x3a3936, 0.27]],
  boards: [['S', 2, 4.3, 2.2, 3, 0.15, 'heart', 0.5], ['S', 11.7, 14.3, 2.5, 3.28, 0.1, 'script', 0.5], ['S', 15.9, 18, 3.15, 3.85, 0.27, 'olon', 0.7], ['S', 15.35, 18.25, 0.1, 0.75, 0.09, 'grass', 0.1], ['S', 16.6, 17.6, 1.1, 1.8, 0.1, 'card', 0.5]],
  pictures: {
    heart: [240, 84, (g, w, h) => { ground(g, w, h, '#2b2226'), (g.fillStyle = '#ee2f86'), g.beginPath(), g.moveTo(36, 62), g.bezierCurveTo(-4, 34, 14, 10, 36, 28), g.bezierCurveTo(58, 10, 76, 34, 36, 62), g.fill(), says(g, 'MARMALADY', w * 0.63, h * 0.42, w * 0.66, 'plain', 27, '#f4f1ee'), (g.strokeStyle = '#ee3f5f'), (g.lineWidth = 3), g.beginPath(), g.moveTo(w * 0.52, h * 0.78); for (let k = 0; k < 14; k++) g.lineTo(w * (0.53 + 0.028 * k), h * (k % 2 ? 0.84 : 0.72)); g.stroke(); }],
    // a name in handwriting that no photograph lets one read for certain
    script: [260, 78, (g, w, h) => { ground(g, w, h, '#efece4'), (g.fillStyle = '#6d7b74'), g.beginPath(), g.ellipse(w / 2, h, w * 0.5, h * 0.94, 0, Math.PI, 0), g.fill(), (g.strokeStyle = '#ffffff'), (g.lineWidth = 3), (g.lineJoin = 'round'), g.beginPath(); for (let k = 0; k <= 30; k++) { const x = 78 + k * 3.6, y = h * 0.56 + (k % 9 === 0 ? 17 : 7) * Math.sin(k * 1.9); g[k ? 'lineTo' : 'moveTo'](x, y); } g.stroke(); }],
    olon: [240, 80, (g, w, h) => { ground(g, w, h, '#26263a'), says(g, 'ΟΛΟΝ', w * 0.58, h * 0.52, w * 0.7, 'round', 52, '#9a86ee'), (g.fillStyle = '#7b5cf0'), g.beginPath(), g.arc(w * 0.12, h * 0.5, 15, 0, 7), g.fill(); }],
    grass: [290, 65, (g, w, h) => { ground(g, w, h, '#23352a'); for (let k = 0; k < 90; k++) (g.strokeStyle = ['#4f8a3c', '#6fae4c', '#3b6d33'][k % 3]), (g.lineWidth = 2.4), g.beginPath(), g.moveTo(k * 3.3, h), g.lineTo(k * 3.3 + 7 * Math.sin(k * 2.3), h * (0.12 + 0.3 * ((k * 7) % 5) / 5)), g.stroke(); }],
    card: [100, 70, (g, w, h) => { ground(g, w, h, '#5b46c4'), (g.fillStyle = '#d9d2ff'); for (const y of [0.2, 0.4, 0.6]) g.fillRect(w * 0.1, h * y, w * (0.7 - y * 0.4), 5); }],
  },
  glows: [['S', 2.4, 1.2, 3, 2.5, 1.9, 1.8], ['S', 6, 1.2, 3, 2.6, 1.2, 1.7], ['S', 13, 1.2, 3, 2.3, 2, 1.6], ['K', 2.6, 1.2, 3, 2.3, 1.8, 1.2]],
}, entrance('S', 8.2, 10.4, 3, { wood: 0x5a4b38, glass: 0.05, light: 0.5, jamb: 0xe4dcc6 }), entrance('K', 5.2, 6.7, 3, { wood: 0x4a3524, glass: 0.05, light: 0.5, jamb: 0xe4dcc6 }));

// ---- white flats over Kalogirou
const kalogirou = {
  name: 'mitropoleos-kouskoura kalogirou', at: AT, seed: 16043, levels: 8, gf: 4.7, fh: 3.02, back: 0, first: 9, paint: 0xe3dfd6, worn: 0.2,
  ring: [[-22.4, -33, 0], [-9.2, -47.1, 2], [-7.8, -45.7, 2], [-3.9, -49.9, 2], [0.8, -45.5, 2], [-2.8, -41.7, 2], [-0.2, -39.3, 2], [-2.3, -37.1, 0], [-12.9, -25.1, 1]], frames: { S: { wall: 8 } }, storeys: { 8: [[12.36, 'blind']] },
  plain: [['S', 0, null, -0.8, 4.7, 0, 0xa8a59d]],
  panes: [...up(7, (k) => [[1.4, 3.2], [5, 6.6], [8, 9.8]].map(([a, z], n) => ['S', a, z, 4.85 + 3.02 * k, 7.05 + 3.02 * k, 0.05, BIG, (n + k) % 3 ? OFFICE : 0, 2, k + 1])), ['S', 0.2, 1.9, 0.1, 3.3, 0.05, BIG, SMALL, 1], ['S', 2.9, 5, 0.1, 3.3, 0.05, BIG, CLOTHES, 1], ['S', 5.8, 7.8, 0.1, 3.3, 0.05, BIG, CLOTHES, 1], ['S', 8.6, 10.2, 0.1, 3.3, 0.05, BIG, CLOTHES, 1]],
  boxes: [
    ...up(7, (k) => [['S', 0, 5.8, 4.6 + 3.02 * k, 4.82 + 3.02 * k, 0, 1.2, 0xefece6], ['S', 5.8, 10.6, 4.6 + 3.02 * k, 4.82 + 3.02 * k, 0, 1.5, 0xefece6]]), ['S', 0, 12.36, 25.8, 26.1, 0, 1, 0xefece6],
    ...[[0, 0.2], [1.9, 2.9], [5, 5.8], [7.8, 8.6], [10.2, 10.6]].map(([a, z]) => ['S', a, z, -0.8, 4.2, 0, 0.3, 0xb9b7b0]), ['S', 0, 10.4, 3.3, 4.2, 0, 0.25, 0x2a2827],
  ],
  // the end of the balconies is round
  rounds: up(7, (k) => [['S', 10.6, 0, 1.5, 4.6 + 3.02 * k, 4.82 + 3.02 * k, 0xefece6, 0, 90]]),
  rails: up(7, (k) => [['S', 0, 5.8, 4.82 + 3.02 * k, 0.95, 1.17, 'bars', 0x8c8984], ['S', 5.8, 10.7, 4.82 + 3.02 * k, 0.95, 1.47, 'bars', 0x8c8984]]),
  cloths: [['S', 0.3, 5.6, 4.55, 1.9, 1.35, 0x2a2828, 0.3]],
  boards: [['S', 1.7, 4.2, 3.35, 4.4, 0, 'mark', 0.25, 'cloth'], ['S', 5.6, 8, 3.45, 3.95, 0.33, 'name', 0.4]],
  pictures: {
    mark: [250, 130, (g, w, h) => { ground(g, w, h, '#2a2828'), (g.strokeStyle = '#f2f0ec'), (g.lineWidth = 9), (g.lineJoin = 'miter'), g.beginPath(), g.moveTo(w * 0.52, h * 0.1), g.lineTo(w * 0.33, h * 0.1), g.lineTo(w * 0.45, h * 0.31), g.lineTo(w * 0.33, h * 0.52), g.lineTo(w * 0.52, h * 0.52), g.moveTo(w * 0.68, h * 0.1), g.lineTo(w * 0.54, h * 0.31), g.lineTo(w * 0.68, h * 0.52), g.stroke(), says(g, 'KALOGIROU', w / 2, h * 0.8, w * 0.7, 'plain', 28, '#f2f0ec'); }],
    name: plate(240, 50, '#2a2827', [['KALOGIROU', 0.52, 'plain', 34, '#8f8c88']]),
  },
  glows: [['S', 4, 1.2, 3, 2.2, 1.9, 1.5], ['S', 8, 1.2, 3, 2.2, 1.9, 1.5]],
};
put(kalogirou, entrance('S', 10.65, 12.3, 3.3, { wood: 0x1f1e1e, glass: 0.05, light: 0.6, jamb: 0xd9d6cf }));

export const PORTRAITS = { '22_27': { 24956: palace, 20465: bank, 20478: yolk, 16042: pink, 16043: kalogirou } };
