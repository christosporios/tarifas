// A wedding on its way: that all threads of a city agree on it, that it sets out unseen, and that its cars stay together without seeing each other.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { names, unload } from '../../server/handover.ts';
import { Flow } from './flow.js';
import { Nav } from './nav.js';
import { ready } from './ready.js';
import { call } from './seldom.js';
import { BRIDE, GUESTS, Wedding, weds } from './wedding.js';
import { pack, unpack } from './wire.js';

const read = (f) => JSON.parse(readFileSync(new URL(`../../public/map/${f}.json`, import.meta.url), 'utf8')), nav = ready(new Nav().read(read('graph'), null).serve(read('stops')));
const me = (more) => ({ id: 'a', x: -114, z: -483, h: 0, v: 0, here: true, ...more });

/** An empty city in which one sets out near somebody. */
function sent() {
  const flow = new Flow(nav, 0), w = new Wedding(flow), p = me();
  for (let k = 0; k < 400; k++) if (w.send(p, [p], 5)) return { flow, p, tries: k };
  assert.fail('nowhere');
}

test('it sets out where nobody looks: one bride and five behind her, one after the other', () => {
  const { flow, p } = sent(), looks = flow.cars.map((c) => c.look).sort();
  assert.deepEqual(looks, [0, 1, 2, 3, 4, 5].map((k) => BRIDE + k));
  assert.ok(flow.cars.every((c) => !flow.watched(c.x, c.z, [p]) && c.tour.length > 4 && Math.hypot(c.x - p.x, c.z - p.z) < 420));
});
test('they take the same streets, although nobody tells them', () => {
  let same = 0, all = 0;
  for (let run = 0; run < 5; run++) {
    const { flow } = sent(), went = new Map(flow.cars.map((c) => [c, []])), cars = [...flow.cars];
    for (let k = 0; k < 900; k++) {
      flow.time = 1.7e9 + k / 10;
      const [lead] = cars;
      flow.step(0.1, [me({ x: lead.x, z: lead.z })], 0);
      for (const c of cars) { const L = c.route[c.i], l = went.get(c); if (L?.lane && l.at(-1) !== L.e.i) l.push(L.e.i); }
    }
    const [first, ...rest] = [...went.values()];
    for (const l of rest) for (const [i, e] of l.entries()) if (i < first.length && i < 8) all++, (same += e === first[i]);
  }
  assert.ok(same / all > 0.85, `${same} of ${all}`);
});
test('it takes its way along into the next thread, and its look to the pages', () => {
  const { flow } = sent(), over = new Flow(nav, 0), was = JSON.parse(JSON.stringify(flow.cars.map(names)));
  unload(over, was, new Map());
  assert.deepEqual(over.cars.map((c) => c.tour), flow.cars.map((c) => c.tour));
  const { fresh } = unpack(pack(0, 0, 0, [], flow.cars.map((c, id) => ({ id, kind: c.kind, look: c.look })), []).buffer);
  assert.deepEqual(fresh.map((c) => c.look), flow.cars.map((c) => c.look));
  assert.ok(weds(BRIDE + GUESTS) && !weds(999) && !weds(1002) && BRIDE + GUESTS < 1024);
});
test('all threads choose the same driver, seldom, and only at an hour for it', () => {
  const drivers = Array.from({ length: 20 }, (_, k) => me({ id: 'd' + k })), one = new Wedding(new Flow(nav, 0)), two = new Wedding(new Flow(nav, 0));
  one.send = two.send = () => false;
  let n = 0, night = 0;
  for (let slot = 0; slot < 6000; slot++) {
    one.flow.time = two.flow.time = 1.7e9 + slot * 60;
    one.update(18, drivers), two.update(18, [...drivers].reverse());
    assert.equal(one.who, two.who);
    n += one.who !== undefined, one.slot = null, one.update(4, drivers), (night += one.who !== undefined);
  }
  assert.ok(Math.abs(n / 6000 - 0.2) < 0.02 && !night, `${n} ${night}`); // 20 drivers, 0.15 an hour, twice that in the half of the day in which there are any, and twice again because half of them are not met
  call('wedding'), (one.slot = null), one.update(4, drivers), assert.ok(one.who), call('');
});
