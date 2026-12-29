// Λεωφόρος Στρατού and Ευζώνων: the bakery, the green shop and the long white wing of the French institute, measured on panoramas of 5 May 2026 (mapillary 1689021055747361, 2165902567544671, 1673949970395822, 2163382421126017, 843423124858328)
// and of Sunday 9 August 2026 (2320044825470753, 1721017252504537, 1684175922651580, 1777428163477277, 1040320762038373, 1384253130533356): what has its shutter down there is shown as on a working day.
import { BIG, BAKERY, CAFE, MARKET, OFFICE, SMALL, entrance, ground, plate, says } from './draw.js';

const AT = [1403, 1277], up = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat();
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

// ---- the bakery under the flats of pale green
const JADE = 0xc6d3c8, PALE = 0xdfe6df, G1 = 4.0, F1 = 2.95, bRing = [[25.1, 18.6, 2], [24.6, 18.8, 2], [25, 20, 2], [16.4, 23.2, 1], [10.1, 4.4, 1], [10.5, 3.1, 1], [11.4, 1.9, 1], [19.8, 0.5, 0]], BW = far(bRing, 3), BN = far(bRing, 6), bys = to(7).map((k) => G1 + F1 * k), TILE = 0xb9a48f, C1 = far(bRing, 4), C2 = far(bRing, 5);
const bOpen = [rows('W', to(7), G1, F1, [[1.4, 2.6], [4.8, 6], [9.2, 10.4], [12, 13.8], [16.4, 18]], [], { seed: 11 }), rows('N', to(7), G1, F1, [[1.6, 2.8], [5.2, 6.8]], [], { seed: 13 })];
const bWrap = wrap([['N', 0.1], ['N'], ['C'], ['D'], ['W', 19.5]], [['N', 0.1, BN + 0.42], ['C', -0.42, C1 + 0.4], ['D', -0.3, C2 + 0.42], ['W', -0.4, 19.5]], bys, 1.35, 'bars', PALE, 0xb4c8bf);
const ribs = (g, w, h) => { ground(g, w, h, '#cfc6b4'), (g.fillStyle = '#b3a994'); for (let x = 0; x < w; x += 9) g.fillRect(x, 0, 3, h); };
const bakery = {
  name: 'stratou-evzonon bakery', at: AT, seed: 28343, levels: 8, gf: G1, fh: F1, back: 0, first: 9, paint: JADE, worn: 0.15, ring: bRing, frames: { W: { wall: 3 }, D: { wall: 4 }, C: { wall: 5 }, N: { wall: 6 } }, storeys: bare(bRing, 3, 4, 5, 6), plain: ['W', 'D', 'C', 'N'].map((f) => [f, 0, null, -0.8, G1, 0, f === 'W' ? 0x5d554c : TILE]),
  panes: [
    ...all(bOpen, 'panes'), ['W', 0.6, 3.8, 0.7, 2.7, 0.06, BIG, BAKERY, 3], ['W', 4.7, 6.2, 0.7, 2.7, 0.06, BIG, BAKERY, 1], ['W', 6.9, 8.4, 0.05, 2.7, 0.06, BIG, BAKERY, 2], ['W', 9.2, 10.4, 1, 2.6, 0.06, BIG, SMALL, 1], ['W', 11.2, 12.7, 0.05, 2.4, 0.06, BIG, 0, 2], ['W', 13.6, 14.8, 0.1, 2.4, 0.1, BIG, SMALL, 1], ['W', 15.6, 17.4, 0.05, 2.8, 0.06, BIG, SMALL, 2], ['W', 17.9, 19.3, 0.05, 2.8, 0.06, BIG, SMALL, 1],
    ['C', 0.2, C2 - 0.15, 0.5, 2.6, 0.06, BIG, BAKERY, 1], ['D', 0.15, C1 - 0.2, 0.5, 2.6, 0.06, BIG, BAKERY, 1], ['N', 0.4, 2.3, 0.5, 2.6, 0.06, BIG, BAKERY, 2], ['N', 2.9, 4.4, 0.5, 2.6, 0.06, BIG, BAKERY, 1], ['N', 4.9, 7.4, 0.05, 2.6, 0.06, BIG, BAKERY, 3],
  ],
  boxes: [
    ...all(bOpen, 'boxes'), ...bWrap.boxes, ['W', 0, 8.9, 2.85, 3.6, 0, 0.3, 0xcfc4b0], ['N', 0, BN, 2.75, 3.75, 0, 0.3, 0xcfc6b4], ['C', -0.1, C2 + 0.1, 2.8, 3.7, 0, 0.3, 0xcfc6b4], ['D', -0.1, C1 + 0.1, 2.8, 3.7, 0, 0.3, 0xcfc6b4], ...[0, 3.95, 6.35, 8.5].map((u) => ['W', u, u + 0.5, -0.6, 2.85, 0, 0.18, TILE]),
    ['W', 10.6, 11.1, -0.6, G1 - 0.3, 0, 0.2, 0xb7b1a3], ['W', 12.85, 13.2, -0.5, 3.3, 0, 0.3, 0xe5c21f], ['W', 14.95, 15.4, -0.5, 3.3, 0, 0.3, 0xe5c21f], ['W', 12.85, 15.4, 2.4, 3.3, 0, 0.3, 0xe5c21f], ['W', 15.45, BW, 2.9, 3.4, 0, 0.35, 0x232326], ['W', 17.45, 17.85, -0.5, 2.9, 0, 0.2, 0x55585b],
  ],
  rails: bWrap.rails, sweeps: bWrap.sweeps, hedges: [],
  cloths: [['W', 0.2, 8.8, 3.95, 0.7, 0.2, 0xd6d3c8, 0.05], ['W', 12.8, 15.4, 3.75, 0.9, 0.35, 0xd9922e, 0.3], ['W', 8.6, 14, G1 + F1 - 0.3, 1.3, 0.8, 0xb98a7a, 0.05], ['W', 14.2, 19.4, G1 + F1 - 0.3, 1.3, 0.8, 0xb98a7a, 0.05], ['W', 0.2, 4.4, G1 + F1 - 0.3, 1.2, 0.5, 0x23553c, 0.05], ['W', 0.2, 4.4, G1 + 2 * F1 - 0.3, 1.2, 0.5, 0x23553c, 0.05], ['N', 2, 7.8, G1 + F1 - 0.3, 1.2, 0.5, 0x23553c, 0.05]], sun: true,
  boards: [['W', 1.4, 8.2, 2.9, 3.55, 0.32, 'masouga', 0.35], ['N', 0.05, BN - 0.05, 2.78, 3.72, 0.32, 'arto', 0.4], ['W', 13.75, 14.65, 2.5, 3.25, 0.32, 'disc', 0.4], ['W', 0.7, 3.7, 0.75, 1.5, 0.09, 'bread', 0.4], ['W', 15.6, 19.6, 2.95, 3.36, 0.37, 'black', 0.2]],
  pictures: {
    masouga: [640, 60, (g, w, h) => { ground(g, w, h, '#cfccc4'), says(g, 'Αρτοποιία', w * 0.4, h * 0.2, w * 0.5, 'round', 34, '#d9922e'), says(g, 'ΜΑΣΟΥΓΚΑ', w * 0.62, h * 0.68, w * 0.62, 'didot', 36, '#6a1f22', 900); }], arto: [680, 76, (g, w, h) => { ribs(g, w, h), says(g, 'ΑΡΤΟΠΟΙΙΑ', w * 0.5, h * 0.36, w * 0.9, 'didot', 50, '#c23a2e', 900), says(g, 'ΜΑΣΟΥΓΚΑ', w * 0.42, h * 0.82, w * 0.42, 'plain', 21, '#2e2b2a'); }],
    disc: [90, 75, (g, w, h) => { ground(g, w, h, '#e5c21f'), (g.fillStyle = '#d2473a'), g.beginPath(), g.arc(w / 2, h / 2, 33, 0, 7), g.fill(), says(g, 'pepin', w / 2, h * 0.5, 54, 'round', 22, '#fbeedd'); }], bread: [300, 75, wares(5, ['#c98f4a', '#a86a34', '#e0b878', '#8a5228'], '#4a2a20')], black: [400, 41, (g, w, h) => { ground(g, w, h, '#232326'), (g.fillStyle = '#b9b7b0'), g.fillRect(w * 0.1, h * 0.4, w * 0.24, 7), g.fillRect(w * 0.6, h * 0.4, w * 0.26, 7); }],
  },
  street: [['clear', 'W', 3.7, 1.2, 1.5, 'tree'], ['lamp', 'W', 6, 2.6], ['mulberry', 'W', 10, 3, 1]], glows: [['W', 2.4, 1.5, 3.2, 2.5, 2, 1.9], ['W', 6.6, 1.5, 3.2, 2.5, 2, 1.9], ['N', 5, 1.5, 3, 2.5, 2, 1.7], ['W', 14.2, 1.5, 3, 2.2, 2, 1.3], ['W', 17.4, 1.5, 3, 2.3, 2, 1.1]],
};

