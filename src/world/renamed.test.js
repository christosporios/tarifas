import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { renamed } from './renamed.js';

const names = (...all) => renamed(all.map((n) => [0, 0, 0, 0, n, 0])).map((s) => s[4]);
test('the shop has one name, however the map writes it, and others keep theirs', () => {
  assert.deepEqual(names('Κωτσόβολος', 'ΚΩΤΣΟΒΟΛΟΣ', 'Kotsovolos', 'DΕΙ blue - Κωτσόβολος Καλλ'), ['Κωτόβολος', 'ΚΩΤΟΒΟΛΟΣ', 'Kotovolos', 'DΕΙ blue - Κωτόβολος Καλλ']);
  assert.deepEqual(names('Κωτσοβός', '', undefined), ['Κωτσοβός', '', undefined]);
});
test('there is no Shell, and nobody else goes with it', () => {
  assert.deepEqual(names('Shell', 'SHELL 24H', 'nrg - Shell 135', 'Shellac', 'Seashells', 'BP'), ['Shellac', 'Seashells', 'BP']);
});
test('no sign made by hand has the old name', () => {
  const at = new URL('../cities/', import.meta.url);
  for (const f of fs.readdirSync(at, { recursive: true })) if (f.endsWith('.js') && !f.endsWith('.test.js')) { const text = fs.readFileSync(new URL(f, at), 'utf8'); assert.doesNotMatch(text, /'[^'\n]*(κωτσ[οό]βολο|kotsovolo)[^'\n]*'/i, f), assert.doesNotMatch(text, /'(Shell|SHELL)\b[^'\n]*'|V-Power|pecten/, f); }
});
