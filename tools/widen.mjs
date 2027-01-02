// The map builder makes every block of a street as wide as the gap between the houses on both sides of its middle, the same to the left and to the right. Where the houses of one side stand closer to that line, an avenue with three lanes got five metres
// for a block, though there was a pavement of five more on the other side: three cars beside each other were inside each other there. This gives such blocks the room that there is: their middle moves over, and the kerb goes back.
// It works on the map as it is, and finds little to do where it has already been.  node tools/widen.mjs   (CITY_ID=thessaloniki for the other city)
//   graph.json, stops.json   where the street and its junctions are, how wide it is, where people walk beside it
//   c/*.bin                  asphalt, pavement and kerb, the lines, and whatever stood where the road is now
// Run it after tools/build-map.mjs and tools/levels.mjs, and all tools that look for the kerb after it: dividers, aside, measured, poles, halfup, straight, avenues, small-map, pieces.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import ClipperLib from 'clipper-lib';
import { ROADS } from '#here';
import { CLOSED, ctDifference, ctIntersection, ctUnion, offset, op, orient, ribbons, SC, toC, tree, triangles } from './clip.mjs';
import { CELL, CHUNK, Hash, X0, Z0 } from './geo.mjs';
import { SHEETS } from '../src/game/sheets.js';
import { gone, up } from '../src/world/halfup.js';
import { kept, lines, open, Town, tracks, whole, write } from './halfup.mjs';
import { PLACE } from './cities/index.mjs';
import { inPublic } from './whole.mjs';

