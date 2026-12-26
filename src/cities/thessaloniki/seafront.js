// The sea front of Thessaloniki as nobody mapped it: the old quay along Νίκης with its paving, its edge of dressed stone and its bollards, the bicycle path that went back onto it in
// February 2025, the flexible posts that keep parked cars off the left lane since then, and the boards of the boats at the White Tower. After the tower the new promenade begins, with
// a strip of planks along the water. Like ../athens/seafront.js it goes into the pieces of the map as they come in: no download, no draw call and no shader of its own.
import { CELL, CENTRE, CHUNK, X0, Z0 } from '../../../tools/geo.mjs';
import { here, lay, layer, PIC } from '../../world/grounds.js';
import { type } from '../../world/letters.js';
import { BENCHES, BINS, MIDDLE, ONWARD } from './seafront-plan.js';

const Q = 1 / 50, KERB = 0.14, hyp = Math.hypot;
const PLAIN = 0, SLATS = 13, WALK = 1, PED = 2, GRASS = 3, FOREST = 4, GROUND = 8, SCOOTER = 0, BENCH = 5, BIN = 7;
const STONE = 0xc2baa8, IRON = 0x1f2224, ORANGE = 0xd8541c;
/** Metres from the line in the middle of the street: where the paving of the quay begins and ends (under the kerb, and past the edge), the bicycle path, the row of posts and bins behind it, and the benches. */
export const PAVED = [3.2, 14], CYCLE = 6.75, ROW = 8.4, SEATS = 8.75;
/** How far along the street the quay goes, and the posts. */
export const FROM = 34, TO = 1092;
const HALF = 1, EVERY = 22, STEP = 3.5; // the bicycle path is 2 m wide; metres between two bollards, and between two posts

/** A line of corners as something to walk along. */
const line = (flat) => {
  const P = [];
  for (let i = 0; i < flat.length; i += 2) P.push([flat[i], flat[i + 1]]);
  const parts = P.slice(1).map((b, i) => { const a = P[i], l = hyp(b[0] - a[0], b[1] - a[1]); return { a, b, l, d: [(b[0] - a[0]) / l, (b[1] - a[1]) / l], from: 0 }; });
  parts.forEach((p, i) => (p.from = i ? parts[i - 1].from + parts[i - 1].l : 0));
  return parts;
};
const STREET = line(MIDDLE);
/** So many metres along the street and to the right of its middle: x, z, and which way it goes there. */
export function at(s, off = 0) {
  const { a, d, from } = STREET.find((p) => s <= p.from + p.l) || STREET.at(-1);
  return [a[0] + d[0] * (s - from) - d[1] * off, a[1] + d[1] * (s - from) + d[0] * off, ...d];
}
/** The other way round: [how far along, how far to the right], or null for what is not beside the street. */
export function beside(x, z) {
  let best = null, near = 16;
  for (const { a, l, d, from } of STREET) {
    const u = (x - a[0]) * d[0] + (z - a[1]) * d[1], v = (z - a[1]) * d[0] - (x - a[0]) * d[1];
    if (u > -0.5 && u < l + 0.5 && Math.abs(v) < near) (near = Math.abs(v)), (best = [from + u, v]);
  }
  return best;
}
const onQuay = (x, z, spare = 0) => { const p = beside(x, z); return p && p[0] > FROM && p[0] < TO && p[1] > PAVED[0] + spare && p[1] < PAVED[1]; };
/** The bicycle path, from the port to the concert hall. */
export const PATH = line([...STREET.flatMap(({ from, l }) => (from + l > FROM + 2 && from < 1072 ? at(Math.max(FROM, from + 0.01), CYCLE).slice(0, 2) : [])), ...at(1072, CYCLE).slice(0, 2), ...ONWARD]);
for (const [q, p] of PATH.entries()) {
  const { a, b, d } = p, [from, to] = [q - 1, q + 1].map((k) => { const e = PATH[k]?.d || d, x = d[0] + e[0], y = d[1] + e[1], f = 2 / (x * x + y * y); return [-y * f, x * f]; });
  /** What runs v metres beside its middle, t of the way along: at the corners the parts meet. */
  p.side = (t, v) => [0, 1].map((k) => a[k] + (b[k] - a[k]) * t + (from[k] * (1 - t) + to[k] * t) * v);
}
/** A bicycle as it is painted on the ground, in strokes: across and ahead, in metres. */
const WHEEL = (v) => Array.from({ length: 11 }, (_, k) => [v + 0.2 * Math.cos(k * 0.6283), 0.3 * Math.sin(k * 0.6283)]);
const BICYCLE = [WHEEL(-0.27), WHEEL(0.27), [[-0.27, 0], [-0.03, 0], [0.18, 0.44], [-0.11, 0.42], [-0.27, 0]], [[-0.03, 0], [-0.13, 0.54]], [[-0.21, 0.56], [-0.05, 0.56]], [[0.27, 0], [0.16, 0.62], [0.27, 0.66]]];

