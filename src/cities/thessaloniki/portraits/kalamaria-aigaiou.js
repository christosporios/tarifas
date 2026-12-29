// Αδριανουπόλεως and Αιγαίου in Καλαμαριά, measured on panoramas of Saturday 8 August 2026 (mapillary 1605230254325025, 2799096037132340, 1032096219799769, 2076073849781840, 1066310569118623).
import { BIG, OFFICE, SMALL, ground, says } from './draw.js';

const AT = [1273, 5125];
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

// ---- Greco Strom: a shop in bright blue under a broad marble canopy, metamed over it, round balconies at the corner
const BLUE = 0x1d4684, CHALK = 0xe4dfd3, BUTTER = 0xe0d6bd, G0 = 5.5, G1 = 3, gy = (k) => G0 + G1 * k, CORNER = [['S', 0], ['S'], ['E']];
const cages = join(
  ...up(4, (j) => { const k = j + 1, o = { slab: CHALK, iron: 0xe7e4da, high: 0.95 }; return [balcony('S', 0.3, 5.2, gy(k), 1.6, o), balcony('E', 4.2, 10.1, gy(k), 1.6, o), doors('S', gy(k), k + 1, [[1, 2.8], [3.4, 4.8]]), doors('S', gy(k), k + 1, [[6, 7.2]], 0.8, 2.1), doors('S', gy(k), k + 1, [[9.2, 11.4]]), doors('E', gy(k), k + 1, [[1.6, 2.6]], 0.8, 2.1), doors('E', gy(k), k + 1, [[4.8, 6.8], [7.6, 9.6]])]; }),
  doors('S', gy(0), 1, [[1, 4.6], [6, 8], [9, 11.6]], 0.8, 2.2), doors('E', gy(0), 1, [[1, 3.4], [5, 6.4], [7.4, 9]], 0.8, 2.2),
);
const greco = {
  name: 'kalamaria-aigaiou greco', at: AT, seed: 3661, levels: 6, gf: G0, fh: G1, back: 0, first: 9, paint: CHALK,
  ring: [[-6.1, -30.1, 2], [1.4, -36.9, 0], [9.9, -27.6, 1], [2.3, -20.8, 1]], frames: { W: { wall: 0 }, E: { wall: 2 }, S: { wall: 3 } }, storeys: { 0: [[10.12, 'blind']], 2: [[10.2, 'blind']], 3: [[12.53, 'blind']] },
  plain: [['W', 0, null, -0.8, G0, 0, CHALK], ['S', 0, null, -0.8, G0, 0, BLUE], ['E', 0, 4.7, -0.8, G0, 0, BLUE], ['E', 4.7, null, -0.8, G0, 0, 0xcfc9bc]],
  panes: [
    ...cages.panes, ['S', 0.9, 5, 0.25, 3.15, 0.05, BIG, SMALL, 3], ['S', 0.9, 5, 3.9, 4.7, 0.05, BIG, SMALL, 3, 1], ['S', 5.9, 11.3, 0.25, 3.15, 0.05, BIG, SMALL, 4], ['S', 5.9, 11.3, 3.9, 4.7, 0.05, BIG, SMALL, 4, 1],
    ['E', 0.95, 4, 0.25, 3.15, 0.05, BIG, SMALL, 2], ['E', 0.95, 4, 3.9, 4.7, 0.05, BIG, SMALL, 2, 1], ['E', 7, 10, 0.4, 2.8, 0.05, BIG, OFFICE, 3], ['E', 5, 6.6, 0.1, 3, 0.05, BIG, OFFICE, 2],
  ],
  boxes: [
    ...cages.boxes, ...[['S', 0, 0.9], ['S', 5, 5.9], ['S', 11.3, 12.53], ['E', 0, 0.95], ['E', 4, 4.7]].map(([f, a, z]) => [f, a, z, -0.4, 5.3, 0, 0.35, BLUE]), ['S', 0, 12.53, 4.7, 5.3, 0, 0.3, BLUE], ['E', 0, 4.7, 4.7, 5.3, 0, 0.3, BLUE],
    ['S', 0.9, 5, 3.15, 3.9, 0, 0.2, BLUE], ['S', 5.9, 11.3, 3.15, 3.9, 0, 0.2, BLUE], ['E', 0.95, 4, 3.15, 3.9, 0, 0.2, BLUE], ['E', 6.8, 10.17, 2.9, 5, 0, 0.3, 0x55242a], ['E', 6.6, 6.85, -0.4, 5, 0, 0.35, 0x8c8b86],
    // the white posts that make a cage of the balconies
    ...[['S', 0.3], ['S', 5.05], ['E', 4.2], ['E', 9.95]].map(([f, u]) => [f, u, u + 0.15, gy(1), gy(5) + 0.4, 1.45, 1.6, CHALK]), ...[['S', 0.3, 5.2], ['E', 4.2, 10.1]].map(([f, a, z]) => [f, a, z, gy(5) + 0.2, gy(5) + 0.45, 0, 1.6, CHALK]),
  ],
  rounds: up(4, (j) => { const y = gy(j + 1); return [['S', 10.3, 0, 2, y - 0.25, y + 0.95, j ? BUTTER : 0x9ccaa5, -90, 90], ['S', 10.3, 0, 2.06, y + 0.95, y + 1.05, CHALK, -90, 90]]; }),
  sweeps: [{ path: CORNER, col: 0xd9d5cb, profile: [[0, 5.3], [1.5, 5.4], [1.5, 6.1], [0, 6.15]] }, slab(CORNER, gy(5) + 0.35, 0.5, 0.4, 0xd8c3a0)], rails: [...cages.rails, ['S', 0, 13.5, 6.1, 0.7, 1.42, 'bars', 0xdedbd2], ['E', -1, 10.17, 6.1, 0.7, 1.42, 'bars', 0xdedbd2]],
  cloths: [['S', 0.5, 5, gy(4) - 0.3, 1.3, 0.5, 0xd8c9a4], ['S', 0.5, 5, gy(5) + 0.1, 1.3, 0.5, 0xd8c9a4], ['E', 4.4, 9.9, gy(3) - 0.3, 1.3, 0.5, 0xd8d3c4]],
  boards: [['S', 1, 4.9, 3.2, 3.85, 0.22, 'greco', 0.6], ['S', 6.6, 10.5, 3.2, 3.85, 0.22, 'greco', 0.6], ['E', 0.98, 3.97, 3.25, 3.8, 0.22, 'greco', 0.6], ['S', 0.2, 7.4, 6.35, 8.05, 1.55, 'meta', 0.3], ['E', -0.6, 3.9, 6.35, 7.45, 1.55, 'meta', 0.3], ['E', 6.9, 10.1, 4, 4.95, 0.32, 'plus', 0.2], ['E', 6.9, 10.1, 2.95, 3.95, 0.32, 'list', 0.1]],
  pictures: {
    greco: [430, 72, (g, w, h) => { ground(g, w, h, '#1a3d73'), (g.strokeStyle = '#eef1f5'), (g.lineWidth = 5), g.beginPath(), g.moveTo(34, 58), g.lineTo(14, 32), g.lineTo(24, 16), g.lineTo(34, 27), g.lineTo(44, 16), g.lineTo(54, 32), g.closePath(), g.stroke(), says(g, 'GRECO STROM', w * 0.56, h * 0.53, w * 0.8, 'round', 45, '#f3f5f8'); }],
    meta: [560, 132, (g, w, h) => { ground(g, w, h, '#dfe5e4'), (g.strokeStyle = '#2f8f9d'), (g.lineWidth = 8), g.beginPath(), g.arc(62, 62, 38, 0.6, 5.2), g.stroke(), (g.strokeStyle = '#7dbb6a'), g.beginPath(), g.moveTo(40, 86), g.quadraticCurveTo(66, 60, 60, 26), g.stroke(), says(g, 'metamed', w * 0.58, h * 0.43, w * 0.72, 'soft', 92, '#3f97a6'), lines(g, 150, h * 0.83, 350, 1, 24, '#6f8f97'); }],
    // the name goes on behind a pole in every photograph
    plus: [320, 95, (g, w, h) => { ground(g, w, h, '#55242a'), (g.fillStyle = '#ece3da'), g.fillRect(36, 20, 15, 55), g.fillRect(16, 40, 55, 15), lines(g, 96, 30, 190, 1, 84, '#ece3da'); }],
    list: [320, 100, (g, w, h) => { ground(g, w, h, '#d9d0bf'), lines(g, 40, 14, 230, 3, 28, '#6a4a40'); }],
  },
  street: [['clear', 'S', 6, 4, 8, 'tree'], ['clear', 'S', 6, 4, 9, 'fence'], ['clear', 'E', 4, 4, 7, 'fence'], ['clear', 'E', 4, 4, 5, 'tree'], ['bush', 'S', 0.8, 2, 0.8]],
  glows: [['S', 3, 1.3, 3.2, 2.3, 2.1, 1.8], ['S', 8.6, 1.3, 3.4, 2.3, 2.1, 1.8], ['E', 2.5, 1.3, 2.8, 2.3, 2.1, 1.8]],
};

