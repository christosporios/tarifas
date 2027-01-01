// Two who get in together: how often, how they walk and sit, whose turn it is to speak, and what a page that is opened again knows of it.
import assert from 'node:assert/strict';
import { test } from 'node:test';

globalThis.location = new URL('http://localhost/?q=light');
globalThis.matchMedia = () => ({ matches: false, addEventListener() {} });
globalThis.addEventListener ??= () => {};
globalThis.document ??= { addEventListener() {} };
globalThis.localStorage = { kept: {}, getItem(k) { return this.kept[k] ?? null; }, setItem(k, v) { this.kept[k] = String(v); }, removeItem(k) { delete this.kept[k]; } };
const { Fares } = await import('./fares.js'), { Talk } = await import('./talk.js'), { Tape } = await import('./tape.js'), { Answers } = await import('./answers.js'), { Refusal } = await import('./refuse.js'), { Rare } = await import('./rare.js'), { HMM, NODS } = await import('./tales.js');
const { FROM, OFTEN, Pair, SOLEMN } = await import('./pair.js'), { CHILDREN, NAMES, PAIRS, lines, voiceOf } = await import('./pairs.js'), { Last, revive } = await import('./last.js'), { plain } = await import('./out.js'), { means } = await import('./answers.js'), { atOnce } = await import('../breathe.js'), { NAMES: RARE } = await import('./guests.js');

const none = () => {}, TUESDAY = Date.UTC(2026, 11, 29, 9), HOUR = 3600e3;
/** A cab with so many rides behind it, as in rare.test.js. recorded: whether the voices are there. */
function cab({ done = 10, hour = 12, now = TUESDAY, recorded = true } = {}) {
  localStorage.kept = { 'tarifas-guests': JSON.stringify(RARE), 'tarifas-gift': '9e15' };
  const said = [], subs = [], notes = [], ends = [], f = Object.create(Fares.prototype), car = { x: 0, z: 0, h: 0, v: 0, travel: 0, hits: [], lateral: 0 };
  const row = (to, x, z) => [to, to, x * 10, z * 10, 0, x * 10, z * 10], famous = [row('στη Βουλή', 1500, 0), row('στο Θησείο', 1500, 300), row('στην Πλάκα', 1500, -300), row('στο Α΄ Νεκροταφείο', 1500, 200)];
  const nav = { places: { famous, landmarks: [] }, edges: [{ i: 0, len: 100, a: 0, b: 0 }], shut: { off: () => false }, nearest: (x, z) => ({ e: nav.edges[0], s: 50, x, z, d: 0 }), under: () => null, offRoad: () => false, at: () => [0, 0, 1, 0] };
  const people = { setRider: none, send: (p) => people.walkers.push(p), enter: none, path: () => null, walkers: [], actors: [] };
  Object.assign(f, {
    t: 100, state: 'free', stopFor: 0, freeAt: 90, hush: 0, queue: [], heard: [], stars: [], money: 10, done, good: 0, shift: 1, empty: 0, signFor: 0, outside: 0, lately: [], asking: null, hail: [], known: [['στο Σύνταγμα', 'Syntagma', 0, 0]], stuck: () => false,
    ways: { plan: () => null }, detour: { update: none }, tape: new Tape(), save: none, guide: none, startTalk: () => said.push(['small talk']),
    g: {
      car, nav, people, touch: false, first: {}, map: { ride: none }, clock: { hour, now }, weather: { rain: 0 }, cabin: { drawMeter: none },
      sound: { cash: none, meter: none, door: () => said.push(['door']), hushNow: none, preload: none, left: 0, recorded: () => recorded, say(text, who) { said.push([who, text]); return 2; } },
      hud: { prompt: none, toast: none, receipt: (r) => r && (f.paper = r), job: none, stats: none, choices: none, runs: none, subtitle: (text, who) => subs.push([who || '', text]), promise: none, thirst: none },
      record: { fault: (at, e) => { throw e instanceof Error ? e : new Error(`${at}: ${e}`); }, note: (n, m) => notes.push([n, m]), board: none, end: (R, how, paid) => ends.push([how, paid]) },
    },
  });
  f.talk = Object.assign(Object.create(Talk.prototype), { f, g: f.g, can: { plain: true }, tales: [], state: 'idle', mic: { open: none }, leave: none, stop: none, update: none, weigh: () => null, bring: () => false, streets: async () => {}, tells: none });
  f.answers = new Answers(f), f.refusal = new Refusal(f), f.rare = new Rare(f), f.pair = new Pair(f), f.host = { board() {}, greets: () => false };
  f.workshop = { sells: () => false, board: () => said.push(['workshop']), update() {}, waits() {}, arrive() {}, end() {} }, f.smell = f.sugar = { board() {}, update() {} }, f.treat = f.admire = { update() {} }, f.pita = { board() {}, update() {}, end() {} }, f.pos = { board() {}, update() {}, pays() {} };
  const go = (secs, v = 8) => { for (let i = 0; i < secs * 10 && f.ride; i++) (car.v = v), (car.x += v / 10), (car.travel += v / 10), (f.t += 0.1), (f.stopFor = v < 0.6 ? f.stopFor + 0.1 : 0), f.converse(0.1), f.ride && (f.state === 'paying' ? f.paying(0.1, v) : f.riding(0.1, v)), (car.hits = []); };
  const r = { f, car, said, subs, notes, ends, go, voices: () => said.filter(([, text]) => text), note: (what) => notes.filter(([n]) => n === what).map(([, m]) => m) };
  r.with = (id, was) => { const p = { x: 0, z: 0, h: 0, ...f.pair.two(id) }; f.board((f.p = p), was); f.refusal.settle?.(); return r; };
  return r;
}
const share = (f, n = 20000) => { const c = {}; for (let i = 0; i < n; i++) { const id = f.pair.next((i + 0.5) / n)?.pair ?? 'none'; c[id] = (c[id] || 0) + 1 / n; } return c; };

