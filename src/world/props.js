// Shared small geometry: trees, street lamps, traffic lights.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

function rng(seed) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}

/** Foliage from leaf cards whose normals point away from the crown centre. dots: fruit as it looks from afar, each a small square on the outside. fine: near ones are round. */
function crown(blobs, cards, size, seed, fruit = 0, ripe = [0.95, 0.27, 0.012], thick = 0.054, dots = 0, fine = true) {
  const r = rng(seed);
  const p = [], n = [], uv = [], col = [], idx = [];
  const total = blobs.reduce((s, b) => s + b[3] * b[3], 0);
  const v = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), q = new THREE.Quaternion();
  let lo = 1e9, hi = -1e9;
  for (const [, y, , rad, squash = 1] of blobs) (lo = Math.min(lo, y - rad * squash)), (hi = Math.max(hi, y + rad * squash));
  for (const [cx, cy, cz, rad, squash = 1] of blobs) {
    const count = Math.round((cards * rad * rad) / total);
    for (let i = 0; i < count; i++) {
      const u = r() * 2 - 1, t = r() * 6.283, s = Math.sqrt(1 - u * u);
      v.set(s * Math.cos(t), u, s * Math.sin(t));
      // an uneven outline: some sprays reach further out than others
      const reach = 0.86 + 0.2 * Math.sin(t * 3 + cx) * Math.cos(u * 4 + seed) + 0.08 * r();
      const d = rad * (0.5 + 0.42 * Math.sqrt(r())) * reach;
      const c = [cx + v.x * d, cy + v.y * d * squash, cz + v.z * d];
      q.setFromEuler(new THREE.Euler(r() * 6.28, r() * 6.28, r() * 6.28));
      a.set(1, 0, 0).applyQuaternion(q);
      b.set(0, 1, 0).applyQuaternion(q);
      const h = size * (0.75 + 0.5 * r());
      const k = p.length / 3;
      for (const [i1, j1] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        const x = c[0] + (a.x * i1 + b.x * j1) * h, y = c[1] + (a.y * i1 + b.y * j1) * h, z = c[2] + (a.z * i1 + b.z * j1) * h;
        p.push(x, y, z);
        const nx = x - cx, ny = (y - cy) / squash + rad * 0.35, nz = z - cz, l = Math.hypot(nx, ny, nz) || 1;
        n.push(nx / l, ny / l, nz / l);
        const depth = Math.min(1, Math.hypot(x - cx, (y - cy) / squash, z - cz) / rad);
        const g = (0.34 + 0.66 * Math.min(1, Math.max(0, (y - lo) / (hi - lo)))) * (0.3 + 0.7 * depth * depth);
        col.push(g, g, g);
      }
      uv.push(0.09, 0.09, 0.91, 0.09, 0.91, 0.91, 0.09, 0.91);
      idx.push(k, k + 1, k + 2, k, k + 2, k + 3);
    }
    // oranges hang just inside the skin of the crown
    for (let i = 0; i < Math.round((fruit * rad * rad) / total); i++) {
      const u = r() * 1.5 - 0.85, t = r() * 6.283, s = Math.sqrt(Math.max(0, 1 - u * u)), k = p.length / 3, d = rad * (0.8 + 0.13 * r());
      const o = new THREE.IcosahedronGeometry(thick, fine && thick > 0.05 ? 1 : 0), op = o.attributes.position, tone = 0.8 + 0.3 * r();
      for (let j = 0; j < op.count; j++) {
        p.push(cx + s * Math.cos(t) * d + op.getX(j), cy + u * d * squash + op.getY(j), cz + s * Math.sin(t) * d + op.getZ(j));
        n.push(op.getX(j) / thick, op.getY(j) / thick, op.getZ(j) / thick);
        uv.push(0.02, 0.98);
        col.push(...ripe.map((v) => v * tone));
        idx.push(k + j);
      }
    }
    for (let i = 0; i < Math.round((dots * rad * rad) / total); i++) {
      const u = r() * 1.5 - 0.85, t = r() * 6.283, s = Math.sqrt(Math.max(0, 1 - u * u)), k = p.length / 3, d = rad * (1 + 0.18 * r()), tone = 0.8 + 0.3 * r();
      const X = s * Math.cos(t), Z = s * Math.sin(t), ax = -Math.sin(t) * thick, az = Math.cos(t) * thick; // to the side; up is across that and outwards
      for (const [f, g] of [[-1, 0], [0, -1], [1, 0], [0, 1]]) {
        p.push(cx + X * d + ax * f - u * Math.cos(t) * thick * g, cy + u * d * squash + s * thick * g, cz + Z * d + az * f - u * Math.sin(t) * thick * g);
        n.push(X, u, Z);
        uv.push(0.02, 0.98);
        col.push(...ripe.map((v) => v * tone));
      }
      idx.push(k, k + 1, k + 2, k, k + 2, k + 3);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  return g;
}

/** A cypress: one dense dark flame from the ground to the tip, its sprays lying close against it. */
function flame(high, wide, count, hw, hh, seed) {
  const r = rng(seed), p = [], n = [], uv = [], col = [], idx = [];
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count, y = 0.35 + (high - hh - 0.35) * t ** 0.92, girth = wide * Math.min(1, 0.55 + t * 3) * (1 - t ** 2.4) ** 0.8;
    const az = i * 2.39996 + r() * 0.5, c = Math.cos(az), s = Math.sin(az), deep = i % 4 ? 0.62 + 0.34 * r() : 0.25, roll = (r() - 0.5) * 0.7, lean = 0.1 + 0.25 * t;
    const k = p.length / 3, w = hw * (1 - 0.55 * t * t), g = 0.4 + 0.45 * deep;
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const u = a * w * Math.cos(roll) - b * hh * Math.sin(roll), v = a * w * Math.sin(roll) + b * hh * Math.cos(roll), d = girth * deep - v * lean;
      p.push(c * d - s * u, y + v, s * d + c * u);
      const nx = c - s * a * 0.5, nz = s + c * a * 0.5, l = Math.hypot(nx, 0.3, nz), tone = g * (0.72 + 0.14 * b);
      n.push(nx / l, 0.3 / l, nz / l), col.push(tone * 0.8, tone * 0.86, tone * 0.8);
    }
    uv.push(0.09, 0.09, 0.91, 0.09, 0.91, 0.91, 0.09, 0.91);
    idx.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }
  const g = new THREE.BufferGeometry();
  for (const [name, a, k] of [['position', p, 3], ['normal', n, 3], ['uv', uv, 2], ['color', col, 3]]) g.setAttribute(name, new THREE.Float32BufferAttribute(a, k));
  return g.setIndex(idx);
}

