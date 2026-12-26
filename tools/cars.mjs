// Real cars for the street: from the drawings in tools/cars to public/cars, each in four versions with fewer and fewer triangles.
// A drawing lays lamps, glass and gaps in thin sheets over the body. With fewer triangles the sheets would sink into it, so here the body is cut along their edges and every piece of it is one thing.
//   node tools/cars.mjs [id ...]
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { MeshoptSimplifier as simplifier } from 'three/examples/jsm/libs/meshopt_simplifier.module.js';
import { build, smooth, View } from './cars/carbody.js';
import { pack, weld } from '../src/world/thin.js';
import { KIND, MAKES, REAL, WORDS } from '../src/actors/makes.js';

/** For each version: how far anything may move, in metres; how long the triangles along an edge may be; the smallest shape and the narrowest line that are still drawn; how far what lies on the body
    stands off, so that one with fewer corners does not swallow it; the corners of a wheel; and whether the body lines are there, which only look right with all of their corners. As many triangles as the bodies of vehicles.js have, which take over again further away. */
const VERSIONS = [
  { error: 0.0022, finest: 0.006, small: 0, thin: 0, off: 0.0045, round: 36, badges: true, creases: true },
  { error: 0.008, finest: 0.012, small: 0.035, thin: 0.004, off: 0.011, round: 18, badges: true },
  { error: 0.022, finest: 0.03, small: 0.06, thin: 0.012, off: 0.026, round: 10 },
  // for the parked ones further off, of which there are hundreds
  { error: 0.05, finest: 0.07, small: 0.14, thin: 1, off: 0.05, round: 6, plain: true },
];

const LAMPS = { red: KIND.tail, deep: KIND.tail, lens: KIND.head, day: KIND.day, bowl: KIND.bowl, clear: KIND.bowl, smoke: KIND.bowl, glass: KIND.glass };
/** What the game's shader is told about a material of the drawing. The mirrors' and the grille's own shine is not told: there the colour has to say it. */
const DULL = { chrome: 0.62, silver: 0.55 };
const coat = (M, of) => {
  const m = M[of], k = DULL[of] ?? 1;
  return { of, color: of === 'body' ? [1, 1, 1] : m.color.toArray().map((v) => v * k), paint: of === 'body' ? 1 : 0, rough: m.roughness ?? 1, kind: LAMPS[of] ?? 0 };
};

const inside = (x, y, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > y !== P[j][1] > y && x < ((P[j][0] - P[i][0]) * (y - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };

/** Edges in cells, to find quickly how far the nearest is. */
class Edges {
  constructor() { this.cells = new Map(); }
  add(a, b) {
    const S = 0.04, n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (S / 2)));
    let last;
    for (let i = 0; i <= n; i++) {
      const k = Math.floor((a[0] + ((b[0] - a[0]) * i) / n) / S) + 1000 * Math.floor((a[1] + ((b[1] - a[1]) * i) / n) / S);
      if (k !== last) this.cells.has(k) ? this.cells.get(k).push([a, b]) : this.cells.set(k, [[a, b]]);
      last = k;
    }
  }
  near(x, y, most) {
    const S = 0.04, r = Math.ceil(most / S), i = Math.floor(x / S), j = Math.floor(y / S);
    let d = most;
    for (let u = -r; u <= r; u++) for (let v = -r; v <= r; v++) for (const [a, b] of this.cells.get(i + u + 1000 * (j + v)) || []) {
      const p = b[0] - a[0], q = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * p + (y - a[1]) * q) / (p * p + q * q || 1)));
      d = Math.min(d, Math.hypot(x - a[0] - p * t, y - a[1] - q * t));
    }
    return d;
  }
}