test('one in 25 who wait are two, each kind at its hours', () => {
  const c = share(cab().f);
  assert.ok(Math.abs(1 - c.none - OFTEN) < 0.002, JSON.stringify(c));
  assert.deepEqual(Object.keys(c).sort(), ['aderfia', 'babas', 'giagia', 'mama', 'none', 'synadelfoi', 'zeugari']);
  assert.deepEqual(Object.keys(share(cab({ hour: 2 }).f)).sort(), ['files', 'none']);
  for (const [now, there] of [[TUESDAY, true], [TUESDAY + 3 * 24 * HOUR, false], [TUESDAY + 4 * 24 * HOUR, false], [TUESDAY + 6 * 24 * HOUR, true]]) assert.equal('synadelfoi' in share(cab({ now }).f), there, new Date(now).toUTCString()); // the 1st of January, a Saturday, a Monday
});
test('never for a beginner, beside a rare one, twice in a row, in a strike or with an empty tank', () => {
  const none = (f) => assert.deepEqual(Object.keys(share(f, 500)), ['none']), some = (f) => assert.ok(Object.keys(share(f, 500)).length > 1);
  none(cab({ done: FROM - 1 }).f), some(cab({ done: FROM }).f);
  for (const more of [{ hail: [{ guest: 'frapes' }] }, { hail: [{ pair: 'mama' }] }]) none(Object.assign(cab().f, more));
  for (const more of [{ petrol: { low: true } }, { street: { walkout: { on: true } } }]) { const { f } = cab(); Object.assign(f.g, more), none(f); }
  const { f } = cab().with('mama');
  none(f), (f.done += 1), none(f), (f.done += 1), some(f), assert.ok(!('mama' in share(f)), 'nor the same ones soon');
});
test('a child and a brother have the skin of whoever is with them', () => {
  const { f } = cab(), alike = (id) => Array.from({ length: 60 }, () => f.pair.two(id)).every((p) => p.look.skin.equals(p.mate.look.skin) && p.look.skin !== p.mate.look.skin);
  assert.deepEqual(Object.keys(PAIRS).filter(alike).sort(), ['aderfia', 'babas', 'giagia', 'mama']);
});
test('nobody of them goes to a graveyard', () => {
  const { f } = cab({ done: 30 });
  for (let i = 0; i < 150; i++) { const p = f.pair.two('zeugari'), v = atOnce(f.choosing(false, false, p.voice, p)); assert.ok(v && !SOLEMN.test(v.el), v?.el); }
});

