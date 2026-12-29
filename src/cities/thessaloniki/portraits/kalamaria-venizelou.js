// Αδριανουπόλεως and Ελευθερίου Βενιζέλου in Καλαμαριά, measured on panoramas of Saturday 8 August 2026 (mapillary 2265182600983980, 1754256909243108, 1415162027155515, 1805307894232388, 883202761244283, 1310123825509179, 26712671465075232) and photographs of Monday 23 November 2026 (2030732764291763, 1045842685209727, 1478827774363884).
import { BAKERY, BIG, CAFE, MARKET, OFFICE, PHARMACY, SMALL, entrance, ground, plate, says } from './draw.js';

const AT = [1500, 5363];
const up = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat();
/** Pieces of a house put together, each with some of the lists of a portrait. */
const join = (...parts) => { const all = {}; for (const p of parts) for (const [k, v] of Object.entries(p)) (all[k] ??= []).push(...v); return all; };
/** A balcony whose ends are closed too, which `rails` alone cannot do. wall: colour of a solid parapet, otherwise bars. */
const balcony = (f, a, z, y, out, { slab = 0xd9d5cc, wall, iron = 0x33312e, kind = 'bars', high = 1 } = {}) => ({
  boxes: [[f, a, z, y - 0.2, y, 0, out, slab], ...(wall === undefined
    ? [a, z - 0.05].flatMap((u) => [[f, u, u + 0.05, y + high - 0.06, y + high, 0, out, iron], ...[0.05, 0.33, 0.62, 0.95].map((t) => [f, u, u + 0.03, y, y + high, out * t, out * t + 0.03, iron])])
    : [[f, a, z, y, y + high, out - 0.12, out, wall], [f, a, a + 0.12, y, y + high, 0, out - 0.12, wall], [f, z - 0.12, z, y, y + high, 0, out - 0.12, wall]])],
  rails: wall === undefined ? [[f, a, z, y, high, out - 0.02, kind, iron]] : [],
});
/** Balcony doors and windows: [from, to] each, on a storey whose floor is at y. */
const doors = (f, y, storey, list, sill = 0.06, top = 2.3) => ({ panes: list.map(([a, z]) => [f, a, z, y + sill, y + top, 0.05, BIG, OFFICE, Math.max(1, Math.round((z - a) / 1.1)), storey]) });
/** Lines of small print that nobody can read from the road. */
const lines = (g, x, y, w, n, step, col) => { g.fillStyle = col; for (let k = 0; k < n; k++) g.fillRect(x + (k % 2) * w * 0.08, y + k * step, w * (k % 2 ? 0.8 : 1), step * 0.42); };
const slab = (path, y, out, thick, col, high = 0) => ({ path, col, profile: high ? [[0, y - thick], [out, y - thick], [out, y + high], [out - 0.12, y + high], [out - 0.12, y], [0, y]] : [[0, y - thick], [out, y - thick], [out, y], [0, y]] });

