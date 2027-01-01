import assert from 'node:assert/strict';
import { test } from 'node:test';
import { battery } from './battery.js';
import { Pace } from './pace.js';

test('it says when the battery is low, once, and when it is being charged', async () => {
  const b = Object.assign(new EventTarget(), { charging: false, level: 0.21 }), said = [], now = (o, e) => (Object.assign(b, o), b.dispatchEvent(new Event(e)));
  await battery((on) => said.push(on), { getBattery: async () => b });
  assert.deepEqual(said, []);
  now({ level: 0.19 }, 'levelchange'), now({ level: 0.18 }, 'levelchange');
  assert.deepEqual(said, [true]);
  now({ charging: true }, 'chargingchange');
  assert.deepEqual(said, [true, false]);
});

test('a browser that does not say, or refuses, changes nothing', async () => {
  const never = () => assert.fail();
  await battery(never, {}), await battery(never, { getBattery: () => Promise.reject(new Error('no')) });
});

/** A screen of so many ms a picture that shows all it is asked to: how many pictures a second it was in the last ten seconds. */
function runs(pace, beat, secs, page = 4) {
  let t = (runs.t ??= 0), n = 0, then = 0;
  for (const end = t + secs * 1000; t < end; t += beat) if (pace.due(t)) then && pace.adapt(t - then, page), (then = t), t > end - 1e4 && n++;
  runs.t = t;
  return n / 10;
}
const near = (x, y) => assert.ok(Math.abs(x - y) < 2, `${x}, not ${y}`);

test('with a low battery a phone shows 30 and tries no more, and has back what it had once it is charged', () => {
  for (const [beat, all] of [[16.67, 60], [8.33, 120]]) for (const page of [4, 12]) {
    const pace = new Pace({ slow: 34 }, 1, { rescale() {}, keep() {}, lower() {}, higher() {}, tires() {} });
    near(runs(pace, beat, 20, page), all);
    pace.save(true);
    near(runs(pace, beat, 20, page), 30), near(runs(pace, beat, 300, page), 30);
    pace.save(false);
    near(runs(pace, beat, 20, page), all);
  }
});

test('one that was held to 30 before is so afterwards, and may try again', () => {
  const pace = new Pace({ slow: 34 }, 1, { rescale() {}, keep() {}, lower() {}, higher() {}, tires() {} });
  runs(pace, 16.67, 10), (pace.every = 2);
  pace.save(true);
  near(runs(pace, 16.67, 200), 30);
  pace.save(false);
  near(runs(pace, 16.67, 20), 30), near(runs(pace, 16.67, 80), 60);
});
