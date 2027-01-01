import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hold, place, roomiest, shortest, twin } from './towns.js';

test('the city with the most room, and none that is nearly full', () => {
  assert.deepEqual(roomiest({ athens: 0, thessaloniki: 14 }, 'athens'), { id: 'thessaloniki', free: 14 });
  assert.deepEqual(roomiest({ athens: 9, thessaloniki: 0 }, 'thessaloniki'), { id: 'athens', free: 9 }, 'and the other way round');
  assert.equal(roomiest({ athens: 0, thessaloniki: 2 }, 'athens'), null, 'the last seats are gone by the time they get there');
  assert.equal(roomiest({ athens: 30 }, 'athens'), null, 'the one they are in is none');
  assert.equal(roomiest({ atlantis: 30 }, 'athens'), null, 'one that this page does not know');
  assert.equal(roomiest(null, 'athens'), null, 'nobody answered');
});

test('with no room anywhere, the other city and how many wait there', () => {
  const said = { athens: 0, thessaloniki: 0, queue: { athens: 318, thessaloniki: 79 } };
  assert.deepEqual(shortest(said, 'athens'), { id: 'thessaloniki', queue: 79 });
  assert.deepEqual(shortest(said, 'thessaloniki'), { id: 'athens', queue: 318 }, 'also when it is the longer one: whoever wants that city wants to know');
  assert.equal(shortest({ athens: 0, queue: { athens: 318 } }, 'athens'), null, 'there is no other one, or it does not answer');
  assert.equal(shortest({ athens: 0, thessaloniki: 0 }, 'athens'), null, 'a server from before');
  assert.equal(shortest(null, 'athens'), null);
  assert.equal(roomiest(said, 'athens'), null, 'the queues are no city with room');
});

test('the second Athens is no other city', () => {
  const free = { athens: 0, athens2: 90, queue: { athens: 300, athens2: 0 } };
  assert.deepEqual([roomiest(free, 'athens'), shortest(free, 'athens'), roomiest({ athens: 90, athens2: 0 }, 'athens2')], [null, null, null]);
});
test('from Thessaloniki one goes over to the second Thessaloniki, never to an Athens by itself', () => {
  const free = { athens: 0, athens2: 90, thessaloniki: 0, thessaloniki2: 90, queue: { athens: 300, athens2: 0, thessaloniki: 140, thessaloniki2: 0 } };
  assert.equal(twin(free, 'thessaloniki', 1), 'thessaloniki2');
  assert.equal(twin({ ...free, thessaloniki2: 0, queue: { ...free.queue, thessaloniki2: 140 } }, 'thessaloniki', 1), null);
  assert.deepEqual(roomiest(free, 'thessaloniki'), { id: 'athens2', free: 90 });
});
test('from the queue of one Athens into the other: as many as there are seats, and then until both are equally long', () => {
  const go = (free, mine, theirs, here = 'athens', to = 'athens2') => Array.from({ length: mine }, (_, i) => twin({ [here]: 0, [to]: free, queue: { [here]: mine, [to]: theirs } }, here, i + 1)).filter(Boolean).length;
  assert.equal(go(135, 100, 0), 100, 'room for all of them');
  assert.equal(go(135, 335, 0), 235, 'the first 135 drive at once, and of the other 200 the last hundred go');
  assert.equal(go(0, 300, 100), 100, 'both are 200 long then');
  assert.equal(go(0, 110, 100), 0, 'not for a few places');
  assert.equal(go(2, 10, 0), 0, 'the last seats are gone by the time they get there');
  assert.equal(go(0, 100, 300), 0);
  assert.equal(go(50, 40, 0, 'athens2', 'athens'), 40, 'and the other way round');
});
test('nobody is further back in the other queue than they were in this one', () => {
  for (const [mine, theirs] of [[150, 124], [180, 124], [300, 100], [250, 0]]) {
    const free = { athens: 0, athens2: 0, queue: { athens: mine, athens2: theirs } }, gone = Array.from({ length: mine }, (_, i) => i + 1).filter((p) => twin(free, 'athens', p));
    assert.ok(gone[0] > theirs + gone.length, `${mine} and ${theirs}: also the last of them to arrive`);
  }
  assert.equal(twin({ athens: 0, athens2: 0, queue: { athens: 150, athens2: 124 } }, 'athens', 6), null, 'the sixth stays the sixth');
});
test('a few stay in the queue when the others go over', () => {
  const gone = (mine, seats, keep) => Array.from({ length: mine }, (_, i) => i + 1).filter((p) => twin({ athens: 0, athens2: seats, queue: { athens: mine, athens2: 0 }, keep }, 'athens', p));
  assert.deepEqual(gone(31, 170, { athens: 15 }), Array.from({ length: 16 }, (_, i) => i + 1), 'the first ones');
  assert.deepEqual([gone(12, 170, { athens: 15 }).length, gone(31, 170, {}).length], [0, 31]);
});
test('whoever waits on a server that is closed goes over, wherever they stand', () => {
  const free = { thessaloniki2: 0, queue: { thessaloniki2: 50 }, closed: ['thessaloniki'] };
  assert.deepEqual([twin(free, 'thessaloniki', 1), twin(free, 'thessaloniki', 40), twin(free, 'thessaloniki', null)], ['thessaloniki2', 'thessaloniki2', null]);
  assert.equal(twin({ ...free, closed: [] }, 'thessaloniki', 1), null);
  assert.equal(twin({ queue: {}, closed: ['thessaloniki'] }, 'thessaloniki', 1), null, 'the other one does not answer');
});
test('nobody goes over where there is no other server, or it does not answer', () => {
  assert.equal(twin({ patra: 90, thessaloniki: 0, queue: { patra: 0, thessaloniki: 300 } }, 'thessaloniki', 1), null);
  assert.equal(twin({ athens: 0, queue: { athens: 300 } }, 'athens', 1), null);
  assert.equal(twin({ athens: 0, athens2: 90, queue: { athens: 300, athens2: 0 } }, 'athens', null), null, 'their place is not known yet');
  assert.equal(twin(null, 'athens', 1), null);
});

test('a place in the queue of another city is there for ten minutes', () => {
  const kept = new Map();
  globalThis.sessionStorage = { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, String(v)), removeItem: (k) => kept.delete(k) };
  assert.equal(place(Date.now(), 'thessaloniki'), null);
  hold('athens');
  assert.deepEqual(place(Date.now() + 9 * 60e3, 'thessaloniki'), { id: 'athens', kept: true });
  assert.equal(place(Date.now() + 11 * 60e3, 'thessaloniki'), null, 'the city has given it away');
  assert.equal(place(Date.now(), 'athens'), null, 'they are back');
  hold(null);
  assert.equal(place(Date.now(), 'thessaloniki'), null, 'they drive');
});
