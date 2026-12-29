// Λεωφόρος Στρατού and Αετοράχης: the petrol station under the flats and the white shop with round windows, measured on panoramas of Thursday 22 October 2026 (mapillary 1825836271903103, 1615605130331176, 3750550198425783, 2140588013199236, 1567757985105859, 986143180499921)
// and of Sunday 9 August 2026 (2506760069823877). In both a fire has blackened the first storeys over the station: that is left out, for it will be painted over.
import { BIG, CAFE, CLOTHES, OFFICE, PHARMACY, SMALL, entrance, ground, plate, says } from './draw.js';

const AT = [1476, 1492], up = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat();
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
/** Shelves behind the glass, full of small things. */
const wares = (seed, cols, back = '#26232a') => (g, w, h) => { const r = die(seed); ground(g, w, h, back); for (let y = 6; y < h - 26; y += 34) { for (let x = 4; x < w - 12; ) { const a = 9 + 16 * r(); (g.fillStyle = cols[Math.floor(cols.length * r())]), g.fillRect(x, y + 6 * r(), a, 24), (x += a + 3); } (g.fillStyle = '#4a474d'), g.fillRect(0, y + 29, w, 3); } };
/** A shutter, with a tag nobody can read. */
const shutter = (seed, cols, back = '#a9a8a2') => (g, w, h) => { const r = die(seed); ground(g, w, h, back), (g.fillStyle = 'rgba(0,0,0,.16)'); for (let y = 0; y < h; y += 7) g.fillRect(0, y, w, 2); for (let k = 0; k < cols.length; k++) { const x = w * (0.08 + (0.84 * k) / cols.length), a = (w * 0.7) / cols.length, t = h * (0.42 + 0.14 * r()); (g.fillStyle = cols[k]), g.beginPath(), g.moveTo(x, h * 0.94), g.quadraticCurveTo(x - 6, t, x + a * 0.4, t), g.quadraticCurveTo(x + a * 1.1, t - 10, x + a, h * 0.7), g.quadraticCurveTo(x + a * 1.1, h * 0.96, x + a * 0.4, h * 0.94), g.fill(), (g.strokeStyle = '#26272a'), (g.lineWidth = 5), g.stroke(), g.beginPath(), g.moveTo(x + a * 0.25, h * 0.84), g.lineTo(x + a * 0.4, t + 14), g.lineTo(x + a * 0.6, h * 0.8), g.lineTo(x + a * 0.8, t + 20), g.stroke(); } };

