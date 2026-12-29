// 25ης Μαρτίου και Γεωργίου Παπανδρέου, measured on panoramas of Saturday evening, 8 August 2026 (mapillary 1373278851574704, 28303770625913339, 1389582236486240, 1496493385775698, 1579333600358383, 2119097065658905, 28163128623378256).
import { BAKERY, BIG, CAFE, OFFICE, SMALL, entrance, ground, says } from './draw.js';

const AT = [949, 3742];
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
/** Fat sprayed letters that spell nothing. */
const bubbles = (g, seed, x, y, w, h, n, fill, line, fat = 4) => {
  const r = dice(seed), b = w / n;
  (g.lineJoin = 'round'), (g.strokeStyle = line), (g.lineWidth = fat);
  for (let k = 0; k < n; k++) {
    const cx = x + b * (k + 0.5), cy = y + h * (0.47 + 0.08 * r()), turn = r() * 6;
    g.beginPath();
    for (let j = 0; j <= 9; j++) { const a = turn + (j * 6.283) / 9, q = j % 9 ? 0.82 + 0.3 * Math.sin(j * 2.3 + seed + k) : 1, px = cx + Math.cos(a) * b * 0.58 * q, py = cy + Math.sin(a) * h * 0.5 * q; j ? g.quadraticCurveTo(cx + Math.cos(a - 0.35) * b * 0.72, cy + Math.sin(a - 0.35) * h * 0.6, px, py) : g.moveTo(px, py); }
    g.closePath(), (g.fillStyle = fill), g.fill(), g.stroke(), g.beginPath(), g.moveTo(cx - b * 0.2, cy + h * (0.2 * r() - 0.05)), g.lineTo(cx + b * (0.1 + 0.15 * r()), cy - h * 0.12 * r()), g.moveTo(cx, cy + h * 0.2), g.lineTo(cx + b * 0.1, cy + h * 0.48), g.stroke();
  }
};
const steel = (seed, inks) => (g, w, h) => { ground(g, w, h, '#8d9092'), (g.fillStyle = 'rgba(0,0,0,.22)'); for (let y = 0; y < h; y += 7) g.fillRect(0, y, w, 2); inks.forEach((c, k) => bubbles(g, seed + k * 31, w * 0.05, h * (0.12 + (0.76 * k) / inks.length), w * 0.9, (h * 0.7) / inks.length, 5, c, '#26272a')); };

