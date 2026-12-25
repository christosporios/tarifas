// The bridges and underpasses of the centre. The map was finished without them: its pieces have streets that cross in the plane where one of them really runs over the
// other. This works out how high every street is (bridges.mjs, from what levels.json says), builds the bridges and the cuttings (decks.mjs) and puts them into those pieces.
// Run it again after `npm run map`:  node tools/levels.mjs
//   src/game/lifts.js        how high the streets are, for the page and the city server
//   public/levels/c/*.bin    the pieces that are different now. public/map stays as it is, or everybody who comes back would download all of it again
import fs from 'node:fs';
import ClipperLib from 'clipper-lib';
import * as G from './geo.mjs';
import { lift } from './bridges.mjs';
import { CLOSED, ctDifference, ctIntersection, ctUnion, offset, op, orient, ribbons, SC, slice, toC, tree, triangles } from './clip.mjs';
import { decksOf, DECK_WALL, onGround, RAIL } from './decks.mjs';
import { readHeights } from './gentle.mjs';
import { liftAt, onStreet } from '../src/game/decks.js';
import { Nav } from '../src/game/nav.js';

const Q = 50, TO = SC / Q; // stored units per metre, and how many of clipper's go into one of them
const LAYERS = ['asphalt', 'walk', 'ped', 'grass', 'forest', 'pitch', 'water', 'rock', 'ground'], [ASPHALT, WALK, , GRASS, , , , , GROUND] = LAYERS.keys();
const ROUND = 2.2; // metres: as far beside a street that has left the ground the kerbs of the others may be different ones
const FLAT = 0.3; // metres up or down that whatever stands beside the street does not mind
const FOOT = 25; // metres along the street from the foot of a ramp: nobody parks there
const THINGS = [1.05, 0.75, 0.6, 0.5, 0.5, 0.9, 0.2, 0.3].map((far) => DECK_WALL + far); // metres: as far a scooter, a bin and so on reaches from its middle, see `stuff` in chunk-worker.mjs
const EVEN = 0.02; // metres: the seams between the triangles of the map

const at = (f) => new URL(`../${f}`, import.meta.url), read = (f) => JSON.parse(fs.readFileSync(at(f), 'utf8'));
const graph = read('public/map/graph.json'), nav = new Nav().read({ ...graph, lifts: [] }, null), H = G.makeHeight(readHeights(at('public/map/height.bin')));
const pairs = (flat, unit) => { const p = flat.slice(); G.fromSteps(p); return Array.from({ length: p.length / 2 }, (_, k) => [p[k * 2] / unit, p[k * 2 + 1] / unit]); };

// ---- how high the streets are
const stations = read('public/map/rail.json').open.filter((o) => o.up < 0).flatMap((o) => o.mid.map((v, k, a) => [v, a[k + 1]]).filter((_, k) => k % 2 === 0));
for (const e of nav.edges) e.tags = {};
for (const [x, z, layer] of read('tools/levels.json')) {
  const e = nav.nearest(x / 10, z / 10, 1, (e) => { const [mx, mz] = nav.at(e, e.len / 2); return Math.hypot(mx - x / 10, mz - z / 10) < 0.2; })?.e;
  if (e && layer < 0 && stations.some(([sx, sz]) => onStreet(e, sx, sz)[0] < e.hw)) continue; // the old line is as deep there as the street would be, and its trains can be seen
  if (e) (e.tags = { layer: String(layer) }), (e.roof = layer < 0);
  else console.log('no street any more at', x / 10, z / 10);
}
const tracks = [...graph.tram.lines.map((l) => pairs(l.pts, 100)), ...read('public/map/rail.json').tracks.map((t) => pairs(t, 10))];
if (process.argv.includes('--again') && fs.existsSync(at('src/game/lifts.js'))) for (const [i, up] of (await import('../src/game/lifts.js')).LIFTS) nav.edges[i].up = up.map((v) => v / 100); // only the pieces
else for (const [e, up] of lift(nav.edges, { fixed: () => false, tracks, names: nav.names, log: console.log })) e.up = up;
const lifted = nav.edges.filter((e) => e.up);
const save = (pieces) => fs.writeFileSync(at('src/game/lifts.js'), `// Written by tools/levels.mjs. The streets of the centre that run over or under others: [which, cm above the ground at so many places evenly from one end to the other]
export const LIFTS = ${JSON.stringify(lifted.map((e) => [e.i, e.up.map((v) => Math.round(v * 100))]))};
/** So many streets the centre has. With any other number this is not its map, or it has changed since. */
export const STREETS = ${nav.edges.length};
/** The pieces of the city that are in public/levels, and not in public/map. */
export const PIECES = '${pieces.join(' ')}';
`);

