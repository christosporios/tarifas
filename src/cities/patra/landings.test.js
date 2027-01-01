// Where a ramp meets a street the two are as high as each other. After the bridge to Αντίρριο was raised, its slip roads crossed Σώμερσετ up to 1.8 m above it.
import assert from 'node:assert/strict';
import test from 'node:test';

process.env.CITY_ID = 'patra'; // before anything asks which city it is
const [{ whole }, { hanging }] = await Promise.all(['halfup', 'landings'].map((f) => import(`../../../tools/${f}.mjs`)));
const nav = whole();

test('no ramp hangs over the street that it leads to', () => assert.deepEqual(hanging(nav).map(([n, d]) => [Math.round(nav.nodes[n].x), Math.round(nav.nodes[n].z), +d.toFixed(1)]), [], 'after a change of the heights: CITY_ID=patra node tools/landings.mjs'));