// ---- Coffee Island, deep under the pillars of the concrete house at the crossing
const RAW = 0xcbcac4, TRAV = 0xb8a98a, NIGHT = 0x1d1c1c, G = 4.2, H = 3.05;
const iRing = inset([[-4.9, 12.9, 1], [-0.4, 26.3, 2], [-37, 40.3, 1], [-40.5, 27.6, 1]], { 0: 1.2, 3: 1.2 }), iE = long(iRing, 0), iN = long(iRing, 3);
const iDoor = entrance('E', 0.6, 2.8, 2.7, { wood: 0x3a332c, glass: 0.1, jamb: null });
const island = {
  name: 'martiou-papandreou island', at: AT, seed: 3805, levels: 7, gf: G, fh: H, back: 1, first: 9, paint: RAW, worn: 0.15, ring: iRing, frames: { E: { wall: 0 }, N: { wall: 3 } }, storeys: bare(iRing, 0, 3),
  plain: [['E', 0, null, -0.8, G, 0, 0x8b8069], ['N', 0, null, -0.8, G, 0, 0x4a4641]],
  ...merge(
    { panes: iDoor.panes, boxes: iDoor.boxes },
    homes('E', [[1, 2.6], [4, 6], [7.6, 8.6], [10, 12]], G, H, 5, 11), homes('N', [[1, 2.8], [4.4, 5.4], [7, 9], [10.6, 12.2], [14.4, 16.4], [18, 19], [21, 23], [25, 26.6], [28.6, 30.6], [32.6, 34.4]], G, H, 5, 23),
    ...up(6, (k) => [deck([['E', 0, iE], ['N', 0, iN]], G + H * k, 1.9, { col: 0xd3d1cb, par: 0.4, rail: 'glass', high: 0.55, tint: 0xb4c0c2 })]),
    {
      // the boxes for flowers hang half out of the parapets
      boxes: up(5, (k) => [['E', 3.2, 5.8, G + 0.12 + H * k, G + 0.6 + H * k, 1.88, 2.15, 0xc3c1ba], ['E', 10, 11.6, G + 0.12 + H * k, G + 0.6 + H * k, 1.88, 2.15, 0xc3c1ba], ['N', 6, 8.6, G + 0.12 + H * k, G + 0.6 + H * k, 1.88, 2.15, 0xc3c1ba], ['N', 15, 17.6, G + 0.12 + H * k, G + 0.6 + H * k, 1.88, 2.15, 0xc3c1ba]]).concat(
        [[1.2, 2.2], [4.7, 5.7], [8.4, 9.2]].map(([a, z]) => ['E', a, z, -0.8, G - 0.2, 0.7, 1.35, TRAV]), [[0.5, 1.1], [13.6, 14.4], [20, 20.8], [27, 27.8], [34, 34.8]].slice(1).map(([a, z]) => ['N', a, z, -0.8, G - 0.2, 0.7, 1.35, TRAV]),
        [['E', 0, iE, 3.55, G - 0.2, 0.7, 1.35, 0x3b352e], ['E', 6, iE, -0.8, 3.98, 0, 0.08, NIGHT], ['N', 0, 13.4, -0.8, 3.98, 0, 0.08, NIGHT], ['N', 2.6, 20, 3.3, 3.96, 0.08, 1.5, 0x191a1c], ['N', 2.6, 20, 3.12, 3.26, 1.4, 4.2, 0x222021], ['N', 2.7, 19.9, 3.05, 3.12, 4.05, 4.15, 0xd96a4a]],
        [2.8, 7, 11.2, 15.4, 19.7].map((u) => ['N', u, u + 0.12, -0.6, 3.12, 4.05, 4.17, 0x241e1a]), [0.35, 0.75, 1.1].map((y) => ['N', 5.2, 19.8, y, y + 0.07, 4.08, 4.14, 0x3a2a20])),
      panes: [['E', 9.7, 12.1, 1.35, 2.85, 0.1, BIG, CAFE, 2], ['N', 1.2, 4.4, 0.9, 3, 0.1, BIG, CAFE, 2], ['N', 5, 8.6, 0.1, 3, 0.1, BIG, CAFE, 2], ['N', 9.2, 12.8, 0.1, 3, 0.1, BIG, CAFE, 2], ['N', 15.2, 19.4, 0.1, 2.9, 0.05, BIG, SMALL, 3], ['N', 21.6, 26, 0.1, 2.9, 0.05, BIG, SMALL, 3], ['N', 28.4, 33, 0.1, 2.9, 0.05, BIG, SMALL, 3]],
    }),
  rounds: [['E', iE + 0.75, 0.75, 0.42, -0.8, G - 0.2, 0xe4e2dc]],
  hedges: [['N', 5.4, 9.4, 3.7, 0.75], ['N', 11.4, 19, 3.7, 0.85]],
  cloths: [['N', 11, 17, G + H * 2 - 0.35, 1.5, 0.6, 0xb9b0a0], ['N', 20, 27, G + H * 4 - 0.35, 1.5, 0.6, 0xb9b0a0]],
  boards: [['E', 9.4, 12.4, 2.95, 3.95, 0.1, 'stack', 0.75], ['E', 9.8, 12, 0.4, 0.95, 0.1, 'since', 0.15], ['E', 6.1, 8.8, 0.1, 3, 0.1, 'mural', 0.1], ['N', 3.4, 8.4, 3.34, 3.92, 1.52, 'line', 0.75], ['N', 11.6, 15.2, 0.1, 1.1, 4.2, 'side', 0.1], ['E', 5, 5.6, 1.2, 2.2, 1.37, 'tag'], ['E', 1.3, 2.1, 0.6, 1.7, 1.37, 'tag2']],
  pictures: {
    stack: [330, 110, (g, w, h) => { ground(g, w, h, '#151516'), says(g, 'COFFEE', w * 0.4, h * 0.3, 190, 'fat', 46, '#f4f4f2'), says(g, 'ISLAND', w * 0.62, h * 0.73, 190, 'fat', 46, '#f4f4f2'); }],
    since: [220, 55, (g, w, h) => { ground(g, w, h, '#1b1b1c'), says(g, 'SPECIALTY COFFEE', w * 0.42, h * 0.32, 170, 'plain', 17, '#aeb0ad'), small(g, 14, 36, 90, '#aeb0ad', 7); }],
    mural: [240, 260, (g, w, h) => { ground(g, w, h, '#232425'), (g.fillStyle = '#6f7270'), g.beginPath(), g.ellipse(w * 0.62, h * 0.5, 82, 74, 0, 0, 7), g.fill(), (g.fillStyle = '#232425'), g.beginPath(), g.ellipse(w * 0.62, h * 0.5, 74, 66, 0, 0, 7), g.fill(), says(g, 'COFFEE', w * 0.62, h * 0.5, 130, 'fat', 34, '#a9aca8'), scrawl(g, 7, 8, h * 0.62, w * 0.5, 60, '#9a9c98', 5, 4); }],
    line: [500, 58, (g, w, h) => { ground(g, w, h, '#17181a'), (g.fillStyle = '#e3622a'); for (let k = 0; k < 6; k++) g.beginPath(), g.ellipse(52 + 13 * Math.cos(k * 1.05), h / 2 + 13 * Math.sin(k * 1.05), 9, 6, k * 1.05, 0, 7), g.fill(); says(g, 'COFFEE ISLAND', w * 0.52, h * 0.53, 350, 'fat', 42, '#f4f4f2'); }],
    side: [360, 100, (g, w, h) => { ground(g, w, h, '#2b2c2b'), says(g, 'COFFEE ISLAND', w * 0.4, h * 0.5, 230, 'fat', 30, '#c9cbc6'), (g.strokeStyle = '#7d8a76'), (g.lineWidth = 5), g.beginPath(), g.arc(w * 0.85, h * 0.5, 26, 0, 5), g.stroke(); }],
    tag: [60, 100, (g, w, h) => { ground(g, w, h, '#b8a98a'), scrawl(g, 31, 4, 10, 52, 40, '#3a3a40', 4, 3), scrawl(g, 9, 4, 55, 48, 36, '#5d6d9a', 3, 3); }], tag2: [70, 96, (g, w, h) => { ground(g, w, h, '#b8a98a'), scrawl(g, 17, 4, 12, 60, 60, '#2c2a29', 4, 4); }],
  },
  street: [['mulberry', 'E', 5.4, 3.2, 0.4], ['mulberry', 'E', 9.8, 3.2, 0.4]],
  glows: [['E', 11, 1.8, 3.2, 2.5, 2.1, 1.5], ['N', 3, 2, 3.4, 2.5, 2.1, 1.5], ['N', 9, 2.4, 3.6, 2.6, 2, 1.3]],
};

