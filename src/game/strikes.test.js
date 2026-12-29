// After the dispatcher's word about the strike the passenger still finds something to talk about.
import assert from 'node:assert/strict';
import { test } from 'node:test';

globalThis.location = new URL('http://localhost/?q=light');
globalThis.localStorage = { getItem: () => null, setItem() {} };
globalThis.matchMedia = () => ({ matches: false, addEventListener() {} });
const { Fares } = await import('./fares.js');

test('the word about a strike comes once, and small talk goes on after it', () => {
  const said = [], ride = { chats: 0, p: { voice: 'anna' } }, now = Date.parse('2026-12-28T10:00:00+02:00');
  const f = Object.assign(Object.create(Fares.prototype), {
    done: 5, heard: [], g: { clock: { now }, street: { walkout: { stations: [{}] } }, sound: { recorded: () => true } }, ride, talk: { plain: true },
    say: (el) => said.push(el), tell: (say) => said.push(say), scene: () => ({ near: () => 1e9, stopped: 0, speed: 30, hour: 12 }),
  });
  f.strikes(), f.strikes();
  assert.equal(said.length, 1);
  assert.match(said[0], /μετρό/);
  for (let n = 0; n < 12; n++) f.startTalk(), f.strikes();
  assert.equal(said.length, 13, 'once more nothing of the strike, and every time something else');
  assert.ok(Array.isArray(f.heard) && f.heard.length > 5);
});