test('where somebody alone was going to is not where two go who wave next to them', async () => {
  const { f } = cab(), alone = { voice: 'anna', tourist: false, woman: true }, two = f.pair.two('mama'), asked = [];
  Object.assign(f.g, { pieces: { hold: async () => {}, along: () => [], doors: async () => {} } }), Object.assign(f, { still: () => true, learn: none });
  f.choosing = function* (far, tourist, voice, p) { asked.push(p.pair); return { el: p.pair ? 'στο Θησείο' : 'στο Α΄ Νεκροταφείο' }; };
  const to = [];
  for (const p of [alone, alone, two, two, alone]) await f.expect(p), to.push(f.bound.to.el);
  assert.deepEqual([asked, to.map((el) => SOLEMN.test(el))], [[undefined, 'mama', undefined], [true, true, false, false, true]]);
});

test('they stand and walk side by side, and the second is in the cab before the first', () => {
  const { f, car, said } = cab(), p = { x: 12, z: 4, h: -Math.PI / 2, wave: 0, phase: 0, stride: 0, umbrella: false, ...f.pair.two('mama') };
  f.hail.push(p), f.g.people.actors.push(p), f.pair.update(0.1);
  assert.deepEqual([p.mate.on, f.g.people.actors.length], [true, 2]);
  assert.ok(Math.abs(Math.hypot(p.mate.x - p.x, p.mate.z - p.z) - 0.42) < 0.01);
  Object.assign(f, { state: 'boarding', p, wait: 0, hail: [], expect: async () => {} });
  Object.defineProperty(f, 'looks', { value: false });
  Object.assign(f.g.hud, { arrow: none });
  let inside = 0, apart = 0;
  f.board = () => ((f.state = 'ride'), said.push(['in']));
  f.addHailer = none, f.riding = none;
  for (let i = 0; i < 200 && f.state === 'boarding'; i++) { f.update(0.1); if (!p.mate.inside) apart = Math.max(apart, Math.hypot(p.mate.x - p.x, p.mate.z - p.z)); else inside ||= Math.hypot(p.x - car.x, p.z - car.z); }
  assert.deepEqual(said, [['door'], ['in']]);
  assert.ok(apart < 2.6 && inside > 1.8 && p.mate.on === false, `${apart} ${inside}`);
  assert.ok(f.wait < 12, 'long before anybody loses patience');
});
test('a cab that drives off leaves both on the pavement, and one that takes them leaves nobody there', () => {
  const { f } = cab(), p = { x: 3, z: 3, h: 0, wave: 0, phase: 0, stride: 0, ...f.pair.two('zeugari') };
  p.mate.inside = true, f.hail.push(p), f.g.people.actors.push(p), f.pair.update(0.1);
  assert.deepEqual([p.mate.on, p.mate.inside, f.g.people.actors.length], [true, false, 2]);
  f.drop(p);
  assert.deepEqual([f.hail.length, f.g.people.actors.length], [0, 0]);
});
test('they get out one after the other, go the same way, and nobody is left standing in the street', () => {
  const r = cab().with('aderfia'), { f } = r, { p } = f.ride;
  f.goodbye(f.ride, [[5, 8]]);
  f.pair.update(0.5), assert.equal(p.mate.on, false);
  f.pair.update(0.5), assert.equal(p.mate.on, true);
  for (let i = 0; i < 80; i++) (p.x += 0.05), (p.z += 0.1), f.pair.update(0.1);
  assert.ok(Math.hypot(p.mate.x - p.x, p.mate.z - p.z) < 1.2);
  f.g.people.walkers.length = 0, f.pair.update(0.1); // through the door of a house
  assert.deepEqual([f.g.people.actors, f.pair.left], [[], null]);
});

