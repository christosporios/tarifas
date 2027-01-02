import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CITIES } from '../src/cities/all.js';
import { ABROAD } from '../src/game/tales.js';
import { answer, enough } from './talk/answer';
import { court, judge, passenger, quickAsk, roomy, scene, worn, type Question } from './talk/ask';
import { host } from './talk/roles';
import { KIN, SONNET } from './writer';
import { services, type Quick, type Services, type Trial, type Voice } from './talk/services';

const said = (...lines: string[]) => lines.map((text, i) => ({ who: i % 2 ? ('p' as const) : ('d' as const), text }));
const athens = CITIES.athens.talk.prompt, thessaloniki = CITIES.thessaloniki.talk.prompt;
const q = (more: Partial<Question> = {}): Question => ({
  at: athens, who: 'anna', english: false, person: { name: 'Μαρίνα', about: 'a yoga teacher', woman: true }, ride: '13:45, dry', talk: said('Χθες είδα έναν πράκτορα.'), asked: [], map: 'Next turns: right', rhythm: 'ask', ...more,
});
const marks = { absurd: 5, real: 5, taxi: 5, mean: false };

/** The services, with nobody behind them. asked: the map of every line that was started. */
function fake(quick: Quick | Error | 'late', words = ['Και πλή', 'ρωσε;']) {
  const asked: (string | undefined)[] = [], can = { hear: true, speak: true, quick: true, think: true };
  const S = {
    can: () => can,
    quick: async () => { if (quick instanceof Error) throw quick; return quick === 'late' ? new Promise(() => {}) : quick; },
    async *think(x: Question, gone: AbortSignal, begun = () => {}) {
      asked.push(x.map);
      await new Promise((ok) => setTimeout(ok, 5));
      begun();
      for (const w of words) {
        await new Promise((ok) => setTimeout(ok, 5));
        if (gone.aborted) throw new Error('aborted');
        yield w;
      }
    },
  } as unknown as Services;
  return { S, asked, can };
}
async function run(S: Services, x: Question) {
  const out: Record<string, unknown>[] = [];
  await answer(S, x, (m) => out.push(m), new AbortController().signal, null);
  return { out, line: out.find((m) => m.t === 'words')?.line, reply: out.find((m) => m.t === 'quick')?.reply };
}

