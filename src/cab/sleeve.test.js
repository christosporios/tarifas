import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';

const nothing = () => null, pen = new Proxy({}, { get: () => () => {}, set: () => true });
Object.assign(globalThis, { matchMedia: () => ({ matches: false, addEventListener() {} }), localStorage: { getItem: nothing, setItem() {} }, location: { search: '' }, document: { createElement: () => ({ getContext: () => pen }) } });
const { Sleeve } = await import('./sleeve.js'), { V } = await import('./kit.js'), { shells } = await import('./fur.js');

test('a sleeve goes from the wrist to the elbow, whichever way the hand is', () => {
  for (const s of [-1, 1]) {
    const it = new Sleeve(s, -0.37, false), wrist = new THREE.Object3D(), P = it.geometry.attributes.position, N = it.geometry.attributes.normal, near = (from, to, at) => {
      let d = 9;
      for (let i = from; i < to; i++) d = Math.min(d, at.distanceTo(V().fromBufferAttribute(P, i)));
      return d;
    };
    for (const at of [V(0.12, 0.92, -0.37 + s * 0.2), V(0.16, 1.05, -0.37 + s * 0.1)]) {
      wrist.position.copy(at), wrist.updateMatrixWorld(true);
      it.reach(at), it.pose(wrist);
      assert.ok(P.array.every(Number.isFinite) && N.array.every(Number.isFinite));
      assert.ok(near(0, it.count, at) < 0.045 && near(0, it.count, it.elbow) < 0.07);
      assert.ok(near(it.count, P.count, it.elbow) < 0.07, 'the upper arm comes along');
      assert.ok(near(it.count, P.count, V(-0.42, 1.04, -0.37 + s * 0.2)) < 0.06, 'and the shoulder stays');
    }
  }
});
test('an elbow follows a hand that reaches further than an arm is long', () => {
  const it = new Sleeve(-1, 0, true), from = (d) => it.home.clone().add(V(d, 0, 0));
  assert.ok(it.reach(from(0.2)).equals(it.home));
  assert.ok(Math.abs(it.reach(from(0.5)).distanceTo(from(0.5)) - 0.3) < 1e-9);
  assert.equal(it.reach(from(0.5)), it.elbow);
});
test('the fur sits around the wrist, and its hair points towards the hand', () => {
  for (const s of [-1, 1]) {
    const it = new Sleeve(s, -0.37, false), wrist = new THREE.Object3D(), g = shells(s), p = g.attributes.position;
    assert.ok(p.array.every(Number.isFinite) && Math.max(...g.index.array) < p.count);
    it.fur = new THREE.Object3D();
    for (const at of [V(0.12, 0.92, -0.37 + s * 0.2), V(0.16, 1.05, -0.37 + s * 0.1)]) {
      wrist.position.copy(at), wrist.updateMatrixWorld(true), it.reach(at), it.pose(wrist);
      const x = V(), y = V(), z = V(), o = V().setFromMatrixPosition(it.fur.matrix);
      it.fur.matrix.extractBasis(x, y, z);
      assert.ok(Math.abs(it.fur.matrix.determinant() - 1) < 1e-6, 'neither stretched nor inside out');
      assert.ok(o.distanceTo(at) < 0.04 && y.dot(at.clone().sub(it.elbow)) > 0);
    }
  }
});
