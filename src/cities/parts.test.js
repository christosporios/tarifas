import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { PARTS } from './parts.js';

for (const [id, parts] of Object.entries(PARTS)) test(`${id}: every part of it is a place that passengers ask for`, () => {
  const { famous } = JSON.parse(readFileSync(new URL(`../../public/${id}/map/places.json`, import.meta.url), 'utf8')), names = new Set(famous.map((f) => f[1]));
  assert.deepEqual(parts.filter((en) => !names.has(en)), []);
});