const Q = 50;
const NARROW = [2.35, 2.6], GOOD = 2.9, RIM = 0.25; // metres: a lane that is too narrow, on most streets and where three or more go the same way; one as wide as it should be; and what stays free at each kerb
const WALK = 1, LEDGE = 0.3, STRIP = 1.4, LEAST = 0.3; // metres: of pavement that stay before a house, and at the end of the next street, that only bends over; of the island between the two halves of an avenue, and that a street has to win, or it is not worth it
const FAR = 16, STEP = 3; // metres: how far to each side we look for a wall, and from one place that we look at to the next
const RUN = 40; // metres in which a street beside such a block comes back to where it was
const NOTCH = 0.5; // metres: half of a gap in the new asphalt that is filled
const CLEAR = { trees: 0.5, stuff: 0.45, lamps: 0.3, signals: 0.35, signs: 0.3, traffic: 0.4, kiosks: 1.2 }; // metres from the kerb to the middle of what has to move back. Parked cars just go: tools/halfup.mjs puts others there
const RAILED = new Map(ROADS.narrow);
const hyp = Math.hypot, sum = (l) => l.reduce((a, b) => a + b, 0);
const seg = (x, z, [ax, az], [bx, bz]) => { const dx = bx - ax, dz = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); return hyp(ax + dx * t - x, az + dz * t - z); };
/** A street by its points: where one is s metres along it, and how far along and how far to the right of it a place is. */
export function course(pts) {
  const cum = [0];
  for (let k = 1; k < pts.length; k++) cum.push(cum[k - 1] + hyp(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
  const len = cum.at(-1);
  return {
    pts, cum, len,
    at(s) { let k = 1; while (k < pts.length - 1 && cum[k] < s) k++; const [ax, az] = pts[k - 1], [bx, bz] = pts[k], l = cum[k] - cum[k - 1] || 1, dx = (bx - ax) / l, dz = (bz - az) / l, t = s - cum[k - 1]; return [ax + dx * t, az + dz * t, dx, dz]; },
    of(x, z) { let best = null; for (let k = 1; k < pts.length; k++) { const [ax, az] = pts[k - 1], [bx, bz] = pts[k], l = cum[k] - cum[k - 1] || 1, dx = (bx - ax) / l, dz = (bz - az) / l, s = Math.min(l, Math.max(0, (x - ax) * dx + (z - az) * dz)), d = hyp(ax + dx * s - x, az + dz * s - z); if (!best || d < best.d) best = { d, s: cum[k - 1] + s, o: (z - az) * dx - (x - ax) * dz, in: s > 0 || k > 1, out: s < l || k < pts.length - 1 }; } return best; },
  };
}
/** Metres from x, z along nx, nz to the first wall. */
function ray(town, x, z, nx, nz) {
  const ex = x + nx * FAR, ez = z + nz * FAR, seen = new Set([0, 0.5, 1].map((t) => `${Math.floor((x + nx * FAR * t - X0) / CHUNK)}_${Math.floor((z + nz * FAR * t - Z0) / CHUNK)}`));
  let d = FAR;
  for (const k of seen) {
    const p = town.piece(...k.split('_').map(Number));
    for (const w of p?.walls.query(Math.min(x, ex), Math.min(z, ez), Math.max(x, ex), Math.max(z, ez)) || []) {
      const rx = ex - x, rz = ez - z, sx = w[2] - w[0], sz = w[3] - w[1], D = rx * sz - rz * sx;
      if (Math.abs(D) < 1e-9) continue;
      const t = ((w[0] - x) * sz - (w[1] - z) * sx) / D, u = ((w[0] - x) * rz - (w[1] - z) * rx) / D;
      if (t > 0 && t < 1 && u >= 0 && u <= 1) d = Math.min(d, t * FAR);
    }
  }
  return d;
}
/** Half as wide as PLACE.wide says that a street with both directions is there: { names, box: [west, north, east, south], hw }. */
export const said = (nav, e) => { const [x, z] = nav.at(e, e.len / 2); return e.up ? 0 : (PLACE.wide?.find(({ names, one = false, box: [w, n, o, s] }) => one === !!e.one && names.test(nav.names[e.name]?.[0] || '') && x > w && x < o && z > n && z < s)?.hw ?? 0); };
/** The blocks that get wider: { e, hw: half as wide as they will be, shift: metres to the right }. least: metres that such a block has to win. */
export function narrow(nav, town, least = LEAST) {
  const still = kept(nav), rails = tracks(nav), by = new Map(), fixed = (e) => RAILED.has(e.i) || still.has(e) || [e.a, e.b].some((k) => nav.nodes[k].all.some((o) => o.up)); // up: bridges and ramps
  /** How far the kerb of a street may be from its middle on the right and on the left, between two places along it. Nothing if a tram runs there. */
  const room = (e, from, to) => {
    const line = course(e.pts), sides = [[], []];
    for (let s = from; s <= to + 1e-6; s += Math.min(STEP, Math.max(0.5, to - from))) {
      const [x, z, dx, dz] = line.at(s), R = e.hw + 4;
      if (rails.query(x - R, z - R, x + R, z + R).size) return null;
      const free = [ray(town, x, z, -dz, dx), ray(town, x, z, dz, -dx)];
      // another street beside this one ends at its kerb, where that is now
      for (const { e: o, k } of nav.hash.query(x - FAR, z - FAR, x + FAR, z + FAR)) {
        if (o === e || o.cls > 5 || [o.a, o.b].some((v) => v === e.a || v === e.b)) continue;
        const [ax, az] = o.pts[k - 1], [bx, bz] = o.pts[k], l = hyp(bx - ax, bz - az) || 1, along = ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / l;
        if (along < 0 || along > l || Math.abs(((bx - ax) * dx + (bz - az) * dz) / l) < 0.7) continue;
        const wider = by.get(o), other = (bx - ax) * dx + (bz - az) * dz < 0, aside = (az + ((bz - az) * along) / l - z) * dx - (ax + ((bx - ax) * along) / l - x) * dz, side = aside > 0 ? 0 : 1;
        if (Math.abs(aside) > 1) free[side] = Math.min(free[side], Math.abs(aside) - (wider ? wider.hw + wider.shift * (other === aside > 0 ? 1 : -1) : o.hw) + WALK - STRIP);
      }
      free.forEach((v, k) => sides[k].push(v));
    }
    return sides.map((l) => l.sort((a, b) => a - b)[Math.floor(l.length * 0.15)] - WALK);
  };
  for (const e of nav.edges) {
    const n = e.fwd.length, end = Math.min(STEP, e.len / 3), real = said(nav, e);
    if (real ? e.hw > real - 0.05 : !e.main || e.cls > 3 || (n < 2 && (!PLACE.both || e.one)) || (2 * e.hw - e.kerbside - e.kerbleft) / (e.one ? n : 2 * n) >= (n < 2 ? PLACE.both : NARROW[+(e.one && n > 2)]) || fixed(e)) continue;
    const [right, left] = room(e, end, e.len - end) || [0, 0], want = real || (e.one ? n / 2 : n) * GOOD + RIM + (e.kerbside + e.kerbleft) / 2;
    if (Math.min(want, (right + left) / 2) < e.hw + least) continue;
    // the street that it goes on into bends over to it, as far as it has room itself
    let lo = -FAR, hi = FAR;
    for (const v of [e.a, e.b]) {
      const c = course(e.pts), [, , dx, dz] = c.at(e.a === v ? 0.1 : c.len - 0.1);
      for (const o of nav.nodes[v].all) {
        const d = course(o.pts), first = o.a === v, [, , ux, uz] = d.at(first ? 0.1 : d.len - 0.1), turn = ux * dx + uz * dz, over = Math.min(RUN / 2, d.len);
        if (o === e || by.has(o) || o.cls > 3 || Math.abs(turn) < 0.8) continue;
        const [r, l] = (!fixed(o) && room(o, first ? Math.min(1, over) : d.len - over, first ? over : d.len - Math.min(1, over))) || [0, 0], most = [Math.max(0, r + WALK - LEDGE - o.hw), Math.max(0, l + WALK - LEDGE - o.hw)];
        if (turn < 0) most.reverse();
        (hi = Math.min(hi, most[0])), (lo = Math.max(lo, -most[1]));
      }
    }
    const best = Math.min(hi, Math.max(lo, (right - left) / 2)), hw = Math.floor(Math.min(want, right - best, left + best) * 10 + 1e-6) / 10;
    if (hw < e.hw + least) continue;
    by.set(e, { e, hw, shift: Math.min(hi, right - hw, Math.max(lo, hw - left, 0)), right, left });
  }
  return [...by.values()];
}

/** Avenues whose two directions lie too far apart, because the map gives them no hard shoulder: PLACE.shoulders has [names, half as wide as each is]. The kerb on the right stays where it is, the one towards the strip in the middle moves. */
export const shoulders = (nav) => nav.edges.flatMap((e) => {
  const [, hw] = (e.one && !e.up && e.cls < 3 && PLACE.shoulders?.find(([names]) => names.test(nav.names[e.name]?.[0] || ''))) || [], shift = e.hw - hw, side = e.hw + e.walk - WALK;
  return shift < -0.05 ? [{ e, hw, shift, right: side, left: side - 2 * shift }] : [];
});

/** The line of a street, so many metres further to the right. */
const beside = ({ pts }, o) => pts.map(([x, z], k) => { const [a, b] = [pts[Math.max(0, k - 1)], pts[Math.min(pts.length - 1, k + 1)]], l = hyp(b[0] - a[0], b[1] - a[1]) || 1; return [x - ((b[1] - a[1]) / l) * o, z + ((b[0] - a[0]) / l) * o]; });
/** Lays the asphalt, the pavement and the kerb of some streets anew in the pieces of the map, moves back or takes away what stood there, and paints their lines where the lanes are now.
    nav: with the streets as they will be. by: how each of those that got wider is now, by street. walks: metres of pavement on its right and on its left, if that is not `walk` on both sides.
    old: what they and those beside them were, `course` and { hw, lines, walk, sides }. nodes: junctions that have moved. touched: all streets that are different, paved: those to be laid. fill: m² of an island that becomes asphalt. */
export function lay(nav, town, { by, old, nodes, touched, paved, fill = 0 }) {
  /** How far a place is from the nearest asphalt of a street, less than nothing on it. */
  const off = (x, z) => [...nav.hash.query(x - 14, z - 14, x + 14, z + 14)].reduce((d, { e, k }) => (e.cls > 5 ? d : Math.min(d, seg(x, z, e.pts[k - 1], e.pts[k]) - e.hw)), 14);
  const inside = (x, z) => town.gap(x, z) <= 0;

  // ---------------------------------------------------------------- where a line goes that somebody painted there
  const was = new Hash(30);
  for (const [e, c] of old) for (let k = 1; k < c.pts.length; k++) { const [a, b] = [c.pts[k - 1], c.pts[k]], m = c.hw; was.insert(Math.min(a[0], b[0]) - m, Math.min(a[1], b[1]) - m, Math.max(a[0], b[0]) + m, Math.max(a[1], b[1]) + m, e); }
  const owner = (x, z) => { let best = null; for (const e of was.query(x, z, x, z)) { const c = old.get(e), q = c.of(x, z); if (q.d <= c.hw + 0.1 && q.s > 0.3 && q.s < c.len - 0.3 && (!best || q.d - c.hw < best.q.d - best.c.hw)) best = { e, c, q }; } return best; };
  /** How much further from a junction the kerb of the street across is now. */
  const back = (e, n) => { const c = old.get(e), [, , dx, dz] = c.at(e.a === n ? 0.1 : c.len - 0.1); return Math.max(0, ...nav.nodes[n].all.map((o) => { if (o === e || !by.has(o)) return 0; const d = old.get(o), [, , ux, uz] = d.at(o.a === n ? 0.1 : d.len - 0.1), sin = Math.abs(dx * uz - dz * ux); return sin < 0.4 ? 0 : (o.hw - d.hw) / sin; })); };
  const goes = (e, c, q) => {
    const now = course(e.pts), first = q.s < c.len / 2, s = first ? q.s + (nodes.has(e.a) && q.s < 16 ? back(e, e.a) : 0) : now.len - (c.len - q.s) - (nodes.has(e.b) && c.len - q.s < 16 ? back(e, e.b) : 0), [x, z, dx, dz] = now.at(s);
    // between the lines, and from the outer ones to the kerbs, everything keeps its place
    const from = [-c.hw, ...c.lines.toSorted((a, b) => a - b), c.hw], to = [-e.hw, ...lines(e).toSorted((a, b) => a - b), e.hw];
    let k = 1; while (k < from.length - 1 && q.o > from[k]) k++;
    const o = to[k - 1] + ((to[k] - to[k - 1]) * (q.o - from[k - 1])) / (from[k] - from[k - 1] || 1);
    return [x - dz * o, z + dx * o, dx, dz, s];
  };

  // ---------------------------------------------------------------- the pieces
  const changed = new Set();
  for (const e of paved) { const xs = e.pts.map((p) => p[0]), zs = e.pts.map((p) => p[1]), m = e.hw + 8; for (let i = Math.floor((Math.min(...xs) - m - X0) / CHUNK); i <= Math.floor((Math.max(...xs) + m - X0) / CHUNK); i++) for (let j = Math.floor((Math.min(...zs) - m - Z0) / CHUNK); j <= Math.floor((Math.max(...zs) + m - Z0) / CHUNK); j++) changed.add(`${i}_${j}`); }
  let m2 = 0, moved = 0, away = 0, painted = 0;
  for (const key of changed) for (const file of town.files.get(key) || []) {
    const c = open(file), { s } = c, [i, j] = key.split('_').map(Number), ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, S = CHUNK * SC, square = [[{ X: 0, Y: 0 }, { X: S, Y: 0 }, { X: S, Y: S }, { X: 0, Y: S }]];
    const near = paved.filter((e) => e.pts.some(([x, z], k) => { const [a, b] = e.pts[Math.max(0, k - 1)]; return Math.max(x, a) > ox - 20 && Math.min(x, a) < ox + CHUNK + 20 && Math.max(z, b) > oz - 20 && Math.min(z, b) < oz + CHUNK + 20; }));
    if (!near.length || !s.asphaltI) continue;
    const tris = (name) => { const P = s[name + 'P'], I = s[name + 'I'] || [], out = []; for (let k = 0; k < I.length; k += 3) out.push([0, 1, 2].map((q) => ({ X: P[I[k + q] * 2] * 2, Y: P[I[k + q] * 2 + 1] * 2 }))); return out; }; // Q to SC
    const box = (list) => { const b = [1e9, 1e9, -1e9, -1e9]; for (const r of list) for (const p of r) (b[0] = Math.min(b[0], p.X)), (b[1] = Math.min(b[1], p.Y)), (b[2] = Math.max(b[2], p.X)), (b[3] = Math.max(b[3], p.Y)); return b; };
    const road = ribbons(near.map((e) => [toC(e.pts, ox, oz), e.hw])), reach = box(road), hits = (t, m = 200) => { const b = box([t]); return b[0] < reach[2] + m && b[2] > reach[0] - m && b[1] < reach[3] + m && b[3] > reach[1] - m; };
    const before = op(ctUnion, offset(tris('asphalt').filter((t) => hits(t)).map((t) => orient(t)), 0.01, CLOSED));
    // no slits between the new asphalt and the old
    const fresh = op(ctIntersection, op(ctDifference, offset(offset(op(ctUnion, road, before), NOTCH, CLOSED), -NOTCH, CLOSED), before), offset(road, 1.5, CLOSED));
    if (fill) for (const { holes } of tree(ctUnion, [...road, ...fresh, ...before])) for (const r of holes) if (Math.abs(ClipperLib.Clipper.Area(r)) < fill * SC * SC) fresh.push(ClipperLib.Clipper.Orientation(r) ? r : r.toReversed());
    const A = op(ctIntersection, offset(offset([...road, ...fresh, ...before], 0.06, CLOSED), -0.06, CLOSED), offset(road, 1.5, CLOSED)), W = ribbons(near.flatMap((e) => (by.get(e)?.walks ? by.get(e).walks.flatMap((w, k) => (w ? [[toC(beside(e, (k ? -1 : 1) * (e.hw + w) / 2), ox, oz), (e.hw + w) / 2]] : [])) : [[toC(e.pts, ox, oz), e.hw + e.walk]])));
    const add = { asphalt: [], walk: [] }, put = (list, polys) => { for (const { outer, holes } of polys) for (const t of triangles(outer.map((p) => [p.X, p.Y]), holes.map((h) => h.map((p) => [p.X, p.Y])))) list.push(t); };
    // every triangle and every bit of the kerb lies in one cell of the ground, so only the road in that cell matters
    const cells = (poly) => { const known = new Map(), C = CELL * SC; return (ps) => { const [x0, y0, x1, y1] = box([ps]), u = Math.floor((x0 + x1) / 2 / C), v = Math.floor((y0 + y1) / 2 / C), k = `${u}_${v}`; if (x0 < u * C - 3 || y0 < v * C - 3 || x1 > (u + 1) * C + 3 || y1 > (v + 1) * C + 3) return poly; if (!known.has(k)) { const [a, b, c, d] = [u * C - 9, v * C - 9, (u + 1) * C + 9, (v + 1) * C + 9]; known.set(k, op(ctIntersection, poly, [[{ X: a, Y: b }, { X: c, Y: b }, { X: c, Y: d }, { X: a, Y: d }]])); } return known.get(k); }; };
    const roadIn = cells(A), bothIn = cells(op(ctUnion, A, W)), edgeIn = cells(offset(A, 0.3, CLOSED)), sections = {}; // an island stays green
    for (const name of ['walk', 'ped', 'ground', 'grass', 'forest', 'rock', 'pitch']) {
      if (!s[name + 'I']) continue;
      const stay = (sections[name] = []);
      for (const t of tris(name)) {
        const T = [orient(t)];
        const R = hits(t) ? roadIn(t) : [], both = hits(t) && name !== 'walk' && name !== 'ped' ? (name === 'grass' ? edgeIn : bothIn)(t) : R;
        if (!both.length || !op(ctIntersection, T, both).length) { stay.push(t.map((p) => [p.X, p.Y])); continue; }
        put(add.asphalt, tree(ctIntersection, T, R)), put(stay, tree(ctDifference, T, both));
        if (both !== R) put(add.walk, tree(ctDifference, op(ctIntersection, T, both), R));
      }
    }
    sections.asphalt = tris('asphalt').map((t) => t.map((p) => [p.X, p.Y])).concat(add.asphalt), (sections.walk ??= []).push(...add.walk);
    m2 += sum(add.asphalt.map(([a, b, d]) => Math.abs((b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0])) / 2)) / SC / SC;
    for (const [name, list] of Object.entries(sections)) {
      const at = new Map(), pos = [], idx = [], vert = ([x, y]) => { const u = Math.round((x * Q) / SC), v = Math.round((y * Q) / SC), k = u * 65536 + v; let n = at.get(k); if (n === undefined) at.set(k, (n = pos.length / 2)), pos.push(u, v); return n; };
      for (const t of list) { let [a, b, d] = t.map(vert); if (a === b || b === d || a === d) continue; const cross = (pos[b * 2] - pos[a * 2]) * (pos[d * 2 + 1] - pos[a * 2 + 1]) - (pos[b * 2 + 1] - pos[a * 2 + 1]) * (pos[d * 2] - pos[a * 2]); if (cross) idx.push(a, ...(cross > 0 ? [d, b] : [b, d])); }
      (s[name + 'P'] = Int16Array.from(pos)), (s[name + 'I'] = pos.length / 2 > 65535 ? Uint32Array.from(idx) : Uint16Array.from(idx));
    }
    // the kerb beside the new road: the edge of all asphalt there. Further off the old one stays. The road is to the right of every kerb
    const K = [], line = (path, clip, type) => { const v = new ClipperLib.Clipper(), out = new ClipperLib.PolyTree(); v.AddPath(path, ClipperLib.PolyType.ptSubject, false), v.AddPaths(clip, ClipperLib.PolyType.ptClip, true); v.Execute(type, out, ClipperLib.PolyFillType.pftNonZero, ClipperLib.PolyFillType.pftNonZero); return ClipperLib.Clipper.OpenPathsFromPolyTree(out); };
    const close = offset(A, 0.3, CLOSED), here = cells(close), rim = (p, q) => ['X', 'Y'].some((k) => (p[k] <= 2 && q[k] <= 2) || (p[k] >= S - 2 && q[k] >= S - 2));
    const facets = (a, b) => { const ts = [0, 1]; for (const f of [(p) => p.X, (p) => p.Y, (p) => p.X + p.Y]) { const u = f(a) / SC, v = f(b) / SC; for (let k = Math.floor(Math.min(u, v) / CELL) + 1; k * CELL < Math.max(u, v); k++) ts.push((k * CELL - u) / (v - u)); } ts.sort((x, y) => x - y); for (let k = 1; k < ts.length; k++) if (ts[k] - ts[k - 1] > 1e-5) K.push(...[ts[k - 1], ts[k]].flatMap((t) => [((a.X + (b.X - a.X) * t) * Q) / SC, ((a.Y + (b.Y - a.Y) * t) * Q) / SC].map(Math.round))); };
    /** The same way round as the line it comes from. */
    const same = (l, a, b) => { for (const p of l) { const f = p[0], g = p.at(-1), fwd = (g.X - f.X) * (b.X - a.X) + (g.Y - f.Y) * (b.Y - a.Y) >= 0, q = fwd ? p : p.toReversed(); for (let k = 1; k < q.length; k++) facets(q[k - 1], q[k]); } };
    for (let k = 0; k < s.kerb.length; k += 4) { const a = { X: s.kerb[k] * 2, Y: s.kerb[k + 1] * 2 }, b = { X: s.kerb[k + 2] * 2, Y: s.kerb[k + 3] * 2 }; if (!hits([a, b])) K.push(...s.kerb.subarray(k, k + 4)); else same(line([a, b], here([a, b]), ctDifference), a, b); }
    for (const { outer, holes } of tree(ctUnion, offset(offset(A.concat(before), 0.06, CLOSED), -0.06, CLOSED))) for (const r of [outer, ...holes]) r.forEach((p, k) => { const q = r[(k + 1) % r.length]; if (!rim(p, q)) for (const l of line([p, q], op(ctIntersection, close, square), ctIntersection)) same([l], p, q); });
    s.kerb = Int16Array.from(K);

    // what is painted: with its street. Zebras get as many stripes as the street is wide now
    if (s.mark) {
      const M = [], zebras = new Map(), one = (x0, z0, x1, z1, w, type) => { M.push(...[x0 - ox, z0 - oz, x1 - ox, z1 - oz].map((v) => Math.round(v * Q)), w, type); };
      for (let k = 0; k < s.mark.length; k += 6) {
        const [x0, z0, x1, z1] = [...s.mark.subarray(k, k + 4)].map((v, n) => v / Q + (n % 2 ? oz : ox)), w = s.mark[k + 4], type = s.mark[k + 5], o = owner((x0 + x1) / 2, (z0 + z1) / 2);
        if (!o) { M.push(...s.mark.subarray(k, k + 6)); continue; }
        const [, , dx, dz] = o.c.at(o.q.s), l = hyp(x1 - x0, z1 - z0) || 1, along = Math.abs((x1 - x0) * dx + (z1 - z0) * dz) / l > 0.7;
        painted++;
        if (w === 50 && type === 0 && along && by.has(o.e)) { const all = zebras.get(o.e) || zebras.set(o.e, []).get(o.e), z = all.find((v) => Math.abs(v.s - o.q.s) < 0.9); z ? (z.n++, z.long = Math.max(z.long, l)) : all.push({ s: o.q.s, long: l, n: 1 }); continue; }
        const a = goes(o.e, o.c, o.c.of(x0, z0)), b = goes(o.e, o.c, o.c.of(x1, z1));
        one(a[0], a[1], b[0], b[1], w, type);
      }
      for (const [e, all] of zebras) for (const { s: at, long, n } of all) {
        if (n < 2) continue;
        const [x, z, dx, dz] = goes(e, old.get(e), { s: at, o: 0 }), [cx, cz] = (() => { const c = course(e.pts), q = c.of(x, z); return c.at(q.s); })();
        for (let l = -e.hw + 0.5; l <= e.hw - 0.4; l += 1) { const mx = cx - dz * l, mz = cz + dx * l; if (mx >= ox && mz >= oz && mx < ox + CHUNK && mz < oz + CHUNK) one(mx - (dx * long) / 2, mz - (dz * long) / 2, mx + (dx * long) / 2, mz + (dz * long) / 2, 50, 0); }
      }
      s.mark = Int16Array.from(M);
    }

    // what stands there: back behind the kerb, if there is a place for it
    const asphalt = (x, z) => { const p = { X: Math.round((x - ox) * SC), Y: Math.round((z - oz) * SC) }; return A.some((r) => ClipperLib.Clipper.PointInPolygon(p, r) !== 0 && ClipperLib.Clipper.Orientation(r)) && !A.some((r) => !ClipperLib.Clipper.Orientation(r) && ClipperLib.Clipper.PointInPolygon(p, r) === 1); };
    const lamps = new Map(), place = (x, z, clear, keep) => {
      if (off(x, z) >= clear - 0.12 || !near.some((e) => course(e.pts).of(x, z).d < e.hw + clear)) return [x, z];
      const q = nav.nearest(x, z, 20, (e) => near.includes(e)), [mx, mz, dx, dz] = nav.at(q.e, q.s), side = Math.sign((z - mz) * dx - (x - mx) * dz) || 1;
      for (const along of [0, 1, -1, 2, -2, 3.5, -3.5]) for (let o = q.e.hw + clear; o < q.e.hw + clear + 2.5; o += 0.1) { const u = mx + dx * along - dz * side * o, v = mz + dz * along + dx * side * o; if (off(u, v) >= clear - 0.02 && !inside(u, v) && u >= ox && v >= oz && u < ox + CHUNK && v < oz + CHUNK && (keep || town.gap(u, v) > 0.25)) return [u, v]; }
      return null;
    };
    const shift = (name, n, keep, some = () => true) => {
      const L = s[name], out = [];
      for (let k = 0; k < (L?.length || 0); k += n) {
        const [x, z] = [ox + L[k] / Q, oz + L[k + 1] / Q], to = some(L, k) ? place(x, z, CLEAR[name], keep) : [x, z];
        if (!to && !keep) { away++; continue; }
        const row = [...L.subarray(k, k + n)];
        if (to && hyp(to[0] - x, to[1] - z) > 0.01) (row[0] = Math.round((to[0] - ox) * Q)), (row[1] = Math.round((to[1] - oz) * Q)), moved++, name === 'lamps' && lamps.set(`${L[k]} ${L[k + 1]}`, row);
        out.push(...row);
      }
      if (L) s[name] = Int16Array.from(out);
    };
    shift('trees', 4), shift('stuff', 4), shift('lamps', 4, true, (L, k) => L[k + 3] !== 2), shift('signals', 5, true);
    if (s.cars) { const out = []; for (let k = 0; k < s.cars.length; k += 4) { const v = s.cars[k + 3], x = ox + s.cars[k] / Q, z = oz + s.cars[k + 1] / Q; if (up(v) || gone(v) || !asphalt(x, z) || owner(x, z)) out.push(...s.cars.subarray(k, k + 4)); else away++; } s.cars = Int16Array.from(out); }
    for (const name of ['signs', 'traffic', 'kiosks']) for (const h of c[name] || []) { const x = ox + h[0] / Q, z = oz + h[1] / Q, to = place(x, z, CLEAR[name], true); if (to && hyp(to[0] - x, to[1] - z) > 0.01) (h[0] = Math.round((to[0] - ox) * Q)), (h[1] = Math.round((to[1] - oz) * Q)), moved++; }
    for (let k = 0; k < (s.wires?.length || 0); k += 3) { const to = lamps.get(`${s.wires[k]} ${s.wires[k + 1]}`); if (to) (s.wires[k] = to[0]), (s.wires[k + 1] = to[1]); }
    // the stops of buses, here and in stops.json
    for (const h of c.halts || []) { const to = halt(ox + h[0] / Q, oz + h[1] / Q); if (to) (h[0] = Math.round((to[0] - ox) * Q)), (h[1] = Math.round((to[1] - oz) * Q)); }
    write(file, c);
  }
  /** Where a stop goes: as far from the kerb as it was. */
  function halt(x, z) {
    let best = null;
    for (const e of touched) { const c = old.get(e), q = c.of(x, z); if (q.d < c.hw + 3 && (!best || q.d < best.q.d)) best = { e, c, q }; }
    if (!best || !paved.includes(best.e)) return null;
    const { e, c, q } = best, now = course(e.pts), s = Math.min(now.len, (q.s / c.len) * now.len), [mx, mz, dx, dz] = now.at(s), o = Math.sign(q.o) * (e.hw + Math.abs(q.o) - c.hw);
    return [mx - dz * o, mz + dx * o, s];
  }
  return { m2, moved, away, painted, changed, halt };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const nav = whole(), town = new Town(), wide = process.argv.includes('--shoulders') ? shoulders(nav) : narrow(nav, town), by = new Map(wide.map((w) => [w.e, w]));
  // ---------------------------------------------------------------- where the junctions go, and with them the ends of all streets there
  const nodes = new Map(), old = new Map();
  for (const n of new Set(wide.flatMap(({ e }) => [e.a, e.b]))) {
    const N = nav.nodes[n];
    if (N.all.some((o) => o.up)) continue; // a bridge stays where it is, and the street comes to it
    const push = N.all.filter((e) => by.has(e)).map((e) => { const c = course(e.pts), [, , dx, dz] = c.at(e.a === n ? 0.1 : c.len - 0.1), { shift } = by.get(e); return [-dz * shift, dx * shift]; });
    nodes.set(n, [sum(push.map((p) => p[0])) / push.length, sum(push.map((p) => p[1])) / push.length]);
  }
  const touched = new Set([...nodes.keys()].flatMap((n) => nav.nodes[n].all));
  for (const e of touched) {
    const c = course(e.pts), own = by.get(e), A = nodes.get(e.a) || [0, 0], B = nodes.get(e.b) || [0, 0];
    old.set(e, { ...c, hw: e.hw, lines: lines(e), walk: e.walk, sides: e.sides });
    if (hyp(...A) < 0.05 && hyp(...B) < 0.05 && !own) continue;
    const stops = new Set(c.cum);
    // it bends where it is back on its old line
    if (!own) for (const s of [hyp(...A) >= 0.05 && RUN, hyp(...B) >= 0.05 && c.len - RUN]) if (s && s > 5 && s < c.len - 5 && c.cum.every((v) => Math.abs(v - s) > 3)) stops.add(s);
    e.pts = [...stops].sort((a, b) => a - b).map((s) => {
      const [x, z] = c.at(s), t = s / c.len, [u, v] = own || c.len < 2 * RUN ? [1 - t, t] : [Math.max(0, 1 - s / RUN), Math.max(0, 1 - (c.len - s) / RUN)];
      return [x + A[0] * u + B[0] * v, z + A[1] * u + B[1] * v].map((w) => Math.round(w * 10) / 10);
    });
  }
  for (const [n, [x, z]] of nodes) { const N = nav.nodes[n]; (N.x = Math.round((N.x + x) * 10) / 10), (N.z = Math.round((N.z + z) * 10) / 10); }
  for (const e of touched) { // to the last digit where the junction is
    const A = nav.nodes[e.a], B = nav.nodes[e.b];
    if (nodes.has(e.a)) e.pts[0] = [A.x, A.z];
    if (nodes.has(e.b)) e.pts[e.pts.length - 1] = [B.x, B.z];
    const c = course(e.pts), own = by.get(e);
    (e.cum = c.cum), (e.len = c.len);
    if (own) (e.hw = own.hw), (e.laid = null);
    e.ways = null, nav.lanesOf(e);
    // people walk between the kerb and the houses, and the kerb is elsewhere now
    if (own) {
      const on = [own.right, own.left].map((v, k) => v + WALK + (k ? 1 : -1) * own.shift - e.hw);
      e.walk = Math.round(Math.max(1.2, Math.min(e.walk, Math.max(...on))) * 10) / 10;
      e.sides = e.sides.map((s, k) => { if (!s) return null; const far = Math.round(Math.min(s[3], on[k] - 0.4) * 10) / 10; return far < 0.7 ? null : [s[0], Math.min(s[1], Math.floor(e.len)), Math.min(s[2], far), far]; });
    }
  }
  nav.hash = new Hash(40, (o) => o.e.i);
  for (const e of nav.edges) for (let k = 1; k < e.pts.length; k++) { const [a, b] = [e.pts[k - 1], e.pts[k]]; nav.hash.insert(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1]), { e, k }); }
  const paved = [...touched].filter((e) => e.cls < 6 && (by.has(e) || old.get(e).pts.length !== e.pts.length || e.pts.some((p, k) => hyp(p[0] - old.get(e).pts[k][0], p[1] - old.get(e).pts[k][1]) > 0.05)));
  const { m2, moved, away, painted, changed, halt } = lay(nav, town, { by, old, nodes, touched, paved });

  // ---------------------------------------------------------------- the streets
  const dm = (v) => Math.round(v * 10), rows = (row, i) => {
    const e = nav.edges[i];
    if (!touched.has(e)) return;
    (row[5] = dm(e.hw)), (row[9] = e.pts.flatMap((p) => p.map(dm)));
    if (by.has(e)) (row[10] = dm(e.walk)), row[14] && (row[14] = 0), row[12] && (row[12] = e.sides.flatMap((v) => (v ? v.map(dm) : [0, 0, 0, 0])));
  };
  let n = 0, m = 0, stops = 0;
  for (const name of SHEETS) {
    const file = inPublic(`${name}/graph.json`), g = JSON.parse(fs.readFileSync(file, 'utf8')), node = (row, k) => { if (nodes.has(k)) (row[0] = dm(nav.nodes[k].x)), (row[1] = dm(nav.nodes[k].z)); };
    g.edges.forEach((row, k) => rows(row, n + k)), g.now?.edges.forEach(([i, row]) => rows(row, i)), g.nodes.forEach((row, k) => node(row, m + k)), g.now?.nodes.forEach(([k, row]) => node(row, k));
    (n += g.edges.length), (m += g.nodes.length);
    fs.writeFileSync(file, JSON.stringify(g));
    const list = JSON.parse(fs.readFileSync(inPublic(`${name}/stops.json`), 'utf8'));
    for (const h of list) if (touched.has(nav.edges[h[0]])) { const to = halt(h[3] / 10, h[4] / 10); if (to) (h[2] = dm(to[2])), (h[3] = dm(to[0])), (h[4] = dm(to[1])), stops++; }
    fs.writeFileSync(inPublic(`${name}/stops.json`), JSON.stringify(list));
  }
  console.log(`${wide.length} blocks are wider now, ${Math.round(sum(wide.map((w) => w.e.len)))} m: ${Math.round(m2)} m² of new asphalt in ${changed.size} pieces, ${painted} lines painted again, ${moved} things moved back, ${away} went, ${stops} bus stops`);
  if (process.env.V) for (const { e, hw, shift } of wide) console.log(nav.names[e.name]?.[0] || '-', e.i, `${old.get(e).hw} -> ${hw}, ${shift.toFixed(1)} to the right, at`, ...nav.at(e, e.len / 2).slice(0, 2).map(Math.round));
}
