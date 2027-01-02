// What a passenger says when the cab runs into something: never the same twice in a ride, seldom the same as lately, and now and then nothing.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { AGED, CHILD, CRIES, EASILY, LATELY, LINES, OUCH, QUIET, RAMMED, SAID, SAID_BY, cry, fitting, other } from './cries.js';

const of = (how, who = {}) => fitting(how, who).map((l) => l[0]), talks = () => 0.99;

test('there is a lot to say, each line once, and in English as well', () => {
  const all = [...OUCH, ...SAID].map((l) => l[0]);
  assert.ok(LINES.light.any.length > 10 && LINES.heavy.any.length > 20);
  assert.equal(new Set([...all, ...SAID_BY.map((l) => l[0])]).size, all.length + SAID_BY.length);
  assert.ok(SAID.every(([el, en]) => el && /^[\x20-\x7e]+$/.test(en)) && SAID_BY.every(([, by]) => by.length === 2));
});
test('what they say fits the crash and who they are', () => {
  for (const how of ['light', 'heavy']) for (const what of ['car', 'parked', 'fixed']) {
    const lines = of(how, { what });
    for (const w of ['car', 'parked', 'fixed']) assert.equal(LINES[how][w].every(([el]) => lines.includes(el)), w === what);
    assert.ok(!lines.includes(LINES[how].again[0][0]) && of(how, { what, again: true }).includes(LINES[how].again[0][0]));
  }
  assert.ok(of('light', { old: true }).includes(AGED.light.old[0]) && !of('light', {}).includes(AGED.light.old[0]));
  assert.ok(fitting('heavy', { tourist: true, old: false }).every((l) => l[1]), 'a tourist has English for all of it');
  assert.ok(of('light').includes(EASILY[0]) && !of('light', { hurry: true }).includes(EASILY[0]));
  assert.ok(of('light', { what: 'tram' }).length > 10, 'whatever else it was');
});
test('with a child in the cab nobody speaks of death, and a host only cries out', () => {
  const dire = LINES.heavy.any.map((l) => l[0]);
  assert.ok(of('heavy', { child: true }).includes(CHILD[0][0]) && !of('heavy', { child: true }).some((el) => dire.includes(el)));
  assert.deepEqual(of('heavy', { host: true }), [...OUCH, ...CRIES].map((l) => l[0]));
  assert.deepEqual(of('rammed', {}), RAMMED.map((l) => l[0]));
});
test('now and then they say nothing', () => {
  for (const how of Object.keys(QUIET)) assert.equal(cry(how, {}, { dice: () => QUIET[how] - 0.01 }), null), assert.ok(cry(how, {}, { dice: () => QUIET[how] }));
});
test('not twice in a ride, and not again for many crashes', () => {
  let lately = [];
  for (let ride = 0; ride < 20; ride++) {
    const said = [];
    for (let k = 0; k < 4; k++) {
      const l = cry('heavy', { what: 'car', again: k > 0 }, { ride: said, lately, dice: () => 0.2 + Math.random() * 0.799 })[0];
      assert.ok(!said.includes(l) && !lately.slice(-20).includes(l));
      said.push(l), (lately = [...lately, l].slice(-LATELY));
    }
  }
  assert.equal(cry('rammed', {}, { ride: RAMMED.map((l) => l[0]), dice: talks }), null, 'rather nothing than the same again');
  assert.equal(other(RAMMED, { lately: RAMMED.map((l) => l[0]) })[0], RAMMED[0][0], 'when all were heard lately, the one that is longest ago');
});
test('only what can be heard, as long as there is some of it', () => {
  const can = (l) => OUCH.includes(l);
  for (let k = 0; k < 30; k++) assert.ok(can(cry('heavy', {}, { can, dice: () => 0.2 + Math.random() * 0.799 })));
  assert.ok(cry('heavy', {}, { can: () => false, dice: talks }));
});