/** The head of a date palm: feathers that rise from the top of the trunk and bend over, the oldest hanging down. */
function fronds(top, count, steps, seed) {
  const r = rng(seed), p = [], n = [], uv = [], col = [], idx = [];
  for (let i = 0; i < count; i++) {
    const old = (i + 0.5) / count, az = i * 2.39996, c = Math.cos(az), s = Math.sin(az), len = 2.5 + 0.7 * r(), v0 = 0.1 + 0.5 * r();
    let e = 1.35 - 1.75 * old, x = 0.12, y = top;
    for (let k = 0; k <= steps; k++) {
      const t = k / steps, wide = 0.46 * Math.sin(Math.PI * Math.min(1, 0.16 + t * 0.8)), g = (0.45 + 0.55 * t) * (1 - 0.35 * old);
      // left edge, rib, right edge: the leaflets hang a little to both sides
      for (const [q, side] of [[-1, 0.03], [0, 0.17], [1, 0.31]]) {
        p.push(c * x - s * wide * q, y - Math.abs(q) * wide * 0.42, s * x + c * wide * q);
        const nx = -Math.sin(e) * c * 0.5 - s * q * 0.5, nz = -Math.sin(e) * s * 0.5 + c * q * 0.5, l = Math.hypot(nx, 0.8, nz);
        n.push(nx / l, 0.8 / l, nz / l), uv.push(0.12 + 0.76 * t, v0 + side), col.push(g, g, g);
      }
      if (k < steps) for (const q of [0, 1]) { const a = p.length / 3 - 3 + q; idx.push(a, a + 1, a + 4, a, a + 4, a + 3); }
      (x += (Math.cos(e) * len) / steps), (y += (Math.sin(e) * len) / steps), (e -= 1.5 / steps);
    }
  }
  const g = new THREE.BufferGeometry();
  for (const [name, a, k] of [['position', p, 3], ['normal', n, 3], ['uv', uv, 2], ['color', col, 3]]) g.setAttribute(name, new THREE.Float32BufferAttribute(a, k));
  return g.setIndex(idx);
}

