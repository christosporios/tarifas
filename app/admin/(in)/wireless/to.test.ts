// Which line of the wireless a link leads to.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { meant } from './to';

test('a link finds its line by the whole id and by its first eight characters', () => {
  const lines = ['2f0ee99d-0000-4000-8000-000000000001', '47cbd9ee-0000-4000-8000-000000000002', '47cbd9ee-0000-4000-8000-000000000003'].map((id) => ({ id })), at = (on: string) => lines.indexOf(meant(lines, on)!);
  assert.deepEqual([at(lines[2].id), at('2f0ee99d'), at('47cbd9ee')], [2, 0, 1]);
  assert.deepEqual([at(''), at('2'), at('f5bd8b39'), at('2f0ee99d-0000-4000-8000-000000000009')], [-1, -1, -1, -1], 'no line is marked that nobody meant');
});
