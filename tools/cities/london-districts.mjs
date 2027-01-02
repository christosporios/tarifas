// The postal district and the borough of every square of the map, for the plates at the corners (src/cities/london/ground.js): what most addresses there say, and where there is none, the nearest one.
//   CITY_ID=london node tools/cities/london-districts.mjs [what Overpass says of the boroughs, kept in this file]      after tools/planet/raw.mjs
import fs from 'node:fs';
import * as G from '../geo.mjs';
import { CITY } from '#here';

const { x0, z0, nx, nz } = G.WHOLE, x1 = x0 + (nx - 1) * G.CELL, z1 = z0 + (nz - 1) * G.CELL, NI = G.NCX, NJ = G.NCZ, KEPT = process.argv[2] || '/tmp/london-boroughs.json';
const box = [G.toLat(z1), Math.min(G.toLon(x0), G.toLon(x1)), G.toLat(z0), Math.max(G.toLon(x0), G.toLon(x1))].map((v) => v.toFixed(5)).join();
for (let t = 0; !fs.existsSync(KEPT); t++) {
  const res = await fetch(['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter'][t % 2], { method: 'POST', headers: { 'User-Agent': 'map-fetch/1.0', 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'data=' + encodeURIComponent(`[out:json][timeout:120];relation["boundary"="administrative"]["admin_level"="8"](${box});out geom;`), signal: AbortSignal.timeout(120000) }).catch((e) => ({ status: e.message }));
  const text = res.ok && (await res.text());
  if (text && JSON.parse(text).elements.length) fs.writeFileSync(KEPT, text);
  else if (t > 40) throw new Error(`no boroughs: ${res.status}`);
  else await new Promise((r) => setTimeout(r, 5000));
}
const P = (p) => [G.toX(p.lon), G.toZ(p.lat)], boroughs = JSON.parse(fs.readFileSync(KEPT)).elements.map((e) => ({ name: e.tags.name.replace(/^(London Borough of|Royal Borough of) /, ''), lines: e.members.filter((m) => m.type === 'way' && m.geometry).map((m) => m.geometry.map(P)) }));
/** A point is in there if a line from it to the west crosses the border an odd number of times: for that its pieces need not be in order. */
const within = (x, z, lines) => lines.reduce((n, l) => n + l.reduce((m, p, k) => m + (k && l[k - 1][1] > z !== p[1] > z && l[k - 1][0] + ((p[0] - l[k - 1][0]) * (z - l[k - 1][1])) / (p[1] - l[k - 1][1]) > x ? 1 : 0), 0), 0) % 2 === 1;
const votes = new Map();
for (const e of JSON.parse(fs.readFileSync(`data/raw/${CITY.files}tile_0_0.json`)).elements) {
  const code = (e.tags?.['addr:postcode'] || e.tags?.postal_code || '').toUpperCase().match(/^([A-Z]{1,2}\d{1,2})[A-Z]?\b/)?.[1], p = code && (e.type === 'node' ? e : e.geometry?.[0]);
  if (!p) continue;
  const [x, z] = P(p), k = Math.floor((x - G.X0) / G.CHUNK) + '_' + Math.floor((z - G.Z0) / G.CHUNK), v = votes.get(k) || new Map();
  votes.set(k, v.set(code, (v.get(code) || 0) + 1));
}
const known = [...votes].map(([k, v]) => [...k.split('_').map(Number), [...v].sort((a, b) => b[1] - a[1])[0][0]]), codes = [], names = [], rows = [];
const index = (list, v) => { let k = list.indexOf(v); if (k < 0) k = list.push(v) - 1; return String.fromCharCode(48 + k + (k > 9 ? 7 : 0) + (k > 35 ? 6 : 0)); };
for (let j = 0; j < NJ; j++) {
  let a = '', b = '';
  for (let i = 0; i < NI; i++) {
    const near = known.reduce((best, q) => { const d = (q[0] - i) ** 2 + (q[1] - j) ** 2; return d < best[0] ? [d, q[2]] : best; }, [1e9, '']), x = G.X0 + (i + 0.5) * G.CHUNK, z = G.Z0 + (j + 0.5) * G.CHUNK;
    a += index(codes, near[1]), b += index(names, boroughs.find((o) => within(x, z, o.lines))?.name || 'City of London');
  }
  rows.push([a, b]);
}
fs.writeFileSync('src/cities/london/districts.js', `// Written by tools/cities/london-districts.mjs: the postal district and the borough of every square of 250 m, a letter each. Map data © OpenStreetMap contributors, ODbL.
export const CODES = ${JSON.stringify(codes)}, BOROUGHS = ${JSON.stringify(names)};
const WHERE = \`${rows.map((r) => r[0]).join('\n')}\`.split('\\n'), WHOSE = \`${rows.map((r) => r[1]).join('\n')}\`.split('\\n');
const number = (c) => { const v = c.charCodeAt(0) - 48; return v - (v > 42 ? 13 : v > 9 ? 7 : 0); };
/** What the plate of a street at x, z says under its name: [W2, CITY OF WESTMINSTER]. */
export function district(x, z) {
  const i = Math.min(${NI - 1}, Math.max(0, Math.floor((x - ${G.X0}) / ${G.CHUNK}))), j = Math.min(${NJ - 1}, Math.max(0, Math.floor((z - ${G.Z0}) / ${G.CHUNK})));
  return [CODES[number(WHERE[j][i])], BOROUGHS[number(WHOSE[j][i])]];
}
`);
console.log(codes.length, 'districts:', codes.join(' '), '|', names.join(', '));
