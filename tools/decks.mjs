// The bridges and underpasses of one chunk, as solid things: the road up there or down there, its walls, what it stands on. bridges.mjs says how high every street
// is. Up to OPEN metres a road goes up on a solid ramp, above that on a slab with pillars; down it goes between two walls, and through a
// tunnel where something passes over it.
import * as G from './geo.mjs';
import { BLUNT, clean, CLOSED, ctDifference, ctIntersection, ctUnion, offset, op, OPEN as ROUND, orient, ribbons, SC, slice, toC, tree, triangles } from './clip.mjs';
import { Decks, liftAt, onStreet, ROOM } from '../src/game/decks.js';
import { by as alongSpan, onSpan, SPAN } from '../src/game/bascule.js';
import { KINDS } from '../src/world/spans.js';

const NONE = 0.02, LOW = 0.25; // metres up or down that nobody sees, and that need no wall
const DEEP = 3.1, OPEN = 3.2, HIGH = 7.8; // metres: of two roads over each other each is in another of the BANDS between these. No roof begins where a cab would touch it
const BANDS = [[-99, -DEEP], [-DEEP, -NONE], [NONE, OPEN], [OPEN, HIGH], [HIGH, 99]], [PIT, CUT, RAMP, ...DECKS] = BANDS.keys();
const EDGE = 0.35, WALL = 0.3, SLAB = 0.9, ROOF = 0.5, KERB = 0.14; // metres: asphalt beyond the lanes, walls, how thick a deck is, and the ground over a tunnel
const BESIDE = 2 * (EDGE + 1.5), STEP = 1.2; // metres: two roads that are nearer than this at their edges are drawn as one, which may not be where one is so much higher
const EVERY = 24; // metres between pillars
const ARC = 0.13; // metres that a round end of a road is less than round, so that nothing sticks out where another one begins
const GAP = 12; // metres: a shorter gap between two roofs of a tunnel is closed
const SHORT = 6; // metres: a shorter piece of ground between two ramps goes with them
const ROOMY = 2.6; // metres under the beginning of a roof
const WEDGE = 1.5, ISLAND = 150; // metres and square metres: half of a gap that is closed up there, and the largest hole
const TALL = 3.9, BORE = 5; // metres that a road has to be down to have a pavement over it, and where it goes into a hill (tunnels.mjs)
const HALL = 5.6; // metres from the road to the ceiling, however much hill is above it
const TILED = 2.45, STRIPE = 0.24, LAMPS = [10, 5, 0.62, 0.13]; // metres: tiles in a tunnel and the blue band on them; its lamps: one every so many, how long, how far to the side (as a share), and half as wide
const DAY = 18; // metres that daylight gets into a tunnel
export const DECK_WALL = EDGE + WALL, RAIL = 0.85, FOOT = 0.14; // how far beyond the lanes a wall ends, and how much higher than the road it is
const [ROAD, DRY, CONCRETE, STONE, TILE, BAND, CEILING, LAMP] = Object.keys(KINDS).keys(); // what every corner is made of. dry: a road under a roof

const bandOf = (up) => (Math.abs(up) <= NONE ? null : BANDS.findIndex(([lo, hi]) => up >= lo && up < hi));

const bandUp = (u, v) => bandOf(Math.abs(u) > Math.abs(v) ? u : v);