// ---- and the pieces they run through
const near = new G.Hash(50), pieces = new Set(), only = process.argv.find((a) => /^\d+_\d+$/.test(a));
for (const e of nav.edges) {
  const m = e.hw + e.walk + 3, xs = e.pts.map((p) => p[0]), zs = e.pts.map((p) => p[1]);
  near.insert(Math.min(...xs) - m, Math.min(...zs) - m, Math.max(...xs) + m, Math.max(...zs) + m, e);
}
for (const e of lifted) for (let s = 0, n = e.up.length - 1; s <= e.len; s += 2) {
  if (Math.abs(liftAt(e, s)) < 0.02 && Math.abs(liftAt(e, s + e.len / n)) < 0.02 && Math.abs(liftAt(e, s - e.len / n)) < 0.02) continue;
  const [x, z] = nav.at(e, s), m = e.hw + ROUND + 1;
  for (const u of [-m, m]) for (const v of [-m, m]) pieces.add(`${Math.floor((x + u - G.X0) / G.CHUNK)}_${Math.floor((z + v - G.Z0) / G.CHUNK)}`);
}

// ---- the lamps of the bridges, on their walls
const lamps = [];
for (const e of lifted) if (e.cls < 5) for (let s = 14, k = 0; s < e.len; s += 28, k++) {
  const u = liftAt(e, s), [x, z, dx, dz] = nav.at(e, s);
  if (u < 0.8) continue;
  for (const side of e.one || k % 2 ? [1, -1] : [-1, 1]) {
    const by = side * (e.hw + DECK_WALL - 0.15), px = x - dz * by, pz = z + dx * by;
    if (lifted.some((f) => { const [d, t] = onStreet(f, px, pz); return f !== e && d < f.hw + 0.8 && Math.abs(liftAt(f, t) - u) < 3; }) || lamps.some((l) => Math.hypot(l[0] - px, l[1] - pz) < 14 && Math.abs(l[3] - u) < 3)) continue;
    lamps.push([px, pz, Math.atan2(-dx * side, dz * side), u + RAIL]);
    break;
  }
}

const T = { i2: Int16Array, u2: Uint16Array, u4: Uint32Array };
function open(file) {
  const buf = fs.readFileSync(file), ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength), n = new DataView(ab).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(ab, 4, n)));
  return { ...head, s: Object.fromEntries(Object.entries(head.s).map(([k, [t, off, len]]) => [k, new T[t](ab, 4 + n + off, len)])) };
}
/** As tools/chunk-worker.mjs writes them. */
function write(file, c) {
  const s = {}, parts = [];
  let off = 0;
  for (const [k, a] of Object.entries(c.s)) {
    if (!a?.length) continue;
    s[k] = [a.BYTES_PER_ELEMENT === 4 ? 'u4' : a instanceof Uint16Array ? 'u2' : 'i2', off, a.length];
    const buf = Buffer.from(a.buffer, a.byteOffset, a.byteLength), pad = (4 - (buf.length % 4)) % 4;
    parts.push(buf, Buffer.alloc(pad));
    off += buf.length + pad;
  }
  let json = Buffer.from(JSON.stringify({ ...c, s }), 'utf8');
  json = Buffer.concat([json, Buffer.alloc((4 - (json.length % 4)) % 4, 32)]);
  const len = Buffer.alloc(4);
  len.writeUInt32LE(json.length);
  fs.writeFileSync(file, Buffer.concat([len, json, ...parts]));
}

