// What passengers bring up when nobody can answer them.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

globalThis.location = new URL('http://localhost/');
globalThis.localStorage = { kept: {}, getItem(k) { return this.kept[k] ?? null; }, setItem(k, v) { this.kept[k] = v; } };
const { decode } = await import('./adpcm.js'), { Ear, Talk, status: ask } = await import('./talk.js'), { HEAVY, OPENERS, OPENERS_EN, PEOPLE, REACT } = await import('./tales.js'), { even, key, voices } = await import('./cast.js');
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
test('neither the way back to an old story nor something odd comes between a driver and the answer to what they were asked', () => {
  const { t } = set(), near = { turns: 5, run: 1, left: 300, dist: 3000 }, dull = { turns: 3, run: 3, left: 3000, dist: 3000, sane: 2 };
  t.f.state = 'ride';
  assert.deepEqual([t.beat(near), t.beat(near, false, true), t.beat(near, true)], ['back', 'ask', 'ask']);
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
test('on a phone without a pass the button stands there with every passenger, and gives way to the price', () => {
  const { t } = set(), seen = [], ride = { ...rider('anna'), person: {} }, see = (secs) => (t.update(secs, 900), seen.at(-1));
  Object.assign(t.g, { touch: true, first: { on: true }, hud: { ...t.g.hud, mic: (is) => seen.push(is), offers: (price, asked) => seen.push(price && [price, !!asked]), thirst() {}, advice() {} } });
  t.mic = { open() {} }, t.f.tape = { stop() {} };
  t.f.ride = ride;
  assert.equal(see(1), undefined, 'nothing for sale, or an app that gives no microphone');
  t.can.passes = [{ cents: 120 }];
  assert.equal(see(1), 'unpaid', 'also on the first ride');
  t.offers(9);
  assert.deepEqual(see(5), ['1,20\u00a0€', false]);
  assert.equal(see(5), 'unpaid', 'and it is back');
  t.offers(9), t.leave();
  t.f.ride = null;
  assert.equal(see(1), null, 'nobody is in the cab');
  t.f.ride = ride;
  assert.equal(see(1), 'unpaid', 'the next one has it at once');
  t.g.touch = false, t.leave();
  assert.equal(see(1), null, 'with a keyboard there is the space bar');
  t.g.tips = { shows: (R) => R === ride }, t.leave();
  assert.equal(see(1), 'unpaid', 'and the button too, as long as they are new to it');
  t.f.ride = { ...ride }, t.leave();
  assert.equal(see(1), null);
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
const OURS = ['talk/hear?fine', 'once', 1004, '0.3'];
test('where something keeps the browser from ElevenLabs the story goes by our own server, and from then on at once', async () => {
  const { Ear: page } = await import('./talk.js?shut');
  assert.deepEqual(await told({ page, them: { text: 'Γεια [γέλια]' } }), { text: 'Γεια', asked: ['them'], lines: ['open'], round: '', error: undefined });
  const no = await told({ page, them: { status: 403, text: '' }, us: { text: 'Γεια' } });
  assert.deepEqual([no.text, no.asked, no.error.slice(0, 10)], ['', ['them'], 'scribe 403'], 'they were reached, and said no: we would hear the same');
  const spare = await told({ page, us: { text: 'Γεια' }, up: true, heard: 'Γεια σας' });
  assert.deepEqual([spare.text, spare.asked], ['Γεια σας', ['them']], 'they have been listening, so we have it already');
  assert.deepEqual((await told({ page })).error, 'NetworkError when attempting to fetch resource.', 'no network at all');
  assert.deepEqual(await told({ page, us: { text: 'Γεια' } }), { text: 'Γεια', asked: ['them', OURS], lines: ['open', 'close'], round: 'shut', error: undefined });
  assert.deepEqual(await told({ page, us: { text: 'Hi' }, english: true }), { text: 'Hi', asked: [['talk/hear?fine&english', ...OURS.slice(1)]], lines: [], round: 'shut', error: undefined });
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
    assert.deepEqual([v.toasts, v.offers, v.over(), v.t.plain], [['Οι ώρες σας με κουβέντα τελείωσαν. Η βάρδιά σας συνεχίζεται.'], ['1,80\u00a0€'], 1, true], first);
  }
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
  const kept = {}, had = globalThis.localStorage, deal = { hours: 720, cents: 220, answers: 300, was: 430 };
  globalThis.localStorage = { getItem: (k) => kept[k] ?? null, setItem: (k, v) => (kept[k] = String(v)) };
  try {
    const at = (passes, more) => { const v = set({ think: false, plain: true }); Object.assign(v.t.can, { passes, ...more }); return v; };
    const v = at([deal]), again = at([deal]);
    assert.deepEqual([v.t.tells(), v.t.tells(), v.t.price, v.notes.filter(([what]) => what === 'less').length], [{ days: 30, price: '2,20\u00a0€', was: '4,30\u00a0€' }, null, '2,20\u00a0€', 1]);
    assert.deepEqual([again.t.tells(), again.t.deal], [null, deal], 'nor on another day');
    for (const no of [at([{ hours: 168, cents: 220, answers: 100 }]), at(undefined, { paid: { until: 1 } })]) assert.deepEqual([no.t.tells(), no.t.deal], [null, null]);
  } finally {
    globalThis.localStorage = had;
  }
});
/** Somebody with a pass, and so many answers left of it. */
function buyer(left, packs = [{ answers: 350, cents: 350 }, { answers: 575, cents: 550 }]) {
  const { t, notes } = set({ think: true }), toasts = [], seen = [], ride = { ...rider('anna'), person: {} };
  Object.assign(t.can, { hear: true, speak: true, paid: { until: Date.now() + 1e9, left }, packs });
  Object.assign(t.g, { touch: true, first: { on: false }, hud: { toast: (s) => toasts.push(s), plain() {}, offers: (...o) => seen.push(o), mic: (...m) => seen.push(m), thirst() {}, advice() {} } });
  Object.assign(t, { mic: { open() {} }, looked: 0, state: 'idle', tales: [{}] }), Object.assign(t.f, { ride, hush: 1, queue: [], answers: {}, tape: { stop() {} } });
  return { t, notes, toasts, seen, see: () => (t.update(0.1, 900), seen.at(-1)) };
}
test('how many answers are left stands there once they are few, and is said once', () => {
  const { t, toasts, see } = buyer(22);
  assert.deepEqual([see(), t.wants, t.price], [['idle', 'Tap', undefined, null], null, null]);
  t.count(21), t.count(20), t.count(19);
  assert.deepEqual([toasts, see(), t.wants, t.price], [['Σας μένουν 20 απαντήσεις.'], ['idle', 'Tap', undefined, 19], 'pack', '3,50\u00a0€']);
  assert.equal(t.offers(9), false, 'they can still talk: the button for that stays where it is');
  assert.equal(buyer(undefined).t.left, Infinity, 'a code that was given, or a server from before');
});
test('after the last answer nobody waits for another story: there is a way to more, and on a phone it stays', () => {
  const { t, notes, toasts, seen, see } = buyer(1);
  t.enough({ message: 'enough', who: 'you', left: 0 }); // the last one went in another tab
  assert.deepEqual([t.on, t.plain, t.wants, notes.at(-1), toasts], [false, true, 'pack', ['enough', 'you'], ['Οι απαντήσεις σας τελείωσαν. Η βάρδιά σας συνεχίζεται.']]);
  assert.deepEqual(seen.at(-1), ['3,50\u00a0€', undefined, true]);
  t.chance = 0;
  assert.deepEqual(see(), ['spent', 'Tap']);
});
test('what nobody can give now is not sold, and a code that was given says what it always said', () => {
  const { t, seen } = buyer(3);
  t.enough({ message: 'enough', who: 'dry' });
  assert.deepEqual([t.wants, t.price, seen.filter((s) => s[2] === true)], [null, null, []]);
  const crowd = buyer(8);
  crowd.t.enough({ message: 'enough', who: 'you', left: 7 }); // too many from one address, and more answers would not help
  assert.deepEqual([crowd.toasts, crowd.t.left, crowd.t.wants], [['Για σήμερα τα είπατε όλα. Η βάρδιά σας συνεχίζεται.'], 7, null]);
  const free = buyer(undefined, undefined);
  delete free.t.can.packs;
  free.t.enough({ message: 'enough', who: 'you' });
  assert.deepEqual([free.toasts, free.t.wants], [['Για σήμερα τα είπατε όλα. Η βάρδιά σας συνεχίζεται.'], null]);
});
