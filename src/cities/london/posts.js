// What stands in rows along the streets of London. The beacons beside the zebra crossings: a post in black and white with an amber globe on it (tools/cities/london-marks.mjs says where). And the iron round
// the parks and the garden squares, and beside the rides for horses (tools/cities/london-park.mjs). One of the `sites` in ground.js; both come with the pieces of the map, as `own` and `iron`.
import { blocks, draw, plates } from './furniture.js';

const WALLED = 2, LOW = 3, SQUARE = 4, GUARD = 5, IRON = 0x111315, BRICK = 0x4e463b, STONE = 0x9a9883;
const Q = 1 / 50, KERB = 0.14, PLAIN = 0, BARS = 1, BLACK = 0x101214, WHITE = 0xe6e5df, AMBER = 0xf08a10, WIDE = 0.05, HIGH = 3.1, BAND = 0.31;
const E = [1, 0], S = [0, 1], own = new Map();

/** They are kept from when the piece came in, for `build` and `walls`: x, z in metres from its corner. */
export function tend(c, i, j) {
  const list = [], things = []; // the beacons, and all else: furniture.js
  for (let k = 0, A = c.s.own || []; k < A.length; k += 4) A[k + 3] ? things.push([A[k] * Q, A[k + 1] * Q, A[k + 2], A[k + 3]]) : list.push([A[k] * Q, A[k + 1] * Q]);
  const iron = [], F = c.s.iron || [];
  for (let k = 0; k < F.length; k += 6) iron.push([F[k] * Q, F[k + 1] * Q, F[k + 2] * Q, F[k + 3] * Q, F[k + 4], F[k + 5]]);
  own.set(i + '_' + j, { ox: c.ox, oz: c.oz, list, things, iron });
}
const at = (i, j) => own.get(i + '_' + j) || { ox: 0, oz: 0, list: [], things: [], iron: [] };

/** What a car runs into. */
export const walls = (i, j) => { const { ox, oz, list, things, iron } = at(i, j); return [...blocks(things).map(([a, b, u, v]) => [ox + a, oz + b, ox + u, oz + v]), ...list.map(([x, z]) => [ox + x - 0.06, oz + z, ox + x + 0.06, oz + z]), ...iron.map(([a, b, u, v]) => [ox + a, oz + b, ox + u, oz + v])]; };

