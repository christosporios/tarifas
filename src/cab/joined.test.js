import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
globalThis.matchMedia ??= () => ({ matches: false });
globalThis.location ??= { search: '?q=light' };
globalThis.document ??= { body: { classList: { add() {} } }, createElement: () => ({ getContext: () => null, style: {} }), addEventListener() {} };
const { PARTS, textured } = await import('./kit.js'), { again, pack } = await import('./pack.js'), { joined, joins } = await import('./joined.js');
const { BEHIND, spare } = await import('../warm.js');

const eyes = new THREE.PerspectiveCamera(), mirror = new THREE.PerspectiveCamera(), sees = (scene, camera) => { const all = []; scene.traverseVisible((o) => o.isMesh && o.layers.test(camera.layers) && all.push(o)); return all; };
/** Where the shader puts each corner of what is drawn as one. */
const corners = (m) => Array.from({ length: m.geometry.attributes.position.count }, (_, i) => {
  const k = m.geometry.attributes.aPart.getX(i), p = new THREE.Vector3().fromBufferAttribute(m.geometry.attributes.position, i);
  return (k ? p.applyMatrix4(PARTS.value[k]) : p).toArray().map((v) => +v.toFixed(4)).join();
});
const cab = () => {
  PARTS.on = true;
  const M = (color, joins = true) => textured(new THREE.MeshStandardMaterial({ color }), { joins }), dash = M(0x222222), rim = M(0x333333), roof = M(0xffffff, false), S = new THREE.Scene(), wheel = new THREE.Group(), needle = new THREE.Group();
  const box = (mat, x, to) => { const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), mat); m.position.x = x; to.add(m); return m; };
  wheel.position.set(0, 3, 0), needle.position.set(0, 5, 0), S.add(wheel, needle);
  box(dash, 0, S), box(rim, 2, wheel), box(dash, 4, needle), box(roof, 9, S);
  pack([S, wheel, needle]), joins(S);
  return { S, wheel, needle, dash, rim, roof };
};
const draws = (S, camera = eyes) => (S.updateMatrixWorld(), S.onBeforeRender(null, S, camera));

test('the driver sees one mesh of all that wears the same, in the very places where the parts are; the mirror sees the parts', () => {
  const { S, wheel, needle } = cab(), parts = sees(S, eyes), P = (m) => Array.from({ length: m.geometry.attributes.position.count }, (_, i) => new THREE.Vector3().fromBufferAttribute(m.geometry.attributes.position, i).applyMatrix4(m.matrixWorld).toArray().map((v) => +v.toFixed(4)).join());
  assert.equal(parts.length, 4);
  assert.deepEqual(joined(S, eyes, mirror), [1, 3]);
  wheel.rotation.z = 1, needle.rotation.x = 2;
  draws(S);
  const now = sees(S, eyes), one = now.find((m) => m.geometry.attributes.aPart);
  assert.equal(now.length, 2, 'what is alone of its kind stays by itself');
  assert.deepEqual(corners(one).sort(), parts.filter((m) => m.material === one.material).flatMap(P).sort());
  assert.deepEqual(new Set(sees(S, mirror)), new Set(parts));
});

test('what is hidden is not drawn, and what changes its colour does so in both', () => {
  const { S, wheel, rim } = cab();
  joined(S, eyes, mirror), draws(S);
  const one = sees(S, eyes).find((m) => m.geometry.attributes.aPart), at = corners(one);
  wheel.visible = false, draws(S);
  assert.equal(corners(one).filter((c) => c === '0,0,0').length, 24);
  wheel.visible = true, draws(S);
  assert.deepEqual(corners(one), at);
  rim.color.set(0xff0000), again(rim);
  const red = Array.from({ length: at.length }, (_, i) => one.geometry.attributes.aTone.getX(i) > 0.9).map((r, i) => r && one.geometry.attributes.aPart.getX(i));
  assert.equal(red.filter((k) => k !== false).length, 24);
  assert.equal(new Set(red.filter((k) => k !== false)).size, 1);
});

test('a part that is hidden by itself, as a hand that lets go of the wheel, is not drawn, and the rest stays one', () => {
  const { S, wheel, needle } = cab(), [rim] = wheel.children, box = new THREE.Mesh(rim.geometry.clone(), rim.material);
  wheel.add(box); // two in the same place, and only one of them goes
  joined(S, eyes, mirror), draws(S);
  const one = sees(S, eyes).find((m) => m.geometry.attributes.aPart), a = one.geometry.attributes.aPart, all = corners(one), gone = () => corners(one).filter((c) => c === '0,0,0').length;
  const { version } = a;
  rim.visible = false, draws(S), draws(S);
  assert.deepEqual([gone(), a.version - version, a.updateRanges.length, a.updateRanges[0].count], [24, 1, 1, 24]);
  assert.ok(sees(S, eyes).includes(one) && !sees(S, eyes).includes(needle.children[0]));
  rim.visible = true, draws(S);
  assert.deepEqual(corners(one), all);
});

test('when somebody takes a part away each is drawn by itself again, and it can be done anew', () => {
  const { S, wheel } = cab();
  joined(S, eyes, mirror), draws(S), draws(S, mirror);
  const part = wheel.children[0];
  part.removeFromParent(), draws(S);
  assert.deepEqual([sees(S, eyes).length, S.children.some((m) => m.geometry?.attributes.aPart)], [3, false]);
  wheel.add(part);
  assert.deepEqual([joined(S, eyes, mirror), joined(S, eyes, mirror)], [[1, 3], [1, 3]]);
  assert.equal(S.children.filter((m) => m.geometry?.attributes.aPart).length, 1);
});

test('the start never leaves out what the driver sees of the cab', () => {
  const { S } = cab(), eye = new THREE.PerspectiveCamera(60, 1, 0.1, 50);
  joined(S, eye, mirror), (eye.position.z = 20);
  assert.deepEqual(spare([[null, new THREE.Scene(), eye], [null, S, eye]], BEHIND), []);
  eye.rotation.y = Math.PI; // the roof is drawn by itself, and now it is behind them
  assert.equal(spare([[null, new THREE.Scene(), eye], [null, S, eye]], BEHIND).length, 1);
});
