// Streets that OpenStreetMap has otherwise than they are, by photographs or by those who drive there: how many lanes, how fast, whether a cab may go in. PLACE.renewed in tools/cities/<id>.mjs names the stretches.
// It works on the map as it is, so that nobody has to build it again for one street, and may run as often as one likes.  CITY_ID=larissa node tools/renew.mjs
//   graph.json               lanes, speed, and whether whoever drives may use it
//   c/*.bin                  the lines between lanes that are no longer there
// Run it after tools/build-map.mjs, before tools/halfup.mjs, which leaves cars along both kerbs where there are fewer lanes now, and tools/avenues.mjs.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { PLACE } from './cities/index.mjs';
import { CHUNK, X0, Z0 } from './geo.mjs';
import { far, lines, open, Town, whole, write } from './halfup.mjs';
import { inPublic } from './whole.mjs';

const Q = 50, NEAR = 14; // stored units per metre; metres from the straight line between the ends of a stretch
const LINES = [10, 12]; // how wide those between lanes are painted, in cm

/** The blocks of a stretch: { name, from: [x, z], to: [x, z] }. */
export const stretch = (nav, { name, from, to }) => nav.edges.filter((e) => e && nav.names[e.name]?.[0] === name && e.pts.every(([x, z]) => far(x, z, from, to) < NEAR));

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const file = inPublic('map/graph.json'), graph = JSON.parse(fs.readFileSync(file, 'utf8')), nav = whole(), old = new Map();
  for (const s of PLACE.renewed || []) {
    const list = stretch(nav, s);
    if (!list.length) throw new Error(`no ${s.name} there`);
    for (const e of list) {
      const row = graph.edges[e.i];
      if (s.lanes && s.lanes < e.fwd.length) old.set(e, lines(e));
      if (s.lanes) row[8] = s.lanes;
      if (s.speed) row[6] = s.speed;
      if (s.cabs) row[7] = 1;
    }
    console.log(`${s.name}: ${list.length} blocks, ${Math.round(list.reduce((n, e) => n + e.len, 0))} m`);
  }
  /** Is this one of the lines that are gone? */
  const gone = (ax, az, bx, bz) => {
    const l = Math.hypot(bx - ax, bz - az) || 1, hit = nav.nearest((ax + bx) / 2, (az + bz) / 2, 12, (e) => old.has(e));
    if (!hit) return false;
    const [mx, mz, dx, dz] = nav.at(hit.e, hit.s), off = ((az + bz) / 2 - mz) * dx - ((ax + bx) / 2 - mx) * dz;
    return Math.abs(((bx - ax) * dz - (bz - az) * dx) / l) < 0.12 && old.get(hit.e).some((v) => Math.abs(v - off) < 0.15);
  };
  let n = 0;
  for (const [k, files] of new Town().files) for (const f of files) {
    const [i, j] = k.split('_').map(Number), c = open(f), M = c.s.mark, ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, left = [];
    for (let q = 0; q < (M?.length || 0); q += 6) if (!(M[q + 5] === 0 && LINES.includes(M[q + 4]) && gone(ox + M[q] / Q, oz + M[q + 1] / Q, ox + M[q + 2] / Q, oz + M[q + 3] / Q))) left.push(...M.subarray(q, q + 6));
    if (left.length === (M?.length || 0)) continue;
    n += (M.length - left.length) / 6, (c.s.mark = Int16Array.from(left)), write(f, c);
  }
  fs.writeFileSync(file, JSON.stringify(graph));
  console.log(`${n} painted lines gone`);
}