const near = (ox, oz) => ox < 1020 && ox + CHUNK > -300 && oz < 3560 && oz + CHUNK > -160;
/** Where the ground bends between a and b, l metres apart, as parts of the way: its heights are a net of triangles, see `makeHeight` in tools/geo.mjs. */
function bends(a, b, l) {
  const net = ([x, z]) => { const u = (x - CENTRE.x0) / CELL, v = (z - CENTRE.z0) / CELL; return [u, v, u + v]; }, A = net(a), B = net(b), T = [];
  A.forEach((p, e) => { for (let n = Math.ceil(Math.min(p, B[e])); n < Math.max(p, B[e]); n++) T.push((n - p) / (B[e] - p)); });
  const cuts = [0];
  for (const t of T.sort((p, q) => p - q)) if ((t - cuts.at(-1)) * l > 0.2 && (1 - t) * l > 0.2) cuts.push(t);
  return [...cuts, 1];
}
/** Off the bicycle path: whatever would stand on it steps aside, to where it is nearer, and a bench is two metres long. */
function aside(x, z) {
  for (const { a, l, d } of PATH) {
    const u = (x - a[0]) * d[0] + (z - a[1]) * d[1], v = (z - a[1]) * d[0] - (x - a[0]) * d[1], e = (v < 0 ? -2.2 : 2.2) - v;
    if (u > -0.5 && u < l + 0.5 && Math.abs(v) < 2.1) return [x - d[1] * e, z + d[0] * e];
  }
  return [x, z];
}
const TAKEN = [...BENCHES.map((u) => [u, 1.3]), ...BINS.map((u) => [u, 0.7])];
/** The map has lamps, lights and signs at the kerb of Νίκης, where they are in front of the bicycle path for whoever drives by. They stand behind it, between the benches: where, which way the street goes there, and how much further from it that is. */
function behind(x, z) {
  const [s, off] = beside(x, z) || [];
  if (!(s > FROM && s < TO && off > 4.5 && off < ROW - 0.1)) return [...aside(x, z), 0, 0, 0];
  const free = [0, 0.8, -0.8, 1.6, -1.6, 2.4, -2.4].find((d) => !TAKEN.some(([u, r]) => Math.abs(s + d - u) < r)) || 0;
  return [...at(s + free, ROW), ROW - off];
}
/** The edge of the quay within nine metres of a bench, which then looks at the water: how far it is, and which way it goes. */
function water(edge, x, z) {
  let best = null, far = 9;
  for (let k = 0; k < edge.length; k += 4) {
    const [ax, az, bx, bz] = [0, 1, 2, 3].map((n) => edge[k + n] * Q), l = hyp(bx - ax, bz - az) || 1, d = [(bx - ax) / l, (bz - az) / l], u = (x - ax) * d[0] + (z - az) * d[1], v = (x - ax) * d[1] - (z - az) * d[0];
    if (u > -0.3 && u < l + 0.3 && v > -0.6 && v < far) (far = v), (best = { far, d });
  }
  return best;
}
const stakes = new Map(); // the posts of each piece: its kerbs are only at hand while it comes in

