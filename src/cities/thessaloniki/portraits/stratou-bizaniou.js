// Λεωφόρος Στρατού and Μπιζανίου: two supermarkets and the shops between them, measured on panoramas of Thursday 22 October 2026 (mapillary 1426691238979120, 1449714137226112, 1103641659039296, 1677005807462050, 1651060073098446, 2025381548084391, 1124248397196227)
// and of Sunday 9 August 2026 (1355478133385920).
import { BIG, BAKERY, CAFE, CLOTHES, MARKET, OFFICE, SMALL, ground, plate, says } from './draw.js';

const AT = [1453, 1425], up = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat();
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

// ---- ΑΒ Βασιλόπουλος: white terraces in steps, blue frames, and a low corner of grey stone
const SNOW = 0xe4e5e6, BLUE = 0x5b86b8, SLATE = 0x45484c, G1 = 4.6, F1 = 3.1, aRing = [[-16.55, 22.65, 2], [-3.15, 18.6, 1], [2.3, 34.7, 2], [-11.9, 38.5, 2]], AE = far(aRing, 1), T1 = G1 + 5 * F1;
const terrace = (a, z, ks, out) => ks.flatMap((k) => { const y = G1 + F1 * k; return [['E', a, z, y - 0.25, y + 0.15, 0, out, SNOW], ['E', a, a + 0.12, y, y + 2.85, 0, out - 0.2, SNOW], ['E', z - 0.12, z, y, y + 2.85, 0, out - 0.2, SNOW]]; });
const sill = (a, z, ks, out) => ks.map((k) => ['E', a, z, G1 + F1 * k + 0.15, 0.85, out - 0.05, 'glass', 0xcfe0e4]);
const abMark = (g, w, h) => { ground(g, w, h, '#1e5aa8'), (g.strokeStyle = '#eef3f8'), (g.lineWidth = 13), (g.lineJoin = 'round'), g.beginPath(), g.moveTo(w * 0.24, h * 0.46), g.lineTo(w * 0.5, h * 0.1), g.lineTo(w * 0.76, h * 0.46), g.closePath(), g.stroke(), g.beginPath(), g.moveTo(w * 0.27, h * 0.56), g.lineTo(w * 0.27, h * 0.9), g.lineTo(w * 0.62, h * 0.9), g.quadraticCurveTo(w * 0.8, h * 0.82, w * 0.62, h * 0.73), g.lineTo(w * 0.27, h * 0.73), g.moveTo(w * 0.27, h * 0.56), g.lineTo(w * 0.6, h * 0.56), g.quadraticCurveTo(w * 0.76, h * 0.64, w * 0.6, h * 0.73), g.stroke(); };
const vasilopoulos = {
  name: 'stratou-bizaniou vasilopoulos', at: AT, seed: 20388, levels: 6, gf: G1, fh: F1, back: 0, first: 9, paint: SNOW, worn: 0.1, style: 1, ring: aRing, frames: { E: { wall: 1 }, low: { wall: 1, from: [AE, 0], to: [29.96, 0] }, N: { wall: 1, from: [29.96, 0], to: [32.28, -15.81] } }, storeys: bare(aRing, 0, 1),
  plain: [['E', 0, null, -0.8, G1, 0, 0x33363a]],
  panes: [
    ['E', 0.5, 5.6, 0.1, 3, 0.06, BIG, MARKET, 4], ['E', 6.2, 11, 0.1, 3, 0.06, BIG, MARKET, 4], ['E', 11.6, 16.6, 0.1, 3, 0.06, BIG, MARKET, 4], ...to(5).flatMap((k) => [[1.6, 5], [7.2, 9.3], [10, 12.1], [13.4, 16.2]].map(([a, z]) => ['E', a, z, G1 + F1 * k + 0.1, G1 + F1 * k + 2.4, 0.06, BIG, OFFICE, 3, k + 1])),
    ['low', 0.6, 5.2, 0.1, 4.6, 0.06, BIG, MARKET, 3], ['low', 5.9, 11.2, 0.1, 4.6, 0.06, BIG, MARKET, 3], ['N', 1.4, 5.4, 0.1, 4.6, 0.06, BIG, MARKET, 3], ['N', 6, 10, 0.1, 4.6, 0.06, BIG, MARKET, 3], ['N', 10.6, 15, 0.1, 4.6, 0.06, BIG, MARKET, 3], ['low', 0.6, 12, 6.6, 8.6, 0.06, BIG, OFFICE, 6, 1], ['N', 1, 15, 6.6, 8.6, 0.06, BIG, OFFICE, 8, 1],
  ],
  boxes: [
    // the blue frames left and right, the white bay between them
    ...[[0.4, 6.4], [12.7, AE - 0.1]].flatMap(([a, z]) => [['E', a, a + 0.75, G1, G1 + 3 * F1, 0, 1.3, BLUE], ['E', z - 0.75, z, G1, G1 + 3 * F1, 0, 1.3, BLUE], ['E', a, z, G1 + 3 * F1 - 0.6, G1 + 3 * F1 + 0.1, 0, 1.35, BLUE], ['E', a, z, G1 - 0.3, G1 + 0.8, 0, 1.35, BLUE], ...[1, 2].map((k) => ['E', a + 0.75, z - 0.75, G1 + F1 * k - 0.2, G1 + F1 * k, 0, 1.1, SNOW])]),
    ...terrace(6.8, 9.6, [0, 1, 2], 1.6), ...terrace(9.8, 12.5, [0, 1, 2], 1.6), ['E', 6.6, 6.8, G1 - 0.2, G1 + 3 * F1, 0, 1.6, SNOW], ['E', 9.55, 9.85, G1 - 0.2, G1 + 3 * F1, 0, 1.75, SNOW], ['E', 12.5, 12.7, G1 - 0.2, G1 + 3 * F1, 0, 1.6, SNOW],
    ['E', 0, AE + 2.4, G1 + 3 * F1 + 0.1, G1 + 3 * F1 + 0.75, -1, 1.8, SNOW], ...terrace(0.2, 4, [4], 1.5), ...terrace(4.2, 8, [4], 1.5), ...terrace(8.2, 12, [4], 1.5), ...terrace(12.2, 16, [4], 1.5), ['E', 0, 16.4, T1 - 0.1, T1 + 0.4, -0.5, 1.5, SNOW], ['E', 1, 7, T1 + 0.4, T1 + 3, -7, -1.5, SNOW], ['E', 0.6, 7.4, T1 + 3, T1 + 3.25, -7.4, -0.6, SNOW],
    // the step beside the tower, and the low corner
    ['low', 0, 3.2, 9.6, 13.4, -12, -0.4, SNOW], ['low', 0, 3.6, 13.4, 13.8, -12, 0.4, SNOW], ['low', 0, 12.96, -0.6, 9.4, -15.6, 0, SLATE], ['N', 0.02, 15.95, -0.6, 9.4, -6, 0, SLATE],
    ...[['low', 0, 13.4], ['N', -0.4, 16]].flatMap(([f, a, z]) => [[f, a, z, 4.7, 5.1, 0, 0.3, 0x3c3f43], [f, a, z, 5.1, 5.35, 0, 1.2, SNOW], [f, a, z, 5.35, 6.4, 1.05, 1.2, 0x4a6c98], [f, a, z, 8.8, 9.15, 0, 1.5, SNOW], [f, a, z, 9.15, 9.7, 0, 1.6, BLUE]]),
    ...[0, 5.25, 11.3].map((u) => ['low', u, u + (u > 11 ? 1.66 : 0.6), -0.6, 4.7, 0, 0.35, 0x55585c]), ...[0, 5.45, 10.05, 15.1].map((u) => ['N', u, u + (u ? 0.55 : 1.3), -0.6, 4.7, 0, 0.35, 0x55585c]), ...[0, 5.7, 11.1, 16.5].map((u) => ['E', u, u + 0.5, -0.6, 3.2, 0, 0.35, 0x55585c]), ['E', 0, AE, 3.2, 4.3, 0, 0.2, 0x2f3135],
  ],
  rails: [...sill(6.8, 9.6, [0, 1, 2], 1.6), ...sill(9.8, 12.5, [0, 1, 2], 1.6), ...[[0.2, 4], [4.2, 8], [8.2, 12], [12.2, 16]].flatMap(([a, z]) => sill(a, z, [4], 1.5)), ['E', 0, AE + 2.4, G1 + 3 * F1 + 0.75, 0.9, 1.7, 'glass', 0xcfe0e4], ['low', 3.6, 13, 9.7, 0.9, 1.4, 'glass', 0xcfe0e4], ['N', -0.2, 15.6, 9.7, 0.9, 1.4, 'glass', 0xcfe0e4]],
  boards: [['N', 1.5, 2.9, 2.7, 4.9, 0.5, 'ab', 0.7], ['E', 6.2, 12.6, 3.23, 4.27, 0.24, 'name', 0.6]], pictures: { ab: [130, 204, abMark], name: [640, 100, (g, w, h) => { ground(g, w, h, '#2f3135'), g.save(), g.scale(0.6, 0.46), abMark(g, 160, 215), g.restore(), says(g, 'Βασιλόπουλος', w * 0.58, h * 0.36, w * 0.76, 'round', 62, '#d23b30'), says(g, '…και του πουλιού το γάλα!', w * 0.6, h * 0.8, w * 0.68, 'round', 30, '#2f86d0'); }] },
  street: [['mulberry', 'E', 3, 4, 1], ['mulberry', 'E', 20, 4, 1]], glows: [['E', 3, 1.5, 3.2, 2.6, 2.1, 1.8], ['E', 9, 1.5, 3.2, 2.6, 2.1, 1.8], ['E', 14, 1.5, 3.2, 2.6, 2.1, 1.8], ['low', 6, 1.5, 3.2, 2.6, 2.6, 1.8], ['N', 4, 1.5, 3.2, 2.6, 2.6, 1.8], ['N', 11, 1.5, 3.2, 2.6, 2.6, 1.8]],
};

