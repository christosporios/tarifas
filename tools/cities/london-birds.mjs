// Who swims on the lakes and ponds of London, in small companies near the shore: swans, geese, ducks, coots, and the pelicans of St James's Park, where some have lived since 1664.
//   CITY_ID=london node tools/cities/london-birds.mjs      writes src/cities/london/birds-map.js for birds.js; again only if the lakes change
import { readFileSync, writeFileSync } from 'node:fs';
import * as G from '../geo.mjs';
import { inCity } from '../whole.mjs';
import { rings } from './london-shores.mjs';

const { atan2, hypot, max, min, round } = Math, SWAN = 0, GOOSE = 1, DUCK = 2, COOT = 3, PELICAN = 4;
const P = (p) => [G.toX(p.lon), G.toZ(p.lat)], out = [];
const all = JSON.parse(readFileSync('data/raw/london/tile_0_0.json', 'utf8')).elements;
for (const e of all) {
  const t = e.tags || {};
  if (t.natural !== 'water' || /river|canal|dock|basin|lock|moat|stream|wastewater|reservoir/.test(t.water || '') || /Dock|Creek|Basin|Harbour|Fountain|Gasholder/.test(t.name || '')) continue;
  const part = (role) => rings((e.members || []).filter((m) => m.geometry && (m.role === role || (role === 'outer' && !m.role))).map((m) => m.geometry)), shores = e.geometry ? [e.geometry.map(P)] : part('outer'), isles = e.geometry ? [] : part('inner');
  for (const ring of shores) {
    const area = Math.abs(G.ringArea(ring));
    if (area < 1800) continue;
    const wet = (x, z, far) => G.pointInRing(x, z, ring) && !isles.some((r) => G.pointInRing(x, z, r)) && [ring, ...isles].every((r) => r.every((p, k) => !k || seg(x, z, r[k - 1], p) > far)), cum = [0];
    for (let k = 1; k < ring.length; k++) cum.push(cum[k - 1] + hypot(ring[k][0] - ring[k - 1][0], ring[k][1] - ring[k - 1][1]));
    const groups = round(min(22, max(2, cum.at(-1) / 75)));
    for (let g = 0; g < groups; g++) {
      const rnd = (k) => G.rnd((e.id % 30011) + g, k, 977), d = ((g + rnd(1)) / groups) * cum.at(-1), k = max(1, cum.findIndex((v) => v >= d)), [a, b] = [ring[k - 1], ring[k]], l = hypot(b[0] - a[0], b[1] - a[1]) || 1, s = (d - cum[k - 1]) / l;
      const r = rnd(2), kind = t.name === "St. James's Park Lake" && g % 5 === 0 ? PELICAN : r < 0.24 ? SWAN : r < 0.42 ? GOOSE : r < 0.8 ? DUCK : COOT, n = [1, 3, 4, 2, 2][kind] + Math.floor(rnd(3) * [2.4, 5, 5, 3, 1.5][kind]), way = rnd(4) * 6.28;
      let mid = null; // from the shore into the water, on whichever side of it that is
      for (const side of [1, -1]) { const o = side * (5 + 7 * rnd(5)), p = [a[0] + (b[0] - a[0]) * s - ((b[1] - a[1]) / l) * o, a[1] + (b[1] - a[1]) * s + ((b[0] - a[0]) / l) * o]; if (wet(...p, 2)) { mid = p; break; } }
      if (mid) for (let q = 0; q < n; q++) { const u = rnd(10 + q) * 6.28, far = 0.9 + 2.6 * rnd(30 + q), x = mid[0] + Math.cos(u) * far, z = mid[1] + Math.sin(u) * far; if (wet(x, z, 0.8)) out.push([round(x * 10), round(z * 10), round((way + 1.3 * (rnd(50 + q) - 0.5)) * 100), kind]); }
    }
  }
}
function seg(x, z, a, b) { const dx = b[0] - a[0], dz = b[1] - a[1], t = min(1, max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return hypot(a[0] + dx * t - x, a[1] + dz * t - z); }
writeFileSync(inCity('birds-map.js'), `// Written by tools/cities/london-birds.mjs: x and z in tenths of a metre, which way it looks in hundredths, and what it is. The shores are those of OpenStreetMap (ODbL).\nexport const BIRDS = ${JSON.stringify(out).replaceAll('],[', '],\n[')};\n`.replaceAll('],\n[', '],['));
console.log(out.length, 'birds', [0, 1, 2, 3, 4].map((k) => out.filter((b) => b[3] === k).length).join(' '));
