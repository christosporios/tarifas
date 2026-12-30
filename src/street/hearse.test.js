// What a page makes of a funeral: wreaths on the first car only, passers-by who stop for it and go on, and one word from the back seat.
import assert from 'node:assert/strict';
import { test } from 'node:test';

globalThis.location = new URL('http://localhost/?q=light');
globalThis.matchMedia = () => ({ matches: false, addEventListener() {} });
globalThis.localStorage = { getItem: () => null, setItem() {} };
const { Hearses, hearseModels } = await import('./hearse.js'), { HEARSE } = await import('../game/flow.js'), { SAY } = await import('../game/respects.js');

function street({ voice = 'stavros', tourist = false } = {}) {
  const cars = [0, 1, 2].map((k) => ({ look: HEARSE + k, x: -k * 10, z: 0, h: 0, v: 5 })), put = new Set(), said = [], cut = [], walkers = Array.from({ length: 40 }, (_, k) => ({ x: k % 8, z: 5, h: 0, mode: 'walk' }));
  const g = { car: { x: 20, z: 0, v: 0 }, nav: { offRoad: () => false }, traffic: { cars: [...cars, { look: 7, x: 5, z: 0 }] }, sound: {}, people: { walkers }, cabin: { crosser: { remark: (l) => (said.push(l.map((q) => q.el)), true) } }, fares: { state: 'ride', ride: { tourist, p: { voice } }, cut: (el) => cut.push(el) } };
  const st = { t: 100, g, things: { put: (name) => { const it = { name }; return put.add(it), it; }, follow() {}, matrix() {}, drop: (it) => put.delete(it) } }, h = new Hearses(st);
  return { g, cars, put, said, cut, walkers, h, go: (secs) => { for (let k = 0; k < secs * 20; k++) (st.t += 0.05), h.update(0.05); } };
}

test('the first car has wreaths, and they are gone with it', () => {
  const s = street();
  s.go(1);
  assert.deepEqual([...s.put].map((t) => t.name), ['wreaths']);
  assert.ok(s.cars[0].stands && !s.cars[1].stands && s.h.by(25) === s.cars[0] && !s.h.by(5));
  s.g.traffic.cars = [], s.go(0.1);
  assert.deepEqual([s.put.size, s.cars[0].stands], [0, null]);
});
test('some passers-by stop, cross themselves once and walk on', () => {
  const s = street();
  s.go(1.5);
  const still = s.walkers.filter((p) => p.still);
  assert.ok(still.length > 10 && still.length < 38 && still.every((p) => p.wave < 0 && p.wave >= -1 && p.h < -0.5), `${still.length}`);
  s.go(6);
  assert.ok(s.walkers.every((p) => !p.still && !(p.wave < 0)));
  s.go(1), assert.ok(!s.walkers.some((p) => p.still));
});
test('whoever stands where a cab comes along the pavement does not wait for it', () => {
  const s = street();
  s.go(1.5), Object.assign(s.g.car, { x: 4, z: 5, v: 8 }), (s.g.nav.offRoad = () => true), s.go(0.1);
  assert.ok(!s.walkers.some((p) => p.still && Math.hypot(p.x - 4, p.z - 5) < 10));
});
test('one word in a ride, in a voice that has it, and another to whoever hoots', () => {
  const s = street();
  s.go(5);
  assert.deepEqual(s.said, [SAY.sees.filter(([, , by]) => !by || by.includes('stavros')).map(([el]) => el)]);
  s.g.sound.h = {}, s.go(3), assert.equal(s.cut.length, 1);
  const abroad = street({ tourist: true });
  abroad.g.sound.h = {}, abroad.go(3), assert.deepEqual([abroad.said.length, abroad.cut.length], [0, 0]);
});
test('«Σιγά πίσω του» is only for whoever drives behind it', () => {
  const s = street();
  let lines;
  (s.g.cabin.crosser.remark = (l) => (lines = l)), s.go(1);
  const it = lines.find((l) => l.el.startsWith('Σιγά πίσω'));
  assert.equal(lines.filter((l) => l.when).length, 1);
  assert.equal(it.when({ ...s.g, car: { x: -40, z: 0, h: 0 } }), true);
  assert.equal(it.when({ ...s.g, car: { x: 20, z: 0, h: Math.PI } }), false);
  assert.equal(it.when({ ...s.g, car: { x: 20, z: 0, h: 0 } }), false);
});
test('the wreaths lie on its roof', () => {
  const g = hearseModels().wreaths;
  g.computeBoundingBox();
  const { min, max } = g.boundingBox;
  assert.ok(min.y > 1.5 && max.y < 2.4 && min.x > -2.4 && max.x < 0.4 && max.z < 0.65, JSON.stringify([min, max]));
  assert.ok(g.index.count / 3 < 5000, `${g.index.count / 3}`);
});
