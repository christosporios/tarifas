// The grounds of the airport of Athens: concrete where aeroplanes stand, runways and taxiways with their lines, the large car parks, aeroplanes at the gates, and cabs that wait for their turn.
//   node tools/apron.mjs        works on the map as it is (public/attica), after motorway.mjs; what it has done once it leaves alone
// Where all that is comes from OpenStreetMap (tools/airport-ways.json, `node tools/fetch-ways.mjs`). Which stand has an aeroplane, what it looks like, and how full the car parks are, is made up; the fences against the blast
// stand about where photographs of 2023 have them. What `air` in a piece means: src/world/airport.js.
import fs from 'node:fs';
import { CLOSED, ctDifference, ctIntersection, ctUnion, offset, op, orient, ribbons, SC, toC } from './clip.mjs';
import { CHUNK, Hash, pointInRing, rnd, X0, Z0 } from './geo.mjs';
import { Town, whole } from './halfup.mjs';
import { houses } from './lonely.mjs';
import { number } from './more.mjs';
import { lay, LAYERS, open, within, write } from './patch.mjs';
import { KINDS, LIVERIES, PLANES } from '../src/world/airport.js';
import { carparks } from '../src/world/carparks.js';
import { CAB } from '../src/world/grounds.js';

const Q = 50, TO = SC / Q, hyp = Math.hypot, W = JSON.parse(fs.readFileSync(new URL('./airport-ways.json', import.meta.url), 'utf8'));
const SOFT = ['walk', 'ped', 'grass', 'forest', 'pitch', 'rock', 'ground'].map((l) => LAYERS.indexOf(l));
const TAXI = 12, RUNWAY = 30, LINE = 30, LEAST = 300; // metres: half of a taxiway and of a runway with its shoulders; cm: how wide a yellow line is; m² of a car park
const LONG = 4.7, WIDE = 2.5, OFF = 0.35, CABS = 4.9; // metres of a bay, how far it keeps from the lane, and from one waiting cab to the one behind it
const CROWDED = 0.93; // of the bays: on photographs from the air (2013 to 2022) hardly any is free
const USED = 0.46; // of the stands at any time
const YELLOW = 1, WHITE = 0;
/** Whom the houses of the airport belong to: 3 is a shed, 2 offices. */
const SHEDS = /cargo|handling|catering|ΟΑ|OA|newrest|everest|hangar|ταχυδρ|τελων|κτηνιατ|^$/i;
/** Red and white fences against the blast of the engines. */
const BLAST = [[[18869.5, 3829], [18846, 3895]], [[18927, 3901], [18990, 3951]]];

const nav = whole(), town = new Town(), built = houses(town), ring = (r) => (hyp(r[0][0] - r.at(-1)[0], r[0][1] - r.at(-1)[1]) < 0.3 ? r.slice(0, -1) : r);
const area = (r) => Math.abs(r.reduce((s, [x, z], i) => { const [X, Z] = r[(i + 1) % r.length]; return s + x * Z - X * z; }, 0)) / 2;
const inside = (r, x, z) => pointInRing(x, z, r), mid = (r) => [0, 1].map((k) => r.reduce((s, p) => s + p[k], 0) / r.length);
const lots = W.cars.map(([r, name, kind, access]) => ({ r: ring(r), name, kind, access })).filter(({ r, kind }) => r.length > 2 && area(r) > LEAST && !/multi|under/.test(kind)), cabs = lots.filter((l) => /ταξί|^taxi/i.test(l.name)), cars = lots.filter((l) => !cabs.includes(l));
const air = []; // [x, z, row]

