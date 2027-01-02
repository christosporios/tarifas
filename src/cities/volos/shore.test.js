// The sea stays off the streets of Volos: tools/dry.mjs.
import assert from 'node:assert/strict';
import test from 'node:test';

process.env.CITY_ID = 'volos'; // before anything asks which city it is
const { theGround } = await import('../../../tools/camber.mjs'), { low } = await import('../../../tools/dry.mjs');

test('no street by the sea lies in it: CITY_ID=volos node tools/dry.mjs', () => {
  const { nav, base, sheet } = theGround();
  assert.deepEqual([...low(base, nav, sheet)], []);
});
