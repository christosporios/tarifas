// What the ground of a piece of the map is made of, how one lays something else there, and three pictures for it: for the workers and for whatever they lay over the pieces as those come in, so that
// nobody has to load the map again. What only one city has is in `sites` of src/cities/<id>/ground.js.
// Nothing of it needs a material, a shader or a draw call of its own: it goes into the props, the trees and the ground of the piece it stands in. All places in world metres.
import { CHUNK } from '../../tools/grid.mjs';
import { PICTURES } from './houses.js';

const Q = 1 / 50, hyp = Math.hypot;
export const PIC = { spears: -1, hedge: -2, ashlar: -3 }; // ours: `layer` says which they are in the end
export const HEDGE = PIC.hedge;
/** They come after those of houses.js, and weak machines have fewer of these. */
export const layer = (p, fine) => (p < 0 ? (fine ? PICTURES.scaffold : PICTURES.advert) - p : p);
const LAYERS = ['asphalt', 'walk', 'ped', 'grass', 'forest', 'pitch', 'water', 'rock', 'ground'];
/** In place of the number that says which make and colour a parked car is: a car of the police. */
export const COP = 32760;
/** And a cab that waits where nobody gets in: the yellow of the city's own. */
export const CAB = 32761;

/** Three pictures for the props: railings with spearheads, a clipped hedge, and courses of dressed stone. */
export const groundPictures = (r) => [
  (g) => {
    g.fillStyle = '#fff';
    g.fillRect(0, 96, 512, 20), g.fillRect(0, 176, 512, 12), g.fillRect(0, 452, 512, 22);
    for (let i = 0; i < 12; i++) {
      const x = i * 42.67 + 14;
      g.fillRect(x, 60, 13, 452);
      g.beginPath(), g.moveTo(x + 6.5, 0), g.lineTo(x + 20, 46), g.lineTo(x + 6.5, 72), g.lineTo(x - 7, 46), g.fill();
    }
  },
  (g) => {
    g.fillStyle = '#1d2a14';
    g.fillRect(0, 44, 512, 468);
    for (let i = 0; i < 2600; i++) {
      const y = 22 + 490 * r(), l = 15 + 20 * r() * (0.55 + 0.45 * (1 - y / 512));
      g.fillStyle = `hsl(${86 + r() * 24},${32 + r() * 18}%,${l}%)`;
      g.save(), g.translate(512 * r(), y), g.rotate(r() * 6.28), g.beginPath(), g.ellipse(0, 0, 13, 6, 0, 0, 7), g.fill(), g.restore();
    }
  },
  (g) => {
    g.fillStyle = '#fff';
    g.fillRect(0, 0, 512, 512);
    for (let j = 0; j < 4; j++) for (let i = -1; i < 4; i++) {
      const x = i * 171 + (j % 2) * 85, l = 78 + r() * 18;
      g.fillStyle = `hsl(${36 + r() * 8},${8 + r() * 8}%,${l}%)`, g.fillRect(x + 3, j * 128 + 3, 165, 122);
      g.fillStyle = 'rgba(70,60,45,.13)';
      for (let k = 0; k < 14; k++) g.fillRect(x + 4 + r() * 150, j * 128 + 4 + r() * 112, 4 + r() * 12, 2 + r() * 5);
    }
    g.fillStyle = 'rgba(40,34,26,.5)';
    for (let j = 0; j < 4; j++) g.fillRect(0, j * 128 - 2, 512, 4);
  },
];

export const inside = (p, x, z) => { // of a convex piece given by its corners, either way round
  let side = 0;
  for (let i = 0, n = p.length; i < n; i += 2) { const s = (p[(i + 2) % n] - p[i]) * (z - p[i + 1]) - (p[(i + 3) % n] - p[i + 1]) * (x - p[i]); if (s * side < 0) return false; side ||= s; }
  return true;
};
export const bound = (p) => p.reduce((b, v, i) => ((b[i % 2] = Math.min(b[i % 2], v)), (b[2 + (i % 2)] = Math.max(b[2 + (i % 2)], v)), b), [1e9, 1e9, -1e9, -1e9]);
export const meets = ([x0, z0, x1, z1], ox, oz, m = 0) => x1 > ox - m && x0 < ox + CHUNK + m && z1 > oz - m && z0 < oz + CHUNK + m;
export const here = (x, z, ox, oz) => x >= ox && x < ox + CHUNK && z >= oz && z < oz + CHUNK;
/** Places along a line, step metres apart: calls back with x, z and the way the line goes there. */
export function along(line, step, f) {
  for (let i = 0; i + 3 < line.length; i += 2) {
    const [ax, az, bx, bz] = line.slice(i, i + 4), l = hyp(bx - ax, bz - az), n = Math.max(1, Math.round(l / step));
    for (let k = i ? 1 : 0; k <= n; k++) f(ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n, (bx - ax) / l, (bz - az) / l);
  }
}

