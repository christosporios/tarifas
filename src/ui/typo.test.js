import assert from 'node:assert/strict';
import { test } from 'node:test';
import { meant } from './typo.js';

test('one slip in the end of an address is seen', () => {
  for (const host of ['gmail.con', 'gmail.come', 'gmail.comn', 'gmai.com', 'gmailm.com', 'gmial.com', 'gamil.com', 'gmail.gr', 'gmail.co', 'GMAIL.CON']) assert.equal(meant(`a.b@${host}`), 'a.b@gmail.com', host);
  assert.deepEqual(['a@icloud.con', 'a@iclud.com', 'a@yaho.gr', 'a@hotmai.com', 'a@outlok.com'].map(meant), ['a@icloud.com', 'a@icloud.com', 'a@yahoo.gr', 'a@hotmail.com', 'a@outlook.com']);
});
test('and whatever may be right is left alone', () => {
  for (const host of ['gmail.com', 'yahoo.gr', 'yahoo.fr', 'hotmail.fr', 'ymail.com', 'mail.com', 'email.com', 'live.com', 'me.com', 'outlook.com.gr', 'yahoo.co.uk', 'uoa.gr', 'example.com', 'mail.ntua.gr', 'proton.me']) assert.equal(meant(`a@${host}`), null, host);
  for (const odd of ['', '@gmail.con', 'gmail.con']) assert.equal(meant(odd), null);
});
