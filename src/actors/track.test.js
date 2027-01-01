import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Clock } from '../game/clock.js';
import { delay, easing, heard, settle, where } from './track.js';

/** A car in stop-and-go traffic round a bend, and how far from where it was it is drawn, in metres, at worst. every: milliseconds between two steps of the city. waits: whether we look at how far apart they are. */
function off(every, waits) {
  let ms = 0, lag = 0, late = 0, last, s = 0, most = 0;
  const clock = new Clock(() => ms, 5000), c = { track: [], ex: 0, ez: 0, eh: 0 }, was = [], v = (t) => 7 + 6 * Math.sin(t / 500), place = (s) => ({ x: 30 * Math.cos(s / 30), z: 30 * Math.sin(s / 30), h: s / 30 + Math.PI / 2 });
  for (; ms < 20_000; ms++) {
    const t = ms + 5000;
    s += v(t) / 1000, was.push(s);
    if (ms >= 70 && (ms - 70) % every === 0) { // each step is told 70 milliseconds later
      const at = t - 70, l = delay(clock, at, waits ? last : undefined), p = { t: at, ...place(was[ms - 70]), v: v(at) };
      if (last === undefined) lag = l, c.track.push(p);
      else heard(c, p, clock.frame - lag);
      late = Math.max(l, late - 1.5), (last = at);
    }
    if (ms % 16 || last === undefined) continue;
    clock.tick(0.016, ms);
    lag = easing(lag, late, 0.016);
    settle(c, where(c.track, clock.frame - lag), 0.016);
    const true_ = place(was[Math.round(clock.frame - lag - 5000)] ?? 0);
    if (ms > 6000) most = Math.max(most, Math.hypot(c.x - true_.x, c.z - true_.z));
  }
  return most;
}
test('when the city takes twice as long over a step, the cars are drawn later and not in the wrong place', () => {
  const usual = off(100, true), long = off(200, true), guessed = off(200, false);
  assert.equal(usual, off(100, false)); // nothing changes as long as it keeps time
  assert.ok(long < guessed / 2, `${long.toFixed(2)} m, and ${guessed.toFixed(2)} m if we do not wait`);
});
test('one long step does not leave them behind for good', () => {
  const clock = { now: 10_000 };
  assert.deepEqual([delay(clock, 9950), delay(clock, 9950, 9850), delay(clock, 9950, 9750), delay(clock, 9950, 9000), delay(clock, 9950, 9940)], [110, 110, 210, 310, 110]);
});

/** A car ahead that drives at 50 km/h and may stop at a red light, while the line brings nothing for a while. stops: when it begins to brake, hard: how much slower it gets in a millisecond. lost: what was said meanwhile never comes, as when the city itself stood still or another one took over. How fast it is drawn, forwards and backwards, and how far from its place it is some seconds later. */
function gap(silent, stops = Infinity, hard = 0.004, lost = false) {
  let ms = 0, lag = 0, late = 0, last, x = 0, v = 14, drawn, most = 0, least = 0, wrong = 0;
  const clock = new Clock(() => ms, 5000), c = { track: [], ex: 0, ez: 0, eh: 0 }, was = [], kept = [];
  for (; ms < 14_000; ms++) {
    if (ms > stops) v = Math.max(0, v - hard);
    (x += v / 1000), was.push([x, v]);
    if (ms >= 70 && (ms - 70) % 100 === 0) kept.push(ms - 70);
    if (ms < 6000 || ms > 6000 + silent) while (kept.length) hear(kept.shift());
    else if (lost) kept.length = 0; // if not, the line holds them back, and then all of them come at once
    if (ms % 16 || last === undefined) continue;
    clock.tick(0.016, ms), (lag = easing(lag, late, 0.016)), settle(c, where(c.track, clock.frame - lag), 0.016);
    if (ms > 5000) (most = Math.max(most, (c.x - drawn) / 0.016)), (least = Math.min(least, (c.x - drawn) / 0.016));
    (drawn = c.x), (wrong = Math.abs(c.x - was[Math.max(0, Math.round(clock.frame - lag - 5000))][0]));
  }
  return { most, least, wrong };
  function hear(at) {
    const t = at + 5000, l = delay(clock, t, last), [x, v] = was[at], p = { t, x, z: 0, h: 0, v };
    if (last === undefined) (lag = l), c.track.push(p);
    else heard(c, p, clock.frame - lag);
    (late = Math.max(l, late - 1.5)), (last = t);
  }
}
test('after a gap in the line the other cars drive to where they belong, and nobody is thrown back into the cab behind', () => {
  for (const silent of [300, 600, 1000, 2000]) for (const stops of [Infinity, 5000, 5900, 6100, 6400]) for (const hard of [0.004, 0.012]) for (const lost of [false, true]) {
    const { most, least, wrong } = gap(silent, stops, hard, lost), what = `${silent} ms${lost ? ', lost' : ''}, brakes at ${stops} by ${hard}: ${most.toFixed(1)} and ${least.toFixed(1)} m/s, ${wrong.toFixed(2)} m off`;
    assert.ok(most < 14 + 8.5, what), assert.ok(least > -2.5, what), assert.ok(wrong < 0.3, what);
  }
});
test('a car that is far from its place keeps one in a frame that takes no time, as when the menu opens', () => {
  const c = { ex: 40, ez: 0, eh: 0 }, p = { x: 1, z: 2, h: 0, v: 5 };
  settle(c, p, 0);
  assert.deepEqual([c.x, c.z], [41, 2]);
  settle(c, p, 1);
  assert.ok(Math.abs(c.x - 1) < 0.1, `${c.x}`); // and it is where it belongs soon, not at 7 m/s
});
