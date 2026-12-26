import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';

const nothing = () => null;
Object.assign(globalThis, { matchMedia: () => ({ matches: false, addEventListener() {} }), localStorage: { getItem: nothing, setItem() {} }, location: { search: '' }, document: { createElement: () => ({ getContext: () => null }) } });
const { buildHands, dress, FINGERS, hand, rings, shape, talon, tone } = await import('./clay/hands.js');
const { polygonise, V } = await import('./kit.js');

const wellMade = (g) => g.attributes.position.array.every(Number.isFinite) && g.attributes.normal.array.every(Number.isFinite);
/** Of a closed thing whose triangles all look outwards. */
const volume = (g) => {
  const p = g.attributes.position, at = (i) => V().fromBufferAttribute(p, g.index.getX(i));
  let sum = 0;
  for (let i = 0; i < g.index.count; i += 3) sum += at(i).dot(at(i + 1).cross(at(i + 2))) / 6;
  return sum;
};

test('a painted nail is long, closed, and looks outwards', () => {
  const g = talon(0.0054, 0.0073), box = new THREE.Box3().setFromBufferAttribute(g.attributes.position);
  assert.ok(wellMade(g));
  assert.ok(box.max.y > 0.0073 + 0.008, 'it grows past the finger');
  assert.ok(volume(g) > 0);
});

test('rings go around the first bone of a finger', () => {
  for (const k of [0, 1]) {
    const g = rings(k, (i) => ({ a: V(0, 0, i), b: V(0, 0.04, i), up: V(0, 0, 1) })), p = g.attributes.position;
    assert.ok(wellMade(g));
    for (let i = 0; i < p.count; i++) assert.ok(Math.abs(p.getY(i) - 0.02) < 0.006, 'halfway along the bone');
    assert.ok(volume(g) > 0);
  }
});

test('both hands on the wheel get slimmer, and full again', () => {
  const made = buildHands(null, (o) => new THREE.MeshPhysicalMaterial(o));
  let step;
  while (!(step = made.next()).done);
  const flesh = step.value.map((h) => h.children[0].geometry.attributes.position), was = flesh.map((p) => p.array.slice());
  for (const h of step.value) dress(h, true);
  flesh.forEach((p, k) => assert.notDeepEqual(p.array, was[k], k ? 'right' : 'left'));
  for (const h of step.value) dress(h, false);
  flesh.forEach((p, k) => assert.deepEqual(p.array, was[k]));
});

test('a hand becomes a woman\'s and a man\'s again, and never lets go of the rim', () => {
  const g = polygonise(hand, [-0.03, -0.128, -0.045], [0.08, 0.075, 0.178], 0.005, tone), p = g.attributes.position, was = p.array.slice();
  shape(g, true);
  shape(g, true);
  let most = 0;
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = was.subarray(i * 3, i * 3 + 3), moved = Math.hypot(p.getX(i) - x, p.getY(i) - y, p.getZ(i) - z);
    most = Math.max(most, moved);
    if (Math.hypot(x, z) < 0.0171) assert.equal(moved, 0);
  }
  assert.ok(most > 0.0009 && most < FINGERS[3][4] / 3);
  shape(g, false);
  assert.deepEqual(p.array, was);
});

test('they answer to everything that is asked of the new ones', async () => {
  const clay = await import('./clay/index.js'), fresh = { ...(await import('./fingers.js')), ...(await import('./sleeve.js')) }, says = (C) => Object.getOwnPropertyNames(C.prototype).filter((k) => k !== 'constructor');
  for (const k of ['Fingers', 'Sleeve', 'Watch']) for (const m of says(fresh[k])) assert.ok(m in clay[k].prototype, `${k}.${m}`);
  const { PIVOT, POSES } = await import('./clay/fingers.js');
  assert.ok(PIVOT.equals(fresh.PIVOT) && Object.keys(fresh.POSES).every((k) => k in POSES), 'as well with an open palm');
  const s = new clay.Sleeve(1, -0.37), wrist = new THREE.Object3D(), p = s.geometry.attributes.position;
  wrist.position.set(0.12, 0.92, -0.17), wrist.updateMatrixWorld(true), s.pose(wrist);
  assert.ok(p.array.every(Number.isFinite) && V().fromBufferAttribute(p, 0).distanceTo(wrist.position) < 0.05);
  assert.ok(s.reach(V(9, 9, 9)).equals(s.home));
});