/** What of a convex shape lies within another one, or null, and the pieces of it that do not. */
export function split(rest, R) {
  const outside = [];
  for (let i = 0; i < R.length && rest.length > 2; i++) {
    const A = R[i], B = R[(i + 1) % R.length], d = (p) => (B[0] - A[0]) * (p[1] - A[1]) - (B[1] - A[1]) * (p[0] - A[0]), inn = [], out = [];
    for (let e = 0; e < rest.length; e++) {
      const p = rest[e], q = rest[(e + 1) % rest.length], dp = d(p), dq = d(q);
      dp >= 0 && inn.push(p), dp <= 0 && out.push(p); // on the line: it belongs to both
      if (dp * dq < 0) { const m = [p[0] + ((q[0] - p[0]) * dp) / (dp - dq), p[1] + ((q[1] - p[1]) * dp) / (dp - dq)]; inn.push(m), out.push(m); }
    }
    if (out.length > 2) outside.push(out);
    rest = inn;
  }
  return rest.length > 2 ? [rest, outside] : [null, outside];
}
/** Cuts a convex piece out of the ground and lays something else there. to, from: the numbers of layers, or names that only one layer over the map knows (airfield.js). */
export function lay(c, ox, oz, to, from, poly) {
  const flip = poly.reduce((s, v, i, p) => (i % 2 ? s : s + v * p[(i + 3) % p.length] - p[(i + 2) % p.length] * p[i + 1]), 0) < 0, R = [];
  for (let i = 0; i < poly.length; i += 2) R.push([(poly[i] - ox) / Q, (poly[i + 1] - oz) / Q]);
  if (flip) R.reverse();
  const b = bound(R.flat()), add = [];
  if (b[2] < 0 || b[3] < 0 || b[0] > CHUNK / Q || b[1] > CHUNK / Q) return;
  for (const l of from) {
    const P = c.s[(LAYERS[l] ?? l) + 'P'], I = c.s[(LAYERS[l] ?? l) + 'I'];
    if (!P) continue;
    const apart = (k) => { const x = P[I[k] * 2], y = P[I[k] * 2 + 1], X = P[I[k + 1] * 2], Y = P[I[k + 1] * 2 + 1], u = P[I[k + 2] * 2], v = P[I[k + 2] * 2 + 1]; return Math.max(x, X, u) <= b[0] || Math.min(x, X, u) >= b[2] || Math.max(y, Y, v) <= b[1] || Math.min(y, Y, v) >= b[3]; };
    let any = false;
    for (let k = 0; k < I.length && !any; k += 3) any = !apart(k);
    if (!any) continue;
    const left = [], stay = [];
    for (let k = 0; k < I.length; k += 3) {
      if (apart(k)) { stay.push(I[k], I[k + 1], I[k + 2]); continue; }
      const [inn, outside] = split([0, 1, 2].map((e) => [P[I[k + e] * 2], P[I[k + e] * 2 + 1]]), R);
      if (!inn) { stay.push(I[k], I[k + 1], I[k + 2]); continue; } // it lies next to the piece after all
      for (const o of outside) for (let e = 2; e < o.length; e++) left.push([o[0], o[e - 1], o[e]]);
      for (let e = 2; e < inn.length; e++) add.push([inn[0], inn[e - 1], inn[e]]);
    }
    put(c, LAYERS[l] ?? l, left, stay);
  }
  if (add.length) put(c, LAYERS[to] ?? to, add);
}
/** More triangles for one sort of ground; stay: those of the old ones that are still there, if not all. */
export function put(c, name, tris, stay = c.s[name + 'I'] || []) {
  const had = c.s[name + 'P'] || [], first = had.length / 2, at = new Map(), P = [], I = [];
  for (const t of tris) {
    const v = t.map(([x, z]) => { const X = Math.round(x), Z = Math.round(z), k = X * 65536 + Z; let i = at.get(k); if (i === undefined) at.set(k, (i = first + P.length / 2)), P.push(X, Z); return i; });
    if (v[0] !== v[1] && v[1] !== v[2] && v[0] !== v[2]) I.push(...v);
  }
  const p = new Float32Array(had.length + P.length), i = new Uint32Array(stay.length + I.length);
  p.set(had), p.set(P, had.length), i.set(stay), i.set(I, stay.length);
  (c.s[name + 'P'] = p), (c.s[name + 'I'] = i);
}
