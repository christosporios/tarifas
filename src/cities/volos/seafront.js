// The sea front of Volos: the quays, the walk along the park, what stands on them, and the edge of dressed stone with its bollards. Where everything is: seafront-plan.js. One of the `sites` in ground.js; like ../thessaloniki/seafront.js
// it goes into the pieces of the map as they come in: no download, no draw call and no shader of its own.
import { CHUNK, X0, Z0 } from '../../../tools/geo.mjs';
import { layer, PIC } from '../../world/grounds.js';
import { AGRIA, EDGE, FISHERS, KORDONI, SEAFRONT } from './seafront-plan.js';
import { edge as far, pairs, site } from './squares-build.js';

const Q = 1 / 50, KERB = 0.14, hyp = Math.hypot, STONE = 0xc9c4b8, IRON = 0x1f2224;
const { tend, walls, build: things, ...rest } = site(SEAFRONT);
export const { BENCHES, BINS, BOXES, LAMPS, MASTS, PARASOLS, TREES } = rest;
export { tend, walls };

/** The quays that have such an edge, and how many metres there are between two bollards. */
const QUAYS = [[EDGE, 11], [[130.5, 414.1, 135.6, 417.3, 157.6, 378.8, 167.7, 369.3, 184.5, 362.7, 204, 362.7], 0], ...FISHERS.map((l) => [l, 7]), [KORDONI, 0], ...AGRIA.map((l) => [l, 9]), [[527.6, 567.6, 541.8, 587.7, 544.1, 600.5, 541.2, 617.7, 515.4, 658.7, 598.7, 711.3], 0]].map(([l, every]) => [pairs(l), every]);

/** Everything that is built, as `build` in ../athens/seafront.js. */
export function build(P, i, j, H, fine, edge = []) {
  const { glows, spots } = things(P, i, j, H, fine), ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, E = [], next = new Map();
  for (let k = 0; k < edge.length; k += 4) {
    const a = [edge[k] * Q, edge[k + 1] * Q], b = [edge[k + 2] * Q, edge[k + 3] * Q], l = hyp(b[0] - a[0], b[1] - a[1]), x = ox + (a[0] + b[0]) / 2, z = oz + (a[1] + b[1]) / 2, mine = l > 0.05 && QUAYS.find(([line]) => far(line, x, z, true) < 0.6);
    if (mine) E.push({ a, b, l, d: [(b[0] - a[0]) / l, (b[1] - a[1]) / l], every: mine[1] }), next.set(`${edge[k]}_${edge[k + 1]}`, E.at(-1));
  }
  for (const e of E) { const f = next.get(`${Math.round(e.b[0] / Q)}_${Math.round(e.b[1] / Q)}`); if (f) (e.after = f), (f.before = e); }
  /** The way inland at a corner, longer there so that both sides meet. */
  const inland = (e, f) => { const n = [e.d[1], -e.d[0]]; if (!f) return n; const m = [n[0] + f.d[1], n[1] - f.d[0]], q = m[0] * n[0] + m[1] * n[1]; return q < 0.5 ? n : [m[0] / q, m[1] / q]; };
  let run = 0;
  for (const e of E) {
    const { a, b, l, d, every } = e, na = inland(e, e.before), nb = inland(e, e.after), n = [d[1], -d[0]], wide = 0.7, top = KERB + 0.04;
    const on = (p, m, v, up) => [p[0] + m[0] * v, H(ox + p[0] + m[0] * v, oz + p[1] + m[1] * v) + up, p[1] + m[1] * v], A = (v, up) => on(a, na, v, up), B = (v, up) => on(b, nb, v, up);
    P.quad(A(-0.06, top), B(-0.06, top), B(wide, top), A(wide, top), [0, 1, 0], layer(PIC.ashlar, fine), STONE, l / 4.2, 0.25), P.quad(B(wide, -0.1), A(wide, -0.1), A(wide, top), B(wide, top), [n[0], 0, n[1]], 0, 0xa9a294);
    P.quad(A(-0.06, -0.3), B(-0.06, -0.3), B(-0.06, top), A(-0.06, top), [-n[0], 0, -n[1]], 0, 0xb3ac9d);
    for (let t = every ? (every - (run % every)) % every : l; t < l; t += every) {
      const o = [a[0] + d[0] * t + n[0] * 0.38, 0, a[1] + d[1] * t + n[1] * 0.38];
      o[1] = H(ox + o[0], oz + o[2]) + top;
      for (const [half, from, high] of [[0.15, 0, 0.05], [0.09, 0.05, 0.24], [0.15, 0.29, 0.09]]) P.box([o[0], o[1] + from, o[2]], d, n, half, half, high, 0, IRON);
      spots.push(ox + o[0], oz + o[2], 0.2);
    }
    run += l;
  }
  return { glows, spots };
}
