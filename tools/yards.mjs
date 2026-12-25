// Fences, walls and hedges of the centre, its schoolyards and its groves, from data/raw/yards.json (tools/fetch-yards.py) to src/cities/athens/yards-map.js.
//   usage: node tools/yards.mjs        some seconds. Again when the streets of the centre change (yards.test.js says so)
// The map itself stays as it is: src/world/yards.js lays all of this over its pieces. Every line is cut where a street, a path or a house is in its way,
// and moved behind the pavement where the map has the street wider than it is.
import fs from 'node:fs';
import * as G from './geo.mjs';

const here = (f) => new URL(`../${f}`, import.meta.url), read = (f) => JSON.parse(fs.readFileSync(here(f), 'utf8'));
const { barriers, gates, schools, groves } = read('data/raw/yards.json'), graph = read('public/map/graph.json'), rail = read('public/map/rail.json');
const hyp = Math.hypot, W = (p) => [G.toX(p[0]), G.toZ(p[1])];

const KINDS = ['wall', 'fence', 'hedge', 'low', 'school', 'grove'];
/** Where others have been at work, or are: the National Garden with the Zappeion and Irodou Attikou, and the library of Gennadius with the two schools beside it (grounds.js). West, north, east, south. */
const TAKEN = [[-160, -60, 570, 680], [1078, -555, 1240, -305]];
const WIDE = 1.7; // metres from the middle of a gate to its posts
const SEEN = 34; // metres from a street: further away nobody sees it between the houses

// ---------------------------------------------------------------- what is there already
const streets = new G.Hash(20), houses = new G.Hash(20), paths = new G.Hash(10), there = new G.Hash(10);
const put = (h, a, b, v, m = 0) => h.insert(Math.min(a[0], b[0]) - m, Math.min(a[1], b[1]) - m, Math.max(a[0], b[0]) + m, Math.max(a[1], b[1]) + m, v);
for (const e of graph.edges) for (let k = 0; k + 3 < e[9].length; k += 2) { const [a, b] = [[e[9][k] / 10, e[9][k + 1] / 10], [e[9][k + 2] / 10, e[9][k + 3] / 10]]; put(streets, a, b, { a, b, hw: e[5] / 10, walk: e[10] / 10, small: e[2] > 5 }, 1); }
for (const line of [...graph.tram.lines, ...(rail.lines || [])]) { const p = line.pts, at = [[p[0] / 100, p[1] / 100]]; for (let k = 2; k + 1 < p.length; k += 2) at.push([at.at(-1)[0] + p[k] / 100, at.at(-1)[1] + p[k + 1] / 100]); for (let k = 1; k < at.length; k++) put(streets, at[k - 1], at[k], { a: at[k - 1], b: at[k], hw: 1.8, walk: 0, small: true }, 1); }
for (const name of fs.readdirSync(here('public/map/c'))) {
  const buf = fs.readFileSync(here(`public/map/c/${name}`)), n = buf.readUInt32LE(0), head = JSON.parse(buf.subarray(4, 4 + n)), [i, j] = name.split(/[_.]/).map(Number), ox = G.X0 + i * G.CHUNK, oz = G.Z0 + j * G.CHUNK;
  const T = { i2: Int16Array, u2: Uint16Array, u4: Uint32Array }, s = (k) => { const e = head.s[k]; return e ? new T[e[0]](buf.buffer.slice(buf.byteOffset + 4 + n + e[1], buf.byteOffset + 4 + n + e[1] + e[2] * T[e[0]].BYTES_PER_ELEMENT)) : []; };
  const B = s('bld'), P = s('pedP'), I = s('pedI'), F = s('fences');
  for (let p = 0; p < B.length; ) {
    let rings = B[p + 5];
    const own = { piece: `${i}_${j}`, style: B[p], seed: B[p + 3] };
    for (p += 6; rings--; ) { const m = B[p++], ring = []; for (let e = 0; e < m; e++, p += 3) ring.push([ox + B[p] / 50, oz + B[p + 1] / 50]); const xs = ring.map((q) => q[0]), zs = ring.map((q) => q[1]); houses.insert(Math.min(...xs) - 1, Math.min(...zs) - 1, Math.max(...xs) + 1, Math.max(...zs) + 1, Object.assign(ring, own)); }
  }
  for (let k = 0; k < I.length; k += 3) { const t = [0, 1, 2].map((e) => [ox + P[I[k + e] * 2] / 50, oz + P[I[k + e] * 2 + 1] / 50]), xs = t.map((q) => q[0]), zs = t.map((q) => q[1]); paths.insert(Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs), t); }
  for (let k = 0; k < F.length; k += 6) { const [a, b] = [[ox + F[k] / 50, oz + F[k + 1] / 50], [ox + F[k + 2] / 50, oz + F[k + 3] / 50]]; put(there, a, b, { a, b }, 3); }
}
/** How far a place is from a stretch, and where the nearest point of it is. */
function near([x, z], { a, b }) {
  const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))), px = a[0] + dx * t, pz = a[1] + dz * t;
  return { d: hyp(x - px, z - pz), px, pz };
}
const around = (h, [x, z], m) => h.query(x - m, z - m, x + m, z + m);
const onPath = (p) => [...around(paths, p, 0.1)].some((t) => G.pointInRing(...p, t));
const inHouse = ([x, z]) => [...around(houses, [x, z], 0.1)].some((r) => G.pointInRing(x, z, r));
const atHouse = (p) => inHouse(p) || [...around(houses, p, 1)].some((r) => r.some((a, k) => near(p, { a, b: r[(k + 1) % r.length] }).d < 0.45));