// ---- Βελώνη and the undertaker's, under the red balconies
const OCHRE = 0xcfbb8f, RED = 0x84503f;
const nRing = [[0.3, 32.4, 1], [3.2, 41.6, 2], [-7.1, 45, 2], [-8.7, 35.3, 2]], nE = long(nRing, 0);
const needle = {
  name: 'martiou-papandreou needle', at: AT, seed: 3806, levels: 6, gf: 3.75, fh: 3.05, back: 1, first: 9, paint: OCHRE, worn: 0.45, ring: nRing, frames: { E: { wall: 0 }, S: { wall: 1 }, N: { wall: 3 } }, storeys: bare(nRing, 0, 1, 3),
  plain: [['E', 0, null, -0.8, 3.75, 0, 0xe3e3e0], ['S', 0, null, -0.8, 3.75, 0, OCHRE], ['N', 0, null, -0.8, 3.75, 0, 0xdcdcda]],
  ...merge(
    homes('E', [[0.7, 2.2], [3.4, 5], [5.8, 6.8], [7.6, 9]], 3.75, 3.05, 4, 5, { shut: 0xd9d2c2 }), homes('N', [[2.4, 3.4], [6, 7]], 3.75, 3.05, 4, 9, { sill: 0.9 }),
    ...up(5, (k) => [deck([['E', 0, nE]], 3.75 + 3.05 * k, k < 4 ? 1.35 : 0.5, { col: RED, par: 0.08, rail: 'bars', high: 0.95, tint: 0x33302e })]),
    {
      boxes: [['E', 0, 2.95, -0.8, 0.12, 0, 0.1, 0x9fa1a3], ['E', 0, 0.32, 0, 2.95, 0, 0.1, 0xb7b8ba], ['E', 1.35, 2.75, 0.85, 2.85, 0, 0.07, 0x4b4d52], ['E', 2.95, 3.12, -0.5, 3, 0, 0.12, 0x46484b], ['E', 3.2, 3.6, -0.5, 2.55, 0, 0.2, 0xf0f0ed], ['E', 6.35, 6.75, -0.5, 2.55, 0, 0.2, 0xf0f0ed], ['E', 3.15, 6.8, 2.5, 2.95, 0, 0.28, 0xf4f4f1], ['E', 3.6, 5.05, -0.5, 0.5, 0, 0.3, 0xeeeeea], ['E', 6, 6.35, -0.5, 0.5, 0, 0.3, 0xeeeeea], ['E', 5.05, 5.12, 0, 2.5, 0.05, 0.14, 0xf4f4f1], ['E', 5.92, 6, 0, 2.5, 0.05, 0.14, 0xf4f4f1], ['E', 5.05, 6, 2, 2.08, 0.05, 0.14, 0xf4f4f1], ['E', 6.85, nE, 2.75, 3.1, 0, 0.3, 0x5a5c5e], ['E', 5.45, 5.75, 3.75, 6.6, 0.02, 1.3, 0xe6e4de]],
      panes: [['E', 3.6, 5.05, 0.5, 2.5, 0.05, BIG, SMALL, 1], ['E', 5.1, 5.95, 0.05, 2.5, 0.05, BIG, SMALL, 1], ['E', 6, 6.35, 0.5, 2.5, 0.05, BIG, SMALL, 1]],
    }),
  cloths: [['E', 0.4, 5, 6.55, 1.45, 0.9, 0xc9bfa6], ['E', 5.8, 9.4, 6.55, 1.45, 0.9, 0x7d9a80], ['E', 0.6, 4.6, 9.6, 1.45, 0.9, 0xc2b8a2], ['E', 1, 8, 12.65, 1.45, 1, 0xa9a498]],
  boards: [['E', 0.1, 3.05, 2.95, 3.62, 0.22, 'name', 0.7], ['E', 0.35, 1.15, 2.2, 2.85, 0.12, 'lines', 0.4], ['E', 1.42, 2.68, 0.92, 2.78, 0.08, 'glass'], ['E', 3.15, 6.7, 3, 3.6, 0.1, 'rites'], ['E', 4, 5.9, 2.55, 2.9, 0.3, 'gold'], ['E', 6.85, nE, -0.1, 2.75, 0.06, 'shut'], ['E', 3.7, 4.95, 0.95, 1.95, 0.07, 'notes', 0.25]],
  pictures: {
    name: [330, 75, (g, w, h) => { ground(g, w, h, '#18151f'), (g.strokeStyle = '#d8d3e6'), (g.lineWidth = 4), g.beginPath(), g.moveTo(40, 62), g.bezierCurveTo(-6, 30, 22, -2, 46, 18), g.bezierCurveTo(58, 4, 74, 10, 66, 26), g.stroke(), (g.strokeStyle = '#c5344b'), g.beginPath(), g.arc(50, 34, 11, 1, 5), g.stroke(); says(g, 'ΒΕΛΩΝΗ', w * 0.58, h * 0.4, 230, 'plain', 44, '#eeeaf6'), small(g, 92, 60, 190, '#a9a2bb', 5); }],
    lines: [90, 75, (g, w, h) => { ground(g, w, h, '#e3e3e0'); for (const y of [2, 27, 52]) (g.fillStyle = '#2a2336'), g.fillRect(0, y, w - (y ? 8 : 0), 20), small(g, 8, y + 7, 66, '#ded9ea', 6); }],
    glass: [130, 190, (g, w, h) => { ground(g, w, h, '#6f787a'), (g.fillStyle = '#879295'), g.fillRect(0, 0, w, h * 0.35), (g.fillStyle = '#e6e6e3'), g.fillRect(10, h * 0.58, w - 20, h * 0.36); small(g, 22, h * 0.63, 84, '#55585c', 7), small(g, 22, h * 0.71, 78, '#55585c', 7), small(g, 22, h * 0.79, 84, '#c0504a', 7); }],
    rites: [360, 60, (g, w, h) => { ground(g, w, h, '#8d887c'), says(g, 'ΟΙΚΟΣ ΤΕΛΕΤΩΝ', w / 2, h * 0.53, 330, 'plain', 38, '#4c3f22'); }], gold: [190, 35, (g, w, h) => { ground(g, w, h, '#f1f1ee'), says(g, 'ΓΚΕΣΙΟΣ', w / 2, h * 0.53, 130, 'didot', 26, '#8b8145'); }],
    shut: [280, 285, steel(41, ['#a8452f', '#3f8b93', '#2d2c2e'])], notes: [130, 100, (g, w, h) => { ground(g, w, h, '#4d4b42'); for (let k = 0; k < 8; k++) (g.fillStyle = '#e9e8e2'), g.fillRect(6 + (k % 4) * 31, 6 + (k >> 2) * 47, 27, 40), small(g, 9 + (k % 4) * 31, 16 + (k >> 2) * 47, 20, '#8d8f90', 3), small(g, 9 + (k % 4) * 31, 26 + (k >> 2) * 47, 18, '#8d8f90', 3); }],
  },
  glows: [['E', 5, 1, 2.6, 2, 1.7, 1.2]],
};

