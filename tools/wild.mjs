// Land with nothing on it: by the sea, on the old airport, and the empty plots between the houses of the suburbs. The map does not say what
// grows there, and the paving of a city would be wrong. It is dry grass, with bare earth in patches.
import * as G from './geo.mjs';

const C = 5; // metres, a square of the grid that it is looked for on
const LARGE = 9000, PLOT = 900; // square metres that a piece must have
export const [EARTH, GRASS] = [8, 9]; // as in cover.bin

const bounds = (pts) => pts.reduce((b, p) => [Math.min(b[0], p[0]), Math.min(b[1], p[1]), Math.max(b[2], p[0]), Math.max(b[3], p[1])], [1e9, 1e9, -1e9, -1e9]);
/** A line as `wild` wants it: its pieces, and how far from them nothing grows. */
export const segments = (pts, r) => pts.slice(1).map((p, i) => [...pts[i], ...p, r]);
/** Is a place inside, when some of the rings are holes? */
export const within = (rings, x, z) => rings.reduce((n, r) => n + G.pointInRing(x, z, r), 0) % 2 === 1;

/** The lines round some squares of a grid that is nx wide: round a hole they run the other way. */
function outlines(squares, nx) {
  const on = new Set(squares), next = new Map(), rings = [], W = nx + 1;
  const add = (from, to) => (next.has(from) ? next.get(from).push(to) : next.set(from, [to]));
  for (const q of on) {
    const i = q % nx, k = Math.floor(q / nx) * W + i; // the corner before it, and the others are k + 1, k + W + 1, k + W
    if (!on.has(q - nx)) add(k, k + 1);
    if (i === nx - 1 || !on.has(q + 1)) add(k + 1, k + W + 1);
    if (!on.has(q + nx)) add(k + W + 1, k + W);
    if (i === 0 || !on.has(q - 1)) add(k + W, k);
  }
  for (const [first, ways] of next) while (ways.length) {
    const ring = [first];
    for (let k = ways.pop(); k !== first; k = next.get(k).pop()) ring.push(k);
    rings.push(ring.map((k) => [k % W, Math.floor(k / W)]));
  }
  return rings;
}
/** The steps of the grid become slanting lines, and the corners round. */
function soft(ring) {
  const middles = ring.map((p, i) => { const q = ring[(i + 1) % ring.length]; return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; });
  return middles.filter((p, i) => { // not those on a straight line
    const a = middles.at(i - 1), b = middles[(i + 1) % middles.length];
    return Math.abs((p[0] - a[0]) * (b[1] - p[1]) - (p[1] - a[1]) * (b[0] - p[0])) > 1e-6;
  });
}
/** Slow hills and valleys between 0 and 1, so many metres wide. */
function patches(x, z, wide) {
  const u = x / wide, v = z / wide, i = Math.floor(u), j = Math.floor(v), s = (t) => t * t * (3 - 2 * t), a = s(u - i), b = s(v - j), r = (k, l) => G.rnd(i + k, j + l, 77);
  return (r(0, 0) * (1 - a) + r(1, 0) * a) * (1 - b) + (r(0, 1) * (1 - a) + r(1, 1) * a) * b;
}
const isEarth = (x, z) => 0.75 * patches(x, z, 80) + 0.25 * patches(x, z, 23) > 0.54;

/** Land that goes on for kilometres, by the pieces of the map, each with what is a little beyond it, so that nobody has to follow the line round a whole mountain. */
function apart(all, X, Z, wanted) {
  const by = new Map(), PAST = 45;
  for (const q of all) {
    const x = X(q) - G.X0, z = Z(q) - G.Z0;
    for (let i = Math.floor((x - PAST) / G.CHUNK); i <= Math.floor((x + PAST) / G.CHUNK); i++) for (let j = Math.floor((z - PAST) / G.CHUNK); j <= Math.floor((z + PAST) / G.CHUNK); j++) {
      const k = `${i}_${j}`;
      if (by.has(k)) by.get(k).push(q);
      else if (wanted(i, j)) by.set(k, [q]);
    }
  }
  return by;
}

/** Where to look, and what is there: lines [ax, az, bx, bz, how far from it nothing grows], boxes of houses, rings where the map does say what
    there is, and whether a place is in the water. port: [x, z, how far around] where all of it is concrete. suburbs: a small empty place west of that is a yard. lawn: is a place looked after, so that no bare earth shows? squared: says which pieces of the map are wanted, and each gets its own, with `only` as its name. Gives [{ kind, rings, bb }]. */
export function wild({ x0, z0, wide, deep }, { lines, boxes, rings, wet, port = [], suburbs = -Infinity, lawn = () => false, squared }) {
  const nx = Math.ceil(wide / C), nz = Math.ceil(deep / C), free = new Uint8Array(nx * nz).fill(1), X = (q) => x0 + ((q % nx) + 0.5) * C, Z = (q) => z0 + (Math.floor(q / nx) + 0.5) * C;
  const clear = (ax, az, bx, bz, taken) => {
    const i0 = Math.max(0, Math.floor((ax - x0) / C)), i1 = Math.min(nx - 1, Math.floor((bx - x0) / C)), j0 = Math.max(0, Math.floor((az - z0) / C)), j1 = Math.min(nz - 1, Math.floor((bz - z0) / C));
    for (let j = j0; j <= j1; j++) for (let q = j * nx + i0; q <= j * nx + i1; q++) if (free[q] && taken(X(q), Z(q))) free[q] = 0;
  };
  for (const [ax, az, bx, bz, r] of lines) {
    const dx = bx - ax, dz = bz - az, l = dx * dx + dz * dz || 1;
    clear(Math.min(ax, bx) - r, Math.min(az, bz) - r, Math.max(ax, bx) + r, Math.max(az, bz) + r, (x, z) => {
      const t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / l));
      return Math.hypot(ax + dx * t - x, az + dz * t - z) < r;
    });
  }
  for (const [ax, az, bx, bz] of boxes) clear(ax - 3, az - 3, bx + 3, bz + 3, () => true);
  for (const ring of rings) clear(...bounds(ring), (x, z) => G.pointInRing(x, z, ring));
  for (const [x, z, r] of port) clear(x - r, z - r, x + r, z + r, (px, pz) => Math.hypot(px - x, pz - z) < r);
  clear(x0, z0, x0 + wide, z0 + deep, wet);

  const out = [];
  for (let k = 0; k < free.length; k++) if (free[k]) {
    const piece = [k];
    free[k] = 0;
    for (let n = 0; n < piece.length; n++) {
      const q = piece[n], i = q % nx;
      for (const [r, there] of [[q - 1, i > 0], [q + 1, i < nx - 1], [q - nx, q >= nx], [q + nx, q + nx < free.length]]) if (there && free[r]) (free[r] = 0), piece.push(r);
    }
    if (piece.length * C * C < (X(k) > suburbs ? PLOT : LARGE)) continue;
    const earth = piece.filter((q) => isEarth(X(q), Z(q)) && !lawn(X(q), Z(q)));
    for (const [kind, all] of [[GRASS, piece], [EARTH, earth]]) for (const [only, squares] of squared ? apart(all, X, Z, squared) : [[undefined, all]]) {
      const rings = outlines(squares, nx).map((r) => soft(r).map(([i, j]) => [x0 + i * C, z0 + j * C]));
      if (rings.length) out.push({ kind, rings, bb: bounds(rings.flat()), ...(only && { only }) });
    }
  }
  return out;
}
