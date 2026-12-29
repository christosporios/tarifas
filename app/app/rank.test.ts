import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CALL, FAULTS, rank } from './rank';

test('a cab is free once its file has an address, and nothing but an address is one', () => {
  const free = (files: Record<string, string>) => rank(files).filter((c) => c.file).map((c) => c.id);
  assert.deepEqual([free({}), free({ mac: 'https://example.com/a.dmg' }), free({ mac: '' }), free({ mac: 'javascript:alert(1)', linux: 'http://example.com/a' })], [[], ['mac'], [], []]);
  assert.deepEqual(rank({}).map((c) => c.id), ['mac', 'windows', 'linux', 'android', 'iphone']);
});

test('the letters go to us with their lines apart', () => {
  for (const l of [CALL, FAULTS]) assert.match(l, /^mailto:hello@tarifas\.cab\?subject=[^&]+&body=.*%0D%0A/);
});