/** Notes how far along a street each of its points is, and the box around its asphalt. */
function measure(e) {
  const m = e.hw + 1, xs = e.pts.map((p) => p[0]), zs = e.pts.map((p) => p[1]);
  e.bb = [Math.min(...xs) - m, Math.min(...zs) - m, Math.max(...xs) + m, Math.max(...zs) + m];
  e.cum = [0];
  for (let k = 1; k < e.pts.length; k++) e.cum.push(e.cum[k - 1] + Math.hypot(xs[k] - xs[k - 1], zs[k] - zs[k - 1]));
}
/** What the ramp beside a street leaves of it (`besides` in tools/cities): without so many metres on its left. */
function spared(e) {
  if (!e.taken) return e;
  const by = e.taken / 2, n = e.pts.length, o = { ...e, hw: e.hw - by, pts: e.pts.map(([x, z], k) => { const [ax, az] = e.pts[Math.max(0, k - 1)], [bx, bz] = e.pts[Math.min(n - 1, k + 1)], l = Math.hypot(bx - ax, bz - az) || 1; return [x - ((bz - az) / l) * by, z + ((bx - ax) / l) * by]; }) };
  measure(o);
  return o;
}
const close = ({ bb }, x, z) => x > bb[0] && x < bb[2] && z > bb[1] && z < bb[3];
/** x, z so far along a street, and which way it goes there. */
function along(e, d) {
  let k = 1;
  while (k < e.cum.length - 1 && e.cum[k] < d) k++;
  const [ax, az] = e.pts[k - 1], [bx, bz] = e.pts[k], l = e.cum[k] - e.cum[k - 1] || 1, t = Math.min(1, (d - e.cum[k - 1]) / l);
  return [ax + (bx - ax) * t, az + (bz - az) * t, (bx - ax) / l, (bz - az) / l];
}
/** Where one road goes on from a wider one up there or down there, its walls close in over some metres, and do not stand across the outer lane: `flares` of a street are [from which end, metres wider there on each side, over how many metres, which way halfway between the two roads]. */
function flare(e, edges) {
  e.flares = [];
  for (const [node, end, sign] of [[e.a, 0, 1], [e.b, e.len, -1]]) {
    if (Math.abs(liftAt(e, end)) < LOW || e.mates?.some((m) => m.end === +(end > 0))) continue; // or it lies where its lanes come from already: see delta.mjs
    const [, , dx, dz] = along(e, end);
    let more = 0.4, way;
    for (const f of edges) {
      if (f === e || f.cls > 5 || (f.a !== node && f.b !== node)) continue;
      const [, , fx, fz] = along(f, f.b === node ? f.len : 0);
      const on = sign * (f.b === node ? 1 : -1), l = Math.hypot(dx + fx * on, dz + fz * on);
      if (l > 1.92 && f.hw - e.hw > more) (more = f.hw - e.hw), (way = [(dx + fx * on) / l, (dz + fz * on) / l]); // less than about 30 degrees between them
    }
    if (way) e.flares.push([end, more, Math.min(e.len, 3 + more * 10), way]);
  }
}
/** Half as wide as a street is so far along. */
const half = ({ hw, flares }, d) => (flares?.length ? flares.reduce((w, [end, more, l]) => Math.max(w, hw + more * (1 - Math.abs(d - end) / l)), hw) : hw);
/** The part of a street between two places on it, as a street of its own. */
function part(e, from, to, high) {
  const ends = [from, to].map((d) => along(e, d).slice(0, 2)), pts = [ends[0], ...e.pts.filter((_, k) => e.cum[k] > from + 0.05 && e.cum[k] < to - 0.05), ends[1]];
  return { ...e, pts, len: to - from, from, high, ta: Math.max(0, e.ta - from), tb: Math.max(0, e.tb - (e.len - to)), sa: from === 0 ? e.sa : 0, sb: to === e.len ? e.sb : 0, whole: e };
}
/** A street cut where which(up) changes: [from, to, which]. */
function runs(e, which) {
  const up = free(e), n = up.length - 1, out = [];
  for (let k = 0; k < n; k++) {
    const w = which(up[k], up[k + 1]), last = out.at(-1);
    if (last?.[2] === w) last[1] = k + 1;
    else out.push([k, k + 1, w]);
  }
  return out.map(([a, b, w]) => [(a / n) * e.len, b === n ? e.len : (b / n) * e.len, w]);
}
/** The streets of a chunk, those with ramps in pieces: the ones on the ground, and the others, which are `high`. */
export function onGround(edges) {
  return edges.flatMap((e) => {
    if (!e.up) return [e];
    const all = [];
    for (const [a, b, high] of runs(e, (u, v) => Math.abs(u) > NONE || Math.abs(v) > NONE)) {
      const last = all.at(-1);
      if (last && (last[2] === high || (!high && b - a < SHORT))) last[1] = b;
      else all.push([a, b, high]);
    }
    return all.map(([a, b, high]) => part(e, a, b, high));
  });
}

/** The lamps of bridges, on their walls: [x, z, which way they look, metres above the ground]. */
export function lampsOf(lifted) {
  const lamps = [];
  for (const e of lifted) if (e.cls < 5) for (let s = 14, k = 0; s < e.len; s += 28, k++) {
    const u = liftAt(e, s), [x, z, dx, dz] = along(e, s);
    if (u < 0.8) continue;
    for (const side of e.one || k % 2 ? [1, -1] : [-1, 1]) {
      const by = side * (e.hw + DECK_WALL - 0.15), px = x - dz * by, pz = z + dx * by;
      if (lifted.some((f) => { const [d, t] = onStreet(f, px, pz); return f !== e && d < f.hw + 0.8 && Math.abs(liftAt(f, t) - u) < 3; }) || lamps.some((l) => Math.hypot(l[0] - px, l[1] - pz) < 14 && Math.abs(l[3] - u) < 3)) continue;
      lamps.push([px, pz, Math.atan2(-dx * side, dz * side), u + RAIL]);
      break;
    }
  }
  return lamps;
}

