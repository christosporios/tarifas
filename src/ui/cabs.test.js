import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CITIES } from '../cities/all.js';
import { dots } from './cabs.js';

const BOX = CITIES.athens.small;

const read = (f) => readFileSync(new URL(`../../public/${f}`, import.meta.url), 'utf8');
const PLACES = { syntagma: [73, 40], piraeus: [-8300, 3700], glyfada: [1700, 12300], voula: [3700, 14800] };

test('every street is on the small map, and every cab where it is', () => {
  const at = Object.values(PLACES), seen = dots(at, BOX);
  assert.equal(seen.length, at.length);
  for (const [i, { x, y }] of seen.entries()) {
    assert.ok(Math.abs(BOX.x + (x / 100) * BOX.size - at[i][0]) < 1 && Math.abs(BOX.z + (y / 100) * BOX.size - at[i][1]) < 1);
  }
  for (const f of ['map', 'south']) for (const e of JSON.parse(read(`${f}/graph.json`)).edges) for (let k = 0; k < e[9].length; k += 2) {
    const x = e[9][k] / 10 - BOX.x, z = e[9][k + 1] / 10 - BOX.z;
    assert.ok(Math.min(x, z) >= BOX.size * 0.005 && Math.max(x, z) <= BOX.size * 0.995, `${x} ${z}`);
  }
});

test('its picture is light, and the style sheets have it', () => {
  assert.ok(read('icons/south.svg').length < 32_000);
  for (const css of ['./style.css', '../../app/admin/admin.css']) assert.match(readFileSync(new URL(css, import.meta.url), 'utf8'), /mask: var\(--small, url\(\/icons\/south\.svg/);
});
