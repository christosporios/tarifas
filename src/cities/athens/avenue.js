// What tells whoever drives down Βουλιαγμένης after Άγιος Δημήτριος how far they have come: the shops with the lamps, the big shop at the corner before the Πολυκλαδικά, the bare concrete of those schools, the name on the
// shopping centre, and the footbridge with the winding ramp in Αργυρούπολη. (The neon globe of the airline is in marks.js, the aeroplane in tools/elliniko.mjs.) One of the `sites` (ground.js): laid over the houses that the
// map has, among the props and the signs of their piece, so no draw call of its own.
// Where they stand is from OpenStreetMap. How many lamps hang in a window, how the concrete is divided and how the bridge is built is a guess.
import { CHUNK, X0, Z0, rnd } from '../../../tools/geo.mjs';
import { here } from '../../world/grounds.js';
import { type } from '../../world/letters.js';
import { DARK, frame, GLASS, LIT, STEEL, WHITE } from './marks-frame.js';

const KERB = 0.14, Q = 1 / 50, { abs, atan2, ceil, cos, hypot, max, min, PI, round, sin } = Math;

/** Shops that sell lamps. wall: the front of their house as the map has it, the street on the left of whoever goes from its first corner to the other one; from, to: which part of it is theirs, in metres. The door of the flats stays free. */
export const LAMPS = [
  { wall: [575.7, 4189.8, 582.1, 4199.8], from: 0.3, to: 11.7, name: 'INTERMIK', back: '#20242b', ink: '#f6f1e4', face: 'plain' },
  { wall: [582.8, 4202.7, 591.1, 4216.3], from: 0.4, to: 11.6, name: 'SUN LIGHT', back: '#f3c21c', ink: '#20242b', face: 'plain' },
  { wall: [591.1, 4216.3, 598.9, 4229.2], from: 0.4, to: 11.2, name: 'LUMIERE', back: '#f4f1e8', ink: '#2a2320', face: 'didot' },
  { wall: [607.4, 4243.2, 620.8, 4265.4], from: 8.5, to: 22, name: 'KOSTIS CONCEPT LIGHTING', back: '#17191c', ink: '#f4f1e8', face: 'thin' },
  { wall: [642.1, 4180.8, 637.2, 4171.3], from: 0.4, to: 8, name: 'ΤΣΑΡΟΥΧΑΣ', back: '#8c1d22', ink: '#f8f3e6', face: 'plain' },
];
const TALL = 3.05, BOARD = 0.85, OUT = 0.42; // metres: how high such a window is, the board over it, and how far both stand before the wall
const SHADES = [0x8a6a3a, 0x86705a, 0x7c5c2c, 0x6a7280], PANEL = 0x3a2c18; // the picture of a lamp is four times as bright as its colour

/** The big shop at 519. Of its house only what stops a cab is left; it is a white box now, glass below. */
export const SHOP = { piece: '21_49', house: 1494, high: 10.8, name: 'ΚΩΤΟΒΟΛΟΣ', back: '#c4182f', ink: '#ffffff', ring: [[875.5, 5704.8], [909.1, 5667.5], [922.4, 5679.6], [908.1, 5695.5], [922.8, 5708.3], [918.5, 5719.1], [876, 5719.6]] };
/** The two parts of it that make up its roof. */
const ROOF = [[[875.5, 5704.8], [909.1, 5667.5], [922.4, 5679.6], [908.1, 5695.5]], [[875.5, 5704.8], [908.1, 5695.5], [922.8, 5708.3], [918.5, 5719.1], [876, 5719.6]]];

/** The Πολυκλαδικά: the walls that one sees from the avenue, as above, and what stands before them. */
export const SCHOOL = {
  top: 10.3, at: [988, 6060], walls: [[878.5, 6112.2, 882.5, 6059.2], [882.5, 6059.2, 936.3, 6063.2], [946.3, 6025.3, 899.6, 6021.8], [899.6, 6021.8, 903.1, 5975], [903.1, 5975, 958.3, 5979.1]],
  towers: [[880.3, 6052.6], [900.8, 5971.2]], fence: [[872.6, 5949, 872.6, 6009], [872.6, 6018, 872.6, 6124]], gate: [872.6, 6013.5],
};
const RAW = 0xb4afa4, RAW2 = 0xa39e93, PANE = 0x27333b, BAR = 0x4d6a78;

