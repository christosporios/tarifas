// Whoever gets in says where to. Until 2 January 2027 the voices knew 14 of the 48 famous places, those of the first small map, and the others were only to be read.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import talk from './talk.js';

test('every famous place of the map is one that the voices can say, in the same words', () => {
  const { famous } = JSON.parse(readFileSync(new URL('../../../public/london/map/places.json', import.meta.url), 'utf8')), said = new Set(talk.places.map(([el, en]) => `${el} | ${en}`));
  assert.deepEqual(famous.map(([el, en]) => `${el} | ${en}`).filter((p) => !said.has(p)), []);
});
