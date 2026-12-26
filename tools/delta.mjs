// The junction of Συγγρού and the coast road, «Δέλτα Φαλήρου». OpenStreetMap has every ramp there, but as a line and a number of lanes, and the rest of the map makes a street of the city out of that: pavements
// with scooters along a flyover, and at every fork both branches out of one point, so that four lanes went through a gap of two. Here they become the roads they are, before the map is cut into pieces (build-map.mjs):
//   no pavement, but a kerb and grass (chunk-worker.mjs in the worker), and nobody on foot
//   where a road parts or two of them meet, the branches lie beside each other as the lanes do, and the asphalt between them ends in a nose, with stripes before it
// The signs, rails and cushions that stand there: tools/delta-signs.mjs.
import { fromNode, resample, side } from './ways.mjs';

/** What a worker has to know of such a street, besides what it has of all of them. */
export const forWorker = (e, edges) => ({
  ...((e.verge || e.mates) && { a: e.a, b: e.b }), ...(e.verge && { verge: 1 }), ...(e.more && { more: e.more }), ...(e.gores && { gores: e.gores }),
  ...(e.mates && { mates: e.mates.map(({ i, end, lead }) => ({ end, lead, hw: edges[i].hw, pts: edges[i].pts })) }),
});

/** Metres of the world: the coast road from the stadiums to Παλαιό Φάληρο, and the end of Συγγρού. */
const AREA = [-4200, 3745, -3290, 4520], LINKS = 4660; // a ramp without a name may reach further south
const AVENUE = /Συγγρού$/, STREET = /^Παλαιά/; // the first has its pavements up to the fork, the second all along, beside the tram
const WALK = 0.3, TWO = 3.7; // metres: the kerb itself, and half of a road with two lanes
export const NOSE = 3; // metres between two roads from which on there is a kerb round what lies between them, and no asphalt
const REACH = 110, FULL = 2.6; // metres from the fork that a road may move over, and how many times as far apart as at the fork they are when both are where the map has them
const TAPER = 30; // metres over which a road gets wider or narrower
const SLIM = 0.4, LINES = [0.55, 1.6], TIGHT = [2.4, 3.3]; // metres: a difference in width that shows; what is left between two roads side by side, more beside a ramp with two lanes: those go up and have a wall; and half of a ramp with one lane or two where there is no more room
const LATE = 90, THIN = 1.2; // metres: where two roads go on side by side the nose comes sooner, with less between them

const inside = ([x, z], south) => x > AREA[0] && x < AREA[2] && z > AREA[1] && z < south;

