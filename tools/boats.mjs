// The boats in the marinas of the south. The map knows the quays and the piers, not what is moored to them: boats lie there as they do in Greece, one beside the
// other with the stern to the quay, as long as the water before them allows. src/world/boats.js draws them.
import * as G from './geo.mjs';

const CELL = 0.5, TILE = 256, N = TILE / CELL; // a raster of the water, made where somebody asks
const WET = 1, REACH = 70, PIER = 1.2; // half as wide as piers are drawn
export const [SAIL, MOTOR, SMALL, LARGE] = [0, 1, 2, 3];
/** Is it in this harbour? Some outlines have the water in them, others only the quays. */
const within = (ring, [x, z]) => G.pointInRing(x, z, ring) || ring.some(([ax, az], i) => {
  const [bx, bz] = ring[(i + 1) % ring.length], dx = bx - ax, dz = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
  return Math.hypot(ax + dx * t - x, az + dz * t - z) < 25;
});
const near = ([x, z, r], p) => Math.hypot(p[0] - x, p[1] - z) < r;

function waters({ piers }, water) {
  const tiles = new Map();
  const fill = (t, x0, z0, ring, change) => {
    for (let j = 0; j < N; j++) {
      const z = z0 + (j + 0.5) * CELL, xs = [];
      for (let a = ring.length - 1, b = 0; b < ring.length; a = b++) if (ring[a][1] > z !== ring[b][1] > z) xs.push(ring[a][0] + ((ring[b][0] - ring[a][0]) * (z - ring[a][1])) / (ring[b][1] - ring[a][1]));
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let i = Math.max(0, Math.ceil((xs[k] - x0) / CELL - 0.5)); i < N && x0 + (i + 0.5) * CELL < xs[k + 1]; i++) t[j * N + i] = change(t[j * N + i]);
    }
  };
  const strip = ([ax, az], [bx, bz]) => { const l = Math.hypot(bx - ax, bz - az) || 1, u = ((bz - az) / l) * PIER, v = ((bx - ax) / l) * PIER; return [[ax + u, az - v], [bx + u, bz - v], [bx - u, bz + v], [ax - u, az + v]]; };
  const land = piers.flatMap(({ pts, area }) => (area ? [pts] : pts.slice(1).map((p, i) => strip(pts[i], p))));
  const tile = (i, j) => {
    const k = `${i}_${j}`, x0 = i * TILE, z0 = j * TILE;
    if (!tiles.has(k)) {
      const t = new Uint8Array(N * N);
      for (const r of water(x0, z0, x0 + TILE, z0 + TILE)) fill(t, x0, z0, r, (v) => v ^ WET);
      for (const r of land) if (r.some((p) => Math.abs(p[0] - x0 - TILE / 2) < TILE && Math.abs(p[1] - z0 - TILE / 2) < TILE)) fill(t, x0, z0, r, () => 0);
      tiles.set(k, t);
    }
    return tiles.get(k);
  };
  const cell = (x, z) => { const i = Math.floor(x / TILE), j = Math.floor(z / TILE); return [tile(i, j), Math.floor((z - j * TILE) / CELL) * N + Math.floor((x - i * TILE) / CELL)]; };
  return { wet: (x, z) => { const [t, k] = cell(x, z); return t[k] === WET; }, take: (x, z) => { const [t, k] = cell(x, z); t[k] = 2; } };
}

/** How long a boat is, if the dice fell like this. usual: on one pier they are all of about the same size. */
function lengthOf({ rich, fishing }, usual, dice) {
  if (rich && usual > rich[3]) return 18 + 28 * usual * dice;
  if (fishing) return 4.6 + 6 * dice ** 2;
  return 6 + (6 + 5 * usual) * dice ** 0.7;
}
function kindOf(long, dice) {
  if (long > 19) return LARGE;
  if (long < 7.4) return SMALL;
  return dice < 0.56 ? SAIL : MOTOR;
}