function limb(x0, y0, z0, x1, y1, z1, r0, r1, colour) {
  const len = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
  const g = new THREE.CylinderGeometry(r1, r0, len, 7, 1, true);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(x1 - x0, y1 - y0, z1 - z0).normalize());
  g.applyQuaternion(q).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  const c = new THREE.Color(colour);
  g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: g.attributes.position.count * 3 }, (_, i) => [c.r, c.g, c.b][i % 3]), 3));
  return g;
}

/** The head of a fan palm: stiff leaves like open hands, all round and close together. */
function fan(top, count, seed) {
  const r = rng(seed), p = [], n = [], uv = [], col = [], idx = [];
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count, az = i * 2.39996, e = 1.25 - 2.05 * t, c = Math.cos(az), s = Math.sin(az), ce = Math.cos(e), se = Math.sin(e), k = p.length / 3, len = 1.95 + 0.6 * r(), w = 0.85 + 0.25 * r(), g = 0.42 + 0.5 * (1 - t);
    for (const [a, b] of [[0.25, -0.35], [1, -1], [1, 1], [0.25, 0.35]]) {
      const d = 0.2 + a * len;
      p.push(c * ce * d - s * b * w * a, top + se * d - (a > 0.5 ? 0.16 : 0), s * ce * d + c * b * w * a);
      n.push(c * 0.4, 0.8, s * 0.4), col.push(g, g, g * 0.92);
    }
    uv.push(0.3, 0.1, 0.05, 0.9, 0.95, 0.9, 0.7, 0.1), idx.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }
  const g = new THREE.BufferGeometry();
  for (const [name, a, k] of [['position', p, 3], ['normal', n, 3], ['uv', uv, 2], ['color', col, 3]]) g.setAttribute(name, new THREE.Float32BufferAttribute(a, k));
  return g.setIndex(idx);
}

