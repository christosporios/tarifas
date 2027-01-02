// What stands on the apron of an airport: aeroplanes, the bridges one walks to them through, tall masts with floodlights, the red and white fences against the blast of engines, and lorries and trolleys for the bags.
// One of the `sites` of a city (src/cities/<id>/ground.js). Where it stands comes with each piece of the map, in `air` (tools/apron.mjs). Nothing of it costs a draw call: it goes into the mesh of the houses, so that it is seen from as far.
import { CHUNK, X0, Z0 } from '../../tools/geo.mjs';

export const KINDS = { PLANE: 1, BRIDGE: 2, MAST: 3, FENCE: 4, CART: 5 };
export const ROW = 6; // numbers to a thing: kind, x, z in 1/50 m, then the other end (bridge, fence) or the heading in 1/1000, and what it looks like
const { PLANE, BRIDGE, MAST, FENCE, CART } = KINDS, Q = 1 / 50, KERB = 0.14, HIGH = 24; // metres: a mast, as high as those of the city's other floodlights
/** Long, wide, half as thick as the body; whether its wings are on top and have propellers. */
export const PLANES = [{ long: 37.6, span: 35, r: 2 }, { long: 27.2, span: 27, r: 1.4, prop: true }, { long: 62, span: 60, r: 2.9 }];
const WHITE = 0xf1f3f3, BELLY = 0xc9ced1, GLASS = 0x232c35, METAL = 0xa7adb1, DARK = 0x2b2e31;
/** The tail and the engines: no company's own, but the colours one sees there. */
export const LIVERIES = [[0x1f3566, 0x1f3566], [0xe06a1e, WHITE], [0x17407f, 0xe2b32a], [0xb4232c, WHITE], [0x2f6fb0, 0x2f6fb0], [WHITE, 0x8f979c]];

const own = new Map(); // by piece
const at = (i, j) => own.get(`${i}_${j}`) || [];
export function tend(c, i, j, fine) {
  const A = c.s.air, out = [], ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK;
  if (!A) return void own.delete(`${i}_${j}`);
  for (let k = 0; k < A.length; k += ROW) { const line = A[k] === BRIDGE || A[k] === FENCE; out.push({ kind: A[k], p: [ox + A[k + 1] * Q, oz + A[k + 2] * Q], ...(line ? { q: [ox + A[k + 3] * Q, oz + A[k + 4] * Q] } : { h: A[k + 3] / 1000 }), look: A[k + 5] }); }
  own.set(`${i}_${j}`, out);
  // a car park of hundreds of cars is half as full on a phone
  if (!fine && c.s.cars?.length > 4 * 120) c.s.cars = c.s.cars.filter((_, k) => (k >> 2) % 2 === 0);
}

/** u along, v to the right, up: boxes, and quads that find out for themselves which way they look. */
export function shape(x, y, z, h, quad) {
  const f = [Math.cos(h), Math.sin(h)], P = (u, v, w) => [x + f[0] * u - f[1] * v, y + w, z + f[1] * u + f[0] * v];
  const face = (a, b, c, d, col, out) => {
    const A = P(...a), B = P(...b), C = P(...c), D = P(...d), e = [0, 1, 2].map((k) => C[k] - A[k]), g = [0, 1, 2].map((k) => D[k] - B[k]), n = [e[1] * g[2] - e[2] * g[1], e[2] * g[0] - e[0] * g[2], e[0] * g[1] - e[1] * g[0]], l = Math.hypot(...n) || 1, o = P(...out).map((v, k) => v - P(0, 0, 0)[k]);
    const s = n[0] * o[0] + n[1] * o[1] + n[2] * o[2] < 0 ? -1 : 1, N = n.map((v) => (v / l) * s);
    s > 0 ? quad(A, B, C, D, N, col) : quad(D, C, B, A, N, col);
  };
  const box = (u0, u1, v0, v1, w0, w1, col, top = col) => {
    face([u0, v0, w0], [u1, v0, w0], [u1, v0, w1], [u0, v0, w1], col, [0, -1, 0]), face([u0, v1, w0], [u1, v1, w0], [u1, v1, w1], [u0, v1, w1], col, [0, 1, 0]);
    face([u0, v0, w0], [u0, v1, w0], [u0, v1, w1], [u0, v0, w1], col, [-1, 0, 0]), face([u1, v0, w0], [u1, v1, w0], [u1, v1, w1], [u1, v0, w1], col, [1, 0, 0]);
    face([u0, v0, w1], [u1, v0, w1], [u1, v1, w1], [u0, v1, w1], top, [0, 0, 1]), w0 > 1 && face([u0, v0, w0], [u1, v0, w0], [u1, v1, w0], [u0, v1, w0], col, [0, 0, -1]);
  };
  /** A tube through rings [u, radius, height of its middle], round v. */
  const tube = (rings, sides, v, col) => {
    for (let k = 1; k < rings.length; k++) for (let s = 0; s < sides; s++) {
      const [w0, w1] = [s, s + 1].map((q) => ((q + 0.5) / sides) * 2 * Math.PI), p = ([u, r, up], w) => [u, v + Math.sin(w) * r, up + Math.cos(w) * r], m = (w0 + w1) / 2;
      face(p(rings[k - 1], w0), p(rings[k], w0), p(rings[k], w1), p(rings[k - 1], w1), typeof col === 'function' ? col(m) : col, [(rings[k - 1][1] - rings[k][1]) * 0.1, Math.sin(m), Math.cos(m)]);
    }
  };
  return { face, box, tube };
}

