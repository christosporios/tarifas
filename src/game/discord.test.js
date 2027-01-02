import assert from 'node:assert/strict';
import { test } from 'node:test';
import { INVITE, discord } from './discord.js';

test('nothing leads to the Discord without an invitation, and with one the link says that it is not ours', () => {
  assert.equal(discord(false, ''), ''), assert.equal(discord(true, ''), '');
  const link = discord(false, 'https://discord.gg/example');
  assert.match(link, /href="\/discord"/), assert.match(link, />Ανεπίσημο Discord<\/a>/), assert.doesNotMatch(link, /discord\.gg/);
  assert.match(discord(true, 'https://discord.gg/example'), /aria-label="Ανεπίσημο Discord"/);
  assert.match(INVITE, /^(https:\/\/discord\.(gg|com\/invite)\/[\w-]+)?$/);
});
