// Everything that OpenStreetMap has in and round the map of a city, out of Overpass, in the lines that tools/planet/raw.mjs reads: for a city that is not worth reading the whole planet file for.
//   CITY_ID=patra node tools/fetch-city.mjs /tmp/patra.jsonl && CITY_ID=patra node tools/planet/raw.mjs /tmp/patra.jsonl
// What has come is kept beside it, piece by piece: started again it goes on where it was.
import fs from 'node:fs';
import * as G from './geo.mjs';

const OUT = process.argv[2], ROOM = 1500, FAR = 9000; // metres beyond the map for everything, and for the coast
const FROM = ['https://overpass.kumi.systems/api/interpreter', 'https://overpass-api.de/api/interpreter'];
const { x0, z0, nx, nz } = G.WHOLE, x1 = x0 + (nx - 1) * G.CELL, z1 = z0 + (nz - 1) * G.CELL;
const box = (a, b, c, d) => [G.toLat(d), ...[G.toLon(a), G.toLon(c)].sort((e, f) => e - f)].toSpliced(2, 0, G.toLat(b)).map((v) => v.toFixed(6)).join(); // of the two the smaller is west, also where the map lies as in a mirror
const ACROSS = Math.max(4, Math.ceil((x1 - x0 + 2 * ROOM) / 2300)), DOWN = Math.max(6, Math.ceil((z1 - z0 + 2 * ROOM) / 1500)); // a free server gives a part of a dense city before it gives up
const part = (i, n, a, b) => a + ((b - a) * i) / n;
const ask = async (what, file) => {
  if (fs.existsSync(file)) return JSON.parse(fs.readFileSync(file)).elements;
  for (let t = 0; t < 40; t++) {
    try {
      const res = await fetch(FROM[t % 8 === 7 ? 1 : 0], { method: 'POST', headers: { 'User-Agent': 'map-fetch/1.0', 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'data=' + encodeURIComponent(what), signal: AbortSignal.timeout(200000) });
      const text = await res.text(), all = res.ok && JSON.parse(text);
      if (!all || /error|timed out/i.test(all.remark || '')) throw new Error(all?.remark || `HTTP ${res.status}`);
      fs.writeFileSync(file, text);
      return console.log(file, all.elements.length), all.elements;
    } catch (e) { console.log(`  ${file}: ${e.message}`); await new Promise((r) => setTimeout(r, 5000 + 2000 * Math.min(t, 10))); }
  }
  throw new Error(`${file} does not come`);
};
const jobs = [];
for (let i = 0; i < ACROSS; i++) for (let j = 0; j < DOWN; j++)
  jobs.push([`[out:json][timeout:180][bbox:${box(part(i, ACROSS, x0 - ROOM, x1 + ROOM), part(j, DOWN, z0 - ROOM, z1 + ROOM), part(i + 1, ACROSS, x0 - ROOM, x1 + ROOM), part(j + 1, DOWN, z0 - ROOM, z1 + ROOM))}];(node;way;);out body qt;node(w);out body qt;`, `${OUT}.${i}_${j}.json`]);
const wide = box(x0 - FAR, z0 - FAR, x1 + FAR, z1 + FAR);
jobs.push([`[out:json][timeout:180][bbox:${wide}];way["natural"="coastline"];out body qt;node(w);out body qt;`, `${OUT}.coast.json`]);
jobs.push([`[out:json][timeout:180][bbox:${wide}];relation["boundary"="administrative"]["admin_level"="7"];out body;way(r);out body qt;node(w);out body qt;`, `${OUT}.towns.json`]);
jobs.push([`[out:json][timeout:180][bbox:${box(x0 - ROOM, z0 - ROOM, x1 + ROOM, z1 + ROOM)}];(relation["type"="multipolygon"];relation["building"];relation["type"="route"]["route"~"^(bus|train|tram|light_rail|subway)$"];relation["historic"];);out body qt;`, `${OUT}.relations.json`]);
const seen = new Set(), out = fs.openSync(OUT, 'w'), lines = { node: [], way: [], relation: [] };
await Promise.all([0, 1].map(async () => { // two at a time, polite to a free server
  for (let job; (job = jobs.shift()); ) for (const e of await ask(...job)) {
    if (seen.has(e.type + e.id)) continue;
    seen.add(e.type + e.id);
    lines[e.type].push(JSON.stringify(e.type === 'node' ? { n: e.id, at: [e.lat, e.lon], t: e.tags } : e.type === 'way' ? { w: e.id, r: e.nodes, t: e.tags } : { rel: e.id, m: e.members.map((m) => [m.type[0], m.ref, m.role]), t: e.tags || {} }));
  }
}));
for (const list of Object.values(lines)) if (list.length) fs.writeSync(out, list.join('\n') + '\n'); // nodes before ways before relations
console.log(Object.entries(lines).map(([k, l]) => `${l.length} ${k}s`).join(', '));
