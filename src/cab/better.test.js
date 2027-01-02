// The finer cab: how much better it is, and when it comes and goes.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Better } from './better.js';
import { Ahead } from './aid.js';
import { Car, TUNES } from './drive.js';
import { GEARS, shift, turns } from './gears.js';

const FLAT = { H: () => 0, rocks: null, around: () => [] }, NONE = { gas: 0, brake: 0, steer: 0 };
const road = (tune) => Object.assign(new Car(FLAT, null), { tune: TUNES[tune] });
/** What a cab does on an empty road. */
function drive(tune, wet = 0) {
  const c = road(tune), go = (secs, input, each) => { for (let t = 0; t < secs * 60; t++) if (c.update(1 / 60, { ...NONE, ...input }, wet, []), each?.(t / 60)) return t / 60; return secs; };
  c.place(0, 0, 0);
  const pull = go(60, { gas: 1 }, () => c.v > 50 / 3.6);
  go(120, { gas: 1 });
  const top = c.v;
  c.v = 50 / 3.6;
  const from = c.x;
  go(20, { brake: 1 }, () => c.v < 0.3);
  const stop = c.x - from;
  c.place(0, 0, 0), (c.v = 20);
  let grip = 0;
  go(1.5, { steer: 1, gas: 0.6 }, () => void (grip = Math.max(grip, Math.abs(c.lateral))));
  return { pull, top, stop, grip };
}

test('the finer cab is a tenth better at everything, and no more than that', () => {
  for (const wet of [0, 1]) {
    const a = drive('plain', wet), b = drive('fine', wet), more = { pull: a.pull / b.pull, top: b.top / a.top, stop: a.stop / b.stop, grip: b.grip / a.grip };
    for (const [what, k] of Object.entries(more)) assert.ok(k > 1.05 && k < 1.18, `${what}, wet ${wet}: ${k.toFixed(3)}`);
    assert.ok(b.top < 45, 'far below what the city lets pass, 70 metres a second'); // FASTEST in server/city.ts
  }
});

test('no cab is faster than it was in its first week, which the owner wants to keep', () => {
  const secs = (kmh) => { const c = road('plain'); let t = 0; for (c.place(0, 0, 0); c.v < kmh / 3.6; t += 1 / 60) c.update(1 / 60, { ...NONE, gas: 1 }, 0, []); return t; };
  for (const [is, was] of [[secs(50), 4.25], [secs(100), 16.5], [drive('plain').top * 3.6, 116.8]]) assert.ok(Math.abs(is / was - 1) < 0.02, `${is.toFixed(2)}, it was ${was}`);
});

test('with the engine from the garage both cabs pull away sooner and go faster, the Mercedes past 190, also by hand', () => {
  const run = (tune, tuned, manual = false) => {
    const c = Object.assign(road(tune), { tuned, manual });
    let fifty = 0;
    c.place(0, 0, 0);
    for (let t = 0; t < 90 * 60; t++) {
      if (manual && c.changing <= 0 && c.gear < GEARS && turns(c.gear, c.v, c.tune.revs) > 5.2) shift(c, 1);
      c.update(1 / 60, { ...NONE, gas: 1 }, 0, []);
      if (!fifty && c.v > 50 / 3.6) fifty = t / 60;
    }
    return { fifty, top: c.v * 3.6 };
  };
  for (const manual of [false, true]) {
    const [plain, fine] = ['plain', 'fine'].map((tune) => [run(tune, false, manual), run(tune, true, manual)]);
    for (const [was, is] of [plain, fine]) assert.ok(is.fifty < was.fifty * 0.85 && is.top > was.top * 1.4, JSON.stringify([was, is]));
    assert.ok(fine[1].top > 190 && fine[1].top > plain[1].top, `${fine[1].top}`);
    assert.ok(fine[1].top / 3.6 < 60, 'the city takes nobody for a jump: it lets 70 metres a second pass'); // FASTEST in server/city.ts
  }
});

test('what looks ahead for somebody new knows of the engine', () => {
  const c = Object.assign(road('plain'), { tuned: true }), a = new Ahead(FLAT, null);
  c.place(0, 0, 0), a.look(c, { ...NONE, gas: 1 }, 0, [], 1, 2.5);
  for (const t of [0.3, 0.3, 0.3, 0.1]) c.step(t, { ...NONE, gas: 1 }, 0, []);
  assert.ok(Math.abs(a.v - c.v) < 0.1 && a.v > 4, `${a.v} ${c.v}`);
});

test('everybody else drives what they have always driven', () => {
  assert.equal(new Car(FLAT, null).tune, TUNES.plain);
  assert.deepEqual(TUNES.plain, { pull: 1, drag: 1, brake: 1, grip: 1, most: 41, revs: 1, noise: 1 });
});