/** The footbridge: over the avenue and the road beside it, then round and down. */
export const BRIDGE = { from: [929, 7384.9], to: [865.9, 7389.6], round: [864.9, 7376], half: 1.3, room: 5.4, turns: 1.2 };

/** The name on the shopping centre, at its round corner: x, z, which way it looks, half as wide, height of its middle. */
export const MALL = [[515.2, 4028, -0.22, 8.5, 13.6], [499.6, 3990.5, -0.62, 6.5, 13.6]];

/** The frame of a wall: forward is away from it, right is from its first corner to the second. */
const facing = ([ax, az, bx, bz]) => { const l = hypot(bx - ax, bz - az); return { l, x: (ax + bx) / 2, z: (az + bz) / 2, h: atan2(-(bx - ax) / l, (bz - az) / l) }; };
/** Its two ends, and where something u before it and v along it from its middle is. */
const before = ({ x, z, h }, u, v) => [x + cos(h) * u - sin(h) * v, z + sin(h) * u + cos(h) * v];
/** Which way a board reads that looks the same way as the wall. */
const reads = (h) => [sin(h), -cos(h)];

const boxOf = (r) => r.reduce((b, [x, z]) => [min(b[0], x), min(b[1], z), max(b[2], x), max(b[3], z)], [1e9, 1e9, -1e9, -1e9]);
const inPiece = (i, j) => { const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK; return (x, z) => here(x, z, ox, oz); };

/** The map has a house where the shop is drawn, and trees where the bridge comes down. */
export function tend(c, i, j) {
  if (`${i}_${j}` === SHOP.piece) c.gone = [...(c.gone || []), [SHOP.house, SHOP.high]];
  const near = inPiece(i, j), [x, z] = BRIDGE.round, path = way(4);
  if (!near(x, z) || !c.s) return;
  for (const k of ['trees', 'stuff', 'lamps']) {
    const S = c.s[k], out = [];
    if (!S) continue;
    for (let q = 0; q < S.length; q += 4) { const a = c.ox + S[q] * Q, b = c.oz + S[q + 1] * Q; if (hypot(a - x, b - z) > 17 && !path.some(([p, r]) => hypot(a - p, b - r) < 3.4)) out.push(...S.slice(q, q + 4)); }
    c.s[k] = S.constructor.from(out);
  }
}

/** The middle of the deck every so many metres: x, z, and which part of the way down lies behind (0 as long as it is level). */
function way(step) {
  const { from, to, round: [cx, cz], turns } = BRIDGE, out = [], l = hypot(to[0] - from[0], to[1] - from[1]), n = ceil(l / step), r0 = hypot(to[0] - cx, to[1] - cz), a0 = atan2(to[1] - cz, to[0] - cx), m = ceil((turns * 2 * PI * r0) / step);
  for (let k = 0; k < n; k++) out.push([from[0] + ((to[0] - from[0]) * k) / n, from[1] + ((to[1] - from[1]) * k) / n, 0]);
  // round and round, a little narrower on the way so that it passes under itself, and the lowest part inside
  for (let k = 0; k <= m; k++) { const t = k / m, a = a0 + t * turns * 2 * PI, r = r0 - 4.5 * max(0, t - 0.35) / 0.65; out.push([cx + cos(a) * r, cz + sin(a) * r, t]); }
  return out;
}