/** Changes a piece of the map as it comes in. */
export function tend(c, i, j, fine) {
  const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, { s } = c, T = s.stuff || [];
  if (!near(ox, oz)) return;
  for (let k = 0; k < T.length; k += 4) {
    const x = ox + T[k] * Q, z = oz + T[k + 1] * Q;
    if (z < 560) continue;
    const e = T[k + 3] === BENCH && water(s.quay || [], x - ox, z - oz), to = e && e.far < 1.8 ? [x + e.d[1] * (1.8 - e.far), z - e.d[0] * (1.8 - e.far)] : aside(x, z);
    (T[k] = Math.round((to[0] - ox) / Q)), (T[k + 1] = Math.round((to[1] - oz) / Q));
    if (e) T[k + 2] = Math.round(Math.atan2(-e.d[1], -e.d[0]) * 1000);
  }
  const move = (A, k) => { const [x, z, ...more] = behind(ox + A[k] * Q, oz + A[k + 1] * Q); (A[k] = Math.round((x - ox) / Q)), (A[k + 1] = Math.round((z - oz) / Q)); return more; };
  for (const one of [...(c.traffic || []), ...(c.signs || [])]) move(one, 0);
  for (let k = 0, A = s.lamps || []; k < A.length; k += 4) move(A, k);
  for (let k = 0, A = s.signals || []; k < A.length; k += 5) {
    const [dx, dz, by] = move(A, k), a = A[k + 2] / 1000;
    if (!(A[k + 4] & 4) && Math.cos(a) * dx + Math.sin(a) * dz < -0.7) A[k + 4] += Math.round(by) << 5; // an arm, or a longer one: whoever comes along the street has a light where it was, and not behind the mirror
  }
  // The bicycle path. Its lines are paint like that of the roads, only as much higher as the kerb: it never sinks into the ground, however far away one is. Past the tower it has slabs under it all the way, also where the map has a lawn.
  const paint = [...(s.markHigh || [])], had = paint.length, high = Math.round(KERB * 100);
  const stroke = (a, b, wide, yellow = 0) => paint.push(...[a[0] - ox, a[1] - oz, b[0] - ox, b[1] - oz].map((v) => Math.round(v / Q)), wide, yellow, high, high);
  for (const { a, l, d, from, side } of PATH) {
    if (l < 0.1) continue;
    const p = (u, v) => [a[0] + d[0] * u - d[1] * v, a[1] + d[1] * u + d[0] * v], mine = (u) => here(...p(u, 0), ox, oz), old = from < 1040; // on the old quay yellow, as they were while the bicycles had a lane of the street
    if (!old) lay(c, ox, oz, PED, [WALK, GRASS, FOREST, GROUND], [...p(-0.4, -1.3), ...p(l + 0.4, -1.3), ...p(l + 0.4, 1.3), ...p(-0.4, 1.3)]);
    for (const v of [-HALF, HALF]) { const T = bends(side(0, v), side(1, v), l); for (let k = 1; k < T.length; k++) if (mine(((T[k - 1] + T[k]) / 2) * l)) stroke(side(T[k - 1], v), side(T[k], v), 15, +old); }
    for (let u = Math.ceil(from / 3) * 3 - from; u < l - 1; u += 3) if (mine(u)) stroke(p(u, 0), p(u + 1, 0), 12, +old);
    if (fine) for (let u = Math.ceil(from / 38) * 38 - from; u < l - 1; u += 38) if (mine(u)) for (const [half, way] of [[0.5, 1], [-0.5, -1]]) for (const line of BICYCLE) for (let k = 1; k < line.length; k++) {
      const [v0, u0] = line[k - 1], [v1, u1] = line[k];
      stroke(p(u + u0 * way, half + v0 * way), p(u + u1 * way, half + v1 * way), 7);
    }
  }
  if (paint.length > had) s.markHigh = Int16Array.from(paint);
  if (oz > 700) return;
  if (c.kiosks) c.kiosks = c.kiosks.filter((k) => !onQuay(ox + k[0] * Q, oz + k[1] * Q));
  for (const { from, l } of STREET) {
    const a = Math.max(FROM, from - 0.4), b = Math.min(TO, from + l + 0.4);
    if (b - a > 1) lay(c, ox, oz, PED, [WALK, GROUND], [at(a + 0.41, PAVED[0]), at(b - 0.41, PAVED[0]), at(b - 0.41, PAVED[1]), at(a + 0.41, PAVED[1])].flatMap((p, k) => { const e = k === 0 || k === 3 ? -0.4 : 0.4; return [p[0] + p[2] * e, p[1] + p[3] * e]; }));
  }
  // nobody parks on the quay, and the lamps, cupboards and tubs of a square have no place there; nor do scooters stand where the tables are
  const kept = [];
  for (let k = 0; k < T.length; k += 4) {
    const p = beside(ox + T[k] * Q, oz + T[k + 1] * Q);
    if (!p || p[0] < FROM || p[0] > TO || (p[1] < 0 && T[k + 3] !== SCOOTER)) kept.push(T[k], T[k + 1], T[k + 2], T[k + 3]);
  }
  const stand = (x, z, turn, what) => { if (here(x, z, ox, oz)) kept.push(Math.round((x - ox) / Q), Math.round((z - oz) / Q), Math.round(turn * 1000), what); };
  for (const u of BENCHES) { const [x, z, dx, dz] = at(u, SEATS); stand(x, z, Math.atan2(-dz, -dx), BENCH); }
  for (const u of BINS) { const [x, z, dx, dz] = at(u, ROW); stand(x, z, Math.atan2(dz, dx), BIN); }
  s.stuff = Int16Array.from(kept);
  stakes.set(`${i}_${j}`, posts(s.kerb || [], ox, oz));
}
/** The flexible posts, a hand's breadth from the kerb on the left, open where a street comes in: [x, z, ...]. */
function posts(K, ox, oz) {
  const out = [];
  for (let k = 0; k < K.length; k += 4) {
    const a = beside(ox + K[k] * Q, oz + K[k + 1] * Q), b = beside(ox + K[k + 2] * Q, oz + K[k + 3] * Q);
    if (!a || !b || a[1] > -2.4 || a[1] < -4.6 || Math.abs(a[1] - b[1]) > 0.12 * Math.abs(a[0] - b[0])) continue;
    const [lo, hi] = a[0] < b[0] ? [a, b] : [b, a];
    for (let u = Math.ceil(lo[0] / STEP) * STEP; u < hi[0]; u += STEP) if (u > 80 && u < 1086) out.push(...at(u, lo[1] + ((hi[1] - lo[1]) * (u - lo[0])) / (hi[0] - lo[0]) + 0.2).slice(0, 2));
  }
  return out;
}

