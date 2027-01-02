// Numbers that are put together from parts, in a city whose picture is turned round (src/side.js): they have to be put together from the other end.
import assert from 'node:assert/strict';
import { test } from 'node:test';

process.env.CITY_ID = 'london'; // before anything asks which city it is
await import('../here/node.js');
const { ROOF_GLSL } = await import('./roofsign.js'), { plate, plates } = await import('../world/numbers.js');

test('the number on a roof begins at the right end, which is the left one in the picture', () => assert.match(ROOF_GLSL, /return 1\.;\s+left = k;/));

test('and so does that of a house, whose parts meet without a line', () => {
  const at = (u) => [u, 0], hung = [], P = { quad: (a, b) => (hung.push([a[0], b[0]]), { part() {} }) };
  plate(P, 123, 0, 2, at, [0, 0, 1]);
  const [[one, to], [from, end]] = hung; // the 1, then the 23
  assert.ok(Math.abs(end - one) < 1e-9 && from < end && one < to, '23 ends where the 1 begins');
  const drawn = new Map(), g = new Proxy({}, { get: (o, k) => (k === 'fillText' ? (text) => drawn.set(`${text} ${o.textAlign}`, 1) : k in o ? o[k] : () => {}), set: (o, k, v) => ((o[k] = v), true) });
  plates(g);
  assert.ok(drawn.has('00 right') && drawn.has('1 left'));
});
