// Βασιλίσσης Όλγας and Θεμιστοκλή Σοφούλη, measured on photos of Wednesday, 10 September 2025 (mapillary 814550814549443, 816794157888074, 1344211017312801, 24995691970080631, 1307250754474582) and of Monday, 14 July 2025 (1411793116724383, 725934473743560, 2413614435678358). Their GPS lies some 15 metres too far south-east: which house is which was found from where the corners of the houses stand in the pictures.
import { BIG, CAFE, OFFICE, PHARMACY, SMALL, entrance, ground, says } from './draw.js';

const AT = [1297, 3924];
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
const H = 3;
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

// ---- the glass tower, a good way behind the low portico
const G1 = 5.4, WALL = 0xdcdcd8;
const tRing = [[44.2, -17, 1], [45.5, -9.6, 2], [43.9, -9.3, 1], [45.4, -0.8, 0], [24.8, 3, 1], [21.8, -12.8, 2]], tW = long(tRing, 4);
const tower = {
  name: 'olgas-sofouli tower', at: AT, seed: 14498, levels: 9, gf: G1, fh: H, back: 0, first: 9, paint: WALL, worn: 0.1, ring: tRing, frames: { W: { wall: 4 }, S: { wall: 3 } }, storeys: bare(tRing, 3, 4, 5),
  plain: [['W', 0, null, -0.8, G1, 0, 0x9a9a96]],
  panes: [['W', 1.2, 4.4, G1 + 3.6, G1 + 5.3, 0.06, BIG, OFFICE, 4, 2], ['W', 5.4, 15.4, G1 + 3.6, G1 + 5.5, 0.06, BIG, OFFICE, 9, 2], ...up(6, (k) => [['W', 0.7, tW - 0.6, G1 + H * (k + 2) + 1.4, G1 + H * (k + 2) + 2.9, 0.16, BIG, OFFICE, 11, k + 3]])],
  boxes: [
    ...up(6, (k) => [['W', 0.7, tW - 0.6, G1 + H * (k + 2) - 0.08, G1 + H * (k + 2) + 1.38, 0, 0.18, 0xc3c8cc], ...up(12, (j) => [['W', 0.68 + (j * (tW - 1.34)) / 11, 0.74 + (j * (tW - 1.34)) / 11, G1 + H * (k + 2) - 0.08, G1 + H * (k + 2) + 2.92, 0, 0.21, 0x6d767d]])]),
    ['W', 0, 0.5, G1 + H, G1 + H * 8 + 0.4, 0, 0.25, 0xb5cdbd], ['W', tW - 0.4, tW, G1 + H, G1 + H * 8 + 0.4, 0, 0.25, 0xb5cdbd], ['W', 0, tW, G1 + H * 8 - 0.04, G1 + H * 8 + 0.6, -0.3, 0.3, 0xd4d5d2],
  ],
  boards: [['W', 4.6, 11, G1 + H * 3 + 0.15, G1 + H * 3 + 1.25, 0.3, 'name', 0.6]],
  pictures: { name: [430, 74, (g, w, h) => { ground(g, w, h, '#1f86c6'), says(g, 'ΕΘΝΙΚΗ ΑΣΦΑΛΙΣΤΙΚΗ', w / 2, h * 0.53, 400, 'plain', 44, '#f1f5f8', 800); }] },
};