test('its engine turns slower at the same speed, and still changes up', () => {
  const [a, b] = ['plain', 'fine'].map((tune) => { const c = road(tune); c.place(0, 0, 0); for (let t = 0; t < 60 * 30; t++) (c.v = 80 / 3.6), c.update(1 / 60, NONE, 0, []); return c; });
  assert.equal(a.gear, b.gear);
  assert.ok(b.rpm < a.rpm && b.rpm > 1);
});

const soon = () => new Promise((ok) => setImmediate(ok));
/** A game with nothing in it but what the finer cab asks about. */
function game(load) {
  const seen = [], g = { cabin: {}, hud: { toast: (t) => (seen.told = t) }, car: road('plain'), clock: { now: 1000 }, fares: { ride: null, talk: { can: {} } } };
  class Extras { over = 'over'; async ready() { return seen.push('made'), this; } show(on) { seen.push(on); } update() { seen.moved = true; } }
  return { g, seen, better: new Better(g, {}, load || (async () => (seen.push('fetched'), { Extras }))) };
}

test('without the pass nothing is fetched and nothing changes, also with a plain one', async () => {
  const { g, seen, better } = game();
  for (const can of [{}, { paid: { until: 9e9, fine: 0 } }, { paid: { until: 9e9 } }, { paid: null }]) (g.fares.talk.can = can), better.update(0.016), await soon();
  assert.deepEqual([...seen], []);
  assert.equal(g.car.tune, TUNES.plain);
});

test('it comes at once, and goes only when the cab stands and nobody sits in it', async () => {
  const { g, seen, better } = game();
  g.fares.talk.can = { paid: { until: 9e9, fine: 5000 } };
  better.update(0.016), better.update(0.016), await soon();
  assert.deepEqual([...seen], ['fetched', 'made', true]);
  assert.equal(g.car.tune, TUNES.fine);
  better.update(0.016);
  assert.ok(seen.moved);
  g.clock.now = 5000; // over
  g.fares.ride = {}, (g.car.v = 0), better.update(0.016), await soon();
  g.fares.ride = null, (g.car.v = 14), better.update(0.016), await soon();
  assert.equal(better.on, true);
  assert.equal(seen.told, undefined);
  g.car.v = 0, better.update(0.016), await soon();
  assert.equal(better.on, false);
  assert.equal(g.car.tune, TUNES.plain);
  assert.equal(seen.at(-1), false);
  assert.equal(seen.told, 'over', 'and says why');
  g.fares.talk.can.paid.fine = 9e9, better.update(0.016), await soon(); // bought again
  assert.deepEqual([...seen].slice(-2), [false, true], 'made only once');
});

test('behind its page in the menu the cab has everything, and goes back without a word', async () => {
  const { g, seen, better } = game();
  better.update(0.016, true), await soon();
  assert.deepEqual([...seen], ['fetched', 'made', true]);
  better.update(0.016, true), await soon();
  assert.equal(better.on, true);
  better.update(0.016, false), await soon();
  assert.equal(better.on, false);
  assert.equal(g.car.tune, TUNES.plain);
  assert.equal(seen.told, undefined, 'nothing has ended: they never had it');
  g.fares.talk.can = { paid: { until: 9e9, fine: 5000 } }; // bought after a look at it
  better.update(0.016, true), await soon();
  better.update(0.016, false), await soon();
  assert.equal(better.on, true);
  g.clock.now = 5000, better.update(0.016), await soon();
  assert.equal(seen.told, 'over');
});

test('what does not arrive is asked for again later, and the cab drives well meanwhile', async (t) => {
  let n = 0;
  t.mock.method(console, 'warn', () => {});
  const { g, better } = game(async () => { n++; throw new Error('offline'); });
  g.fares.talk.can = { paid: { until: 9e9, fine: 9e9 } };
  for (let i = 0; i < 5; i++) better.update(0.016), await soon();
  assert.equal(n, 1);
  assert.equal(g.car.tune, TUNES.fine);
  better.later = 0, better.update(0.016), await soon();
  assert.equal(n, 2);
  g.clock.now = 9e10, (better.later = 0), better.update(0.016), await soon();
  assert.equal(g.car.tune, TUNES.plain, 'and it ends like any other');
});

