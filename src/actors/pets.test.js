// The small animals in people's arms: that their bodies hold together, lie where the arms are, and that all of it is gone again with the last of them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from 'three';

globalThis.location = new URL('http://localhost/?q=high');
globalThis.matchMedia = () => ({ matches: false, addEventListener() {} });
const { Pets, SHAPES } = await import('./pets.js'), { body, pose, REST } = await import('./fur.js'), { atOnce } = await import('../breathe.js');
const passenger = () => ({ mesh: Object.assign(new THREE.Object3D(), { visible: true }), arm: { front: 0.1 } });
const settled = () => new Promise((r) => setTimeout(r));

function all() {
  const scene = new THREE.Scene(), cabin = new THREE.Scene(), csm = { shaders: new Map() }, gone = [], ready = [];
  const mats = { csm, lit: (name, m) => (csm.shaders.set(m, null), m.addEventListener('dispose', () => gone.push('material')), m) };
  const pets = new Pets({ scene, cabin, mats, make: async (work) => { const g = atOnce(work); g.addEventListener('dispose', () => gone.push('body')); return g; }, ready: (mesh, inside) => ready.push(inside) });
  return { scene, cabin, csm, gone, ready, pets };
}
const holder = (kind, x = 0) => ({ x, z: 0, h: 0, look: { size: 1 }, pet: { kind, said: 99 } });

test('every body is one skin with bones that there are, stands on the ground and is as large as such an animal; the one that walks too, in the middle of a step', () => {
  for (const [name, [P, coat]] of Object.entries(SHAPES)) {
    const g = atOnce(body(P, 0.009, coat)), { position, skinWeight: W, skinIndex: I } = g.attributes, M = Array.from({ length: REST }, () => new THREE.Matrix4()), v = new THREE.Vector3(), u = new THREE.Vector3();
    assert.ok(position.count > 1200 && position.count < 9000, `${name} ${position.count}`);
    for (const phase of name === 'stands' ? [0, 1, 2, 3, 4, 5] : [0]) {
      pose(P, { phase, stride: phase ? 0.6 : 0 }, M);
      let low = 9, high = -9;
      for (let i = 0; i < position.count; i++) {
        v.set(0, 0, 0);
        for (let k = 0; k < 4; k++) assert.ok(I.getComponent(i, k) < REST), v.addScaledVector(u.fromBufferAttribute(position, i).applyMatrix4(M[I.getComponent(i, k)]), W.getComponent(i, k));
        (low = Math.min(low, v.y)), (high = Math.max(high, v.y));
      }
      assert.ok(Math.abs(low) < 0.025 && high > (name === 'curled' ? 0.1 : 0.25) && high < 0.46, `${name} ${low} ${high}`);
    }
  }
});
test('only what is asked for is made; on the pavement it is before the chest, and not drawn from far away', async () => {
  const { scene, pets, ready } = all(), p = holder('dog', 5), eye = { x: 0, z: 0 };
  pets.walks(0.05, [p], () => 0, eye), await settled(), pets.walks(0.05, [p], () => 0, eye);
  assert.deepEqual([[...pets.bodies.keys()], ready, scene.children.length], [['dog'], [false], 1]);
  const at = new THREE.Vector3().setFromMatrixPosition(scene.children[0].matrix);
  assert.ok(at.x > 5.1 && at.x < 5.3 && at.y > 1.1 && at.y < 1.3 && scene.children[0].visible, at.toArray().join());
  pets.walks(0.05, [p], () => 0, { x: 200, z: 0 });
  assert.equal(scene.children[0].visible, false);
});
test('the cat lies curled up while she sleeps, and sits when she is awake', async () => {
  const { cabin, pets } = all(), who = passenger(), pet = { kind: 'cat', said: 99, asleep: false }, seen = () => cabin.children.filter((m) => m.visible).length, now = () => Object.entries(pets.drawn.get(pet).in.by).filter(([, f]) => f.mesh.visible).map(([k]) => k);
  pets.rides(0.05, pet, who, 0), await settled(), pets.rides(0.05, pet, who, 0);
  assert.deepEqual([now(), seen()], [['cat'], 1]);
  pet.asleep = true, pets.rides(0.05, pet, who, 0);
  assert.deepEqual([now(), seen()], [['curled'], 1]);
  who.work = {}, pets.rides(0.05, pet, who, 0);
  assert.equal(seen(), 0, 'nor before whoever holds her is there');
});
test('with the last of them everything goes: figures, bodies, materials, and the sun forgets them too', async () => {
  const { scene, cabin, csm, gone, pets } = all(), a = holder('dog'), b = holder('cat', 2), bones = [];
  for (let i = 0; i < 2; i++) pets.walks(0.05, [a, b], () => 0, a), pets.rides(0.05, b.pet, passenger(), 0), await settled();
  assert.ok(scene.children.length === 3 && cabin.children.length === 2);
  pets.keeps(new Set([b.pet]), null);
  assert.deepEqual([scene.children.length, cabin.children.length, gone.length], [2, 0, 0]);
  for (const { out } of pets.drawn.values()) for (const f of Object.values(out.by)) { const d = f.mesh.skeleton.dispose; f.mesh.skeleton.dispose = function () { bones.push(1), d.call(this); }; }
  pets.free();
  assert.deepEqual([scene.children.length, pets.drawn.size, pets.bodies.size, csm.shaders.size, gone.filter((k) => k === 'body').length, gone.includes('material'), bones.length], [0, 0, 0, 0, 3, true, 2]);
});
