// Where Τσιμισκή meets Ορβήλου and the old streets of Λαδάδικα, measured on two panoramas of August 2026 (mapillary 1601839778199249, 1853117445668849); their places in the lists are 5 m off, found again from the corners of the houses.
// The map has houses where they show a fenced plot and an open square: those are built as a fence and as a pavement. Left out: the faces on the posters of the café and on the painted wall.
import { BIG, CAFE, OFFICE, SMALL, DOOR, ground, plate, says } from './draw.js';

const AT = [-268, -364], up = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat();
const far = (ring, i) => { const a = ring[i], b = ring[(i + 1) % ring.length]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
const bare = (ring, ...walls) => Object.fromEntries(walls.map((i) => [i, [[far(ring, i), 'blind']]]));
const all = (ring) => bare(ring, ...ring.keys());
/** Scrawls that say nothing. */
const scrawl = (g, x, y, w, h, cols, seed = 1) => { let r = seed; const next = () => (r = (r * 16807) % 2147483647) / 2147483647; g.lineCap = 'round'; for (const col of cols) { (g.strokeStyle = col), (g.lineWidth = 3 + next() * 7), g.beginPath(); let a = x + next() * w * 0.4; g.moveTo(a, y + next() * h); for (let k = 0; k < 6; k++) (a += (w * 0.6) / 6), g.quadraticCurveTo(a - 8 + next() * 20, y + next() * h, a, y + next() * h); g.stroke(); } };

// ---- the café: a front of glass under a long roof
const GREY = 0x8d9193, COAL = 0x2b2c2d, cRing = [[7.6, -11.7, 2], [13.8, -16.7, 1], [25.6, -4.1, 1], [23, -0.4, 1]], CT = far(cRing, 3), CE = far(cRing, 2), BAYS = [[0.7, 3.5], [3.6, 7.5], [7.6, 11.4], [11.5, 15], [15.1, 17.7]];
const cafe = {
  name: 'tsimiski-orvilou cafe', at: AT, seed: 26542, levels: 2, gf: 4.1, fh: 4.3, back: 0, first: 9, paint: 0xcdbda0, worn: 0.2, ring: cRing, frames: { E: { wall: 2 }, T: { wall: 3 } }, storeys: all(cRing),
  plain: [['T', 0, null, -0.8, 4.1, 0, 0x383634], ['E', 0, null, -0.8, 4.1, 0, 0xb3a58e, 0.7]],
  panes: [
    ...BAYS.map(([a, z]) => ['T', a + 0.08, z - 0.08, 6.45, 8.2, 0.06, BIG, OFFICE, 1, 1]), ...BAYS.slice(1, 4).map(([a, z]) => ['T', a + 0.1, z - 0.1, 4.2, 6.3, 0.05, BIG, CAFE, 3, 1]),
    ['T', 4.6, 7, 0.9, 3, 0.05, BIG, CAFE, 2], ['T', 7.6, 8.9, 0, 3, 0.05, BIG, CAFE, 1], ['T', 9, 10.4, 0, 3, 0.05, DOOR], ['T', 11, 14.6, 0.5, 3, 0.05, BIG, CAFE, 3], ['T', 15, 18.4, 0.5, 3, 0.05, BIG, CAFE, 3],
  ],
  boxes: [
    ['T', -0.2, CT + 0.3, 8.25, 8.65, -1, 0.7, GREY], ['T', -0.2, CT + 0.3, 8.65, 8.8, -1, 0.75, 0x4a4641], ['T', 0.5, 17.8, 6.3, 6.45, 0, 0.16, GREY], ['T', 0.5, 17.8, 4.05, 4.2, 0, 0.16, COAL], ...[0.55, 3.45, 7.45, 11.35, 14.95, 17.6].map((u) => ['T', u, u + 0.2, 4.1, 8.25, 0, 0.16, GREY]),
    // the frames of the seats before it, open in the middle
    ...[[0.2, 6.9], [10.6, 18.8]].flatMap(([a, z]) => [['T', a, z, -0.3, 0.45, 3.1, 3.2, COAL], ['T', a, z, 1.28, 1.36, 3.1, 3.2, COAL], ['T', a, z, 2.75, 2.87, 3.08, 3.2, COAL], ['T', a, a + 0.1, -0.3, 1.3, 0.2, 3.1, COAL], ['T', z - 0.1, z, -0.3, 1.3, 0.2, 3.1, COAL], ...up(3, (k) => { const u = a + ((z - a - 0.14) * k) / 2; return [['T', u, u + 0.14, -0.3, 2.87, 3.05, 3.2, COAL], ['T', u, u + 0.12, 2.75, 2.87, 0, 3.05, COAL]]; })]),
  ],
  cloths: [['T', 0.3, 18.3, 4.05, 2.1, 0.4, 0x6d7072]], rails: [['T', 0.3, 6.8, 0.45, 0.85, 3.15, 'glass', 0xb8bdba], ['T', 10.7, 18.7, 0.45, 0.85, 3.15, 'glass', 0xb8bdba]],
  boards: [['T', 0.8, 3.4, 4.2, 6.3, 0.08, 'rose', 0.3], ['T', 15.2, 17.6, 4.2, 6.3, 0.08, 'ice', 0.3], ['T', 1.3, 4.3, 0.2, 3.1, 0.07, 'red', 0.4], ['T', 11.2, 13, 0.62, 1.12, 3.2, 'name'], ['E', 0, CE, -0.3, 4.4, 0.05, 'stone', 0.05]],
  pictures: {
    rose: [190, 150, (g, w, h) => { const f = g.createLinearGradient(0, 0, w, h); f.addColorStop(0, '#9a7fa0'), f.addColorStop(0.5, '#d9b4bf'), f.addColorStop(1, '#b7919f'), (g.fillStyle = f), g.fillRect(0, 0, w, h), (g.fillStyle = '#efd9d2'), g.beginPath(), g.ellipse(w * 0.66, h * 0.74, 44, 24, -0.5, 0, 7), g.fill(), (g.fillStyle = '#c98f94'), g.beginPath(), g.ellipse(w * 0.62, h * 0.6, 16, 24, 0.3, 0, 7), g.fill(), says(g, 'to day', w * 0.2, h * 0.5, w * 0.32, 'round', 22, '#c5202f'), says(g, 'licious', w * 0.53, h * 0.5, w * 0.34, 'round', 22, '#ffffff'); }],
    ice: [170, 150, (g, w, h) => { const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#8f9092'), f.addColorStop(1, '#3b3c3e'), (g.fillStyle = f), g.fillRect(0, 0, w, h), (g.fillStyle = '#c8b49a'), g.beginPath(), g.moveTo(w * 0.42, h * 0.52), g.lineTo(w * 0.7, h * 0.52), g.lineTo(w * 0.56, h * 0.95), g.fill(), (g.fillStyle = '#f0ece6'); for (const [x, y] of [[0.48, 0.46], [0.63, 0.46], [0.56, 0.32]]) g.beginPath(), g.arc(w * x, h * y, 17, 0, 7), g.fill(); says(g, 'to day', w * 0.18, h * 0.86, w * 0.3, 'round', 18, '#e23a45'); }],
    red: [180, 174, (g, w, h) => { ground(g, w, h, '#6f2320'), (g.strokeStyle = '#d9b9a8'), (g.lineWidth = 3), g.beginPath(), g.moveTo(w * 0.28, h * 0.5), g.lineTo(w * 0.34, h * 0.78), g.lineTo(w * 0.6, h * 0.78), g.lineTo(w * 0.66, h * 0.5), g.closePath(), g.moveTo(w * 0.8, h * 0.6), g.arc(w * 0.68, h * 0.62, 14, -1.3, 1.6), g.stroke(), (g.fillStyle = '#d9b9a8'), g.fillRect(w * 0.12, h * 0.14, w * 0.4, 7), g.fillRect(w * 0.12, h * 0.22, w * 0.28, 5); }],
    name: [180, 50, (g, w, h) => { ground(g, w, h, '#3b3d3d'), says(g, 'to day', w * 0.27, h * 0.52, w * 0.4, 'round', 28, '#d3333f'), says(g, 'licious', w * 0.68, h * 0.52, w * 0.42, 'round', 28, '#f1f1ef'); }],
    stone: [240, 250, (g, w, h) => { ground(g, w, h, '#b5a68d'); for (let y = 0, k = 0; y < h; y += 13, k++) for (let x = -(k % 3) * 9; x < w; x += 24) (g.fillStyle = ['#a8977c', '#c2b498', '#9c8469', '#b98f6d', '#cabda4'][(k * 3 + x * 7 + 700) % 5]), g.fillRect(x, y, 22, 11); (g.fillStyle = '#8d6a50'), g.beginPath(), g.arc(w * 0.5, h * 0.52, 58, Math.PI, 0), g.lineTo(w * 0.5 + 58, h), g.lineTo(w * 0.5 - 58, h), g.fill(), (g.fillStyle = '#23282a'), g.beginPath(), g.arc(w * 0.5, h * 0.52, 46, Math.PI, 0), g.lineTo(w * 0.5 + 46, h * 0.9), g.lineTo(w * 0.5 - 46, h * 0.9), g.fill(), (g.fillStyle = '#77736a'), g.fillRect(w * 0.5 - 46, h * 0.52, 92, 5), g.fillRect(w * 0.5 - 2, h * 0.3, 4, h * 0.6); }],
  },
  glows: [['T', 3.5, 1.6, 3.2, 3, 2, 1.4], ['T', 9.5, 1.6, 3.2, 3, 2, 1.6], ['T', 15.5, 1.6, 3.2, 3, 2, 1.4]],
};

// ---- the block of flats in bare concrete, on pillars, with Kalo Tagas under it
const SAND = 0xcfc5ae, RIB = 0xbdb29a, PALE = 0xe9e7df, INK = 0x1f1f1f, fRing = [[-4.3, 8.9, 1], [5.2, 15.8, 1], [-0.5, 26.8, 0], [-12, 14.5, 1]], FT = far(fRing, 0), FE = far(fRing, 1), FW = far(fRing, 3), FG = 5.5, FH = 3.05;
const holes = { T: [[0.7, 2.3], [4.2, 7.2], [9.3, 10.9]], E: [[0.8, 2], [3.4, 4.7], [6.2, 7.5], [8.9, 11.6]], W: [[0.9, 2.3], [3.8, 6], [7.4, 8.7]] }, ribs = { T: [0, 3.4, 7.9, FT - 0.35], E: [0, 2.6, 8.1, FE - 0.35], W: [0, 3, 6.5, FW - 0.35] };
const flats = {
  name: 'tsimiski-orvilou flats', at: AT, seed: 29279, levels: 9, gf: FG, fh: FH, back: 0, first: 9, paint: SAND, worn: 0.3, ring: fRing, frames: { T: { wall: 0 }, E: { wall: 1 }, W: { wall: 3 } }, storeys: all(fRing),
  plain: ['T', 'E', 'W'].map((f) => [f, 0, null, -0.8, FG, 0, 0x4d4841]),
  panes: [
    ...Object.entries(holes).flatMap(([f, l]) => l.flatMap(([a, z], n) => up(8, (k) => [[f, a, z, FG + FH * k + ((k * 3 + n) % 4 ? 0.95 : 0.4), FG + FH * k + 2.6, 0.06, BIG, OFFICE, z - a > 2 ? 2 : 1, k + 1]]))),
    ['T', 1, 6.8, 0.1, 2.9, 0.05, BIG, CAFE, 4], ['E', 0.8, 5.6, 0.3, 2.7, 0.05, BIG, CAFE, 3], ['E', 6.4, 11.6, 0.3, 2.7, 0.05, BIG, CAFE, 3], ['W', 1, 8.4, 0.3, 2.7, 0.05, BIG, CAFE, 4],
  ],
  boxes: [
    ...Object.entries(ribs).flatMap(([f, l]) => l.map((u) => [f, u, u + 0.35, FG, FG + 8 * FH, 0, 0.14, RIB])), ...[['T', FT], ['E', FE], ['W', FW]].flatMap(([f, l]) => [...up(9, (k) => [[f, 0, l, FG + FH * k - 0.12, FG + FH * k + 0.18, 0, 0.12, RIB]]), [f, 0, l, FG + 8 * FH, FG + 8 * FH + 0.5, -0.2, 0.2, RIB]]),
    ...Object.entries(holes).flatMap(([f, l]) => l.flatMap(([a, z], n) => up(8, (k) => [...((k + n * 2) % 3 === 1 ? [[f, a, z, FG + FH * k + 0.22, FG + FH * k + 0.92, 0, 0.09, PALE]] : []), ...((k * 5 + n * 3) % 4 === 1 ? [[f, z + 0.05, z + 0.85, FG + FH * k + 1, FG + FH * k + 1.6, 0, 0.42, 0xe3e1da]] : [])]))),
    ...[['T', 0], ['T', 7], ['T', FT - 0.7], ['E', 0], ['E', 5.7], ['E', FE - 0.7], ['W', 0], ['W', FW - 0.7]].map(([f, u]) => [f, u, u + 0.7, -0.8, FG, 0, 0.35, SAND]), ['T', 0, 6.9, 3.35, 3.55, 0, 2.2, INK], ['T', 0, 6.9, 3.35, 3.5, 2.2, 2.26, PALE], ['E', 0.3, FE, 2.85, 3.05, 0, 2, INK], ['E', 0.3, FE, 2.85, 3, 2, 2.06, PALE], ['T', 7.7, 11, -0.8, 2.9, 0, 0.15, 0xb9b1a1],
  ],
  boards: [['T', 7.7, 11, 2.95, 5.4, 0.37, 'tagas', 0.7], ['T', 8.4, 9.6, 0, 2.3, 0.17, 'metal', 0.05]],
  pictures: {
    tagas: [264, 196, (g, w, h) => { ground(g, w, h, '#1f1f1f'), (g.strokeStyle = '#ece7db'), (g.lineWidth = 5), g.beginPath(), g.ellipse(w * 0.24, h * 0.55, 23, 34, 0, 0, 7), g.moveTo(w * 0.24 + 10, h * 0.3), g.arc(w * 0.24, h * 0.3, 10, 0, 7), g.moveTo(w * 0.24, h * 0.4), g.lineTo(w * 0.24, h * 0.72), g.stroke(), says(g, 'Kalo', w * 0.58, h * 0.42, w * 0.34, 'slab', 44, '#ece7db'), says(g, 'tagas', w * 0.62, h * 0.66, w * 0.42, 'slab', 44, '#ece7db'); }],
    metal: [70, 130, (g, w, h) => { ground(g, w, h, '#8f897c'), (g.fillStyle = '#7b7569'), g.fillRect(6, 6, w - 12, h - 6), (g.fillStyle = '#33302b'), g.fillRect(w * 0.76, h * 0.5, 5, 14); }],
  },
  street: [['mulberry', 'T', 5.2, 3.2, 1.15]],
  glows: [['T', 4, 1.4, 3, 3, 2, 1.5], ['T', 9.4, 1.2, 3, 2, 2, 0.9], ['E', 3.5, 1.4, 3, 2.6, 2, 1.4], ['E', 9, 1.4, 3, 2.6, 2, 1.4]],
};

// ---- the cream house of the gyros and the white one beside it: the map has them as one
const CREAM = 0xe9e1cb, WHITE = 0xf6f7f7, GREEN = 0x3f6d5e, wRing = [[9.5, 18.9, 1], [22.6, 28.4, 1], [19.9, 33.9, 0], [6.9, 24.1, 1]], WT = far(wRing, 0), WS = far(wRing, 3), CUT = 7.4, tall = [1.3, 3.7, 6.1];
const pair = {
  name: 'tsimiski-orvilou pair', at: AT, seed: 22441, levels: 4, gf: 5.3, fh: 3.2, back: 0, first: 9, paint: CREAM, worn: 0.1, ring: wRing, frames: { T: { wall: 0 }, S: { wall: 3 } }, storeys: all(wRing),
  plain: [['T', 0, CUT, -0.8, 4.5, 0, 0x24494a], ['T', 0, CUT, 4.5, 5.3, 0, CREAM], ['T', CUT, null, -0.8, 14.9, 0, WHITE], ['S', 0, null, -0.8, 14.9, 0, 0xcdbfa6, 0.6]],
  panes: [
    ...tall.flatMap((u) => up(2, (k) => [['T', u - 0.5, u + 0.5, 5 + 3.9 * k, 7.9 + 3.9 * k, 0.05, BIG, OFFICE, 1, k + 1]])),
    ['T', 8.4, 11.2, 6.1, 8.1, 0.05, BIG, OFFICE, 2, 1], ['T', 12.1, 13.6, 6.1, 8.1, 0.05, BIG, OFFICE, 2, 1], ['T', 14, 15.3, 6.1, 8.1, 0.05, BIG, OFFICE, 1, 1], ...up(2, (k) => [['T', 8.6, 11.3, 9.5 + 3.2 * k, 11.4 + 3.2 * k, 0.05, BIG, OFFICE, 2, k + 2], ['T', 12.1, 15.6, 9.5 + 3.2 * k, 11.4 + 3.2 * k, 0.05, BIG, OFFICE, 3, k + 2]]),
    ['T', 0.5, 1.8, 1, 2.9, 0.05, BIG, CAFE, 1], ['T', 2.4, 4.6, 0, 2.9, 0.05, BIG, CAFE, 2], ['T', 5.1, 6.9, 0.8, 2.9, 0.05, BIG, CAFE, 2], ['T', 8, 11.4, 0.8, 3.6, 0.05, BIG, SMALL, 3], ['T', 12, 13.9, 0, 3.6, 0.05, DOOR],
  ],
  boxes: [
    ...tall.flatMap((u) => up(2, (k) => [['T', u - 0.75, u - 0.5, 4.95 + 3.9 * k, 8.1 + 3.9 * k, 0, 0.3, 0xffffff], ['T', u + 0.5, u + 0.75, 4.95 + 3.9 * k, 8.1 + 3.9 * k, 0, 0.3, 0xffffff], ['T', u - 0.75, u + 0.75, 7.9 + 3.9 * k, 8.1 + 3.9 * k, 0, 0.3, 0xffffff]])), ['T', 0, CUT, 13.4, 13.9, 0, 0.45, 0xf4efdf],
    ['T', CUT, WT + 0.1, 4.2, 5.1, 0, 1.2, WHITE], ['T', CUT, WT, 14.6, 15.2, -0.2, 0.15, WHITE], ['T', CUT - 0.1, CUT + 0.1, -0.8, 14.9, 0, 0.08, 0xdedfdd], ['T', 14.1, 15.7, 0, 3.6, 0, 0.08, 0xfafafa], ['T', 8.5, 9.3, 5.15, 5.75, 0, 0.45, 0xdcdad3], ['T', 9.7, 10.5, 5.15, 5.75, 0, 0.45, 0xdcdad3], ['T', 11.4, 11.95, 0, 0.6, 0.2, 0.7, 0x3b3b3a], ['T', 15.3, 15.85, 0, 0.6, 0.2, 0.7, 0x3b3b3a],
  ],
  rounds: [['T', 11.67, 0.45, 0.36, 0.7, 1.7, 0x5c7a42], ['T', 15.57, 0.45, 0.36, 0.7, 1.7, 0x5c7a42]],
  cloths: [['T', 0, CUT - 0.1, 4.7, 2.3, 1.4, 0x5c5a58]], rails: tall.flatMap((u) => up(2, (k) => [['T', u - 0.5, u + 0.5, 5 + 3.9 * k, 1.1, 0.24, 'ornate', GREEN]])),
  boards: [['T', 0.5, 3.4, 3.45, 4.5, 0, 'bouk', 0.3, 'cloth'], ['T', 4.1, 7, 3.45, 4.5, 0, 'bouk', 0.3, 'cloth'], ['T', 13.9, 15.5, 9.55, 11.35, 0.09, 'bill', 0.1], ['S', 0.15, WS - 0.15, 5.7, 14.7, 0.05, 'cheese', 0.12]],
  pictures: {
    bouk: [280, 170, (g, w, h) => { ground(g, w, h, '#5c5a58'), says(g, 'ΓΥΡΑΔΙΚΟ', w * 0.56, h * 0.2, w * 0.5, 'round', 26, '#f2f0ea'); g.save(), g.transform(1, 0, -0.16, 1, 16, 0), says(g, 'μπουκιά', w * 0.5, h * 0.5, w * 0.84, 'fat', 52, '#f2f0ea'), says(g, 'μπουκιά', w * 0.54, h * 0.8, w * 0.84, 'fat', 52, '#f2f0ea'), g.restore(); }],
    bill: [120, 135, (g, w, h) => { ground(g, w, h, '#f4e9e8'), (g.fillStyle = '#e58d9c'), g.fillRect(6, 6, w - 12, 12), g.beginPath(), g.arc(w * 0.26, h * 0.5, 20, 0, 7), g.fill(), (g.fillStyle = '#6b6468'); for (let k = 0; k < 6; k++) g.fillRect(w * 0.5, h * 0.26 + k * 12, w * 0.4, 4); }],
    cheese: [330, 540, (g, w, h) => {
      ground(g, w, h, '#83a095'), (g.fillStyle = '#c9a95a'), g.beginPath(), g.moveTo(w * 0.1, h * 0.3), g.lineTo(w * 0.62, h * 0.2), g.lineTo(w * 0.94, h * 0.36), g.lineTo(w * 0.94, h * 0.42), g.lineTo(w * 0.4, h * 0.38), g.fill(), (g.fillStyle = '#3f5566'), g.beginPath(), g.moveTo(w * 0.1, h * 0.3), g.lineTo(w * 0.94, h * 0.42), g.lineTo(w * 0.94, h * 0.44), g.lineTo(w * 0.1, h * 0.33), g.fill();
      (g.fillStyle = '#d9b755'), g.fillRect(w * 0.12, h * 0.84, w * 0.74, h * 0.1), (g.fillStyle = '#e8d48e'), g.beginPath(), g.moveTo(w * 0.12, h * 0.84), g.lineTo(w * 0.26, h * 0.79), g.lineTo(w * 0.96, h * 0.79), g.lineTo(w * 0.86, h * 0.84), g.fill(), (g.fillStyle = '#e6dfc8'), g.fillRect(w * 0.7, h * 0.52, w * 0.2, h * 0.2);
      ['ΤΥΡΙΑ', 'ΚΑΣΕΡΙΑ', 'ΒΟΥΤΥΡΑ', 'ΚΕΦΑΛΟΤΥΡΙΑ', 'ΓΡΑΒΙΕΡΕΣ'].forEach((s, k) => says(g, s, w * 0.36, h * (0.49 + k * 0.058), w * 0.6, 'plain', 34, '#efe9d6'));
      g.globalAlpha = 0.35, scrawl(g, 0, 0, w, h * 0.2, ['#b9684c', '#d8cdb2', '#a9b7a8'], 5), g.globalAlpha = 1;
    }],
  },
  street: [['clear', 'T', 8, 3, 9, 'tree'], ['mulberry', 'T', 6.8, 3, 1.4]],
  glows: [['T', 3.6, 1.4, 3, 3, 2, 1.7], ['T', 9.8, 1.4, 3, 2.6, 2, 1.5], ['T', 13, 1.4, 3, 1.6, 2, 1.4]],
};

// ---- the plot behind the fence of dark sheets
const slats = [420, 130, (g, w, h) => { ground(g, w, h, '#4d4b46'); for (let y = 0; y < h; y += 7) (g.fillStyle = y % 14 ? '#3b3935' : '#5d5a53'), g.fillRect(0, y, w, 3); g.globalAlpha = 0.45, scrawl(g, 10, 45, w * 0.9, 70, ['#3f6277', '#7a4038', '#56705c', '#6d6780'], 9), g.globalAlpha = 1, (g.fillStyle = '#34322f'); for (const x of [0, 0.33, 0.66]) g.fillRect(w * x, 0, 4, h); }];
const fence = (seed, ring, ...walls) => ({
  name: `tsimiski-orvilou fence ${seed}`, at: AT, seed, levels: 1, gf: 3.2, fh: 3, back: 0, first: 9, paint: 0x4d4b46, worn: 0.5, ring, frames: Object.fromEntries(walls.map((i, k) => ['TSU'[k], { wall: i }])), storeys: all(ring),
  boards: walls.map((i, k) => ['TSU'[k], 0, far(ring, i), -0.2, 3.15, 0.05, 'slats']), boxes: walls.map((i, k) => ['TSU'[k], 0, far(ring, i), 3.1, 3.22, -0.05, 0.08, 0x2f2d2a]), pictures: { slats },
});
const nearFence = fence(26543, [[-4.7, -26.3, 0], [-1.7, -29.5, 1], [5.6, -22.8, 1], [2.6, -19.5, 1]], 3, 2), farFence = fence(26544, [[-16.5, -30.1, 1], [-10, -37.1, 1], [-1.7, -29.5, 0], [-4.7, -26.3, 1], [-6.3, -27.7, 1], [-9.2, -24.9, 1]], 5, 3, 4);
nearFence.street = [['clear', 'T', 5, 2.5, 3, 'tree'], ['mulberry', 'T', 5.5, 2.6, 1.3]];

// ---- the old storehouses under the trees. The leaves hide all but their feet
const STONE = 0xa39e92, sRing = [[-32.5, 29.6, 1], [-12, 14.5, 1], [-6.2, 20.8, 0], [-23.7, 36.2, 0]], oRing = [[-29.5, 17.2, 1], [-38, -3.9, 0], [-32.5, -6.8, 1], [-20.1, 11.1, 1]];
const arch = [150, 180, (g, w, h) => { ground(g, w, h, '#a39e92'), (g.fillStyle = '#857263'), g.beginPath(), g.arc(w / 2, w * 0.5, w * 0.49, Math.PI, 0), g.lineTo(w * 0.99, h), g.lineTo(w * 0.01, h), g.fill(), (g.fillStyle = '#4a3b2e'), g.beginPath(), g.arc(w / 2, w * 0.5, w * 0.38, Math.PI, 0), g.lineTo(w * 0.88, h), g.lineTo(w * 0.12, h), g.fill(), (g.fillStyle = '#382c22'); for (let x = 0.2; x < 0.88; x += 0.1) g.fillRect(w * x, w * 0.5, 2, h); g.fillRect(w * 0.12, w * 0.5, w * 0.76, 5); }];
const store = (seed, ring, ...walls) => {
  const list = walls.map((i, k) => ['TS'[k], far(ring, i)]), doors = list.flatMap(([f, l]) => { const n = Math.max(1, Math.round(l / 4.4)); return up(n, (k) => [[f, (l * (k + 0.5)) / n]]); });
  return {
    name: `tsimiski-orvilou store ${seed}`, at: AT, seed, levels: 1, gf: 4.4, fh: 3, back: 0, first: 9, paint: STONE, worn: 0.25, style: 1, ring, frames: Object.fromEntries(walls.map((i, k) => ['TS'[k], { wall: i }])), storeys: all(ring),
    plain: list.map(([f]) => [f, 0, null, -0.8, 4.4, 0.01, STONE, 0.25]),
    boxes: list.flatMap(([f, l]) => [[f, 0, l, 4.1, 4.4, 0, 0.18, 0x8a8074], [f, 0, l, -0.8, 0.4, 0, 0.08, 0x9a8c74]]), boards: doors.map(([f, u]) => [f, u - 1.15, u + 1.15, 0, 2.9, 0.06, 'arch']), pictures: { arch },
  };
};

// ---- across the side street: the open square, the painted wall behind it and the new hotel
const square = { name: 'tsimiski-orvilou square', at: AT, seed: 26546, levels: 1, gf: 0.3, fh: 3, back: 0, first: 9, paint: 0xa19c92, ring: [[27.3, -11.1, 1], [39, -25.5, 1], [49.9, -14.5, 1], [40.5, 0.5, 1]], frames: { T: { wall: 3 }, W: { wall: 0 } }, storeys: all([[27.3, -11.1], [39, -25.5], [49.9, -14.5], [40.5, 0.5]]), pictures: {}, rails: [['T', 0.4, 6.4, 0.3, 0.9, -0.3, 'bars', 0x3a3a38], ['T', 10.6, 17.2, 0.3, 0.9, -0.3, 'bars', 0x3a3a38]], boxes: [['T', 7.4, 8.9, 0.3, 1.5, -1, -0.4, 0xc9c9c4], ...up(5, (k) => [['W', 1.4 + 1.5 * k, 2.7 + 1.5 * k, 0.3, 1.45, -1.6, -0.5, 0x2f5a44], ['W', 1.35 + 1.5 * k, 2.75 + 1.5 * k, 1.45, 1.6, -1.65, -0.45, 0x26483a]])] };
const mRing = [[49.9, -14.5, 1], [36.7, -27.7, 1], [46.9, -38, 0], [56.8, -29.4, 1]], MT = far(mRing, 0), ME = far(mRing, 3), OCHRE = 0xdcc8a2;
const mural = {
  name: 'tsimiski-orvilou mural', at: AT, seed: 26545, levels: 9, gf: 4.4, fh: 3.1, back: 0, first: 9, paint: OCHRE, worn: 0.4, ring: mRing, frames: { T: { wall: 0 }, E: { wall: 3 } }, storeys: all(mRing),
  panes: up(8, (k) => [2.2, 5.2, 9, 13].map((u) => ['E', u, u + 1.3, 5.3 + 3.1 * k, 6.9 + 3.1 * k, 0.05, BIG, OFFICE, 1, k + 1])),
  boxes: [...up(8, (k) => [['T', 0, MT, 4.4 + 3.1 * k, 4.52 + 3.1 * k, 0, 0.05, 0xa8987a]]), ['T', 0, MT, 29, 29.5, -0.2, 0.15, 0xc9b590]],
  boards: [['T', 0.6, MT - 2.4, 4.6, 26, 0.04, 'wall', 0.05], ['T', 0.2, MT - 0.2, 0, 4.4, 0.05, 'tags', 0.05]],
  pictures: {
    wall: [390, 520, (g, w, h) => {
      ground(g, w, h, '#dcc8a2'), (g.strokeStyle = '#77716a'), (g.lineWidth = 3);
      for (const x of [0.12, 0.3, 0.42]) for (let y = 0; y < h * 0.6; y += 20) g.beginPath(), g.ellipse(w * x + 10 * Math.sin(y / 46), y, 7, 12, 0.4 * Math.sin(y / 30), 0, 7), g.stroke();
      (g.fillStyle = '#c98a72'), g.beginPath(), g.ellipse(w * 0.55, h * 0.5, 84, 52, -0.2, 0, 7), g.fill(), (g.strokeStyle = '#8c4b40'); for (let k = 1; k < 6; k++) g.beginPath(), g.ellipse(w * 0.55, h * 0.5, 15 * k, 9 * k, -0.2 + k * 0.25, 0.4, 5.6), g.stroke();
      (g.fillStyle = '#c08a4e'), g.fillRect(w * 0.42, h * 0.86, w * 0.58, h * 0.14), (g.fillStyle = '#8d8794'), g.beginPath(), g.moveTo(w * 0.08, h), g.quadraticCurveTo(w * 0.16, h * 0.72, w * 0.42, h * 0.72), g.quadraticCurveTo(w * 0.66, h * 0.82, w * 0.62, h), g.fill(), (g.strokeStyle = '#e4dccb'), (g.lineWidth = 2.5); for (let k = 0; k < 26; k++) g.beginPath(), g.arc(w * (0.2 + ((k * 37) % 40) / 100), h * (0.8 + ((k * 23) % 18) / 100), 5 + (k % 4) * 2, 0, 5), g.stroke();
      (g.strokeStyle = '#f0ead9'), (g.lineWidth = 9), g.beginPath(), g.moveTo(w * 0.86, 0), g.quadraticCurveTo(w * 0.83, h * 0.3, w * 0.87, h * 0.62), g.stroke();
    }],
    tags: [420, 100, (g, w, h) => { ground(g, w, h, '#a99a94'), scrawl(g, 0, 10, w * 0.6, 80, ['#5fa39a', '#b65b7c', '#f0ece4', '#3f4f74'], 3), scrawl(g, w * 0.4, 5, w * 0.6, 40, ['#d98a4e', '#6d4a7e', '#f0ece4'], 7), scrawl(g, w * 0.4, 50, w * 0.6, 45, ['#c9d06a', '#7da7c4', '#33363c', '#f0ece4'], 11); }],
  },
};
const PANEL = 0xaca79f, SEAM = 0x7f7b75, SLABS = 0xc9cacb, hRing = [[69.9, -9.9, 1], [73.2, -13.4, 0], [80.2, -6.5, 0], [65.3, 7.8, 0], [55.2, 21.3, 1], [45.4, 14.3, 1], [44.6, 9.5, 1], [59.1, -15.8, 1]], HP = far(hRing, 6), HC = far(hRing, 5), HT = far(hRing, 4), HG = 6.4, HF = 3.15;
const rooms = [...up(9, (k) => [['P', 1.2 + 3.2 * k]]), ['C', 1.9], ...up(3, (k) => [['T', 1.6 + 3.9 * k]])];
const hotel = {
  name: 'tsimiski-orvilou hotel', at: AT, seed: 12171, levels: 8, gf: HG, fh: HF, back: 0, first: 9, paint: PANEL, ring: hRing, frames: { T: { wall: 4 }, C: { wall: 5 }, P: { wall: 6 } }, storeys: bare(hRing, 0, 4, 5, 6, 7),
  plain: [['P', 0, null, -0.8, HG, 0, 0x5b5d5f], ['C', 0, null, -0.8, HG, 0, 0x6b6c6d], ['T', 0, null, -0.8, HG, 0, 0x5b5d5f]],
  panes: [...rooms.flatMap(([f, u], n) => up(7, (k) => [[f, u + ((k * 5 + n) % 3) * 0.12, u + 0.95 + ((k * 5 + n) % 3) * 0.12, HG + HF * k + 0.35, HG + HF * k + 2.8, 0.05, BIG, OFFICE, 1, k + 1]])), ...up(8, (k) => [['P', 1.3 + 3.55 * k, 3.5 + 3.55 * k, 0.1, 4.9, 0.05, BIG, CAFE, 2]]), ['C', 1.2, HC - 1.2, 0, 3.6, 0.05, DOOR], ['T', 1.4, 5.2, 0.1, 4.9, 0.05, BIG, CAFE, 2], ['T', 6.6, 10.6, 0.1, 4.9, 0.05, BIG, CAFE, 2]],
  boxes: [
    ...[['P', HP], ['C', HC], ['T', HT]].flatMap(([f, l]) => [[f, 0, l, 5, HG, 0, 0.35, SLABS], ...up(8, (k) => [[f, 0, l, HG + HF * k - 0.06, HG + HF * k + 0.08, 0, 0.12, SEAM]])]), ...up(9, (k) => { const u = Math.min(3.55 * k, HP - 1.1); return [['P', u, u + 1.1, -0.8, 5, 0, 0.35, SLABS]]; }), ...[['C', 0], ['C', HC - 1], ['T', 0], ['T', 5.4], ['T', HT - 1.1]].map(([f, u]) => [f, u, u + 1, -0.8, 5, 0, 0.35, SLABS]),
    ...rooms.flatMap(([f, u], n) => up(7, (k) => ((k + n) % 2 ? [[f, u + 1.35, u + 1.75, HG + HF * k + 0.1, HG + HF * k + 3.05, 0, 0.05, 0x96918a]] : [[f, u - 0.75, u - 0.1, HG + HF * k + 0.1, HG + HF * k + 3.05, 0, 0.05, 0xb9b5ae]]))),
  ],
  // its name cannot be read on any of the pictures
  boards: [['P', 11, 14.2, 5.35, 5.9, 0.37, 'sign', 0.5], ['T', 1.6, 4.4, 5.35, 5.9, 0.37, 'sign', 0.5]], pictures: { sign: [150, 28, (g, w, h) => { ground(g, w, h, '#2c2e30'), (g.fillStyle = '#c9cbcc'); for (const [x, l] of [[0.06, 0.2], [0.32, 0.3], [0.68, 0.2]]) g.fillRect(w * x, h * 0.42, w * l, 4); }] },
  glows: [['P', 7, 1.6, 3.6, 4, 2.4, 1.4], ['P', 20, 1.6, 3.6, 4, 2.4, 1.4], ['C', HC / 2, 1.6, 3.6, 2.4, 2.4, 1.6], ['T', 6, 1.6, 3.6, 3.4, 2.4, 1.4]],
};

export const PORTRAITS = {
  '19_25': { 26542: cafe, 29279: flats, 22441: pair, 26543: nearFence, 26544: farFence, 29278: store(29278, sRing, 0), 11481: { ...store(11481, oRing, 2, 3), street: [2.5, 8, 13.5, 19].map((u, k) => ['mulberry', 'T', u, 2.4, [1.2, 1.4, 1.1, 1.3][k]]) } },
  '20_25': { 26546: square, 26545: mural, 12171: hotel },
};