const area = (r) => Math.abs(ClipperLib.Clipper.Area(r)) / SC / SC;
/** Without what is thinner than twice d: seams, and slivers along a kerb. */
const firm = (polys, d) => (polys.length ? offset(offset(polys, -d, CLOSED), d, CLOSED) : []);
const within = (polys, x, z) => polys.reduce((n, r) => n + G.pointInRing(x, z, r.map((p) => [p.X, p.Y])), 0) % 2 === 1;

/** One sort of ground, as triangles along the facets of the hills: more of them for what is there already. */
function lay(c, l, polys, stay) {
  const P = [...stay.P], I = [...stay.I], known = new Map();
  for (let v = 0; v < P.length; v += 2) known.set(P[v] * 65536 + P[v + 1], v / 2);
  const vert = (p) => { const x = Math.round(p[0] * Q), z = Math.round(p[1] * Q), k = x * 65536 + z; if (!known.has(k)) known.set(k, P.push(x, z) / 2 - 1); return known.get(k); };
  for (const { outer, holes } of tree(ctUnion, polys)) {
    const [out, ...inn] = [outer, ...holes].map((r) => r.map((p) => [p.X / SC, p.Y / SC]));
    for (const poly of [(p) => p[0], (p) => p[1], (p) => p[0] + p[1]].reduce((l, f) => slice(l, f, G.CELL), triangles(out, inn))) {
      const ids = poly.map(vert);
      for (let k = 2; k < ids.length; k++) {
        const [a, b, d] = [ids[0], ids[k - 1], ids[k]], turn = (P[b * 2] - P[a * 2]) * (P[d * 2 + 1] - P[a * 2 + 1]) - (P[b * 2 + 1] - P[a * 2 + 1]) * (P[d * 2] - P[a * 2]);
        if (turn) turn > 0 ? I.push(a, d, b) : I.push(a, b, d);
      }
    }
  }
  if (!I.length) return void (delete c.s[LAYERS[l] + 'P'], delete c.s[LAYERS[l] + 'I']);
  (c.s[LAYERS[l] + 'P'] = Int16Array.from(P)), (c.s[LAYERS[l] + 'I'] = P.length / 2 > 65535 ? Uint32Array.from(I) : Uint16Array.from(I));
}

/** The asphalt of these streets, as chunk-worker.mjs has it. */
function paved(edges, ox, oz) {
  const asphalt = ribbons(edges.map((e) => [toC(e.pts, ox, oz), e.hw]));
  if (!asphalt.length) return [];
  const closed = offset(offset(asphalt, 2, CLOSED), -2, CLOSED), gaps = offset(op(ctDifference, closed, asphalt), -0.32, CLOSED), islands = gaps.length ? offset(gaps, 0.32, CLOSED).filter((r) => area(r) > 7) : [];
  return islands.length ? op(ctDifference, closed, islands) : op(ctUnion, closed);
}