/** Nine species: bitter orange, mulberry, Aleppo pine, cypress, palm, the tall planes of the avenues, the oleanders on their medians, and what old gardens have. Each has a near and a far crown. fine: see crown(). */
export function treeKinds(fine) {
  const pine = [[0, 6.6, 0, 1.9, 0.62], [1.3, 5.7, 0.6, 1.5, 0.6], [-1.2, 5.9, -0.7, 1.5, 0.6], [0.2, 7.6, -0.2, 1.3, 0.7]];
  const mul = [[0, 4.9, 0, 2.0, 0.85], [1.2, 4.3, 0.4, 1.4], [-1.1, 4.4, 0.6, 1.4], [0.1, 4.3, -1.2, 1.4]];
  // nerantzia: a dense round head on a short trunk, whitewashed up to the waist
  const ner = [[0, 3.25, 0, 1.12, 0.95], [0.42, 2.95, 0.3, 0.86, 0.9], [-0.4, 3.0, -0.28, 0.88, 0.9], [-0.12, 3.75, 0.2, 0.78, 0.85]];
  // plane: a high, broad head that shades half the street, clear of the buses below
  const tall = [[0, 7.0, 0, 2.2, 0.85], [1.5, 6.3, 0.5, 1.6, 0.85], [-1.4, 6.5, 0.7, 1.6, 0.85], [0.2, 6.2, -1.5, 1.55, 0.85], [-0.2, 8.4, 0.1, 1.6, 0.85]];
  const thick = [[0, 3.1, 0, 2.7, 1.1], [2, 2.2, 0.7, 2, 1.05], [-1.9, 2.4, -0.8, 2.1, 1.05], [0.4, 5.3, -0.4, 1.9, 0.9], [-0.6, 1.5, 1.7, 1.7, 0.9]];
  const bush = [[0, 0.62, 0, 0.62, 1.05], [0.38, 0.46, 0.2, 0.48, 1], [-0.34, 0.48, -0.22, 0.5, 1], [0.05, 1.05, 0.05, 0.42, 1]];
  return [
    { leaf: 0, near: crown(ner, 190, 0.36, 5, 26, undefined, undefined, 0, fine), far: crown(ner, 30, 0.68, 6, 0, undefined, 0.085, 18), wood: [
      limb(0, 0, 0, 0.02, 1.15, 0.01, 0.1, 0.08, 0xe9e6dc), limb(0.02, 1.15, 0.01, 0.05, 2.0, 0, 0.078, 0.066, 0x5b5040),
      limb(0.05, 1.95, 0, 0.5, 2.9, 0.32, 0.05, 0.02, 0x4e4436), limb(0.05, 1.95, 0, -0.42, 2.95, -0.3, 0.05, 0.02, 0x4e4436), limb(0.05, 1.95, 0, -0.1, 3.4, 0.22, 0.05, 0.02, 0x4e4436),
      new THREE.CylinderGeometry(0.62, 0.62, 0.07, 4).rotateY(Math.PI / 4).toNonIndexed(),
    ] },
    { leaf: 1, near: crown(mul, 210, 0.52, 7), far: crown(mul, 34, 1.0, 8), wood: [limb(0, 0, 0, 0.1, 3.0, 0, 0.17, 0.12, 0x57493b), limb(0.1, 2.8, 0, 1.1, 4.3, 0.4, 0.09, 0.04, 0x57493b), limb(0.1, 2.8, 0, -1.0, 4.4, 0.5, 0.09, 0.04, 0x57493b)] },
    { leaf: 2, near: crown(pine, 170, 0.6, 9), far: crown(pine, 26, 1.15, 10), wood: [limb(0, 0, 0, 0.35, 3.4, 0.1, 0.2, 0.15, 0x6a5240), limb(0.35, 3.4, 0.1, 0.1, 6.6, 0, 0.15, 0.07, 0x6a5240), limb(0.35, 3.4, 0.1, 1.3, 5.5, 0.6, 0.09, 0.04, 0x6a5240)] },
    { leaf: 2, near: flame(9.2, 0.92, 130, 0.4, 0.62, 11), far: flame(9.2, 0.92, 24, 0.62, 1.25, 12), wood: [limb(0, 0, 0, 0, 1.2, 0, 0.13, 0.1, 0x5b4a3a)] },
    { leaf: 2, near: fronds(6.9, 44, 6, 13), far: fronds(6.9, 22, 3, 13), wood: [limb(0, 0, 0, 0, 6.4, 0, 0.3, 0.24, 0x6b5a45), limb(0, 6.3, 0, 0, 7.05, 0, 0.36, 0.2, 0x5d4a30)] },
    { leaf: 1, near: crown(tall, 400, 0.52, 15), far: crown(tall, 46, 1.2, 16), wood: [limb(0, 0, 0, 0.12, 4.2, 0.05, 0.24, 0.17, 0x6d6353), limb(0.12, 4.1, 0.05, 0, 7.4, 0, 0.15, 0.07, 0x6d6353), limb(0.12, 4.1, 0.05, 1.4, 6.2, 0.5, 0.11, 0.05, 0x6d6353), limb(0.12, 4.1, 0.05, -1.3, 6.4, 0.6, 0.11, 0.05, 0x6d6353), limb(0.12, 4.1, 0.05, 0.2, 6.1, -1.4, 0.1, 0.05, 0x6d6353)] },
    { leaf: 1, near: crown(bush, 90, 0.26, 17, 34, [0.9, 0.36, 0.46], 0.032), far: crown(bush, 16, 0.5, 18) }, // its stems are never seen
    // laurel, holm oak and whatever else has grown together: leaves from the ground up, for the edges of old gardens
    { leaf: 1, near: crown(thick, 330, 0.62, 19), far: crown(thick, 40, 1.5, 20) },
    // the Washington palms of the National Garden, planted in 1842 and over twenty metres tall by now
    { leaf: 2, near: fan(21, 46, 21), far: fan(21, 24, 21), wood: [limb(0, 0, 0, 0.1, 9, 0.05, 0.38, 0.23, 0x6f5f4c), limb(0.1, 9, 0.05, 0, 20.6, 0, 0.23, 0.16, 0x75644f), limb(0, 18.3, 0, 0, 20.5, 0, 0.42, 0.6, 0x8a7550)] },
  ].map((t) => ({
    ...t,
    wood: t.wood && mergeGeometries(t.wood.map((g) => {
      if (!g.attributes.color) g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: g.attributes.position.count * 3 }, (_, i) => [0.075, 0.055, 0.038][i % 3]), 3)); // soil
      return g.index ? g.toNonIndexed() : g;
    })),
  }));
}

