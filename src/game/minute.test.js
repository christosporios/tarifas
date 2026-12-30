// The double-parked car: which one it is, and that it waits for its driver and is never in the way for good.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { BOTH, Flow } from './flow.js';
import { BACK, pops, SAY } from './minute.js';
import { Nav } from './nav.js';
import { ready } from './ready.js';
import { call } from './seldom.js';

const read = (f) => JSON.parse(readFileSync(new URL(`../../public/map/${f}.json`, import.meta.url), 'utf8')), nav = ready(new Nav().read(read('graph'), null).serve(read('stops')));
const MARK = [...Array(1000).keys()].find(pops);

test('one car in forty, unless the scene is called up', () => {
  const many = () => [...Array(1000).keys()].filter(pops).length;
  assert.equal(many(), 25);
  call('minute'), assert.equal(many(), 1000), call('');
  assert.ok(Object.values(SAY).flat().every(([el, en]) => el && en));
});

/** One that stands at the kerb, alone in the city. */
function stand(look) {
  const flow = new Flow(nav, 0), e = nav.edges.find((e) => e.main && e.cls === 3 && e.one && e.len > 120 && !e.up && flow.leads(e, 1)), L = flow.lane(e, 1, flow.lanes(e, 1).n - 1), c = flow.make(L, L.len / 2, { look, halt: 2, left: 30, spot: L.len / 2 });
  flow.plan(c), flow.add(c), flow.stands(c);
  const go = (secs) => { for (let k = 0; k < secs * 10; k++) (flow.time += 0.1), flow.step(0.1, [{ x: c.x, z: c.z, h: 0 }], 0); };
  return { flow, c, go };
}
test('its driver gets the time to run back, and whoever hoots three times still gets it out of the way', () => {
  for (const [look, secs] of [[MARK, BACK], [MARK + 1, 1.2]]) {
    const { flow, c, go } = stand(look);
    go(1), assert.equal(c.blink, BOTH);
    for (let k = 0; k < 3; k++) flow.hears(c), go(1);
    const left = [];
    while (c.halt && left.length < 200) left.push(c.blink), go(0.1);
    assert.ok(Math.abs(left.length / 10 + 1 - secs) < 0.7 || (secs < 2 && left.length < 7), `${look}: ${left.length / 10} s`);
    assert.ok(left.every((b) => b === -1) && c.halt === 0);
  }
});
