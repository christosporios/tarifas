// The boats in the marinas of the southern suburbs, one shape for each kind; tools/boats.mjs says where they lie. They are there only as long as the south is.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { rnd } from '../../tools/grid.mjs';
import { LEAN } from '../level.js';

export const PAINT = [2, 2, 2];
const WHITE = 0xe9e8e3, GLASS = 0x141b22, TEAK = 0x8d6b48, STEEL = 0x8e959a, CANVAS = 0x1f3350, BLOCK = 250;
/** Colours on the triangles; PAINT is what differs from boat to boat (`gloss` in materials.js). */
export function coloured(g, colour) {
  const flat = g.index ? g.toNonIndexed() : g, c = Array.isArray(colour) ? colour : new THREE.Color(colour).toArray();
  flat.deleteAttribute('uv');
  flat.computeVertexNormals();
  return flat.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: flat.attributes.position.count * 3 }, (_, i) => c[i % 3]), 3));
}
export const box = (x0, x1, y0, y1, wide, colour, lean = 0) => {
  const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, wide).translate((x0 + x1) / 2, (y0 + y1) / 2, 0), p = g.attributes.position;
  if (lean) for (let i = 0; i < p.count; i++) if (p.getY(i) > (y0 + y1) / 2 && p.getX(i) > (x0 + x1) / 2) p.setX(i, p.getX(i) - lean); // a windscreen
  return coloured(g, colour);
};
export const pole = (x, y0, y1, r, colour) => coloured(new THREE.CylinderGeometry(r * 0.7, r, y1 - y0, 4, 1, true).translate(x, (y0 + y1) / 2, 0), colour);
/** A line from one point to another, both in the middle of the boat. */
export const stay = (x0, y0, x1, y1, r, colour) => coloured(new THREE.CylinderGeometry(r, r, Math.hypot(x1 - x0, y1 - y0), 3, 1, true).rotateZ(Math.atan2(y1 - y0, x1 - x0) - Math.PI / 2).translate((x0 + x1) / 2, (y0 + y1) / 2, 0), colour);
/** A hull along x with the bow forward: how wide and how high its side is at some places between stern and bow. */
export function hull(long, wide, places, deck) {
  const side = [], top = [], at = ([t, w, y]) => ({ x: (t - 0.5) * long, w: (w * wide) / 2, y });
  const quad = (to, a, b, c, d) => to.push(...a, ...b, ...c, ...a, ...c, ...d);
  for (let n = 1; n < places.length; n++) {
    const a = at(places[n - 1]), b = at(places[n]);
    for (const s of [1, -1]) {
      const low = (p, last) => [p.x - (last ? 0.05 * long : 0), -0.25, p.w * 0.72 * s], high = (p) => [p.x, p.y, p.w * s], q = [low(a), low(b, n === places.length - 1), high(b), high(a)];
      quad(side, ...(s > 0 ? q : q.reverse()));
    }
    quad(top, [a.x, a.y - 0.04, a.w], [b.x, b.y - 0.04, b.w], [b.x, b.y - 0.04, -b.w], [a.x, a.y - 0.04, -a.w]);
  }
  const s = at(places[0]);
  quad(side, [s.x, -0.25, -s.w * 0.72], [s.x, -0.25, s.w * 0.72], [s.x, s.y, s.w], [s.x, s.y, -s.w]);
  return [[side, PAINT], [top, deck]].map(([p, colour]) => coloured(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(p, 3)), colour));
}
/** How long each is as it is made here, what it is made of, and the colours of its hull. */
const KINDS = [
  { long: 12, paints: [0xf1f0ec, 0xf1f0ec, 0xeeece4, 0xe6e8ea, 0x22334d, 0x7a2026], parts: () => [
    ...hull(12, 3.6, [[0, 0.72, 1.05], [0.25, 0.94, 1], [0.5, 1, 1.05], [0.75, 0.7, 1.2], [1, 0.03, 1.4]], WHITE),
    box(-1.9, 2.6, 1, 1.5, 1.9, WHITE, 0.9), box(-1.4, 2, 1.18, 1.36, 1.94, GLASS, 0.3), box(-5.2, -2.2, 0.9, 1.06, 1.6, TEAK),
    pole(1, 1.4, 16.2, 0.11, 0xc9ccce), stay(1, 2.6, -3.6, 2.5, 0.17, CANVAS), stay(1, 16, 5.8, 1.4, 0.05, WHITE), stay(1, 16, -5.9, 1.1, 0.02, STEEL),
    ...(LEAN ? [] : [box(0.95, 1.05, 9, 9.08, 2.4, 0xc9ccce), box(-4.6, -4.5, 1, 2, 0.9, STEEL), box(-3.4, -1.7, 2.62, 2.68, 2.2, CANVAS)])] },
  { long: 13, paints: [0xf4f3f0, 0xf4f3f0, 0xf1f0ec, 0xe9e7df, 0x2a3440], parts: () => [
    ...hull(13, 3.9, [[0, 0.9, 1.2], [0.3, 1, 1.35], [0.6, 0.96, 1.6], [0.82, 0.62, 1.85], [1, 0.04, 2]], WHITE),
    box(-3.4, 2.4, 1.3, 2.75, 2.9, WHITE, 1.5), box(-3.2, 1.9, 1.95, 2.55, 2.94, GLASS, 0.9), box(-6.3, -3.5, 1.1, 1.26, 3, TEAK), box(-4.6, 0.3, 2.75, 2.87, 3, WHITE),
    ...(LEAN ? [] : [box(-1.6, 0, 2.87, 3.4, 2.2, WHITE, 0.4), box(-3.3, -3, 2.87, 4.1, 2.4, WHITE), box(-3.4, -2.5, 4.05, 4.17, 2.5, WHITE)])] },
  { long: 5.6, paints: [0xf1f0ec, 0xf1f0ec, 0x2f6fa8, 0x4d9bb8, 0xe9e2cf, 0xb23a2e, 0x3f7d5c], parts: () => [
    ...hull(5.6, 1.8, [[0, 0.8, 0.55], [0.35, 1, 0.55], [0.7, 0.8, 0.68], [1, 0.05, 0.95]], TEAK),
    box(-0.4, 0.7, 0.5, 1.15, 0.9, WHITE, 0.3), box(-0.2, 0.72, 0.85, 1.05, 0.93, GLASS, 0.15), box(-2.95, -2.6, 0.3, 1.05, 0.36, 0x1b1d1f), box(-1.7, -1.4, 0.5, 0.62, 1.4, 0xc9b48a)] },
  { long: 34, paints: [0xf6f5f2, 0xf6f5f2, 0xf6f5f2, 0xd9dcdf, 0x1d2a3d], parts: () => [
    ...hull(34, 7, [[0, 0.92, 2.4], [0.3, 1, 2.6], [0.6, 0.98, 3.2], [0.82, 0.66, 4], [1, 0.03, 4.6]], TEAK),
    box(-11, 7.6, 2.5, 5.2, 5.8, WHITE, 2.4), box(-10, 6.6, 3.5, 4.6, 5.86, GLASS, 1.2), box(-13.5, 5.8, 5.2, 5.4, 6.4, WHITE), box(-8, 4, 5.4, 7.7, 5, WHITE, 2.2), box(-7.2, 3.4, 6.1, 7.2, 5.06, GLASS, 1.3), box(-10.4, 2.4, 7.7, 7.9, 5.4, WHITE),
    box(-4.4, -3, 7.9, 10.2, 1.4, WHITE, 0.6), pole(-3.8, 10, 12.6, 0.12, WHITE), ...(LEAN ? [] : [box(-5, -0.8, 7.9, 8.8, 3.4, WHITE, 1), box(-1, -0.7, 8.1, 8.8, 3, GLASS), box(-16.6, -13.6, 2.3, 2.5, 5.8, TEAK), box(-9.6, 8.4, 1.5, 1.9, 7, GLASS)])] },
];

