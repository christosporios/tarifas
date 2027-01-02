// Where people walk in the parks of London, and which benches somebody may sit on: the footpaths of every park of some size, joined to long walks and cut where a road crosses them.
//   CITY_ID=london node tools/cities/london-walks.mjs      writes src/cities/london/walks-map.js for walks.js; after every build of the map, for the benches are those that stand in it
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { Nav } from '../../src/game/nav.js';
import * as G from '../geo.mjs';
import { open } from '../halfup.mjs';
import { inCity, whole } from '../whole.mjs';
import { rings } from './london-shores.mjs';

const { abs, atan2, hypot, max, min, round } = Math, LEAST = 25000, SHORT = 60, LONG = 900; // square metres of a park; metres of a walk
const BUSY = /^(Hyde Park|Kensington Gardens|St\.? James.?s Park|The Green Park|Green Park|The Regent.?s Park|Regent.?s Park|Greenwich Park|Primrose Hill|Victoria Park|Battersea Park|Clapham Common|Jubilee Gardens|Holland Park|Lincoln.?s Inn Fields)$/;
const { graph, places, stops } = whole(), nav = new Nav().read(graph, places).serve(stops), P = (p) => [G.toX(p.lon), G.toZ(p.lat)];
const all = JSON.parse(readFileSync('data/raw/london/tile_0_0.json', 'utf8')).elements, parks = new G.Hash(200);
for (const e of all) {
  const t = e.tags || {};
  if (!/^(park|garden|common)$/.test(t.leisure || '') || /private|no/.test(t.access || '')) continue;
  for (const ring of e.geometry ? [e.geometry.map(P)] : rings((e.members || []).filter((m) => m.geometry && m.role !== 'inner').map((m) => m.geometry))) {
    if (abs(G.ringArea(ring)) < LEAST) continue;
    const X = ring.map((p) => p[0]), Z = ring.map((p) => p[1]);
    parks.insert(min(...X), min(...Z), max(...X), max(...Z), { ring, busy: BUSY.test(t.name || '') });
  }
}
const parkAt = (x, z) => { let hit = null; for (const p of parks.query(x, z, x, z)) if (G.pointInRing(x, z, p.ring)) { if (p.busy) return p; hit = p; } return hit; };
const onRoad = (x, z) => { const h = nav.nearest(x, z, 14, (e) => e.cls < 7); return !!h && h.d < h.e.hw + 1.2; };

// ---- pieces of path that lie in a park and on no road
const legs = [];
for (const e of all) {
  const t = e.tags || {};
  if (e.type !== 'way' || !e.geometry || !/^(footway|path|pedestrian|cycleway)$/.test(t.highway || '') || t.area === 'yes' || t.footway === 'crossing' || t.footway === 'sidewalk' || /^(private|no)$/.test(t.access || '') || t.foot === 'no' || t.tunnel || t.bridge || t.indoor === 'yes') continue;
  let run = [], kind = 0;
  const end = () => { if (run.length > 1) legs.push({ pts: run, busy: kind, id: e.id }); run = []; };
  const line = e.geometry.map(P);
  for (let k = 0; k < line.length; k++) {
    const a = line[k], b = line[k - 1], n = b ? max(1, Math.ceil(hypot(a[0] - b[0], a[1] - b[1]) / 4)) : 1;
    for (let i = 1; i <= n; i++) {
      const q = b ? [b[0] + ((a[0] - b[0]) * i) / n, b[1] + ((a[1] - b[1]) * i) / n] : a, p = parkAt(...q);
      if (!p || onRoad(...q)) { end(); continue; }
      kind = +p.busy;
      if (i === n || !run.length) run.push(q);
      else run.last = q;
    }
  }
  end();
}
// ---- joined: from the end of each straight on into whatever turns least
const key = (p) => `${round(p[0] * 5)}_${round(p[1] * 5)}`, ends = new Map(), put = (l) => { for (const p of [l.pts[0], l.pts.at(-1)]) { const k = key(p); ends.has(k) ? ends.get(k).push(l) : ends.set(k, [l]); } };
legs.forEach(put);
const length = (pts) => pts.reduce((s, p, k) => (k ? s + hypot(p[0] - pts[k - 1][0], p[1] - pts[k - 1][1]) : 0), 0), used = new Set(), walks = [];
for (const l of legs.toSorted((a, b) => length(b.pts) - length(a.pts) || a.id - b.id)) {
  if (used.has(l)) continue;
  used.add(l);
  let pts = l.pts.slice();
  for (let turn = 0; turn < 2; turn++, pts.reverse()) while (length(pts) < LONG) {
    const a = pts.at(-2), b = pts.at(-1), h = atan2(b[1] - a[1], b[0] - a[0]);
    const next = (ends.get(key(b)) || []).filter((o) => !used.has(o) && o.busy === l.busy).map((o) => { const p = key(o.pts[0]) === key(b) ? o.pts : o.pts.toReversed(), d = abs(Math.atan2(Math.sin(atan2(p[1][1] - p[0][1], p[1][0] - p[0][0]) - h), Math.cos(atan2(p[1][1] - p[0][1], p[1][0] - p[0][0]) - h))); return { o, p, d }; }).sort((x, y) => x.d - y.d)[0];
    if (!next || next.d > 1.2) break;
    used.add(next.o), pts.push(...next.p.slice(1));
  }
  if (length(pts) < SHORT) continue;
  // no more corners than it takes to stay within a hand of it
  const thin = (q) => { if (q.length < 3) return q; const [a, b] = [q[0], q.at(-1)], L = hypot(b[0] - a[0], b[1] - a[1]) || 1e-6; let w = 0, at = 0; q.forEach((p, k) => { const d = L < 0.01 ? hypot(p[0] - a[0], p[1] - a[1]) : abs((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) / L; if (d > w) (w = d), (at = k); }); return w < 0.25 ? [a, b] : [...thin(q.slice(0, at + 1)), ...thin(q.slice(at)).slice(1)]; };
  walks.push([l.busy, ...thin(pts).flat().map((v) => round(v * 10))]);
}
// ---- the benches that stand in those parks
const seats = [], DIR = 'public/london/map/c/';
for (const f of readdirSync(DIR)) {
  const c = open(DIR + f), T = c.s.stuff || [], [i, j] = f.split(/[_.]/).map(Number), ox = G.X0 + i * G.CHUNK, oz = G.Z0 + j * G.CHUNK;
  for (let k = 0; k < T.length; k += 4) if (T[k + 3] === 5) { const x = ox + T[k] / 50, z = oz + T[k + 1] / 50; if (parkAt(x, z)) seats.push([round(x * 10), round(z * 10), round(T[k + 2] / 10)]); }
}
writeFileSync(inCity('walks-map.js'), `// Written by tools/cities/london-walks.mjs: walks through the parks of London, [1 in one that many visit, x, z, x, z …] in tenths of a metre; benches, [x, z, which way in hundredths]. The paths are those of OpenStreetMap (ODbL).\nexport const WALKS = ${JSON.stringify(walks)};\nexport const SEATS = ${JSON.stringify(seats)};\n`);
console.log('walks', walks.length, 'km', round(walks.reduce((s, w) => { let l = 0; for (let k = 3; k < w.length; k += 2) l += hypot(w[k] - w[k - 2], w[k + 1] - w[k - 1]); return s + l / 1e4; }, 0)), 'benches', seats.length);
