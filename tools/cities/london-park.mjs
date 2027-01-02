// The parks and garden squares of London: which railings stand round them, the rides for horses, and what grows behind the iron. For tools/build-map.mjs (`fenced`, `rides`) and tools/chunk-worker.mjs (`iron`).
import * as G from '../geo.mjs';

const { hypot, round } = Math;
/** Kinds of fence, as src/cities/london/posts.js draws them. */
export const RAILS = 1, WALLED = 2, LOW = 3, SQUARE = 4;
const BUSH = 7, PLANE = 5, STEP = 1.5, REACH = 7;

/** What stands round a park of the map: iron railings; round Kensington Gardens a low wall of brick with railings on it; round a garden square railings with bushes behind them. Nothing round lawns and the gardens inside a park. */
export function fenced(tags, area, inside) {
  if (inside || area < 250) return 0;
  if (tags.name === 'Kensington Gardens') return WALLED;
  if (/^(Hyde Park|The Green Park|St\.? James.s Park|Buckingham Palace Garden)$/.test(tags.name || '')) return RAILS;
  if (/^(park|garden)$/.test(tags.leisure || '') && area < 40000 && (tags.access === 'private' || /Square|Gardens?\b|Crescent|Place|Green|Churchyard/.test(tags.name || ''))) return SQUARE;
  return 0;
}

/** A row of points with those left out that lie on the way anyway. */
function plain(p, off) {
  if (p.length < 3) return p;
  const [a, b] = [p[0], p.at(-1)], dx = b[0] - a[0], dz = b[1] - a[1], l = hypot(dx, dz) || 1e-6;
  let far = 0, at = 0;
  for (let k = 1; k < p.length - 1; k++) { const d = Math.abs((p[k][0] - a[0]) * dz - (p[k][1] - a[1]) * dx) / l; if (d > far) (far = d), (at = k); }
  return far < off ? [a, b] : [...plain(p.slice(0, at + 1), off).slice(0, -1), ...plain(p.slice(at), off)];
}

/** Where the fences of a piece of the map go: [x, z, x, z, kind, a gate at its first end 1, at its last end 2]. They stand behind the pavement, not where the map draws the edge of the park, and open wherever a path or a street goes through.
    bush: plants something behind them. */
