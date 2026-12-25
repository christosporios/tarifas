// Turns the drawing of a motorbike into a model. Drawn like the cars: metres, x from the front end backwards, y up from the road, z to the left of the rider.
// A bike has no hull, so it is a list of parts; lamps, stripes and names are thrown onto its panels as onto the hull of a car.
import * as THREE from 'three';
import { View, materials, pieces, smooth, table, throwMarks } from '../cars/carbody.js';

const lerp = (a, b, t) => a + (b - a) * t, V3 = (p) => new THREE.Vector3(...p), many = (v) => (Array.isArray(v) ? v : [v]);
const flat = (P, N, I) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); N && g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); N || g.computeVertexNormals(); return g; };
const mirrored = (g) => { const m = g.clone().scale(1, 1, -1), I = m.index?.array; if (I) for (let i = 0; i < I.length; i += 3) [I[i + 1], I[i + 2]] = [I[i + 2], I[i + 1]]; else for (const a of Object.values(m.attributes)) for (let i = 0; i < a.count; i += 3) for (let k = 0; k < a.itemSize; k++) { const x = (i + 1) * a.itemSize + k, y = x + a.itemSize, t = a.array[x]; (a.array[x] = a.array[y]), (a.array[y] = t); } return m; };

/** From the pixels of a photograph of the side to metres. front, rear: the middle of each wheel and its radius, in pixels; R: the radii in metres; base: the wheelbase; tall: [pixels above the road, metres], a height one knows further up, because most photographs are taken from close by.
    Gives a function for lists of points; what follows the first two numbers of a point stays as it is. */
export const traced = ({ front, rear, R: [R0, R1], base, tall }) => {
  const sx = base / (rear[0] - front[0]);
  return (P) => P.map(([u, v, ...more]) => { const t = (u - front[0]) / (rear[0] - front[0]), s = lerp(R0 / front[2], R1 / rear[2], t), h = lerp(front[1] + front[2], rear[1] + rear[2], t) - v, k = tall && h > 0 ? (s - tall[1] / tall[0]) / tall[0] : 0; return [R0 + (u - front[0]) * sx, h * (s - k * h), ...more]; });
};

/** A closed outline through points; one with a third number 1 is a sharp corner. */
export const loop = (P, step = 0.012) => { const k = Math.max(0, P.findIndex((p) => p[2])), Q = [...P.slice(k), ...P.slice(0, k)], sharp = P.some((p) => p[2]); if (!sharp) { const c = new THREE.CatmullRomCurve3(P.map(([x, y]) => new THREE.Vector3(x, y, 0)), true, 'centripetal'); return c.getSpacedPoints(Math.ceil(c.getLength() / step)).slice(0, -1).map((p) => [p.x, p.y]); } return smooth([...Q, Q[0]], step).slice(0, -1); };