/** The ground floor of a shop that sells lamps: a frame, panes with light behind them, and lamps in all of it. Says what light falls on the pavement. */
function lamps(P, s, k, ox, oz, H, fine) {
  const f = facing(s.wall), wide = (s.to - s.from) / 2, [x, z] = before(f, 0, (s.from + s.to) / 2 - f.l / 2), y = H(x, z) + KERB, F = frame(P, x - ox, y, z - oz, f.h), n = max(2, round((wide * 2) / 2.2)), w = (wide * 2) / n;
  F.block([OUT / 2, 0], [OUT / 2, wide], [OUT / 2, wide], -0.6, 0.35, DARK), F.block([OUT / 2, 0], [OUT / 2, wide], [OUT / 2, wide], TALL, TALL + BOARD, parseInt(s.back.slice(1), 16));
  for (let e = 0; e <= n; e++) F.block([OUT / 2, -wide + e * w], [OUT / 2, 0.07], [OUT / 2, 0.07], 0.35, TALL, DARK);
  for (let e = 0; e < n; e++) {
    const a = -wide + e * w + 0.07, b = a + w - 0.14, r = (q) => rnd(k * 31 + e, 77, q);
    F.face([[0.05, a, 0.35], [0.05, b, 0.35], [0.05, b, TALL], [0.05, a, TALL]], [1, 0, 0], PANEL, LIT);
    for (let q = 0, m = fine ? 5 : 3; q < m; q++) {
      const v = a + ((b - a) * (q + 0.3 + 0.4 * r(q))) / m, low = 1.1 + 1.35 * r(q + 10), R = 0.1 + 0.09 * r(q + 20), col = SHADES[Math.floor(r(q + 30) * SHADES.length)];
      if (fine) F.rod([0.19, v, low + R], [0.19, v, TALL], 0.008, 0.008, 3, DARK);
      r(q + 40) < 0.5 ? F.drum([0.19, v], [R * 1.35, R * 1.35], [R * 0.5, R * 0.5], low, low + R * 1.5, fine ? 7 : 4, col, LIT) : F.drum([0.19, v], [R, R], [R, R], low - R * 0.8, low + R * 0.8, fine ? 7 : 4, col, LIT);
    }
  }
  return range(-wide + 1.8, wide - 1.8, max(1, round(wide / 2.5))).map((v) => { const [a, b] = before({ x, z, h: f.h }, 1.4, v); return [a - ox, y + 1.6, b - oz, 4.6, 3.6, 2.7, 1.6]; }).flat();
}
const range = (a, b, n) => (n < 2 ? [(a + b) / 2] : Array.from({ length: n }, (_, k) => a + ((b - a) * k) / (n - 1)));

/** Bare concrete before a wall of the school: a beam at each storey, a row of windows under it, and thin walls between them that keep the sun out. y: how high its floor is. */
function concrete(P, wall, y, ox, oz, H, fine) {
  const f = facing(wall), half = f.l / 2, F = frame(P, f.x - ox, y, f.z - oz, f.h), foot = min(...[-1, 0, 1].map((t) => H(...before(f, 0.5, t * half)))) - y - 0.3, S = SCHOOL.top / 3, n = round(f.l / 3.9);
  for (let e = 0; e < 3; e++) {
    const w = e * S;
    F.face([[0.12, -half, w + 1.05], [0.12, half, w + 1.05], [0.12, half, w + S - 0.55], [0.12, -half, w + S - 0.55]], [1, 0, 0], PANE, GLASS);
    F.block([0.35, 0], [0.35, half], [0.35, half], w + S - 0.6, w + S + (e === 2 ? 0.75 : 0.1), e % 2 ? RAW2 : RAW, undefined, true), F.block([0.2, 0], [0.2, half], [0.2, half], e ? w + 0.1 : foot, w + 1.05, e % 2 ? RAW : RAW2);
  }
  for (let k = 0; k <= n; k += fine ? 1 : 2) F.block([0.55, -half + 0.12 + ((f.l - 0.24) * k) / n], [0.55, 0.12], [0.55, 0.12], k % 4 ? 0.9 : foot, SCHOOL.top + 0.2, RAW);
}