// ---- elite strom: black ribs over the shop, dark glass over that, glazed balconies with yellow awnings
const SHELL = 0xe3dccd, TAR = 0x2a2b2d, Q0 = 10.2, Q1 = 3, qy = (k) => Q0 + Q1 * k, EDGE = [['N', 0], ['N'], ['S', 6.3]];
const nests = join(...up(5, (k) => [doors('N', qy(k), k + 1, [[0.8, 3.4], [4.6, 7.2], [8.6, 11.8]]), doors('S', qy(k), k + 1, [[1.2, 4.6]]), ...(k < 4 ? [doors('S', qy(k), k + 1, [[6.9, 7.45], [7.75, 8.3], [8.6, 9.15]], 0.5, 2.3)] : []), balcony('S', 10, 12.7, qy(k) - 0.6, 1.1, { slab: 0xc4ab93, iron: 0x40352f }), doors('S', qy(k) - 0.6, k + 1, [[10.4, 12.2]])]));
const elite = {
  name: 'kalamaria-aigaiou elite', at: AT, seed: 3650, levels: 6, gf: Q0, fh: Q1, back: 0, first: 9, paint: SHELL,
  ring: [[43.5, 1.9, 2], [34.1, 10.9, 1], [25.3, 1.7, 1], [34.7, -7.2, 0]], frames: { S: { wall: 1 }, N: { wall: 2 } }, storeys: { 1: [[9.6, 'blind'], [12.73, 'blind', { tint: 0xc7ad95 }]], 2: [[12.94, 'blind']] },
  plain: [['S', 0, 9.6, -0.8, Q0, 0, SHELL], ['S', 9.6, null, -0.8, Q0, 0, 0xc7ad95], ['N', 0, null, -0.8, Q0, 0, 0x8b8a86]],
  panes: [
    ...nests.panes, ['N', 0.5, 4.2, 0.15, 3.2, 0.05, BIG, SMALL, 3], ['N', 4.9, 8.4, 0.15, 3.2, 0.05, BIG, SMALL, 2], ['N', 9.1, 12.4, 0.15, 3.2, 0.05, BIG, SMALL, 2], ['S', 0.6, 5.8, 0.15, 3.2, 0.05, BIG, SMALL, 4], ['S', 6.9, 8.4, 0.1, 2.7, 0.05, BIG, OFFICE, 2], ['S', 10, 12.4, 0.2, 2.9, 0.05, BIG, SMALL, 3],
    ['N', 1.2, 3.8, 6, 7.7, 0.1, BIG, OFFICE, 2, 1], ['N', 6, 8.4, 6, 7.7, 0.1, BIG, OFFICE, 2, 1], ['S', 2.6, 4.8, 7.9, 9.5, 0.1, BIG, OFFICE, 2, 2],
  ],
  boxes: [
    ...nests.boxes, ...[['N', 0, 0.5], ['N', 4.2, 4.9], ['N', 8.4, 9.1], ['N', 12.4, 12.94], ['S', 0, 0.6], ['S', 5.8, 6.4]].map(([f, a, z]) => [f, a, z, -0.4, 3.3, 0, 0.3, TAR]), ['N', 4.3, 5.2, 5.5, 9.9, 0, 0.3, 0xa5a39d], ['S', 9.35, 9.62, -0.4, 25.4, 0, 0.3, SHELL],
    // the glass box that stands out at the corner
    ['N', 11, 13.4, 5.75, 9.4, 0, 0.6, 0x20282e], ['S', 0, 0.9, 5.75, 9.4, 0, 0.6, 0x20282e], ['S', 6.6, 9.3, 2.9, 3.2, 0, 1, 0xd9d4c8], ['S', 6.75, 8.5, 0.05, 2.75, 0.03, 0.045, 0x1e3c66], ['S', 9.9, 12.6, 3, 3.5, 0, 0.12, 0xb39a83],
  ],
  sweeps: [
    { path: EDGE, col: TAR, profile: [[0, 3.25], [1, 3.25], [1, 4.15], [0.9, 4.15]] }, ...up(4, (k) => [{ path: EDGE, col: k % 2 ? 0x4a4b4d : 0x3b3c3e, profile: [[0.9 + k * 0.08, 4.15 + k * 0.3], [0.98 + k * 0.08, 4.17 + k * 0.3], [0.98 + k * 0.08, 4.43 + k * 0.3], [0, 4.45 + k * 0.3]] }]), { path: EDGE, col: 0xc9c7c0, profile: [[0, 5.35], [1.3, 5.35], [1.3, 5.5], [0, 5.6]] },
    slab(EDGE, qy(0), 1.6, 0.35, 0xdccfba, 0.9), ...[1, 2, 3, 4].map((k) => slab(EDGE, qy(k), 1.5, 0.28, 0xdccfba)), slab(EDGE, qy(5) + 0.3, 1.6, 0.3, 0xdccfba),
  ],
  rails: [...nests.rails, ...[1, 2, 3, 4].flatMap((k) => [['N', 0, 14.4, qy(k), 0.95, 1.46, 'glass', 0x8ba3a8], ['S', -1.4, 6.3, qy(k), 0.95, 1.46, 'glass', 0x8ba3a8]])],
  cloths: [[1, 'N', 6, 12.6], [2, 'N', 0.6, 6], [1, 'S', 0, 6], [2, 'S', 0, 6], [3, 'N', 7, 12.6], [4, 'S', 0.4, 6]].map(([k, f, a, z]) => [f, a, z, qy(k) - 0.3, 2.1, 1.3, 0xd6b25f]),
  boards: [
    ['N', 5.6, 11.2, 3.3, 4.1, 1.03, 'name', 0.6], ['S', 0.3, 5.9, 3.3, 4.1, 1.03, 'name', 0.6], ['N', 0.3, 4.3, 5.7, 9.8, 0.06, 'dark', 0], ['N', 5.2, 11, 5.7, 9.8, 0.06, 'dark', 0], ['S', 0.9, 5.2, 5.7, 9.8, 0.06, 'dark', 0], ['S', 5.2, 9.3, 3.3, 9.8, 0.06, 'dark', 0], ['S', 0, 0.86, 6, 7.4, 0.62, 'sky', 0], ['N', 11.1, 13.3, 6, 7.4, 0.62, 'sky', 0], ['S', 0, 0.86, 7.7, 9.2, 0.62, 'sky', 0], ['N', 11.1, 13.3, 7.7, 9.2, 0.62, 'sky', 0],
    ['S', 7.4, 8.7, qy(4) + 0.7, qy(4) + 2, 0.05, 'eye', 0],
  ],
  pictures: {
    name: [580, 82, (g, w, h) => { ground(g, w, h, '#242527'), says(g, 'elite strom', w / 2, h * 0.5, w * 0.76, 'fat', 74, '#f2f1ee'); }],
    dark: [260, 260, (g, w, h) => { const f = g.createLinearGradient(0, 0, w, h); f.addColorStop(0, '#2c3f55'), f.addColorStop(0.5, '#1b2734'), f.addColorStop(1, '#141b22'), (g.fillStyle = f), g.fillRect(0, 0, w, h), (g.fillStyle = 'rgba(150,180,205,.14)'), g.beginPath(), g.moveTo(0, h * 0.7), g.lineTo(w, h * 0.2), g.lineTo(w, h * 0.45), g.lineTo(0, h), g.fill(), (g.fillStyle = '#0c1115'); for (let k = 0; k <= 4; k++) g.fillRect((w * k) / 4 - 2, 0, 4, h); for (const y of [0, 0.5, 1]) g.fillRect(0, h * y - 2, w, 4); }],
    sky: [120, 80, (g, w, h) => { const f = g.createLinearGradient(0, 0, w, h); f.addColorStop(0, '#7ea3c4'), f.addColorStop(0.6, '#4c6c8a'), f.addColorStop(1, '#2a3a48'), (g.fillStyle = f), g.fillRect(0, 0, w, h); }],
    eye: [90, 90, (g, w, h) => { ground(g, w, h, '#e3dccd'), (g.fillStyle = '#c9c0ae'), g.beginPath(), g.arc(45, 45, 42, 0, 7), g.fill(), (g.fillStyle = '#5b7078'), g.beginPath(), g.arc(45, 45, 32, 0, 7), g.fill(); }],
  },
  street: [['clear', 'N', 7, 5, 7, 'tree'], ['palm', 'N', 3, 5, 0.9], ['palm', 'N', 8.4, 5, 0.9]],
  glows: [['N', 2.4, 1.4, 3, 2.3, 2, 1.6], ['N', 7, 1.4, 3, 2.3, 2, 1.6], ['S', 3.2, 1.4, 3.2, 2.3, 2, 1.6]],
};