// ---- the low portico before it, with the blue board
const pMap = [[14.6, -13.3, 2], [17.4, -1, 2], [10.9, 0.4, 1], [8.2, -11.8, 1]], DEEP = 3.8, pRing = inset(pMap, { 2: DEEP }), pW = long(pRing, 2), GREY = 0x77787a;
const pDoors = [entrance('W', 1, 3, 2.9, { wood: 0x7a3f24, glass: 0.1, jamb: 0x8a8a86 }), entrance('W', 4.9, 6.4, 2.9, { wood: 0x7a3f24, glass: 0.2, jamb: 0x4c4c4c })];
const portico = {
  name: 'olgas-sofouli portico', at: AT, seed: 32318, levels: 1, gf: 5.7, fh: H, back: 0, first: 9, paint: 0xb9b9b5, worn: 0.3, ring: pRing, frames: { W: { wall: 2 } }, storeys: {},
  plain: [['W', 0, null, -0.8, 5.7, 0, 0x5d5e60]],
  panes: [...pDoors[0].panes, ...pDoors[1].panes, ['W', 7.2, 9.4, 2.5, 3.6, 0.06, BIG, OFFICE, 2], ['W', 9.9, 12.2, 2.5, 3.6, 0.06, BIG, OFFICE, 2]],
  boxes: [
    ...pDoors[0].boxes, ...pDoors[1].boxes, ['W', 0, pW, 4.1, 5.7, 0, DEEP, GREY], ...[0, 3.9, 7.8, pW - 0.85].map((u, k) => ['W', u, u + 0.85, -0.8, 4.1, DEEP - 0.9, DEEP - 0.04, k ? 0xc9c5bb : 0xdfddd8]), ['W', 0, 0.3, -0.8, 4.1, 0, DEEP - 0.9, 0xa5a49f],
    ['W', 3.7, 4.3, -0.8, 4.1, 0, 0.5, 0x7c4c30], ['W', 6.5, 7.1, -0.8, 4.1, 0, 0.5, 0x7c4c30], ['W', 9.45, 9.85, -0.8, 4.1, 0, 0.5, 0x7c4c30], ['W', 5.3, 6.9, 3.2, 4, 2.6, 2.75, 0x3a2420],
  ],
  boards: [['W', 0, 3.85, 4.05, 5.75, DEEP + 0.04, 'name', 0.7], ['W', 3.95, 12, 4.35, 5.55, DEEP + 0.03, 'letters'], ['W', 7.2, 9.4, -0.1, 2.45, 0.07, 'spray'], ['W', 9.9, 12.2, -0.1, 2.45, 0.07, 'spray2'], ['W', 5.35, 6.85, 3.25, 3.95, 2.78, 'grill', 0.2], ['W', 0.05, 0.8, 0.1, 3, DEEP - 0.01, 'tags'], ['W', 3.95, 4.7, 0.1, 2.8, DEEP - 0.01, 'tags2'], ['W', 7.85, 8.6, 0.6, 2.9, DEEP - 0.01, 'bills'], ['W', pW - 0.8, pW - 0.05, 0.1, 2.8, DEEP - 0.01, 'tags3']],
  pictures: {
    name: [380, 168, (g, w, h) => { ground(g, w, h, '#1f86c6'), (g.textAlign = 'left'), says(g, 'ΕΘΝΙΚΗ', 108, h * 0.32, 168, 'plain', 48, '#f1f5f8', 800), says(g, 'ΑΣΦΑΛΙΣΤΙΚΗ', 184, h * 0.68, 320, 'plain', 48, '#f1f5f8', 800); }],
    letters: [640, 96, (g, w, h) => { ground(g, w, h, '#77787a'), bubbles(g, 31, 30, 14, 250, 64, 5, '#e4e4e0', '#4c4d4f'), bubbles(g, 77, 320, 12, 220, 66, 4, '#e4e4e0', '#4c4d4f'), scrawl(g, 4, 560, 20, 50, 46, '#e4e4e0', 3, 7); }],
    spray: [240, 270, (g, w, h) => { ground(g, w, h, '#4a4c4e'), (g.fillStyle = '#6f8f45'), g.fillRect(0, h * 0.72, w, h * 0.28), bubbles(g, 12, 8, 50, 224, 180, 3, '#c9cac8', '#1d1e20', 7); }], spray2: [250, 270, (g, w, h) => { ground(g, w, h, '#3a3c3e'), bubbles(g, 95, 10, 90, 230, 120, 4, '#d8d8d2', '#1a1b1c', 6), (g.strokeStyle = '#b9b22e'), (g.lineWidth = 8), g.beginPath(), g.moveTo(10, 232), g.quadraticCurveTo(130, 206, 240, 236), g.stroke(); }],
    grill: [160, 75, (g, w, h) => { ground(g, w, h, '#2f2422'), (g.strokeStyle = '#a8352a'), (g.lineWidth = 5), g.strokeRect(5, 5, w - 10, h - 10), small(g, 20, 18, 90, '#d9cfc0', 9), small(g, 20, 42, 70, '#c0463a', 14); }],
    tags: [76, 290, (g, w, h) => { ground(g, w, h, '#dfddd8'), scrawl(g, 8, 6, 20, 62, 50, '#26272a', 4, 5), scrawl(g, 19, 8, 90, 56, 80, '#b8635e', 6, 3), scrawl(g, 27, 8, 220, 56, 50, '#26272a', 3, 4); }], tags2: [76, 270, (g, w, h) => { ground(g, w, h, '#c9c5bb'), scrawl(g, 41, 6, 20, 62, 36, '#b32c3c', 4, 6), scrawl(g, 52, 8, 80, 58, 80, '#2a2b2e', 5, 4), (g.fillStyle = '#7a4a66'), g.fillRect(0, 205, w, 65), bubbles(g, 6, 8, 180, 60, 40, 3, '#e0e0dc', '#26272a', 3); }], tags3: [76, 270, (g, w, h) => { ground(g, w, h, '#c9c5bb'), scrawl(g, 63, 6, 60, 62, 70, '#2a2b2e', 5, 5), scrawl(g, 70, 8, 170, 58, 50, '#5d5e60', 4, 4); }],
    bills: [80, 230, (g, w, h) => { ground(g, w, h, '#c9c5bb'); for (let k = 0; k < 4; k++) (g.fillStyle = k % 2 ? '#c8612c' : '#c9b13a'), g.fillRect(5, 4 + k * 57, 70, 52), (g.fillStyle = '#2f2a28'), g.fillRect(12, 20 + k * 57, 56, 20), small(g, 12, 10 + k * 57, 50, '#2f2a28', 5); }],
  },
  street: [['clear', 'W', 6, 7, 5, 'tree']], glows: [['W', 2, 2, 3.4, 1.8, 1.9, 2], ['W', 8, 2, 3.4, 1.7, 1.8, 1.9]],
};

