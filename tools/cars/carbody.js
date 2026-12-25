// Turns the drawing of a car into a body. The drawing (cars/*.js) is made the way one sees it in photographs: metres, x from the front bumper backwards, y up from the road, z from the middle outwards.
// Two hulls, one for the body and one for the cabin; all that is flush with them (glass, lamps, grille, gaps) is a flat shape in the view where it is seen, thrown onto the hull.
import * as THREE from 'three';

const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
/** Smooth line through points; a point with a third number 1 is a sharp corner. */
export function smooth(P, step = 0.02) {
  const out = [];
  let from = 0;
  for (let i = 1; i < P.length; i++) {
    if (!P[i][2] && i < P.length - 1) continue;
    const part = P.slice(from, i + 1).map(([x, y]) => new THREE.Vector3(x, y, 0));
    const c = part.length > 2 ? new THREE.CatmullRomCurve3(part, false, 'centripetal') : new THREE.LineCurve3(...part), n = Math.max(1, Math.ceil(c.getLength() / step));
    for (let k = out.length ? 1 : 0; k <= n; k++) { const q = c.getPointAt(k / n); out.push([q.x, q.y]); }
    from = i;
  }
  return out;
}
/** What the line has in its column b where its column a is v. */
export function table(L, a = 0, b = 1) {
  const T = L.map((p) => [p[a], p[b]]).sort((p, q) => p[0] - q[0]);
  return (v) => {
    if (v <= T[0][0]) return T[0][1];
    let lo = 0, hi = T.length - 1;
    if (v >= T[hi][0]) return T[hi][1];
    while (hi - lo > 1) { const m = (lo + hi) >> 1; T[m][0] <= v ? (lo = m) : (hi = m); }
    return lerp(T[lo][1], T[hi][1], (v - T[lo][0]) / (T[hi][0] - T[lo][0] || 1));
  };
}

/** A hull. plan: outline from above, from the middle of the nose round to the middle of the tail. front, back: the outline from the side at either end, bottom to top; top: between them, front to back.
    side: [height, how far inwards] of the flanks. low(x): where it ends below. round: radius of the upper edge. crown: how much higher the middle is than the edge. */
