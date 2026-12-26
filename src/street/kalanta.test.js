// The children with the carols, without a picture: how they leave, and what happens to them when Christmas ends.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from 'three';

const nothing = () => null;
Object.assign(globalThis, { matchMedia: () => ({ matches: false, addEventListener() {} }), localStorage: { getItem: nothing, setItem() {} }, document: { createElement: () => ({ getContext: nothing }) }, window: globalThis });
globalThis.location = { search: '?q=high', href: 'http://x/', protocol: 'http:', host: 'x' };
const { BROW, Kalanta } = await import('./kalanta.js'), { BAND, ornaments } = await import('./fir.js'), { far, near, skull } = await import('../actors/body.js'), { Xmas } = await import('./xmas.js'), { Answers } = await import('../game/answers.js');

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
    fares: { state: 'free', hush: 0, talk: {} }, hud: { choices() {}, runs() {}, subtitle() {} }, sound: { say() {} }, record: { note: (...n) => n[0] !== 'reply' && notes.push(n) },
  };
  Object.assign(g.fares, { g, answers: new Answers(g.fares) });
  const st = { g, k: 1, things: { mesh: { material: new THREE.MeshBasicMaterial() }, put: () => ({ fir: true }), drop() {} }, places: { clear: (x, z) => clear(...beside(car, [x, z])) }, folk: { hold: { who: new Set() } }, sounds: { once() {}, note() {} } };
  const xmas = new Xmas(st), kids = new Kalanta(st, xmas);
  xmas.on = true, xmas.raise();
  return { car, g, xmas, kids, notes };
}
const come = (kids, n) => (kids.tries = n, kids.come(), kids.who);

