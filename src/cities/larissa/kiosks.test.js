// As in src/world/middles.test.js: no kiosk of this city stands in a street, hangs its awning over one, or has cars on both sides.
import assert from 'node:assert/strict';
import test from 'node:test';

process.env.CITY_ID = 'larissa'; // before anything asks which city it is
const [{ whole }, { Pieces }, { met }] = await Promise.all(['halfup', 'middles', 'kiosks-back'].map((f) => import(`../../../tools/${f}.mjs`)));

test('no kiosk stands in a lane, on an island or by the tracks', () => assert.deepEqual(met(whole(), new Pieces()), [], 'after a change of the streets: CITY_ID=larissa node tools/kiosks-back.mjs'));
