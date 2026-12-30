import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { LASTS } from './jam';
import { Jams } from './jams';
import { Sheet, wayOf } from './quarter';
import { type Car, Streets, streetOf, streets } from './traffic';
import { ready } from '../src/game/ready.js';

let seed = 1;
beforeEach(() => ((seed = 1), (Math.random = () => (seed = (seed * 48271) % 2147483647) / 2147483647)));
const nav = ready(streets()), json = <X>(x: X): X => JSON.parse(JSON.stringify(x)), FROM = Date.UTC(2026, 11, 30, 7);
const { e } = nav.nearest(-266, 650, 100, (e: { cls: number; main: boolean }) => e.main && e.cls < 4)!, WAY = e.i * 2 + 1, NAME = nav.names[e.name][0];

/** So many cars in one street, seven metres apart, and somebody who looks at them every five seconds. */
function street(cars: number, jams = new Jams(nav)) {
  let now = FROM;
  const all = Array.from({ length: cars }, (_, n) => ({ n, x: -266, z: 650 + 7 * n, v: 0, kind: n ? 0 : 8 }) as unknown as Car), cabs = [{ id: 'a', licence: 29, x: -262, z: 655 }, { id: 'b', licence: 3, x: 500, z: 655 }];
  return {
    jams, all, cabs,
    get now() { return now; },
    go(secs: number, each?: (secs: number) => void) { for (let k = 0; k < secs; k += 5) (now += 5000), each?.(k), jams.look(now, all.map((c) => [c, WAY]), cabs); return jams.state(now); },
  };
}

test('cars that stand for longer than any red light are a jam, with its street, its age and the cabs in it', () => {
  const s = street(6);
  assert.deepEqual(s.go(100).jams, []);
  const { jams: [j, ...more], stuck, slow } = s.go(60);
  assert.deepEqual([more.length, j.street, j.since, j.cars, j.big, j.taxis, stuck], [0, NAME, FROM + 5000, 6, 1, [29], 6]);
  assert.deepEqual([slow.length, slow[0].level, slow[0].street], [1, 2, NAME]);
  assert.deepEqual(s.jams.lasting, []); // nobody is called for two minutes
  s.go(LASTS / 1000);
  assert.equal(s.jams.lasting.length, 1);
});
test('a red light is none, nor are three cars, nor a queue that gets on slowly', () => {
  const lights = street(9), three = street(3), queue = street(9);
  let most = 0;
  lights.go(600, (k) => { const red = k % 90 < 60; for (const c of lights.all) (c.v = red ? 0 : 6), red || (c.z += 30); most = Math.max(most, lights.jams.state(lights.now).jams.length); });
  assert.equal(most, 0);
  assert.deepEqual(three.go(600).jams, []);
  const crawls = queue.go(600, () => { for (const c of queue.all) (c.v = 0.8), (c.z += 4); });
  assert.deepEqual([crawls.jams.length, crawls.slow[0].level], [0, 1]);
});
test('one lane that stands while the next one moves is seen all the same', () => {
  const s = street(12), { slow } = s.go(300, () => s.all.forEach((c, n) => n > 4 && ((c.v = 14), (c.z = (c.z + 70) % 900))));
  assert.equal(slow[0]?.level, 2);
});
test('it stays the same jam while others come and go, and is remembered when it is over', () => {
  const s = street(6);
  const { id, since } = s.go(400).jams[0];
  s.all.splice(0, 3), s.all.push(...street(5).all.map((c) => ({ ...c, n: c.n + 50, z: c.z + 60 }) as Car));
  s.go(200);
  assert.deepEqual(s.jams.state(s.now).jams.map((j) => [j.id, j.since]), [[id, since]]);
  s.all.length = 0;
  const { jams, past } = s.go(200);
  assert.deepEqual([jams.length, past.length, past[0].street, past[0].since, past[0].until < s.now - 60_000], [0, 1, NAME, since, true]);
});
test('a new version of the city goes on with it: how long they have stood does not begin anew', () => {
  const s = street(6), { id, since } = s.go(400).jams[0], next = new Jams(nav);
  next.load(json(s.jams.save()));
  const on = s.now + 8000;
  next.look(on, s.all.map((c) => [c, WAY]), s.cabs);
  const { jams: [j] } = next.state(on);
  assert.deepEqual([j.id, j.since, j.cars, next.lasting.length], [id, since, 6, 1]);
  const older = new Jams(nav);
  older.load(undefined); // from a city that knew nothing of it
  older.look(on, s.all.map((c) => [c, WAY]), s.cabs);
  assert.deepEqual(older.state(on).jams, []);
});
test('a tram that stands for somebody says so, and how late it is', () => {
  const t = FROM / 1000, jams = new Jams(nav), trams = nav.trams!, on = trams.at(t).find((o: { stop: unknown; v: number }) => !o.stop && o.v > 5)!;
  assert.ok(jams.trams(FROM).every((o) => !o.late && !o.held));
  trams.load({ clock: t, late: [[on.id, { u: on.u - 90, rate: 0, held: t - 80, push: 0 }]] });
  const o = jams.trams(FROM).find((o) => o.id === on.id)!;
  trams.load();
  assert.deepEqual([o.late, o.held, o.kmh], [90, 80, 0]);
  assert.ok(o.street && o.to && o.no);
});
test('the threads say the same street of a car as the city that drives them all itself', () => {
  const s = new Streets(nav), h = nav.nearest(-255, 640, 100, (e: { main: boolean }) => e.main)!, sheet = new Sheet(new SharedArrayBuffer(Sheet.bytes)), turning = { n: 0 };
  for (let k = 0; k < 300; k++) {
    s.tick(FROM + k * 100, [{ id: 'a', x: h.x, z: h.z, h: 0, v: 0, here: false }]);
    if (k % 20) continue;
    const cars = [...s.streetsOf()], own = new Map(cars.map(([c, way]) => [c.n, way]));
    sheet.write(0, cars.map(([c]) => c) as never);
    sheet.read(0, (a, o) => assert.equal(wayOf(a, o), own.get(a[o])));
    turning.n += cars.filter(([c]) => { const { route, i } = c as unknown as { route: { lane: boolean }[]; i: number }; return !route[i].lane; }).length;
    assert.ok(cars.length > 30 && streetOf(cars[0][0] as never) >= 0);
  }
  assert.ok(turning.n > 10);
});