const box = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);

/** Lamp: arm reaches along +x over the road. */
export function lampGeometry() {
  const pole = new THREE.CylinderGeometry(0.05, 0.085, 7, 8).translate(0, 3.5, 0);
  const arm = new THREE.CylinderGeometry(0.035, 0.045, 1.7, 6).rotateZ(-Math.PI / 2 + 0.16).translate(0.8, 7.1, 0);
  return { metal: mergeGeometries([pole, arm, box(0.62, 0.1, 0.24, 1.8, 7.22, 0)]), head: box(0.5, 0.03, 0.18, 1.8, 7.155, 0) };
}

/** The same light on the wall of a narrow street, clear of the balconies. */
export function bracketGeometry() {
  const arm = new THREE.CylinderGeometry(0.026, 0.034, 1.62, 6).rotateZ(-Math.PI / 2 + 0.14).translate(0.8, 5.62, 0);
  return { metal: mergeGeometries([arm, box(0.03, 0.34, 0.12, 0.015, 5.5, 0), box(0.5, 0.09, 0.2, 1.72, 5.74, 0)]), head: box(0.4, 0.03, 0.15, 1.72, 5.68, 0) };
}

/** Traffic lights facing +x (towards arriving drivers), in the grey and dark green of Athens. The arm reaches one metre along +z and is
    stretched to its length; the head on it is the same as the one on the post, `lift` metres higher. */
export function signalGeometry() {
  const coloured = (g, colour) => {
    const c = new THREE.Color(colour);
    if (g.index) g = g.toNonIndexed();
    g.deleteAttribute('uv');
    return g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: g.attributes.position.count * 3 }, (_, i) => [c.r, c.g, c.b][i % 3]), 3));
  };
  const GREEN = 0x1d3a30, BLACK = 0x0d1110, Y = [3.25, 2.95, 2.65], X = 0.2;
  // a hood over every light: open at the bottom, and seen from inside as well
  const hood = (y) => {
    const g = new THREE.CylinderGeometry(0.142, 0.142, 0.2, 10, 1, true, -Math.PI * 0.72, Math.PI * 1.44).rotateZ(-Math.PI / 2).toNonIndexed(), inner = g.clone();
    for (const a of Object.values(inner.attributes)) for (let i = 0; i < a.count; i += 3) for (let k = 0; k < a.itemSize; k++) {
      const p = i * a.itemSize + k, q = (i + 2) * a.itemSize + k, v = a.array[p];
      (a.array[p] = a.array[q]), (a.array[q] = v);
    }
    for (let i = 0; i < inner.attributes.normal.array.length; i++) inner.attributes.normal.array[i] *= -1;
    return [coloured(g.translate(X + 0.2, y, 0), GREEN), coloured(inner.translate(X + 0.2, y, 0), BLACK)];
  };
  const lens = (y) => new THREE.CircleGeometry(0.125, 16).rotateY(Math.PI / 2).translate(X + 0.108, y, 0);
  return {
    post: mergeGeometries([new THREE.CylinderGeometry(0.052, 0.06, 3.48, 8).translate(0, 1.74, 0), new THREE.CylinderGeometry(0.085, 0.1, 0.3, 8).translate(0, 0.15, 0)]),
    mast: mergeGeometries([new THREE.CylinderGeometry(0.075, 0.105, 5.9, 8).translate(0, 2.95, 0), new THREE.CylinderGeometry(0.13, 0.15, 0.35, 8).translate(0, 0.17, 0)]),
    arm: new THREE.CylinderGeometry(0.045, 0.065, 1, 7).rotateX(Math.PI / 2).translate(0, 5.72, 0.5),
    head: mergeGeometries([
      coloured(box(0.18, 0.94, 0.33, X, 2.95, 0), GREEN), coloured(box(0.01, 0.9, 0.29, X + 0.093, 2.95, 0), BLACK),
      ...[2.52, 3.38].map((y) => coloured(box(X, 0.05, 0.06, X / 2, y, 0), 0x5f6568)), ...Y.flatMap(hood),
    ]),
    lens: Y.map(lens),
    lift: 5.72 - 3.38,
  };
}

