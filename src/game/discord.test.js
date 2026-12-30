import assert from 'node:assert/strict';
import { test } from 'node:test';
import { INVITE, discord } from './discord.js';

test('nothing leads to the Discord without an invitation, and with one the link says that it is not ours', () => {
  assert.equal(discord(''), '');
  const link = discord('https://discord.gg/example');
  assert.match(link, /href="\/discord"/), assert.match(link, />Ανεπίσημο Discord<\/a>/), assert.doesNotMatch(link, /discord\.gg/);
  assert.match(INVITE, /^(https:\/\/discord\.(gg|com\/invite)\/[\w-]+)?$/);
});
