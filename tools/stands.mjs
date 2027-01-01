// The taxi ranks of the city: for each real one (tools/cities/<id>-stands.mjs) the kerb near it where our streets have room for a queue of cabs, and a place for each of them.
//   [CITY_ID=thessaloniki] node --import tsx tools/stands.mjs        writes src/cities/<id>/stands-map.js and, for /admin, stands-names.js. Again after a change of the streets: src/game/stands.test.js says when
import { writeFileSync } from 'node:fs';
import { CITY } from '#here';
import { liftAt } from '../src/game/decks.js';
import { Nav } from '../src/game/nav.js';
import { closing } from '../src/game/shut.js';
import { SPOTS } from '../src/game/check.js';
import { CHUNK, toX, toZ, X0, Z0 } from './geo.mjs';
import { open, Town } from './halfup.mjs';
import { inCity, whole } from './whole.mjs';
import { half } from '../src/world/halfup.js';

const CAB = 6.4, KERB = 1.02; // metres from the middle of one cab to that of the next, and from the kerb
const MANY = [3, 4, 5]; // cabs, by how busy it is
const FAR = 95, FURTHER = 260; // metres from the real one, and for one that is in a yard of its own, like that of an airport
const APART = 130; // metres from one rank to the next
const LIGHTS = 9, CORNER = 7, POLICE = 45; // metres from a stop line, from a junction, from where drivers are tested
const PASS = 2.7; // metres that have to stay free beside a cab in a one-way street, and in one with two directions twice that
const KNOWN = 0.2, ALLEY = 2.3; // metres less than that will do in a street that is known to have a rank, and what is enough where only cabs come through: a car park, the drive of a station

const { graph, places, stops } = whole(), nav = new Nav().read(graph, places).serve(stops), town = new Town(), shuts = new Set(closing(nav).map((e) => e.i));
const police = SPOTS.map((_, n) => nav.checks.place(0, n, 0, 0)).filter(Boolean);
const LONG = 2.4, HALF = 0.95, LINE = 1.2, Q = 50; // metres: half of a cab with some air round it, how halfup.mjs notes a painted line, and stored units per metre
const lines = new Map();
/** What is painted across the road in a piece of the map: zebras and stop lines. Lines along the kerb are in nobody's way. */
function painted(i, j) {
  const k = `${i}_${j}`, f = town.files.get(k)?.[0];
  if (!lines.has(k)) {
    const M = f ? open(f).s.mark || [] : [], ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK;
    lines.set(k, Array.from({ length: M.length / 6 }, (_, q) => (M[q * 6 + 5] ? null : [0, 1, 2, 3].map((n) => (n % 2 ? oz : ox) + M[q * 6 + n] / Q))).filter(Boolean));
  }
  return lines.get(k);
}
/** Room for one cab, once the cars that are parked there are gone, and room for others to get past it. */
function room(x, z, dx, dz) {
  const u = (a, b) => (a - x) * dx + (b - z) * dz, v = (a, b) => (b - z) * dx - (a - x) * dz, pieces = new Set();
  for (const a of [-4, 4]) for (const b of [-4, 4]) pieces.add(`${Math.floor((x + a - X0) / CHUNK)}_${Math.floor((z + b - Z0) / CHUNK)}`);
  for (const k of pieces) {
    const [i, j] = k.split('_').map(Number), p = town.piece(i, j);
    if (!p) return false;
    for (const [a, b, r] of p.near.query(x - 4, z - 4, x + 4, z + 4)) if (r !== LINE && Math.abs(u(a, b)) < LONG + r && Math.abs(v(a, b)) < HALF + r) return false;
    for (const [a, b, c, d] of p.walls.query(x - 4, z - 4, x + 4, z + 4)) for (let t = 0; t <= 1; t += 0.1) if (Math.abs(u(a + (c - a) * t, b + (d - b) * t)) < LONG && Math.abs(v(a + (c - a) * t, b + (d - b) * t)) < HALF) return false;
    for (const [a, b, c, d] of painted(i, j)) if (Math.abs(u((a + c) / 2, (b + d) / 2)) < LONG + 1 && Math.abs(v((a + c) / 2, (b + d) / 2)) < 2.5 && Math.abs((c - a) * dx + (d - b) * dz) < 0.5 * Math.hypot(c - a, d - b)) return false;
  }
  return town.passed(nav, x, z, Math.atan2(dz, dx));
}

