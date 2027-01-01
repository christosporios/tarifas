import assert from 'node:assert/strict';
import { test } from 'node:test';

globalThis.location ??= new URL('http://localhost/');
globalThis.localStorage ??= { getItem: () => null, setItem() {} };
const { Ear, Talk } = await import('./talk.js?stt');

const pass = () => Promise.resolve({ token: 'live', whole: 'batch' });

test('an Ear opens the live line by default, and can wait until it is latched', async () => {
  const old = globalThis.WebSocket, opened = [];
  globalThis.WebSocket = class {
    readyState = 1;
    constructor(url) { opened.push(url); }
    close() {}
  };
  try {
    const normal = new Ear(pass(), { english: false, onText() {} });
    await Promise.resolve();
    assert.equal(opened.length, 1);
    normal.close();

    const delayed = new Ear(pass(), { english: false, onText() {}, live: false });
    await Promise.resolve();
    assert.equal(opened.length, 1);
    delayed.start();
    await Promise.resolve();
    assert.equal(opened.length, 2);
    delayed.close();
  } finally {
    globalThis.WebSocket = old;
  }
});

test('batch transcription trims leading and trailing silence', async () => {
  const old = globalThis.fetch, pcm = new Int16Array(48_000);
  for (let i = 16_000; i < 33_600; i++) pcm[i] = 9000; // ordinary speech
  let file;
  globalThis.fetch = async (_, { body }) => {
    file = body.get('file');
    return Response.json({ text: 'είπα' });
  };
  try {
    const ear = new Ear(pass(), { english: false, onText() {}, live: false });
    ear.hear(pcm, true);
    assert.equal(await ear.whole(), 'είπα');
    assert.strictEqual(ear.all[0], pcm);
    assert.ok((await file.arrayBuffer()).byteLength < pcm.byteLength);
  } finally {
    globalThis.fetch = old;
  }
});

test('a loud key thump does not erase quieter speech from the batch', async () => {
  const old = globalThis.fetch, pcm = new Int16Array(48_000);
  for (let i = 16_000; i < 32_000; i++) pcm[i] = 900; // quiet speech below the thump threshold
  for (let i = 8_000; i < 8_320; i++) pcm[i] = 24_000; // a key thump
  let file;
  globalThis.fetch = async (_, { body }) => {
    file = body.get('file');
    return Response.json({ text: 'είπα' });
  };
  try {
    const ear = new Ear(pass(), { english: false, onText() {}, live: false });
    ear.hear(pcm, true);
    assert.equal(await ear.whole(), 'είπα');
    assert.strictEqual(ear.all[0], pcm);
    assert.equal((await file.arrayBuffer()).byteLength, pcm.byteLength);
  } finally {
    globalThis.fetch = old;
  }
});


test('a desktop hold reaches batch transcription without opening the live line', async () => {
  const oldSocket = globalThis.WebSocket, oldFetch = globalThis.fetch, opened = [];
  globalThis.WebSocket = class {
    constructor(url) { opened.push(url); }
    close() {}
  };
  let uploaded;
  globalThis.fetch = async (_, { body }) => (uploaded = body.get('file'), Response.json({ text: 'είπα' }));
  const R = { person: {}, p: { guest: false } }, t = Object.create(Talk.prototype), notes = [];
  Object.assign(t, {
    state: 'idle', quiet: false, can: { think: true, tasting: false, left: 1 }, passAt: performance.now(), next: pass(),
    g: { touch: false, hud: { advice() {}, toast() {}, deaf() {} }, sound: { speaking: false, listen() {} }, record: { note: (...v) => notes.push(v), fault() {} } },
    f: { ride: R, answers: { now: null }, queue: [], hush: 0, hold() {}, say() {}, tape: { stop() {} } },
    mic: { node: {}, just: [], flush: async () => {} }, pass() {}, turn() {},
  });
  try {
    await t.press();
    const ear = t.ear, pcm = new Int16Array(1600).fill(9000), at = performance.now();
    ear.hear(pcm, true);
    t.t = 1, t.most = 0.1;
    await t.release();
    assert.equal(opened.length, 0);
    assert.equal(ear.started, undefined);
    assert.equal((await uploaded.arrayBuffer()).byteLength, pcm.byteLength);
    assert.ok(performance.now() - at < 1000);
    assert.equal(t.ear, null);
    assert.equal(notes.at(-1)[0], 'said');
  } finally {
    globalThis.WebSocket = oldSocket;
    globalThis.fetch = oldFetch;
  }
});