function fence(P, [ax, az, bx, bz], ox, oz, H, fine) {
  const l = hypot(bx - ax, bz - az), n = ceil(l / 6), h = atan2(bz - az, bx - ax);
  for (let k = 0; k < n; k++) {
    const [x, z, u, v] = [k, k + 1].flatMap((e) => [ax + ((bx - ax) * e) / n, az + ((bz - az) * e) / n]), y = H(x, z) + KERB, d = H(u, v) + KERB - y, w = l / n, F = frame(P, x - ox, y, z - oz, h), at = (a, s, q) => [a, s, q + (d * a) / w];
    F.solid([at(0, -0.13, -0.4), at(w, -0.13, -0.4), at(w, 0.13, -0.4), at(0, 0.13, -0.4)], [at(0, -0.13, 0.95), at(w, -0.13, 0.95), at(w, 0.13, 0.95), at(0, 0.13, 0.95)], k % 2 ? RAW : RAW2);
    for (const q of [1.2, 2.25]) F.rod(at(0, 0, q), at(w, 0, q), 0.03, 0.03, 3, BAR);
    for (let e = 0, m = fine ? 12 : 4; e < m; e++) F.rod(at((w * e) / m, 0, 0.95), at((w * e) / m, 0, 2.4), 0.018, 0.018, 3, BAR);
  }
}
/** How high the floor of a house is: as in chunk.worker.js. */
const floorOf = (ring, H) => ring.reduce((s, [x, z]) => s + H(x, z), 0) / ring.length + KERB;
/** The walls of the shop that look at the avenue. */
const FRONTS = [[875.5, 5704.8, 909.1, 5667.5], [876, 5719.6, 875.5, 5704.8], [918.5, 5719.1, 876, 5719.6]];
/** Panes below and a band of its colour over them, before its white box (draw). Light falls out of it at night. */
function shop(P, ox, oz, H) {
  const y = floorOf(SHOP.ring, H), glows = [];
  for (const w of FRONTS) {
    const f = facing(w), half = f.l / 2 - 0.3, F = frame(P, f.x - ox, y, f.z - oz, f.h), n = max(2, round((half * 2) / 3.2)), foot = min(H(w[0], w[1]), H(w[2], w[3])) - y - 0.3;
    F.block([0.08, 0], [0.08, half], [0.08, half], foot, 0.4, DARK), F.face([[0.12, -half, 0.4], [0.12, half, 0.4], [0.12, half, 3.7], [0.12, -half, 3.7]], [1, 0, 0], 0x4a4c4e, LIT);
    F.block([0.55, 0], [0.55, half + 0.3], [0.55, half + 0.3], 3.7, 4.1, parseInt(SHOP.back.slice(1), 16), undefined, true);
    for (let k = 0; k <= n; k++) F.block([0.12, -half + (2 * half * k) / n], [0.12, 0.06], [0.12, 0.06], 0.4, 3.7, STEEL);
    for (const v of range(-half + 2.5, half - 2.5, max(1, round(half / 4)))) { const [a, b] = before(f, 1.6, v); glows.push(a - ox, y + 1.8, b - oz, 6, 2.6, 2.7, 2.9); }
  }
  return glows;
}