function hull({ plan, front, back, top, side, low, round, crown, fine = 1, cuts = [], bow }) {
  const O = [];
  {
    const over = [...plan], [p1, p2] = [plan[1], plan[plan.length - 2]];
    over.unshift([p1[0], -p1[1]]), over.push([p2[0], -p2[1]]);
    const L = smooth(over, 0.004).filter(([, z]) => z >= 0), len = [0];
    for (let i = 1; i < L.length; i++) len.push(len[i - 1] + Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]));
    const all = len[len.length - 1], at = (s) => { let i = 1; while (i < L.length - 1 && len[i] < s) i++; const t = (s - len[i - 1]) / (len[i] - len[i - 1] || 1); return [lerp(L[i - 1][0], L[i][0], t), lerp(L[i - 1][1], L[i][1], t)]; };
    const S = new Set(); for (let s = 0; s < all; s += 0.05 / fine) S.add(s); S.add(all);
    for (const c of cuts) for (let i = 1; i < L.length; i++) if (L[i][1] > 0.4 && (L[i - 1][0] - c) * (L[i][0] - c) <= 0 && L[i][0] !== L[i - 1][0]) { S.add(len[i]); break; }
    const ss = [...S].sort((a, b) => a - b).filter((s, i, A) => !i || s - A[i - 1] > 0.004);
    for (const s of ss) { const p = at(s), a = at(Math.max(0, s - 0.01)), b = at(Math.min(all, s + 0.01)), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; O.push({ p, n: [-(b[1] - a[1]) / l, (b[0] - a[0]) / l] }); }
    O[0].n = [-1, 0], O[O.length - 1].n = [1, 0], O[0].p[1] = O[O.length - 1].p[1] = 0;
  }
  const F = smooth(front), B = smooth(back), x0 = Math.min(...F.map((p) => p[0])), x1 = Math.max(...B.map((p) => p[0])), fi = table(F, 1, 0), bi = table(B, 1, 0), si = table(smooth(side, 0.01)), up = table(smooth(top));
  const f1 = F[F.length - 1], b1 = B[B.length - 1], T = (x) => (x <= f1[0] ? f1[1] : x >= b1[0] ? b1[1] : up(x)), bent = (x, z) => T(bow ? x + (x < bow[0] ? -bow[1] : x > bow[0] ? bow[1] : 0) * z * z * Math.min(1, Math.abs(x - bow[0]) / 0.5) : x);
  const NV = Math.round((bow ? 9 : 16) * fine), NE = 5, NT = Math.round((bow ? 11 : 8) * fine), rows = [], edge = round;
  for (const { p, n } of O) {
    const f = Math.max(0, -n[0]), b = Math.max(0, n[0]), k = n[1] ** 2, bottom = low(p[0], n), round = Math.min(lerp(0.012, edge, k), Math.max(0.004, (T(p[0]) - bottom) * 0.45)), inset = (y) => (fi(y) - x0) * f * f + (x1 - bi(y)) * b * b + si(y) * k;
    const put = (y) => { const d = inset(y); return [p[0] - n[0] * d, Math.max(0, p[1] - n[1] * d)]; };
    // where the wall meets the top: they depend on each other
    let y = T(p[0]);
    for (let i = 0; i < 12; i++) { const q = put(y - round); y = lerp(y, Math.max(bottom + 0.012, bent(q[0], q[1]) - crown(q[0]) * Math.min(1, q[1] ** 2 / 0.5)), 0.7); }
    const y0 = Math.min(bottom, y - round - 0.004), row = [];
    for (let i = 0; i <= NV; i++) { const h = lerp(y0, y - round, i / NV), q = put(h); row.push([q[0], h, q[1]]); }
    const e = put(y - round), mid = [clamp(e[0], f1[0] + 0.02, b1[0] - 0.02), 0], l = Math.hypot(mid[0] - e[0], mid[1] - e[1]) || 1e-6, dir = [(mid[0] - e[0]) / l, (mid[1] - e[1]) / l], r = Math.min(round, l);
    const sheet = (x, z) => bent(x, z) - crown(x) * Math.min(1, z * z / 0.5);
    for (let i = 1; i <= NE; i++) { const a = (i / NE) * Math.PI / 2, d = r * (1 - Math.cos(a)), x = e[0] + dir[0] * d, z = e[1] + dir[1] * d; row.push([x, lerp(y - round + round * Math.sin(a), sheet(x, z), i / NE), z]); }
    for (let i = 1; i <= NT; i++) { const d = lerp(r, l, i / NT), x = e[0] + dir[0] * d, z = e[1] + dir[1] * d; row.push([x, sheet(x, z), z]); }
    rows.push(row);
  }
  return rows;
}
/** Both halves of a hull in one mesh. */
function mesh(rows) {
  const C = rows[0].length, R = rows.length, p = [], idx = [];
  for (const s of [1, -1]) {
    const base = p.length / 3;
    for (const row of rows) for (const [x, y, z] of row) p.push(x, y, z * s);
    for (let r = 0; r < R - 1; r++) for (let c = 0; c < C - 1; c++) {
      const a = base + r * C + c, b = a + 1, d = a + C, e = d + 1;
      s > 0 ? idx.push(a, d, b, b, d, e) : idx.push(a, b, d, b, e, d);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  // the seam along the middle
  const n = g.attributes.normal, half = R * C;
  for (let i = 0; i < half; i++) if (Math.abs(p[i * 3 + 2]) < 1e-4) { const x = n.getX(i) + n.getX(i + half), y = n.getY(i) + n.getY(i + half), l = Math.hypot(x, y) || 1; n.setXYZ(i, x / l, y / l, 0), n.setXYZ(i + half, x / l, y / l, 0); }
  return g;
}

/** What one sees of the hulls from one side: how far out it is, and which way it faces, in a grid. axis: u, v of the view, and the depth. */
export class View {
  constructor(geos, [u, v, d, sign], step = 0.006) {
    Object.assign(this, { step, u, v, d, sign, u0: -1.2, v0: -0.1, W: Math.ceil((u ? 2.4 : 6.6) / step), H: Math.ceil(2.4 / step) });
    if (!u) this.u0 = -0.2;
    const A = (this.A = new Float32Array(this.W * this.H * 4).fill(NaN)), { W, H } = this;
    for (const g of geos) {
      const P = g.attributes.position.array, N = g.attributes.normal.array, I = g.index.array;
      for (let t = 0; t < I.length; t += 3) {
        const q = [I[t] * 3, I[t + 1] * 3, I[t + 2] * 3], X = q.map((i) => (P[i + u] - this.u0) / step), Y = q.map((i) => (P[i + v] - this.v0) / step);
        const area = (X[1] - X[0]) * (Y[2] - Y[0]) - (X[2] - X[0]) * (Y[1] - Y[0]);
        if (Math.abs(area) < 1e-9) continue;
        for (let y = Math.max(0, Math.ceil(Math.min(...Y))); y <= Math.min(H - 1, Math.max(...Y)); y++) for (let x = Math.max(0, Math.ceil(Math.min(...X))); x <= Math.min(W - 1, Math.max(...X)); x++) {
          const b = ((x - X[0]) * (Y[2] - Y[0]) - (X[2] - X[0]) * (y - Y[0])) / area, c = ((X[1] - X[0]) * (y - Y[0]) - (x - X[0]) * (Y[1] - Y[0])) / area, a = 1 - b - c;
          if (a < -1e-3 || b < -1e-3 || c < -1e-3) continue;
          const w = [a, b, c], z = sign * w.reduce((s, k, i) => s + k * P[q[i] + d], 0), o = (y * W + x) * 4;
          if (A[o] >= z) continue;
          A[o] = z;
          for (let k = 0; k < 3; k++) A[o + 1 + k] = w.reduce((s, m, i) => s + m * N[q[i] + k], 0);
        }
      }
    }
  }
  /** Place and direction of the surface at u, v; where there is none, those of the nearest there is. */
  at(U, V, lift) {
    const x = clamp((U - this.u0) / this.step, 0, this.W - 2), y = clamp((V - this.v0) / this.step, 0, this.H - 2), i = Math.floor(x), j = Math.floor(y), s = [0, 0, 0, 0];
    let sum = 0;
    const take = (a, b, w) => { const o = (b * this.W + a) * 4; if (a < 0 || b < 0 || a >= this.W || b >= this.H || Number.isNaN(this.A[o])) return; sum += w; for (let k = 0; k < 4; k++) s[k] += this.A[o + k] * w; };
    for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) take(i + a, j + b, (a ? x - i : 1 - x + i) * (b ? y - j : 1 - y + j) + 1e-6);
    for (let r = 1; !sum && r < (lift ? 2 : 40); r++) for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (Math.max(Math.abs(a), Math.abs(b)) === r) take(i + a, j + b, 1 / (a * a + b * b));
    if (!sum) return null;
    const p = [0, 0, 0], n = [s[1], s[2], s[3]], l = Math.hypot(...n) || 1;
    p[this.u] = U, p[this.v] = V, p[this.d] = (this.sign * s[0]) / sum;
    return { p: p.map((q, k) => q + (n[k] / l) * lift), n: n.map((q) => q / l) };
  }
}

/** Rounds the corners of a flat shape. A point with a third number has its own radius. */
export function rounded(P, r) {
  const out = [], N = P.length;
  P.forEach((q, i) => {
    const a = P[(i + N - 1) % N], b = P[(i + 1) % N], R = q[2] ?? r, u = [a[0] - q[0], a[1] - q[1]], v = [b[0] - q[0], b[1] - q[1]], lu = Math.hypot(...u), lv = Math.hypot(...v);
    const d = Math.min(R, lu * 0.48, lv * 0.48);
    if (d < 0.002) return out.push([q[0], q[1]]);
    const A = [q[0] + (u[0] / lu) * d, q[1] + (u[1] / lu) * d], B = [q[0] + (v[0] / lv) * d, q[1] + (v[1] / lv) * d];
    for (let k = 0; k <= 5; k++) { const t = k / 5, w = 1 - t; out.push([w * w * A[0] + 2 * w * t * q[0] + t * t * B[0], w * w * A[1] + 2 * w * t * q[1] + t * t * B[1]]); }
  });
  return out;
}
const within = ([x, y], P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > y !== P[j][1] > y && x < ((P[j][0] - P[i][0]) * (y - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
const clip = (P, k, v, s) => { const out = []; P.forEach((a, i) => { const b = P[(i + 1) % P.length], p = s * (a[k] - v), q = s * (b[k] - v); if (p >= 0) out.push(a); if (p * q < 0) { const t = p / (p - q); out.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t)]); } }); return out; };
/** A flat shape cut into squares, so that it can follow a curved surface. */
export function pieces(P, cell) {
  const U = P.map((p) => p[0]), V = P.map((p) => p[1]), out = [];
  for (let u = Math.floor(Math.min(...U) / cell) * cell; u < Math.max(...U); u += cell) {
    const strip = clip(clip(P, 0, u, 1), 0, u + cell, -1);
    if (strip.length > 2) for (let v = Math.floor(Math.min(...V) / cell) * cell; v < Math.max(...V); v += cell) {
      const q = clip(clip(strip, 1, v, 1), 1, v + cell, -1);
      if (q.length > 2) for (const t of THREE.ShapeUtils.triangulateShape(q.map(([a, b]) => new THREE.Vector2(a, b)), [])) out.push(t.map((i) => q[i]));
    }
  }
  return out;
}
/** A line of some width as a flat shape. */
export const line = (P, w, step = 0.03) => { const L = smooth(P, step), A = [], B = []; L.forEach((p, i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [(-(b[1] - a[1]) / l) * w / 2, ((b[0] - a[0]) / l) * w / 2]; A.push([p[0] + n[0], p[1] + n[1]]), B.push([p[0] - n[0], p[1] - n[1]]); }); return [...A, ...B.reverse()]; };
export const disc = (x, y, r, ry = r, n = 28) => Array.from({ length: n }, (_, i) => [x + Math.cos((i / n) * 2 * Math.PI) * r, y + Math.sin((i / n) * 2 * Math.PI) * ry]);
export const box = (x, y, w, h) => [[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]];

const PAINT = (o) => new THREE.MeshPhysicalMaterial({ clearcoat: 1, clearcoatRoughness: 0.03, roughness: 0.4, metalness: 0.15, envMapIntensity: 1.25, ...o });
// silver and grey are nearly always metallic: as plain colours they pass for white
const metallic = (color) => { const { s, l } = new THREE.Color(color).getHSL({}, THREE.SRGBColorSpace); return s < 0.22 && l > 0.25 && l < 0.86 ? { metalness: 0.55, roughness: 0.36, envMapIntensity: 1 } : {}; };
export const materials = (color) => ({
  body: PAINT({ color, side: THREE.DoubleSide, ...metallic(color) }),
  glass: new THREE.MeshPhysicalMaterial({ color: 0x28323a, roughness: 0.05, metalness: 0.4, envMapIntensity: 0.55 }),
  black: new THREE.MeshStandardMaterial({ color: 0x17181a, roughness: 0.75 }),
  gloss: new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, color: 0x060607, roughness: 0.3, envMapIntensity: 0.6 }),
  gap: new THREE.MeshBasicMaterial({ color: 0x08090a }),
  chrome: new THREE.MeshStandardMaterial({ color: 0xd4d8dc, metalness: 1, roughness: 0.16 }),
  silver: new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, color: 0xa9adb2, metalness: 0.75, roughness: 0.34 }),
  bowl: new THREE.MeshPhysicalMaterial({ color: 0x8d949b, metalness: 0.7, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.02 }),
  smoke: new THREE.MeshPhysicalMaterial({ color: 0x14171a, metalness: 0.4, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.02 }),
  lens: new THREE.MeshPhysicalMaterial({ color: 0xb9c1c8, metalness: 0.55, roughness: 0.12, clearcoat: 1, emissive: 0x15181a }),
  day: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xdfe9f2, emissiveIntensity: 0.9 }),
  red: new THREE.MeshPhysicalMaterial({ color: 0x9c0b10, roughness: 0.16, clearcoat: 1, emissive: 0x2a0002 }),
  deep: new THREE.MeshPhysicalMaterial({ color: 0x4a0408, roughness: 0.18, clearcoat: 1 }),
  clear: new THREE.MeshPhysicalMaterial({ color: 0xa6acb1, roughness: 0.14, clearcoat: 1, metalness: 0.5 }),
  amber: new THREE.MeshPhysicalMaterial({ color: 0xd86a08, roughness: 0.15, clearcoat: 1, emissive: 0x331400 }),
  plate: new THREE.MeshStandardMaterial({ color: 0xeeeeea, roughness: 0.5 }),
  tyre: new THREE.MeshStandardMaterial({ color: 0x141415, roughness: 0.92 }),
  well: new THREE.MeshBasicMaterial({ color: 0x050505, side: THREE.DoubleSide }),
});