test('both speak, one after the other, each in their own voice and with their own colour under it', () => {
  const r = cab().with('mama');
  r.go(12);
  const turns = PAIRS.mama.enter.map(([who, text]) => [voiceOf('mama', who), text]);
  assert.deepEqual(r.voices().slice(1, 1 + turns.length), turns, 'after they have said where to');
  assert.deepEqual(r.subs.slice(1, 1 + turns.length).map(([who]) => who), PAIRS.mama.enter.map(([who]) => (who ? 'two' : '')));
  assert.deepEqual(r.note('pair'), [{ who: 'mama' }]);
  assert.ok(!r.said.some(([what]) => what === 'workshop'), 'nobody has a GPS to sell');
  assert.ok(r.f.ride.talk.some((l) => l.who === 'p' && l.text.startsWith('Μυρτώ: ')), 'and whoever answers the driver knows who said it');
});
test('nobody speaks before the one before has finished, and in a long ride each talk comes once', () => {
  const r = cab().with('giagia'), { f } = r, at = [];
  const { say } = f.g.sound;
  f.g.sound.say = (...a) => (at.push(f.t), say(...a));
  f.ride.dest.x = f.ride.dest.px = 9e4;
  r.go(420);
  for (let i = 1; i < at.length; i++) assert.ok(at[i] - at[i - 1] >= 2.3, `${at[i] - at[i - 1]} s`);
  const heard = r.voices().map(([, text]) => text);
  assert.equal(new Set(heard).size, heard.length);
  for (const t of PAIRS.giagia.talks.filter((q) => !q.when)) assert.ok(heard.includes(t.say[0][1]), t.id);
  assert.ok(!r.said.some(([what]) => what === 'small talk'));
});
test('a question waits for the driver, and each answer has its reply', () => {
  const [talk] = PAIRS.mama.talks.filter((t) => t.ask);
  for (const i of [0, 1]) {
    const r = cab().with('mama'), { f } = r;
    f.ride.dest.x = f.ride.dest.px = 9e4;
    for (let k = 0; k < 900 && f.answers.now?.to !== 'mama'; k++) r.go(0.1);
    assert.deepEqual(f.answers.now.says, talk.ask.map(([mine]) => mine));
    const mood = f.ride.mood;
    f.answers.now.give(i, 'key'), f.answers.drop(f.answers.now), r.go(14);
    assert.ok(talk.ask[i][1].every(([, text]) => r.voices().some(([, t]) => t === text)), talk.ask[i][0]);
    assert.ok(!talk.ask[1 - i][1].some(([, text]) => r.voices().some(([, t]) => t === text)));
    assert.ok(f.ride.mood > mood);
  }
});
test('what came in between is taken up again soon after, and let go later', () => {
  for (const [secs, goes] of [[2, true], [20, false]]) {
    const r = cab().with('zeugari'), { f } = r, { talks } = PAIRS.zeugari, [first] = talks;
    f.ride.dest.x = f.ride.dest.px = 9e4;
    for (let k = 0; k < 400 && !r.voices().some(([, t]) => t === first.say[1][1]); k++) r.go(0.1);
    f.cut('Δεξιά στη Σταδίου.', 'Right.');
    assert.ok(!f.queue.length);
    f.hush = secs, r.go(secs + 12);
    assert.equal(r.voices().some(([, t]) => t === first.say.at(-1)[1]), goes);
  }
});
test('a crash and a wrong way have words of their own once, and then those of everybody', () => {
  const r = cab().with('babas'), { f } = r, { bump, lost } = PAIRS.babas;
  r.go(25), (r.said.length = 0);
  assert.deepEqual([f.pair.crash(f.ride), f.pair.crash(f.ride)], [bump, null]);
  f.pair.now(f.ride, bump), r.go(12);
  assert.deepEqual(r.voices().slice(0, bump.length).map(([, t]) => t), bump.map(([, t]) => t));
  assert.deepEqual([f.pair.lost(f.ride), f.pair.lost(f.ride)], [true, false]);
  r.go(12), assert.ok(lost.every(([, t]) => r.voices().some(([, h]) => h === t)));
});
test('next to a child a cigarette gets a word about the child, and otherwise what everybody says', () => {
  const said = (id) => cab().with(id).f;
  for (const id of NAMES) {
    const f = said(id), own = f.pair.smoke(f.ride), child = PAIRS[id].who[1].child;
    assert.equal(!!own, !!child, id);
    if (own) assert.ok(own.length === 1 && own[0] === f.pair.smoke(f.ride)[0] && lines(id).some(([who, text]) => !who && text === own[0].el), 'the same one each time, for loose.js knows by that what was said, and it is recorded');
  }
  const { f } = cab();
  assert.deepEqual([f.pair.smoke(null), f.pair.smoke({ p: { voice: 'anna' } })], [null, null]);
});