// ---- the petrol station under the flats
const DUST = 0xcfc7b8, LEAF = 0x1f7a3d, PINE = 0x66756b, G1 = 4.6, F1 = 2.95, DEEP = 6.5, bRing = [[-19.5, -28.7, 1], [-10.9, -3.4, 1], [-28.6, 0.1, 0], [-32, -11.8, 2], [-28.9, -12.7, 2], [-29.6, -15.2, 2], [-34.1, -13.9, 2], [-37, -23.8, 2]], BE = far(bRing, 0), BS = far(bRing, 1), bys = to(6).map((k) => G1 + F1 * k);
const bOpen = [rows('E', to(6), G1, F1, [[1.4, 3.2], [5, 6.2], [8.4, 10.4], [12.4, 13.6], [15.6, 17.6], [19.6, 20.8], [23, 25]], [], { seed: 11 }), rows('S', to(6), G1, F1, [[1.6, 3.4], [6, 7.2], [9.4, 11.4], [14, 16]], [], { seed: 13 })];
const bWrap = wrap([['S', 0.4], ['S'], ['E', 26.4]], [['S', 0.4, BS + 1.45], ['E', -1.45, 26.4]], bys, 1.5, 'glass', 0xd6d0c4, PINE);
const flower = (g, x, y, q) => { for (const [n, l, col] of [[18, 1, '#3f9a3f'], [18, 0.82, '#9ccb3b'], [18, 0.6, '#f3e14a'], [18, 0.36, '#fbf7d8']]) { (g.fillStyle = col), g.beginPath(); for (let k = 0; k < n; k++) { const t = (k * 2 * Math.PI) / n; g[k ? 'lineTo' : 'moveTo'](x + q * l * 0.74 * Math.cos(t), y + q * l * 0.74 * Math.sin(t)), g.lineTo(x + q * l * Math.cos(t + Math.PI / n), y + q * l * Math.sin(t + Math.PI / n)); } g.fill(); } };
const station = {
  name: 'stratou-aetorachis station', at: AT, seed: 20373, levels: 7, gf: G1, fh: F1, back: 0, first: 9, paint: DUST, worn: 0.35, ring: bRing, frames: { E: { wall: 0 }, S: { wall: 1 }, I: { wall: 0, from: [DEEP, -DEEP], to: [26.6, -DEEP] }, J: { wall: 1, from: [0.1, -DEEP], to: [BS - DEEP, -DEEP] } }, storeys: bare(bRing, 0, 1),
  plain: [['I', 0, null, -0.8, G1, 0, 0x8f8b82], ['J', 0, null, -0.8, G1, 0, 0x8f8b82]],
  panes: [...all(bOpen, 'panes'), ['I', 1, 6.4, 0.2, 2.8, 0.06, BIG, SMALL, 4], ['I', 7.6, 9, 0.05, 2.4, 0.06, BIG, OFFICE, 1], ['J', 2, 6, 0.2, 2.8, 0.06, BIG, OFFICE, 3]],
  boxes: [
    ...all(bOpen, 'boxes'), ...bWrap.boxes, ...[0, 6.3, 12.8, 19.4, 26.1].map((u) => ['E', u, u + 0.62, -0.8, G1 - 0.2, -0.62, 0.02, 0xdedbd2]), ...[0, 5.8, 11.6].map((u) => ['S', u, u + 0.62, -0.8, G1 - 0.2, -0.62, 0.02, 0xdedbd2]), ...[8, 16].map((u) => ['E', u, u + 0.5, -0.8, G1 - 0.2, -4.6, -4.1, 0xb9b5aa]),
    // the green band, right round the corner
    ...[['E', -1.3, 26.5], ['S', 0.4, BS + 1.3]].flatMap(([f, u, z]) => [[f, u, z, 3.45, 4.2, 0, 1.3, LEAF], [f, u, z, 3.62, 3.74, 1.3, 1.33, 0x9ccb3b], [f, u, z, 4.2, 4.38, 0, 1.36, 0xe4e3de]]),
    // the pumps
    ...[9.4, 16.2].flatMap((u) => [['E', u - 1.4, u + 1.4, -0.5, 0.18, -2.6, -1.6, 0xb7b4ac], ['E', u - 0.45, u + 0.45, 0.18, 1.95, -2.4, -1.8, 0xe6e6e1], ['E', u - 0.46, u + 0.46, 1.5, 1.8, -1.8, -1.77, 0x2b2f33], ['E', u - 0.47, u + 0.47, 1.95, 2.2, -2.42, -1.78, LEAF], ['E', u - 0.4, u + 0.4, 0.4, 0.9, -1.8, -1.76, 0x9ccb3b]]),
    // the pole sign at the corner
    ['E', -2.15, -1.8, -0.5, 8.4, 1.5, 1.85, 0xe2e2dd], ['E', -1.8, 0.5, 5.9, 8.3, 1.5, 1.85, 0xeceae4], ['E', -1.8, 0.5, 4.5, 5.85, 1.5, 1.85, 0x2f9a45],
  ],
  floors: [['E', [[0, 0], [26.7, 0], [26.7, -DEEP], [0, -DEEP]], G1 - 0.02, false, 0x9b978d], ['S', [[0, 0], [BS, 0], [BS, -DEEP], [0, -DEEP]], G1 - 0.03, false, 0x9b978d]],
  rails: bWrap.rails, sweeps: bWrap.sweeps, cloths: [['E', 14.4, 20, G1 + 4 * F1 - 0.3, 1.4, 0.7, 0xc2b9a4, 0.05], ['S', 4, 10, G1 + 3 * F1 - 0.3, 1.4, 0.7, 0xb7b4a2, 0.05], ['E', 2, 8, G1 + 5 * F1 - 0.3, 1.4, 0.7, 0xc2b9a4, 0.05]], sun: true,
  boards: [['E', -1.78, 0.48, 5.92, 8.28, 1.87, 'bp', 0.7], ['E', -1.78, 0.48, 4.52, 5.83, 1.87, 'price', 0.6], ['E', 12.4, 13.6, 3.5, 4.16, 1.35, 'little', 0.5], ['S', 8, 9.2, 3.5, 4.16, 1.35, 'little', 0.5]],
  pictures: {
    bp: [226, 236, (g, w, h) => { ground(g, w, h, '#eceae4'), flower(g, w * 0.5, h * 0.55, w * 0.42), says(g, 'bp', w * 0.84, h * 0.12, w * 0.24, 'round', 36, '#2f8a3f'); }], price: [226, 131, (g, w, h) => { ground(g, w, h, '#2f9a45'), (g.fillStyle = '#c9e6c0'); for (const y of [0.18, 0.44, 0.7]) g.fillRect(w * 0.1, h * y, w * 0.32, 10), g.fillRect(w * 0.54, h * y - 4, w * 0.34, 18); }], little: [84, 46, (g, w, h) => { ground(g, w, h, '#1f7a3d'), flower(g, w / 2, h / 2, 21); }],
  },
  glows: [['I', 4, 1.6, 4, 3, 2.4, 1.5], ['E', 9.4, 3, 1.2, 4, 3.2, 1.7], ['E', 16.2, 3, 1.2, 4, 3.2, 1.7], ['E', 23, 3, 1.2, 4, 3.2, 1.3], ['S', 6, 3, 1.2, 4, 3.2, 1.3]],
};