// ------------------------------------------------------------ bays along the lanes
const parts = new Hash(25);
for (const e of nav.edges) if (e && e.pts.some(([x]) => x > 16000)) for (let k = 1; k < e.pts.length; k++) { const [a, b] = [e.pts[k - 1], e.pts[k]]; parts.insert(Math.min(a[0], b[0]) - e.hw, Math.min(a[1], b[1]) - e.hw, Math.max(a[0], b[0]) + e.hw, Math.max(a[1], b[1]) + e.hw, { a, b, hw: e.hw, one: e.one }); }
const off = (x, z, r = 7) => { let d = r; for (const { a, b, hw } of parts.query(x - r, z - r, x + r, z + r)) { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); d = Math.min(d, hyp(x - a[0] - dx * t, z - a[1] - dz * t) - hw); } return d; };
const BAYS = [], taken = new Hash(6);
for (const { r } of cars) {
  const b = [0, 1].flatMap((k) => [Math.min(...r.map((p) => p[k])), Math.max(...r.map((p) => p[k]))]);
  for (const { a, b: e, hw } of new Set(parts.query(b[0] - 8, b[2] - 8, b[1] + 8, b[3] + 8))) {
    const l = hyp(e[0] - a[0], e[1] - a[1]), d = [(e[0] - a[0]) / l, (e[1] - a[1]) / l];
    for (const s of [-1, 1]) for (let t = WIDE / 2; t < l; t += WIDE) {
      const n = [-d[1] * s, d[0] * s], at = (u, o) => [a[0] + d[0] * (t + u) + n[0] * (hw + OFF + o), a[1] + d[1] * (t + u) + n[1] * (hw + OFF + o)], [x, z] = at(0, LONG / 2);
      if (![at(-1.2, 0), at(1.2, 0), at(-1.2, LONG), at(1.2, LONG), [x, z]].every((p) => inside(r, ...p) && off(...p) > 0.2)) continue;
      if ([...taken.query(x - 5, z - 5, x + 5, z + 5)].some(([X, Z]) => hyp(X - x, Z - z) < WIDE - 0.1 || (hyp(X - x, Z - z) < LONG && Math.abs((X - x) * n[0] + (Z - z) * n[1]) > 0.4))) continue;
      if ([...built.query(x - 3, z - 3, x + 3, z + 3)].length) continue;
      taken.insert(x, z, x, z, [x, z]), BAYS.push(x, z, Math.atan2(n[1], n[0]));
    }
  }
}
const site = carparks({ LOTS: cars.map((l) => l.r.flat()), BAYS, full: CROWDED });

// ------------------------------------------------------------ cabs that wait, one behind the other
const waiting = [];
for (const { r } of cabs) {
  const [a, b] = r.map((p, k) => [p, r[(k + 1) % r.length]]).sort((p, q) => hyp(q[1][0] - q[0][0], q[1][1] - q[0][1]) - hyp(p[1][0] - p[0][0], p[1][1] - p[0][1]))[0], h = Math.atan2(b[1] - a[1], b[0] - a[0]), f = [Math.cos(h), Math.sin(h)], c = mid(r);
  for (let v = -60; v <= 60; v += 2.9) for (let u = -90; u <= 90; u += CABS) {
    const at = (p, q) => [c[0] + f[0] * (u + p) - f[1] * (v + q), c[1] + f[1] * (u + p) + f[0] * (v + q)], [x, z] = at(0, 0);
    if ([at(-2.5, -1), at(2.5, -1), at(-2.5, 1), at(2.5, 1)].every((p) => inside(r, ...p) && off(...p) > 0.4) && ![...built.query(x - 3, z - 3, x + 3, z + 3)].length && rnd(x * 10, z * 10, 4) < 0.86) waiting.push([x, z, h]);
  }
}