test('with the finer petrol every cab pulls away a little better, and is no faster in the end', () => {
  const run = (tune, finer) => { const c = Object.assign(road(tune), { finer }), at = {}; c.place(0, 0, 0); for (let t = 1; t < 60 * 90; t++) { c.update(1 / 60, { ...NONE, gas: 1 }, 0, []); for (const v of [30, 50, 100]) if (c.v > v / 3.6) at[v] ??= t / 60; } return { ...at, top: c.v }; };
  for (const tune of ['plain', 'fine']) {
    const a = run(tune, false), b = run(tune, true), tell = `${tune}: 50 km/h in ${a[50].toFixed(2)} s, with it in ${b[50].toFixed(2)}; 100 in ${a[100].toFixed(2)} and ${b[100].toFixed(2)}`;
    assert.ok(a[50] / b[50] > 1.15 && a[50] / b[50] < 1.25, tell);
    assert.ok(a[100] / b[100] < 1.15, tell), assert.ok(Math.abs(a.top - b.top) < 0.05, tell);
  }
});
test('without any petrol it rolls to a stop, and the pedal does nothing', () => {
  const c = Object.assign(road('plain'), { dry: true });
  c.place(0, 0, 0), (c.v = 14);
  for (let t = 0; t < 60 * 40; t++) c.update(1 / 60, { ...NONE, gas: 1 }, 0, []);
  assert.ok(Math.abs(c.v) < 0.1 && c.x > 60 && c.x < 110, `${c.v} m/s after ${c.x} m`);
  const back = Object.assign(road('plain'), { dry: true });
  back.place(0, 0, 0);
  for (let t = 0; t < 60 * 3; t++) back.update(1 / 60, { ...NONE, brake: 1 }, 0, []);
  assert.ok(Math.abs(back.v) < 0.1, 'nor does it go backwards');
});

const { Garage } = await import('../game/garage.js'), { CARS, carOf, GIFT } = await import('../game/cars.js'), { MAKES } = await import('../actors/makes.js');
/** The same with a garage of their own. */
function owner() {
  const is = game(), garage = new Garage(), badges = [];
  is.g.cabin.make = (n) => badges.push(MAKES[n]);
  is.better.of = garage;
  return { ...is, garage, badges, now: () => (is.better.update(0.016), soon()) };
}
test('another car is only driven once the cab stands and nobody sits in it, also after the page was loaded again in the middle of a ride', async () => {
  const { g, better, garage, badges, now } = owner();
  garage.buy('prius3'), (g.fares.ride = {}), (g.car.v = 14), await now();
  assert.deepEqual([better.id, g.car.tune, g.car.thirst, badges], ['prius3', carOf('prius3').tune, 0.6, ['TOYOTA']]);
  garage.buy('octavia'), await now();
  g.fares.ride = null, await now();
  assert.equal(better.id, 'prius3');
  g.car.v = 0, await now(), await now();
  assert.deepEqual([better.id, g.car.tune, badges], ['octavia', carOf('octavia').tune, ['TOYOTA', 'SKODA']]);
});
test('the pass makes only its own car better: every other one drives and burns by its own numbers, with it and without', async () => {
  for (const { id, tune, thirst } of CARS) for (const fine of [0, 5000]) {
    const { g, better, seen } = game();
    better.of = { now: () => id, runs() {} }, (g.cabin.make = () => {}), (g.fares.talk.can = { paid: { until: 9e9, fine } });
    better.update(0.016), await soon(), better.update(0.016);
    assert.deepEqual([g.car.tune, g.car.thirst], id === GIFT ? [TUNES.fine, 1] : [tune, thirst], `${id}, ${fine ? 'with' : 'without'}`);
    if (carOf(id).looks) assert.deepEqual([g.car.tune, g.car.thirst], [TUNES.plain, 1], id);
    assert.equal(seen.includes(true), !!fine, 'what else it brings is in every cab');
  }
});
test('the pass begins in its own car, one may drive another meanwhile, and afterwards everybody is in theirs', async () => {
  const { g, better, garage, badges, now } = owner();
  garage.buy('prius3'), await now();
  g.fares.talk.can = { paid: { until: 9e9, fine: 5000 } };
  await now(), await now();
  assert.deepEqual([better.id, g.car.tune, badges.at(-1)], ['e213', TUNES.fine, 'MERCEDES']);
  garage.take('prius3', 5000), await now();
  assert.deepEqual([better.id, g.car.tune, g.car.thirst, better.on], ['prius3', carOf('prius3').tune, 0.6, true]);
  garage.take('e213', 5000), await now();
  assert.deepEqual([better.id, g.car.tune, g.car.thirst], ['e213', TUNES.fine, 1]);
  g.clock.now = 5000, (g.fares.ride = {}), await now();
  assert.deepEqual([better.id, g.car.tune], ['e213', TUNES.fine], 'not in the middle of a ride');
  g.fares.ride = null, await now(), await now();
  assert.deepEqual([better.id, g.car.tune, better.on, badges.at(-1)], ['prius3', carOf('prius3').tune, false, 'TOYOTA']);
  garage.take('prius3', 0), (g.clock.now = 6000), (g.fares.talk.can.paid.fine = 9e3), await now();
  assert.equal(better.id, 'e213', 'the next pass puts them into its own again');
});
test('a pass that ends in the middle of a ride leaves the sign of another cab on its wheel', async () => {
  const { g, better, garage, badges, now } = owner();
  g.fares.talk.can = { paid: { until: 9e9, fine: 5000 } };
  garage.buy('prius3', 5000), await now(), await now();
  g.clock.now = 5000, (g.fares.ride = {}), await now();
  assert.deepEqual([better.on, badges.at(-1)], [true, 'TOYOTA']);
});