// ---- Βακάλης, the white house with the wall of blue squares
const G2 = 4.2, F2 = 3.1, WHITE = 0xdedfdd, NAVY = 0x2f4a68;
const vRing = [[22.7, -26.5, 2], [23.8, -20.4, 2], [20.2, -20, 2], [19.8, -21.6, 2], [16.8, -21.3, 2], [16.2, -20.3, 2], [16.2, -14.4, 2], [10.9, -13.7, 1], [9.4, -25.1, 2]], vW = long(vRing, 7), TOP = G2 + F2 * 2;
const vDoor = entrance('W', 6.4, 7.7, 2.7, { wood: 0x2a2624, glass: 0.05, jamb: 0xcfc3a8 });
const school = {
  name: 'olgas-sofouli school', at: AT, seed: 14497, levels: 3, gf: G2, fh: F2, back: 0, first: 9, paint: WHITE, worn: 0.15, ring: vRing, frames: { W: { wall: 7 }, S: { wall: 6 } }, storeys: bare(vRing, 6, 7),
  plain: [['W', 0, 6.2, -0.8, G2, 0, 0x37332f], ['W', 6.2, null, -0.8, G2, 0, 0xd3d1ca], ['S', 0, null, -0.8, TOP, 0, WHITE]],
  ...merge(
    { panes: vDoor.panes, boxes: vDoor.boxes }, ...up(2, (k) => [deck([['W', 0.2, 8.9]], G2 + F2 * k, 1.3, { col: 0xe6e7e5, par: 0.12, slab: 0.5, rail: 'bars', high: 0.85, tint: NAVY })]),
    {
      panes: [...up(2, (k) => [[1, 4], [5, 8.2]].map(([a, z]) => ['W', a, z, G2 + F2 * k + 0.12, G2 + F2 * k + 2.4, 0.05, BIG, OFFICE, 3, k + 1])), ['W', 0.5, 2.9, 0.1, 2.8, 0.06, BIG, CAFE, 3], ['W', 3.3, 5.9, 0.1, 2.8, 0.06, BIG, CAFE, 3], ['W', 8.7, 10.9, 0.3, 2.7, 0.06, BIG, SMALL, 2], ...[3.2, 5.9].map((u) => ['S', u, u + 1.3, G2 + 3.4, G2 + 4.9, 0.14, BIG, OFFICE, 2, 2])],
      boxes: [
        // the wall goes on farther back than the front of the house on the map
        ['S', 5.3, 10.4, -0.8, TOP, -5, 0, WHITE], ['S', 0, 10.4, G2, TOP, 0, 0.08, 0x4a86c4], ['S', 0, 10.4, TOP, TOP + 0.35, -0.2, 0.1, 0xd4d5d2], ['W', 0, vW, TOP, TOP + 0.35, -0.2, 0.06, 0xd4d5d2], ['W', 6, vW, 3.2, G2 + 0.3, 0, 1.2, 0xe2e1dc], ['W', 0, 0.4, -0.8, 3.4, 0, 0.3, 0x4c3a2a], ['W', 3, 3.2, -0.8, 3.4, 0, 0.3, 0x4c3a2a], ['W', 7.9, 8.5, -0.8, 3.2, 0, 0.35, 0xd3c6a8],
        ...[0.2, 1.8, 3.4, 5].flatMap((u) => [['W', u, u + 1.35, -0.4, 0.45, 2.9, 3.4, 0x7e3127], ['W', u + 0.05, u + 1.3, 0.45, 0.95 + (u % 0.3), 2.95, 3.35, 0x5f7c46]]),
      ],
    }),
  cloths: [['W', 1.8, 6, 3.7, 2.3, 0.9, 0x26272a], ['W', 6.6, 11, 3.2, 1.9, 0.7, 0x26272a]],
  boards: [['W', 9.75, 11.05, G2 + 0.5, TOP - 0.15, 0.1, 'banner', 0.15], ['S', 0.1, 1.5, G2 + 0.5, TOP - 0.15, 0.12, 'banner', 0.15], ['S', 1.7, 10.35, G2 + 0.6, TOP - 0.05, 0.1, 'squares', 0.05], ['W', 2.6, 5.2, 2.95, 3.5, 0, 'swirl', 0, 'cloth'], ['W', 8.5, 11, 2.72, 3.12, 0.12, 'laser', 0.7], ['W', 0.4, 6, 3.35, 3.55, 0.5, 'bulbs', 1]],
  pictures: {
    banner: [100, 420, (g, w, h) => { ground(g, w, h, '#2f4a68'), g.save(), g.translate(w / 2, h / 2), g.rotate(-Math.PI / 2), says(g, 'ΒΑΚΑΛΗΣ', -40, -16, 280, 'plain', 56, '#c9d4dc', 800), says(g, 'ΦΡΟΝΤΙΣΤΗΡΙΑ', -40, 28, 280, 'plain', 30, '#c9d4dc', 400), g.restore(); }],
    squares: [480, 300, (g, w, h) => { const r = dice(58), c = ['#1f5a9e', '#2a6cb4', '#3f82c4', '#6fa4d2', '#a9c6de', '#d6e0e6']; for (let y = 0; y < 15; y++) for (let x = 0; x < 24; x++) (g.fillStyle = c[Math.max(0, Math.min(5, Math.floor(5.4 * Math.exp(-(((x - y * 0.9 - 6) / 6) ** 2)) + 1.8 * r() - 0.5)))]), g.fillRect(x * 20, y * 20, 20, 20); }],
    swirl: [220, 50, (g, w, h) => { ground(g, w, h, '#26272a'), scrawl(g, 15, 30, 8, 160, 32, '#dcdcd8', 6, 5); }],
    laser: [250, 40, (g, w, h) => { ground(g, w, h, '#1a1d2a'), says(g, 'LASER', 62, h * 0.54, 96, 'plain', 26, '#b9ccf6', 700), small(g, 128, 15, 100, '#b9ccf6', 11); }], bulbs: [560, 20, (g, w, h) => { ground(g, w, h, '#2a2420'), (g.fillStyle = '#ffd27a'); for (let x = 12; x < w; x += 34) g.beginPath(), g.arc(x, 10, 5, 0, 7), g.fill(); }],
  },
  street: [['clear', 'W', 10, 4, 3.2, 'tree'], ['plane', 'W', 4.6, 4.4, 0.6]], glows: [['W', 3, 1.8, 3, 3, 2, 1.1], ['W', 9.6, 1.4, 2.8, 2, 2.1, 2.3], ['S', 5, 1.5, 6, 0.8, 1, 1.4]],
};