// ---- Μασούτης under the yellow flats
const LEMON = 0xe3d6a4, MOSS = 0xbfb88c, G2 = 4.4, F2 = 2.95, mRing = [[-40, -28.6, 2], [-32.8, -29, 2], [-21.4, -32.8, 1], [-15.2, -16, 0], [-30, -11.1, 2], [-33.6, -19.9, 2], [-39.1, -19.8, 0]], ME = far(mRing, 2), MR = 0xb3282a;
const mOpen = [rows('E', to(7), G2, F2, [[1.2, 3], [5.4, 6.6], [8.6, 10.4], [12, 13.2], [15, 16.6]], [[0.2, 9.2, 1.3, 'bars', MOSS, 0xdad8cf], [9.6, 17.5, 1.15, 'bars', MOSS, 0xdad8cf]], { seed: 21 })];
const masoutis = {
  name: 'stratou-bizaniou masoutis', at: AT, seed: 22729, levels: 8, gf: G2, fh: F2, back: 0, first: 9, paint: LEMON, worn: 0.15, ring: mRing, frames: { E: { wall: 2 }, N: { wall: 1 } }, storeys: bare(mRing, 1, 2), plain: [['E', 0, null, -0.8, G2, 0, 0xa9a69a]],
  panes: [...all(mOpen, 'panes'), ['E', 6, 9.2, 0.1, 2.6, 0.06, BIG, MARKET, 3], ['E', 9.6, 11.9, 0.05, 2.6, 0.06, BIG, MARKET, 2], ['E', 13.4, 17.2, 0.1, 2.6, 0.06, BIG, MARKET, 3]],
  boxes: [...all(mOpen, 'boxes'), ...[[5.7, 12.2], [13.1, 17.5]].flatMap(([a, z]) => [['E', a, z, 2.65, 2.95, 0, 0.2, MR], ['E', a, a + 0.28, -0.4, 2.65, 0, 0.2, MR], ['E', z - 0.28, z, -0.4, 2.65, 0, 0.2, MR]]), ['E', 9.25, 9.55, 0, 2.65, 0, 0.14, MR], ['E', 0, ME, 4.05, 4.4, 0, 0.9, 0x8d8a7e], ['E', 0.6, 4.6, 1, 2.6, 0, 0.06, 0xb9bcb8], ['E', 3.2, 4.4, 1.6, 2.4, 0.06, 0.12, 0x2f3337], ['E', 0.8, 2.6, 1.7, 2.2, 0.06, 0.1, 0x9db6c4]],
  rails: all(mOpen, 'rails'), cloths: [['E', 0.5, 6.4, G2 + 2 * F2 + 2.5, 1.2, 0.5, 0xd8d0bc, 0.1], ['E', 0.5, 9, G2 + 3 * F2 + 2.5, 1.2, 0.5, 0x4d4b48, 0.1], ['E', 9.8, 17, G2 + 5 * F2 + 2.5, 1.1, 0.5, 0xd8d0bc, 0.1]], sun: true,
  boards: [['E', 4.3, 16.6, 3.0, 4.02, 0.06, 'name', 0.45], ['E', 6.1, 7.7, 0.6, 2.3, 0.09, 'offer', 0.2], ['E', 15.4, 16.8, 0.6, 2.3, 0.09, 'offer', 0.2]],
  pictures: { name: [700, 58, (g, w, h) => { ground(g, w, h, '#a9a69a'), says(g, 'μασούτης', w / 2, h * 0.56, w * 0.8, 'wide', 50, '#b3282a', 900); }], offer: [130, 138, (g, w, h) => { ground(g, w, h, '#e9e5dc'), (g.fillStyle = '#b3282a'), g.fillRect(8, 8, w - 16, 22); for (let k = 0; k < 6; k++) (g.fillStyle = ['#d9a441', '#6f9a4a', '#c96a5a'][k % 3]), g.fillRect(12 + (k % 3) * 38, 42 + Math.floor(k / 3) * 46, 30, 34); }] },
  street: [['clear', 'E', 8.1, 2.3, 1.5, 'tree']], glows: [['E', 8, 1.5, 3.2, 2.6, 2.1, 1.9], ['E', 11, 1.5, 3.2, 2.4, 2.1, 1.6], ['E', 15.4, 1.5, 3.2, 2.6, 2.1, 1.9]],
};

