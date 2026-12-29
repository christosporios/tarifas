// Changing gears by hand: as fast as the automatic gearbox for whoever does it well, slower for whoever does not, and nobody goes backwards without meaning to.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Car, TUNES } from './drive.js';
import { GEARS, change, foot, put, reads, shift, slidesIn, turns } from './gears.js';

const FLAT = { H: () => 0, rocks: null, around: () => [] }, HILL = { ...FLAT, H: (x) => x * 0.12 }, NONE = { gas: 0, brake: 0, steer: 0 };
const cab = (manual, more = {}, city = FLAT) => { const c = Object.assign(new Car(city, null), { manual }, more); c.place(0, 0, 0); return c; };
const go = (c, secs, input = {}, each) => { for (let t = 0; t < secs * 60; t++) if (c.update(1 / 60, { ...NONE, ...input }, 0, []), each?.()) return t / 60; return secs; };
/** Seconds to so many km/h at full gas. up: at how many thousand turns they change up. */
const to = (kmh, c, up) => go(c, 60, { gas: 1 }, () => (up && c.changing <= 0 && turns(c.gear, c.v, c.tune.revs) > up && shift(c, 1), c.v * 3.6 > kmh));

test('whoever changes well is as fast as the automatic one, in both cabs, and has the same top speed', () => {
  for (const tune of Object.values(TUNES)) {
    for (const kmh of [50, 80, 100]) for (const up of [3.5, 4, 4.6]) {
      const k = to(kmh, cab(true, { tune }), up) / to(kmh, cab(false, { tune }));
      assert.ok(k > 0.95 && k < 1.05, `to ${kmh} at ${up}: ${k.toFixed(3)}`);
    }
    const [a, b] = [false, true].map((manual) => { const c = cab(manual, { tune }); to(999, c, manual && 4.3); return c.v; });
    assert.ok(Math.abs(a - b) < 0.3, `${a.toFixed(1)} and ${b.toFixed(1)}`);
  }
});

test('in the wrong gear it is slow: one runs into the red, the others hardly get away', () => {
  const secs = [1, 2, 3, 4, 5].map((gear) => { const c = cab(true); c.gear = gear; return to(30, c); });
  for (let g = 1; g < GEARS; g++) assert.ok(secs[g] > secs[g - 1] * 1.15, secs.join());
  const c = cab(true);
  go(c, 20, { gas: 1 });
  assert.ok(c.v * 3.6 > 33 && c.v * 3.6 < 38 && c.rpm > 5.6, `the first ends at ${(c.v * 3.6).toFixed(0)} km/h`);
});

test('a gear that would tear the engine apart does not go in with a paddle. A stick goes in, and the cab brakes hard', () => {
  const c = cab(true);
  c.gear = 3, c.v = 70 / 3.6;
  assert.equal(shift(c, -1), false);
  assert.equal(c.gear, 3);
  assert.equal(put(c, 1), true);
  go(c, 1);
  assert.ok(c.v * 3.6 < 56 && c.v > 0, `${(c.v * 3.6).toFixed(0)} km/h after a second`);
  c.gear = GEARS;
  assert.equal(shift(c, 1), null, 'there is none');
});

test('the foot off the gas in a low gear slows it down more than in a high one', () => {
  const after = [2, 3, 5].map((gear) => { const c = cab(true); c.gear = gear, c.v = 50 / 3.6; go(c, 3); return c.v; });
  assert.ok(after[0] < after[1] - 0.3 && after[1] < after[2] - 0.3, after.join());
});

test('backwards only in reverse, and into that only when it stands', () => {
  const c = cab(true);
  go(c, 5, { brake: 1 });
  assert.equal(c.v, 0, 'the brake only brakes');
  c.v = 8;
  assert.equal(put(c, -1), false);
  c.v = 0, shift(c, -1);
  assert.equal(c.gear, 0);
  go(c, 2, { gas: 1 });
  assert.ok(c.v === 0 && c.rpm > 4, 'in neutral it only roars');
  shift(c, -1);
  assert.equal(shift(c, -1), null);
  go(c, 3, { gas: 1 });
  assert.ok(c.v < -4 && c.v > -7.1);
  assert.ok(c.braking === false);
  go(c, 2, { brake: 1 });
  assert.equal(c.v, 0, 'and it stops there');
});

test('on a hill it stands with the brake, and drives off in the first', () => {
  const c = cab(true, {}, HILL);
  go(c, 3, { brake: 1 });
  assert.ok(Math.abs(c.travel) < 0.05);
  go(c, 4, { gas: 1 });
  assert.ok(c.v > 3);
});

test('the dial says which gear it is, and when it is time for another', () => {
  const says = (gear, kmh, gas = 1, manual = true) => reads({ manual, gear, v: kmh / 3.6, tune: TUNES.plain }, gas);
  assert.deepEqual([says(1, 5), says(1, 29), says(3, 20), says(5, 100), says(0, 0), says(-1, 0)], ['1', '1▲', '3▼', '5', 'N', 'R']);
  assert.deepEqual([says(3, 40, 1, false), says(1, -4, 1, false), reads({ gear: -1, v: 0 }), reads({ gear: 0, v: 0 })], ['D3', 'R', 'R', 'D1'], 'automatic, and in the film of a ride');
});

