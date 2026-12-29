// 25ης Μαρτίου και Δελφών, measured on panoramas of Saturday, 23 May 2026 (mapillary 1486749792301173, 35816303518018028, 1524814392442774, 1617899549823169, 4303996949913528, 866247776495870, 2247266022474787).
import { BIG, CAFE, OFFICE, SMALL, BAKERY, entrance, ground, says } from './draw.js';

const AT = [1581, 3516];
const up = (n, f) => Array.from({ length: n }, (_, k) => f(k)).flat();
const dice = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
/** The outline with some walls moved inwards: the map draws a house as far out as its pillars or its balconies. */
const inset = (ring, by) => {
  const n = ring.length, line = (i) => { const [a, b] = [ring[i], ring[(i + 1) % n]], l = Math.hypot(a[0] - b[0], a[1] - b[1]), r = [(a[0] - b[0]) / l, (a[1] - b[1]) / l], d = by[i] || 0; return [a[0] + r[1] * d, a[1] - r[0] * d, r[0], r[1]]; };
  return ring.map(([, , sort], i) => { const [x, z, a, b] = line((i + n - 1) % n), [p, q, c, d] = line(i), t = ((p - x) * d - (q - z) * c) / (a * d - b * c); return [x + a * t, z + b * t, sort]; });
};
const long = (ring, i) => { const [a, b] = [ring[i], ring[(i + 1) % ring.length]]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
/** Walls without windows of their own, for all fronts of the list. */
const bare = (ring, ...walls) => Object.fromEntries(walls.map((i) => [i, [[long(ring, i), 'blind']]]));
/** Windows or balcony doors, storey by storey, some with their shutters down. */
const homes = (f, us, y, fh, n, seed, { sill = 0.12, head = 2.3, shut = 0xc9c2b2, o = 0.04, from = 0 } = {}) => {
  const r = dice(seed), panes = [], boxes = [];
  for (let k = from; k < n; k++) for (const [a, z] of us) { const q = r(), b = y + fh * k; panes.push([f, a, z, b + sill, b + head, o, BIG, OFFICE, Math.max(1, Math.round((z - a) / 1.1)), k + 1]); if (q < 0.6) boxes.push([f, a, z, b + (q < 0.25 ? sill : head - (head - sill) * (0.25 + q / 2)), b + head, 0, o + 0.05, shut]); }
  return { panes, boxes };
};
/** A balcony along one front or round a corner: parts [front, from, to] from left to right. */
const deck = (parts, y, out, { col, par = 0.35, slab = 0.22, rail, high = 0.6, tint = 0xb9c4c4 }) => {
  const last = parts.length - 1, sweeps = [{ path: [[parts[0][0], parts[0][1]], ...parts.map(([f, , z]) => [f, z])], col, profile: [[0, y - slab], [out, y - slab], [out, y + par], [out - 0.12, y + par], [out - 0.12, y + 0.01], [0, y + 0.01]] }];
  const ends = [[...parts[0], 0], [...parts[last], 1]].map(([f, a, z, e]) => [f, e ? z - 0.1 : a, e ? z : a + 0.1, y, y + par, 0, out - 0.13, col]);
  return { sweeps, boxes: ends, rails: rail ? parts.map(([f, a, z], k) => [f, k ? a - out : a, k < last ? z + out : z, y + par, high, out - 0.06, rail, tint]) : [] };
};
const merge = (...all) => { const out = {}; for (const one of all) for (const [k, v] of Object.entries(one)) out[k] = [...(out[k] || []), ...v]; return out; };
/** Lines nobody can read: small print, or what somebody has sprayed. */
const scrawl = (g, seed, x, y, w, h, col, n = 6, fat = 3) => { const r = dice(seed); (g.strokeStyle = col), (g.lineWidth = fat), (g.lineCap = 'round'); for (let k = 0; k < n; k++) { const a = x + (w * (k + 0.2)) / n; g.beginPath(), g.moveTo(a, y + h * r()), g.quadraticCurveTo(a + (w / n) * r(), y + h * r(), a + (w / n) * 0.7, y + h * r()), g.stroke(); } };
const small = (g, x, y, w, col, high = 4) => { const r = dice(Math.round(x * 7 + y * 3 + w)); g.fillStyle = col; for (let a = x; a < x + w; ) { const l = Math.min(x + w - a, high * (1 + 2.5 * r())); g.fillRect(a, y, l, high), (a += l + high * 0.8); } };
const steel = (seed, inks) => (g, w, h) => { ground(g, w, h, '#8d9092'), (g.fillStyle = 'rgba(0,0,0,.22)'); for (let y = 0; y < h; y += 7) g.fillRect(0, y, w, 2); const r = dice(seed); inks.forEach((c, k) => { const y = h * (0.12 + (0.76 * k) / inks.length), t = (h * 0.7) / inks.length; g.lineJoin = 'round'; for (let j = 0; j < 5; j++) { const x = w * (0.05 + 0.18 * j), b = w * 0.17; g.beginPath(), g.moveTo(x, y + t * 0.3 * r()), g.lineTo(x + b, y + t * 0.3 * r()), g.lineTo(x + b * (0.6 + 0.3 * r()), y + t * 0.5), g.lineTo(x + b, y + t * (0.8 + 0.2 * r())), g.lineTo(x + b * 0.2, y + t), g.lineTo(x + b * 0.3, y + t * 0.5), g.closePath(), (g.fillStyle = c), g.fill(), (g.strokeStyle = '#26272a'), (g.lineWidth = 4), g.stroke(); } }); };

// ---- Μίλτος, two storeys of grey and glass at the corner. The map has a low house here
const GREY = 0x77766f, CEMENT = 0xb5ac9b, SAND = 0xcdb892, G = 5.7, H = 3;
const mRing = [[-14.3, 10.5, 1], [-5.3, 7.5, 1], [-2.4, 20.9, 0], [-11, 23.3, 2]], mN = long(mRing, 0), mE = long(mRing, 1);
const miltos = {
  name: 'martiou-delfon miltos', at: AT, seed: 23783, levels: 6, gf: G, fh: H, back: 0, first: 9, paint: SAND, worn: 0.25, ring: mRing, frames: { N: { wall: 0 }, E: { wall: 1 } }, storeys: bare(mRing, 0, 1),
  plain: [['N', 0, null, -0.8, G, 0, GREY], ['E', 0, null, -0.8, G, 0, GREY]],
  ...merge(
    homes('E', [[0.9, 2.6], [4, 5.8], [7.6, 10], [11, 12.8]], G, H, 5, 11, { shut: 0xe6e3da }), homes('N', [[1, 3], [4.6, 6], [7.2, 8.6]], G, H, 5, 17, { shut: 0xe6e3da }),
    ...up(5, (k) => [deck([['E', 0, mE], ['N', 0, mN]], G + H * k, 1.7, { col: CEMENT, par: 0.32, rail: 'bars', high: 0.6, tint: 0xe4e2dc })]),
    {
      panes: [['E', 0.5, 2.9, 3.55, 5.2, 0.06, BIG, OFFICE, 2, 1], ['E', 3.7, 7.6, 3.55, 5.2, 0.06, BIG, OFFICE, 2, 1], ['E', 8.4, 13, 3.55, 5.2, 0.06, BIG, OFFICE, 2, 1], ['N', 0.6, 4.4, 3.55, 5.2, 0.06, BIG, OFFICE, 2, 1], ['N', 5, 8.9, 3.55, 5.2, 0.06, BIG, OFFICE, 2, 1], ['E', 0.5, 2.9, 0.1, 2.5, 0.06, BIG, CAFE, 2], ['E', 3.7, 7.6, 0.1, 2.5, 0.06, BIG, CAFE, 3], ['E', 8.4, 13, 0.1, 2.5, 0.06, BIG, CAFE, 3], ['N', 0.6, 4.4, 0.1, 2.5, 0.06, BIG, CAFE, 3], ['N', 5, 8.9, 0.1, 2.5, 0.06, BIG, CAFE, 3]],
      boxes: [
        ...[[0, 0.45], [2.95, 3.6], [7.7, 8.3], [13.1, mE + 0.2]].map(([a, z]) => ['E', a, z, -0.8, G - 0.25, 0, 0.2, 0x6c6b65]), ...[[-0.2, 0.55], [4.45, 4.95], [8.95, mN]].map(([a, z]) => ['N', a, z, -0.8, G - 0.25, 0, 0.2, 0x6c6b65]), ['E', 0, mE, 2.55, 3.5, 0, 0.17, 0x7f7e77], ['N', 0, mN, 2.55, 3.5, 0, 0.17, 0x7f7e77],
        ['E', 5.6, 5.68, 0, 2.5, 0.06, 0.12, 0x2a2b2c], ['E', 10.6, 10.68, 0, 2.5, 0.06, 0.12, 0x2a2b2c], ['E', 4, 6.4, 0, 0.95, 0.1, 0.45, 0xe4e3de], ['E', 3.2, 3.8, G + H + 1.4, G + H + 1.95, 0, 0.35, 0xe2e1db], ['E', 0, mE, G + H * 5 + 1.9, G + H * 5 + 2.05, -3, 1.5, 0x55524c], ...[0.2, 6.8, mE - 0.3].map((u) => ['E', u, u + 0.1, G + H * 5, G + H * 5 + 1.95, 1.3, 1.4, 0x8a8880]),
        ['E', 0.2, 0.6, G, G + 2.7, 0, 0.12, 0x8f9c5f],
      ],
    }),
  cloths: [['E', 0.1, 3.8, 3.35, 2.3, 0.75, 0xd6d2c8], ['E', 6, 11.5, G + H * 4 - 0.35, 1.7, 0.6, 0xc9c0ac], ['N', 1, 8, G + H * 3 - 0.35, 1.6, 0.6, 0xc9c0ac], ['E', 1, 6, G + H * 5 - 0.35, 1.7, 0.6, 0xe0dccf]],
  boards: [['E', 9, 12.8, 2.6, 3.55, 0.3, 'miltos', 0.5], ['E', 3.9, 7.5, 2.75, 3.3, 0.19, 'snack', 0.35], ['E', 11, 12.7, 0.75, 2.05, 0.1, 'fifty', 0.35], ['N', 0.9, 2.6, 0.75, 2.05, 0.1, 'fifty', 0.35], ['E', 4.6, 6.4, 1, 2.35, 0.13, 'ring', 0.4]],
  pictures: {
    miltos: [400, 100, (g, w, h) => { ground(g, w, h, '#a5a6a5'), (g.fillStyle = '#b6b7b5'), g.fillRect(6, 6, w - 12, h - 12), says(g, 'ΜΙΛΤΟΣ', w / 2, h * 0.52, 220, 'didot', 42, '#f4f4f1'), (g.strokeStyle = '#f0f0ed'), (g.lineWidth = 2.5); for (const [y, s] of [[18, 1], [82, -1]]) g.beginPath(), g.moveTo(w / 2 - 60, y), g.bezierCurveTo(w / 2 - 30, y - 10 * s, w / 2 - 18, y + 12 * s, w / 2, y), g.bezierCurveTo(w / 2 + 18, y + 12 * s, w / 2 + 30, y - 10 * s, w / 2 + 60, y), g.stroke(); }],
    snack: [380, 58, (g, w, h) => { ground(g, w, h, '#7f7e77'), says(g, 'COFFEE   SNACK', w / 2, h * 0.52, 320, 'tech', 32, '#e6e5df'); }],
    fifty: [150, 115, (g, w, h) => { ground(g, w, h, '#3b4042'), says(g, '50', w / 2, h * 0.52, 130, 'thin', 92, '#e9ecec'); }],
    ring: [150, 112, (g, w, h) => { ground(g, w, h, '#4a463e'), (g.strokeStyle = '#eceae2'), (g.lineWidth = 4), g.beginPath(), g.arc(w / 2, h / 2, 46, 0, 7), g.stroke(), scrawl(g, 9, 26, 42, 98, 26, '#eceae2', 7, 3); }],
  },
  street: [['clear', 'E', 5, 4, 5, 'tree'], ['bollard', 'E', 9, 4.4], ['bollard', 'E', 11, 4.4], ['bollard', 'E', 13, 4.4]],
  glows: [['E', 5.6, 1.5, 3.2, 2.5, 2.1, 1.5], ['E', 10.8, 1.5, 3.2, 2.5, 2.1, 1.5], ['N', 4.5, 1.5, 3.2, 2.5, 2.1, 1.5]],
};

// ---- Crepe Madame, white, under the balconies with the red undersides
const MAROON = 0x7c332c, OLIVE = 0xb9c08c;
const cRing = [[-21.2, 26.1, 2], [-2.4, 20.9, 1], [0.1, 32.4, 2], [-18, 37.4, 2]], cE = long(cRing, 1);
const cDoor = entrance('E', 5.2, 6.9, 2.6, { wood: 0x3a2a24, glass: 0.1, light: 0.4, jamb: MAROON });
const madame = {
  name: 'martiou-delfon madame', at: AT, seed: 23784, levels: 7, gf: G, fh: H, back: 1, first: 9, paint: 0xc9b98f, worn: 0.2, ring: cRing, frames: { E: { wall: 1 }, S: { wall: 2 } }, storeys: bare(cRing, 1, 2),
  plain: [['E', 0, null, -0.8, G, 0, 0xe4e5e6], ['S', 0, null, -0.8, G, 0, 0xcfc8b6]],
  ...merge(
    { panes: cDoor.panes, boxes: cDoor.boxes }, homes('E', [[0.6, 2], [3, 4.6], [5.8, 7.4], [8.4, 9.6]], G, H, 5, 23, { shut: 0xd2dcb0 }), homes('S', [[3, 4.6], [8, 9]], G, H, 5, 29, { sill: 0.9 }),
    ...up(6, (k) => [deck([['E', 0, 10.4]], G + H * k, k < 5 ? 1.6 : 0.4, { col: k < 5 ? 0x86625c : 0xd9d4c8, par: 0.06, rail: 'bars', high: 0.95, tint: 0xf4f4f1 })]),
    {
      panes: [['E', 1.1, 3.8, 3.6, 5, 0.05, BIG, OFFICE, 2, 1], ['E', 5.3, 6.8, 3.5, 5.1, 0.13, BIG, OFFICE, 2, 1], ['E', 7.5, 9.7, 3.4, 5, 0.05, BIG, OFFICE, 2, 1], ['E', 0.4, 4.6, 0.1, 2.35, 0.05, BIG, CAFE, 3], ['E', 7.4, 9.8, 0.1, 2.4, 0.05, BIG, SMALL, 2]],
      boxes: [['E', 4.95, 7.15, 2.85, G - 0.2, 0, 0.12, MAROON], ['E', 10.1, 10.9, -0.8, G - 0.2, 0, 0.22, 0xb39a6c], ['E', 10.9, cE, -0.8, G + H * 6, 0, 0.1, OLIVE], ['E', 0, 0.35, -0.8, 2.5, 0, 0.12, 0x232325], ['E', 4.6, 4.95, -0.8, 2.5, 0, 0.12, 0x232325], ['E', 7.2, 10, 2.45, 3.05, 0, 0.18, 0xf0f0ee], ['E', 5.6, 6.3, G + H + 1.3, G + H + 1.9, 0, 0.35, 0xe8e8e3], ['E', 0, 10.4, G + H * 6 + 1.6, G + H * 6 + 1.75, -4, 0.6, 0x4c4a46]],
    }),
  cloths: [['E', 0.2, 4.8, 2.72, 1.2, 0.35, 0x1d1d1f], ['E', 2, 8, G + H * 4 - 0.35, 1.6, 0.6, 0xc4b794]],
  boards: [['E', 0.3, 4.8, 2.72, 3.4, 0.1, 'crepe', 0.5], ['E', 7.5, 9.7, 2.52, 2.98, 0.2, 'faint', 0.3]],
  pictures: {
    crepe: [450, 68, (g, w, h) => { ground(g, w, h, '#eceded'), says(g, 'CREPE MADAME', w / 2, h * 0.4, 410, 'fat', 44, '#1d1c1e'), says(g, 'AUTHENTIC DOUGHS & MORE', w / 2, h * 0.84, 300, 'plain', 16, '#1d1c1e'); }], faint: [220, 46, (g, w, h) => { ground(g, w, h, '#f0f0ee'), small(g, 40, 18, 140, '#8b8c8c', 11); }],
  },
  street: [['clear', 'E', 5, 4, 4, 'tree']],
  glows: [['E', 2.5, 1.4, 3, 2.5, 2, 1.7]],
};

// ---- the peeling cream house with NOVA on its cut corner, and the darker one beside it, one house on the map
const PEEL = 0xddceab, JET = 0x17171a, IRON = 0x2b2a29, G2 = 4.7;
const vRing = [[-35.2, -14.5, 2], [-12.5, -21.3, 1], [-8.95, -9.5, 1], [-12.77, -3.12, 1], [-30.2, 2.1, 0]], vE = long(vRing, 1), vQ = long(vRing, 2), vS = long(vRing, 3), OLD = 10.6;
const black = { col: 0xcfc09c, par: 0.06, rail: 'bars', high: 0.95, tint: IRON };
const nova = {
  name: 'martiou-delfon nova', at: AT, seed: 27133, levels: 5, gf: G2, fh: H, back: 0, first: 9, paint: PEEL, worn: { E: 0.45, Q: 0.75, S: 0.5 }, ring: vRing, frames: { E: { wall: 1 }, Q: { wall: 2 }, S: { wall: 3 } }, storeys: { ...bare(vRing, 1, 2), 3: [[OLD, 'blind', { worn: 0.7 }], [vS, 'blind']] },
  plain: [['E', 0, null, -0.8, G2, 0, 0xe2e1dc], ['Q', 0, null, -0.8, G2, 0, 0xe9e9e6, 0], ['S', OLD, null, -0.8, G2, 0, 0xe2e1dc], ['S', 0, OLD, -0.8, G2, 0, 0x8f8571]],
  ...merge(
    homes('S', [[12, 13.2], [14.2, 16.4]], G2, H, 4, 7, { shut: 0x7a4a34 }), homes('S', [[1, 2.4], [3.4, 5], [6, 7.2], [8.2, 9.6]], G2, H, 4, 31, { shut: 0x9c917c }), homes('E', [[0.6, 1.8], [3, 4.6], [6, 7.4]], G2, H, 4, 13, { shut: 0xb9b3a4 }), homes('E', [[9.4, 10.4]], G2, H, 4, 3, { sill: 0.9 }),
    ...up(4, (k) => [deck([['S', 13.4, 17.9]], G2 + H * k, 1.2, black), deck([['S', 0.2, 10.2]], G2 + H * k, 1.4, { ...black, col: 0xa3977e }), deck([['E', 0, 8.2]], G2 + H * k, 1.3, black)]),
    {
      panes: [['Q', 4.4, 5.9, G2 + 0.95, G2 + 2.1, 0.05, BIG, OFFICE, 1, 1], ['Q', 4.2, 5.6, G2 + 7, G2 + 8.1, 0.05, BIG, OFFICE, 1, 3], ['Q', 2.1, 3.7, 0.1, 2.8, 0.06, BIG, SMALL, 1], ['S', 12.2, 14.4, 0.1, 2.9, 0.06, BIG, SMALL, 2], ['S', 15, 17.6, 0.1, 2.9, 0.06, BIG, SMALL, 2], ['E', 2.4, 4.4, 0.1, 2.7, 0.06, BIG, SMALL, 2], ['E', 4.9, 7.6, 0.1, 2.7, 0.06, BIG, SMALL, 2], ['S', 0.6, 4.4, 0.1, 2.6, 0.06, BIG, SMALL, 3], ['S', 5.4, 7.4, 0.1, 2.6, 0.06, BIG, SMALL, 1], ['S', 8, 10, 0.1, 2.6, 0.06, BIG, SMALL, 1]],
      boxes: [
        ['Q', 4.4, 5.9, G2 + 0.95, G2 + 2.1, 0.05, 0.11, 0xe6e4dc], ['Q', 4.2, 5.7, G2 + 3.9, G2 + 5.2, 0, 0.08, 0x7d4835], ['Q', 0, vQ, 3.95, 4.55, 0, 0.24, 0xeeeeec], ['S', OLD, vS, 3.95, 4.55, 0, 0.24, 0xe9e8e4], ['Q', 0, vQ, G2 - 0.12, G2 + 0.02, 0, 0.3, 0xcdbb8e], ['S', OLD, vS, G2 - 0.12, G2 + 0.02, 0, 0.3, 0xcdbb8e],
        ['Q', 0, 4.1, 2.95, 3.9, 0, 0.3, JET], ['Q', 0, 2, -0.8, 2.95, 0, 0.16, 0xf0f0ee], ['Q', 3.75, 4.15, -0.8, 2.95, 0, 0.18, 0xf0f0ee], ['Q', 4.15, vQ, -0.2, 3.9, 0, 0.24, JET], ['S', 11, 18.2, 2.95, 3.9, 0, 0.2, JET], ['S', OLD + 0.3, 12.1, -0.8, 2.95, 0, 0.16, 0xe6e6e3], ['S', 17.7, vS, -0.8, 2.95, 0, 0.16, 0xf0f0ee], ['S', OLD, OLD + 0.25, -0.8, G2 + H * 4, 0, 0.12, 0xb5a98d],
        ['Q', 4.2, 5.8, G2 + 8.35, G2 + 8.42, 0, 0.6, 0x4f4a42], ['E', 2.2, 8, 2.9, 4.2, 0, 0.12, 0xdcd8cc], ['E', 0, 2.1, -0.2, 3.9, 0, 0.18, JET], ['E', 0.2, 0.9, 4.05, 4.6, 0, 0.4, 0xd5d5d0], ['E', 1.1, 1.8, 4.05, 4.6, 0, 0.4, 0xd5d5d0], ['S', 4.5, 5.3, -0.8, 3.2, 0, 0.12, 0x6e6654], ['S', 0, 10.4, 3.4, 4.3, 0, 0.1, 0x7d745f],
        ['S', 0, vS, G2 + H * 4, G2 + H * 4 + 0.5, -0.2, 0.1, 0xcfc09c], ['Q', 0, vQ, G2 + H * 4, G2 + H * 4 + 0.5, -0.2, 0.1, 0xcfc09c],
      ],
    }),
  cloths: [['S', 11.2, 18, 3.95, 1.2, 0.8, JET], ['S', 13.4, 17.8, G2 + H - 0.35, 1.5, 1, 0xd9d2c4], ['S', 13.4, 17.8, G2 + H * 3 - 0.35, 1.3, 0.6, 0xd9d2c4], ['Q', 4.2, 6.1, G2 + 2.5, 0.6, 0.3, 0xd2c8b2], ['E', 0.1, 4, G2 + H - 0.35, 1.5, 0.9, 0xd9d2c4], ['E', 4.2, 8.1, G2 + H - 0.35, 1.5, 0.9, 0xd9d2c4], ['E', 0.1, 8, G2 + H * 2 - 0.35, 1.4, 0.7, 0xd4ccba], ['E', 0.1, 5, G2 + H * 3 - 0.35, 1.4, 0.7, 0xd4ccba], ['S', 1, 5.4, G2 + H - 0.35, 1.5, 0.7, 0xb8ae98], ['S', 5.6, 9.8, G2 + H * 2 - 0.35, 1.5, 0.7, 0xb8ae98], ['S', 0.2, 4.6, 3.3, 1.6, 0.7, 0x6a3428], ['S', 7.8, 10.2, 3.3, 1.5, 0.7, 0xcfc8b6], ['E', 2.4, 8, 4.1, 1.5, 0.9, 0xd9d2c4]],
  boards: [['Q', 0.3, 3.9, 3.02, 3.84, 0.32, 'nova', 0.7], ['Q', 4.3, vQ - 0.1, 0.1, 3.8, 0.26, 'fiber', 0.35], ['S', 15.6, 17.7, 3.25, 3.75, 0, 'white', 0.3, 'cloth'], ['Q', 0.4, 1.7, 2.2, 2.75, 0.18, 'blue', 0.3], ['S', 5.2, 7.6, 3.45, 4.15, 0.13, 'neon', 0.8], ['E', 0.1, 2, 0.1, 3.7, 0.2, 'dark', 0.2]],
  pictures: {
    nova: [430, 98, (g, w, h) => { ground(g, w, h, '#17171a'); g.save(), g.translate(w / 2, h * 0.52), g.scale(1.35, 1), says(g, 'NOVA', 0, 0, 280, 'fat', 78, '#f4f4f4'), g.restore(); }],
    white: [220, 52, (g, w, h) => { ground(g, w, h, '#17171a'), says(g, 'NOVA', w / 2, h * 0.52, 190, 'fat', 42, '#f0f0f0'); }],
    fiber: [300, 370, (g, w, h) => {
      ground(g, w, h, '#19181b'), (g.font = "700 25px 'Helvetica Neue', Arial, sans-serif"), (g.fillStyle = '#f0efec'), (g.textAlign = 'left'), (g.textBaseline = 'middle'), g.fillText('Το Internet όπως', 16, 60, 190), g.fillText('θα έπρεπε να είναι!', 16, 92, 200), (g.fillStyle = '#e9dc3a'), (g.font = "800 40px 'Helvetica Neue', Arial, sans-serif"), g.fillText('Nova Fiber', 16, 142, 215);
      (g.fillStyle = '#7b5a40'), g.beginPath(), g.ellipse(232, 310, 78, 74, 0, 0, 7), g.fill(), (g.fillStyle = '#d9d8d2'), g.beginPath(), g.ellipse(236, 236, 52, 56, 0, 0, 7), g.fill(), (g.fillStyle = '#5e4332'), g.beginPath(), g.ellipse(230, 240, 36, 38, 0, 0, 7), g.fill(), (g.fillStyle = '#c99a6a'), g.beginPath(), g.ellipse(222, 230, 12, 18, 0.4, 0, 7), g.fill(), small(g, 16, 330, 120, '#cfcdc6', 7);
    }],
    blue: [140, 58, (g, w, h) => { ground(g, w, h, '#e9ebee'), (g.fillStyle = '#2c69b2'), g.fillRect(5, 5, w - 10, h - 10), small(g, 18, 25, 100, '#f0f4f8', 9); }],
    neon: [240, 70, (g, w, h) => { ground(g, w, h, '#26332a'), scrawl(g, 5, 60, 16, 150, 38, '#3fd06a', 5, 5), (g.fillStyle = '#3fd06a'), g.beginPath(), g.ellipse(34, 35, 11, 20, 0.6, 0, 7), g.fill(); }], dark: [120, 220, (g, w, h) => { ground(g, w, h, '#1b1b1e'), (g.fillStyle = '#e9dc3a'), g.fillRect(16, 60, 74, 9), small(g, 16, 84, 80, '#d8d7d2', 7), small(g, 16, 102, 70, '#d8d7d2', 7); }],
  },
  street: [['clear', 'Q', 3.6, 4, 3.4, 'tree'], ['clear', 'S', 15, 4, 3, 'tree']],
  glows: [['Q', 2.8, 1.4, 3, 2.1, 2, 1.9], ['S', 16, 1.4, 3, 2.1, 2, 1.9], ['S', 2.5, 1.4, 2.8, 2.4, 1.9, 1.4]],
};

// ---- Anaken in black and Alfa in beige, side by side under the brown railing
const CUSTARD = 0xe3d9c2, BEIGE = 0xb2946a, G3 = 4;
const kRing = [[9.5, -24.5, 2], [22.5, -28.6, 2], [26.6, -15.6, 1], [13.6, -11.6, 1]], kE = long(kRing, 1), kS = long(kRing, 2), kW = long(kRing, 3), M = 6.6;
const kDoor = entrance('W', 1, 3.2, 2.8, { wood: 0x3c342c, glass: 0.1, jamb: 0xb9ad96 });
const anaken = {
  name: 'martiou-delfon anaken', at: AT, seed: 27126, levels: 7, gf: G3, fh: H, back: 1, first: 9, paint: CUSTARD, worn: 0.15, ring: kRing, frames: { E: { wall: 1 }, S: { wall: 2 }, W: { wall: 3 } }, storeys: bare(kRing, 1, 2, 3),
  plain: [['S', 0, M, -0.8, G3, 0, 0xd8d2c4], ['S', M, null, -0.8, G3, 0, JET], ['E', 0, 3.6, -0.8, G3, 0, JET], ['E', 3.6, null, -0.8, G3, 0, 0xcfb9a2, 0.5], ['W', 0, null, -0.8, G3, 0, 0xc4b9a2]],
  ...merge(
    { panes: kDoor.panes, boxes: kDoor.boxes }, homes('S', [[1.4, 3.6], [5.4, 7], [8.6, 11.4]], G3, H, 5, 5, { shut: 0xe4e0d4 }), homes('W', [[2, 3.8], [6, 7.4], [9.4, 11.6]], G3, H, 5, 9, { shut: 0xe4e0d4 }), homes('E', [[2, 3.8], [6, 7.4], [9.4, 11.6]], G3, H, 5, 21, { shut: 0xe4e0d4 }),
    ...up(6, (k) => [deck([['W', 0, kW], ['S', 0, kS], ['E', 0, kE]], G3 + H * k, 1.7, { col: 0xe2dccd, par: 0.2, rail: 'bars', high: 0.85, tint: k ? 0xf0efea : 0x6b5040 })]),
    {
      panes: [['S', 0.75, 3, 0.1, 2.9, 0.06, BIG, BAKERY, 2], ['S', 3.3, 6, 0.75, 2.6, 0.06, BIG, BAKERY, 2], ['S', 7.3, 9.3, 0.1, 2.45, 0.06, BIG, SMALL, 1], ['S', 9.5, 10.6, 0.1, 2.45, 0.06, BIG, SMALL, 1], ['S', 10.8, 13, 0.1, 2.45, 0.06, BIG, SMALL, 1], ['E', 0.7, 3, 0.1, 2.45, 0.06, BIG, SMALL, 2], ['W', 4.4, 7.4, 0.4, 2.6, 0.05, BIG, SMALL, 2], ['W', 8.4, 12.8, 0.4, 2.8, 0.05, BIG, BAKERY, 3]],
      boxes: [
        ['S', 0, 0.35, -0.8, 3.1, 0, 0.16, 0x9c6a4c], ['S', 0.35, 0.7, -0.8, 3.1, 0, 0.2, 0xb9bab8], ['S', 6.05, 6.35, -0.8, 3.1, 0, 0.2, 0xb9bab8], ['S', 6.35, M, -0.8, 3.1, 0, 0.16, 0x9c6a4c], ['S', 0, M, 3.1, 3.72, 0, 0.18, BEIGE], ['W', 7.8, kW, 3.1, 3.72, 0, 0.18, BEIGE], ['S', 3.25, 6, -0.4, 0.75, 0, 0.16, 0xa8694a], ['S', 3.02, 3.22, 0, 3, 0.05, 0.14, 0xb9bab8],
        ['S', M, 7.2, -0.8, 3.75, 0, 0.22, JET], ['S', 13.1, kS + 0.2, -0.8, 3.75, 0, 0.22, JET], ['S', M, kS, 2.5, 3.75, 0, 0.2, JET], ['E', 0, 0.6, -0.8, 3.75, 0, 0.2, JET], ['E', 3.1, 3.7, -0.8, 3.75, 0, 0.2, JET], ['E', 0, 3.7, 2.5, 3.75, 0, 0.2, JET], ['S', 9.32, 9.46, 0, 2.5, 0.06, 0.13, 0x101012], ['S', 10.62, 10.78, 0, 2.5, 0.06, 0.13, 0x101012], ['S', 3, 3.6, G3 + 1.5, G3 + 2, 0.05, 0.36, 0xe4e4df],
        // the gate of the car park beside it
        ...up(4, (k) => [['S', 14.2 + 2 * k, 14.32 + 2 * k, -0.4, 1.6, -0.6, -0.48, 0x232427]]),
      ],
      rails: [['S', 14.2, 20.3, 0.1, 1.4, -0.54, 'bars', 0x232427]],
    }),
  cloths: [['S', M + 0.3, kS - 0.2, 3.95, 1.3, 0.55, 0x1b1b1d], ['S', 3.2, 6.4, 3.02, 0.95, 0.85, 0xd8cdbb], ['S', 0.1, kS, G3 + H - 0.1, 1.5, 0.35, 0xb0885e], ['E', 0.1, 9, G3 + H - 0.1, 1.5, 0.35, 0xb0885e], ['W', 3, kW, G3 + H - 0.1, 1.5, 0.35, 0xb0885e]],
  boards: [['S', 1, 3.3, 3, 3.86, 0.24, 'alfa', 0.6], ['S', 3.5, 6.4, 3.2, 3.62, 0.2, 'line', 0.3], ['S', 3.2, 6.4, 2.2, 3, 0, 'stripes', 0, 'cloth'], ['S', 4.4, 5.6, 0, 0.7, 0.18, 'mark', 0.1], ['S', 8.6, 11.6, 2.55, 3.15, 0.24, 'name', 0.5], ['E', 0.8, 3, 2.6, 3.1, 0.24, 'name', 0.5], ['S', 7.4, 9.25, 0.3, 2.35, 0.09, 'maple', 0.2], ['S', 10.95, 12.4, 0.3, 1.9, 0.09, 'offer', 0.2], ['E', 4.4, 10.4, 0.2, 2.9, 0.05, 'wall'], ['W', 9, 11.4, 3, 3.86, 0.24, 'alfa', 0.5]],
  pictures: {
    alfa: [260, 97, (g, w, h) => { ground(g, w, h, '#a98a60'), (g.strokeStyle = '#d8c7a4'), (g.lineWidth = 3); for (let k = 0; k < 5; k++) g.beginPath(), g.moveTo(34, 78), g.quadraticCurveTo(10 + k * 12, 44, 14 + k * 11, 18), g.stroke(); says(g, 'ALFA', w * 0.6, h * 0.48, 170, 'fat', 54, '#f2eee4'), (g.fillStyle = '#e9e2d2'), g.fillRect(76, 78, 164, 5); }],
    line: [330, 48, (g, w, h) => { ground(g, w, h, '#b2946a'), says(g, 'GELATO   WAFFLE   COFFEE', w / 2, h * 0.52, 300, 'plain', 19, '#8c7048'); }],
    stripes: [320, 90, (g, w, h) => { ground(g, w, h, '#efe9dc'), (g.fillStyle = '#8c7868'); for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 16, h); }], mark: [120, 70, (g, w, h) => { ground(g, w, h, '#c4693a'), says(g, 'ALFA', w / 2, h * 0.6, 80, 'fat', 24, '#e9c3a4'); }],
    name: [330, 66, (g, w, h) => { ground(g, w, h, '#1f1f21'), says(g, 'ANAKEN', w / 2, h * 0.52, 250, 'fat', 42, '#c9cacb'); }],
    maple: [180, 200, (g, w, h) => { ground(g, w, h, '#1c2022'); const r = dice(8); for (let k = 0; k < 130; k++) (g.fillStyle = ['#a02848', '#c23a5c', '#7a1c36'][Math.floor(3 * r())]), g.beginPath(), g.ellipse(10 + 110 * r(), 22 + 74 * r(), 7, 3, 3 * r(), 0, 7), g.fill(); says(g, 'ΚΟΥΖΙΝΑ ΜΕΛΑΜΙΝΗ', w * 0.52, h * 0.58, 150, 'plain', 14, '#eceeec'), says(g, 'ΠΛΑΚΑΚΙΑ', w * 0.4, h * 0.78, 80, 'plain', 13, '#eceeec'), small(g, 28, 168, 100, '#dfe1df', 6); }],
    offer: [140, 155, (g, w, h) => { ground(g, w, h, '#26302f'), (g.fillStyle = '#b9743f'), g.fillRect(10, 20, 82, h), (g.fillStyle = '#cfe0de'), g.fillRect(20, 32, 62, h), small(g, 26, 62, 50, '#c8412c', 8), small(g, 26, 82, 46, '#3a4344', 6); }],
    wall: [420, 190, (g, w, h) => { ground(g, w, h, '#cfb9a2'), scrawl(g, 4, 20, 24, 170, 70, '#b5443a', 5, 7), scrawl(g, 14, 30, 100, 330, 50, '#5c5a62', 9, 4), scrawl(g, 24, 230, 60, 160, 90, '#4c7f9a', 4, 8); }],
  },
  street: [['clear', 'S', 4, 4, 5, 'tree'], ['clear', 'S', 11, 4, 4, 'tree']],
  glows: [['S', 2.4, 1.4, 3, 2.5, 2.1, 1.6], ['S', 10, 1.4, 3, 2, 2, 1.9], ['S', 4.8, 1.4, 2.6, 2.5, 2.1, 1.6]],
};

export const PORTRAITS = { '27_41': { 23783: miltos, 23784: madame, 27133: nova }, '27_40': { 27126: anaken } };
