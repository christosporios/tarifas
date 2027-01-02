// The garages: the ground floor of a real house, open to the street under a rolled-up shutter, as car workshops are here, with a cab up on the lift. One drives there to have one's own cab done up (game/garages.js).
// Real workshops (tools/garages.mjs), but nobody's name, and all of them alike: they lead to the same place. A room as in inside.js, and not a picture on the wall as at the petrol stations in the middle of the city
// (garage.js): one drives up to it and stops before it, and from so near a picture is flat.
import { CHUNK, X0, Z0 } from '../../tools/geo.mjs';
import { WORKSHOP } from '../game/stations.js';
import { NAMES, word } from './written.js';
import { here } from './grounds.js';
import { type } from './letters.js';
import { shapes } from './sites.js';
import { free, near, planned } from './station.js';

const KERB = 0.14, WIDE = 6.4, DEEP = 6, HIGH = 3.1, BAND = 0.78, OUT = 0.34; // metres: the room, the band over it and how far that comes out
const POST = { u: 3.95, back: 0.78 }; // the pole at the kerb: metres along the street from the middle, and from the kerb
const SIGN = { back: 0.34, y: 5.7, hw: 0.8, hh: 2, thick: 0.1 }; // what hangs on it: how far its middle is from the kerb, clear of balconies, how high, over buses and vans, half as wide and high as it is, and half of how thick. Drivers asked each other where the garages are while they drove past (29 Dec 2026)
const HERE = { y: 2.9, hw: 0.7, hh: 0.4, thick: 0.05 }; // and the board below it, which says where to stop
const BAY = { long: 4.6, from: 0.18, to: 2.6 }; // the place for the cab, painted on the street: half as long as it is, and from where to where from the kerb. Inside what beside() in stations.js takes for being there
const { yellow: YELLOW, black: BLACK } = WORKSHOP, hex = (c) => `#${c.toString(16)}`, GOLD = hex(YELLOW), INK = hex(BLACK);
const GREEN = 0x4d7a5c, WALL = 0xd5d3c8, FLOOR = 0x7b7a75, STEEL = 0xa9adaf, BLUE = 0x2456a0, RED = 0xb3201f, TYRE = 0x101113, GLASS = 0x222c33, SLATS = 0x9a9fa1;
const UP = [0, 1, 0];
const SPANNER = WORKSHOP.spanner.match(/[\d.]+/g).map(Number);

/** One of the `sites` of a city, see src/cities/<id>/ground.js. */
export const workshops = (list) => frontage(list, {
  key: 'garage', main: YELLOW, dark: BLACK, wide: WIDE, deep: DEEP, high: HIGH, wall: WALL, floor: FLOOR, gate: 2.75, name: () => NAMES.garage, furnish: () => furnish, glows, column, stop,
  spots: (s) => [...s.at(-2.7, s.back - 0.45), 0.55], // the tyres before the shutter
});
/** A room at the foot of a house before which one stops, with its tall sign and its place at the kerb: the garages, and the nail salons (salon.js).
    look: key: for its pictures, main, dark: its two colours, wide, deep, high, wall, floor: the room, as in inside.js, gate: half of what is kept free before it, name(k), furnish(k): of the one in row k, glows(s), column(g, w, h), stop(g, w, h): what is painted on the two boards, spots(s): what stands outside. */
