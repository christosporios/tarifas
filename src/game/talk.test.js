// What passengers bring up when nobody can answer them.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

globalThis.location = new URL('http://localhost/');
globalThis.localStorage = { kept: {}, getItem(k) { return this.kept[k] ?? null; }, setItem(k, v) { this.kept[k] = v; } };
const { Talk, status: ask } = await import('./talk.js'), { HEAVY, OPENERS, OPENERS_EN, PEOPLE, REACT } = await import('./tales.js'), { even, key, voices } = await import('./cast.js');
const BOOK = JSON.parse(readFileSync(new URL('../../public/voices/voices.json', import.meta.url), 'utf8'));
const shipped = Object.fromEntries(Object.entries(BOOK.secs).map(([who, sets]) => [who, new Set(Object.entries(sets).flatMap(([set, secs]) => secs.flatMap((s, i) => (s ? [key(BOOK.lines[set][i])] : []))))]));

/** A Talk without a page. said: what passengers have said. */
function set({ think = false, news = [], recorded = (text, who) => shipped[who].has(key(text)) } = {}) {
  const said = [], notes = [], t = Object.create(Talk.prototype);
  Object.assign(t, { can: { think, plain: !think }, openers: { greek: OPENERS, tourist: OPENERS_EN, news }, opened: [], learnt: performance.now() });
  t.f = { scene: () => ({ hour: 12, rain: 0, speed: 8, stopped: 0, old: false, near: () => 1e9 }), tell: (l) => said.push(...l) };
  t.g = { sound: { recorded }, record: { note: (...n) => notes.push(n) } };
  return { t, said, notes };
}
const rider = (voice, tourist = false) => ({ p: { voice }, tourist });

test('without a pass passengers do not answer, which is not the same as a server that cannot say', async () => {
  const says = async (v, status = 200) => ((globalThis.fetch = async () => Response.json(v, { status })), (await ask())?.plain);
  const until = Date.now() + 1e6, no = { think: false }, yes = { think: true };
  assert.deepEqual([await says({ ...no, paid: null }), await says({ ...no, paid: { until } }), await says({ ...yes, paid: { until } }), await says({ ...yes, paid: null, friend: true })], [true, true, false, false]);
  assert.deepEqual([await says(no), await says(no, 503)], [false, undefined]); // without a database, and without an answer
});

test('they bring something up that is recorded in their own voice, every time something else', () => {
  const { t, said, notes } = set();
  for (let i = 0; i < 20; i++) assert.equal(t.bring(rider(['anna', 'chrysa', 'stavros', 'miltiadis'][i % 4])), true);
  assert.equal(new Set(said.map((l) => l[0])).size, 20);
  assert.ok(said.every((l) => l[4] === undefined), 'nobody can answer, so it does not count as a question without an answer');
  assert.ok(notes.every(([what, id]) => what === 'says' && id));
  assert.equal(t.bring(rider('sloane', true)), true);
  assert.ok(OPENERS_EN.some((o) => o.en === said.at(-1)[1]));
});
test('with a pass but without a microphone it is a question like any other: they may still turn it on', () => {
  const { t, said } = set({ think: true });
  t.bring(rider('anna'));
  assert.ok(OPENERS.some((o) => o.id === said[0][4]));
});
test('a third of it is the news, once it is recorded in that voice', () => {
  const news = Array.from({ length: 300 }, (_, i) => ({ id: 'n' + i, el: `Νέο ${i};`, en: '' })), recorded = (text, who) => !text.startsWith('Νέο') || who === 'anna';
  const { t, said } = set({ news, recorded }), of = (who) => { said.length = 0; for (let i = 0; i < 300; i++) t.bring(rider(who)); return said.filter((l) => l[0].startsWith('Νέο')).length; };
  assert.equal(of('stavros'), 0);
  const n = of('anna');
  assert.ok(n > 60 && n < 140, `${n} of 300`);
});
test('without a single recording there is nothing to bring up', () => {
  const { t, said } = set({ recorded: () => false });
  assert.deepEqual([t.bring(rider('anna')), said.length], [false, 0]);
});
test('the game comes with a recording of each of its own questions, in every voice that may ask it', () => {
  for (const o of OPENERS) for (const who of voices(o)) assert.ok(shipped[who].has(key(o.el)), `${who}: ${o.el}`);
  for (const o of OPENERS_EN) for (const who of voices({ ...o, tourist: true })) assert.ok(shipped[who].has(key(o.en)), `${who}: ${o.en}`);
});

test('they ask, tell, ask, and let it go. Near the end they come back to what they heard, once', () => {
  const { t } = set(), R = { turns: 0, run: 0, left: 3000, dist: 3000 }, go = (asks) => { R.turns++, R.run++; const b = t.beat(R, asks); R.questioned = b !== 'give'; if (b === 'back') R.recalled = true; if (b === 'odd') R.baited = true; if (b === 'rest' || b === 'back') R.run = 0; return b; };
  t.f.state = 'ride';
  assert.deepEqual([go(), go(), go(), go(), go()], ['ask', 'give', 'ask', 'give', 'rest']);
  R.left = 900;
  assert.deepEqual([go(), go()], ['back', 'give']);
  t.f.state = 'paying';
  assert.equal(go(), 'rest');
  assert.equal(t.beat({ turns: 1, run: 1, left: 50, dist: 3000 }), 'rest', 'one answer is nothing to come back to');
});
test('to one who gives sensible answers they say something odd, once, and not in place of an answer', () => {
  const { t } = set(), R = { turns: 3, run: 3, left: 3000, dist: 3000, sane: 2 };
  t.f.state = 'ride';
  assert.deepEqual([t.beat(R, true), t.beat(R), t.beat({ ...R, baited: true }), t.beat({ ...R, sane: 1 })], ['ask', 'odd', 'ask', 'ask']);
});
test('a reaction is one that can be heard and has not been said yet, and else one that suits anything', () => {
  const { t } = set({ recorded: (text) => text !== 'Καλό αυτό.' }), R = { ...rider('anna'), used: new Set() };
  t.f.ride = R;
  const got = Array.from({ length: 4 }, () => t.line(REACT.laugh)[0]);
  assert.deepEqual([new Set(got).size, got.includes('Καλό αυτό.'), REACT.plain.some((l) => l[0] === got[2]), REACT.plain.some((l) => l[0] === got[3])], [4, false, true, true]);
  assert.ok(HEAVY.every((k) => REACT[k]));
});
test('everybody has a few things to tell about themselves', () => {
  for (const p of PEOPLE) assert.ok(p.facts.length >= 5 && p.facts.every((f) => f.length <= 120), p.name);
});

test('a recording that has just been made is as loud as the others, without the silence round it', () => {
  const rate = 48000, tone = (dB) => { const d = new Float32Array(rate * 4), a = 10 ** (dB / 20) * Math.SQRT2; for (let i = rate; i < rate * 3; i++) d[i] = Math.sin(i * 0.05) * a; return d; };
  const level = (d) => 20 * Math.log10(Math.sqrt(d.subarray(rate / 2, rate).reduce((s, v) => s + v * v, 0) / (rate / 2)));
  for (const dB of [-40, -24, -10]) {
    const d = even(tone(dB), rate);
    assert.ok(Math.abs(level(d) + 17) < 0.5, `${dB}: ${level(d)}`);
    assert.ok(d.length > rate * 2 && d.length < rate * 2.2, `${d.length / rate} s`);
  }
  assert.equal(even(new Float32Array(rate), rate), null);
});