test('one fare, one receipt, and the end of the goodbye is heard after they have got out', () => {
  const r = cab().with('randevou'), { f } = r;
  r.go(20), f.arrive(8);
  assert.deepEqual([r.ends.length, f.stars.length, f.ride, f.done], [1, 1, null, 11]);
  for (let i = 0; i < 80; i++) (f.t += 0.1), f.converse(0.1);
  assert.deepEqual(r.voices().slice(-2).map(([, t]) => t), PAIRS.randevou.bye.map(([, t]) => t));
});
test('without the sound the mouth of the one whose line it is moves, and the other one looks there', () => {
  const r = cab({ recorded: false }).with('files'), { f } = r;
  let moved = [0, 0];
  for (let k = 0; k < 120; k++) { r.go(0.1); const [a, b] = f.pair.faces(0), V = f.pair.voice; if (!V || f.t >= V.until) continue; const both = [a, b]; moved[V.who] = Math.max(moved[V.who], both[V.who].voice); assert.deepEqual([both[1 - V.who].voice, both[1 - V.who].beside], [0, true]); }
  assert.ok(moved[0] > 0.3 && moved[1] > 0.3);
});

test('with a pass both answer the driver: the words, the look and the talk go to whoever speaks, and what they were at is let go', async () => {
  const r = cab().with('mama'), { f } = r, { talk } = f, heard = [], put = [];
  r.go(12), (f.queue.length = 0);
  delete talk.stop;
  Object.assign(talk, { can: { think: true, speak: true }, log: [], mic: {}, ear: null });
  f.facts = () => '', f.closest = () => [0, ['', 'Syntagma']], f.ride.asked = [], f.tape.put = (l) => put.push(l);
  f.g.sound.deaf = null, f.g.sound.ctx = {};
  f.g.sound.stream = (rate, who, on) => {
    const speaks = (w, starts) => (heard.push(w), starts(0));
    speaks(who, on);
    return { push: (a) => heard.push(a), next: (w, starts) => speaks(w, starts), dumb: (s) => heard.push(s > 1), end() {}, done: heardOut, lost: false };
  };
  const small = [], { say } = f.g.sound; // «μμμ», while the answer is on its way
  f.g.sound.say = (text, who, how) => (how === 'soft' ? small.push([[...NODS, ...HMM].some(([el]) => el === text), who]) : say?.(text, who, how));
  let sent, silent, written;
  const slow = new Promise((ok) => (written = ok));
  const heardOut = new Promise((ok) => (silent = ok));
  const rows = [{ t: 'quick', reply: true }, { t: 'turn', n: 0, who: 0 }, { t: 'say', n: 0, who: 0, text: 'Και τι έκανε;' }, { t: 'pcm', a: 'x' }, { t: 'say', n: 1, who: 1, text: 'Έφυγε, μαμά.' }, { t: 'words', line: '' + 'Και τι έκανε;\nΜυρτώ: Έφυγε, μαμά.' }, { t: 'turn', n: 1, who: 1 }, { t: 'dumb', n: 1 }, { t: 'end' }];
  globalThis.fetch = async (_, { body }) => ((sent = JSON.parse(body)), new Response(new ReadableStream({
    async start(c) {
      for (const m of rows) c.enqueue(new TextEncoder().encode(JSON.stringify(m) + '\n')), m.t === 'quick' && (await slow);
      c.close();
    },
  })));
  r.subs.length = 0, (f.ride.talk = []);
  talk.note('d', 'Χθες είδα έναν πράκτορα.');
  const over = talk.answer(f.ride, 'ask', { heard: 0, words: 0 });
  await new Promise((ok) => setTimeout(ok, 20));
  for (let t = 0; t < 4; t += 0.1) f.pair.ride(f.ride, 0.1); // an answer that takes four seconds
  assert.deepEqual([small, r.subs, heard, talk.state], [[[true, 'anna']], [], [], 'thinking']);
  written();
  const faces = [];
  while (f.pair.voice?.who !== 1 && faces.length < 3000) faces.push(1), await new Promise((ok) => setTimeout(ok, 1));
  assert.deepEqual([f.pair.voice?.who, f.pair.faces(0.5)[0].voice], [1, 0]);
  silent(), await over;
  assert.deepEqual([sent.pair, sent.who], ['mama', 'anna']);
  assert.deepEqual(heard, ['anna', 'x', 'girl', true]);
  assert.deepEqual(r.subs, [['', 'Και τι έκανε;'], ['two', 'Έφυγε, μαμά.']]);
  assert.deepEqual(f.ride.talk.map((l) => l.text), ['Χθες είδα έναν πράκτορα.', 'Και τι έκανε;', 'Μυρτώ: Έφυγε, μαμά.']);
  assert.deepEqual([f.pair.voice, talk.state, put.map((l) => !!l.two)], [null, 'idle', [false, true]]);
  f.pair.tells(f.ride, PAIRS.mama.talks[0].say), (talk.state = 'thinking');
  f.pair.ride(f.ride, 9e3);
  assert.equal(f.pair.talk, null);
});
test('two who are talked over know what was heard of each of them, once, and nothing of what was not', async () => {
  const r = cab().with('mama'), { f } = r, { talk } = f, first = 'Και τι έκανε μετά;', second = 'Έφυγε με το τρένο, μαμά.';
  r.go(12), (f.queue.length = 0);
  delete talk.stop;
  Object.assign(talk, { can: { think: true, speak: true }, log: [], mic: {}, ear: null });
  f.facts = () => '', f.closest = () => [0, ['', 'Syntagma']], f.ride.asked = [], f.g.sound.deaf = null, f.g.sound.ctx = {};
  let ago; // for how many seconds each of them has been heard when the driver begins to talk
  f.g.sound.stream = (rate, who, on) => (on(-ago[0]), { push() {}, next: (w, on2) => on2(-ago[1]), dumb() {}, end() {}, done: new Promise(() => {}) });
  const turn = (n, text) => [{ t: 'turn', n, who: n }, { t: 'say', n, who: n, text }, { t: 'pcm', a: '' }], rows = [{ t: 'quick', reply: true }, ...turn(0, first), ...turn(1, second), { t: 'words', line: `${first}\nΜυρτώ: ${second}` }];
  const of = async (secs, all = rows) => {
    ago = secs, (f.ride.talk = []), talk.note('d', 'Χθες είδα έναν πράκτορα.');
    globalThis.fetch = async (_, o) => new Response(new ReadableStream({ start(c) { for (const m of all) c.enqueue(new TextEncoder().encode(JSON.stringify(m) + '\n')); o.signal.addEventListener('abort', () => c.error(o.signal.reason)); } }));
    const over = talk.answer(f.ride, 'ask', { heard: 0, words: 0 });
    await new Promise((ok) => setTimeout(ok, 30));
    talk.stop();
    await Promise.race([over, new Promise((ok) => setTimeout(ok, 30))]);
    return f.ride.talk.slice(1).map((l) => l.text);
  };
  assert.deepEqual(await of([0.7, -5]), ['Και τι…'], 'the second had not begun');
  assert.deepEqual(await of([3, 1]), [first, 'Μυρτώ: Έφυγε με το…']);
  assert.deepEqual(await of([3, 0]), [first], 'not a word of the second');
  assert.deepEqual(await of([0, -5]), []);
  assert.deepEqual(await of([3, 1], [...rows, { t: 'end' }]), [first, `Μυρτώ: ${second}`], 'all of it was there already');
});

