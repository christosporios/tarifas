// The streets of London where nobody drives but people shop, from OpenStreetMap: `strolled` in london.mjs.
//   CITY_ID=london node tools/cities/london-strolls.mjs      writes london-strolls.json. Again after a new download
import { readFileSync, writeFileSync } from 'node:fs';
import * as G from '../geo.mjs';

const out = [], W = G.CENTRE.ni * G.CHUNK, D = G.CENTRE.nj * G.CHUNK, all = JSON.parse(readFileSync('data/raw/london/tile_0_0.json', 'utf8')).elements;
const shops = new G.Hash(60); // only where the map knows at least one shop or café close by: elsewhere they are paths between blocks of flats
for (const e of all) { const t = e.tags; if (e.lat && (t?.shop || /^(cafe|restaurant|pub|bar|fast_food|theatre|cinema)$/.test(t?.amenity))) { const x = G.toX(e.lon), z = G.toZ(e.lat); shops.insert(x, z, x, z, [x, z]); } }
for (const e of all) {
  const t = e.tags || {};
  if (e.type !== 'way' || t.highway !== 'pedestrian' || !t.name || t.area === 'yes' || t.bridge || t.tunnel === 'yes' || t.indoor === 'yes' || !e.geometry) continue;
  const p = e.geometry.map((g) => [Math.round(G.toX(g.lon) * 10) / 10, Math.round(G.toZ(g.lat) * 10) / 10]), [x, z] = p[p.length >> 1];
  if (p.some(([a, b]) => a < G.X0 || b < G.Z0 || a > G.X0 + W || b > G.Z0 + D) || p.reduce((s, q, i) => s + (i ? Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0), 0) < 12) continue;
  if ([...shops.query(x - 45, z - 45, x + 45, z + 45)].filter(([a, b]) => Math.hypot(a - x, b - z) < 45).length < 2) continue;
  out.push(p.flat());
}
writeFileSync(new URL('./london-strolls.json', import.meta.url), `[\n${out.map((o) => JSON.stringify(o)).join(',\n')}\n]\n`);
console.log(out.length, 'streets for people on foot');
