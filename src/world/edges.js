// What keeps people off the road at the corners of Athens, and cars off the pavement: iron railings with crossed bars, hoops of steel pipe, and black posts with a yellow band. Which street has what: streets.js.
// Only near the corners, where the photographs are from: further on people hail a cab, and would have to climb over it to get in.
import { GROUND } from '#ground';
import { CHUNK } from '../../tools/grid.mjs';
import { up } from './halfup.js';
import { lines, stones } from './kerbs.js';
import { BIT, EDGES, street } from './streets.js';

const Q = 1 / 50, NONE = [], { abs, hypot, min } = Math;
const IN = 0.3; // metres from the kerb to the middle of all of them
const HOW = { rail: { from: 1.2, to: 17.2, step: 2, long: 2 }, hoops: { from: 1, to: 11, step: 2, long: 1.15 }, posts: { from: 0.7, to: 10, step: 1.9, long: 0 } }; // metres from the corner; `long` of each `step` is taken
const IRON = 0x1f2321, PIPE = 0x4a4f50, HIGH = { rail: 0.92, hoops: 0.8 };
const BOLLARD = 6, REACH = [0.95, 0.95, 0.7, 0.6, 0.4, 0.9, 0.7, 0.35, 0.4]; // by the numbers of `stuff` in tools/chunk-worker.mjs: how much room each needs
const OPEN = 4; // metres: so much stays free on each side of the middle of a block, for whoever wants a cab in a short one
const STATION = 26, RANK = 7, HALT = 9, SHUTTER = 8; // metres: where cars drive in, also under a shutter, and where people get in

/** Everything that something at the kerb would stand in the way of, or in: [x, z, how far round it]. */
function taken(c) {
  const out = [], put = (A, step, r) => { for (let k = 0; k < (A?.length || 0); k += step) { const m = r(A, k); if (m) out.push([A[k] * Q, A[k + 1] * Q, m]); } };
  put(c.s.stuff, 4, (A, k) => REACH[A[k + 3]]), put(c.s.trees, 4, () => 0.45), put(c.s.lamps, 4, () => 0.35), put(c.s.signals, 5, () => 0.45), put(c.s.cars, 4, (A, k) => up(A[k + 3]) && 3);
  for (let k = 0, M = c.s.mark || NONE; k < M.length; k += 6) if (M[k + 4] === 50) out.push([((M[k] + M[k + 2]) / 2) * Q, ((M[k + 1] + M[k + 3]) / 2) * Q, 2.6]); // the bars of a zebra
  for (const [list, r] of [[c.kiosks, 2.8], [c.halts, HALT]]) for (const [x, z] of list || NONE) out.push([x * Q, z * Q, r]);
  const near = (x, z, r) => x > c.ox - r && z > c.oz - r && x < c.ox + CHUNK + r && z < c.oz + CHUNK + r && out.push([x - c.ox, z - c.oz, r]);
  for (const [x, z] of GROUND.fuel || NONE) near(x, z, STATION);
  for (const [x, z] of [...(GROUND.garages || NONE), ...(GROUND.salons || NONE)]) near(x, z, SHUTTER);
  for (const [, ...cabs] of GROUND.stands || NONE) for (let k = 0; k < cabs.length; k += 3) near(cabs[k], cabs[k + 1], RANK);
  return out;
}