test('put down somewhere else it is in the first, or where the stick is', () => {
  const c = cab(true);
  c.gear = 4, c.place(0, 0, 0);
  assert.equal(c.gear, 1);
  c.lever = 0, c.place(0, 0, 0);
  assert.equal(c.gear, 0);
});

// ---- with a clutch
const three = (more, city) => { const c = cab(true, more, city); foot(c, 0); return c; };
/** The pedal goes down, a gear in, and it comes up again within so many seconds. */
const into = (c, gear, secs, input) => { foot(c, 1), change(c, 0, gear); let t = 0; go(c, 0.1, input); go(c, secs, input, () => (foot(c, Math.max(0, 1 - (t += 1 / 60) / secs)), false)); foot(c, 0); };

test('with a clutch no gear goes in without it, out of one it always goes, and the stick that waits in a gear goes in with the pedal', () => {
  const c = three();
  assert.equal(c.gear, 0, 'it begins in neutral');
  assert.deepEqual([change(c, 1), c.gear, change(c, 0, 2), c.gear, c.wants], [false, 0, false, 0, 2]);
  assert.equal(slidesIn(c), false);
  foot(c, 1);
  assert.deepEqual([slidesIn(c), c.gear, slidesIn(c)], [true, 2, false]);
  foot(c, 0);
  assert.deepEqual([change(c, 0, 0), c.gear, c.wants], [true, 0, null]);
  foot(c, 1), c.v = 8;
  assert.deepEqual([change(c, 0, -1), c.gear], [false, 0], 'no reverse while it rolls');
  c.v = 0, assert.ok(slidesIn(c) && c.gear === -1, 'but as soon as it stands');
  assert.equal(change(c, -1), null);
});
test('let up slowly it rolls off without gas, let go at once it dies, and the pedal brings it back', () => {
  const slow = three(), fast = three();
  into(slow, 1, 3), go(slow, 3);
  assert.ok(!slow.stalled && slow.v > 0.6 && slow.v < 2.2, `${slow.v}`);
  into(fast, 1, 0.05), go(fast, 1);
  assert.ok(fast.stalled && fast.told === 'died' && fast.v < 0.3 && fast.rpm < 0.2);
  go(fast, 1, { gas: 1 }), assert.ok(fast.v < 0.3, 'dead, the gas does nothing');
  foot(fast, 1), go(fast, 1), assert.ok(!fast.stalled && fast.told === 'runs' && fast.rpm > 0.7);
  into(fast, 1, 0.4, { gas: 0.6 }), go(fast, 1, { gas: 0.6 }), assert.ok(!fast.stalled && fast.v > 1.5);
});
test('whoever stops in gear kills it, and whoever steps on the clutch does not', () => {
  for (const down of [false, true]) {
    const c = three();
    c.gear = 3, c.v = 12, foot(c, down ? 1 : 0), go(c, 4, { brake: 0.7 });
    assert.deepEqual([c.stalled, c.v], [!down, 0]);
  }
});
test('with the clutch down the engine roars and pushes nothing, and on a hill nobody rolls back before it pulls', () => {
  const c = three({}, HILL);
  foot(c, 1), change(c, 0, 1), go(c, 2, { gas: 1 });
  assert.ok(c.rpm > 5 && Math.abs(c.travel) < 0.05, `${c.rpm} ${c.travel}`);
  into(c, 1, 1, { gas: 0.7 }), go(c, 2, { gas: 0.7 });
  assert.ok(c.v > 2 && !c.stalled);
  const back = three();
  into(back, -1, 1, { gas: 0.4 }), go(back, 6, { gas: 1 });
  assert.ok(back.v < -5 && back.v > -7.1, `${back.v}`);
});
test('with a clutch it is never faster than the automatic one, and hardly slower for whoever does it well', () => {
  for (const tune of Object.values(TUNES)) {
    const c = three({ tune }), auto = cab(false, { tune });
    let t = 0, since = 9;
    foot(c, 1), change(c, 0, 1);
    const secs = go(c, 60, { gas: 1 }, () => ((since += 1 / 60), turns(c.gear, c.v, tune.revs) > 4 && since > 1 && c.gear < 5 && (since = 0, foot(c, 1), change(c, 1)), since > 0.15 && foot(c, 0), c.v * 3.6 > 80));
    const k = secs / to(80, auto);
    assert.ok(k > 0.98 && k < 1.12, k.toFixed(3));
  }
});
test('no clutch: nothing of this', () => {
  const c = cab(true);
  go(c, 3), assert.deepEqual([c.stalled, c.gear, c.told], [false, 1, null]);
  foot(c, 0), foot(c, null), assert.equal(c.gear, 1, 'switched off again it is in the first');
});