function wheels(car, add) {
  const { R, rim, wide = 0.2, spokes: { n = 5, twin = 0, w = 0.05, cover = false, dark = false, twist = 0, fork = 0, spread = 0.2 } = {} } = car.wheel;
  for (const [x, track] of [[car.axle[0], car.track[0]], [car.axle[1], car.track[1]]]) for (const s of [1, -1]) {
    const put = (g, m) => (g.rotateX((s * Math.PI) / 2), g.translate(x, R, (s * track) / 2), (g.userData.hub = [x, R, (s * track) / 2]), add(g, m)), h = wide / 2;
    const lathe = (P, m, seg = 40) => put(new THREE.LatheGeometry(P.map(([r, y]) => new THREE.Vector2(r, y)), seg), m);
    lathe([[rim * 0.97, -h], [R - 0.03, -h], [R, -h + 0.03], [R, h - 0.03], [R - 0.018, h - 0.006], [R - 0.045, h], [rim + 0.012, h - 0.004], [rim, h - 0.016]], 'tyre');
    lathe([[rim, h - 0.014], [rim - 0.012, h - 0.012], [rim - 0.02, h - 0.03], [rim - 0.03, -h * 0.4]], dark ? 'gloss' : 'silver');
    lathe([[0.0001, h - 0.09], [rim - 0.02, h - 0.09]], 'gap', 24);
    lathe([[0.0001, h - 0.02], [0.05, h - 0.022], [0.062, h - 0.045]], 'silver', 20);
    // a spoke: a bar that may lean (twist), widen (w: [at the hub, at the rim]) and split in two (fork: where, spread: how far apart, in radians)
    const [w0, w1] = Array.isArray(w) ? w : [w * 1.15, w * 0.85], r0 = 0.045, r1 = rim - 0.008;
    const bar = (off, from, scale, up, m) => {
      const P = [], S = 7, at = (i) => { const t = lerp(from, 1, i / S), r = lerp(r0, r1, t); return { r, a: off(t), h: (lerp(w0, w1, t) * scale) / 2, y: h - 0.024 + 0.012 * Math.sin(t * 3) + up }; };
      const pt = ({ r, a, h: b, y }, side, down) => { const c = Math.cos(a), q = Math.sin(a); return [r * c - side * b * q, y - down, r * q + side * b * c]; };
      const quad = (A, B, C, D) => P.push(...A, ...B, ...C, ...B, ...D, ...C);
      for (let i = 0; i < S; i++) { const p = at(i), q = at(i + 1), d = 0.026; quad(pt(p, -1, 0), pt(p, 1, 0), pt(q, -1, 0), pt(q, 1, 0)), up || cover || (quad(pt(p, 1, 0), pt(p, 1, d), pt(q, 1, 0), pt(q, 1, d)), quad(pt(p, -1, d), pt(p, -1, 0), pt(q, -1, d), pt(q, -1, 0))); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)), g.computeVertexNormals(), put(g, m);
    };
    for (let k = 0; k < n; k++) for (const o of twin ? [-twin, twin] : [0]) {
      const a = (k / n) * Math.PI * 2 + Math.PI / 2, mid = (t) => a + o * (0.3 + 0.7 * t) + twist * s * t * t;
      const arms = fork ? [[mid, 0, 1], [(t) => mid(t) + spread * ((t - fork) / (1 - fork)), fork, 0.75], [(t) => mid(t) - spread * ((t - fork) / (1 - fork)), fork, 0.75]] : [[mid, 0, 1]];
      arms.forEach(([f, from, scale], i) => { if (fork && !i) return; bar(f, from, scale, 0, dark ? 'gloss' : 'silver'), dark && bar(f, from, scale * dark, 0.002, 'silver'); });
      if (fork) stem(mid);
      function stem(f) { const S = 4, P = [] ; for (const [q, u] of dark ? [[1, 0], [dark, 0.002]] : [[1, 0]]) { P.length = 0; for (let i = 0; i < S; i++) { const e = [i, i + 1].map((j) => { const t = (fork * 1.08 * j) / S, r = lerp(r0, r1, t), b = (lerp(w0, w1, t) * q) / 2, A = f(t), c = Math.cos(A), z = Math.sin(A), y = h - 0.024 + 0.012 * Math.sin(t * 3) + u; return [[r * c + b * z, y, r * z - b * c], [r * c - b * z, y, r * z + b * c]]; }); P.push(...e[0][0], ...e[0][1], ...e[1][0], ...e[0][1], ...e[1][1], ...e[1][0]); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([...P], 3)), g.computeVertexNormals(), put(g, u ? 'silver' : dark ? 'gloss' : 'silver'); } }
    }
    const nuts = car.wheel.bolts ?? 5;
    if (!cover) for (let k = 0; k < nuts; k++) { const a = ((k + 0.5) / nuts) * Math.PI * 2 + Math.PI / 2; put(new THREE.CylinderGeometry(0.0085, 0.0085, 0.012, 8).translate(Math.cos(a) * 0.052, h - 0.02, Math.sin(a) * 0.052), 'gap'); }
  }
}

