// The bonnet that has come up: bent once, and put back to the letter.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from 'three';

Object.assign(globalThis, { location: { search: '?q=high' }, matchMedia: () => ({ matches: false, addEventListener() {} }) });
const { buckle, buckled } = await import('./body.js');

test('a dented front lifts the bonnet and nothing else, never into the view of the road, and all of it goes back', () => {
  const g = new THREE.PlaneGeometry(4, 2, 80, 40).rotateX(-Math.PI / 2).translate(0, 0.9, 0), { position: p, normal: n } = g.attributes, was = [p.array.slice(), n.array.slice()];
  buckle(g, true);
  let most = 0;
  for (let i = 0; i < p.count; i++) {
    const up = p.getY(i) - 0.9;
    if (p.getX(i) < 1.12) assert.equal(Math.abs(up) < 1e-6, true);
    assert.ok(Math.abs(Math.hypot(n.getX(i), n.getY(i), n.getZ(i)) - 1) < 1e-5 && up > -1e-6);
    most = Math.max(most, up);
  }
  assert.ok(most > 0.03 && most < 0.08, `${most}`);
  buckle(g, true), buckle(g, false);
  assert.deepEqual([[...p.array], [...n.array]], was.map((a) => [...a]));
  assert.ok(buckled(2.1, 0) < 0.08);
});