// ---- dunlopillo: a black shop round the corner under broad white balconies
const MILK = 0xe7e4db, TAR = 0x2b2b2d, D0 = 5.4, D1 = 3.15, dy = (k) => D0 + D1 * k, BEND = [['S', 0], ['S'], ['E']], BROWN = 0x54382b;
const rooms = join(...up(4, (k) => [doors('S', dy(k), k + 1, k ? [[1, 2.6], [4.4, 6], [8, 9.6], [12, 14]] : [[0.8, 4.6], [6.6, 10], [11.4, 14.8]], k ? 0.06 : 0.9, k ? 2.3 : 2.2), doors('E', dy(k), k + 1, [[1.2, 2.6], [4.4, 5.8], [7.2, 8.6], [10.4, 11.8]])]));
const dunlop = {
  name: 'kalamaria-venizelou dunlop', at: AT, seed: 26782, levels: 6, gf: D0, fh: D1, back: 1, first: 9, paint: MILK, worn: 0.1,
  ring: [[-3.9, -20.3, 0], [5.7, -28.6, 2], [16.8, -15.9, 1], [6.4, -8.6, 1]], frames: { W: { wall: 0 }, E: { wall: 2 }, S: { wall: 3 } }, storeys: { 0: [[12.69, 'blind']], 2: [[12.71, 'blind']], 3: [[15.59, 'blind']] },
  plain: [['W', 0, null, -0.8, D0, 0, MILK], ['S', 0, null, -0.8, D0, 0, TAR], ['E', 0, 4, -0.8, D0, 0, TAR], ['E', 4, null, -0.8, D0, 0, 0xc9c5bc]],
  panes: [
    ...rooms.panes, ['S', 2.9, 4.9, 0.35, 3.2, 0.05, BIG, SMALL, 2], ['S', 5, 8, 0.75, 3.6, 0.05, BIG, SMALL, 2], ['S', 9.9, 14.2, 0.75, 3.6, 0.05, BIG, SMALL, 3], ['E', 0.8, 2.6, 0.5, 3.6, 0.05, BIG, SMALL, 1], ['E', 4.4, 7.4, 0.2, 3.1, 0.05, BIG, SMALL, 2], ['E', 8, 9.9, 0.2, 3.1, 0.05, BIG, SMALL, 2], ['E', 10.4, 12.3, 0.2, 3.1, 0.05, BIG, SMALL, 1],
  ],
  boxes: [
    ['S', 2.4, 5.3, -0.4, 0.12, 0, 1.3, 0xd6d3cb], ['S', 2.6, 5.1, 0.12, 0.3, 0, 0.9, 0xd6d3cb], ['S', 0, 2.8, -0.4, 0.7, 0, 0.12, 0x1f1f21], ['S', 5, 15.59, -0.4, 0.72, 0, 0.12, 0x1f1f21], ['S', 0, 15.59, 3.7, 5.1, 0, 0.18, 0x232325], ['E', 0, 3.9, 3.7, 5.1, 0, 0.18, 0x232325], ['E', 2.7, 3.9, 0.1, 3.4, 0.02, 0.08, 0x3c3e42],
    ['E', 4, 7.7, 3.2, 4.3, 0, 0.14, 0xb5b1a8], ['E', 7.9, 10.1, 3.2, 4.3, 0, 0.2, 0x2c9a9e], ...[4, 7.6, 10.1, 12.4].map((u) => ['E', u, u + 0.28, -0.4, 4.6, 0, 0.16, 0xb9b5ab]),
    // brown shutters between the windows
    ...[[4.7, 6.5], [10.1, 11.3], [14.9, 15.5]].map(([a, z]) => ['S', a, z, dy(0) + 0.9, dy(0) + 2.2, 0, 0.07, BROWN]), ...[1, 2, 3].flatMap((k) => [['S', 2.65, 3.2, dy(k) + 0.1, dy(k) + 2.3, 0, 0.07, BROWN], ['S', 9.65, 10.2, dy(k) + 0.1, dy(k) + 2.3, 0, 0.07, BROWN]]), ...up(4, (k) => [0.6, 3.8, 6.6, 9.8].map((u) => ['E', u, u + 0.55, dy(k) + 0.1, dy(k) + 2.3, 0, 0.07, BROWN])),
  ],
  sweeps: [slab(BEND, dy(0) + 0.05, 1.7, 0.35, MILK, 0.8), ...[1, 2, 3].map((k) => slab(BEND, dy(k), 1.6, 0.3, MILK, 0.7)), slab(BEND, dy(4), 1.7, 0.3, MILK, 0.8)],
  rails: [0, 1, 2, 3, 4].flatMap((k) => [['S', 0, 17, dy(k) + (k === 0 || k === 4 ? 0.8 : 0.7), 0.3, 1.55, 'bars', 0x3d3c3a], ['E', -1.4, 12.7, dy(k) + (k === 0 || k === 4 ? 0.8 : 0.7), 0.3, 1.55, 'bars', 0x3d3c3a]]),
  cloths: [['S', 1, 7, dy(3) - 0.32, 1.5, 0.7, 0xd9d2c0]],
  boards: [['S', 6.6, 11.2, 3.85, 5.05, 0.2, 'name', 0.6], ['S', 11.8, 15.5, 3.85, 5.05, 0.2, 'script', 0.5], ['E', 0.1, 2.7, 4, 4.8, 0.2, 'name2', 0.6], ['S', 8.3, 9.6, 1.5, 3.2, 0.06, 'list', 0.1], ['S', 14.5, 15.3, 1.3, 3.2, 0.06, 'list', 0.1], ['E', 8, 10, 3.3, 4.2, 0.22, 'teal', 0.4], ['E', 4.5, 7.3, 3.5, 4, 0.16, 'grey', 0.1], ...[0.8, 5, 9.6].flatMap((u) => [1, 3].map((k) => ['S', u, u + 2.2, dy(k) - 0.05, dy(k) + 0.55, 1.62, 'slot', 0]))],
  pictures: {
    name: [500, 130, (g, w, h) => { ground(g, w, h, '#232325'), says(g, 'dunlopill', w * 0.42, h * 0.4, w * 0.74, 'round', 86, '#f0efec'), (g.fillStyle = '#f0efec'), g.beginPath(), g.arc(w * 0.86, h * 0.42, 27, 0, 7), g.fill(), (g.fillStyle = '#232325'), g.beginPath(), g.arc(w * 0.88, h * 0.34, 19, 0, 7), g.fill(), says(g, 'mattress - στρώμα', w * 0.26, h * 0.86, w * 0.46, 'plain', 24, '#d9d8d4'); }],
    name2: [280, 86, (g, w, h) => { ground(g, w, h, '#232325'), says(g, 'dunlopill', w * 0.42, h * 0.5, w * 0.74, 'round', 50, '#f0efec'), (g.fillStyle = '#f0efec'), g.beginPath(), g.arc(w * 0.86, h * 0.52, 16, 0, 7), g.fill(), (g.fillStyle = '#232325'), g.beginPath(), g.arc(w * 0.88, h * 0.46, 11, 0, 7), g.fill(); }],
    // a name in handwriting that no photograph shows whole: its sweep, and what stands under it
    script: [420, 130, (g, w, h) => { ground(g, w, h, '#232325'), (g.strokeStyle = '#efeeea'), (g.lineWidth = 6), (g.lineCap = 'round'), g.beginPath(), g.moveTo(24, 40), g.bezierCurveTo(60, 6, 130, 10, 170, 14), g.moveTo(62, 22), g.lineTo(44, 86), g.moveTo(104, 20), g.lineTo(90, 84); for (let k = 0; k < 7; k++) g.moveTo(124 + k * 34, 74), g.quadraticCurveTo(136 + k * 34, 34 + (k % 3) * 6, 146 + k * 34, 66), g.quadraticCurveTo(150 + k * 34, 80, 160 + k * 34, 58); g.stroke(), says(g, 'INTERIORS', w * 0.68, h * 0.86, w * 0.46, 'didot', 27, '#d9d8d4'); }],
    list: [120, 230, (g, w, h) => { ground(g, w, h, '#1a1a1c'), lines(g, 22, 24, 76, 2, 18, '#e2e0db'), lines(g, 16, 84, 88, 8, 16, '#a3a19c'); }],
    teal: [220, 98, (g, w, h) => { ground(g, w, h, '#2c9a9e'), says(g, 'sidis', w / 2, h * 0.5, w * 0.74, 'tech', 68, '#d8efee'); }], grey: [260, 46, (g, w, h) => { ground(g, w, h, '#b5b1a8'), lines(g, 40, 15, 180, 1, 34, '#f0eee8'); }],
    slot: [160, 44, (g, w, h) => { ground(g, w, h, '#4a4643'), (g.fillStyle = '#8d8982'); for (let x = 6; x < w; x += 11) g.fillRect(x, 3, 3, h - 6); g.fillRect(0, 0, w, 4), g.fillRect(0, h - 4, w, 4); }],
  },
  street: [['clear', 'S', 9, 4, 8, 'tree']], glows: [['S', 6.4, 1.4, 3.2, 2.5, 2.1, 1.5], ['S', 12, 1.4, 3.4, 2.5, 2.1, 1.5], ['E', 5.8, 1.2, 2.8, 2.4, 2.1, 1.6]],
};