// ---- the tall white flats behind the chestnut trees, with a bare side
const G3 = 4.2, F3 = 3.08;
const cRing = [[2.4, -42.2, 1], [15.6, -45.7, 0], [20.2, -30.8, 2], [9.6, -27.7, 1]], cW = long(cRing, 3), cS = long(cRing, 2);
const flats = {
  name: 'olgas-sofouli flats', at: AT, seed: 14496, levels: 8, gf: G3, fh: F3, back: 0, first: 9, paint: 0xd6d3ca, worn: 0.25, ring: cRing, frames: { W: { wall: 3 }, S: { wall: 2 } }, storeys: bare(cRing, 2, 3),
  plain: [['W', 0, null, -0.8, G3, 0, 0x8f8a80]],
  ...merge(
    homes('W', [[1, 3], [4.4, 6], [7.6, 9.4], [11, 12.4], [13.6, 15.2]], G3, F3, 7, 17), homes('S', [[2.4, 3.6]], G3, F3, 7, 40, { sill: 1, shut: 0xb9bcbc }), homes('S', [[7.4, 8.6]], G3, F3, 7, 8),
    ...up(7, (k) => [deck([['W', 0, cW - 0.2]], G3 + F3 * k, 1.6, { col: 0xe4e2dc, par: 0.12, slab: 0.26, rail: 'bars', high: 0.9, tint: 0xdedfdc }), deck([['S', 6.8, 9.2]], G3 + F3 * k, 0.9, { col: 0xe4e2dc, par: 0.1, rail: 'bars', high: 0.9, tint: 0xb9bcbc })]),
    {
      panes: [['W', 0.8, 5, 0.1, 3, 0.06, BIG, CAFE, 4], ['W', 5.8, 10, 0.1, 3, 0.06, BIG, CAFE, 4], ['W', 10.8, 15.4, 0.1, 3, 0.06, BIG, CAFE, 4]],
      boxes: [
        ...[0.3, 5.7, 11.2, 15.7].map((u) => ['W', u, u + 0.08, G3, G3 + F3 * 7, 1.5, 1.58, 0xe0e1de]), ['W', 0, cW, G3 + F3 * 7 - 0.02, G3 + F3 * 7 + 0.22, -0.2, 1.6, 0xe4e2dc],
        ...[0.7, 1.8, 2.9, 4].map((u) => ['S', u, u + 0.85, 2.7, 3.5, 0, 0.4, 0xdcdcd6]), ['S', 5.4, 5.55, 3.4, G3 + F3 * 6, 0, 0.12, 0x8a8c8c],
        ...[8.2, 9.8, 11.4, 13, 14.6].flatMap((u, k) => [['W', u, u + 1.35, -0.4, 0.45, 3.2, 3.7, 0x7e3127], ['W', u + 0.05, u + 1.3, 0.45, 0.9 + (k % 3) * 0.14, 3.25, 3.65, k % 2 ? 0x5f7c46 : 0x6d7a44], ['W', u, u + 0.07, -0.4, 2.3, 3.1, 3.17, 0x232426]]), ['W', 8.2, 16, 2.25, 2.32, 3.1, 3.17, 0x232426],
      ],
    }),
  cloths: [[1, 0.4, 5, 0xd8d0be], [1, 11, 15.6, 0xcfc6b2], [2, 5.8, 11, 0xd8d0be], [2, 11.2, 15.6, 0xbfb6a2], [3, 0.4, 5.6, 0xd8d0be], [3, 11.2, 15.6, 0xd8d0be], [4, 5.8, 11, 0x7f9cb8], [5, 0.4, 5.6, 0xd8d0be], [5, 11.2, 15.6, 0xcfc6b2], [6, 5.8, 11, 0xd8d0be]].map(([k, a, z, c]) => ['W', a, z, G3 + F3 * k - 0.3, 1.6, 0.9, c]),
  boards: [], pictures: {}, street: [['plane', 'W', 13.4, 4.5, 0.8]],
  glows: [['W', 3, 2, 3, 2.8, 2, 1.2], ['W', 12, 2, 3, 2.8, 2, 1.2]],
};