/** coast: from `sea` in coast.mjs, water: from `water` there, ships: outlines of what lies there already, rich and port: see `boats` in cities/athens.mjs; moor: outlines of harbours that the map does not have as such; small: x, z, how far around, where in a harbour the boats are those of fishermen; seen: see `boats` in cities/athens.mjs. Gives [x, z in decimetres, where the bow points in thousandths, kind, length in decimetres] for each. */
export function boats(coast, water, ships, { rich: RICH = [], port: PORT = [0, 0, 0], moor = [], small = [], seen = [] } = {}) {
  const { wet, take } = waters({ piers: [...coast.piers, ...ships.map((pts) => ({ pts, area: true }))] }, water), out = [], { piers } = coast, marinas = [...coast.marinas, ...moor];
  const sides = [coast.ring.slice(0, -3), ...[...coast.islands, ...piers.filter((p) => p.area).map((p) => p.pts)].map((r) => [...r, r[0]]), ...piers.filter((p) => !p.area).map((p) => p.pts)];
  const posts = piers.flatMap((p) => p.pts), moors = (p) => !near(PORT, p) && (marinas.some((r) => within(r, p)) || posts.some((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < 45));
  // no boat lies where the waves of the open sea come in
  const calm = ([x, z]) => {
    let open = 0;
    for (let k = 0; k < 16; k++) {
      const dx = Math.cos((k / 8) * Math.PI), dz = Math.sin((k / 8) * Math.PI);
      let d = 6;
      while (d < 420 && wet(x + dx * d, z + dz * d)) d += 4;
      if (d >= 420) open++;
    }
    return open < 4;
  };
  for (const line of sides)
    for (let n = 1; n < line.length; n++) {
      const [a, b] = [line[n - 1], line[n]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
      if (!(L > 3)) continue;
      for (const side of [1, -1]) {
        const o = [-d[1] * side, d[0] * side], at = (u, v) => [a[0] + d[0] * u + o[0] * v, a[1] + d[1] * u + o[1] * v], middle = at(L / 2, 5);
        if (!wet(...middle) || !moors(middle) || !calm(middle)) continue;
        const start = [0.2, 1.6].find((v) => wet(...at(L / 2, v))) ?? 2.4, rich = RICH.find((r) => near(r, middle)), fishing = !rich && (small.some((s) => near(s, middle)) || !marinas.some((r) => within(r, middle)));
        const usual = G.rnd(Math.round(a[0]), Math.round(a[1]), n + side);
        for (let u = 1.2; u < L - 1.2; ) {
          const dice = (k) => G.rnd(Math.round(at(u, 0)[0] * 10), Math.round(at(u, 0)[1] * 10), k);
          let free = start + 1;
          while (free < REACH * 2 && wet(...at(u, free))) free++;
          const most = Math.min(rich ? 46 : 17, (free - start - 4) * 0.42), long = Math.min(most, lengthOf({ rich, fishing }, usual, dice(1)));
          const kind = kindOf(long, dice(3)), beam = long * (kind === LARGE ? 0.21 : 0.31);
          if (long < 4.5) { u += 3; continue; }
          u += beam / 2;
          const spots = [];
          for (let v = start + 0.7; v <= start + 0.7 + long; v += CELL * 0.9) for (let w = -beam / 2; w <= beam / 2; w += CELL * 0.9) spots.push(at(u + w, v));
          if (u + beam / 2 < L + 0.5 && dice(2) < 0.88 && spots.every((p) => wet(...p))) {
            for (const p of spots) take(...p);
            const way = kind !== LARGE && dice(4) < 0.14 ? -1 : 1, p = at(u, start + 0.7 + long / 2);
            out.push([Math.round(p[0] * 10), Math.round(p[1] * 10), Math.round(Math.atan2(o[1] * way, o[0] * way) * 1000), kind, Math.round(long * 10)]);
          }
          u += beam / 2 + 0.5 + dice(5) * 0.5;
        }
      }
    }
  return [...out, ...seen];
}
