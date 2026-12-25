// The streets that a driver knows.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

const kept = {};
globalThis.localStorage = { getItem: (k) => kept[k] ?? null, setItem: (k, v) => void (kept[k] = v), removeItem: (k) => void delete kept[k] };
const { Nav } = await import('./nav.js'), { Streets, read, write } = await import('./streets.js');
const [g, p] = await Promise.all(['graph', 'places'].map(async (f) => JSON.parse(await readFile(new URL(`../../public/map/${f}.json`, import.meta.url), 'utf8'))));
const nav = new Nav().read(g, p);

const pieces = { read: async (k, see) => void (k === 'first' && nav.edges.forEach(see)) }; // of which this one has it all
const game = () => ({ nav, pieces, car: { x: 0, z: 0, h: 0, v: 9 }, record: { note() {} } });
/** Along the middle of a street, or across it. */
const drive = (st, e, turn = 0) => { const [x, z, dx, dz] = nav.at(e, e.len / 2); Object.assign(st.g.car, { x, z, h: Math.atan2(dz, dx) + turn }), st.update(1); };
const some = (n) => { const seen = new Set(); return nav.edges.filter((e) => e.main && e.name && e.cls < 5 && e.len > 40 && !seen.has(e.name) && seen.add(e.name)).filter((e) => { const [x, z] = nav.at(e, e.len / 2); return nav.nearest(x, z, 9, (q) => q.main && q.cls < 6).e === e; }).slice(0, n); };

test('a place fits into five letters', () => {
  for (const q of [[0, 0], [-5250, 5249], [8191, -8192], [123, -456]]) assert.deepEqual(read(write(q)), q);
});
test('a street is known once one has driven along it, not across it', () => {
  const st = new Streets(game()), [e] = some(1);
  drive(st, e, Math.PI / 2), assert.equal(st.fresh.size, 0);
  st.g.car.v = 0, drive(st, e), assert.equal(st.fresh.size, 0, 'standing there is not enough');
  st.g.car.v = -9, drive(st, e, Math.PI), assert.equal(st.fresh.size, 1);
  assert.equal(st.on.size, 0, 'the map does not show it before somebody has paid: it would say where the cab is');
  st.settle(), assert.equal(st.n, 1);
  assert.ok(st.on.has(st.key(e)));
});
test('also those that a new map has in the next square', async () => {
  const { square } = await import('./pieces.js'), at = (e) => nav.at(e, e.len / 2), of = (e) => (e.cls < 4 || e.len > 500 ? 'wide' : 'side');
  const by = (k) => nav.edges.filter((e) => `${of(e)}/${square(of(e), ...at(e))}` === k), cut = { read: async (k, see) => void (k === 'first' || by(k).forEach(see)) };
  const near = nav.edges.filter((e) => e.main && e.name && e.cls < 5 && e.len > 40 && [[2, 0], [-2, 0], [0, 2], [0, -2]].some(([a, b]) => { const [x, z] = at(e); return square(of(e), x + a, z + b) !== square(of(e), x, z); })).slice(0, 5);
  assert.equal(near.length, 5);
  for (const e of near) {
    const [x, z] = at(e), [a, b] = [[2, 0], [-2, 0], [0, 2], [0, -2]].find(([a, b]) => square(of(e), x + a, z + b) !== square(of(e), x, z));
    kept['tarifas-streets'] = JSON.stringify({ on: write([x + a, z + b]) }); // where the old map had it
    const st = new Streets({ ...game(), pieces: cut });
    await st.recall(), assert.equal(st.names.size, 1);
  }
  delete kept['tarifas-streets'];
});
test('they are still known on another day, with a map whose numbers have changed', async () => {
  const st = new Streets(game()), all = some(60);
  await st.recall();
  for (const e of all) drive(st, e);
  st.save(); // the page is closed in the middle of a ride
  const again = new Streets(game());
  assert.equal(again.ready, false), await again.recall();
  assert.equal(again.on.size, st.on.size + st.fresh.size), st.settle(), assert.equal(again.n, st.n);
  for (const e of all) assert.equal(again.on.get(st.key(e)).i, e.i);
  assert.ok(kept['tarifas-streets'].length < 60 * 5 + 40);
  // the line breaks half way, and then a square is of a newer map
  const bad = new Streets({ ...game(), pieces: { read: async (k, see) => { if (k.startsWith('wide')) throw new Error('HTTP 503'); return pieces.read(k, see); } } }), keys = bad.on.size;
  await assert.rejects(bad.recall(), /503/);
  assert.deepEqual([bad.on.size, bad.ready], [keys, false]);
  bad.g.pieces = pieces, await bad.recall(), assert.equal(bad.n, st.n);
  const old = new Streets({ ...game(), pieces: { read: async () => { throw Object.assign(new Error('HTTP 404'), { status: 404 }); } } });
  await old.recall(), assert.deepEqual([old.on.size, old.ready, old.n], [keys, true, 0]); // they stay written down
  st.forget(), assert.equal(new Streets(game()).n, 0);
  assert.ok(st.of > 3500);
});
