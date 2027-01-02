// Tiled roofs over houses that are no plain box: each wing of the outline gets a hipped roof of its own, and where two meet they run into each other as real ones do.
// For the garden suburbs (`TILED` in quarters.js), where most villas are built round a corner. Called by chunk.worker.js.
import { rnd } from '../../tools/grid.mjs';

const { hypot, max, min } = Math, EAVE = 0.45, PITCH = 0.42, HIGHEST = 2.9, SAME = 0.7, WINGS = 4; // metres over the wall; how far it rises to the metre, and at most; two corners nearly in line; and so many wings at most

const inside = (x, y, r) => { let odd = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > y !== r[j][1] > y && x < ((r[j][0] - r[i][0]) * (y - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) odd = !odd; return odd; };

/** The wings of an outline as rectangles, or nothing if its corners are not square: { c, s: which way the axis goes, at: [u0, v0, u1, v1] along it }. The largest first. */
export function wings(ring) {
  let best = 0, c = 1, s = 0;
  ring.forEach((a, i) => { const b = ring[(i + 1) % ring.length], l = hypot(b[0] - a[0], b[1] - a[1]); if (l > best) (best = l), (c = (b[0] - a[0]) / l), (s = (b[1] - a[1]) / l); });
  const R = ring.map(([x, z]) => [x * c + z * s, z * c - x * s]), lines = (k) => R.map((p) => p[k]).sort((a, b) => a - b).reduce((m, v) => (m.length && v - m.at(-1).at(-1) < SAME ? m.at(-1).push(v) : m.push([v]), m), []).map((g) => g.reduce((a, b) => a + b, 0) / g.length);
  const U = lines(0), V = lines(1), nu = U.length - 1, nv = V.length - 1;
  if (nu < 1 || nv < 1 || nu * nv > 90) return null;
  const full = Array.from({ length: nu }, (_, i) => Array.from({ length: nv }, (_, j) => inside((U[i] + U[i + 1]) / 2, (V[j] + V[j + 1]) / 2, R))), left = new Set(), out = [];
  let covered = 0;
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) if (full[i][j]) left.add(i * 100 + j), (covered += (U[i + 1] - U[i]) * (V[j + 1] - V[j]));
  const area = Math.abs(R.reduce((m, a, i) => { const b = R[(i + 1) % R.length]; return m + a[0] * b[1] - b[0] * a[1]; }, 0) / 2);
  if (Math.abs(covered - area) > area * 0.16) return null;
  while (left.size && out.length < WINGS) {
    let top = 0, one = null;
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) for (let k = i; k < nu; k++) {
      let to = nv;
      for (let a = i; a <= k; a++) { let b = j; while (b < to && full[a][b]) b++; to = b; }
      if (to <= j) break;
      const w = U[k + 1] - U[i], h = V[to] - V[j];
      let fresh = 0;
      for (let a = i; a <= k; a++) for (let b = j; b < to; b++) if (left.has(a * 100 + b)) fresh += (U[a + 1] - U[a]) * (V[b + 1] - V[b]);
      const worth = fresh && fresh * 3 + w * h;
      if (worth > top) (top = worth), (one = [i, j, k, to]);
    }
    if (!one) break;
    const [i, j, k, to] = one;
    for (let a = i; a <= k; a++) for (let b = j; b < to; b++) left.delete(a * 100 + b);
    if (min(U[k + 1] - U[i], V[to] - V[j]) > 1.6) out.push({ c, s, at: [U[i], V[j], U[k + 1], V[to]] });
  }
  return out.length ? out : null;
}

/** Puts those roofs on. y: where the walls end. slope(corners, normals, places in the picture, tiled): see chunk.worker.js. tri: whether a gable end is drawn, as a wall. */
export function hips(list, y, seed, slope) {
  for (const { c, s, at: [u0, v0, u1, v1] } of list) {
    const long = u1 - u0 >= v1 - v0, L = long ? u1 - u0 : v1 - v0, W = long ? v1 - v0 : u1 - u0, pitch = PITCH + 0.08 * (rnd(seed, 62) - 0.5), rise = min(HIGHEST, (W / 2) * pitch), down = (EAVE * rise) / (W / 2);
    const mid = [(u0 + u1) / 2, (v0 + v1) / 2], put = (a, b, h) => { const u = mid[0] + (long ? a : -b), v = mid[1] + (long ? b : a); return [u * c - v * s, y + h, u * s + v * c]; };
    const way = (a, b) => { const u = long ? a : -b, v = long ? b : a; return [u * c - v * s, u * s + v * c]; };
    const A = L / 2 + EAVE, B = W / 2 + EAVE, ridge = max(0, L / 2 - W / 2), m = hypot(rise, W / 2), up = W / 2 / m, out = rise / m, far = hypot(B, rise + down);
    for (const k of [1, -1]) {
      const [nx, nz] = way(0, k), n = [nx * out, up, nz * out];
      slope([put(-A, B * k, -down), put(A, B * k, -down), put(ridge, 0, rise), put(-ridge, 0, rise)], [n, n, n, n], [[0, 0], [2 * A, 0], [A + ridge, far], [A - ridge, far]], true);
      const [ex, ez] = way(k, 0), e = [ex * out, up, ez * out];
      slope([put(A * k, -B, -down), put(A * k, B, -down), put(ridge * k, 0, rise)], [e, e, e], [[0, 0], [2 * B, 0], [B, far]], true);
    }
    // what one sees of it from below
    const under = [0, -1, 0];
    for (const k of [1, -1]) {
      slope([put(-A, B * k, -down), put(A, B * k, -down), put(A, (W / 2) * k, -down), put(-A, (W / 2) * k, -down)], [under, under, under, under], [[0, 0], [1, 0], [1, 1], [0, 1]], false);
      slope([put(A * k, -B, -down), put(A * k, B, -down), put((L / 2) * k, B, -down), put((L / 2) * k, -B, -down)], [under, under, under, under], [[0, 0], [1, 0], [1, 1], [0, 1]], false);
    }
  }
}