test('they leave the way they came, and vanish behind the cab and not next to it', () => {
  for (let n = 0; n < 9; n++) {
    const { car, kids } = street(), group = come(kids, n), [from] = beside(car, kids.who[0].home.at(-1));
    kids.leave();
    for (const k of group) assert.ok(beside(car, k.way.at(-1))[0] < from - 8, `they came from ${from.toFixed(1)} m and end at ${beside(car, k.way.at(-1))[0].toFixed(1)}`);
    for (let t = 0; t < 40 && kids.who.length; t += 0.05) kids.update(0.05, true);
    assert.equal(kids.who.length, 0);
  }
});
test('where the pavement ends behind the cab they go no further', () => {
  const { car, kids } = street((u) => u > -12);
  come(kids, 0);
  kids.leave();
  const [u] = beside(car, kids.who[0].way.at(-1));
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
test('they wait at the window until the passenger is silent, and only a question counts as a visit', () => {
  const { kids, g } = street(), wait = (secs, hush) => { for (let t = 0; t < secs; t += 0.05) (g.fares.hush = hush), kids.update(0.05, true); };
  come(kids, 0);
  for (let t = 0; t < 12 && kids.who.some((k) => k.way.length); t += 0.05) wait(0.05, 2);
  wait(1, 2), assert.deepEqual([kids.step, kids.last, g.fares.answers.now], ['come', 0, undefined]);
  g.fares.asking = {}, wait(0.5, 0), assert.equal(kids.step, 'come');
  g.fares.asking = null, wait(0.1, 0), assert.deepEqual([kids.step, kids.last, g.fares.answers.now.to], ['ask', g.clock.now, 'kalanta']);
});
test('what the driver did is noted once: no, no answer, or away while they asked', () => {
  const asked = () => { const s = street(); come(s.kids, 0), s.kids.asks('kalanta', ['Πείτε τα!', 'Όχι τώρα'], nothing); return s; }, noted = (s) => s.notes.map(([what, more]) => (assert.equal(what, 'kalanta'), more));
  const no = asked(), quiet = asked(), gone = asked();
  no.g.fares.answers.give(1, 'key');
  for (let t = 0; t < 13; t += 0.1) quiet.g.fares.answers.update(0.1), quiet.kids.play(0.1, 0, true);
  gone.kids.play(0.1, 5, true);
  assert.deepEqual([no, quiet, gone].map(noted), [[{ yes: false }], [{ yes: false, late: true }], [{ yes: false, left: true }]]);
});

/** The head of somebody of this build, as people.js draws it. long: with long hair. */
function head(g, build, long) {
  const { position: P, slot, woman, fat } = g.attributes, she = build < 0.94, f = ((she ? (build - 0.86) / 0.05 : (build - 0.98) / 0.12) ** 2) * 0.8 - 0.1, at = [], index = [];
  for (let i = 0; i < P.count; i++) at.push(...[0, 1, 2].map((k) => P.getComponent(i, k) + (she ? woman.getComponent(i, k) : 0) + fat.getComponent(i, k) * f));
  for (let i = 0; i < g.index.count; i += 3) { const c = [0, 1, 2].map((k) => g.index.getX(i + k)), s = slot.getX(c[0]); if (s === 0 || s === 3 || (long && s === 7)) index.push(...c); }
  return new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(at, 3)).setIndex(index), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
}
test('no gap between a hat and the head under it, whoever wears it, and no forehead that comes through', () => {
  for (const [name, g, slack] of [['near', near(), 0], ['far', far(), 0.01]]) for (const [build, long] of [[0.86], [0.86, true], [0.885, true], [0.91], [0.91, true], [0.98], [1.04], [1.1]]) {
    // slack: the simpler figure is drawn from 17 metres on, where a centimetre is less than a pixel
    const m = head(g, build, long), ray = new THREE.Raycaster(), hat = new THREE.Mesh(ornaments(false).cap, m.material);
    hat.position.set(skull(build), BROW, 0), hat.updateMatrixWorld();
    for (let a = 1; a < 360; a += 15) {
      const c = Math.cos((a * Math.PI) / 180), s = Math.sin((a * Math.PI) / 180), edge = (o) => Math.hypot((BAND.ahead + o) * c, (BAND.aside + o) * s), dir = new THREE.Vector3(BAND.ahead * c, BAND.ahead * c * Math.tan(BAND.tilt), BAND.aside * s);
      ray.set(new THREE.Vector3(skull(build), BROW, 0), dir.normalize());
      const wide = Math.max(...ray.intersectObject(m).map((h) => h.distance));
      assert.ok(wide > edge(-BAND.deep) - slack && wide < edge(BAND.thick * 0.86), `${name}, build ${build}${long ? ', long hair' : ''}, ${a} degrees: the head is ${wide.toFixed(3)} m wide, the band goes from ${edge(-BAND.deep).toFixed(3)} to ${edge(BAND.thick * 0.86).toFixed(3)}`);
      for (const up of [30, 50, 70, 90]) { // and the red part covers the hair
        const b = (up * Math.PI) / 180, far = (o) => Math.max(...ray.intersectObject(o).map((h) => h.distance));
        ray.set(ray.ray.origin, new THREE.Vector3(c * Math.cos(b), Math.sin(b), s * Math.cos(b)));
        assert.ok(far(hat) > far(m), `${name}, build ${build}, ${a} degrees and ${up} up: the hair is ${far(m).toFixed(3)} m from the middle, the hat ${far(hat).toFixed(3)}`);
      }
    }
  }
});
test('hats stay on: on the way to the window, while they stand there, and they are small models', () => {
  const { kids } = street();
  come(kids, 0);
  for (let t = 0; t < 12; t += 0.05) {
    kids.update(0.05, true);
    for (const { cap, x, y, z, h, look: { size, kind } } of kids.who) {
      const u = (cap.x - x) * Math.cos(h) + (cap.z - z) * Math.sin(h), up = (cap.y - y) / size;
      assert.ok(Math.abs(u - skull(kind[0]) * size) < 1e-6 && cap.h === h && cap.s === size && up < BROW + 1e-6 && up > BROW - 0.09, `${u.toFixed(3)} ahead, ${up.toFixed(3)} up`);
    }
  }
  const { cap, cap1 } = ornaments(false);
  for (const g of [cap, cap1]) assert.ok(g.index.count / 3 < 800, `${g.index.count / 3} triangles`);
});