// ---- Goodyear in black and yellow, tyres by the door, three floors of awnings under a roof on posts
const WEATHER = 0xc3bcac, U0 = 4.7, U1 = 2.9, uy = (k) => U0 + U1 * k;
const tyreflats = join(...up(3, (k) => [balcony('S', 0.1, 6.9, uy(k), 1.3, { slab: 0xc9c3b5, iron: k ? 0x3f342c : 0x8d8c88 }), doors('S', uy(k), k + 1, [[0.6, 2.4], [2.9, 4.4], [5, 6.6]])]));
const tyres = {
  name: 'kalamaria-venizelou tyres', at: AT, seed: 26783, levels: 4, gf: U0, fh: U1, back: 0, first: 9, paint: WEATHER, worn: 0.35,
  ring: [[-11.4, -23.2, 0], [0.3, -33.3, 2], [5, -28, 0], [-6.7, -17.9, 1]], frames: { S: { wall: 3 }, R: { wall: 2 } }, storeys: { 2: [[15.46, 'blind']], 3: [[7.08, 'blind']] }, plain: [['S', 0, null, -0.8, U0, 0, 0x2a2b2d], ['R', 0, null, -0.8, U0, 0, 0xc9bb9c]],
  panes: [...tyreflats.panes, ['S', 0.3, 5, 0.05, 2.55, 0.05, BIG, SMALL, 3], ['S', 5.5, 6.8, 0.1, 2.3, 0.05, BIG, OFFICE, 1], ['S', 5.5, 6.8, 2.9, 4.2, 0.05, BIG, OFFICE, 2, 1], ['R', 0.5, 1.6, 0.1, 2.5, 0.05, BIG, OFFICE, 1]],
  boxes: [
    ...tyreflats.boxes, ['S', 0.1, 5.2, 3, 4.45, 0, 0.4, 0x222324], ['S', 0.1, 5.2, 2.6, 2.98, 0, 0.5, 0x1b1b1c], ['S', 5.2, 5.5, -0.4, 4.5, 0, 0.12, 0x8f8b84], ['S', 5.5, 7.08, 4.2, 4.5, 0, 0.14, 0x8f8b84],
    ...[0.12, 2.3, 4.6, 6.8].map((u) => ['S', u, u + 0.12, uy(3) - 0.02, uy(3) + 2.3, 1.1, 1.22, 0x5a3f2f]), ['S', -0.2, 7.2, uy(3) + 2.3, uy(3) + 2.5, -5, 1.6, 0x4d372b], ['S', 0, 7.08, uy(3), uy(3) + 2.3, -4.2, -4, WEATHER], ['S', 5.6, 6.9, 0.05, 1, 0.05, 0.12, 0x77736b],
  ],
  rounds: [...up(5, (k) => [['S', 5.3, 0.95, 0.4, 0.02 + k * 0.24, 0.23 + k * 0.24, 0x1c1c1d, 0, 360]]), ...up(4, (k) => [['S', -0.1, 1, 0.42, 0.02 + k * 0.24, 0.23 + k * 0.24, 0x1f1f20, 0, 360]])],
  rails: [...tyreflats.rails, ['S', 0.1, 6.9, uy(3), 1, 1.2, 'ornate', 0x3f342c]], cloths: [['S', 0.2, 3.4, uy(1) - 0.3, 1.4, 1, 0xb9c4a0], ['S', 3.5, 6.8, uy(1) - 0.3, 1.4, 1, 0xb9c4a0], ['S', 0.2, 3.4, uy(2) - 0.3, 1.4, 0.9, 0xd9d0ba], ['S', 3.5, 6.8, uy(2) - 0.3, 1.4, 0.9, 0xd9d0ba]],
  boards: [['S', 0.15, 5.15, 3.05, 4.4, 0.42, 'name', 0.5], ['S', 0.15, 5.15, 2.63, 2.95, 0.52, 'wares', 0.2], ['S', 5.6, 6.3, 3.1, 3.7, 0.12, 'foot', 0.2]],
  pictures: {
    name: [600, 162, (g, w, h) => {
      ground(g, w, h, '#1f2021'), says(g, 'GOOD', w * 0.23, h * 0.38, w * 0.38, 'fat', 92, '#e8c22c'), says(g, 'YEAR', w * 0.77, h * 0.38, w * 0.36, 'fat', 92, '#e8c22c');
      // the winged foot between the two halves of the name
      (g.fillStyle = '#e8c22c'), g.beginPath(), g.moveTo(w * 0.44, 96), g.quadraticCurveTo(w * 0.49, 74, w * 0.5, 44), g.quadraticCurveTo(w * 0.55, 8, w * 0.6, 12), g.quadraticCurveTo(w * 0.56, 40, w * 0.535, 62), g.quadraticCurveTo(w * 0.51, 96, w * 0.44, 96), g.fill(), lines(g, 30, 126, 260, 1, 34, '#d9d7d0');
    }],
    wares: plate(560, 36, '#1b1b1c', [['ΕΛΑΣΤΙΚΑ - ΖΑΝΤΕΣ - ΦΡΕΝΑ - ΒΟΥΛΚΑΝΙΖΑΤΕΡ', 0.55, 'plain', 24, '#e6e4de']]),
    foot: [80, 68, (g, w, h) => { ground(g, w, h, '#2a2b2d'), (g.fillStyle = '#e8c22c'), g.beginPath(), g.moveTo(8, 60), g.quadraticCurveTo(40, 46, 42, 24), g.quadraticCurveTo(56, 4, 74, 8), g.quadraticCurveTo(60, 60, 8, 60), g.fill(); }],
  },
  glows: [['S', 2.6, 1.3, 2.8, 2.1, 1.9, 1.5]],
};

