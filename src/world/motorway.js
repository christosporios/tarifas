// What stands along the fast roads round Athens: guard rails, noise barriers of concrete and clear panels, walls, and between the two directions of Αττική Οδός the walls, masts and wires of the suburban railway.
// One of the `sites` of a city (src/cities/<id>/ground.js). Where it stands comes with each piece of the map, in `way` (tools/motorway.mjs), so no page has more of it than the pieces it drives through.
import { CHUNK, rnd, X0, Z0 } from '../../tools/geo.mjs';
import { BOARDS } from '../game/cashiers.js';
import { layer } from './grounds.js';
import { type } from './letters.js';

export const KINDS = { GUARD: 1, NOISE: 2, WALL: 3, JERSEY: 4, TRACK: 5, MAST: 6, WIRE: 7, TOLL: 8, BANK: 9 };
const { GUARD, NOISE, WALL, JERSEY, TRACK, MAST, WIRE, TOLL, BANK } = KINDS, PLAIN = 0, BARS = 1, Q = 1 / 50, KERB = 0.14;
const STEEL = 0xa6abac, POST = 0x7d8284, GREY = [0xa9a69d, 0xb1aea5, 0x9f9c94], CAP = 0xbfbcb3, CLEAR = 0x9fb8b6, FRAME = 0x6f7b7a, GALVANISED = 0x8b9192, COPPER = 0x3b3f40;
const FOOT = 1.1, CONCRETE = 2.9, APART = 4, TRACKWALL = 1.5, FENCE = 1.2, TALL = 7.6, LINE = 5.5; // metres: the concrete of a noise barrier, and of the wall where the road lies lower than the town (there are panels on both), from post to post, the wall along the tracks and the fence on it, a mast, and the wire

const own = new Map(); // by piece: what came with it
const at = (i, j) => own.get(`${i}_${j}`) || [];
export function tend(c, i, j) {
  const W = c.s.way, out = [], ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK;
  if (!W) return void own.delete(`${i}_${j}`);
  for (let k = 0; k < W.length; k += 8) out.push({ a: [ox + W[k] * Q, oz + W[k + 1] * Q], b: [ox + W[k + 2] * Q, oz + W[k + 3] * Q], kind: W[k + 4], lanes: W[k + 5], apart: W[k + 6] / 100 });
  own.set(`${i}_${j}`, out);
}
/** A toll station, whose row says the middle of the road, its right edge, how many lanes there are and how far apart. spot(metres to the right, metres on); islands: between which lanes somebody sits. */
function toll({ a, b, lanes, apart }) {
  const half = Math.hypot(b[0] - a[0], b[1] - a[1]), r = [(b[0] - a[0]) / half, (b[1] - a[1]) / half], f = [r[1], -r[0]], islands = Array.from({ length: lanes + 1 }, (_, k) => (k - lanes / 2) * apart);
  return { half, r, f, islands, lanes: islands.slice(1).map((u) => u - apart / 2), spot: (u, v) => [a[0] + r[0] * u + f[0] * v, a[1] + r[1] * u + f[1] * v] };
}
const ISLE = [0.55, 6], ROOF = 5.6; // metres: half as wide and as long as an island, and how high the roof is
/** What stops a cab: [ax, az, bx, bz]. */
export const walls = (i, j) => at(i, j).flatMap(({ a, b, kind, ...row }) => (kind === TOLL ? booths({ a, b, ...row }) : kind === WIRE ? [] : kind === MAST ? [[a[0] - 0.2, a[1], a[0] + 0.2, a[1]]] : [[...a, ...b]]));

const booths = (row) => { const t = toll(row); return t.islands.flatMap((u) => { const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([p, v]) => t.spot(u + p * ISLE[0], v * ISLE[1])); return q.map((p, k) => [...p, ...q[(k + 1) % 4]]); }); };

