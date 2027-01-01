// The dog: whether its two bodies hold together, and stand on the ground.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from 'three';

globalThis.location = new URL('http://localhost/?q=light');
globalThis.matchMedia = () => ({ matches: false, addEventListener() {} });
const { Dog, hangs, pose } = await import('./dog.js'), { atOnce } = await import('../breathe.js');

const scene = new THREE.Scene(), cabin = new THREE.Scene(), ready = [];
const dog = await Dog.come({ scene, cabin, mats: { lit: (name, m) => m }, make: async (work) => atOnce(work), ready: (mesh, inside) => ready.push(inside) });
/** Where the points of a figure are now. */
function points({ mesh }) {
  mesh.updateMatrixWorld(), mesh.skeleton.update();
  const P = mesh.geometry.attributes.position, v = new THREE.Vector3(), out = [];
  for (let i = 0; i < mesh.geometry.userData.skin; i++) out.push(mesh.applyBoneTransform(i, v.fromBufferAttribute(P, i)).applyMatrix4(mesh.matrixWorld).toArray());
  return out;
}
const lowest = (p) => p.reduce((a, q) => Math.min(a, q[1]), 9), highest = (p) => p.reduce((a, q) => Math.max(a, q[1]), -9);

test('each body is one skin, every point of it goes with bones that there are, and it is cheap to draw', () => {
  for (const { mesh } of dog.outside) {
    const { position, skinWeight: W, skinIndex: I, normal } = mesh.geometry.attributes, { skin } = mesh.geometry.userData;
    assert.ok(skin > 1500 && position.count < 9000, `${skin} ${position.count}`);
    for (let i = 0; i < position.count; i++) assert.ok(Math.abs(W.getX(i) + W.getY(i) + W.getZ(i) + W.getW(i) - 1) < 1e-4 && I.getX(i) < 25 && Number.isFinite(normal.getX(i)));
  }
  assert.deepEqual(ready.sort(), [false, false, true], 'and the card knows them before they are seen');
});
test('it sits on the ground and stands on it, also in the middle of a step, and is as large as such a dog', () => {
  const d = { x: 3, z: 4, h: 0.7, barks: 99, glad: 0.4, looks: NaN, on: true }, hand = [3.4, 0.93, 3.6], [stand, sit] = dog.outside;
  for (let i = 0; i < 40; i++) dog.walks(0.05, d, 0.14, hand);
  assert.deepEqual([stand.mesh.visible, sit.mesh.visible], [false, true]);
  let p = points(sit);
  assert.ok(Math.abs(lowest(p) - 0.14) < 0.025 && highest(p) > 0.8 && highest(p) < 1, `${lowest(p)} ${highest(p)}`);
  for (let i = 0; i < 60; i++) {
    (d.x += 0.09 * Math.cos(d.h)), (d.z += 0.09 * Math.sin(d.h)), dog.walks(0.05, d, 0.14, hand);
    if (i < 12) continue;
    assert.ok(stand.mesh.visible && !sit.mesh.visible);
    p = points(stand);
    assert.ok(lowest(p) > 0.14 - 0.05 && lowest(p) < 0.14 + 0.05, `step ${i}: ${lowest(p)}`);
  }
  dog.walks(0.05, null);
  assert.ok(!stand.mesh.visible && !sit.mesh.visible);
});
test('in the cab it stays on its seat, under the roof, in bends and under the brakes', () => {
  dog.sits(true);
  for (const how of [{}, { lateral: 6 }, { lateral: -6 }, { accel: -8 }, { barks: 0.1 }]) {
    for (let i = 0; i < 60; i++) dog.rides(0.05, { accel: 0, lateral: 0, seat: 0, barks: 99, speaks: false, ...how });
    const p = points(dog.inside);
    assert.ok(lowest(p) > 0.44 && highest(p) < 1.36, `${JSON.stringify(how)}: ${lowest(p)} ${highest(p)}`);
    const [x0, x1, z0, z1] = [0, 2].flatMap((k) => [Math.min(...p.map((q) => q[k])), Math.max(...p.map((q) => q[k]))]);
    assert.ok(x0 > -1.34 && x1 < -0.45 && z0 > -0.55 && z1 < 0.15, `${JSON.stringify(how)}: ${[x0, x1, z0, z1]}`);
  }
  dog.sits(false);
  assert.ok(!dog.inside.mesh.visible);
});
test('the leash reaches from one end to the other and does not go into the ground', () => {
  const M = Array.from({ length: 25 }, () => new THREE.Matrix4()), at = (i) => new THREE.Vector3().setFromMatrixPosition(M[16 + i]).toArray();
  hangs(M, [0, 0.5, 0], [0.5, 0.8, 0.2], 0);
  assert.deepEqual([at(0), at(8)].map((p) => p.map((v) => Math.round(v * 100) / 100)), [[0, 0.5, 0], [0.5, 0.8, 0.2]]);
  for (let i = 0; i < 9; i++) assert.ok(at(i)[1] >= 0);
});
