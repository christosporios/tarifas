// The slabs of the pavements: which way they run, how far they go, and the yellow strip for the blind. Only numbers: chunk.worker.js lays them, materials.js draws them.
import { rnd, yard } from '../../tools/geo.mjs';
import { GROUND } from '#ground';
import { guided } from './streets.js';

const Q = 1 / 50;

/** Paving runs square to the street: the main direction of each separate pavement, as a turn of 0..90 degrees. */
export function turns(P, I) {
  const n = P.length / 2, up = Uint32Array.from({ length: n }, (_, i) => i);
  const root = (a) => { while (up[a] !== a) a = up[a] = up[up[a]]; return a; };
  const spot = new Map(), at = new Uint32Array(n);
  for (let k = 0; k < n; k++) {
    const key = P[k * 2] * 65536 + P[k * 2 + 1], q = spot.get(key);
    if (q === undefined) spot.set(key, k);
    at[k] = q ?? k;
  }
  const edges = new Map();
  for (let k = 0; k < I.length; k += 3)
    for (let e = 0; e < 3; e++) {
      const a = at[I[k + e]], b = at[I[k + ((e + 1) % 3)]], id = Math.min(a, b) * 1e6 + Math.max(a, b);
      up[root(a)] = root(b);
      edges.set(id, (edges.get(id) || 0) + 1);
    }
  const sum = new Map();
  for (const [id, times] of edges) {
    if (times > 1) continue; // only outlines count
    const a = Math.floor(id / 1e6), b = id % 1e6, dx = P[b * 2] - P[a * 2], dz = P[b * 2 + 1] - P[a * 2 + 1], l = Math.hypot(dx, dz), t = Math.atan2(dz, dx) * 4, q = root(a), s = sum.get(q) || [0, 0];
    (s[0] += Math.cos(t) * l), (s[1] += Math.sin(t) * l);
    sum.set(q, s);
  }
  return Uint8Array.from({ length: n }, (_, k) => {
    const s = sum.get(root(at[k]));
    return s ? Math.round(((Math.atan2(s[1], s[0]) / 4 / (Math.PI / 2) + 1) % 1) * 255) : 0;
  });
}

/** What lies on the pavements. guides: the strip of ribbed tiles for the blind, along the kerb of every pavement that is wide enough; it minds nothing that stands in its way, as in Athens.
    fronts: the map ends a pavement two metres from the kerb, and leaves bare ground from there to the houses. The slabs go on over it, up to five metres and a half.
    yarded: whether a place is behind the wall of a front yard, where nobody has laid any.
    Each is a list of [four corners, turn] for every stretch, in the units of the piece. turn: that of the paving, as `turns` has it. */