/** The places along the right-hand kerb of a street, the first in line first, as near to somewhere as they can be. */
function along(e, dir, x, z, many, far) {
  const A = nav.nodes[dir > 0 ? e.a : e.b], B = nav.nodes[dir > 0 ? e.b : e.a], stop = e.stop?.[dir];
  const from = (A.deg > 2 ? A.hw + CORNER : 3) + CAB / 2, to = Math.min(stop ? stop.s - LIGHTS : e.len, e.len - (B.deg > 2 ? B.hw + CORNER : 3)) - CAB / 2, halts = (nav.halts.get(dir > 0 ? e.i : -1 - e.i) || []).map((h) => h.s);
  const row = [];
  let best = null;
  for (let s = to; s >= from; s -= 1) {
    const [px, pz, dx, dz] = nav.at(e, s, dir), v = e.hw - KERB, cx = px - dz * v, cz = pz + dx * v, [, , ax, az] = nav.at(e, Math.min(e.len, s + 3), dir);
    const ok = ax * dx + az * dz > 0.965 && !(e.up && Math.abs(liftAt(e, dir > 0 ? s : e.len - s)) > 0.05) && !halts.some((h) => Math.abs(h - s) < 13) && !police.some((p) => p.e === e && p.dir === dir && Math.abs(p.s - s) < POLICE) && nav.offRoad(cx - dz * 1.9, cz + dx * 1.9) && room(cx, cz, dx, dz);
    row.push([s, ok, cx, cz, Math.atan2(dz, dx)]);
  }
  for (let k = 0; k < row.length; k++) {
    if (!row[k][1]) continue;
    const list = [];
    for (let q = k; q < row.length && list.length < many; q++) { if (!row[q][1]) break; if (!list.length || list.at(-1)[0] - row[q][0] >= CAB - 1e-6) list.push(row[q]); }
    if (list.length < 3) continue;
    const d = Math.min(...list.map((r) => Math.hypot(r[2] - x, r[3] - z)));
    if (d < far && (!best || d + (many - list.length) * 9 < best.d)) best = { d: d + (many - list.length) * 9, list };
  }
  return best;
}
/** street: [x, z] in the one street where the rank is, whatever its class, for one that would otherwise come to stand in another street nearby. */
export function place([lat, lon, busy, street], taken) {
  const x = toX(lon), z = toZ(lat), only = street && nav.nearest(...street, 12, (e) => e.main)?.e;
  if (street && !only) return null;
  for (const far of [FAR, FURTHER]) {
    let best = null;
    const streets = only ? new Set([only]) : new Set([...nav.hash.query(x - far, z - far, x + far, z + far)].map((o) => o.e));
    for (const e of [...streets].sort((a, b) => a.i - b.i)) for (const dir of e.one ? [1] : [1, -1]) {
      if (!only && (e.cls > 4 || (!e.name && far === FAR) || e.len < 3 * CAB + 6 || !e.sides[dir > 0 ? 0 : 1])) continue;
      const left = 2 * e.hw - 2 * KERB - (only && half(e.kerbleft) ? 0 : e.free[0] - 1 + e.hw); // tools/halfup.mjs, which has to run once more then, leaves nobody half up in the street of a rank
      if (left < (only && e.cls > 5 ? ALLEY : (e.one ? PASS : 2 * PASS - 0.8) - (only ? KNOWN : 0))) continue;
      const got = along(e, dir, x, z, MANY[busy], far);
      if (!got) continue;
      const cost = got.d + (shuts.has(e.i) ? 35 : 0) + (e.kerbside === 1.3 ? 20 : 0) + (e.cls === 0 ? 25 : 0) + (e.one && (e.lanes || 1) < 2 && !e.kerbside ? 15 : 0);
      if ((!best || cost < best.cost) && !taken.some((t) => Math.hypot(t.list[0][2] - got.list[0][2], t.list[0][3] - got.list[0][3]) < APART)) best = { cost, busy, e, dir, list: got.list, off: Math.min(...got.list.map((r) => Math.hypot(r[2] - x, r[3] - z))) };
    }
    if (best || nav.nearest(x, z, FAR, (e) => e.main && e.name && e.cls < 5)) return best;
  }
  return null;
}

if (process.argv[1] === import.meta.filename) {
  const { default: real } = await import(`./cities/${CITY.id}-stands.mjs`), out = [];
  for (const r of real) {
    const got = place(r, out), name = got && nav.names[got.e.name]?.[0];
    console.log(got ? `${name || '(no name)'}: ${got.list.length} cabs, ${Math.round(got.off)} m from the real one` : `nothing near ${r.join(', ')}`);
    if (got) out.push({ ...got, name: name || '' });
  }
  const dm = (v) => Math.round(v * 10) / 10, rows = out.map((o) => `  [${o.busy}, ${o.list.map((r) => `${dm(r[2])},${dm(r[3])},${Math.round(r[4] * 1000)}`).join(', ')}],`);
  writeFileSync(inCity('stands-map.js'), `// Written by tools/stands.mjs. Taxi ranks: how busy (0 to 2), and then for each cab, the first in line first, x, z and which way it looks in thousandths.\nexport const STANDS = [\n${rows.join('\n')}\n];\n`);
  // In the words of the panel: the street, and what is known best near it. The key of a rank moves with its place, so this has where it is instead
  const known = nav.places.famous.filter((f) => !/[a-z]/i.test(f[0])).map((f) => [f[0].split(',')[0], f[2] / 10, f[3] / 10]);
  const called = ({ name, list: [[, , x, z]] }) => { const [at, d] = known.map(([el, kx, kz]) => [el, Math.hypot(kx - x, kz - z)]).sort((a, b) => a[1] - b[1])[0]; return d >= 450 ? name : name ? `${name}, ${at}` : at[0].toUpperCase() + at.slice(1); }, quoted = (s) => (s.includes("'") ? JSON.stringify(s) : `'${s}'`);
  writeFileSync(inCity('stands-names.js'), `// Written by tools/stands.mjs, for /admin. The taxi ranks of stands-map.js: x, z and what to call each.\nexport const NAMES = [\n${out.map((o) => `  [${Math.round(o.list[0][2])}, ${Math.round(o.list[0][3])}, ${quoted(called(o))}],`).join('\n')}\n];\n`);
  console.log(`${out.length} of ${real.length} ranks`);
}