/** x, z is the nose. */
export function aeroplane(x, y, z, h, look, fine, quad) {
  const { long: L, span, r, prop } = PLANES[Math.floor(look / 10)] || PLANES[0], [tail, pod] = LIVERIES[look % 10] || LIVERIES[0], { face, box, tube } = shape(x, y, z, h, quad), up = r + (prop ? 0.7 : 1.5), n = fine ? 10 : 6;
  tube([[0, 0.05, up - r * 0.25], [-r * 0.6, r * 0.5, up - r * 0.2], [-r * 1.7, r * 0.9, up - r * 0.05], [-r * 3, r, up], [-L * 0.68, r, up], [-L * 0.86, r * 0.62, up + r * 0.34], [-L, r * 0.12, up + r * 0.7]], n, 0, (w) => (Math.cos(w) < -0.55 ? BELLY : WHITE));
  // the windows: of those who fly it, and a row along each side
  face([-r * 0.95, -r * 0.5, up + r * 0.28], [-r * 0.95, r * 0.5, up + r * 0.28], [-r * 1.75, r * 0.45, up + r * 0.84], [-r * 1.75, -r * 0.45, up + r * 0.84], GLASS, [1, 0, 1]);
  for (const s of [-1, 1]) {
    for (let u = -r * 3.4, step = fine ? 1.35 : L * 0.6; u > -L * 0.7; u -= step) { const e = fine ? 0.5 : L * 0.55; face([u, s * (r + 0.02), up + r * 0.12], [u - e, s * (r + 0.02), up + r * 0.12], [u - e, s * (r + 0.02), up + r * (fine ? 0.33 : 0.24)], [u, s * (r + 0.02), up + r * (fine ? 0.33 : 0.24)], GLASS, [0, s, 0]); }
    // a wing, swept back, thin, and turned up at its end; and the small one at the tail
    const wing = (u0, chord, u1, tip, v0, v1, w0, w1, thick) => { for (const t of [1, -1]) face([u0, s * v0, w0 + t * thick], [u0 - chord, s * v0, w0 + t * thick * 0.3], [u1 - tip, s * v1, w1 + t * 0.05], [u1, s * v1, w1 + t * 0.06], t > 0 ? 0xd5dadc : METAL, [0, 0, t]); face([u0, s * v0, w0 - thick], [u1, s * v1, w1 - 0.06], [u1, s * v1, w1 + 0.06], [u0, s * v0, w0 + thick], METAL, [1, 0, 0]); };
    const sweep = prop ? 0.6 : span * 0.27, root = -L * (prop ? 0.4 : 0.34), at = prop ? up + r : up - r * 0.55, tip = at + (prop ? 0 : span * 0.035), e = s * span * (prop ? 0.15 : 0.16), eu = root - (prop ? 0.2 : span * 0.055);
    wing(root, L * (prop ? 0.1 : 0.17), root - sweep, L * (prop ? 0.05 : 0.04), r * 0.6, span / 2, at, tip, 0.25), wing(-L * 0.86, L * 0.1, -L * 0.93, L * 0.045, prop ? 0.1 : r * 0.4, span * 0.18, prop ? up + r + L * 0.19 : up + r * 0.5, prop ? up + r + L * 0.19 : up + r * 0.75, 0.12);
    if (!prop) face([root - sweep, s * span / 2, tip], [root - sweep - L * 0.04, s * span / 2, tip], [root - sweep - L * 0.06, s * (span / 2 + 0.3), tip + 2], [root - sweep - L * 0.035, s * (span / 2 + 0.3), tip + 2], tail, [0, s, 0]), face([root - sweep, s * span / 2, tip], [root - sweep - L * 0.04, s * span / 2, tip], [root - sweep - L * 0.06, s * (span / 2 + 0.3), tip + 2], [root - sweep - L * 0.035, s * (span / 2 + 0.3), tip + 2], tail, [0, -s, 0]);
    const R = prop ? 0.55 : r * 0.55, mid = prop ? at - 0.35 : at - R * 0.75;
    tube([[eu + (prop ? 1.6 : 2.2), R * 0.9, mid], [eu, R, mid], [eu - (prop ? 2.4 : 2.4), R * 0.55, mid]], fine ? 8 : 5, e, pod);
    if (prop) for (let k = 0; k < (fine ? 6 : 3); k++) { const w = (k / (fine ? 6 : 3)) * 2 * Math.PI, [c, d] = [Math.cos(w), Math.sin(w)]; for (const t of [1, -1]) face([eu + 1.7, e - d * 0.14, mid + c * 0.14], [eu + 1.7, e + c * 1.9 - d * 0.14, mid + d * 1.9 + c * 0.14], [eu + 1.7, e + c * 1.9 + d * 0.14, mid + d * 1.9 - c * 0.14], [eu + 1.7, e + d * 0.14, mid - c * 0.14], DARK, [t, 0, 0]); }
    else face([eu + 2.15, e - R * 0.7, mid - R * 0.7], [eu + 2.15, e + R * 0.7, mid - R * 0.7], [eu + 2.15, e + R * 0.7, mid + R * 0.7], [eu + 2.15, e - R * 0.7, mid + R * 0.7], DARK, [1, 0, 0]);
    for (const t of [1, -1]) face([-L * 0.79, 0.12 * t, up + r * 0.85], [-L * 0.97, 0.12 * t, up + r * 0.8], [-L * 1.0, 0.05 * t, up + r + L * 0.19], [-L * 0.92, 0.05 * t, up + r + L * 0.19], tail, [0, t, 0]);
    box(root - L * 0.13, root - L * 0.13 + 1.1, s * r * 1.3 - 0.35, s * r * 1.3 + 0.35, 0, 1.05, DARK), fine && box(root - L * 0.13 + 0.4, root - L * 0.13 + 0.7, s * r * 1.3 - 0.1, s * r * 1.3 + 0.1, 1, up - r * 0.4, METAL);
  }
  box(-L * 0.14, -L * 0.14 + 0.7, -0.3, 0.3, 0, 0.75, DARK), box(-L * 0.14 + 0.25, -L * 0.14 + 0.45, -0.1, 0.1, 0.7, up - r * 0.8, METAL);
}