/** The bridge: how high its floor is at each step of the way. */
const THICK = 0.5, STAIRS = [[928.7, 7384], [928.7, 7373.4]], PIERS = [[928.7, 7384.9], [909.8, 7386.4], [886, 7388.2]];
function deck(H, step) {
  const path = way(step), high = max(...path.filter(([, , t]) => !t).map(([x, z]) => H(x, z))) + KERB + BRIDGE.room + THICK, [ex, ez] = path.at(-1), low = H(ex, ez) + KERB + 0.12;
  return path.map(([x, z, t]) => [x, z, high + (low - high) * t, t]);
}
/** Its two edges at each step, so far from the middle. */
const edges = (path, half) => path.map(([x, z], k) => { const a = path[max(0, k - 1)], b = path[min(path.length - 1, k + 1)], l = hypot(b[0] - a[0], b[1] - a[1]), n = [(-(b[1] - a[1]) / l) * half, ((b[0] - a[0]) / l) * half]; return [[x + n[0], z + n[1]], [x - n[0], z - n[1]]]; });
/** Every few steps a pillar where the ramp is high enough to need one. */
const pillars = (path) => path.filter(([, , , t], k) => t > 0.03 && t < 0.62 && k % 4 === 0);
function bridge(F, H, fine) {
  const path = deck(H, fine ? 3 : 5), side = edges(path, BRIDGE.half), GREY = 0xb9b6ad, [[sx, sz], [tx, tz]] = STAIRS;
  for (let k = 1; k < path.length; k++) {
    const end = (e) => { const [[a, b], [c, d]] = side[e], y = path[e][2]; return [[a, b, y - THICK], [c, d, y - THICK], [c, d, y], [a, b, y]]; };
    F.solid(end(k - 1), end(k), GREY);
    for (const s of [0, 1]) {
      const [a, b] = [side[k - 1][s], side[k][s]], y = path[k - 1][2], u = path[k][2];
      F.rod([...a, y + 1.1], [...b, u + 1.1], 0.04, 0.04, 3, BAR), F.rod([...a, y + 0.55], [...b, u + 0.55], 0.025, 0.025, 3, BAR), F.rod([...b, u], [...b, u + 1.1], 0.03, 0.03, 3, BAR);
    }
  }
  for (const [x, z] of PIERS) F.drum([x, z], [0.42, 0.42], [0.42, 0.42], H(x, z) - 0.5, path[0][2] - THICK, 8, GREY);
  for (const [x, z, y] of pillars(path)) F.drum([x, z], [0.28, 0.28], [0.28, 0.28], H(x, z) - 0.5, y - THICK, 6, GREY);
  const top = path[0][2], foot = H(tx, tz) + KERB, n = fine ? 30 : 10, d = (tz - sz) / n, r = (top - foot) / n;
  for (let k = 0; k < n; k++) F.block([sx, sz + d * (k + 0.5)], [1, abs(d) / 2], [1, abs(d) / 2], top - r * (k + 1) - 0.35, top - r * k, GREY, undefined, true);
  for (const s of [-1, 1]) F.rod([sx + s, sz, top + 1], [tx + s, tz, foot + 1], 0.04, 0.04, 3, BAR), F.rod([tx + s, tz, foot - 0.2], [tx + s, tz, foot + 1], 0.04, 0.04, 3, BAR);
}

/** What is as large as a house is in the mesh of the houses: one sees it from far off. */
export function draw(i, j, H, fine, quad) {
  const mine = inPiece(i, j), F = frame({ quad: (a, b, c, d, n, layer, col) => quad(a, b, c, d, n, col) }, 0, 0, 0, 0);
  if (`${i}_${j}` === SHOP.piece) {
    const y = floorOf(SHOP.ring, H), foot = min(...SHOP.ring.map(([x, z]) => H(x, z))) - 0.5;
    for (const r of ROOF) F.solid(r.map(([x, z]) => [x, z, foot]), r.map(([x, z]) => [x, z, y + SHOP.high - 0.5]), WHITE);
  }
  if (mine(...BRIDGE.round)) bridge(F, H, fine);
}

/** What stops a cab: the fence of the school, the pillars and the foot of the ramp and of the stairs. */
export function walls(i, j) {
  const mine = inPiece(i, j), out = [], post = (x, z, r) => { const c = [[x - r, z - r], [x + r, z - r], [x + r, z + r], [x - r, z + r]]; c.forEach((a, k) => out.push([...a, ...c[(k + 1) % 4]])); };
  if (mine(...SCHOOL.gate)) { out.push(...SCHOOL.fence); for (const v of [-4.5, 4.5]) post(SCHOOL.gate[0], SCHOOL.gate[1] + v, 0.35); }
  if (mine(...BRIDGE.round)) {
    const path = way(4), side = edges(path, BRIDGE.half), [[sx, sz], [tx, tz]] = STAIRS;
    for (const [x, z] of PIERS) post(x, z, 0.42);
    for (const [x, z] of pillars(way(2).map(([x, z, t]) => [x, z, 0, t]))) post(x, z, 0.28);
    for (let k = 1; k < path.length; k++) if (path[k][2] > 0.6) for (const s of [0, 1]) out.push([...side[k - 1][s], ...side[k][s]]);
    out.push([sx - 1, sz, tx - 1, tz], [sx + 1, sz, tx + 1, tz], [tx - 1, tz, tx + 1, tz]);
  }
  return out;
}

