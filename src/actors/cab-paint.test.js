import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { CARS } from '../game/cars.js';
import LARISSA from '../cities/larissa/city.js';
import { cabPaint, isDark, SOLD } from './cab-paint.js';
import { REAL } from './makes.js';

const hex = (c) => '#' + c.getHexString();
test('a cab is only in a colour in which that car was sold', () => {
  for (const [id, both] of Object.entries(SOLD)) {
    const { colours } = JSON.parse(fs.readFileSync(new URL(`../../tools/cars/colours/${id}.json`, import.meta.url)));
    for (const h of both) assert.ok(colours.some((c) => parseInt(c.hex.slice(1), 16) === h), `${id} ${h.toString(16)}`);
  }
  for (const { id } of [...REAL.filter((m) => /^(octavia|e2)/.test(m.id)), ...CARS.filter((c) => !c.looks)]) assert.ok(SOLD[id], `${id} may be a cab`);
});
test('most are silver and a few dark, by the licence alone', () => {
  const of = LARISSA.cab.dark, n = Array.from({ length: 1000 }, (_, i) => isDark(i + 1, of)).filter(Boolean).length;
  assert.ok(n > 60 && n < 200, `${n} of 1000`);
  assert.equal(cabPaint('e213', 7, of), cabPaint('e213', 7, of));
  assert.equal(hex(cabPaint('octavia2', 0, of)), '#b3b8ba', 'who has no licence yet');
});
test('in a city that says nothing of it they are all alike', () => {
  for (let i = 0; i < 50; i++) assert.equal(cabPaint('e213', i, undefined), cabPaint('octavia', 0, undefined));
});