// ---- the white flats on the corner, brown stone at their foot
const BARK = 0x5e4a40, G3 = 4.1, F3 = 2.95, wRing = [[-15.2, -16, 1], [-10.5, -3.4, 1], [-23.1, -1.1, 2], [-26.4, -12.3, 0]], WE = far(wRing, 0), WS = far(wRing, 1), wys = to(7).map((k) => G3 + F3 * k);
const wOpen = [rows('E', to(7), G3, F3, [[0.8, 3], [4.6, 6.4], [8, 9], [11, 12.4]], [[9.7, 13.3, 1.0, 'bars', 0xe4e0d8, 0xcfccc4]], { seed: 31 }), rows('S', to(7), G3, F3, [[1.4, 3], [5, 6.8], [9.2, 11.6]], [], { seed: 32 })];
const wWrap = wrap([['S', 0.3], ['S'], ['E', 9.4]], [['S', 0.3, WS + 1.3], ['E', -1.3, 9.4]], wys, 1.4, 'glass', 0xe7e4dd, 0x9fb0aa);
const white = {
  name: 'stratou-bizaniou white', at: AT, seed: 22728, levels: 8, gf: G3, fh: F3, back: 0, first: 9, paint: 0xddd8cd, worn: 0.15, ring: wRing, frames: { E: { wall: 0 }, S: { wall: 1 } }, storeys: bare(wRing, 0, 1), plain: [['E', 0, null, -0.8, G3, 0, 0x37302c], ['S', 0, null, -0.8, G3, 0, 0x37302c]],
  panes: [...all(wOpen, 'panes'), ['E', 1, 4, 0.3, 2.8, 0.06, BIG, SMALL, 2], ['E', 4.7, 7.6, 0.3, 2.8, 0.06, BIG, SMALL, 2], ['E', 8.4, 12.8, 0.1, 2.8, 0.06, BIG, SMALL, 4], ['S', 8.8, 11.6, 0.3, 2.8, 0.06, BIG, SMALL, 2], ['S', 5, 8, 0.3, 2.8, 0.06, BIG, SMALL, 2], ['S', 1.2, 4.2, 0.3, 2.8, 0.06, BIG, SMALL, 2]],
  boxes: [...all(wOpen, 'boxes'), ...wWrap.boxes, ...[0, 4.05, 7.7].map((u) => ['E', u, u + 0.75, -0.6, G3 - 0.2, 0, 0.3, BARK]), ...[0.2, 4.3, 8.1, 11.9].map((u) => ['S', u, u + (u > 11 ? 0.91 : 0.7), -0.6, G3 - 0.2, 0, 0.3, BARK]), ['E', 0, 8.4, 2.85, 3.85, 0, 0.22, BARK], ['S', 0.2, WS, 2.85, 3.85, 0, 0.22, BARK], ['E', 9.4, 9.8, G3, G3 + 7 * F3, 0, 1.1, 0xe4e0d8], ['E', 8.4, WE, 2.95, 3.3, 0, 0.15, 0xb9b4a8]],
  rails: [...all(wOpen, 'rails'), ...wWrap.rails], sweeps: wWrap.sweeps,
  cloths: [['E', 0.2, 4.5, G3 + F3 - 0.3, 1.4, 0.7, 0xc95f3c, 0.05], ['E', 4.6, 9, G3 + F3 - 0.3, 1.4, 0.7, 0xc95f3c, 0.05], ['E', 9.9, 13.2, G3 + 3 * F3 - 0.3, 1, 0.5, 0xc95f3c, 0.05], ['S', 6.5, 12, G3 + 4 * F3 - 0.3, 1.3, 0.6, 0xb9554a, 0.05]], sun: true,
  boards: [['E', 1.4, 3.6, 3, 3.7, 0.24, 'plate', 0.25], ['E', 1.2, 3.8, 0.5, 2.5, 0.09, 'sheets', 0.15], ['E', 4.9, 7.4, 0.5, 2.5, 0.09, 'sheets', 0.15], ['S', 9, 11.4, 0.5, 2.5, 0.09, 'sheets', 0.15]],
  pictures: { plate: [220, 70, (g, w, h) => { ground(g, w, h, '#5e4a40'), (g.strokeStyle = '#c98a5a'), (g.lineWidth = 3), g.beginPath(), g.ellipse(w / 2, h / 2, w * 0.4, h * 0.36, 0, 0, 7), g.stroke(), (g.fillStyle = '#c98a5a'), g.fillRect(w * 0.26, h * 0.42, w * 0.48, 9); }], sheets: [240, 185, (g, w, h) => { const r = die(9); ground(g, w, h, '#2b2826'); for (let x = 6; x < w - 40; x += 46) for (let y = 8; y < h - 50; y += 58) (g.fillStyle = ['#e6e2d9', '#d9cdbd', '#c96a4a', '#e9e6e0'][Math.floor(4 * r())]), g.fillRect(x, y + 6 * r(), 38, 48), (g.fillStyle = 'rgba(60,60,60,.4)'), g.fillRect(x + 6, y + 18, 26, 3), g.fillRect(x + 6, y + 27, 20, 3); }] },
  street: [['mulberry', 'E', 6, 3.2, 1], ['mulberry', 'E', 12, 3.2, 1]], glows: [['E', 2.5, 1.5, 3, 2.4, 2, 1.2], ['E', 6, 1.5, 3, 2.4, 2, 1.2], ['S', 10, 1.5, 3, 2.4, 2, 1.2]],
};