// ---------------------------------------------------------------- the lines
/** Cuts a line to what can stand there. drawn: those that have been laid already count as well. Returns the pieces, each with its points a metre apart. */
function cut(line, closed, drawn) {
  const at = [];
  for (let k = 1; k < line.length; k++) { const [a, b] = [line[k - 1], line[k]], l = hyp(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l)); for (let q = k > 1 ? 1 : 0; q <= n; q++) at.push([a[0] + ((b[0] - a[0]) * q) / n, a[1] + ((b[1] - a[1]) * q) / n]); }
  const runs = [[]];
  at.forEach((p, k) => {
    const a = at[Math.max(0, k - 1)], b = at[Math.min(at.length - 1, k + 1)], l = hyp(b[0] - a[0], b[1] - a[1]) || 1, d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    let q = p, ok = p[0] > G.X0 + 1 && p[1] > G.Z0 + 1 && p[1] < G.Z0 + G.NCZ * G.CHUNK - 1, seen = false;
    for (let turn = 0; turn < 2 && ok; turn++) for (const s of around(streets, q, SEEN)) {
      const n = near(q, s), room = s.hw + s.walk + 0.12, l = hyp(s.b[0] - s.a[0], s.b[1] - s.a[1]) || 1, along = Math.abs(((s.b[0] - s.a[0]) * d[0] + (s.b[1] - s.a[1]) * d[1]) / l) > 0.8;
      if (n.d < SEEN && !s.small) seen = true;
      if (n.d >= room) continue;
      if (!along && n.d < s.hw + 1) { ok = false; break; } // a street goes through
      if (room - n.d > 2.8 || n.d < 0.3) { ok = false; break; } // it stands in the street: the map is wrong here, or the street
      q = [n.px + ((q[0] - n.px) * room) / n.d, n.pz + ((q[1] - n.pz) * room) / n.d];
    }
    // nothing stands in the way of who walks, and nothing in a house
    const n = [-d[1], d[0]], side = (o) => onPath([q[0] + n[0] * o, q[1] + n[1] * o]);
    ok &&= seen && !TAKEN.some(([w, n, e, s]) => q[0] > w && q[0] < e && q[1] > n && q[1] < s) && !atHouse(q) && !(side(0.9) && side(-0.9)) && ![...around(there, q, 0.1)].some((s) => near(q, s).d < 2.5) && ![...around(drawn, q, 1.6)].some((s) => near(q, s).d < 1.6);
    if (ok) for (const s of around(streets, q, 12)) if (near(q, s).d < s.hw + 0.4) ok = false; // moved out of one street into the next
    if (ok && runs.at(-1).length && hyp(q[0] - runs.at(-1).at(-1)[0], q[1] - runs.at(-1).at(-1)[1]) > 3) runs.push([]);
    if (ok) runs.at(-1).push(q);
    else if (runs.at(-1).length) runs.push([]);
  });
  if (closed && runs.length > 1 && runs.at(-1).length && runs[0].length && hyp(runs[0][0][0] - runs.at(-1).at(-1)[0], runs[0][0][1] - runs.at(-1).at(-1)[1]) < 0.5) runs[0] = [...runs.pop(), ...runs[0].slice(1)];
  return runs.map(thin).filter((r) => r.length > 1 && long(r) > 3.5);
}
const long = (r) => r.reduce((s, p, k) => (k ? s + hyp(p[0] - r[k - 1][0], p[1] - r[k - 1][1]) : 0), 0);
/** Only the corners of it, true to a hand's breadth. */
function thin(r) {
  if (r.length < 3) return r;
  let far = 0, at = 0;
  for (let k = 1; k < r.length - 1; k++) { const { d } = near(r[k], { a: r[0], b: r.at(-1) }); if (d > far) (far = d), (at = k); }
  return far < 0.25 ? [r[0], r.at(-1)] : [...thin(r.slice(0, at + 1)).slice(0, -1), ...thin(r.slice(at))];
}
/** In decimetres, each corner as the step from the one before: a third of the text. */
const steps = (r) => { const q = r.map((p) => p.map((v) => Math.round(v * 10))); return q.flatMap((p, k) => (k ? [p[0] - q[k - 1][0], p[1] - q[k - 1][1]] : p)); };
const ringOf = (l) => { const r = l.map(W); return hyp(r[0][0] - r.at(-1)[0], r[0][1] - r.at(-1)[1]) < 0.01 ? r : [...r, r[0]]; };

