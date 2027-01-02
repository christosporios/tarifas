// The Kifisos between Ιερά Οδός and Ρέντης, and what lies beside it: a corner that neither sheet of the map had, so the avenue ended twice in the middle of nowhere.
// It is no third sheet. Its pieces, its ground and its houses far away go into public/map/, where everybody has them without the southern suburbs, and its streets come after all others in
// public/south/, so that every street, junction, name and group of lights that was there keeps its number.
//   node tools/fetch-osm.mjs west          what OpenStreetMap has there, and tools/fetch-dem.mjs for the ground
//   node tools/build-map.mjs --west        makes the part by itself, in data/west/
//   node tools/west.mjs                    puts it into the two sheets. Once: whoever wants to do it again takes back public/map and public/south first
// Then what README.md says for any change of streets and houses. A new --south needs this after it.
import fs from 'node:fs';
import path from 'node:path';
import * as G from './geo.mjs';
import * as S from './south.mjs';
import { ease, GRADE, STEP } from './bridges.mjs';
import { inPublic, sheet as read, whole } from './whole.mjs';

export const OUT = 'data/west';
/** What one build looks at: more than it makes, so that the streets and the ground know what comes next. */
export const WHOLE = G.sheet([-7, 19, 9, 12]);
/** No sea near: its coast is a rock far away. */
export const INLAND = { ring: [[9e4, 9e4], [9.1e4, 9e4], [9e4, 9.1e4]], islands: [], piers: [], marinas: [], beaches: [] };

const { i0, j0, nj } = G.WEST || {}; // build-map.mjs loads this for every city, and only Athens has a west
/** The first new piece of every row, from north to south: at least 300 m to each side of the avenue. */
const ROWS = [-1, -2, -2, -3, -3, -4, -4, -5, -5, -5];
/** Where the first download ended the centre has streets and houses in half of a piece only (see south.mjs): these are made again. */
const HALF = (i, j) => (i === 0 && j >= j0 && j < j0 + nj) || (i === 1 && j === j0);
export const ours = (i, j) => (i < 0 && j >= j0 && j < j0 + nj && i >= ROWS[j - j0]) || HALF(i, j);
export const { chunkOf } = S;
export const isOurs = (x, z) => ours(...chunkOf(x, z));
export const drawn = (x, z) => isOurs(x, z) || S.drawn(x, z);
/** Is that a place that the map had before. */
const known = (x, z) => S.known(x, z) || S.isOurs(x, z);

let had;
/** The map as it is without this part. */
export function base() {
  had ??= whole();
  if (fs.statSync(inPublic('map/height.bin')).size > G.CENTRE.nx * G.CENTRE.nz * 2) throw new Error('that part is in the map already: take back public/map and public/south first');
  return had;
}

// ---------------------------------------------------------------- the ground
const inside = (x, z) => x > G.WEST.x0 - 1 && x < G.CENTRE.x0 && z > G.WEST.z0 && z < G.SOUTH.z0;
/** Which points of the grid nobody may move: all but those of this part. */
export const ofCentre = ({ x0, z0, nx }) => (k) => !inside(x0 + (k % nx) * G.CELL, z0 + Math.floor(k / nx) * G.CELL);
/** Its ground runs into that of the two sheets, and in the north into what lies there beside the centre. Changes `h`. */
export function meet(h, { x0, z0, nx, nz }, centre) {
  const C = G.makeHeight(Array.from(centre.subarray(0, G.CENTRE.nx * G.CENTRE.nz), (v) => v / 10)), file = fs.readFileSync(inPublic('south/height.bin')), was = h.slice(), REACH = 350;
  const suburbs = G.makeHeight(Array.from(new Int16Array(file.buffer.slice(file.byteOffset, file.byteOffset + file.length)), (v) => v / 10), G.SOUTH);
  const there = (x, z) => (z >= G.SOUTH.z0 && x < G.CENTRE.x0 ? suburbs : C)(x, z), source = (x, z) => was[Math.round((z - z0) / G.CELL) * nx + Math.round((x - x0) / G.CELL)];
  for (let j = 0; j < nz; j++)
    for (let i = 0; i < nx; i++) {
      const k = j * nx + i, x = x0 + i * G.CELL, z = z0 + j * G.CELL;
      if (!inside(x, z)) { h[k] = there(x, z); continue; }
      let sum = 0, all = 0, most = 0;
      for (const [u, v] of [[G.CENTRE.x0, z], [x, G.WEST.z0], [x, G.SOUTH.z0]]) {
        const far = Math.hypot(u - x, v - z), t = Math.max(0, 1 - far / REACH), w = t * t * (3 - 2 * t);
        (sum += (w / far) * (there(u, v) - source(u, v))), (all += w / far), (most = Math.max(most, w));
      }
      h[k] = Math.round((was[k] + (all && (sum / all) * most)) * 10) / 10;
    }
}
/** What this part adds, out of a grid over all of it. */
export function part(v, { x0, z0, nx }) {
  const { nx: w, nz: d } = G.WEST, a = (G.WEST.x0 - x0) / G.CELL, b = (G.WEST.z0 - z0) / G.CELL, out = new v.constructor(w * d);
  for (let j = 0; j < d; j++) out.set(v.subarray((b + j) * nx + a, (b + j) * nx + a + w), j * w);
  return out;
}

