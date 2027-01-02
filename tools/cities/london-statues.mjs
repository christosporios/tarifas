// The statues of London: who stands where comes from OpenStreetMap, and this says how: on foot, on a horse or as a bust, in bronze or in marble, and looking at the street.
//   CITY_ID=london node tools/cities/london-statues.mjs      writes london-statues.json, which london-landmarks.mjs builds them from. Again after a new download, or when streets have moved
// Those that stand indoors or inside a house of the map are left out, and so are the figures of films and cartoons, which belong to somebody.
import { readFileSync, writeFileSync } from 'node:fs';
import { Nav } from '../../src/game/nav.js';
import * as G from '../geo.mjs';
import { whole } from '../whole.mjs';

const RIDERS = /^(George IV|King George IV|Charles I|Wellington|Duke of Wellington|.*Duke of Cambridge|.*Haig|Richard the Lionheart|George III|William III|.*Wolseley|Earl Roberts|Edward VII|King Edward VII|Albert Prince Consort|Prince Albert|.*Ferdinand Foch|.*Foch|The Queen's.*|Lord Napier.*|Robert Napier.*)$/i;
const FILMS = /Bugs Bunny|Paddington|Mr\.? ?Bean|Clifford|Harry Potter|Batman|Wonder Woman|Mary Poppins|Laurel|Gene Kelly|Indiana|Iron Throne|Bridget|Shrek|Peppa|Chaplin|Peter Pan|Banksy|HMS Alice|I Goat|Penguin|Lion|Pony|Dolphin|Cat$|Horse$|Bull|Dog|Elephant|Unicorn|Griffin|Dragon|Newton After|Paradigm|Abstract|Head$|Fish|Water Jugglers|Egyptian|Sekhmet|youth on horseback|Stone guardian|Shah Rukh|Kaluuya|Lockwood|Gorilla|Twiggy|Winnie|Cranes|Moby/i, DONE = /Albert Memorial|Nelson$|Shaftesbury|^Boudica|Duke of York Column|Crimean War|^Peace Memorial|Nelson's|Victoria Memorial|Queen Victoria Memorial|^(Peace|Progress|Agriculture|Manufacture)$/i;
const P = (p) => [G.toX(p.lon), G.toZ(p.lat)], out = [], seen = new Set();
const all = ['tile_0_0.json', 'street.json'].flatMap((f) => JSON.parse(readFileSync(`data/raw/london/${f}`, 'utf8')).elements), { graph, places, stops } = whole(), nav = new Nav().read(graph, places).serve(stops), houses = new G.Hash(60);
for (const e of all) if (e.type === 'way' && e.tags?.building && !/monument|memorial|statue/.test(e.tags.historic || '') && e.tags.tourism !== 'artwork' && e.geometry?.length > 3) { const r = e.geometry.map(P), xs = r.map((p) => p[0]), zs = r.map((p) => p[1]); houses.insert(Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs), r); }
const W = G.CENTRE.ni * G.CHUNK, D = G.CENTRE.nj * G.CHUNK;
for (const e of all) {
  const t = e.tags || {}, id = e.type + e.id, g = e.lat ? [e] : e.geometry;
  if (seen.has(id) || !g || !/statue|bust/.test(`${t.artwork_type} ${t.memorial}`)) continue;
  seen.add(id);
  const [x, z] = g.map(P).reduce((s, p) => [s[0] + p[0] / g.length, s[1] + p[1] / g.length], [0, 0]), name = (t['name:en'] || t.name || t['subject:en'] || t.subject || '').replace(/^Statue of (the )?/i, '');
  if (x < G.X0 + 30 || z < G.Z0 + 30 || x > G.X0 + W - 30 || z > G.Z0 + D - 30 || t.indoor === 'yes' || t.location === 'indoor' || t.level > 0 || FILMS.test(name) || DONE.test(name)) continue;
  if ([...houses.query(x, z, x, z)].some((r) => G.pointInRing(x, z, r)) || out.some((o) => Math.hypot(o[1] - x, o[2] - z) < 2.2)) continue;
  const road = nav.nearest(x, z, 90, (q) => q.main && q.cls < 6), at = road && nav.at(road.e, road.s, 1), way = parseFloat(t.direction);
  if (road && road.d < road.e.hw + 1) continue; // in the middle of the road: that is where the map is not exact
  const look = way >= 0 ? Math.atan2(-Math.cos((way * Math.PI) / 180), -Math.sin((way * Math.PI) / 180)) : at ? Math.atan2(at[1] - z, at[0] - x) : 0, sort = /bust/.test(`${t.artwork_type} ${t.memorial}`) ? 2 : t.memorial === 'equestrian_statue' || /equestrian|horse/i.test(`${t.artwork_type} ${t.description}`) || RIDERS.test(name) ? 1 : 0;
  out.push([name, Math.round(x * 10) / 10, Math.round(z * 10) / 10, Math.round(look * 100) / 100, sort, /marble|stone/i.test(t.material || '') ? 1 : 0, Math.min(9, parseFloat(t.height) || 0)]);
}
out.sort((a, b) => a[1] - b[1] || a[2] - b[2]);
writeFileSync(new URL('./london-statues.json', import.meta.url), `[\n${out.map((o) => JSON.stringify(o)).join(',\n')}\n]\n`);
console.log(out.length, 'statues,', out.filter((o) => o[4] === 1).map((o) => o[0]).join(', '));