// ---- Almapet in red, Bennett over it, and balconies of sea-green glass
const OAT = 0xd5cfc1, FIRE = 0xb52a26, SEA = 0x7fa79c, H0 = 5.9, H1 = 3, hy = (k) => H0 + H1 * k;
const sea = { slab: 0xdad5c9, iron: SEA, kind: 'glass', high: 0.95 };
const decks = join(...up(6, (k) => [...(k ? [balcony('S', 0.1, 4.6, hy(k), k === 5 ? 1.5 : 1.3 + (k % 2) * 0.3, sea)] : [balcony('S', 0.1, 4, hy(0), 1.3, sea)]), balcony('S', k === 5 ? 4.7 : 5.5, 10.3, hy(k), 1.5, sea), doors('S', hy(k), k + 1, [[0.6, 2.2], [2.6, 4], [6, 7.6], [8.4, 9.8]])]));
const pet = {
  name: 'kalamaria-venizelou pet', at: AT, seed: 26784, levels: 7, gf: H0, fh: H1, back: 0, first: 9, paint: OAT,
  ring: [[-18.2, -31.1, 0], [-8.1, -39.9, 2], [-5.8, -37.2, 2], [-4.2, -38.6, 2], [0.3, -33.3, 0], [-11.4, -23.2, 1]], frames: { S: { wall: 5 }, R: { wall: 4 } }, storeys: { 4: [[15.46, 'blind']], 5: [[10.42, 'blind']] }, plain: [['S', 0, null, -0.8, H0, 0, 0xbdb7aa], ['R', 0, null, -0.8, H0, 0, OAT]],
  panes: [...decks.panes, ['S', 1.2, 3.6, 0.3, 3, 0.05, BIG, MARKET, 2], ['S', 5.5, 9.9, 0.4, 3, 0.05, BIG, MARKET, 3], ['S', 5.5, 9.9, 4.1, 5.5, 0.05, BIG, MARKET, 4, 1], ['S', 0.8, 4.2, 4.5, 5.5, 0.05, BIG, OFFICE, 3, 1]],
  boxes: [
    ...decks.boxes, ['S', 0.1, 4.8, 3.05, 4, 0, 0.6, FIRE], ['S', 5, 10.2, 3.05, 4, 0, 0.5, FIRE], ['S', 4.75, 5.35, -0.4, 5.6, 0, 0.35, FIRE], ['S', 9.95, 10.42, -0.4, 5.6, 0, 0.3, 0xcac5b9], ['S', 0.4, 1.2, -0.4, 3.05, 0, 0.2, 0x7e211e], ['S', 3.6, 4.4, -0.4, 3.05, 0, 0.2, 0x7e211e], ['S', 5.35, 9.95, 5.5, 5.75, 0, 0.2, FIRE], ['S', 5.35, 9.95, -0.4, 0.4, 0, 0.15, 0x9a958a], ['S', 0.6, 4.2, -0.4, 0.25, 0, 0.9, 0xcfcabd],
  ],
  rails: decks.rails, cloths: [['S', 0.3, 4.4, hy(3) - 0.3, 1.2, 0.8, 0xd8d0bd], ['S', 5.6, 10.2, hy(4) - 0.3, 1.3, 0.5, 0xd8d0bd], ['S', 0.3, 10.2, hy(5) - 0.3, 1.3, 0.4, 0xd8d0bd]],
  boards: [['S', 5.6, 9.8, 3.12, 3.93, 0.52, 'name', 0.6], ['S', 1.4, 3.7, 2.75, 4.75, 0.63, 'sign', 0.6], ['S', 4.3, 10.35, 5.95, 7.1, 1.55, 'bennett', 0.4], ['S', 4.8, 5.3, 0.5, 4.9, 0.37, 'post', 0.3], ['S', 5.6, 9.7, 5.52, 5.74, 0.22, 'stars', 0.2]],
  pictures: {
    name: [440, 86, (g, w, h) => { ground(g, w, h, '#b52a26'), says(g, 'ALMAPET', w / 2, h * 0.53, w * 0.84, 'fat', 68, '#f6f0ea'); }],
    sign: [230, 200, (g, w, h) => {
      ground(g, w, h, '#b52a26'), (g.fillStyle = '#1f2224'), g.beginPath(), g.moveTo(w / 2, 2), g.lineTo(w - 6, 104), g.lineTo(w / 2, 196), g.lineTo(6, 104), g.fill(), (g.fillStyle = '#e2742c'), g.beginPath(), g.moveTo(w / 2, 14), g.lineTo(w * 0.78, 74), g.lineTo(w * 0.22, 74), g.fill(), (g.fillStyle = '#6fa9cf'), g.beginPath(), g.moveTo(w * 0.26, 126), g.lineTo(w * 0.74, 126), g.lineTo(w / 2, 184), g.fill();
      (g.fillStyle = '#d9d2c6'); for (const x of [0.42, 0.52]) g.beginPath(), g.arc(w * x + 8, 58, 9, 0, 7), g.fill(); (g.fillStyle = '#1f2224'), g.fillRect(8, 78, w - 16, 46), says(g, 'ALMAPET', w / 2, 102, w * 0.88, 'fat', 42, '#f6f0ea');
    }],
    bennett: [600, 114, (g, w, h) => { ground(g, w, h, '#e6e4df'), (g.fillStyle = '#b8322e'), g.beginPath(), g.ellipse(110, h * 0.46, 46, 38, -0.4, 0, 7), g.fill(), (g.fillStyle = '#e6e4df'), g.beginPath(), g.ellipse(112, h * 0.46, 22, 14, -0.6, 0, 7), g.fill(), says(g, 'Bennett', w * 0.55, h * 0.42, w * 0.56, 'round', 74, '#474a50'), lines(g, 190, h * 0.84, 290, 1, 22, '#83868b'); }],
    post: [56, 480, (g, w, h) => { ground(g, w, h, '#b52a26'), (g.fillStyle = '#eadcd4'); for (let k = 0; k < 6; k++) g.beginPath(), g.arc(w / 2, 40 + k * 80, 15, 0, 7), g.fill(), g.fillRect(12, 66 + k * 80, 32, 5); }],
    stars: [300, 18, (g, w, h) => { ground(g, w, h, '#b52a26'), (g.fillStyle = '#f0d9a0'); for (let k = 0; k < 4; k++) g.fillRect(10 + k * 24, 4, 11, 11); }],
  },
  hedges: [['S', 0.4, 4.4, 2.4, 0.7]], street: [['clear', 'S', 5, 4, 7, 'tree'], ['bush', 'S', 10, 1.6, 1]], glows: [['S', 2.4, 1.4, 3, 2.6, 1.9, 1.4], ['S', 7.6, 1.4, 3.6, 2.6, 2.1, 1.7]],
};

