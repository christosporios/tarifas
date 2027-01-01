import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { DOORS, PLACES, SIGHTS, asks, asksEn } from './doors.js';
import { Flow } from './flow.js';
import { Nav } from './nav.js';
import { Way } from './way.js';

const read = (f) => JSON.parse(readFileSync(new URL(`../../public/map/${f}.json`, import.meta.url), 'utf8')), raw = read('graph'), places = read('places');
const nav = new Nav().read(raw, places), ways = new Way(nav, nav.places.famous.map((f) => [f[0], f[1], f[2] / 10, f[3] / 10])), street = (e) => nav.names[e.name]?.[0];
const row = (en) => nav.places.famous.find((f) => f[1] === en), end = (f) => { const e = nav.edges[f[4]], [x, z, px, pz] = [f[2], f[3], f[5], f[6]].map((v) => v / 10); return { x, z, px, pz, e, s: nav.nearest(x, z, 5, (q) => q === e).s, en: f[1] }; };
const cab = (x, z, ok = (e) => e.main && e.cls < 4) => { const h = nav.nearest(x, z, 200, ok), [cx, cz, dx, dz] = nav.at(h.e, h.s, 1); return { x: cx, z: cz, h: Math.atan2(dz, dx) }; };

test('the streets keep their numbers and all they had, only the drives of the two mansions are shut', () => {
  assert.equal(nav.edges.length, raw.edges.length);
  const changed = nav.edges.filter((e, i) => {
    const [a, b, cls, name, one, hw, speed] = raw.edges[i];
    assert.deepEqual([e.i, e.a, e.b, e.cls, e.name, e.one, e.hw, e.speed], [i, a, b, cls, name, one, hw / 10, speed]);
    return e.main !== raw.edges[i][7];
  });
  assert.ok(changed.length === 2 && changed.every((e) => !e.main && e.cls === 6 && e.pts.some(([x, z]) => x > 490 && x < 520 && z > 200 && z < 330)), 'the drives of the two mansions, behind their gates');
  assert.deepEqual(places, read('places')); // and what was read is left alone
});

test('no cars and no buses go through Vasilissis Olgas', () => {
  const flow = new Flow(nav), quiet = nav.edges.filter((e) => street(e) === 'Βασιλίσσης Όλγας');
  for (const e of nav.edges) if (e.main && e.cls <= 4) for (const dir of e.one ? [1] : [1, -1]) for (const k of flow.goes(e, dir)) assert.ok(!quiet.some((q) => k === q.i || k === -1 - q.i), `${street(e)} ${e.i}`);
  for (const e of quiet) assert.ok(!flow.fits(e, 1, false) && !flow.fits(e, 1, true));
});

test('from anywhere a cab gets to each of the doors, stops beside it, and gets away again', () => {
  const from = [[73, 40], [-610, -900], [1100, -80], [900, 900], [-500, 1300], [560, -330], [-60, 380], [450, 629], [-150, 620], [-2100, -330], [2010, -1298], [-400, -2000]];
  assert.equal(new Set(nav.places.famous.map((f) => f[1])).size, nav.places.famous.length);
  assert.equal(nav.places.famous.length, places.famous.length + DOORS.length + PLACES.length);
  for (const [, en, name, , , px, pz, off, walk = []] of [...DOORS, ...PLACES]) {
    const f = row(en), D = end(f);
    assert.equal(street(D.e), name);
    assert.ok(D.e.main && nav.at(D.e, D.s, 1)[0] === D.x || Math.hypot(nav.at(D.e, D.s, 1)[0] - D.x, nav.at(D.e, D.s, 1)[1] - D.z) < 0.2);
    assert.deepEqual([D.px, D.pz, f[7]], [px, pz, off]);
    for (const [x, z] of from) {
      const w = ways.plan(cab(x, z), D);
      assert.ok(w && w.dist < 2 * Math.hypot(x - D.x, z - D.z) + 2000, `${en} from ${x}, ${z}: ${w?.dist}`);
      assert.ok(w.legs.every((l) => l.e.main || l.e === D.e), `${en}: over a street that is closed to cabs`);
    }
    const [, , dx, dz] = nav.at(D.e, D.s, 1), o = nav.nearest(-610, -950, 100, (e) => e.main && e.cls < 4);
    assert.ok(ways.plan({ x: D.x, z: D.z, h: Math.atan2(dz, dx) }, { x: o.x, z: o.z, px: o.x, pz: o.z, e: o.e, s: o.s, en: '' }), `away from ${en}`);
    // on foot: off the road from the first point on, and to the door
    for (let k = 1; k < walk.length; k++) for (let t = 0; t <= 1; t += 0.1) {
      const x = walk[k - 1][0] + (walk[k][0] - walk[k - 1][0]) * t, z = walk[k - 1][1] + (walk[k][1] - walk[k - 1][1]) * t, on = nav.nearest(x, z, 8, (e) => e.main && e.cls < 6);
      assert.ok(!on || on.d > on.e.hw, `${en}: on ${on && street(on.e)} at ${x.toFixed()}, ${z.toFixed()}`);
    }
    assert.ok(walk.length ? Math.hypot(walk[0][0] - D.x, walk[0][1] - D.z) < 12 : Math.hypot(px - D.x, pz - D.z) < 82, `${en}: the door is far from the cab`);
  }
});