// ---- Copypaste behind dark pillars, under white balconies
const G4 = 5.2, F4 = 3.1, DARK = 0x494d55, IN = 3.5;
const kMap = [[37.8, 0.6, 2], [39.6, 10.3, 2], [27.1, 12.6, 2], [27.7, 15.5, 0], [12.7, 18.3, 1], [10.4, 5.7, 2]], kRing = inset(kMap, { 4: IN }), kW = long(kRing, 4);
const copies = {
  name: 'olgas-sofouli copies', at: AT, seed: 14499, levels: 5, gf: G4, fh: F4, back: 1, first: 9, paint: 0xd8d6cf, worn: 0.15, ring: kRing, frames: { W: { wall: 4 } }, storeys: bare(kRing, 3, 4, 5),
  plain: [['W', 0, null, -0.8, G4 - 0.4, 0, 0x26272b]],
  ...merge(
    homes('W', [[1.2, 3], [4.6, 6], [7.4, 9.2], [10.4, 11.8]], G4, F4, 3, 29, { o: IN + 0.04 }),
    ...up(4, (k) => [deck([['W', 0, kW]], G4 + F4 * k, IN + 1.4, { col: 0xdededa, par: 0.1, slab: 0.3, rail: 'bars', high: 0.9, tint: 0xe2e3e0 })]),
    {
      panes: [['W', 0.9, 6.2, 0.4, 2.9, 0.06, BIG, SMALL, 4], ['W', 6.9, 9.6, 0.1, 2.9, 0.06, BIG, SMALL, 2], ['W', 9.9, 12.2, 0.4, 2.9, 0.06, BIG, SMALL, 2]],
      boxes: [
        ['W', 0, kW, G4 - 0.4, G4 + F4 * 3, 0, IN, 0xd8d6cf], ...[0.1, 6.1, kW - 0.95].map((u) => ['W', u, u + 0.85, -0.8, G4 - 0.4, IN - 0.4, IN + 0.45, DARK]), ['W', 0.3, 12.4, 3, 3.75, 0, 0.2, 0x1d1e22],
        ...[0.1, 4.2, 8.4, kW - 0.2].map((u) => ['W', u, u + 0.07, G4, G4 + F4 * 3 + 1, IN + 1.3, IN + 1.37, 0xe6e7e4]), ['W', 3.4, 4.3, G4 + 2, G4 + 2.6, IN, IN + 0.4, 0xdcdcd6], ['W', 3.3, 4.2, G4 + F4 * 2 + 2, G4 + F4 * 2 + 2.6, IN, IN + 0.4, 0xdcdcd6],
        // glass that nobody sees through, along part of the rails
        ...[[0, 0.2, 4], [0, 9, 12.6], [1, 0.2, 3], [2, 8.6, 12.6]].map(([k, a, z]) => ['W', a, z, G4 + F4 * k + 0.12, G4 + F4 * k + 0.95, IN + 1.24, IN + 1.29, 0xb7c0be]),
      ],
    }),
  cloths: [['W', 0.4, 6, G4 + F4 * 2 - 0.35, IN + 1.4, 1.1, 0xa9ada6], ['W', 0.5, 12.2, G4 + F4 * 4 - 0.4, 2.8, 0.7, 0xcfc9ba]],
  boards: [['W', 0.4, 6.3, 3.05, 3.7, 0.23, 'copy', 0.35], ['W', 9.9, 12, 2.95, 3.75, 0.24, 'cp', 0.6], ['W', 1, 4.8, 1.9, 2.85, 0.08, 'posters', 0.3], ['W', 11, 12.2, 0.3, 2.85, 0.09, 'tall', 0.3], ['W', 6.6, 11.6, G4 + 0.1, G4 + 1.25, IN + 1.45, 'speech', 0.1], ['W', 8.4, 9.6, G4 + 1.25, G4 + 1.95, IN + 1.45, 'ring', 0.1], ['W', 8, 12.2, G4 + F4 * 2 + 1.55, G4 + F4 * 2 + 2.3, IN + 0.12, 'physio', 0.05]],
  pictures: {
    copy: [520, 58, (g, w, h) => { ground(g, w, h, '#1d1e22'), says(g, 'COPY', 72, h * 0.53, 110, 'plain', 38, '#c9cbcc', 800), says(g, 'PASTE', 186, h * 0.53, 112, 'plain', 38, '#c9cbcc', 400), small(g, 270, 22, 230, '#a9abac', 14); }], cp: [180, 70, (g, w, h) => { ground(g, w, h, '#1d1e22'), says(g, 'cp', w / 2, h * 0.42, 90, 'round', 66, '#cf3240', 800); }],
    posters: [340, 85, (g, w, h) => { ground(g, w, h, '#2a2b2e'); ['#a8893a', '#7a9a48', '#3f6aa8', '#b0503a', '#8a8d44'].forEach((c, k) => { (g.fillStyle = c), g.fillRect(4 + k * 67, 5, 62, 75), scrawl(g, 90 + k, 12 + k * 67, 16, 46, 44, '#e0d8c0', 3, 5); }); }], tall: [110, 230, (g, w, h) => { ground(g, w, h, '#2a2b2e'), (g.fillStyle = '#d8d4cc'), g.fillRect(8, 6, 94, 90), (g.fillStyle = '#b83a34'), g.beginPath(), g.ellipse(54, 50, 18, 38, 0.6, 0, 7), g.fill(); for (let k = 0; k < 3; k++) small(g, 20, 108 + k * 16, 66, '#d8d4cc', 7); (g.fillStyle = '#c0563a'), g.fillRect(8, 164, 94, 24), (g.fillStyle = '#5a9ab8'), g.fillRect(8, 188, 94, 36); }],
    speech: [430, 100, (g, w, h) => { ground(g, w, h, '#dfe1e4'), says(g, 'Λογοθεραπεία - Εργοθεραπεία', w / 2, 20, 400, 'round', 27, '#2b4a94', 700), says(g, 'Ψυχολογική Υποστήριξη', w / 2, 48, 340, 'round', 27, '#2b4a94', 700), (g.fillStyle = '#2b4a94'), g.fillRect(0, 66, w, 34), small(g, 16, 78, 110, '#e4e8f0', 9), small(g, 180, 73, 200, '#e4e8f0', 7), small(g, 160, 87, 240, '#e4e8f0', 7); }],
    ring: [100, 60, (g, w, h) => { ground(g, w, h, '#d8d6cf'), (g.strokeStyle = '#2b4a94'), (g.lineWidth = 9), g.beginPath(), g.arc(50, 58, 42, 3.14, 6.29), g.stroke(), (g.strokeStyle = '#d0823a'), (g.lineWidth = 5), g.beginPath(), g.arc(50, 58, 31, 3.14, 6.29), g.stroke(); }], physio: [340, 60, (g, w, h) => { ground(g, w, h, '#c9ccd0'), says(g, 'ΦΥΣΙΚΟΘΕΡΑΠΕΙΑ', w * 0.52, h * 0.36, 300, 'plain', 30, '#7d8690', 600), small(g, 110, 44, 130, '#7d8690', 7); }],
  },
  street: [['clear', 'W', 6, 7, 5, 'tree']], glows: [['W', 3.4, 1.8, 3.2, 2.2, 2.2, 2], ['W', 10, 1.8, 3.2, 2.2, 2.1, 1.9]],
};