// ---- Matt Royal: a glazed shop under a stepped white canopy, balconies of pale stone and white bars over it
const STONE = 0xd9d3c5, WALNUT = 0x4c3629, R0 = 4.7, R1 = 3.05, ry = (k) => R0 + R1 * k, WRAP = [['S', 8.4], ['S'], ['E', 6.6]];
const royal = join(...up(4, (k) => [balcony('S', 0.2, 5.4, ry(k), 1.5, { slab: 0xe2ddd1, iron: 0xe6e3da }), doors('S', ry(k), k + 1, [[1, 2.8], [3.4, 5], [9.4, 11.4], [12, 13.2]]), doors('S', ry(k), k + 1, [[6, 7.9]], 0.6, 2.2), doors('E', ry(k), k + 1, [[1, 2.8], [4, 5.6]]), doors('E', ry(k), k + 1, [[8, 9.2], [10.4, 11.6]], 0.8, 2.1)]));
const matt = {
  name: 'kalamaria-aigaiou matt', at: AT, seed: 31036, levels: 5, gf: R0, fh: R1, back: 0, first: 9, paint: STONE,
  ring: [[-27.1, -7.2, 1], [-18.8, 2.1, 1], [-29, 11.1, 2], [-37.3, 1.8, 0]], frames: { E: { wall: 0 }, S: { wall: 1 }, B: { wall: 2 } }, storeys: { 0: [[12.47, 'blind']], 1: [[13.6, 'blind']], 2: [[12.47, 'blind']] }, plain: ['E', 'S', 'B'].map((f) => [f, 0, null, -0.8, R0, 0, 0xcdc6b8]),
  panes: [...royal.panes, ['S', 0.6, 4.6, 0.15, 3.2, 0.05, BIG, SMALL, 3], ['S', 4.9, 8.9, 0.15, 3.2, 0.05, BIG, SMALL, 3], ['S', 9.2, 12.8, 0.15, 3.2, 0.05, BIG, SMALL, 3], ['E', 0.8, 2.8, 0.1, 3.2, 0.05, BIG, SMALL, 2], ['E', 3.5, 6.8, 0.15, 3.2, 0.05, BIG, SMALL, 2], ['E', 8.4, 11.6, 0.5, 3, 0.05, BIG, OFFICE, 3]],
  boxes: [
    ...royal.boxes, ['S', 0, 0.55, -0.4, 3.5, 0, 0.3, 0xe7e4dc], ['S', 4.62, 4.88, -0.4, 3.5, 0, 0.2, 0xe7e4dc], ['S', 8.92, 9.18, -0.4, 3.5, 0, 0.2, 0xe7e4dc], ['S', 12.85, 13.6, -0.4, 3.5, 0, 0.4, WALNUT], ['E', 0, 0.75, -0.4, 3.5, 0, 0.4, WALNUT], ['E', 2.85, 3.45, -0.4, 3.5, 0, 0.35, WALNUT], ['E', 6.85, 8.2, -0.4, 3.5, 0, 0.3, 0xb9b2a4],
    ['E', 2.4, 3.4, -0.4, 2.85, 2.7, 3.1, 0x66503f], ['E', 2.7, 3.1, 0.1, 1.3, 3.1, 3.13, 0x8a7051], ['E', 1.2, 4.6, 2.85, 2.95, 2.75, 3.05, WALNUT], ['S', 0, 11, -0.4, 0.45, 3, 3.2, 0xcfc9bd], ...up(5, (k) => [['E', 6.9, 8.15, 0.3 + k * 0.6, 0.36 + k * 0.6, 0.3, 0.33, 0x8f897d]]),
  ],
  sweeps: [
    { path: [['S', -1], ['S'], ['E', 7.4]], col: 0xe6e3da, profile: [[0, 3.45], [1.9, 3.45], [1.9, 3.7], [2.1, 3.7], [2.1, 3.98], [2.3, 3.98], [2.3, 4.4], [0, 4.7]] }, { path: [['S', -1], ['S'], ['E', 7.4]], col: 0xa8604a, profile: [[2.32, 4.4], [2.32, 4.5], [0, 4.85]] },
    ...[1, 2, 3].map((k) => slab(WRAP, ry(k), 1.6, 0.35, 0xe2ddd1)), { path: [['S', 0], ['S'], ['E']], col: 0xe2ddd1, profile: [[0, ry(4) - 0.1], [1.8, ry(4) - 0.1], [1.8, ry(4) + 0.15], [0, ry(4) + 0.5]] }, { path: [['S', 0], ['S'], ['E']], col: 0xa8604a, profile: [[1.82, ry(4) + 0.13], [1.82, ry(4) + 0.22], [0, ry(4) + 0.58]] },
  ],
  rails: [...royal.rails, ...[0, 1, 2, 3].flatMap((k) => [['S', 8.4, 15.1, ry(k) + (k ? 0 : 0.1), 1, 1.55, 'bars', 0xe6e3da], ['E', -1.5, 6.6, ry(k) + (k ? 0 : 0.1), 1, 1.55, 'bars', 0xe6e3da]]), ['S', 0, 11, 0.45, 0.85, 3.1, 'bars', 0xc6c6c0]],
  cloths: [['S', 8.6, 13.4, ry(2) - 0.4, 1.4, 0.8, 0xcdb79d], ['S', 0.4, 5.2, ry(2) - 0.4, 1.3, 0.6, 0xcdb79d]],
  boards: [['E', 1.2, 4.6, 2.95, 3.42, 2.92, 'name', 0.6], ['E', 2.5, 3.3, 1.7, 2.5, 3.12, 'gold', 0.2], ['S', 9.6, 11.6, 0.9, 2.4, 0.07, 'panel', 0.3]],
  pictures: {
    name: [420, 58, (g, w, h) => { ground(g, w, h, '#2a2523'), says(g, 'MATT ROYAL', w / 2, h * 0.54, w * 0.92, 'didot', 52, '#f3f0e8'); }],
    gold: [100, 100, (g, w, h) => { ground(g, w, h, '#66503f'); for (const y of [8, 54]) (g.fillStyle = '#b8995d'), g.fillRect(10, y, 80, 36), lines(g, 20, y + 9, 60, 2, 13, '#5a432e'); }],
    panel: [200, 150, (g, w, h) => { ground(g, w, h, '#cfd6d1'), (g.strokeStyle = '#7d8a83'), (g.lineWidth = 3), g.strokeRect(8, 8, w - 16, h - 16), lines(g, 60, 62, 80, 2, 18, '#7d8a83'); }],
  },
  street: [['clear', 'E', 3, 4, 3, 'tree'], ['clear', 'S', 11, 5, 7, 'tree'], ['plane', 'E', 10.5, 6, 1.3]], glows: [['S', 3, 1.5, 3.2, 2.5, 2.1, 1.5], ['S', 10.5, 1.5, 3.2, 2.5, 2.1, 1.5], ['E', 2.4, 1.5, 3.2, 2.5, 2.1, 1.5]],
};

