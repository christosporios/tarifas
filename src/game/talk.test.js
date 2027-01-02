// What passengers bring up when nobody can answer them.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { CITIES } from '../cities/all.js';

globalThis.location = new URL('http://localhost/');
globalThis.localStorage = { kept: {}, getItem(k) { return this.kept[k] ?? null; }, setItem(k, v) { this.kept[k] = v; } };
const { till, used } = await import('../ui/pay.js'), { decode } = await import('./adpcm.js'), { Ear, Talk, cut, status: ask } = await import('./talk.js'), { HEARD, HEAVY, HMM, LOUD, OPENERS, OPENERS_EN, REACT, WELL, nodding } = await import('./tales.js'), { even, key, voices } = await import('./cast.js');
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
  assert.deepEqual([await says({ ...no, paid: null }), await says({ ...no, paid: { until } }), await says({ ...yes, paid: { until } }), await says({ ...yes, paid: null, own: true })], [true, true, false, false]);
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
test('one in six is the news, once it is recorded in that voice', () => {
  const news = Array.from({ length: 300 }, (_, i) => ({ id: 'n' + i, el: `Νέο ${i};`, en: '' })), recorded = (text, who) => !text.startsWith('Νέο') || who === 'anna';
  const { t, said } = set({ news, recorded }), of = (who) => { said.length = 0; for (let i = 0; i < 300; i++) t.bring(rider(who)); return said.filter((l) => l[0].startsWith('Νέο')).length; };
  assert.equal(of('stavros'), 0);
  const n = of('anna');
  assert.ok(n > 22 && n < 82, `${n} of 300`);
});
test('without a single recording there is nothing to bring up', () => {
  const { t, said } = set({ recorded: () => false });
  assert.deepEqual([t.bring(rider('anna')), said.length], [false, 0]);
});
test('the game comes with a recording of each of its own questions, in every voice that may ask it', () => {
  for (const o of [...OPENERS, ...CITIES.athens.talk.openers]) for (const who of voices(o)) assert.ok(shipped[who].has(key(o.el)), `${who}: ${o.el}`);
  for (const o of [...OPENERS_EN, ...CITIES.athens.talk.openersEn]) for (const who of voices({ ...o, tourist: true })) assert.ok(shipped[who].has(key(o.en)), `${who}: ${o.en}`);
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
test('neither the way back to an old story nor something odd comes between a driver and the answer to what they were asked', () => {
  const { t } = set(), near = { turns: 5, run: 1, left: 300, dist: 3000 }, dull = { turns: 3, run: 3, left: 3000, dist: 3000, sane: 2 };
  t.f.state = 'ride';
  assert.deepEqual([t.beat(near), t.beat(near, false, true), t.beat(near, true)], ['back', 'ask', 'give']);
  assert.deepEqual([t.beat(dull), t.beat(dull, false, true)], ['odd', 'ask']);
});
test('what shows itself twice in the street is remarked on once', () => {
  const { t, said } = set(), R = { ...rider('anna'), t: 60, openAt: 0, used: new Set() }, see = (el) => ((t.g.street = { sights: [{ el, en: el, time: performance.now() }] }), t.saw(R, 500));
  t.speak = () => false;
  assert.deepEqual([see('Ένα φάντασμα.'), see('Ένα φάντασμα.'), see('Μια αρκούδα.')], [true, false, true]);
  assert.deepEqual(said.map((l) => l[0]), ['Ένα φάντασμα.', 'Μια αρκούδα.']);
});
test('to one who gives sensible answers they say something odd, once, and not in place of an answer', () => {
  const { t } = set(), R = { turns: 3, run: 3, left: 3000, dist: 3000, sane: 2 };
  t.f.state = 'ride';
  assert.deepEqual([t.beat(R, true), t.beat(R), t.beat({ ...R, baited: true }), t.beat({ ...R, sane: 1 })], ['give', 'odd', 'ask', 'ask']);
});
test('a reaction is one that can be heard and has not been said yet, and else one that suits anything', () => {
  const { t } = set({ recorded: (text) => text !== 'Καλό αυτό.' }), R = { ...rider('anna'), used: new Set() };
  t.f.ride = R;
  const got = Array.from({ length: REACT.laugh.length + 1 }, () => t.line(REACT.laugh)[0]);
  assert.deepEqual([new Set(got).size, got.includes('Καλό αυτό.'), ...got.slice(-2).map((g) => REACT.plain.some((l) => l[0] === g))], [got.length, false, true, true]);
  assert.ok([...HEAVY, ...LOUD].every((k) => REACT[k]));
});
test('before an answer there is a small sound that can be heard, never the one of last time, and never «ναι…»', () => {
  const played = [], { t } = set({ recorded: (text) => text !== 'Αχά.' });
  t.g.sound.say = (text, who, how) => played.push([text, how]);
  t.f.ride = rider('anna');
  for (let i = 0; i < 60; i++) t.small(i % 2 ? HMM : WELL);
  for (let i = 0; i < 20; i++) t.small(HMM);
  assert.ok(played.every(([text, how], i) => how === 'soft' && text !== played[i - 1]?.[0] && !/^Ναι|Αχά/.test(text)));
  assert.equal(new Set(played.map(([text]) => text)).size, 6);
  played.length = 0, (t.g.sound.recorded = () => false), t.small(HMM);
  assert.deepEqual(played, [['Μμμ.', 'soft']], 'what the game came with, while the new ones are not there');
});
test('a driver who only nods along is not talked to: a word if they were asked something, or else a small sound', async () => {
  for (const yes of ['Ναι.', 'Ναι, ναι', 'ΝΑΙ!', 'Εεε, όχι.', 'Ακριβώς αυτό.', 'Πάλι καλά.', 'Μμμμ', 'Yeah, right.']) assert.ok(nodding(yes), yes);
  for (const no of ['Ναι, ο θείος μου.', 'Τετρακόσιες χιλιάδες.', '400.000', 'Από τη Λαμία.', '…', 'Ναι ναι ναι ναι ναι']) assert.ok(!nodding(no), no);
  const { t, notes } = set({ think: true }), said = [], sounds = [], R = { ...rider('anna'), t: 100, openAt: 90, turns: 2, run: 2, questioned: true, used: new Set(), talk: [] };
  Object.assign(t.f, { ride: R, tape: { heard() {}, done() {} }, refusal: {}, answers: { hears: () => false }, say: (...l) => { said.push(l[0]); R.talk.push({ who: 'p', text: l[0] }); } });
  t.g.sound.say = (text) => sounds.push(text);
  t.answer = async (R, rhythm, log) => (said.push(rhythm), (log.sound = [2000, 2300, 1, 300]));
  const of = async (before, text, more) => (Object.assign(R, { waiting: null }, more), R.talk.push({ who: 'p', text: before }), await t.turn(text));
  for (let i = 0; i < 5; i++) await of('Έχετε χωριό;', 'Ναι.');
  assert.ok(said.length === 5 && said.every((l) => HEARD.some(([el]) => el === l)) && new Set(said.slice(0, 3)).size === 3);
  assert.deepEqual([sounds.length, R.turns, R.questioned, R.openAt, notes.at(-1)], [0, 2, false, 130, ['answer', { rhythm: 'none', short: true }]]);
  await of('Εγώ έχω χωριό.', 'Μάλιστα.');
  assert.deepEqual([said.length, sounds.length], [5, 1]);
  await of('Λέτε να κάνει σεισμό;', 'Ναι.', { waiting: { id: 'quake' } }), await of('Έχετε χωριό;', 'Ναι, στην Εύβοια.'), await of('Εγώ έχω χωριό.', 'Αλήθεια;');
  assert.equal(said.length, 8, 'what they brought up themselves, an answer with something in it, and a question get a proper one');
  assert.deepEqual(notes.findLast(([what]) => what === 'answer')[1].sound, [2000, 2300, 1, 300], 'how the voice came is noted');
  assert.ok(R.openAt >= 155 && R.openAt <= 180);
});
test('one thing at a time: a word at once comes before the answer only to a wild story, and whoever is asked again where to says it as part of the talk', async () => {
  const { t } = set({ think: true }), said = [], sounds = [], R = { ...rider('anna'), turns: 1, used: new Set(), talk: [{ who: 'd', text: 'Χθες είδα έναν.' }] };
  Object.assign(t, { log: [], tales: [], can: { think: true, quick: true }, ride: () => '', mic: {} });
  Object.assign(t.f, { ride: R, hush: 0, tape: { put() {}, mark() {}, stop() {} }, refusal: { settle() {} }, workshop: { sells: () => sells }, answers: { takes: (to) => said.push(to) }, facts: () => '', shown: () => 0, show() {}, ask: (kind) => said.push(kind), repeat: () => said.push('repeat'), say: (...l) => said.push(l[0]) });
  t.g = { hud: { thirst() {}, advice() {} }, sound: { ...t.g.sound, deaf: false, say: (text) => sounds.push(text) }, record: { ...t.g.record, session: 's', fault: (...e) => assert.fail(e.join()) } };
  let sells = false, sent;
  const of = async (quick, rhythm = 'give') => {
    said.length = sounds.length = t.f.hush = 0;
    const rows = [{ t: 'quick', reply: true, ...quick }, { t: 'words', line: 'Α.', other: '' }, { t: 'end' }];
    globalThis.fetch = async (_, o) => ((sent = JSON.parse(o.body)), new Response(rows.map((r) => JSON.stringify(r) + '\n').join('')));
    const talk = R.talk.length, my = (t.abort = new AbortController());
    await t.answer(R, rhythm, {}, my);
    return [said.length, sounds.length, R.talk.length - talk];
  };
  const wild = { absurd: 8, real: 5, taxi: 5 }, sane = { absurd: 1, real: 5, taxi: 1 };
  const all = [await of({ mood: 'wow', firm: true, marks: wild }), await of({ mood: 'agree', firm: true, marks: wild }), await of({ mood: 'wow', firm: true, marks: sane }), await of({ way: 'again', marks: sane })];
  assert.deepEqual(all, [[1, 0, 1], [0, 1, 1], [0, 1, 1], [0, 0, 1]]);
  assert.equal(sent.sells, undefined);
  sells = true; // they have taken the GPS: that is done at once, and nothing of what the passenger was about to say is heard
  assert.deepEqual([await of({ way: 'take', marks: sane }), said, sent.sells], [[1, 0, 0], ['dealer'], true]);
});
test('what was heard of a line is all of it, or whole words of it, or nothing', () => {
  const line = 'Ελένη με λένε, εσάς πώς σας φωνάζουν;';
  assert.deepEqual([-Infinity, 0, 0.2, 0.5, 1.02, 9].map((secs) => cut(line, secs)), ['', '', '', 'Ελένη…', 'Ελένη με λένε…', line]);
});
test('a passenger who is talked over knows what was heard of them, once, and nothing of what was not', async () => {
  const { t } = set({ think: true, speak: true }), R = { ...rider('anna'), turns: 1, used: new Set(), talk: [{ who: 'd', text: 'Πώς σας λένε;' }] }, line = 'Ελένη με λένε, από τη γιαγιά μου.';
  Object.assign(t, { log: [], tales: [], can: { think: true, speak: true, quick: true }, ride: () => '', mic: {} });
  Object.assign(t.f, { ride: R, hush: 0, queue: [], tape: { put() {}, mark() {}, stop() {} }, refusal: { settle() {} }, workshop: { sells: () => false }, facts: () => '', shown: () => 0, show() {}, say() {} });
  let ago = 0; // seconds for which the voice has been heard when the driver begins to talk
  const stream = (rate, who, onstart) => (onstart(-ago), { push() {}, end() {}, done: new Promise(() => {}) });
  t.g = { hud: { thirst() {}, advice() {} }, sound: { ...t.g.sound, ctx: {}, mute: false, deaf: false, say() {}, stream, clips: () => [] }, record: { ...t.g.record, session: 's', fault: (...e) => assert.fail(e.join()) } };
  const of = async (secs, rows, go) => {
    ago = secs, (R.talk.length = 1);
    // it goes on for as long as the voice does, and ends when nobody wants it any more
    globalThis.fetch = async (_, o) => new Response(new ReadableStream({ start(c) { for (const r of rows) c.enqueue(new TextEncoder().encode(JSON.stringify(r) + '\n')); o.signal.addEventListener('abort', () => c.error(o.signal.reason)); } }));
    const over = go();
    await new Promise((ok) => setTimeout(ok, 30));
    t.stop();
    await Promise.race([over, new Promise((ok) => setTimeout(ok, 30))]);
    return R.talk.slice(1).map((l) => l.text);
  };
  const said = [{ t: 'quick', reply: true, marks: { absurd: 1, real: 5, taxi: 1 } }, { t: 'say', text: line }, { t: 'words', line, other: '' }, { t: 'pcm', a: '' }], answer = () => t.answer(R, 'give', {}), read = () => t.read([[line, line, 'name']]);
  assert.deepEqual([await of(1, said, answer), await of(0, said, answer), await of(1, said.slice(0, 3), answer), await of(1, [...said, { t: 'end' }], answer)], [['Ελένη με λένε…'], [], [], [line]]);
  assert.deepEqual([await of(1, said.slice(3), read), R.topic, await of(1, [], read)], [['Ελένη με λένε…'], 'name', []]);
});
test('what the passenger agrees to pay is kept for the receipt, and the server is told of the meter only when it is about paying', async (x) => {
  x.mock.method(Math, 'random', () => 0);
  const { t, notes } = set({ think: true }), R = { ...rider('anna'), turns: 1, used: new Set(), shown: 4.7, most: 9, talk: [{ who: 'd', text: 'Χθες είδα έναν.' }] };
  Object.assign(t, { log: [], tales: [], can: { think: true, quick: true }, ride: () => '', mic: {} });
  Object.assign(t.f, { ride: R, done: 30, hush: 0, tape: { put() {}, mark() {}, stop() {} }, refusal: { settle() {} }, workshop: { sells: () => false }, facts: () => '', shown: () => 0, show() {}, say() {} });
  t.g = { hud: { thirst() {}, advice() {} }, sound: { ...t.g.sound, deaf: false, say() {} }, record: { ...t.g.record, session: 's', fault: (...e) => assert.fail(e.join()) } };
  t.f.g = t.g;
  let sent;
  const rows = [{ t: 'quick', reply: true, marks: { absurd: 1, real: 5, taxi: 1 } }, { t: 'pays', sum: 17 }, { t: 'say', text: 'Ορίστε.' }, { t: 'words', line: 'Ορίστε.', other: '' }, { t: 'end' }];
  globalThis.fetch = async (_, o) => ((sent = JSON.parse(o.body)), new Response(rows.map((r) => JSON.stringify(r) + '\n').join('')));
  await t.answer(R, 'give', {});
  assert.deepEqual([sent.money, R.deal], [undefined, undefined], 'a story');
  t.f.hush = 0; // nobody counts it down here
  R.talk.push({ who: 'd', text: 'Δεκαεφτά ευρώ μου χρωστάς.' });
  assert.equal(t.beat({ ...R, turns: 5, left: 10, dist: 900 }, false, false), 'give', 'and no old story now');
  await t.answer(R, 'give', {});
  assert.deepEqual([sent.money, R.deal, notes.at(-1), R.talk.at(-1).text], [{ meter: 4.7, owes: 4.7, gives: 50 }, 17, ['haggle', { sum: 17, meter: 4.7 }], 'Ορίστε.']);
});
test('everybody has a few things to tell about themselves', () => {
  for (const p of Object.values(CITIES).flatMap(({ talk }) => talk.people)) assert.ok(p.facts.length >= 5 && p.facts.every((f) => f.length <= 120), p.name);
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
test('without a pass the button says for a few seconds that one can talk, and then a phone keeps a small one, which gives way to the price', () => {
  const { t } = set(), seen = [], ride = { ...rider('anna'), person: {} }, see = (secs) => (t.update(secs, 900), seen.at(-1));
  Object.assign(t.g, { touch: true, first: { on: true }, hud: { ...t.g.hud, mic: (is) => seen.push(is), offers: (price, asked) => seen.push(price && [price, !!asked]), thirst() {}, advice() {} } });
  t.mic = { open() {} }, t.f.tape = { stop() {} };
  t.f.ride = ride;
  assert.equal(see(1), undefined, 'nothing for sale, or an app that gives no microphone');
  t.can.passes = [{ cents: 120 }];
  assert.equal(see(1), 'small', 'whoever has read it often enough');
  t.g.tips = { shows: (R) => !R.old };
  assert.deepEqual([see(1), see(6), see(2), see(60)], ['unpaid', 'unpaid', 'small', 'small'], 'also on the first ride');
  t.offers(9);
  assert.deepEqual(see(5), ['1,20\u00a0€', false]);
  assert.equal(see(5), 'small', 'and it is back');
  t.offers(9), t.leave();
  t.f.ride = null;
  assert.equal(see(1), null, 'nobody is in the cab');
  t.f.ride = { ...rider('anna'), person: {} };
  assert.equal(see(1), 'unpaid', 'the next one has it at once');
  t.offers(9);
  assert.deepEqual([see(5), see(5)].at(-1), 'small', 'the price has said it: not once more in words');
  t.f.ride = { ...rider('anna'), person: {}, old: true }, t.leave();
  assert.equal(see(1), 'small');
  t.g.touch = false, t.leave();
  assert.equal(see(1), null, 'with a keyboard there is the space bar');
  t.f.ride = { ...rider('anna'), person: {} }, t.leave();
  assert.deepEqual([see(1), see(8)], ['unpaid', 'small'], 'and the button too, as long as they are new to it');
});
test('whoever has never talked to a passenger reads whom the button is for, and that one of them waits for an answer', () => {
  const { t } = set({ think: true }), seen = [], R = { ...rider('anna'), person: {}, turns: 0 }, see = () => (t.update(0.1, 100), seen.at(-1));
  Object.assign(t, { tales: [], state: 'idle' }), Object.assign(t.f, { ride: R, queue: [], hush: 0, answers: {} });
  t.g.hud = { mic: (is) => seen.push(is) };
  assert.equal(see(), 'new');
  R.waiting = {};
  assert.equal(see(), 'asked');
  t.state = 'thinking';
  assert.equal(see(), 'thinking');
  Object.assign(t, { state: 'idle' }), (R.turns = 1);
  assert.equal(see(), 'idle', 'they have');
  R.turns = 0, t.tales = [{}];
  assert.equal(see(), 'idle', 'on another day');
  t.tales = [], (t.f.ride = null), (t.f.answers = { now: { window: true } });
  assert.equal(see(), 'idle', 'the seller at the window is no passenger');
});
test('without a pass there is a way to answer for a few seconds after the question, only where one is for sale', () => {
  const { t, notes } = set(), shown = [], ride = rider('anna');
  Object.assign(t.g, { first: { on: true }, hud: { offers: (price) => shown.push(price) } });
  t.f.ride = ride;
  t.bring(ride);
  t.can.passes = [{ cents: 120 }, { cents: 270 }];
  t.bring(ride);
  assert.deepEqual(shown, [], 'nothing for sale, and then somebody on their first ride');
  t.g.first.on = false;
  t.bring(ride);
  assert.deepEqual([shown, notes.at(-1)], [['1,20\u00a0€'], ['pass', { at: 'question' }]]);
  for (let s = 0; s < 14; s++) t.update(1, 900);
  assert.equal(shown.length, 1);
  t.update(2, 900), t.update(9, 900);
  assert.deepEqual(shown, ['1,20\u00a0€', null], 'it goes, and once');
  t.f.ride = null;
  assert.equal(t.offers(9), false, 'nobody is in the cab');
  Object.assign(t.can, { think: true, plain: false });
  assert.equal(t.price, null, 'whoever has a pass');
});

test('a pass for the next press that did not come is asked for again, and what is said then is not lost', async () => {
  const { t } = set(), come = [() => new Response('', { status: 502 }), () => Response.json({ token: 'a', whole: 'b' })];
  globalThis.fetch = async (to) => (assert.equal(to, 'talk/ear'), come.shift()());
  t.pass();
  await assert.rejects(t.next);
  assert.equal(t.next, null);
  t.pass();
  assert.deepEqual(await t.next, { token: 'a', whole: 'b' });
});

/** What ElevenLabs and our own server answer, or null where nothing gets through, or 'late' where it takes too long. up: they listen while it is being said, and heard: what they make of that. Says who was asked, and with what: loud is what our server gets out of it. */
async function told({ them, us, up, heard, english = false, page = Ear }) {
  const asked = [], lines = [], { timeout } = AbortSignal, answer = (v, signal) => {
    if (v === 'late') return new Promise((_, no) => signal.addEventListener('abort', () => no(signal.reason)));
    if (!v) throw new TypeError('NetworkError when attempting to fetch resource.');
    return Response.json(v, { status: v.status || 200 });
  };
  AbortSignal.timeout = (ms) => (assert.ok(Number.isInteger(ms)), timeout.call(AbortSignal, Math.ceil(ms / 50)));
  globalThis.WebSocket = class {
    readyState = 1;
    constructor() { lines.push('open'), queueMicrotask(() => (up ? this.says({ message_type: 'session_started' }) : this.onclose())); }
    says(m) { this.onmessage({ data: JSON.stringify(m) }); }
    send(m) { if (JSON.parse(m).commit && heard) queueMicrotask(() => this.says({ message_type: 'committed_transcript', text: heard })); }
    close() { lines.push('close'), this.onclose(); }
  };
  globalThis.fetch = async (to, { body, headers, signal }) => (String(to).startsWith('https://api.elevenlabs.io/') ? (asked.push('them'), answer(them, signal)) : (asked.push([to, headers['x-pass'], body.length, Math.max(...decode(body)).toFixed(1)]), answer(us, signal)));
  const ear = new page(Promise.resolve({ token: 'a', whole: 'once' }), { english, onText() {} });
  ear.hear(new Int16Array(1600).map((_, i) => 9830 * Math.sin(i / 5))), ear.hear(new Int16Array(400), true);
  try {
    return { text: await ear.words(), asked, lines, round: ear.round, error: ear.error };
  } finally {
    AbortSignal.timeout = timeout;
  }
}
const OURS = ['talk/hear?fine&city=athens', 'once', 1004, '0.3'];
test('where something keeps the browser from ElevenLabs the story goes by our own server, and from then on at once', async () => {
  const { Ear: page } = await import('./talk.js?shut');
  assert.deepEqual(await told({ page, them: { text: 'Γεια [γέλια]' } }), { text: 'Γεια', asked: ['them'], lines: ['open'], round: '', error: undefined });
  const no = await told({ page, them: { status: 403, text: '' }, us: { text: 'Γεια' } });
  assert.deepEqual([no.text, no.asked, no.error.slice(0, 10)], ['', ['them'], 'scribe 403'], 'they were reached, and said no: we would hear the same');
  const spare = await told({ page, us: { text: 'Γεια' }, up: true, heard: 'Γεια σας' });
  assert.deepEqual([spare.text, spare.asked], ['Γεια σας', ['them']], 'they have been listening, so we have it already');
  assert.deepEqual((await told({ page })).error, 'NetworkError when attempting to fetch resource.', 'no network at all');
  assert.deepEqual(await told({ page, us: { text: 'Γεια' } }), { text: 'Γεια', asked: ['them', OURS], lines: ['open', 'close'], round: 'shut', error: undefined });
  assert.deepEqual(await told({ page, us: { text: 'Hi' }, english: true }), { text: 'Hi', asked: [['talk/hear?fine&city=athens&english', ...OURS.slice(1)]], lines: [], round: 'shut', error: undefined });
});
test('a pass that ElevenLabs does not know is replaced once, if nothing was heard meanwhile', async () => {
  const { Ear: page } = await import('./talk.js?refused'), press = async (known, heard) => {
    const used = [];
    let more = 0;
    globalThis.WebSocket = class {
      readyState = 1;
      constructor() { queueMicrotask(() => (heard ? this.says({ message_type: 'session_started' }) : this.onclose())); }
      says(m) { this.onmessage({ data: JSON.stringify(m) }); }
      send(m) { if (JSON.parse(m).commit) queueMicrotask(() => this.says({ message_type: 'committed_transcript', text: heard })); }
      close() { this.onclose(); }
    };
    globalThis.fetch = async (u) => (used.push(u.searchParams.get('token')), Response.json({ text: 'Γεια' }, { status: known.includes(used.at(-1)) ? 200 : 403 }));
    const ear = new page(Promise.resolve({ token: 'a', whole: 'old' }), { onText() {}, again: async () => (more++, { token: 'b', whole: 'new' }) });
    ear.hear(new Int16Array(1600)), ear.hear(new Int16Array(400), true);
    return [await ear.words(), used, more];
  };
  assert.deepEqual(await press(['new']), ['Γεια', ['old', 'new'], 1]);
  assert.deepEqual(await press([]), ['', ['old', 'new'], 1], 'and not for ever');
  assert.deepEqual(await press(['new'], 'Γεια σας'), ['Γεια σας', ['old'], 0], 'nobody waits for what is there already');
  assert.deepEqual(await press(['old']), ['Γεια', ['old'], 0]);
});
test('what our server could not get understood goes there once more with another pass, unless it has taken long already', async () => {
  const { Ear: page } = await import('./talk.js?ours'), press = async (...answers) => {
    const used = [];
    globalThis.WebSocket = class { constructor() { queueMicrotask(() => this.onclose()); } close() {} };
    globalThis.fetch = async (u, { headers }) => {
      if (!String(u).startsWith('talk/hear')) throw new TypeError('Failed to fetch');
      used.push(headers['x-pass']);
      const status = answers.shift();
      return Response.json(status === 200 ? { text: 'Γεια' } : { error: 'failed', scribe: 403 }, { status });
    };
    const ear = new page(Promise.resolve({ token: 'a', whole: 'old' }), { onText() {}, again: async () => ({ token: 'b', whole: 'new' }) });
    ear.hear(new Int16Array(1600)), ear.hear(new Int16Array(400), true);
    return [await ear.words(), used, ear.error];
  };
  assert.deepEqual(await press(403, 200), ['Γεια', ['old', 'new'], 'hear 403 scribe 403'], 'also at the first press, when the straight way has just failed');
  assert.deepEqual(await press(502, 200), ['Γεια', ['old', 'new'], 'hear 502 scribe 403']);
  assert.deepEqual(await press(403, 403), ['', ['old', 'new'], 'hear 403 scribe 403'], 'and not for ever');
  for (const status of [504, 422]) assert.deepEqual((await press(status)).slice(0, 2), ['', ['old']]);
});
test('a line too slow for all of it: what was heard meanwhile will do, or else a quarter of the size goes by our server, and from then on nothing else', async () => {
  const { Ear: page } = await import('./talk.js?slow'), { Ear: other } = await import('./talk.js?slower');
  const ready = await told({ page, them: 'late', us: { text: 'Γεια' }, up: true, heard: 'Γεια σας' });
  assert.deepEqual([ready.text, ready.asked, ready.round], ['Γεια σας', ['them'], '']);
  assert.deepEqual(await told({ page, them: { text: 'Όχι' }, us: { text: 'Γεια' }, up: true }), { text: 'Γεια', asked: [OURS], lines: [], round: 'slow', error: undefined });
  assert.deepEqual(await told({ page: other, them: 'late', us: { text: 'Γεια' }, up: true }), { text: 'Γεια', asked: ['them', OURS], lines: ['open', 'close'], round: 'slow', error: undefined });
});
test('what is said to a tourist is Greek or English, and never taken for a third language', async () => {
  const live = [], whole = [];
  globalThis.WebSocket = class { constructor(u) { live.push(u.searchParams); queueMicrotask(() => this.onclose()); } close() {} };
  globalThis.fetch = async (_, { body }) => (whole.push(body), Response.json({ text: 'Hi' }));
  for (const english of [true, false]) {
    const ear = new Ear(Promise.resolve({ token: 'a', whole: 'once' }), { english, onText() {} });
    ear.up = true; // they can be reached
    await ear.words();
  }
  assert.deepEqual(live.map((p) => [p.get('language_code'), p.getAll('secondary_languages')]), [['en', ['el']], ['el', []]]);
  for (const said of [live[1], whole[1]]) assert.deepEqual(['ταρίφας', 'Ομόνοια', 'Τσιμισκή'].map((t) => said.getAll('keyterms').includes(t)), [true, true, false], 'the names of this city are expected, and of no other');
  assert.deepEqual(whole.map((f) => [f.get('language_code'), f.getAll('secondary_language_codes'), f.has('keyterms')]), [['en', ['el'], false], ['el', [], true]]);
});

/** Somebody with a pass, in the middle of a ride. status: what the server says when it is asked. */
function paid(status, left = 1e6) {
  const { t, notes } = set({ think: true }), now = Date.now(), toasts = [], offers = [], until = now + left, passes = [{ hours: 4, cents: 180 }];
  globalThis.fetch = async () => Response.json(status === 'over' ? { think: false, paid: null, passes } : status === 'on' ? { think: true, paid: { until } } : {}, { status: status === 'silent' ? 503 : 200 });
  Object.assign(t.can, { paid: { until } }), Object.assign(t, { state: 'idle', chance: 0, mic: { open() {} } }), Object.assign(t.f, { ride: {}, answers: {}, tape: { stop() {} } });
  Object.assign(t.g, { clock: { now }, hud: { plain() {}, thirst() {}, advice() {}, mic() {}, toast: (text) => toasts.push(text), offers: (price) => offers.push(price) } });
  return { t, toasts, offers, over: () => notes.filter(([what]) => what === 'enough').length };
}
const soon = () => new Promise((ok) => setTimeout(ok, 20));
test('when their pass is over they hear it once, and can buy another one where they sit', async () => {
  for (const first of ['enough', 'changed']) { // whoever talks hears it from the passenger, and everybody else from the city
    const v = paid('over');
    void v.t[first]({ message: 'enough', who: 'off' }), await soon();
    if (v.t.can.paid) await v.t.changed();
    assert.deepEqual([v.toasts, v.offers, v.over(), v.t.plain], [['Το πάσο σας τελείωσε. Η βάρδιά σας συνεχίζεται.'], ['1,80\u00a0€'], 1, true], first);
  }
  const v = paid('over'); // the city's word comes while the page still asks what is left after the passenger's
  void v.t.enough({ message: 'enough', who: 'off' }), await v.t.changed(), await soon();
  assert.deepEqual([v.toasts.length, v.offers.length, v.over()], [1, 1, 1]);
});
test('whoever has had all the answers of their pass hears that it is this, once in a shift, and the button offers another', async () => {
  const v = paid('on'), until = v.t.can.paid.until, passes = [{ hours: 4, cents: 180 }], again = [];
  v.t.g.hud.offers = (price, asked, more) => again.push([price, more]);
  globalThis.fetch = async () => Response.json({ think: false, paid: { until, spent: 3000 }, passes });
  v.t.enough({ message: 'enough', who: 'you' });
  assert.equal(v.t.on, false, 'nobody waits for the server');
  await soon();
  assert.deepEqual([v.toasts, again, v.over()], [['Το πάσο σας έφτασε το όριο των 3.000 απαντήσεων, γι’ αυτό οι πελάτες δεν σας απαντούν πια. Χωρίς ουρά μπαίνετε ως ' + till(until) + '.'], [['1,80\u00a0€', true]], 1]);
  v.t.explains(3000);
  assert.equal(v.toasts.length, 1);
  assert.match(used('today'), /αύριο/, 'one that was given has more tomorrow');
});
test('the two hours that a passenger has left begin with the first word, and when they are over there is a way to go on, unless none is to be had', async () => {
  const v = paid('on', 86400e3), told = [];
  v.t.g.updates = { tell: (what) => told.push(what) };
  const says = (can) => (globalThis.fetch = async () => Response.json(can)), until = Date.now() + 2 * 3600e3, passes = [{ hours: 4, cents: 180 }];
  Object.assign(v.t.can.paid, { rider: true, waits: true });
  says({ think: true, paid: { until: until + 1e8, rider: true, waits: true } }), await v.t.look(true);
  assert.deepEqual(v.toasts, [], 'still waiting');
  says({ think: true, paid: { until, rider: true } }), await v.t.look(true), await v.t.look(true);
  assert.equal(v.toasts.length, 1), assert.match(v.toasts[0], /άρχισαν: ως .+ στ(η|ις) \d+:\d\d\./);
  says({ think: false, paid: null, passes }), await v.t.changed();
  assert.deepEqual([v.toasts[1], v.offers.length, told.length, told[0].sells], ['Το πάσο του Χρήστου τελείωσε. Η βάρδιά σας συνεχίζεται.', 1, 1, true]);
  assert.match(told[0].title, /από 1,80\u00a0€.+δεν είναι συνδρομή/);
  const w = paid('over');
  w.t.g.updates = v.t.g.updates, w.t.can.paid.rider = true;
  says({ think: false, paid: null, passes, full: true }), void w.t.enough({ message: 'enough', who: 'off' }), await soon();
  assert.deepEqual([w.toasts.length, w.offers.length, told.length], [1, 0, 1], 'all passes are taken');
  const x = paid('over');
  x.t.g.updates = v.t.g.updates;
  await x.t.changed();
  assert.deepEqual([x.offers.length, told.length], [1, 1], 'a pass of another kind');
});
test('and not while they are talking, nor if they have more hours, nor if nobody answers', async () => {
  const v = paid('over');
  v.t.state = 'thinking', void v.t.changed(), await soon();
  assert.deepEqual([v.toasts, v.t.on], [[], true]);
  v.t.state = 'idle', await new Promise((ok) => setTimeout(ok, 350));
  assert.deepEqual([v.toasts.length, v.t.on], [1, false]);
  for (const status of ['on', 'silent']) {
    const v = paid(status);
    await v.t.changed();
    assert.deepEqual([v.toasts, v.offers, v.t.on], [[], [], true], status);
  }
});
test('five minutes before that they are told, once for each pass', () => {
  const v = paid('on', 4.5 * 60e3);
  for (let i = 0; i < 3; i++) v.t.update(0.1, 500);
  assert.deepEqual(v.toasts, ['Το πάσο σας τελειώνει σε 5 λεπτά.']);
  const far = paid('on', 60 * 60e3);
  far.t.update(0.1, 500);
  assert.deepEqual(far.toasts, []);
});
test('whoever has driven long enough hears once that a pass costs them less, and it stays for sale', () => {
  const kept = {}, had = globalThis.localStorage, deal = { hours: 720, cents: 350, was: 430 };
  globalThis.localStorage = { getItem: (k) => kept[k] ?? null, setItem: (k, v) => (kept[k] = String(v)) };
  try {
    const at = (more) => { const v = set(); Object.assign(v.t.can, { plain: true, ...more }); return v; };
    const week = { hours: 168, cents: 290 }, v = at({ passes: [deal] }), again = at({ passes: [week, deal] });
    assert.deepEqual([v.t.tells(), v.t.tells(), v.t.price, v.notes.filter(([what]) => what === 'less').length], [{ days: 30, price: '3,50\u00a0€', was: '4,30\u00a0€' }, null, '3,50\u00a0€', 1]);
    assert.deepEqual([again.t.tells(), again.t.deal], [null, deal], 'nor on another day');
    for (const no of [at({ passes: [{ hours: 168, cents: 290 }] }), at({ plain: false, paid: { until: 1 } })]) assert.deepEqual([no.t.tells(), no.t.deal], [null, null]);
  } finally {
    globalThis.localStorage = had;
  }
});

/** Somebody new, with their first passenger in the cab. host: whether it is the one who says how things are done (host.js). */
function newcomer({ host = true, left = 6 } = {}) {
  const { t, notes } = set(), toasts = [], offers = [], plain = [], asked = [], mic = { node: null, open() {}, drop() { this.node = null; } };
  Object.assign(t.can, { taste: { left, hear: true, think: true, quick: true }, passes: [{ hours: 168, cents: 390 }] });
  Object.assign(t, { state: 'idle', chance: 0, tales: [], mic, answer: async (_, rhythm, log) => { asked.push(rhythm), (log.first = 1); } });
  Object.assign(t.f, { done: 0, state: 'ride', answers: { hears: () => false }, refusal: {}, stopFor: 0, here: false, tape: { stop() {}, heard: () => ({}), done() {} }, shown: (n) => n, hold() {} });
  Object.assign(t.g, { hud: { plain: (on) => plain.push(on), thirst() {}, advice() {}, mic() {}, deaf() {}, toast: (text) => toasts.push(text), offers: (price) => offers.push(price) }, tips: { unheard: () => toasts.push('price') } });
  Object.assign(t.g.sound, { listen() {}, preload() {}, ctx: {} }), Object.assign(t.g.record, { ready: Promise.resolve(true), use() {} });
  const board = () => t.board((t.f.ride = { p: { voice: 'anna' }, ...(host && { host: { said: [] } }), t: 0, key: 'r', dist: 900, left: 900, said: new Set() }));
  return { t, notes, toasts, offers, plain, asked, mic, board };
}
test('the passenger who says how things are done answers without a pass, as often as the server says, and asks nothing back', async () => {
  const v = newcomer(), { t } = v;
  v.board();
  assert.deepEqual([t.on, t.plain, t.can.speak, v.plain.at(-1), v.notes], [true, false, false, false, []], 'directions stay recorded');
  assert.equal(t.price, '3,90\u00a0€', 'the menu still sells one');
  for (let i = 0; i < 6; i++) await t.turn('Πώς βάζω βενζίνη;', 0, []);
  assert.deepEqual([v.asked, t.plain, v.toasts], [['give', 'give', 'give', 'give', 'give', 'rest'], true, ['Η πρώτη κουβέντα ήταν κερασμένη. Για τις επόμενες υπάρχει το πάσο.']], 'the last answer asks nothing more');
  assert.deepEqual([v.offers, v.notes.at(-1)], [['3,90\u00a0€'], ['enough', 'taste']]);
  t.leave(), v.board();
  assert.equal(t.plain, true, 'and none for the next one');
});
test('it is over with the ride, and what is left is for the next passenger only if this one has not paid', async () => {
  const v = newcomer(), { t } = v;
  v.board();
  await t.turn('Χθες είδα έναν πράκτορα στη Συγγρού.', 0, []);
  t.leave();
  assert.deepEqual([t.plain, t.can.taste.left, v.toasts], [true, 5, []]);
  v.board();
  assert.deepEqual([t.on, t.can.left], [true, 5]);
  t.leave(), t.board((t.f.ride = { p: { voice: 'anna' }, t: 0, key: 's', dist: 900, left: 900, said: new Set() }));
  assert.equal(t.plain, true);
});
test('when the day has no free answers left before they had one, nobody tells them that they had', () => {
  const v = newcomer();
  v.board(), v.t.enough({ message: 'enough', who: 'off' });
  assert.deepEqual([v.t.plain, v.toasts, v.offers, v.notes.at(-1)], [true, [], ['3,90\u00a0€'], ['enough', 'taste']]);
});
test('any other passenger, or one with no answers left, is what everybody without a pass meets', () => {
  for (const v of [newcomer({ host: false }), newcomer({ left: 0 })]) v.board(), assert.deepEqual([v.t.plain, v.notes], [true, []]);
});
test('the microphone is asked for at the second press of the space bar, which many take for the brake, and is let go again', async () => {
  const v = newcomer(), { t } = v;
  let asks = 0;
  v.mic.allow = async () => void (asks++, (v.mic.node = {})), (t.next = {}), (t.ready = Promise.resolve());
  v.board(), t.press();
  assert.deepEqual([asks, v.toasts.length], [0, 1]);
  t.press(), await soon();
  assert.deepEqual([asks, !!v.mic.node], [1, true]);
  t.leave();
  assert.equal(v.mic.node, null);
  const w = newcomer(); // the button, or an answer to what the passenger has asked: that is meant
  w.mic.allow = async () => void (asks++, (w.mic.node = {})), (w.t.next = {}), (w.t.ready = Promise.resolve());
  w.board(), w.t.press(true), await soon();
  assert.equal(asks, 2);
});
test('the code of a link leaves the address before the server is asked, and is tried again if there was no answer', async () => {
  const { t, notes } = set(), tab = new Map(), asked = [];
  globalThis.sessionStorage = { getItem: (k) => tab.get(k) ?? null, setItem: (k, v) => void tab.set(k, v), removeItem: (k) => void tab.delete(k) };
  globalThis.history = { state: null, replaceState: (state, title, to) => (globalThis.location = new URL(to, location)) };
  let is = 'failed';
  globalThis.fetch = async (at, { body }) => (asked.push([String(location), JSON.parse(body).id]), Response.json({ is }));
  globalThis.location = new URL('http://localhost/?q=light&code=AEHK-3479');
  await t.bought();
  is = 'ok';
  await t.bought(); // the page once more
  await t.bought();
  assert.deepEqual(asked, Array(2).fill(['http://localhost/?q=light', 'AEHK-3479']));
  assert.deepEqual([notes, tab.size], [[['code', 'failed'], ['code', 'ok']], 0]);
});

test('passengers answer as soon as a shift that was late has been written down, and Space asks for it', async (t) => {
  const { fetch, document } = globalThis;
  t.after(() => Object.assign(globalThis, { fetch, document }));
  globalThis.document = { referrer: '' };
  let up = false, asked = 0;
  globalThis.fetch = async (url) => Response.json(/status/.test(url) ? { think: true, hear: true, paid: { until: Date.now() + 1e6 } } : {}, { status: 200 });
  const toasts = [], hud = { plain() {}, talks() {}, toast: (text) => toasts.push(text) };
  const record = { ready: Promise.resolve(false), note() {}, use() {}, again: async () => (asked++, up && ((record.ready = Promise.resolve(true)), record.onLate())) };
  const talk = new Talk({ g: { record, hud, sound: { learn() {} } } }), soon = () => new Promise((ok) => setTimeout(ok, 20));
  await talk.ready, await soon();
  talk.can = {}; // what the page is left with
  talk.press();
  assert.deepEqual([talk.on, asked, toasts.length], [false, 1, 1]);
  up = true;
  talk.press(), await soon();
  assert.deepEqual([talk.on, asked], [true, 2]);
});
test('a story grows with what is new in it: the same word again and again brings nothing', () => {
  const { t } = set({ think: true }), R = { turns: 0, worth: 0, talk: [] }, good = { absurd: 7, real: 5, taxi: 5 };
  Object.assign(t, { tales: [] });
  Object.assign(t.f, { ride: R, tape: { mark() {} }, shown: (w) => w });
  t.g = { hud: { thirst() {}, advice() {} } };
  const say = (text, marks = good) => (R.turns++, R.talk.push({ who: 'd', text }, { who: 'p', text: 'Σοβαρά;' }), t.mark(marks), R.worth);
  const first = say('Χθες πήρα ένα φάντασμα από το νεκροταφείο.');
  assert.ok(first > 1);
  for (const text of ['Φάντασμα!', 'φάντασμα φάντασμα', 'Φαντάσματα.', 'Ένα φάντασμα από το νεκροταφείο πήρα χθες.']) assert.equal(say(text), first, text);
  const more = say('Το φάντασμα πλήρωσε με δραχμές και ζήτησε απόδειξη.');
  assert.ok(more > first);
  assert.equal(say('Φάντασμα', { ...good, mean: true }), 0); // what is hateful still costs everything
});
test('good company counts as well, line by line, and who is good at it is not told to talk of agents', () => {
  const { t } = set({ think: true }), R = { turns: 0, worth: 0, talk: [] }, told = [], plain = { absurd: 0.5, real: 4, taxi: 1 };
  Object.assign(t, { tales: [] });
  Object.assign(t.f, { ride: R, tape: { mark() {} }, shown: (w) => w });
  t.g = { hud: { thirst() {}, advice: (x) => told.push(x) } };
  const say = (text, company) => (R.turns++, R.talk.push({ who: 'd', text }), t.mark({ ...plain, company }), R.worth);
  const got = ['Μάγειρας; Δύσκολη δουλειά.', 'Η μάνα μου ήθελε να γίνω γιατρός.', 'Το γιουβέτσι το βάζετε με κανέλα;', 'Αυτό αξίζει περισσότερο από σύνταξη.', 'Εμένα με έμαθε να τηγανίζω ο παππούς μου.', 'Προσοχή στα σκαλιά, έχει πάγο.', 'Να φέρω και τη γυναίκα μου Κυριακή;'].map((x) => say(x, 8));
  assert.ok(got.every((w, i) => !i || w >= got[i - 1]) && got[0] < 0.5, got.join());
  assert.deepEqual([got.at(-1), told.length], [1.5, 0]);
  assert.equal(say('Προσοχή στα σκαλιά, έχει πάγο.', 8), 1.5);
  say('Ναι.', 1);
  assert.deepEqual([R.worth, told.length], [1.5, 1]);
});