// ---- the cream flats with red edges, and the green shop on the corner
const MILK = 0xe2dac4, RUST = 0x865248, LIMEG = 0x6fb52c, G2 = 4.1, F2 = 2.95, gRing = [[13.6, -32, 2], [20.8, -9.6, 1], [7, -5.2, 1], [-0.2, -27.5, 0]], GS = far(gRing, 1), GW = far(gRing, 2);
const gOpen = [rows('W', to(6), G2, F2, [[1.2, 2.4], [4.4, 5.6], [8.2, 9.2], [11, 12.2], [14.4, 15.4], [18, 19.2], [21, 22]], [[0.4, 9.6, 1.2, 'bars', RUST, 0xd9d6cc], [10.2, 22.4, 1.25, 'bars', RUST, 0xd9d6cc]], { seed: 21, slab: 0.28 }), rows('S', to(6), G2, F2, [[4.4, 5.6], [7.6, 9.4], [11.6, 12.8]], [[3.4, 14, 1.2, 'bars', RUST, 0xd9d6cc]], { seed: 23, slab: 0.28 })];
const sweets = (g, w, h) => { const r = die(8); ground(g, w, h, '#d9cdb4'); for (let y = 0; y < 3; y++) for (let x = 0; x < 9; x++) { const cx = w * (0.06 + 0.11 * x), cy = h * (0.2 + 0.3 * y); (g.fillStyle = ['#c9563f', '#e0a24a', '#7a4a30', '#efe3c8', '#d98a9a', '#8fae52'][Math.floor(6 * r())]), g.beginPath(), g.arc(cx, cy, 17, 0, 7), g.fill(), (g.fillStyle = 'rgba(255,255,255,.35)'), g.beginPath(), g.arc(cx - 5, cy - 5, 6, 0, 7), g.fill(); } };
const green = {
  name: 'stratou-evzonon green', at: AT, seed: 11116, levels: 7, gf: G2, fh: F2, back: 0, first: 9, paint: MILK, worn: 0.2, ring: gRing, frames: { S: { wall: 1 }, W: { wall: 2 } }, storeys: bare(gRing, 1, 2), plain: [['W', 0, null, -0.8, G2, 0, 0x4f4943], ['S', 0, null, -0.8, G2, 0, MILK]],
  panes: [
    ...all(gOpen, 'panes'), ['W', 0.6, 3.6, 0.3, 2.7, 0.06, BIG, SMALL, 2], ['W', 4.4, 6.4, 0.3, 2.7, 0.06, BIG, SMALL, 2], ['W', 7.3, 9.8, 0.6, 2.5, 0.06, BIG, SMALL, 2], ['W', 10.9, 12.6, 0.05, 2.6, 0.06, BIG, 0, 3], ['W', 13.6, 15.8, 0.3, 2.7, 0.06, BIG, SMALL, 2], ['W', 16.6, 19, 0.2, 2.7, 0.06, BIG, SMALL, 2], ['W', 19.9, 21.6, 0.3, 2.6, 0.06, BIG, MARKET, 2], ['W', 21.7, 23, 0.05, 2.6, 0.06, BIG, MARKET, 1], ['S', 8.4, 10, 0.05, 2.5, 0.06, BIG, 0, 2], ['S', 11, 13.4, 0.8, 2.6, 0.06, BIG, SMALL, 2],
  ],
  boxes: [
    ...all(gOpen, 'boxes'), ['W', 0, GW + 1.2, 3.8, G2, 0, 1.15, 0x7a6b5c], ['S', -1.15, 14, 3.8, G2, 0, 1.15, 0x7a6b5c], ...[0, 3.8].map((u) => ['W', u, u + 0.45, -0.6, 3.8, 0, 0.2, 0x3f6f6a]), ['W', 6.7, 7.2, -0.5, 3.4, 0, 0.25, 0x2f72b5], ['W', 9.9, 10.4, -0.5, 3.4, 0, 0.25, 0x2f72b5], ['W', 6.7, 10.4, 2.6, 3.4, 0, 0.35, 0x24488c], ['W', 12.9, 13.4, -0.6, 3.8, 0, 0.2, 0xb7b1a3], ['W', 16, 16.5, -0.6, 3.8, 0, 0.2, 0xb7b1a3], ['W', 10.5, 10.85, -0.6, 3.8, 0, 0.2, 0xd6cfc0], ...[11.4, 12.05].map((u) => ['W', u, u + 0.08, 0, 2.6, 0.06, 0.14, 0xe4e1d8]),
    ['W', 16.5, 19.4, 2.8, 3.6, 0, 0.4, 0x212024], ['W', 19.4, 19.85, -0.5, 3.8, 0, 0.2, 0x8fae2c], ['W', 23, GW + 0.12, -0.5, 3.8, 0, 0.12, LIMEG], ['W', 19.85, 23, 2.75, 3.8, 0, 0.2, 0x3f8a2a], ['S', -0.12, 6.4, -0.5, 3.8, 0, 0.12, 0x5da02a], ['S', 4.6, 6.4, 2.9, 3.6, 0.12, 0.7, 0xd6d4cc],
  ],
  rails: all(gOpen, 'rails'), cloths: [['W', 19.6, GW + 0.6, 3.78, 1.7, 0.6, 0x79b83a, 0.25], ['W', 11, 21, G2 + F2 - 0.35, 1.1, 0.8, 0xc9c4b2, 0.05], ['S', 4, 11, G2 + 2 * F2 - 0.35, 1.1, 0.6, 0xc9c4b2, 0.05], ['W', 0.6, 3.8, 3.7, 1.1, 0.4, 0x8a8377, 0.2]], sun: true,
  boards: [['W', 6.72, 10.38, 2.62, 3.72, 0.37, 'blue', 0.5], ['W', 4.4, 6.5, 2.75, 3.28, 0.12, 'estate', 0.2], ['W', 16.55, 19.35, 2.85, 3.55, 0.42, 'dark', 0.3], ['W', 20.4, 22.8, 2.95, 3.6, 0.22, 'leaf', 0.4], ['W', 20, 22.9, 2.5, 2.74, 0.24, 'red', 0.8], ['S', 0.6, 4.3, 0.95, 2.45, 0.14, 'sweets', 0.15], ['W', 19.95, 21.55, 0.35, 2.55, 0.09, 'toys', 0.35]],
  pictures: { blue: [330, 66, (g, w, h) => { ground(g, w, h, '#d9d4c8'), (g.fillStyle = '#24488c'), g.fillRect(0, h * 0.8, w, h), says(g, 'Coffee', w * 0.36, h * 0.44, w * 0.36, 'round', 44, '#1f4f9c'), says(g, 'brands', w * 0.72, h * 0.44, w * 0.38, 'round', 44, '#2f86dc'); }], estate: plate(230, 58, '#d2ccbf', [['ΜΕΣΙΤΙΚΟ ΓΡΑΦΕΙΟ', 0.5, 'didot', 24, '#33302c']]), dark: [280, 70, (g, w, h) => { ground(g, w, h, '#212024'), says(g, 'ΠΙΤΣΑ ★ ΣΑΝΤΟΥΙΤΣ', w / 2, h * 0.62, w * 0.88, 'plain', 25, '#e6e3da'); }], leaf: [240, 65, (g, w, h) => { ground(g, w, h, '#4b9a2c'), says(g, '24 ΩΡΕΣ', w / 2, h * 0.55, w * 0.86, 'plain', 44, '#1f3a16'); }], red: [290, 24, (g, w, h) => { ground(g, w, h, '#2a0f0e'), says(g, 'PRIME MARKET', w / 2, h * 0.56, w * 0.9, 'plain', 20, '#ff4a38'); }], sweets: [370, 150, sweets], toys: [160, 220, wares(33, ['#e0402f', '#f0c23c', '#3f7fb5', '#ece6da', '#5b9a55', '#c86a9a'])] },
  street: [['clear', 'W', 7.7, 1.5, 1.5, 'tree'], ['lamp', 'W', 21, 2.6], ['mulberry', 'W', 15, 3, 1.1]], glows: [['W', 21.4, 1.5, 3.2, 2.5, 2, 2], ['W', 8.6, 1.5, 3, 2.3, 2, 1.1], ['W', 17.8, 1.5, 3, 2.3, 2, 1], ['W', 2.2, 1.5, 3, 2.3, 2, 0.9]],
};