// ---- Get & Go
const G4 = 4.2, F4 = 2.95, gRing = [[0.3, -26.7, 1], [-2.3, -33.9, 0], [17.8, -40.1, 2], [20.1, -32.9, 0]], GW = far(gRing, 0), SUN = 0xe8c81f, ORANGE = 0xe08a1e;
const gOpen = [rows('W', to(6), G4, F4, [[1.2, 3], [4.6, 6.4]], [[0.5, 7, 1.35, 'bars', 0xddd6c6, 0xb9b5ab]], { seed: 41 })];
const face = (g, x, y, q, col, hat) => { (g.fillStyle = hat), g.beginPath(), g.arc(x, y - q * 0.35, q * 0.95, Math.PI, 0), g.fill(), (g.fillStyle = col), g.beginPath(), g.arc(x, y, q, 0, 7), g.fill(); for (const s of [-1, 1]) (g.fillStyle = col), g.beginPath(), g.arc(x + s * q * 1.1, y, q * 0.32, 0, 7), g.fill(), (g.fillStyle = '#ffffff'), g.beginPath(), g.arc(x + s * q * 0.36, y - q * 0.12, q * 0.27, 0, 7), g.fill(), (g.fillStyle = '#26282a'), g.beginPath(), g.arc(x + s * q * 0.36, y - q * 0.1, q * 0.13, 0, 7), g.fill(); (g.strokeStyle = '#26282a'), (g.lineWidth = 2.5), g.beginPath(), g.arc(x, y + q * 0.16, q * 0.42, 0.3, 2.8), g.stroke(); };
const getgo = {
  name: 'stratou-bizaniou getgo', at: AT, seed: 3039, levels: 7, gf: G4, fh: F4, back: 0, first: 9, paint: 0xd8cba8, worn: 0.2, ring: gRing, frames: { W: { wall: 0 } }, storeys: bare(gRing, 0), plain: [['W', 0, null, -0.8, G4, 0, 0x4d4a45]],
  panes: [...all(gOpen, 'panes'), ['W', 0.6, 2.7, 0.05, 2.5, 0.06, BIG, 0, 2], ['W', 3.5, 6.8, 0.1, 2.6, 0.06, BIG, MARKET, 3]],
  boxes: [...all(gOpen, 'boxes'), ['W', 0, GW, 2.85, 4.75, 0, 0.75, SUN], ['W', 0, GW, 2.72, 2.85, 0, 0.7, 0xe9e7e0], ['W', 3, 3.45, -0.5, 2.72, 0, 0.3, ORANGE], ['W', 7.15, GW, -0.5, 2.72, 0, 0.3, ORANGE], ['W', 0, 0.45, -0.5, 2.72, 0, 0.3, 0xb7b1a5], ['W', 5.3, 6.9, 0, 0.95, 0.07, 0.14, SUN]],
  rails: all(gOpen, 'rails'), cloths: [['W', 0.4, 7, G4 + 2 * F4 - 0.25, 1.4, 1.1, 0xd2cfc6, 0.05]], sun: true,
  boards: [['W', 0.05, GW - 0.05, 2.9, 4.7, 0.77, 'getgo', 0.6], ['W', 3.6, 5.2, 0.3, 2.4, 0.1, 'shelf', 0.35]],
  pictures: { getgo: [560, 133, (g, w, h) => { ground(g, w, h, '#e8c81f'), face(g, w * 0.36, h * 0.5, 25, '#e9b26b', '#8a4a2a'), (g.fillStyle = '#c42a26'), g.save(), g.translate(w * 0.59, h * 0.5), g.rotate(-0.04), g.fillRect(-82, -31, 164, 62), says(g, 'Get&Go', 0, 2, 150, 'round', 44, '#fdf8ec'), g.restore(), face(g, w * 0.83, h * 0.48, 25, '#3f93cf', '#2a6da8'); }], shelf: [160, 210, wares(5, ['#c8433b', '#e8c81f', '#3f7fb5', '#ece6da', '#5b9a55', '#e0803a'], '#4a3426')] },
  street: [['lamp', 'W', 2.9, 2.8], ['clear', 'W', 4.5, 1.2, 1.5, 'tree']], glows: [['W', 5, 1.5, 3.2, 2.6, 2.1, 2.2], ['W', 1.6, 1.5, 2.6, 2.2, 2, 0.8]],
};