export function iron({ c, roadDist, inB, mine, width, segDist, bush }) {
  const out = [];
  const onWay = (x, z, more) => c.peds.some((f) => (f.area ? G.pointInRing(x, z, f.pts) : f.pts.some((p, k) => k && segDist(x, z, f.pts[k - 1], p) < width[f.kind] + more)));
  const put = (run, kind, looped) => {
    if (run.length < 3) return;
    const line = plain(run, 0.22);
    for (let k = 1; k < line.length; k++) {
      const [a, b] = [line[k - 1], line[k]], n = Math.ceil(hypot(b[0] - a[0], b[1] - a[1]) / 9), at = (t) => [a[0] + ((b[0] - a[0]) * t) / n, a[1] + ((b[1] - a[1]) * t) / n];
      for (let q = 0; q < n; q++) { const p = at(q), o = at(q + 1); if (mine((p[0] + o[0]) / 2, (p[1] + o[1]) / 2)) out.push([...p, ...o, kind, (k === 1 && !q && !looped ? 1 : 0) + (k === line.length - 1 && q === n - 1 && !looped ? 2 : 0)]); }
    }
  };
  for (const { ring, iron: kind } of c.parks) {
    if (!kind) continue;
    const turn = G.ringArea(ring) > 0 ? 1 : -1, near = roadDist.reach;
    let run = [];
    const end = () => (put(run, kind), (run = []));
    for (let k = 0, i = 0; k < ring.length; k++) {
      const a = ring[k], b = ring[(k + 1) % ring.length], dx = b[0] - a[0], dz = b[1] - a[1], l = hypot(dx, dz);
      if (l < 0.05) continue;
      const nx = (-dz / l) * turn, nz = (dx / l) * turn;
      for (let d = 0; d < l; d += STEP, i++) {
        const x = a[0] + (dx * d) / l, z = a[1] + (dz * d) / l;
        if (!c.near(x, z)) { end(); continue; }
        let p = null;
        for (let o = 0.3; o < REACH; o += 0.4) { const q = [x + nx * o, z + nz * o]; if (roadDist(...q) > near && !inB(...q)) { p = q; break; } }
        if (!p || onWay(...p, 0.5)) { end(); continue; }
        if (run.length && hypot(p[0] - run.at(-1)[0], p[1] - run.at(-1)[1]) > 4.5) end();
        run.push(p);
        if (kind === SQUARE && i % 2 === 0 && G.rnd(round(x * 3), round(z * 3), 420) < 0.8) bush(p[0] + nx * 1.5, p[1] + nz * 1.5, BUSH, 0.42 + 0.3 * G.rnd(round(x * 3), round(z * 3), 421));
      }
    }
    end();
  }
  // shrubberies here and there beside the paths: laurel and holly, which keep a park green all winter
  const lawns = c.parks.filter((p) => p.kind < 3 && Math.abs(G.ringArea(p.ring)) > 2500);
  if (lawns.length) for (const f of c.peds) if (!f.area && /^(footway|path|pedestrian|cycleway)$/.test(f.kind)) for (let k = 1, run = 0; k < f.pts.length; k++) {
    const [ax, az] = f.pts[k - 1], dx = f.pts[k][0] - ax, dz = f.pts[k][1] - az, l = hypot(dx, dz) || 1e-6;
    for (; run < l; run += 17) {
      const x = ax + (dx * run) / l, z = az + (dz * run) / l, r = G.rnd(round(x), round(z), 430);
      if (r > 0.34 || !c.near(x, z) || !lawns.some((p) => G.pointInRing(x, z, p.ring))) continue;
      const s = r < 0.17 ? 1 : -1, n = 3 + Math.floor(r * 14);
      for (let q = 0; q < n; q++) {
        const u = (q - n / 2) * 1.9, o = s * (3.6 + 1.8 * G.rnd(round(x), q, 431)), at = [x + (dx * u - dz * o) / l, z + (dz * u + dx * o) / l];
        if (roadDist(...at) > 1.5 && !inB(...at) && !onWay(...at, 1.5) && lawns.some((p) => G.pointInRing(...at, p.ring))) bush(...at, BUSH, 0.38 + 0.4 * G.rnd(round(z), q, 432));
      }
    }
    run -= l;
  }
  // a post and a rail on either side of a ride
  for (const f of c.peds) if (f.kind === 'bridleway' && !f.area) for (const s of [1, -1]) {
    let run = [];
    for (let k = 1; k < f.pts.length; k++) {
      const [ax, az] = f.pts[k - 1], dx = f.pts[k][0] - ax, dz = f.pts[k][1] - az, l = hypot(dx, dz) || 1e-6, o = s * (width.bridleway + 0.35);
      for (let d = 0; d < l; d += STEP) {
        const p = [ax + (dx * d - dz * o) / l, az + (dz * d + dx * o) / l];
        if (!c.near(...p) || roadDist(...p) < 1.5 || c.peds.some((q) => q !== f && (q.area ? G.pointInRing(...p, q.pts) : q.pts.some((v, n) => n && segDist(...p, q.pts[n - 1], v) < width[q.kind] + 0.6)))) { put(run, LOW), (run = []); continue; }
        run.push(p);
        // and planes in a row behind the rail, so that one rides under them
        if (Math.round(d / STEP) % Math.round(9 / STEP) === 0) { const q = [p[0] - (dz * s * 3.6) / l, p[1] + (dx * s * 3.6) / l], r = G.rnd(round(q[0]), round(q[1]), 422); if (r < 0.86) bush(...q, PLANE, 1.05 + 0.5 * r); }
      }
    }
    put(run, LOW);
  }
  return out;
}