/** The names: which face of letters, on which ground, and how bright at night. */
const written = (name, face, back, ink, hw, hh, lit) => { const w = 1024, h = max(64, round((w * hh) / hw)); return { w, h, hw, hh, lit, gap: 0, draw(g) { (g.fillStyle = back), g.fillRect(0, 0, w, h), (g.fillStyle = ink), (g.textAlign = 'center'), (g.textBaseline = 'middle'), (g.font = type(face, h * 0.72)), g.fillText(name, w / 2, h * 0.54, w * 0.92); } }; };
export function boards(i, j, H) {
  const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, mine = inPiece(i, j), out = [];
  const put = (key, f, u, v, y, what) => { const [x, z] = before(f, u, v); out.push({ ...what, key, x: x - ox, y, z: z - oz, r: reads(f.h) }); };
  LAMPS.forEach((s, k) => { const f = facing(s.wall), v = (s.from + s.to) / 2 - f.l / 2, [x, z] = before(f, 0, v); if (mine(f.x, f.z)) put(`lamps${k}`, f, OUT + 0.03, v, H(x, z) + KERB + TALL + BOARD / 2, written(s.name, s.face, s.back, s.ink, min((s.to - s.from) / 2 - 0.1, 5.4), BOARD / 2 - 0.05, 1.1)); });
  if (`${i}_${j}` === SHOP.piece) FRONTS.forEach((w, k) => { const f = facing(w), y = floorOf(SHOP.ring, H); put(`big${k}`, f, 0.06, 0, y + 7.2, written(SHOP.name, 'plain', SHOP.back, SHOP.ink, min(f.l / 2 - 0.8, 11), min(f.l / 2 - 0.8, 11) * 0.16, 0.45)); });
  if (mine(...SCHOOL.gate)) put('school', { x: SCHOOL.gate[0], z: SCHOOL.gate[1], h: PI }, 0.33, 0, H(...SCHOOL.gate) + KERB + 3.95, written('ΠΟΛΥΚΛΑΔΙΚΑ ΣΧΟΛΕΙΑ', 'plain', '#a39e93', '#27333b', 4.9, 0.45, 0));
  MALL.forEach(([x, z, h, hw, up], k) => { if (mine(x, z)) put(`mall${k}`, { x, z, h }, 0, 0, H(x, z) + KERB + up, written('ATHENS METRO MALL', 'plain', '#20242b', '#ffffff', hw, 0.9, 1.3)); });
  return out;
}

export function build(P, i, j, H, fine) {
  const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, mine = inPiece(i, j), glows = [], spots = [];
  LAMPS.forEach((s, k) => { const f = facing(s.wall); if (mine(f.x, f.z)) glows.push(...lamps(P, s, k, ox, oz, H, fine)); });
  if (`${i}_${j}` === SHOP.piece) glows.push(...shop(P, ox, oz, H));
  if (mine(...BRIDGE.round)) for (const [x, z] of [...PIERS, ...pillars(way(2).map(([x, z, t]) => [x, z, 0, t]))]) spots.push(x, z, 0.6);
  if (mine(...SCHOOL.gate)) {
    const y = H(...SCHOOL.at) + KERB, [gx, gz] = SCHOOL.gate, G = frame(P, gx - ox, H(gx, gz) + KERB, gz - oz, PI);
    for (const w of SCHOOL.walls) concrete(P, w, y, ox, oz, H, fine);
    for (const [x, z] of SCHOOL.towers) frame(P, x - ox, y, z - oz, 0.074).block([0, 0], [2.6, 3.2], [2.6, 3.2], H(x, z) - y - 0.5, SCHOOL.top + 3.6, RAW2);
    for (const w of SCHOOL.fence) fence(P, w, ox, oz, H, fine);
    for (const v of [-4.5, 4.5]) G.block([0, v], [0.35, 0.35], [0.35, 0.35], -0.5, 4.3, RAW), spots.push(gx, gz + v, 0.6);
    G.block([0, 0], [0.3, 5.2], [0.3, 5.2], 3.3, 4.6, RAW2, undefined, true);
  }
  return { glows, spots };
}
