// What is found along the kerbs of Athens: the big bins that stand down on the road, weeds that nobody pulls out, and stones painted yellow so that nobody parks there. Which, where and how many: only numbers.
// chunk.worker.js draws them. All of it follows from the map alone, so that every player meets the same bins in the same places.
import { rnd } from '../../tools/grid.mjs';

const Q = 1 / 50, NONE = [];
const PARKED = 4000; // cars with a larger number are not just parked there: see halfup.js for the smaller ones, and the police cars of grounds.js
const EVERY = 38; // metres in which there is no second set of bins
const SETS = 0.95; // so many of the places that this leaves have one
const END = 7.6; // metres to the next parked car: if there is none, this one is the last of its row. That is where the bins are, near the corner, more often than not
export const WIDE = 1.44; // metres from one bin to the next
const OUT = 0.6; // metres from the kerb to their middle: no further out than the car that they stand in for
const ISLAND = 8; // metres: no pavement with houses is so narrow that the next road begins there
const ROUND = 13; // metres round a parked car within which `settle` looks at the stones: more than `island` needs
const TIDY = 24; // metres from a set within which nobody needs the smaller ones up on the pavement
export const GIRTH = 0.95; // as `girth` in chunk.worker.js: how much of the road one takes for whoever drives

/** A look at every stone of the kerbs: from a to b, l metres long, (nx, nz) looks at the road. stone: how many there are, what comes after them are banks of tracks. */
export function stones(c) {
  if (c.stones) return c.stones;
  const K = c.s.kerb || NONE, out = [];
  for (let k = 0; k < K.length - (c.soft || 0) * 4; k += 4) {
    const ax = K[k] * Q, az = K[k + 1] * Q, dx = K[k + 2] * Q - ax, dz = K[k + 3] * Q - az, l = Math.hypot(dx, dz) || 1e-3;
    out.push({ ax, az, dx: dx / l, dz: dz / l, l, nx: -dz / l, nz: dx / l, on: K[k + 4] === K[k + 2] && K[k + 5] === K[k + 3] }); // on: the next one goes on where it ends
  }
  return (c.stones = out);
}
/** Where x, z is as this stone sees it: [how far along it, how far from it towards the road]. The map has stones without any length, which are beside nothing. */
const beside = (s, x, z) => (s.dx || s.dz ? [(x - s.ax) * s.dx + (z - s.az) * s.dz, (x - s.ax) * s.nx + (z - s.az) * s.nz] : [-1e9, 1e9]);
/** The nearest of them beside which x, z is, no further than `most`: [stone, how far along it, how far from it towards the road]. */
function nearest(list, x, z, most) {
  let best = null;
  for (const s of list) {
    const [u, v] = beside(s, x, z);
    if (u < -0.03 || u > s.l + 0.03 || Math.abs(v) > most) continue;
    (most = Math.abs(v)), (best = [s, u, v]);
  }
  return best;
}
/** Does the kerb go on straight for 2.1 m to both sides of what `nearest` found? It is laid of short stones. */
const straight = (all, [s, u]) => [-2.1, 2.1].every((t) => { const o = nearest(all, s.ax + s.dx * (u + t), s.az + s.dz * (u + t), 0.15); return o && o[0].dx * s.dx + o[0].dz * s.dz > 0.98; });
/** Is there road again within ISLAND metres behind the kerb, u metres along the stone s? What lies between is an island in the road, and nobody carries rubbish there. */
const island = (all, s, u) => all.some((o) => {
  if (o.nx * s.nx + o.nz * s.nz > -0.6) return false;
  const [w, v] = beside(o, s.ax + s.dx * u, s.az + s.dz * u); // v below 0: we are behind that one
  return w > -1 && w < o.l + 1 && v < 0 && v > -ISLAND;
});
/** How far x, z is from the line from a to b. */
const off = (x, z, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(ax + dx * t - x, az + dz * t - z); };

/** Puts the bins of a piece down on the road, each set in the place of one parked car: so no lane is narrower than before, and nobody waits there for a taxi who did not before. The car goes, and so do the bins up on the
    pavement round it. Leaves them in c.bins: [x, z, which way as `stuff` has it, look, whether its left and its right side are free, whether it stands up on the pavement, whether photographs show it].
    shut: streets that are closed for a market or a march, as [.., .., from x, z, to x, z]. There the cars are gone for hours, and the bins would stand in the stalls.
    known: what photographs show of this piece (skips.js), or nothing. Where they have looked, there are only the bins that they show. */