export function frontage(list = [], look) {
  const { key, main: YELLOW, dark: BLACK, wide, deep, high, wall, floor, gate } = look;
  const all = planned(list), own = (i, j) => all.filter((s) => here(s.x, s.z, X0 + i * CHUNK, Z0 + j * CHUNK)), foot = (s) => [POST.u, POST.back - s.kerb];
  const rooms = all.map((s, k) => { const [x, z] = s.at(0, s.back); return { name: look.name(k), x, z, wide, deep, high, wall, floor, furnish: look.furnish(k), glows: look.glows }; });
  const tend = (c) => { for (const s of near(all, c.ox, c.oz)) free(c, s); };
  const walls = (i, j) => own(i, j).flatMap((s) => { const [u, v] = foot(s), p = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => s.at(u + a * 0.08, v + b * 0.08)); return p.map((a, k) => [...a, ...p[(k + 1) % 4]]); });

  /** What is seen from as far as the houses are: the pole, and the sign without what is on it. */
  function draw(i, j, H, fine, quad) {
    for (const s of own(i, j)) {
      const [u, v] = foot(s), [x, z] = s.at(u, v), { box } = shapes(x, H(x, z) + KERB, z, s.a, quad), m = SIGN.back - POST.back, { y, hw, hh, thick } = SIGN;
      box(-0.06, 0.06, -0.06, 0.06, -0.1, y - hh, BLACK), box(-thick, thick, m - hw, m + hw, y - hh, y + hh, YELLOW);
    }
  }
  /** Where the cab goes: yellow all over, a black line round it, and an arrow to the door. */
  function bay(P, s, at) {
    const { long, from, to } = BAY, v = (d) => -s.kerb - d, flat = (u0, u1, d0, d1, up, col) => P.quad(at(u0, v(d0), up), at(u1, v(d0), up), at(u1, v(d1), up), at(u0, v(d1), up), UP, 0, col), LINE = 0.14, IN = 0.12;
    const n = 6, w = (2 * long) / n, mid = (from + to) / 2;
    for (let k = 0; k < n; k++) {
      const a = k * w - long, b = a + w;
      flat(a, b, from, mid, 0.02, YELLOW), flat(a, b, mid, to, 0.02, YELLOW); // in pieces, as the street is not flat
      for (const d of [from + IN, to - IN - LINE]) flat(a + (k ? 0 : IN), b - (k < n - 1 ? 0 : IN), d, d + LINE, 0.03, BLACK);
    }
    for (const u of [-long + IN, long - IN - LINE]) flat(u, u + LINE, from + IN, to - IN, 0.03, BLACK);
    flat(-0.2, 0.2, mid, to - 0.45, 0.03, BLACK);
    P.quad(at(-0.02, v(from + 0.45), 0.03), at(0.02, v(from + 0.45), 0.03), at(0.75, v(mid), 0.03), at(-0.75, v(mid), 0.03), UP, 0, BLACK);
  }
  /** The foot of the sign, two lines from the shutter to the kerb between which nobody parks, and what whoever walks past goes round. */
  function build(P, i, j, H) {
    const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, spots = [], glows = [];
    for (const s of own(i, j)) {
      const c = Math.cos(s.a), n = Math.sin(s.a), at = (u, v, up) => { const [x, z] = s.at(u, v); return [x - ox, H(x, z) + KERB + up, z - oz]; }, on = (u, v, up) => { const [x, z] = s.at(u, v); return [x - ox, H(x, z) + up, z - oz]; }, [u, v] = foot(s);
      P.box(at(u, v, 0), [c, n], [-n, c], 0.09, 0.09, 0.5, 0, YELLOW), P.box(at(u, v, HERE.y - HERE.hh), [c, n], [-n, c], HERE.thick, HERE.hw, 2 * HERE.hh, 0, BLACK);
      bay(P, s, on), glows.push(...on(1.5, -s.kerb - 1.2, 0), 4.2, 4.6, 3.6, 1.3);
      for (const e of [-1, 1]) for (let a = -s.kerb + 0.16, k = 0; a < s.back - 0.2; a += 0.6, k++) { const b = Math.min(a + 0.6, s.back - 0.05), w = 0.07; P.quad(at(e * gate - w, b, 0.015), at(e * gate + w, b, 0.015), at(e * gate + w, a, 0.015), at(e * gate - w, a, 0.015), UP, 0, k % 2 ? BLACK : YELLOW); }
      spots.push(...s.at(u, v), 0.4, ...look.spots(s));
    }
    return { glows, spots };
  }
  /** What is on it, for whoever comes up the street and for whoever comes down. */
  function boards(i, j, H) {
    return own(i, j).flatMap((s) => {
      const [u, v] = foot(s), y = H(...s.at(u, v)) + KERB, r = [-Math.sin(s.a), Math.cos(s.a)];
      const put = (key, w, h, draw, back, { y: up, hw, hh, thick }, lit) => { const [x, z] = s.at(u, back - s.kerb); return { key, w, h, draw, x: x - X0 - i * CHUNK, y: y + up, z: z - Z0 - j * CHUNK, r, hw, hh, lit, gap: thick + 0.012 }; };
      return [put(`${key} post`, 160, 400, (g) => look.column(g, 160, 400), SIGN.back, SIGN, 0.95), put(`${key} here`, 196, 112, (g) => look.stop(g, 196, 112), POST.back, HERE, 0.8)];
    });
  }
  return { tend, walls, rooms, draw, build, boards };
}