/** Everything that is built, as `build` in ../athens/seafront.js. */
export function build(P, i, j, H, fine, edge = []) {
  const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, glows = [], spots = [];
  if (!near(ox, oz)) return { glows, spots };
  const spot = (x, z, up) => [x - ox, H(x, z) + KERB + up, z - oz];
  // the edge of the water: stone and bollards on the old quay, planks behind a lip of concrete on the new one
  const E = [], next = new Map();
  for (let k = 0; k < edge.length; k += 4) {
    const a = [edge[k], edge[k + 1]].map((v) => v * Q), b = [edge[k + 2], edge[k + 3]].map((v) => v * Q), l = hyp(b[0] - a[0], b[1] - a[1]), x = ox + (a[0] + b[0]) / 2, z = oz + (a[1] + b[1]) / 2;
    if (l < 0.05 || x < -276 || z > 3540 || (x < -238 && z < -92)) continue;
    E.push({ a, b, l, d: [(b[0] - a[0]) / l, (b[1] - a[1]) / l], old: z < 765 }), next.set(`${edge[k]}_${edge[k + 1]}`, E.at(-1));
  }
  for (const e of E) { const f = next.get(`${Math.round(e.b[0] / Q)}_${Math.round(e.b[1] / Q)}`); if (f) (e.after = f), (f.before = e); }
  /** The way inland at a corner, longer there so that both sides meet. */
  const inland = (e, f) => { const n = [e.d[1], -e.d[0]]; if (!f) return n; const m = [n[0] + f.d[1], n[1] - f.d[0]], q = m[0] * n[0] + m[1] * n[1]; return q < 0.5 ? n : [m[0] / q, m[1] / q]; };
  let run = 0;
  for (const e of E) {
    const { a, b, l, d, old } = e, na = inland(e, e.before), nb = inland(e, e.after), n = [d[1], -d[0]], wide = old ? 0.85 : 0.45, top = KERB + 0.035;
    const on = (p, m, v, up) => [p[0] + m[0] * v, H(ox + p[0] + m[0] * v, oz + p[1] + m[1] * v) + up, p[1] + m[1] * v], A = (v, up) => on(a, na, v, up), B = (v, up) => on(b, nb, v, up);
    P.quad(A(-0.06, top), B(-0.06, top), B(wide, top), A(wide, top), [0, 1, 0], layer(PIC.ashlar, fine), STONE, l / 4.2, 0.25), P.quad(B(wide, -0.1), A(wide, -0.1), A(wide, top), B(wide, top), [n[0], 0, n[1]], PLAIN, 0xa9a294);
    P.quad(A(-0.06, -0.3), B(-0.06, -0.3), B(-0.06, top), A(-0.06, top), [-n[0], 0, -n[1]], PLAIN, 0xb3ac9d);
    const n4 = Math.ceil(l / 4), mix = (t, v, up = top - 0.012) => { const p = [0, 1].map((q) => a[q] + (b[q] - a[q]) * t), m = [0, 1].map((q) => na[q] + (nb[q] - na[q]) * t); return on(p, m, v, up); };
    for (let k = 0; !old && k < n4; k++) {
      const four = (up) => [mix(k / n4, wide, up), mix((k + 1) / n4, wide, up), mix((k + 1) / n4, wide + 2.4, up), mix(k / n4, wide + 2.4, up), [0, 1, 0]];
      P.quad(...four(), SLATS, 0xc4beb4, l / n4 / 1.7, 5), P.quad(...four(top - 0.024), PLAIN, 0x3b2d24); // and what one sees between the planks
    }
    for (let t = (EVERY - (run % EVERY)) % EVERY; old && t < l; t += EVERY) {
      const o = [a[0] + d[0] * t + n[0] * 0.42, 0, a[1] + d[1] * t + n[1] * 0.42];
      o[1] = H(ox + o[0], oz + o[2]) + top;
      for (const [half, from, high] of [[0.17, 0, 0.05], [0.1, 0.05, 0.26], [0.16, 0.31, 0.1]]) P.box([o[0], o[1] + from, o[2]], d, n, half, half, high, PLAIN, IRON);
      spots.push(ox + o[0], oz + o[2], 0.2);
    }
    run += l;
  }
  const S = stakes.get(`${i}_${j}`) || [];
  for (let k = 0; k < S.length; k += 2) {
    const [x, z] = [S[k], S[k + 1]], [, , dx, dz] = at(beside(x, z)[0]), o = [x - ox, H(x, z), z - oz], r = [-dz, dx], up = (h) => [o[0], o[1] + h, o[2]];
    P.box(up(0), r, [-dx, -dz], 0.1, 0.1, 0.035, PLAIN, 0x232527), P.box(up(0.03), r, [-dx, -dz], 0.038, 0.038, 0.72, PLAIN, ORANGE);
    if (fine) for (const h of [0.42, 0.58]) P.box(up(h), r, [-dx, -dz], 0.041, 0.041, 0.085, PLAIN, 0xf4f4ee);
  }
  for (const [, x, z, turn] of BOATS) if (here(x, z, ox, oz)) {
    const f = [Math.cos(turn), Math.sin(turn)], r = [-f[1], f[0]];
    P.box(spot(x, z, 0), r, f, 0.44, 0.24, 0.05, PLAIN, 0x5a3a22), P.box(spot(x, z, 0.05), r, f, 0.44, 0.035, 1.24, PLAIN, 0x5a3a22), spots.push(x, z, 0.4);
  }
  return { glows, spots };
}