// ---- the ochre flats with the pizza shop and the pharmacy
const HONEY = 0xd3bd90, G2 = 5.6, F2 = 2.95, pRing = [[-17.1, 11.9, 1], [-6.7, 9.3, 1], [-4.1, 18.8, 2], [-14.5, 21.6, 2]], PN = far(pRing, 0), PE = far(pRing, 1);
const pOpen = [rows('E', to(5), G2, F2, [[1.2, 3], [4.4, 6.2], [7.4, 8.8]], [], { seed: 21 }), rows('N', to(5), G2, F2, [[2, 3.2, 0.8], [6, 7.6]], [], { seed: 23 })];
const pizza = {
  name: 'stratou-aetorachis pizza', at: AT, seed: 15047, levels: 6, gf: G2, fh: F2, back: 0, first: 9, paint: HONEY, worn: 0.25, ring: pRing, frames: { N: { wall: 0 }, E: { wall: 1 } }, storeys: bare(pRing, 0, 1), plain: [['E', 0, null, -0.8, G2, 0, 0x3c342c], ['N', 0, null, -0.8, G2, 0, 0x8f7a56]],
  panes: [...all(pOpen, 'panes'), ['E', 0.4, 5.4, 0.1, 2.7, 0.06, BIG, PHARMACY, 4], ['E', 0.4, 5.4, 3.8, 5.1, 0.06, BIG, OFFICE, 5, 1], ['E', 6.2, 9.2, 0.1, 2.6, 0.06, BIG, CAFE, 3], ['E', 6.6, 9, 3.8, 5.2, 0.06, BIG, CAFE, 3, 1], ['N', 0.8, 3.4, 0.2, 2.6, 0.06, BIG, CAFE, 2], ['N', 0.8, 4.4, 3.8, 5.2, 0.06, BIG, CAFE, 4, 1], ['N', 6, 9, 0.4, 2.6, 0.06, BIG, SMALL, 3]],
  boxes: [
    ...all(pOpen, 'boxes'), ...to(5).flatMap((k) => { const y = G2 + F2 * k, o = k % 2 ? 1.25 : 1.6; return [['E', 0.1, PE - 0.3, y - 0.25, y, 0, o, 0xd9c59a], ['E', 0.1, PE - 0.3, y, y + 0.42, o - 0.16, o, 0xd9c59a], ['E', 0.1, PE - 0.3, y + 0.8, y + 0.95, o - 0.18, o, 0xd9c59a], ...up(4, (n) => [['E', 0.1 + 3.1 * n, 0.45 + 3.1 * n, y + 0.42, y + 0.8, o - 0.16, o, 0xd9c59a]]), ['N', 0.4, 5, y - 0.25, y, 0, 1, 0xd9c59a], ['N', 0.4, 5, y, y + 0.9, 0.88, 1, 0xd9c59a]]; }),
    ['E', PE - 0.3, PE, 2.6, G2 + 5 * F2, 0, 0.25, HONEY], ['E', 0, 5.7, 2.75, 3.65, 0, 0.45, 0x202124], ['E', 5.7, 6.15, -0.6, 5.4, 0, 0.35, 0x6b5138], ['E', PE - 0.45, PE, -0.6, 3, 0, 0.35, 0x6b5138], ['E', 6.1, PE + 0.6, 2.65, 3.4, 0, 0.6, 0xa8733f], ['N', -0.6, 4.6, 2.65, 3.4, 0, 0.6, 0xa8733f], ['N', 0, 0.5, -0.6, 2.65, 0, 0.35, 0x6b5138], ['N', 3.6, 4.2, -0.6, 2.65, 0, 0.35, 0x6b5138],
    // the arch of brick over the pizza shop
    ...up(5, (k) => { const q = (1.35 * Math.cos((k * Math.PI) / 11)); return [['E', 6.15, 7.8 - q, 4.4 + 0.2 * k, 4.6 + 0.2 * k, 0.07, 0.3, 0xa9825a], ['E', 7.8 + q, PE - 0.02, 4.4 + 0.2 * k, 4.6 + 0.2 * k, 0.07, 0.3, 0xa9825a]]; }), ['E', 6.15, PE - 0.02, 5.4, 5.55, 0.07, 0.3, 0xa9825a], ['E', 5.0, 5.16, 3.75, 4.75, 0.85, 1.17, 0x2f9a58], ['E', 4.98, 5.18, 4.09, 4.41, 0.51, 1.51, 0x2f9a58],
  ],
  boards: [['E', 0.1, 4.9, 2.8, 3.6, 0.47, 'pharmacy', 0.5], ['E', 6.2, PE + 0.55, 2.7, 3.36, 0.62, 'pizza', 0.5], ['N', -0.55, 4.5, 2.7, 3.36, 0.62, 'pizza', 0.5], ['E', 6.4, 8.8, 1.9, 2.4, 0.1, 'glow', 0.7]],
  pictures: { pharmacy: [480, 80, (g, w, h) => { ground(g, w, h, '#202124'), (g.fillStyle = '#3fae62'), g.fillRect(26, h * 0.42, 40, 13), g.fillRect(40, h * 0.25, 13, 40), says(g, 'φαρμακείο', w * 0.57, h * 0.54, w * 0.68, 'round', 52, '#eceae4'); }], pizza: [440, 62, (g, w, h) => { ground(g, w, h, '#a8733f'), says(g, 'Πίτσα', w * 0.27, h * 0.45, w * 0.4, 'round', 46, '#fbf6ea'), (g.fillStyle = '#8c2f1c'), g.fillRect(w * 0.54, h * 0.3, w * 0.38, 9), g.fillRect(w * 0.54, h * 0.58, w * 0.26, 7); }], glow: [230, 48, (g, w, h) => { ground(g, w, h, '#a3261f'), (g.fillStyle = '#f0c9a0'), g.fillRect(w * 0.1, h * 0.4, w * 0.8, 9); }] },
  street: [['clear', 'E', 5.2, 2, 1.5, 'tree']], glows: [['E', 2.8, 1.5, 3.2, 2.5, 2, 1.8], ['E', 7.8, 1.5, 3.2, 2.5, 2, 1.8], ['N', 2, 1.5, 3, 2.3, 2, 1.3]],
};