// ---- the yellow flats next to it
const EGG = 0xd9bd78, G3 = 4.1, yRing = [[-0.2, -27.5, 1], [-3.9, -38.9, 2], [20, -46.6, 2], [25.1, -30.8, 2], [18.7, -28.8, 2], [17.3, -33.2, 0]], YW = far(yRing, 0);
const yOpen = [rows('W', to(7), G3, F2, [[1, 2.8], [5, 6.4], [8.6, 10.4]], [[0.3, 11.4, 1.35, 'bars', 0xb9a98a, 0x7d7566]], { seed: 31 })];
const yellow = {
  name: 'stratou-evzonon yellow', at: AT, seed: 11117, levels: 8, gf: G3, fh: F2, back: 0, first: 9, paint: EGG, worn: 0.25, ring: yRing, frames: { W: { wall: 0 } }, storeys: bare(yRing, 0), plain: [['W', 0, null, -0.8, G3, 0, 0x4a4540]],
  panes: [...all(yOpen, 'panes'), ['W', 0.6, 3.4, 0.2, 2.7, 0.06, BIG, SMALL, 2], ['W', 4.4, 7, 0.1, 2.7, 0.06, BIG, CAFE, 2], ['W', 8, 11.3, 0.4, 2.7, 0.06, BIG, SMALL, 3]],
  boxes: [...all(yOpen, 'boxes'), ...[0, 3.6, 7.2, 11.5].map((u) => ['W', u, u + 0.45, -0.6, 3.8, 0, 0.2, 0xb7b1a3]), ['W', 0, YW, 3.7, 3.9, 0, 1.2, 0x8a7f6c], ['W', 7.7, 11.5, 2.8, 3.5, 0, 0.25, 0x2f6f78], ['W', 0.5, 3.5, 2.8, 3.4, 0, 0.2, 0xc9c5ba]],
  rails: all(yOpen, 'rails'), cloths: [['W', 0.4, 4.4, 3.65, 1.2, 0.8, 0x9a2f2c, 0.2], ['W', 4.6, 7.2, 3.6, 1, 0.4, 0xc2bba8, 0.2], ['W', 0.6, 6, G3 + F2 - 0.3, 1.2, 0.6, 0xd2cdbd, 0.05]], sun: true, boards: [], pictures: {}, street: [['mulberry', 'W', 9, 3, 1.1]], glows: [['W', 5.7, 1.5, 3, 2.3, 2, 1.3], ['W', 2, 1.5, 3, 2.3, 2, 1], ['W', 9.6, 1.5, 3, 2.3, 2, 1]],
};

