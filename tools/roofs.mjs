// Which roads round Athens run through a tunnel. build-map.mjs knows it from OpenStreetMap while it makes the map, and the map does not keep it: whoever makes its decks again asks here.
//   node tools/roofs.mjs        reads them from data/raw/attica into attica-tunnels.json: a name, and x and z of every point. After OpenStreetMap (ODbL)
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Hash, toX, toZ } from './geo.mjs';

const RAW = fileURLToPath(new URL('../data/raw/attica', import.meta.url)), LIST = fileURLToPath(new URL('./attica-tunnels.json', import.meta.url)), OFF = 7, EVERY = 6, MOST = 0.5; // metres from the middle of the way to where a road has been moved to; from one place looked at to the next; so much of a street is in it

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const ways = new Map();
  for (const f of fs.readdirSync(RAW)) if (f.startsWith('tile_')) for (const w of JSON.parse(fs.readFileSync(`${RAW}/${f}`, 'utf8')).elements) {
    const t = w.tags;
    if (w.type === 'way' && w.geometry && t?.highway && t.tunnel && !/^(no|building_passage)$/.test(t.tunnel) && !/foot|path|steps|cycle|pedestrian|track/.test(t.highway)) ways.set(w.id, [t['tunnel:name'] || t.name || '', ...w.geometry.flatMap((p) => [toX(p.lon), toZ(p.lat)].map(Math.round))]);
  }
  fs.writeFileSync(LIST, `[\n${[...ways].sort((a, b) => a[0] - b[0]).map(([, w]) => JSON.stringify(w)).join(',\n')}\n]\n`), console.log(ways.size, 'tunnels');
}
let hash = null;
function read() {
  hash = new Hash(25);
  for (const [, ...v] of JSON.parse(fs.readFileSync(LIST, 'utf8'))) for (let k = 2; k < v.length; k += 2) {
    const a = [v[k - 2], v[k - 1]], b = [v[k], v[k + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    hash.insert(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1]), { a, b, u: [(b[0] - a[0]) / l, (b[1] - a[1]) / l] });
  }
}
const inside = (nav, e, s) => { const [x, z, dx, dz] = nav.at(e, s); for (const { a, b, u } of hash.query(x - OFF, z - OFF, x + OFF, z + OFF)) { const t = (x - a[0]) * u[0] + (z - a[1]) * u[1], l = (b[0] - a[0]) * u[0] + (b[1] - a[1]) * u[1]; if (t > -1 && t < l + 1 && Math.abs((z - a[1]) * u[0] - (x - a[0]) * u[1]) < OFF && Math.abs(u[0] * dx + u[1] * dz) > 0.94) return true; } return false; };
/** Does most of that street run through one? */
export function inTunnel(nav, e) {
  if (!hash) read();
  const m = Math.max(2, Math.ceil(e.len / EVERY));
  return Array.from({ length: m }, (_, k) => inside(nav, e, ((k + 0.5) / m) * e.len)).filter(Boolean).length / m > MOST;
}
/** Marks those among the streets with `roof`, and says how many. */
export function roofs(nav, list = nav.edges) {
  let n = 0;
  for (const e of list) if (e?.up && Math.min(...e.up) <= -3 && inTunnel(nav, e)) (e.roof = true), n++;
  return n;
}