const NEARER = 1.3, WIDTH = 0.4, REACH = 5.5;
export function paving(c, ox, oz, turn, yarded = () => false) {
  const { walkP: P, walkI: I, groundP: GP = [], groundI: GI = [], kerb: K = [] } = c.s, guides = [], fronts = [];
  const W = 500; // squares of ten metres, and the triangles in each
  const sorted = (P, I) => {
    const by = new Map();
    for (let k = 0; k < I.length; k += 3) {
      const [a, b, d] = [I[k] * 2, I[k + 1] * 2, I[k + 2] * 2], t = [P[a], P[a + 1], P[b], P[b + 1], P[d], P[d + 1], I[k]];
      const x0 = Math.floor(Math.min(t[0], t[2], t[4]) / W), x1 = Math.max(t[0], t[2], t[4]) / W, z0 = Math.floor(Math.min(t[1], t[3], t[5]) / W), z1 = Math.max(t[1], t[3], t[5]) / W;
      for (let i = x0; i <= x1; i++) for (let j = z0; j <= z1; j++) { const n = i * 1000 + j, l = by.get(n); l ? l.push(t) : by.set(n, [t]); }
    }
    return ([x, z]) => by.get(Math.floor(x / W) * 1000 + Math.floor(z / W))?.find((t) => {
      const u = (t[2] - t[0]) * (z - t[1]) - (t[3] - t[1]) * (x - t[0]), v = (t[4] - t[2]) * (z - t[3]) - (t[5] - t[3]) * (x - t[2]), w = (t[0] - t[4]) * (z - t[5]) - (t[1] - t[5]) * (x - t[4]);
      return (u >= 0 && v >= 0 && w >= 0) || (u <= 0 && v <= 0 && w <= 0);
    });
  };
  const paved = sorted(P, I), bare = yard(ox, oz) ? () => false : sorted(GP, GI);
  for (let k = 0, line = []; k < K.length; k += 4) {
    const a = [K[k], K[k + 1]], b = [K[k + 2], K[k + 3]];
    if (!line.length) line.push(a);
    line.push(b);
    if (K[k + 4] === b[0] && K[k + 5] === b[1]) continue;
    // one unbroken kerb: at each of its corners the way in is half way between those of its two sides
    const n = line.slice(1).map((q, e) => { const dx = q[0] - line[e][0], dz = q[1] - line[e][1], l = Math.hypot(dx, dz) || 1; return [dz / l, -dx / l]; });
    const ends = line.map((p, e) => {
      const [u, v] = [n[Math.max(0, e - 1)], n[Math.min(n.length - 1, e)]], x = u[0] + v[0], z = u[1] + v[1], f = 2 / Math.max(1.2, x * x + z * z) / Q, at = (o) => [p[0] + x * f * o, p[1] + z * f * o];
      let from = 0.4, t = paved(at(from)), to = 0;
      if (t) {
        for (let q; from < REACH && (q = paved(at(from + 0.6))); from += 0.6) t = q;
        for (to = from; to < REACH && (bare(at(to + 0.6)) || (to === from && bare(at(to + 0.3)))); ) to += 0.6;
        if (to > from && to < REACH) to += bare(at(to + 0.3)) ? 0.3 : 0;
      }
      return { at, from, to, turn: t && turn[t[6]], ok: from >= NEARER + WIDTH + 0.3 };
    });
    const avenue = ends.filter((e) => e.from > 2.7).length * 2 > ends.length; // the strip is always there: elsewhere it stops where the money ran out
    for (let e = 1; e < ends.length; e++) {
      const [f, g] = [ends[e - 1], ends[e]], [x, z] = [ox + line[e][0] * Q, oz + line[e][1] * Q];
      if (marble(x, z) || Math.hypot(line[e][0] - line[e - 1][0], line[e][1] - line[e - 1][1]) * Q < 0.1) continue;
      const lay = (into, o, O, p, q, t) => { const [A, B] = [f.at(o), g.at(p)]; if ((B[0] - A[0]) * -n[e - 1][1] + (B[1] - A[1]) * n[e - 1][0] > 0) into.push([A, B, g.at(q), f.at(O), t]); }; // round a tight corner it would run backwards
      const mid = (t) => { const [p, q] = [f.at(f.from + 0.7), g.at(g.from + 0.7)]; return yarded((p[0] + (q[0] - p[0]) * t) * Q, (p[1] + (q[1] - p[1]) * t) * Q); };
      if (f.to > f.from && g.to > g.from && !(mid(0.5) && (mid(0.2) || mid(0.8)))) lay(fronts, f.from, f.to, g.from, g.to, f.turn);
      if (!GROUND.abroad && f.ok && g.ok && (guided(x, z) ?? (avenue || rnd(Math.floor(x / 130), Math.floor(z / 130), 89) < 0.7))) lay(guides, NEARER, NEARER + WIDTH, NEARER, NEARER + WIDTH, Math.round((((Math.atan2(-n[e - 1][0], n[e - 1][1]) / Math.PI) % 1) + 1) % 1 * 255));
    }
    line = [];
  }
  return { guides, fronts };
}
/** The Zappeion and the streets round it have marble. */
const marble = (x, z) => x > -160 && x < 570 && z > -90 && z < 680;