/** The body and the cabin, cut along everything that is drawn on them, and the lines as strips that lie on it. */
function skin(car, raw, { error, thin, small, finest, off, creases: bends }) {
  const { views, body, cabin } = raw, marks = raw.laid.filter((m) => !m.line && Math.max(...[0, 1].map((k) => Math.max(...m.shape.map((p) => p[k])) - Math.min(...m.shape.map((p) => p[k])))) >= small).map((m) => ({ ...m, box: [0, 1].flatMap((k) => [Math.min(...m.shape.map((p) => p[k])), Math.max(...m.shape.map((p) => p[k]))]) })).sort((a, b) => b.lift - a.lift);
  const edges = Object.fromEntries(Object.keys(views).map((k) => [k, new Edges()]));
  for (const { view, shape } of marks) shape.forEach((p, i) => edges[view].add(p, shape[(i + 1) % shape.length]));
  const seen = Object.entries(views).map(([name, V]) => ({ name, V, marks: marks.filter((m) => m.view === name) })).filter((v) => v.marks.length);
  const creases = ((bends && car.creases) || []).map(({ view = 'side', at, wide = 0.05, deep = 0.35, one = view !== 'side' && view !== 'top' }) => ({ V: views[view], line: smooth(at, 0.03), wide, deep, one }));

  /** Where a place on the body lies in a view, or nothing if something else is in front of it there. */
  const on = (V, p, n) => {
    const q = V.at(p[V.u], p[V.v], 0);
    return q && Math.abs(q.p[V.d] - p[V.d]) < 0.012 + 0.012 / Math.max(0.15, Math.abs(n[V.d]));
  };
  // drawn on one side and mirrored: what is asked is asked of the side with z > 0, and `one` says where it is not so
  const top = (p, n) => {
    const s = p[2] < 0 ? -1 : 1;
    let best = null;
    for (const { name, V, marks } of seen) {
      const flat = name === 'side' || name === 'top', P = [p[0], p[1], p[2] * s], N = [n[0], n[1], n[2] * s], see = V.sign * (flat ? N : n)[V.d];
      if (see < 0.16) continue;
      let ok;
      for (const m of marks) {
        if (best && m.lift <= best.lift) break;
        if (see <= m.least) continue;
        const both = flat || m.one;
        for (const w of flat ? (m.one && m.one !== s ? [] : [1]) : both ? [1] : [1, -1]) {
          const x = flat ? P[V.u] : p[V.u] * w, y = P[V.v];
          if (x < m.box[0] || x > m.box[1] || y < m.box[2] || y > m.box[3] || !inside(x, y, m.shape)) continue;
          if (!(ok ??= on(V, flat ? P : p, flat ? N : n))) break;
          best = m;
          break;
        }
        if (ok === false) break;
      }
    }
    return best;
  }, label = (p, n) => top(p, n)?.of ?? 'body';
  const edge = (p, n, most) => {
    const s = p[2] < 0 ? -1 : 1;
    let d = most;
    for (const { name, V } of seen) {
      const flat = name === 'side' || name === 'top';
      if (V.sign * (flat && V.d === 2 ? n[V.d] * s : n[V.d]) < 0.1) continue;
      d = Math.min(d, edges[name].near(flat && V.u === 2 ? p[V.u] * s : p[V.u], V.v === 2 ? p[2] * s : p[V.v], d));
      if (!flat) d = Math.min(d, edges[name].near(-p[V.u], p[V.v], d));
    }
    return d;
  };

  // all of the two hulls that is not inside the other one
  const P = [], N = [], T = [], alone = { body: ['side', 'top'].map((k) => new View([body], k === 'side' ? [0, 1, 2, 1] : [0, 2, 1, 1])), cabin: ['side', 'top'].map((k) => new View([cabin], k === 'side' ? [0, 1, 2, 1] : [0, 2, 1, 1])) };
  const within = (o, [x, y, z]) => { const a = alone[o][0].at(x, y, 0.001), b = alone[o][1].at(x, Math.abs(z), 0.001); return a && b && a.p[2] > Math.abs(z) + 0.012 && b.p[1] > y + 0.012; };
  for (const [g, other] of [[body, 'cabin'], [cabin, 'body']]) {
    const at = P.length, p = g.attributes.position, n = g.attributes.normal, I = g.index.array, gone = [];
    // corners on the middle line are there twice, once for each half
    const same = new Map();
    const to = Array.from({ length: p.count }, (_, i) => {
      const q = [p.getX(i), p.getY(i), p.getZ(i)], k = q.map((v) => Math.round(v * 1e5)).join();
      if (same.has(k)) return same.get(k);
      same.set(k, P.length), P.push(q), N.push([n.getX(i), n.getY(i), n.getZ(i)]), (gone[P.length - 1] = within(other, q));
      return P.length - 1;
    });
    for (let i = 0; i < I.length; i += 3) { const t = [to[I[i]], to[I[i + 1]], to[I[i + 2]]]; if (new Set(t).size === 3 && !t.every((k) => gone[k])) T.push(t); }
    if (P.length === at) throw Error('empty hull');
  }

  // smaller towards the edges of what is drawn. An edge is halved for both of its triangles or for neither, so that no crack opens
  const half = (a, b) => { P.push(P[a].map((v, k) => (v + P[b][k]) / 2)); const n = N[a].map((v, k) => v + N[b][k]), l = Math.hypot(...n) || 1; return N.push(n.map((v) => v / l)) - 1; };
  let tris = T;
  for (let round = 0; round < 12; round++) {
    const cut = new Map(), key = (a, b) => (a < b ? a * 4194304 + b : b * 4194304 + a);
    const ask = (a, b) => {
      const k = key(a, b);
      if (cut.has(k)) return;
      const len = Math.hypot(P[a][0] - P[b][0], P[a][1] - P[b][1], P[a][2] - P[b][2]);
      if (len <= finest) return cut.set(k, -1);
      const m = P[a].map((v, i) => (v + P[b][i]) / 2), n = N[a].map((v, i) => (v + N[b][i]) / 2);
      let want = edge(m, n, len * 0.8) < len * 0.75;
      cut.set(k, want ? half(a, b) : -1);
    };
    for (const [a, b, c] of tris) ask(a, b), ask(b, c), ask(c, a);
    const next = [];
    for (const t of tris) {
      const h = [0, 1, 2].map((i) => cut.get(key(t[i], t[(i + 1) % 3]))), n = h.filter((v) => v >= 0).length;
      if (!n) next.push(t);
      else if (n === 3) next.push([t[0], h[0], h[2]], [h[0], t[1], h[1]], [h[2], h[1], t[2]], [h[0], h[1], h[2]]);
      else if (n === 1) { const i = h.findIndex((v) => v >= 0), [a, b, c] = [t[i], t[(i + 1) % 3], t[(i + 2) % 3]]; next.push([a, h[i], c], [h[i], b, c]); }
      else { const i = h.findIndex((v) => v < 0), a = t[i], b = t[(i + 1) % 3], c = t[(i + 2) % 3], p = h[(i + 1) % 3], q = h[(i + 2) % 3]; next.push([c, q, p], [a, b, p], [a, p, q]); }
    }
    if (next.length === tris.length) break;
    tris = next;
  }

  // cut where one thing ends and another begins
  const of = P.map((p, i) => label(p, N[i])), out = [], halves = new Map();
  const border = (a, b) => {
    const k = a < b ? a * 4194304 + b : b * 4194304 + a;
    if (halves.has(k)) return halves.get(k);
    const [p, q] = a < b ? [a, b] : [b, a], mixed = (t) => { const n = N[p].map((v, i) => v + (N[q][i] - v) * t), l = Math.hypot(...n) || 1; return [P[p].map((v, i) => v + (P[q][i] - v) * t), n.map((v) => v / l)]; };
    let lo = 0, hi = 1;
    for (let i = 0; i < 9; i++) { const m = (lo + hi) / 2; label(...mixed(m)) === of[p] ? (lo = m) : (hi = m); }
    const [at, n] = mixed((lo + hi) / 2);
    P.push(at);
    const i = N.push(n) - 1;
    halves.set(k, i);
    return i;
  };
  for (const [a, b, c] of tris) {
    const A = of[a], B = of[b], C = of[c];
    if (A === B && B === C) out.push([A, a, b, c]);
    else if (A !== B && B !== C && C !== A) {
      const p = border(a, b), q = border(b, c), r = border(c, a), m = half(p, q);
      out.push([A, a, p, m], [A, a, m, r], [B, b, q, m], [B, b, m, p], [C, c, r, m], [C, c, m, q]);
    } else {
      const [x, y, z] = A === B ? [c, a, b] : B === C ? [a, b, c] : [b, c, a], p = border(x, y), q = border(z, x); // x is alone
      out.push([of[x], x, p, q], [of[y], p, y, z], [of[y], p, z, q]);
    }
  }
  // where a surface turns away from a view, crumbs of what is drawn there remain: they become what is around them
  const up = P.map((_, i) => i), top1 = (i) => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }, own = new Map(), node = (l, i) => { const k = l + i; own.has(k) || (own.set(k, up.length), up.push(up.length)); return own.get(k); };
  for (const [l, a, b, c] of out) (up[top1(node(l, a))] = top1(node(l, b))), (up[top1(node(l, b))] = top1(node(l, c)));
  const size = new Map(), around = new Map();
  for (const [l, ...t] of out) { const k = top1(node(l, t[0])), b = size.get(k) || [9, 9, 9, -9, -9, -9]; for (const i of t) { P[i].forEach((v, d) => ((b[d] = Math.min(b[d], v)), (b[d + 3] = Math.max(b[d + 3], v)))); around.has(i) ? around.get(i).add(l) : around.set(i, new Set([l])); } size.set(k, b); }
  const crumb = (l, i) => { const b = size.get(top1(node(l, i))); return Math.hypot(b[3] - b[0], b[4] - b[1], b[5] - b[2]) < 0.03; }, turned = new Map();
  for (const [l, ...t] of out) if (crumb(l, t[0])) for (const i of t) for (const o of around.get(i)) if (o !== l && !crumb(o, i)) turned.set(top1(node(l, i)), o);
  for (const t of out) t[0] = turned.get(top1(node(t[0], t[1]))) ?? t[0];

  // gaps between doors and the like would tie the body to thousands of corners
  const strips = [];
  for (const m of raw.laid) {
    if (!m.line || m.wide < thin) continue;
    const V = views[m.view], flat = m.view === 'side' || m.view === 'top', L = smooth(m.line, 0.012);
    const row = L.map(([u, y], i) => {
      const v = m.view === 'side' ? Math.max(y, raw.sill(u) + 0.004) : y, a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, across = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
      const [mid, p, q] = [0, 1, -1].map((s) => V.at(u + (across[0] * s * m.wide) / 2, v + (across[1] * s * m.wide) / 2, off));
      if (!mid || !p || !q || V.sign * mid.n[V.d] < m.least || (top(V.at(u, v, 0).p, mid.n)?.lift ?? 0) > m.lift) return null;
      return { mid: mid.p, n: mid.n, p: p.p, q: q.p };
    });
    const far = (a, b, c) => { const d = c.map((v, i) => v - a[i]), e = b.map((v, i) => v - a[i]), t = Math.max(0, Math.min(1, d.reduce((s, v, i) => s + v * e[i], 0) / (e.reduce((s, v) => s + v * v, 0) || 1))); return Math.hypot(...d.map((v, i) => v - e[i] * t)); };
    for (let from = 0; from < row.length - 1; ) {
      if (!row[from]) { from++; continue; }
      // as far as it is nearly straight
      let to = from;
      while (row[to + 1] && Math.hypot(...row[to + 1].mid.map((v, k) => v - row[from].mid[k])) < 0.6 && row.slice(from + 1, to + 1).every((r) => far(row[from].mid, row[to + 1].mid, r.mid) < Math.min(error, 0.004))) to++;
      if (to === from) { from++; continue; }
      const [a, b] = [row[from], row[to]];
      for (const s of flat ? (m.one ? [m.one] : [1, -1]) : m.one ? [1] : [1, -1]) strips.push([m.of, [a.p, a.q, b.p, b.q].map(([x, y, z]) => [x, y, z * s]), [a.n, a.n, b.n, b.n].map(([x, y, z]) => [x, y, z * s])]);
      from = to;
    }
  }
  // the lines of the body, as in the drawing: a ribbon whose light turns along its middle
  for (const { V, line: L, wide, deep, one } of creases) {
    const row = L.map(([u, v], i) => {
      const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, m = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l], t = Math.min(1, Math.min(i, L.length - 1 - i) / 5) * deep;
      const [p, q, o] = [-0.5, 0, 0.5].map((k) => V.at(u + m[0] * k * wide, v + m[1] * k * wide, off * (k ? 0.1 : 0.5))), bend = (s) => { const n = [...q.n]; (n[V.u] += m[0] * t * s), (n[V.v] += m[1] * t * s); const z = Math.hypot(...n); return n.map((x) => x / z); };
      return p && q && o && V.sign * q.n[V.d] > 0.2 && Math.hypot(...p.p.map((x, k) => x - o.p[k])) < wide * 2 && (top(V.at(u, v, 0).p, q.n)?.lift ?? 0) === 0 ? { p: [p.p, q.p, q.p, o.p], n: [p.n, bend(-1), bend(1), o.n] } : null;
    });
    for (let i = 0; i < row.length - 1; ) {
      const step = i < 5 || i > row.length - 8 ? 1 : 3, a = row[i], b = row[Math.min(row.length - 1, i + step)];
      if (a && b && row.slice(i, i + step).every(Boolean)) for (const s of one ? [1] : [1, -1]) for (const k of [0, 2]) strips.push(['body', [a.p[k], a.p[k + 1], b.p[k], b.p[k + 1]].map(([x, y, z]) => [x, y, z * s]), [a.n[k], a.n[k + 1], b.n[k], b.n[k + 1]].map(([x, y, z]) => [x, y, z * s])]);
      i += step;
    }
  }
  return { P, N, T: out, strips };
}