/** Throws flat shapes onto what is seen in the view they are drawn in. */
export function throwMarks(marks, views, add, { sill = () => -1, bare = false } = {}) {
  const laid = [];
  marks.forEach((m, order) => {
    const V = views[m.view], P = [], N = [], shape = rounded(m.line ? line(m.line, m.wide ?? 0.005) : m.at, m.line ? 0 : m.r ?? 0.02);
    // a shape lies on those drawn before it, so it must clear them wherever they overlap
    const probe = [...shape, ...pieces(shape, 0.06).map((t) => [0, 1].map((k) => (t[0][k] + t[1][k] + t[2][k]) / 3))];
    const level = m.of === 'gap' && m.line ? 1 : laid.reduce((l, o) => (o.view === m.view && o.level >= l && (probe.some((p) => within(p, o.shape)) || o.shape.some((p) => within(p, shape))) ? o.level + 1 : l), 0);
    laid.push({ view: m.view, shape, level });
    const lift = (m.lift ?? 0.0028) + level * 0.0016 + order * 0.00001, axis = V.d, see = (q) => V.sign * q.n[axis], put = ([u, y]) => { const v = m.view === 'side' ? Math.max(y, sill(u) + 0.004) : y, q = V.at(u, v, lift); return q && { u, v, ...q }; };
    if (bare) return void Object.assign(laid[laid.length - 1], { lift, least: m.view === 'side' ? 0.22 : 0.16, one: m.one, of: m.of, wide: m.wide ?? 0.005, line: m.line });
    const tris = [], far = (a, b) => Math.hypot(a.p[0] - b.p[0], a.p[1] - b.p[1], a.p[2] - b.p[2]);
    // only what is seen from this side; at the border the pieces get small, so that it comes out clean
    const least = m.view === 'side' ? 0.22 : 0.16, seen = (q) => q.p && see(q) > least;
    const half2 = (x, y) => { const u = (x.u + y.u) / 2, v = (x.v + y.v) / 2; return put([u, v]) ?? { u, v }; };
    const cut = (a, b, c, depth) => {
      const k = seen(a) + seen(b) + seen(c), uv = (x, y) => Math.hypot(x.u - y.u, x.v - y.v);
      if (!k && depth > 2) return;
      const whole = a.p && b.p && c.p, D = whole ? far : uv, E = [D(a, b), D(b, c), D(c, a)], e = E.indexOf(Math.max(...E)), [i, j] = [[a, b], [b, c], [c, a]][e];
      const bend = whole ? Math.acos(clamp(i.n[0] * j.n[0] + i.n[1] * j.n[1] + i.n[2] * j.n[2], -1, 1)) : 0;
      if (k < 3 ? depth < 11 && E[e] > 0.006 : depth < 8 && E[e] > 0.008 && (E[e] > (m.cell ?? 0.09) || E[e] * bend > 0.0035)) { const [x, y, z] = [[a, b, c], [b, c, a], [c, a, b]][e], h = half2(x, y); return cut(x, h, z, depth + 1), cut(h, y, z, depth + 1); }
      if (k === 3 && E[e] < 0.12 && Math.abs((b.u - a.u) * (c.v - a.v) - (c.u - a.u) * (b.v - a.v)) > 1e-8) tris.push([a, b, c]);
    };
    for (const t of pieces(shape, 0.09)) cut(...t.map((q) => put(q) ?? { u: q[0], v: q[1] }), 0);
    for (const mirror of m.one ? [m.one < 0 ? -1 : 1] : [1, -1]) for (const q of tris) {
      const [a, b, c] = q.map(({ p, n }) => [[p[0], p[1], p[2] * mirror], [n[0], n[1], n[2] * mirror]]);
      const e = [0, 1, 2].map((k) => b[0][k] - a[0][k]), f = [0, 1, 2].map((k) => c[0][k] - a[0][k]), x = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
      for (const v of x[0] * a[1][0] + x[1] * a[1][1] + x[2] * a[1][2] > 0 ? [a, b, c] : [a, c, b]) P.push(...v[0]), N.push(...v[1]);
    }
    if (!P.length) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)), g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
    add(g, m.of);
  });
  return laid;
}