test('the ride goes on as it was once the page is opened again: both of them, and what they have said', () => {
  const r = cab().with('giagia'), { f } = r;
  f.ride.dest.x = f.ride.dest.px = 9e4, r.go(60);
  const kept = JSON.parse(JSON.stringify(new Last({ fares: f }).ride(f.ride))), [p, was] = revive(kept, r.f.g.nav), next = cab();
  assert.ok(p.mate.look.skin.isColor && p.mate.look.young === 1 && p.mate.child);
  assert.deepEqual([p.pair, was.pair.said], ['giagia', f.ride.pair.said]);
  next.f.board((next.f.p = p), was);
  assert.deepEqual([next.f.ride.pair.said, next.note('pair')], [f.ride.pair.said, []]);
  next.go(8), assert.ok(!next.voices().some(([, t]) => t === PAIRS.giagia.enter[0][1]));
});
test('a ride with one passenger knows nothing of all this', () => {
  const r = cab(), p = { x: 0, z: 0, voice: 'anna', woman: true, old: false, tourist: false, look: {} };
  r.f.board((r.f.p = p));
  assert.ok(!('pair' in r.f.ride) && r.said.some(([what]) => what === 'workshop'));
  r.go(60), assert.ok(r.said.some(([what]) => what === 'small talk'));
  assert.ok(!('pair' in new Last({ fares: r.f }).ride(r.f.ride).p) && !r.subs.some(([who]) => who === 'two'));
  r.f.goodbye(r.f.ride), assert.equal(r.f.pair.left, null);
});