// ---- Τέντες Κύρου and the drink shop in the basement, cream over blue grey
const CREAM = 0xe6dec8, DOVE = 0xb4bdc9, F = 5.4, K = 3.1;
const tRing = [[-13.2, -7.7, 1], [-24.7, -3.6, 2], [-29.1, -18.6, 2], [-18, -22.9, 1]], tS = long(tRing, 0), tE = long(tRing, 3);
const tDoor = entrance('E', 6.9, 9.3, 2.9, { wood: 0x59615f, glass: 0.05, light: 0, jamb: 0xa9a9a4 });
const tents = {
  name: 'martiou-papandreou tents', at: AT, seed: 32187, levels: 5, gf: F, fh: K, back: 0, first: 9, paint: CREAM, worn: 0.1, ring: tRing, frames: { S: { wall: 0 }, E: { wall: 3 } }, storeys: bare(tRing, 0, 3),
  plain: [['S', 0, null, -0.8, F, 0, DOVE], ['E', 0, null, -0.8, F, 0, 0xbfc3c6]],
  ...merge(
    { panes: tDoor.panes, boxes: tDoor.boxes },
    homes('S', [[1, 2.6], [4, 5.8]], F, K, 4, 3), homes('S', [[9, 10.2]], F, K, 4, 8, { sill: 0.95 }), homes('E', [[0.8, 2.8], [12.2, 14.4]], F, K, 4, 13), homes('E', [[5.6, 6.8], [9.2, 10.4]], F, K, 4, 29, { sill: 0.95 }), homes('E', [[1.2, 3], [12.4, 14.4]], 2.35, 3, 1, 4),
    ...up(4, (k) => [deck([['S', 0.2, 6.9]], F + K * k, 1.35, { col: 0xe9e4d6, par: 0.1, rail: 'bars', high: 0.9, tint: 0xd9d6cc }), deck([['E', 0.05, 4]], F + K * k, 1.35, { col: 0xe9e4d6, par: 0.1, rail: 'bars', high: 0.9, tint: 0xd9d6cc }), deck([['E', 11.6, tE]], F + K * k, 1.35, { col: 0xe9e4d6, par: 0.1, rail: 'bars', high: 0.9, tint: 0xd9d6cc })]),
    deck([['S', 0.2, 6.9]], 2.25, 1.35, { col: 0xc9ccd0, par: 0.1, rail: 'bars', high: 0.9, tint: 0xc4c9ce }), deck([['E', 0.05, 4.8]], 2.25, 1.2, { col: 0xb9bdc0, par: 0.1, rail: 'bars', high: 0.9, tint: 0xc4c9ce }), deck([['E', 11.7, 15.7]], 2.25, 1.2, { col: 0xb9bdc0, par: 0.1, rail: 'bars', high: 0.9, tint: 0x5c7248 }),
    {
      panes: [['S', 0.6, 3.2, -0.2, 1.9, 0.05, BIG, OFFICE, 2], ['S', 3.8, 6.4, -0.2, 1.9, 0.05, BIG, OFFICE, 2], ['S', 7.3, 11.6, -0.2, 1.45, 0.05, BIG, SMALL, 3], ['S', 0.8, 3, 2.5, 4.6, 0.05, BIG, OFFICE, 2], ['S', 4, 6, 2.5, 4.6, 0.05, BIG, OFFICE, 2], ['S', 8.7, 10.3, 3, 4.3, 0.05, BIG, OFFICE, 1], ['E', 1.6, 3.9, 0.1, 1.5, 0.05, BIG, SMALL, 2], ['E', 4.9, 6.5, 0.1, 1.5, 0.05, BIG, SMALL, 1], ['E', 10.1, 12, 0.15, 1.5, 0.05, BIG, SMALL, 1], ['E', 12.3, 15.4, 0.15, 1.5, 0.05, BIG, SMALL, 2]],
      boxes: [
        ['S', 0, tS, F - 0.3, F - 0.12, 0, 0.12, 0xc8ced6], ['E', 0, tE, F - 0.3, F - 0.12, 0, 0.12, 0xcfd2d4], ['E', 4.1, 4.75, -0.2, 1.7, 0, 0.1, 0x8a3b26], ['E', 6.5, 9.7, 3.1, 3.3, 0, 1, 0xa9a8a2], ['E', 6.6, 6.9, -0.6, 3.2, 0, 0.35, 0xa5a7a6], ['E', 9.3, 9.6, -0.6, 3.2, 0, 0.35, 0xa5a7a6], ['S', 8.55, 10.45, 2.85, 3, 0, 0.14, 0xd6dbe2], ['E', 9.9, 15.7, 1.55, 1.8, 0, 0.2, 0xd9dada], ['E', 0.35, 0.9, 2.9, 3.6, 0, 0.35, 0xdedfdf],
        // the railing of the ramp
        ...up(8, (k) => [['S', 0.1 + 1.65 * k, 0.22 + 1.65 * k, -0.4, 0.95, 2.4, 2.52, 0xc9b092]]), ['S', 0, 11.8, 0.85, 0.95, 2.42, 2.5, 0xc9b092], ['S', 0, 11.8, 0.4, 0.48, 2.42, 2.5, 0xc9b092], ['S', 0, 11.8, -0.4, 0.12, 2.3, 2.6, 0xb7ab98],
      ],
    }),
  cloths: [['S', 0.4, 6.6, 5.15, 1.5, 1.15, 0x1f6cb0], ['E', 0.2, 5.4, 5.15, 1.3, 0.95, 0x1f6cb0], ['S', 8.5, 10.5, 4.95, 0.85, 0.8, 0x24508c], ['S', 0.4, 6.5, F + K - 0.4, 1.5, 0.9, 0xcfc6b0], ['E', 0.3, 3.9, F + K * 2 - 0.4, 1.3, 0.8, 0xd8d0bc], ['E', 12, 15.6, F + K - 0.4, 1.3, 0.8, 0xd8d0bc], ['S', 0.4, 6.5, F + K * 3 - 0.4, 1.4, 0.7, 0xcfc6b0]],
  boards: [['S', 0.7, 6.3, 4.08, 5.08, 0, 'kyrou', 0.25, 'cloth'], ['E', 0.4, 5.2, 4.25, 4.95, 0, 'trade', 0.2, 'cloth'], ['S', 7.2, 12.1, 1.5, 2.15, 0.08, 'liquor', 0.4], ['E', 0.05, 0.55, 0.1, 2.1, 0.38, 'list', 0.15], ['E', 0.9, 3.9, F + 0.12, F + 1.05, 1.4, 'pest', 0.1], ['E', 10.3, 11.7, 2, 3.3, 0.25, 'moon', 0.8], ['E', 15, 15.8, 0.4, 1.5, 0.24, 'square', 0.6]],
  pictures: {
    kyrou: [560, 130, (g, w, h) => { ground(g, w, h, '#1f6cb0'), says(g, 'ΤΕΝΤΕΣ ΚΥΡΟΥ', w * 0.52, h * 0.4, 440, 'plain', 62, '#eef2f6'), says(g, 'ΧΟΝΔΡΙΚΗ, ΛΙΑΝΙΚΗ', w * 0.27, h * 0.8, 240, 'plain', 22, '#d5e1ee', 400), small(g, w * 0.62, h * 0.74, 190, '#e3ebf3', 15); }],
    trade: [430, 62, (g, w, h) => { ground(g, w, h, '#1f6cb0'), says(g, 'ΧΟΝΔΡΙΚΗ, ΛΙΑΝΙΚΗ', w * 0.27, h * 0.5, 220, 'plain', 24, '#d5e1ee', 400), small(g, w * 0.62, h * 0.36, 150, '#e3ebf3', 16); }],
    liquor: [490, 65, (g, w, h) => { ground(g, w, h, '#5a4632'); const r = dice(5); for (let k = 0; k < 90; k++) (g.fillStyle = ['#8a6b48', '#6d5236', '#a08058', '#4a3827'][Math.floor(4 * r())]), g.fillRect(w * r(), h * r(), 34, 11); (g.fillStyle = '#1b1512'), g.fillRect(40, 10, w - 110, 45), (g.fillStyle = '#e08a3a'), g.beginPath(), g.ellipse(84, 32, 26, 9, 0, 0, 7), g.fill(), says(g, 'LIQUOR STORE', w * 0.55, h * 0.52, 280, 'slab', 38, '#ef8b35'); }],
    list: [60, 200, (g, w, h) => { ground(g, w, h, '#17181a'), says(g, 'ΚΑΒΑ', w / 2, 22, 46, 'plain', 17, '#e9e9e6'), says(g, 'ΠΟΤΩΝ', w / 2, 44, 50, 'plain', 15, '#e9e9e6'); for (let k = 0; k < 6; k++) small(g, 9, 74 + k * 19, 40, k === 1 ? '#e08a3a' : '#a8aaa8', 5); }],
    pest: [330, 100, (g, w, h) => { ground(g, w, h, '#1f6a4e'), (g.fillStyle = '#28407e'), g.fillRect(0, h * 0.62, w, h * 0.38), says(g, 'Pest Protect', w * 0.58, h * 0.24, 220, 'plain', 32, '#a8d64c'), (g.strokeStyle = '#a8d64c'), (g.lineWidth = 5), g.beginPath(), g.arc(38, 27, 15, 0, 7), g.stroke(), small(g, 24, 46, 280, '#d9ead9', 8), small(g, 24, 74, 280, '#dfe6f2', 9); }],
    moon: [140, 130, (g, w, h) => { ground(g, w, h, '#bfc3c6'), (g.fillStyle = '#f7f2ff'), g.beginPath(), g.arc(70, 65, 60, 0, 7), g.fill(), (g.fillStyle = '#c9b5ea'), g.beginPath(), g.arc(78, 65, 50, 0, 7), g.fill(), (g.fillStyle = '#3a3346'), g.beginPath(), g.arc(72, 32, 6, 0, 7), g.fill(), g.fillRect(68, 38, 8, 26), scrawl(g, 21, 46, 74, 56, 22, '#6d5f86', 5, 2); }],
    square: [80, 110, (g, w, h) => { ground(g, w, h, '#f1edf6'), scrawl(g, 3, 14, 30, 50, 40, '#7d6f95', 4, 2); }],
  },
  glows: [['S', 9.4, 1, 2.4, 2.4, 1.6, 0.8], ['E', 11, 1, 2.6, 1.7, 1.4, 2.1]],
};