// ---------------------------------------------------------------- the streets
const dm = (v) => Math.round(v * 10), SAME = 3, NEAR = 4.5; // metres: a junction, and a street, that lies no further from one on the map is that one. The map has moved its own since it was made
const length = (pts) => pts.reduce((l, p, k) => (k ? l + Math.hypot(p[0] - pts[k - 1][0], p[1] - pts[k - 1][1]) : 0), 0);
/** Where a line is nearest to a place: { d: how far, s: metres along it, k, x, z, dx, dz }. */
function onto(pts, x, z) {
  let best = { d: Infinity }, s = 0;
  for (let k = 1; k < pts.length; k++) {
    const [ax, az] = pts[k - 1], dx = pts[k][0] - ax, dz = pts[k][1] - az, l = Math.hypot(dx, dz) || 1e-9, t = Math.min(l, Math.max(0, ((x - ax) * dx + (z - az) * dz) / l)), u = ax + (dx / l) * t, w = az + (dz / l) * t, d = Math.hypot(u - x, w - z);
    if (d < best.d) best = { d, s: s + t, k, x: u, z: w, dx: dx / l, dz: dz / l };
    s += l;
  }
  return best;
}
function* walk(pts, step) {
  for (let k = 1; k < pts.length; k++) {
    const [ax, az] = pts[k - 1], dx = pts[k][0] - ax, dz = pts[k][1] - az, l = Math.hypot(dx, dz), n = Math.max(1, Math.ceil(l / step));
    for (let i = 0; i < n; i++) yield [ax + (dx * (i + 0.5)) / n, az + (dz * (i + 0.5)) / n, dx / (l || 1), dz / (l || 1)];
  }
}
/** Where people walk along a street (see `sides` in build-map.mjs), for the piece of it from a to b metres. */
const clip = (sides, a, b) => {
  if (!sides) return 0;
  const out = [0, 4].flatMap((k) => { const [from, to, near, far] = sides.slice(k, k + 4), f = Math.max(from, dm(a)) - dm(a), t = Math.min(to, dm(b)) - dm(a); return to && t - f >= 30 ? [f, t, near, far] : [0, 0, 0, 0]; });
  return out[1] || out[5] ? out : 0;
};
/** So wide are the cars at its right-hand kerb, of what graph.json says of the cars on both sides (halfup.mjs). */
const kerbside = (park = 0) => (park % 100) / 10;

