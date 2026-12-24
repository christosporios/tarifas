import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';

globalThis.location ??= { search: '?q=light' };
globalThis.matchMedia ??= () => ({ matches: false });
// the real one keeps the test from ever ending
globalThis.MessageChannel = class {
  port1 = {};
  port2 = { postMessage: () => setImmediate(() => this.port1.onmessage()) };
};
const { ahead } = await import('../warm.js');

test('the shaders of a scene are asked for once, at the right target, and what comes later by itself', async () => {
  const scene = new THREE.Scene(), camera = new THREE.Camera(), target = {}, asked = [];
  let at = null;
  const renderer = { setRenderTarget: (t) => (at = t), compile: (list, c, s) => list.traverse((o) => asked.push([o, at, c, s])) };
  const add = (n) => Array.from({ length: n }, () => new THREE.Mesh()).map((m) => (scene.add(m), m));
  const first = add(14);
  scene.add(new THREE.Group(), new THREE.AmbientLight());
  await Promise.all([ahead(renderer, target, scene, camera), ahead(renderer, target, scene, camera)]);
  assert.deepEqual(asked.map((a) => a[0]), first);
  assert.ok(asked.every((a) => a[1] === target && a[2] === camera && a[3] === scene));
  assert.equal(at, null);
  const [more] = add(1);
  await ahead(renderer, target, scene, camera);
  assert.equal(asked.length, 15), assert.equal(asked[14][0], more);
});

test('the first picture does without what moves and what is out of sight, and it all comes afterwards', async () => {
  const { spare } = await import('../warm.js');
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(60, 1, 0.1, 100), box = new THREE.BoxGeometry();
  const put = (name, z, more = {}) => {
    const m = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ name }));
    m.position.z = z;
    m.material.userData = more;
    scene.add(m);
    return m;
  };
  const house = put('house', -5), behind = put('behind', 5), cab = put('cab', -4, { moves: true }), guest = put('guest', -3);
  guest.visible = false; // nobody sits there yet
  assert.deepEqual(spare([[null, scene, camera]]).map((m) => m.name), ['cab', 'behind', 'guest']);
  assert.ok([house, behind, cab, guest].every((o) => o.material.visible), 'only looking hides nothing');
});
