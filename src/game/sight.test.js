import assert from 'node:assert/strict';
import test from 'node:test';
import { angle, wider } from '../angle.js';

const kept = {}, at = async (n) => (await import(`./sight.js?${n}`)).sight;
globalThis.localStorage = { getItem: (k) => kept[k] ?? null, setItem: (k, v) => (kept[k] = String(v)) };

test('how much they see is kept, and nobody starts with anything but the usual', async () => {
  const first = await at(1);
  assert.equal(first.wide, 0);
  first.wide = 2;
  assert.deepEqual([kept['tarifas-sight'], (await at(2)).wide], ['2', 2]);
  for (const [n, [text, is]] of [['7', 0], ['-1', 0], ['1.5', 0], ['x', 0]].entries()) (kept['tarifas-sight'] = text), assert.equal((await at(3 + n)).wide, is, text);
});

test('whoever sees as much as usual sees exactly that, and with more it grows evenly to all sides', () => {
  for (const aspect of [0.46, 1, 1.78, 2.2]) {
    const usual = angle(aspect), half = (d) => Math.tan((d * Math.PI) / 360);
    assert.ok(Math.abs(wider(usual, 1) - usual) < 1e-9);
    assert.ok(Math.abs(half(wider(usual, 1.3)) / half(usual) - 1.3) < 1e-9);
  }
});

test('the shadows reach further for whoever sees more, and are exactly the old ones without', async () => {
  Object.assign(globalThis, { matchMedia: () => ({ matches: false, addEventListener() {} }), location: new URL('https://www.tarifas.cab/?q=medium'), addEventListener() {} });
  const THREE = await import('three'), { CSM } = await import('three/examples/jsm/csm/CSM.js'), { shade } = await import('../world/materials.js');
  const camera = new THREE.PerspectiveCamera(56, 0.46, 0.35, 40000), csm = new CSM({ parent: new THREE.Scene(), camera, cascades: 3, maxFar: 420, shadowMapSize: 64 }), reach = () => csm.lights.map((l) => l.shadow.camera.right);
  csm.first = { fov: 56, aspect: 0.46 };
  const was = reach();
  Object.assign(camera, { fov: 90, aspect: 2 }), camera.updateProjectionMatrix(); // the phone has been turned
  const sees = camera.projectionMatrix.clone();
  shade(csm, 1.3);
  assert.ok(reach().every((r, i) => r > was[i]));
  assert.ok(camera.projectionMatrix.equals(sees), 'the camera itself stays as it is');
  shade(csm, 1);
  assert.deepEqual(reach(), was);
});