/** What stands by the gangway of each boat at the tower (tools/cities/thessaloniki-sea.mjs): her name, where, which way the board looks away from whoever walks to the tower, and what it says. */
export const BOATS = [
  ['ΛΕΥΚΗ', 571.6, 627.6, 1.3, ['ΒΟΛΤΑ', 'ΣΤΟΝ ΘΕΡΜΑΪΚΟ', 'κάθε μισή ώρα']], ['ΓΟΡΓΟΝΑ', 583, 662.4, 1.3, ['ΒΟΛΤΑ ΜΕ ΠΟΤΟ', 'ΣΤΟΝ ΘΕΡΜΑΪΚΟ', '30 λεπτά']], ['ΑΛΚΥΟΝΗ', 597, 713, 1.3, ['ΑΝΟΙΧΤΟ', 'ΚΑΤΑΣΤΡΩΜΑ', 'μουσική, ποτό, θέα']],
];
/** As `boards` in ../athens/seafront.js. */
export function boards(i, j, H) {
  const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK;
  return BOATS.filter(([, x, z]) => here(x, z, ox, oz)).map(([name, x, z, turn, words]) => ({ key: `boat${name}`, w: 160, h: 236, draw: (g) => chalk(g, name, words), x: x - ox, y: H(x, z) + KERB + 0.68, z: z - oz, r: [-Math.sin(turn), Math.cos(turn)], hw: 0.4, hh: 0.57, lit: 0.4, gap: 0.1 }));
}
function chalk(g, name, words) {
  (g.fillStyle = '#1c2a2b'), g.fillRect(0, 0, 160, 236), (g.strokeStyle = '#d9b36a'), (g.lineWidth = 3), g.strokeRect(7, 7, 146, 222), (g.textAlign = 'center');
  (g.fillStyle = '#ffd98c'), (g.font = type('plain', 32)), g.fillText(name, 80, 50, 136);
  (g.fillStyle = '#f3efe2'), words.forEach((w, k) => { (g.font = type('plain', k < 2 ? 21 : 17, k < 2 ? 700 : 500)), g.fillText(w, 80, 88 + k * 28, 138); });
  // the waves, and a hull on them
  g.beginPath();
  for (const [x, y] of [[44, 182], [118, 182], [108, 200], [54, 200]]) g.lineTo(x, y);
  g.fill(), g.fillRect(78, 160, 4, 22), (g.strokeStyle = '#7fb4c4'), g.beginPath();
  for (let x = 22; x <= 138; x += 2) g.lineTo(x, 208 + 4 * Math.sin(x / 7));
  g.stroke();
}