/** The streets of both sheets with those of this part after them. `edges` and `nodes` as in build-map.mjs. */
export const joiner = ({ WHOLE, known, isOurs }) => function join({ base, names, nodes, edges, log }) {
  const lifts = new Map(base.lifts), count = { there: 0, older: 0, cut: 0, added: 0 };
  const old = base.edges.map((row, i) => {
    const [a, b, cls, name, one, hw, speed, main, lanes, flat, walk, park, sides, own = 0] = row, pts = Array.from({ length: flat.length / 2 }, (_, k) => [flat[k * 2] / 10, flat[k * 2 + 1] / 10]);
    return { i, a, b, pts, cls, name, one, hw: hw / 10, speed, main, lanes, walk: walk / 10, park: kerbside(park), keeps: sides, bus: own & 3, wire: own >> 2, priv: !main, wasMain: main, tags: {}, gap: (hw + walk) / 10, len: length(pts), row, ...(lifts.has(i) && { up: lifts.get(i).map((v) => v / 100) }) };
  });
  const all = base.nodes.map(([x, z, cl, axis]) => ({ x: x / 10, z: z / 10, e: [], ...(cl && { sig: 1, cl, axis }) })), out = [...old];
  // which of our junctions the map has already
  const box = [WHOLE.x0 - 300, WHOLE.z0 - 300, WHOLE.x0 + (WHOLE.nx - 1) * G.CELL + 300, WHOLE.z0 + (WHOLE.nz - 1) * G.CELL + 300], here = ([x, z]) => x > box[0] && x < box[2] && z > box[1] && z < box[3];
  const spots = new G.Hash(20), place = new Map(), taken = new Map(), used = new Set(old.flatMap((e) => (e.pts.some(here) ? [e.a, e.b] : [])));
  for (const o of used) spots.insert(all[o].x, all[o].z, all[o].x, all[o].z, o);
  for (const [d, n, o] of nodes.flatMap((n, i) => [...spots.query(n.x - SAME, n.z - SAME, n.x + SAME, n.z + SAME)].map((o) => [Math.hypot(n.x - all[o].x, n.z - all[o].z), i, o]).filter(([d]) => d < SAME)).sort((a, b) => a[0] - b[0])) if (!place.has(n) && !taken.has(o)) place.set(n, o), taken.set(o, d);
  // and which streets
  const hash = new G.Hash(50), put = (e) => { for (let k = 1; k < e.pts.length; k++) { const [a, b] = [e.pts[k - 1], e.pts[k]]; hash.insert(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1]), e); } };
  for (const e of old) if (e.pts.some(here)) put(e);
  const pairs = new Map(old.flatMap((e) => [[`${e.a} ${e.b}`, e], [`${e.b} ${e.a}`, e]])), left = [], met = new Set(), doubt = [];
  for (const e of edges) {
    const pair = pairs.get(`${place.get(e.a)} ${place.get(e.b)}`);
    const hits = new Map();
    let on = 0, n = 0;
    for (const [x, z, dx, dz] of walk(e.pts, 4)) { n++; for (const o of hash.query(x - NEAR, z - NEAR, x + NEAR, z + NEAR)) { const q = onto(o.pts, x, z); if (q.d < NEAR && Math.abs(q.dx * dx + q.dz * dz) > 0.9) { on++, hits.set(o, (hits.get(o) || 0) + 1); break; } } }
    const share = on / n;
    if ((pair && Math.abs(pair.len - e.len) < 3 + e.len * 0.1) || share > 0.9) {
      count.there++, met.add(e.a), met.add(e.b);
      // one that led nowhere was of no use to anybody, and may lead somewhere now
      if (!e.priv) for (const [o, k] of pair ? [[pair, n]] : hits) if (k > n / 2 || k * 4 > o.len / 2) o.priv = false;
      continue;
    }
    if (e.pts.every((p) => known(...p)) || !e.pts.some((p) => isOurs(...p))) { count.older++; continue; }
    if (share > 0.35) doubt.push(`${names[e.name][0] || '-'} ${Math.round(e.pts[0][0])},${Math.round(e.pts[0][1])} ${Math.round(e.len)} m ${Math.round(share * 100)}%`);
    left.push(e);
  }
  // a street of the map that has a junction now where it had none: it keeps its number up to there
  const cut = (i) => {
    const { x, z } = nodes[i];
    let best = null;
    for (const o of hash.query(x - NEAR, z - NEAR, x + NEAR, z + NEAR)) { const q = onto(o.pts, x, z); if (q.d < NEAR && q.d < (best?.q.d ?? 1e9)) best = { o, q }; }
    if (!best) return undefined;
    const { o, q } = best;
    if (q.s < SAME) return o.a;
    if (o.len - q.s < SAME) return o.b;
    if (o.up) throw new Error(`a new junction on a bridge at ${x}, ${z}`);
    const id = all.length, rest = { ...o, i: out.length, a: id, pts: [[q.x, q.z], ...o.pts.slice(q.k)], len: o.len - q.s, keeps: clip(o.keeps, q.s, o.len), row: null, of: o.of ?? o.i };
    all.push({ x: q.x, z: q.z, e: [] });
    Object.assign(o, { b: id, pts: [...o.pts.slice(0, q.k), [q.x, q.z]], len: q.s, keeps: clip(o.keeps, 0, q.s), row: null, of: o.of ?? o.i });
    out.push(rest), put(rest), count.cut++;
    return id;
  };
  let last = Math.max(...base.nodes.map((n) => n[2] || 0));
  const group = new Map(), extra = new Map();
  nodes.forEach((n, i) => { const o = all[place.get(i)]; if (n.sig && o?.sig && !group.has(n.cl)) group.set(n.cl, o.cl); });
  const node = (i) => {
    let id = place.get(i) ?? extra.get(i);
    if (id === undefined && met.has(i)) id = cut(i);
    if (id === undefined) (id = all.length), all.push({ x: nodes[i].x, z: nodes[i].z, e: [] });
    extra.set(i, id);
    const n = nodes[i], o = all[id];
    if (n.sig && !o.sig && isOurs(n.x, n.z)) { if (!group.has(n.cl)) group.set(n.cl, ++last); Object.assign(o, { sig: 1, cl: group.get(n.cl), axis: n.axis }); }
    return id;
  };
  const words = base.names.map((n) => n.slice()), index = new Map(words.map((n, i) => [n[0], i]));
  const called = (i) => { const n = names[i]; if (!index.has(n[0])) index.set(n[0], words.length), words.push(n); return index.get(n[0]); };
  for (const e of left) {
    const [a, b] = [node(e.a), node(e.b)];
    if (a === b && e.len < 12) continue;
    Object.assign(e, { i: out.length, name: called(e.name), a, b });
    // it begins and ends where the junction of the map is by now
    (e.pts[0] = [all[a].x, all[a].z]), (e.pts[e.pts.length - 1] = [all[b].x, all[b].z]), (e.len = length(e.pts));
    out.push(e), count.added++;
  }
  for (const e of out) all[e.a].e.push(e), all[e.b].e.push(e);
  for (const n of all) n.deg = n.e.filter((e) => e.cls < 6).length;
  log(`joined to the map: ${place.size} junctions and ${count.there} streets are there already, ${count.older} left out for lying outside, ${count.cut} cut at a new junction, ${count.added} added, ${(left.reduce((s, e) => s + e.len, 0) / 1000).toFixed(1)} km; junctions ${base.nodes.length} + ${all.length - base.nodes.length}, names ${base.names.length} + ${words.length - base.names.length}`);
  if (doubt.length) log('partly there already:', doubt.join('; '));
  return { names: words, nodes: all, edges: out };
};
export const join = joiner({ WHOLE, known, isOurs });
/** The avenue ended up on a bridge in the north: from there it comes down now, as steep as the ramps of bridges.mjs. Changes `up` of the new streets. */
export function descend(edges, nodes) {
  const down = (n, h, gone, seen) => {
    const reach = (1.5 * Math.abs(h)) / GRADE;
    for (const e of nodes[n].e) {
      if (e.up || seen.has(e) || gone >= reach) continue;
      if (e.row !== undefined) throw new Error(`a street of the map would have to rise at ${nodes[n].x}, ${nodes[n].z}`);
      seen.add(e);
      const count = Math.max(1, Math.round(e.len / STEP)), up = Array.from({ length: count + 1 }, (_, k) => Math.round(h * ease((gone + (e.len * k) / count) / reach) * 100) / 100);
      e.up = e.a === n ? up : up.reverse();
      down(e.a === n ? e.b : e.a, h, gone + e.len, seen);
    }
  };
  const seen = new Set();
  for (const e of edges.filter((e) => e.up && e.row !== undefined)) for (const [n, h] of [[e.a, e.up[0]], [e.b, e.up.at(-1)]]) if (Math.abs(h) > 0.03 && nodes[n].e.some((o) => o.row === undefined)) down(n, h, 0, seen);
}
/** What graph.json says of a street that has not changed stays as it is, but for one that leads somewhere now. */
export const asBefore = (rows, edges) => rows.map((row, i) => (edges[i].row ? edges[i].row.with(7, row[7]) : row));