const sizes = { position: 3, normal: 3, color: 3, surf: 3, hub: 3, lines: 2 };
class Soup {
  constructor() { this.v = Object.fromEntries(Object.keys(sizes).map((k) => [k, []])); }
  add(p, n, { color, paint, rough, kind }, hub = [0, 0, 0], lines = [0, 0]) {
    const { v } = this;
    v.position.push(...p), v.normal.push(...n), v.color.push(...color), v.surf.push(paint, rough, kind), v.hub.push(...hub), v.lines.push(...lines);
  }
  get size() { return this.v.position.length / 3; }
  /** three.js's sort of attributes. */
  all() { return Object.fromEntries(Object.entries(this.v).map(([k, a]) => [k, { array: new Float32Array(a), itemSize: sizes[k], normalized: false }])); }
}

/** Fewer triangles, while nothing moves by more than error. whole: small pieces stay as well, where one that is gone would be a hole. */
function fewer(soup, error, whole, plain) {
  const all = soup.all(), first = weld(all), used = [...new Set(first)], at = new Map(used.map((v, i) => [v, i])), n = used.length, place = new Float32Array(n * 3), rest = new Float32Array(n * 3);
  // each corner once: the simplifier counts copies that no triangle uses as well, takes every place for a tangle, and leaves it alone
  used.forEach((v, i) => (place.set(all.position.array.subarray(v * 3, v * 3 + 3), i * 3), rest.set(all.normal.array.subarray(v * 3, v * 3 + 3), i * 3)));
  const w = Array(3).fill(error / (plain ? 0.3 : 0.09));
  return simplifier.simplifyWithAttributes(Uint32Array.from(first, (v) => at.get(v)), place, 3, rest, 3, w, null, 0, error, ['ErrorAbsolute', ...(whole ? [] : plain ? ['Prune', 'Permissive'] : ['Prune'])])[0].map((i) => used[i]);
}

