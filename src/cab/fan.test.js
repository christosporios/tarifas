// The iron fan at the window of the front passenger: it turns without touching the pillar, the glass, the sun visor or whoever sits there, and costs little to draw.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from 'three';

Object.assign(globalThis, { location: { search: '?q=high' }, matchMedia: () => ({ matches: false, addEventListener() {} }), localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, document: { createElement: () => ({ getContext: () => new Proxy({}, { get: () => () => ({ addColorStop() {} }), set: () => true }) }) } });
const { blow, fan } = await import('./fan.js'), { post } = await import('./body.js'), { atOnce } = await import('../breathe.js');
const made = () => atOnce(fan()), corners = (o) => { const all = []; o.updateWorldMatrix(true, true); o.traverse((m) => { if (m.isMesh) for (let i = 0, p = m.geometry.attributes.position; i < p.count; i++) all.push(new THREE.Vector3().fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld)); }); return all; };

test('wherever it looks it is free of the pillar, the visor and the head beside the driver', () => {
  const f = made(), { head } = f.userData, pillar = Array.from({ length: 21 }, (_, i) => post(1, 0.5 + i * 0.025));
  for (let k = 0; k < 18; k++) {
    for (const p of corners(head)) {
      const near = pillar.reduce((a, b) => (Math.abs(b.W.y - p.y) < Math.abs(a.W.y - p.y) ? b : a)), out = p.clone().sub(near.W).dot(near.n);
      assert.ok(out > near.thick, `${(out * 1000).toFixed()} mm from the glass, at ${p.toArray().map((v) => v.toFixed(3))}`);
      assert.ok(p.y < 1.4, `as high as the visor: ${p.y.toFixed(3)}`);
      assert.ok(p.distanceTo(new THREE.Vector3(-0.225, 1.262, 0.345)) > 0.3, 'in their face');
    }
    blow(f, 0.5);
  }
});
test('it goes round, looks to and fro, and is high up', () => {
  const f = made(), { head, blades } = f.userData, was = [blades.rotation.z, head.rotation.y];
  blow(f, 1 / 30);
  const step = blades.rotation.z - was[0];
  assert.ok(step > 0.3 && step < Math.PI / 4, 'less than half of the way to the next blade, or it seems to go backwards');
  const looks = Array.from({ length: 90 }, () => (blow(f, 0.1), head.rotation.y));
  assert.ok(Math.max(...looks) - Math.min(...looks) > 0.6);
  assert.ok(head.position.y > 1.25 && head.position.z > 0.4);
});
test('it costs little to draw', () => {
  let n = 0;
  made().traverse((m) => { if (m.isMesh) n += (m.geometry.index ?? m.geometry.attributes.position).count / 3; });
  assert.ok(n < 11000, `${n} triangles`);
});