/** The whole car: a group that stands on the ground, nose towards -x of the drawing, its middle at 0.
    bare: not put together, but what it consists of, for tools/cars.mjs. */
export function build(car, color = car.color, bare = false) {
  const M = materials(color), lots = {}, add = (g, m) => { const one = g.index ? g.toNonIndexed() : g; one.userData.hub = g.userData.hub, (lots[m] ??= []).push(one); };
  const L = car.length, R = car.wheel.R, arch = car.arch ?? R + 0.045, half = car.width / 2;
  const sill = table(smooth(car.sill));
  const low = (x, n) => { let y = sill(x); for (const a of car.axle) { const u = Math.abs(x - a); if (u < arch) y = Math.max(y, R + Math.sqrt(arch * arch - u * u)); } return n[1] > 0.5 ? y : sill(x); };
  const cuts = car.axle.flatMap((a) => Array.from({ length: 19 }, (_, i) => a - Math.cos((i / 18) * Math.PI) * arch));
  const body = mesh(hull({ plan: car.plan, front: car.nose, back: car.tail, top: car.deck, side: car.flank, low, round: car.edge ?? 0.05, crown: () => car.crown ?? 0.035, cuts, fine: 1.5 }));
  // photographs show the edge of the roof, and its middle, which is higher and further away, seems lower than it is: what is missing from the height goes to the middle
  const lack = clamp(car.height - (car.rails ? 0.035 : 0) - Math.max(...car.roof.map((p) => p[1])), 0, 0.05), over = car.rear[car.rear.length - 1][0], arched = (x) => lack * sm(car.screen[0][0] + 0.35, car.roof[1][0], x) * (1 - sm(over - 0.5, over + 0.15, x));
  const cabin = mesh(hull({ plan: car.cabinPlan, front: [[car.screen[0][0], car.screen[0][1] - 0.1], car.screen[0]], back: [[car.rear[0][0], car.rear[0][1] - 0.1], car.rear[0]], top: [...car.screen, ...car.roof.slice(1), ...[...car.rear].reverse().slice(1)].map(([x, y, ...more]) => [x, y + arched(x), ...more]), bow: [car.roof[1][0], 0.13], side: car.tumble, low: (x) => lerp(car.screen[0][1], car.rear[0][1], clamp((x - car.screen[0][0]) / (car.rear[0][0] - car.screen[0][0]), 0, 1)) - 0.1, round: car.roofEdge ?? 0.09, crown: (x) => (car.roofCrown ?? 0.045) + arched(x), fine: 1.4 }));
  bare || (add(body, 'body'), add(cabin, 'body'));
  const views = { side: new View([body, cabin], [0, 1, 2, 1]), front: new View([body, cabin], [2, 1, 0, -1]), rear: new View([body, cabin], [2, 1, 0, 1]), top: new View([body, cabin], [0, 2, 1, 1]) };
  const laid = throwMarks(car.marks, views, add, { sill, bare });
  for (const { view = 'side', at, wide = 0.05, deep = 0.35, one = view !== 'side' && view !== 'top' } of bare ? [] : car.creases ?? []) {
    const C = smooth(at, 0.03), V = views[view], P = [], N = [];
    const row = C.map(([u, v], i) => {
      const a = C[Math.max(0, i - 1)], b = C[Math.min(C.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, m = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l], end = Math.min(1, Math.min(i, C.length - 1 - i) / 5) * deep;
      return [-1, -0.5, -1e-3, 1e-3, 0.5, 1].map((k) => { const q = V.at(u + (m[0] * k * wide) / 2, v + (m[1] * k * wide) / 2, 0.0014); if (!q) return; const t = Math.sign(k) * (1 - Math.abs(k)) * end, n = [...q.n]; n[V.u] += m[0] * t, n[V.v] += m[1] * t; const L2 = Math.hypot(...n); return { p: q.p, n: n.map((x) => x / L2) }; });
    });
    for (const s of one ? [1] : [1, -1]) for (let i = 0; i < row.length - 1; i++) for (const k of [0, 1, 3, 4]) { const q = [row[i][k], row[i + 1][k], row[i][k + 1], row[i + 1][k + 1]]; if (q.every(Boolean)) for (const j of s > 0 ? [0, 1, 2, 1, 3, 2] : [0, 2, 1, 1, 2, 3]) P.push(q[j].p[0], q[j].p[1], q[j].p[2] * s), N.push(q[j].n[0], q[j].n[1], q[j].n[2] * s); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)), g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)), add(g, 'crease');
  }
  // wheel arches: a lip or a band of plastic, and the dark behind
  for (const a of car.axle) for (const s of [1, -1]) {
    const w = car.cladding ? car.cladding : 0.012, ring = [];
    const [from, to] = [1, -1].map((e) => Math.asin(clamp((sill(a + e * arch) + 0.012 - R) / arch, -1, 1)));
    for (let i = 0; i <= 28; i++) { const t = lerp(from, Math.PI - to, i / 28), c = Math.cos(t), y = Math.sin(t); ring.push([[a + c * arch, R + y * arch], [a + c * (arch + w), R + y * (arch + w)]]); }
    const P = [];
    for (let i = 0; i < 28; i++) {
      const Q = [ring[i][0], ring[i][1], ring[i + 1][0], ring[i + 1][1]].map(([x, y]) => views.side.at(x, y, car.cladding ? 0.012 : 0.004)).map((q) => q && [q.p[0], q.p[1], q.p[2]]);
      if (Q.some((q) => !q)) continue;
      const inner = [Q[0], Q[2]].map(([x, y, z]) => [x, y, z - 0.026]), quad = (a, b, c, d) => { for (const v of [a, b, c, b, d, c]) P.push(v[0], v[1], v[2] * s); };
      quad(Q[0], Q[1], Q[2], Q[3]), quad(inner[0], Q[0], inner[1], Q[2]);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)), g.computeVertexNormals();
    add(g, car.cladding ? 'plastic' : 'body');
    const W = [], z = Math.min(...ring.slice(4, -4).map(([[x, y]]) => views.side.at(x, y, 0).p[2])) - 0.03;
    for (let i = 0; i < 28; i++) {
      const [p, q] = [ring[i][0], ring[i + 1][0]], z1 = half - 0.42, k = (v, zz) => W.push(v[0], v[1], zz * s);
      k(p, z), k(q, z), k(p, z1), k(q, z), k(q, z1), k(p, z1), W.push(a, R, z1 * s), k(p, z1), k(q, z1);
    }
    const well = new THREE.BufferGeometry();
    well.setAttribute('position', new THREE.Float32BufferAttribute(W, 3)), well.computeVertexNormals(), add(well, 'well');
  }
  add(new THREE.BoxGeometry(L - 1, 0.24, half * 1.2).translate(L / 2, 0.42, 0), 'well');
  if (car.cladding && car.skirt !== false) { const a = car.axle[0] + arch + 0.03, b = car.axle[1] - arch - 0.03; add(new THREE.BoxGeometry(b - a, 0.075, half * 2 - 0.03).translate((a + b) / 2, sill((a + b) / 2) - 0.005, 0), 'black'); }
  M.crease = PAINT({ ...metallic(color), color });
  if (car.aerial) { const [x, y, l = 0.2, lean = 0.6, z = 0] = car.aerial; add(new THREE.CylinderGeometry(0.003, 0.005, l, 6).translate(0, l / 2, 0).rotateZ(-lean).translate(x, y, z), 'black'); }
  if (car.fin) { const [x, y] = car.fin, f = new THREE.ConeGeometry(0.055, 0.062, 12).translate(0, 0.031, 0), p = f.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) * 1.6 + p.getY(i) * 1.1, p.getY(i), p.getZ(i) * 0.42); f.computeVertexNormals(), add(f.translate(x, y - 0.006, 0), 'body'); }
  if (car.star) { // the one that stands on the bonnet
    const [x, y] = car.star, q = 0.036, c = y + q + 0.014, bar = (a) => new THREE.CylinderGeometry(0.0008, 0.0042, q, 6).translate(0, q / 2, 0).rotateX(a).translate(x, c, 0);
    add(new THREE.TorusGeometry(q, 0.0026, 8, 32).rotateY(Math.PI / 2).translate(x, c, 0), 'chrome'), [0, 2.0944, -2.0944].forEach((a) => add(bar(a), 'chrome')), add(new THREE.CylinderGeometry(0.004, 0.011, 0.022, 10).translate(x, y + 0.004, 0), 'chrome');
  }
  M.plastic = new THREE.MeshStandardMaterial({ color: 0x1b1c1e, roughness: 0.8, side: THREE.DoubleSide });
  wheels(car, add);
  // mirrors and handles
  {
    const { x, y, w = 0.19, h = 0.13, d = 0.1, out = 0.1, foot = 'door', cap = 'body' } = car.mirror, base = views.side.at(x, y - h * 0.3, 0).p[2];
    for (const s of [1, -1]) {
      const e = new THREE.SphereGeometry(0.5, 24, 16), p = e.attributes.position;
      for (let i = 0; i < p.count; i++) { const f = (v) => Math.sign(v) * Math.abs(2 * v) ** 0.62 * 0.5; p.setXYZ(i, Math.min(f(p.getX(i)) * d, d * 0.3) , f(p.getY(i)) * h * (1 - 0.18 * (p.getZ(i) * s + 0.5)), f(p.getZ(i)) * w); }
      e.computeVertexNormals(), add(e.translate(x, y, s * (base + out + w / 2 - 0.04)), cap);
      add(new THREE.PlaneGeometry(w * 0.86, h * 0.74).rotateY(Math.PI / 2).translate(x + d * 0.3 + 0.002, y, s * (base + out + w / 2 - 0.04)), 'glass');
      add(new THREE.BoxGeometry(0.05, 0.035, out + 0.06).translate(x - 0.005, y - h * 0.42, s * (base + out / 2)), foot === 'door' ? 'black' : cap);
      if (car.mirror.blink) add(new THREE.BoxGeometry(0.012, 0.014, w * 0.6).translate(x - d * 0.47, y + 0.005, s * (base + out + w / 2 - 0.01)), 'amber');
    }
    for (const [hx, hy] of car.handles) {
      const at = views.side.at(hx, hy, 0).p;
      for (const s of [1, -1]) { const c = new THREE.CatmullRomCurve3([[-0.1, 0], [-0.075, 0.034], [0.06, 0.036], [0.095, 0]].map(([a, o]) => new THREE.Vector3(hx + a, hy, s * (at[2] + o)))); const t = new THREE.TubeGeometry(c, 14, 0.011, 8); t.scale(1, 1, 1), add(t, car.handleOf ?? 'body'); }
    }
  }
  if (car.spoiler) {
    const { from, to, y, drop, w, thick, of = 'body' } = car.spoiler, P = [], at = (u, z, k) => { const e = Math.abs(z) / w; return [lerp(from, to - 0.05 * e ** 3, u), y + 0.012 * (1 - e * e) - 0.05 * e ** 4 - drop * u - (k ? thick * (1 - 0.55 * u) : 0), z]; };
    for (let i = 0; i < 4; i++) for (let j = 0; j < 20; j++) for (const k of [0, 1]) { const q = [[i, j], [i + 1, j], [i, j + 1], [i + 1, j + 1]].map(([a, b]) => at(a / 4, (b / 10 - 1) * w, k)); for (const n of k ? [0, 1, 2, 1, 3, 2] : [0, 2, 1, 1, 2, 3]) P.push(...q[n]); }
    for (let j = 0; j < 20; j++) { const q = [at(1, (j / 10 - 1) * w, 0), at(1, ((j + 1) / 10 - 1) * w, 0), at(1, (j / 10 - 1) * w, 1), at(1, ((j + 1) / 10 - 1) * w, 1)]; for (const n of [0, 1, 2, 1, 3, 2]) P.push(...q[n]); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)), g.computeVertexNormals(), add(g, of);
  }
  if (car.rails) for (const s of [1, -1]) add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(car.rails.map(([x, y, z]) => new THREE.Vector3(x, y, z * s))), 40, car.railWide ?? 0.016, 8), car.railOf ?? 'black');
  if (bare) return { M, body, cabin, views, laid, lots, sill };
  const all = new THREE.Group();
  let count = 0;
  for (const [m, list] of Object.entries(lots)) {
    const n = list.reduce((s, g) => s + g.attributes.position.count, 0), P = new Float32Array(n * 3), N = new Float32Array(n * 3);
    let o = 0;
    for (const g of list) P.set(g.attributes.position.array, o), N.set(g.attributes.normal.array, o), (o += g.attributes.position.count * 3);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)), g.setAttribute('normal', new THREE.BufferAttribute(N, 3));
    const k = new THREE.Mesh(g, M[m]);
    k.name = m, k.castShadow = k.receiveShadow = m !== 'well', k.position.x = -L / 2, all.add(k), (count += n / 3);
  }
  // what is written on it: a picture laid on the surface
  const sticker = (view, u, v, w, h, paint, px = 512) => {
    const at = views[view].at(u, v, 0.006);
    if (!at) return;
    const c = document.createElement('canvas'); c.width = px, c.height = Math.round((px * h) / w), paint(c.getContext('2d'), c.width, c.height);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace, t.anisotropy = 8;
    const g = new THREE.PlaneGeometry(w, h, 12, 4), p = g.attributes.position, V = views[view], way = view === 'front' ? -1 : 1, mid = V.at(u, v, 0).n;
    // as wide on the slope as it is meant to be, not as it looks from straight behind
    for (let i = 0; i < p.count; i++) { const q = V.at(u - way * p.getX(i), v + p.getY(i) * Math.max(0.5, Math.hypot(mid[0], mid[2])), 0.0075); if (q) p.setXYZ(i, q.p[0], q.p[1], q.p[2]); }
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: t, transparent: true, side: THREE.DoubleSide, roughness: 0.35, metalness: 0.2, polygonOffset: true, polygonOffsetFactor: -2 }));
    m.position.x = -L / 2, all.add(m);
  };
  for (const [view, u, v, r] of car.badges) sticker(view, u, v, r * 2, r * 2, (x, w) => BADGE(x, w, car.make));
  for (const [view, u, v, text, w] of car.words) sticker(view, view === 'rear' ? -u : u, v, w, w * 0.2, (x, W, H) => { x.fillStyle = new THREE.Color(color).getHSL({}, THREE.SRGBColorSpace).l < 0.5 ? '#eef1f3' : '#4c5257', x.font = `600 ${H * 0.95}px "Helvetica Neue", Arial`, x.textAlign = 'center', x.textBaseline = 'middle', x.fillText(text, W / 2, H / 2, W); });
  car.plates.forEach((y, i) => sticker(i ? 'rear' : 'front', 0, y, 0.5, 0.108, (x, W, H) => PLATE(x, W, H, { ...car, yellow: car.taxi === color })));
  all.userData.triangles = count;
  return all;
}