/** The wheels, with no more corners than one can see. */
function wheels({ axle, track, wheel }, { round: n }, put) {
  const { R, rim, wide = 0.2, spokes: { n: count = 5, twin = 0, w = 0.05, cover = false, dark = false, twist = 0, fork = 0, spread = 0.2 } = {} } = wheel, h = wide / 2, fine = n > 30;
  const [w0, w1] = Array.isArray(w) ? w : [w * 1.15, w * 0.85], lathe = (P, of, s, hub, seg = n) => {
    for (let k = 1; k < P.length; k++) {
      const [a, b] = [P[k - 1], P[k]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), N = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l];
      const at = ([r, y], i) => { const q = (i / seg) * Math.PI * 2; return [[hub[0] + Math.cos(q) * r, hub[1] + Math.sin(q) * r, hub[2] + s * y], [Math.cos(q) * N[0], Math.sin(q) * N[0], s * N[1]]]; };
      for (let i = 0; i < seg; i++) for (const [p, j] of [[a, i], [b, i], [a, i + 1], [b, i], [b, i + 1], [a, i + 1]]) put(...at(p, j), of, hub);
    }
  };
  for (const [x, wideness] of [[axle[0], track[0]], [axle[1], track[1]]]) for (const s of [1, -1]) {
    const hub = [x, R, (s * wideness) / 2], rimOf = dark ? 'gloss' : 'silver';
    lathe(fine ? [[R - 0.012, -h], [R, -h + 0.03], [R, h - 0.03], [R - 0.018, h - 0.006], [R - 0.045, h], [rim + 0.012, h - 0.004], [rim, h - 0.016]] : n > 12 ? [[R, -h + 0.02], [R, h - 0.03], [R - 0.03, h], [rim, h - 0.012]] : [[R, -h + 0.02], [R, h - 0.02], [rim, h - 0.006]], 'tyre', s, hub);
    if (n > 12) lathe([[rim, h - 0.014], ...(fine ? [[rim - 0.02, h - 0.03]] : []), [rim - 0.03, -h * 0.4]], rimOf, s, hub);
    lathe([[rim - 0.01, h - (n > 12 ? 0.09 : 0.012)], [0, h - (n > 12 ? 0.09 : 0.012)]], 'gap', s, hub, Math.min(n, 18));
    if (fine) lathe([[0.062, h - 0.045], [0.05, h - 0.022], [0, h - 0.02]], 'silver', s, hub, 14);
    // the spokes: flat, as in the drawing
    const S = fine ? 4 : n > 12 ? 2 : 1, r0 = n > 12 ? 0.045 : 0.02, r1 = rim - 0.006;
    const bar = (off, from, to, scale, up, of) => {
      const at = (i, side) => { const t = from + ((to - from) * i) / S, r = r0 + (r1 - r0) * t, a = off(t), b = ((w0 + (w1 - w0) * t) * scale) / 2, c = Math.cos(a), q = Math.sin(a); return [hub[0] + r * c - side * b * q, hub[1] + r * q + side * b * c, hub[2] + s * (h - (n > 12 ? 0.024 : 0.008) + 0.012 * Math.sin(t * 3) * (n > 12) + up)]; };
      for (let i = 0; i < S; i++) for (const [k, e] of s > 0 ? [[i, -1], [i + 1, -1], [i, 1], [i + 1, -1], [i + 1, 1], [i, 1]] : [[i, -1], [i, 1], [i + 1, -1], [i + 1, -1], [i, 1], [i + 1, 1]]) put(at(k, e), [0, 0, s], of, hub);
    };
    for (let k = 0; k < count; k++) for (const o of twin && n > 12 ? [-twin, twin] : [0]) {
      const a = (k / count) * Math.PI * 2 + Math.PI / 2, mid = (t) => a + o * (0.3 + 0.7 * t) + twist * t * t, wider = twin && n <= 12 ? 1.8 : 1;
      const arms = fork && n > 12 ? [[mid, 0, fork, 1], [(t) => mid(t) + spread * ((t - fork) / (1 - fork)), fork, 1, 0.75], [(t) => mid(t) - spread * ((t - fork) / (1 - fork)), fork, 1, 0.75]] : [[mid, 0, 1, fork ? 1.6 : wider]];
      for (const [f, from, to, scale] of arms) dark ? (n > 12 && bar(f, from, to, scale, 0, 'gloss'), bar(f, from, to, scale * dark, 0.003, 'silver')) : bar(f, from, to, scale, 0, 'silver');
    }
  }
}