/** A scooter some way down the street: the same outline and colours in a hundred triangles. */
export function distantScooter() {
  const parts = [
    ...[-0.62, 0.62].map((x) => [new THREE.CylinderGeometry(0.25, 0.25, 0.1, 7).rotateX(Math.PI / 2).translate(x, 0.25, 0), 0x17181a]),
    [box(0.16, 0.6, 0.3, 0.46, 0.7, 0), 0xffffff], [box(0.46, 0.07, 0.3, 0.12, 0.33, 0), 0x17181a],
    [new THREE.SphereGeometry(1, 5, 3).scale(0.47, 0.2, 0.17).translate(-0.42, 0.55, 0), 0xffffff], [box(0.7, 0.09, 0.25, -0.27, 0.77, 0), 0x17181a],
    [box(0.04, 0.04, 0.64, 0.36, 1.04, 0), 0x17181a], [box(0.34, 0.27, 0.36, -0.8, 0.98, 0), 0x17181a],
  ];
  return mergeGeometries(parts.map(([g, colour]) => {
    g = g.toNonIndexed();
    g.deleteAttribute('uv');
    const c = new THREE.Color(colour);
    return g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: g.attributes.position.count * 3 }, (_, i) => [c.r, c.g, c.b][i % 3]), 3));
  }));
}

