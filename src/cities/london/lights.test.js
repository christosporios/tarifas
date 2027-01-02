// Lights that stand one after the other in the same street: PLACE.swaps in tools/cities/london.mjs, written into the map by tools/swaps.mjs.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';

process.env.CITY_ID ??= 'london';
const { Nav } = await import('../../game/nav.js'), { whole } = await import('../../../tools/whole.mjs'), { PLACE } = await import('../../../tools/cities/index.mjs'), { swaps } = await import('../../../tools/swaps.mjs');
const all = whole(), nav = new Nav().read(all.graph, all.places), at = (street, x, z) => nav.stops.filter((s) => { const [u, v] = nav.at(s.e, s.s, s.dir); return s.ph < 2 && nav.names[s.e.name]?.[0] === street && Math.hypot(u - x, v - z) < 6; });

test('whoever has green at Queensway has it at the second light there as well, and the other direction has not', () => {
  const [first] = at('Bayswater Road', 1977, -26), [second] = at('Bayswater Road', 1946, -33), [against] = at('Bayswater Road', 1923, -32);
  assert.ok(first && second && against);
  assert.deepEqual([first.cl === second.cl, first.ph === second.ph, first.ph === against.ph], [true, true, false]);
});
test('the map has the lights that were given the other green by hand', () => {
  assert.deepEqual(JSON.parse(fs.readFileSync(new URL('../../../public/london/map/graph.json', import.meta.url))).swap, swaps(all, PLACE.swaps));
});