function bake(car) {
  const raw = build(car, car.color, true), { M, lots, views } = raw, L = car.length;
  M.plastic ??= M.black;
  const mats = (of) => coat(M, of);
  return VERSIONS.map((version, level) => {
    const { error, off, badges, plain } = version;
    const kinds = [], put = (soup, e) => kinds.push([soup, e]);
    // the body
    const { P, N, T, strips } = skin(car, raw, version), hull = new Soup(), flat = new Soup();
    for (const [of, ...t] of T) for (const i of t) hull.add(P[i], N[i], mats(of));
    put(hull, error);
    for (const [of, p, n] of strips) for (const k of [0, 1, 2, 1, 3, 2]) flat.add(p[k], n[k], mats(of));
    // what is fixed to it, and the wheels
    const rest = new Soup(), round = new Soup();
    for (const [of, list] of Object.entries(lots)) for (const g of list) {
      if (plain && !['plastic', 'black', 'body', 'gloss', 'well', 'gap'].includes(of)) continue;
      const { hub } = g.userData, p = g.attributes.position, n = g.attributes.normal;
      if (!hub) for (let i = 0; i < p.count; i++) rest.add([p.getX(i), p.getY(i), p.getZ(i)], [n.getX(i), n.getY(i), n.getZ(i)], mats(of));
    }
    put(rest, error * (plain ? 3 : 1.5));
    wheels(car, version, (p, n, of, hub) => round.add(p, n, mats(of), hub));
    put(round, 0);
    // what the shader writes on: number plates, the badge, the name of the car, and the sign of a taxi. lines: metres from the middle
    const sheet = (view, u, v, w, h, of, nx, ny = 1) => {
      const V = views[view], way = view === 'front' ? -1 : 1, mid = V.at(u, v, 0).n, up = Math.max(0.5, Math.hypot(mid[0], mid[2]));
      const at = (i, j) => { const a = (i / nx - 0.5) * w, b = (j / ny - 0.5) * h, q = V.at(u - way * a, v + b * up, off * 1.5 + 0.004); return q && [q.p, q.n, a, b]; };
      for (let i = 0; i < nx; i++) {
        for (let j = 0; j < ny; j++) {
          const c = [at(i, j), at(i + 1, j), at(i, j + 1), at(i + 1, j + 1)];
          if (c.every(Boolean)) for (const k of [0, 1, 2, 1, 3, 2]) flat.add(c[k][0], c[k][1], of, undefined, [c[k][2], c[k][3]]);
        }
      }
    };
    car.plates.forEach((y, i) => sheet(i ? 'rear' : 'front', 0, y, 0.52, 0.112, { color: [1, 1, 1], paint: 0, rough: 0.5, kind: KIND.plate }, level < 2 ? 4 : plain ? 1 : 2));
    if (badges) {
      for (const [view, u, v, r] of car.badges) sheet(view, u, v, r * 2, r * 2, { color: [r, MAKES.indexOf(car.make) / 64, 0], paint: 1, rough: 0.22, kind: KIND.badge }, 3, level ? 3 : 6);
      for (const [view, u, v, text, w] of car.words) { const word = WORDS.indexOf(text.toUpperCase()); if (word < 0) throw Error(`${car.id}: ${text} is not among the words of makes.js`); sheet(view, view === 'rear' ? -u : u, v, w, w * 0.2, { color: [w / 2, word / 256, 0], paint: 1, rough: 0.22, kind: KIND.name }, 1); }
    }
    put(flat, 0);
    // turned round: the drawing's nose points the other way
    const turn = (soup) => { const { position: p, normal: n, hub: h } = soup.v; for (let i = 0; i < p.length; i += 3) (p[i] = L / 2 - p[i]), (p[i + 2] *= -1), (n[i] *= -1), (n[i + 2] *= -1), h[i + 2] && ((h[i] = L / 2 - h[i]), (h[i + 2] *= -1)); };
    const sign = new Soup(), roof = Math.max(...car.roof.map((p) => p[1])), y = Math.max(roof + 0.01, views.top.at(L / 2 + 0.1, 0, 0).p[1]) + 0.085, g = level > 1 ? new THREE.BoxGeometry(0.15, 0.13, 0.38).toNonIndexed() : new RoundedBoxGeometry(0.15, 0.13, 0.38, 2 - level, 0.035);
    for (let i = 0; i < g.attributes.position.count; i++) sign.add([g.attributes.position.getX(i) - 0.1, g.attributes.position.getY(i) + y, g.attributes.position.getZ(i)], g.attributes.normal.array.slice(i * 3, i * 3 + 3), { color: [1, 1, 1], paint: 0, rough: 0.35, kind: KIND.sign }, undefined, [y, 0]);
    kinds.forEach(([s]) => turn(s));
    put(sign, 0);

    // all of it in one, without the corners that nobody needs any more
    const sums = [], whole = new Soup(), index = [];
    for (const [soup, e] of kinds) {
      const I = e ? fewer(soup, e, soup === kinds[0][0], plain) : weld(soup.all()), at = whole.size;
      sums.push(I.length / 3);
      for (const k of Object.keys(sizes)) for (const v of soup.v[k]) whole.v[k].push(v);
      for (const i of I) index.push(i + at);
    }
    // a face that looks away from what its corners say would be lit from behind, and look like a hole
    const { position: at3, normal: n3 } = whole.v, corner = (a, i) => new THREE.Vector3(a[i * 3], a[i * 3 + 1], a[i * 3 + 2]);
    for (let i = 0; i < index.length; i += 3) {
      const [a, b, c] = index.slice(i, i + 3), p = corner(at3, a), face = corner(at3, b).sub(p).cross(corner(at3, c).sub(p));
      if (face.dot(corner(n3, a).add(corner(n3, b)).add(corner(n3, c))) < 0) (index[i + 1] = c), (index[i + 2] = b);
    }
    const list = Uint32Array.from(index), all = pack(whole.all(), [list]);
    console.log(car.id, level, 'triangles', list.length / 3, '= body, parts, wheels, …', sums.join(' '), 'corners', all.position.array.length / 3);
    return { all, list };
  });
}