/** Tombs, their heads along +x: a slab with a cross, a slab with a headstone, a column on a pedestal, a small temple (see tools/cemetery.mjs). `lite`: what is left of them from thirty metres. */
export function tombGeometry(kind, lite = false) {
  const p = [], n = [], c = [], col = new THREE.Color();
  const face = (q, colour) => {
    const [A, B, C] = q.map((v) => new THREE.Vector3(...v)), m = B.clone().sub(A).cross(C.clone().sub(A)).normalize();
    col.set(colour);
    for (const i of q.length > 3 ? [0, 1, 2, 0, 2, 3] : [0, 1, 2]) p.push(...q[i]), n.push(m.x, m.y, m.z), c.push(col.r, col.g, col.b);
  };
  /** Never seen from below. */
  const block = (x0, x1, y0, y1, w, colour = 0xffffff, z = 0) => {
    const a = z - w / 2, b = z + w / 2;
    face([[x0, y1, b], [x1, y1, b], [x1, y1, a], [x0, y1, a]], colour);
    face([[x0, y0, b], [x1, y0, b], [x1, y1, b], [x0, y1, b]], colour), face([[x1, y0, a], [x0, y0, a], [x0, y1, a], [x1, y1, a]], colour);
    face([[x1, y0, b], [x1, y0, a], [x1, y1, a], [x1, y1, b]], colour), face([[x0, y0, a], [x0, y0, b], [x0, y1, b], [x0, y1, a]], colour);
  };
  const GREY = 0xb9b5ab, EARTH = 0x6b5c48, IRON = 0x2b2b29;
  if (kind < 2) {
    block(-1, 1, -0.4, 0.34, 0.96);
    if (!lite) {
      block(-0.86, 0.5, 0.34, 0.352, 0.7, kind ? GREY : EARTH);
      // what the living bring: a vase of flowers and an oil lamp
      block(-0.62, -0.5, 0.35, 0.56, 0.12, GREY, 0.2), block(-0.68, -0.44, 0.56, 0.74, 0.24, kind ? 0xb8485a : 0xd9c65a, 0.2);
      block(0.28, 0.42, 0.34, 0.6, 0.14, IRON, -0.26);
    }
  }
  if (kind === 0) {
    block(0.62, 0.98, 0.3, 0.72, 0.6);
    if (lite) for (const x of [0.76, 0.84]) for (const [z, h, y] of [[0.06, 1.72, 0.7], [0.33, 1.42, 1.28]]) face(x > 0.8 ? [[x, y, z], [x, y, -z], [x, h, -z], [x, h, z]] : [[x, y, -z], [x, y, z], [x, h, z], [x, h, -z]], 0xffffff);
    else block(0.74, 0.86, 0.72, 1.72, 0.13), block(0.745, 0.855, 1.28, 1.41, 0.66);
  } else if (kind === 1) {
    block(0.74, 0.94, 0.3, 1.34, 0.78);
    if (!lite) block(0.68, 0.98, 1.34, 1.44, 0.9), block(0.72, 0.75, 0.62, 1.1, 0.5, GREY);
  } else if (kind === 2) {
    block(-0.95, 0.95, -0.4, 0.3, 1.5), block(-0.45, 0.45, 0.3, 1.45, 0.9), block(-0.55, 0.55, 1.45, 1.6, 1.1);
    const ring = Array.from({ length: 7 }, (_, i) => [Math.cos(i * 1.0472), Math.sin(i * 1.0472)]), turn = (r0, y0, r1, y1) => { for (let i = 0; i < 6; i++) { const [a, b] = [ring[i], ring[i + 1]]; face([[b[0] * r0, y0, b[1] * r0], [a[0] * r0, y0, a[1] * r0], [a[0] * r1, y1, a[1] * r1], [b[0] * r1, y1, b[1] * r1]], 0xffffff); } };
    turn(0.24, 1.6, 0.18, 3), turn(0.1, 3, 0.26, 3.3), turn(0.26, 3.3, 0.02, 3.62);
  } else if (kind === 3) {
    block(-2.1, 2.1, -0.6, 0.32, 3.4), block(-1.1, 1.8, 0.32, 3, 2.7), block(-1.13, -1.05, 0.32, 2.3, 0.95, 0x3b463e);
    for (const z of [-1.15, 1.15]) block(-1.95, -1.68, 0.32, 3, 0.27, 0xffffff, z);
    block(-2.05, 1.95, 3, 3.42, 3.1);
    const e = 1.72, y = 3.42, t = 4.35;
    face([[-2.15, y, e], [2.05, y, e], [2.05, t, 0], [-2.15, t, 0]], 0xf1eee6), face([[2.05, y, -e], [-2.15, y, -e], [-2.15, t, 0], [2.05, t, 0]], 0xf1eee6);
    face([[-2.15, y, -e], [-2.15, y, e], [-2.15, t, 0]], 0xffffff), face([[2.05, y, e], [2.05, y, -e], [2.05, t, 0]], 0xffffff);
    block(-0.08, 0.08, t, t + 0.75, 0.08, GREY), block(-0.07, 0.07, t + 0.42, t + 0.52, 0.42, GREY);
  }
  const g = new THREE.BufferGeometry();
  for (const [name, a] of [['position', p], ['normal', n], ['color', c]]) g.setAttribute(name, new THREE.Float32BufferAttribute(a, 3));
  return g;
}
