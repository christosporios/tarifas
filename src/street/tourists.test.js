// The guide and her group on a page: they stand, cross and stand again, keep clear of the cab, wave when somebody hoots, and are gone when nobody looks.
import assert from 'node:assert/strict';
import { test } from 'node:test';

globalThis.location = new URL('http://localhost/?q=light');
globalThis.matchMedia = () => ({ matches: false, addEventListener() {} });
globalThis.localStorage = { getItem: () => null, setItem() {} };
const { brolly, Tourists } = await import('./tourists.js'), { lasts, MANY } = await import('../game/tourists.js'), { SAY } = await import('../game/guide.js');

function street() {
  const o = { n: 5, x: 0, z: 0, h: 0, wide: 5, from: 1000, secs: lasts(5), side: 1 }, put = new Set(), said = [], look = { seen: false }, sound = { h: null, say: (en) => said.push(en) }, traffic = { time: 975, tours: { now: () => [o] } };
  const g = { car: { x: -40, z: 2, h: 0, v: 0 }, traffic, sound, hud: { subtitle() {} }, fares: {}, people: { actors: [] }, city: { H: () => 0 }, nav: { offRoad: (x, z) => Math.abs(z) > 4 } };
  const st = { t: 0, g, closed: { seen: () => look.seen }, places: { clear: (x, z) => Math.abs(z) < 6.2 }, things: { put: (name) => { const it = { name }; return put.add(it), it; }, set() {}, follow() {}, drop: (it) => put.delete(it) } };
  const all = new Tourists(st), to = (time, each = () => {}) => { while (traffic.time < time) (traffic.time += 0.05), (st.t += 0.05), all.update(0.05), each(); };
  return { o, g, st, put, said, look, all, to, sound };
}

test('nine of them stand at one kerb, and at the other one when it is over', () => {
  const s = street();
  s.to(999);
  assert.equal(s.g.people.actors.length, MANY);
  assert.ok(s.g.people.actors.every((p) => p.z < -4.9 && p.z > -6.3), s.g.people.actors.map((p) => p.z.toFixed(1)).join());
  s.to(1000 + s.o.secs + 1);
  assert.ok(s.g.people.actors.every((p) => p.z > 4.9 && p.z < 6.3));
  assert.equal(s.said.length, 0, 'the cab is too far away to hear her');
  s.to(1000 + s.o.secs + 20);
  assert.deepEqual([s.g.people.actors.length, s.put.size], [0, 0]);
});
test('no foot under the cab, wherever it stands or drives', () => {
  const s = street(), { car } = s.g;
  s.to(1002), Object.assign(car, { x: -14, v: 6 });
  let least = 9;
  s.to(1012, () => { if ((car.x += car.v * 0.05) > 0) car.v = 0; for (const p of s.g.people.actors) if (Math.abs(p.x - car.x) < 2.2) least = Math.min(least, Math.abs(p.z - car.z)); });
  assert.ok(least > 0.95, `${least}`);
  assert.equal(s.said.length, 1);
});
test('whoever hoots is waved at', () => {
  const s = street();
  s.g.car.x = -12, s.to(1003), (s.sound.h = {}), s.to(1004.5);
  assert.equal(s.said.at(-1), SAY.horn[0][0]);
  assert.ok(s.g.people.actors.every((p) => p.wave > 0.9));
});
test('nobody appears before the eyes of the driver, unless the cars wait for them already', () => {
  const s = street();
  s.look.seen = true, s.to(998), assert.equal(s.g.people.actors.length, 0);
  s.to(1001), assert.equal(s.g.people.actors.length, MANY);
  assert.ok(brolly().index.count / 3 < 200);
});
