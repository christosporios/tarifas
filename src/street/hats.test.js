// Whatever somebody wears on the head sits there: no gap that one can see from below, and neither forehead nor hair comes through.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from 'three';

const nothing = () => null;
Object.assign(globalThis, { matchMedia: () => ({ matches: false, addEventListener() {} }), localStorage: { getItem: nothing, setItem() {} }, document: { createElement: () => ({ getContext: nothing }) }, window: globalThis });
globalThis.location = { search: '?q=high', href: 'http://x/', protocol: 'http:', host: 'x' };
const { far, near, skull } = await import('../actors/body.js'), { look } = await import('../actors/people.js'), { BROW } = await import('./kalanta.js'), { ornaments } = await import('./fir.js'), { cap, March } = await import('./march.js'), { guardModels } = await import('./guards.js'), { cook, papercap } = await import('./souvlaki.js'), { flatcap } = await import('./washer.js');

const mat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
/** The head of somebody of this build, as people.js draws it. long: with long hair. */
function head(g, build, long) {
  const { position: P, slot, woman, fat } = g.attributes, she = build < 0.94, f = ((she ? (build - 0.86) / 0.05 : (build - 0.98) / 0.12) ** 2) * 0.8 - 0.1, at = [], index = [];
  for (let i = 0; i < P.count; i++) at.push(...[0, 1, 2].map((k) => P.getComponent(i, k) + (she ? woman.getComponent(i, k) : 0) + fat.getComponent(i, k) * f));
  for (let i = 0; i < g.index.count; i += 3) { const c = [0, 1, 2].map((k) => g.index.getX(i + k)), s = slot.getX(c[0]); if (s === 0 || s === 3 || (long && s === 7)) index.push(...c); }
  return new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(at, 3)).setIndex(index), mat);
}
/** All models of guards.js. */
function guards() { const all = guardModels(); for (;;) { const { done, value } = all.next(); if (done) return value; } }

const { cap: santa, cap1: other } = ornaments(false), { copcap, beret } = guards(), MEN = [[0.99], [1], [1.05], [1.1]];
// name, model, who wears it: [build, long hair], how high it is put, whether it follows the head (otherwise its owner is always of the same build), and between which heights its edge is
const HATS = [
  ...[santa, other].map((g, i) => [`santa ${i}`, g, [[0.86], [0.86, true], [0.885, true], [0.91], [0.91, true], [0.98], [1.04], [1.1]], BROW, true, [1.67, 1.7]]),
  ['police', copcap, MEN, 0, true, [1.675, 1.7]], ['traffic police', cap(), MEN, 0, true, [1.675, 1.7]], ['beret', beret, MEN, 0, true, [1.68, 1.72]],
  ['cook', papercap(), [[cook(look()).kind[0]]], 0, false, [1.66, 1.69]], ['washer', flatcap(), [[1.03]], 0, false, [1.69, 1.73]],
];
for (const [name, g, builds, y, follows, [low, high]] of HATS) test(`${name}: it sits on the head of whoever wears it`, () => {
  // slack: the simpler figure is drawn from 17 metres on, where 1.5 cm are less than a pixel
  for (const [figure, slack] of [[near(), 0], [far(), 0.015]]) for (const [build, long] of builds) {
    const m = head(figure, build, long), hat = new THREE.Mesh(g, mat), mid = skull(build), ray = new THREE.Raycaster();
    hat.position.set(follows ? mid : 0, y, 0), hat.updateMatrixWorld();
    const hits = (o, h, dir) => (ray.set(new THREE.Vector3(mid, h, 0), dir), ray.intersectObject(o).map((q) => q.distance)), who = `build ${build}${long ? ', long hair' : ''}${slack ? ', from afar' : ''}`;
    for (let a = 1; a < 360; a += 15) {
      const c = Math.cos((a * Math.PI) / 180), s = Math.sin((a * Math.PI) / 180), flat = new THREE.Vector3(c, 0, s), least = [];
      for (let h = low; h <= high; h += 0.005) least.push(Math.min(...hits(hat, h, flat)) - Math.max(...hits(m, h, flat)));
      assert.ok(Math.min(...least) < slack, `${who}: a gap of ${Math.min(...least).toFixed(3)} m at ${a} degrees`);
      for (const up of [15, 30, 50, 70, 90]) {
        const b = (up * Math.PI) / 180, dir = new THREE.Vector3(c * Math.cos(b), Math.sin(b), s * Math.cos(b)), out = Math.max(...hits(m, high, dir)) - Math.max(...hits(hat, high, dir));
        assert.ok(out < slack, `${who}: the head comes ${out.toFixed(3)} m through at ${a} degrees and ${up} up`);
      }
    }
  }
});
test('the cap of the traffic police goes where the head is, and what others carry stays where it was', () => {
  const at = (thing) => {
    const p = { thing, stride: 0, look: { size: 1.02, kind: [1.05] } }, march = { cl: { things: { put: (name, x, y, z, h) => ({ x, y, z, h }), set() {} }, city: { H: () => 0 } } };
    for (let k = 0; k < 2; k++) March.prototype.hold.call(march, p, 5, 7, Math.PI / 2, 0, 100); // when it is made, and when it moves on
    return [p.it.x, p.it.z].map((v) => +v.toFixed(4));
  };
  assert.deepEqual([at('cap'), at('drum')], [[5, +(7 + skull(1.05) * 1.02).toFixed(4)], [5, 7]]);
});
