// The refuse lorry: seldom, slow, in everybody's way for as long as the bins take, and never for good.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { beforeEach, test } from 'node:test';
import { Rubbish } from './errands.js';
import { BOTH, Flow, REFUSE, USUAL } from './flow.js';
import { Nav } from './nav.js';
import { ready } from './ready.js';
import { EACH, rounds, Sets, stays } from './rubbish.js';

const read = (f) => JSON.parse(readFileSync(new URL(`../../public/map/${f}.json`, import.meta.url), 'utf8')), nav = ready(new Nav().read(read('graph'), null).serve(read('stops')));
let seed = 1;
beforeEach(() => ((seed = 1), (Math.random = () => (seed = (seed * 48271) % 2147483647) / 2147483647)));

// two bins at the right-hand kerb of every street, every 45 metres: the real ones are only there once the pieces of the city have been made
const kerbs = nav.edges.filter((e) => e.main && e.cls > 1 && e.cls <= 4 && !e.up).flatMap((e) => (e.one ? [1] : [1, -1]).flatMap((dir) => {
  const out = [];
  for (let s = 22; s < e.len - 22; s += 45) for (const by of [0, 1.44]) { const [x, z, dx, dz] = nav.at(e, s + by, dir), o = e.hw - 0.6; out.push([x - dz * o, z + dx * o]); }
  return out;
}));
nav.bins = new Sets(rounds(nav, kerbs));
const NIGHT = (() => { let t = 1.7e9; t -= t % 3600; return t; })();
const driver = (id, x, z) => { const { e, s } = nav.nearest(x, z, 300, (e) => e.main && e.cls < 4), [px, pz, dx, dz] = nav.at(e, s, 1); return { id, x: px - dz * (e.hw + 1.5), z: pz + dx * (e.hw + 1.5), h: Math.atan2(dz, dx), v: 0, here: true, fresh: true }; };

test('bins that stand together are one stop, on the side of the street where they are', () => {
  const e = nav.edges.find((e) => e.main && e.cls === 3 && !e.one && !e.up && e.len > 90), beside = (s, dir) => { const [x, z, dx, dz] = nav.at(e, s, dir), o = e.hw - 0.6; return [x - dz * o, z + dx * o]; };
  const sets = new Sets(rounds(nav, [beside(30, 1), beside(31.4, 1), beside(60, 1), beside(40, -1)])), of = (key) => sets.get(key).map(({ s, n }) => [Math.round(s), n]);
  assert.deepEqual([of(e.i), of(-1 - e.i), sets.get(1e6)], [[[31, 2], [60, 1]], [[40, 1]], []]);
});

test('it crawls from set to set, stands there in its lane with its hazard lights on, and always goes on', { timeout: 120_000 }, () => {
  let stops = 0, trucks = 0, behind = 0;
  for (const [x, z] of [[-114, -483], [-1200, -3000], [900, -900]]) {
    const me = driver('a', x, z), flow = new Flow(nav, USUAL), round = new Rubbish(flow);
    let c = null, still = 0, was = 0, at = null;
    for (let k = 1; k <= 2400; k++) {
      (flow.time = NIGHT + k / 10), flow.fill([me], 18), flow.step(0.1, [me], 0);
      if (k > 100 && !c && k < 900 && round.send(me, [me])) c = flow.cars.at(-1), trucks++, assert.ok(c.kind === REFUSE && !flow.watched(c.x, c.z), 'out of nothing');
      if (!c || !flow.cars.includes(c)) continue;
      const P = c.route[c.i];
      assert.ok(c.v < 8, `${c.v} m/s`);
      if (c.halt === 2) {
        if (was !== 2) {
          stops++;
          assert.ok(Math.abs(c.side) < 0.3 && c.i === c.route.indexOf(c.quay.on) && Math.hypot(c.quay.x - c.x, c.quay.z - c.z) < 14, 'not in its lane beside them');
          if (at) assert.ok(Math.hypot(at[0] - c.x, at[1] - c.z) > 40, 'the next one is too close');
          at = [c.x, c.z];
        }
        assert.ok(c.blink === BOTH || c.left > stays(2) - 0.2);
        behind = Math.max(behind, flow.cars.filter((o) => o.front === c || (o.why === 'cab' && o.route[o.i] === P)).length);
      }
      still = c.halt === 2 ? still + 0.1 : 0;
      assert.ok(still < stays(2) + 0.3, `${still} s at one stop`);
      was = c.halt;
      if (!P.lane) continue;
      assert.ok(flow.leads(P.e, P.dir), 'towards a dead end');
    }
  }
  assert.ok(trucks === 3 && stops > 3 && behind > 0, `${trucks} set out, ${stops} stops, ${behind} waited`);
});

