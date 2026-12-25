import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import * as THREE from 'three';

const nothing = () => null;
Object.assign(globalThis, { matchMedia: () => ({ matches: false, addEventListener() {} }), localStorage: { getItem: nothing, setItem() {} }, location: { search: '' }, document: { createElement: () => ({ getContext: () => null }) } });
const { dress, FINGERS, mirrored, rings, shape, talon } = await import('./hands.js'), { buildHands, Fingers, held, PIVOT, POSES } = await import('./fingers.js'), { rounder, skinned, tint, unpack } = await import('./flesh.js'), { V } = await import('./kit.js');

const file = readFileSync(new URL('./hand/shape.bin', import.meta.url)), plain = unpack(file.buffer.slice(file.byteOffset, file.byteOffset + file.length)), round = rounder(plain);
const model = () => ({ ...plain, flesh: skinned(round), plain: skinned(plain) });
const both = (m = model()) => {
  let step;
  for (const made = buildHands(m); !(step = made.next()).done; );
  return step.value;
};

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
    const g = rings(k, Array.from({ length: 5 }, (_, i) => ({ at: [0, 0.02, i], along: [0, 1, 0], up: [0, 0, 1], wide: 0.01, high: 0.009 }))), p = g.attributes.position;
    assert.ok(wellMade(g));
    for (let i = 0; i < p.count; i++) assert.ok(Math.abs(p.getY(i) - 0.02) < 0.006, 'halfway along the bone');
    assert.ok(volume(g) > 0);
  }
});

test('the hand is one closed skin that looks outwards, up to where it goes into the sleeve', () => {
  const g = skinned(round), edges = new Map(), { faces } = round;
  assert.ok(wellMade(g) && volume(g) > 2e-4 && volume(g) < 6e-4, `${volume(g) * 1e6} ml`);
  assert.ok(g.index.count / 3 < 14e3, `${g.index.count / 3} triangles`);
  for (let i = 0; i < faces.length; i++) {
    const a = faces[i], b = faces[i & 3 ^ 3 ? i + 1 : i - 3], key = Math.min(a, b) * 1e5 + Math.max(a, b);
    edges.set(key, (edges.get(key) ?? 0) + 1);
  }
  const open = [...edges].filter(([, n]) => n === 1).flatMap(([key]) => [Math.floor(key / 1e5), key % 1e5]);
  assert.ok([...edges.values()].every((n) => n < 3) && open.length);
  for (const i of open) assert.ok(PIVOT.distanceTo(V().fromArray(round.places, i * 3)) > 0.07, 'open only at the end of the arm');
});
test('every place of it knows its bones, and its corner of the picture', () => {
  const { skinIndex: I, skinWeight: W, uv } = skinned(round).attributes;
  for (let i = 0; i < W.count; i++) {
    const w = [0, 1, 2, 3].map((k) => W.getComponent(i, k));
    assert.ok(Math.abs(w[0] + w[1] + w[2] + w[3] - 1) < 1e-5 && w.every((v) => v >= 0));
    assert.ok([0, 1, 2, 3].every((k) => I.getComponent(i, k) < 17));
  }
  assert.ok(uv.array.every((v) => v >= 0 && v <= 1));
});
test('in no pose does a finger turn inside out', () => {
  const m = model(), all = Object.keys(POSES).map((as) => [as, held(m, m.flesh, false, as)]), [, first] = all[0];
  for (const [as, g] of all) {
    assert.ok(wellMade(g), as);
    assert.ok(Math.abs(volume(g) / volume(first) - 1) < 0.2, `${as}: ${(volume(g) * 1e6).toFixed(0)} ml and not ${(volume(first) * 1e6).toFixed(0)}`);
  }
});
test('nothing of the hand on the wheel is inside the rim', () => {
  for (const h of both()) {
    const p = h.children[0].geometry.attributes.position;
    for (let i = 0; i < p.count; i++) assert.ok(Math.hypot(p.getX(i), p.getZ(i)) > 0.01679);
  }
});
test('the hand with bones takes the place of the one on the wheel, and gives it back', () => {
  const [left, right] = both(), f = new Fingers(left, true), twin = new Fingers(right, true, f), seen = (h) => h.children.filter((c) => c.isMesh && c.visible).length;
  assert.equal(f.free[0].geometry, twin.free[0].geometry, 'the same flesh in a mirror');
  for (const h of [left, right]) h.userData.woman = false;
  f.let(false);
  const still = f.still.filter((m) => m.visible).length;
  f.let(true);
  assert.deepEqual([f.still.filter((m) => m.visible).length, f.free.filter((m) => m.visible).length, still], [0, 1, 1]);
  left.userData.woman = true, f.let(true);
  assert.equal(f.free.filter((m) => m.visible).length, 3, 'with nails and rings');
  f.let(false);
  assert.ok(seen(left) && f.free.every((m) => !m.visible));
});

test('both hands on the wheel get slimmer, and full again', () => {
  const hands = both(), flesh = hands.map((h) => h.children[0].geometry.attributes.position), was = flesh.map((p) => p.array.slice());
  for (const h of hands) dress(h, true);
  flesh.forEach((p, k) => assert.notDeepEqual(p.array, was[k], k ? 'right' : 'left'));
  for (const h of hands) dress(h, false);
  flesh.forEach((p, k) => assert.deepEqual(p.array, was[k]));
});

test('a hand becomes a woman\'s and a man\'s again, and never lets go of the rim', () => {
  const g = both()[1].children[0].geometry, p = g.attributes.position, was = p.array.slice();
  shape(g, true);
  shape(g, true);
  let most = 0;
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = was.subarray(i * 3, i * 3 + 3), moved = Math.hypot(p.getX(i) - x, p.getY(i) - y, p.getZ(i) - z);
    most = Math.max(most, moved);
    if (Math.hypot(x, z) < 0.0171) assert.equal(moved, 0);
  }
  assert.ok(most > 0.0009 && most < FINGERS[3][4] / 2);
  shape(g, false);
  assert.deepEqual(p.array, was);
});

test('old iPhones: the picture gives its colours to the corners of both hands at once', () => {
  const m = model(), { flesh } = m, { uv } = flesh.attributes, color = new THREE.BufferAttribute(new Float32Array(uv.count * 3), 3), i = 100;
  flesh.setAttribute('color', color);
  const still = held(m, flesh, true), other = mirrored(still);
  tint(flesh, (u, v) => [255 * u, 255 * v, 255]);
  for (const g of [still, other]) assert.equal(g.attributes.color, color);
  assert.ok(Math.abs(new THREE.Color().fromArray(color.array, i * 3).convertLinearToSRGB().r - uv.getX(i)) < 1e-3);
  assert.equal(color.array[i * 3 + 2], 1);
});
