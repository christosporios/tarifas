import assert from 'node:assert/strict';
import test from 'node:test';
import { WayVoice, intent, respond } from './way-voice.js';

function setup() {
  const asked = [], toasts = [], states = [];
  let repeats = 0, listening = false;
  const g = {
    sound: { listen(on) { listening = on; } },
    hud: { toast: (t) => toasts.push(t), wayState: (on) => states.push(on) },
  };
  const f = {
    g,
    ride: { key: 'r1' },
    state: 'ride',
    hush: 2,
    talk: { busy: false },
    answers: { hears: () => false },
    hold() {},
    ask: (kind) => asked.push(kind),
    repeat: () => repeats++,
  };
  return { f, g, voice: new WayVoice(f), asked, toasts, states, get repeats() { return repeats; }, get listening() { return listening; } };
}

test('Greek route questions reach the right passenger answer, with or without accents', () => {
  const c = setup();
  for (const q of ['Πού στρίβω τώρα;', 'απο ποιον δρομο παμε', 'Πάμε καλά;', 'ΠΟΣΟ ΑΚΟΜΑ;', 'Πού πέφτει αυτό;', 'Για πείτε μου ξανά πού πάμε;']) {
    respond(c.f, q);
  }
  assert.deepEqual(c.asked, ['turn', 'turn', 'right', 'far', 'place']);
  assert.equal(c.repeats, 1);
  assert.equal(intent('Καλησπέρα σας'), null);
});

test('a choice on the screen takes precedence over route questions', () => {
  const c = setup();
  c.f.answers.hears = (t) => t === 'Ναι';
  assert.equal(respond(c.f, 'Ναι'), 'answer');
  assert.deepEqual(c.asked, []);
});

test('a short tap asks for the next turns at once without opening speech recognition', (t) => {
  const had = globalThis.SpeechRecognition;
  let started = 0;
  globalThis.SpeechRecognition = class { start() { started++; } abort() {} stop() {} };
  t.after(() => { globalThis.SpeechRecognition = had; });
  const c = setup();
  c.voice.press();
  c.voice.release();
  assert.deepEqual(c.asked, ['turn']);
  assert.equal(started, 0);
  assert.equal(c.listening, false);
});

test('without Web Speech API in the browser, pressing asks at once', (t) => {
  const had = globalThis.SpeechRecognition, wk = globalThis.webkitSpeechRecognition;
  delete globalThis.SpeechRecognition;
  delete globalThis.webkitSpeechRecognition;
  t.after(() => { globalThis.SpeechRecognition = had; globalThis.webkitSpeechRecognition = wk; });
  const c = setup();
  c.voice.press();
  assert.deepEqual(c.asked, ['turn']);
});

test('holding opens Greek browser speech recognition and answers when let go, never reaching another ride', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const had = globalThis.SpeechRecognition;
  let last = null;
  globalThis.SpeechRecognition = class {
    start() { last = this; }
    stop() { this.onend?.(); }
    abort() {}
  };
  t.after(() => { globalThis.SpeechRecognition = had; });

  const c = setup();
  c.voice.press();
  t.mock.timers.tick(260);
  assert.ok(last);
  assert.equal(last.lang, 'el-GR');
  assert.equal(c.listening, true);
  assert.equal(c.states.at(-1), true);

  last.onresult({ results: [[{ transcript: 'Πόσο ακόμα θέλουμε;' }]] });
  c.voice.release();
  assert.deepEqual(c.asked, ['far']);
  assert.equal(c.listening, false);
  assert.equal(c.states.at(-1), false);

  // If the ride changed before recognition ended, the new passenger hears nothing of it
  c.voice.press();
  t.mock.timers.tick(260);
  last.onresult({ results: [[{ transcript: 'Πού στρίβω;' }]] });
  c.f.ride = { key: 'r2' };
  c.voice.release();
  assert.deepEqual(c.asked, ['far']);
});
