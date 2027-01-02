import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import * as THREE from 'three';

const nothing = () => null;
Object.assign(globalThis, { matchMedia: () => ({ matches: false, addEventListener() {} }), localStorage: { getItem: nothing, setItem() {} }, location: { search: '' }, document: { createElement: () => ({ getContext: () => null }) } });
const { dress, FINGERS, mirrored, rings, shape, nail, plate } = await import('./hands.js'), { buildHands, Fingers, held, PIVOT, POSES } = await import('./fingers.js'), { rounder, skinned, unpack } = await import('./flesh.js'), { V } = await import('./kit.js'), { pack } = await import('./pack.js');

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

test('a painted nail has the outline of the one that grows there, is closed, and looks outwards', () => {
  for (const woman of [true, false]) for (let i = 0; i < 5; i++) {
    const g = nail(woman, i, false, (x) => -x * x * 40), box = new THREE.Box3().setFromBufferAttribute(g.attributes.position), { w, l, top, line } = plate(woman, i);
    assert.ok(wellMade(g));
    assert.ok(Math.abs(box.max.x - w) < 1e-6 && Math.abs(box.min.y + l) < 1e-6 && Math.abs(box.max.y - top) < 1e-6);
    assert.ok(woman ? top > l + 0.007 : top === l, 'only hers grow past the finger');
    assert.ok(volume(g) > 0);
    for (let k = 0; k < line.length - 1; k++) { // round the edge there is no dent that a file would have left
      const [p, q, r] = [line[(k + line.length - 2) % (line.length - 1)], line[k], line[k + 1]], turn = Math.atan2((q[0] - p[0]) * (r[1] - q[1]) - (q[1] - p[1]) * (r[0] - q[0]), (q[0] - p[0]) * (r[0] - q[0]) + (q[1] - p[1]) * (r[1] - q[1]));
      assert.ok(turn < 0.12 && turn > -1, `${woman ? 'hers' : 'his'}, finger ${i}: ${turn} at ${k}`);
    }
  }
});

test('no skin comes through a painted nail, and it is not in the air either', async () => {
  const { claws } = await import('./fingers.js'), ray = new THREE.Raycaster();
  for (const woman of [true, false]) {
    const m = model(), flesh = m.flesh.clone();
    shape(flesh, woman);
    const body = new THREE.Mesh(flesh, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })), all = claws(m, 0, woman), p = all.attributes.position, each = p.count / 5;
    m.nails.forEach(({ at, along, up, w, l }, i) => {
      const o = V(...at), y = V(...along), z = V(...up), v = V();
      for (let k = 0; k < each; k++) {
        if (k >= each * 0.6) continue; // what lies underneath
        v.fromBufferAttribute(p, i * each + k);
        const b = v.clone().sub(o).dot(y);
        if (b > l * 0.7 || Math.abs(v.clone().sub(o).dot(V().crossVectors(y, z))) > w * 0.75) continue; // at its edges the finger falls away
        ray.set(v.clone().addScaledVector(z, 0.01), z.clone().negate());
        const over = (ray.intersectObject(body)[0]?.distance ?? 0.0105) - 0.01;
        assert.ok(over > -0.0004 && over < 0.0022, `${woman ? 'hers' : 'his'}, finger ${i}: ${(over * 1000).toFixed(2)} mm over the skin`);
      }
    });
  }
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

test('hands that the cab has packed can still be a man\'s', () => {
  const hands = both();
  pack(hands);
  for (const h of hands) assert.doesNotThrow(() => dress(h, false));
  assert.ok(hands.every((h) => h.children.some((m) => m.geometry.userData.thin && m.geometry.userData.full)));
});

test('both hands on the wheel get slimmer, and full again', () => {
  const hands = both(), flesh = hands.map((h) => h.children[0].geometry.attributes.position);
  for (const h of hands) dress(h, false);
  const was = flesh.map((p) => p.array.slice()), same = (p, k) => p.array.every((v, i) => v === was[k][i]);
  for (const h of hands) dress(h, true);
  flesh.forEach((p, k) => assert.ok(!same(p, k), k ? 'right' : 'left'));
  for (const h of hands) dress(h, false);
  flesh.forEach((p, k) => assert.ok(same(p, k)));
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
  const man = p.array.slice();
  shape(g, true), shape(g, false);
  assert.ok(p.array.every((v, i) => v === man[i]));
});

test('a man\'s fingers are as thick as a man\'s, his knuckles wider than what is between them, and his palm stays as it came', () => {
  const g = model().flesh, { position: p, skinIndex: I, skinWeight: W } = g.attributes, was = p.array.slice(), thin = g.userData.thin;
  shape(g, false);
  for (let i = 0; i < p.count; i++) {
    const of = (k) => [0, 1, 2, 3].reduce((s, q) => s + (I.getComponent(i, q) === k ? W.getComponent(i, q) : 0), 0), moved = Math.hypot(p.getX(i) - was[i * 3], p.getY(i) - was[i * 3 + 1], p.getZ(i) - was[i * 3 + 2]);
    assert.ok(Math.abs(moved - thin[i]) < 1e-6 && thin[i] > -1e-9 && thin[i] < 0.0016);
    if (of(0) + of(1) > 0.999) assert.equal(moved, 0);
    if (of(3) > 0.999) assert.ok(thin[i] > 0.0014);
    if (Math.abs(of(2) - 0.5) < 0.03 && Math.abs(of(3) - 0.5) < 0.03) assert.ok(thin[i] < 0.0009, 'a knuckle');
  }
  // across the first finger, where a ring would go: thinner than its knuckle, which is some 22 mm on a man
  const { at, along, up } = plain.rings[0], y = V(...along), z = V(...up), x = V().crossVectors(y, z), o = V(...at), across = [];
  for (let i = 0; i < p.count; i++) { const v = V().fromBufferAttribute(p, i).sub(o); if (Math.abs(v.dot(y)) < 0.003 && I.getX(i) === 2 && W.getX(i) > 0.5) across.push(v.dot(x)); }
  const wide = Math.max(...across) - Math.min(...across);
  assert.ok(wide > 0.0185 && wide < 0.022, `${wide}`);
});