test('a horn gets an answer and nothing else', () => {
  const flow = new Flow(nav, 0), said = [], e = nav.edges.find((e) => flow.skips(flow.lane(e, 1, flow.lanes(e, 1).n - 1)).length && flow.leads(e, 1)), L = flow.lane(e, 1, flow.lanes(e, 1).n - 1), [q] = flow.skips(L);
  const c = flow.make(L, q.s, { kind: REFUSE, halt: 2, quay: q, left: EACH, shift: 1e9 });
  flow.onHonk = (o) => said.push(o), flow.plan(c), flow.add(c), flow.stands(c);
  for (let k = 0; k < 40; k++) { if (k % 10 === 0) flow.hears(c); (flow.time += 0.1), flow.step(0.1, [{ x: c.x, z: c.z, h: 0 }], 0); }
  assert.ok(said.length === 1 && c.halt === 2 && c.left > 4);
  for (let k = 0; k < 120; k++) (flow.time += 0.1), flow.step(0.1, [{ x: c.x, z: c.z, h: 0 }], 0);
  assert.ok(c.halt === 0 && c.v > 1 && c.last === q, `${c.halt} ${c.v}`);
});

test('it does not empty the same bins twice, also when somebody is just going round it', () => {
  const flow = new Flow(nav, 0), e = nav.edges.find((e) => e.len > 80 && flow.skips(flow.lane(e, 1, flow.lanes(e, 1).n - 1)).length && flow.leads(e, 1)), L = flow.lane(e, 1, flow.lanes(e, 1).n - 1), [q] = flow.skips(L);
  const c = flow.make(L, q.s, { kind: REFUSE, halt: 2, quay: q, left: 0.05, shift: 1e9 }), o = flow.make(L, q.s + 14, { pass: 1, round: c });
  for (const x of [c, o]) flow.plan(x), flow.add(x);
  for (let k = 0; k < 20 && c.halt; k++) flow.idle(c, 0.1);
  assert.ok(c.halt === 0 && c.last === q && c.quay !== q, `${c.halt}`);
});

test('one or two in the whole city, however many drive, and hardly any by day', { timeout: 120_000 }, () => {
  const many = Array.from({ length: 60 }, (_, i) => ({ id: `d${i}`, here: true })), count = (drivers, hour, slots = 2000) => {
    let n = 0, by = new Set();
    const round = new Rubbish({ nav, time: 0, home: () => true, eachNear() {} });
    round.send = (p) => (n++, by.add(p.id), true);
    for (let k = 0; k < slots; k++) for (const s of [1, 20, 70, 149]) (round.flow.time = NIGHT + k * 150 + s), round.update(hour, drivers);
    return [n / slots, by.size];
  };
  const [night, who] = count(many, 1), [day] = count(many, 13), [alone] = count(many.slice(0, 1), 1);
  assert.ok(night === 1 && who === 60, `${night}, ${who}`); // each lasts some 200 seconds, and the next may set out after 150
  assert.ok(day > 0.3 && day < 0.4 && alone > 0.13 && alone < 0.2, `${day}, ${alone}`); // on one's own: every quarter of an hour at night
  // and none comes along by chance any more
  const flow = new Flow(nav, USUAL), me = driver('a', -114, -483);
  for (let k = 0; k < 300; k++) (flow.time = NIGHT + k / 10), flow.fill([me], 2), flow.step(0.1, [me], 0), assert.ok(flow.cars.length && !flow.cars.some((c) => c.kind === REFUSE));
});

test('all threads of a city agree on whose turn it is', () => {
  const drivers = ['c', 'a', 'b'].map((id, i) => ({ id, x: i, z: i * 100, here: true })), sent = [];
  const threads = [0, 1, 2].map((t) => Object.assign(new Rubbish({ nav, time: 0, home: (p) => p.z === t * 100, eachNear() {} }), { send: (p) => sent.push([t, p.id]) }));
  for (let k = 0; k < 400; k++) for (const r of threads) (r.flow.time = NIGHT + k * 150 + 5), r.update(1, k % 2 ? drivers : [...drivers].reverse());
  assert.ok(sent.length > 100 && sent.length < 260 && sent.every(([t, id]) => drivers[t].id === id), `${sent.length}`);
});
