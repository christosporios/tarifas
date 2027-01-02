// The large roads of London: the white lines along their edges, the limits and cameras beside them, and the green boards where a road turns off, with what the map says it leads to
// (`destination`). Written into src/, because the pieces of the map stay as they are:  CITY_ID=london node tools/london-trunks.mjs
import fs from 'node:fs';
import { liftAt, onStreet } from '../src/game/decks.js';
import { swift } from '../src/cities/london/swift.js';
import { everything } from './dividers.mjs';
import { CHUNK, X0, Z0, toX, toZ } from './geo.mjs';

const nav = everything(), name = (e) => nav.names[e.name]?.[0] || '', { round, hypot, atan2, abs, max, min, floor } = Math;
const IN = 0.32, STEP = 3, OFF = 0.06, LONG = 40, LEVEL = 2, SHORT = 6; // metres: from the kerb to the line, between two looks, how far a straight piece may be off, how long it is at most, another street that far above or below does not count, and no line is shorter
const lines = {}, motor = nav.edges.filter((e) => e.cls <= 1 && swift(name(e), e));
/** Is this place on the asphalt of another street at the same height? Then no line runs there. */
const taken = (e, x, z, up) => [...nav.hash.query(x - 14, z - 14, x + 14, z + 14)].some(({ e: o }) => { if (o === e || o.cls > 5) return false; const [d, s] = onStreet(o, x, z); return d < o.hw + 0.1 && abs(liftAt(o, s) - up) < LEVEL && s > 0.01 && s < o.len - 0.01; });
let metres = 0;
for (const e of motor) for (const side of [1, -1]) {
  const n = max(1, round(e.len / STEP)), at = (k) => { const s = (e.len * k) / n, [x, z, u, v] = nav.at(e, s), o = (e.hw - IN) * side; return [x - v * o, z + u * o, liftAt(e, s)]; };
  let run = [];
  const put = (a, b) => {
    const i = floor(((a[0] + b[0]) / 2 - X0) / CHUNK), j = floor(((a[1] + b[1]) / 2 - Z0) / CHUNK), l = hypot(b[0] - a[0], b[1] - a[1]);
    metres += l, (lines[`${i}_${j}`] ??= []).push(...[a, b].flatMap(([x, z]) => [round((x - X0 - i * CHUNK) * 50), round((z - Z0 - j * CHUNK) * 50)]), round(a[2] * 100), round(b[2] * 100));
  };
  const finish = () => {
    for (let k = 0; k < run.length - 1 && hypot(run.at(-1)[0] - run[0][0], run.at(-1)[1] - run[0][1]) > SHORT;) {
      let m = k + 1;
      const fits = (to) => { const [a, b] = [run[k], run[to]], l = hypot(b[0] - a[0], b[1] - a[1]); return l <= LONG && run.slice(k + 1, to).every((p, q) => abs((p[0] - a[0]) * (b[1] - a[1]) - (p[1] - a[1]) * (b[0] - a[0])) / l < OFF && abs(p[2] - a[2] - ((b[2] - a[2]) * (q + 1)) / (to - k)) < 0.03); };
      while (m + 1 < run.length && fits(m + 1)) m++;
      put(run[k], run[m]), (k = m);
    }
    run = [];
  };
  for (let k = 0; k <= n; k++) { const p = at(k); taken(e, ...p) ? finish() : run.push(p); }
  finish();
}

// What stands at the kerb: [x, z (dm), which way one drives, and what]. The kerb of who drives on the left is to the right in these numbers (src/side.js)
const spot = (e, s, out = 0.9) => { const [x, z, u, v] = nav.at(e, s), o = e.hw + out; return { x: x - v * o, z: z + u * o, a: round(atan2(v, u) * 1000) }; };
const clear = (x, z, r) => ![...nav.hash.query(x - 14, z - 14, x + 14, z + 14)].some(({ e }) => e.cls < 6 && abs(onStreet(e, x, z)[0]) < e.hw + r);
const flat = (e, s) => abs(liftAt(e, s)) < 0.15, near = (list, x, z, r) => list.some((q) => hypot(q.x - x, q.z - z) < r);