export class Boats {
  /** list: [x, z, where the bow points, kind, length], see tools/boats.mjs. */
  constructor(scene, { gloss }, list) {
    const blocks = new Map(), M = new THREE.Matrix4(), turn = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), at = new THREE.Vector3(), size = new THREE.Vector3(), paint = new THREE.Color();
    this.group = new THREE.Group();
    this.shapes = KINDS.map((kind) => mergeGeometries(kind.parts()));
    for (const b of list) {
      const key = [Math.floor(b[0] / 10 / BLOCK), Math.floor(b[1] / 10 / BLOCK), b[3]].join();
      if (!blocks.has(key)) blocks.set(key, []);
      blocks.get(key).push(b);
    }
    for (const some of blocks.values()) {
      const [x0, z0, , kind] = some[0], { long, paints } = KINDS[kind], mesh = new THREE.InstancedMesh(this.shapes[kind], gloss, some.length);
      some.forEach(([x, z, way, , length], n) => {
        mesh.setMatrixAt(n, M.compose(at.set((x - x0) / 10, 0, (z - z0) / 10), turn.setFromAxisAngle(UP, -way / 1000), size.setScalar(length / 10 / long)));
        mesh.setColorAt(n, paint.set(paints[Math.floor(rnd(x, z, 7) * paints.length)]));
      });
      mesh.position.set(x0 / 10, 0, z0 / 10);
      mesh.computeBoundingSphere();
      mesh.receiveShadow = true;
      this.group.add(mesh);
    }
    scene.add(this.group);
  }
  /** Those farther than `far` metres from here are not drawn. */
  update(x, z, far) {
    for (const m of this.group.children) m.visible = Math.hypot(m.position.x + m.boundingSphere.center.x - x, m.position.z + m.boundingSphere.center.z - z) - m.boundingSphere.radius < far;
  }
  drop() {
    this.group.removeFromParent();
    for (const m of this.group.children) m.dispose();
    for (const g of this.shapes) g.dispose();
  }
}