// ---- the chemist of the next flats: dark glass, a running line of green light, grey balconies with slots
const ASH = 0xbdb8ad, C0 = 5.6, C1 = 2.95, cy = (k) => C0 + C1 * k;
const ash = join(...up(6, (k) => [balcony('S', 0.2, 6.4, cy(k), 1.4, { slab: 0xcbc6ba, wall: 0xbab5a9, high: 0.85 }), balcony('S', 7, 11.5, cy(k), 1.2, { slab: 0xcbc6ba, wall: 0xbab5a9, high: 0.85 }), doors('S', cy(k), k + 1, [[0.8, 2.6], [3.8, 5.4], [7.6, 9], [9.6, 11]])]));
const chemist = {
  name: 'kalamaria-venizelou chemist', at: AT, seed: 26785, levels: 7, gf: C0, fh: C1, back: 0, first: 9, paint: ASH, worn: 0.2,
  ring: [[-25.9, -39.9, 0], [-16.2, -48.3, 2], [-12.5, -44.1, 2], [-11, -45.4, 2], [-7, -40.8, 0], [-18.2, -31.1, 1]], frames: { S: { wall: 5 } }, storeys: { 5: [[11.69, 'blind']] }, plain: [['S', 0, null, -0.8, C0, 0, 0x8b8882]],
  panes: [...ash.panes, ['S', 6.9, 11, 0.2, 2.7, 0.05, BIG, PHARMACY, 3], ['S', 6.9, 11, 3.5, 5.2, 0.05, BIG, OFFICE, 3, 1], ['S', 0.8, 5.6, 0.3, 2.7, 0.05, BIG, SMALL, 3], ['S', 0.8, 5.6, 3.6, 5.1, 0.05, BIG, OFFICE, 3, 1]],
  boxes: [...ash.boxes, ['S', 6.6, 11.3, 2.8, 3.4, 0, 0.35, 0x26302c], ['S', 0.6, 5.9, 2.8, 3.5, 0, 0.3, 0xd5d3cc], ['S', 6, 6.5, -0.4, 5.4, 0, 0.25, 0xcac6bc], ['S', 11.2, 11.69, -0.4, 5.4, 0, 0.25, 0xcac6bc]],
  cloths: [['S', 0.4, 6.2, cy(3) - 0.3, 1.2, 0.6, 0xd4cdbc]],
  boards: [['S', 6.7, 11.2, 2.87, 3.33, 0.37, 'run', 0.9], ['S', 8.2, 9.4, 4.1, 5.3, 1, 'cross', 0.9], ['S', 0.8, 5.7, 2.88, 3.42, 0.32, 'pale', 0.3], ['S', 1, 5.4, cy(0) + 0.1, cy(0) + 0.8, 1.42, 'pale', 0.1], ...[1, 2, 3, 4, 5].flatMap((k) => [['S', 1.4, 5.2, cy(k) + 0.25, cy(k) + 0.62, 1.42, 'slots', 0], ['S', 7.6, 10.9, cy(k) + 0.25, cy(k) + 0.62, 1.22, 'slots', 0]])],
  pictures: {
    run: [420, 44, (g, w, h) => { ground(g, w, h, '#0d1c14'), (g.fillStyle = '#3cf592'); for (let k = 0; k < 40; k++) if (k % 7) g.fillRect(30 + k * 9, 12 + (k % 3) * 3, 5, 20 - (k % 4) * 3); }],
    cross: [110, 110, (g, w, h) => { ground(g, w, h, '#23302a'), (g.fillStyle = '#3fae86'), g.fillRect(38, 4, 34, 102), g.fillRect(4, 38, 102, 34), (g.fillStyle = '#8fe3c0'), g.fillRect(48, 14, 14, 82), g.fillRect(14, 48, 82, 14); }],
    pale: [340, 50, (g, w, h) => { ground(g, w, h, '#dfe3e6'), lines(g, 40, 10, 260, 2, 19, '#3f5f98'); }], slots: [260, 26, (g, w, h) => { ground(g, w, h, '#a5a095'), (g.fillStyle = '#4b4843'); for (let x = 4; x < w; x += 32) g.fillRect(x, 3, 24, h - 6); }],
  },
  hedges: [['S', 1, 6, 2.4, 0.8]], street: [['clear', 'S', 6, 4, 6, 'tree']], glows: [['S', 9, 1.3, 3.2, 1.7, 2.6, 2]],
};

