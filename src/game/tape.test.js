// What is kept of a ride for its clip, and which part of it is picked.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LONG, Tape, linesOf, seconds, trim } from './tape.js';

const voice = (duration) => ({ duration }), mic = (secs) => [new Int16Array(16000 * secs).fill(5000)];
const set = () => Object.assign(new Tape(), { on: true, road: [{ t: 0 }, { t: 1 }] });
/** One exchange: how long each of them speaks, and its marks. */
function talk(t, { asks, mine = 4, answer = 5, worth = 1, text = 'x' }) {
  if (asks) t.says(asks, 'id').push(voice(3));
  const take = t.heard(text, mic(mine));
  t.mark(worth);
  t.put({ who: 'p', text: 're ' + text, sound: answer ? [voice(answer)] : [], gap: 0, read: true });
  t.done(take);
}
const words = (t) => t.cut()?.lines.map((l) => l.text);

test('the best of a ride is the exchange with the best marks, with the question before it', () => {
  const t = set();
  talk(t, { asks: 'q1', text: 'a', worth: 0.3 });
  talk(t, { asks: 'q2', text: 'b', worth: 2.4 });
  talk(t, { asks: 'q3', text: 'c', worth: 1.9 });
  assert.deepEqual(words(t), ['q2', 'b', 're b']);
  assert.equal(t.cut().worth, 2.4);
});
test('neighbours come along while they are about the same thing, are fair, and fit', () => {
  const t = set();
  talk(t, { asks: 'q1', text: 'a', worth: 1 });
  talk(t, { text: 'b', worth: 2 });
  talk(t, { text: 'c', worth: 0.2 });
  assert.deepEqual(words(t), ['q1', 'a', 're a', 'b', 're b']);
  const long = set();
  talk(long, { asks: 'q1', text: 'a', worth: 1, mine: 9, answer: 9 });
  talk(long, { text: 'b', worth: 2, mine: 9, answer: 9 });
  assert.deepEqual(words(long), ['re a', 'b', 're b']); // what they had just said is where it begins
});
test('without room the question before it stays out', () => {
  const t = set();
  talk(t, { asks: 'q', text: 'a', worth: 2, mine: 14, answer: 14 });
  assert.deepEqual(words(t), ['a', 're a']);
  assert.ok(t.cut().lines.reduce((n, l) => n + seconds(l), 0) <= LONG);
});
test('no clip of a dull ride, of one with hatred in it, or of one where the answer could only be read', () => {
  const dull = set(), mean = set(), silent = set();
  talk(dull, { asks: 'q', worth: 1.4 });
  talk(mean, { asks: 'q', worth: 2.9 });
  mean.mark(0, true);
  talk(mean, { worth: 2.9 });
  talk(silent, { asks: 'q', worth: 2.9, answer: 0 });
  assert.deepEqual([dull.cut(), mean.cut(), silent.cut()], [null, null, null]);
});
test('whoever tries it out gets one of any talk', () => {
  const t = Object.assign(set(), { good: 0 });
  talk(t, { asks: 'q', text: 'a', worth: 0 });
  talk(t, { text: 'b', worth: 0 });
  assert.deepEqual(words(t), ['q', 'a', 're a', 'b', 're b']);
});
test('an answer that was broken off is not in it, and what follows does not count as its neighbour', () => {
  const t = set();
  talk(t, { asks: 'q', text: 'a', worth: 1 });
  t.heard('b', mic(3)), t.mark(3), t.stop();
  talk(t, { text: 'c', worth: 2 });
  assert.deepEqual(words(t), ['re a', 'c', 're c']);
});
test('directions are not part of the talk, a recorded word in the middle of an answer is', () => {
  const t = set();
  assert.equal(t.says('Δεξιά στη Σταδίου'), undefined);
  const take = t.heard('a', mic(3)), sound = t.says('Σοβαρά;');
  t.mark(2);
  t.done(take);
  assert.equal(t.cut(), null); // its recording has not arrived yet
  sound.push(voice(1));
  assert.deepEqual(words(t), ['a', 'Σοβαρά;']);
});
test('where no clip can be made nothing is kept', () => {
  const t = new Tape();
  assert.equal(t.says('q', 'id'), undefined);
  talk({ ...t, says: () => [], heard: t.heard.bind(t), mark: t.mark.bind(t), put: t.put.bind(t), done: t.done.bind(t) }, { worth: 3 });
  t.drive(0.1, { x: 0, z: 0, v: 9 }, [], 0);
  assert.deepEqual([t.takes.length, t.last, t.road.length], [0, null, 0]);
});
test('it holds no more than a minute and a half of sound, and the best of it stays', () => {
  const t = set();
  talk(t, { asks: 'q', text: 'best', worth: 3, mine: 8, answer: 8 });
  for (let i = 0; i < 12; i++) talk(t, { asks: 'q' + i, text: 'n' + i, worth: 0.5, mine: 8, answer: 8 });
  assert.ok(t.takes.length < 8);
  assert.deepEqual(words(t), ['q', 'best', 're best']);
});
test('the silence around what the driver said goes', () => {
  const pcm = new Int16Array(16000 * 4);
  pcm.fill(3000, 16000, 32000);
  assert.ok(Math.abs(trim([pcm.subarray(0, 20000), pcm.subarray(20000)]).length / 16000 - 1.34) < 0.05);
  assert.equal(trim([new Int16Array(16000)]).length, 0);
});
test('of the road the last half minute stays, and of a cab that stands only the moment it stops', () => {
  const t = set();
  t.road = [];
  const car = { x: 0, z: 0, h: 0, v: 10 }, other = { x: 20, z: 0, h: 0, v: 5 }, far = { x: 900, z: 0, h: 0, v: 5 };
  for (let i = 0; i < 60 * 60; i++) (car.x += 10 / 60), t.drive(1 / 60, car, [other, far], i);
  assert.ok(t.road.at(-1).t - t.road[0].t > 34 && t.road.length < 480);
  assert.deepEqual([t.road.at(-1).cars.length], [Math.abs(other.x - car.x) < 170 ? 1 : 0]);
  const before = t.road.length;
  car.v = 0;
  for (let i = 0; i < 20 * 60; i++) t.drive(1 / 60, car, [], i);
  assert.ok(t.road.length - before <= 15);
});
