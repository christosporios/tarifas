// What stays on a cab after a crash, and above all what does not: nothing that another player has to do with, whoever was to blame.
import assert from 'node:assert/strict';
import { test } from 'node:test';

const kept = {};
globalThis.localStorage = { getItem: (k) => kept[k] ?? null, setItem: (k, v) => (kept[k] = v), removeItem: (k) => delete kept[k] };
const { cost, DENT, Dents, FREE, keeps, packed, SCRATCH, sideOf, unpacked } = await import('./dents.js'), { Garage } = await import('./garage.js'), { LAST } = await import('./cars.js');

const CLEAN = [0, 0, 0, 0], AHEAD = [1, 0], wall = (own, way = AHEAD) => ({ force: own, own, kind: 'wall', way });
function cab({ done = 20, x = 0, z = 0, h = 0 } = {}) {
  delete kept['tarifas-car'];
  const notes = [], said = [], own = new Garage(), seen = {}, g = { car: { x, z, h }, fares: { done }, record: { note: (...a) => notes.push(a) }, hud: { toast: (t) => said.push(t) }, tips: { seen, save() {} } };
  let id = 'octavia2';
  const d = new Dents(g, () => id, own), run = (secs, hits = [], others = []) => { d.update(0.05, hits, others); for (let t = 0.05; t < secs; t += 0.05) d.update(0.05, [], others); return d.all; };
  return { d, g, own, notes, said, seen, run, other: (to) => (id = to) };
}

test('four sides fit into one number, and come out of it again', () => {
  for (let n = 0; n <= LAST; n++) assert.equal(packed(unpacked(n)), n);
  assert.deepEqual([packed(undefined), packed(CLEAN), packed([2, 2, 2, 2])], [0, 0, LAST]);
});
test('a hard crash leaves a scratch, a harder one a dent, and a bump in the queue nothing', () => {
  const { run, d, notes } = cab();
  assert.deepEqual(run(5, [wall(SCRATCH - 0.1)]), CLEAN);
  assert.deepEqual(run(5, [wall(SCRATCH)]), [1, 0, 0, 0]);
  assert.deepEqual(run(5, [wall(DENT)]), [2, 0, 0, 0]);
  assert.deepEqual(run(5, [wall(SCRATCH)]), [2, 0, 0, 0], 'it never gets better by itself');
  assert.deepEqual(notes, [['dent', { side: 'front', level: 1 }], ['dent', { side: 'front', level: 2 }]]);
  assert.equal(cost(d.all), 4);
});
test('it is on the side that has run into something, wherever the cab points to', () => {
  for (const h of [0, 1, 2.5, -2]) {
    const at = (a) => sideOf([Math.cos(h + a), Math.sin(h + a)], h);
    assert.deepEqual([0, 0.7, Math.PI / 2, 2.6, Math.PI, -Math.PI / 2].map(at), ['front', 'front', 'right', 'back', 'back', 'left']);
  }
});
test('a wall and the post behind it are one crash', () => {
  const { run } = cab();
  run(1, [wall(DENT)]);
  assert.deepEqual(run(5, [wall(DENT, [0, 1])]), [2, 0, 0, 0]);
  assert.deepEqual(run(5, [wall(DENT, [0, 1])]), [2, 0, 0, 2]);
});
test('a crash with another player never counts, whoever ran into whom', () => {
  const { run } = cab();
  assert.deepEqual(run(5, [{ ...wall(30), kind: 'car', by: 7 }]), CLEAN); // we into them, and the city may even blame us
  assert.deepEqual(run(5, [{ ...wall(0), force: 25, kind: 'car' }]), CLEAN); // they into us
});
test('nor does the wall or the bus into which another player pushes us', () => {
  for (const push of [{ ...wall(4), kind: 'car', by: 7 }, { ...wall(0), force: 20, kind: 'car' }]) {
    const { run } = cab();
    run(2.5, [push]);
    assert.deepEqual(run(5, [wall(25)]), CLEAN);
    assert.deepEqual(run(5, [wall(25)]), [2, 0, 0, 0], 'later it is their own doing again');
  }
  const { run } = cab();
  assert.deepEqual(run(5, [wall(25), { ...wall(3), kind: 'car', by: 7 }]), CLEAN, 'both at once');
});
test('nor what somebody hits who gets out of the way of another player', () => {
  const { run } = cab();
  run(0.1, [], [{ x: 6, z: 4 }]);
  run(2, []);
  assert.deepEqual(run(5, [wall(20)]), CLEAN);
  assert.deepEqual(run(5, [wall(20)], [{ x: 40, z: 0 }]), [2, 0, 0, 0], 'one further down the street is no excuse');
});
test('who is new drives without any of it', () => {
  const { run, g } = cab({ done: FREE - 1 });
  assert.deepEqual(run(5, [wall(30)]), CLEAN);
  g.fares.done++;
  assert.deepEqual(run(5, [wall(30)]), [2, 0, 0, 0]);
});
test('a driver reads three times where it is put right, and never of a scratch', () => {
  const { run, said, own } = cab();
  run(6, [wall(SCRATCH)]), assert.equal(said.length, 0);
  for (let i = 0; i < 5; i++) run(6, [wall(20)]), own.mend('octavia2');
  assert.equal(said.length, 3);
});
test('passengers keep a tenth of the tip for each dent, three at most, and nothing for scratches', () => {
  assert.deepEqual([CLEAN, [1, 1, 1, 1], [2, 1, 0, 0], [2, 2, 2, 2]].map(keeps), [0, 0, 0.1, 0.3]);
  assert.deepEqual([cost([1, 0, 2, 0]), cost([2, 2, 2, 2]), cost([1, 0, 2, 0], 'left'), cost([1, 0, 2, 0], 'back')], [5, 16, 4, 0]);
});
test('it stays with that cab, also over night, until it is put right', () => {
  const { run, other, own, d } = cab();
  run(5, [wall(20)]), other('prius3');
  assert.deepEqual([d.all, d.told], [CLEAN, 0]);
  const next = new Garage();
  assert.deepEqual([next.dents('octavia2'), next.look('octavia2').dents, 'dents' in next.look('prius3')], [[2, 0, 0, 0], 2, false]);
  next.mend('octavia2', 'front');
  assert.deepEqual([new Garage().dents('octavia2'), JSON.parse(kept['tarifas-car']).dents], [CLEAN, undefined]);
  own.dent('octavia2', 'left', 1), own.dent('octavia2', 'back', 2), own.mend('octavia2');
  assert.deepEqual(own.dents('octavia2'), CLEAN);
  kept['tarifas-car'] = JSON.stringify({ dents: { octavia2: [9, 0, 0, 0], prius3: 'x', nothing: [1, 1, 1, 1] } });
  assert.deepEqual(new Garage().hurt, {}, 'nonsense is no dent');
});