// ---- K2 Contract Furniture, a black band behind cream pillars, three blocks of balconies with green awnings
const ECRU = 0xe2d8c4, COAL = 0x232426, BOTTLE = 0x5a7d6c;
const kRing = inset([[12.9, -48.4, 2], [22.1, -19.2, 1], [6.4, -14.1, 1], [-2.8, -43.4, 2]], { 0: 4, 1: 1.2, 2: 1.2 }), kW = long(kRing, 2), kS = long(kRing, 1);
const kDoor = entrance('W', 10.2, 12.4, 2.75, { wood: 0x4a2c1c, glass: 0.25, jamb: 0x9a9184, bars: true });
const glassy = { col: ECRU, par: 0.34, rail: 'glass', high: 0.62, tint: 0xc3d2d2 };
const blocks = (k) => [deck([['W', 0, 9.4]], G + H * k, 1.7, glassy), deck([['W', 11.6, 18.6]], G + H * k, 1.7, glassy), deck([['W', 21.4, kW], ['S', 0, kS]], G + H * k, 1.7, glassy)];
const furniture = {
  name: 'martiou-papandreou furniture', at: AT, seed: 19884, levels: 6, gf: G, fh: H, back: 0, first: 9, paint: ECRU, worn: 0.1, ring: kRing, frames: { W: { wall: 2 }, S: { wall: 1 } }, storeys: bare(kRing, 1, 2),
  plain: [['W', 0, null, -0.8, G, 0, 0x2f3031], ['S', 0, null, -0.8, G, 0, 0x2f3031]],
  ...merge(
    { panes: kDoor.panes, boxes: kDoor.boxes },
    homes('W', [[1, 3.4], [5.4, 8], [12.6, 14.4], [15.8, 17.6], [22.6, 24.4], [26, 28.4]], G, H, 5, 17, { shut: 0xe0d9ca }), homes('W', [[10, 10.9], [19.6, 20.5]], G, H, 5, 31, { sill: 1.1 }), homes('S', [[1.2, 3], [4.4, 6.6], [8.2, 10]], G, H, 5, 7, { shut: 0xe0d9ca }),
    ...up(6, blocks),
    {
      panes: [['W', 3.4, 9, 0.12, 2.9, 0.05, BIG, SMALL, 4], ['W', 14.4, 18.4, 0.12, 2.9, 0.05, BIG, SMALL, 3], ['W', 19.4, 23.6, 0.12, 2.9, 0.05, BIG, SMALL, 3], ['W', 24.4, 28.6, 0.12, 2.9, 0.05, BIG, SMALL, 3], ['S', 0.8, 4.4, 0.12, 2.9, 0.05, BIG, SMALL, 3], ['S', 5.2, 10, 0.12, 2.9, 0.05, BIG, SMALL, 3]],
      boxes: [
        ...[[2.2, 3.2], [8.4, 9.3], [13.4, 14.2], [18.5, 19.4], [23.7, 24.6]].map(([a, z]) => ['W', a, z, -0.8, G - 0.2, 0.55, 1.2, 0xd6cbb6]), ['W', kW + 0.2, kW + 1.2, -0.8, G - 0.2, 0.3, 1.2, 0xd6cbb6], ['S', 4.4, 5.1, -0.8, G - 0.2, 0, 0.5, 0x54565a], ['S', kS - 0.6, kS, -0.8, G - 0.2, 0, 1.2, 0xd6cbb6],
        ['W', 0, kW + 1.25, 3.18, 3.98, 0.95, 1.28, COAL], ['S', -1.2, kS, 3.5, 3.98, 0.9, 1.1, COAL], ['S', 0, kS, 2.95, 3.6, 0.1, 0.35, 0xd6cbb6],
        // the pergola on the roof
        ['W', 11.8, 18.4, 21.85, 22, -4, 1.4, 0x7b6a55], ...[12, 18.1].flatMap((u) => [['W', u, u + 0.15, 19.4, 21.9, 1, 1.15, 0x7b6a55], ['W', u, u + 0.15, 19.4, 21.9, -3.8, -3.65, 0x7b6a55]]),
        ['W', 12.7, 13.5, G + 0.4, G + 1, 0.05, 0.4, 0xe4e4e0], ['W', 5, 5.8, G + H + 1.4, G + H + 2, 0.05, 0.4, 0xe4e4e0],
      ],
    }),
  cloths: [[1, 'W', 0.2, 9.2], [2, 'W', 0.2, 9.2], [4, 'W', 1, 9.2], [2, 'W', 11.8, 18.4], [4, 'W', 11.8, 18.4], [3, 'W', 22, 28.8], [5, 'W', 22, 28.8], [3, 'S', 0.5, 10], [5, 'S', 0.5, 10], [1, 'S', 0.5, 10]].map(([k, f, a, z], n) => [f, a, z, G + H * k - 0.3, 1.75, 1.05, n === 9 ? 0xd9d2c0 : BOTTLE]),
  boards: [['W', kW - 1.6, kW + 1, 3.24, 3.92, 1.3, 'k2', 0.6], ['W', kW - 9, kW - 4.4, 3.3, 3.8, 1.3, 'contract', 0.45], ['W', 3.6, 8.2, 3.3, 3.8, 1.3, 'contract', 0.45], ['S', 1.2, 3, 3, 3.56, 0.37, 'plate', 0.3], ['S', 6.6, 8.4, 3, 3.56, 0.37, 'dark', 0.5]],
  pictures: {
    k2: [230, 68, (g, w, h) => { ground(g, w, h, '#232426'), says(g, 'K2', w / 2, h * 0.46, 130, 'tech', 54, '#eceeed'), (g.fillStyle = '#232426'), g.fillRect(70, 22, 34, 3), g.fillRect(70, 32, 34, 3), small(g, 78, 58, 76, '#9a9d9d', 4); }],
    contract: [460, 50, (g, w, h) => { ground(g, w, h, '#232426'), (g.font = "400 32px 'Helvetica Neue', Arial, sans-serif"), (g.fillStyle = '#e9ebea'), (g.textBaseline = 'middle'), (g.textAlign = 'right'), g.fillText('CONTRACT', w * 0.46, h * 0.52, 200), (g.font = "800 32px 'Helvetica Neue', Arial, sans-serif"), (g.textAlign = 'left'), g.fillText('FURNITURE', w * 0.465, h * 0.52, 220); }],
    plate: [180, 56, (g, w, h) => { ground(g, w, h, '#cabfab'), says(g, 'K2', w / 2, h * 0.5, 90, 'tech', 40, '#6d675c'); }], dark: [180, 56, (g, w, h) => { ground(g, w, h, '#cabfab'), (g.fillStyle = '#1d1e20'), g.fillRect(48, 0, 84, h), says(g, 'K2', w / 2, h * 0.5, 74, 'tech', 40, '#f0f2f1'); }],
  },
  street: [['clear', 'W', 8.2, 5.5, 1.5, 'tree'], ['orange', 'W', 0.8, 4.2, 0.9], ['orange', 'W', 10, 4.2, 0.9], ['orange', 'W', 22, 4.2, 0.9]],
  glows: [['W', 21.5, 1.6, 3.2, 2.1, 2, 1.8], ['W', 26.4, 1.6, 3.2, 2.1, 2, 1.8], ['S', 3, 1.6, 3.2, 2.1, 2, 1.8], ['W', 6, 1.6, 3.2, 2.1, 2, 1.8]],
};

