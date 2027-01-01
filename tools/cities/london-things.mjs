// What stands on the pavements of London and nowhere else: the signs of the Underground, post boxes and telephone boxes.
//   CITY_ID=london node tools/cities/london-things.mjs      writes src/cities/london/things-map.js. Again after a change of the streets
// The signs stand by the real entrances (OpenStreetMap, data/raw/london/rail.json). So do the boxes (data/raw/london/street.json, by london-street.mjs).
import { readFileSync, writeFileSync } from 'node:fs';
import { Nav } from '../../src/game/nav.js';
import { CENTRE, CHUNK, toX, toZ, X0, Z0 } from '../geo.mjs';
import { Town } from '../halfup.mjs';
import { inCity, whole } from '../whole.mjs';

const { graph, places, stops } = whole(), nav = new Nav().read(graph, places).serve(stops), town = new Town(), out = [], KERB = 0.75;
const APART = { station: 70, post: 8, phone: 4.5 }, ROOM = { station: 0.75, post: 0.55, phone: 0.95 };

/** Whether nothing else is there, of the map or of ours. */
function free(x, z, r) {
  const p = town.piece(Math.floor((x - X0) / CHUNK), Math.floor((z - Z0) / CHUNK));
  if (!p || out.some((o) => Math.hypot(o.x - x, o.z - z) < 4)) return false;
  for (const [a, b, q] of p.near.query(x - 3, z - 3, x + 3, z + 3)) if (Math.hypot(a - x, b - z) < q + r) return false;
  for (const [a, b, c, d] of p.walls.query(x - 3, z - 3, x + 3, z + 3)) for (let t = 0; t <= 1; t += 0.1) if (Math.hypot(a + (c - a) * t - x, b + (d - b) * t - z) < r + 0.3) return false;
  return !nav.nearest(x, z, 0.3) && ![...nav.hash.query(x - 12, z - 12, x + 12, z + 12)].some(({ e }) => (nav.nearest(x, z, 12, (o) => o === e)?.d ?? 99) < e.hw + 0.4);
}
/** The place on the pavement nearest to one, by a street with a name. a: along the street, in thousandths. */
function kerb(x, z, far, kind) {
  let best = null;
  for (const e of new Set([...nav.hash.query(x - far, z - far, x + far, z + far)].map((o) => o.e))) {
    if (!e.main || e.cls > 5 || !(e.walk > 1.7) || e.up) continue;
    for (const dir of [1, -1]) for (let s = 7; s < e.len - 7; s += 1.5) {
      const [px, pz, dx, dz] = nav.at(e, s, dir), v = e.hw + (kind === 'phone' ? 1 : KERB), X = px - dz * v, Z = pz + dx * v, d = Math.hypot(X - x, Z - z);
      if (d < far && (!best || d < best.d) && free(X, Z, ROOM[kind])) best = { kind, x: X, z: Z, a: Math.round(Math.atan2(dz, dx) * 1000), d };
    }
  }
  return best;
}
const inMap = (x, z) => x > X0 + 60 && x < X0 + CENTRE.ni * CHUNK - 60 && z > Z0 + 60 && z < Z0 + CENTRE.nj * CHUNK - 60, apart = (kind, p) => out.every((o) => o.kind !== kind || Math.hypot(o.x - p.x, o.z - p.z) > APART[kind]);

const rail = JSON.parse(readFileSync('data/raw/london/rail.json', 'utf8')).elements.filter((e) => e.lat && e.tags).map((e) => ({ ...e.tags, x: toX(e.lon), z: toZ(e.lat) }));
const halts = rail.filter((r) => r.railway === 'station' && r.station === 'subway');
for (const r of [...rail.filter((r) => r.railway === 'subway_entrance'), ...halts]) {
  if (!inMap(r.x, r.z)) continue;
  const near = halts.map((h) => [Math.hypot(h.x - r.x, h.z - r.z), h.name]).sort((a, b) => a[0] - b[0])[0];
  if (near[0] > 260 || !apart('station', r)) continue;
  const p = kerb(r.x, r.z, 45, 'station');
  if (p && apart('station', p)) out.push({ ...p, name: near[1] });
}
for (const { lat, lon, tags: t } of JSON.parse(readFileSync('data/raw/london/street.json', 'utf8')).elements) {
  const kind = t.amenity === 'post_box' ? 'post' : t.man_made === 'telephone_box' || (t.amenity === 'telephone' && /K\d/.test(t.booth || '') || t.colour === 'red') ? 'phone' : null, x = toX(lon), z = toZ(lat), p = kind && inMap(x, z) && kerb(x, z, 12, kind);
  if (p && apart(kind, p)) out.push(p);
}
const dm = (v) => Math.round(v * 10) / 10;
writeFileSync(inCity('things-map.js'), `// Written by tools/cities/london-things.mjs: x, z and which way the street runs in thousandths; for a sign of the Underground also the name of the station.\n${['station', 'post', 'phone'].map((k) => `export const ${k.toUpperCase()}S = [\n${out.filter((o) => o.kind === k).map((o) => `  [${dm(o.x)}, ${dm(o.z)}, ${o.a}${o.name ? `, ${JSON.stringify(o.name)}` : ''}],`).join('\n')}\n];`).join('\n')}\n`);
for (const k in APART) console.log(k, out.filter((o) => o.kind === k).length);