// the boards
const els = new Map(), told = new Map(); // told: the limit at each place of the map's own lines, by squares of 20 m
for (const f of fs.readdirSync(new URL('../data/raw/london/', import.meta.url)).filter((f) => /^tile_.*json$/.test(f))) for (const e of JSON.parse(fs.readFileSync(new URL(`../data/raw/london/${f}`, import.meta.url))).elements) {
  if (e.type !== 'way' || !/^(trunk|primary)(_link)?$/.test(e.tags?.highway)) continue;
  if (e.tags.destination) els.set(e.id, e);
  if (+e.tags.maxspeed) for (const p of e.geometry) { const x = toX(p.lon), z = toZ(p.lat), k = `${floor(x / 20)} ${floor(z / 20)}`; told.has(k) || told.set(k, []), told.get(k).push([x, z, +e.tags.maxspeed]); }
}
const limit = (x, z) => { let d = 25, v = 0; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) for (const [a, b, w] of told.get(`${floor(x / 20) + i} ${floor(z / 20) + j}`) || []) if (hypot(a - x, b - z) < d) (d = hypot(a - x, b - z)), (v = w); return v; };
const SAY = { 'C London': 'Central London', 'C.London': 'Central London', 'London (Central)': 'Central London', "H'smith;E.Court": 'Hammersmith;Earls Court', ExCel: 'ExCeL', ExceL: 'ExCeL', 'Ring road (South)': 'Ring Road South' };
const boards = [];
for (const { tags, geometry: g } of els.values()) {
  const [x0, z0] = [toX(g[0].lon), toZ(g[0].lat)], [x1, z1] = [toX(g[1].lon), toZ(g[1].lat)], l = hypot(x1 - x0, z1 - z0) || 1;
  const hit = nav.nearest(x0 + ((x1 - x0) / l) * min(4, l), z0 + ((z1 - z0) / l) * min(4, l), 8, (e) => { const [, , u, v] = nav.at(e, onStreet(e, x0, z0)[1]); return e.cls <= 2 && u * (x1 - x0) + v * (z1 - z0) > 0.7 * l; });
  if (!hit) continue;
  const to = (SAY[tags.destination] || tags.destination).split(/[;|]/).map((t) => SAY[t] || t).map((t) => t.replace(/^\((.*)\)$/, '$1').replace(/ *\(.*$/, '').trim()).filter((t) => t.length > 2 && t.length < 24 && !/Tunnel$|^Lidl|Market|Station|Sanctuary|^A\d/.test(t) || /Blackwall Tunnel/.test(t));
  const road = (tags['destination:ref'] || tags.destination).match(/\bA\d+/)?.[0], say = [...new Set(to)].slice(0, 2);
  if (!say.length) continue;
  if (road) say[0] = `${road} ${say[0]}`;
  for (const s of [3, 8, 14, 20, 28]) {
    if (s > hit.e.len - 2 || !flat(hit.e, s)) continue;
    const p = spot(hit.e, s, 1.5);
    if (!clear(p.x, p.z, 1.2) || near(boards, p.x, p.z, 70)) continue;
    boards.push({ ...p, say: say.map((t, k) => [k ? '-' : tags.highway.endsWith('_link') ? 'l' : 'a', t, t]) });
    break;
  }
}
// the limits, and a camera now and then: along every large road, for each direction
const limits = [], cameras = [], LARGE = /^(Talgarth Road|West Cromwell Road|Cromwell Road|Great West Road|Hendon Way|Finchley Road|Upper Thames Street|Marylebone Road|Euston Road|Old Kent Road|New Kent Road|New Cross Road|Mile End Road|Bow Road|East India Dock Road|Commercial Road|Holloway Road|Seven Sisters Road|Victoria Embankment|Nine Elms Lane|Park Lane)$/;
for (const e of nav.edges.filter((e) => e.cls <= 1 && (LARGE.test(name(e)) || motor.includes(e))).sort((a, b) => b.len - a.len)) for (const dir of e.one ? [1] : [1, -1]) {
  const s = e.len / 2, o = spot(e, s, 0.7), p = dir > 0 ? o : (() => { const [x, z, u, v] = nav.at(e, s), w = e.hw + 0.7; return { x: x + v * w, z: z - u * w, a: round(atan2(-v, -u) * 1000) }; })();
  if (!flat(e, s) || e.len < 24 || !clear(p.x, p.z, 0.4) || near(boards, p.x, p.z, 12)) continue;
  const v = limit(p.x, p.z);
  if (v && !near(limits, p.x, p.z, 420)) limits.push({ ...p, v });
  else if (!near(cameras, p.x, p.z, 1500) && !near(limits, p.x, p.z, 40)) cameras.push(p);
}
const dm = (p) => [round(p.x * 10), round(p.z * 10), p.a];
fs.writeFileSync(new URL('../src/cities/london/trunks-map.js', import.meta.url), `// Written by tools/london-trunks.mjs. The boards: © OpenStreetMap contributors.
/** The lines at the edges, by piece of the map: from x, z to x, z in 2 cm, and how high in cm at either end. */
export const EDGES = ${JSON.stringify(Object.fromEntries(Object.entries(lines).sort(([a], [b]) => (a < b ? -1 : 1))))};
/** x, z in dm, which way one drives there, and the limit in km/h. */
export const LIMITS = ${JSON.stringify(limits.map((p) => [...dm(p), p.v]))};
export const CAMERAS = ${JSON.stringify(cameras.map(dm))};
export const BOARDS = ${JSON.stringify(boards.map((p) => [...dm(p), p.say]))};
`);
console.log(motor.length, 'streets,', round(metres), 'm of lines;', boards.length, 'boards;', limits.length, 'limits;', cameras.length, 'cameras');