test('what was read for the last answer comes first again, word for word', () => {
  const talk = said('Πάμε.', 'Ωραία.', 'Χθες είδα έναν πράκτορα.', 'Πού;', 'Στη Συγγρού.'), a = scene(q({ talk: talk.slice(0, 3) })), b = scene(q({ talk, ride: '13:46, raining', map: 'Next turns: left', rhythm: 'give' }));
  assert.deepEqual(b.kept.slice(0, a.kept.length), a.kept);
  assert.equal(b.kept.length, a.kept.length + 2);
  assert.ok(!b.kept.join('').includes('raining') && b.now.includes('raining') && b.now.includes('Next turns: left'));
  assert.ok(!scene(q({ map: undefined })).now.includes('<map>'));
});
test('they are told how they have begun too often, but not what the driver has said', () => {
  const talk = said('Πάμε.', 'Με τόση κίνηση, θα αργήσουμε.', 'Με τι;', 'Εγώ θα περπατούσα.', 'Με τα πόδια;', 'Μ’ αυτή τη βροχή;'), now = (t: typeof talk) => scene(q({ talk: t })).now;
  assert.deepEqual([worn(talk), worn(talk.slice(0, 5)), worn([])], [['με'], [], []]);
  assert.ok(now(talk).includes('<worn>με</worn>') && !now(talk.slice(0, 5)).includes('<worn>'));
  assert.deepEqual(worn([...talk, ...Array.from({ length: 12 }, (_, i) => ({ who: 'p' as const, text: `${'αβγδεζηθικλμ'[i]}` }))]), [], 'nobody remembers for that long');
});
test('after a story or a question every second answer has room for two sentences, and no other', () => {
  const long = said('Χθες το βράδυ είδα έναν πράκτορα να ποτίζει τις γλάστρες του υπουργείου.'), room = (more: Partial<Question>, dice = 0.1) => roomy(q({ map: undefined, rhythm: 'give', talk: long, ...more }), dice);
  assert.deepEqual([room({}), room({}, 0.6), room({ talk: said('Εσείς τι δουλειά κάνετε;') }), room({ talk: said('Έχει κίνηση.') })], [true, false, true, false]);
  assert.deepEqual([room({ rhythm: 'rest' }), room({ rhythm: 'back' }), room({ map: 'left' }), room({ english: true })], [false, false, false, false]);
});
test('the voice is not asked to begin before all is written: it lost the second of two sentences then', async () => {
  const speaks = async (words: string[]) => {
    const did: string[] = [], voice = { onaudio: null, error: undefined, whole: true, over: Promise.resolve(), write: async (t: string) => void (t && did.push(t)), now: async () => void did.push('now'), end: async () => void did.push('end'), close() {} } as unknown as Voice;
    await answer(fake({ reply: true }, words).S, q({ map: undefined }), () => {}, new AbortController().signal, voice);
    return did.join('|');
  };
  assert.equal(await speaks(['Θα έχει πιαστεί ', 'ο ώμος του. Πο', 'ιος τον βοηθάει; Κανείς.']), 'Θα έχει πιαστεί |ο ώμος του. Πο|ιος τον βοηθάει; Κανείς.|end');
  assert.equal(await speaks(['Και πλή', 'ρωσε;']), 'Και πλή|ρωσε;|end');
});
test('a wish for the new year gets words of their own', () => {
  assert.equal(enough(q({ rhythm: 'give', talk: said('Καλή χρονιά!') }), { mood: 'agree', firm: true, reply: false, marks: { ...marks, absurd: 0 } }), false);
  assert.equal(enough(q({ rhythm: 'give', talk: said('Έχει κίνηση.') }), { mood: 'agree', firm: true, reply: false, marks: { ...marks, absurd: 0 } }), true);
});
test('two small things about the passenger are known all the way, and whoever gives the marks knows who it was', () => {
  const person = { name: 'Μαρίνα', about: 'a yoga teacher', woman: true, facts: ['has no car', 'has a clarinet'] }, talk = said('Πάμε.');
  assert.ok(scene(q({ person })).kept[0].includes('<facts>has no car; has a clarinet</facts>') && !scene(q()).kept[0].includes('<facts>'));
  assert.ok(court(talk, athens, person).startsWith('<passenger>Μαρίνα, a yoga teacher. A woman.</passenger>\n<conversation>\nDriver: Πάμε.'));
  assert.ok(court(talk, athens).startsWith('<conversation>')); // a page from before it was sent
  assert.ok(court(talk, athens, person, 'Lycabettus</to>').includes('A woman.</passenger>\n<to>Lycabettus/to</to>\n<conversation>'), 'and where they went, for a story about that place');
});
test('whoever writes for a passenger is told which city this is, and what is different there', () => {
  const person = { name: 'Πάνος', about: 'works in a bank' }, talk = said('Πάμε.'), away = { ...person, away: true };
  assert.ok(![passenger(athens), judge(athens), quickAsk(athens).taxi.instructions].some((t) => /undefined|Thessaloniki/.test(t)) && passenger(athens).startsWith('You play a passenger in the back seat of an Athens taxi.'));
  for (const t of [passenger(thessaloniki), judge(thessaloniki)]) assert.ok(!/undefined|Athens (taxi|cab)/.test(t) && t.includes('a Thessaloniki taxi') && t.includes('«με είπε»') && t.includes('Tempi'));
  assert.ok(scene(q({ at: thessaloniki, person: away, rumour: 'x' })).kept[0].includes('You are not from here') && court(talk, thessaloniki, away).includes('You are not from here'));
  assert.ok(!scene(q({ at: thessaloniki, person })).kept[0].includes('not from here') && !scene(q({ person: away })).kept[0].includes('not from here'));
});
test('for the log it is known when Claude began, and when its first word was there', async () => {
  for (const x of [fake({ marks, reply: true }), fake({ way: 'other', marks })]) { // the second is started twice, and the second time counts
    const { begun, first, ms } = (await run(x.S, q())).out.find((m) => m.t === 'words') as Record<string, number>;
    assert.ok(begun > 0 && begun < first && first <= ms, `${begun} ${first} ${ms}`);
  }
});
test('the map goes along only when the way is asked for, or when nobody can tell', async () => {
  const story = fake({ marks, reply: true });
  assert.equal((await run(story.S, q())).line, 'Και πλήρωσε;');
  assert.deepEqual(story.asked, [undefined]);
  const way = fake({ way: 'other', marks });
  assert.equal((await run(way.S, q({ talk: said('Αυτό το στενό πού βγάζει;') }))).line, 'Και πλήρωσε;');
  assert.deepEqual(way.asked, [undefined, 'Next turns: right']);
  const down = fake(new Error('Jev 500'));
  await run(down.S, q({ talk: said('Δεξιά ή αριστερά;') }));
  assert.deepEqual(down.asked, [undefined, 'Next turns: right']);
  const story2 = fake(new Error('Jev 500'));
  await run(story2.S, q());
  assert.deepEqual(story2.asked, [undefined]);
  const none = fake({});
  none.can.quick = false;
  assert.equal((await run(none.S, q({ talk: said('Δεξιά ή αριστερά;') }))).line, 'Και πλήρωσε;');
  assert.deepEqual(none.asked, ['Next turns: right']);
});
test('what they have heard is told if that line begins in time, and waits if it does not', async () => {
  const x = q({ map: undefined, rhythm: 'give', talk: said('Σίδερα μανταρίνι ο Θόδωρος.'), story: { what: 'A parrot calls out the fares.', now: true } });
  const tries = async (told: number | Error, plain: number | Error) => {
    const f = fake({ marks, reply: true }), cut: string[] = [];
    f.S.think = async function* (y: Question, signal: AbortSignal) {
      const mine = scene(y).now.includes('<heard>'), wait = mine ? told : plain, as = mine ? 'told' : 'plain';
      signal.addEventListener('abort', () => cut.push(as));
      if (wait instanceof Error) throw wait;
      for (let t = 0; t < wait && !signal.aborted; t += 20) await new Promise((ok) => setTimeout(ok, 20));
      if (signal.aborted) throw new Error('aborted');
      yield as;
    } as typeof f.S.think;
    const { out, line } = await run(f.S, x), words = out.find((m) => m.t === 'words');
    return [line, !!words?.story, !!words?.held, cut];
  };
  assert.deepEqual(await tries(100, 20), ['told', true, false, ['plain']]);
  assert.deepEqual(await tries(4000, 20), ['plain', false, true, ['told']]);
  assert.deepEqual(await tries(1500, 4000), ['told', true, false, ['plain']], 'neither in time: whichever is first');
  assert.deepEqual((await tries(new Error('no'), 20)).slice(0, 3), ['plain', false, true]);
});
test('a question about the way that the game answers itself has no line', async () => {
  const f = fake({ way: 'turn', marks });
  assert.deepEqual([(await run(f.S, q())).reply, (await run(f.S, q())).line], [false, undefined]);
});
test('a recorded word is enough in the middle of a story, and once in a while in place of a question', () => {
  const long = said('α', 'β', 'γ', 'δ', 'ε', 'ζ', 'η', 'θ', 'ι', 'κ', 'Τους είδα.');
  assert.ok(enough(q({ rhythm: 'give' }), { mood: 'wow', reply: false }));
  assert.ok(!enough(q({ rhythm: 'give' }), { mood: null, reply: false }));
  assert.ok(!enough(q({ rhythm: 'give' }), { mood: 'wow', reply: true }));
  assert.ok(!enough(q({ rhythm: 'give', talk: said('Εσείς τι λέτε;') }), { mood: 'wow', reply: false }));
  assert.ok(enough(q(), { follow: 'then', sure: true, reply: false }));
  assert.ok(!enough(q(), { follow: 'then', reply: false }), 'it may be another question that fits');
  assert.ok(enough(q({ talk: long }), { follow: 'behind', sure: true, reply: true }));
  assert.ok(!enough(q({ talk: long, asked: ['And then?', 'Where did this happen?'] }), { follow: 'behind', sure: true, reply: true }));
  assert.ok(!enough(q({ talk: said('Εσείς τι λέτε;') }), { follow: 'behind', sure: true, reply: true }));
  assert.ok(!enough(q({ rhythm: 'rest' }), { follow: 'behind', sure: true, reply: false, mood: 'wow' }));
  assert.ok(!enough(q(), {}));
  // «και μετά;» after two words, or after something sensible, would be odd. So would any recorded word in place of what is said once in a ride
  assert.ok(!enough(q({ talk: said('Ναι, βέβαια.') }), { follow: 'then', sure: true, reply: false }));
  assert.ok(!enough(q(), { follow: 'then', sure: true, reply: false, marks: { ...marks, absurd: 0.4 } }));
  for (const rhythm of ['odd', 'back'] as const) assert.ok(!enough(q({ rhythm }), { follow: 'then', sure: true, mood: 'wow', reply: false }));
});
test('something sensible that asks for nothing gets a word and no line', () => {
  const plain = { ...marks, absurd: 1 }, talk = said('Σήμερα έχει δουλειά.');
  for (const rhythm of ['give', 'rest'] as const) {
    const of = (quick: Quick, more = {}) => enough(q({ rhythm, talk, ...more }), { mood: 'bored', firm: true, reply: true, marks: plain, ...quick });
    assert.deepEqual([of({}), of({ mood: 'agree' })], [true, true], rhythm);
    assert.deepEqual([of({ firm: false }), of({ mood: 'wow' }), of({ marks }), of({ marks: undefined }), of({}, { talk: said('Εσείς τι δουλειά κάνετε;') })], [false, false, false, false, false], rhythm);
  }
  for (const rhythm of ['ask', 'odd', 'back'] as const) assert.ok(!enough(q({ rhythm, talk }), { mood: 'bored', firm: true, reply: true, marks: plain }), rhythm);
});
test('who speaks of paying gets an answer from somebody who knows the meter, and never a recorded word', () => {
  const money = { meter: 4.7, owes: 4.7 }, now = (m: Question['money']) => scene(q({ money: m })).now;
  assert.ok(enough(q({ rhythm: 'give' }), { mood: 'wow', reply: false }) && !enough(q({ rhythm: 'give', money }), { mood: 'wow', reply: false }));
  assert.ok(now(money).includes('4.70 euros') && !now(money).includes('[pays') && !now(undefined).includes('<money>'));
  assert.ok(now({ ...money, gives: 50 }).includes('[pays 14.70]'));
  assert.ok(now({ ...money, deal: 17 }).includes('17.00 euros') && !now({ ...money, deal: 17 }).includes('not a cent more'));
  assert.ok(now({ meter: 9, owes: 6, extra: 3 }).includes('no more than 6.00 euros') && now({ meter: 9, owes: 6, extra: 3 }).includes('9.00 euros in all'));
});
test('what a passenger pays who gives in goes to the game, and nobody hears or reads the mark', async () => {
  const money = { meter: 4.7, owes: 4.7, gives: 50 };
  for (const words of [['[pays 17] Ορίστε', ' δεκαεφτά.'], ['[', 'pa', 'ys 17', '] ', 'Ορίστε ', 'δεκαεφτά.'], ['Ορίστε ', '[pays 17', '.00]', ' δεκαεφτά.']]) {
    const { out, line } = await run(fake({ marks, reply: true }, words).S, q({ money }));
    assert.deepEqual([line, out.filter((m) => m.t === 'say').map((m) => m.text).join('')], ['Ορίστε δεκαεφτά.', 'Ορίστε δεκαεφτά.'], words.join('|'));
    assert.deepEqual(out.filter((m) => m.t === 'pays'), [{ t: 'pays', sum: 17 }]);
  }
  const no = await run(fake({ marks, reply: true }, ['[pays 17] Ορίστε.']).S, q({ money: { meter: 4.7, owes: 4.7 } }));
  assert.ok(no.line === 'Ορίστε.' && !no.out.some((m) => m.t === 'pays'), 'only who may');
  assert.equal((await run(fake({ marks, reply: true }, ['[lau', 'ghs] Καλό.']).S, q())).line, '[laughs] Καλό.');
});
test('an insult is never answered with a recorded word alone', () => {
  for (const rhythm of ['ask', 'give'] as const) assert.ok(!enough(q({ rhythm }), { mood: 'cold', follow: 'do', sure: true, reply: false }));
});
test('something odd is about another thing every time, and nothing else is told what about', () => {
  const now = (rhythm: Question['rhythm']) => scene(q({ rhythm })).now.match(/<rhythm>(.*)<\/rhythm>/)![1];
  assert.ok(new Set(Array.from({ length: 60 }, () => now('odd'))).size > 5);
  for (const rhythm of ['ask', 'give', 'odd', 'back', 'rest', 'alone'] as const) assert.ok(!now(rhythm).includes('{'), rhythm);
});
test('a tourist does not understand Greek: says so once, recorded, and then gets it wrong, but still answers about the way', () => {
  const x = (talk: Question['talk'], more: Partial<Question> = {}) => q({ english: true, map: undefined, talk, ...more }), sorry = said('Μιλάς ελληνικά;', ABROAD[0][1], 'Το γάλα είναι δηλητήριο.');
  assert.ok(enough(x(said('Μιλάς ελληνικά;')), { reply: true }));
  assert.ok(!enough(x(sorry), { mood: 'wow', follow: 'then', reply: false }));
  assert.ok(!enough(x(said('Μιλάς ελληνικά;')), { way: 'other' }));
  const odd = 'which you do not understand';
  assert.ok(scene(x(sorry)).now.includes(odd));
  for (const no of [x(said('Μάκης was not ordinary at all.')), x(sorry, { map: 'Next turns: left' }), x(sorry, { english: false })]) assert.ok(!scene(no).now.includes(odd));
});
test('a reaction is certain or not, and a cold one is only ever certain', async (t) => {
  const none = { choice: 'none', confidence: 0 }, score = { score: 0 };
  let mood = { choice: 'wow', confidence: 0.5 };
  t.mock.method(globalThis, 'fetch', async () => Response.json({ answers: { theme: none, follow: none, mood, way: none, lost: { noul: 0 }, answer: { noul: 1 }, absurd: score, real: score, taxi: score, company: score } }));
  const S = services(() => 'key'), of = async (choice: string, confidence: number) => ((mood = { choice, confidence }), await S.quick(q()));
  assert.deepEqual([(await of('wow', 0.5)).mood, (await of('wow', 0.5)).firm, (await of('wow', 0.7)).firm, (await of('wow', 0.3)).mood], ['wow', false, true, null]);
  assert.deepEqual([(await of('cold', 0.5)).mood, (await of('cold', 0.7)).mood], [null, 'cold']);
});
test('what the first passenger of somebody new knows stands with the rules, the same for all of them, and not with who they are', async (t) => {
  const asked: { system: { text: string; cache_control: { ttl?: string } }[]; messages: { content: { text: string }[] }[] }[] = [];
  t.mock.method(globalThis, 'fetch', async (_: unknown, init: RequestInit) => (asked.push(JSON.parse(String(init.body))), new Response('', { headers: { 'content-type': 'text/event-stream' } })));
  const S = services(() => 'key', () => {}), guide = host('none');
  for (const more of [{ guide }, { guide, person: { name: 'Μάκης', about: 'a plumber' } }, {}]) await S.think(q(more), new AbortController().signal).next().catch(() => {}); // nobody answers, and what was asked is enough
  assert.deepEqual(asked[0].system, asked[1].system);
  assert.deepEqual([asked[0].system.length, asked[0].system.map((s) => s.cache_control.ttl), asked[0].system[0], asked[0].system[1].text.includes(guide)], [2, ['1h', '1h'], asked[2].system[0], true]);
  assert.equal(asked.some((a) => a.messages[0].content.some((c) => c.text.includes(guide))), false);
  assert.equal([enough(q({ guide }), { follow: 'then', sure: true, reply: false } as Quick), enough(q(), { follow: 'then', sure: true, reply: false } as Quick)].join(), 'false,true', 'no recorded word is an answer from them');
});
test('what is the same for every passenger stays in the cache for an hour, and that is counted by itself', async (t) => {
  const asked: { system: { text: string; cache_control: object }[]; model: string; fallbacks?: string; thinking?: object; messages: { content: { text: string; cache_control?: object }[] }[] }[] = [], used: Record<string, number> = {};
  const usage = { input_tokens: 100, output_tokens: 0, cache_creation_input_tokens: 2500, cache_read_input_tokens: 0, cache_creation: { ephemeral_1h_input_tokens: 2400, ephemeral_5m_input_tokens: 100 } };
  const events = [{ type: 'message_start', message: { id: 'm', type: 'message', role: 'assistant', model: 'x', content: [], stop_reason: null, stop_sequence: null, usage } }, { type: 'content_block_start', index: 0, content_block: { type: 'text', text: '' } }, { type: 'content_block_delta', index: 0, delta: { type: 'text_delta', text: 'Ναι.' } }, { type: 'content_block_stop', index: 0 }, { type: 'message_delta', delta: { stop_reason: 'end_turn', stop_sequence: null }, usage: { output_tokens: 9 } }, { type: 'message_stop' }];
  t.mock.method(globalThis, 'fetch', async (_: unknown, init: RequestInit) => (asked.push(JSON.parse(String(init.body))), new Response(events.map((e) => `event: ${e.type}\ndata: ${JSON.stringify(e)}\n\n`).join(''), { headers: { 'content-type': 'text/event-stream' } })));
  const S = services(() => 'key', (what, n) => void (used[what] = n)), line = async (more?: Trial) => { let text = ''; for await (const p of S.think(q(), new AbortController().signal, undefined, more)) text += p; return text; };
  assert.equal(await line(), 'Ναι.');
  assert.deepEqual([asked[0].system[0].cache_control, asked[0].messages[0].content.map((c) => c.cache_control).filter(Boolean), asked[0].model], [{ type: 'ephemeral', ttl: '1h' }, [{ type: 'ephemeral' }], 'claude-opus-5-6']);
  assert.deepEqual({ ...used }, { 'claude-in': 100, 'claude-write': 100, 'claude-keep': 2400, 'claude-read': 0, 'claude-out': 9, 'for:line': 100 * 4 + 100 * 5 + 2400 * 8 + 9 * 20, 'asked:line': 1 });
  await line(SONNET); // for one half of the players (lib/writer.ts): the same rules, one more at the very end, and counted by itself
  assert.deepEqual([asked[1].model, asked[1].system[0].text === asked[0].system[0].text, asked[1].messages[0].content.at(-1)!.text.endsWith('\n' + KIN), used['sonnet-out'], used['claude-out']], ['claude-sonnet-5-5', true, true, 9, 9]);
  assert.deepEqual([asked[0].thinking, asked[1].thinking], [undefined, { type: 'between_tools' }]);
  asked.splice(1, 1);
  await line({ model: 'claude-haiku-5-5' });
  assert.deepEqual([asked[1].model, 'fallbacks' in asked[1], used['haiku-out']], ['claude-haiku-5-5', false, 9]); // the small one has nobody to stand in for it
  await line({ model: 'claude-haiku-5-5', rules: 'Be brief.', add: 'Now.', thinks: false });
  assert.deepEqual([asked[2].system[0].text, asked[2].messages[0].content.at(-1)!.text.endsWith('\nNow.'), asked[2].thinking], ['Be brief.', true, { type: 'disabled' }]);
  events.splice(3, 0, ...['\n', '\nWait, too long.'].map((text) => ({ type: 'content_block_delta', index: 0, delta: { type: 'text_delta', text } })));
  assert.deepEqual([await line({ model: 'claude-haiku-5-5' }), await line()], ['Ναι.', 'Ναι.\n\nWait, too long.']); // what it thinks of its own line is not said
  let notes = '';
  const says = async (...bits: string[]) => (events.splice(2, events.length - 5, ...bits.map((text) => ({ type: 'content_block_delta', index: 0, delta: { type: 'text_delta', text } }))), line({ model: 'claude-haiku-5-5', mark: 'SAY:', aside: (n) => (notes = n) }));
  assert.deepEqual([await says('They asked.\nSA', 'Y:', ' Ναι, ', 'εγώ.\nGood.'), notes], ['Ναι, εγώ.', 'They asked.']); // nor are its notes
  assert.equal(await says('They asked.\nΝαι, εγώ.'), ''); // without the mark nobody knows what is a note
});
test('the rules of the last word on the wireless stay for an hour too, and each question says what it was for', async (t) => {
  const asked: { model: string; system: { cache_control: object }[] }[] = [], used: Record<string, number> = {}, said = { licence: 7, text: 'Καλημέρα σε όλους' };
  let stops = 'end_turn';
  const usage = { input_tokens: 100, output_tokens: 10, cache_creation_input_tokens: 0, cache_read_input_tokens: 3000 };
  t.mock.method(globalThis, 'fetch', async (_: unknown, init: RequestInit) => (asked.push(JSON.parse(String(init.body))), Response.json({ id: 'm', type: 'message', role: 'assistant', model: 'x', content: [{ type: 'text', text: '{"verdict":"none","why":"","lines":[]}' }], stop_reason: asked.at(-1)!.model === 'claude-haiku-5-5' ? stops : 'end_turn', stop_sequence: null, usage })));
  const S = services(() => 'key', (what, n) => void (used[what] = (used[what] || 0) + n), CITIES.athens.air), of = (what: string) => Object.fromEntries(Object.entries(used).filter(([k]) => k.endsWith(':' + what)));
  await S.referee(said, []), await S.appeal(said, said.text, []), await S.insults([{ ...said, mine: true }], said.text);
  assert.deepEqual(asked.map((a) => [a.model, a.system[0].cache_control]), [['claude-haiku-5-5', { type: 'ephemeral', ttl: '5m' }], ...[1, 2].map(() => ['claude-opus-5-6', { type: 'ephemeral', ttl: '1h' }])]);
  assert.deepEqual([of('ruling'), of('appeal'), of('list')], [{ 'for:ruling': 45, 'asked:ruling': 1 }, { 'for:appeal': 1200, 'asked:appeal': 1 }, { 'for:list': 1200, 'asked:list': 1 }]);
  await S.doubted(said, []);
  assert.deepEqual([used['again:none'], used['again:missed'], of('doubted')], [1, undefined, { 'for:doubted': 1200, 'asked:doubted': 1 }]);
  stops = 'refusal'; // what the small one declines the large one gets, for the same purpose
  await S.referee(said, []);
  assert.deepEqual(of('ruling'), { 'for:ruling': 45 + 45 + 1200, 'asked:ruling': 3 });
});
test('whether a few chat with each other: the large one is asked when the small one finds something, and has the last word', async (t) => {
  const asked: string[] = [], used: string[] = [], talk = [1, 2, 3, 1, 2, 3, 1, 2, 3].map((licence) => ({ licence, text: 'Τι λέτε;' })), says: Record<string, number[]> = { 'claude-opus-5-6': [1, 2, 3, 4, 5, 6, 7, 8, 9] };
  t.mock.method(globalThis, 'fetch', async (_: unknown, init: RequestInit) => {
    const { model } = JSON.parse(String(init.body));
    asked.push(model);
    return Response.json({ id: 'm', type: 'message', role: 'assistant', model, content: [{ type: 'text', text: JSON.stringify({ lines: says[model] }) }], stop_reason: 'end_turn', stop_sequence: null, usage: { input_tokens: 1, output_tokens: 1 } });
  });
  const S = services(() => 'key', (what) => void used.push(what), CITIES.athens.air), of = async (small: number[]) => ((asked.length = 0), (says['claude-haiku-5-5'] = small), [(await S.company(talk)).lines.length, asked.length]);
  assert.deepEqual(await of([1, 2, 3, 4, 5]), [0, 1], 'two of them, and a word of the third');
  assert.deepEqual(await of([1, 2, 3, 4, 5, 6]), [9, 2]);
  assert.equal(used.filter((what) => what === 'air-company').length, 2);
});
test('who keeps singing: the large one is asked when the small one finds it in half of what they said', async (t) => {
  const asked: string[] = [], says: Record<string, number[]> = { 'claude-opus-5-6': [1, 2, 3, 4] }, talk = [true, true, false, true, true].map((mine) => ({ licence: mine ? 7 : 9, text: 'Λα λα', mine }));
  t.mock.method(globalThis, 'fetch', async (_: unknown, init: RequestInit) => {
    const { model } = JSON.parse(String(init.body));
    asked.push(model);
    return Response.json({ id: 'm', type: 'message', role: 'assistant', model, content: [{ type: 'text', text: JSON.stringify({ lines: says[model] }) }], stop_reason: 'end_turn', stop_sequence: null, usage: { input_tokens: 1, output_tokens: 1 } });
  });
  const S = services(() => 'key', () => {}, CITIES.athens.air), of = async (small: number[]) => ((asked.length = 0), (says['claude-haiku-5-5'] = small), [(await S.idle(talk)).lines.length, asked.length]);
  assert.deepEqual([await of([1]), await of([1, 2])], [[0, 1], [4, 2]]);
});
test('the first look at a talk: the small one, without thinking, and whatever goes wrong the large one is asked', async (t) => {
  const asked: { model: string; thinking: unknown; system: { text: string }[]}[] = [], used: string[] = [], line = (licence: number, mine = false) => ({ licence, text: 'Άντε ρε', mine }), talk = [line(7, true), line(9), line(7, true)];
  let says: object = {}, stops = 'end_turn', broken = false;
  t.mock.method(console, 'warn', () => {});
  t.mock.method(globalThis, 'fetch', async (_: unknown, init: RequestInit) => {
    asked.push(JSON.parse(String(init.body)));
    if (broken) return Response.json({ type: 'error', error: { type: 'overloaded_error', message: 'no' } }, { status: 529 });
    return Response.json({ id: 'm', type: 'message', role: 'assistant', model: 'x', content: [{ type: 'text', text: JSON.stringify(says) }], stop_reason: stops, stop_sequence: null, usage: { input_tokens: 1, output_tokens: 1 } });
  });
  const S = services(() => 'key', (what) => void used.push(what), CITIES.athens.air), bad = (n: number) => ({ line: n, whom: 'driver', kind: 'unkind' });
  says = { lines: [bad(1), bad(2)] }, assert.equal(await S.suspect(talk), true);
  says = { lines: [bad(2)] }, assert.equal(await S.suspect(talk), false);
  assert.deepEqual([asked[0].model, asked[0].thinking], ['claude-haiku-5-5', { type: 'disabled' }]);
  says = { lines: [{ line: 1, by: 7, to: 5 }, { line: 2, by: 9, to: 5 }, { line: 4, by: 12, to: 5 }] }, assert.equal(await S.ganging([...talk, line(12)]), true);
  assert.ok(!used.includes('first:pack:spread')), (says = { lines: [{ line: 1, by: 7, to: 5 }, { line: 2, by: 9, to: 5 }, { line: 4, by: 12, to: 9 }] }), assert.equal(await S.ganging([...talk, line(12)]), true);
  assert.ok(used.includes('first:pack:spread'), 'three who are unkind, not all to the same one');
  says = { lines: [] }, assert.equal(await S.ganging(talk), false);
  assert.equal(used.filter((what) => what === 'first:broken').length, 0);
  stops = 'refusal', assert.equal(await S.ganging(talk), true);
  stops = 'max_tokens', assert.equal(await S.suspect(talk), true);
  asked.length = 0, broken = true, assert.equal(await S.suspect(talk), true);
  assert.deepEqual([asked.length, used.filter((what) => what === 'first:broken').length], [1, 3], 'it is not tried again: somebody waits');
});
test('the map answers only what is surely about the way. In doubt the passenger gets it, and sees for themselves', async (t) => {
  const none = { choice: 'none', confidence: 0 }, score = { score: 0 };
  let lost = 0, way = 'place';
  t.mock.method(globalThis, 'fetch', async () => Response.json({ answers: { theme: none, follow: none, mood: none, way: { choice: way, confidence: 0.5 }, lost: { noul: lost }, answer: { noul: 1 }, absurd: score, real: score, taxi: score, company: score } }));
  const S = services(() => 'key'), of = async (text: string, sure: number) => { lost = sure; const { way, maybe } = await S.quick(q({ talk: said(text) })); return [way, maybe]; };
  assert.deepEqual([await of('Ποιος ξάδερφος;', 0.5), await of('Ποιος ξάδερφος;', 0.2), await of('Δεν το ξέρω το μέρος.', 0.8)], [[null, true], [null, false], ['place', false]]);
  assert.deepEqual([await of('Και πού είναι αυτό;', 0.5), await of('Που να σταματήσω;', 0.5), await of('Ο άλλος που μου είπε.', 0.5), await of('Από πού πάμε;', 0.5)], [['place', false], ['place', false], [null, true], ['turn', false]]);
  assert.deepEqual([await of('Τι σας φέρνει στο Ωδείο;', 0.7), await of('Εκείνο με τον φούρναρη;', 0.77), await of('Εκείνο με τον φούρναρη;', 0.9), await of('I am lost.', 0.7)], [[null, true], [null, true], ['place', false], ['place', false]], 'without a word about the way it has to be certain');
  assert.deepEqual([await of('Και πού πηγαίνετε;', 0.7), await of('Where are you headed?', 0.66), await of('Πού πάω τώρα;', 0.9), await of('Πού πάμε;', 0.9)], [['again', false], ['again', false], ['place', false], ['place', false]], 'where they want to go costs nothing');
  const f = fake({ maybe: true, marks });
  assert.deepEqual([(await run(f.S, q())).line, f.asked], ['Και πλήρωσε;', [undefined, 'Next turns: right']]);
});
test('where they go is said once more in their own words, and not as when they got in', async () => {
  const f = fake({ way: 'again', marks });
  assert.deepEqual([(await run(f.S, q())).line, f.asked.at(-1)], ['Και πλήρωσε;', 'Next turns: right']);
});
test('whether the driver refuses to go there is asked about only while they still can', async (t) => {
  const asked: string[][] = [], choice = { choice: 'none', confidence: 0 }, score = { score: 0 };
  let sure = 0.9;
  t.mock.method(globalThis, 'fetch', async (_: string, o: RequestInit) => {
    const { questions } = JSON.parse(o.body as string);
    asked.push(Object.keys(questions));
    return Response.json({ answers: { theme: choice, follow: choice, mood: choice, way: choice, lost: { noul: 0.9 }, answer: { noul: 1 }, absurd: score, real: score, taxi: score, company: score, ...(questions.no && { no: { noul: sure } }) } });
  });
  const S = services(() => 'key'), excuse = q({ talk: said('Εκεί έχει φαντάσματα τέτοια ώρα, ρωτήστε και τους άλλους συναδέλφους'), fresh: true }), quick = await S.quick(excuse);
  assert.equal(quick.way, 'no');
  assert.ok(enough(excuse, quick));
  sure = 0.1;
  assert.notEqual((await S.quick(excuse)).way, 'no');
  assert.notEqual((await S.quick({ ...excuse, fresh: undefined })).way, 'no');
  assert.deepEqual(asked.map((a) => a.includes('no')), [true, true, false]);
});
test('whether the driver takes the GPS is asked about only while there is one for sale, and then the passenger says nothing of their own', async (t) => {
  const asked: string[][] = [], choice = { choice: 'none', confidence: 0 }, score = { score: 0 };
  let sure = 0.9;
  t.mock.method(globalThis, 'fetch', async (_: string, o: RequestInit) => {
    const { questions } = JSON.parse(o.body as string);
    asked.push(Object.keys(questions));
    return Response.json({ answers: { theme: choice, follow: choice, mood: choice, way: choice, lost: { noul: 0 }, answer: { noul: 1 }, absurd: score, real: score, taxi: score, company: score, ...(questions.take && { take: { noul: sure } }) } });
  });
  const S = services(() => 'key'), wants = q({ talk: said('Κολλήστε το εκεί στο τζάμι, να τελειώνουμε'), sells: true }), quick = await S.quick(wants);
  assert.equal(quick.way, 'take');
  assert.ok(enough(wants, quick));
  sure = 0.5;
  assert.equal((await S.quick(wants)).way, null);
  assert.equal((await S.quick({ ...wants, sells: undefined })).way, null);
  assert.deepEqual(asked.map((a) => a.includes('take')), [true, true, false]);
});
test('«κατέβα» in a longer sentence: asked about only when there is such a word, and the passenger has nothing to say to it', async (t) => {
  const asked: string[][] = [], choice = { choice: 'none', confidence: 0 }, score = { score: 0 };
  let sure = 0.9;
  t.mock.method(globalThis, 'fetch', async (_: string, o: RequestInit) => {
    const { questions } = JSON.parse(o.body as string);
    asked.push(Object.keys(questions));
    return Response.json({ answers: { theme: choice, follow: choice, mood: choice, way: choice, lost: { noul: 0 }, answer: { noul: 1 }, absurd: score, real: score, taxi: score, company: score, ...(questions.out && { out: { noul: sure } }) } });
  });
  const S = services(() => 'key'), order = q({ talk: said('Λοιπόν, άκου να δεις, με κούρασες πολύ, κατέβα από το αμάξι μου τώρα') });
  const quick = await S.quick(order);
  assert.equal(quick.way, 'out');
  assert.ok(enough(order, quick));
  sure = 0.1;
  assert.equal((await S.quick(order)).way, null);
  assert.equal((await S.quick(q())).way, null);
  assert.deepEqual(asked.map((a) => a.includes('out')), [true, true, false]);
});
test('the accent stands once, before the first words, also when the first sentence is to be said early', async () => {
  const sent: Record<string, unknown>[] = [], real = globalThis.WebSocket;
  let ws: { onopen?: () => void; onmessage?: (e: { data: string }) => void } = {};
  globalThis.WebSocket = class { readyState = 1; constructor() { ws = this as typeof ws; } addEventListener() {} close() {} send(m: string) { sent.push(JSON.parse(m)); } } as unknown as typeof WebSocket;
  try {
    const v = services(() => 'key', () => {}).voice('kyprios', false);
    ws.onopen!();
    await v.write('Πάμε στη θάλασσα. '), await v.now(), await v.write('Έχει ζέστη.'), ws.onmessage!({ data: '{"is_final":true}' });
    assert.equal(v.whole, false, 'there is more to come');
    await v.end();
    ws.onmessage!({ data: '{"is_final":true}' });
    await v.over;
    assert.equal(v.whole, true);
  } finally {
    globalThis.WebSocket = real;
  }
  const said = sent.flatMap((m) => (m.inputs ? (m.inputs as { text: string }[]).map((i) => i.text) : m.flush ? ['now'] : [])), all = said.join('');
  assert.ok(all.startsWith('[thick Cypriot Greek accent] ') && all.split('[').length === 2 && said.indexOf('now') < said.length - 2, all);
});