export function settle(c, shut = NONE, known = null) {
  const S = c.s.cars || NONE, T = c.s.stuff || NONE, all = stones(c), places = [], sets = [], gone = new Set();
  c.bins = [];
  const seen = (x, z) => !!known?.seen(x, z);
  for (let k = 0; k < S.length; k += 4) {
    const x = S[k] * Q, z = S[k + 1] * Q, h = S[k + 2] / 1000, cs = Math.cos(h), sn = Math.sin(h);
    if (S[k + 3] >= PARKED || shut.some(([, , ...l]) => off(c.ox + x, c.oz + z, ...l) < 28)) continue;
    const near = all.filter((s) => Math.abs(x - s.ax - s.dx * s.l * 0.5) < s.l * 0.5 + ROUND && Math.abs(z - s.az - s.dz * s.l * 0.5) < s.l * 0.5 + ROUND), at = nearest(near, x, z, 1.6);
    if (!at || at[2] < 0 || Math.abs(at[0].dx * sn - at[0].dz * cs) > 0.12 || !straight(near, at)) continue; // it is not at a straight kerb
    if (island(near, at[0], at[1])) continue;
    let front = false, rear = false;
    for (let o = 0; o < S.length; o += 4) {
      const u = (S[o] * Q - x) * cs + (S[o + 1] * Q - z) * sn, v = (S[o + 1] * Q - z) * cs - (S[o] * Q - x) * sn;
      if (o !== k && Math.abs(v) < 1.5 && Math.abs(u) < END) u > 0 ? (front = true) : (rear = true);
    }
    places.push({ k, x, z, at, good: rnd(S[k], S[k + 1], 301) + (front && rear ? 0 : 0.45) });
  }
  if (known) real(c, known.bins, places, gone, all);
  const shown = c.bins.slice();
  places.sort((a, b) => b.good - a.good || a.k - b.k);
  for (const p of places) {
    if (gone.has(p.k) || seen(p.x, p.z) || shown.some(([x, z]) => Math.hypot(p.x - x, p.z - z) < EVERY / 2)) continue;
    if (sets.some((q) => Math.hypot(p.x - q.x, p.z - q.z) < EVERY)) continue;
    sets.push(p);
    if (rnd(S[p.k], S[p.k + 1], 302) > SETS) continue;
    gone.add(p.k);
    const [s, u] = p.at, q = rnd(S[p.k], S[p.k + 1], 303), n = q < 0.2 ? 1 : q < 0.78 ? 2 : 3, a = Math.atan2(-s.nx, s.nz), dice = (i, j) => rnd(S[p.k], S[p.k + 1], 310 + i * 8 + j);
    for (let i = 0; i < n; i++) {
      const w = u + (i - (n - 1) / 2) * WIDE + 0.1 * (dice(i, 0) - 0.5), o = OUT + 0.08 * (dice(i, 1) - 0.5);
      c.bins.push([s.ax + s.dx * w + s.nx * o, s.az + s.dz * w + s.nz * o, a + (dice(i, 2) - 0.5) * (dice(i, 3) < 0.2 ? 0.5 : 0.12), LOOKS(dice(i, 4), i), n < 3 && i === 0, n < 3 && i === n - 1]);
    }
  }
  if (!gone.size && !known) return;
  const keep = (A, stays) => { const out = []; for (let k = 0; k < A.length; k += 4) if (stays(k)) out.push(A[k], A[k + 1], A[k + 2], A[k + 3]); return A.constructor.from(out); };
  c.s.cars = keep(S, (k) => !gone.has(k));
  if (T.length) c.s.stuff = keep(T, (k) => T[k + 3] !== 1 || (!seen(T[k] * Q, T[k + 1] * Q) && c.bins.every(([x, z]) => Math.hypot(x - T[k] * Q, z - T[k + 1] * Q) > TIDY)));
}
const REACH = 9, BEHIND = 0.62; // metres: how far along the kerb a real bin may have to go to a parked car that makes room for it, and how far behind the kerb it stands where there is none
const ROOM = 1.7, SPAN = 4.6; // metres of the kerb that a bin takes from a row of parked cars, and that a car takes
/** The bins of photographs: down on the road in the place of parked cars, and where none is parked up on the pavement, as a lane may go right by the kerb there. */
function real(c, bins, places, gone, all) {
  const things = [c.s.stuff, c.s.trees, c.s.lamps].filter(Boolean), taken = c.bins, free = (x, z) => taken.every(([X, Z]) => Math.hypot(X - x, Z - z) > WIDE - 0.05);
  for (const [bx, bz, look] of bins) {
    const p = places.map((p) => [Math.hypot(p.x - bx, p.z - bz), p]).filter(([d]) => d < REACH).sort((a, b) => a[0] - b[0])[0]?.[1], hit = p ? p.at : nearest(all, bx, bz, 5);
    if (!hit || (!p && island(all, hit[0], hit[1]))) continue;
    const s = hit[0], want = (bx - s.ax) * s.dx + (bz - s.az) * s.dz, dice = (j) => rnd(Math.round((c.ox + bx) * 4), Math.round((c.oz + bz) * 4), 340 + j);
    // in the place of the car as near as may be to where it really stands
    const middle = p ? p.at[1] : want, most = p ? SPAN / 2 - ROOM / 2 : 3;
    let put = null;
    for (const step of [0, 1, -1, 2, -2]) {
      const u = middle + Math.max(-most, Math.min(most, want - middle)) + step * WIDE;
      if (Math.abs(u - middle) > most + 0.01) continue;
      const o = p ? OUT : -BEHIND, x = s.ax + s.dx * u + s.nx * o, z = s.az + s.dz * u + s.nz * o;
      if (!free(x, z) || (!p && (!nearest(all, x, z, 1) || blocked(things, x, z)))) continue;
      put = [x, z];
      break;
    }
    if (!put) continue;
    if (p) gone.add(p.k);
    taken.push([...put, Math.atan2(-s.nx, s.nz) + (dice(2) - 0.5) * 0.12, look, false, false, !p, true]);
  }
  // a bag can stand where no other bin does
  for (const b of taken) for (const [k, way] of [[4, -1], [5, 1]]) b[k] = free2(taken, b, way);
}
const blocked = (things, x, z) => things.some((T) => { for (let k = 0; k < T.length; k += 4) if (Math.hypot(T[k] * Q - x, T[k + 1] * Q - z) < 1.1) return true; return false; });
const free2 = (all, [x, z, a], way) => all.every(([X, Z]) => Math.hypot(X - x - Math.cos(a) * way * WIDE, Z - z - Math.sin(a) * way * WIDE) > 0.9);
/** Which of the made-up bins in bins.js: the first is green more often than not, the one beside it blue. */
const LOOKS = (q, i) => (i % 2 ? (q < 0.6 ? 1 : q < 0.85 ? 0 : 4) : q < 0.56 ? 0 : q < 0.72 ? 1 : q < 0.83 ? 2 : q < 0.95 ? 4 : 3);

