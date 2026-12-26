// The parked cars down the street are the dearest thing there is a lot of: a street full of them must not cost a slow phone more than an empty one did.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from 'three';

Object.assign(globalThis, {
  location: { search: '?q=high' }, matchMedia: () => ({ matches: false, addEventListener() {} }), localStorage: { getItem: () => null, setItem() {} },
  document: { createElement: () => ({ getContext: () => new Proxy({}, { get: () => () => {}, set: () => true }) }) },
});
const { Vehicles } = await import('./vehicles.js');

const v = { mats: {} }, it = Vehicles.prototype.build.call(v);
while (!v.still?.[2]?.length || v.still[2].length < 3) if (it.next().done) break;

test('a parked car far away is at most 48 triangles, as large as the one it stands for', () => {
  v.still[2].forEach((g, k) => {
    assert.ok(g.index.count / 3 <= 48, `${g.index.count / 3} triangles`);
    const [far, near] = [g, v.still[1][k]].map((q) => new THREE.Box3().setFromBufferAttribute(q.attributes.position));
    for (const [a, b] of [[far.min, near.min], [far.max, near.max]]) for (const [c, most] of [['x', 0.12], ['z', 0.2]]) assert.ok(Math.abs(a[c] - b[c]) < most, `kind ${k}: ${c} ${a[c]} and ${b[c]}`); // the mirrors stand out
    assert.ok(Math.abs(far.min.y) < 0.02 && near.max.y - far.max.y < 0.25 && far.max.y > 1.3, `kind ${k}: ${far.max.y} m high, and close by ${near.max.y}`); // close by there is the box for the sign of a patrol car on it
    assert.deepEqual(Object.keys(g.attributes).sort(), Object.keys(v.still[1][k].attributes).sort());
  });
});
test('its sides look outwards, or one would see through it', () => {
  for (const g of v.still[2]) {
    const P = g.attributes.position, N = g.attributes.normal, p = (i) => new THREE.Vector3().fromBufferAttribute(P, i);
    for (let i = 0; i < g.index.count; i += 3) {
      const [a, b, c] = [0, 1, 2].map((k) => p(g.index.getX(i + k))), n = b.clone().sub(a).cross(c.clone().sub(a));
      assert.ok(n.dot(new THREE.Vector3().fromBufferAttribute(N, g.index.getX(i))) > 0, 'the side that is drawn is the one that catches the light');
      assert.ok(n.y > 0 || n.clone().normalize().dot(a.add(b).add(c).divideScalar(3).sub(new THREE.Vector3(0, 0.55, 0))) > 0);
    }
  }
});
test('the kinds of cars keep their own outline', () => assert.equal(new Set(v.still[2].map((g) => new THREE.Box3().setFromBufferAttribute(g.attributes.position).getSize(new THREE.Vector3()).toArray().map((q) => q.toFixed(2)).join())).size, 3));
