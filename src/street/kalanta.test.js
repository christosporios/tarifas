// The children with the carols, without a picture: how they leave, and what happens to them when Christmas ends.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from 'three';

const nothing = () => null;
Object.assign(globalThis, { matchMedia: () => ({ matches: false, addEventListener() {} }), localStorage: { getItem: nothing, setItem() {} }, document: { createElement: () => ({ getContext: nothing }) }, window: globalThis });
globalThis.location = { search: '?q=high', href: 'http://x/', protocol: 'http:', host: 'x' };
const { Kalanta } = await import('./kalanta.js'), { Xmas } = await import('./xmas.js');

/** How far ahead of the middle of the cab, and how far to its right. */
const beside = ({ x, z, h }, [px, pz]) => [(px - x) * Math.cos(h) + (pz - z) * Math.sin(h), (pz - z) * Math.cos(h) - (px - x) * Math.sin(h)];
const CAB = { x: 100, z: 50, h: 0.7, v: 0, len: 4.6 };
/** Christmas, and the children, in an empty street with a cab in its right lane. clear: whether somebody can stand so far ahead of it and so far to its right. */
function street(clear = () => true) {
  const car = { ...CAB }, H = () => 0, notes = [];
  const g = {
    car, scene: new THREE.Scene(), clock: { now: Date.UTC(2026, 11, 24, 12), hour: 12 }, vehicles: { blobMat: new THREE.MeshBasicMaterial() },
    city: { H, normal: (x, z, n) => n.set(0, 1, 0), dressing: { glows: [] }, version: 1, chunks: new Map(), around: () => [] },
    nav: { edges: [], names: [], nearest: nothing, offRoad: (x, z) => { const [, v] = beside(car, [x, z]); return v > 2 || v < -5; } }, traffic: { cars: [] }, others: { solid: [] }, people: { actors: [], walkers: [] },
    fares: { state: 'free', hush: 0, talk: {} }, hud: { choices() {}, subtitle() {} }, sound: { say() {} }, record: { note: (...n) => notes.push(n) },
  };
  const st = { g, k: 1, things: { mesh: { material: new THREE.MeshBasicMaterial() }, put: () => ({ fir: true }), drop() {} }, places: { clear: (x, z) => clear(...beside(car, [x, z])) }, folk: { hold: { who: new Set() } }, sounds: { once() {}, note() {} } };
  const xmas = new Xmas(st), kids = new Kalanta(st, xmas);
  xmas.on = true, xmas.raise();
  return { car, g, xmas, kids, notes };
}
const come = (kids, n) => (kids.tries = n, kids.come(), kids.kids);

test('they leave the way they came, and vanish behind the cab and not next to it', () => {
  for (let n = 0; n < 9; n++) {
    const { car, kids } = street(), group = come(kids, n), [from] = beside(car, kids.kids[0].home.at(-1));
    kids.leave();
    for (const k of group) assert.ok(beside(car, k.way.at(-1))[0] < from - 8, `they came from ${from.toFixed(1)} m and end at ${beside(car, k.way.at(-1))[0].toFixed(1)}`);
    for (let t = 0; t < 40 && kids.kids.length; t += 0.05) kids.update(0.05, true);
    assert.equal(kids.kids.length, 0);
  }
});
test('where the pavement ends behind the cab they go no further', () => {
  const { car, kids } = street((u) => u > -12);
  come(kids, 0);
  kids.leave();
  const [u] = beside(car, kids.kids[0].way.at(-1));
  assert.ok(u > -12.5 && u <= -10, `${u.toFixed(1)} m`);
});
test('when Christmas ends while they stand at the window, only the lights are taken down', () => {
  const { xmas, kids } = street(), before = xmas.things.items.size;
  xmas.bags.set({}, [xmas.things.put('rail', 1, 2, 3, 0)]);
  const group = come(kids, 0);
  assert.ok(group.length > 1 && before > 3 && xmas.things.items.size === before + 1 + group.length + 1); // their caps and the triangle
  xmas.on = false, xmas.clear();
  assert.equal(xmas.things.items.size, 1 + group.length + 1); // and the one that keeps the batch alive
  for (let t = 0; t < 3; t += 0.05) kids.update(0.05, true); // they go on moving
  kids.clear();
  assert.equal(xmas.things.items.size, 1);
});
test('what the driver did is noted once: no, no answer, or away while they asked', () => {
  const asked = () => { const s = street(); come(s.kids, 0), s.kids.go('ask'); return s; }, noted = (s) => s.notes.map(([what, more]) => (assert.equal(what, 'kalanta'), more));
  const no = asked(), quiet = asked(), gone = asked();
  no.kids.answer(1);
  for (let t = 0; t < 13; t += 0.1) quiet.kids.play(0.1, 0, true);
  gone.kids.play(0.1, 5, true);
  assert.deepEqual([no, quiet, gone].map(noted), [[{ yes: false }], [{ yes: false, late: true }], [{ yes: false, left: true }]]);
});
