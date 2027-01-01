// The cab that drives itself, in the real streets of Athens: it gets where it was told to, minds the lights, and runs into nothing.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Hash } from '../../tools/geo.mjs';
import { Car } from '../cab/drive.js';
import { BANS } from '../cities/athens/bans.js';
import { Flow } from '../game/flow.js';
import { Nav, lightState } from '../game/nav.js';
import { Way } from '../game/way.js';
import { far, junction, toward } from './guide.js';
import { Pilot } from './pilot.js';

const read = (f) => JSON.parse(readFileSync(new URL(`../../public/map/${f}.json`, import.meta.url), 'utf8'));
const nav = new Nav().read(read('graph'), read('places')), way = new Way(nav, [['Σύνταγμα', 'Syntagma', 0, 0]]);
way.heed(BANS);
/** A cab on a street of at least so many metres with a junction at its end, where nobody else drives. good(options): which junction. */
function cab(good = () => true, { trees = [], least = 70 } = {}) {
  const flow = new Flow(nav, 0), solid = [], city = { H: () => 0, rocks: null, around: () => [{ walls: new Hash(12), solid, d: null }] }, told = [];
  for (const e of nav.edges) {
    if (!e.main || e.cls > 4 || !e.name || e.len < least || !flow.leads(e, 1)) continue;
    const car = new Car(city, nav), [x, z, dx, dz] = nav.at(e, 8), off = e.fwd.at(-1), pilot = new Pilot({ car, nav, flow, way }, (...t) => told.push(t));
    car.len = 4.6, car.place(x - dz * off, z + dx * off, Math.atan2(dz, dx));
    pilot.drive(0, 0, []);
    if (!pilot.next || pilot.next.leg.e !== e || !good(pilot.next.options)) continue;
    solid.push(...trees);
    return { car, pilot, told, e };
  }
  throw new Error('no such junction');
}
/** Until done(), and for so many seconds at the most. Gives how long it took, and what went wrong. */
function run({ car, pilot }, secs, done = () => false, movers = []) {
  let t = 0, red = 0, hits = 0;
  for (; t < secs && !done(); t += 1 / 30) {
    const L = pilot.legs[pilot.i], left = () => L?.sig && L.sig.s - pilot.s - 2.3, before = left();
    car.update(1 / 30, pilot.drive(1 / 30, t, movers), 0, movers);
    hits += car.hits.length;
    if (L?.sig && L === pilot.legs[pilot.i] && before > 0 && left() <= 0 && lightState(L.sig.cl, L.sig.ph, t) === 2) red++;
  }
  return { t, red, hits };
}

