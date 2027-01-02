// Which streets of London are not of asphalt (OpenStreetMap's `surface`), by their place in the map, for src/cities/london/coats.js.
//   CITY_ID=london node tools/cities/london-coats.mjs      again after every change of the streets
import { readFileSync, writeFileSync } from 'node:fs';
import { Nav } from '../../src/game/nav.js';
import { toX, toZ } from '../geo.mjs';
import { whole } from '../whole.mjs';

const KIND = { sett: 1, cobblestone: 1, unhewn_cobblestone: 1, 'cobblestone:flattened': 1, paving_stones: 2, bricks: 2, brick: 2, paved: 0 }, STEP = 5, NEAR = 5;
/** What photographs show and the map does not say, or says for some of a street only. */
const NAMED = [[/^Exhibition Road$/, 3], [/^(The Mall|Constitution Hill|Spur Road)$/, 4]];
const { graph, places } = whole(), nav = new Nav().read(graph, places), votes = new Map();
for (const w of JSON.parse(readFileSync(new URL('../../data/raw/london/tile_0_0.json', import.meta.url))).elements) {
  const t = w.tags || {};
  if (w.type !== 'way' || !t.surface || !w.geometry || !/^(trunk|primary|secondary|tertiary|residential|unclassified|living_street|service)/.test(t.highway || '')) continue;
  const kind = KIND[t.surface] || 0, P = w.geometry.map((p) => [toX(p.lon), toZ(p.lat)]);
  for (let i = 1; i < P.length; i++) {
    const [ax, az] = P[i - 1], dx = P[i][0] - ax, dz = P[i][1] - az, l = Math.hypot(dx, dz), n = Math.ceil(l / STEP);
    for (let k = 0; k < n; k++) {
      const h = nav.nearest(ax + (dx * (k + 0.5)) / n, az + (dz * (k + 0.5)) / n, NEAR);
      if (!h) continue;
      const [, , u, v] = nav.at(h.e, h.s, 1);
      if (Math.abs(u * dx + v * dz) / l < 0.85) continue;
      const v4 = votes.get(h.e.i) ?? votes.set(h.e.i, [0, 0, 0]).get(h.e.i);
      v4[kind] += l / n;
    }
  }
}
const lists = [[], [], [], []], metres = [0, 0, 0, 0];
for (const e of nav.edges) {
  const v = votes.get(e.i), best = v ? v.indexOf(Math.max(...v)) : 0, named = NAMED.find(([is]) => is.test(nav.names[e.name]?.[0] ?? '')), k = named ? named[1] : best && v[best] > e.len * 0.4 ? best : 0;
  if (k) lists[k - 1].push(e.i), (metres[k - 1] += e.len);
}
const steps = (l) => l.map((i, k) => i - (k ? l[k - 1] : 0));
writeFileSync(new URL('../../src/cities/london/coats-map.js', import.meta.url), `// Streets of London that are not of plain asphalt, each as how many places it comes after the one before: of setts, of pavers, of patterned granite, of red asphalt. Made by tools/cities/london-coats.mjs from OpenStreetMap's \`surface\`, © OpenStreetMap contributors.\nexport const COATS = ${JSON.stringify(lists.map(steps))};\n`);
console.log('streets of setts, pavers, granite, red', lists.map((l) => l.length), 'km', metres.map((m) => +(m / 1000).toFixed(1)));
