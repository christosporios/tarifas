import assert from 'node:assert/strict';
import { test } from 'node:test';

globalThis.location = new URL('http://localhost/?q=light');
globalThis.matchMedia = () => ({ matches: false, addEventListener() {} });
globalThis.localStorage = { getItem: () => null, setItem() {} };

const { Fares } = await import('./fares.js');

function cab(recorded = true, plain = true) {
  const said = [], R = { p: { voice: 'anna' }, tourist: false, dest: { ask: [] } };
  const f = Object.create(Fares.prototype);
  Object.assign(f, {
    ride: R,
    heard: [],
    known: [],
    talk: { plain },
    tell: (line) => said.push(line),
    g: {
      car: { v: 0, x: 0, z: 0 },
      clock: { hour: 12 },
      weather: { rain: 0 },
      nav: { places: { famous: [] } },
      sound: { recorded: () => recorded },
    },
  });
  return { f, R, said };
}

test('free players get the existing two-button chat', (t) => {
  let calls = 0;
  t.mock.method(Math, 'random', () => [0.99, 0][calls++ % 2]);
  const { f, R, said } = cab();
  f.startTalk();
  assert.equal(said.length, 1);
  assert.equal(R.ask.length, 2);
  assert.ok(R.ask.every(([mine, reply]) => mine.length && reply.length));
});

test('paid players keep the same two-button chat', (t) => {
  let calls = 0;
  t.mock.method(Math, 'random', () => [0.99, 0][calls++ % 2]);
  const { f, R } = cab(true, false);
  f.startTalk();
  assert.equal(R.ask.length, 2);
});
