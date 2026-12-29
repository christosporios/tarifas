// Where Λεωφόρος Στρατού, Παπαναστασίου and Κωνσταντινουπόλεως meet, measured on panoramas of Thursday 22 October 2026 (mapillary 1467706865248742, 2105793680105756, 1130048289607208, 28427055310323888, 2724767734592311, 986143180499921).
import { BIG, CAFE, OFFICE, PHARMACY, SMALL, entrance, ground, plate, says } from './draw.js';

const AT = [1501, 1563], up = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat();
const die = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
/** Storeys of flats that are all alike. win: [from, to, foot, top] of the windows, each with a shutter that is down as far as chance has it; bal: [from, to, how far out, 'wall' or a kind of rail, colour of the slab, of the rail]. */
const rows = (f, ks, G, F, win, bal, { shut = 0xd6d2c6, seed = 7, slab = 0.2, high = 0.95 } = {}) => {
  const r = die(seed), s = { panes: [], boxes: [], rails: [] };
  for (const k of ks) {
    const y = G + F * k;
    for (const [a, z, foot = 0.05, top = 2.25] of win) {
      const d = r(), e = r();
      s.panes.push([f, a, z, y + foot, y + top, 0.07, BIG, 0, Math.max(1, Math.round((z - a) / 0.85)), k + 1]), s.boxes.push([f, a - 0.05, z + 0.05, y + top, y + top + 0.17, 0, 0.13, shut]);
      if (d < 0.6) s.boxes.push([f, a, z, y + top - (top - foot) * (d < 0.22 ? 1 : 0.2 + 0.5 * e), y + top, 0.08, 0.12, shut]);
    }
    for (const [a, z, out, kind, col, iron] of bal) {
      s.boxes.push([f, a, z, y - slab, y, 0, out, col]);
      if (kind === 'wall') s.boxes.push([f, a, z, y, y + high, out - 0.1, out, iron], [f, a, a + 0.1, y, y + high, 0, out - 0.1, iron], [f, z - 0.1, z, y, y + high, 0, out - 0.1, iron]);
      else if (kind) s.rails.push([f, a, z, y, high, out - 0.04, kind, iron]), s.boxes.push([f, a, z, y + high, y + high + 0.05, out - 0.07, out - 0.01, iron], [f, a, a + 0.04, y, y + high, 0, out - 0.05, iron], [f, z - 0.04, z, y, y + high, 0, out - 0.05, iron]);
    }
  }
  return s;
};
const all = (l, k) => l.flatMap((s) => s[k] || []);
const far = (ring, i) => { const a = ring[i], b = ring[(i + 1) % ring.length]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
const bare = (ring, ...walls) => Object.fromEntries(walls.map((i) => [i, [[far(ring, i), 'blind']]]));
const to = (n, a = 0) => Array.from({ length: n - a }, (_, k) => k + a);
/** Balconies that go round corners: path as in `sweeps`, rails: [front, from, to] a little longer than the front where it turns. */
const wrap = (path, rails, ys, out, kind, col, iron, high = 0.95) => ({ sweeps: ys.map((y) => ({ path, profile: [[0, y - 0.22], [out, y - 0.22], [out, y], [0, y]], col })), rails: ys.flatMap((y) => rails.map(([f, a, z]) => [f, a, z, y, high, out - 0.04, kind, iron])), boxes: ys.flatMap((y) => rails.map(([f, a, z]) => [f, a, z, y + high, y + high + 0.05, out - 0.07, out - 0.01, iron])) });

// ---- the flats with the opticians at the point of the crossing
const BEIGE = 0xcdbea5, EDGE = 0xe0d8c8, BARS = 0xd3d1ca, DARK = 0x1d1e20, G1 = 4.4, F1 = 2.95;
const pRing = [[1.5, -22.7, 0], [12, -25.4, 2], [22, -14.5, 0], [20.8, -7.8, 1], [11.1, -5.4, 1], [5.2, -11.8, 1]], PW = far(pRing, 5), PC = far(pRing, 4), PS = far(pRing, 3), pys = to(7, 1).map((k) => G1 + F1 * (k - 1));
const pOpen = [rows('W', to(6), G1, F1, [[1, 2.1], [4.2, 6], [7.6, 9.4]], [], { seed: 3 }), rows('C', to(6), G1, F1, [[1, 2.8], [4.6, 5.8], [6.8, 7.8]], [], { seed: 5 }), rows('S', to(6), G1, F1, [[1, 2.2], [3.6, 5.4], [7.4, 8.6]], [], { seed: 8 })];
const pWrap = wrap([['W', 1.4], ['W'], ['C'], ['S', 9]], [['W', 1.4, PW + 0.27], ['C', -0.27, PC + 0.74], ['S', -0.74, 9]], pys, 1.25, 'bars', EDGE, BARS);
const focus = (g, w, h) => { ground(g, w, h, '#1b1c1e'), says(g, 'focus', w * 0.27, h * 0.56, w * 0.26, 'round', 54, '#f1f0ec'), says(g, 'optical', w * 0.76, h * 0.56, w * 0.32, 'round', 54, '#f1f0ec'), (g.strokeStyle = '#f1f0ec'), (g.lineWidth = 5), g.beginPath(), g.moveTo(w * 0.41, h * 0.62), g.quadraticCurveTo(w * 0.5, h * 0.05, w * 0.59, h * 0.62), g.stroke(), (g.lineWidth = 3), g.beginPath(), g.moveTo(w * 0.42, h * 0.66), g.quadraticCurveTo(w * 0.5, h * 0.95, w * 0.58, h * 0.66), g.stroke(), (g.fillStyle = '#5a8f8a'), g.beginPath(), g.arc(w * 0.5, h * 0.56, 11, 0, 7), g.fill(); };
/** Zigzags with a burger on them, as round the hatch of the burger shop. */
const burger = (g, w, h) => {
  ground(g, w, h, '#e9e7e2'), (g.strokeStyle = '#2b3a63'), (g.lineWidth = 6); for (let y = -10; y < h; y += 20) { g.beginPath(); for (let k = 0; k <= 12; k++) g[k ? 'lineTo' : 'moveTo']((w * k) / 12, y + (k % 2 ? 10 : 0)); g.stroke(); }
  (g.fillStyle = '#2f86c9'), g.beginPath(), g.moveTo(w * 0.35, 0), g.lineTo(w, 0), g.lineTo(w, h * 0.5), g.fill(), (g.fillStyle = '#d14a86'), g.beginPath(), g.moveTo(0, h * 0.72), g.lineTo(w, h * 0.9), g.lineTo(w, h), g.lineTo(0, h), g.fill(), (g.fillStyle = '#e8c23c'), g.beginPath(), g.ellipse(w * 0.62, h * 0.2, w * 0.27, h * 0.09, 0, 0, 7), g.fill();
  const x = w * 0.5, q = w * 0.34; (g.fillStyle = '#c98235'), g.beginPath(), g.arc(x, h * 0.5, q, Math.PI, 0), g.fill(), (g.fillStyle = '#6fa83e'), g.fillRect(x - q * 1.08, h * 0.5, q * 2.16, 9), (g.fillStyle = '#5a2f1e'), g.fillRect(x - q, h * 0.5 + 9, q * 2, 17), (g.fillStyle = '#e8b33a'), g.fillRect(x - q, h * 0.5 + 24, q * 2, 7), (g.fillStyle = '#c98235'), g.fillRect(x - q, h * 0.5 + 31, q * 2, 18);
};
/** The front of a kiosk shop, full of drinks and papers. */
const wares = (seed, cols) => (g, w, h) => { const r = die(seed); ground(g, w, h, '#26232a'); for (let y = 6; y < h - 26; y += 34) { for (let x = 4; x < w - 12; ) { const a = 9 + 16 * r(); (g.fillStyle = cols[Math.floor(cols.length * r())]), g.fillRect(x, y + 6 * r(), a, 24), (x += a + 3); } (g.fillStyle = '#4a474d'), g.fillRect(0, y + 29, w, 3); } };
const MIX = ['#e0a33a', '#c8433b', '#3f7fb5', '#ece6da', '#5b9a55', '#7a4a8c', '#d9d15a', '#b9b4ab'];
const point = {
  name: 'papanastasiou-stratou point', at: AT, seed: 32455, levels: 7, gf: G1, fh: F1, back: 0, first: 9, paint: BEIGE, worn: 0.2, ring: pRing, frames: { S: { wall: 3 }, C: { wall: 4 }, W: { wall: 5 } }, storeys: bare(pRing, 3, 4, 5),
  plain: [['S', 0, null, -0.8, G1, 0, 0x3a3734], ['C', 0, null, -0.8, G1, 0, 0x2f2c2b], ['W', 0, null, -0.8, G1, 0, DARK]],
  panes: [...all(pOpen, 'panes'), ['W', 4.0, 6.7, 0.35, 2.5, 0.1, BIG, SMALL, 2], ['W', 7.7, 9.2, 0.05, 2.5, 0.1, BIG, SMALL, 1], ['W', 9.4, 10.9, 0.35, 2.5, 0.1, BIG, SMALL, 1], ['W', 4.0, 6.7, 3.15, 4, 0.1, BIG, OFFICE, 2], ['W', 7.7, 10.9, 3.15, 4, 0.1, BIG, OFFICE, 2], ['C', 0.4, 4, 0.1, 2.9, 0.06, BIG, SMALL, 2], ['C', 4.4, 8.4, 0.1, 2.9, 0.06, BIG, SMALL, 3], ['S', 0.5, 2, 0.1, 2.8, 0.06, BIG, SMALL, 1]],
  boxes: [
    ...all(pOpen, 'boxes'), ...pWrap.boxes, ['W', 0, 1.3, -0.6, G1 + 6 * F1, 0, 0.5, 0xd9cdb6], ['W', 3.4, 3.95, -0.5, G1 - 0.2, 0, 0.22, DARK], ['W', 6.75, 7.65, -0.5, G1 - 0.2, 0, 0.22, DARK], ['W', 10.95, PW, -0.5, G1 - 0.2, 0, 0.22, DARK], ['W', 3.4, PW, 4, G1 - 0.2, 0, 0.22, DARK], ['W', 3.4, PW, 2.5, 3.15, 0, 0.24, DARK], ['W', 3.95, 6.75, -0.4, 0.35, 0, 0.2, DARK],
    ['W', 1.3, 3.4, -0.6, G1, 0, 0.1, 0xc8bca4], ['C', 4, 4.4, -0.5, G1, 0, 0.25, 0xb9ad97], ['S', 9, 9.95, -0.6, G1 + 6 * F1, 0, 0.45, 0xd9cdb6], ['S', 0, 0.45, -0.5, G1, 0, 0.2, 0xb9ad97], ['S', 0, 9, 3.4, 4.1, 0, 0.3, 0x2b2730], ['W', 1.2, PW, G1 + 6 * F1 + 0.6, G1 + 6 * F1 + 0.7, -0.1, 0, EDGE],
    ...up(3, (k) => [['C', 1.2 + 2.4 * k, 2.9 + 2.4 * k, 0.55, 0.65, 0.5, 1.5, 0x8a6f4f], ['C', 1.2 + 2.4 * k, 2.9 + 2.4 * k, -0.3, 0.55, 0.6, 1.4, 0x5d5a55]]),
  ],
  rails: pWrap.rails, sweeps: pWrap.sweeps,
  cloths: [['C', -0.2, 2.95, 4.05, 2.3, 1.35, 0x8c8077, 0.1], ['C', 3.05, PC + 0.4, 4.05, 2.3, 1.35, 0x8c8077, 0.1], ['C', 2.6, PC, G1 + F1 + 2.6, 1.3, 0.45, 0xc3cb47, 0.1], ['S', 0, 6.6, G1 + F1 + 2.6, 1.3, 0.45, 0xc3cb47, 0.1], ['C', 0.3, 5, G1 + 3 * F1 + 2.6, 1.2, 0.6, 0xbfa98a, 0.1], ['W', 5, 10, G1 + 2.6, 1.1, 0.5, 0xb3a389, 0.1]], sun: true,
  boards: [['W', 4.4, 10.8, 2.52, 3.12, 0.26, 'focus', 0.5], ['S', 2.2, 4.4, 0.1, 3.3, 0.09, 'burger'], ['S', 4.7, 6.5, 0.1, 3.3, 0.09, 'drinks'], ['S', 6.8, 8.8, 0.1, 3.3, 0.09, 'burger'], ['S', 5, 8.6, 3.42, 4.08, 0.32, 'violet', 0.7], ['C', 0.5, 3.9, 0.1, 1.5, 0.09, 'shelf'], ['C', 4.5, 8.3, 0.1, 1.5, 0.09, 'shelf']],
  pictures: { focus: [640, 60, focus], burger: [180, 270, burger], drinks: [150, 270, wares(12, ['#e8762a', '#f0c23c', '#c8433b', '#ece6da', '#5a3f8c'], '#1d2430')], shelf: [260, 110, wares(23, MIX)], violet: [280, 52, (g, w, h) => { ground(g, w, h, '#1d1c24'), says(g, 'SMASH', w * 0.5, h * 0.54, w * 0.66, 'wide', 44, '#c653b4', 900); }] },
  street: [['clear', 'W', 4.4, 1.4, 1.5, 'tree']], glows: [['W', 5.4, 1.4, 3, 2.3, 2, 1.7], ['W', 9.2, 1.4, 3, 2.3, 2, 1.7], ['C', 2, 1.5, 3.2, 2.4, 2, 1.5], ['C', 6.4, 1.5, 3.2, 2.4, 2, 1.5], ['S', 5, 1.4, 3, 2.3, 2, 1.4]],
};

// ---- next to it, the café with the dark awning
const G2 = 4.2, F2 = 2.95, cRing = [[-1.8, -32.2, 0], [13.7, -36.9, 2], [14.9, -32.2, 2], [19.2, -33.3, 2], [20.6, -28.3, 2], [12, -25.4, 0], [1.5, -22.7, 1]], CL = far(cRing, 6);
const cOpen = [rows('W', to(6), G2, F2, [[0.7, 2.5], [4, 5.2], [7, 8.8]], [[0.2, CL - 0.3, 1.25, 'bars', EDGE, BARS]], { seed: 31 })];
const bistro = {
  name: 'papanastasiou-stratou cafe', at: AT, seed: 32456, levels: 7, gf: G2, fh: F2, back: 0, first: 9, paint: 0xd6c9b2, worn: 0.25, ring: cRing, frames: { W: { wall: 6 } }, storeys: bare(cRing, 6), plain: [['W', 0, null, -0.8, G2, 0, 0x37322e]],
  panes: [...all(cOpen, 'panes'), ...[[0.5, 3], [3.6, 6.3], [6.9, 9.6]].map(([a, z]) => ['W', a, z, 0.1, 2.8, 0.06, BIG, CAFE, 2])],
  boxes: [...all(cOpen, 'boxes'), ...[0, 3.05, 6.35, 9.65].map((u) => ['W', u, u + 0.5, -0.5, 3.3, 0, 0.3, 0xcdbf9f]), ['W', 0, CL, 2.85, 3.4, 0, 0.25, 0xcdbf9f], ['W', 0, CL, 3.4, 3.8, 0, 0.6, 0x33312f], ...[3.3, 6.6].map((u) => ['W', u - 0.08, u + 0.08, 2.1, 2.4, 0.3, 0.42, 0xf0dca8])],
  rails: all(cOpen, 'rails'), cloths: [['W', 0, CL, 3.9, 1.9, 0.5, 0x2b2a2c, 0.3], ['W', 3, 9, G2 + F2 + 2.5, 1.2, 0.5, 0xb9ac94, 0.1]], sun: true, boards: [], pictures: {},
  glows: [['W', 2, 1.5, 3.2, 2.4, 2, 1.3], ['W', 6, 1.5, 3.2, 2.4, 2, 1.3], ['W', 8.6, 1.5, 3.2, 2.4, 2, 1.3]],
};

// ---- the flats of salmon colour over Vodafone
const SALMON = 0xd8c0ac, CLAY = 0xb8947f, RED = 0x98302c, G3 = 5, F3 = 2.95, vRing = [[-23.2, 1.6, 2], [-24.6, -4.1, 2], [-21.4, -4.8, 2], [-22.8, -11.1, 0], [-13.9, -14.1, 1], [-9.3, -1.9, 1]], VE = far(vRing, 4), VS = far(vRing, 5), T3 = G3 + 6 * F3;
const vOpen = [rows('E', [0, 1], G3, F3, [[2.2, 3.6, 0.85], [6.6, 7.8, 0.85], [9.4, 10.8, 0.85]], [], { seed: 41, shut: 0xe9e2d6 }), rows('S', [0, 1], G3, F3, [[2, 3.4, 0.85], [6, 7.4, 0.85], [10.4, 11.8, 0.85]], [], { seed: 43, shut: 0xe9e2d6 }), rows('E', [2, 3, 4, 5], G3, F3, [[1.6, 3.4], [5.4, 7], [9.4, 11.4]], [], { seed: 45 }), rows('S', [2, 3, 4, 5], G3, F3, [[2, 3.8], [6.4, 8], [10.6, 12.4]], [], { seed: 46 })];
/** Parapets of the same clay as the floor under them. */
const tub = (path, y, out) => ({ path, col: CLAY, profile: [[0, y - 0.25], [out, y - 0.25], [out, y + 0.95], [out - 0.12, y + 0.95], [out - 0.12, y], [0, y]] });
const vodafone = (g, w, h) => { ground(g, w, h, '#b02420'), (g.fillStyle = '#c94a44'), g.beginPath(), g.arc(h * 0.62, h * 0.5, h * 0.4, 0, 7), g.fill(), (g.fillStyle = '#f3efec'), g.beginPath(), g.arc(h * 0.62, h * 0.5, h * 0.35, 0, 7), g.fill(), (g.fillStyle = '#b02420'), g.beginPath(), g.arc(h * 0.62, h * 0.57, h * 0.18, 0, 7), g.fill(), g.beginPath(), g.moveTo(h * 0.47, h * 0.5), g.quadraticCurveTo(h * 0.5, h * 0.2, h * 0.82, h * 0.2), g.quadraticCurveTo(h * 0.68, h * 0.3, h * 0.7, h * 0.44), g.fill(), says(g, 'vodafone', h * 1.15 + (w - h * 1.2) / 2, h * 0.52, w - h * 1.35, 'round', h * 0.72, '#f3efec', 700); };
const salmon = {
  name: 'papanastasiou-stratou vodafone', at: AT, seed: 15052, levels: 7, gf: G3, fh: F3, back: 0, first: 9, paint: SALMON, worn: 0.1, ring: vRing, frames: { E: { wall: 4 }, S: { wall: 5 } }, storeys: bare(vRing, 4, 5), plain: [['E', 0, null, -0.8, G3, 0, 0x35322f], ['S', 0, null, -0.8, G3, 0, 0x35322f]],
  panes: [...all(vOpen, 'panes'), ...[[0.7, 3.6], [4.2, 7.2], [7.8, 10.6]].map(([a, z]) => ['E', a, z, 0.1, 2.9, 0.06, BIG, SMALL, 3]), ...[[8.2, 10.8], [11.2, 13.7]].map(([a, z]) => ['S', a, z, 0.1, 2.9, 0.06, BIG, SMALL, 3])],
  boxes: [
    ...all(vOpen, 'boxes'), ...[0, 3.65, 7.25, 10.7, VE - 0.5].map((u) => ['E', u, u + 0.5, -0.6, 3.1, 0, 0.3, 0x8d857a]), ...[7.6, 10.85, VS - 0.5].map((u) => ['S', u, u + 0.4, -0.6, 3.1, 0, 0.3, 0x8d857a]), ['S', 0, 7.6, -0.6, 3.1, 0, 0.12, 0xb9a48c],
    // the white canopy with the red band on it, round the corner
    ['E', -0.95, VE, 3.05, 3.5, 0, 1.0, 0xe3dfd6], ['S', 6.6, VS + 0.95, 3.05, 3.5, 0, 1.0, 0xe3dfd6], ['E', -1.05, VE, 3.5, 4.75, 0, 1.08, RED], ['S', 6.4, VS + 1.05, 3.5, 4.75, 0, 1.08, RED],
    ['E', 6, 11.6, G3 + F3 - 0.22, G3 + F3, 0, 1.15, CLAY], ['E', 6, 11.6, G3 + F3, G3 + F3 + 0.95, 1.03, 1.15, CLAY], ['E', 6, 6.12, G3 + F3, G3 + F3 + 0.95, 0, 1.03, CLAY], ['E', 11.48, 11.6, G3 + F3, G3 + F3 + 0.95, 0, 1.03, CLAY],
    ['E', 0, VE, T3 - 0.1, T3 + 0.2, -0.4, 0.5, CLAY], ['S', 0, VS, T3 - 0.1, T3 + 0.2, -0.4, 0.5, CLAY], ['E', 7, 12.6, T3 + 0.2, T3 + 2.6, -5, -1, SALMON], ['E', 6.6, 13, T3 + 2.6, T3 + 2.85, -5.4, 0.3, CLAY],
  ],
  sweeps: [tub([['S', 0], ['S'], ['E']], G3 + 2 * F3, 1.6), tub([['S', 0], ['S'], ['E']], G3 + 3 * F3, 1.6), tub([['S', 0], ['S'], ['E', 12.6]], G3 + 4 * F3, 1.5), tub([['S', 6], ['S'], ['E', 12.6]], G3 + 5 * F3, 1.4)],
  boards: [['E', 0.4, 6.1, 3.55, 4.7, 1.1, 'voda', 0.6], ['S', 12.7, 14.6, 3.5, 4.75, 1.1, 'mark', 0.5]], pictures: { mark: [150, 100, (g, w, h) => { ground(g, w, h, '#b02420'), (g.fillStyle = '#f3efec'), g.beginPath(), g.arc(w / 2, h / 2, 34, 0, 7), g.fill(), (g.fillStyle = '#b02420'), g.beginPath(), g.arc(w / 2, h * 0.56, 17, 0, 7), g.fill(), g.beginPath(), g.moveTo(w * 0.41, h * 0.5), g.quadraticCurveTo(w * 0.44, h * 0.22, w * 0.62, h * 0.2), g.quadraticCurveTo(w * 0.54, h * 0.3, w * 0.55, h * 0.44), g.fill(); }], voda: [570, 115, vodafone] },
  glows: [['E', 2.2, 1.5, 3.2, 2.4, 2, 1.4], ['E', 5.7, 1.5, 3.2, 2.4, 2, 1.4], ['E', 9.2, 1.5, 3.2, 2.4, 2, 1.4], ['S', 11, 1.5, 3.2, 2.4, 2, 1.4]],
};

// ---- the flats with the grill
const G4 = 4.5, F4 = 2.95, LIME = 0xdedad0, gRing = [[-13.9, -14.1, 0], [-22.8, -11.1, 1], [-26.7, -10.1, 2], [-27.4, -13.5, 2], [-29.9, -13.1, 0], [-34.7, -18.8, 2], [-22.6, -32.9, 2], [-21, -33.1, 1]], GE = far(gRing, 7);
const gOpen = [rows('E', to(6), G4, F4, [[0.9, 2], [3.4, 5.2], [6.8, 7.9], [9.4, 11.2], [13, 14.1], [15.6, 17.6]], [[0.6, 6.2, 1.1, 'bars', LIME, 0xb5b3ad], [6.5, 19.9, 1.35, 'bars', LIME, 0xb5b3ad]], { seed: 51 })];
const mimis = (back, col) => (g, w, h) => { ground(g, w, h, back), says(g, 'ΣΟΥΒΛΑΚΙΑ', w * 0.29, h * 0.58, w * 0.44, 'wide', h * 0.38, col), says(g, 'ΜΙΜΗΣ', w * 0.73, h * 0.52, w * 0.42, 'wide', h * 0.62, col); };
const grill = {
  name: 'papanastasiou-stratou grill', at: AT, seed: 15049, levels: 7, gf: G4, fh: F4, back: 0, first: 9, paint: 0xd9d3c6, worn: 0.35, ring: gRing, frames: { E: { wall: 7 } }, storeys: bare(gRing, 7), plain: [['E', 0, null, -0.8, G4, 0, 0x4a4742]],
  panes: [...all(gOpen, 'panes'), ['E', 0.7, 3.4, 0.1, 2.6, 0.06, BIG, SMALL, 2], ['E', 4.1, 6.2, 0.1, 2.6, 0.12, BIG, SMALL, 2], ['E', 6.9, 9.3, 0.2, 2.6, 0.06, BIG, SMALL, 2], ['E', 10.2, 13, 0.3, 2.7, 0.12, BIG, SMALL, 3], ['E', 13.9, 19.6, 0.1, 2.8, 0.06, BIG, CAFE, 5]],
  boxes: [
    ...all(gOpen, 'boxes'), ['E', 0.4, 3.7, 2.65, 3.6, 0, 0.15, 0x25272b], ['E', 0, 0.4, -0.4, 3.6, 0, 0.2, 0x3f6f8c], ['E', 3.7, 4.1, -0.4, 3.6, 0, 0.2, 0xc4602c], ['E', 6.2, 6.6, -0.4, 3.6, 0, 0.2, 0xc4602c], ['E', 4.1, 6.2, 2.65, 3.6, 0, 0.2, 0x3a2f3c], ['E', 6.6, 9.6, 2.65, 3.6, 0, 0.18, 0x5b4636], ['E', 9.7, 13.5, 2.75, 3.8, 0, 0.2, 0x2f9a68], ['E', 9.7, 10.2, -0.4, 2.75, 0, 0.2, 0x2f9a68], ['E', 13, 13.5, -0.4, 2.75, 0, 0.2, 0x2f9a68], ['E', 13.6, 20.2, 3.4, 4.5, 0.6, 0.8, 0xe6e4dc], ['E', 13.6, 20.2, 3.3, 3.4, 0, 0.8, 0xe6e4dc],
    ...[13.5, 19.7].map((u) => ['E', u, u + 0.4, -0.6, 3.4, 0, 0.25, 0xb7b1a5]), ...up(3, (k) => [['E', 14.4 + 1.9 * k, 15.2 + 1.9 * k, 0.6, 0.68, 1.2, 2, 0x7a5a3c], ['E', 14.75 + 1.9 * k, 14.85 + 1.9 * k, -0.3, 0.6, 1.55, 1.65, 0x2a2a2a]]),
  ],
  rails: all(gOpen, 'rails'), cloths: [['E', 13.6, 20.2, 3.35, 2, 0.75, 0x1e4a35, 0.1], ['E', 13, 19.9, G4 + 2.5, 1.3, 0.6, 0x9c8a76, 0.1], ['E', 7, 13, G4 + 3 * F4 + 2.5, 1.3, 0.6, 0x9aa39b, 0.1], ['E', 13, 19, G4 + 4 * F4 + 2.5, 1.3, 0.6, 0x8d7a66, 0.1]], sun: true,
  boards: [['E', 13.7, 20.1, 3.45, 4.45, 0.82, 'mimis', 0.6], ['E', 6.7, 9.5, 2.75, 3.5, 0.2, 'iris', 0.6], ['E', 10.9, 12.3, 2.85, 3.7, 0.22, 'round', 0.2]],
  pictures: { mimis: [512, 80, mimis('#e6e4dc', '#4fae3c')], iris: [280, 75, (g, w, h) => { ground(g, w, h, '#5b4636'), says(g, 'ΙΡΙΔΑ', w * 0.3, h * 0.54, w * 0.46, 'plain', 42, '#b9a6ea'), says(g, 'οπτικά', w * 0.76, h * 0.6, w * 0.36, 'round', 24, '#e0563c'); }], round: [140, 85, (g, w, h) => { ground(g, w, h, '#2f9a68'), (g.fillStyle = '#1d2421'), g.beginPath(), g.arc(w / 2, h / 2, 34, 0, 7), g.fill(), (g.fillStyle = '#8fb8a4'), g.fillRect(w / 2 - 20, h * 0.46, 40, 6); }] },
  street: [['clear', 'E', 8, 1.3, 1.5, 'tree']], glows: [['E', 5.2, 1.5, 3.2, 2.4, 2, 1.1], ['E', 8, 1.5, 3.2, 2.4, 2, 1.3], ['E', 11.6, 1.5, 3.4, 2.5, 2, 1.4], ['E', 16.8, 1.5, 3.4, 2.5, 2, 1.5]],
};

// ---- the cream house of the thirties on the corner across
const CREAM = 0xe2cfa6, G5 = 4.35, F5 = 3.1, IRON = 0x2d2c2a, oRing = [[-2.7, 18.2, 0], [-10.3, 20, 2], [-11.3, 16.2, 2], [-13.2, 16.7, 0], [-15.6, 7.4, 1], [-6, 5, 1]], OE = far(oRing, 5), ON = far(oRing, 4), T5 = G5 + 2 * F5;
const sash = (f, a, z, y0, y1, n) => [[f, a - 0.1, z + 0.1, y0 - 0.12, y0, 0, 0.14, 0xcdb98e], ...up(n + 1, (k) => [[f, a + ((z - a) * k) / n - 0.04, a + ((z - a) * k) / n + 0.04, y0, y1, 0.05, 0.12, 0x4b4a46]])];
const oE1 = [[1, 3], [5, 7], [8.8, 10.8]], oE2 = [[0.9, 2.9], [5.3, 6.7], [9.1, 10.5]];
const thirties = {
  name: 'papanastasiou-stratou thirties', at: AT, seed: 20377, levels: 3, gf: G5, fh: F5, back: 0, first: 9, paint: CREAM, worn: 0.25, style: 1, ring: oRing, frames: { N: { wall: 4 }, E: { wall: 5 } }, storeys: bare(oRing, 4, 5), plain: [['E', 0, null, -0.8, G5, 0, 0xd2bf97], ['N', 0, null, -0.8, G5, 0, 0xd2bf97]],
  panes: [
    ...oE1.map(([a, z]) => ['E', a, z, G5 + 0.8, G5 + 2, 0.05, BIG, OFFICE, 2, 1]), ['E', 0.9, 2.9, G5 + F5 + 0.6, G5 + F5 + 2.2, 0.35, BIG, OFFICE, 3, 2], ['E', 5.3, 6.7, G5 + F5 + 0.05, G5 + F5 + 2.3, 0.05, BIG, OFFICE, 2, 2], ['E', 9.1, 10.5, G5 + F5 + 0.05, G5 + F5 + 2.3, 0.05, BIG, OFFICE, 2, 2],
    ...[[2.2, 3.8], [6, 7.6]].flatMap(([a, z]) => [['N', a, z, G5 + 0.8, G5 + 2, 0.05, BIG, OFFICE, 2, 1], ['N', a, z, G5 + F5 + 0.5, G5 + F5 + 2.1, 0.05, BIG, OFFICE, 2, 2]]),
    ['E', 0.6, 3.5, 0.3, 2.9, 0.06, BIG, SMALL, 2], ['E', 4.4, 6.2, 0.05, 3, 0.06, BIG, SMALL, 2], ['E', 6.6, 8.2, 0.3, 3, 0.06, BIG, SMALL, 1], ['E', 8.9, 12.7, 0.5, 3, 0.06, BIG, SMALL, 3], ['N', 0.8, 3.4, 0.5, 3, 0.06, BIG, SMALL, 2], ['N', 4.6, 7.6, 0.9, 2.8, 0.06, BIG, SMALL, 2],
    ['E', 1.6, 11.4, T5 + 0.95, T5 + 2.4, -0.7, BIG, OFFICE, 9, 3],
  ],
  boxes: [
    ...oE1.flatMap(([a, z]) => sash('E', a, z, G5 + 0.8, G5 + 2, 2)), ...[[2.2, 3.8], [6, 7.6]].flatMap(([a, z]) => [...sash('N', a, z, G5 + 0.8, G5 + 2, 2), ...sash('N', a, z, G5 + F5 + 0.5, G5 + F5 + 2.1, 2)]),
    // the bay on the left, the long balcony with its iron rail, the bands
    ['E', 0, 0.9, G5 + F5 - 0.3, T5, 0, 0.3, CREAM], ['E', 2.9, 3.9, G5 + F5 - 0.3, T5, 0, 0.3, CREAM], ['E', 0.9, 2.9, G5 + F5 - 0.3, G5 + F5 + 0.6, 0, 0.3, CREAM], ['E', 0.9, 2.9, G5 + F5 + 2.2, T5, 0, 0.3, CREAM], ['E', 3.9, 11.6, G5 + F5 - 0.2, G5 + F5, 0, 1.05, CREAM], ['E', 11.6, OE, G5 + F5 - 0.3, T5, 0, 0.3, CREAM], ['E', 3.9, 11.6, T5 - 0.35, T5 + 0.05, 0, 0.5, CREAM],
    ['E', 0, OE + 0.3, G5 - 0.35, G5 - 0.1, 0, 0.35, 0xeadbb6], ['N', -0.3, ON, G5 - 0.35, G5 - 0.1, 0, 0.35, 0xeadbb6], ['E', 0, OE + 0.3, T5, T5 + 0.45, -0.3, 0.3, CREAM], ['N', -0.3, ON, T5, T5 + 0.45, -0.3, 0.3, CREAM],
    // the storey that stands back, all glass
    ['E', 0.8, 12.2, T5, T5 + 0.95, -7, -0.8, 0xc9b78f], ['E', 0.8, 12.2, T5 + 2.4, T5 + 2.65, -7, -0.5, 0x8d8a82], ['E', 0.8, 12.2, T5 + 0.95, T5 + 2.4, -7, -0.8, 0x55606a], ['E', 9, 13, T5 + 0.7, T5 + 3.6, -9, -5, 0xd9cdb0],
    // the shops
    ...[0, 3.65, 8.3, 12.85].map((u) => ['E', u, u + 0.6, -0.6, 3.9, 0, 0.16, 0xc3b088]), ['E', 4.25, 8.3, 3.05, 3.9, 0, 0.1, 0x2c2a29], ['E', 6.25, 6.55, 0, 3.05, 0, 0.12, 0x2c2a29], ['E', 8.9, 12.85, -0.4, 0.5, 0, 0.12, 0xc3b088], ['E', 0.6, 3.65, -0.4, 0.3, 0, 0.1, 0x6a4f38],
  ],
  // the round bay on the side street
  rounds: [['N', 4.9, 0, 1.25, G5 + F5 - 0.35, G5 + F5 + 0.55, CREAM, -90, 90], ['N', 4.9, 0, 1.2, G5 + F5 + 0.55, G5 + F5 + 2.1, 0, -90, 90, BIG, 5, OFFICE, 2], ['N', 4.9, 0, 1.25, G5 + F5 + 2.1, T5, CREAM, -90, 90]],
  rails: [['E', 3.9, 11.6, G5 + F5, 0.95, 1, 'ornate', IRON]], cloths: [['E', 0.5, 3.6, 3.6, 0.9, 0.35, 0xd9a92c, 0.12]], sun: true,
  boards: [['E', 0.7, 3.5, 3.92, 4.52, 0.37, 'bruno', 0.3], ['E', 5.4, 7, 3.95, 4.25, 0.37, 'small', 0.2]], pictures: { bruno: [280, 60, (g, w, h) => { ground(g, w, h, '#b9a47c'), (g.fillStyle = '#d9a92c'), g.beginPath(), g.arc(36, h / 2, 22, 0, 7), g.fill(), (g.fillStyle = '#4a3a28'), g.beginPath(), g.arc(36, h / 2, 11, 0, 7), g.fill(), says(g, 'BRUNO', w * 0.62, h * 0.55, w * 0.66, 'round', 46, '#fbfaf6'); }], small: [150, 28, (g, w, h) => { ground(g, w, h, '#eadbb6'), (g.fillStyle = '#6d5b3c'), g.beginPath(), g.ellipse(w / 2, h / 2, w * 0.42, 11, 0, 0, 7), g.fill(); }] },
  glows: [['E', 2, 1.4, 3, 2.3, 2, 1.4], ['E', 6, 1.4, 3, 2.3, 2, 1.4], ['E', 10.8, 1.4, 3, 2.3, 2, 1.6]],
};

// ---- the grey flats, with a narrow old house between them and the cream one
const ASH = 0xb9b4aa, G6 = 4.1, F6 = 2.95, aRing = [[-8.6, 34.2, 2], [-9.2, 31.8, 2], [-12, 32.5, 2], [-11.6, 34, 2], [-17.7, 35.5, 2], [-19.6, 28, 2], [-16.8, 27.3, 2], [-18.1, 22.2, 2], [-13.6, 21, 2], [-12.8, 23.9, 2], [-9.5, 23.1, 2], [-2.07, 20.75, 1], [0.7, 31.9, 2]], AL = far(aRing, 11);
const aOpen = [rows('E', to(7), G6, F6, [[0.8, 2.4], [3.6, 5.4], [6.6, 8.2]], [[0.2, 8.9, 1.25, 'bars', 0xc4c0b6, 0x9b9c99]], { seed: 61 })];
const ash = {
  name: 'papanastasiou-stratou grey', at: AT, seed: 20385, levels: 8, gf: G6, fh: F6, back: 0, first: 9, paint: ASH, worn: 0.45, ring: aRing, frames: { E: { wall: 11 }, small: { wall: 11, from: [AL, -0.25], to: [AL + 2.6, -0.25] } }, storeys: bare(aRing, 11), plain: [['E', 0, null, -0.8, G6, 0, 0x55524d]],
  panes: [...all(aOpen, 'panes'), ['E', 0.5, 3.4, 0.1, 2.8, 0.06, BIG, PHARMACY, 2], ['E', 4.1, 6.6, 0.1, 2.8, 0.06, BIG, SMALL, 2], ['E', 7.2, 9.4, 0.1, 2.8, 0.06, BIG, SMALL, 2], ['E', 10, 10.9, 0.05, 2.5, 0.06, BIG, 0, 1], ['small', 0.5, 2.1, 0.05, 2.5, 0.06, BIG, SMALL, 2], ['small', 0.6, 2, 4.4, 5.6, 0.06, BIG, 0, 2, 1], ['small', 0.5, 2.1, 7.2, 8.7, 0.06, BIG, 0, 3, 2]],
  boxes: [
    ...all(aOpen, 'boxes'), ['E', 9.1, AL, G6, G6 + 7 * F6 + 0.4, 0, 0.12, 0xc9bfa8], ...[0, 3.5, 6.65, 9.45, AL - 0.45].map((u) => ['E', u, u + 0.45, -0.6, 3.1, 0, 0.4, 0xd6d3ca]), ['E', 0.1, 3.7, 3.1, 4, 0, 0.9, 0xe2e0d9], ['E', 0.3, 3.6, 4, 5.6, 0, 0.3, 0x8fb8a4], ['E', 3.7, 9.4, 3, 4.6, 0.6, 0.9, 0xe2e0d9],
    ['small', 0, 2.6, -0.6, 10, -7, 0, 0xb3a78f], ['small', -0.05, 2.65, 10, 10.25, -7, 0.25, 0xc3b79f], ['small', 0, 2.6, 3.4, 3.6, 0, 0.12, 0xc3b79f], ['small', 0, 2.6, 6.6, 6.8, 0, 0.12, 0xc3b79f],
    // the cross of the pharmacy
    ['E', 0.35, 0.5, 4.1, 5.0, 1.25, 1.55, 0x2a8a58], ['E', 0.33, 0.52, 4.4, 4.7, 0.95, 1.85, 0x2a8a58],
  ],
  rails: all(aOpen, 'rails'), cloths: [['E', 0.3, 8.8, G6 + 2 * F6 + 2.55, 1.3, 0.6, 0x3d4f74, 0.1], ['E', 0.3, 5, G6 + 4 * F6 + 2.55, 1.3, 0.6, 0x3d4f74, 0.1]], sun: true,
  boards: [['E', 0.25, 3.6, 3.15, 3.95, 0.92, 'mint', 0.4], ['E', 3.75, 9.35, 3.05, 4.55, 0.92, 'blank', 0.1]],
  pictures: { mint: [330, 80, (g, w, h) => { ground(g, w, h, '#e2e0d9'), says(g, 'ΦΑΡΜΑΚΕΙΟ', w * 0.5, h * 0.54, w * 0.86, 'wide', 44, '#2fc48a'); }], blank: [280, 75, (g, w, h) => { ground(g, w, h, '#e9e7e1'), (g.fillStyle = '#c9c6be'), g.fillRect(0, h * 0.6, w, 3), says(g, 'jap', w * 0.5, h * 0.79, 60, 'round', 24, '#8d8a84'); }] },
  glows: [['E', 2, 1.4, 3, 2.3, 2, 1.5], ['E', 5.3, 1.4, 3, 2.3, 2, 1.2]],
};

// ---- the flats over Nutellino
const SAND = 0xc9b699, G7 = 6.5, F7 = 2.9, nRing = [[40.5, -5.7, 0], [43.9, 0.3, 2], [35, 9.1, 1], [32.1, 11.5, 1], [25.8, 3.9, 1], [28.7, 1.6, 1], [27.7, -3, 1]], NS = far(nRing, 3), NW = far(nRing, 4), NN = far(nRing, 6), NR = far(nRing, 2), nys = to(6, 1).map((k) => G7 + F7 * k);
const nOpen = [rows('S', to(6), G7, F7, [[1, 2.8], [4, 5.4], [6.8, 8.6]], [], { seed: 71 }), rows('W', to(6), G7, F7, [[1, 2.6]], [], { seed: 73 }), rows('N', to(6), G7, F7, [[2, 3.2], [5.6, 6.8], [9.4, 10.6]], [[1.4, 7.6, 1, 'bars', EDGE, BARS]], { seed: 74 })];
const nWrap = wrap([['W', 0], ['W'], ['S', 9.4]], [['W', 0, NW + 0.9], ['S', -0.9, 9.4]], nys, 1.45, 'glass', 0xe9e7e0, 0xd3dcd6);
const nut = (g, w, h) => {
  ground(g, w, h, '#b3222c'), (g.fillStyle = '#d9c2a0'); for (const x of [0.12, 0.88]) for (let k = 0; k < 4; k++) g.beginPath(), g.arc(w * x + 10 * Math.cos(k * 1.57), h * 0.07 + 10 * Math.sin(k * 1.57), 7, 0, 7), g.fill();
  (g.fillStyle = '#3f241d'), g.beginPath(), g.arc(w / 2, h * 0.1, 21, 0, 7), g.fill(), (g.fillStyle = '#e8d5bd'), g.beginPath(), g.arc(w / 2, h * 0.23, 24, 0, 7), g.fill(), (g.strokeStyle = '#3f241d'), (g.lineWidth = 3), g.beginPath(), g.arc(w / 2, h * 0.235, 13, 0.3, 2.8), g.stroke(), (g.fillStyle = '#3f241d'), g.fillRect(w / 2 - 11, h * 0.21, 5, 5), g.fillRect(w / 2 + 6, h * 0.21, 5, 5);
  says(g, 'Nutellino', w / 2, h * 0.42, w * 0.92, 'didot', 50, '#f3e6d2'), (g.fillStyle = '#2b2a2c'), g.fillRect(w * 0.18, h * 0.55, w * 0.64, h * 0.33), (g.strokeStyle = '#8c1a22'), (g.lineWidth = 4), g.strokeRect(w * 0.18, h * 0.55, w * 0.64, h * 0.33);
};
const nutellino = {
  name: 'papanastasiou-stratou nutellino', at: AT, seed: 20817, levels: 7, gf: G7, fh: F7, back: 0, first: 9, paint: SAND, worn: 0.2, ring: nRing, frames: { R: { wall: 2 }, S: { wall: 3 }, W: { wall: 4 }, X: { wall: 5 }, N: { wall: 6 } }, storeys: bare(nRing, 2, 3, 4, 5, 6),
  plain: ['R', 'S', 'W', 'X', 'N'].map((f) => [f, 0, null, -0.8, G7, 0, f === 'S' ? 0x3c3733 : 0xb7a68c]),
  panes: [...all(nOpen, 'panes'), ['S', 0.4, 2.8, 0.2, 2.6, 0.06, BIG, SMALL, 2], ['S', 3, 6.1, 0.05, 2.6, 0.06, BIG, SMALL, 3], ['S', 7.7, 8.9, 0.05, 2.5, 0.1, BIG, SMALL, 1], ['W', 1.6, 3.4, 0.6, 2.6, 0.06, BIG, SMALL, 2], ['N', 2, 4.4, 0.9, 2.6, 0.06, BIG, 0, 2], ['N', 8, 9.2, 0.05, 2.4, 0.06, BIG, 0, 1]],
  boxes: [
    ...all(nOpen, 'boxes'), ...nWrap.boxes, ['S', 0, NS, 3.1, 6.25, 0, 0.25, 0xb5a287], ['W', 0, NW, 3.1, 6.25, 0, 0.25, 0xb5a287], ['S', 0.8, 6.2, 3.9, 5.5, 0.25, 0.3, 0xe5dcc8], ['S', -0.4, 6.7, 2.95, 3.15, 0, 1.3, 0x2f2c2b],
    // the big white balcony of the first floor, right round
    ['S', -0.9, 9.7, G7 - 0.25, G7, 0, 1.5, 0xecebe5], ['S', -0.9, 9.7, G7, G7 + 1.0, 1.38, 1.5, 0xecebe5], ['S', 9.58, 9.7, G7, G7 + 1, 0, 1.38, 0xecebe5], ['W', 0, NW + 0.9, G7 - 0.25, G7, 0, 1.5, 0xecebe5], ['W', 0, NW + 0.9, G7, G7 + 1.0, 1.38, 1.5, 0xecebe5],
    ['S', 6.75, 7.25, -0.4, 2.9, 0, 0.32, 0xb3222c], ['S', 9.1, NS, -0.4, 2.9, 0, 0.32, 0xb3222c], ['S', 7.25, 9.1, 2.5, 2.9, 0, 0.3, 0xb3222c], ['S', 6.3, 6.75, -0.4, 2.9, 0, 0.14, 0xc9556a], ['S', 0, 0.4, -0.5, 3.1, 0, 0.25, 0xb5a287], ['S', 1.2, 2.8, 0, 1.15, 0.7, 1.5, 0xc9cfd0], ['S', 4, 5.8, 0, 1.15, 0.7, 1.5, 0xc9cfd0],
    ['W', 0.2, 1.2, 0.2, 1, 0.1, 0.5, 0xdedcd6], ['W', 0.2, 1.2, 1.1, 1.9, 0.1, 0.5, 0xdedcd6],
  ],
  rails: [...all(nOpen, 'rails'), ...nWrap.rails], sweeps: nWrap.sweeps,
  cloths: [['S', 0, 9.2, G7 + F7 - 0.28, 1.5, 0.8, 0x8a9a6a, 0.1], ['W', 0, NW, G7 + F7 - 0.28, 1.5, 0.8, 0x8a9a6a, 0.1], ['S', 0.4, 5, G7 + 3 * F7 - 0.28, 1.3, 0.7, 0x4f8a63, 0.1]], sun: true,
  boards: [['S', 6.75, NS, 2.92, 6.3, 0.33, 'nut', 0.5], ['S', 1.25, 2.75, 0.2, 1.1, 1.52, 'case', 0.3], ['S', 4.05, 5.75, 0.2, 1.1, 1.52, 'case', 0.3], ['S', 9.15, 9.75, 0.6, 2.4, 0.34, 'cone', 0.3]],
  pictures: { nut: [300, 335, nut], case: [180, 100, wares(77, ['#c99a55', '#e3c58a', '#a86f3c', '#ece6da', '#c8433b'])], cone: [60, 180, (g, w, h) => { ground(g, w, h, '#b3222c'), (g.fillStyle = '#e8d5bd'), g.beginPath(), g.arc(w / 2, h * 0.3, 17, 0, 7), g.fill(), (g.fillStyle = '#4a2a20'), g.beginPath(), g.arc(w / 2, h * 0.5, 17, 0, 7), g.fill(), (g.fillStyle = '#d9a35a'), g.beginPath(), g.moveTo(w / 2 - 15, h * 0.56), g.lineTo(w / 2 + 15, h * 0.56), g.lineTo(w / 2, h * 0.88), g.fill(); }] },
  glows: [['S', 2, 1.5, 3.2, 2.4, 2, 1.4], ['S', 5, 1.5, 3.2, 2.4, 2, 1.4], ['S', 8.2, 1.5, 3, 2.3, 2, 1.5]],
};

export const PORTRAITS = { '26_33': { 20377: thirties, 20385: ash, 15052: salmon, 15049: grill }, '27_33': { 32455: point, 32456: bistro, 20817: nutellino } };