export function build(P, i, j, H, fine) {
  const { ox, oz, list, things, iron } = at(i, j), glows = [], spots = [];
  for (const [x, z] of list) {
    const y = H(ox + x, oz + z) + KERB, n = Math.round(HIGH / BAND);
    if (fine) for (let k = 0; k < n; k++) P.box([x, y + k * BAND, z], E, S, WIDE, WIDE, BAND, PLAIN, k % 2 ? WHITE : BLACK);
    else P.box([x, y, z], E, S, WIDE, WIDE, HIGH, PLAIN, WHITE), [1, 4, 7].forEach((k) => P.box([x, y + k * BAND, z], E, S, WIDE + 0.004, WIDE + 0.004, BAND, PLAIN, BLACK));
    globe(P, x, y + HIGH + 0.15, z, 0.16, fine ? 10 : 6);
    glows.push(x, y + HIGH + 0.15, z, 3, 1.9, 0.95, 0.12), spots.push(ox + x, oz + z, 0.3);
  }
  draw(P, things, (x, z) => H(ox + x, oz + z), fine, spots, glows, ox, oz);
  for (const f of iron) fence(P, f, (x, z) => H(ox + x, oz + z) + KERB, fine);
  return { glows, spots };
}
export const boards = (i, j, H) => { const { ox, oz, things } = at(i, j); return plates(things, (x, z) => H(ox + x, oz + z)); };
/** One stretch of fence, straight on the ground from its one end to the other. */
function fence(P, [ax, az, bx, bz, kind, ends], h, fine) {
  const l = Math.hypot(bx - ax, bz - az), r = [(bx - ax) / l, (bz - az) / l], n = [-r[1], r[0]], N = [n[0], 0, n[1]], ya = h(ax, az), yb = h(bx, bz);
  const to = (t, y, o = 0) => [ax + (bx - ax) * t + n[0] * o, ya + (yb - ya) * t + y, az + (bz - az) * t + n[1] * o], face = (o, y0, y1, pic, col, u = 1, v = 1) => P.quad(to(0, y0, o), to(1, y0, o), to(1, y1, o), to(0, y1, o), o < 0 ? [-N[0], 0, -N[2]] : N, pic, col, u, v);
  const top = (y, o, col) => P.quad(to(0, y, o), to(1, y, o), to(1, y, -o), to(0, y, -o), [0, 1, 0], PLAIN, col);
  if (kind === LOW) {
    const m = Math.max(1, Math.round(l / 2.6));
    for (let k = 0; k <= m; k++) P.box(to(k / m, -0.05), r, n, 0.04, 0.04, 0.62, PLAIN, IRON);
    return face(0.025, 0.44, 0.52, PLAIN, IRON), top(0.52, 0.025, IRON);
  }
  // a wall or a kerb of stone below, bars on it, a rail along their heads, and a stouter one every few metres
  const [low, thick, high, col] = kind === WALLED ? [0.95, 0.17, 1.95, BRICK] : kind === SQUARE ? [0.22, 0.12, 1.62, STONE] : kind === GUARD ? [0.12, 0.02, 1.08, IRON] : [0.1, 0.06, 1.42, STONE];
  if (kind !== GUARD) for (const o of [thick, -thick]) face(o, -0.15, low, PLAIN, col);
  if (kind === WALLED && fine) for (const o of [thick, -thick]) { // courses of brick: a darker foot, and joints of mortar that one sees from the pavement
    face(o * 1.02, -0.15, 0.16, PLAIN, 0x3b372d);
    for (let y = 0.24; y < low - 0.03; y += 0.075) face(o * 1.02, y, y + 0.009, PLAIN, 0x787060);
  }
  top(low, thick + (kind === WALLED ? 0.03 : 0), kind === WALLED ? STONE : col);
  face(0, low, high, BARS, IRON, l / 1.4, 1);
  for (const y of fine ? [low + 0.1, high - 0.12] : [high - 0.12]) face(0.022, y, y + 0.045, PLAIN, IRON), face(-0.022, y, y + 0.045, PLAIN, IRON);
  const m = Math.max(1, Math.round(l / (kind === WALLED ? 4.5 : 3)));
  if (kind === WALLED) for (let k = 0; k < m; k++) P.box(to(k / m, -0.15), r, n, 0.24, thick + 0.05, low + 0.15, PLAIN, 0x463f35), P.box(to(k / m, low), r, n, 0.27, thick + 0.08, 0.07, PLAIN, STONE);
  for (let k = 0; k < m; k++) P.box(to(k / m, low), r, n, 0.035, 0.035, high - low + 0.09, PLAIN, IRON);
  if (kind !== SQUARE) for (const [bit, t] of [[1, 0], [2, 1]]) if (ends & bit) { // beside a gate
    const w = kind === WALLED ? 0.29 : 0.09, y = kind === WALLED ? 2.1 : 1.75;
    P.box(to(t, -0.1), r, n, w, w, y, PLAIN, kind === WALLED ? BRICK : IRON), P.box(to(t, y - 0.1), r, n, w + 0.05, w + 0.05, 0.12, PLAIN, kind === WALLED ? STONE : IRON);
  }
}
/** A ball of n slices. */
function globe(P, x, y, z, r, n) {
  const rows = [-1, -0.6, 0, 0.6, 1].map((s) => [r * Math.sqrt(1 - s * s), r * s]);
  for (let k = 0; k < n; k++) for (let q = 1; q < rows.length; q++) {
    const [[a, ya], [b, yb]] = [rows[q - 1], rows[q]], [t, u] = [k, k + 1].map((v) => (v / n) * 2 * Math.PI), m = (t + u) / 2, up = (ya + yb) / 2 / r, f = Math.sqrt(1 - up * up), p = (w, l, h) => [x + Math.cos(w) * l, y + h, z + Math.sin(w) * l];
    P.quad(p(u, a, ya), p(t, a, ya), p(t, b, yb), p(u, b, yb), [Math.cos(m) * f, up, Math.sin(m) * f], PLAIN, AMBER);
  }
}