// ---- the old ochre house of two storeys
const OLD = 0xc2a46c, STONE = 0xd9cba6, G3 = 4.6, F3 = 4.1, oRing = [[-15, 23.1, 2], [-3.6, 20.2, 1], [-0.1, 31.4, 2], [-10.1, 34.2, 2]], OE = far(oRing, 1), T3 = G3 + F3;
const oWin = [1.1, 3.7, 7.1, 9.6], quoin = (f, a, z) => up(13, (k) => [[f, a - (k % 2 ? 0 : 0.12), z + (k % 2 ? 0 : 0.12), 0.1 + 0.66 * k, 0.68 + 0.66 * k, 0, 0.13, STONE]]);
const door3 = entrance('E', 5.1, 6.7, 3.1, { wood: 0x5a3f28, jamb: STONE });
const old = {
  name: 'stratou-aetorachis old', at: AT, seed: 15055, levels: 2, gf: G3, fh: F3, back: 0, first: 9, paint: OLD, worn: 0.55, style: 1, ring: oRing, frames: { E: { wall: 1 }, N: { wall: 0 }, S: { wall: 2 } }, storeys: bare(oRing, 0, 1, 2), plain: ['E', 'N', 'S'].map((f) => [f, 0, null, -0.8, G3, 0, OLD]),
  panes: [...door3.panes, ['E', 0.9, 2.4, 0.4, 3, 0.05, BIG, SMALL, 2], ['E', 3, 4.5, 0.4, 3, 0.05, BIG, SMALL, 2], ['E', 7.3, 8.8, 0.4, 3, 0.05, BIG, SMALL, 2], ['E', 9.4, 10.9, 0.4, 3, 0.05, BIG, SMALL, 2], ...oWin.map((u) => ['E', u, u + 1.1, G3 + 0.8, G3 + 2.9, 0.05, BIG, OFFICE, 2, 1]), ['E', 5.3, 6.5, G3 + 0.15, G3 + 2.9, 0.05, BIG, OFFICE, 2, 1]],
  boxes: [
    ...door3.boxes, ...quoin('E', 0, 0.62), ...quoin('E', OE - 0.62, OE), ...quoin('E', 4.6, 5.0).filter((_, k) => k < 6), ...quoin('E', 6.8, 7.2).filter((_, k) => k < 6), ...oWin.flatMap((u) => [['E', u - 0.18, u, G3 + 0.7, G3 + 3, 0, 0.12, STONE], ['E', u + 1.1, u + 1.28, G3 + 0.7, G3 + 3, 0, 0.12, STONE], ['E', u - 0.3, u + 1.4, G3 + 2.95, G3 + 3.2, 0, 0.25, STONE], ['E', u - 0.25, u + 1.35, G3 + 0.6, G3 + 0.74, 0, 0.22, STONE]]),
    ['E', 0, OE, G3 - 0.25, G3 + 0.05, 0, 0.3, STONE], ['E', -0.2, OE + 0.2, T3 - 0.3, T3 - 0.05, 0, 0.5, STONE], ['E', -0.1, OE + 0.1, T3 - 0.05, T3 + 0.75, -0.3, 0.12, OLD], ['E', -0.2, OE + 0.2, T3 + 0.75, T3 + 0.92, -0.4, 0.25, STONE], ['N', -0.2, far(oRing, 0), T3 - 0.3, T3 - 0.05, 0, 0.4, STONE], ['E', 4.5, 7.3, G3 - 0.05, G3 + 0.14, 0, 1.0, STONE], ['E', 4.3, 7.5, 3.72, 4.5, 0.3, 0.42, 0x1c2f55], ['E', 5, 6.8, 3.14, 3.7, 0, 0.3, 0xd6d2c4],
    ...[0.9, 3, 7.3, 9.4].map((u) => ['E', u - 0.1, u + 1.6, 3, 3.6, 0, 0.12, 0xb88d3d]),
  ],
  rails: [['E', 4.5, 7.3, G3 + 0.14, 0.95, 0.97, 'ornate', 0x2b2c2e]], boards: [['E', 4.35, 7.45, 3.75, 4.47, 0.44, 'navy', 0.35], ['E', 5.05, 6.75, 3.17, 3.67, 0.32, 'zen', 0.25]],
  pictures: { navy: [310, 80, (g, w, h) => { ground(g, w, h, '#1c2f55'), (g.fillStyle = '#5f8fd0'), g.beginPath(), g.moveTo(24, h * 0.72), g.lineTo(44, h * 0.22), g.lineTo(64, h * 0.72), g.fill(), says(g, 'ΑΚΑΔΗΜΙΑ', w * 0.6, h * 0.4, w * 0.68, 'didot', 36, '#e4e9f2'), says(g, 'ΦΡΟΝΤΙΣΤΗΡΙΟ', w * 0.6, h * 0.76, w * 0.66, 'plain', 16, '#c3cede'); }], zen: [204, 60, (g, w, h) => { ground(g, w, h, '#d6d2c4'), says(g, 'Zen', w * 0.42, h * 0.32, w * 0.4, 'didot', 30, '#4a463e'), says(g, 'COIFFURE', w * 0.5, h * 0.74, w * 0.84, 'plain', 24, '#5a564c', 400); }] },
  street: [['mulberry', 'E', 1.6, 3.2, 1.2], ['mulberry', 'E', 9.8, 3.2, 1.2]], glows: [['E', 1.8, 1.5, 3, 2.3, 2, 0.8], ['E', 8, 1.5, 3, 2.3, 2, 0.8]],
};

