import test from 'node:test';
import assert from 'node:assert/strict';
import { PLATE, held } from './plates.js';

/** What the vertex shader reads out of it. */
const read = (glow) => { const h = Math.fround(-glow) - 1000, a = Math.floor(h / 1000); return [a / 100 - 2, (h - a * 1000) / 100 - 2]; };

test('the corner of a plate survives being one number', () => {
  for (const side of [1, -1]) for (const a of [1, -1]) for (const h of [2.62, 2.2]) for (const b of [1, -1]) {
    const along = side * 0.78 + a * 0.72, up = h - 2.41 + b * 0.18, glow = held(along, up), [u, v] = read(glow);
    assert.ok(glow < -999 && Math.fround(glow) === glow, `${glow} fits into a float`);
    assert.ok(Math.abs(u - along) < 0.006 && Math.abs(v - up) < 0.006, `${along}, ${up}: ${u}, ${v}`);
  }
});

test('the two plates of a corner never touch, however large they are drawn', () => {
  const [, low] = read(held(0.06, 2.62 - 2.41 - 0.18)), [, high] = read(held(0.06, 2.2 - 2.41 + 0.18));
  assert.ok(low > 0 && high < 0);
});

test('only phones draw them larger', () => {
  assert.match(PLATE(-5, true), /cameraPosition/);
  assert.doesNotMatch(PLATE(-5, false), /cameraPosition/);
});