// ---- the flats with the bakery
const G5 = 4.3, F5 = 2.95, fRing = [[20.1, -32.9, 2], [23.8, -21.3, 0], [4.4, -15.1, 1], [0.3, -26.7, 0]], FW = far(fRing, 2), DEEPRED = 0x702a25;
const fOpen = [rows('W', to(6), G5, F5, [[0.9, 2], [3.4, 5.2], [7.4, 8.6], [9.8, 11.6]], [[0.4, 5.9, 1.3, 'bars', 0xb9b1a3, 0xc6c4bd], [6.8, 12, 1.3, 'bars', 0xb9b1a3, 0xc6c4bd]], { seed: 51 })];
const bakery = {
  name: 'stratou-bizaniou bakery', at: AT, seed: 3041, levels: 7, gf: G5, fh: F5, back: 0, first: 9, paint: 0xb3aa9b, worn: 0.4, ring: fRing, frames: { W: { wall: 2 } }, storeys: bare(fRing, 2), plain: [['W', 0, null, -0.8, G5, 0, 0x4f463f]],
  panes: [...all(fOpen, 'panes'), ['W', 0.6, 3.6, 0.1, 2.7, 0.06, BIG, SMALL, 2], ['W', 4.4, 6.6, 0.05, 2.9, 0.06, BIG, 0, 3], ['W', 7.3, 9.3, 0.9, 2.5, 0.06, BIG, BAKERY, 2], ['W', 9.5, 11.6, 0.05, 2.5, 0.06, BIG, BAKERY, 2]],
  boxes: [...all(fOpen, 'boxes'), ['W', 0, FW, 3.9, 4.3, 0, 1.2, 0x5d5148], ...[0, 3.8, 6.7].map((u) => ['W', u, u + 0.45, -0.6, 3.9, 0, 0.25, 0x6a5b50]), ['W', 0.6, 3.6, 2.8, 3.5, 0, 0.2, 0xd9d3c6], ['W', 7, FW, 2.5, 2.75, 0, 0.25, DEEPRED], ['W', 7, 7.3, -0.4, 2.5, 0, 0.25, DEEPRED], ['W', 11.65, FW, -0.4, 3.9, 0, 0.3, DEEPRED], ['W', 7.3, 9.3, -0.3, 0.9, 0, 0.12, DEEPRED], ...[4.4, 5.1, 5.85, 6.56].map((u) => ['W', u, u + 0.07, 0, 2.9, 0.06, 0.12, 0xdcd9d2]), ...[1, 2].map((y) => ['W', 4.4, 6.63, y, y + 0.06, 0.06, 0.12, 0xdcd9d2])],
  rails: all(fOpen, 'rails'), cloths: [['W', 7, 11.9, 3.75, 1.3, 0.75, 0x74262a, 0.2]], sun: true,
  boards: [['W', 1, 3.2, 2.88, 3.42, 0.22, 'femina', 0.3], ['W', 7, 11.9, 2.6, 2.95, 1.52, 'sam', 0.4], ['W', 7.35, 9.25, 0.95, 1.7, 0.1, 'bread', 0.4]],
  pictures: { femina: plate(220, 54, '#e4e0d6', [['Femina', 0.52, 'brush', 42, '#7a1f2a']]), sam: plate(480, 32, '#74262a', [['Ο ΦΟΥΡΝΟΣ ΤΟΥ ΣΑΜ', 0.55, 'plain', 27, '#f0e2cf']]), bread: [200, 80, wares(61, ['#c98f4a', '#a86a34', '#e0b878', '#8a5228'], '#4a2a20')] },
  glows: [['W', 8.4, 1.5, 3.2, 2.4, 2, 1.8], ['W', 10.6, 1.5, 3.2, 2.4, 2, 1.8], ['W', 2, 1.5, 3, 2.3, 2, 1]],
};