const SHARP = 0.6; // radians within a few metres: a corner
/** The kerbs in one go each: [the number of the first stone, of the last, whether it goes round an island between two roads]. */
export function lines(c) {
  if (c.kerbs) return c.kerbs;
  const all = stones(c), out = [], CELL = 12, grid = new Map(), key = (x, z) => Math.floor(x / CELL) * 1000 + Math.floor(z / CELL);
  all.forEach((s) => { for (let t = 0; t <= s.l + 6; t += 6) { const u = Math.min(t, s.l), k = key(s.ax + s.dx * u, s.az + s.dz * u), l = grid.get(k); l ? l.at(-1) !== s && l.push(s) : grid.set(k, [s]); } });
  /** Is there road again within `far` metres behind the kerb? */
  const thin = (s, far) => {
    const x = s.ax + (s.dx * s.l) / 2, z = s.az + (s.dz * s.l) / 2;
    for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) for (const o of grid.get(key(x + i * CELL, z + j * CELL)) || NONE) {
      if (o === s || o.nx * s.nx + o.nz * s.nz > -0.6) continue;
      const [w, v] = beside(o, x, z); // v below 0: we are behind that one
      if (w > -0.5 && w < o.l + 0.5 && v < 0 && v > -far) return true;
    }
    return false;
  };
  for (let from = 0, to; from < all.length; from = to + 1) {
    for (to = from; all[to].on && to + 1 < all.length; ) to++;
    let long = 0, slim = 0;
    for (let k = from; k <= to; k++) (long += all[k].l), thin(all[k], 7) && (slim += all[k].l);
    out.push([from, to, slim > 0.55 * long]);
  }
  return (c.kerbs = out);
}
/** Which stones are painted yellow, 1 for each that is: some islands of the avenues, a few corners, and here and there a whole side of a street where nobody parks. It says nothing to whoever drives.
    known: those of which one knows it (streets.js). isle: what islands.js says of a stone round one of those that it has. */