// ---- the next flats, of which only the balconies with orange awnings are seen
const G5 = 4.2;
const oRing = [[40.8, 13.1, 2], [41.9, 18.7, 2], [42.7, 18.6, 2], [43.8, 24.9, 2], [43.1, 25, 2], [43.4, 26.9, 1], [42.5, 27.1, 2], [43, 29.8, 1], [41.9, 30, 2], [42.5, 32.9, 1], [21.7, 36.7, 1], [20.8, 31.6, 1], [15.4, 32.6, 1], [12.7, 18.3, 0]], oW = long(oRing, 12);
const oDoor = entrance('W', 6.6, 8.2, 2.8, { wood: 0x5a5f63, glass: 0.1, jamb: 0xc9c5ba });
const orange = {
  name: 'olgas-sofouli orange', at: AT, seed: 14500, levels: 7, gf: G5, fh: H, back: 0, first: 9, paint: 0xd9d6cd, worn: 0.2, ring: oRing, frames: { W: { wall: 12 } }, storeys: bare(oRing, 12, 13), plain: [['W', 0, null, -0.8, G5, 0, 0xa9a69d]],
  ...merge(
    { panes: oDoor.panes, boxes: oDoor.boxes }, homes('W', [[1, 2.8], [4.4, 6], [8, 9.8], [11.6, 13.4]], G5, H, 6, 52), ...up(6, (k) => [deck([['W', 0, oW]], G5 + H * k, 1.5, { col: 0xe4e2dc, par: 0.3, rail: 'bars', high: 0.65, tint: 0xdedfdc })]),
    { panes: [['W', 0.6, 5.9, 0.2, 2.9, 0.06, BIG, SMALL, 4], ['W', 8.9, 14, 0.2, 2.9, 0.06, BIG, SMALL, 4]], boxes: [['W', 0.4, 6.1, 3.05, 3.7, 0, 0.2, 0x55585c], ['W', 8.7, 14.2, 3.05, 3.7, 0, 0.2, 0x55585c]] }),
  cloths: [[1, 0.4, 7, 0xc7c0b0], [2, 0.4, 7, 0xbd5a38], [2, 7.4, 14, 0xc7c0b0], [3, 7.4, 14, 0xc7c0b0], [4, 0.4, 14, 0xc4683f], [5, 0.4, 7, 0xbd5a38], [5, 7.4, 14, 0xbd5a38]].map(([k, a, z, c]) => ['W', a, z, G5 + H * k - 0.3, 1.5, 0.8, c]),
  boards: [], pictures: {},
  glows: [['W', 3.2, 1.3, 2.8, 2.2, 2, 1.7], ['W', 11.4, 1.3, 2.8, 2.2, 2, 1.7]],
};

