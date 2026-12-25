// The finer cab: how much better it is, and when it comes and goes.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Better } from './better.js';
import { Car, TUNES } from './drive.js';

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