export function yellow(c, known = () => false, isle = () => undefined) {
  const all = stones(c), out = new Uint8Array(all.length), S = c.s.cars || NONE, M = c.s.mark || NONE;
  const world = (v, o, size) => Math.floor((v + o) / size);
  for (const [from, to, island] of lines(c)) {
    const run = all.slice(from, to + 1);
    if (island) {
      run.forEach((s, i) => (out[from + i] = rnd(world(s.ax, c.ox, 170), world(s.az, c.oz, 170), 321) < ISLANDS));
      continue;
    }
    // corners are made of short stones, each turned a little from the one before
    const bent = run.map((s, i) => { let turn = 0; for (let j = i, d = 0; j > 0 && d < 3; j--) (turn += Math.asin(Math.max(-1, Math.min(1, run[j - 1].dx * run[j].dz - run[j - 1].dz * run[j].dx)))), (d += run[j - 1].l); for (let j = i, d = 0; j + 1 < run.length && d < 3; j++) (turn += Math.asin(Math.max(-1, Math.min(1, run[j].dx * run[j + 1].dz - run[j].dz * run[j + 1].dx)))), (d += run[j + 1].l); return s.l < 5 && Math.abs(turn) > SHARP; });
    for (let i = 0, j; i < run.length; i = j) {
      for (j = i + 1; j < run.length && bent[j] === bent[i]; ) j++;
      const part = run.slice(i, j), { ax, az } = part[0], q = rnd(Math.round(c.ox + ax), Math.round(c.oz + az), bent[i] ? 322 : 323);
      let share = CORNERS;
      if (!bent[i]) {
        const near = (A, step, most) => { for (let k = 0; k < A.length; k += step) for (const s of part) { const [u, v] = beside(s, A[k] * Q, A[k + 1] * Q); if (u > -1 && u < s.l + 1 && v > -0.5 && v < most) return true; } return false; };
        share = part.reduce((n, s) => n + s.l, 0) < 9 || near(S, 4, 2) || (c.bins || NONE).some(([x, z]) => near([x / Q, z / Q], 2, 2)) ? 0 : near(M, 6, 6) ? BUSY : QUIET;
      }
      if (q < share) for (let k = i; k < j; k++) out[from + k] = 1;
    }
  }
  all.forEach((s, k) => { if (known(s)) out[k] = 1; else { const its = isle(s); if (its !== undefined) out[k] = +its; } });
  return out;
}
const ISLANDS = 0.3, CORNERS = 0.035, BUSY = 0.05, QUIET = 0.01;

export const TILE = 2.6; // metres of kerb to one picture of weeds
const FIELD = 110, WILD = [0.3, 0.6]; // so many metres of the city are as well kept as each other, and the share of it that is not: of the pavements, and of the islands
/** Where weeds have come up: [x, z, along x, z, towards the road x, z, how long, how high, where in the picture it begins from 0 to 1, up on the pavement], each between the road and the kerb or behind the stone. fine: a machine with room for more. */
export function weeds(c, fine) {
  const out = [], bins = c.bins || NONE;
  let along = 0;
  for (const [first, last, island] of lines(c)) for (const s of stones(c).slice(first, last + 1)) {
    for (let m = Math.floor(along / TILE); m * TILE < along + s.l; m++) {
      const t = Math.max(0, m * TILE - along), long = Math.min(s.l, (m + 1) * TILE - along) - t, x = s.ax + s.dx * t, z = s.az + s.dz * t, wx = c.ox + x, wz = c.oz + z, q = (k) => rnd(Math.round(wx * 4), Math.round(wz * 4), k);
      const wild = rnd(Math.floor(wx / FIELD), Math.floor(wz / FIELD), 331), most = WILD[+island], dense = wild < most ? 0.2 + 0.5 * (1 - wild / most) : 0.015, patch = rnd(Math.floor(wx / 14), Math.floor(wz / 14), 332);
      if (long > 0.5 && patch < dense && q(333) < (fine ? 0.75 : 0.5) && bins.every(([bx, bz]) => Math.hypot(bx - x, bz - z) > 1.6)) out.push([x, z, s.dx, s.dz, s.nx, s.nz, long, 0.2 + 0.32 * q(334) ** 2 + 0.16 * (dense - 0.2), (along + t) / TILE - m, q(335) < 0.3]);
    }
    along += s.l;
  }
  return out;
}
