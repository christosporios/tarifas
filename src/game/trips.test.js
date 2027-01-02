import assert from 'node:assert/strict';
import { test } from 'node:test';
import { TALK } from '#talk';
import { BUSY, trip } from './trips.js';

const air = { at: [18500, 4200], night: 65, day: 50, ring: [] , }; air.at[2] = 2500;
const port = { x: 18500, z: 4200 }, town = { x: 0, z: 0 }, who = { about: 'a yoga teacher' }, none = {};
test('only a ride from or to the airport has a journey', () => {
  assert.equal(trip(town, { x: 900, z: 0 }, 12, who, none, Math.random, air), null);
  assert.match(trip(port, town, 12, who, none, Math.random, air), /landed at 1[01]:\d\d from [A-Z]/);
  assert.match(trip(town, port, 12, who, none, Math.random, air), /fly to [A-Z]\w+ at /);
});
test('their plane leaves after the ride is over, by the clock of the city', () => {
  for (const d of [0, 0.5, 0.999]) {
    const [h, m] = trip(town, port, 12, who, none, () => d, air).match(/at (\d+):(\d+)/).slice(1).map(Number), left = (h + m / 60 - 12 + 24) % 24;
    assert.ok(left > 12 && left < 20, `${left} hours`); // 25 km of road at 50 km/h are half an hour of ours, and that is twelve of theirs
  }
});
test('it fits who they are', () => {
  assert.match(trip(port, town, 9, { about: 'a teacher from Leeds' }, { tourist: true }, Math.random, air), /from Manchester and are here/);
  assert.match(trip(port, town, 9, { about: 'down from his village' }, none, Math.random, air), /Chios, where their village is/);
  assert.match(trip(town, port, 9, who, { own: true }, Math.random, air), /suits who they are/);
  for (const is of new Set(TALK.people.map((p) => p.is))) assert.ok(TALK.people.some((p) => p.is === is && !BUSY.test(p.about)), `${is}: somebody can stand at the airport`);
  for (let i = 0; i < 300; i++) for (const old of [true, false]) for (const [a, b] of [[town, port], [port, town]]) assert.ok(trip(a, b, 9, who, { old }, Math.random, air).length < 520);
});