test('every pair has enough to say, in lines that one can read while driving', () => {
  for (const id of NAMES) {
    const P = PAIRS[id], ask = P.talks.filter((t) => t.ask);
    assert.ok(P.talks.length >= 8 && ask.length >= 2 && new Set(P.talks.map((t) => t.id)).size === P.talks.length, id);
    for (const [who, text] of lines(id)) assert.ok((who === 0 || who === 1) && text.length < 95 && text === text.trim() && !/[a-z]/i.test(text), text);
    for (const t of [P.enter, P.bump, P.lost, P.bye]) assert.ok(t.length >= 2 && t.some(([w]) => w) && t.some(([w]) => !w), `${id}: both of them`);
    assert.ok(['anna', 'chrysa', 'stavros', 'miltiadis'].includes(P.who[0].voice), 'the first says the way, which is recorded in these');
    assert.ok(P.who.every((w) => !w.child === !CHILDREN[w.voice]));
    for (const { ask: [[a], [b]], yes, first, second } of ask) {
      assert.ok(Math.max(a.length, b.length) < 27, `${a} | ${b}`);
      if (yes) assert.deepEqual([means(yes)(a, [a, b]), means(yes)(b, [a, b])], [true, false], `${a} | ${b}`);
      else assert.ok(first.test(plain(a)) && !first.test(plain(b)) && second.test(plain(b)), `${a} | ${b}`);
    }
    const who = cab().with(id).f.pair.person({ p: cab().f.pair.two(id) });
    assert.ok(who.about.length <= 260, `${id}: ${who.about.length}`);
  }
});
