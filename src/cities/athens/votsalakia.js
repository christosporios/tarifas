// The open-air pools of Piraeus above the beach of Βοτσαλάκια, and the low houses round them. The map has the two pools only as outlines, so that there was bare paving between odd houses: the stand for
// those who watch had windows and a roof of tiles, and the bar on the sand five floors. Here the pools lie on a level terrace, cut into the slope on the side of the street and walled up on that of the sea.
// The outlines are those of OpenStreetMap; how high the terrace lies and how deep the steps are is a guess. All places in world metres. One of the `sites` of ground.js.
import { CHUNK, X0, Z0 } from '../../../tools/geo.mjs';
import { lay } from '../../world/grounds.js';

const PLAIN = 0, BARS = 1, GLASS = 8, KERB = 0.14, hyp = Math.hypot;
const PALE = 0xd6cebf, WHITE = 0xeeece4, STONE = 0xb5ab97, CONCRETE = 0xc2bdb1, BLUE = 0x2f6f9f, WATER = 0x3fa6bd, RED = 0xc03a2c, IRON = 0x3c5a73;

/** How high the terrace lies, above the sea. */
export const LEVEL = 12.8;
const O = [-7004.4, 4356.5], F = [0.9834, -0.1813], R = [0.1813, 0.9834]; // the corner of the large pool, along it, and across it to the sea
const at = (u, v) => [O[0] + F[0] * u + R[0] * v, O[1] + F[1] * u + R[1] * v];
/** The terrace, in two convex parts, and its whole edge. */
export const PARTS = [[at(-2.4, -3), at(41.2, -3), at(41.2, 29.2), at(-6, 29.2)], [at(41.2, 1.7), at(61, 12.2), at(54.6, 26.4), at(41.2, 26.4)]];
export const EDGE = [at(-2.4, -3), at(41.2, -3), at(41.2, 1.7), at(61, 12.2), at(54.6, 26.4), at(41.2, 26.4), at(41.2, 29.2), at(-6, 29.2)];
/** The pools: middle, along, half the length and half the width, and how many lanes. */
export const POOLS = [[-6985.65, 4365.35, ...F, 16.8, 12.1, 8], [-6954.25, 4361.9, -0.299, 0.954, 4.8, 6.3, 0]];
/** The stand: where it is along the terrace, and the steps. */
const STAND = [-1.5, 37.2], STEPS = [26.6, 27.2, 27.8, 28.4, 29], RISE = 0.6;
/** Houses of the map: [number, sort, height]; and the one that the stand is. */
export const HOUSES = { '-11_44': [[14552, 5, 7.6], [32590, 5, 3.6]], '-10_44': [[3578, 5, 3.6], [21856, 5, 3.6]] };
const SEATS = 3577;

const mine = (i, j) => HOUSES[`${i}_${j}`];
const inside = (x, z, p) => p.every(([a, b], k) => { const [c, d] = p[(k + 1) % p.length]; return (c - a) * (z - b) - (d - b) * (x - a) >= 0; });
export const onTerrace = (x, z) => PARTS.some((p) => inside(x, z, p));

export function tend(c, i, j) {
  const own = mine(i, j), { ox, oz, s } = c;
  if (!own) return;
  c.known = [...(c.known || []).filter(([n]) => !own.some(([m]) => m === n)), ...own];
  if (i === -10) c.gone = [...(c.gone || []), [SEATS, 1]];
  for (const p of PARTS) lay(c, ox, oz, 'pit', ['asphalt', 'walk', 'ped', 'grass', 'forest', 'rock', 'ground', 'sand'], p.flat());
  c.sunk = { ...c.sunk, pit: LEVEL - 0.25 };
  for (const l of ['trees', 'stuff', 'lamps']) if (s[l]) s[l] = s[l].filter((_, n, T) => !onTerrace(ox + T[n - (n % 4)] / 50, oz + T[n - (n % 4) + 1] / 50));
}

const here = (x, z, i, j) => Math.floor((x - X0) / CHUNK) === i && Math.floor((z - Z0) / CHUNK) === j;
const sides = () => EDGE.map((p, k) => [...p, ...EDGE[(k + 1) % EDGE.length]]);
/** No cab gets down there. */
export const walls = (i, j) => (mine(i, j) ? sides().flatMap(([a, b, c, d]) => { const n = Math.ceil(hyp(c - a, d - b) / 5), q = (k) => [a + ((c - a) * k) / n, b + ((d - b) * k) / n]; return Array.from({ length: n }, (_, k) => [...q(k), ...q(k + 1)]); }).filter(([a, b, c, d]) => here((a + c) / 2, (b + d) / 2, i, j)) : []);