/** A cushion: an outline seen from the side, that swells to half width w within `round` of its edge. w and high may change along x and y: [[x, w], ...], [[y, factor], ...]. edge: half width at the outline itself. flat: 2 round, more: flat sides with tighter shoulders. */
function slab({ slab: S, w = 0.05, high, round = 0.04, edge = 0, z = 0, flat: power = 2.4, cell = 0.03 }) {
  const L = loop(S), W = Array.isArray(w) ? table(smooth(w, 0.01)) : () => w, H = high ? table(smooth(high, 0.01)) : () => 1, E = L.map((a, i) => { const b = L[(i + 1) % L.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-6; return [a[0], a[1], (b[0] - a[0]) / l, (b[1] - a[1]) / l, l]; });
  const way = L.reduce((t, a, i) => { const b = L[(i + 1) % L.length]; return t + a[0] * b[1] - b[0] * a[1]; }, 0) > 0 ? 1 : -1;
  // How far the edge is, all of it felt a little: the plain distance has a fold wherever two sides are equally near, and light shows every one of them.
  // The sum over the edge of 1 / distance^4, which for a straight one is pi / 2 / distance^3
  const dist = (x, y) => { let sum = 0; for (const [ax, ay, dx, dy, l] of E) { const p = x - ax, q = y - ay, s = p * dx + q * dy, h = Math.max(1e-5, Math.abs(p * dy - q * dx)), F = (t) => t / (2 * h * h * (t * t + h * h)) + Math.atan(t / h) / (2 * h ** 3); sum += F(l - s) - F(-s); } return (sum / (Math.PI / 2)) ** (-1 / 3); };
  const tall = (x, y) => { const d = dist(x, y), k = d < 4e-5 ? 1 : 1 - Math.min(1, d / round), f = W(x) * H(y), e = Math.min(edge, f); return e + (f - e) * Math.max(0, 1 - k ** power) ** (1 / power); };
  const at = new Map(), P = [], N = [], D = [], put = ([x, y]) => {
    const k = Math.round(x * 5e4) + ',' + Math.round(y * 5e4);
    if (at.has(k)) return at.get(k);
    const e = 0.0008, d = dist(x, y);
    let n = [(tall(x - e, y) - tall(x + e, y)) / (2 * e), (tall(x, y - e) - tall(x, y + e)) / (2 * e), 1];
    // at the outline itself both halves face outwards alike, or one would see where they meet
    if (d < 2e-4) { n = [0, 0, 0]; for (const [ax, ay, dx, dy, len] of E) { const p = x - ax, q = y - ay, t = p * dx + q * dy; if (t > -1e-4 && t < len + 1e-4 && Math.abs(p * dy - q * dx) < 2e-4) (n[0] += dy * way), (n[1] -= dx * way); } if (!n[0] && !n[1]) n[2] = 1; }
    const l = Math.hypot(...n);
    P.push(x, y, tall(x, y)), N.push(...n.map((v) => v / l)), D.push(d), at.set(k, P.length / 3 - 1);
    return P.length / 3 - 1;
  };
  let tris = pieces(L, cell).map((t) => { const up = (t[1][0] - t[0][0]) * (t[2][1] - t[0][1]) - (t[2][0] - t[0][0]) * (t[1][1] - t[0][1]); return (up > 0 ? t : [t[0], t[2], t[1]]).map(put); });
  // finer towards the edge, where it is steep. An edge of a triangle is halved for both that share it or for neither
  for (let round2 = 0; round2 < 7; round2++) {
    const cut = new Map(), key = (a, b) => (a < b ? a * 1048576 + b : b * 1048576 + a);
    const ask = (a, b) => { const k = key(a, b); if (cut.has(k)) return cut.get(k); const l = Math.hypot(P[a * 3] - P[b * 3], P[a * 3 + 1] - P[b * 3 + 1]), rise = Math.abs(P[a * 3 + 2] - P[b * 3 + 2]), d = Math.min(D[a], D[b]), v = l > 0.005 && (rise > 0.012 || (d < round && l > 0.009 + d * 0.9)) ? put([(P[a * 3] + P[b * 3]) / 2, (P[a * 3 + 1] + P[b * 3 + 1]) / 2]) : -1; cut.set(k, v); return v; };
    const next = [];
    for (const t of tris) {
      const h = [0, 1, 2].map((i) => ask(t[i], t[(i + 1) % 3])), n = h.filter((v) => v >= 0).length;
      if (!n) next.push(t);
      else if (n === 3) next.push([t[0], h[0], h[2]], [h[0], t[1], h[1]], [h[2], h[1], t[2]], h);
      else if (n === 1) { const i = h.findIndex((v) => v >= 0), [a, b, c] = [t[i], t[(i + 1) % 3], t[(i + 2) % 3]]; next.push([a, h[i], c], [h[i], b, c]); }
      else { const i = h.findIndex((v) => v < 0), a = t[i], b = t[(i + 1) % 3], c = t[(i + 2) % 3], p = h[(i + 1) % 3], q = h[(i + 2) % 3]; next.push([c, q, p], [a, b, p], [a, p, q]); }
    }
    if (next.length === tris.length) break;
    tris = next;
  }
  const I = tris.flat(), n = P.length / 3, m = I.length;
  for (let i = 0; i < n; i++) P.push(P[i * 3], P[i * 3 + 1], -P[i * 3 + 2]), N.push(N[i * 3], N[i * 3 + 1], -N[i * 3 + 2]);
  for (let i = 0; i < m; i += 3) I.push(I[i] + n, I[i + 2] + n, I[i + 1] + n);
  if (edge) { // between the two rims, with each corner that they have: a corner on only one side of a seam cannot be thinned out later (tools/bikes.mjs)
    const rim = new Map();
    for (let i = 0; i < m; i += 3) for (let k = 0; k < 3; k++) { const a = I[i + k], b = I[i + ((k + 1) % 3)], back = b * 1048576 + a; rim.has(back) ? rim.delete(back) : rim.set(a * 1048576 + b, [a, b]); }
    for (const [a, b] of rim.values()) {
      const dx = P[b * 3] - P[a * 3], dy = P[b * 3 + 1] - P[a * 3 + 1], d = Math.hypot(dx, dy) || 1, k = P.length / 3;
      for (const [q, s] of [[a, 1], [b, 1], [a, -1], [b, -1]]) P.push(P[q * 3], P[q * 3 + 1], P[q * 3 + 2] * s), N.push(dy / d, -dx / d, 0);
      I.push(k, k + 2, k + 1, k + 1, k + 2, k + 3);
    }
  }
  return flat(P, N, I).translate(0, 0, z);
}
const inside = (x, y, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > y !== P[j][1] > y && x < ((P[j][0] - P[i][0]) * (y - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };

/** A line through points with any number of columns. */
function along(P, step = 0.015) {
  const out = [], C = P[0].length, at = (i) => P[Math.max(0, Math.min(P.length - 1, i))];
  for (let i = 0; i < P.length - 1; i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)], n = Math.max(1, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / step));
    for (let k = i ? 1 : 0; k <= n; k++) { const t = k / n; out.push(Array.from({ length: C }, (_, j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3))); }
  }
  return out;
}
/** A bent sheet: [[x, y, half width, how far its sides bend away], ...] along its middle. They bend to the right of the way it is drawn: backwards for a leg shield that is drawn from its foot to its top. power: 2 round, more: flat with bent sides. */
function sheet({ sheet: S, thick = 0.006, power = 2, bend = 1 }) {
  const row = along(S), K = 20, P = [], I = [];
  const layer = (off, flip) => {
    const base = P.length / 3;
    row.forEach(([x, y, w, b = 0], i) => { const a = row[Math.max(0, i - 1)], c = row[Math.min(row.length - 1, i + 1)], l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, n = [(c[1] - a[1]) / l, -(c[0] - a[0]) / l]; for (let k = 0; k <= K; k++) { const u = (k / K) * 2 - 1, d = (b * Math.abs(u) ** power + off) * bend; P.push(x + n[0] * d, y + n[1] * d, w * u); } });
    for (let i = 0; i < row.length - 1; i++) for (let k = 0; k < K; k++) { const a = base + i * (K + 1) + k, b = a + 1, c = a + K + 1, d = c + 1; flip ? I.push(a, c, b, b, c, d) : I.push(a, b, c, b, d, c); }
    return base;
  };
  const a = layer(0, bend < 0), b = layer(thick, bend > 0), R = row.length, W = K + 1, rim = (i, j) => { const k = P.length / 3; for (const o of [a + i, a + j, b + i, b + j]) P.push(...P.slice(o * 3, o * 3 + 3)); I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); };
  for (let i = 0; i < R - 1; i++) rim(i * W, (i + 1) * W), rim(i * W + K, (i + 1) * W + K);
  for (let k = 0; k < K; k++) rim(k, k + 1), rim((R - 1) * W + k, (R - 1) * W + k + 1);
  return flat(P, null, I);
}
const between = (g, a, b) => { const d = V3(b).sub(V3(a)), l = d.length(); return g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())).translate(...V3(a).add(V3(b)).multiplyScalar(0.5).toArray()); };
const length = (a, b) => V3(a).distanceTo(V3(b));
const tube = ({ tube: T, r = 0.012, seg = 12, closed = false }) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(T.map(V3), closed, 'centripetal'), Math.max(4, T.length * 8), r, seg, closed);
const rod = ({ rod: [a, b], r = 0.012, seg = 24 }) => { const [p, q] = many(r); return between(new THREE.CylinderGeometry(q ?? p, p, length(a, b), seg), a, b); };
/** Turned round the line from a to b: [[how far along, radius], ...]. */
const turned = ({ turned: [a, b], at, seg = 28 }) => { const l = length(a, b); return between(new THREE.LatheGeometry(at.map(([t, r]) => new THREE.Vector2(Math.max(r, 1e-4), (t - 0.5) * l)), seg), a, b); };
const ball = ({ ball: c, r }) => { const [x, y = x, z = x] = many(r); return new THREE.SphereGeometry(1, 28, 20).scale(x, y, z).translate(...c); };
const block = ({ block: c, size, turn = 0, round = 0.012 }) => {
  const [x, y, z] = size, q = Math.min(round, x / 2.01, y / 2.01), s = new THREE.Shape(), X = x / 2, Y = y / 2;
  s.moveTo(-X + q, -Y), s.lineTo(X - q, -Y), s.quadraticCurveTo(X, -Y, X, -Y + q), s.lineTo(X, Y - q), s.quadraticCurveTo(X, Y, X - q, Y), s.lineTo(-X + q, Y), s.quadraticCurveTo(-X, Y, -X, Y - q), s.lineTo(-X, -Y + q), s.quadraticCurveTo(-X, -Y, -X + q, -Y);
  const e = Math.min(q, z / 4) * 0.6;
  return new THREE.ExtrudeGeometry(s, { depth: z - 2 * e, bevelSize: e, bevelOffset: -e, bevelThickness: e, bevelSegments: 2, curveSegments: 5 }).translate(0, 0, -z / 2 + e).rotateZ(turn).translate(...c);
};
/** The cylinder of an engine that air cools. */
const fins = ({ fins: [a, b], r = 0.06, n = 8, thin = 0.35 }) => Array.from({ length: n }, (_, i) => { const p = (t) => V3(a).lerp(V3(b), t).toArray(), [x, z = x] = many(r); return between(new THREE.CylinderGeometry(1, 1, (length(a, b) / n) * thin, 4, 1).rotateY(Math.PI / 4).scale(x * 1.41, 1, z * 1.41), p((i + 0.3) / n), p((i + 0.7) / n)); });
const spring = ({ spring: [a, b], r = 0.024, wire = 0.005, turns = 9 }) => { const l = length(a, b), P = Array.from({ length: turns * 12 + 1 }, (_, i) => { const t = (i / 12) * Math.PI * 2; return new THREE.Vector3(Math.cos(t) * r, (i / (turns * 12) - 0.5) * l, Math.sin(t) * r); }); return between(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), turns * 14, wire, 6), a, b); };

