// The chair that keeps a parking place: that no lane goes there, that it falls and stays off the parked cars, and that she is heard now and then.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { holds, meets, NEAR, passes, town } from '../../tools/seldom-places.mjs'; // first: it says what a page has
import MAP from '../cities/athens/seldom-map.js';

const { Chair, chairModels, lady } = await import('./chair.js'), { PLACE, SCOLDS } = await import('./lines.js'), { balcony, ROOM } = await import('./room.js'), { often } = await import('./seldom.js'), { dice } = await import('./paper.js');

test('nearly everywhere it stands in a free place of the row, out of every lane, under a balcony, and on few days', { timeout: 300_000 }, async () => {
  const { met, at } = MAP.chair, t = await town(), good = [];
  assert.ok(at.length > 60 && often('chair', met, 24) < 0.5);
  for (const [x, z, , rx, up, rz, rh] of at) assert.ok(up > 2 && (x - rx) * Math.cos(rh) + (z - rz) * Math.sin(rh) > 0, 'she looks down at it');
  holds('chair', at.map((p) => ROOM.chair(t.at, p))); // of the streets alone; what stands in them takes long to look at
  for (const p of at.filter((_, k) => k % 6 === 0)) good.push((await t.ready(p[0], p[1], 20)) && ROOM.chair(t.at, p) && balcony(t.at, p.slice(3))), t.forget();
  holds('chair', good), meets('chair', passes(t.nav, at, NEAR.chair), met);
});

function world(luck = () => 0) {
  const said = [], subs = [], heard = [], hold = { who: new Set() }, c = { detail: 'on', d: { solid: [14.5, 0, 0, 5.5, 0, 0], rails: [10, 3.5, 5.54] } }, things = new Set();
  const g = { car: { x: 0, z: 2.6, h: 0, v: 0 }, clock: { now: 0, frame: 0, hour: 12 }, weather: { rain: 0 }, people: { actors: [], others: [] }, city: { H: () => 0 }, nav: { offRoad: () => false }, hud: { subtitle: (...a) => subs.push(a) }, sound: { preload() {}, say: (...a) => (said.push(a), 2.5) } };
  g.city.around = () => [c];
  const st = { g, places: { city: g.city }, frame: 0, folk: { hold }, sounds: { clack: () => heard.push(1) }, things: { put: (name, x, y, z, h, o) => { const it = { name, x, y, z, h, p: 0, r: 0, ...o }; things.add(it); return it; }, set() {}, drop: (it) => things.delete(it) } };
  const s = new Chair(st, { met: 1, at: [] }, luck), q = { ...s.build([10, 0, 0, 10, 3.5, 6, -Math.PI / 2], 1, c), c };
  return { s, g, q, st, said, subs, heard, hold, run(secs, dt = 1 / 30) { for (let t = 0; t < secs; t += dt) (g.car.x += Math.cos(g.car.h) * g.car.v * dt), (g.car.z += Math.sin(g.car.h) * g.car.v * dt), s.play(q, dt); } };
}
test('a cab that passes in its lane leaves it alone, one that turns in knocks it over', () => {
  const past = world();
  past.g.car.v = 9, past.run(4);
  assert.deepEqual([past.q.down, past.heard.length], [0, 0]);
  for (const [z, h, v] of [[1, 0, 3], [-0.6, 0, 12], [4, -Math.PI / 2, 2]]) {
    const w = world();
    Object.assign(w.g.car, h ? { x: 10, z, h, v } : { x: 5, z, h, v }), w.run(3);
    assert.equal(w.q.down, 1);
    assert.equal(w.heard.length, 1);
    assert.ok(Math.abs(Math.abs(w.q.it.p) + Math.abs(w.q.it.r) - Math.PI / 2) < 1e-6, 'it lies on a side');
    assert.ok(w.q.it.x < 14.5 - 2.4, `not in the car ahead: ${w.q.it.x}`);
  }
});
test('she comes out, says one thing with its English, and goes in; not every time, not at night, and never over a passenger', () => {
  const w = world();
  Object.assign(w.g.car, { x: 5, z: 1, v: 3 }), w.run(3);
  assert.equal(w.hold.who.size, 1);
  assert.equal(w.said.length, 1);
  const [el, who, near] = w.said[0], line = PLACE.find((l) => l[0] === el);
  assert.ok(line && who === 'chrysa' && near > 0.2 && near <= 1);
  assert.deepEqual([w.subs[0][0], w.subs[0][3]], line.slice(0, 2));
  w.run(9);
  assert.deepEqual([w.hold.who.size, w.said.length], [0, 1]);
  for (const change of [{ luck: () => 0.9 }, { hour: 3 }]) {
    const n = world(change.luck);
    if (change.hour) n.g.clock.hour = change.hour;
    Object.assign(n.g.car, { x: 5, z: 1, v: 3 }), n.run(5);
    assert.deepEqual([n.q.down, n.hold.who.size, n.said.length], [1, 0, 0]);
  }
  const gone = world();
  gone.q.c.d.rails = [], Object.assign(gone.g.car, { x: 5, z: 1, v: 3 }), gone.run(5);
  assert.deepEqual([gone.q.down, gone.hold.who.size, gone.said.length], [1, 0, 0], 'the house is another one today');
  const busy = world();
  busy.g.sound.speaking = true, Object.assign(busy.g.car, { x: 5, z: 1, v: 3 }), busy.run(12);
  assert.deepEqual([busy.said.length, busy.hold.who.size], [0, 0]);
});
test('never the same line twice in a row, and nothing about a chair when it was a crate', () => {
  const r = dice(4), { s } = world(r);
  for (let n = 0, was = -1; n < 200; n++) { const k = s.pick(n % 2 ? 'crate' : 'chair'); assert.ok(k !== was && (!PLACE[k][2] || PLACE[k][2] === (n % 2 ? 'crate' : 'chair'))); was = k; }
});
test('all she says is recorded in her voice, and the models are whole', () => {
  const { lines, secs } = JSON.parse(readFileSync('public/voices/voices.json', 'utf8'));
  for (const [el, who] of Object.values(SCOLDS)) assert.ok(secs[who].out[lines.out.indexOf(el)] > 0, `node tools/talk-voices.mjs --record: ${el}`);
  for (const g of Object.values(chairModels())) { assert.ok(g.index.count / 3 < 1500); for (const v of g.attributes.position.array) assert.ok(Number.isFinite(v)); }
  assert.ok(lady(dice(1)).kind[0] < 0.94);
});