test('it does not move before it is told to, and stops when it is told to', () => {
  const one = cab();
  run(one, 3);
  assert.equal(one.car.v, 0);
  one.pilot.go(), run(one, 3);
  assert.ok(one.car.v > 2);
  one.pilot.halt(), run(one, 4);
  assert.ok(Math.abs(one.car.v) < 0.1 && one.pilot.why === 'stop');
});
test('left, straight on and right lead into that street, and what is not there is refused', () => {
  for (const side of ['left', 'ahead', 'right']) {
    const one = cab((o) => o[side] && Object.values(o).filter(Boolean).length > 1), to = one.pilot.next.options[side];
    one.pilot.go();
    assert.equal(one.pilot.turn(side), 'yes');
    const { red, hits } = run(one, 120, () => one.told.some(([w]) => w === 'turned'));
    assert.deepEqual([red, hits], [0, 0]);
    assert.equal(one.told.find(([w]) => w === 'turned')?.[1].e, to.e, side);
  }
  assert.equal(cab((o) => !o.left).pilot.turn('left'), 'no');
});
test('nobody says anything: straight on, or it waits where there is no such way', () => {
  const on = cab((o) => o.ahead && o.right), { ahead } = on.pilot.next.options;
  on.pilot.go(), run(on, 120, () => on.told.some(([w]) => w === 'turned'));
  assert.equal(on.told.find(([w]) => w === 'turned')?.[1].e, ahead.e);
  const asks = cab((o) => !o.ahead && o.left && o.right);
  asks.pilot.go(), run(asks, 120, () => asks.pilot.why === 'choose' && asks.car.v < 0.1);
  assert.equal(asks.pilot.why, 'choose');
  assert.ok(asks.pilot.before() > -0.5, 'and not in the middle of it');
});
test('it stops behind whoever stands there', () => {
  const one = cab(), [x, z, dx, dz] = one.pilot.ahead(40), wall = { x, z, h: Math.atan2(dz, dx), v: 0, len: 4.4, hw: 0.9 };
  one.pilot.go();
  const { hits } = run(one, 14, undefined, [wall]);
  assert.equal(hits, 0);
  assert.ok(Math.hypot(one.car.x - x, one.car.z - z) < 12 && one.pilot.why === 'car');
});
test('it stops at the kerb beside a place, and waits there', () => {
  const one = cab(undefined, { least: 110 }), [x, z] = nav.at(one.e, 60);
  one.pilot.go();
  assert.equal(one.pilot.pull({ x, z }, 'customer'), true);
  run(one, 40, () => one.told.some(([w]) => w === 'stopped')), run(one, 2);
  assert.ok(Math.abs(one.car.v) < 0.1 && !one.pilot.going && Math.hypot(one.car.x - x, one.car.z - z) < 11);
});
test('it goes round a tree at the corner', () => {
  const plain = cab((o) => o.right), at = [];
  plain.pilot.go(), plain.pilot.turn('right');
  run(plain, 120, () => { if (!plain.pilot.legs[plain.pilot.i].lane) at.push([plain.car.x, plain.car.z, plain.car.h]); return plain.told.some(([w]) => w === 'turned'); });
  const [x, z, h] = at[Math.floor(at.length / 2)], near = [x - Math.sin(h) * 1.15, z + Math.cos(h) * 1.15, 0.22]; // where the cab would just touch it
  const one = cab((o) => o.right, { trees: [near] });
  one.pilot.go(), one.pilot.turn('right');
  assert.equal(run(one, 120, () => one.told.some(([w]) => w === 'turned')).hits, 0);
  assert.ok(one.told.some(([w]) => w === 'turned'));
});
test('what is said', () => {
  assert.deepEqual([12, 84, 430, 1000, 1240].map(far), ['10 μέτρα', '80 μέτρα', '450 μέτρα', '1 χιλιόμετρο', '1,2 χιλιόμετρα']);
  const car = { x: 0, z: 0, h: 0 };
  assert.deepEqual([[9, 0], [0, 9], [-9, 0], [0, -9]].map(([x, z]) => toward(car, x, z)), ['μπροστά', 'δεξιά', 'πίσω', 'αριστερά']);
  const name = (e) => e, o = { left: { e: 'Σόλωνος' }, ahead: { e: 'Ακαδημίας' }, right: { e: '' } };
  assert.equal(junction({ options: o }, 61, name, 'Ακαδημίας'), 'Σε 60 μέτρα: αριστερά Σόλωνος, ευθεία, δεξιά.');
  assert.equal(junction({ options: { right: { e: 'Σόλωνος' } } }, 12, name, ''), 'Δεξιά Σόλωνος.');
});
test('it stands before the bar of a barrier, and drives on when that is up', () => {
  const it = cab((o) => o.ahead, { least: 150 }), { car, pilot, e } = it, [bx, bz, dx, dz] = nav.at(e, 90);
  pilot.going = true;
  const bar = () => { const d = (bx - car.x) * dx + (bz - car.z) * dz; return d > 0 ? [{ x: bx, z: bz, h: Math.atan2(dx, -dz), len: 2.7, hw: 0.05, v: 0, deck: 0, is: 'wall', bar: d }] : []; };
  let hits = 0, t = 0;
  for (; t < 30; t += 1 / 30) { const m = bar(); car.update(1 / 30, pilot.drive(1 / 30, t, m), 0, m), (hits += car.hits.length); }
  const left = bar()[0]?.bar;
  assert.ok(left > 2.3 && left < 7 && Math.abs(car.v) < 0.3, `${left} m before it at ${car.v}`);
  for (; t < 36; t += 1 / 30) car.update(1 / 30, pilot.drive(1 / 30, t, []), 0, []);
  assert.ok(car.v > 2 && !hits);
});