// ---- today's: a café behind a grey parapet under a black awning, white balconies over it
const SAND = 0xcfc9bb, NIGHT = 0x232425, K0 = 4.4, K1 = 2.95, ky = (k) => K0 + K1 * k, ROUND = [['S', 7], ['S'], ['E'], ['N']], OVER = [['S', 0], ['S'], ['E'], ['N']];
const over = join(...up(4, (k) => [doors('N', ky(k), k + 1, [[1.4, 3], [5, 6.6], [9, 10.6], [12.4, 14], [16, 17.6]]), doors('S', ky(k), k + 1, [[1.4, 3], [5, 6.6], [9, 10.6], [13, 14.6], [17.4, 19]]), ...(k ? [doors('E', ky(k), k + 1, [[1.4, 3.4], [4.8, 6.8]])] : [])]));
const todays = {
  name: 'kalamaria-venizelou todays', at: AT, seed: 8532, levels: 5, gf: K0, fh: K1, back: 0, first: 9, paint: SAND, worn: 0.2,
  ring: [[-36.8, 11.9, 2], [-39.1, 9.3, 0], [-41.1, 5.5, 0], [-43.2, -3.2, 1], [-24.5, -7.2, 1], [-19.8, -0.3, 1]], frames: { N: { wall: 3 }, E: { wall: 4 }, S: { wall: 5 }, W: { wall: 0 } }, storeys: { 0: [[3.47, 'blind']], 3: [[19.12, 'blind']], 4: [[8.35, 'blind']], 5: [[20.92, 'blind']] },
  plain: [['N', 0, null, -0.8, K0, 0, 0x3a3836], ['E', 0, null, -0.8, K0, 0, 0x3a3836], ['S', 7, null, -0.8, K0, 0, 0x3a3836], ['S', 0, 7, -0.8, K0, 0, SAND], ['W', 0, null, -0.8, K0, 0, SAND]],
  panes: [...over.panes, ['E', 0.6, 3.8, 0.2, 2.9, 0.05, BIG, CAFE, 2], ['E', 4.3, 7.8, 0.2, 2.9, 0.05, BIG, CAFE, 2], ['N', 0.6, 4.4, 0.2, 2.9, 0.05, BIG, CAFE, 3], ['N', 5, 10, 0.2, 2.9, 0.05, BIG, CAFE, 4], ['N', 10.6, 14, 0.2, 2.9, 0.05, BIG, CAFE, 3], ['N', 15, 18.4, 0.3, 2.8, 0.05, BIG, SMALL, 3], ['S', 8, 13, 0.2, 2.9, 0.05, BIG, CAFE, 4], ['S', 14, 20.2, 0.2, 2.9, 0.05, BIG, CAFE, 4], ['S', 1, 5.6, 0.3, 2.7, 0.05, BIG, SMALL, 3]],
  boxes: [
    ...[0.2, 2.9, 5.6, 8.1].map((u) => ['E', u, u + 0.3, 1, 1.4, 2.2, 2.4, 0x6d6e6d]), ...[6.4, 9.2, 12, 14.8, 17.6].map((u) => ['N', u, u + 0.3, 1, 1.4, 2.2, 2.4, 0x6d6e6d]), ...[['E', -0.9], ['E', 9.1], ['N', 4.6], ['N', 9.6], ['N', 14.4], ['N', 18.9], ['S', 7.2], ['S', 12], ['S', 17]].map(([f, u]) => [f, u, u + 0.12, -0.4, 3.2, 2.5, 2.62, NIGHT]),
    ['N', 2, 4.4, -0.4, 0.15, 0, 2.7, 0x55534f], ['E', 1.6, 3.6, 4.7, 6.1, 0, 0.06, 0x2d2623], ['E', 4.6, 7, 4.7, 6.1, 0, 0.06, 0x2d2623], ['E', 5.2, 6, 4.5, 5.6, 0.2, 0.6, 0xd9d7d0],
  ],
  sweeps: [
    { path: [['S', 7.2], ['S'], ['E'], ['N', 1.9]], col: 0x6d6e6d, profile: [[2.45, -0.5], [2.45, 1.05], [2.2, 1.05], [2.2, -0.5]] }, { path: [['N', 4.5], ['N', 18.9]], col: 0x6d6e6d, profile: [[2.45, -0.5], [2.45, 1.05], [2.2, 1.05], [2.2, -0.5]] },
    { path: ROUND, col: NIGHT, profile: [[0, 3.05], [2.9, 3.05], [2.9, 3.35], [0, 3.75]] }, { path: OVER, col: 0xdcd9d0, profile: [[0, 3.8], [1.5, 3.8], [1.5, 4.42], [0, 4.42]] }, ...[1, 2, 3].map((k) => slab(OVER, ky(k), 1.5, 0.35, 0xd9d5ca)), slab(OVER, ky(4) + 0.2, 1.6, 0.35, 0xd9d5ca),
  ],
  rounds: [['E', 3.4, 2.5], ['E', 6.6, 2.5], ['N', 7.8, 2.5], ['N', 11, 2.5], ['S', 16, 2.5]].flatMap(([f, u, o]) => [[0.2, 0.8, 0.92], [0.33, 0.92, 1.2], [0.24, 1.2, 1.34]].map(([r, y, t]) => [f, u, o, r, y, t, 0x84754a, 0, 360])),
  rails: [1, 2, 3].flatMap((k) => [['S', 0, 21.9, ky(k), 1, 1.45, 'bars', 0xe2dfd6], ['E', -1, 9.5, ky(k), 1, 1.45, 'bars', 0xe2dfd6], ['N', -1.2, 19.1, ky(k), 1, 1.45, 'bars', 0xe2dfd6]]).concat([['N', 1, 19.1, ky(0), 1, 1.45, 'bars', 0xe2dfd6], ['S', 0, 20, ky(0), 1, 1.45, 'bars', 0xe2dfd6]]),
  boards: [['E', 3.1, 5.3, 2.5, 3.02, 2.5, 'neon', 1], ['N', 2.2, 4.4, 2.5, 3.02, 2.5, 'neon', 1], ['S', 15, 17.2, 2.5, 3.02, 2.5, 'neon', 1], ['E', 1.7, 3.5, 4.75, 6.05, 0.08, 'print', 0.05], ['E', 4.7, 6.9, 4.75, 6.05, 0.08, 'print', 0.05], ['N', 7.2, 9.6, 1.9, 2.8, 0.08, 'screens', 0.7], ['E', 2.4, 3, 2, 2.6, 0.08, 'coin', 0.5]],
  pictures: {
    neon: [250, 60, (g, w, h) => { ground(g, w, h, '#191919'), says(g, "today's", w / 2, h * 0.48, w * 0.86, 'round', 52, '#ff3a30'); }],
    print: [220, 150, (g, w, h) => { ground(g, w, h, '#3a2620'); for (let k = 0; k < 90; k++) (g.fillStyle = ['#7d4a34', '#a8754f', '#5a3026', '#c49a72', '#8f3a2c'][k % 5]), g.beginPath(), g.arc((k * 47) % w, h * 0.45 + ((k * 31) % (h * 0.55)), 9, 0, 7), g.fill(); (g.fillStyle = '#b5352c'), g.fillRect(118, 20, 66, 34), lines(g, 124, 26, 54, 2, 13, '#e9d9cc'); }],
    screens: [260, 96, (g, w, h) => { ground(g, w, h, '#17191d'); for (const x of [6, 92, 178]) (g.fillStyle = '#5d8fc0'), g.fillRect(x, 8, 76, 78), (g.fillStyle = '#e8e4da'), g.fillRect(x + 8, 16, 60, 14), (g.fillStyle = '#c8553d'), g.fillRect(x + 8, 40, 26, 36), (g.fillStyle = '#e0b451'), g.fillRect(x + 42, 40, 26, 36); }],
    coin: [70, 70, (g, w, h) => { ground(g, w, h, '#2a2018'), (g.strokeStyle = '#dcc890'), (g.lineWidth = 4), g.beginPath(), g.arc(35, 35, 29, 0, 7), g.stroke(), says(g, 'M', 35, 36, 40, 'didot', 36, '#dcc890'); }],
  },
  street: [['clear', 'E', 4, 3.5, 4, 'tree'], ['clear', 'N', 8, 1.6, 9, 'stuff'], ['clear', 'E', 4, 1.6, 5, 'stuff'], ['clear', 'S', 14, 1.6, 8, 'stuff'], ['clear', 'N', 8, 1.2, 9, 'tree'], ['clear', 'S', 14, 1.2, 8, 'tree']], glows: [['E', 4.2, 1.6, 3.6, 2.8, 1.8, 0.9], ['N', 7, 1.6, 3.6, 2.8, 1.8, 0.9], ['S', 16, 1.6, 3.6, 2.8, 1.8, 0.9]],
};

