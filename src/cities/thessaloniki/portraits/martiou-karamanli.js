// 25ης Μαρτίου και Κωνσταντίνου Καραμανλή, measured on panoramas of Saturday, 23 May 2026 (mapillary 2262420661194438, 2170643507113712, 1277595174546422, 1677076776887817, 2026121418114729) and of Sunday, 9 August 2026 (1538488084202340, 1551015399822657, 1564171918837392, 1057076763722443, 1743265566799203, 1286836643391117): what was shut that day is open here.
import { BIG, CAFE, OFFICE, PHARMACY, SMALL, entrance, ground, says } from './draw.js';

const AT = [1988, 3366], TOOLS = 12;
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
const block = (g, w, h, text, x, y, wide, size, col, weight = 800) => says(g, text, w * x, h * y, wide, 'plain', size, col, weight);
const H = 3;
/** All pictures of a house a little smaller than they are drawn: eight houses share one sheet. */
const less = (pictures, k = 0.84) => Object.fromEntries(Object.entries(pictures).map(([name, [w, h, draw]]) => [name, [Math.round(w * k), Math.round(h * k), (g) => (g.scale(k, k), draw(g, w, h))]]));

// ---- the filling station and car park under light green awnings
const BLUE = 0x22397f, WHITE = 0xe2e1dc, G1 = 4.5;
const pRing = [[-23.3, 38.3, 2], [-23.6, 33.9, 0], [-10.6, 29.5, 1], [-8.9, 55.2, 0], [-20.8, 55.9, 2], [-21.2, 48.7, 2], [-30.9, 49.2, 2], [-31.4, 38.7, 2]], pE = long(pRing, 2);
const pump = (u) => [['E', u, u + 0.9, -0.4, 1.9, 1.9, 2.4, 0xdfe2e6], ['E', u - 0.03, u + 0.93, 1.35, 2.05, 1.87, 2.43, BLUE], ['E', u - 0.4, u + 1.3, -0.5, 0.14, 1.6, 2.7, 0xb9b7ae]];
const station = {
  name: 'martiou-karamanli station', at: AT, seed: 30722, levels: 5, gf: G1, fh: 2.95, back: 0, first: 9, paint: 0xd3cfc4, worn: 0.2, ring: pRing,
  // TN and TS: the two sides of the totem at the kerb
  frames: { E: { wall: 2 }, TN: { wall: 2, from: [24.4, 4.3], to: [24.4, 2.5] }, TS: { wall: 2, from: [23.9, 2.5], to: [23.9, 4.3] } }, storeys: bare(pRing, 2),
  plain: [['E', 0, null, -0.8, G1, 0, 0xc9cbd0]],
  ...merge(
    homes('E', [[1, 2.6], [4, 6], [7.6, 9], [10.6, 12.4], [14, 16], [17.6, 19], [20.6, 22.4], [23.6, 24.8]], G1, 2.95, 4, 15, { shut: 0xd9d6cc }),
    ...up(4, (k) => [deck([['E', 0, pE]], G1 + 2.95 * k, 1.6, { col: WHITE, par: 0.08, rail: 'bars', high: 0.9, tint: 0xeceae4 })]),
    {
      panes: [['E', 10.6, 16.8, 0.1, 3, 0.06, BIG, SMALL, 5]],
      boxes: [
        ['E', 17.8, 25.6, 3.45, 4.2, 0, 0.35, BLUE], ['E', 3.6, 17.8, 3.45, 4.2, 0, 0.2, BLUE], ...[[17.2, 17.9], [21.5, 22], [25.3, pE], [9.9, 10.4], [5.1, 5.6]].map(([a, z]) => ['E', a, z, -0.8, 3.45, 0, 0.4, 0xd5d8dc]), ['E', 0, 0.4, -0.8, G1 - 0.2, 0, 0.3, 0xb8a98c],
        ['E', 1.2, 5, 0.6, 2.7, 1.3, 1.6, 0xdadbdc], ['E', 1.4, 1.7, -0.4, 0.7, 1.35, 1.55, 0x9c9ea0], ['E', 4.5, 4.8, -0.4, 0.7, 1.35, 1.55, 0x9c9ea0], ...pump(8), ...pump(11.6), ...pump(15), ['E', 16.9, 17.7, -0.2, 1.7, 0.5, 1.1, 0x2b2d31],
        ['TN', 0, 1.8, -0.5, 6.4, -0.5, 0, BLUE], ['TN', -0.1, 1.9, -0.6, 0.35, -0.6, 0.1, 0x1c2f6c],
      ],
    }),
  cloths: [['E', 3.8, 10.6, 4.3, 3, 0.75, 0x2b448f], ['E', 10.7, 17.6, 4.3, 3, 0.75, 0x2b448f], ...[[1, 0.4, 5, 0xc4c0b2], [1, 5.2, 9.6, 0x4a9a86], [1, 9.8, 14.2, 0x4a9a86], [1, 14.6, 19, 0x9fae84], [1, 20.4, 25, 0x9fae84], [2, 3, 8, 0x8dab7c], [2, 8.2, 13, 0x8dab7c], [2, 15, 20, 0x9fae84], [2, 20.4, 25, 0x9fae84], [3, 5, 10, 0x9fae84], [3, 10.4, 15, 0x9fae84], [3, 17, 24, 0x9fae84]].map(([k, a, z, c]) => ['E', a, z, G1 + 2.95 * k - 0.3, 1.6, 0.95, c])],
  boards: [['E', 18, 25.4, 3.5, 4.15, 0.37, 'parking', 0.6], ['E', 22, 25.3, -0.1, 3.4, 0.08, 'roller'], ['E', 17.9, 21.5, -0.1, 3.4, 0.06, 'cave', 0.08], ['E', 5.6, 9.9, -0.1, 3.4, 0.06, 'cave', 0.08], ['E', 1.35, 4.85, 0.75, 2.55, 1.63, 'screen', 0.9], ['E', 16.8, 17.9, 2.2, 3.2, 0.44, 'blink', 0.9], ...[8, 11.6, 15].map((u) => ['E', u + 0.05, u + 0.85, 0.35, 1.95, 2.46, 'pump', 0.35]), ['TN', 0, 1.8, 0.35, 6.3, 0.03, 'totem', 0.6], ['TS', 0, 1.8, 0.35, 6.3, 0.03, 'totem', 0.6]],
  pictures: {
    parking: [560, 50, (g, w, h) => { ground(g, w, h, '#22397f'), (g.fillStyle = '#e9edf5'), g.beginPath(), g.arc(150, h / 2, 21, 0, 7), g.fill(), (g.fillStyle = '#22397f'), g.fillRect(137, 22, 26, 11), g.fillRect(142, 15, 16, 9), (g.font = "600 32px 'Helvetica Neue', Arial, sans-serif"), (g.fillStyle = '#e9edf5'), (g.textAlign = 'left'), (g.textBaseline = 'middle'), g.fillText('PARKING', 186, h * 0.53, 200); }],
    roller: [230, 240, (g, w, h) => { ground(g, w, h, '#8f9396'), (g.fillStyle = 'rgba(0,0,0,.2)'); for (let y = 0; y < h; y += 26) g.fillRect(0, y, w, 3); (g.fillStyle = 'rgba(0,0,0,.18)'), g.fillRect(0, 0, w, 34); }],
    cave: [220, 210, (g, w, h) => { const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#0f1114'), f.addColorStop(0.7, '#24272b'), f.addColorStop(1, '#4a4a48'), (g.fillStyle = f), g.fillRect(0, 0, w, h), (g.fillStyle = '#cfd8de'), g.fillRect(56, 40, 40, 4), g.fillRect(130, 58, 26, 3), (g.fillStyle = '#17191c'), g.fillRect(150, 90, 40, h); }],
    screen: [350, 180, (g, w, h) => { const f = g.createLinearGradient(0, 0, w, h); f.addColorStop(0, '#5fc3ec'), f.addColorStop(1, '#b79be0'), (g.fillStyle = f), g.fillRect(0, 0, w, h), (g.fillStyle = '#f4f6fa'), g.beginPath(), g.ellipse(92, 116, 62, 17, 0, 0, 7), g.ellipse(92, 100, 36, 17, 0, 0, 7), g.fill(), (g.fillStyle = '#23262c'), g.beginPath(), g.arc(56, 130, 10, 0, 7), g.arc(128, 130, 10, 0, 7), g.fill(), small(g, 178, 48, 140, '#23356b', 11), small(g, 178, 76, 120, '#23356b', 9), small(g, 178, 98, 130, '#23356b', 9); }],
    blink: [110, 100, (g, w, h) => { ground(g, w, h, '#1a2ec4'), (g.strokeStyle = '#e8ecff'), (g.lineWidth = 7), g.beginPath(), g.arc(w / 2, 42, 18, 0.4, 5.2), g.stroke(), small(g, 20, 76, 70, '#e8ecff', 8); }],
    pump: [80, 160, (g, w, h) => { ground(g, w, h, '#dfe2e6'), (g.fillStyle = '#22397f'), g.fillRect(0, 0, w, 46), (g.fillStyle = '#10151c'), g.fillRect(12, 56, 56, 30), (g.fillStyle = '#2f9ad6'), g.fillRect(0, 128, w, 12), (g.fillStyle = '#24272b'); for (const x of [16, 36, 56]) g.fillRect(x, 96, 8, 26); }],
    // the prices are changed every day: only lines of light
    totem: [180, 595, (g, w, h) => {
      ground(g, w, h, '#22397f'), (g.fillStyle = '#e8edf3'), g.beginPath(), g.moveTo(0, 0), g.lineTo(w, 0), g.lineTo(w, 70), g.bezierCurveTo(90, 110, 40, 190, 30, h), g.lineTo(0, h), g.fill(), (g.strokeStyle = '#3a9bd8'), (g.lineWidth = 12), g.beginPath(), g.moveTo(w, 78), g.bezierCurveTo(98, 118, 48, 194, 38, h), g.stroke(), says(g, 'ελίν', w * 0.5, 42, 130, 'fat', 50, '#22397f');
      (g.strokeStyle = '#eef2f7'), (g.lineWidth = 8), g.beginPath(), g.arc(112, 176, 27, 0.6, 5.6), g.stroke(), (g.fillStyle = '#eef2f7'), g.beginPath(), g.moveTo(98, 172), g.lineTo(110, 190), g.lineTo(138, 158), g.lineTo(111, 178), g.fill(), small(g, 62, 224, 104, '#c9d4e6', 7); for (const y of [258, 296, 334]) small(g, 60, y + 6, 34, '#9fd0ee', 6), (g.fillStyle = '#121a30'), g.fillRect(100, y, 68, 26), small(g, 106, y + 8, 56, '#f2f5fa', 11);
    }],
  },
  street: [['clear', 'E', 12, 4, 7, 'tree'], ['clear', 'E', 22, 4, 4, 'tree'], ['clear', 'E', 12, 3, 6, 'stuff']],
  glows: [['E', 14, 2, 3.8, 2, 2.1, 2.4], ['E', 8, 2, 3.6, 2, 2.1, 2.4], ['E', 21, 1.6, 3.2, 2, 2.1, 2.4]],
};

// ---- the pointed cream house with the ironmonger's in the point
const BUTTER = 0xe0d6bd, FASCIA = 0xe3d7b6, G2 = 3.7;
const nRing = [[-15.7, 19.3, 1], [-11.2, 21.1, 1], [-10.6, 29.5, 0], [-20, 32.6, 0], [-23.8, 22, 1]], nC = long(nRing, 0), nE = long(nRing, 1), nN = long(nRing, 4);
const curved = (k) => ({ col: FASCIA, par: 0.05, rail: 'bars', high: 0.95, tint: k ? 0x3a3734 : 0x8c6c48 });
const nDoor = entrance('N', 7, 8.3, 2.7, { wood: 0x4b463f, glass: 0.1, jamb: null });
const point = {
  name: 'martiou-karamanli point', at: AT, seed: 30721, levels: 5, gf: G2, fh: H, back: 0, first: 9, paint: BUTTER, worn: 0.15, ring: nRing, frames: { C: { wall: 0 }, E: { wall: 1 }, N: { wall: 4 } }, storeys: bare(nRing, 0, 1, 4),
  plain: [['C', 0, null, -0.8, G2, 0, 0xbdbab3], ['E', 0, null, -0.8, G2, 0, 0x4a4038], ['N', 0, null, -0.8, G2, 0, 0xb0aca4]],
  ...merge(
    { panes: nDoor.panes, boxes: nDoor.boxes }, homes('C', [[1.6, 3.2]], G2, H, 4, 3, { shut: 0xe8e5dc }), homes('E', [[6.4, 7.6]], G2, H, 4, 6), homes('E', [[3.6, 4.8]], G2, H, 4, 9, { sill: 0.9 }), homes('E', [[1, 2.2]], G2, H, 4, 12), homes('N', [[1, 2]], G2, H, 4, 21, { sill: 0.9, shut: 0x5b3b2e }), homes('N', [[3.2, 4.2], [6.2, 7.4]], G2, H, 4, 27, { shut: 0x5b3b2e }),
    ...up(4, (k) => [deck([['E', k ? 5.6 : 0, nE], ['C', 0, nC], ['N', 0, k ? 1.4 : nN]], G2 + H * k, 1.25, curved(k)), ...(k ? [deck([['E', 0.2, 2.8]], G2 + H * k, 0.9, curved(k)), deck([['N', 5.4, 8.2]], G2 + H * k, 0.9, curved(k))] : [])]),
    {
      panes: [['C', 1.5, 2.2, 0.05, 2.75, 0.05, BIG, TOOLS, 1], ['C', 2.2, 3.2, 0.05, 2.75, 0.05, BIG, TOOLS, 1], ['N', 0.35, 1.8, 0.3, 2.7, 0.05, BIG, TOOLS, 1], ['N', 2.3, 4, 0.3, 2.7, 0.05, BIG, TOOLS, 1], ['E', 5.6, 8, 0.3, 2.7, 0.05, BIG, TOOLS, 1], ['E', 0.5, 4.6, 0.9, 2.7, 0.05, BIG, CAFE, 3]],
      boxes: [
        ['C', 0, 1.4, -0.8, 2.8, 0, 0.12, 0xc9c7c1], ['C', 3.25, nC, -0.8, 2.8, 0, 0.12, 0xc9c7c1], ['C', 1.4, 1.52, 0, 2.8, 0.04, 0.12, 0xe9e8e4], ['C', 2.16, 2.26, 0, 2.8, 0.04, 0.12, 0xe9e8e4], ['C', 3.16, 3.28, 0, 2.8, 0.04, 0.12, 0xe9e8e4], ['N', 1.85, 2.25, -0.8, 2.8, 0, 0.12, 0xc9c7c1], ['N', 0, 0.32, -0.8, 2.8, 0, 0.12, 0xc9c7c1], ['N', 4.05, 4.5, -0.8, 2.8, 0, 0.12, 0xc9c7c1], ['E', 8, nE, -0.8, 2.8, 0, 0.12, 0xc9c7c1], ['E', 4.7, 5.5, -0.8, 2.9, 0, 0.1, 0x2a2826],
        // the terrace of wood and glass
        ['E', 0.1, 4.7, -0.4, 0.95, 2, 2.12, 0x8a5a34], ['E', 0.1, 0.2, -0.4, 2.7, 2, 2.12, 0x5e3f28], ['E', 4.6, 4.72, -0.4, 2.7, 2, 2.12, 0x5e3f28], ['E', 4.6, 4.72, -0.4, 0.95, 0.1, 2.1, 0x8a5a34], ['E', 1.2, 2.2, -0.5, 1.25, 3, 3.6, 0xc9c7bf], ['E', 2.6, 3.5, -0.5, 1.2, 3, 3.6, 0xb5b0a6], ['C', 0.3, 1.1, G2 + 1.9, G2 + 2.45, 0, 0.4, 0xe4e3de],
      ],
    }),
  cloths: [['E', 0, 4.9, 3.45, 2.5, 0.7, 0xd1cabb], ['E', 5.2, 8.2, 3.5, 0.8, 0.35, 0xd2643a], ['C', 0.2, 4.6, G2 + H - 0.3, 1.25, 0.5, 0xb9a88c], ['E', 5.8, 8.3, G2 + H * 2 - 0.3, 1.2, 0.5, 0xb9a88c]],
  boards: [['C', 0.15, nC - 0.05, 2.82, 3.6, 0.14, 'garden', 0.35], ['N', 0.05, 1.75, 2.82, 3.6, 0.14, 'damp', 0.35], ['N', 1.8, 4, 2.82, 3.6, 0.14, 'iron', 0.35], ['N', 4.05, 5.9, 2.82, 3.6, 0.14, 'drill', 0.35], ['E', 4.8, 5.45, 0.2, 2.8, 0.12, 'tall', 0.2], ['C', 2.3, 3.1, 0.6, 2.1, 0.07, 'notes', 0.15], ['N', 4.7, 6.7, -0.1, 2.75, 0.05, 'shut'], ['N', 2.35, 3.95, 0.4, 1.6, 0.07, 'net', 0.1], ['E', 1.25, 2.15, 0.1, 1.15, 3.62, 'box']],
  pictures: {
    garden: [470, 80, (g, w, h) => { ground(g, w, h, '#cf5a2c'), block(g, w, h, 'ΜΗΧΑΝΗΜΑΤΑ ΚΗΠΟΥ', 0.5, 0.2, 250, 19, '#f3e6d8'), block(g, w, h, 'ΧΡΩΜΑΤΑ - ΕΡΓΑΛΕΙΑ', 0.5, 0.48, 250, 19, '#f3e6d8'), block(g, w, h, 'ΒΡΥΣΕΣ - ΦΙΛΤΡΑ ΝΕΡΟΥ', 0.5, 0.76, 280, 19, '#f3e6d8'), (g.strokeStyle = '#f0d9c0'), (g.lineWidth = 5), g.beginPath(), g.arc(w - 44, 22, 12, 0, 7), g.moveTo(w - 44, 34), g.lineTo(w - 44, 70), g.moveTo(w - 44, 58), g.lineTo(w - 32, 58), g.stroke(), scrawl(g, 3, 16, 14, 70, 34, '#5b1f12', 4, 4); }],
    damp: [180, 80, (g, w, h) => { ground(g, w, h, '#c9502e'), small(g, 20, 14, 130, '#f0dfd0', 12), block(g, w, h, 'ΜΟΝΩΤΙΚΑ', 0.55, 0.52, 120, 19, '#f0dfd0'), block(g, w, h, 'ΣΤΕΓΑΝΩΤΙΚΑ', 0.55, 0.8, 140, 19, '#f0dfd0'); }],
    iron: [230, 80, (g, w, h) => { ground(g, w, h, '#1f58a8'), block(g, w, h, 'ΣΙΔΗΡΙΚΑ - ΚΛΕΙΔΙΑ', 0.5, 0.3, 206, 22, '#eef2f8'), block(g, w, h, 'ΦΙΛΤΡΑ ΝΕΡΟΥ', 0.5, 0.7, 160, 22, '#eef2f8'); }],
    drill: [200, 80, (g, w, h) => { ground(g, w, h, '#1f2125'), says(g, 'DeWALT', w / 2, h * 0.34, 176, 'fat', 38, '#eab52a'), block(g, w, h, 'ΕΡΓΑΛΕΙΑ', 0.5, 0.78, 130, 20, '#eab52a'); }],
    tall: [66, 260, (g, w, h) => { ground(g, w, h, '#1f2125'), g.save(), g.translate(w / 2, h / 2), g.rotate(-Math.PI / 2), says(g, 'DeWALT', 0, 0, 210, 'fat', 44, '#eab52a'), g.restore(); }],
    notes: [80, 150, (g, w, h) => { ground(g, w, h, '#2f2d2b'); for (const [x, y, c, q] of [[8, 8, '#e9e8e2', 40], [36, 40, '#b8322a', 18], [10, 62, '#e9e8e2', 28], [34, 98, '#d9d8d2', 44]]) (g.fillStyle = c), g.fillRect(x, y, 34, q); }],
    shut: [200, 285, (g, w, h) => { ground(g, w, h, '#7f7f7c'), (g.fillStyle = 'rgba(0,0,0,.2)'); for (let y = 0; y < h; y += 8) g.fillRect(0, y, w, 2); scrawl(g, 12, 20, 70, 150, 60, '#2f3032', 4, 5), scrawl(g, 44, 26, 150, 140, 60, '#2f3032', 4, 5); }],
    net: [160, 120, (g, w, h) => { ground(g, w, h, '#4c3a2c'), (g.strokeStyle = '#a98a5c'), (g.lineWidth = 2); for (let x = -h; x < w; x += 12) g.beginPath(), g.moveTo(x, 0), g.lineTo(x + h, h), g.moveTo(x + h, 0), g.lineTo(x, h), g.stroke(); (g.fillStyle = '#8fc0d0'), g.fillRect(10, 8, 34, 48), (g.fillStyle = '#dfe6e4'), g.fillRect(18, 76, 60, 26); }],
    box: [90, 105, (g, w, h) => { ground(g, w, h, '#c9c7bf'), scrawl(g, 71, 12, 14, 66, 34, '#b8433a', 4, 4), scrawl(g, 5, 12, 58, 60, 30, '#b8433a', 4, 3); }],
  },
  street: [['clear', 'C', 2, 3, 5, 'tree'], ['clear', 'E', 4, 4, 4, 'tree']],
  glows: [['C', 2.4, 1, 2.8, 2.4, 2, 1.6], ['E', 2.6, 1.5, 3, 2.6, 1.9, 1.1], ['N', 2.4, 1, 2.8, 2.4, 2, 1.6]],
};

// ---- the long house with white bands, dark glass and brown wood at its end
const G3 = 4, CREAM = 0xebe6d6;
const dRing = [[-31.5, -7.6, 1], [-28.9, -0.7, 1], [-52.5, 8.2, 0], [-57, -4.3, 0], [-54.2, -14.2, 1]], dE = long(dRing, 0), dS = long(dRing, 1);
const dDoor = entrance('S', 7.6, 9.8, 2.9, { wood: 0x5e4c3a, glass: 0.1, jamb: 0xa39a86 });
const long4 = {
  name: 'martiou-karamanli bands', at: AT, seed: 21362, levels: 4, gf: G3, fh: 3.05, back: 0, first: 9, paint: CREAM, worn: 0.1, ring: dRing, frames: { S: { wall: 1 }, E: { wall: 0 } }, storeys: bare(dRing, 0, 1),
  plain: [['S', 0, null, -0.8, G3, 0, 0x35373a], ['E', 0, null, -0.8, G3, 0, 0x242220]],
  ...merge(
    { panes: dDoor.panes, boxes: dDoor.boxes }, homes('S', [[1, 2.2], [3.6, 5], [6.6, 7.8], [9.6, 10.8], [12.4, 13.4], [15, 16.6], [18.4, 19.6], [21.6, 23.4]], G3, 3.05, 3, 14, { shut: 0xe9e6dc }), homes('E', [[1.4, 3], [4.6, 6]], G3, 3.05, 3, 5, { shut: 0xe9e6dc }),
    ...up(4, (k) => [deck([['S', 0, dS], ['E', 0, dE]], G3 + 3.05 * k, k === 3 ? 1.7 : 1.5, { col: 0xe6e7e8, par: k === 3 ? 0.12 : 0.08, slab: 0.32, rail: k === 3 ? null : 'bars', high: 0.95, tint: 0xe4e2da })]),
    {
      panes: [['S', 0.9, 3.4, 1, 2.6, 0.06, BIG, CAFE, 2], ['S', 4.4, 6.8, 1, 2.6, 0.06, BIG, CAFE, 2], ['S', 10.4, 13.2, 0.1, 2.7, 0.06, BIG, SMALL, 3], ['S', 15.2, 17.6, 0.1, 2.6, 0.06, BIG, PHARMACY, 2], ['S', 18.6, dS, 0.7, 2.6, 0.1, BIG, CAFE, 5], ['E', 0, 6.6, 0.7, 2.6, 0.1, BIG, CAFE, 5]],
      boxes: [
        ['S', 0.2, 7.4, -0.8, 0.95, 0, 0.12, 0x55565a], ['S', 0.2, 7.4, 2.7, 3.7, 0, 0.1, 0x25282b], ['S', 10, 13.6, 2.75, 3.68, 0, 0.14, 0x3a3430], ['S', 9.9, 10.3, -0.8, 2.75, 0, 0.16, 0x8fb2c2], ['S', 13.3, 13.7, -0.8, 2.75, 0, 0.16, 0x8fb2c2], ['S', 14, 18.4, -0.8, 3.68, 0, 0.05, 0xc3cf74], ['S', 14.9, 18.3, 2.7, 3.5, 0, 0.25, 0x1f4a36], ['S', 15, 15.2, -0.4, 2.7, 0, 0.14, 0x1f4a36], ['S', 17.6, 17.8, -0.4, 2.7, 0, 0.14, 0x1f4a36],
        ['S', 18.5, dS + 0.3, 3, 3.68, 0, 0.3, 0x211d1a], ['E', -0.3, 6.9, 3, 3.68, 0, 0.3, 0x211d1a], ['S', 18.5, dS + 1.7, -0.5, 0.32, 1.5, 1.7, 0xd6d6d2], ['E', -1.7, 6.8, -0.5, 0.32, 1.5, 1.7, 0xd6d6d2],
        ...[18.5, 20.5, 22.5, 24.5].map((u) => ['S', u, u + 0.1, 0.3, 2.8, 1.55, 1.65, 0x17181a]), ...[-1.6, 0.6, 2.8, 5, 6.7].map((u) => ['E', u, u + 0.1, 0.3, 2.8, 1.55, 1.65, 0x17181a]), ['S', 18.5, dS + 1.65, 0.9, 1, 1.56, 1.64, 0x17181a], ['E', -1.65, 6.8, 0.9, 1, 1.56, 1.64, 0x17181a], ['S', 14.2, 14.8, 3, 3.6, 0.05, 0.4, 0xdedfdc], ['S', 8.4, 9.2, 3.15, 3.65, 0.05, 0.4, 0xdedfdc],
      ],
    }),
  cloths: [['S', 18.4, dS + 0.2, 3.1, 2.2, 0.6, 0x8d857a], ['E', 0, 6.8, 3.1, 2.2, 0.6, 0x8d857a], ['S', 15.4, 20, G3 + 2.75, 1.5, 1, 0xdad3c2], ['S', 20.2, dS + 1, G3 + 2.75, 1.5, 1, 0xdad3c2], ['S', 16, 24, G3 + 5.8, 1.5, 0.7, 0xc98a62], ['S', 2, 7, G3 + 2.75, 1.5, 0.8, 0xdad3c2], ['S', 9, 14, G3 + 8.85, 1.5, 0.7, 0xdad3c2], ['E', 0, 6.6, G3 + 2.75, 1.5, 1, 0xdad3c2], ['E', 0.4, 6, G3 + 5.8, 1.5, 0.6, 0xc05a3a]],
  boards: [['S', 4.6, 6.6, 2.75, 3.66, 0.12, 'eating', 0.4], ['S', 10.4, 13.2, 2.8, 3.6, 0.17, 'craft', 0.2], ['S', 15, 17.4, 2.8, 3.4, 0.27, 'chemist', 0.5], ['S', 17.5, 18.4, 2.75, 3.65, 0.5, 'cross', 1], ['S', 18.6, dS + 0.2, 3.05, 3.64, 0.33, 'wood', 0.1], ['E', -0.2, 6.8, 3.05, 3.64, 0.33, 'wood', 0.1], ['S', 22.4, 24, 3.1, 3.6, 0.42, 'arrow', 0.4], ['E', 2.6, 4.2, 3.1, 3.6, 0.42, 'arrow', 0.4]],
  pictures: {
    eating: [200, 90, (g, w, h) => { ground(g, w, h, '#e9e9e7'), small(g, 40, 26, 116, '#33353a', 18), says(g, 'Healthy Eating', w / 2, h * 0.76, 130, 'thin', 17, '#55575c'); }], craft: [280, 80, (g, w, h) => { ground(g, w, h, '#6a4a30'), (g.fillStyle = '#7e5a3a'), g.fillRect(6, 6, w - 12, h - 12), scrawl(g, 6, 60, 22, 160, 36, '#e2cfae', 5, 6); }],
    chemist: [250, 62, (g, w, h) => { ground(g, w, h, '#1f4a36'), says(g, 'ΦΑΡΜΑΚΕΙΟ', w / 2, h * 0.52, 220, 'plain', 34, '#3f9a6c'); }], cross: [90, 90, (g, w, h) => { ground(g, w, h, '#1c2a22'), (g.fillStyle = '#35e06a'), g.fillRect(32, 6, 26, 78), g.fillRect(6, 32, 78, 26), (g.fillStyle = '#1c2a22'), g.fillRect(39, 14, 12, 62), g.fillRect(14, 39, 62, 12), (g.fillStyle = '#35e06a'), g.fillRect(42, 24, 6, 42), g.fillRect(24, 42, 42, 6); }],
    wood: [560, 50, (g, w, h) => { ground(g, w, h, '#4a3424'), (g.fillStyle = '#5d4430'); for (let y = 2; y < h; y += 12) g.fillRect(0, y, w, 9); (g.fillStyle = '#1b1613'); for (let x = 20; x < w; x += 78) g.fillRect(x, 0, 5, h), g.fillRect(x + 9, 0, 3, h); g.fillRect(0, 22, w, 4); }],
    arrow: [160, 50, (g, w, h) => { ground(g, w, h, '#4a3424'), (g.fillStyle = '#3f464c'), g.beginPath(), g.moveTo(0, 2), g.lineTo(134, 2), g.lineTo(158, 25), g.lineTo(134, 48), g.lineTo(0, 48), g.fill(), small(g, 20, 14, 98, '#e2e4e4', 22); }],
  },
  street: [['clear', 'S', 22, 4, 4, 'tree']],
  glows: [['S', 21.5, 2, 3.2, 2.5, 1.9, 1.2], ['S', 16.4, 1.4, 3, 1.8, 2.3, 1.8], ['E', 3.4, 2, 3.2, 2.5, 1.9, 1.2], ['S', 11.8, 1.2, 2.8, 2.4, 2, 1.5]],
};

// ---- Friends, the pet shop on the other corner, under ochre balconies
const HONEY = 0xb39c74, G4 = 5.2, SOOT = 0x38393c;
const fRing = [[35.1, -37.1, 0], [38.5, -27.1, 1], [23.6, -21.9, 1], [19.4, -24.1, 1], [17.7, -45.3, 0], [28.7, -46.2, 2], [29.6, -37.1, 2], [33.9, -38.6, 2], [34.5, -36.9, 2]], fS = long(fRing, 1), fC = long(fRing, 2), fW = long(fRing, 3);
const fDoor = entrance('W', 5, 7.4, 3, { wood: 0x4a3626, glass: 0.1, jamb: 0xb49a68 });
const pets = {
  name: 'martiou-karamanli pets', at: AT, seed: 3825, levels: 6, gf: G4, fh: H, back: 1, first: 9, paint: 0xd9ceb0, worn: 0.1, ring: fRing, frames: { S: { wall: 1 }, C: { wall: 2 }, W: { wall: 3 } }, storeys: bare(fRing, 1, 2, 3),
  plain: [['S', 0, null, -0.8, G4, 0, 0xdedcd5], ['C', 0, null, -0.8, G4, 0, 0xdedcd5], ['W', 0, null, -0.8, G4, 0, 0x6b6a66]],
  ...merge(
    { panes: fDoor.panes, boxes: fDoor.boxes }, homes('S', [[1.4, 3.4], [5, 6.6], [8.4, 10], [11.6, 13.4]], G4, H, 4, 8), homes('C', [[1.4, 3.4]], G4, H, 4, 3), homes('W', [[1.6, 3.4], [5.6, 7.4], [9.6, 11.2], [13.4, 15.2], [17, 19]], G4, H, 4, 44),
    ...up(5, (k) => [deck([['W', 0, fW], ['C', 0, fC], ['S', 0, fS]], G4 + H * k, 1.6, { col: HONEY, par: 0.35, rail: 'bars', high: 0.6, tint: 0xeae7de })]),
    {
      panes: [['S', 3.6, 6.4, 0.6, 2.9, 0.06, BIG, SMALL, 2], ['S', 7, 10.2, 0.6, 2.9, 0.06, BIG, SMALL, 2], ['S', 10.9, 14.6, 0.6, 2.9, 0.06, BIG, SMALL, 2], ['C', 0.9, 3.6, 0.35, 2.95, 0.06, BIG, SMALL, 2], ['W', 15.3, 17.6, 0.8, 2.9, 0.06, BIG, SMALL, 2], ['W', 18.2, 20.4, 0.8, 2.9, 0.06, BIG, SMALL, 1], ['W', 8, 10.8, 0.4, 3, 0.06, BIG, OFFICE, 2], ['W', 11.8, 13.6, 0.1, 2.7, 0.06, BIG, OFFICE, 1], ['W', 0.6, 4.4, 0.4, 3, 0.06, BIG, SMALL, 3], ['S', 0.8, 2, 0, 2.8, 0.06, BIG, SMALL, 1]],
      boxes: [
        ['S', 0, fS, 4.05, G4 - 0.2, 0, 0.12, SOOT], ['C', 0, fC, 4.05, G4 - 0.2, 0, 0.12, SOOT], ['W', 14.4, fW, 4.05, G4 - 0.2, 0, 0.12, SOOT], ['S', 0, fS, 3.05, 4.05, 0, 0.3, 0xc9cdd2], ['C', -0.1, fC + 0.1, 3, 4.15, 0, 0.36, 0xd8dbdf], ['W', 14.4, fW, 3.05, 4.05, 0, 0.3, 0xc9cdd2],
        ['S', 0, fS, -0.8, 0.5, 0, 0.16, 0xc9c4b6], ['C', 0, fC, -0.8, 0.3, 0, 0.35, 0xd2cdc0], ['W', 14.4, fW, -0.8, 0.7, 0, 0.14, 0xc9c4b6], ['S', 2.1, 3.4, -0.4, 3, 0, 0.1, 0x9a8b74], ['W', 14.2, 14.7, -0.8, G4 - 0.2, 0, 0.3, 0xb7a988], ['W', 7.6, 14, 3.1, 4.6, 0, 0.12, 0x8f8f8c], ['W', 5, 7.6, 3.2, 3.5, 0, 1, 0xb49a58],
        ['S', 1, 14.6, 0.95, 1.02, 1.4, 1.46, 0x4d5054], ['S', 1, 14.6, 0.5, 0.56, 1.4, 1.46, 0x4d5054], ...[1, 4.4, 7.8, 11.2, 14.5].map((u) => ['S', u, u + 0.07, -0.4, 1.02, 1.4, 1.46, 0x4d5054]), ['S', 0.1, 0.8, -0.4, 1.1, 0.9, 1.5, 0xded9cc],
      ],
    }),
  cloths: [['C', 0.2, fC - 0.2, G4 + H * 3 - 0.35, 1.6, 0.8, 0xe2dccb], ['S', 0.3, 7, G4 + H * 3 - 0.35, 1.6, 0.8, 0xe2dccb], ['S', 7.4, 14, G4 + H * 2 - 0.35, 1.6, 0.7, 0xd6cdb8], ['W', 13, 20.8, G4 + H * 2 - 0.35, 1.6, 0.8, 0xe2dccb], ['W', 3, 10, G4 + H * 4 - 0.35, 1.6, 0.7, 0xcfc6b2]],
  boards: [['C', 0, fC, 3.05, 4.1, 0.38, 'friends', 0.55], ['S', 5.4, 9.6, 3.12, 4, 0.32, 'plain', 0.45], ['W', 16.6, 20.6, 3.12, 4, 0.32, 'plain', 0.45], ['S', 0.4, 1.4, 3.15, 3.98, 0.32, 'disc', 0.3], ['W', 15, 16, 3.15, 3.98, 0.32, 'disc', 0.3], ['S', 0.4, 10.4, 4.15, 4.9, 0.14, 'beasts', 0.3], ['W', 14.8, 20.8, 4.15, 4.9, 0.14, 'beasts', 0.3], ['S', 3.6, 6.4, 0.6, 2.2, 0.08, 'show', 0.3], ['S', 7, 10.2, 0.6, 2.2, 0.08, 'bags', 0.3], ['W', 15.3, 17.6, 0.75, 1.45, 0.08, 'web', 0.3], ['W', 18.2, 20.4, 0.75, 1.45, 0.08, 'web', 0.3], ['W', 13, 18.4, G4 + 0.15, G4 + 0.95, 1.66, 'school', 0.1], ['C', 0.7, 4, G4 + 0.15, G4 + 0.95, 1.66, 'school', 0.1], ['W', 0.6, 4.4, 3.1, 4.5, 0.05, 'heat', 0.15], ['W', 11.4, 13.9, 3.3, 4, 0.14, 'school2', 0.3]],
  pictures: {
    friends: [470, 105, (g, w, h) => { ground(g, w, h, '#d8dbdf'), [...'Friends'].forEach((c, k) => says(g, c, 72 + k * 52, h * 0.34, 60, 'fat', 62, ['#d23b34', '#e0852e', '#4fa24a', '#3f7fc4', '#d23b34', '#e0a02e', '#7a4fa4'][k])), says(g, 'by Quiko Mega Pet', w / 2, h * 0.8, 360, 'fat', 28, '#c9342e'); }],
    plain: [420, 88, (g, w, h) => { ground(g, w, h, '#c9cdd2'), [...'Friends'].forEach((c, k) => says(g, c, 74 + k * 45, h * 0.52, 52, 'fat', 58, ['#d23b34', '#e0852e', '#4fa24a', '#3f7fc4', '#d23b34', '#e0a02e', '#7a4fa4'][k])); }],
    disc: [100, 83, (g, w, h) => { ground(g, w, h, '#c9cdd2'), (g.fillStyle = '#2b2d30'), g.beginPath(), g.arc(50, 41, 36, 0, 7), g.fill(), (g.fillStyle = '#d9dcdf'), g.fillRect(14, 46, 72, 9), says(g, 'Pet Shop', 50, 30, 60, 'brush', 19, '#eceef0'); }],
    beasts: [760, 62, (g, w, h) => {
      ground(g, w, h, '#38393c'); const beast = (x, col, ears, long) => { (g.fillStyle = col), g.beginPath(), g.ellipse(x, 32, long, 11, 0, 0, 7), g.fill(), g.beginPath(), g.arc(x + long, 20, 10, 0, 7), g.fill(); for (const q of [-long * 0.7, -long * 0.3, long * 0.4, long * 0.75]) g.fillRect(x + q - 3, 36, 6, 20); g.beginPath(), g.moveTo(x + long - 9, 14), g.lineTo(x + long - 6, 14 - ears), g.lineTo(x + long, 12), g.lineTo(x + long + 6, 14 - ears), g.lineTo(x + long + 9, 14), g.fill(), (g.strokeStyle = col), (g.lineWidth = 5), g.beginPath(), g.moveTo(x - long, 30), g.quadraticCurveTo(x - long - 14, 22, x - long - 10, 8), g.stroke(); };
      beast(80, '#cf4a3c', 12, 22), beast(420, '#6fa852', 8, 24), beast(600, '#4f86c4', 12, 24), (g.fillStyle = '#df8a34'), g.beginPath(), g.ellipse(250, 32, 28, 14, 0, 0, 7), g.fill(), g.beginPath(), g.moveTo(226, 32), g.lineTo(204, 14), g.lineTo(204, 50), g.fill();
    }],
    show: [280, 160, (g, w, h) => { ground(g, w, h, '#eceae3'), (g.fillStyle = '#86b84c'), g.fillRect(0, h - 26, w, 26), (g.fillStyle = '#b9553a'), g.beginPath(), g.arc(206, 40, 22, 0, 7), g.fill(), (g.strokeStyle = '#7a5a3a'), (g.lineWidth = 4), g.beginPath(), g.moveTo(20, 46), g.lineTo(150, 30), g.stroke(); for (const [x, c, r] of [[50, '#c98a4a', 24], [120, '#e2c08a', 18], [226, '#d98a5a', 22]]) (g.fillStyle = c), g.beginPath(), g.ellipse(x, h - 34, r, r * 1.2, 0, 0, 7), g.fill(), g.beginPath(), g.arc(x + r * 0.4, h - 34 - r * 1.3, r * 0.7, 0, 7), g.fill(); }],
    bags: [320, 160, (g, w, h) => { ground(g, w, h, '#eceae3'), (g.fillStyle = '#86b84c'), g.fillRect(0, h - 20, w, 20); for (const [x, c] of [[16, '#2f6ab4'], [168, '#cf3a34']]) (g.fillStyle = '#dfe3e6'), g.fillRect(x, 14, 134, 62), (g.fillStyle = c), g.fillRect(x, 76, 134, 64), small(g, x + 16, 34, 90, c, 12), small(g, x + 16, 100, 96, '#f2f3f3', 12); }],
    web: [230, 70, (g, w, h) => { ground(g, w, h, '#9fc2d8'), (g.fillStyle = '#86b84c'), g.fillRect(0, 46, w, 24); for (let k = 0; k < 9; k++) small(g, 24 + k * 21, 18, 14, ['#d23b34', '#e0a02e', '#4f8a3a'][k % 3], 18); }],
    school: [330, 80, (g, w, h) => { ground(g, w, h, '#26305e'), (g.fillStyle = '#e9ebf2'), g.fillRect(8, 8, 58, 64), says(g, 'Η', 37, h * 0.52, 46, 'fat', 58, '#26305e'), says(g, 'ΗΛΙΑΣΚΟΣ', w * 0.6, h * 0.34, 226, 'fat', 38, '#f0f2f7'), says(g, 'ΦΡΟΝΤΙΣΤΗΡΙΑ', w * 0.6, h * 0.76, 226, 'plain', 27, '#f0f2f7'); }], school2: [250, 70, (g, w, h) => { ground(g, w, h, '#e6e8ee'), says(g, 'ΗΛΙΑΣΚΟΣ', w / 2, h * 0.34, 190, 'fat', 30, '#26305e'), says(g, 'ΦΡΟΝΤΙΣΤΗΡΙΑ', w / 2, h * 0.75, 190, 'plain', 21, '#26305e'); }],
    heat: [380, 140, (g, w, h) => { ground(g, w, h, '#a5a6a4'), small(g, 40, 26, 300, '#a8483e', 48), small(g, 70, 100, 230, '#6d6e6e', 14); }],
  },
  street: [['clear', 'S', 6, 5, 4.5, 'tree'], ['clear', 'C', 2.4, 4, 5, 'tree'], ['plane', 'W', 9, 5, 0.9]],
  glows: [['C', 2.3, 1.4, 3, 2.2, 2.1, 1.8], ['S', 5, 1.4, 3, 2.2, 2.1, 1.8], ['S', 9, 1.4, 3, 2.2, 2.1, 1.8], ['W', 17.6, 1.4, 3, 2.2, 2.1, 1.8]],
};

// ---- Ariane, dark grey under round balconies
const G5 = 6.4, STONE = 0xe0dbcf, LEAD = 0x505258;
const aRing = [[34.7, -0.9, 0], [39.3, 12.4, 0], [21.9, 13.4, 1], [21.6, 3.5, 1]], aW = long(aRing, 2), aN = long(aRing, 3);
const aDoor = entrance('W', 6.2, 7.8, 2.8, { wood: 0xd4d2ca, glass: 0.05, jamb: 0xd8cba4 });
const ariane = {
  name: 'martiou-karamanli ariane', at: AT, seed: 23866, levels: 7, gf: G5, fh: H, back: 0, first: 9, paint: STONE, worn: 0.1, ring: aRing, frames: { W: { wall: 2 }, N: { wall: 3 } }, storeys: bare(aRing, 2, 3),
  plain: [['W', 0, 5.4, -0.8, G5, 0, LEAD], ['W', 5.4, null, -0.8, G5, 0, 0xdccfa6], ['N', 0, null, -0.8, G5, 0, LEAD]],
  ...merge(
    { panes: aDoor.panes, boxes: aDoor.boxes }, homes('W', [[1, 3], [5, 6.4], [7.4, 9]], G5, H, 6, 6), homes('N', [[1, 3], [4.6, 6.4], [8.4, 10], [11.4, 13]], G5, H, 6, 16),
    ...up(6, (k) => [deck([['N', 0, aN - 1.2]], G5 + H * k, 1.5, { col: 0xe9e5da, par: k ? 0.35 : 0.85, rail: k ? 'ornate' : null, high: 0.55, tint: 0x6a6863 }), deck([['W', 1.2, aW]], G5 + H * k, 1.5, { col: 0xe9e5da, par: k ? 0.35 : 0.85, rail: k ? 'ornate' : null, high: 0.55, tint: 0x6a6863 })]),
    {
      panes: [['W', 0.7, 4.8, 0.55, 2.6, 0.06, BIG, SMALL, 3], ['W', 0.7, 4.8, 3.6, 4.9, 0.06, BIG, OFFICE, 3, 1], ['W', 5.9, 7.4, 3.7, 5.3, 0.05, BIG, OFFICE, 1, 1], ['N', 10.4, 13.2, 0.55, 2.6, 0.06, BIG, SMALL, 2], ['N', 7.2, 9.4, 0.8, 2.4, 0.06, BIG, SMALL, 1], ['N', 7.2, 9.4, 3.5, 5, 0.06, BIG, OFFICE, 1, 1], ['N', 10.4, 13.2, 3.5, 5, 0.06, BIG, OFFICE, 2, 1], ['N', 0.4, 6.2, 0.1, 3, 0.06, BIG, OFFICE, 4]],
      boxes: [['W', -0.3, 0.4, -0.8, G5 - 0.25, 0, 0.4, 0x26272b], ['N', aN - 0.4, aN + 0.4, -0.8, G5 - 0.25, 0, 0.4, 0x26272b], ['W', 0.4, 5.2, -0.8, 0.5, 0, 0.12, 0x44464c], ['W', 5.2, 5.5, -0.8, G5 - 0.25, 0, 0.2, 0xd8cba4], ['W', 8.2, 9.7, 0.4, 2.4, 0, 0.1, 0xb9b09a], ['N', 0, 6.6, 3.2, 4.4, 0, 0.2, 0x33302e], ['N', 6.6, 7, -0.8, G5 - 0.25, 0, 0.25, 0x55575c], ['N', 1.8, 2.8, 4.5, 5.2, 0, 0.45, 0xdddcd6], ['N', 5.2, 6.2, 4.5, 5.2, 0, 0.45, 0xdddcd6]],
    }),
  // the balconies go round the corner in a curve
  rounds: up(6, (k) => [['W', 1.2, 0, 1.5, G5 + H * k - 0.22, G5 + H * k, 0xe9e5da, -90, 0], ['W', 1.2, 0, 1.5, G5 + H * k, G5 + H * k + (k ? 0.35 : 0.85), 0xe9e5da, -90, 0, null], ['N', aN - 1.2, 0, 1.5, G5 + H * k - 0.22, G5 + H * k, 0xe9e5da, 0, 90], ['N', aN - 1.2, 0, 1.5, G5 + H * k, G5 + H * k + (k ? 0.35 : 0.85), 0xe9e5da, 0, 90, null]]),
  boards: [['W', 1.4, 4, 2.72, 3.45, 0.14, 'ariane', 0.6], ['N', 10, 13.2, 2.72, 3.3, 0.14, 'ariane', 0.6], ['W', 0.7, 4.8, 5, 6.05, 0.08, 'top', 0.3], ['W', 0.75, 4.75, 0.6, 2.55, 0.09, 'faces', 0.4], ['N', 0.4, 6.2, 3.3, 4.3, 0.22, 'red', 0.2], ['W', 8.3, 9.6, 0.5, 2.3, 0.12, 'bells']],
  pictures: {
    ariane: [300, 84, (g, w, h) => { ground(g, w, h, '#18181b'), says(g, 'ARIANE', w / 2, h * 0.53, 260, 'didot', 62, '#f2eee6'); }],
    top: [410, 105, (g, w, h) => { ground(g, w, h, '#6a6c71'), says(g, 'KÉRASTASE', w / 2, h * 0.42, 330, 'didot', 42, '#dedfe0'), says(g, 'PARIS', w / 2, h * 0.78, 90, 'plain', 16, '#dedfe0', 400); }],
    faces: [400, 195, (g, w, h) => { const f = g.createLinearGradient(0, 0, w, 0); f.addColorStop(0, '#9cc2ca'), f.addColorStop(1, '#b9d2d4'), (g.fillStyle = f), g.fillRect(0, 0, w, h), (g.fillStyle = '#d9c3a0'), g.beginPath(), g.ellipse(292, 100, 62, 92, 0.15, 0, 7), g.fill(), (g.fillStyle = '#e6cdb8'), g.beginPath(), g.ellipse(284, 108, 34, 46, 0.1, 0, 7), g.fill(), (g.fillStyle = '#5b6b70'), g.fillRect(130, 0, 4, h), g.fillRect(264, 0, 4, h); }],
    red: [560, 95, (g, w, h) => { ground(g, w, h, '#33302e'), (g.fillStyle = '#6a241c'), g.fillRect(16, 12, 230, 70), g.fillRect(320, 12, 220, 70), small(g, 44, 26, 176, '#b0402e', 18), small(g, 60, 54, 140, '#b0402e', 18), small(g, 346, 26, 170, '#b0402e', 18), small(g, 360, 54, 140, '#b0402e', 18); }], bells: [130, 180, (g, w, h) => { ground(g, w, h, '#a79f8c'), (g.fillStyle = '#4c5a68'), g.fillRect(14, 20, 100, 40), (g.fillStyle = '#c9c4b6'); for (let y = 74; y < 170; y += 22) for (let x = 14; x < 110; x += 26) g.fillRect(x, y, 20, 14); }],
  },
  street: [['clear', 'W', 2.6, 4, 3.4, 'tree'], ['clear', 'N', 11, 4, 3, 'tree']],
  glows: [['W', 2.7, 1.3, 3.2, 2.1, 2.3, 2.3], ['N', 11.8, 1.3, 3, 2.1, 2.3, 2.3], ['N', 3.2, 1.3, 2.8, 2.5, 2, 1.4]],
};

// ---- the two shops with lamps and switches: brown boards
const G6 = 3.4, BROWN = 0x6a2a24, PLASTER = 0xdcd0b4;
const lRing = [[37.3, 12.5, 2], [37.5, 15.2, 2], [39.2, 15.1, 2], [39.7, 24, 0], [22.6, 25, 1], [21.9, 13.4, 0]], lW = long(lRing, 4);
const lDoor = entrance('W', 1.5, 3, 2.75, { wood: 0x5a2f22, glass: 0.2, jamb: 0xcfc3a4, bars: true });
const lamps = {
  name: 'martiou-karamanli lamps', at: AT, seed: 23867, levels: 6, gf: G6, fh: H, back: 0, first: 9, paint: PLASTER, worn: 0.25, ring: lRing, frames: { W: { wall: 4 } }, storeys: bare(lRing, 4), plain: [['W', 0, null, -0.8, G6, 0, 0xcfc6ae]],
  ...merge(
    { panes: lDoor.panes, boxes: lDoor.boxes }, homes('W', [[0.6, 1.6], [4, 5.6], [7, 8], [9, 10.4]], G6, H, 5, 18, { shut: 0xe6e2d4 }),
    ...up(5, (k) => [deck([['W', 3, lW - 0.3]], G6 + H * k, 1.4, { col: 0xd9cfba, par: 0.12, rail: 'bars', high: 0.9, tint: 0xe6e0d0 })]),
    {
      panes: [['W', 3.7, 6.2, 0.1, 2.5, 0.06, BIG, TOOLS, 2], ['W', 6.7, 9, 0.1, 2.5, 0.06, BIG, TOOLS, 2], ['W', 9.4, 10.9, 0.1, 2.5, 0.06, BIG, TOOLS, 1]],
      boxes: [['W', 3.4, lW - 0.2, 2.6, 3.15, 0, 1.1, 0x7a1f1c], ['W', 3.3, 3.65, -0.8, 2.6, 0, 0.2, 0xdedad0], ['W', 6.25, 6.65, -0.8, 2.6, 0, 0.2, 0xdedad0], ['W', 9.05, 9.35, -0.8, 2.6, 0, 0.2, 0xdedad0], ['W', 11, lW, -0.8, 2.6, 0, 0.2, 0xdedad0], ['W', 1.2, lW, G6 + H * 5, G6 + H * 5 + 0.2, -3, 1.7, 0x5c4438], ['W', 0, 1.3, 0.3, 2.4, 0, 0.08, 0xb9b29c]],
    }),
  cloths: [[1, 0xb8ad98], [2, 0xd19a3c], [3, 0xd9b45c], [4, 0xb8ad98]].flatMap(([k, c]) => [['W', 3.2, 7, G6 + H * k - 0.3, 1.5, 0.95, c], ['W', 7.2, lW - 0.4, G6 + H * k - 0.3, 1.5, 0.95, c]]),
  boards: [['W', 3.5, lW - 0.3, 2.65, 3.1, 1.13, 'band', 0.35]],
  pictures: { band: [760, 46, (g, w, h) => { ground(g, w, h, '#5e1715'), small(g, 20, 13, 190, '#d2493a', 20), block(g, w, h, 'ΗΛΕΚΤΡΟΛΟΓΙΚΟΣ  ΕΞΟΠΛΙΣΜΟΣ  ΦΩΤΙΣΜΟΣ', 0.63, 0.53, 500, 26, '#d2493a'); }] },
  street: [['clear', 'W', 7, 4, 3.2, 'tree'], ['plane', 'W', 1.2, 4.6, 0.8]],
  glows: [['W', 6, 1.8, 3, 2.6, 2.1, 1.4], ['W', 9.4, 1.8, 2.8, 2.6, 2.1, 1.4]],
};
const G7 = 4.4;
const sRing = [[38.1, 24.1, 2], [38.3, 25.8, 2], [41.3, 25.6, 2], [41.4, 29.1, 2], [42.7, 29.1, 2], [42.9, 33, 0], [40.1, 33.1, 0], [40.2, 36.1, 0], [22.8, 37.3, 1], [22.6, 25, 0]], sW = long(sRing, 8);
const sDoor = entrance('W', 5.4, 7.2, 3.4, { wood: 0xdedcd4, glass: 0.05, light: 0.7, jamb: 0xe4e1d8 });
const switches = {
  name: 'martiou-karamanli switches', at: AT, seed: 23868, levels: 5, gf: G7, fh: H, back: 0, first: 9, paint: 0xddd2bc, worn: 0.25, ring: sRing, frames: { W: { wall: 8 } }, storeys: bare(sRing, 8), plain: [['W', 0, null, -0.8, G7, 0, 0xdbd8cf]],
  ...merge(
    { panes: sDoor.panes, boxes: sDoor.boxes }, homes('W', [[0.8, 2.6], [4, 5.4], [6.8, 8.4], [9.8, 11.4]], G7, H, 4, 26, { shut: 0x9c7660 }),
    ...up(4, (k) => [deck([['W', 0, sW]], G7 + H * k, 1.6, { col: k ? 0xc4a89e : 0xcdc6b6, par: k ? 0.35 : 0.08, rail: k ? 'glass' : 'bars', high: k ? 0.55 : 0.9, tint: k ? 0xc3cbd0 : 0xe4e0d6 })]),
    {
      panes: [['W', 0.7, 2, 0.1, 2.8, 0.06, BIG, TOOLS, 1], ['W', 2.1, 4.6, 0.4, 2.8, 0.06, BIG, TOOLS, 2], ['W', 7.9, 11.6, 0.3, 3.1, 0.06, BIG, TOOLS, 3]],
      boxes: [['W', 0.2, 0.6, -0.8, 2.9, 0, 0.18, 0xe9e7e0], ['W', 4.7, 5.2, -0.8, 2.9, 0, 0.18, 0xe9e7e0], ['W', 7.4, 7.8, -0.8, 3.2, 0, 0.18, 0xe9e7e0], ['W', 11.7, 12.1, -0.8, 3.2, 0, 0.18, 0xe9e7e0], ['W', 0.2, 5.2, 3.3, 4.12, 0, 0.3, BROWN], ['W', 7.4, 12.2, 3.25, 4.15, 0, 0.4, BROWN], ['W', 0.2, 5.3, 2.88, 3.28, 0, 0.45, 0xe4e2da], ['W', 0, sW, G7 + H * 4, G7 + H * 4 + 0.35, -0.2, 1.4, 0xc4a89e], ['W', 0, 12, -0.6, 0.1, 0.3, 1.1, 0xc4c0b4]],
      rails: [['W', 0, sW, G7 + H * 4 + 0.35, 0.8, 1.35, 'bars', 0xe4e0d6]],
    }),
  cloths: [['W', 0.4, 6, G7 + H * 2 - 0.3, 1.6, 0.8, 0xb8ad98], ['W', 6.4, 12, G7 + H * 3 - 0.3, 1.6, 0.8, 0x9f9a90]],
  boards: [['W', 0.25, 5.15, 3.34, 4.08, 0.33, 'lights', 0.4], ['W', 0.25, 5.25, 2.92, 3.24, 0.48, 'white', 0.3], ['W', 7.45, 12.15, 3.3, 4.1, 0.43, 'gear', 0.4], ['W', 6.2, 10.8, G7 + 0.1, G7 + 1, 1.66, 'speech', 0.1]],
  pictures: {
    lights: [490, 74, (g, w, h) => { ground(g, w, h, '#5e2520'), small(g, 40, 10, 400, '#c9b8a4', 20), block(g, w, h, 'ΦΩΤΙΣΤΙΚΑ - ΔΙΑΚΟΠΤΕΣ', 0.5, 0.7, 430, 32, '#cbbba6'); }], white: [500, 32, (g, w, h) => { ground(g, w, h, '#e4e2da'), small(g, 14, 9, 170, '#3a3a3a', 13), block(g, w, h, 'ΗΛΕΚΤΡΟΛΟΓΙΚΟ ΥΛΙΚΟ', 0.68, 0.53, 280, 22, '#3a3a3a'); }],
    gear: [470, 80, (g, w, h) => { ground(g, w, h, '#5e2520'), block(g, w, h, 'ΗΛΕΚΤΡΟΛΟΓΙΚΟΣ', 0.5, 0.3, 420, 36, '#d6c8b4'), block(g, w, h, 'ΕΞΟΠΛΙΣΜΟΣ', 0.5, 0.74, 300, 36, '#d6c8b4'); }], speech: [460, 90, (g, w, h) => { ground(g, w, h, '#e9e2ec'), scrawl(g, 6, 80, 8, 300, 24, '#3f9ac0', 9, 4), says(g, 'ΛΟΓΟΘΕΡΑΠΕΙΑ', w * 0.52, h * 0.56, 340, 'slab', 34, '#b5569a'), small(g, 60, 72, 340, '#8a7f96', 8), (g.strokeStyle = '#5a8a4c'), (g.lineWidth = 4), g.beginPath(), g.moveTo(34, 84), g.lineTo(34, 30), g.moveTo(34, 50), g.lineTo(16, 28), g.moveTo(34, 44), g.lineTo(52, 22), g.stroke(); }],
  },
  street: [['clear', 'W', 6, 4, 4, 'tree'], ['orange', 'W', 3.2, 3.6, 0.6], ['plane', 'W', 12, 4.6, 0.85]],
  glows: [['W', 2.8, 1.3, 3, 2.6, 2.1, 1.4], ['W', 9.7, 1.3, 3, 2.6, 2.1, 1.4]],
};

// ---- the salmon house with a garden on its roof
const SALMON = 0xb88f88, G8 = 4.7;
const xRing = [[-31, -44.5, 2], [-31.9, -59.1, 0], [-17.4, -60, 1], [-14.8, -28.3, 1], [-19.8, -24.6, 1], [-42.8, -30.4, 0], [-38, -46.4, 2]], xE = long(xRing, 2), xC = long(xRing, 3), xS = long(xRing, 4);
const xDoor = entrance('E', 6.6, 8.8, 3.1, { wood: 0xb5763e, glass: 0.1, jamb: 0x8e9ca0 });
const ledge = (k, col) => deck([['S', 0, xS], ['C', 0, xC], ['E', 0, xE]], G8 + H * k, 1.6, { col, par: 0.3, rail: 'bars', high: 0.6, tint: 0xd8d9d6 });
const salmon = {
  name: 'martiou-karamanli salmon', at: AT, seed: 4056, levels: 6, gf: G8, fh: H, back: 1, first: 9, paint: 0xd8c79e, worn: 0.1, ring: xRing, frames: { E: { wall: 2 }, C: { wall: 3 }, S: { wall: 4 } }, storeys: bare(xRing, 2, 3, 4),
  plain: [['E', 0, null, -0.8, G8, 0, 0x4c4a48], ['C', 0, null, -0.8, G8, 0, 0x55504c], ['S', 0, null, -0.8, G8, 0, 0x55504c]],
  ...merge(
    { panes: xDoor.panes, boxes: xDoor.boxes }, homes('S', [[1, 3], [5, 6.6], [9, 11], [13.4, 15], [17.4, 19], [21, 22.6]], G8, H, 4, 33), homes('C', [[2, 4]], G8, H, 4, 2), homes('E', [[1, 3], [5.4, 7], [9.4, 11.4], [14, 15.6], [18.4, 20], [23, 25], [28, 30]], G8, H, 4, 36),
    ...up(5, (k) => [ledge(k, SALMON)]),
    {
      panes: [['C', 3, 5.6, 0.1, 2.1, 0.06, BIG, OFFICE, 3], ['C', 0.3, 2.1, 0.1, 2.3, 0.06, BIG, OFFICE, 1], ['S', 14.6, 18.6, 0.1, 2.3, 0.06, BIG, OFFICE, 3], ['S', 19.2, 23, 0.1, 2.3, 0.06, BIG, OFFICE, 3], ['E', 1.4, 5.2, 0.1, 2.5, 0.06, BIG, SMALL, 3], ['E', 11, 16.4, 0.1, 3.4, 0.06, BIG, SMALL, 4], ['E', 17.6, 21.8, 0.2, 2.6, 0.06, BIG, SMALL, 4], ['E', 22.8, 26, 0.1, 2.8, 0.06, BIG, SMALL, 2], ['E', 27, 31, 0.1, 2.4, 0.06, BIG, SMALL, 3], ['S', 1, 5, 0.1, 2.6, 0.06, BIG, SMALL, 3], ['S', 6.6, 12.4, 0.1, 2.6, 0.06, BIG, SMALL, 4]],
      boxes: [
        ['C', 2.3, 2.9, -0.8, G8 - 0.2, 0, 0.18, 0x6d5f5a], ['C', 5.8, xC + 0.1, -0.8, G8 - 0.2, 0, 0.18, 0x6d5f5a], ['S', 13.8, 14.4, -0.8, G8 - 0.2, 0, 0.18, 0x6d5f5a], ['E', 0, 1, -0.8, G8 - 0.2, 0, 0.18, 0x6d5f5a], ['E', 5.4, 6.2, -0.8, G8 - 0.2, 0, 0.18, 0x8e9ca0], ['E', 6.4, 10.4, 3.1, 3.4, 0, 1, 0x9aa19c], ['E', 10.4, 17, 3.4, 4.45, 0, 0.12, 0x1b1c1f],
        ['E', 17.3, 22, 2.7, 3.7, 0, 0.12, 0xe2e1dd], ...[17.4, 18.9, 20.4, 21.8].map((u) => ['E', u, u + 0.14, -0.2, 2.8, 0.05, 0.16, 0xf0f0ec]), ['E', 17.4, 21.9, 1.6, 1.72, 0.05, 0.16, 0xf0f0ec], ['E', 26.6, xE, 2.5, 4.45, 0, 0.18, 0xdddcd8],
        // what grows on the roof
        ...[['S', 3], ['S', 8], ['S', 14], ['S', 19], ['C', 3], ['E', 3], ['E', 9], ['E', 13], ['E', 20], ['E', 26]].map(([f, u], k) => [f, u - 1, u + 0.8 + (k % 3) * 0.5, G8 + H * 4 + 0.3, G8 + H * 4 + 1 + (k % 3) * 0.3, 0.6, 1.35, [0x5e7a48, 0x4e6a3e, 0x6f8650][k % 3]]),
      ],
    }),
  cloths: [[1, 'S', 1, 7, 0xb3ab7c], [1, 'S', 8, 14, 0xb3ab7c], [2, 'S', 2, 9, 0x5f8a74], [3, 'S', 10, 18, 0x5f8a74], [2, 'S', 15, 22, 0xe0d8c6], [1, 'E', 2, 8, 0xb3ab7c], [1, 'E', 16, 22, 0xb3ab7c], [2, 'E', 9, 14, 0xe0d8c6], [3, 'E', 8, 13, 0xb3ab7c], [3, 'E', 16, 23, 0x5f8a74], [2, 'E', 24, 30, 0xe0d8c6], [2, 'C', 0.4, 5.8, 0xe0d8c6]].map(([k, f, a, z, c]) => [f, a, z, G8 + H * k - 0.3, 1.6, 0.9, c]),
  boards: [['C', 3, 5.7, 2.2, 4.4, 0.12, 'board', 0.45], ['S', 14.5, 23.4, 2.45, 4.4, 0.12, 'wide', 0.45], ['E', 1.2, 5.3, 2.6, 3.8, 0.12, 'slats', 0.3], ['E', 11.8, 15.6, 3.5, 4.3, 0.15, 'systema', 0.4], ['E', 26.8, 31.4, 3.2, 4.35, 0.2, 'red', 0.35], ['E', 26.8, 31.4, 2.5, 3.1, 0.2, 'yellow', 0.35], ['C', 0.3, 2.1, 2.4, 2.9, 0.08, 'cars', 0.2]],
  pictures: {
    board: [270, 220, (g, w, h) => { ground(g, w, h, '#e2e4e6'), block(g, w, h, 'ΧΑΤΖΗΠΟΛΙΤΗΣ', 0.5, 0.17, 236, 36, '#2f4f86'), small(g, 32, 66, 206, '#4a5058', 8); for (const [c, a] of [['#d23b34', 3.1], ['#4fa24a', 4.7], ['#e0a02e', 0], ['#3f7fc4', 1.57]]) (g.fillStyle = c), g.beginPath(), g.moveTo(62, 116), g.arc(62, 116, 24, a, a + 1.5), g.fill(); small(g, 98, 98, 130, '#4a5058', 13), small(g, 98, 122, 110, '#4a5058', 13), (g.fillStyle = '#c9352e'), g.fillRect(104, 160, 66, 60), (g.fillStyle = '#eceeee'), g.fillRect(8, 160, 92, 60), g.fillRect(174, 160, 88, 60), small(g, 18, 180, 70, '#55595f', 6), small(g, 184, 180, 66, '#55595f', 6), small(g, 112, 182, 50, '#f0dcd8', 8); }],
    wide: [620, 136, (g, w, h) => { ground(g, w, h, '#d9dcdf'), block(g, w, h, 'ΧΑΤΖΗΠΟΛΙΤΗΣ', 0.6, 0.3, 430, 60, '#2f4f86'), small(g, 230, 82, 290, '#4a5058', 10); for (const [c, a] of [['#d23b34', 3.1], ['#4fa24a', 4.7], ['#e0a02e', 0], ['#3f7fc4', 1.57]]) (g.fillStyle = c), g.beginPath(), g.moveTo(86, 70), g.arc(86, 70, 44, a, a + 1.5), g.fill(); (g.fillStyle = '#d9dcdf'), g.beginPath(), g.arc(86, 70, 16, 0, 7), g.fill(); }],
    slats: [400, 117, (g, w, h) => { ground(g, w, h, '#c99a68'), (g.fillStyle = '#b5854f'); for (let y = 4; y < h; y += 10) g.fillRect(0, y, w, 3); small(g, 150, 46, 130, '#f2e6d4', 20), small(g, 40, 90, 300, '#f2e6d4', 8), (g.fillStyle = '#4a5a78'), g.beginPath(), g.moveTo(200, 14), g.lineTo(222, 30), g.lineTo(178, 30), g.fill(); }], systema: [380, 80, (g, w, h) => { ground(g, w, h, '#1b1c1f'), says(g, 'SYSTEMA', w / 2, h * 0.46, 300, 'tech', 50, '#c9cccd'), small(g, 130, 68, 120, '#8b8e90', 5); }],
    red: [430, 108, (g, w, h) => { ground(g, w, h, '#e2e3e2'), small(g, 60, 34, 76, '#33363a', 34), scrawl(g, 9, 140, 20, 62, 62, '#d23b34', 2, 10), small(g, 214, 34, 150, '#33363a', 34); }], yellow: [430, 56, (g, w, h) => { ground(g, w, h, '#e6c62e'), scrawl(g, 5, 40, 12, 240, 30, '#33363a', 6, 5), (g.fillStyle = '#eceae2'), g.fillRect(330, 0, 100, h), small(g, 344, 14, 70, '#55595f', 9); }],
    cars: [180, 50, (g, w, h) => { ground(g, w, h, '#e4e6e6'), (g.strokeStyle = '#55595f'), (g.lineWidth = 3), g.beginPath(), g.arc(w / 2, 25, 14, 0, 7), g.stroke(); }],
  },
  street: [['clear', 'C', 3, 4, 5, 'tree'], ['clear', 'E', 4, 4, 5, 'tree']],
  glows: [['C', 4.3, 1.2, 3, 2.1, 2.2, 2.1], ['S', 19, 1.2, 3, 2.1, 2.2, 2.1], ['E', 3.2, 1.2, 3, 2.5, 2.1, 1.6], ['E', 13.6, 1.2, 3, 2, 2.1, 2.1]],
};

for (const p of [station, point, long4, pets, ariane, lamps, switches, salmon]) p.pictures = less(p.pictures);
export const PORTRAITS = { '28_40': { 30722: station, 30721: point, 21362: long4, 4056: salmon }, '29_40': { 3825: pets, 23866: ariane, 23867: lamps, 23868: switches } };