// ---- the cream flats on the corner, with the turquoise shop
const IVORY = 0xe3d8b8, G6 = 4.0, F6 = 2.95, tRing = [[21.5, -20.5, 2], [21.8, -17, 2], [28.1, -18, 0], [30, -10.2, 1], [7.5, -6.6, 1], [4.4, -15.1, 0]], TS = far(tRing, 3), TW = far(tRing, 4), tys = to(6).map((k) => G6 + F6 * k);
const tOpen = [rows('W', to(6), G6, F6, [[1.2, 2.4], [4, 5], [6.8, 8]], [], { seed: 61 }), rows('S', to(6), G6, F6, [[1.6, 2.7], [5, 6.8], [9, 10.1], [12.6, 14.4], [16.6, 17.7], [19.6, 21.2]], [], { seed: 63 })];
const tWrap = wrap([['W', 0.2], ['W'], ['S', 22.5]], [['W', 0.2, TW + 1.1], ['S', -1.1, 22.5]], tys, 1.2, 'bars', 0xddd3b6, 0xb9b6ac);
const cream = {
  name: 'stratou-bizaniou cream', at: AT, seed: 3042, levels: 7, gf: G6, fh: F6, back: 0, first: 9, paint: IVORY, worn: 0.25, ring: tRing, frames: { S: { wall: 3 }, W: { wall: 4 } }, storeys: bare(tRing, 3, 4), plain: [['W', 0, null, -0.8, G6, 0, 0x524a40], ['S', 0, null, -0.8, G6, 0, 0xd8cda6]],
  panes: [...all(tOpen, 'panes'), ['W', 0.5, 2.9, 0.5, 2.7, 0.06, BIG, SMALL, 2], ['W', 3.8, 5.6, 0.1, 2.6, 0.06, BIG, SMALL, 2], ['W', 6.5, 8.5, 0.15, 3, 0.06, BIG, CLOTHES, 2], ...[[0.9, 4.2], [5.2, 7.2]].map(([a, z]) => ['S', a, z, 0.15, 2.9, 0.06, BIG, CLOTHES, 2]), ['S', 8.4, 10.4, 0.6, 2.7, 0.06, BIG, SMALL, 2], ['S', 13.2, 14.6, 0.05, 2.5, 0.06, BIG, 0, 2], ['S', 16, 20, 0.6, 2.7, 0.06, BIG, SMALL, 3]],
  boxes: [
    ...all(tOpen, 'boxes'), ...tWrap.boxes, ['W', 0.3, 3.1, 2.8, 3.5, 0, 0.25, 0xb9a95a], ['W', 3.35, 3.75, -0.4, 3.6, 0, 0.3, 0x1f8a8a], ['W', 5.65, 6.05, -0.4, 3.6, 0, 0.3, 0x1f8a8a], ['W', 3.35, 6.05, 2.65, 3.6, 0, 0.32, 0x1f7f82], ...[[6.1, 6.45], [8.55, TW]].map(([a, z]) => ['W', a, z, -0.6, 3.7, 0, 0.2, 0xe2d79c]), ...[0, 4.3, 7.3, 10.6, 12.4, 15].map((u) => ['S', u, u + 0.8, -0.6, 3.7, 0, 0.2, 0xe2d79c]),
    ['W', 6, TW + 0.9, 3.55, 3.85, 0, 0.9, 0xb7a183], ['S', -0.9, 12, 3.55, 3.85, 0, 0.9, 0xb7a183],
  ],
  rails: tWrap.rails, sweeps: tWrap.sweeps, cloths: [['W', 6, 9, G6 + 2 * F6 - 0.25, 1.1, 0.5, 0xc9bda4, 0.05], ['S', 4, 9, G6 + 4 * F6 - 0.25, 1.1, 0.5, 0xc9bda4, 0.05]], sun: true,
  boards: [['W', 3.45, 5.95, 2.72, 3.52, 0.34, 'teal', 0.6], ['W', 0.4, 3, 2.86, 3.44, 0.27, 'yellow', 0.3], ['W', 4, 5.4, 2.28, 2.42, 0.1, 'strip', 0.8]],
  pictures: { teal: [280, 90, (g, w, h) => { ground(g, w, h, '#1f7f82'), says(g, 'ATMOLOGY', w / 2, h * 0.56, w * 0.92, 'round', 48, '#eef6f6'); }], yellow: [260, 58, (g, w, h) => { ground(g, w, h, '#b9a95a'), says(g, 'ΜΕΣΙΤΙΚΟ ΓΡΑΦΕΙΟ', w * 0.5, h * 0.3, w * 0.84, 'plain', 22, '#3a351c'), (g.fillStyle = '#d9a92c'), g.fillRect(w * 0.45, h * 0.52, 22, 20), (g.fillStyle = '#6a5c28'), g.fillRect(w * 0.12, h * 0.66, w * 0.28, 5), g.fillRect(w * 0.6, h * 0.66, w * 0.28, 5); }], strip: [140, 14, (g, w, h) => ground(g, w, h, '#e0463e')] },
  glows: [['W', 1.7, 1.5, 3, 2.3, 2, 1], ['W', 4.7, 1.5, 3, 2.3, 2, 1.7], ['W', 7.5, 1.5, 3, 2.3, 2, 1.3], ['S', 2.5, 1.5, 3, 2.3, 2, 1.1]],
};

