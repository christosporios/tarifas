import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { LASTS } from './jam';
import { Jams } from './jams';
import { Sheet, wayOf } from './sheet';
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
test('a queue that gets on and fills up again calls nobody, however long it has been there, unless very many stand', () => {
  const run = (cars: number) => {
    const s = street(cars);
    let calls = 0, listed = 0;
    s.go(3740, (k) => { if (k % 150 === 145) for (const c of s.all) c.z += 15; calls += s.jams.lasting.length, listed += s.jams.state(s.now).jams.length; }); // every two and a half minutes all of them get on by three cars
    return { s, calls, listed };
  };
  const { s, calls, listed } = run(11), { jams: [j] } = s.go(5);
  assert.ok(!calls && listed > 60, `${calls} of ${listed}`);
  assert.ok(s.now - j.since > 3000e3 && s.now - j.stood! < LASTS && j.long === 0, 'how old it is, and how long those have stood who are there now');
  assert.ok(run(40).calls > 60);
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
/** A cab in front of cars that stand one behind the other and look along +z, and another cab further back among them. */
function shut(cars = 6) {
  const jams = new Jams(nav), all = Array.from({ length: cars }, (_, n) => ({ n, x: -266, z: 650 - 7 * n, h: Math.PI / 2, v: 0, kind: 0 }) as unknown as Car), front = { id: 'front', licence: 28, x: -265, z: 657 }, among = { id: 'among', licence: 4, x: -266, z: 632.5 };
  let now = FROM;
  return { jams, all, front, among, go(secs: number) { for (let k = 0; k < secs; k += 5) jams.look((now += 5000), all.map((c) => [c, WAY]), [front, among]); return [...jams.blocks]; } };
}
test('whoever keeps a street shut is found, and not whoever waits behind them', () => {
  const s = shut();
  assert.deepEqual([s.go(110), s.go(20)], [[], ['front']]);
  s.all.length = 0; // the cars have driven on, through the cab
  assert.deepEqual(s.go(60), ['front']);
  s.front.z += 20;
  assert.deepEqual(s.go(5), []);
});
test('nor somebody at the kerb, with a car in front, or with three behind', () => {
  const kerb = shut(), queue = shut(), few = shut(3);
  kerb.front.x += 5, queue.all.push({ ...queue.all[0], n: 99, z: 664 } as Car);
  assert.deepEqual([kerb.go(600), queue.go(600), few.go(600)], [[], [], []]);
});
test('the cars of the city drive on through a cab that has shut a street', () => {
  const stuck = [false, true].map((helps) => {
    seed = 7;
    const s = new Streets(nav), jams = new Jams(nav), e = nav.edges.filter((e: any) => e && e.main && !e.up && e.one && e.fwd.length === 1 && e.len > 90 && e.cls >= 2 && e.cls < 5 && Math.hypot(...(e.pts[0] as [number, number])) < 2500)[3];
    const [x, z, dx, dz] = nav.at(e, e.len * 0.7, 1), o = e.fwd[0], d = { id: 'a', licence: 1, x: x - dz * o, z: z + dx * o, h: Math.atan2(dz, dx) + 0.5, v: 0, here: true };
    let now = Date.UTC(2026, 11, 30, 11);
    for (let k = 1; k <= 3600; k++) {
      s.tick((now += 100), [Object.assign(d, { here: !helps || !jams.blocks.has('a') })]);
      if (k % 50 === 0) jams.look(now, s.streetsOf(), [d]);
    }
    return jams.state(now).stuck;
  });
  assert.ok(stuck[0] >= 5 && stuck[1] === 0, `${stuck}`);
});
test('when the last driver leaves, the traffic stops with them and nobody hears of a jam', () => {
  // Volos, 31 December 2026: one driver had left, and the panel showed three jams with all 38 cars in them
  const s = new Streets(nav), jams = new Jams(nav), h = nav.nearest(-255, 640, 100, (e: { main: boolean }) => e.main)!, d = { id: 'a', licence: 1, x: h.x, z: h.z, h: 0, v: 0, here: false };
  let now = FROM;
  const go = (secs: number, on: (typeof d)[]) => { for (let k = 1; k <= secs * 10; k++) { s.tick((now += 100), on); if (k % 50 === 0) jams.look(now, s.streetsOf(), on); } return jams.state(now); };
  assert.ok(go(20, [d]).cars > 30);
  const { cars, stuck, jams: all, past, slow } = go(400, []);
  assert.ok(s.state.cars > 30, 'they are still there for whoever comes next');
  assert.deepEqual([cars, stuck, all, past, slow], [0, 0, [], [], []]);
  assert.ok(go(10, [d]).cars > 30);
});
