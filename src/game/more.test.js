// The newer small talk came without recordings: it is said once the server has them, and never without a sound. What was heard is remembered after the page is closed.
import assert from 'node:assert/strict';
import { test } from 'node:test';

globalThis.location = new URL('http://localhost/?q=light');
globalThis.matchMedia = () => ({ matches: false, addEventListener() {} });
const kept = new Map();
Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => void kept.set(k, v) } });
const { Fares } = await import('./fares.js'), { TALK } = await import('#talk'), { MORE } = await import('./more.js'), { TALKS, TOURIST } = await import('./chat.js');

const older = new Set([...TALKS, ...TOURIST, ...TALK.talks, ...TALK.tourist].map((t) => t.id)), newer = [...MORE.talks, ...MORE.tourist, ...TALK.more.talks, ...TALK.more.tourist];
/** n bits of small talk. recorded: (text, voice) => whether there is a recording. */
function chat(n, { recorded = () => true, tourist = false, heard = [] } = {}) {
  const f = Object.assign(Object.create(Fares.prototype), {
    heard, ride: { tourist, p: { voice: tourist ? 'sloane' : 'anna' } }, talk: {}, tell() {}, g: { sound: { recorded } },
    scene: () => ({ tourist, near: () => 1e9, stopped: 0, speed: 30, hour: 12, rain: 0, hot: false }),
  });
  return Array.from({ length: n }, () => (f.startTalk(), f.heard.at(-1)));
}

test('nobody says any of the newer small talk before all of it is recorded in their voice, answers too', () => {
  for (const tourist of [false, true]) assert.ok(chat(150, { tourist, recorded: () => false }).every((id) => older.has(id)));
  const talk = MORE.talks.find((t) => t.ask), reply = talk.ask[1][1][0][0];
  assert.ok(!chat(200, { recorded: (text) => text !== reply }).includes(talk.id));
  assert.ok(chat(200).some((id) => newer.some((t) => t.id === id)));
});
test('what was heard is remembered on the next shift, and when they have heard it all, what they heard longest ago comes first', () => {
  const some = chat(30);
  assert.equal(new Set(some).size, 30);
  assert.deepEqual(JSON.parse(kept.get('tarifas-heard')), some);
  assert.ok(chat(10, { heard: [...some] }).every((id) => !some.includes(id)));
  const abroad = chat(60, { tourist: true });
  assert.ok(abroad.every((id, i) => id && id !== abroad[i - 1] && id !== abroad[i - 2]), 'there is always something to say, and never the same twice in a row');
  assert.ok(JSON.parse(kept.get('tarifas-heard')).length <= 60);
});