/** As `draw` in athens/airfield.js. */
export function draw(i, j, H, fine, quad) {
  for (const { kind, p, q, h, look } of at(i, j)) {
    const y = H(...p) + KERB;
    if (kind === PLANE) aeroplane(p[0], y, p[1], h, look, fine, quad);
    else if (kind === BRIDGE) {
      // from the gate to a cabin at the door of the aeroplane, on legs with wheels
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]), { box, face } = shape(p[0], y, p[1], Math.atan2(q[1] - p[1], q[0] - p[0]), quad), cut = Math.min(l * 0.45, 14);
      box(-0.5, cut, -1.75, 1.75, 4, 6.9, 0xdfe2e1), box(cut, l, -1.45, 1.45, 4.1, 6.65, 0x24497f, 0xc8cccd);
      for (const s of [-1, 1]) face([1, s * 1.77, 5], [cut - 0.6, s * 1.77, 5], [cut - 0.6, s * 1.77, 6.2], [1, s * 1.77, 6.2], GLASS, [0, s, 0]), face([cut + 0.8, s * 1.47, 4.9], [l - 1, s * 1.47, 4.9], [l - 1, s * 1.47, 5.9], [cut + 0.8, s * 1.47, 5.9], 0xe2b32a, [0, s, 0]);
      if (look) box(l - 0.5, l + 2.8, -1.9, 1.9, 3.9, 6.9, 0xdfe2e1), box(l + 2.7, l + 3.1, -1.6, 1.6, 4, 6.7, DARK), box(l - 4.2, l - 3.6, -1.3, 1.3, 0.9, 4.1, METAL), box(l - 4.5, l - 3.3, -1.9, 1.9, 0, 0.95, DARK);
      box(cut - 1, cut - 0.3, -0.45, 0.45, 0, 4, METAL);
    } else if (kind === MAST) {
      const { box } = shape(p[0], y, p[1], h, quad);
      for (let k = 0; k < 7; k++) box(-0.22, 0.22, -0.22, 0.22, k * (HIGH / 7), (k + 1) * (HIGH / 7), k % 2 ? WHITE : 0xb92e2a);
      box(-0.35, 0.35, -1.9, 1.9, HIGH - 0.1, HIGH + 0.25, METAL), fine && [-1.5, -0.5, 0.5, 1.5].forEach((v) => (box(0.35, 0.75, v - 0.3, v + 0.3, HIGH - 0.45, HIGH + 0.2, DARK), box(-0.75, -0.35, v - 0.3, v + 0.3, HIGH - 0.45, HIGH + 0.2, DARK)));
    } else if (kind === FENCE) {
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]), { face, box } = shape(p[0], y, p[1], Math.atan2(q[1] - p[1], q[0] - p[0]), quad), n = Math.max(1, Math.round(l / 4));
      box(0, l, -0.35, 0.35, -0.3, 0.6, 0xb5b2aa);
      for (let k = 0; k < n; k++) for (const s of [1, -1]) face([(k / n) * l, 0.25, 0.6], [((k + 1) / n) * l, 0.25, 0.6], [((k + 1) / n) * l, 1.5, 4.2], [(k / n) * l, 1.5, 4.2], k % 2 ? 0xe9e7e2 : 0xa8282f, [0, s, -s * 0.3]);
    } else if (kind === CART) {
      const { box } = shape(p[0], y, p[1], h, quad), col = [0xe9eae8, 0xd9a11c, 0x2c5f92, 0xdadcda][look % 4];
      if (look < 4) box(-3.6, 1.7, -1.2, 1.2, 0.7, 3.3, col), box(1.9, 3.4, -1.15, 1.15, 0.5, 2.4, WHITE), box(2.6, 3.43, -1, 1, 1.4, 2.2, GLASS), box(-3.2, 3, -1.1, 1.1, 0.05, 0.7, DARK); // a lorry that brings the meals
      else if (look < 7) box(0, 2.4, -0.7, 0.7, 0.3, 1.1, col), box(0.3, 1.1, -0.6, 0.6, 1.1, 1.9, GLASS), [1, 2, 3].forEach((k) => (box(-3.2 * k, -3.2 * k + 2.6, -0.75, 0.75, 0.35, 0.55, METAL), box(-3.2 * k + 0.1, -3.2 * k + 2.4, -0.65, 0.65, 0.55, 0.9 + ((k * look) % 3) * 0.3, [0x3a4a63, 0x6b3030, 0x44464a][(k + look) % 3]))); // and trolleys with bags
      else box(-6.8, 6.8, -1.5, 1.5, 0.35, 3, WHITE), box(-6.7, 6.83, -1.53, 1.53, 1.3, 2.5, GLASS), box(-6.6, 6.6, -1.4, 1.4, 0, 0.35, DARK); // a bus
    }
  }
}
/** What stops a cab. */
export const walls = (i, j) => at(i, j).flatMap(({ kind, p, q, h }) => {
  if (kind === FENCE) return [[...p, ...q]];
  const round = (u0, u1, v) => { const f = [Math.cos(h), Math.sin(h)], c = [[u0, -v], [u1, -v], [u1, v], [u0, v]].map(([u, w]) => [p[0] + f[0] * u - f[1] * w, p[1] + f[1] * u + f[0] * w]); return c.map((a, k) => [...a, ...c[(k + 1) % 4]]); };
  return kind === MAST ? round(-0.3, 0.3, 0.3) : kind === CART ? round(-3.5, 3.5, 1.2) : kind === PLANE ? round(-24, -1, 1.8) : [];
});
/** As in athens/quay.js: seen from afar, and their light. */
export const masts = (ox, oz, H) => at(Math.round((ox - X0) / CHUNK), Math.round((oz - Z0) / CHUNK)).filter((t) => t.kind === MAST).map(({ p: [x, z] }) => [x - ox, H(x, z), z - oz, 24, 13, 10.6, 7.4]);
