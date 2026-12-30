// The organ grinder: where, how it looks, and that the tune is the same for all, fetched near it and let go.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { holds, meets, NEAR, passes, town } from '../../tools/seldom-places.mjs'; // first: it says what a page has
import MAP from '../cities/athens/seldom-map.js';

const { EDGE, laternaModels, LONG, Tune } = await import('./laterna.js'), { ROOM } = await import('./room.js'), { often } = await import('./seldom.js');

test('it stands at a kerb that cabs drive past, nearly everywhere clear of trees and posts, and not every day', { timeout: 300_000 }, async () => {
  const { met, at } = MAP.laterna, t = await town(), good = [];
  assert.ok(at.length >= 6 && often('laterna', met, 11) < 0.5);
  for (const p of at) good.push((await t.ready(p[0], p[1], 20)) && ROOM.laterna(t.at, p)), t.forget();
  holds('laterna', good), meets('laterna', passes(t.nav, at, NEAR.laterna), met);
});

test('the organ is whole, and light for all that hangs on it', () => {
  for (const [name, g] of Object.entries(laternaModels())) {
    assert.ok(g.index.count / 3 < 7000, `${name}: ${g.index.count / 3} triangles`);
    for (const a of ['position', 'normal']) for (const v of g.attributes[a].array) assert.ok(Number.isFinite(v), name);
  }
});

/** A page with sound that counts what is started and stopped. */
function page() {
  const log = [], param = () => ({ value: 0, setTargetAtTime(v) { this.value = v; } }), node = (o) => ({ connect: (n) => n, disconnect() {}, ...o });
  const A = { currentTime: 10, createGain: () => node({ gain: param() }), createStereoPanner: () => node({ pan: param() }), createBiquadFilter: () => node({ frequency: param() }),
    createBufferSource: () => node({ start: (t, at) => log.push(at), stop: () => log.push('stop') }) };
  const s = { A, bus: {}, s: { speaking: false }, car: { x: 0, z: 0 }, where: (x, z, loud, reach) => { const d = Math.hypot(x - s.car.x, z - s.car.z); return [loud / (1 + (d / reach) ** 2), 0]; } };
  return { s, A, log };
}
test('the tune is where the clock says, grows as the cab comes near, and is let go behind it', () => {
  const { s, A, log } = page(), tune = new Tune(s), at = { x: 60, z: 0 };
  let asked = 0;
  tune.fetch = () => { asked++, (tune.asked = true); };
  tune.update(null, 0);
  assert.equal(asked, 0, 'nothing is fetched far from it');
  tune.update(at, 0), tune.update(at, 100);
  assert.equal(asked, 1);
  tune.tape = {};
  tune.update(at, 100_000);
  assert.ok(Math.abs(log[0] - (EDGE + (100 % LONG))) < 1e-6);
  const far = tune.g.gain.value;
  A.currentTime += 1, (s.car.x = 50), tune.update(at, 101_000);
  assert.ok(tune.g.gain.value > far * 5);
  const loud = tune.g.gain.value;
  (s.s.speaking = true), tune.update(at, 101_000);
  assert.ok(tune.g.gain.value < loud, 'below what somebody says');
  for (let k = 0; k < 300; k++) (A.currentTime += 0.5), tune.update(at, 101_000 + (k + 1) * 500);
  assert.equal(log.length, 1, 'round and round without a cut');
  tune.update(at, 400_000);
  assert.deepEqual([log.length, log[1]], [3, 'stop'], 'the page slept: it goes on where the others are');
  tune.update(null, 0);
  assert.deepEqual([tune.tape, tune.asked, log.at(-1)], [null, false, 'stop']);
});
test('the file is small', () => { const b = readFileSync('public/voices/street/laterna.mp3').length; assert.ok(b > 3e5 && b < 3.6e5, `${b}`); });
