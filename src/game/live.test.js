import assert from 'node:assert/strict';
import { test } from 'node:test';
import { STATIONS, Sound } from './audio.js';
import { able, live } from './live.js';

const AGENT = 'Mozilla/5.0 (Windows NT 10.0) Chrome/159.0.0.0 Safari/537.36 Edg/159.0.0.0', TYPE = 'audio/mpeg';
/** An Edge with the fault: of a live MP3 its player does not make a sound by itself. shut: stations whose server does not let the page read them. */
async function edge(run, { shut = [], agent = AGENT } = {}) {
  const kept = Object.fromEntries(['navigator', 'fetch', 'MediaSource', 'Audio', 'setTimeout'].map((k) => [k, Object.getOwnPropertyDescriptor(globalThis, k)]));
  const set = (o) => { for (const [k, value] of Object.entries(o)) Object.defineProperty(globalThis, k, { value, configurable: true, writable: true }); };
  const asked = [], given = [], timers = [], told = [], faults = [], { setTimeout: later } = globalThis, { createObjectURL } = URL;
  URL.createObjectURL = () => 'blob:1';
  set({
    navigator: { userAgent: agent },
    fetch: async (url, { signal }) => {
      asked.push({ url, signal });
      if (shut.includes(url)) throw new TypeError('Failed to fetch');
      return { ok: true, status: 200, headers: new Headers({ 'content-type': TYPE }), body: { getReader: () => ({ read: async () => ({ done: false, value: new Uint8Array(9) }), cancel: async () => {} }) } };
    },
    MediaSource: class { static isTypeSupported = (t) => t === TYPE; addEventListener() {} },
    Audio: class {
      src = '';
      play() { given.push(this.src); if (/^blob|cassette/.test(this.src)) queueMicrotask(() => this.onplaying?.()); return Promise.resolve(); }
      pause() {} load() {} removeAttribute() { this.src = ''; }
    },
    setTimeout: (does, ms, ...more) => { const t = { ms, go: () => does(...more) }; timers.push(t); return t; },
  });
  const settle = () => new Promise((ok) => later(ok, 5));
  const s = new Sound();
  Object.assign(s, { ctx: { currentTime: 0 }, burst() {}, report: (_, { why }) => faults.push(why) });
  try {
    await run({ s, asked, given, told, faults, settle, pass: async (ms) => { timers.findLast((t) => t.ms === ms).go(), await settle(); }, dial: (to) => s.dial((st, state) => told.push(st ? `${st.name} ${state}` : 'off'), to) });
  } finally {
    for (const [k, was] of Object.entries(kept)) was ? Object.defineProperty(globalThis, k, was) : delete globalThis[k];
    URL.createObjectURL = createObjectURL;
  }
}
test('where the player keeps a live station waiting the page fetches it, and the next one at once', () => edge(async ({ asked, given, told, faults, settle, pass, dial }) => {
  dial(0), await settle();
  assert.deepEqual([asked.length, told], [0, [`${STATIONS[0].name} tuning`]]);
  await pass(2000);
  assert.deepEqual([given, told.at(-1)], [[STATIONS[0].url, 'blob:1'], `${STATIONS[0].name} on`]);
  dial(1), await settle();
  assert.deepEqual([given.slice(2), told.at(-1), faults], [['blob:1'], `${STATIONS[1].name} on`, []]);
  assert.equal(asked[0].signal.aborted, true); // nobody goes on fetching the one before
}));
test('a station that the page may not read stays with the player', () => edge(async ({ s, given, told, faults, settle, pass, dial }) => {
  s.feeds = true;
  dial(0), await settle();
  assert.deepEqual([given, told.at(-1)], [[STATIONS[0].url], `${STATIONS[0].name} tuning`]);
  await pass(12000);
  assert.deepEqual([told.at(-1), faults], [`${STATIONS[1].name} on`, [`${STATIONS[0].name}: late`]]);
}, { shut: [STATIONS[0].url] }));
test('a player that starts by itself keeps the station, and the cassette is never fetched', () => edge(async ({ s, asked, settle, dial }) => {
  dial(0), s.live.onplaying(), await settle();
  assert.equal(s.quit.signal.aborted, true);
  assert.equal(s.feeds, false);
  s.feeds = true;
  dial(STATIONS.findIndex((st) => st.tape)), await settle();
  assert.equal(asked.length, 0);
}));
test('only a browser that may have the fault fetches, and only an MP3', async () => {
  await edge(async () => assert.equal(able(), true));
  await edge(async () => assert.equal(able(), false), { agent: 'Mozilla/5.0 (iPhone) CriOS/159 Mobile Safari/604.1' });
  await edge(async () => {
    globalThis.fetch = async () => ({ ok: true, status: 200, headers: new Headers({ 'content-type': 'audio/aac' }) });
    await assert.rejects(live('x'), /audio\/aac/);
  });
});