/** Leaves the railings and hoops of a piece in c.edges: [ax, az, bx, bz, which], and puts the posts among its bollards. */
export function edges(c) {
  c.edges = [];
  if (!GROUND.streets) return;
  const all = stones(c), more = [], full = taken(c), free = (x, z) => !full.some(([a, b, r]) => hypot(a - x, b - z) < r), rim = (x, z) => min(x, z, CHUNK - x, CHUNK - z) < 0.5;
  /** Which of the EDGES the street of a stone has on this side of it. */
  const kind = ({ ax, az, dx, dz, l, nx, nz }) => {
    const s = street(c.ox + ax + (dx * l) / 2, c.oz + az + (dz * l) / 2, 0.8, dx, dz);
    return s && abs(s.off) > s.hw - 0.8 && !(s.f & BIT.island && s.off < 0) && s.off * (nx * -s.v + nz * s.u) < 0 ? (s.f / BIT.edge) & 3 : 0;
  };
  for (const [first, last, island] of lines(c)) {
    if (island) continue;
    const what = all.slice(first, last + 1).map(kind);
    for (let i = 0, j; i < what.length; i = j) {
      for (j = i + 1; j < what.length && what[j] === what[i]; ) j++;
      const run = all.slice(first + i, first + j), name = EDGES[what[i]], long = run.reduce((n, s) => n + s.l, 0), end = run.at(-1);
      if (!name || long < 10) continue;
      const { from, to, step, long: takes } = HOW[name], most = min(to, long / 2 - OPEN);
      /** So many metres along the kerb, back from it. */
      const at = (d) => { let k = 0; while (k + 1 < run.length && d > run[k].l) d -= run[k++].l; const s = run[k]; return [s.ax + s.dx * d - s.nx * IN, s.az + s.dz * d - s.nz * IN]; };
      for (const [corner, back] of [[!rim(run[0].ax, run[0].az), false], [!rim(end.ax + end.dx * end.l, end.az + end.dz * end.l), true]]) for (let d = from; corner && d + takes <= most; d += step) {
        const [a, b] = [d, d + takes].map((v) => at(back ? long - v : v)), middle = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        if (![a, b, middle].every((p) => free(...p))) continue;
        if (takes) c.edges.push([...a, ...b, name]); else more.push(Math.round(a[0] / Q), Math.round(a[1] / Q), 0, BOLLARD);
      }
    }
  }
  if (more.length) c.s.stuff = Int16Array.from([...(c.s.stuff || NONE), ...more]);
}

/** What a cab runs into: one line for each, up to so many metres above the pavement. */
export const walls = (c) => (c.edges || NONE).map(([ax, az, bx, bz, name]) => [ax, az, bx, bz, HIGH[name]]);

/** Draws them among the props of a piece, whose material shows both sides of everything. ground(x, z): how high the pavement is. */
export function build(P, c, ground, fine) {
  for (const [ax, az, bx, bz, name] of c.edges || NONE) {
    const l = hypot(bx - ax, bz - az), d = [(bx - ax) / l, (bz - az) / l], r = [-d[1], d[0]], n = [r[0], 0, r[1]], ya = ground(ax, az), yb = ground(bx, bz), top = HIGH[name];
    const p = (u, y) => [ax + d[0] * u, ya + ((yb - ya) * u) / l + y, az + d[1] * u];
    /** A flat bar from one place to another, `w` metres wide. */
    const bar = (u, y, v, z, w, tint) => { const m = hypot(v - u, z - y), e = [(-(z - y) / m) * w * 0.5, ((v - u) / m) * w * 0.5]; P.quad(p(u - e[0], y - e[1]), p(v - e[0], z - e[1]), p(v + e[0], z + e[1]), p(u + e[0], y + e[1]), n, 0, tint); };
    if (name === 'hoops') { for (const u of [0.03, l - 0.03]) P.box(p(u, -0.02), d, r, 0.03, 0.03, top, 0, PIPE); P.box(p(l / 2, top - 0.05), d, r, l / 2, 0.03, 0.06, 0, PIPE); continue; }
    bar(0, 0.14, l, 0.14, 0.04, IRON), bar(0, 0.72, l, 0.72, 0.035, IRON);
    P.box(p(l / 2, top - 0.05), d, r, l / 2, 0.022, 0.045, 0, IRON);
    for (let k = 0, m = fine ? 2 : 1; k < m; k++) { const u = (l * k) / m, v = (l * (k + 1)) / m; bar(u, 0.14, v, 0.72, 0.03, IRON), bar(u, 0.72, v, 0.14, 0.03, IRON); }
    P.box(p(0.03, -0.02), d, r, 0.028, 0.028, top + 0.04, 0, IRON);
  }
}
