// The odd scenes of the street: how seldom they are, where, and that whoever is there goes again.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { both, holds, meets, passes, seen, STILL, town } from '../../tools/seldom-places.mjs'; // first: it says what a page has
import MAP from '../cities/athens/seldom-map.js';
import { call, SELDOM } from '../game/seldom.js';

const { dice } = await import('./paper.js'), { ROOM } = await import('./room.js'), { due, often } = await import('./seldom.js'), { neat, Witnesses, witnessModels } = await import('./witnesses.js');
const NOON = Date.UTC(2027, 3, 1, 10, 30);
/** A street with nothing in it but the scene. */
function world(hour = 12) {
  const things = new Set(), spots = [], hold = { who: new Set() }, chunks = { get: () => c }, c = { detail: 'on', d: {} };
  const g = { car: { x: 0, z: 0, h: 0, v: 0 }, clock: { now: NOON, frame: NOON, hour }, weather: { rain: 0 }, people: { actors: [], others: [] }, city: { chunks, H: () => 3 }, nav: { offRoad: () => true } };
  const st = { g, frame: 0, folk: { hold }, things: { put: (name, x, y, z, h, o) => { const it = { name, x, y, z, h, ...o }; things.add(it); return it; }, drop: (it) => things.delete(it), set() {} }, places: { y: () => 3.14, spot: (q, ...v) => spots.push(...v), nav: g.nav, vacant: () => true, parked: () => false } };
  return { st, g, c, things, spots, hold, run(s, n = 40, dt = 0.05) { for (let k = 0; k < n; k++) st.frame++, (g.clock.now = g.clock.frame += dt * 1000), (g.people.others.length = 0), s.update(dt, true); } };
}

test('a driver meets them as often as the budget says, and a place has them on few days', () => {
  const { met, at } = MAP.witnesses, p = often('witnesses', met, 11.5);
  assert.ok(p < 0.45, `on ${Math.round(p * 100)} of 100 days`);
  let n = 0;
  for (let day = 0; day < 4000; day++) for (let k = 0; k < at.length; k++) n += due('witnesses', k, day, p);
  const mean = n / 4000 / at.length;
  assert.ok(Math.abs(mean - p) < 0.01, `${mean} for ${p}`);
  assert.ok(Math.abs(mean * met * (11.5 / 24) - SELDOM.witnesses) < 0.02);
  assert.notDeepEqual(at.map((_, k) => due('witnesses', k, 7, 0.3)), at.map((_, k) => due('witnesses', k, 8, 0.3)));
});

test('nearly all of them stand on a free pavement of the map, where parked cars do not hide them from a cab', { timeout: 300_000 }, async () => {
  const t = await town(), good = [];
  for (const at of MAP.witnesses.at) {
    const [x, z] = at, street = t.nav.nearest(x, z, 40, (e) => e.main && !e.up && e.cls < 5)?.e;
    good.push(!!street && (await t.ready(x, z, 60)) && ROOM.witnesses(t.at, at) && t.at.paved(x, z) && seen(t, street, both(at)) >= STILL);
    t.forget();
  }
  holds('witnesses', good), meets('witnesses', passes(t.nav, MAP.witnesses.at), MAP.witnesses.met);
});
test('nobody stands where the map has something else today, and whoever is there is not in their own way', () => {
  const { st, things, run } = world(), s = new Witnesses(st, { met: 1, at: [[10, 5, 0]] });
  s.p = 1;
  for (const no of [{ vacant: () => false }, { parked: () => true }, { road: true }]) {
    const { st: other, g, things: none, run: go } = world(), q = new Witnesses(other, { met: 1, at: [[10, 5, 0]] });
    Object.assign(other.places, no), no.road && (g.nav.offRoad = () => false), (q.p = 1), go(q);
    assert.equal(none.size, 0);
  }
  run(s), assert.equal(things.size, 2);
  st.places.vacant = () => false, st.g.car.x = 900, run(s), st.g.car.x = 0, run(s);
  assert.equal(things.size, 2, 'back again in the same square');
});

test('the scene comes near its place at its hours, and goes when it is over or far behind', () => {
  const where = { met: 1, at: [[10, 5, 0]] };
  const { st, g, things, hold, spots, run } = world(), s = new Witnesses(st, where);
  s.p = 0, run(s);
  assert.equal(things.size, 0);
  s.p = 1, run(s);
  assert.deepEqual([[...things].map((t) => t.name).sort().join(), g.people.actors.length, hold.who.size, spots.length], ['magazine,magstand', 1, 1, 9]);
  g.clock.hour = 22, run(s);
  assert.equal(things.size, 2, 'nobody vanishes in front of the cab');
  g.car.x = 120, run(s);
  assert.deepEqual([things.size, g.people.actors.length, hold.who.size], [0, 0, 0]);
  call('witnesses'), (s.p = 0), run(s);
  assert.equal(things.size, 2, 'called up, at any hour');
  g.car.x = 900, run(s), call('');
  assert.equal(things.size, 0);
});
test('they turn after a cab that drives by, and no further than one turns one’s shoulders', () => {
  const { st, g, run } = world(), s = new Witnesses(st, { met: 1, at: [[10, 5, 0]] });
  s.p = 1, run(s);
  const [w] = g.people.actors, was = w.home;
  Object.assign(g.car, { x: 14, z: 12 }), run(s, 80);
  assert.ok(w.h - was > 0.3 && w.h - was < 0.41, `${w.h - was}`);
  Object.assign(g.car, { x: 60, z: 12 }), run(s, 80);
  assert.ok(Math.abs(w.h - was) < 0.05);
});

test('what they wear and carry is light, whole and lies on the body', () => {
  for (const [name, g] of Object.entries(witnessModels())) {
    assert.ok(g.index.count / 3 < 1100, `${name}: ${g.index.count / 3} triangles`);
    for (const v of g.attributes.position.array) assert.ok(Number.isFinite(v), name);
    for (const v of g.attributes.normal.array) assert.ok(Number.isFinite(v), name);
  }
  for (let n = 0; n < 40; n++) {
    const r = dice(n);
    assert.ok(neat(true, r).kind[0] < 0.94 && neat(false, r).kind[0] > 0.94);
  }
});