test('nobody asks for the Zappeion, and nobody hears the same places all the time', async () => {
  const kept = {};
  globalThis.localStorage = { getItem: (k) => kept[k] ?? null, setItem: (k, v) => (kept[k] = v) };
  globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {} });
  globalThis.location ??= new URL('http://localhost/?q=light');
  const { Fares } = await import('./fares.js'), car = cab(73, 40), said = new Set(), f = Object.create(Fares.prototype);
  Object.assign(f, { g: { nav, car, sound: { recorded: (t) => said.has(t) } }, ways, p: { voice: 'anna' }, done: 9, good: 9, lately: [], tourist: true });
  const went = Array.from({ length: 300 }, () => f.destination());
  assert.ok(!went.some((d) => SIGHTS.includes(d.en)) && places.famous.some((p) => SIGHTS.includes(p[1])));
  went.forEach((d, i) => assert.ok(!went.slice(Math.max(0, i - 12), i).some((q) => q.en === d.en), `${d.en} again so soon`));
  assert.ok(new Set(went.map((d) => d.en)).size > 40);
  assert.equal(JSON.parse(kept['tarifas-lately']).length, 24);
  // few within reach: the ones asked for longest ago, and never the same twice in a row
  Object.assign(f, { good: 0, lately: [] });
  const near = Array.from({ length: 40 }, () => f.destination().en);
  near.forEach((d, i) => assert.notEqual(d, near[i - 1]));
  // what is recorded is said, and until then the greeting that is heard at least
  const law = PLACES.find((p) => p[1] === 'the Law School')[0], ask = () => { for (let i = 0; i < 2000; i++) { const d = f.destination(); if (d.en === 'the Law School') return d.ask; } };
  Object.assign(f, { good: 3, lately: [] }); // it is 650 metres away
  assert.deepEqual(ask(), [asks(law)[0], asksEn('the Law School')]);
  said.add(asks(law)[1]);
  assert.equal(ask()[0], 'Γεια σας, πάμε στη Νομική;');
});

test('a beginner is not sent far, by road and not only on the map', async () => {
  const { Fares } = await import('./fares.js'), from = [[73, 40], [-610, -900], [900, 900], [-500, 1300], [560, -330], [-400, -2000]].map(([x, z]) => cab(x, z)), far = [];
  for (const car of from) for (let i = 0; i < 25; i++) {
    const f = Object.assign(Object.create(Fares.prototype), { g: { nav, car, sound: { recorded: () => false } }, ways, p: { voice: 'anna' }, done: 0, good: 0, lately: [], tourist: false });
    far.push(ways.plan(car, f.destination()).dist);
  }
  far.sort((a, b) => a - b);
  assert.ok(far[0] > 300 && far[Math.floor(far.length * 0.8)] < 1100 && far.at(-1) < 2200, `${far[0]} ${far[Math.floor(far.length * 0.8)]} ${far.at(-1)}`);
});
test('the first ride of all is a short one from every place where a shift starts, and after the second one in three or four goes far out', async () => {
  const { Fares } = await import('./fares.js'), { SPAWNS } = await import('../../server/spawns');
  const rides = (done, times) => SPAWNS.flatMap(([name, x, z]) => Array.from({ length: times }, () => {
    const car = cab(x, z), to = Object.assign(Object.create(Fares.prototype), { g: { nav, car, sound: { recorded: () => false } }, ways, p: { voice: 'anna' }, done, good: done, lately: [], tourist: false }).destination();
    const w = ways.plan(car, to), dx = to.x - car.x, dz = to.z - car.z;
    return { name, to, dist: w.dist, round: w.back || w.turns[0]?.kind === 'back' || dx * Math.cos(car.h) + dz * Math.sin(car.h) < -0.51 * Math.hypot(dx, dz) };
  }));
  const first = rides(0, 8), next = rides(2, 12), far = next.filter((r) => r.dist > 3000);
  for (const [name] of SPAWNS) { const l = first.filter((r) => r.name === name).map((r) => r.dist).sort((a, b) => a - b); assert.ok(l[4] < 1350 && l.at(-1) < 2200, `${name}: ${l.map(Math.round)}`); } // from Μεταξουργείο one in six is 1210 or 1301: with 1200 here one run in thirty failed
  assert.ok(first.filter((r) => r.round).length < first.length * 0.1, 'and nobody has to turn the cab round first'); // from the Acropolis Museum there may be nothing else
  assert.ok(far.length > next.length * 0.17 && far.length < next.length * 0.45, `${far.length} of ${next.length}`);
  assert.ok(far.every(({ to }) => Math.hypot(to.x, to.z) > 1700), 'back to the centre');
});
