// What one knows Hammersmith by, and what the map has no height or no shape for: the green and gold bridge that hangs over the river, the Ark beside the flyover, and the white front of the Apollo under it.
// The outlines and the middle of the bridge are those of OpenStreetMap; towers, chains and the swell of the Ark are after what such photographs show, and made once, when somebody comes near.
// No car may cross the bridge, as in truth since 2019: it is here to be looked at.
import * as THREE from 'three';
import { Build, Frame, IRON, PLAIN, STONE } from '../../world/build.js';

const { abs, atan2, floor, hypot, max, min, PI } = Math, SEEN = 2200, MID = [4700, 2250]; // metres
const GREEN = 0x3d5b46, DEEP = 0x2c4435, GOLD = 0xb59544, PIER = 0xb3ab98, ROAD = 0x3b3d3f, WALK = 0x77736a;
/** From the north bank to the south, how wide, and where along it the two towers stand. */
const A = [4880, 2302], B = [5009.5, 2501], LONG = hypot(B[0] - A[0], B[1] - A[1]), WIDE = 6.6, TOWERS = [LONG / 2 - 64, LONG / 2 + 64], TOP = 15.5;
/** How high the road is at u, over its ends. */
const arch = (u) => 1.5 * (1 - ((2 * u) / LONG - 1) ** 2);
/** How high the chain is there: from behind the small towers on the banks up over the large ones, and down to the railing in the middle. */
export function chain(u) {
  const [p, q] = TOWERS, t = u < p ? u / p : u > q ? (LONG - u) / (LONG - q) : 0;
  if (t || u <= 0 || u >= LONG) return 2.2 + (arch(p) + TOP - 2.2) * max(0, t) ** 1.5;
  const k = (2 * (u - p)) / (q - p) - 1;
  return arch(u) + 1.7 + (TOP - 1.7) * k * k;
}
export function bridge(ground) {
  const M = new Build(), F = new Frame(A[0], A[1], atan2(B[1] - A[1], B[0] - A[0]), A[0], A[1]), g = ground + 0.16, n = 52, at = (k) => (LONG * k) / n;
  const strip = (a, b, v0, v1, up, col, kind = PLAIN, d = 1) => M.quad(F.at(a, v0, g + arch(a) + up), F.at(b, v0, g + arch(b) + up), F.at(b, v1, g + arch(b) + up), F.at(a, v1, g + arch(a) + up), [0, d, 0], col, kind);
  const side = (a, b, v, lo, hi, d, col) => M.quad(F.at(a, v, g + arch(a) + lo), F.at(b, v, g + arch(b) + lo), F.at(b, v, g + arch(b) + hi), F.at(a, v, g + arch(a) + hi), F.dir(0, d), col, IRON);
  for (let k = 0; k < n; k++) {
    const a = at(k), b = at(k + 1);
    strip(a, b, -3.1, 3.1, 0, ROAD), strip(a, b, -WIDE, WIDE, -0.9, DEEP, IRON, -1);
    for (const d of [-1, 1]) {
      strip(a, b, d > 0 ? 3.1 : -WIDE, d > 0 ? WIDE : -3.1, 0.14, WALK);
      side(a, b, d * WIDE, -0.95, 0.2, d, GREEN), side(a, b, d * WIDE, -0.1, 0.04, d * 1, GOLD);
      // the railing: two bars, a post at every piece, and a cross in each field
      for (const [lo, hi] of [[0.24, 0.32], [1.16, 1.28]]) for (const s of [-1, 1]) side(a, b, d * WIDE + s * 0.04, lo, hi, s, GREEN);
      const y0 = g + arch(a), y1 = g + arch(b);
      M.pipe([F.at(a, d * WIDE, y0 + 0.3), F.at(b, d * WIDE, y1 + 1.2)], 0.03, GREEN, IRON, 4), M.pipe([F.at(a, d * WIDE, y0 + 1.2), F.at(b, d * WIDE, y1 + 0.3)], 0.03, GREEN, IRON, 4);
      M.box(F, a - 0.07, a + 0.07, d * WIDE - 0.07, d * WIDE + 0.07, y0 + 0.14, y0 + 1.34, GREEN, IRON);
      const c0 = g + chain(a), c1 = g + chain(b), v = d * (WIDE - 0.28);
      for (const up of [0, 0.55]) M.pipe([F.at(a, v, c0 + up), F.at(b, v, c1 + up)], 0.13, GREEN, IRON, 5);
      if (c0 - y0 > 1.6) M.pipe([F.at(a, v, y0 + 0.1), F.at(a, v, c0)], 0.05, GREEN, IRON, 4);
    }
  }
  for (const u of TOWERS) {
    const y = g + arch(u);
    M.box(F, u - 3.4, u + 3.4, -WIDE - 2.2, WIDE + 2.2, -6, y - 0.9, PIER, STONE), M.box(F, u - 3.8, u + 3.8, -WIDE - 2.6, WIDE + 2.6, -6, 1.1, PIER, STONE);
    for (const d of [-1, 1]) {
      const c = d * WIDE, box = (r, lo, hi, col) => M.box(F, u - r, u + r, c - r, c + r, y + lo, y + hi, col, IRON);
      box(1.55, -0.9, 1.1, DEEP), box(1.3, 1.1, TOP - 1.4, GREEN), box(1.5, 5.2, 5.5, GOLD), box(1.5, 10, 10.3, GOLD), box(1.75, TOP - 1.4, TOP - 0.9, GOLD), box(1.95, TOP - 0.9, TOP + 0.6, GREEN), box(2.1, TOP + 0.6, TOP + 0.85, GOLD);
      for (const s of [-1, 1]) for (const [lo, hi] of [[1.6, 4.8], [5.9, 9.6], [10.7, TOP - 1.8]]) M.box(F, u + s * 1.31 - 0.03, u + s * 1.31 + 0.03, c - 0.8, c + 0.8, y + lo, y + hi, DEEP, IRON), M.box(F, u - 0.8, u + 0.8, c + s * 1.31 - 0.03, c + s * 1.31 + 0.03, y + lo, y + hi, DEEP, IRON);
      // the steep roof in two parts, and the ball on it
      for (const [r0, y0, r1, y1, col] of [[1.9, 0.85, 1.25, 2.9, DEEP], [1.25, 2.9, 0.12, 4.3, DEEP]]) for (const [x, z] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const p = (r, s, h) => F.at(u + x * r - z * r * s, c + z * r + x * r * s, y + TOP + h), n = F.dir(x, z);
        M.quad(p(r0, -1, y0), p(r0, 1, y0), p(r1, 1, y1), p(r1, -1, y1), [n[0], 0.5, n[2]], col, IRON);
      }
      M.box(F, u - 0.06, u + 0.06, c - 0.06, c + 0.06, y + TOP + 4.2, y + TOP + 5.6, GOLD, IRON), M.ball(F, u, c, y + TOP + 4.6, 0.26, GOLD);
    }
    // the gate over the road, with an arch below and a gold field in its middle
    M.box(F, u - 0.9, u + 0.9, -WIDE + 1.3, WIDE - 1.3, y + 8.6, y + 11.2, GREEN, IRON, { skip: '' }), M.box(F, u - 1.02, u + 1.02, -WIDE + 1.3, WIDE - 1.3, y + 11.2, y + 11.5, GOLD, IRON, { skip: '' }), M.box(F, u - 0.98, u + 0.98, -0.9, 0.9, y + 9.1, y + 10.8, GOLD, IRON);
    for (let k = 0; k < 8; k++) { const v0 = (-1 + k / 4) * (WIDE - 1.3), v1 = (-1 + (k + 1) / 4) * (WIDE - 1.3), low = (v) => 5.6 + 2.9 * (1 - (v / (WIDE - 1.3)) ** 2) ** 0.5, m = (v0 + v1) / 2; M.box(F, u - 0.6, u + 0.6, v0, v1, y + low(m), y + 8.6, GREEN, IRON, { skip: '' }); }
  }
  for (const u of [1.2, LONG - 1.2]) for (const d of [-1, 1]) { // where the chains go into the ground
    const c = d * (WIDE - 0.1);
    M.box(F, u - 1.4, u + 1.4, c - 1, c + 1, g - 0.6, g + 3, GREEN, IRON), M.box(F, u - 1.6, u + 1.6, c - 1.2, c + 1.2, g + 3, g + 3.3, GOLD, IRON), M.ball(F, u, c, g + 3.7, 0.5, GREEN);
  }
  return M.geometry();
}