const FORMS = { slab, sheet, tube, rod, turned, ball, block, fins, spring };

/** x, R: where it stands and how large; tyre: its width; rim: the radius; n spokes of width w, or wire: how many thin ones; disc: { r, side }, drum: radius; of: the colour of the rim. */
function wheel({ x, R, tyre = 0.08, rim, n = 5, twin = 0, w = 0.02, twist = 0, wire = 0, disc, drum, of = 'silver', hub = 0.03, band = 0.6, cover }, add) {
  const put = (g, m) => { g.rotateX(Math.PI / 2).translate(x, R, 0), (g.userData.hub = [x, R, 0]), add(g, m); }, h = tyre / 2, lathe = (P, m, seg = 56) => put(new THREE.LatheGeometry(P.map(([r, y]) => new THREE.Vector2(r, y)), seg), m), H = h * band, deep = R - rim;
  lathe(Array.from({ length: 17 }, (_, i) => { const a = (i / 16) * Math.PI; return [rim + deep * Math.sin(a) ** 0.62, -Math.cos(a) * h]; }), 'tyre');
  lathe([[rim - 0.012, -H * 0.8], [rim + 0.004, -H], [rim + 0.004, H], [rim - 0.012, H * 0.8], [rim - 0.02, H * 0.3], [rim - 0.02, -H * 0.3], [rim - 0.012, -H * 0.8]], of);
  const near = drum ?? hub;
  lathe([[0.0001, -h * 0.8], [near * 0.6, -h * 0.8], [near, -h * 0.5], [near, h * 0.5], [near * 0.6, h * 0.8], [0.0001, h * 0.8]], drum ? 'silver' : of, 32);
  if (wire) for (let k = 0; k < wire; k++) {
    const a = (k / wire) * Math.PI * 2, s = k % 2 ? 1 : -1, lean = (k % 4 < 2 ? 1 : -1) * 0.42, p = [Math.cos(a) * near, s * h * 0.55, Math.sin(a) * near], q = [Math.cos(a + lean) * (rim - 0.014), 0, Math.sin(a + lean) * (rim - 0.014)];
    put(between(new THREE.CylinderGeometry(0.0016, 0.0016, length(p, q), 5), p, q), 'chrome');
  } else for (let k = 0; k < n; k++) for (const o of twin ? [-twin, twin] : [0]) {
    const [w0, w1] = Array.isArray(w) ? w : [w * 1.2, w * 0.9], S = 8, P = [], I = [], a = (k / n) * Math.PI * 2 + Math.PI / 2;
    for (let i = 0; i <= S; i++) { const t = i / S, r = lerp(near * 0.8, rim - 0.012, t), f = a + o * (0.25 + 0.75 * t) + twist * t * t, b = lerp(w0, w1, t) / 2, d = lerp(h * 0.6, H * 0.55, t), c = Math.cos(f), s = Math.sin(f); for (const [e, y] of [[-1, d * 0.5], [-0.4, d], [0.4, d], [1, d * 0.5], [1, -d * 0.5], [0.4, -d], [-0.4, -d], [-1, -d * 0.5]]) P.push(r * c - e * b * s, y, r * s + e * b * c); }
    for (let i = 0; i < S; i++) for (let j = 0; j < 8; j++) { const p = i * 8 + j, q = i * 8 + ((j + 1) % 8); I.push(p, q, p + 8, q, q + 8, p + 8); }
    put(flat(P, null, I).toNonIndexed(), of);
  }
  if (cover) lathe([[0.0001, h * 0.75], [rim - 0.02, h * 0.5]], cover);
  for (const d of disc ? many(disc) : []) for (const s of d.side ? [d.side] : [1, -1]) {
    const z = s * (h + (d.out ?? 0.012)), r = d.r, ring = (a, b, m) => lathe([[a, z - 0.002], [b, z - 0.002], [b, z + 0.002], [a, z + 0.002], [a, z - 0.002]], m, 48);
    ring(r * 0.68, r, 'cast');
    for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2; put(new THREE.BoxGeometry(r * 0.72, 0.004, 0.016).translate(r * 0.36, 0, 0).rotateY(a).translate(0, z, 0), 'gloss'); }
    const at = d.at ?? 0.5; // the caliper, in radians up from the back of the wheel
    const c = [x + Math.cos(at) * r * 0.86, R + Math.sin(at) * r * 0.86, z];
    add(new THREE.BoxGeometry(0.05, 0.085, 0.045).rotateZ(at).translate(...c), 'gap2');
  }
}