/** The roof over the lanes, the islands with their booths, and a bar that is up. */
function station(P, row, H, ox, oz, fine) {
  const t = toll(row), y = H(...row.a), wide = t.islands.at(-1) + 1.2, box = (u, v, h, hu, hv, high, col, pic = PLAIN) => { const [x, z] = t.spot(u, v); P.box([x - ox, y + h, z - oz], t.r, t.f, hu, hv, high, pic, col); };
  box(0, 0, ROOF, wide, 5.5, 0.7, 0xeceeec), box(0, 0, ROOF + 0.18, wide + 0.04, 5.54, 0.2, 0x1d7a4c), box(0, 0, ROOF - 0.04, wide - 0.5, 5, 0.05, 0xd5d8d6);
  const w = Math.min(8.4, t.islands.at(-1) - 0.3);
  box(0, -5.5, ROOF + 2.07 - w * 0.086 - 0.06, w + 0.08, 0.07, w * 0.172 + 0.12, 0x23272a); // the board that `boards` writes on, and its legs
  for (const p of [-0.7, 0.7]) box(p * w, -5.4, ROOF + 0.6, 0.08, 0.08, 1, 0x5b6064);
  for (const [k, u] of t.islands.entries()) {
    box(u, 0, -0.2, ISLE[0], ISLE[1], 0.4, 0xb9b8b2);
    for (const s of [-1, 1]) for (let n = 0; n < (fine ? 4 : 2); n++) box(u, s * (ISLE[1] - 0.35), 0.2 + n * (fine ? 0.25 : 0.5), ISLE[0] - 0.02, 0.3, fine ? 0.25 : 0.5, n % 2 ? 0xf1efe6 : 0xe3a81c);
    box(u, 3.2, 0.2, 0.14, 0.14, ROOF - 0.2, 0xdfe2e1), box(u, -3.2, 0.2, 0.14, 0.14, ROOF - 0.2, 0xdfe2e1);
    if (!k) continue; // whoever drives there has the booth on their left: the first island has none
    const o = t.islands[k - 1];
    box(o, 0, 0.2, ISLE[0] - 0.03, 1.3, 0.95, 0xdfe3e1), box(o, 0, 2.2, ISLE[0] + 0.06, 1.45, 0.16, 0x1d7a4c), box(o, 0, 2.36, ISLE[0] - 0.1, 1.3, 0.1, 0xeceeec);
    // open all round, so that one sees who works there (src/street/barriers.js): posts, and a rail under the roof
    for (const p of [-1, 1]) { for (const v of fine ? [-1.21, 0.5, 1.21] : [-1.21, 1.21]) box(o + p * 0.46, v, 1.15, 0.035, 0.035, 1.05, 0x2b4a52); box(o + p * 0.46, 0, 2.1, 0.03, 1.22, 0.1, 0x2b4a52); }
    box(o, 1.22, 1.15, 0.44, 0.025, 1.05, 0x35505a);
    if (fine) box(o, 0, ROOF - 0.12, 0.09, 4.6, 0.07, 0xfffbe8), box(o, -ISLE[1] - 0.12, 0.2, 0.16, 0.16, 0.95, 0xe3a81c);
    box(o, 1.9, 0.2, 0.17, 0.17, 0.9, 0xd9a11c); // what lifts the bar, which src/street/barriers.js puts there
  }
}
/** Over every lane, how one pays there. The left ones are for those who have the small box on the windscreen. */
export function boards(i, j, H) {
  const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK;
  return at(i, j).filter((w) => w.kind === TOLL).flatMap((row) => {
    const t = toll(row), y = H(...row.a) + ROOF - 0.55;
    const n = Math.abs(Math.round(row.a[0] * 3 + row.a[1])) % BOARDS.length, wide = Math.min(8.4, t.islands.at(-1) - 0.3), put = (key, w, h, draw, u, v, up, hw, hh, lit) => { const [x, z] = t.spot(u, v); return { key, w, h, draw, x: x - ox, y: up, z: z - oz, r: t.r, hw, hh, lit, gap: 0 }; };
    const price = t.lanes.flatMap((_, k) => (k < Math.max(1, Math.floor(t.lanes.length / 3)) ? [] : [put('toll price', 128, 64, prices, t.islands[k], -1.34, H(...row.a) + 0.72, 0.44, 0.22, 0.3)]));
    return [put('toll word ' + n, 1024, 88, (g) => word(g, BOARDS[n]), 0, -5.62, y + 2.62, wide, (wide * 88) / 1024, 0.9), ...price, ...t.lanes.map((u, k) => { const pass = k < Math.max(1, Math.floor(t.lanes.length / 3)), [x, z] = t.spot(u, -5.6); return { key: pass ? 'toll pass' : 'toll cash', w: 192, h: 80, draw: (g) => pay(g, pass), x: x - ox, y, z: z - oz, r: t.r, hw: 1.1, hh: 0.46, lit: 0.6, gap: 0 }; })];
  });
}
const prices = (g) => { (g.fillStyle = '#ffffff'), g.fillRect(0, 0, 128, 64), (g.fillStyle = '#1b1d1f'), (g.textAlign = 'center'), (g.font = type('plain', 40)), g.fillText('2,60 €', 64, 47, 120); };
/** In yellow on black, as the boards over the motorway. */
function word(g, text) {
  (g.fillStyle = '#101214'), g.fillRect(0, 0, 1024, 88), (g.strokeStyle = '#5b6064'), (g.lineWidth = 4), g.strokeRect(2, 2, 1020, 84);
  (g.fillStyle = '#ffc72e'), (g.textAlign = 'center'), (g.font = type('plain', 40)), g.fillText(text, 512, 58, 990);
}
function pay(g, pass) {
  (g.fillStyle = '#ffffff'), g.fillRect(0, 0, 192, 80), (g.fillStyle = pass ? '#0b3f8c' : '#0d6b3f'), g.fillRect(4, 4, 184, 72);
  (g.textAlign = 'center'), (g.font = type('plain', pass ? 44 : 30)), (g.fillStyle = pass ? '#f4c81d' : '#ffffff'), g.fillText(pass ? 'e-PASS' : 'ΜΕΤΡΗΤΑ', 96, pass ? 54 : 36, 172);
  if (!pass) (g.font = type('plain', 25, 500)), g.fillText('ΚΑΡΤΕΣ · CARDS', 96, 65, 172);
}