// ---- 4all under the flats with the brown slats
const CREAM = 0xd9d0bf, SLAT = 0x8a5644, G4 = 5.2, F4 = 2.95, fRing = [[1.5, -24.3, 0], [18.9, -28.5, 2], [20.8, -20.2, 2], [24.9, -21.1, 2], [26.5, -10.7, 1], [7.5, -6.9, 1]], FS = far(fRing, 4), FW = far(fRing, 5), fys = to(7).map((k) => G4 + F4 * k), HOT = 0xd13a26;
const fOpen = [rows('W', to(7), G4, F4, [[1.4, 3], [5, 6.8], [9.2, 10.4], [12.6, 14.4], [16, 17.2]], [], { seed: 31 }), rows('S', to(7), G4, F4, [[1.4, 2.6], [4.6, 6.4], [8.6, 9.8], [11.6, 13.4], [15.6, 17.4]], [], { seed: 33 })];
/** Slats of wood in the balconies, as in the pictures: a brown strip under a white one. */
const slats = ['W', 'S'].flatMap((f) => fys.slice(1).flatMap((y, k) => (f === 'W' ? [[0.4, 5.4], [6.4, 12], [13, FW + 1.2]] : [[-1.2, 5.6], [6.6, 12.4], [13.4, 18.8]]).filter((_, n) => (n + k) % 3 !== 2).map(([a, z]) => [f, a, z, y + 0.12, y + 0.82, 1.32, 1.36, SLAT])));
const shards = (g, w, h) => { const r = die(15); ground(g, w, h, '#4c4e52'); for (let k = 0; k < 34; k++) { const x = w * r(), y = h * r(); (g.fillStyle = ['#2e3034', '#6d7075', '#d13a26', '#1f2023', '#d13a26', '#85888c'][Math.floor(6 * r())]), (g.strokeStyle = '#d9d8d4'), (g.lineWidth = 2), g.beginPath(), g.moveTo(x, y), g.lineTo(x + 190 * (r() - 0.5), y + 130 * (r() - 0.5)), g.lineTo(x + 190 * (r() - 0.5), y + 130 * (r() - 0.5)), g.closePath(), g.fill(), g.stroke(); } };
const all4 = (g, w, h) => { shards(g, w, h), (g.fillStyle = '#eceae6'), g.beginPath(), g.arc(w / 2, h / 2, w * 0.47, 0, 7), g.fill(), (g.fillStyle = '#d6352a'), g.beginPath(), g.arc(w / 2, h / 2, w * 0.43, 0, 7), g.fill(), says(g, '4all', w / 2, h * 0.52, w * 0.7, 'brush', 54, '#fbf6ee'); };
const forall = {
  name: 'stratou-aetorachis 4all', at: AT, seed: 32461, levels: 8, gf: G4, fh: F4, back: 0, first: 9, paint: CREAM, worn: 0.2, ring: fRing, frames: { S: { wall: 4 }, W: { wall: 5 } }, storeys: bare(fRing, 4, 5), plain: [['W', 0, null, -0.8, G4, 0, 0x4a453f], ['S', 0, null, -0.8, G4, 0, 0x55585c]],
  panes: [...all(fOpen, 'panes'), ['W', 0.6, 3.6, 0.2, 2.8, 0.06, BIG, SMALL, 2], ['W', 4.4, 7.2, 0.2, 2.8, 0.06, BIG, CLOTHES, 2], ['W', 8, 10.2, 0.1, 2.6, 0.06, BIG, 0, 2], ['W', 11.4, 14, 0.1, 2.9, 0.06, BIG, SMALL, 2], ['W', 14.8, 17.6, 0.1, 2.9, 0.06, BIG, SMALL, 2], ['S', 0.9, 3.7, 0.1, 2.9, 0.06, BIG, SMALL, 2], ['S', 4.5, 7.4, 0.1, 2.9, 0.06, BIG, SMALL, 2], ['S', 12, 13.6, 0.05, 2.5, 0.06, BIG, 0, 2]],
  boxes: [
    ...all(fOpen, 'boxes'), ...slats, ...[11, 14.15, 17.75].map((u) => ['W', u, u + 0.6, -0.6, 3.1, 0, 0.4, HOT]), ...[0, 3.8, 7.5].map((u) => ['S', u, u + 0.6, -0.6, 3.1, 0, 0.4, HOT]), ['W', 11, FW + 0.35, 3.1, 4.7, 0, 0.35, 0x4c4e52], ['S', -0.35, 8.2, 3.1, 4.7, 0, 0.35, 0x4c4e52], ...[0, 3.8, 7.4, 10.4].map((u) => ['W', u, u + 0.5, -0.6, G4 - 0.4, 0, 0.25, 0xb9b1a2]), ['W', 0, 11, 3, 3.7, 0, 0.3, 0x8c877e], ['S', 8.3, FS, 3, 3.3, 0, 0.2, 0x3f4246], ['S', 9, 11.4, 0, 2.8, 0, 0.1, 0x3f4246], ['S', 14.4, 18.6, 0, 2.8, 0, 0.1, 0x3f4246],
  ],
  sweeps: fys.map((y) => ({ path: [['W', 0.4], ['W'], ['S', 18.8]], col: 0xe6e0d2, profile: [[0, y - 0.32], [1.4, y - 0.32], [1.4, y + 0.1], [0, y + 0.1]] })),
  rails: fys.flatMap((y) => [['W', 0.4, FW + 1.35, y + 0.1, 0.9, 1.36, 'bars', 0xd6d1c4], ['S', -1.35, 18.8, y + 0.1, 0.9, 1.36, 'bars', 0xd6d1c4]]),
  cloths: [['W', 11.2, 17.6, 3.15, 1.2, 0.6, 0x7e8082, 0.35], ['S', 0.6, 3.8, 3.15, 1.2, 0.6, 0x7e8082, 0.35], ['W', 0.5, 4, 3.1, 1.3, 0.5, 0xb98a7a, 0.3]], sun: true,
  boards: [['W', 11.05, FW + 0.33, 3.12, 4.68, 0.37, 'shards', 0.15], ['S', -0.33, 8.15, 3.12, 4.68, 0.37, 'shards', 0.15], ['W', 12.2, 13.7, 3.1, 4.6, 0.6, 'all4', 0.6], ['W', 16.6, 18.1, 3.1, 4.6, 0.6, 'all4', 0.6], ['S', 0.4, 1.9, 3.1, 4.6, 0.6, 'all4', 0.6], ['S', 5.8, 7.3, 3.1, 4.6, 0.6, 'all4', 0.6], ['S', 4.6, 7.3, 0.1, 1.4, 0.09, 'stock', 0.3], ['W', 14.9, 17.5, 0.1, 1.4, 0.09, 'stock', 0.3]],
  pictures: { shards: [560, 105, shards], all4: [150, 150, all4], stock: [260, 125, wares(9, ['#d13a26', '#e0a33a', '#3f7fb5', '#ece6da', '#2b2c30', '#c9c8c4'])] },
  street: [['orange', 'S', 6.4, 2.6, 0.9]], glows: [['W', 13, 1.5, 3.2, 2.5, 2, 1.8], ['W', 16.4, 1.5, 3.2, 2.5, 2, 1.8], ['S', 2.4, 1.5, 3.2, 2.5, 2, 1.8], ['S', 6, 1.5, 3.2, 2.5, 2, 1.8]],
};