/** How high a road is above what is below it: above the bed, where it crosses a river whose bed is not in the ground (tools/river.mjs). */
const free = (e) => e.overBed || e.up; // not `free`: nav.js keeps there where the middle of a car fits
/** c.edges: whole streets. bed: the ground with the river in it, where that is another. Returns null, or what there is to draw and to run into, and where the ground is open. */
export function decksOf(c, ox, oz, H, bed = H) {
  const { edges } = c, lifted = edges.filter((e) => e.up);
  if (!lifted.length) return null;
  edges.forEach(measure);
  if (bed !== H) for (const e of lifted) { const n = e.up.length - 1, all = e.up.map((v, k) => { const [x, z] = along(e, (e.len * k) / n); return v + H(x, z) - bed(x, z); }); if (all.some((v, k) => v !== e.up[k])) e.overBed = all; }
  for (const e of lifted) flare(e, edges);
  const left = edges.map(spared);
  const S = G.CHUNK, decks = new Decks({ edges }), square = [[{ X: 0, Y: 0 }, { X: S * SC, Y: 0 }, { X: S * SC, Y: S * SC }, { X: 0, Y: S * SC }]];
  for (const e of lifted) decks.add(e);
  const bandAt = (e, s) => { const up = free(e), { len } = e; if (!up) return null; const n = up.length - 1, k = Math.max(0, Math.min(n - 1, Math.floor((s / len) * n))); return bandUp(up[k], up[k + 1]); };
  // Two bridges over each other, or close beside each other, may both be lower than HIGH (Lord Hill's Bridge under the Westway) and would be drawn as one, with a slope between them that stands in a lane.
  // A city may name other heights for the limit between the upper two bands: each piece of its map takes the one that parts them best, those over each other before those beside each other (`limits` in tools/cities).
  const limit = (h) => (BANDS[DECKS[0]][1] = BANDS[DECKS[1]][0] = h);
  limit(HIGH);
  if (c.limits) {
    const pairs = [];
    for (const e of lifted) for (let s = 0; s < e.len + 1; s += 1.5) {
      const d = Math.min(s, e.len), [x, z] = along(e, d), u = liftAt(e, d);
      for (const f of lifted) if (f !== e && close({ bb: [f.bb[0] - 9, f.bb[1] - 9, f.bb[2] + 9, f.bb[3] + 9] }, x, z)) { const [w, t] = onStreet(f, x, z), v = liftAt(f, t); if (Math.min(u, v) > 1 && Math.abs(u - v) > STEP && w < e.hw + f.hw + BESIDE) pairs.push([e, d, f, t, (u - v) ** 2 * (w < e.hw + f.hw ? 20 : 1)]); }
    }
    const alike = (h) => (limit(h), pairs.reduce((sum, [e, s, f, t, bad]) => { const b = bandAt(e, s); return sum + (b > RAMP && b === bandAt(f, t) ? bad : 0); }, 0)), all = [HIGH, ...c.limits], many = all.map(alike);
    limit(all.find((_, k) => many[k] <= Math.min(...many) * 1.05)); // one that is hardly better does not count
  }
  const line = (e, a, b) => toC(part(e, a, b).pts, ox, oz);
  /** What such walls leave free beside the road between a and b, and `more` metres. */
  const beside = (e, a, b, more) => e.flares.flatMap(([end, , l, way]) => {
    const [from, to] = end ? [Math.max(a, end - l), b] : [a, Math.min(b, l)], n = Math.ceil((to - from) / 1.5);
    if (to - from < 0.1) return [];
    const at = Array.from({ length: n + 1 }, (_, k) => { const d = from + ((to - from) * k) / n; const [x, z, ...on] = along(e, d), first = Math.abs(d - end) < 0.1; return [x, z, ...(first ? way : on), half(e, d) + more - (first ? ARC : 0)]; }), side = (s) => at.map(([x, z, dx, dz, w]) => [x - dz * w * s, z + dx * w * s]);
    return [orient(toC([...side(1), ...side(-1).reverse()], ox, oz))];
  });

  // ---- what they cover, band by band
  const parts = [], tunnels = [], deep = [], clear = [];
  const keepClear = (r) => {
    const ring = r.map((p) => [p.X / SC + ox, p.Y / SC + oz]), xs = ring.map((p) => p[0]), zs = ring.map((p) => p[1]);
    clear.push({ rings: [ring], bb: [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)] });
  };
  for (const e of lifted) {
    for (const [a, b, band] of runs(e, bandUp)) {
      if (band === null) continue;
      parts.push({ e, a, b, band, path: [line(e, a, b), e.hw + EDGE] });
      if (band === PIT) for (const [c, d, on] of runs(e, (u, v) => Math.max(u, v) < -(e.bore ? BORE : TALL))) if (on && c >= a - 0.1 && d <= b + 0.1) deep.push([line(e, c, d), e.hw + EDGE]);
      if (band === PIT && e.roof) tunnels.push([line(e, a, b), e.hw + EDGE + 0.5]);
      for (let d = a; d < b; d += 60) for (const r of offset([line(e, d, Math.min(b, d + 60))], e.hw + EDGE + 0.5, ROUND)) {
        keepClear(r);
      }
    }
  }
  /** What goes on in another band where this part of a street ends: its first metres. There it ends straight across the road, not round. */
  const beyond = ({ e, a, b, band }) => [[a, e.a, 0], [b, e.b, e.len]].flatMap(([d, node, end]) => parts.flatMap((q) => {
    if (q.band === band) return [];
    const far = Math.max(e.hw, q.e.hw) + 1.5, stub = (from, to) => [[line(q.e, Math.max(q.a, Math.min(from, to)), Math.min(q.b, Math.max(from, to))), far - 0.5]];
    if (q.e === e) return Math.abs(q.b - d) < 0.01 ? stub(d, d - far) : Math.abs(q.a - d) < 0.01 ? stub(d, d + far) : [];
    if (d !== end) return [];
    return q.e.a === node && q.a === 0 ? stub(0, far) : q.e.b === node && q.b === q.e.len ? stub(q.e.len, q.e.len - far) : [];
  }));
  const low = onGround(edges).filter((e) => !e.high && e.cls < 6), streets = low.length ? ribbons(low.map((e) => [toC(e.pts, ox, oz), e.hw])) : [], filled = [];
  /** Does this gap lie between two ramps of the coast road (delta.mjs) of which one is further up already? They have a wall each. */
  const steps = (r) => r.some((p) => {
    const x = p.X / SC + ox, z = p.Y / SC + oz, by = lifted.filter((e) => e.verge && close(e, x, z)).map((e) => [e, ...onStreet(e, x, z)]).filter(([e, d]) => d < e.hw + EDGE + WEDGE).map(([e, , s]) => liftAt(e, s));
    return Math.max(...by) - Math.min(...by) > 1;
  });
  const area = BANDS.map((_, band) => {
    const all = parts.filter((p) => p.band === band).flatMap((p) => { const stubs = beyond(p); return stubs.length ? op(ctDifference, ribbons([p.path]), op(ctDifference, ribbons(stubs, BLUNT), ribbons([p.path], BLUNT))) : ribbons([p.path]); });
    const wider = parts.filter((p) => p.band === band).flatMap((p) => beside(p.e, p.a, p.b, EDGE)), free = band === CUT || band === RAMP ? op(ctDifference, wider, streets) : wider;
    all.push(...free), band !== PIT && (filled.push(...free), free.forEach(keepClear));
    if (!all.length) return [];
    const plain = op(ctUnion, all, []), closed = offset(offset(plain, 0.4, CLOSED), -0.4, CLOSED), wrong = op(ctDifference, closed, plain).filter(steps);
    return wrong.length ? op(ctDifference, closed, wrong) : closed;
  });
  // Up there nobody leaves a small triangle open between two lanes that meet, or a narrow gap: that is road as well, as far as nothing else is there
  for (const band of [RAMP, ...DECKS]) if (area[band].length) {
    const whole = tree(ctUnion, offset(offset(area[band], WEDGE, CLOSED), -WEDGE, CLOSED), []).flatMap(({ outer, holes }) => [outer, ...holes.filter((h) => Math.abs(G.ringArea(h.map((p) => [p.X / SC, p.Y / SC]))) > ISLAND)]);
    const more = op(ctDifference, whole, band === RAMP ? [...area.flat(), ...streets] : [...area[RAMP], ...DECKS.flatMap((k) => area[k])]).filter((r) => !steps(r));
    if (!more.length) continue;
    filled.push(...more), more.forEach(keepClear), (area[band] = offset(offset(op(ctUnion, [...area[band], ...more], []), 0.05, CLOSED), -0.05, CLOSED));
  }
  for (const band of [RAMP, ...DECKS]) area[band] = clean(area[band]); // no wall goes round a bump of ten centimetres
  // a bridge that opens: its two halves are no part of the map (src/actors/bascule.js), only what one runs into beside them
  const gone = SPAN && SPAN.x > ox - 90 && SPAN.x < ox + S + 90 && SPAN.z > oz - 90 && SPAN.z < oz + S + 90 && [[0, -7], [SPAN.long, -7], [SPAN.long, 7], [0, 7]].map(([s, o]) => [SPAN.x + SPAN.dx * s - SPAN.dz * o, SPAN.z + SPAN.dz * s + SPAN.dx * o]);
  /** Is this where one of them is hinged? No wall stands there. */
  const hinge = (x, z) => { if (!gone) return false; const [s, o] = alongSpan(x, z); return Math.abs(o) < 7 && Math.min(Math.abs(s), Math.abs(s - SPAN.long)) < 0.15; };
  if (gone) for (const band of DECKS) if (area[band].length) area[band] = op(ctDifference, area[band], [orient(toC(gone, ox, oz))]);
  // a pit has a roof where a street, a ramp or the tram passes over it, and further down also under a pavement and where the map says that it is a tunnel
  const over = (e, beside) => [toC(e.pts, ox, oz), e.hw + beside];
  const above = [...ribbons(low.map((e) => over(spared(e), 0.3))), ...area[RAMP], ...c.clear.map((t) => orient(toC(t.rings[0], ox, oz)))];
  const shade = deep.length ? op(ctIntersection, ribbons(deep), [...ribbons(low.map((e) => over(e, e.walk))), ...ribbons(tunnels, BLUNT)]) : [];
  // It begins and ends straight across the road, where half of the road or more is under something, and a short gap between two roofs has one as well
  const inside = (polys) => { const R = polys.map((r) => r.map((p) => [p.X / SC + ox, p.Y / SC + oz])); return (x, z) => R.reduce((n, r) => n + G.pointInRing(x, z, r), 0) % 2 === 1; };
  const whole = [], around = [], street = inside(op(ctUnion, above, [])), shady = inside(shade);
  if (area[PIT].length) for (const e of lifted) for (const [a, b, band] of runs(e, bandUp)) {
    if (band !== PIT) continue;
    let from = null, last = null;
    const end = () => { if (from !== null && last - from > 2) whole.push([line(e, from, last), e.hw + EDGE + 0.5]), around.push(...beside(e, from, last, EDGE + 0.5)); from = null; };
    for (let d = a; d <= b; d += 1) {
      const [x, z, dx, dz] = along(e, d), n = [-0.8, -0.4, 0, 0.4, 0.8].filter((v) => { const px = x - dz * v * e.hw, pz = z + dx * v * e.hw; return street(px, pz) || shady(px, pz); }).length;
      if (n < 3 || liftAt(e, d) > -ROOF - ROOMY) continue;
      if (from !== null && d - last > GAP) end();
      from ??= d < a + 2 ? a : d;
      last = d > b - 2 ? b : d;
    }
    end();
  }
  // But not over a ramp beside it that is not as deep yet
  const lid = area[PIT].length ? op(ctDifference, op(ctIntersection, area[PIT], [...above, ...ribbons(whole, BLUNT), ...around]), area[CUT]) : [];
  const thick = (polys, by, within) => op(ctIntersection, offset(offset(polys, -by, CLOSED), by + 0.1, CLOSED), within); // without what is narrower than twice that
  const wide = lid.length ? thick(op(ctDifference, area[PIT], offset(offset(lid, 1, CLOSED), -1, CLOSED)), 0.8, area[PIT]) : area[PIT];
  const roofed = lid.length ? thick(op(ctDifference, area[PIT], [...wide, ...area[CUT]]), 0.6, area[PIT]) : [];
  const pit = roofed.length ? op(ctDifference, area[PIT], roofed) : area[PIT];
  const holes = op(ctUnion, [...area[CUT], ...pit, ...area[RAMP]], []); // as they come: ground that ramps go round stays (between Waterloo Bridge and Somerset House one looked down to the water)

  // ---- how high the road is
  /** Metres above the ground of the road in this band. */
  const level = (x, z, band) => {
    const [lo, hi] = BANDS[band];
    let best = -1e9, up = 0;
    for (const e of decks.near(x, z) || []) {
      const [d, s] = onStreet(e, x, z), u = liftAt(e, s), v = e.overBed ? liftAt({ up: e.overBed, len: e.len }, s) : u, w = half(e, s) - d - (bandAt(e, s - 0.2) === band || bandAt(e, s + 0.2) === band ? 0 : 10 * Math.max(0, lo - v, v - hi));
      if (w > best) (best = w), (up = u);
    }
    return decks.at(x, z, up);
  };
  /** How high the ceiling of a tunnel is: close under the street, or as high as a tunnel is where it goes through a hill. */
  const lidAt = (x, z) => { const g = H(x, z); return g + Math.min(-ROOF, level(x, z, PIT) + HALL); };
  /** Does the road go on there at the same height, on the ground or in another band, so that there is no wall? n: which way this one is. */
  const joined = (x, z, up, band, n) => edges.some((e) => {
    if ((e.cls >= 6 && !e.up) || !close(e, x, z)) return false;
    const [d, s] = onStreet(e, x, z), u = liftAt(e, s);
    return Math.abs(u - up) < 0.6 && d < half(e, s) + (Math.abs(u) > NONE ? EDGE - 0.15 : -0.05) && bandAt(e, onStreet(e, x - n[0] * 0.25, z - n[1] * 0.25)[1]) !== band;
  });
  /** Where a wall from lo to hi would stand on another road, how high that road is at both ends: the wall may not be higher there. Some ramps have no room beside the next street. */
  const inTheWay = (a, b, lo, hi) => {
    for (const t of [0.5, 0.15, 0.85]) {
      const x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t, g = H(x, z);
      for (const e of left) {
        if (e.cls >= 6 || !close(e, x, z)) continue;
        const [d, s] = onStreet(e, x, z), y = g + liftAt(e, s);
        if (d < e.hw - 0.5 && y + 2 > lo && y - 0.2 < hi) return [a, b].map((p) => H(...p) + liftAt(e, onStreet(e, ...p)[1]));
      }
    }
    return null;
  };
  /** The highest of the roads there that are lower than y. */
  const beneath = (x, z, y) => decks.near(x, z)?.map((e) => [onStreet(e, x, z), e]).filter(([[d, s], e]) => d < half(e, s) + EDGE && H(x, z) + liftAt(e, s) < y).sort(([[, s], e], [[, t], f]) => liftAt(f, t) - liftAt(e, s))[0]?.[1];
  // ---- drawn: x, z, y and kind of every corner, and three corners for every triangle
  const pos = [], idx = [], rails = [], q = (v) => Math.round(v * 50);
  const corner = (x, z, y, kind) => pos.push(q(x - ox), q(z - oz), q(y), kind) / 4 - 1;
  /** An upright face from a to b that looks to the south if b is east of a: y from [at a, at b] up to [at a, at b]. */
  const face = (a, b, from, to, kind = CONCRETE) => {
    if (to[0] - from[0] < 0.01 && to[1] - from[1] < 0.01) return;
    const v = [corner(...a, from[0], kind), corner(...b, from[1], kind), corner(...b, to[1], kind), corner(...a, to[0], kind)];
    idx.push(v[0], v[1], v[2], v[0], v[2], v[3]);
  };
  /** The same face seen from the other side. */
  const back = (a, b, from, to, kind) => face(b, a, [from[1], from[0]], [to[1], to[0]], kind);
  /** The top of a wall between a, b and A, B. */
  const cap = (a, b, B, A, y) => {
    const v = [corner(...a, y[0], CONCRETE), corner(...b, y[1], CONCRETE), corner(...B, y[1], CONCRETE), corner(...A, y[0], CONCRETE)];
    idx.push(v[0], v[1], v[2], v[0], v[2], v[3]);
  };
  /** What a car runs into. */
  const stop = (a, b, lo, hi) => inTheWay(a, b, lo, hi) === null && rails.push(q(a[0] - ox), q(a[1] - oz), q(b[0] - ox), q(b[1] - oz), q(lo), q(hi));
  const metres = (r) => r.map((p) => [p.X / SC, p.Y / SC]);
  /** A flat thing that follows y(x, z). down: seen from below. */
  const plate = (polys, y, kind, down) => {
    for (const { outer, holes } of tree(ctIntersection, polys, square)) {
      const at = new Map(), vert = ([x, z]) => { const k = Math.round(x * 50) * 65536 + Math.round(z * 50); if (!at.has(k)) at.set(k, corner(x + ox, z + oz, y(x + ox, z + oz), kind)); return at.get(k); };
      for (const poly of slice(slice(slice(triangles(metres(outer), holes.map(metres)), (p) => p[0], 5), (p) => p[1], 5), (p) => p[0] + p[1], G.CELL)) {
        const ids = poly.map(vert);
        for (let i = 2; i < ids.length; i++) {
          let [a, b, d] = [ids[0], ids[i - 1], ids[i]];
          if (a === b || b === d || a === d) continue;
          const [ax, az, bx, bz, dx, dz] = [a, b, d].flatMap((v) => [pos[v * 4], pos[v * 4 + 1]]), turn = (bx - ax) * (dz - az) - (bz - az) * (dx - ax);
          if (!turn) continue;
          if (turn > 0 !== !!down) [b, d] = [d, b];
          idx.push(a, b, d);
        }
      }
    }
  };
  /** The outline of some shapes within this chunk, in short pieces: from a to b, which way the inside is, and the same for the corner at each end, so that what stands outside meets there. */
  const outline = (polys, each) => {
    const m = S * SC - 1, inward = (p, o) => { const l = Math.hypot(o.X - p.X, o.Y - p.Y); return l > 3 && [-(o.Y - p.Y) / l, (o.X - p.X) / l]; };
    for (const { outer, holes } of tree(ctIntersection, polys, square)) for (const r of [outer, ...holes]) {
      const sides = r.map((p, i) => inward(p, r[(i + 1) % r.length])), next = (i, by) => { for (let k = 1; k < r.length; k++) { const n = sides[(i + k * by + r.length * k) % r.length]; if (n) return n; } };
      const corner = (n, o) => { const x = n[0] + o[0], z = n[1] + o[1], w = 2 / Math.max(1, x * x + z * z); return [x * w, z * w]; };
      r.forEach((p, i) => {
        const o = r[(i + 1) % r.length], n = sides[i];
        if (!n || (p.X <= 1 && o.X <= 1) || (p.Y <= 1 && o.Y <= 1) || (p.X >= m && o.X >= m) || (p.Y >= m && o.Y >= m)) return;
        const a = [p.X / SC + ox, p.Y / SC + oz], b = [o.X / SC + ox, o.Y / SC + oz], l = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.ceil(l / 4)), at = (j) => [a[0] + ((b[0] - a[0]) * j) / k, a[1] + ((b[1] - a[1]) * j) / k];
        for (let j = 0; j < k; j++) each(at(j), at(j + 1), n, j ? n : corner(n, next(i, -1)), j < k - 1 ? n : corner(n, next(i, 1)));
      });
    }
  };
  const roofs = roofed.map((r) => r.map((p) => [p.X / SC + ox, p.Y / SC + oz])), inRoof = (x, z) => roofs.reduce((n, r) => n + G.pointInRing(x, z, r), 0) % 2 === 1;
  /** Is this piece of a roof's edge one where cars go in, and not a side of the tunnel? */
  const mouth = (a, b, n) => { const x = (a[0] + b[0]) / 2 - n[0] * 0.3, z = (a[1] + b[1]) / 2 - n[1] * 0.3; return lifted.some((e) => { const [d, s] = onStreet(e, x, z); return liftAt(e, s) < -NONE && d < half(e, s) + EDGE; }); };
  const mine = (x, z) => x >= ox && x < ox + S && z >= oz && z < oz + S;
  /** A wall with a top: the side towards the road from `lo` up, the other from `out` up. */
  const wall = (a, b, [na, nb], lo, out, hi) => {
    const y = inTheWay(a, b, Math.min(...lo, ...out), Math.max(...hi));
    if (y) hi = hi.map((v, k) => Math.max(lo[k], Math.min(v, y[k])));
    const A = [a[0] - na[0] * WALL, a[1] - na[1] * WALL], B = [b[0] - nb[0] * WALL, b[1] - nb[1] * WALL];
    if (hi.every((v, k) => v < lo[k] + 0.1 && v < out[k] + 0.1)) return;
    // below the street its face is rough, with a smooth rim
    const rim = hi.map((v, k) => Math.min(v, out[k] > lo[k] + 0.5 ? out[k] - 0.15 : lo[k]));
    face(a, b, lo, rim, STONE), face(a, b, rim, hi), back(A, B, out, hi), cap(a, b, B, A, hi);
    stop(a, b, Math.min(...lo, ...out), Math.max(...hi));
  };

  /** A railing in place of the wall, where there is water below: a foot of stone, posts, and a rail on them, so that one sees the river from a car. */
  const railing = (a, b, ends, y) => {
    const by = (v) => y.map((q) => q + v), l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 1.3)), [na, nb] = ends, put = (t, o) => [a[0] + (b[0] - a[0]) * t - (na[0] + (nb[0] - na[0]) * t) * o, a[1] + (b[1] - a[1]) * t - (na[1] + (nb[1] - na[1]) * t) * o];
    wall(a, b, ends, by(-0.05), by(-SLAB), by(FOOT)), stop(a, b, Math.min(...y) - SLAB, Math.max(...y) + RAIL);
    if (inTheWay(a, b, Math.min(...y), Math.max(...y) + RAIL)) return;
    const [A, B, C, D] = [put(0, 0.06), put(1, 0.06), put(1, 0.16), put(0, 0.16)];
    face(A, B, by(RAIL - 0.1), by(RAIL)), back(D, C, by(RAIL - 0.1), by(RAIL)), cap(A, B, C, D, by(RAIL));
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) / n, w = 0.05 / l, h = y[0] + (y[1] - y[0]) * t, lo = [h + FOOT - 0.02, h + FOOT - 0.02], hi = [h + RAIL - 0.08, h + RAIL - 0.08], [p, r, u, v] = [put(t - w, 0.07), put(t + w, 0.07), put(t + w, 0.15), put(t - w, 0.15)];
      face(p, r, lo, hi), back(v, u, lo, hi), face(r, u, lo, hi), face(v, p, lo, hi);
    }
  };

  area.forEach((polys, band) => {
    if (!polys.length) return;
    const up = (p) => level(...p, band), open = band > RAMP;
    if (band === PIT) plate(pit, (x, z) => H(x, z) + up([x, z]), ROAD), plate(roofed, (x, z) => H(x, z) + up([x, z]), DRY);
    else plate(polys, (x, z) => H(x, z) + up([x, z]), ROAD);
    if (open) plate(offset(polys, WALL, CLOSED), (x, z) => H(x, z) + up([x, z]) - SLAB, CEILING, true);
    outline(polys, (a, b, n, ...ends) => {
      const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], v = up(mid), u = v + H(...mid) - bed(...mid), g = [bed(...a), bed(...b)], y = [H(...a) + up(a), H(...b) + up(b)], plus = (l, by) => l.map((v) => v + by);
      if (hinge(...mid)) back(a, b, plus(y, -SLAB), y);
      else if (joined(...mid, v, band, n)) {
        if (Math.abs(u) < 0.6) back(a, b, plus(g, -0.05), y), face(a, b, plus(y, -0.05), g); // it leaves another one, and is not quite as high any more
        if (band === RAMP && u > OPEN - 0.3) back(a, b, plus(g, -0.3), plus(y, -SLAB + 0.05)), stop(a, b, Math.min(...g), Math.min(...y) - SLAB); // where the slab begins
      } else if (Math.abs(u) < LOW) {
        face(a, b, plus(y, -0.05), y.map((v, k) => Math.max(v, g[k] + KERB))), back(a, b, plus(g, -0.1), y);
      } else if (open) {
        if (c.railed !== undefined && bed(...mid) < c.railed) railing(a, b, ends, y); else wall(a, b, ends, plus(y, -0.05), plus(y, -SLAB), plus(y, RAIL));
      } else if (u > 0) {
        wall(a, b, ends, plus(y, -0.05), plus(g, -0.3), plus(y, RAIL));
      } else if (band === PIT && inRoof(mid[0] + n[0] * 0.2, mid[1] + n[1] * 0.2)) {
        if (inTheWay(a, b, Math.min(...y), Math.min(lidAt(...a), lidAt(...b)))) return; // another tunnel joins it there
        const lids = [lidAt(...a), lidAt(...b)], top = plus(lids, 0.05), tiles = y.map((v, k) => Math.min(top[k], v + TILED)), stripe = tiles.map((v, k) => Math.min(top[k], v + STRIPE));
        face(a, b, plus(y, -0.1), tiles, TILE), face(a, b, tiles, stripe, BAND), face(a, b, stripe, top), stop(a, b, Math.min(...y), Math.min(...lids));
      } else {
        wall(a, b, ends, plus(y, -0.1), plus(g, -0.1), plus(g, KERB + RAIL));
        const next = beneath(...mid, g[0] + u - 0.1); // it may stand on the edge of one that is further down
        if (next) back(a, b, plus([a, b].map((p) => H(...p) + liftAt(next, onStreet(next, ...p)[1])), -0.1), plus(y, 0.05), STONE);
      }
    });
  });
  if (roofed.length) {
    plate(roofed, lidAt, CEILING, true);
    // Close under the ceiling its shadow is too near to be seen, and the sun would shine in along the walls. So another roof lies on it, just under the street, and beyond the walls.
    plate(op(ctDifference, offset(roofed, 1.2, CLOSED), holes), (x, z) => bed(x, z) - 0.15, CEILING, true);
    for (const e of lifted) for (let d = LAMPS[0] / 2; d + LAMPS[1] < e.len; d += LAMPS[0]) for (const side of [-1, 1]) {
      const o = side * LAMPS[2] * e.hw, ends = [d, d + LAMPS[1]].map((s) => along(e, s)), at = ([x, z, dx, dz], by) => [x - dz * (o + by), z + dx * (o + by)];
      if (!ends.every((p, k) => liftAt(e, d + k * LAMPS[1]) < -DEEP && inRoof(...at(p, 0))) || !mine(...at(ends[0], 0))) continue;
      const v = [at(ends[0], -LAMPS[3]), at(ends[1], -LAMPS[3]), at(ends[1], LAMPS[3]), at(ends[0], LAMPS[3])].map(([x, z]) => corner(x, z, lidAt(x, z) - 0.07, LAMP));
      idx.push(v[0], v[1], v[2], v[0], v[2], v[3]);
    }
    outline(roofed, (a, b, n) => {
      if (!mouth(a, b, n)) return;
      const g = [H(...a), H(...b)], lids = [lidAt(...a), lidAt(...b)], lane = inTheWay(a, b, Math.min(...lids), Math.max(...g) + KERB + RAIL), hi = lane || g.map((v) => v + KERB + RAIL), A = [a[0] + n[0] * WALL, a[1] + n[1] * WALL], B = [b[0] + n[0] * WALL, b[1] + n[1] * WALL];
      back(a, b, lids, hi), face(A, B, g, hi), cap(A, B, b, a, hi);
      stop(a, b, Math.min(...lids), Math.max(...hi));
    });
  }

  if (gone) for (const e of lifted) for (let d = 0; d < e.len; d += 4) for (const o of [-1, 1]) {
    const [a, b] = [d, Math.min(e.len, d + 4)].map((s) => { const [x, z, dx, dz] = along(e, s); return [x - dz * o * (e.hw + EDGE), z + dx * o * (e.hw + EDGE), liftAt(e, s)]; }), x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2;
    if (mine(x, z) && onSpan(x, z, 7)) stop(a, b, H(x, z) + a[2] - SLAB, H(x, z) + a[2] + RAIL);
  }
  // ---- what the slabs stand on
  const lies = (e, x, z, r, up) => { const [d, s] = onStreet(e, x, z); return d < e.hw + r && liftAt(e, s) < up - ROOM; };
  for (const e of lifted) for (let d = EVERY / 2; d < e.len; d += EVERY) for (const by of [0, 3, -3, 6, -6, 9, -9]) {
    const s = d + by;
    if (s < 2 || s > e.len - 2 || liftAt({ up: free(e), len: e.len }, s) < OPEN + 0.6) continue;
    const [x, z, dx, dz] = along(e, s), half = Math.min(2.2, e.hw * 0.5), up = liftAt(e, s);
    if (onSpan(x, z, 9)) continue;
    const taken = (px, pz) => edges.some((f) => f !== e && f.cls < 6 && lies(f, px, pz, 1.2, up)) || c.clear.some((t) => G.pointInRing(px, pz, t.rings[0]));
    if ([-half, 0, half].some((v) => taken(x - dz * v, z + dx * v))) continue;
    if (!mine(x, z)) break;
    const at = (u, v) => [x + dx * u - dz * v, z + dz * u + dx * v], ring = [at(-0.5, -half), at(0.5, -half), at(0.5, half), at(-0.5, half)], top = H(x, z) + decks.at(x, z, up) - SLAB + 0.1;
    ring.forEach((a, k) => { const b = ring[(k + 1) % 4], g = Math.min(bed(...a), bed(...b)) - 0.3; face(b, a, [g, g], [top, top]), stop(a, b, g, top); });
    break;
  }
  // ---- how dark it is in the tunnels, for every square metre under a roof: x, z, and 255 where no daylight gets to
  const dark = [], ways = [];
  for (const r of roofed) r.forEach((p, k) => {
    const o = r[(k + 1) % r.length], l = Math.hypot(o.X - p.X, o.Y - p.Y) || 1, a = [p.X / SC + ox, p.Y / SC + oz], b = [o.X / SC + ox, o.Y / SC + oz];
    if (mouth(a, b, [-(o.Y - p.Y) / l, (o.X - p.X) / l])) ways.push([a, b]);
  });
  if (roofed.length) for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const x = ox + i + 0.5, z = oz + j + 0.5;
    if (!inRoof(x, z)) continue;
    let far = DAY;
    for (const [[ax, az], [bx, bz]] of ways) { const dx = bx - ax, dz = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); far = Math.min(far, Math.hypot(ax + dx * t - x, az + dz * t - z)); }
    dark.push(i, j, Math.round(70 + (185 * far) / DAY));
  }
  const up = (e, x, z) => decks.at(x, z, liftAt(e, onStreet(e, x, z)[1]));
  return {
    pos, idx, rails, holes, clear, filled, roofed, dark, up,
    /** For a line across a road that is up or down: how high it is there. */
    across([x0, z0, x1, z1]) {
      const x = (x0 + x1) / 2, z = (z0 + z1) / 2, l = Math.hypot(x1 - x0, z1 - z0);
      const e = edges.find((e) => {
        const [d, s] = onStreet(e, x, z), [, , dx, dz] = along(e, s);
        return d < e.hw && Math.abs(dx * (x1 - x0) + dz * (z1 - z0)) < 0.3 * l;
      });
      return e?.up && Math.abs(up(e, x, z)) > NONE ? (px, pz) => up(e, px, pz) : undefined;
    },
  };
}