// ---------------------------------------------------------------- houses and stops
const numbers = (f) => { const b = fs.readFileSync(f); return new Int16Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
/** Is a house in one of the skylines already? */
export function standing(of = [['map', G.CENTRE], ['south', G.SOUTH]]) {
  const hash = new G.Hash(20);
  for (const [name, { at: [x, z, fine] }] of of) { const v = numbers(inPublic(`${name}/far.bin`)); for (let i = 0; i < v.length; i += 8) { const p = [v[i] / fine + x, v[i + 1] / fine + z]; hash.insert(...p, ...p, p); } }
  return (x, z) => [...hash.query(x - 4, z - 4, x + 4, z + 4)].some((p) => Math.hypot(p[0] - x, p[1] - z) < 4);
}
const head = (file) => { const b = fs.readFileSync(file); return JSON.parse(b.subarray(4, 4 + b.readUInt32LE(0)).toString()); };
const pieces = (folder) => fs.readdirSync(folder).map((f) => [path.join(folder, f), ...f.split(/[_.]/).slice(0, 2).map(Number)]);
/** The stops that are on the map stand where they stood, and a shelter keeps its number, by which its posters go. New ones come after all others. */
export const sheltered = ({ base, ours, isOurs, folders }) => function shelters(halts, log) {
  const there = base().stops, roofs = [];
  let next = S.SHELTERS;
  for (const folder of folders.map((f) => inPublic(`${f}/c`))) for (const [file, i, j] of pieces(folder)) for (const [x, z, , n] of head(file).halts || []) { next = Math.max(next, n + 1); if (ours(i, j)) roofs.push([G.X0 + i * G.CHUNK + x / 50, G.Z0 + j * G.CHUNK + z / 50, n]); }
  let kept = 0;
  for (const s of halts) {
    const o = there.filter((o) => o[6] === s.name && Math.hypot(o[3] / 10 - s.x, o[4] / 10 - s.z) < 25).sort((a, b) => Math.hypot(a[3] / 10 - s.x, a[4] / 10 - s.z) - Math.hypot(b[3] / 10 - s.x, b[4] / 10 - s.z))[0];
    if (o) (s.x = o[3] / 10), (s.z = o[4] / 10), (s.d = o[2] / 10), (s.roof = !!o[5]), kept++;
    if (s.roof && isOurs(s.x, s.z)) s.n = roofs.find((r) => Math.hypot(r[0] - s.x, r[1] - s.z) < 2)?.[2] ?? next++;
  }
  log('stops that were there already', kept, 'of', halts.length);
};
export const shelters = sheltered({ base, ours, isOurs, folders: ['map', 'south'] });

// ---------------------------------------------------------------- into the two sheets
function merge() {
  const own = (f) => JSON.parse(fs.readFileSync(path.join(OUT, f), 'utf8')), save = (f, v) => fs.writeFileSync(inPublic(f), JSON.stringify(v)), append = (f, v) => fs.appendFileSync(inPublic(f), v);
  const more = own('graph.json'), { graph: C, stops: halts } = read('map'), south = read('south'), { graph: A } = south, all = base();
  // streets, junctions and names. What was changed belongs to one of the sheets
  const of = [C.nodes.length, C.edges.length];
  for (const [k, what] of ['nodes', 'edges'].entries()) {
    const now = new Map(A.now[what]);
    for (const [i, v] of more.now[what]) i < of[k] ? now.set(i, v) : (A[what][i - of[k]] = v);
    A.now[what] = [...now].sort((a, b) => a[0] - b[0]);
    A[what].push(...more[what]);
  }
  A.names.push(...more.names), A.lifts.push(...more.lifts);
  save('south/graph.json', A);
  // the stops of a street that was cut go with the end they are on
  const rows = [...all.graph.edges, ...more.edges], changed = new Map(more.now.edges), line = (r) => Array.from({ length: r[9].length / 2 }, (_, k) => [r[9][k * 2] / 10, r[9][k * 2 + 1] / 10]);
  for (const [i, r] of changed) rows[i] = r;
  const ends = (i) => [i, ...more.edges.flatMap((r, k) => (r[3] === rows[i][3] ? [more.after[2] + k] : []))], home = (s) => {
    if (!changed.has(s[0])) return s;
    const [i, q] = ends(s[0]).map((i) => [i, onto(line(rows[i]), s[3] / 10, s[4] / 10)]).sort((a, b) => a[1].d - b[1].d)[0];
    return i === s[0] ? s : [i, s[1], dm(q.s), ...s.slice(3)];
  };
  const stops = south.stops.map(home), theirs = new Set(stops.map((s) => s.slice(0, 3).join()));
  for (const s of halts.filter((s) => changed.has(s[0])).map(home)) if (!theirs.has(s.slice(0, 3).join())) stops.push(s);
  save('south/stops.json', [...stops, ...own('stops.json').filter((s) => s[0] >= more.after[2] && !all.stops.some((o) => o[6] === s[6] && Math.hypot(o[3] - s[3], o[4] - s[4]) < 30))]);
  const within = (x, z) => x >= G.WEST.x0 && x < G.CENTRE.x0 && z >= G.WEST.z0 && z < G.SOUTH.z0;
  // addresses and landmarks. Those in the municipality of Athens have no town, like all of the centre
  const { places: P } = south, fresh = own('places.json'), town = fresh.towns.map((t) => { let k = P.towns.findIndex((o) => o[0] === t[0]); if (k < 0) (k = P.towns.length), P.towns.push(t); return k; });
  const seen = new Set(all.places.addresses.map(([n, no, , , , , , , t]) => [n, no, t ?? ''].join('|'))), spots = new Set(all.places.landmarks.map((l) => l[0]));
  for (const a of fresh.addresses) { const t = town[a[7]], row = [...a.slice(0, 7), ...(t === undefined ? [] : [t])]; if (!seen.has([a[0], a[1], t ?? ''].join('|')) && within(a[2] / 10, a[3] / 10)) P.addresses.push(row); } // only in the box itself: tools/asked.ts knows them by that
  for (const l of fresh.landmarks) if (!spots.has(l[0]) && isOurs(l[4] / 10, l[5] / 10)) P.landmarks.push([...l.slice(0, 7), ...(town[l[7]] === undefined ? [] : [town[l[7]]])]);
  P.churches.push(...fresh.churches.filter(([x, z]) => isOurs(x, z)));
  save('south/places.json', P);
  // the ground, the houses far away, and the pieces
  for (const f of ['height.bin', 'cover.bin']) append(`map/${f}`, fs.readFileSync(path.join(OUT, f)));
  const from = numbers(inPublic('map/far.bin')).length / 8;
  append('map/far.bin', fs.readFileSync(path.join(OUT, 'far.bin')));
  save('map/far.json', [...JSON.parse(fs.readFileSync(inPublic('map/far.json'), 'utf8')), ...own('far.json').map(([a, n]) => [a + from, n])]);
  const index = new Map([...JSON.parse(fs.readFileSync(inPublic('map/index.json'), 'utf8')), ...own('index.json')].map((c) => [c.join('_'), c]));
  save('map/index.json', [...index.values()].sort((a, b) => a[0] - b[0] || a[1] - b[1]));
  for (const f of fs.readdirSync(path.join(OUT, 'c'))) for (const folder of ['map', 'levels']) if (folder === 'map' || fs.existsSync(inPublic(`levels/c/${f}`))) fs.copyFileSync(path.join(OUT, 'c', f), inPublic(`${folder}/c/${f}`)); // one with a bridge has it from the start
  console.log(`${own('index.json').length} pieces, ${more.edges.length} streets, ${more.nodes.length} junctions, ${from} + ${own('far.json').reduce((s, g) => s + g[1], 0)} houses far away`);
}
if (process.argv[1] === import.meta.filename) merge();
