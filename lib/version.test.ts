import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { APPS } from '../src/apps.js';
import { step } from '../tools/version.mjs';

test('no package is made twice with the same number', () => {
  const is = { version: '0.2.9', build: 4, made: 3 };
  assert.equal(step(is, 'new'), is);
  const made = step(is, 'made');
  assert.deepEqual(made, { version: '0.2.9', build: 4, made: 4 }), assert.throws(() => step(made, 'new'), /already/);
  assert.deepEqual((['patch', 'minor', 'major', 'build'] as const).map((p) => step(made, 'raise', p)).map((s) => `${s.version} ${s.build}`), ['0.2.10 5', '0.3.0 5', '1.0.0 5', '0.2.9 5']);
  step(step(made, 'raise'), 'new'), assert.throws(() => step(made, 'raise', 'x')), assert.throws(() => step({ version: '1.0', build: 1, made: 0 }));
  for (const app of APPS) step(JSON.parse(readFileSync(`native/versions/${app}.json`, 'utf8')));
});
