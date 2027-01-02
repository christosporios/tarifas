// Streets that OpenStreetMap has otherwise than they are, by photographs or by those who drive there: how many lanes, how fast, whether a cab may go in. PLACE.renewed in tools/cities/<id>.mjs names the stretches.
// It works on the map as it is, so that nobody has to build it again for one street, and may run as often as one likes.  CITY_ID=larissa node tools/renew.mjs
//   graph.json               lanes, speed, and whether whoever drives may use it
//   c/*.bin                  the lines between lanes that are no longer there, and those of bus lanes that have cars between them now
// Run it after tools/build-map.mjs, before tools/widen.mjs where a street has got more lanes, and before tools/halfup.mjs, which leaves cars along both kerbs where there are fewer lanes now, and tools/avenues.mjs.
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
  // a one-way street with a bus lane on either side: when it had only those two, one yellow line ran down its middle, and the letters were as wide as half of it
  const both = new Set((PLACE.renewed || []).flatMap((r) => stretch(nav, r)).filter((e) => e.one && e.bus === 3 && graph.edges[e.i][8] === 4)), YELLOW = 22, DASH = 3, GAP = 4.5;
  const place = (x, z) => { const q = nav.nearest(x, z, 12, (e) => both.has(e)); if (!q || q.s < 0.05 || q.s > q.e.len - 0.05) return null; const [mx, mz, dx, dz] = nav.at(q.e, q.s), o = (z - mz) * dx - (x - mx) * dz; return Math.abs(o) < q.e.hw ? { ...q, o, mx, mz, dx, dz } : null; };
  const joint = new Map(); // from where to where the line in the middle ran
  let n = 0, apart = 0;
  for (const [k, files] of new Town().files) for (const f of both.size ? files : []) {
    const [i, j] = k.split('_').map(Number), c = open(f), M = c.s.mark, ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK;
    for (let q = 0; q < (M?.length || 0); q += 6) if (M[q + 5] === 1 && M[q + 4] === YELLOW) {
      const at = place(ox + (M[q] + M[q + 2]) / 2 / Q, oz + (M[q + 1] + M[q + 3]) / 2 / Q);
      if (at && Math.abs(at.o) < 0.3) { const [a, b] = joint.get(at.e) || [1e9, -1e9]; joint.set(at.e, [Math.min(a, at.s), Math.max(b, at.s)]); }
    }
  }
  const white = [...joint].flatMap(([e, [a, b]]) => Array.from({ length: Math.floor((b - a + GAP) / (DASH + GAP)) }, (_, q) => [0, DASH].flatMap((t) => nav.at(e, a + q * (DASH + GAP) + t).slice(0, 2))));
  for (const [k, files] of new Town().files) for (const f of joint.size ? files : []) {
    const [i, j] = k.split('_').map(Number), c = open(f), M = c.s.mark, ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, out = [], was = apart;
    const put = (ps, w, type) => out.push(...ps.map((v, q) => Math.round((v - (q % 2 ? oz : ox)) * Q)), w, type);
    for (let q = 0; q < (M?.length || 0); q += 6) {
      const end = (t) => [ox + M[q + t] / Q, oz + M[q + t + 1] / Q], [a, b] = [end(0), end(2)], m = M[q + 5] === 1 ? place((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) : null; // by its middle: a dash may run on into the next block
      if (!m || !joint.has(m.e)) { out.push(...M.subarray(q, q + 6)); continue; }
      const off = ([x, z]) => (z - m.mz) * m.dx - (x - m.mx) * m.dz, to = (p, o) => [p[0] - m.dz * (o - off(p)), p[1] + m.dx * (o - off(p))], { hw } = m.e;
      if (M[q + 4] === YELLOW && Math.abs(m.o) < 0.3) for (const side of [-1, 1]) put([a, b].flatMap((p) => to(p, off(p) + (side * hw) / 2)), YELLOW, 1);
      else put([a, b].flatMap((p) => to(p, (Math.sign(m.o) * hw + off(p)) / 2)), M[q + 4], 1);
      apart++;
    }
    for (const l of white) if (Math.floor(((l[0] + l[2]) / 2 - X0) / CHUNK) === i && Math.floor(((l[1] + l[3]) / 2 - Z0) / CHUNK) === j && M) put(l, LINES[1], 0), apart++;
    if (apart > was) (c.s.mark = Int16Array.from(out)), write(f, c);
  }
  for (const [k, files] of new Town().files) for (const f of files) {
    const [i, j] = k.split('_').map(Number), c = open(f), M = c.s.mark, ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, left = [];
    for (let q = 0; q < (M?.length || 0); q += 6) if (!(M[q + 5] === 0 && LINES.includes(M[q + 4]) && gone(ox + M[q] / Q, oz + M[q + 1] / Q, ox + M[q + 2] / Q, oz + M[q + 3] / Q))) left.push(...M.subarray(q, q + 6));
    if (left.length === (M?.length || 0)) continue;
    n += (M.length - left.length) / 6, (c.s.mark = Int16Array.from(left)), write(f, c);
  }
  fs.writeFileSync(file, JSON.stringify(graph));
  console.log(`${n} painted lines gone, ${apart} of bus lanes painted anew`);
}