let marks = {};
/** Paths of the makes' badges, in a square of 24. */
export const badges = (all) => (marks = all);
export function BADGE(x, w, make) {
  x.fillStyle = '#b4babf', x.shadowColor = '#000a', x.shadowBlur = w / 40, x.save(), x.scale(w / 24, w / 24);
  if (make === 'FORD') { x.fillStyle = '#dfe3e6', x.beginPath(), x.ellipse(12, 12, 11.9, 4.9, 0, 0, 7), x.fill(), x.fillStyle = '#12337f', x.beginPath(), x.ellipse(12, 12, 11.3, 4.4, 0, 0, 7), x.fill(), x.fillStyle = '#fff', x.font = 'italic 600 7px "Snell Roundhand", "Brush Script MT", cursive', x.textAlign = 'center', x.textBaseline = 'middle', x.fillText('Ford', 12, 12.2); return x.restore(); }
  if (make === 'FIAT') { x.fillStyle = '#d5d9dc', x.beginPath(), x.arc(12, 12, 11.9, 0, 7), x.fill(), x.fillStyle = '#8f1220', x.beginPath(), x.arc(12, 12, 10.2, 0, 7), x.fill(), x.fillStyle = '#fff', x.font = '700 7.5px "Arial Narrow", Arial', x.textAlign = 'center', x.textBaseline = 'middle', x.fillText('FIAT', 12, 12.4); return x.restore(); }
  const disc = { SKODA: '#1a1d1f', VOLKSWAGEN: '#0d1a2e', FORD: null }[make];
  if (disc) x.fillStyle = disc, x.beginPath(), x.arc(12, 12, 11.9, 0, 7), x.fill(), (x.fillStyle = '#dfe3e6');
  if (make === 'TESLA') { x.beginPath(), x.moveTo(12, 23), x.lineTo(9, 6.2), x.quadraticCurveTo(5, 6.3, 3.4, 7.6), x.quadraticCurveTo(2.2, 6.6, 1.4, 5), x.quadraticCurveTo(12, 0.6, 22.6, 5), x.quadraticCurveTo(21.8, 6.6, 20.6, 7.6), x.quadraticCurveTo(19, 6.3, 15, 6.2), x.closePath(); return x.fill(), x.restore(); }
  if (make === 'MERCEDES') { x.strokeStyle = '#c9ced3', x.lineWidth = 1.3, x.beginPath(), x.arc(12, 12, 11.2, 0, 7), x.stroke(), x.beginPath(); for (let i = 0; i < 6; i++) { const a = (i / 6) * 2 * Math.PI - Math.PI / 2, q = i % 2 ? 1.7 : 11.2; x[i ? 'lineTo' : 'moveTo'](12 + Math.cos(a) * q, 12 + Math.sin(a) * q); } return x.fill(), x.restore(); }
  x.fill(new Path2D(marks[make])), x.restore();
}
export function PLATE(x, W, H, car) {
  x.fillStyle = '#111', x.fillRect(0, 0, W, H), x.fillStyle = car.yellow ? '#f2c21a' : '#f3f3ef', x.fillRect(5, 5, W - 10, H - 10), x.fillStyle = '#14409a', x.fillRect(5, 5, W * 0.085, H - 10);
  x.fillStyle = '#fff', x.font = `700 ${H * 0.24}px Arial`, x.textAlign = 'center', x.fillText('GR', 5 + W * 0.042, H * 0.86);
  x.fillStyle = '#141414', x.font = `700 ${H * 0.82}px "DIN Alternate", "Arial Narrow", Arial`, x.textBaseline = 'middle', x.fillText(car.yellow ? 'TAE-4127' : NUMBER(car.id), W * 0.54, H * 0.54, W * 0.86);
}
const NUMBER = (id) => { let h = 7; for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0; const L = 'ABEZHIKMNOPTYX'; return 'IYZXOB'[h % 6] + L[(h >>> 3) % 14] + L[(h >>> 7) % 14] + '-' + (1000 + ((h >>> 9) % 8999)); };
