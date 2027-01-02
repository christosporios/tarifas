// The driver of the double-parked car as a page shows them: out of the shop when somebody hoots, back in, and to the wheel before it drives off.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BOTH } from '../game/flow.js';
import { BACK, pops, SAY } from '../game/minute.js';

const none = () => null;
Object.assign(globalThis, { matchMedia: () => ({ matches: false, addEventListener() {} }), localStorage: { getItem: none, setItem: none, removeItem: none }, location: { search: '?q=high', href: 'http://x/', protocol: 'http:', host: 'x' } });
const { Minute } = await import('./minute.js');

const MARK = [...Array(1000).keys()].find(pops);
function street({ cafe = true, look = MARK, wall = 7, parked = () => false } = {}) {
  const c = { x: 0, z: 0, h: 0, v: 0, len: 4.3, hw: 0.9, kind: 0, look, blink: BOTH }, car = { x: -40, z: 0, h: 0, v: 0 }, shown = [], said = [], people = { actors: [] };
  const st = { t: 100, g: {
    car, traffic: { cars: [c] }, people, fares: {}, sound: { say: (el, who, near) => said.push([el, who, near]) }, hud: { subtitle: (el, who, secs, en) => shown.push([el, en]) },
    nav: { offRoad: (x, z) => z > wall - 4 }, city: { around: () => [{ detail: 'on', d: { cafes: Float32Array.from(cafe ? [2, 7, 0, -1] : []) } }] },
  }, places: { parked, clear: (x, z, r, near = r) => Math.abs(z - wall) > near, stage: { walls: (x, z, dx, dz, reach, f) => void (dz > 0.9 && f(wall - z)) } } };
  const m = new Minute(st), go = (secs) => { for (let k = 0; k < secs * 20; k++) (st.t += 0.05), m.update(0.05); };
  return { c, car, shown, said, people, m, go, get him() { return m.who.get(c); } };
}

test('nobody is seen until somebody hoots, and then he calls out of the door and goes back in', () => {
  const s = street();
  s.go(5), assert.deepEqual([s.people.actors.length, s.said.length], [0, 0]);
  assert.ok(s.m.hears(s.c), 'he answers, and not the horn');
  s.go(2.5);
  const { him } = s;
  assert.ok(s.people.actors.includes(him) && Math.hypot(him.x - 2, him.z - 4.9) < 0.2 && him.wave > 0.9, `${him.x} ${him.z}`);
  assert.deepEqual(s.shown, [SAY.coffee[0]]);
  s.go(4), assert.equal(s.people.actors.length, 0);
  s.m.hears(s.c), assert.ok(SAY.again.some(([el]) => el === s.said.at(-1)[0]));
});
test('whoever waits behind it need not hoot, and whoever stands elsewhere hears nothing', () => {
  const s = street();
  s.go(20), assert.equal(s.said.length, 0);
  s.car.x = -9, s.go(3), assert.equal(s.said.length, 1);
  s.go(10), assert.equal(s.said.length, 1);
  s.go(6), assert.equal(s.said.length, 2);
});
test('he is at the wheel before it drives off, wherever he was', () => {
  for (const before of [0, 1, 4]) {
    const s = street();
    if (before) s.go(0.1), s.m.hears(s.c), s.go(before);
    else s.go(1);
    s.c.blink = -1, s.go(BACK - 0.3);
    assert.equal(s.people.actors.length, 0, `${before}: ${s.him.x.toFixed(1)} ${s.him.z.toFixed(1)}`);
    s.c.blink = 0, s.c.v = 3, s.go(0.1);
    assert.equal(s.m.who.size, 0);
  }
});
test('one that is seen to stop: he gets out and goes in', () => {
  const s = street();
  s.c.v = 4, s.go(1), (s.c.v = 0), s.go(1);
  assert.equal(s.people.actors.length, 1);
  s.go(12), assert.deepEqual([s.people.actors.length, s.him.step], [0, 'in']);
});
test('without a shop he is by the houses, and other cars honk as before', () => {
  const s = street({ cafe: false });
  s.go(1), s.m.hears(s.c), s.go(2.5);
  assert.ok(s.him.z > 4.6 && s.him.z < 5.2 && SAY.wait.some(([el]) => el === s.said[0][0]), `${s.him.z}`);
  assert.ok(s.him.x < -s.c.len / 2 - 1, 'the car hides him from the cab behind it');
  const slim = street({ cafe: false, wall: 2 });
  slim.go(1), slim.m.hears(slim.c), slim.go(2.5);
  assert.ok(slim.him.z > slim.c.hw + 0.2 && slim.him.z < 1.7, `in the house: ${slim.him.z}`);
  const wide = street({ cafe: false, wall: 13 });
  wide.go(1), wide.m.hears(wide.c), wide.go(3.5);
  assert.ok(wide.him.z < 5.1, `too far away: ${wide.him.z}`);
  const van = street({ cafe: false, parked: (x, z) => z > 1.2 && z < 3 && x > -7 && x < -4 });
  van.go(1), van.m.hears(van.c), van.go(2.5);
  assert.ok(van.him.x > s.him.x + 1 || van.him.x < s.him.x - 1, `behind the van: ${van.him.x}`);
  const other = street({ look: MARK + 1 });
  other.go(1), assert.equal(other.m.hears(other.c), false);
});