// ---- Ουζούνης: bougatsa and coffee in black under wooden slats, yellow flats with white balconies
const WOOD = 0x4f3227, V0 = 6.4, V1 = 3, vy = (k) => V0 + V1 * k, ANGLE = [['E', 0], ['E'], ['N', 15]];
const tops = join(...up(4, (k) => [doors('E', vy(k), k + 1, [[1.2, 3], [5.4, 7.4]]), doors('N', vy(k), k + 1, [[1.4, 3.2], [5, 6.6], [8.6, 10.4], [12.2, 14]]), balcony('N', 15.6, 21.6, vy(k), 1.3, { slab: 0xd6d1c5, iron: 0xdedbd2 }), doors('N', vy(k), k + 1, [[16.4, 18], [19.2, 20.8]])]));
const slats = (f, a, z) => up(13, (k) => [[f, a, z, 4.2 + k * 0.155, 4.3 + k * 0.155, 0.06, 0.14, WOOD]]);
const bougatsa = {
  name: 'kalamaria-venizelou bougatsa', at: AT, seed: 8525, levels: 5, gf: V0, fh: V1, back: 0, first: 9, paint: 0xd9c793, worn: 0.2,
  ring: [[-21.8, 28, 1], [-3.6, 15.6, 1], [1.6, 23.2, 2], [-16.6, 35.5, 0]], frames: { N: { wall: 0 }, E: { wall: 1 } }, storeys: { 0: [[22.02, 'blind']], 1: [[9.21, 'blind']] }, plain: [['N', 0, 15, -0.8, V0, 0, 0x35302d], ['N', 15, null, -0.8, V0, 0, 0xc9c1ab], ['E', 0, null, -0.8, V0, 0, 0x35302d]],
  panes: [...tops.panes, ['E', 0.6, 4.4, 0.1, 2.8, 0.05, BIG, BAKERY, 3], ['E', 5, 8.6, 0.1, 2.8, 0.05, BIG, BAKERY, 3], ['N', 0.6, 5, 0.1, 2.8, 0.05, BIG, BAKERY, 3], ['N', 5.6, 9.8, 0.1, 2.8, 0.05, BIG, CAFE, 3], ['N', 10.4, 14.4, 0.1, 2.8, 0.05, BIG, CAFE, 3], ['N', 15.8, 18.6, 0.2, 2.7, 0.05, BIG, SMALL, 2], ['N', 19.2, 21.6, 0.2, 2.7, 0.05, BIG, SMALL, 2], ['N', 16, 21, 3.9, 5.7, 0.05, BIG, OFFICE, 4, 1]],
  boxes: [...tops.boxes, ...slats('E', 0.2, 9), ...slats('N', 0.2, 14.8), ['E', 0, 9.21, 3, 4.05, 0, 0.3, 0x2a2624], ['N', 0, 15, 3, 4.05, 0, 0.3, 0x2a2624], ...[['E', 0.2], ['E', 4.6], ['E', 11.2], ['N', 5], ['N', 10], ['N', 14.7]].map(([f, u]) => [f, u, u + 0.12, -0.4, 2.8, 2.7, 2.82, 0x1f1e1d])],
  sweeps: [{ path: ANGLE, col: 0x3a3734, profile: [[2.9, 2.55], [2.9, 2.75], [0.3, 3]] }, { path: ANGLE, col: 0x2a2725, profile: [[0, 2.9], [2.9, 2.55]] }, ...[0, 1, 2, 3].map((k) => slab(ANGLE, vy(k), 1.5, 0.32, 0xd6d1c5)), slab(ANGLE, vy(4) + 0.2, 1.6, 0.32, 0xd6d1c5)],
  rails: [...tops.rails, ...up(4, (k) => [['E', 0, 10.7, vy(k), 1, 1.45, 'bars', 0xe4e1d8], ['N', -1.4, 15, vy(k), 1, 1.45, 'bars', 0xe4e1d8]])], cloths: [['E', 0.6, 8.6, vy(1) - 0.35, 1.4, 0.7, 0x8d7561], ['N', 1, 9, vy(1) - 0.35, 1.4, 0.7, 0x8d7561], ['N', 6, 14, vy(2) - 0.35, 1.4, 0.6, 0x8d7561]],
  boards: [['E', 0.3, 9, 3.08, 3.98, 0.32, 'name', 0.5], ['N', 0.6, 9.3, 3.08, 3.98, 0.32, 'name', 0.5]],
  pictures: { name: [700, 74, (g, w, h) => { ground(g, w, h, '#2a2624'), says(g, 'Μπουγάτσα', w * 0.16, h * 0.55, w * 0.27, 'comic', 34, '#e6e2d8'), says(g, 'ΟΥΖΟΥΝΗΣ', w * 0.56, h * 0.52, w * 0.42, 'fat', 58, '#eeebe3'), says(g, 'Café', w * 0.88, h * 0.55, w * 0.16, 'comic', 38, '#e6e2d8'); }] },
  street: [['clear', 'E', 4, 3, 6, 'tree'], ['clear', 'N', 6, 3, 7, 'tree'], ['clear', 'E', 4, 1.6, 6, 'stuff'], ['clear', 'N', 7, 1.6, 8, 'stuff']], glows: [['E', 2.6, 1.4, 3.2, 2.6, 1.9, 1.1], ['E', 6.8, 1.4, 3.2, 2.6, 1.9, 1.1], ['N', 5, 1.4, 3.6, 2.6, 1.9, 1.1]],
};