// ---- the flats across Μπιζανίου, with the small shops under the plane trees
const G7 = 4.0, F7 = 2.95, hRing = [[30.6, 20.9, 2], [18, 24, 1], [10.8, 3.1, 1], [25.7, 0.5, 0], [28.9, 10.2, 2], [25.2, 11.2, 2], [26.3, 15.7, 2], [29, 15.1, 2]], HW = far(hRing, 1), HN = far(hRing, 2), hys = to(6).map((k) => G7 + F7 * k);
const hOpen = [rows('W', to(6), G7, F7, [[1.2, 2.4], [4.4, 6.2], [8, 9.2], [11.6, 13.4], [15.6, 16.8], [19, 20.8]], [], { seed: 71 }), rows('N', to(6), G7, F7, [[1.6, 2.8], [5, 6.8], [9.4, 10.6], [12.6, 14]], [], { seed: 73 })];
const hWrap = wrap([['N', 1], ['N'], ['W', 14.2]], [['N', 1, HN + 1.15], ['W', -1.15, 14.2]], hys, 1.25, 'bars', 0xd6cbb2, 0x8b867c);
const shade = {
  name: 'stratou-bizaniou shade', at: AT, seed: 20393, levels: 7, gf: G7, fh: F7, back: 0, first: 9, paint: 0xd3c39c, worn: 0.3, ring: hRing, frames: { W: { wall: 1 }, N: { wall: 2 } }, storeys: bare(hRing, 1, 2), plain: [['W', 0, null, -0.8, G7, 0, 0x4b443c], ['N', 0, null, -0.8, G7, 0, 0x4b443c]],
  panes: [
    ...all(hOpen, 'panes'), ['W', 4.7, 7.2, 0.05, 2.7, 0.06, BIG, SMALL, 2], ['W', 8.1, 10.4, 0.05, 2.7, 0.06, BIG, SMALL, 2], ['W', 11.2, 13, 0.05, 2.5, 0.06, BIG, 0, 2], ['W', 13.6, 15.9, 0.05, 2.7, 0.06, BIG, SMALL, 2], ['W', 16.5, 18.6, 0.05, 2.7, 0.06, BIG, SMALL, 2], ['W', 19.2, 21.6, 0.05, 2.7, 0.06, BIG, SMALL, 2],
    ['N', 1, 3.6, 0.5, 2.7, 0.06, BIG, SMALL, 2], ['N', 4.6, 7.4, 0.2, 2.7, 0.06, BIG, SMALL, 2], ['N', 8.4, 10.8, 0.2, 2.7, 0.06, BIG, SMALL, 2],
  ],
  boxes: [
    ...all(hOpen, 'boxes'), ...hWrap.boxes, ...[0, 3.9, 7.45, 10.5, 13.1, 16, 18.7, 21.6].map((u) => ['W', u, u + 0.5, -0.6, G7 - 0.2, 0, 0.22, u > 13 ? 0xc9c4b9 : 0x4a3f38]), ...[0, 3.8, 7.6, 11.2, 14.5].map((u) => ['N', u, u + 0.6, -0.6, G7 - 0.2, 0, 0.22, 0x6b5a48]), ['W', 4.5, 7.4, 2.8, 3.65, 0, 0.3, 0xdedcd5], ['W', 8, 10.5, 2.8, 3.65, 0, 0.3, 0x7fc0a4], ['W', 13.5, 21.7, 2.8, 3.6, 0, 0.3, 0x2f2d2c],
    ['W', 14.4, 14.7, G7, G7 + 6 * F7, 0, 1.2, 0xe0ddd4], ...to(6).flatMap((k) => [['W', 14.7, HW - 0.1, G7 + F7 * k - 0.2, G7 + F7 * k, 0, 1.2, 0xe0ddd4]]),
  ],
  rails: [...hWrap.rails, ...to(6).map((k) => ['W', 14.7, HW - 0.1, G7 + F7 * k, 0.95, 1.16, 'bars', 0xb9bab6])], sweeps: hWrap.sweeps,
  cloths: [['W', 14.9, 21.8, G7 + F7 - 0.3, 1.2, 0.8, 0xc9c8c2, 0.05], ['W', 15, 18, 2.8, 0.9, 0.4, 0x8a2f2a, 0.2], ['W', 14.9, 21.8, G7 + 2 * F7 - 0.3, 1.2, 0.6, 0xb0563f, 0.05]], sun: true,
  boards: [['W', 0.55, 3.85, 0, 3.0, 0.05, 'shut'], ['W', 0.55, 3.85, 3, 3.75, 0.05, 'black'], ['W', 4.55, 7.35, 2.84, 3.6, 0.32, 'hcn', 0.6], ['W', 4.8, 7.1, 1.5, 2.6, 0.09, 'neon', 0.5], ['W', 8.05, 10.45, 2.84, 3.6, 0.32, 'mint', 0.4], ['W', 8.15, 10.35, 0.2, 1.3, 0.09, 'mint2', 0.2], ['W', 16.6, 18.6, 2.86, 3.54, 0.32, 'red', 0.3], ['W', 18.9, 21.6, 2.86, 3.54, 0.32, 'pale', 0.2]],
  pictures: {
    shut: [330, 300, shutter(7, ['#d9d7d0', '#c9c7c0', '#dedcd5', '#cfccc4'], '#8b8781')], black: [330, 75, (g, w, h) => ground(g, w, h, '#1f1e20')], hcn: [300, 82, (g, w, h) => { ground(g, w, h, '#dedcd5'), says(g, 'HCN', w / 2, h * 0.56, w * 0.8, 'wide', 62, '#26282c'); }], neon: [230, 110, (g, w, h) => { const f = g.createLinearGradient(0, 0, w, h); f.addColorStop(0, '#0f1c4a'), f.addColorStop(1, '#2a56c8'), (g.fillStyle = f), g.fillRect(0, 0, w, h), (g.strokeStyle = '#b9d0ff'), (g.lineWidth = 4), g.beginPath(); for (let k = 0; k < 4; k++) g.moveTo(10 + 55 * k, 8), g.quadraticCurveTo(38 + 55 * k, 70, 65 + 55 * k, 8); g.stroke(); }],
    mint: [250, 82, (g, w, h) => { ground(g, w, h, '#7fc0a4'), (g.fillStyle = '#eaf5ef'), g.beginPath(), g.arc(h * 0.5, h * 0.5, 20, 0, 7), g.fill(), says(g, 'Advice4you', w * 0.64, h * 0.55, w * 0.6, 'round', 32, '#f2faf6'); }], mint2: [230, 110, (g, w, h) => { ground(g, w, h, '#3f9c86'), (g.fillStyle = 'rgba(235,245,240,.75)'), g.fillRect(16, 24, w * 0.5, 9), g.fillRect(16, 46, w * 0.7, 6), g.fillRect(16, 62, w * 0.6, 6); }],
    red: [210, 70, (g, w, h) => { ground(g, w, h, '#7d2422'), (g.fillStyle = '#e4c9b9'), g.fillRect(w * 0.12, h * 0.36, w * 0.74, 8), g.fillRect(w * 0.12, h * 0.6, w * 0.5, 6); }], pale: [270, 68, (g, w, h) => { ground(g, w, h, '#c9c6bc'), (g.fillStyle = '#55524c'); for (const [y, l] of [[0.2, 0.6], [0.44, 0.76], [0.68, 0.5]]) g.fillRect(w * 0.1, h * y, w * l, 7); }],
  },
  street: [['clear', 'W', 4.7, 1.5, 1.5, 'tree'], ['mulberry', 'W', 11.9, 2.4, 1.3]], glows: [['W', 6, 1.6, 3, 2.3, 2, 1.7], ['W', 9.2, 1.5, 3, 2.3, 2, 1.2], ['W', 14.8, 1.5, 3, 2.3, 2, 1.1], ['W', 17.6, 1.5, 3, 2.3, 2, 1.1], ['W', 20.4, 1.5, 3, 2.3, 2, 1.3]],
};

export const PORTRAITS = { '26_32': { 20388: vasilopoulos, 22729: masoutis, 22728: white, 3039: getgo, 3041: bakery, 3042: cream, 20393: shade } };