/** A line with room for a gate at p. */
function opened(r, p) {
  for (let k = 1; k < r.length; k++) {
    const [a, b] = [r[k - 1], r[k]], n = near(p, { a, b });
    if (n.d > 0.05) continue;
    const l = hyp(b[0] - a[0], b[1] - a[1]), d = [((b[0] - a[0]) / l) * WIDE, ((b[1] - a[1]) / l) * WIDE];
    return [[...r.slice(0, k), [p[0] - d[0], p[1] - d[1]]], [[p[0] + d[0], p[1] + d[1]], ...r.slice(k)]];
  }
  return [r];
}
/** Where a basket for basketball has room, in the yard behind the gate (n points into it): x, z in decimetres, and which way it faces. Or nothing. */
function court(ring, p, n) {
  const free = ([x, z]) => G.pointInRing(x, z, ring) && !onPath([x, z]) && !inHouse([x, z]);
  for (const deep of [13, 10, 17, 21, 7.5]) for (const off of [0, 6, -6, 12, -12]) {
    const at = [p[0] + n[0] * deep - n[1] * off, p[1] + n[1] * deep + n[0] * off];
    if (Array.from({ length: 12 }, (_, k) => [at[0] + Math.cos(k * 0.5236) * 3, at[1] + Math.sin(k * 0.5236) * 3]).every(free)) return [...steps([at]), Math.round(Math.atan2(-n[1], -n[0]) * 1000)];
  }
  return [];
}
/** What is written over the gate: capitals without accents, and no more than two lines of it. */
function called(name) {
  const s = name.replace(/\s+/g, ' ').replace(/["«»“”]/g, '').trim().toLocaleUpperCase('el').normalize('NFD').replace(/\u0301/g, '').normalize('NFC').replace(/(\d) ?[ΟO](Σ|S)?(?![Α-ΩA-Z])/g, (_, n, end) => `${n}${end ? 'ος' : 'ο'}`);
  return s.length > 64 || /[A-Z]{3}/.test(s) ? '' : s;
}

const out = { lines: [], schools: [], groves: [], taught: {} }, sum = {};
const drawn = new G.Hash(10);
function lay(kind, seed, runs) {
  for (const r of runs) { for (let k = 1; k < r.length; k++) put(drawn, r[k - 1], r[k], { a: r[k - 1], b: r[k] }, 1.6); out.lines.push([KINDS.indexOf(kind), seed, ...steps(r)]); sum[kind] = (sum[kind] || 0) + long(r); }
}
const seedOf = (id) => [...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 32749, 7) % 997;
for (const b of barriers) {
  const line = b.line.map(W), closed = hyp(line[0][0] - line.at(-1)[0], line[0][1] - line.at(-1)[1]) < 0.01, high = parseFloat(b.height);
  const kind = b.kind === 'retaining_wall' || (b.kind === 'wall' && high < 1) ? 'low' : b.kind;
  lay(kind, seedOf(b.id), cut(line, closed, drawn));
}
for (const s of schools) {
  const yard = ringOf(s.line);
  for (const r of houses.query(Math.min(...yard.map((p) => p[0])), Math.min(...yard.map((p) => p[1])), Math.max(...yard.map((p) => p[0])), Math.max(...yard.map((p) => p[1])))) {
    const c = [0, 1].map((k) => r.reduce((t, p) => t + p[k], 0) / r.length);
    if ([0, 2, 5].includes(r.style) && G.pointInRing(...c, yard) && !out.taught[r.piece]?.includes(r.seed)) (out.taught[r.piece] ??= []).push(r.seed);
  }
  const runs = cut(ringOf(s.line), true, drawn);
  if (!runs.length) continue;
  // the gate: where the map has one, or in the middle of the longest side to a street
  const door = gates.map(W).filter((p) => p[1] < 1e4).map((p) => ({ p, d: Math.min(...runs.flatMap((r) => r.slice(1).map((b, k) => near(p, { a: r[k], b }).d))) })).filter((g) => g.d < 2.5).sort((a, b) => a.d - b.d)[0]?.p;
  let best = null;
  for (const r of runs) r.slice(1).forEach((b, k) => {
    const a = r[k], l = hyp(b[0] - a[0], b[1] - a[1]);
    if (l < 5.5) return;
    const n = door && near(door, { a, b }), t = n && n.d < 2.5 ? Math.max(2.4, Math.min(l - 2.4, hyp(n.px - a[0], n.pz - a[1]))) : l / 2, p = [a[0] + ((b[0] - a[0]) * t) / l, a[1] + ((b[1] - a[1]) * t) / l];
    let street = 99;
    for (const s of around(streets, p, SEEN)) if (!s.small) street = Math.min(street, near(p, s).d - s.hw - s.walk);
    const worth = (n && n.d < 2.5 ? 100 : 0) + Math.min(l, 30) - street * 4;
    if (street < 12 && (!best || worth > best.worth)) best = { worth, p, d: [(b[0] - a[0]) / l, (b[1] - a[1]) / l] };
  });
  const seed = seedOf(s.id);
  if (!best) { lay('school', seed, runs); continue; }
  lay('school', seed, runs.flatMap((r) => opened(r, best.p)));
  // the side of the street is where the name can be read
  let side = 1, to = 99;
  for (const s of around(streets, best.p, SEEN)) { const n = near(best.p, s); if (!s.small && n.d < to) (to = n.d), (side = (n.px - best.p[0]) * -best.d[1] + (n.pz - best.p[1]) * best.d[0] > 0 ? 1 : -1); }
  const d = [best.d[0] * side, best.d[1] * side], ring = ringOf(s.line), hoops = s.small ? [] : court(ring, best.p, [d[1], -d[0]]);
  out.schools.push([seed, ...steps([best.p]), Math.round(Math.atan2(d[1], d[0]) * 1000), called(s.name), ...hoops]);
}
for (const g of groves) {
  const ring = ringOf(g.line);
  lay(g.fence === 'fence' ? 'fence' : 'grove', seedOf(g.id), cut(ring, true, drawn));
  const r = thin(ring.slice(0, -1).length > 3 ? ring.slice(0, ring.length >> 1) : ring);
  out.groves.push(steps([...r, ...thin(ring.slice((ring.length >> 1) - 1)).slice(1, -1)]));
}
const file = here('src/cities/athens/yards-map.js'), text = `// Made by tools/yards.mjs from the map of OpenStreetMap (ODbL): do not change it by hand. Places in decimetres, each corner as the step from the one before.
// LINES: kind (KINDS in yards.js), a number that says how it looks, corners. SCHOOLS: the same number, the middle of the gate, its direction (street on the left), the name, a basket. GROVES: outlines. TAUGHT: the houses inside the schools, by piece and number: the map took most of them for flats.
${Object.entries(out).map(([k, v]) => `export const ${k.toUpperCase()} = ${JSON.stringify(v)};`).join('\n')}
`;
fs.writeFileSync(file, text);
console.log(Object.entries(sum).map(([k, v]) => `${k} ${Math.round(v)} m`).join(', '), '|', out.lines.length, 'lines,', out.schools.length, 'school gates,', out.schools.filter((s) => s.length > 5).length, 'with a basket,', out.groves.length, 'groves,', Object.values(out.taught).flat().length, 'school houses,', (text.length / 1024).toFixed(0), 'KB');