/** Changes the streets in place. name(e): what a street is called. Returns the forks and merges and what meets there. */
export function delta(edges, nodes, name) {
  const roads = new Set(), at = new Map(), forks = [];
  for (const e of edges) {
    if (e.cls !== 0 || !e.one || STREET.test(name(e))) continue;
    if (!AVENUE.test(name(e)) && e.pts.every((p) => inside(p, name(e) ? AREA[3] : LINKS)) && (name(e) || e.lanes > 1 || !(e.pts[0][1] > AREA[3] - 20 && e.pts.at(-1)[0] > -3490))) {
      roads.add(e), (e.verge = 1), (e.fast = true), (e.walk = WALK), (e.park = 0);
      if (e.lanes === 2) e.hw = TWO;
    }
    if (e.pts.some((p) => inside(p, LINKS))) for (const [n, k] of [[e.a, 'out'], [e.b, 'in']]) { if (!at.has(n)) at.set(n, { in: [], out: [] }); at.get(n)[k].push(e); }
  }
  apart();
  for (const [n, { in: into, out }] of at) {
    const all = [...into, ...out], fork = into.length === 1 && out.length === 2;
    if (!all.some((e) => roads.has(e))) continue;
    if (fork || (into.length === 2 && out.length === 1)) forks.push(part(n, fork ? into[0] : out[0], fork ? out : into, fork));
    else if (into.length === 1 && out.length === 1 && Math.abs(into[0].hw - out[0].hw) > SLIM) taper(n, ...(into[0].hw > out[0].hw ? [into[0], out[0]] : [out[0], into[0]]));
  }
  // the ends of a short road have both moved by now
  for (const { node, left, right } of forks) {
    const { nose, rows } = between(left, right, node, at), end = +(left.a !== node);
    if (nose) (left.gores ??= []).push({ end, rows }), (left.more ??= []).push({ end, ring: [...rows.map((q) => q.slice(0, 2)), ...rows.map((q) => q.slice(2)).reverse()] });
  }
  return forks.map((f) => ({ ...f, left: f.left.i, right: f.right.i }));

  /** A ramp that runs along a wider road in the same direction, and does not come out of it there, keeps off its lanes. */
  function apart() {
    const near = [...new Set([...at.values()].flatMap((v) => [...v.in, ...v.out]))], level = (e) => (e.up ? 1 : 0), left = new Set(near.filter((e) => !name(e) && e.lanes < 3));
    for (const first of left) {
      const chain = [first], single = (n) => { const v = at.get(n); return v.in.length === 1 && v.out.length === 1; };
      for (let e; single(chain.at(-1).b) && left.has((e = at.get(chain.at(-1).b).out[0])) && !chain.includes(e); ) chain.push(e);
      for (let e; single(chain[0].a) && left.has((e = at.get(chain[0].a).in[0])) && !chain.includes(e); ) chain.unshift(e);
      for (const e of chain) left.delete(e);
      const line = chain.flatMap((e, k) => resample(e.pts, 3, e.len).slice(k ? 1 : 0).map((p) => ({ ...p, e }))), ends = [chain[0].a, chain.at(-1).b];
      const beside = (hw, x, z, dx, dz, own) => {
        let far = 0;
        for (const o of near) {
          if (!name(o) || chain.includes(o) || level(o) !== level(own) || [o.a, o.b].some((n) => ends.includes(n) && (n === own.a || n === own.b))) continue;
          for (let k = 1; k < o.pts.length; k++) {
            const [ax, az] = o.pts[k - 1], u = o.pts[k][0] - ax, v = o.pts[k][1] - az, l = Math.hypot(u, v), t = ((x - ax) * u + (z - az) * v) / l / l;
            if (t < 0 || t > 1 || (u * dx + v * dz) / l < 0.9) continue;
            const off = ((x - ax - u * t) * -v + (z - az - v * t) * u) / l, least = hw + o.hw + LINES[own.lanes > 1 ? 1 : 0]; // off: to the right of it
            if (Math.abs(off) < least && least - Math.abs(off) > Math.abs(far)) far = Math.sign(off) * (least - Math.abs(off));
          }
        }
        return far;
      };
      const push = line.map((p) => beside(p.e.lanes > 1 ? TIGHT[1] : TIGHT[0], p.x, p.z, p.dx, p.dz, p.e));
      if (!push.some(Boolean)) continue;
      // over some metres before and after as well, and not at its ends
      const span = (l, k, f) => f(l.slice(Math.max(0, k - 4), k + 5)), wide = push.map((_, k) => span(push, k, (l) => Math.max(...l) + Math.min(...l))), even = wide.map((_, k) => span(wide, k, (l) => l.reduce((a, b) => a + b, 0) / l.length));
      const moved = line.map((p, k) => { const w = Math.min(1, Math.min(k, line.length - 1 - k) / 8); return side(p, even[k] * w * w * (3 - 2 * w)); });
      let from = 0;
      for (const e of chain) {
        const n = Math.max(1, Math.round(e.len / 3)), own = push.slice(from, from + n + 1);
        if (even.slice(from, from + n + 1).some((v) => Math.abs(v) > 0.05)) e.pts = thin(moved.slice(from, from + n + 1)), (e.len = length(e.pts));
        if (own.some(Boolean)) e.hw = TIGHT[e.lanes > 1 ? 1 : 0];
        from += n;
        if (e !== chain.at(-1)) [nodes[e.b].x, nodes[e.b].z] = moved[from];
      }
    }
  }
  /** The narrower of two roads that go on in one another begins as wide as the other one ends. */
  function taper(n, wide, slim) {
    const { pts } = fromNode(slim, n), line = resample(pts, 2, Math.min(TAPER, slim.len * 0.8)), end = line.at(-1).s;
    const w = (s) => slim.hw + (wide.hw - slim.hw) * (1 - s / end);
    (slim.more ??= []).push({ end: +(slim.a !== n), ring: [...line.map((p) => side(p, w(p.s))), ...line.map((p) => side(p, -w(p.s))).reverse()] });
    for (const e of [wide, slim]) opens(e, n);
  }
  /** One road becomes two (or two become one, which is the same looked at from the other end). */
  function part(n, stem, both, fork) {
    const P = both.map((e) => ({ e, ...fromNode(e, n) })), end = Math.min(REACH, ...both.map((e) => e.len));
    const lines = P.map(({ pts }) => resample(pts, 1.5, end)), far = Math.min(...lines.map((l) => l.length)) - 1, mid = Math.min(far, 24);
    // which of them is on the left for whoever comes from the stem
    const across = (k) => { const [p, q] = [lines[0][k], lines[1][k]]; return (q.x - p.x) * -p.dz + (q.z - p.z) * p.dx; };
    if (across(mid) < 0) P.reverse(), lines.reverse();
    const [L, R] = P, W = Math.max(stem.hw, L.e.hw, R.e.hw), c = [L.e.hw - W, W - R.e.hw], D = c[1] - c[0], w = c[1] / D; // how far each is from the middle of the stem, and how much the left one counts for the line between them
    const apart = (k) => Math.hypot(lines[1][k].x - lines[0][k].x, lines[1][k].z - lines[0][k].z), now = [[], []];
    for (let k = 0; k <= far; k++) {
      const [p, q] = [lines[0][k], lines[1][k]], x = p.x * w + q.x * (1 - w), z = p.z * w + q.z * (1 - w), dx = p.dx * w + q.dx * (1 - w), dz = p.dz * w + q.dz * (1 - w), l = Math.hypot(dx, dz) || 1;
      const m = apart(k) / D, blend = Math.min(1, ((far - k) * 1.5) / 18), wide = m + (Math.pow(1 + Math.pow(m, 6), 1 / 6) - m) * blend * blend * (3 - 2 * blend);
      for (const s of [0, 1]) now[s].push(m > FULL ? [lines[s][k].x, lines[s][k].z] : [x - (dz / l) * c[s] * wide, z + (dx / l) * c[s] * wide]);
      if (m > FULL && k > 8) break;
    }
    P.forEach(({ e, back }, s) => {
      const s0 = lines[s][now[s].length - 1].s, rest = P[s].pts.filter((_, k) => P[s].cum[k] > s0 + 1), pts = [...thin(now[s]), ...rest];
      e.pts = back ? pts.reverse() : pts, (e.len = length(e.pts)), opens(e, n);
      if (e.cum) e.cum = e.pts.reduce((l, p, k) => [...l, k ? l[k - 1] + Math.hypot(p[0] - e.pts[k - 1][0], p[1] - e.pts[k - 1][1]) : 0], []);
    });
    opens(stem, n);
    // their lines are not drawn across the lanes of the other one; the one that goes on has a broken line there
    const lead = L.e.lanes - R.e.lanes || (Math.abs(c[1]) - Math.abs(c[0])) ? (Math.abs(c[0]) <= Math.abs(c[1]) ? 0 : 1) : 0;
    P.forEach(({ e }, s) => (e.mates ??= []).push({ i: P[1 - s].e.i, end: +(e.a !== n), lead: s === lead }));
    return { node: n, fork, stem: stem.i, left: L.e, right: R.e };
  }
}
/** Says of a sign ({ x, z on the kerb, dx, dz the way of who reads it }) whether it is for a ramp. */
export function onRamp(edges) {
  const roads = edges.filter((e) => e.verge);
  return ({ x, z, dx, dz }) => roads.some(({ pts, hw }) => pts.some((b, k) => {
    if (!k) return false;
    const a = pts[k - 1], u = b[0] - a[0], v = b[1] - a[1], l = Math.hypot(u, v) || 1, t = Math.min(1, Math.max(0, ((x - a[0]) * u + (z - a[1]) * v) / l / l));
    return Math.hypot(a[0] + u * t - x, a[1] + v * t - z) < hw + 1 && Math.abs(u * dx + v * dz) > 0.8 * l;
  }));
}
/** What meets at every junction of the wide roads: n -> { in, out }. */
export function roadsAt(edges) {
  const at = new Map();
  for (const e of edges) for (const [n, k] of [[e.a, 'out'], [e.b, 'in']]) { if (!at.has(n)) at.set(n, { in: [], out: [] }); at.get(n)[k].push(e); }
  return at;
}
/** The line of a road from the junction n on, and of those that it goes on in, up to so many metres. */
function onward(e, n, most, at) {
  const pts = fromNode(e, n).pts;
  for (let to = e.a === n ? e.b : e.a; length(pts) < most; ) {
    const all = at.get(to), next = all && [...all.in, ...all.out].filter((o) => o !== e);
    if (next?.length !== 1 || all.in.length !== 1) break;
    pts.push(...fromNode(next[0], to).pts.slice(1)), (e = next[0]), (to = e.a === to ? e.b : e.a);
  }
  return pts;
}
/** What lies between two roads from the junction n on, the left one and the right one as seen from there: rows of [x, z of the edge of the one, x, z of the edge of the other], a metre apart, up to the nose:
    { x, z, dx, dz: the way it looks from the junction, gap: metres between them there, k: how many metres on }. most: metres that one looks ahead, and how far apart they are at the end. */