// ---- the white shop with the round windows
const LIME = 0xeceae3, G5 = 6.5, F5 = 2.95, MINT = 0xc3ccb6, rRing = [[11.4, 4.1, 1], [21, 0.8, 2], [22, 3.7, 2], [23.6, 3.1, 2], [28.4, 17.6, 0], [17, 20.9, 1]], RN = far(rRing, 0), RW = far(rRing, 5), rys = to(6).map((k) => G5 + F5 * k);
const rOpen = [rows('W', to(6), G5, F5, [[1, 2.4], [4.4, 6.2], [8, 9.2], [11, 12.8], [14.8, 16.4]], [], { seed: 41 }), rows('N', to(6), G5, F5, [[1.6, 2.8], [5.4, 7.2]], [], { seed: 43 })];
/** The wall of the shop with holes in it, all in metres from its left end and up from the pavement. */
const holes = (wide, list) => (g, w, h) => {
  const m = w / wide; ground(g, w, h, '#eceae3');
  for (const [x, y, q, kind] of list) {
    const cx = x * m, cy = h - y * m, l = q * m; (g.fillStyle = '#cfccc2'), g.beginPath(), g.arc(cx, cy, l + 5, 0, 7), g.fill(); const f = g.createLinearGradient(0, cy - l, 0, cy + l); f.addColorStop(0, '#232629'), f.addColorStop(1, '#4a4a48'), (g.fillStyle = f), g.beginPath(), g.arc(cx, cy, l, 0, 7), g.fill(), g.save(), g.beginPath(), g.arc(cx, cy, l - 2, 0, 7), g.clip();
    if (kind === 'shelves') for (let k = -1; k < 2; k++) { (g.fillStyle = '#d9a866'), g.fillRect(cx - l, cy + k * l * 0.6 + 14, 2 * l, 5); for (let n = -3; n < 4; n++) (g.fillStyle = ['#c98a5a', '#e9d9b8', '#8f5f48', '#d9b98a'][(n + 9 + k) % 4]), g.fillRect(cx + n * l * 0.27 - 7, cy + k * l * 0.6 - 8, 14, 22); }
    if (kind === 'dolls') for (const n of [-0.45, 0.05, 0.5]) (g.fillStyle = ['#b9b2a4', '#7d8288', '#d0c6b4'][Math.round(n * 2 + 1)]), g.beginPath(), g.ellipse(cx + n * l, cy + l * 0.25, l * 0.12, l * 0.42, 0, 0, 7), g.fill(), g.beginPath(), g.arc(cx + n * l, cy - l * 0.28, l * 0.08, 0, 7), g.fill();
    (g.fillStyle = 'rgba(255,255,255,.10)'), g.beginPath(), g.moveTo(cx - l * 0.6, cy + l), g.lineTo(cx + l * 0.1, cy - l), g.lineTo(cx + l * 0.45, cy - l), g.lineTo(cx - l * 0.25, cy + l), g.fill(), g.restore();
  }
};
const round = {
  name: 'stratou-aetorachis round', at: AT, seed: 32458, levels: 7, gf: G5, fh: F5, back: 0, first: 9, paint: MINT, worn: 0.1, ring: rRing, frames: { N: { wall: 0 }, W: { wall: 5 } }, storeys: bare(rRing, 0, 5), plain: [['W', 0, null, -0.8, G5, 0, 0x4a4742], ['N', 0, null, -0.8, G5, 0, LIME]],
  panes: [
    ...all(rOpen, 'panes'), ['W', 0.9, 4.6, 4.2, 5.95, 0.2, BIG, CLOTHES, 1, 1], ['W', 4.9, 8.4, 4.2, 5.95, 0.2, BIG, CLOTHES, 1, 1], ['W', 3.7, 4.75, 0.05, 2.5, 0.2, BIG, CLOTHES, 1], ['W', 9.6, 12.6, 0.1, 2.9, 0.06, BIG, CLOTHES, 2], ['W', 13.1, 15.2, 0.1, 3.4, 0.06, BIG, CLOTHES, 2], ['W', 15.6, 17.3, 0.1, 3.4, 0.06, BIG, CLOTHES, 2], ['W', 9.6, 17.3, 4, 5.8, 0.06, BIG, CLOTHES, 6, 1],
  ],
  boxes: [
    ...all(rOpen, 'boxes'), ...rys.flatMap((y, k) => [['W', 0.5, 17.3, y + 0.94, y + 1, 1.3, 1.37, 0xe9e7df]].concat(k === 1 ? [['W', 0.6, 9, y + 0.1, y + 0.8, 1.28, 1.3, 0xb7a6c9]] : [])),
    // the white front stands before the rest: it is made of what lies round the panes, the round ones are painted
    ['W', 0, 9.2, 5.95, G5 - 0.05, 0, 0.18, LIME], ['W', 0, 0.9, 3.95, 5.95, 0, 0.18, LIME], ['W', 4.6, 4.9, 4.2, 5.95, 0, 0.18, LIME], ['W', 8.4, 9.2, 3.95, 5.95, 0, 0.18, LIME], ['W', 0, 9.2, -0.6, 3.95, 0, 0.18, LIME], ['W', 0.9, 8.4, 3.95, 4.2, 0, 0.18, LIME],
    ['W', 3.6, 3.7, 0, 2.6, 0.18, 0.26, 0x2b2c2e], ['W', 4.75, 4.85, 0, 2.6, 0.18, 0.26, 0x2b2c2e], ['W', 3.6, 4.85, 2.5, 2.6, 0.18, 0.26, 0x2b2c2e], ['W', 9.2, 9.5, -0.6, 6.2, 0, 0.2, 0x3a3836], ...[12.7, 15.3].map((u) => ['W', u, u + 0.25, -0.6, 6.2, 0, 0.2, 0xcfcabb]), ['W', 9.5, RW, 3.45, 4, 0, 0.15, 0x7f8478], ['W', 10.9, 11.1, 0.3, 2.1, 0.1, 0.16, 0xc4442f], ['W', 10.6, 11.4, 1.1, 1.3, 0.1, 0.16, 0xc4442f],
  ],
  sweeps: rys.map((y) => ({ path: [['N', 0.3], ['N'], ['W', 17.4]], col: 0xcfc698, profile: [[0, y - 0.25], [1.4, y - 0.25], [1.4, y + 0.02], [0, y + 0.02]] })), rails: rys.flatMap((y) => [['W', -1.35, 17.4, y, 0.95, 1.34, 'bars', 0xe9e7df], ['N', 0.3, RN + 1.35, y, 0.95, 1.34, 'bars', 0xe9e7df]]),
  cloths: [['W', 9.6, 12.7, 3.4, 1.1, 0.45, 0x55504c, 0.1]], sun: true,
  boards: [['W', 0.02, 3.6, 0, 3.94, 0.2, 'left', 0.15], ['W', 4.86, 9.18, 0, 3.94, 0.2, 'right', 0.15], ['W', 3.65, 4.8, 2.68, 3.35, 0.2, 'sorell', 0.2], ['W', 10.6, 11.7, 3.42, 4.05, 0.17, 'avenue', 0.2], ['N', 1, 9.9, 0, 3.94, 0.04, 'side', 0.08]],
  pictures: { sorell: [138, 80, (g, w, h) => { ground(g, w, h, '#f1efe9'), (g.strokeStyle = '#b9b2a4'), (g.lineWidth = 2), g.beginPath(), g.ellipse(w / 2, h / 2, 60, 32, 0, 0, 7), g.stroke(), says(g, 'Sorell', w / 2, h * 0.5, 100, 'brush', 34, '#8f887a'); }], avenue: plate(132, 76, '#e9e7e0', [['AVENUE', 0.72, 'didot', 22, '#4f554c']]), left: [360, 394, holes(3.58, [[1.15, 3.15, 0.32], [2.0, 1.5, 0.92, 'shelves']])], right: [432, 394, holes(4.32, [[2.15, 1.75, 1.4, 'dolls']])], side: [540, 239, holes(8.9, [[2.4, 1.7, 0.95], [6.4, 1.7, 0.95, 'dolls']])] },
  street: [['lamp', 'N', RN + 1.6, 2], ['clear', 'W', 3.5, 2.3, 1.5, 'tree']], glows: [['W', 2, 1.6, 3, 2.3, 2, 1.4], ['W', 7, 1.8, 3, 2.6, 2.2, 1.6], ['W', 4.2, 5, 3, 3, 2, 1], ['W', 11, 1.5, 3, 2.3, 2, 1.4], ['W', 15.2, 1.5, 3, 2.3, 2, 1.4]],
};