/** What it consists of, by what it is made of, standing on the ground as it is drawn. Nothing is put together: tools/bikes.mjs does that. */
export function build(bike, color = bike.color) {
  const M = materials(color), lots = {}, skin = [], named = {}, add = (g, m) => { const one = g.index ? g.toNonIndexed() : g; Object.assign(one.userData, g.userData), one.deleteAttribute('uv'), (lots[m] ??= []).push(one); };
  Object.assign(M, {
    steel: new THREE.MeshStandardMaterial({ color: 0xb4b8bb, metalness: 0.9, roughness: 0.3 }), cast: new THREE.MeshStandardMaterial({ color: 0x8d9093, metalness: 0.6, roughness: 0.5 }), dark: new THREE.MeshStandardMaterial({ color: 0x33363a, metalness: 0.45, roughness: 0.5 }),
    gap2: new THREE.MeshStandardMaterial({ color: 0x26282b, metalness: 0.3, roughness: 0.5 }), plastic: new THREE.MeshStandardMaterial({ color: 0x1d1e20, roughness: 0.72 }), seat: new THREE.MeshStandardMaterial({ color: 0x141416, roughness: 0.88 }), rubber: new THREE.MeshStandardMaterial({ color: 0x101011, roughness: 0.95 }),
    screen: new THREE.MeshPhysicalMaterial({ color: 0xcfdde2, transparent: true, opacity: 0.28, roughness: 0.04, depthWrite: false }), tint: new THREE.MeshPhysicalMaterial({ color: 0x22272b, transparent: true, opacity: 0.72, roughness: 0.05 }), mirror: new THREE.MeshStandardMaterial({ color: 0xaab4bb, metalness: 1, roughness: 0.04 }),
  });
  // half metal mirrors the grey floor of the page, and a lamp of that is dark next to its photograph
  for (const [k, color, glow] of [['lens', 0xc6ccd1, 0x23282b], ['clear', 0xb9bfc3, 0x16191b]]) M[k].color.set(color), M[k].emissive.set(glow), (M[k].metalness = 0.3);
  const scheme = bike.colours?.find((c) => c.hex === color) ?? {}, coat = (c) => { const m = materials(c).body; return scheme.matt ? Object.assign(m, { clearcoat: 0.12, clearcoatRoughness: 0.6, roughness: 0.62 }) : m; };
  // a colour scheme of the factory may paint some of the panels otherwise
  M.body = coat(color);
  for (const [k, c] of Object.entries({ ...bike.colors, ...scheme.with })) M[k] = k.startsWith('paint') ? coat(c) : new THREE.MeshStandardMaterial({ color: c, roughness: 0.6 });
  Object.values(M).forEach((m) => (m.side = THREE.DoubleSide));
  bike.wheels.forEach((w) => wheel(w, add));
  for (const p of bike.parts) {
    const kind = Object.keys(FORMS).find((k) => k in p);
    if (!kind) throw Error(`${bike.id}: a part of no known form, ${Object.keys(p)}`);
    for (let g of [FORMS[kind](p)].flat()) {
      if (p.turnZ) { const [cx, cy, a] = p.turnZ; g.translate(-cx, -cy, 0).rotateZ(a).translate(cx, cy, 0); }
      for (const s of p.both ? [1, -1] : [1]) { const one = s < 0 ? mirrored(g) : g; add(one.clone(), p.of ?? 'body'); if (p.skin ?? (kind === 'slab' || kind === 'sheet')) if (one.index) { skin.push(one); if (p.id) (named[p.id] ??= []).push(one); } }
    }
  }
  const seen = (geos) => { const v = {}; for (const [k, axes] of Object.entries({ side: [0, 1, 2, 1], front: [2, 1, 0, -1], rear: [2, 1, 0, 1], top: [0, 2, 1, 1] })) Object.defineProperty(v, k, { configurable: true, get() { const made = new View(geos, axes); Object.defineProperty(v, k, { value: made }); return made; } }); return v; };
  const views = seen(skin), own = {}, of = (on) => (on ? (own[on] ??= seen(named[on] ?? (() => { throw Error(`${bike.id}: no part ${on}`); })())) : views);
  // on: the id of the only part that a mark may lie on
  for (const on of new Set((bike.marks ?? []).map((m) => m.on))) throwMarks(bike.marks.filter((m) => m.on === on), of(on), (g, m) => ((g.userData.mark = true), add(g, m)));
  return { M, lots, views };
}