const ARK = [[4304.9, 2146], [4299.5, 2150.1], [4293.8, 2153.8], [4287.8, 2157.4], [4282.8, 2159.7], [4278.1, 2162], [4269.4, 2165.4], [4265.8, 2165.2], [4262.1, 2164.4], [4257.5, 2162], [4252.3, 2159.2], [4249.7, 2155.2], [4247.9, 2151.5], [4247.2, 2147.8], [4247.2, 2143], [4247.9, 2139.4], [4249.3, 2135.4], [4255.3, 2117.7], [4257.3, 2115.1], [4259.1, 2112.5], [4261.1, 2110.6], [4264.4, 2107.8], [4267.6, 2106.5], [4271.4, 2105.3], [4275.1, 2104.9], [4301.3, 2106], [4305, 2107.4], [4307.9, 2108.8], [4311.5, 2111], [4313.8, 2113.4], [4315.8, 2115.8], [4317.1, 2118.7], [4318.1, 2121.5], [4318.5, 2125.3], [4318.8, 2129.7], [4317.7, 2133.5], [4314.9, 2138.3], [4312.5, 2140.8], [4308.3, 2143.5]];
/** A ship of brown glass: it swells upwards, and its deck is round. It stands over the block that the map has there. */
export function ark(ground) {
  const M = new Build(), n = ARK.length, mid = [0, 1].map((k) => ARK.reduce((s, p) => s + p[k], 0) / n), FLOORS = 11, EACH = 3.9, GLASS = 0x4a3a30, BAND = 0x8a6a4c, ROOF = 0x6f5a48;
  const swell = (h) => 1.03 + 0.11 * Math.sin((min(1, h) * PI) / 1.7), ring = (h, s) => ARK.map(([x, z]) => [x - A[0] + (mid[0] - x) * (1 - s), ground + h, z - A[1] + (mid[1] - z) * (1 - s)]);
  const wall = (a, b, col, kind) => a.forEach((p, i) => { const q = a[(i + 1) % n], l = hypot(q[0] - p[0], q[2] - p[2]) || 1, o = [(q[2] - p[2]) / l, 0, -(q[0] - p[0]) / l], out = (p[0] + A[0] - mid[0]) * o[0] + (p[2] + A[1] - mid[1]) * o[2] > 0 ? 1 : -1; M.quad(p, q, b[(i + 1) % n], b[i], [o[0] * out, 0, o[2] * out], col, kind); });
  const all = FLOORS * EACH;
  for (let f = 0; f < FLOORS; f++) { const h = f * EACH, a = swell(h / all), b = swell((h + EACH) / all), m = a + (b - a) * 0.72; wall(ring(h, a), ring(h + EACH * 0.72, m), GLASS, f ? IRON : PLAIN), wall(ring(h + EACH * 0.72, m + 0.006), ring(h + EACH, b + 0.006), BAND, IRON); }
  for (const [h0, s0, h1, s1] of [[all, 1.11, all + 2.6, 0.98], [all + 2.6, 0.98, all + 4.6, 0.7], [all + 4.6, 0.7, all + 5.4, 0.02]]) { const a = ring(h0, s0), b = ring(h1, s1); a.forEach((p, i) => M.quad(p, a[(i + 1) % n], b[(i + 1) % n], b[i], [0, 1, 0], ROOF, IRON)); }
  const F = new Frame(4262, 2150, 0.3, A[0], A[1]); // the tower at its stern, from where one looks over the roofs
  M.lathe(F, 0, 0, [[6.5, ground], [6.5, ground + all + 9], [5.6, ground + all + 11.5], [0, ground + all + 12.2]], BAND, IRON, 14);
  return M.geometry();
}