// metres to a sixteenth of a millimetre and so on: 28 bytes to a corner
const FORM = { position: [Int16Array, 8192], normal: [Int8Array, 127], color: [Uint16Array, 65535], surf: [Uint8Array, 1], hub: [Int16Array, 8192], lines: [Int16Array, 8192] };
await simplifier.ready;
const want = process.argv.slice(2);
mkdirSync('public/cars', { recursive: true });
/** One version in one file: how long its head is, the head, and what the head points to. What is in it is in its name, so that browsers can keep it for good and still get another one as soon as the drawing changes. */
function write(id, level, colours, { all, list }) {
  const blobs = [];
  let at = 0;
  const lay = (a) => { const b = Buffer.from(a.buffer, a.byteOffset, a.byteLength), o = at, gap = (4 - (b.length % 4)) % 4; blobs.push(b, Buffer.alloc(gap)), (at += b.length + gap); return [o, a.length]; };
  const corners = all.position.array.length / 3, surf = all.surf.array.map((v, i) => (i % 3 === 2 ? v : v * 255));
  const head = { colours, n: corners, index: lay(corners > 65535 ? list : Uint16Array.from(list)), ...Object.fromEntries(Object.entries(FORM).map(([k, [T, scale]]) => [k, lay(T.from(k === 'surf' ? surf : all[k].array, (v) => Math.round(v * scale)))])) };
  const json = Buffer.from(JSON.stringify(head)), pad = (4 - (json.length % 4)) % 4, n = Buffer.alloc(4);
  n.writeUInt32LE(json.length + pad);
  const file = Buffer.concat([n, json, Buffer.alloc(pad, 32), ...blobs]);
  for (const f of readdirSync('public/cars')) if (f.startsWith(`${id}.${level}.`)) rmSync(`public/cars/${f}`);
  writeFileSync(`public/cars/${id}.${level}.${createHash('sha1').update(file).digest('hex').slice(0, 6)}.bin`, file);
}
for (const { id } of REAL.filter((m) => !want.length || want.includes(m.id))) {
  const { default: car } = await import(`./cars/${id}.js`), t = Date.now();
  // only what it left the factory in, and how much of it there is
  const { colours } = JSON.parse(readFileSync(new URL(`./cars/colours/${id}.json`, import.meta.url))), all = bake(car);
  // the colours are in the one that everybody has first
  all.forEach((v, level) => write(id, level, level === all.length - 1 ? colours.map((c) => [c.hex, c.share]) : undefined, v));
  console.log(id, Date.now() - t, 'ms');
}
// what the page asks for. From the folder, because each run may make only some of them
const names = {};
for (const f of readdirSync('public/cars')) { const [id, level, mark] = f.split('.'); (names[id] ??= [])[level] = mark; }
writeFileSync('src/actors/baked.js', `// Made by tools/cars.mjs: the marks in the names of the files in public/cars, the finest version first.\nexport const BAKED = {\n${Object.entries(names).sort().map(([id, marks]) => `  ${id}: '${marks.join(' ')}',\n`).join('')}};\n`);