function patch(name) {
  const [i, j] = name.split('_').map(Number), ox = G.X0 + i * G.CHUNK, oz = G.Z0 + j * G.CHUNK, S = G.CHUNK, c = open(at(`public/map/c/${name}.bin`)), gone = {};
  const edges = [...near.query(ox - 40, oz - 40, ox + S + 40, oz + S + 40)].filter((e) => e.cls < 6 || e.up).sort((a, b) => a.i - b.i).map((e) => ({ ...e, ta: 0, tb: 0, sa: 0, sb: 0 }));
  const square = [[{ X: 0, Y: 0 }, { X: S * SC, Y: 0 }, { X: S * SC, Y: S * SC }, { X: 0, Y: S * SC }]];

  // ---- the ground as it was: what is far from the streets that leave it stays as it is, triangle by triangle
  const streets = onGround(edges), high = streets.filter((e) => e.high), low = streets.filter((e) => !e.high && e.cls < 6), strips = high.map((e) => [toC(e.pts, ox, oz), e.hw]);
  const R = op(ctIntersection, offset(ribbons(strips), ROUND, CLOSED), square), box = R.flat().reduce(([a, b, u, v], p) => [Math.min(a, p.X), Math.min(b, p.Y), Math.max(u, p.X), Math.max(v, p.Y)], [1e9, 1e9, -1e9, -1e9]);
  if (!R.length) return null;
  const was = LAYERS.map((l) => {
    const P = c.s[l + 'P'] || [], I = c.s[l + 'I'] || [], stay = { P: [], I: [] }, near = [], to = new Map(), keep = (v) => { if (!to.has(v)) to.set(v, stay.P.push(P[v * 2], P[v * 2 + 1]) / 2 - 1); return to.get(v); };
    for (let k = 0; k < I.length; k += 3) {
      const t = [I[k], I[k + 1], I[k + 2]], xs = t.map((v) => P[v * 2] * TO), zs = t.map((v) => P[v * 2 + 1] * TO);
      if (Math.max(...xs) < box[0] || Math.min(...xs) > box[2] || Math.max(...zs) < box[1] || Math.min(...zs) > box[3] || !op(ctIntersection, [orient(t.map((_, q) => ({ X: xs[q], Y: zs[q] })))], R).length) stay.I.push(...t.map(keep));
      else near.push(orient(t.map((_, q) => ({ X: xs[q], Y: zs[q] }))));
    }
    const all = near.length ? op(ctUnion, near) : [];
    return { stay, all, out: all.length ? op(ctDifference, all, R) : [], in: all.length ? op(ctIntersection, offset(offset(all, EVEN, CLOSED), -EVEN, CLOSED), R) : [] };
  });
  const land = op(ctUnion, was.flatMap((l) => l.in)), voids = firm(op(ctDifference, R, land), 0.15); // where the stairs of the metro go down
  const d = decksOf({ edges, clear: voids.map((r) => ({ rings: [r.map((p) => [p.X / SC + ox, p.Y / SC + oz])] })) }, ox, oz, H);

  // ---- and as it is without those streets. Where only they were a pavement goes on along the others, over a tunnel there is a lawn, and under a bridge bare ground
  const holes = [...d.holes, ...voids], minus = (a, ...b) => { const l = b.flat(); return a.length && l.length ? op(ctDifference, a, l) : a; }, and = (a, b) => (a.length && b.length ? op(ctIntersection, a, b) : []);
  const road = minus(and(and(paved(low, ox, oz), R), land), voids), fresh = LAYERS.map((_, l) => (l === ASPHALT ? road : minus(was[l].in, road)));
  const free = firm(minus(was[ASPHALT].in, road), 0.05), beside = and(free, op(ctUnion, [...ribbons(low.map((e) => [toC(e.pts, ox, oz), e.hw + e.walk])), ...(road.length ? offset(road, 1.6, CLOSED) : [])]));
  const rest = minus(free, beside), lawn = firm(and(rest, d.roofed), 0.8);
  fresh[WALK] = fresh[WALK].concat(beside), fresh[GRASS] = fresh[GRASS].concat(lawn), fresh[GROUND] = fresh[GROUND].concat(minus(rest, lawn));
  LAYERS.forEach((_, l) => lay(c, l, op(ctUnion, was[l].out, minus(fresh[l].length ? op(ctUnion, fresh[l]) : [], holes)), was[l].stay));

  // ---- kerbs: the old ones outside, and new ones round the asphalt that is left
  const K = c.s.kerb || [], kerb = [], inR = (x, z) => within(R, x, z), put = (a, b) => kerb.push(...[...a, ...b].map((v) => Math.round((v / SC) * Q)));
  for (let k = 0; k < K.length; k += 4) {
    const a = [K[k] * TO, K[k + 1] * TO], b = [K[k + 2] * TO, K[k + 3] * TO], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 25)), p = (t) => a.map((v, q) => v + ((b[q] - v) * t) / n);
    if (Math.max(a[0], b[0]) < box[0] || Math.min(a[0], b[0]) > box[2] || Math.max(a[1], b[1]) < box[1] || Math.min(a[1], b[1]) > box[3]) { kerb.push(K[k], K[k + 1], K[k + 2], K[k + 3]); continue; }
    let from = null;
    for (let q = 0; q <= n; q++) { const out = q < n && !inR(...p(q + 0.5)); if (out) from ??= q; else if (from !== null) put(p(from), p(q)), (from = null); }
  }
  const left = minus(road, holes), hole = holes.length ? op(ctUnion, holes) : [];
  for (const { outer, holes: inner } of left.length ? tree(ctUnion, left) : []) for (const r of [outer, ...inner]) r.forEach((p, k) => {
    const o = r[(k + 1) % r.length], l = Math.hypot(o.X - p.X, o.Y - p.Y), n = Math.max(1, Math.ceil(l / 100)), on = (t) => [p.X + ((o.X - p.X) * t) / n, p.Y + ((o.Y - p.Y) * t) / n], side = [(o.Y - p.Y) / l, -(o.X - p.X) / l];
    let from = null;
    for (let q = 0; q <= n; q++) {
      const [x, z] = on(Math.min(q + 0.5, n)), u = x + side[0] * 6, v = z + side[1] * 6, edge = u < 0 || v < 0 || u > S * SC || v > S * SC;
      const step = q < n && !edge && !within(hole, u, v) && (inR(u, v) || !within(was[ASPHALT].out, u, v)); // not where the road goes on
      if (step) from ??= q;
      else if (from !== null) facets(on(from), on(q)).forEach(([a, b]) => put(a, b)), (from = null);
    }
  });
  c.s.kerb = Int16Array.from(kerb);

  // ---- paint, and everything that stood there
  const X = (v) => ox + v / Q, Z = (v) => oz + v / Q;
  /** The street up there or down there that has x, z on it, or no more than m metres beside it: [street, how high it is there]. */
  const on = (x, z, m = 0, least = FLAT) => { let best = null, far = m; for (const e of high) { const [t, s] = onStreet({ pts: e.pts, cum: cumOf(e) }, x, z), up = liftAt(e.whole, e.from + s); if (t - e.hw < far && Math.abs(up) >= least) (far = t - e.hw), (best = [e, up]); } return best; };
  const M = c.s.mark || [], mark = [], markHigh = [], cos = (e, x, z, dx, dz) => { const [t, s] = onStreet({ pts: e.pts, cum: cumOf(e) }, x, z), [, , ux, uz] = nav.at({ ...e, cum: cumOf(e) }, s); return t < e.hw + 0.4 ? Math.abs(ux * dx + uz * dz) : -1; };
  for (let k = 0; k < M.length; k += 6) {
    const ax = X(M[k]), az = Z(M[k + 1]), bx = X(M[k + 2]), bz = Z(M[k + 3]), x = (ax + bx) / 2, z = (az + bz) / 2, l = Math.hypot(bx - ax, bz - az) || 1, across = M[k + 4] === 40, row = M.slice(k, k + 6);
    let best = across ? 2 : -1, own = null;
    if (inR((x - ox) * SC, (z - oz) * SC)) for (const e of streets) { if (e.cls > 5) continue; const v = cos(e, x, z, (bx - ax) / l, (bz - az) / l); if (v >= 0 && (across ? v < best : v > best)) (best = v), (own = e); }
    if (!own?.high) { if (on(x, z, 0.35, 0.02) && !within(d.roofed, (x - ox) * SC, (z - oz) * SC) && !on(x, z, 0.35, 3.2)) count(gone, 'marks'); else mark.push(...row); continue; }
    const up = (px, pz) => d.up(own.whole, px, pz), a = up(ax, az), b = up(bx, bz);
    if (M[k + 4] === 50 && Math.max(Math.abs(a), Math.abs(b)) > FLAT) { count(gone, 'zebra bars'); continue; }
    markHigh.push(...row, Math.round(a * 100), Math.round(b * 100));
  }
  c.s.mark = Int16Array.from(mark);
  /** Is it on a street, or parked beside it, that goes up or down only a few metres further on? */
  const foot = (x, z) => high.some((e) => { const [t, s] = onStreet({ pts: e.pts, cum: cumOf(e) }, x, z), near = (d) => Math.abs(liftAt(e.whole, e.from + s + d)) >= FLAT; if (t - e.hw > 1.6) return false; for (let d = -FOOT; d <= FOOT; d += 5) if (near(d)) return true; return false; });
  const keep = (S, n, what, m, also) => { if (!S) return S; const out = []; for (let k = 0; k < S.length; k += n) { if (on(X(S[k]), Z(S[k + 1]), m[S[k + 3]] ?? m) || (also ? also(X(S[k]), Z(S[k + 1])) : on(X(S[k]), Z(S[k + 1]), 0.1, 0)) || (d.filled.length && within(d.filled, S[k] * TO, S[k + 1] * TO))) count(gone, what); else out.push(...S.slice(k, k + n)); } return S.constructor.from(out); };
  c.s.cars = keep(c.s.cars, 4, 'parked cars', 1.6, foot), c.s.trees = keep(c.s.trees, 4, 'trees', DECK_WALL + 0.5), c.s.stuff = keep(c.s.stuff, 4, 'things on the pavement', THINGS), c.s.lamps = keep(c.s.lamps, 4, 'lamps', DECK_WALL + 0.15), c.s.signals = keep(c.s.signals, 5, 'traffic lights', DECK_WALL);
  const mine = lamps.filter(([x, z]) => x >= ox && x < ox + G.CHUNK && z >= oz && z < oz + G.CHUNK && !within(d.filled, (x - ox) * SC, (z - oz) * SC));
  if (mine.length) c.s.lamps = Int16Array.from([...(c.s.lamps || []), ...mine.flatMap(([x, z, a, up]) => [Math.round((x - ox) * Q), Math.round((z - oz) * Q), Math.round(a * 1000), 10 + Math.round(up * Q)])]);
  const W = c.s.wires || [], wires = [];
  for (let k = 0; k < W.length; k += 6) { if (on(X((W[k] + W[k + 3]) / 2), Z((W[k + 1] + W[k + 4]) / 2), 0.5)) count(gone, 'trolley wires'); else wires.push(...W.slice(k, k + 6)); }
  c.s.wires = Int16Array.from(wires);
  for (const [l, m] of [['signs', 0.3], ['traffic', DECK_WALL + 0.2], ['kiosks', 2], ['halts', 1]]) c[l] = c[l].filter((s) => !on(X(s[0]), Z(s[1]), m) || (count(gone, l), false));

  if (d.pos.length) Object.assign(c.s, { deckP: Int16Array.from(d.pos), deckI: d.pos.length / 4 > 65535 ? Uint32Array.from(d.idx) : Uint16Array.from(d.idx), rails: Int16Array.from(d.rails) });
  if (markHigh.length) c.s.markHigh = Int16Array.from(markHigh);
  if (d.dark.length) c.s.dark = Int16Array.from(d.dark);
  return { c, gone, triangles: d.idx.length / 3 };
}
const count = (o, k) => (o[k] = (o[k] || 0) + 1);
function cumOf(e) {
  if (e.own) return e.own;
  e.own = [0];
  for (let k = 1; k < e.pts.length; k++) e.own.push(e.own[k - 1] + Math.hypot(e.pts[k][0] - e.pts[k - 1][0], e.pts[k][1] - e.pts[k - 1][1]));
  return e.own;
}
/** A line cut where the facets of the ground meet, so that a kerb hugs it. In clipper's units. */
function facets(a, b) {
  const ts = [0, 1], cell = G.CELL * SC;
  for (const f of [(p) => p[0], (p) => p[1], (p) => p[0] + p[1]]) { const u = f(a), v = f(b); for (let k = Math.floor(Math.min(u, v) / cell) + 1; k * cell < Math.max(u, v); k++) ts.push((k * cell - u) / (v - u)); }
  ts.sort((x, y) => x - y);
  const p = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  return ts.slice(1).flatMap((t, k) => (t - ts[k] < 1e-5 ? [] : [[p(ts[k]), p(t)]]));
}

const out = at('public/levels/c/'), done = [], all = {}, there = new Set(read('public/map/index.json').map(([i, j]) => `${i}_${j}`));
if (!only) fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
let tris = 0;
for (const name of only ? [only] : [...pieces].filter((p) => there.has(p)).sort()) {
  const r = patch(name);
  if (!r) continue;
  write(new URL(`${name}.bin`, out), r.c);
  done.push(name), (tris += r.triangles);
  for (const [k, n] of Object.entries(r.gone)) all[k] = (all[k] || 0) + n;
}
console.log(done.length, 'pieces,', tris, 'triangles of bridges and tunnels. Gone from the streets that left the ground:', Object.entries(all).map(([k, n]) => `${n} ${k}`).join(', '));
if (!only) save(done);