const FRONT = [[4527.6, 2106.5], [4539.6, 2107.1], [4549.4, 2110.4], [4559.6, 2115.3], [4568.1, 2121.4], [4577.3, 2130.8]];
/** The front of the theatre, which bends with the street: cream, with tall windows between its columns, a roof over the doors and a white board for whoever plays tonight. */
export function apollo(ground) {
  const M = new Build(), CREAM = 0xe9e3d2, DARK = 0x26282b, HIGH = 17.5;
  for (let i = 1; i < FRONT.length; i++) {
    const [p, q] = [FRONT[i - 1], FRONT[i]], l = hypot(q[0] - p[0], q[1] - p[1]), F = new Frame(p[0], p[1], atan2(q[1] - p[1], q[0] - p[0]), A[0], A[1]), box = (u0, u1, v0, v1, y0, y1, col, o) => M.box(F, u0, u1, v0, v1, ground + y0, ground + y1, col, o?.kind ?? PLAIN, o);
    const middle = i > 1 && i < 5;
    box(0, l, -0.7, 0.3, 0.1, HIGH - (middle ? 0 : 3), CREAM), box(-0.1, l + 0.1, -0.95, 0.3, HIGH - (middle ? 0.7 : 3.7), HIGH - (middle ? 0 : 3), 0xd8d0bb);
    box(0.3, l - 0.3, -0.76, -0.6, 0.15, 3.4, DARK), box(-0.2, l + 0.2, -3.2, -0.7, 3.7, 4.2, 0xf3efe4, { skip: '' }), box(-0.2, l + 0.2, -3.26, -3.2, 3.62, 4.95, 0xfbf9f2, { skip: '', light: 3 });
    for (let k = 0; k < 7; k++) box(0.6 + (k * (l - 1.2)) / 7, 0.6 + ((k + 0.62) * (l - 1.2)) / 7, -3.3, -3.26, 4.15, 4.5, 0xb02a24, { skip: '' }); // letters, as far as one reads them from a cab
    if (middle) { const m = floor(l / 2.7); for (let k = 0; k < m; k++) { const u = ((k + 0.5) * l) / m; box(u - 0.72, u + 0.72, -0.76, -0.68, 6, 14.6, DARK, { light: 0.6 }), box(u - 1.28, u - 0.92, -1.15, -0.7, 5.4, 15.4, CREAM), [8.4, 11].forEach((y) => box(u - 0.72, u + 0.72, -0.8, -0.74, y, y + 0.16, CREAM)); } }
  }
  return M.geometry();
}

