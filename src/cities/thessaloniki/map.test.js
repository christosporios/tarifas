// Thessaloniki's map: that nothing which was drawn for it got lost on the way, and that what lies over the streets belongs to the streets as they are. Has the map been made anew? Then see README.md in this folder.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';

process.env.CITY_ID = 'thessaloniki'; // before anything asks which city it is: every test file is a process of its own
const [{ PLACE }, { inPublic }, { everything, dividers, pieces }] = await Promise.all(['cities/index', 'whole', 'dividers'].map((f) => import(`../../../tools/${f}.mjs`)));
const HERE = existsSync(inPublic('map/graph.json')), only = { skip: !HERE && 'its map is not here yet' }, read = (f) => JSON.parse(readFileSync(inPublic(`map/${f}.json`), 'utf8'));

test('every famous building that somebody drew stands in the map', only, () => {
  const there = new Set(read('landmarks').map((l) => l.name));
  assert.deepEqual(PLACE.landmarks.map(([name]) => name).filter((name) => !there.has(name)), []);
});
test('and so does every place that a passenger may ask for', only, async () => {
  const there = new Set(read('places').famous.map(([to]) => to));
  assert.deepEqual(PLACE.famous.map(([, , to]) => to).filter((to) => !there.has(to)), []);
});
test('streets have the names that we put right, and none of these is itself put right once more', only, async () => {
  const { SPELT } = await import('../../../tools/cities/thessaloniki-names.mjs'), right = Object.values(SPELT), { graph, places } = (await import('../../../tools/whole.mjs')).whole();
  assert.deepEqual(right.filter((name) => name in SPELT), []);
  assert.deepEqual([...graph.names, ...places.landmarks].map(([name]) => name).filter((name) => name in SPELT), []);
});
test('guard rails, arrows and forbidden turns belong to the streets as they are', only, async () => {
  const nav = everything(), [{ RAILS }, { ARROWS, OVER }, { MARKS }, { arrows, over }, { mark }] = await Promise.all([import('./dividers.js'), import('./avenues-map.js'), import('./bans.js'), import('../../../tools/avenues.mjs'), import('../../../tools/bans.mjs')]);
  assert.deepEqual(pieces(dividers(nav).runs), RAILS, 'CITY_ID=thessaloniki node tools/dividers.mjs');
  assert.deepEqual(ARROWS, arrows(nav), 'CITY_ID=thessaloniki node tools/avenues.mjs');
  assert.deepEqual(OVER, over(nav).out);
  for (const [st, at] of MARKS) assert.equal(mark(nav, st), at, 'CITY_ID=thessaloniki node tools/bans.mjs');
});
test('Olympus stands over the gulf in the south-west, and phones can draw it', async () => {
  const { unfold } = await import('../../world/hills-shape.js'), file = readFileSync(new URL('./hills/shape.bin', import.meta.url)), { points: p, sides } = unfold(Uint8Array.from(file).buffer), way = (k) => ((Math.atan2(p[k], -p[k + 2]) * 180) / Math.PI + 360) % 360;
  let k = -1;
  for (let q = 0; q < p.length; q += 3) if (Math.abs(way(q) - 220) < 30 && (k < 0 || p[q + 1] > p[k + 1])) k = q;
  const far = Math.hypot(p[k], p[k + 2]);
  assert.ok(far > 28000 && far < 38000 && Math.abs(way(k) - 215) < 6 && p[k + 1] > 900, `${Math.round(p[k + 1])} m high, ${Math.round(far)} m away, at ${Math.round(way(k))} degrees`);
  assert.ok(Math.max(...sides.map((t) => t.length / 3)) < 13000 && sides.reduce((n, t) => n + t.length / 3, 0) < 36000, `${sides.map((t) => t.length / 3)} triangles`);
});