// ---- the cream house across, with the old pharmacy at its corner
const G6 = 4, F6 = 2.95, SLAB = 0xb79a92;
const mRing = [[-38.9, -26, 1], [-18.2, -31.4, 1], [-7.3, -9.4, 1], [-31.8, -4, 2]], mE = long(mRing, 1), mS = long(mRing, 2);
const mDoor = entrance('S', 14, 15.6, 2.8, { wood: 0x5a4a3c, glass: 0.1, jamb: 0xbdb5a4 });
const chemist = {
  name: 'olgas-sofouli chemist', at: AT, seed: 11084, levels: 8, gf: G6, fh: F6, back: 0, first: 9, paint: 0xd6cfba, worn: 0.15, ring: mRing, frames: { E: { wall: 1 }, S: { wall: 2 } }, storeys: bare(mRing, 1, 2), plain: [['S', 0, null, -0.8, G6 - 0.3, 0, 0xc4c0b4], ['E', 0, null, -0.8, G6 - 0.3, 0, 0xb5b1a6]],
  ...merge(
    { panes: mDoor.panes, boxes: mDoor.boxes }, homes('S', [[20.6, 22]], G6, F6, 7, 13, { sill: 0.9, shut: 0x6a4636 }), homes('S', [[1.4, 2.8], [5, 6.4], [9, 10.4], [12.4, 13.8], [16, 17.2]], G6, F6, 7, 61, { shut: 0x6f665e }), homes('E', [[1.6, 3], [5, 6.6], [9, 10.4], [13, 14.6], [17.4, 19], [21.4, 23]], G6, F6, 7, 71, { shut: 0x6a4636 }),
    ...up(7, (k) => [deck([['E', 1, 11]], G6 + F6 * k, 1.4, { col: SLAB, par: 0.1, rail: 'bars', high: 0.9, tint: 0x4c4a4a }), deck([['E', 12.4, 23.6]], G6 + F6 * k, 1.4, { col: SLAB, par: 0.1, rail: 'bars', high: 0.9, tint: 0x4c4a4a }), deck([['S', 11.8, 18]], G6 + F6 * k, 1.1, { col: 0xcfc8b6, par: 0.08, rail: 'bars', high: 0.9, tint: 0x8c8a86 }), deck([['S', 0.8, 7.4]], G6 + F6 * k, 1.1, { col: 0xcfc8b6, par: 0.08, rail: 'bars', high: 0.9, tint: 0x8c8a86 })]),
    {
      panes: [['S', 16.6, 20.3, 0.7, 2.8, 0.06, BIG, PHARMACY, 3], ['S', 21.6, 23.2, 0.05, 2.7, 0.06, BIG, PHARMACY, 1], ['E', 0.6, 5, 0.4, 2.8, 0.06, BIG, PHARMACY, 4], ['E', 6, 11, 0.2, 2.8, 0.06, BIG, SMALL, 4], ['E', 12, 17, 0.2, 2.8, 0.06, BIG, SMALL, 4], ['E', 18, 23.6, 0.2, 2.8, 0.06, BIG, SMALL, 4], ['S', 1, 6, 0.4, 2.8, 0.06, BIG, SMALL, 4], ['S', 7.4, 12.6, 0.4, 2.8, 0.06, BIG, SMALL, 4]],
      boxes: [['S', 16.4, mS + 0.6, 3, 3.65, 0, 0.6, 0x4b4d50], ['E', -0.6, 11.2, 3, 3.65, 0, 0.6, 0x4b4d50], ['S', 20.5, 21.3, 0.3, 2.7, 0, 0.12, 0xdfe0dc], ['S', 21.4, 21.6, -0.4, 2.8, 0, 0.14, 0x4a4d4e], ['S', 23.2, 23.4, -0.4, 2.8, 0, 0.14, 0x4a4d4e], ['S', 22.6, 23.9, G6 - 0.02, G6 + 0.68, 0.02, 0.1, 0xa3a05a], ['E', 11.6, 24, 3, 3.6, 0, 0.3, 0x5d5a55], ['S', 0.6, 13, 3, 3.6, 0, 0.3, 0x5d5a55]],
    }),
  boards: [['S', 16.8, 25, 3.08, 3.58, 0.63, 'band', 0.35], ['S', 23.8, 24.9, 2, 3.05, 0.75, 'cross', 1], ['E', 0.1, 1.1, 2, 3.05, 0.75, 'cross', 1], ['S', 20.55, 21.25, 1.7, 2.5, 0.14, 'sheet', 0.1]],
  pictures: {
    band: [620, 38, (g, w, h) => { ground(g, w, h, '#4b4d50'), says(g, 'ΦΑΡΜΑΚΕΙΟ στο ΝΤΕΠΩ από το 1930', w / 2, h * 0.53, 520, 'plain', 27, '#d8dadb', 700); }], cross: [84, 80, (g, w, h) => { ground(g, w, h, '#26362c'), (g.fillStyle = '#6ff0b0'), g.fillRect(29, 4, 26, 72), g.fillRect(6, 27, 72, 26); }], sheet: [60, 70, (g, w, h) => { ground(g, w, h, '#dfe0dc'), (g.fillStyle = '#4f9cb4'), g.fillRect(8, 8, 44, 40), small(g, 8, 56, 44, '#6d7072', 6); }],
  },
  glows: [['S', 22, 1.5, 3, 1.4, 2.6, 1.9], ['E', 3, 1.5, 3, 1.4, 2.6, 1.9], ['E', 14, 1.4, 2.8, 2.3, 2, 1.6], ['S', 9, 1.4, 2.8, 2.3, 2, 1.6]],
};

export const PORTRAITS = { '26_42': { 14498: tower, 32318: portico, 14497: school, 14496: flats, 14499: copies, 14500: orange, 11084: chemist } };