// ---- il bagno, black, under blue grey concrete
const SLATE = 0x929ca7, BLACK = 0x26282a;
const bRing = inset([[16.2, 7.7, 1], [31.7, 2.1, 0], [36.5, 16, 0], [20.4, 21, 1]], { 0: 1.2, 3: 1.2 }), bN = long(bRing, 0), bW = long(bRing, 3);
const bDoor = entrance('W', 9.6, 12.2, 3.1, { wood: 0x3a342e, leaves: 2, glass: 0.08, jamb: null }), solid = { col: SLATE, par: 0.95 };
const bagno = {
  name: 'martiou-papandreou bagno', at: AT, seed: 29552, levels: 7, gf: G, fh: H, back: 1, first: 9, paint: 0x9ba3ab, worn: 0.2, ring: bRing, frames: { N: { wall: 0 }, W: { wall: 3 } }, storeys: bare(bRing, 0, 3),
  plain: [['N', 0, null, -0.8, G, 0, BLACK], ['W', 0, null, -0.8, G, 0, BLACK]],
  ...merge(
    { panes: bDoor.panes, boxes: bDoor.boxes },
    homes('N', [[1.2, 3], [4.6, 6.4], [8.4, 9.4], [11, 13.4]], G, H, 5, 19), homes('W', [[1.4, 3.4], [4.8, 6.6], [8.6, 9.8], [11, 12]], G, H, 5, 37),
    ...up(6, (k) => [deck([['N', k % 2 ? 0.6 : 0, bN], ['W', 0, k === 2 || k === 3 ? 7.6 : k === 1 ? 8.6 : bW - 0.6]], G + H * k, 1.8, solid)]),
    {
      panes: [['W', 0.5, 4, 0.12, 2.9, 0.05, BIG, SMALL, 2], ['W', 5.2, 7.4, 0.12, 3.3, 0.05, BIG, SMALL, 2], ['N', 0.8, 3.4, 0.12, 3.3, 0.05, BIG, SMALL, 2], ['N', 4.2, 6.8, 0.12, 2.9, 0.05, BIG, SMALL, 2], ['N', 8.8, 10.9, 0.12, 3.3, 0.05, BIG, SMALL, 2], ['N', 11.9, bN - 0.4, 0.12, 2.8, 0.05, BIG, SMALL, 2]],
      boxes: [
        ['W', -0.4, 0.3, -0.8, G - 0.2, 0.6, 1.25, 0x4c4f52], ...[[4.2, 5], [8.2, 9.1]].map(([a, z]) => ['W', a, z, -0.8, G - 0.2, 0.55, 1.25, 0xbab7ae]), ['W', bW - 0.7, bW, -0.8, G - 0.2, 0, 1.25, 0xc6c3ba], ['N', 11, 11.8, -0.8, 3.98, 0, 0.35, 0x1f2123], ['N', 7, 8.6, 0, 3.98, 0, 0.12, 0x5d6063], ['N', 0, 0.6, -0.8, 3.98, 0, 0.4, 0x4c4f52], ['W', 7.6, 9.6, 0, 3.9, 0, 0.06, 0x39332d], ['W', 6.9, 7.1, G + H * 2, G + H * 4, 1.5, 1.8, SLATE],
        // cabinets of the power company at the corner
        ['N', bN - 0.4, bN + 0.6, -0.6, 1.25, 2, 2.6, 0xd2d1ca], ['N', bN - 1.6, bN - 0.5, -0.6, 1.2, 2, 2.6, 0xc9c8c1], ['W', 1.2, 2.1, -0.6, 1.25, 2, 2.5, 0xd2d1ca],
      ],
    }),
  // the two round balconies at the end
  rounds: [2, 3].flatMap((k) => [['W', 10, 0, 1.7, G + H * k - 0.2, G + H * k, SLATE, -90, 90], ['W', 10, 0, 1.7, G + H * k, G + H * k + 0.55, SLATE, -90, 90, null], ['W', 10, 0, 1.68, G + H * k + 0.9, G + H * k + 0.95, 0x8d949a, -90, 90, null]]),
  boards: [['W', 0.2, 4.1, 3.05, 3.85, 0.12, 'name', 0.6], ['N', 3.8, 7, 3.05, 3.75, 0.12, 'name', 0.6], ['N', bN - 3.6, bN - 0.2, 3.05, 3.75, 0.12, 'name', 0.6], ['W', 4.3, 4.9, 1.1, 2.4, 1.27, 'spray'], ['N', bN - 0.3, bN + 0.5, 0.2, 1.1, 2.62, 'box'], ['W', 1.25, 2.05, 0.3, 1.1, 2.52, 'box']],
  pictures: {
    name: [400, 82, (g, w, h) => { ground(g, w, h, '#202224'), (g.fillStyle = '#c23a32'), g.beginPath(), g.arc(40, 34, 25, Math.PI, 0), g.fill(), (g.fillStyle = '#8d9092'), g.beginPath(), g.arc(40, 40, 25, 0, Math.PI), g.fill(), says(g, 'il bagno', w * 0.58, h * 0.5, 290, 'tech', 66, '#e4e6e6'); }],
    spray: [60, 130, (g, w, h) => { ground(g, w, h, '#bab7ae'), scrawl(g, 51, 6, 10, 46, 40, '#c2453c', 3, 6), scrawl(g, 8, 8, 66, 44, 54, '#3a3a3c', 3, 3); }], box: [80, 90, (g, w, h) => { ground(g, w, h, '#d2d1ca'), scrawl(g, 77, 10, 22, 58, 44, '#c2453c', 4, 4); }],
  },
  glows: [['W', 2.4, 1.6, 3, 2, 2, 1.9], ['N', 5.5, 1.6, 3, 2, 2, 1.9], ['N', 13, 1.6, 3, 2, 2, 1.9]],
};

