// The birds on London's lakes and ponds. One of the `sites` in ground.js; where they swim: birds-map.js. They do not move: from the road they are white and brown dots on the water, and from the path what they are.
import { CHUNK, X0, Z0 } from '../../../tools/geo.mjs';
import { BIRDS } from './birds-map.js';

const PLAIN = 0;
/** By kind: how long its body is and how high its back, its colours (body, neck, beak), the neck as [forward, up, half as thick as it is there] from the breast on, and how long the beak is. */
const KINDS = [
  { l: 0.95, h: 0.3, w: 0.21, body: 0xf2f1ec, neck: 0xf2f1ec, beak: 0xd9742a, line: [[0.36, 0.16, 0.065], [0.5, 0.4, 0.045], [0.42, 0.62, 0.04], [0.5, 0.76, 0.05]], bill: 0.13 },
  { l: 0.72, h: 0.27, w: 0.17, body: 0x7d6c58, neck: 0x17181a, beak: 0x1b1b1b, line: [[0.27, 0.14, 0.055], [0.36, 0.36, 0.038], [0.38, 0.52, 0.045]], bill: 0.07 },
  { l: 0.44, h: 0.17, w: 0.11, body: 0x8b8478, neck: 0x1f4a36, beak: 0xc9a83a, line: [[0.16, 0.09, 0.045], [0.2, 0.2, 0.042]], bill: 0.07 },
  { l: 0.34, h: 0.15, w: 0.09, body: 0x1e1f21, neck: 0x141516, beak: 0xf2efe6, line: [[0.12, 0.08, 0.036], [0.15, 0.17, 0.033]], bill: 0.04 },
  { l: 1.15, h: 0.4, w: 0.27, body: 0xeeeae0, neck: 0xeeeae0, beak: 0xdba13a, line: [[0.42, 0.24, 0.075], [0.55, 0.48, 0.055], [0.46, 0.74, 0.055]], bill: 0.38 },
];
const HULL = [[-0.5, 0.05, 0.75], [-0.3, 0.72, 0.9], [0.02, 1, 1], [0.32, 0.72, 0.72], [0.46, 0.2, 0.3]]; // along the body: how wide and how high it is there
const here = (i, j) => { const ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK; return BIRDS.map(([x, z, a, kind]) => [x / 10 - ox, z / 10 - oz, a / 100, kind]).filter(([x, z]) => x >= 0 && x < CHUNK && z >= 0 && z < CHUNK).map((b) => [...b, ox, oz]); };

export function build(P, i, j, H, fine) {
  for (const [x, z, a, kind, ox, oz] of here(i, j)) {
    const K = KINDS[kind], c = Math.cos(a), s = Math.sin(a), y = H(ox + x, oz + z) + 0.02, at = (u, v, up) => [x + c * u - s * v, y + up, z + s * u + c * v], nor = (u, v, up) => { const l = Math.hypot(u, v, up) || 1; return [(c * u - s * v) / l, up / l, (s * u + c * v) / l]; };
    /** The corners in the order that makes it face the way it looks. */
    const face = (a, b, c_, d, n, col) => { const u = [0, 1, 2].map((q) => c_[q] - a[q]), v = [0, 1, 2].map((q) => d[q] - b[q]), t = (u[1] * v[2] - u[2] * v[1]) * n[0] + (u[2] * v[0] - u[0] * v[2]) * n[1] + (u[0] * v[1] - u[1] * v[0]) * n[2]; return t > 0 ? P.quad(a, b, c_, d, n, PLAIN, col) : P.quad(d, c_, b, a, n, PLAIN, col); };
    const M = fine ? 4 : 2, arc = ([u, w, h], k) => { const t = (k / M) * Math.PI; return [u * K.l, Math.cos(t) * w * K.w, Math.sin(t) * h * K.h]; };
    for (let n = 1; n < HULL.length; n++) for (let k = 0; k < M; k++) { const t = ((k + 0.5) / M) * Math.PI; face(at(...arc(HULL[n - 1], k)), at(...arc(HULL[n - 1], k + 1)), at(...arc(HULL[n], k + 1)), at(...arc(HULL[n], k)), nor(0, Math.cos(t), Math.sin(t) + 0.2), K.body); }
    const line = K.line;
    /** A piece of the neck: four sides round the line from p to q, as thick as it is there. */
    const tube = (p, q) => {
      const du = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(du, dy), pu = -dy / l, py = du / l, corner = (o, k) => { const e = [[0, -1], [1, 0], [0, 1], [-1, 0]][k % 4]; return at(o[0] + pu * e[0] * o[2], e[1] * o[2], o[1] + py * e[0] * o[2]); };
      for (let k = 0; k < 4; k++) { const e = [[1, -1], [1, 1], [-1, 1], [-1, -1]][k]; face(corner(p, k), corner(p, k + 1), corner(q, k + 1), corner(q, k), nor(pu * e[0], e[1], py * e[0]), K.neck); }
    };
    for (let n = 1; n < line.length; n++) tube(line[n - 1], line[n]);
    const [u, up, r] = line.at(-1), e = u + r + K.bill; // the head, and the beak in front of it
    P.box([...at(u + 0.01, 0, up - r * 0.6)], [-s, c], [c, s], r, r * 1.3, r * 1.7, PLAIN, K.neck);
    for (const q of [1, -1]) face(at(u + r, q * r * 0.6, up - r * 0.1), at(e, q * r * 0.25, up - r * 0.5), at(e, 0, up - r * 0.2), at(u + r, 0, up + r * 0.5), nor(0.3, q, 0.5), K.beak);
  }
  return { glows: [], spots: [] };
}