/** The columns in the middle of the flyover, wide at the top where both roads lie on them. The map puts its own under each road and leaves out where another road is below; here is the strip between. x, z, the way the road goes, and no lane within 1.3 m (boroughs.test.js). */
export const COLUMNS = [[4333.4, 2084.2, 0.03], [4534.4, 2088.9, 0.03], [4561.4, 2089.35, 0.02], [4582.4, 2089.7, 0.02], [4642.3, 2092, 0.05], [4665, 2093, 0.05], [4767.9, 2102.1, 0.1]];
const DECK = 5.2 - 0.9; // metres over the ground: where the slab begins, see tools/decks.mjs
export function columns(H) {
  const M = new Build();
  for (const [x, z, h] of COLUMNS) {
    const F = new Frame(x, z, h, A[0], A[1]), g = H(x, z), ring = (y, u, v) => [[-u, -v], [u, -v], [u, v], [-u, v]].map(([a, b]) => F.at(a, b, g + y)), R = [ring(-0.3, 0.75, 0.95), ring(DECK - 1.9, 0.6, 0.85), ring(DECK - 0.7, 0.75, 1.9), ring(DECK + 0.05, 0.9, 3.6)];
    for (let k = 1; k < R.length; k++) for (const [i, [a, b]] of [[0, -1], [1, 0], [0, 1], [-1, 0]].entries()) M.quad(R[k - 1][i], R[k - 1][(i + 1) % 4], R[k][(i + 1) % 4], R[k][i], F.dir(a, b), 0xa9a59b, STONE);
  }
  return M.geometry();
}
export class Hammersmith {
  constructor({ scene, city, mat }) { Object.assign(this, { scene, city, mat, made: null }); }
  update(car) {
    const near = abs(car.x - MID[0]) < SEEN && abs(car.z - MID[1]) < SEEN;
    if (!this.made && near) {
      const H = (x, z) => this.city.H(x, z);
      this.made = new THREE.Group();
      for (const g of [bridge(H(...A)), ark(H(4283, 2137)), apollo(H(4550, 2105)), columns(H)]) { const m = new THREE.Mesh(g, this.mat); (m.castShadow = m.receiveShadow = true), this.made.add(m); }
      this.made.position.set(A[0], 0, A[1]), this.scene.add(this.made);
    }
    if (this.made) this.made.visible = near;
  }
}