// ---- the tall flats behind the planted beds: a dark half and a pale one with round balconies
const DUN = 0x7b7267, PEARL = 0xd8d3c8, N0 = 4.4, N1 = 3, ny = (k) => N0 + N1 * k;
const high = join(...up(7, (k) => [balcony('E', 0.3, 7.4, ny(k), 1.6, { slab: 0x9c9388, wall: k ? 0x877d71 : 0xd5d1c7, high: 0.8 }), balcony('E', 8, 13.2, ny(k), 1.2, { slab: 0x9c9388, iron: 0x3a3733 }), doors('E', ny(k), k + 1, [[1, 3], [4.6, 6.6], [8.8, 10.4], [11.2, 12.6]]), balcony('E', 14, 19, ny(k), 1.2, { slab: PEARL, iron: 0x3f3d3a, kind: 'ornate' }), doors('E', ny(k), k + 1, [[14.6, 16.2], [17, 18.4], [21.6, 23.4], [25, 26.4]]), balcony('N', 1, 9.4, ny(k), 1.2, { slab: PEARL, iron: 0x3f3d3a, kind: 'ornate' }), doors('N', ny(k), k + 1, [[1.8, 3.6], [6.4, 8.2]])]));
const tower = {
  name: 'kalamaria-venizelou tower', at: AT, seed: 8524, levels: 8, gf: N0, fh: N1, back: 0, first: 9, paint: PEARL, worn: 0.25,
  ring: [[4.1, 26.3, 1], [19.2, 48.9, 1], [8.7, 55.8, 2], [-0.9, 42.2, 2], [1.4, 40.7, 2], [-4.7, 32.1, 2]], frames: { E: { wall: 0 }, S: { wall: 1 }, N: { wall: 5 } }, storeys: { 0: [[13.6, 'blind', { tint: DUN }], [27.18, 'blind']], 1: [[12.56, 'flats', { tint: DUN, rail: 'bars', iron: 0x3a3733 }]], 5: [[10.54, 'blind']] },
  plain: [['E', 0, null, -0.8, N0, 0, 0xd5d1c7], ['S', 0, null, -0.8, N0, 0, 0xd5d1c7], ['N', 0, null, -0.8, N0, 0, 0x3c3a38]],
  ...join({ panes: [...high.panes, ['E', 0.8, 3.6, 0.2, 2.8, 0.05, BIG, CAFE, 2], ['E', 4.2, 7, 0.2, 2.8, 0.05, BIG, OFFICE, 2], ['E', 7.8, 10.2, 0.2, 2.8, 0.05, BIG, OFFICE, 2], ['E', 14.4, 18.8, 0.2, 3.4, 0.05, BIG, OFFICE, 3], ['E', 20.2, 23, 0.1, 2.7, 0.05, BIG, SMALL, 2], ['E', 24, 26.8, 0.2, 2.6, 0.05, BIG, SMALL, 2], ['N', 0.6, 4.6, 0.2, 2.6, 0.05, BIG, SMALL, 3], ['N', 5.4, 9.8, 0.2, 2.6, 0.05, BIG, SMALL, 3]], boxes: high.boxes }, entrance('E', 11, 12.9, 2.7, { wood: 0x40352c, glass: 0.05 }),
    { boxes: [...[0, 3.7, 7.1, 10.3, 13.1].map((u) => ['E', u, u + 0.45, -0.4, 4.2, 0, 0.4, 0xe0ddd4]), ['E', 13.3, 14, -0.4, 25.4, 0, 0.35, PEARL], ['E', 19.6, 23.4, 2.85, 4.2, 0, 0.35, 0xe2dfd6], ['E', 23.6, 27.18, 2.7, 4.35, 0, 0.3, 0x1c1b1d], ['N', 0, 10.54, 2.7, 4.35, 0, 0.3, 0x1c1b1d]] }),
  rounds: up(7, (k) => [['E', 22.6, -0.9, 2.5, ny(k) - 0.3, ny(k) + 0.85, 0xdad5ca, -68, 68]]), rails: high.rails,
  cloths: up(6, (k) => (k % 2 ? [['E', 0.5, 7.2, ny(k + 1) - 0.32, 1.4, 0.7, 0xa9a093]] : [['E', 8.2, 13, ny(k + 1) - 0.32, 1.1, 0.7, 0xa9a093]])),
  boards: [['E', 23.7, 27.1, 2.8, 4.25, 0.32, 'energy', 0.5], ['N', 0.3, 3.7, 2.8, 4.25, 0.32, 'energy', 0.5], ['E', 19.8, 23.2, 2.95, 4.1, 0.37, 'shell', 0.2]],
  pictures: {
    energy: [360, 154, (g, w, h) => { ground(g, w, h, '#1c1b1d'), (g.strokeStyle = '#c12a34'), (g.lineWidth = 13), g.beginPath(), g.arc(78, h * 0.52, 44, 0.7, 5.5), g.moveTo(40, h * 0.52), g.lineTo(108, h * 0.52), g.stroke(), says(g, 'ENERGY', w * 0.65, h * 0.52, w * 0.56, 'tech', 54, '#eceae6'), lines(g, 140, h * 0.78, 190, 1, 26, '#9b9994'); }],
    shell: [320, 108, (g, w, h) => { ground(g, w, h, '#e2dfd6'), (g.strokeStyle = '#b8a254'), (g.lineWidth = 3), g.beginPath(); for (let k = 0; k <= 10; k++) { const t = Math.PI + (Math.PI * k) / 10; g.moveTo(w / 2, 66), g.lineTo(w / 2 + 46 * Math.cos(t), 66 + 46 * Math.sin(t)); } g.stroke(), lines(g, 70, 82, 180, 1, 28, '#a39a82'); }],
  },
  hedges: [['E', 1, 12, 5, 0.9], ['E', 19, 26, 5, 0.9]], street: [['cypress', 'E', 13.4, 2.4, 0.6]], glows: [['E', 2.2, 1.2, 2.6, 2.6, 1.9, 1.1], ['E', 21.6, 1.2, 2.6, 2.3, 2, 1.6]],
};

export const PORTRAITS = { '27_48': { 26782: dunlop, 8524: tower }, '26_48': { 26783: tyres, 26784: pet, 26785: chemist, 8532: todays, 8525: bougatsa } };
