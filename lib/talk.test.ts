import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ABROAD } from '../src/game/tales.js';
import { Again } from './talk/again';
import { answer, enough, line } from './talk/answer';
import { court, scene, type Question } from './talk/ask';
import { services, type Quick, type Services, type Trial } from './talk/services';

const said = (...lines: string[]) => lines.map((text, i) => ({ who: i % 2 ? ('p' as const) : ('d' as const), text }));
const q = (more: Partial<Question> = {}): Question => ({
  who: 'anna', english: false, person: { name: 'Μαρίνα', about: 'a yoga teacher', woman: true }, ride: '13:45, dry', talk: said('Χθες είδα έναν πράκτορα.'), asked: [], map: 'Next turns: right', rhythm: 'ask', ...more,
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
test('two small things about the passenger are known all the way, and whoever gives the marks knows who it was', () => {
  const person = { name: 'Μαρίνα', about: 'a yoga teacher', woman: true, facts: ['has no car', 'has a clarinet'] }, talk = said('Πάμε.');
  assert.ok(scene(q({ person })).kept[0].includes('<facts>has no car; has a clarinet</facts>') && !scene(q()).kept[0].includes('<facts>'));
  assert.ok(court(talk, person).startsWith('<passenger>Μαρίνα, a yoga teacher. A woman.</passenger>\n<conversation>\nDriver: Πάμε.'));
  assert.ok(court(talk).startsWith('<conversation>')); // a page from before it was sent
});
test('the large model writes the line when the small one declines, says nothing or is too slow, and only then', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const said = async (small: (gone: AbortSignal) => AsyncGenerator<string>) => {
    const by: string[] = [], S = { think: (_: Question, gone: AbortSignal, __: () => void, how?: Trial) => (by.push(how?.model || 'large'), how ? small(gone) : (async function* () { yield 'Μάλιστα.'; })()) } as unknown as Services;
    let text = '';
    try { for await (const p of line(S, q(), new AbortController().signal, () => {})) text += p; } catch { text += ' !'; }
    return [text, by.length];
  };
  assert.deepEqual(await said(async function* () { yield 'Πού'; yield ';'; }), ['Πού;', 1]);
  assert.deepEqual(await said(async function* () { throw new Error('declined'); }), ['Μάλιστα.', 2]);
  assert.deepEqual(await said(async function* () {}), ['Μάλιστα.', 2]); // it left out the mark
  assert.deepEqual(await said(async function* () { yield 'Πού'; throw new Error('gone'); }), ['Πού !', 1]); // half a line has been heard: no second one after it
  const slow = said(async function* (gone) { await new Promise((_, no) => gone.addEventListener('abort', () => no(new Error('aborted')))); });
  t.mock.timers.tick(3000);
  assert.deepEqual(await slow, ['Μάλιστα.', 2]);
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
  t.mock.method(globalThis, 'fetch', async () => Response.json({ answers: { theme: none, follow: none, mood, way: none, lost: { noul: 0 }, answer: { noul: 1 }, absurd: score, real: score, taxi: score } }));
  const S = services(() => 'key'), of = async (choice: string, confidence: number) => ((mood = { choice, confidence }), await S.quick(q()));
  assert.deepEqual([(await of('wow', 0.5)).mood, (await of('wow', 0.5)).firm, (await of('wow', 0.7)).firm, (await of('wow', 0.3)).mood], ['wow', false, true, null]);
  assert.deepEqual([(await of('cold', 0.5)).mood, (await of('cold', 0.7)).mood], [null, 'cold']);
});
test('what is the same for every passenger stays in the cache for an hour, and that is counted by itself', async (t) => {
  const asked: { system: { text: string; cache_control: object }[]; model: string; fallbacks?: string; thinking?: object; messages: { content: { text: string; cache_control?: object }[] }[] }[] = [], used: Record<string, number> = {};
  const usage = { input_tokens: 100, output_tokens: 0, cache_creation_input_tokens: 2500, cache_read_input_tokens: 0, cache_creation: { ephemeral_1h_input_tokens: 2400, ephemeral_5m_input_tokens: 100 } };
  const events = [{ type: 'message_start', message: { id: 'm', type: 'message', role: 'assistant', model: 'x', content: [], stop_reason: null, stop_sequence: null, usage } }, { type: 'content_block_start', index: 0, content_block: { type: 'text', text: '' } }, { type: 'content_block_delta', index: 0, delta: { type: 'text_delta', text: 'Ναι.' } }, { type: 'content_block_stop', index: 0 }, { type: 'message_delta', delta: { stop_reason: 'end_turn', stop_sequence: null }, usage: { output_tokens: 9 } }, { type: 'message_stop' }];
  t.mock.method(globalThis, 'fetch', async (_: unknown, init: RequestInit) => (asked.push(JSON.parse(String(init.body))), new Response(events.map((e) => `event: ${e.type}\ndata: ${JSON.stringify(e)}\n\n`).join(''), { headers: { 'content-type': 'text/event-stream' } })));
  const S = services(() => 'key', (what, n) => void (used[what] = n)), line = async (more?: Trial) => { let text = ''; for await (const p of S.think(q(), new AbortController().signal, undefined, more)) text += p; return text; };
  assert.equal(await line(), 'Ναι.');
  assert.deepEqual([asked[0].system[0].cache_control, asked[0].messages[0].content.map((c) => c.cache_control).filter(Boolean), asked[0].model], [{ type: 'ephemeral', ttl: '1h' }, [{ type: 'ephemeral' }], 'claude-opus-5-6']);
  assert.deepEqual({ ...used }, { 'claude-in': 100, 'claude-write': 100, 'claude-keep': 2400, 'claude-read': 0, 'claude-out': 9 });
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
test('the latest lines are kept, up to a limit', () => {
  const a = new Again(10);
  a.put('one', ['aaaa']), a.put('two', ['bb', 'bb']);
  a.get('one');
  a.put('three', ['cccc']);
  assert.deepEqual([a.get('one'), a.get('two'), a.get('three')], [['aaaa'], undefined, ['cccc']]);
  a.put('none', []);
  assert.equal(a.get('none'), undefined);
});
test('whether the driver refuses to go there is asked about only while they still can', async (t) => {
  const asked: string[][] = [], choice = { choice: 'none', confidence: 0 }, score = { score: 0 };
  let sure = 0.9;
  t.mock.method(globalThis, 'fetch', async (_: string, o: RequestInit) => {
    const { questions } = JSON.parse(o.body as string);
    asked.push(Object.keys(questions));
    return Response.json({ answers: { theme: choice, follow: choice, mood: choice, way: choice, lost: { noul: 0.9 }, answer: { noul: 1 }, absurd: score, real: score, taxi: score, ...(questions.no && { no: { noul: sure } }) } });
  });
  const S = services(() => 'key'), excuse = q({ talk: said('Εκεί έχει φαντάσματα τέτοια ώρα, ρωτήστε και τους άλλους συναδέλφους'), fresh: true }), quick = await S.quick(excuse);
  assert.equal(quick.way, 'no');
  assert.ok(enough(excuse, quick));
  sure = 0.1;
  assert.notEqual((await S.quick(excuse)).way, 'no');
  assert.notEqual((await S.quick({ ...excuse, fresh: undefined })).way, 'no');
  assert.deepEqual(asked.map((a) => a.includes('no')), [true, true, false]);
});
test('«κατέβα» in a longer sentence: asked about only when there is such a word, and the passenger has nothing to say to it', async (t) => {
  const asked: string[][] = [], choice = { choice: 'none', confidence: 0 }, score = { score: 0 };
  let sure = 0.9;
  t.mock.method(globalThis, 'fetch', async (_: string, o: RequestInit) => {
    const { questions } = JSON.parse(o.body as string);
    asked.push(Object.keys(questions));
    return Response.json({ answers: { theme: choice, follow: choice, mood: choice, way: choice, lost: { noul: 0 }, answer: { noul: 1 }, absurd: score, real: score, taxi: score, ...(questions.out && { out: { noul: sure } }) } });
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