export function build(P, i, j, H, fine) {
  if (i === -10 && j === 44) {
    const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, box = (x, z, y, f, a, b, h, col, pic = PLAIN) => P.box([x - ox, y, z - oz], f, [-f[1], f[0]], a, b, h, pic, col);
    // the terrace, which is as level as its water
    for (const p of PARTS) { const q = p.map(([x, z]) => [x - ox, LEVEL, z - oz]); P.quad(q[3], q[2], q[1], q[0], [0, 1, 0], PLAIN, PALE); }
    // its wall: up to the slope or down to it, and a railing on top
    for (const [a, b, c, d] of sides()) {
      const l = hyp(c - a, d - b), f = [(c - a) / l, (d - b) / l], n = Math.ceil(l / (fine ? 2.5 : 6)), half = l / n / 2;
      for (let k = 0; k < n; k++) {
        const t = (2 * k + 1) * half, x = a + f[0] * t, z = b + f[1] * t, g = [-half, 0, half].map((e) => H(x + f[0] * e, z + f[1] * e)), low = Math.min(LEVEL, ...g) - 0.5, top = Math.max(LEVEL, ...g) + KERB + 0.25;
        box(x, z, low, f, half, 0.15, top - low, STONE), box(x, z, top, f, half, 0.19, 0.07, WHITE);
        const e = [x - f[0] * half - ox, z - f[1] * half - oz], o = [x + f[0] * half - ox, z + f[1] * half - oz], up = (q, y) => [q[0], top + y, q[1]];
        for (const s of [1, -1]) P.quad(...(s > 0 ? [up(e, 0.07), up(o, 0.07), up(o, 1.1), up(e, 1.1)] : [up(o, 0.07), up(e, 0.07), up(e, 1.1), up(o, 1.1)]), [-f[1] * s, 0, f[0] * s], BARS, IRON, half * 1.3, 1);
      }
    }
    // the water, a white rim, and the lines of floats
    for (const [x, z, fx, fz, a, b, lanes] of POOLS) {
      const f = [fx, fz], r = [-fz, fx], put = (u, v, y, hu, hv, h, col, pic) => box(x + fx * u + r[0] * v, z + fz * u + r[1] * v, LEVEL + y, f, hu, hv, h, col, pic);
      put(0, 0, 0, a, b, 0.05, WATER, GLASS);
      for (const s of [1, -1]) put(0, s * (b + 0.25), 0, a + 0.5, 0.25, 0.13, WHITE), put(s * (a + 0.25), 0, 0, 0.25, b, 0.13, WHITE);
      for (let k = 1; k < lanes; k++) for (let m = 0, many = fine ? 8 : 1; m < many; m++) put(-a + ((2 * m + 1) * a) / many, -b + (2 * b * k) / lanes, 0.03, a / many, 0.05, 0.07, m % 2 ? WHITE : RED);
      for (let k = 0; fine && k < lanes; k++) put(-a - 0.75, -b + (2 * b * (k + 0.5)) / lanes, 0, 0.25, 0.25, 0.6, BLUE);
    }
    // the stand: steps of concrete with blue seats, their back to the sea
    const mid = (STAND[0] + STAND[1]) / 2, long = (STAND[1] - STAND[0]) / 2;
    for (let k = 0; k + 1 < STEPS.length; k++) {
      const [x, z] = at(mid, (STEPS[k] + STEPS[k + 1]) / 2), h = (k + 1) * RISE, deep = (STEPS[k + 1] - STEPS[k]) / 2;
      box(x, z, LEVEL, F, long, deep, h, CONCRETE);
      for (let m = 0; m < 4; m++) { const [u, v] = at(mid - long + (long * (2 * m + 1)) / 4, (STEPS[k] + STEPS[k + 1]) / 2 + 0.08); box(u, v, LEVEL + h, F, long / 4 - 0.6, 0.18, 0.07, BLUE); }
    }
  }
  return { glows: [], spots: [] };
}