// ------------------------------------------------------------ aeroplanes, bridges, masts
const near = (p, l) => Math.min(...l.slice(1).map((b, k) => { const a = l[k], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz || 1))); return hyp(p[0] - a[0] - dx * t, p[1] - a[1] - dz * t); }));
const terminal = (p) => Math.min(...W.houses.filter((h) => /^(327797564|327742459)$/.test(h[0])).flatMap((h) => h[3].map((q) => hyp(p[0] - q[0], p[1] - q[1]))));
/** Where a nose stops, and which way it looks. Of some stands the map has the line that leads in, of others only the place: then the aeroplane stands square to the terminal, on the apron, with a taxiway behind it. */
const ALONG = Math.atan2(343.7, -260.6), onTaxi = (p) => Math.min(...W.taxi.map((t) => near(p, t))), apron = (x, z) => W.aprons.some((r) => inside(r, x, z)), stands = [];
for (const [l] of W.stands) if (Array.isArray(l[0]) && hyp(l[0][0] - l.at(-1)[0], l[0][1] - l.at(-1)[1]) > 20) {
  const [a, b] = [l[0], l.at(-1)], nose = Math.min(terminal(a), terminal(b)) < 90 ? (terminal(a) < terminal(b) ? a : b) : onTaxi(a) > onTaxi(b) ? a : b, line = nose === a ? l : l.toReversed(), next = line.find((p) => hyp(p[0] - nose[0], p[1] - nose[1]) > 12) || line.at(-1);
  stands.push({ nose, h: Math.atan2(nose[1] - next[1], nose[0] - next[0]) });
}
for (const [p] of W.stands) if (!Array.isArray(p[0]) && stands.every(({ nose }) => hyp(nose[0] - p[0], nose[1] - p[1]) > 20)) {
  const at = (h, d) => [p[0] - Math.cos(h) * d, p[1] - Math.sin(h) * d], [best] = [0, 1, 2, 3].map((k) => ALONG + (k * Math.PI) / 2).filter((h) => [6, 20, 34].every((d) => apron(...at(h, d)))).map((h) => [onTaxi(at(h, 50)), h]).sort((a, b) => a[0] - b[0]);
  if (best) stands.push({ nose: p, h: best[1] });
}
const planes = [];
for (const { nose, h } of stands) {
  const q = rnd(Math.round(nose[0]), Math.round(nose[1]), 11), bridge = W.bridges.some((g) => hyp(g.at(-1)[0] - nose[0], g.at(-1)[1] - nose[1]) < 34);
  if (q > (bridge ? 0.72 : USED)) continue;
  const sort = bridge ? (q < 0.12 ? 2 : 0) : rnd(nose[0], nose[1], 12) < 0.45 ? 1 : 0, { long, span } = PLANES[sort], m = [nose[0] - Math.cos(h) * long * 0.45, nose[1] - Math.sin(h) * long * 0.45];
  if (planes.some((p) => hyp(p.m[0] - m[0], p.m[1] - m[1]) < (p.span + span) / 2 + 2) || [...built.query(m[0] - span / 2, m[1] - span / 2, m[0] + span / 2, m[1] + span / 2)].length || off(...m, 12) < 2.5) continue;
  planes.push({ m, span, nose, h }), air.push([...nose, [KINDS.PLANE, ...nose, h, sort * 10 + (sort === 1 ? [0, 0, 4, 5][Math.floor(q * 97) % 4] : Math.floor(q * 991) % LIVERIES.length)]]);
  // who loads it: a lorry, a train of trolleys
  for (const [u, v, k, turn] of [[-long * 0.3, span * 0.3, Math.floor(q * 40) % 4, 1.4], [-long * 0.55, -6, 4 + (Math.floor(q * 70) % 3), 0.3]]) { const x = nose[0] + Math.cos(h) * u - Math.sin(h) * v, z = nose[1] + Math.sin(h) * u + Math.cos(h) * v; if (rnd(x, z, 2) < 0.7) air.push([x, z, [KINDS.CART, x, z, h + turn, k]]); }
}
for (const g of W.bridges) for (let k = 1; k < g.length; k++) air.push([...g[k - 1], [KINDS.BRIDGE, ...g[k - 1], ...g[k], k === g.length - 1 ? 1 : 0]]);
/** A mast between every two stands, behind the noses. */
const noses = stands.map((s) => s.nose), masts = [];
for (const [k, a] of noses.entries()) for (const b of noses.slice(k + 1)) { const d = hyp(a[0] - b[0], a[1] - b[1]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (d > 28 && d < 75 && masts.every((p) => hyp(p[0] - m[0], p[1] - m[1]) > 95) && off(...m) > 1.5 && ![...built.query(m[0] - 2, m[1] - 2, m[0] + 2, m[1] + 2)].length && planes.every((p) => hyp(p.m[0] - m[0], p.m[1] - m[1]) > p.span * 0.45)) masts.push(m), air.push([...m, [KINDS.MAST, ...m, Math.atan2(b[1] - a[1], b[0] - a[0]), 0]]); }
for (const l of BLAST) for (let k = 1; k < l.length; k++) { const [a, b] = [l[k - 1], l[k]], n = Math.ceil(hyp(b[0] - a[0], b[1] - a[1]) / 40), at = (t) => [0, 1].map((e) => a[e] + ((b[e] - a[e]) * t) / n); for (let q = 0; q < n; q++) air.push([...at(q), [KINDS.FENCE, ...at(q), ...at(q + 1), 0]]); }

// ------------------------------------------------------------ into the pieces
const wide = (l, w) => l.map((p) => [p, w]), strips = [...wide(W.taxi, TAXI), ...wide(W.runways, RUNWAY)], shapes = W.aprons.map(ring).filter((r) => r.length > 2 && area(r) > 1000), style = new Map(W.houses.map(([id, kind, name]) => [number(`w${id}`), /^(hangar|industrial|roof)$/.test(kind) || (kind === 'yes' && SHEDS.test(name)) ? 3 : 2]));
const pieces = new Set(), square = (v, o) => Math.floor((v - o) / CHUNK), reach = (pts, m) => { const [a, b, c, d] = [0, 1].flatMap((k) => [Math.min(...pts.map((p) => p[k])) - m, Math.max(...pts.map((p) => p[k])) + m]); for (let i = square(a, X0); i <= square(b, X0); i++) for (let j = square(c, Z0); j <= square(d, Z0); j++) pieces.add(`${i}_${j}`); };
for (const [l, w] of strips) for (let k = 1; k < l.length; k++) reach([l[k - 1], l[k]], w);
shapes.forEach((r) => reach(r, 1)), lots.forEach(({ r }) => reach(r, 1)), air.forEach(([x, z]) => reach([[x, z]], 0)), W.houses.forEach((h) => reach(h[3], 0));
const sum = { pieces: 0, aeroplanes: planes.length, masts: masts.length, 'car parks': cars.length, bays: BAYS.length / 3, cabs: waiting.length, 'm² paved': 0, houses: 0 };
for (const name of pieces) for (const f of (town.files.get(name) || []).filter((f) => f.includes('/attica/'))) {
  const c = open(f);
  if (c.aired) continue;
  const [i, j] = name.split('_').map(Number), ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, S = CHUNK * SC, rect = [[{ X: 0, Y: 0 }, { X: S, Y: 0 }, { X: S, Y: S }, { X: 0, Y: S }]], and = (a, b) => (a.length && b.length ? op(ctIntersection, a, b) : []), minus = (a, b) => (a.length && b.length ? op(ctDifference, a, b) : a);
  c.s = Object.fromEntries(Object.entries(c.s));
  site.tend(c, i, j, true);
  if (c.s.cars) c.s.cars = Uint16Array.from(c.s.cars, (v, k) => (k % 4 === 2 ? ((v % 6283) + 6283) % 6283 : v));
  const hits = (l, w) => l.some((p, k) => { const q = l[Math.max(0, k - 1)]; return Math.max(p[0], q[0]) > ox - w && Math.min(p[0], q[0]) < ox + CHUNK + w && Math.max(p[1], q[1]) > oz - w && Math.min(p[1], q[1]) < oz + CHUNK + w; });
  const ways = strips.filter(([l, w]) => hits(l, w + 5)), flat = shapes.filter((r) => hits([...r, r[0]], 1)), dark = ways.length ? and(ribbons(ways.map(([l, w]) => [toC(l, ox, oz), w])), rect) : [], grey = flat.length ? and(op(ctUnion, flat.map((r) => orient(toC(r, ox, oz)))), rect) : [], all = [...dark, ...grey].length ? op(ctUnion, [...dark, ...grey]) : [];
  if (all.length) {
    const was = SOFT.map((l) => { const P = c.s[LAYERS[l] + 'P'], I = c.s[LAYERS[l] + 'I'], t = []; if (I) for (let k = 0; k < I.length; k += 3) t.push(orient([0, 1, 2].map((e) => ({ X: P[I[k + e] * 2] * TO, Y: P[I[k + e] * 2 + 1] * TO })))); return t.length ? op(ctUnion, t) : []; });
    const land = was.flatMap((p) => p), free = land.length ? offset(offset(op(ctUnion, land), 0.02, CLOSED), -0.02, CLOSED) : [], none = { P: [], I: [] };
    SOFT.forEach((l, k) => was[k].length && lay(c, l, minus(was[k], all), none));
    const concrete = and(grey, free), asphalt = minus(and(dark, free), grey);
    if (concrete.length) lay(c, 'tar', concrete, none);
    if (asphalt.length) lay(c, 'lot', asphalt, none);
    sum['m² paved'] += [...concrete, ...asphalt].reduce((s, r) => s + r.reduce((a, q, k) => a + q.X * r[(k + 1) % r.length].Y - q.Y * r[(k + 1) % r.length].X, 0) / 2, 0) / SC / SC;
    const on = (a, k, m = 1) => within(all, (a[k - (k % 4)] / Q) * SC * m, (a[k - (k % 4) + 1] / Q) * SC * m);
    for (const n of ['trees', 'stuff', 'lamps', 'cars', 'kerb']) if (c.s[n]) c.s[n] = c.s[n].filter((_, k, a) => !on(a, k));
  }
  const mark = [...(c.s.mark || [])], put = (a, b, w, paint) => { const m = [(a[0] + b[0]) / 2 - ox, (a[1] + b[1]) / 2 - oz]; if (m[0] >= 0 && m[1] >= 0 && m[0] < CHUNK && m[1] < CHUNK) mark.push(...[a[0] - ox, a[1] - oz, b[0] - ox, b[1] - oz].map((v) => Math.round(v * Q)), w, paint); };
  const dash = (l, on, gap, w, paint, o = 0) => { for (let k = 1; k < l.length; k++) { const [a, b] = [l[k - 1], l[k]], d = hyp(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / d, (b[1] - a[1]) / d], at = (s) => [a[0] + u[0] * s - u[1] * o, a[1] + u[1] * s + u[0] * o]; if (d > 0.1) for (let s = 0; s < d; s += on + gap) put(at(s), at(Math.min(d, s + on)), w, paint); } };
  for (const l of [...W.taxi, ...stands.map(({ nose: [x, z], h }) => [[x, z], [x - Math.cos(h) * 52, z - Math.sin(h) * 52]])]) if (hits(l, 5)) dash(l, 12, 0, LINE, YELLOW);
  for (const l of W.runways) if (hits(l, 40)) {
    dash(l, 30, 20, 90, WHITE), dash(l, 40, 0, 90, WHITE, 22), dash(l, 40, 0, 90, WHITE, -22);
    for (const [a, b] of [[l[0], l[1]], [l.at(-1), l.at(-2)]]) { const d = hyp(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; for (let k = 0; k < 12; k++) { const v = (k - 5.5) * 3.3 + Math.sign(k - 5.5) * 1.6, at = (s) => [a[0] + u[0] * s - u[1] * v, a[1] + u[1] * s + u[0] * v]; put(at(10), at(40), 180, WHITE); } }
  }
  c.s.mark = Int16Array.from(mark);
  for (const [k, a] of Object.entries(c.s)) if (a instanceof Float32Array || (a instanceof Int32Array && k !== 'cars')) c.s[k] = Int16Array.from(a, Math.round); // what `lay` of grounds.js leaves is for the page, not for a file
  const here = ([x, z]) => x >= ox && z >= oz && x < ox + CHUNK && z < oz + CHUNK, rows = air.filter(here).map(([, , r]) => r), own = waiting.filter(here);
  if (own.length) c.s.cars = Uint16Array.from([...(c.s.cars || []), ...own.flatMap(([x, z, h]) => [Math.round((x - ox) * Q), Math.round((z - oz) * Q), Math.round(((h + 2 * Math.PI) % (2 * Math.PI)) * 1000), CAB])]);
  if (rows.length) c.s.air = Int16Array.from(rows.flatMap(([kind, x, z, ...r]) => { const two = kind === KINDS.BRIDGE || kind === KINDS.FENCE; return [kind, Math.round((x - ox) * Q), Math.round((z - oz) * Q), ...(two ? [Math.round((r[0] - ox) * Q), Math.round((r[1] - oz) * Q), r[2]] : [Math.round(r[0] * 1000), 0, r[1]])]; }));
  // houses that the map took for flats
  for (let B = c.s.bld || [], p = 0; p < B.length; ) { const s = style.get(B[p + 3]); if (s !== undefined && B[p] !== 6) (B[p] = s), sum.houses++; let n = p + 6; for (let r = 0; r < B[p + 5]; r++) n += 1 + B[n] * 3; p = n; }
  (c.aired = 1), write(f, c), sum.pieces++;
}
console.log(JSON.stringify(sum));