/** Its lamps: two under the ceiling, and what falls out onto the pavement. */
const glows = (s) => { const m = s.u1 - s.u0; return [[m * 0.3, -2.6, 2.6, 5.4, 4.4, 4.7, 4.5], [m * 0.76, -2.8, 2.6, 5, 4.2, 4.5, 4.3], [m / 2, 1.3, 0.4, 4.6, 3.8, 3.9, 3.5]].map(([u, ...more]) => [s.u0 + u, ...more]); };

function furnish(P, L, s, want, flat, fine) {
  const { r, n } = s, m = s.u1 - s.u0, N = [n[0], 0, n[1]], R = [r[0], 0, r[1]], left = [-r[0], 0, -r[1]];
  /** u from the left end of the opening, d into it, v up from its floor. */
  const p = (u, d, v) => { const [x, z] = s.at(s.u0 + u, -d); return [x, s.y + 0.02 + v, z]; };
  const box = (u, d, v, hu, hd, h, col, layer = L.plain) => P.box(p(u, d, v), r, n, hu, hd, h, layer, col);
  const face = (u0, u1, d, v0, v1, col, layer = L.plain) => P.quad(p(u0, d, v0), p(u1, d, v0), p(u1, d, v1), p(u0, d, v1), N, layer, col);
  const side = (u, e, d0, d1, v0, v1, col) => { const [a, b] = e > 0 ? [d1, d0] : [d0, d1]; P.quad(p(u, b, v0), p(u, a, v0), p(u, a, v1), p(u, b, v1), e > 0 ? R : left, L.plain, col); };
  const many = fine ? 14 : 8, turn = (2 * Math.PI) / many;
  /** Something round whose axis runs along the front: its middle, how large, half as wide as it is, and its hub. */
  const wheel = (u, d, v, size, half, col, hub) => {
    const q = (k, w, far = size) => p(u + w, d + Math.cos(k * turn) * far, v + Math.sin(k * turn) * far), out = (k) => [-n[0] * Math.cos(k * turn), Math.sin(k * turn), -n[1] * Math.cos(k * turn)];
    for (let k = 0; k < many; k++) P.quad(q(k, -half), q(k + 1, -half), q(k + 1, half), q(k, half), out(k + 0.5), L.plain, col), P.bend(out(k), out(k + 1));
    for (const e of [-1, 1]) for (const [w, far, c] of [[half, size, col], [half + 0.01, size * 0.6, hub]]) for (let k = 0; k + 2 < many; k += 2) { const o = [0, k + 1, k + 2, Math.min(k + 3, many)].map((i) => q(i, w * e, far)); P.quad(...(e > 0 ? o.reverse() : o), e > 0 ? R : left, L.plain, c); }
  };
  /** A tyre that lies on the others. */
  const tyre = (u, d, v, size = 0.31) => {
    const at = (k, f, up) => p(u + Math.cos(k * turn) * size * f, d + Math.sin(k * turn) * size * f, v + up), out = (k) => { const c = Math.cos(k * turn), t = Math.sin(k * turn); return [r[0] * c - n[0] * t, 0, r[1] * c - n[1] * t]; };
    for (let k = 0; k < many; k++) {
      for (const [f0, f1, y0, y1] of [[0.93, 1, 0, 0.05], [1, 1, 0.05, 0.14], [1, 0.93, 0.14, 0.19]]) P.quad(at(k + 1, f0, y0), at(k, f0, y0), at(k, f1, y1), at(k + 1, f1, y1), out(k + 0.5), L.plain, TYRE), P.bend(out(k + 1), out(k));
      P.quad(at(k + 1, 0.93, 0.19), at(k, 0.93, 0.19), at(k, 0.55, 0.17), at(k + 1, 0.55, 0.17), UP, L.plain, 0x1d1e20);
    }
  };
  const picture = (key, w, h, draw, u, d, v, hw, hh, lit) => flat(want(`garage ${key}`, w, h, (g) => draw(g, w, h)), ...p(u, d, v), r, hw, hh, lit);

  // green up to the shoulder, a yellow line over it, and plaster of its own above that: on the walls of houses there are posters
  const TOP = 1.45, D = DEEP - 0.03;
  face(0, m, D, 0, TOP, GREEN), face(0, m, D - 0.005, TOP, TOP + 0.07, YELLOW), face(0, m, D, TOP, HIGH - 0.03, WALL), side(0.03, 1, 0.1, D, TOP, HIGH - 0.03, WALL), side(m - 0.03, -1, 0.1, D, TOP, HIGH - 0.03, WALL);
  side(0.03, 1, 0.1, D, 0, TOP, GREEN), side(m - 0.03, -1, 0.1, D, 0, TOP, GREEN), side(0.035, 1, 0.1, D, TOP, TOP + 0.07, YELLOW), side(m - 0.035, -1, 0.1, D, TOP, TOP + 0.07, YELLOW);
  // tubes of light, along the cab and over the bench
  for (const u of [0.45, m * 0.6, m - 0.75]) for (const d of [1.7, 4]) box(u, d, HIGH - 0.13, 0.1, 0.8, 0.06, 0xe8e9e6), box(u, d, HIGH - 0.17, 0.045, 0.75, 0.05, 0xf4fff8, L.globe);

  // the lift: two posts with arms, and on them a cab, its nose to the street, so high that one can stand under it
  const u = m * 0.33, up = 1.02, front = 0.95;
  for (const e of [-1, 1]) {
    box(u + e * 1.18, 2.95, 0, 0.13, 0.17, 2.85, BLUE), box(u + e * 1.18, 2.95, 0, 0.2, 0.32, 0.05, BLUE), box(u + e * 1.12, 2.95, up - 0.1, 0.16, 0.24, 0.34, BLACK);
    for (const d of [2.2, 3.7]) box(u + e * 0.85, d, up - 0.04, 0.09, 0.75, 0.09, STEEL);
  }
  box(u, 2.95, 2.8, 1.3, 0.12, 0.1, BLUE);
  cab(u, front, up);

  // on the right the red chest with its drawers, a bench with a vice, and what hangs over them
  const c = m - 1.05;
  box(c, DEEP - 0.42, 0.12, 0.62, 0.28, 0.95, RED), box(c, DEEP - 0.42, 1.07, 0.5, 0.24, 0.36, RED), box(c, DEEP - 0.42, 0, 0.55, 0.22, 0.12, BLACK);
  for (const [v, w] of [[0.22, 0.58], [0.44, 0.58], [0.66, 0.58], [0.86, 0.58], [1.13, 0.46], [1.28, 0.46]]) face(c - w + 0.04, c + w - 0.04, DEEP - 0.42 - (w > 0.5 ? 0.29 : 0.25), v, v + 0.03, 0xdadcdc);
  picture('tools', 256, 128, tools, c - 0.05, DEEP - 0.05, 2.2, 0.98, 0.49, 0.3);
  box(m - 0.36, 3.1, 0.82, 0.32, 1.05, 0.07, 0x8a6a45);
  for (const d of [2.15, 4.05]) box(m - 0.36, d, 0, 0.28, 0.05, 0.82, STEEL);
  box(m - 0.42, 2.45, 0.89, 0.09, 0.16, 0.2, BLUE), box(m - 0.3, 3.2, 0.89, 0.12, 0.2, 0.24, RED);
  if (fine) for (const [d, col] of [[3.6, 0xe0a92e], [3.76, 0x2f6db0], [3.92, 0x1f6b4a]]) box(m - 0.24, d, 0.89, 0.07, 0.06, 0.26, col);
  // tyres: on a rack on the wall, and in stacks, the nearest before the shutter where everybody sees them
  for (const e of fine ? [0, 1, 2, 3, 4] : [0, 2, 4]) wheel(m - 0.24, 1.5 + e * 0.66, 1.98, 0.31, 0.1, TYRE, 0x55585a);
  for (const d of [1.15, 4.6]) box(m - 0.24, d + 0.2, 1.58, 0.22, 0.03, 0.05, STEEL);
  for (const [a, d, many] of [[m - 0.42, -0.45, 4], [m - 0.45, 0.62, 5], [m - 1.95, DEEP - 0.5, 3]]) { const g = d < 0 ? s.rise(s.u0 + a, -d) - 0.02 : 0; for (let k = 0; k < many; k++) tyre(a + (k % 2) * 0.03, d, g + k * 0.2); }
  // oil on the floor, a drum of it, and a trolley jack in the middle
  box(0.36, DEEP - 0.45, 0, 0.27, 0.27, 0.86, BLUE), box(m * 0.66, 1.75, 0.05, 0.14, 0.38, 0.12, RED), P.thin(p(m * 0.66, 1.5, 0.12), p(m * 0.66, 1.05, 0.85), 0.02, N, R, BLACK);
  P.quad(p(u - 0.5, 3.6, 0.008), p(u + 0.35, 3.8, 0.008), p(u + 0.45, 2.5, 0.008), p(u - 0.35, 2.3, 0.008), UP, L.plain, 0x4c4b48);

  // the opening: its shutter rolled up under the band, the rails it runs in, black and yellow so that nobody drives into them
  for (let k = 0; k < 4; k++) box(m / 2, 0.16 - (k % 2) * 0.02, HIGH - 0.12 - k * 0.1, m / 2, 0.05, 0.085, k % 2 ? SLATS : 0x858a8c);
  box(m / 2, 0.15, HIGH - 0.5, m / 2, 0.06, 0.05, BLACK);
  for (const e of [0.09, m - 0.09]) for (let k = 0; k < 10; k++) box(e, 0.02, (k * HIGH) / 10, 0.1, 0.1, HIGH / 10, k % 2 ? BLACK : YELLOW);
  // a step where the pavement lies lower or higher than the floor: concrete, sloping, as wide as the opening
  const ramp = (a, b) => { const h = (x, o) => s.rise(s.u0 + x, o) + 0.005; P.quad(p(a, -0.75, h(a, 0.75)), p(b, -0.75, h(b, 0.75)), p(b, 0.05, 0.012), p(a, 0.05, 0.012), UP, L.plain, 0x9c9a93); };
  for (let k = 0; k < 4; k++) ramp((k * m) / 4, ((k + 1) * m) / 4);
  // the band with the name
  box(m / 2, -OUT / 2, HIGH, m / 2 + 0.06, OUT / 2, BAND, BLACK);
  const W = 640, T = Math.round((W * BAND) / (m + 0.12));
  picture(`band ${T}`, W, T, band, m / 2, -OUT - 0.012, HIGH + BAND / 2, m / 2 + 0.06, BAND / 2, 0.8);
  for (const k of fine ? [0.2, 0.5, 0.8] : [0.5]) box(m * k, -OUT / 2, HIGH - 0.05, 0.5, 0.05, 0.05, 0xf4fff8, L.globe);

  /** The cab on the lift, from below and from the front: what one sees of it from the street. d: its nose, v: its belly. */
  function cab(u, d, v) {
    const W = 0.86, prism = (pts, w, col, cols = {}, taper = 0) => {
      const hw = (y) => w - taper * Math.max(0, y - pts[0][1]);
      for (const [k, a] of pts.entries()) { const b = pts[(k + 1) % pts.length], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), ny = -dx / l, nd = dy / l; P.quad(p(u + hw(a[1]), d + a[0], v + a[1]), p(u - hw(a[1]), d + a[0], v + a[1]), p(u - hw(b[1]), d + b[0], v + b[1]), p(u + hw(b[1]), d + b[0], v + b[1]), [-n[0] * nd, ny, -n[1] * nd], L.plain, cols[k] ?? col); }
      for (const e of [-1, 1]) for (let k = 1; k + 1 < pts.length; k += 2) { const q = [pts[0], pts[k], pts[k + 1], pts[Math.min(k + 2, pts.length - 1)]].map(([x, y]) => p(u + e * hw(y), d + x, v + y)); P.quad(...(e > 0 ? q.reverse() : q), e > 0 ? R : left, L.plain, cols.side ?? col); }
    };
    // outlines from the belly at the nose round by the roof, in metres back from the nose and up; seen from the left they run clockwise
    prism([[4.25, 0.12], [4.35, 0.5], [4.25, 0.8], [2.9, 0.84], [1.25, 0.8], [0.1, 0.62], [0, 0.4], [0.08, 0.1]].reverse(), W, YELLOW, { 7: BLACK });
    prism([[1.25, 0.78], [1.95, 1.3], [3.25, 1.32], [3.95, 0.78]], W - 0.06, YELLOW, { 0: GLASS, 2: GLASS, side: GLASS }, 0.24);
    box(u, d + 0.05, v + 0.2, W - 0.02, 0.09, 0.14, BLACK), box(u, d + 0.02, v + 0.38, 0.34, 0.03, 0.11, BLACK);
    for (const e of [-1, 1]) box(u + e * 0.62, d + 0.05, v + 0.4, 0.17, 0.06, 0.13, 0xf2f1e6), [0.82, 3.42].forEach((a) => wheel(u + e * (W - 0.1), d + a, v + 0.08, 0.31, 0.1, TYRE, 0xb9bcbd));
    box(u, d + 2.45, v + 1.32, 0.22, 0.09, 0.13, 0xfff3c4, L.globe);
  }
}

