// The real bus routes of London (OpenStreetMap, data/raw/london/bus-routes.json), laid onto the streets of the game: which lines run along each street, and which way.
//   CITY_ID=london node tools/cities/london-buses.mjs      writes public/london/map/buses.json and src/cities/london/lines.js. Again after a change of the streets, and before tools/pieces.mjs
// buses.json: { at: [[street, back, line, line ...]] }, a line by its place in lines.js. back 1: against the way the street is drawn.
import { readFileSync, writeFileSync } from 'node:fs';
import { Nav } from '../../src/game/nav.js';
import { toX, toZ } from '../geo.mjs';
import { inPublic, whole } from '../whole.mjs';

const NEAR = 13, STEP = 9, MOST = 490, SHORT = 1200; // metres from the real street to ours, and between two places looked at; as many as there are looks for (src/game/lines.js); metres in the game below which a line is not worth it
const RAW = (f) => JSON.parse(readFileSync(new URL(`../../data/raw/london/${f}`, import.meta.url))).elements;
const { graph, places } = whole(), nav = new Nav().read(graph, places);
const routes = RAW('bus-routes.json').filter((r) => r.tags.network === 'London Buses' && /^[A-Z]{0,2}\d{1,3}[A-Z]?$/.test(r.tags.ref || '') && !/^6\d\d$/.test(r.tags.ref)); // those with a 6 and two more are for schools
const wanted = new Set(routes.flatMap((r) => r.members.filter((m) => m.type === 'way').map((m) => m.ref)));
const ways = new Map(RAW('tile_0_0.json').filter((e) => e.type === 'way' && wanted.has(e.id) && e.geometry).map((e) => [e.id, e]));

/** The ways of a route in the order in which a bus drives along them, each as [points, way], turned round where it goes along it backwards. */
function along(r) {
  const list = r.members.filter((m) => m.type === 'way' && !/platform|stop/.test(m.role)).map((m) => ways.get(m.ref)), out = [], same = (a, b) => a && b && Math.hypot(a[0] - b[0], a[1] - b[1]) < 2;
  const points = (w) => w.geometry.map((p) => [toX(p.lon), toZ(p.lat)]), touches = (p, w) => w && points(w).some((q) => same(p, q));
  for (const [k, w] of list.entries()) {
    if (!w) continue;
    const pts = points(w), one = w.tags.oneway === 'yes' || w.tags.junction === 'roundabout', last = list[k - 1] && out.at(-1)?.at(-1);
    const back = one ? false : last && (same(last, pts[0]) || same(last, pts.at(-1))) ? same(last, pts.at(-1)) : touches(pts[0], list[k + 1]) && !touches(pts.at(-1), list[k + 1]);
    out.push(back ? pts.reverse() : pts);
  }
  return out;
}
const key = (e, dir) => (dir > 0 ? e.i : -1 - e.i), found = [];
for (const r of routes) {
  const on = new Map(); // street and direction, and for how many metres
  for (const pts of along(r)) for (let i = 1; i < pts.length; i++) {
    const [ax, az] = pts[i - 1], dx = pts[i][0] - ax, dz = pts[i][1] - az, l = Math.hypot(dx, dz), n = Math.ceil(l / STEP);
    for (let k = 0; k < n; k++) {
      const x = ax + (dx * (k + 0.5)) / n, z = az + (dz * (k + 0.5)) / n;
      let best = null;
      for (const e of new Set([...nav.hash.query(x - NEAR, z - NEAR, x + NEAR, z + NEAR)].map((o) => o.e))) {
        if (!e.main || e.cls > 5) continue;
        const h = nav.nearest(x, z, NEAR, (q) => q === e);
        if (!h) continue;
        const [, , u, v] = nav.at(e, h.s, 1), dot = (u * dx + v * dz) / l, dir = dot > 0 ? 1 : -1;
        if (Math.abs(dot) < 0.8 || (e.one && dir < 0 && !(e.bus & 2))) continue;
        const cost = h.d + (1 - Math.abs(dot)) * 12;
        if (!best || cost < best.cost) best = { cost, k: key(e, dir) };
      }
      if (best) on.set(best.k, (on.get(best.k) || 0) + l / n);
    }
  }
  const good = [...on].filter(([k, m]) => m > Math.min(14, nav.edges[k < 0 ? -1 - k : k].len * 0.45)), metres = good.reduce((s, [, m]) => s + m, 0);
  if (metres > SHORT) found.push({ ref: r.tags.ref, to: front(r.tags), on: good.map(([k]) => k), metres });
}
/** What stands on the front of a bus: short, and without the word station. */
function front({ to = '', name = '' }) {
  const t = (to || name.split('→')[1] || '').split(/[,;(/]/)[0].replace(/\b(Bus|Underground|DLR|Railway|Rail|Overground) (Station|Garage)\b/gi, '').replace(/\b(Bus )?(Station|Garage|Stn)\b/gi, '').replace(/\bStreet\b/, 'St').replace(/\bRoad\b/, 'Rd').replace(/\s+/g, ' ').trim();
  return t.length > 22 ? t.slice(0, 22).replace(/\s\S*$/, '') : t;
}
const byLine = new Map();
for (const f of found) { const k = `${f.ref} ${f.to}`, had = byLine.get(k); had ? (had.on.push(...f.on), (had.metres += f.metres)) : byLine.set(k, f); }
const lines = [...byLine].sort((a, b) => b[1].metres - a[1].metres).slice(0, MOST).sort((a, b) => a[0].localeCompare(b[0], 'en', { numeric: true })), at = new Map();
lines.forEach(([, f], n) => { for (const k of new Set(f.on)) (at.get(k) ?? at.set(k, []).get(k)).push(n); });
const list = [...at].sort((a, b) => a[0] - b[0]).map(([k, l]) => [k < 0 ? -1 - k : k, k < 0 ? 1 : 0, ...l]);
writeFileSync(inPublic('map/buses.json'), JSON.stringify({ at: list }));
writeFileSync(new URL('../../src/cities/london/lines.js', import.meta.url), `// The bus routes of London that run through the game, as on the front: number and where it goes. Made by tools/cities/london-buses.mjs from OpenStreetMap.\nexport const LINES = ${JSON.stringify(lines.map(([k]) => k)).replaceAll("'", '’').replaceAll('"', "'").replaceAll("','", "', '")};\n`);
console.log('routes', routes.length, 'ways', ways.size, 'of', wanted.size, 'lines', lines.length, 'of', byLine.size, 'on', list.length, 'streets and ways, metres of the longest', Math.round(Math.max(...lines.map(([, f]) => f.metres))));