// ---- the flats with the arch and the shutters that are never up
const PINK = 0xb99f8d, G6 = 5, F6 = 2.95, sRing = [[23.2, 38.8, 1], [17, 20.9, 0], [28.4, 17.6, 1], [31.7, 18.1, 2], [32.7, 21.1, 2], [39.9, 18.7, 2], [42.7, 26.8, 2], [35.5, 29.3, 2], [37.3, 34.5, 0]], SW = far(sRing, 0);
const sOpen = [rows('W', to(7), G6, F6, [[1, 2.8], [5, 6.8], [11.8, 13.6], [15.8, 17.4]], [[0.3, 8.2, 1.4, 'bars', 0xe4e0d5, 0xc9c5ba], [10.9, 18.6, 1.4, 'bars', 0xe4e0d5, 0xc9c5ba]], { seed: 51 })], bow = to(6);
const door6 = entrance('W', 8.95, 10.35, 2.5, { wood: 0xa8743a, jamb: null, light: 0.3 });
const arch = {
  name: 'stratou-aetorachis arch', at: AT, seed: 32457, levels: 8, gf: G6, fh: F6, back: 0, first: 9, paint: 0xd6cbb6, worn: 0.3, ring: sRing, frames: { W: { wall: 0 } }, storeys: bare(sRing, 0), plain: [['W', 0, null, -0.8, G6, 0, 0x9b8576]],
  panes: [...all(sOpen, 'panes'), ...door6.panes, ['W', 8.7, 10.5, G6 + 0.4, G6 + 7 * F6 - 0.5, 0.05, BIG, 0, 2, 3]],
  boxes: [
    ...all(sOpen, 'boxes'), ...door6.boxes, ...[[0, 1.1], [7.6, 8.55], [10.75, 11.6], [18, SW]].map(([a, z]) => ['W', a, z, -0.6, G6 - 0.2, 0, 0.4, PINK]), ['W', 1.1, 7.6, 4.3, G6 - 0.2, 0, 0.4, PINK], ['W', 11.6, 18, 4.3, G6 - 0.2, 0, 0.4, PINK],
    // the arch over the door, white, with five small windows on it
    ...bow.flatMap((k) => { const q = 1.05 * Math.cos(((k + 0.5) * Math.PI) / 12), y0 = 2.6 + 1.05 * Math.sin((k * Math.PI) / 12), y1 = 2.6 + 1.05 * Math.sin(((k + 1) * Math.PI) / 12); return [['W', 8.55, 9.65 - q, y0, y1, 0, 0.4, 0xe2dfd6], ['W', 9.65 + q, 10.75, y0, y1, 0, 0.4, 0xe2dfd6]]; }), ['W', 8.55, 10.75, 3.65, 3.95, 0, 0.4, 0xe2dfd6], ...to(6).map((k) => ['W', 8.55 + 0.41 * k, 8.7 + 0.41 * k, 3.95, 4.6, 0, 0.4, 0xe2dfd6]), ['W', 8.55, 10.75, 4.6, 4.8, 0, 0.4, 0xe2dfd6],
    ['W', 8.5, 8.7, G6 - 0.2, G6 + 7 * F6, 0, 0.4, 0xe4e0d5], ['W', 10.5, 10.7, G6 - 0.2, G6 + 7 * F6, 0, 0.4, 0xe4e0d5], ['W', 1.1, 7.6, 3.55, 4.05, 0.1, 0.45, 0xc9c5b6], ['W', 11.6, 18, 3.55, 4.05, 0.1, 0.45, 0xc9c5b6],
  ],
  rails: all(sOpen, 'rails'), boards: [['W', 1.12, 7.58, 0, 4.28, 0.12, 'shut'], ['W', 11.62, 17.98, 0, 4.28, 0.12, 'shut2'], ['W', 10.8, 11.55, 0.5, 2.6, 0.42, 'bills'], ['W', 0.15, 0.95, 0.5, 2.3, 0.42, 'bills']],
  pictures: { shut: [520, 344, shutter(13, ['#8fa3a8', '#dfe3e2', '#a9b9bd'], '#b5b2a4')], shut2: [500, 336, shutter(37, ['#b8433a', '#7f8c5a', '#8a8fa8', '#c9a45a'], '#b5b2a4')], bills: [80, 200, (g, w, h) => { const r = die(3); ground(g, w, h, '#b99f8d'); for (let k = 0; k < 9; k++) (g.fillStyle = ['#e6e3da', '#d5d2c8', '#c9ccd0', '#e2d6c0'][Math.floor(4 * r())]), g.fillRect(4 + 38 * r(), 8 + 160 * r(), 30, 38), (g.fillStyle = 'rgba(70,70,70,.4)'); }] },
  street: [['mulberry', 'W', 2, 3.2, 1.2], ['mulberry', 'W', 14.6, 3.2, 1.1]],
};

export const PORTRAITS = { '26_32': { 20373: station, 32461: forall, 32458: round }, '26_33': { 15047: pizza, 15055: old }, '27_33': { 32457: arch } };