// ---- Annie's, yellow and red, under flats with ochre railings and plants
const YOLK = 0xe0bd62, GREY = 0x8f897d;
const aRing = inset([[36.5, 16, 0], [45.6, 13.3, 2], [48.5, 22.6, 1], [23.1, 31, 1], [20.4, 21, 0]], { 2: 1.2, 3: 1.2 }), aW = long(aRing, 3), aS = long(aRing, 2);
const aDoor = entrance('W', 0.3, 2.3, 3, { wood: 0x3a2a20, glass: 0.1, light: 0.8, jamb: null });
const annies = {
  name: 'martiou-papandreou annies', at: AT, seed: 29553, levels: 7, gf: G, fh: H, back: 1, first: 9, paint: 0xd9d4c8, worn: 0.1, ring: aRing, frames: { W: { wall: 3 }, S: { wall: 2 } }, storeys: bare(aRing, 2, 3),
  plain: [['W', 0, null, -0.8, G, 0, YOLK], ['S', 0, null, -0.8, G, 0, YOLK]],
  ...merge(
    { panes: aDoor.panes, boxes: aDoor.boxes },
    homes('W', [[0.8, 2.8], [4, 5.6], [6.8, 8.4]], G, H, 5, 41), homes('S', [[1, 3], [4.6, 6.4], [8.4, 9.6], [11.6, 13.8], [15.4, 17], [19, 20.4], [22, 24]], G, H, 5, 43),
    ...up(6, (k) => [deck([['W', 0, aW], ['S', 0, aS]], G + H * k, 1.8, { col: 0xd8d4ca, par: 0.45, rail: 'bars', high: 0.5, tint: 0xd9d5c9 })]),
    {
      panes: [['W', 3.6, 7.6, 0.1, 2.9, 0.08, BIG, BAKERY, 3], ['S', 0.8, 4.4, 0.1, 2.9, 0.08, BIG, BAKERY, 3], ['S', 5.6, 9.6, 0.1, 2.9, 0.08, BIG, BAKERY, 3], ['S', 12, 16, 0.4, 2.7, 0.05, BIG, OFFICE, 3], ['S', 18, 23, 0.4, 2.7, 0.05, BIG, OFFICE, 4]],
      boxes: [
        ['W', 2.4, 3.2, -0.8, G - 0.2, 0.55, 1.25, GREY], ['W', aW + 0.3, aW + 1.2, -0.8, G - 0.2, 0.35, 1.25, GREY], ['S', 9.9, 10.6, -0.8, G - 0.2, 0.55, 1.25, GREY], ['S', 17, 17.7, -0.8, G - 0.2, 0.55, 1.25, GREY], ['W', 3.25, 3.55, -0.4, G - 0.2, 0, 0.3, YOLK], ['W', 7.7, 8.3, -0.4, G - 0.2, 0, 0.3, YOLK], ['S', 4.5, 5.5, -0.4, G - 0.2, 0, 0.5, YOLK],
        ...[['W', 3.55, 7.65], ['S', 0.75, 4.45], ['S', 5.55, 9.65]].flatMap(([f, a, z]) => [[f, a, z, 2.9, 3.05, 0.05, 0.2, 0xa8352a], [f, a, z, 2.2, 2.28, 0.05, 0.18, 0xa8352a], ...[0, 1, 2, 3].map((k) => { const u = a + 0.04 + ((z - a - 0.14) * k) / 3; return [f, u, u + 0.08, 0, 3, 0.05, 0.18, 0xa8352a]; })]), ['W', 0, 2.4, 3, G - 0.2, 0, 0.1, 0x6a2a22],
        ['W', 4.1, 4.16, 3.7, G - 0.2, 1.05, 1.11, 0x3a3532], ['W', 6.9, 6.96, 3.7, G - 0.2, 1.05, 1.11, 0x3a3532],
        ...up(5, (k) => (k === 0 ? [] : [['W', 0.2, aW + 1.6, G + 0.5 + H * k, G + 0.9 + H * k, 1.6, 1.68, 0xbd8a3c], ['S', -1.6, 14, G + 0.5 + H * k, G + 0.9 + H * k, 1.6, 1.68, 0xbd8a3c]])),
      ],
    }),
  cloths: [['S', 0.6, 5.2, 3.75, 2.4, 0.8, 0xb5382c], ['S', 5.4, 10, 3.75, 2.4, 0.8, 0xb5382c], ['W', 0.2, aW, G + H * 3 - 0.35, 1.7, 0.6, 0xd6d0c0], ['S', 1, 8, G + H * 2 - 0.35, 1.7, 0.6, 0xd6d0c0], ['S', 9, 16, G + H * 4 - 0.35, 1.7, 0.6, 0xd6d0c0]],
  boards: [['W', 3.7, 7.4, 2.95, 3.75, 1.12, 'annies', 0.9], ['S', 1.4, 3.8, 2.35, 2.85, 0.22, 'annies', 0.7], ['W', 4.2, 5.4, 2.32, 2.8, 0.2, 'menu', 0.6], ['W', 5.7, 6.9, 2.32, 2.8, 0.2, 'menu', 0.6], ['W', 2.55, 3.05, 1.9, 2.5, 1.27, 'dot', 0.8], ['W', 0.2, aW, G + 0.35, G + 1.15, 1.86, 'green'], ['S', -1.5, 8.5, G + 0.35, G + 1.15, 1.86, 'green']],
  pictures: {
    annies: [370, 80, (g, w, h) => { ground(g, w, h, '#ffd98a'), (g.strokeStyle = '#fff0c4'), (g.lineWidth = 5), g.strokeRect(3, 3, w - 6, h - 6), says(g, "ANNIE'S", w / 2, h * 0.45, 280, 'round', 50, '#a3341f'), says(g, 'GELATO', w / 2, h * 0.85, 120, 'thin', 13, '#a3341f'); }],
    menu: [120, 48, (g, w, h) => { ground(g, w, h, '#ffe2a0'), small(g, 12, 12, 92, '#a3341f', 6), small(g, 12, 28, 80, '#a3341f', 6); }], dot: [50, 60, (g, w, h) => { ground(g, w, h, '#8f897d'), (g.fillStyle = '#e8372a'), g.beginPath(), g.ellipse(25, 30, 22, 27, 0, 0, 7), g.fill(), says(g, 'A', 25, 31, 24, 'round', 26, '#ffe2c0'); }],
    green: [400, 32, (g, w, h) => { ground(g, w, h, '#49553a'); const r = dice(19); for (let k = 0; k < 420; k++) (g.fillStyle = ['#5f7a41', '#3b4f2c', '#7c9352', '#2f3f26', '#a06a4a'][Math.floor(4.2 * r())]), g.beginPath(), g.ellipse(w * r(), h * r(), 7, 3, 3 * r(), 0, 7), g.fill(); }],
  },
  street: [['clear', 'W', 2.4, 7.6, 1.5, 'tree']],
  glows: [['W', 5.4, 1.5, 3.6, 2.8, 2, 1], ['S', 4, 1.6, 3.6, 2.8, 2, 1], ['S', 8, 1.6, 3.4, 2.8, 2, 1]],
};

export const PORTRAITS = { '24_42': { 3805: island, 3806: needle, 29552: bagno, 29553: annies }, '24_41': { 32187: tents, 19884: furniture } };