/** A sign of straight lines in a square of that size at x, y. */
export function outline(g, path, x, y, size, ink) {
  g.fillStyle = ink, g.beginPath();
  for (let k = 0; k < path.length; k += 2) g[k ? 'lineTo' : 'moveTo'](x + (path[k] * size) / 24, y + (path[k + 1] * size) / 24);
  g.closePath(), g.fill();
}
const spanner = (g, ...at) => outline(g, SPANNER, ...at);
function band(g, w, h) {
  g.fillStyle = INK, g.fillRect(0, 0, w, h), g.fillStyle = GOLD, g.fillRect(0, h * 0.9, w, h * 0.1);
  g.textAlign = 'center', g.font = type('fat', h * 0.82), g.fillText(NAMES.garage, w / 2, h * 0.76, w * 0.6);
  for (const x of [w * 0.1, w * 0.9]) spanner(g, x - h * 0.55, h * -0.1, h * 1.1, GOLD);
}
/** The tall sign: the spanner in its disc, and the name under it, letter by letter. */
const column = (g, w, h) => tall(g, w, h, GOLD, INK, NAMES.garage, SPANNER);
export function tall(g, w, h, main, ink, name, path) {
  g.fillStyle = main, g.fillRect(0, 0, w, h);
  g.fillStyle = ink, g.beginPath(), g.arc(w / 2, w * 0.5, w * 0.42, 0, 7), g.fill(), outline(g, path, w * 0.02, w * 0.02, w * 0.96, main);
  const from = w * 0.93, step = (h - from - w * 0.08) / name.length;
  g.textAlign = 'center', g.fillStyle = ink, g.font = type('fat', step * 1.15);
  [...name].forEach((t, k) => g.fillText(t, w / 2, from + step * (k + 0.88), w * 0.7));
}
/** What newcomers do not know: that one only has to stop. */
const stop = (g, w, h) => halt(g, w, h, GOLD, INK);
export function halt(g, w, h, main, ink) {
  g.fillStyle = main, g.fillRect(0, 0, w, h), g.fillStyle = ink, g.textAlign = 'center';
  g.font = type('tight', h * 0.36), g.fillText(word('ΣΤΑΜΑΤΗΣΤΕ', 'PLEASE STOP'), w / 2, h * 0.42, w * 0.92);
  g.font = type('tight', h * 0.42), g.fillText(word('ΕΔΩ', 'HERE'), w * 0.42, h * 0.88, w * 0.5);
  const x = w * 0.72, y = h * 0.54, a = h * 0.17;
  g.fillRect(x - a * 0.35, y, a * 0.7, h * 0.18), g.beginPath(), g.moveTo(x - a, y + h * 0.16), g.lineTo(x + a, y + h * 0.16), g.lineTo(x, y + h * 0.36), g.closePath(), g.fill();
}
/** A board with an outline for every tool, and those that nobody has borrowed. */
function tools(g, w, h) {
  const bar = (x, y, bw, bh, col) => (g.fillStyle = col, g.fillRect(x, y, bw, bh));
  bar(0, 0, w, h, '#b99a6b'), bar(4, 4, w - 8, h - 8, '#c9ab7b');
  for (let k = 0; k < 7; k++) k !== 4 && spanner(g, 6 + k * 21, 6 + k * 1.5, 44 - k * 3, '#33383b');
  for (let k = 0; k < 6; k++) bar(168 + k * 13, 14, 5, 16, ['#b3201f', '#e0a92e', '#2456a0'][k % 3]), bar(169.5 + k * 13, 30, 2, 20 - k * 2, '#5b6062');
  bar(20, 70, 66, 6, '#33383b'), bar(20, 62, 12, 22, '#33383b'), bar(104, 66, 7, 46, '#8a5a2c'), bar(94, 60, 28, 11, '#33383b');
  g.strokeStyle = '#1f2224', g.lineWidth = 5, g.beginPath(), g.arc(165, 88, 21, 0, 7), g.stroke(), bar(200, 66, 44, 50, '#f3f0e4'), bar(204, 70, 36, 16, '#b3201f');
}
