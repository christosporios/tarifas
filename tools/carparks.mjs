// The car parks of a campus: their outlines from an Overpass answer (ways with amenity=parking and the relation of the campus, `out geom`: a lot outside of it is left alone) and where a car stands in them, to src/cities/athens/carparks-map.js.
//   usage: node tools/carparks.mjs FILE.json 3720800        seconds. Again when the streets there change: the bays lie along them
import fs from 'node:fs';
import * as G from './geo.mjs';
import { inPublic } from './whole.mjs';
import { inside } from '../src/cities/athens/carparks.js';

const [file, id] = process.argv.slice(2), hyp = Math.hypot;
const LEAST = 300, LONG = 4.7, WIDE = 2.5, OFF = 0.35; // square metres of a lot; a bay, and how far it keeps from the lane
const graph = JSON.parse(fs.readFileSync(inPublic('map/graph.json'), 'utf8'));
const area = (r) => Math.abs(r.reduce((s, [x, z], i) => { const [X, Z] = r[(i + 1) % r.length]; return s + x * Z - X * z; }, 0)) / 2;

const { elements } = JSON.parse(fs.readFileSync(file, 'utf8')), world = (l) => l.map((p) => [G.toX(p.lon), G.toZ(p.lat)]);
const rim = elements.find((e) => e.id === +id).members.filter((m) => m.role === 'outer').flatMap((m) => world(m.geometry).map((p, k, l) => [p, l[k + 1]]).slice(0, -1));
const ours = (x, z) => rim.filter(([[ax, az], [bx, bz]]) => az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax).length % 2 === 1;
const middle = (r) => [0, 1].map((k) => r.reduce((s, p) => s + p[k], 0) / r.length);
const lots = elements.filter((e) => e.type === 'way' && e.tags?.amenity === 'parking' && !e.tags.building && !/multi|underground/.test(e.tags.parking || '') && e.tags.motorcar !== 'no')
  .map((e) => world(e.geometry).slice(0, -1)).filter((r) => area(r) > LEAST && ours(...middle(r)));
const near = (x, z) => rim.some(([[ax, az]]) => hyp(ax - x, az - z) < 900);
const lanes = graph.edges.map((e) => ({ hw: e[5] / 10, p: e[9].reduce((l, v, k, a) => (k % 2 ? l : [...l, [v / 10, a[k + 1] / 10]]), []) })).filter(({ p }) => near(...p[0]));
const parts = lanes.flatMap(({ hw, p }) => p.slice(1).map((b, k) => ({ a: p[k], b, hw })));
const off = (x, z) => Math.min(...parts.map(({ a, b, hw }) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return hyp(x - a[0] - dx * t, z - a[1] - dz * t) - hw; }));

const BAYS = [];
for (const lot of lots) for (const { a, b, hw } of parts) {
  const l = hyp(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  for (const s of [-1, 1]) for (let t = WIDE / 2; t < l; t += WIDE) {
    const n = [-d[1] * s, d[0] * s], at = (u, o) => [a[0] + d[0] * (t + u) + n[0] * (hw + OFF + o), a[1] + d[1] * (t + u) + n[1] * (hw + OFF + o)], [x, z] = at(0, LONG / 2);
    const rim = [at(-1.2, 0), at(1.2, 0), at(-1.2, LONG), at(1.2, LONG), [x, z]];
    if (rim.every((p) => inside(lot, ...p) && off(...p) > 0.2) && BAYS.every(([X, Z]) => hyp(X - x, Z - z) > WIDE - 0.1 && (hyp(X - x, Z - z) > LONG || Math.abs((X - x) * n[0] + (Z - z) * n[1]) < 0.4))) BAYS.push([x, z, Math.atan2(n[1], n[0])]);
  }
}
const r1 = (v) => Math.round(v * 10) / 10;
fs.writeFileSync(new URL('../src/cities/athens/carparks-map.js', import.meta.url), `// Written by tools/carparks.mjs from OpenStreetMap: outlines x, z, x, z…, and bays: the middle, and which way one drives in.
export const LOTS = [
${lots.map((r) => `  [${r.flat().map(r1)}],`).join('\n')}
];
export const BAYS = [
${Array.from({ length: Math.ceil(BAYS.length / 10) }, (_, k) => `  ${BAYS.slice(k * 10, k * 10 + 10).map(([x, z, h]) => `${r1(x)}, ${r1(z)}, ${Math.round(h * 100) / 100},`).join(' ')}`).join('\n')}
];
`);
console.log(lots.length, 'car parks', BAYS.length, 'bays');