// ---- the old yellow flats on their low wall, green awnings and wrought iron
const CUSTARD = 0xdfae58, PUTTY = 0xd6cdb8, IRONY = 0x4b4a44, y0 = 1.25, yy = (k) => y0 + 3.05 * k;
const irons = join(...[0, 1, 2].flatMap((k) => { const o = { slab: 0xd5d0c4, iron: IRONY, kind: 'ornate', high: 0.95 }; return [balcony('N', 2.8, 9.6, yy(k), 1.3, o), balcony('N', 9.8, 17, yy(k), 1.3, o), balcony('E', 0.6, 13.6, yy(k), 1.3, o), doors('N', yy(k), k, [[3.4, 5], [6.6, 8.2], [10.6, 12.2], [14, 15.8]]), doors('E', yy(k), k, [[1.6, 3.2], [5, 6.6], [8.4, 10], [11.4, 12.8]])]; }));
const yellow = {
  name: 'kalamaria-aigaiou yellow', at: AT, seed: 27395, levels: 3, gf: 4.3, fh: 3.05, back: 0, first: 9, paint: PUTTY, worn: 0.35,
  ring: [[-8.6, 32.2, 1], [4.2, 20.7, 1], [15.3, 33.1, 2], [2.5, 44.5, 0]], frames: { N: { wall: 0 }, E: { wall: 1 }, B: { wall: 2 } }, storeys: { 0: [[17.21, 'blind']], 1: [[16.64, 'blind', { tint: 0xd9b26a }]], 2: [[17.14, 'blind']] },
  plain: [['N', 0, null, -0.8, 4.3, 0, PUTTY], ['E', 0, null, -0.8, 4.3, 0, 0xd9b26a], ['B', 0, null, -0.8, 4.3, 0, PUTTY]],
  panes: [...irons.panes, ...[3.4, 7, 11, 14.6].map((u) => ['N', u, u + 1.6, 0.2, 0.9, 0.05, BIG, OFFICE, 2])],
  boxes: [
    ...irons.boxes, ['N', 0, 2, -0.4, 11, 0, 0.6, PUTTY], ['E', 15.7, 16.64, -0.4, 11, 0, 0.6, PUTTY], ['E', 14, 15.7, -0.4, 10.4, 0, 0.45, CUSTARD], ...[4.3, 7.35].map((y) => ['E', 14, 15.7, y - 0.14, y + 0.06, 0, 0.55, 0xc9c0ab]), ...[0.6, 1.2].map((u) => ['N', u, u + 0.08, 8, 11, 0.6, 0.68, 0xc3b9a3]),
    ['N', 2, 17.2, 10.3, 10.6, -0.3, 1.2, 0xcfc9bb], ['E', 0, 14, 10.3, 10.6, -0.3, 1.2, 0xcfc9bb], ['N', -1.5, 17.2, -0.4, 0.55, 2.2, 2.4, 0xc6bfb0], ['E', 0, 17.8, -0.4, 0.55, 2.2, 2.4, 0xc6bfb0],
  ],
  rails: [...irons.rails, ['N', 2, 17.2, 10.6, 0.95, 1.1, 'ornate', 0xd9d6cc], ['E', 0, 14, 10.6, 0.95, 1.1, 'ornate', 0xd9d6cc], ['N', -1.4, 17.2, 0.55, 0.7, 2.3, 'bars', 0x3b3a37], ['E', 0, 17.7, 0.55, 0.7, 2.3, 'bars', 0x3b3a37]],
  cloths: [['N', 3, 9.4, yy(1) - 0.25, 1.3, 0.8, 0xd3c7b0], ['N', 10, 16.8, yy(1) - 0.25, 1.3, 0.6, 0xd3c7b0], ['N', 3, 9.4, yy(2) - 0.25, 1.3, 0.5, 0x2f7a62], ['N', 10, 16.8, yy(2) - 0.25, 1.3, 0.5, 0x2f7a62], ['E', 5, 13.4, yy(2) - 0.25, 1.3, 0.6, 0x2f7a62]],
  boards: [['E', 14.02, 16.62, 3.15, 4.15, 0.62, 'bellos', 0.15], ['N', 0.02, 2.3, 3.15, 4.15, 0.62, 'bellos', 0.15]],
  pictures: { bellos: [290, 112, (g, w, h) => { ground(g, w, h, '#1c1c1d'), says(g, 'BELLOS', w / 2, h * 0.32, w * 0.6, 'didot', 44, '#dfdcd4'), lines(g, 40, h * 0.64, 200, 2, 19, '#a9a69e'); }] },
  hedges: [['N', 3, 16, 1.7, 0.8]], street: [['clear', 'N', 0, 3, 6, 'tree'], ['clear', 'N', 5, 4, 8, 'tree'], ['clear', 'N', 13, 4, 6, 'tree'], ['clear', 'E', 13, 4, 7, 'tree'], ['clear', 'N', 6, 3, 9, 'fence'], ['clear', 'E', 12, 3, 9, 'fence']], glows: [],
};

export const PORTRAITS = { '26_47': { 3661: greco, 3650: elite, 27395: yellow }, '25_47': { 31036: matt } };