// ---- the brown flats across, with the red band over the corner shop
const TAN = 0xb39a78, SLAB = 0xcfc5b0, REDB = 0xa02a2c, G4 = 4.1, tRing = [[-6.1, 28.6, 2], [-15.4, 23.8, 2], [-18.4, 8.4, 1], [-6.9, 6.3, 1], [-1.2, 27.2, 0]], TN = far(tRing, 2), TE = far(tRing, 3);
const tOpen = [rows('E', to(6), G4, F2, [[1.2, 3], [4.8, 6], [8, 9.8], [11.6, 12.8], [14.6, 16.2]], [[0.3, 6.8, 1.2, 'bars', SLAB, 0x9b927f], [7.2, 17, 1.45, 'bars', SLAB, 0x9b927f]], { seed: 41 }), rows('E', to(6), G4, F2, [[18.7, 20, 0.95]], [], { seed: 42, shut: 0xe6e3da }), rows('N', to(6), G4, F2, [[1.6, 2.8], [5, 6.8], [8.8, 10]], [[0.8, 11, 1.2, 'bars', SLAB, 0x4a453d]], { seed: 43 })];
const tan = {
  name: 'stratou-evzonon tan', at: AT, seed: 10287, levels: 7, gf: G4, fh: F2, back: 0, first: 9, paint: 0xc9b797, worn: 0.25, ring: tRing, frames: { N: { wall: 2 }, E: { wall: 3 } }, storeys: bare(tRing, 2, 3), plain: [['E', 0, null, -0.8, G4, 0, 0x4a433c], ['N', 0, null, -0.8, G4, 0, 0x5a5047]],
  panes: [...all(tOpen, 'panes'), ...[[0.6, 3.6], [4.4, 7], [7.8, 10.4], [11.2, 13.8]].map(([a, z]) => ['E', a, z, 0.2, 2.8, 0.06, BIG, SMALL, 2]), ['E', 15, 17.4, 0.1, 2.9, 0.06, BIG, OFFICE, 2], ['E', 18, 21, 0.1, 2.9, 0.06, BIG, OFFICE, 3], ...[[0.8, 3.4], [4, 6.6], [7.2, 9.4]].map(([a, z]) => ['N', a, z, 0.1, 2.9, 0.06, BIG, OFFICE, 2])],
  boxes: [
    ...all(tOpen, 'boxes'), ['E', 17.3, TE, G4, G4 + 6 * F2 + 0.3, 0, 0.1, TAN], ['E', 14.4, TE + 0.6, 3.1, 3.75, 0, 0.6, REDB], ['N', -0.6, 11.4, 3.1, 3.75, 0, 0.6, REDB], ['E', 14.4, TE + 0.9, 3.75, 4, 0, 0.95, SLAB], ['N', -0.9, 11.5, 3.75, 4, 0, 0.95, SLAB], ...[14.5, 17.45, TE - 0.5].map((u) => ['E', u, u + 0.5, -0.6, 3.1, 0, 0.3, 0x9b958a]), ...[0, 3.45, 6.65, 9.6].map((u) => ['N', u, u + 0.5, -0.6, 3.1, 0, 0.3, 0xcfcabd]), ...[15.6, 16.5].map((u) => ['E', u, u + 0.1, 0.1, 2.9, 0.06, 0.16, REDB]), ['E', 15, 17.4, 2.2, 2.32, 0.06, 0.16, REDB],
    ...[0, 3.7, 7.1, 10.5, 13.9].map((u) => ['E', u, u + 0.45, -0.6, 3.7, 0, 0.22, 0x8a7d68]), ['E', 7.6, 10.5, 2.9, 3.6, 0, 0.3, 0x5c6870], ['E', 0.5, 3.7, 2.9, 3.6, 0, 0.3, 0x8c6a4c], ['E', 11, 13.9, 2.9, 3.6, 0, 0.3, 0x45413c],
  ],
  rails: all(tOpen, 'rails'), cloths: [['E', 7.6, 16.8, G4 + F2 - 0.3, 1.4, 1, 0xdcd8cc, 0.05], ['E', 7.6, 16.8, G4 + 5 * F2 - 0.3, 1.4, 0.7, 0xdcd8cc, 0.05], ['E', 0.4, 6.6, G4 + 3 * F2 - 0.3, 1.1, 0.5, 0x5f8a74, 0.05], ['N', 2, 7, G4 + 2 * F2 - 0.3, 1.1, 0.8, 0xd2cdbd, 0.05]], sun: true,
  boards: [['E', 15, 21.4, 3.15, 3.7, 0.62, 'band', 0.5]], pictures: { band: [640, 55, (g, w, h) => { ground(g, w, h, '#a02a2c'), says(g, 'βιβλία', w * 0.24, h * 0.55, w * 0.2, 'didot', 32, '#efe0d8'), (g.fillStyle = '#efd9d2'), g.fillRect(w * 0.5, h * 0.44, w * 0.3, 6); }] },
  street: [['mulberry', 'E', 19, 3.2, 1], ['mulberry', 'E', 9, 3.2, 1.1], ['mulberry', 'E', 3, 3.2, 1.1]], glows: [['E', 16.2, 1.5, 3, 2.4, 2, 1.3], ['E', 19.4, 1.5, 3, 2.4, 2, 1.3], ['N', 3.6, 1.5, 3, 2.4, 2, 1.1], ['E', 9, 1.5, 3, 2.3, 2, 1]],
};