export function between(L, R, n, at, most = [150, NOSE]) {
  const inner = [L, R].map((e, s) => resample(onward(e, n, most[0], at), 1, most[0]).map((p) => [...side(p, (s ? -1 : 1) * e.hw), p]));
  let rows = [], nose = null, tip = null;
  const seen = (k, [ax, az, bx, bz], p, q) => { const dx = p.dx + q.dx, dz = p.dz + q.dz, l = Math.hypot(dx, dz) || 1; return { x: (ax + bx) / 2, z: (az + bz) / 2, dx: dx / l, dz: dz / l, gap: Math.hypot(bx - ax, bz - az), k }; }, noses = [];
  for (let k = 0; k < Math.min(...inner.map((l) => l.length)); k++) {
    const [p, q] = [inner[0][k], inner[1][k]], gap = (q[0] - p[0]) * -p[2].dz + (q[1] - p[1]) * p[2].dx;
    if (gap < 0.02) { rows = [], (noses.length = 0); continue; }
    tip ??= k;
    rows.push([p[0], p[1], q[0], q[1]]), noses.push(seen(k, rows.at(-1), p[2], q[2]));
    if (gap >= most[1]) break;
  }
  nose = noses.at(-1) ?? null;
  if (most[1] === NOSE && nose && (nose.gap < NOSE || nose.k > LATE)) {
    const k = noses.findIndex((o) => o.gap > THIN);
    if (k > 3) (nose = noses[k]), (rows.length = k + 1);
  }
  return { nose, rows, tip };
}
/** Its lines go on to the very end there: nothing crosses. */
const opens = (e, n) => { (e.opens ??= [0, 0])[e.a === n ? 0 : 1] = 1; };
const length = (pts) => pts.reduce((s, p, k) => s + (k ? Math.hypot(p[0] - pts[k - 1][0], p[1] - pts[k - 1][1]) : 0), 0);
/** Only the points that a line needs, to 4 cm. */
export function thin(pts, off = 0.04) {
  const keep = new Set([0, pts.length - 1]), cut = (a, b) => {
    const [ax, az] = pts[a], dx = pts[b][0] - ax, dz = pts[b][1] - az, l = Math.hypot(dx, dz) || 1;
    let worst = off, at = 0;
    for (let k = a + 1; k < b; k++) { const d = Math.abs((pts[k][0] - ax) * dz - (pts[k][1] - az) * dx) / l; if (d > worst) (worst = d), (at = k); }
    if (at) keep.add(at), cut(a, at), cut(at, b);
  };
  cut(0, pts.length - 1);
  return [...keep].sort((a, b) => a - b).map((k) => pts[k]);
}