/** As `build` in grounds.js. */
export function build(P, i, j, H, fine) {
  const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, y = (p) => H(...p) + KERB;
  for (const row of at(i, j)) {
    const { a, b, kind } = row;
    if (kind === TOLL) { station(P, row, H, ox, oz, fine); continue; }
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = [d[1], 0, -d[0]], back = [-n[0], 0, -n[2]], up = [0, 1, 0], ya = y(a), yb = y(b);
    const pt = (p, h, o, v) => [p[0] - ox + n[0] * o, h + v, p[1] - oz + n[2] * o];
    const strip = (o0, h0, o1, h1, N, col, pic = PLAIN, u = 1, v = 1) => P.quad(pt(b, yb, o0, h0), pt(a, ya, o0, h0), pt(a, ya, o1, h1), pt(b, yb, o1, h1), N, pic, col, u, v);
    /** Two sides and a top. */
    const wall = (half, top, col, cap = col) => (strip(half, -0.35, half, top, n, col), strip(-half, top, -half, -0.35, back, col), strip(half, top, -half, top, up, cap));
    const posts = (every, half, from, high, col, o = 0) => { for (let k = 0, m = Math.max(1, Math.round(l / every)); k < m; k++) { const t = k / m; P.box([a[0] + (b[0] - a[0]) * t - ox + n[0] * o, ya + (yb - ya) * t + from, a[1] + (b[1] - a[1]) * t - oz + n[2] * o], d, [n[0], n[2]], half, half, high, PLAIN, col); } };
    const tint = GREY[Math.floor(rnd(Math.round(a[0] / 9), Math.round(a[1] / 9), 4) * GREY.length)];
    if (kind === GUARD) {
      if (fine) strip(0.06, 0.42, 0.13, 0.57, [n[0] * 0.9, -0.4, n[2] * 0.9], STEEL), strip(0.13, 0.57, 0.06, 0.73, [n[0] * 0.9, 0.4, n[2] * 0.9], STEEL), strip(-0.04, 0.73, -0.04, 0.42, back, POST), posts(2.7, 0.05, -0.3, 1, POST, -0.02);
      else strip(0.08, 0.42, 0.08, 0.73, n, STEEL), strip(-0.04, 0.73, -0.04, 0.42, back, POST);
    } else if (kind === JERSEY) wall(0.22, 0.85, tint);
    else if (kind === WALL) wall(0.17, 2.1, tint, CAP);
    else if (kind === NOISE || kind === BANK) {
      const BASE = kind === BANK ? CONCRETE : FOOT, PANELS = BASE + (kind === BANK ? 1.6 : 2.2);
      wall(0.16, BASE, tint, CAP);
      strip(0.02, BASE, 0.02, PANELS, n, CLEAR, 8, l / 2, 1); // glass is seen from both sides
      strip(0.05, PANELS - 0.05, 0.05, PANELS + 0.05, n, FRAME), strip(-0.05, PANELS + 0.05, -0.05, PANELS - 0.05, back, FRAME);
      posts(APART, 0.07, 0, PANELS + 0.08, FRAME);
    } else if (kind === TRACK) {
      wall(0.15, TRACKWALL, tint, CAP), strip(0, TRACKWALL, 0, TRACKWALL + FENCE, n, GALVANISED, BARS, l / 1.55), fine && posts(APART, 0.035, TRACKWALL, FENCE + 0.06, GALVANISED);
    } else if (kind === MAST) {
      const foot = y(a), box = (p, h, along, out, high) => P.box([p[0] - ox, foot + h, p[1] - oz], d, [n[0], n[2]], along, out, high, PLAIN, GALVANISED), m = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      box(a, -0.3, 0.13, 0.13, TALL + 0.3), box(m(0.5), LINE + 1.35, l / 2, 0.035, 0.07), fine && box(m(0.55), LINE + 0.35, l * 0.45, 0.025, 0.05), fine && box(b, LINE, 0.03, 0.03, 1.35);
    } else if (kind === WIRE) for (const h of fine ? [LINE, LINE + 1.2] : [LINE]) strip(0.015, h, 0.015, h + 0.035, n, COPPER), strip(-0.015, h + 0.035, -0.015, h, back, COPPER);
  }
  return { glows: [], spots: [] };
}
