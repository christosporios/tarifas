// The number on the roof of a cab, as the card puts it together.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CELLS, ROOF_GLSL, written } from './roofsign.js';

/** Where in the picture the card looks for u: the shader itself, with its few types taken out. Null: at no place, it is white there. */
const body = ROOF_GLSL.slice(ROOF_GLSL.indexOf('{') + 1, ROOF_GLSL.lastIndexOf('}'))
  .replace(/vec2 size = .*?;/, 'let cell = [0, rows - 2];')
  .replace('u = clamp(u, .02, .98);', '')
  .replace('return 1.;', 'return null;')
  .replace('return textureGrad(map, (cell + u) / size, dx, dy).r;', 'return [cell[0] + u.x, rows - 1 - cell[1]];')
  .replace(/n \/ (\(.*?\)) %/, 'Math.trunc(n / $1) %')
  .replace(/vec2\((.*)\);/g, '[$1];').replace(/\bfloat\(/g, 'Number(').replace(/\bint\(/g, 'Math.trunc(').replace(/\bfloor\(/g, 'Math.floor(').replace(/\b(int|float) (\w+ =)/g, 'let $2');
const look = new Function('rows', 'no', 'u', body);

test('every number is read from the left, in the middle of the sign', () => {
  for (let n = 1; n <= 1100; n++) {
    const all = String(n).length, pitch = all > 3 ? 0.23 : 0.25, read = Array.from({ length: all }, (_, k) => look(12, n, { x: 0.5 + (k + 0.5 - all / 2) * pitch, y: 0.5 }));
    assert.equal(read.map(([x]) => Math.floor(x)).join(''), String(n));
    assert.ok(read.every(([x, row]) => row === 0 && Math.abs((x % 1) - 0.5) < 1e-9), `${n}: the middle of each figure`);
    assert.deepEqual([look(12, n, { x: 0.499 - (all * pitch) / 2, y: 0.5 }), look(12, n, { x: 0.501 + (all * pitch) / 2, y: 0.5 })], [null, null]);
  }
});
test('without a number it is the word, all across', () => {
  assert.deepEqual([0.1, 0.5, 0.9].map((x) => look(12, 0, { x, y: 0.5 })), [[0.1, 1], [0.5, 1], [0.9, 1]]);
});
test('the picture has the figures where the card looks for them, and in the last place what a police car says', () => {
  const all = [];
  written({ fillText: (s, x, y, most) => all.push([String(s), x / 192, Math.floor(y / 72), most]) });
  assert.deepEqual(all.slice(0, 10), Array.from({ length: 10 }, (_, i) => [String(i), i + 0.5, 0, 48]));
  assert.deepEqual(all.slice(10).map(([s, x, row]) => [s, x, row]), [['ΤΑΞΙ', 0.5, 1], ['ΑΣΤΥΝΟΜΙΑ', 10.5, CELLS - 1]]);
});
