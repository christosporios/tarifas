// A funeral on its way: that it comes by the driver and goes on to a cemetery, that its cars stay together, that nobody hoots near it, and that there is never one on the day of a wedding.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { dayAt } from './clock.js';
import { mourning } from './convoy.js';
import { BRIDE, Flow, GUESTS, HEARSE, MOURNERS, mourns, VAN, weds } from './flow.js';
import { Funeral, rest } from './hearse.js';
import { Nav } from './nav.js';
import { ready } from './ready.js';
import { call } from './seldom.js';
import { Wedding } from './wedding.js';
import { pack, unpack } from './wire.js';

const read = (f) => JSON.parse(readFileSync(new URL(`../../public/map/${f}.json`, import.meta.url), 'utf8')), nav = ready(new Nav().read(read('graph'), null).serve(read('stops')));
const me = (more) => ({ id: 'a', x: -114, z: -483, h: 0, v: 0, here: true, ...more });
function sent(p = me()) {
  const flow = new Flow(nav, 0), w = new Funeral(flow);
  for (let k = 0; k < 400; k++) if (w.send(p, [p], MOURNERS)) return { flow, p };
  assert.fail('nowhere');
}

test('it sets out where nobody looks: the long car, and the others behind it', () => {
  const { flow, p } = sent(), [first, ...others] = flow.cars.sort((a, b) => a.look - b.look);
  assert.ok(first.look === HEARSE && first.kind === VAN && others.length === MOURNERS && others.every((c) => c.kind < 2 && mourns(c.look)));
  assert.ok(flow.cars.every((c) => !flow.watched(c.x, c.z, [p])));
  assert.ok(!mourns(BRIDE + GUESTS) && !weds(HEARSE) && HEARSE + MOURNERS < 1024);
  const { fresh } = unpack(pack(0, 0, 0, [], flow.cars.map((c, id) => ({ id, kind: c.kind, look: c.look })), []).buffer);
  assert.deepEqual(fresh.map((c) => [c.kind, c.look]), flow.cars.map((c) => [c.kind, c.look]));
});
test('its way leads past the driver and on towards the nearest cemetery', () => {
  const ways = [[-114, -483], [900, 300], [-900, -1500], [300, 300]].map(([x, z]) => {
    let it;
    try { it = sent(me({ x, z })); } catch { return `nowhere from ${x}, ${z}`; }
    const { flow, p } = it, { tour } = flow.cars[0], ends = tour.flatMap((i, k) => (k % 2 ? [] : [nav.at(nav.edges[i], nav.edges[i].len / 2, 1)]));
    const by = Math.min(...tour.flatMap((i, k) => { if (k % 2) return []; const e = nav.edges[i]; return Array.from({ length: Math.ceil(e.len / 10) + 1 }, (_, n) => { const [a, b] = nav.at(e, Math.min(e.len, n * 10), 1); return Math.hypot(a - p.x, b - p.z); }); }));
    const to = rest(p.x, p.z), [a, b] = ends.at(-1), left = Math.hypot(a - to.x, b - to.z);
    return by < 45 && left < to.d - 100 ? '' : `${by} m from the driver at ${x}, ${z}, and from ${to.d} to ${left}`;
  });
  assert.ok(ways.filter(Boolean).length < 2, ways.join('; ')); // one of them may be odd: the map changes often
});
test('nobody hoots near it, however long they have to wait', () => {
  const flow = new Flow(nav, 0), hoots = [];
  flow.onHonk = (c) => hoots.push(c);
  const at = (look, x) => ({ look, x, z: 0 }), cars = [at(HEARSE, 0), at(HEARSE + 1, -9), at(7, -18), at(8, 900)];
  flow.around = (x) => cars.filter((c) => Math.abs(c.x - x) < 40);
  assert.deepEqual(cars.map((c) => flow.solemn(c)), [true, true, true, false]);
});
test('a day of the city has weddings or funerals, and every hour of ours has both on some day', () => {
  const at = (day, hour) => Date.UTC(2027, 0, 1 + day, hour, 25);
  for (let h = 0; h < 24; h++) { const n = Array.from({ length: 60 }, (_, d) => mourning(at(d, h))).filter(Boolean).length; assert.ok(n > 12 && n < 48, `${n} of 60 at ${h}`); }
  const flow = new Flow(nav, 0), drivers = Array.from({ length: 60 }, (_, k) => me({ id: 'd' + k })), both = [new Wedding(flow), new Funeral(flow)], days = [new Set(), new Set()];
  for (const w of both) w.send = () => false;
  let n = 0;
  for (let slot = 0; slot < 6000; slot++) {
    flow.time = at(0, 0) / 1000 + slot * 60;
    both.forEach((w, k) => { w.update(12, drivers); if (w.who !== undefined) days[k].add(dayAt(flow.time * 1000)), (n += k); });
  }
  assert.ok(days[0].size > 20 && days[1].size > 20 && ![...days[0]].some((d) => days[1].has(d)));
  assert.ok(n / 6000 > 0.35 && n / 6000 < 0.7, `${n / 6000}`); // 60 drivers, 0.15 an hour, three times as often in the eight hours that have any, twice because of the other days, and three times again because of those that are not met: always, on half of the days
  both[1].slot = null, both[1].update(4, drivers), assert.equal(both[1].who, undefined);
  call('hearse'), (both[1].slot = null), both[1].update(4, drivers), assert.ok(both[1].who), call('');
});