// ---- the long white wing of the French institute, behind its garden
const CHALK = 0xe9e5d9, G5 = 3.5, F5 = 3.4, iRing = [[-32.8, -1.2, 1], [-36.3, 2, 1], [-40.7, 3.9, 1], [-45.4, 4.3, 1], [-50.1, 3.3, 1], [-54.1, 0.8, 1], [-57.5, -3.2, 1], [-59.3, -8.1, 1], [-59.2, -13.2, 1], [-57.5, -18.1, 1], [-54.1, -22.1, 1], [-49.6, -24.7, 2], [-44.5, -25.6, 2], [-39.3, -24.7, 2], [-37.2, -23.9, 2], [-34.5, -24.9, 1], [-40.1, -40.3, 0], [-31.3, -43.5, 1], [-16, -2.3, 1], [-24.3, 0.7, 2], [-27, -6.5, 1], [-30.4, -5.3, 2]];
const DRUM = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], IE = far(iRing, 17), IS = far(iRing, 18), IW = far(iRing, 15);
const wing = {
  name: 'stratou-evzonon institute', at: AT, seed: 8534, levels: 3, gf: G5, fh: F5, back: 0, first: 9, paint: CHALK, worn: 0.12, style: 1, ring: iRing, frames: { E: { wall: 17 }, S: { wall: 18 }, B: { wall: 15 }, ...Object.fromEntries(DRUM.map((i) => [`d${i}`, { wall: i }])) }, storeys: bare(iRing, ...DRUM, 15, 17, 18),
  plain: [['E', 0, null, -0.8, G5, 0, CHALK], ['S', 0, null, -0.8, G5, 0, CHALK], ['B', 0, null, -0.8, G5, 0, CHALK], ...DRUM.map((i) => [`d${i}`, 0, null, -0.8, G5, 0, CHALK])],
  panes: [
    // three ribbons of windows from end to end, the lowest one tall
    ...up(4, (k) => { const a = 0.6 + 10.75 * k; return [['E', a, a + 10.5, 9.0, 9.75, 0.06, BIG, OFFICE, 9, 2], ['E', a, a + 10.5, 6.0, 6.9, 0.06, BIG, OFFICE, 9, 1], ['E', a, a + 10.5, 0.7, 2.9, 0.06, BIG, OFFICE, 7]]; }), ...DRUM.flatMap((i) => [[`d${i}`, 0.3, far(iRing, i) - 0.3, 4.3, 6, 0.06, BIG, OFFICE, 3, 1], [`d${i}`, 0.3, far(iRing, i) - 0.3, 0.8, 2.6, 0.06, BIG, OFFICE, 3]]), ['B', 1, 15, 6, 6.9, 0.06, BIG, OFFICE, 9, 1], ['B', 1, 15, 9, 9.75, 0.06, BIG, OFFICE, 9, 2],
  ],
  boxes: [
    ...[9.75, 8.85, 6.9, 5.85, 2.9].map((y) => ['E', 0.4, IE - 0.4, y, y + 0.14, 0, 0.16, 0xd6d2c5]), ['E', -0.05, IE + 0.05, G5 + 2 * F5, G5 + 2 * F5 + 0.35, -0.3, 0.12, CHALK], ['S', -0.05, IS, G5 + 2 * F5, G5 + 2 * F5 + 0.35, -0.3, 0.12, CHALK], ...up(15, (k) => [['E', 0.5 + 3.02 * k, 0.72 + 3.02 * k, -0.6, 2.9, 0.05, 0.2, 0xf0ede3]]),
  ],
  boards: [], pictures: {}, glows: [['E', 10, 1.8, 4, 3, 2, 0.6], ['E', 30, 1.8, 4, 3, 2, 0.6]],
};

export const PORTRAITS = { '26_31': { 11117: yellow }, '26_32': { 28343: bakery, 11116: green, 10287: tan, 8534: wing } };
