// Two passengers who got in together answer a driver with a pass: who says what, in whose voice, and in which order it is heard.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CITIES } from '../src/cities/all.js';
import { CHILDREN, NAMES, PAIRS } from '../src/game/pairs.js';
import { Turn } from './play';
import { answer, enough } from './talk/answer';
import { scene, worn, type Question } from './talk/ask';
import type { Services, Voice } from './talk/services';
import { PLENTY, TURNS, TWO, both, noted, split, voicesOf, young, type Pair } from './talk/two';
import { LIVE } from './talk/voices';
import { KIN, SONNET, pairs } from './writer';

const q = (more: Partial<Question> = {}): Question => ({ at: CITIES.athens.talk.prompt, who: 'anna', english: false, person: { name: 'Κατερίνα', about: 'a mother' }, ride: '13:45, dry', talk: [{ who: 'd', text: 'Χθες είδα έναν πράκτορα.' }], asked: [], rhythm: 'ask', pair: 'mama', voices: voicesOf('mama'), guide: TWO, role: both('mama'), ...more });
const tick = (ms = 4) => new Promise((ok) => setTimeout(ok, ms));
/** The services with nobody behind them. broken: whose voice gives nothing. slow: whose takes its time. */
function fake(words: string[], { broken = '', slow = '' } = {}) {
  const made: { who: string; text: string; closed: boolean }[] = [];
  const voice = (who: string) => {
    const mine = { who, text: '', closed: false }; made.push(mine);
    let ok = () => {};
    const v = { onaudio: null as ((a: string) => void) | null, error: undefined as string | undefined, whole: false, over: new Promise<void>((r) => (ok = r)), close: () => { mine.closed = true; ok(); },
      write: async (t: string) => void (mine.text += t),
      end: async () => { await tick(who === slow ? 60 : 2); if (who === broken) v.error = 'gone'; else v.onaudio?.(`${who}: ${mine.text}`); ok(); } };
    return v as unknown as Voice;
  };
  let asked = 0;
  const S = { can: () => ({ hear: true, speak: true, quick: true, think: true }), quick: async () => ({ mood: 'agree', firm: true, reply: false, marks: { absurd: 0, real: 0, taxi: 0, mean: false } }), voice,
    async *think(_: Question, gone: AbortSignal, begun = () => {}) { asked++, begun(); for (const w of words) { await tick(2); if (gone.aborted) throw new Error('aborted'); yield w; } } } as unknown as Services;
  return { S, made, voice, asked: () => asked };
}
async function run(words: string[], how: Parameters<typeof fake>[1] = {}, x = q(), spoken = true) {
  const f = fake(words, how), out: Record<string, unknown>[] = [];
  await answer(f.S, x, (m) => out.push(m), new AbortController().signal, spoken ? f.voice(x.voices![0]) : null);
  const heard = out.filter((m) => m.t === 'pcm').map((m) => m.a), words_ = out.find((m) => m.t === 'words') as { line: string; turns: { who: number; text: string }[] } | undefined;
  return { ...f, out, heard, words: words_, order: out.filter((m) => ['turn', 'pcm', 'dumb'].includes(String(m.t))).map((m) => (m.t === 'turn' ? `turn ${m.n} by ${m.who}` : m.t)) };
}

test('Claude is asked once, and each line is spoken by the one who says it, in their order', async () => {
  const r = await run(['1', ': Και τι έ', 'κανε;\n2:', ' Έφυγε, μαμά.\n', '1: Σωστά.'], { slow: 'anna' });
  assert.equal(r.asked(), 1);
  assert.deepEqual(r.heard, ['anna: Και τι έκανε;', 'influencer: Έφυγε, μαμά.', 'anna: Σωστά.']);
  assert.deepEqual(r.order, ['turn 0 by 0', 'pcm', 'turn 1 by 1', 'pcm', 'turn 2 by 0', 'pcm'], 'never the second before the first is through, however slow that one is');
  assert.deepEqual(r.out.filter((m) => m.t === 'say').map((m) => m.text).join('|').includes('1:'), false);
  assert.equal(r.words!.line, 'Και τι έκανε;\nΜυρτώ: Έφυγε, μαμά.\nΣωστά.');
  assert.ok(r.made.every((v) => v.closed) && r.out.at(-1)!.t === 'end' && !r.out.at(-1)!.error);
});
test('it need not be the first who answers, nor both, and a line that nobody is named for is the first one\'s', async () => {
  assert.deepEqual((await run(['2: Εγώ το ξέρω.'])).heard, ['influencer: Εγώ το ξέρω.']);
  const plain = await run(['Και τι έκανε;']);
  assert.deepEqual([plain.heard, plain.words!.line], [['anna: Και τι έκανε;'], 'Και τι έκανε;']);
});
test('if one of the voices fails its words are still there, and the other one goes on', async () => {
  const r = await run(['1: Ένα.\n2: Δύο.\n1: Τρία.'], { broken: 'influencer' });
  assert.deepEqual(r.heard, ['anna: Ένα.', 'anna: Τρία.']);
  assert.deepEqual(r.order, ['turn 0 by 0', 'pcm', 'turn 1 by 1', 'dumb', 'turn 2 by 0', 'pcm']);
  assert.equal(r.words!.turns.length, 3);
  const dumb = await run(['1: Ένα.\n2: Δύο.'], {}, q(), false);
  assert.deepEqual([dumb.heard, dumb.words!.turns.length, dumb.out.at(-1)!.t], [[], 2, 'end']);
});
test('only the first of them pays', async () => {
  const money = { meter: 10, owes: 10, gives: 30 }, sum = async (...w: string[]) => { const r = await run(w, {}, q({ money })); return [r.out.find((m) => m.t === 'pays')?.sum, r.heard.join(' ')]; };
  assert.deepEqual(await sum('1: [pays 2', '0] Άντε, πάρτε τα.'), [20, 'anna: Άντε, πάρτε τα.']);
  assert.deepEqual(await sum('[pays 20] 1: Άντε, πάρτε τα.'), [20, 'anna: Άντε, πάρτε τα.']);
  assert.deepEqual(await sum('1: Όχι.\n2: [pays 20] Εγώ έχω.'), [undefined, 'anna: Όχι. influencer: Εγώ έχω.']);
});
test('an answer has an end, however much Claude writes', () => {
  assert.equal(split('1: α\n2: β\n1: γ\n2: δ').length, TURNS);
  assert.equal(split(`1: ${'α'.repeat(PLENTY)}\n2: β`).length, 1);
  assert.deepEqual(split('1: Πάμε\nστις 2: εκεί.'), [{ who: 0, text: 'Πάμε στις 2: εκεί.' }]);
  assert.deepEqual(split(''), []);
  assert.deepEqual(split('1: Στο Θησείο πάμε.\n\n---\n\n1: Στο Θησείο πάμε.'), [{ who: 0, text: 'Στο Θησείο πάμε.' }], 'the divider of the tourists, and all of it once more');
  // as it is being written nothing is taken back
  const all = '1: Και τι έκανε;\n2: Έφυγε.\n1: Σωστά.';
  let was: { who: number; text: string }[] = [];
  for (let i = 0; i <= all.length; i++) { const now = split(all.slice(0, i), false); was.forEach((l, n) => assert.ok(now[n].who === l.who && now[n].text.startsWith(l.text), all.slice(0, i))); was = now; }
  assert.deepEqual(noted('mama', split(all)).map((l) => l.text), ['Και τι έκανε;', 'Μυρτώ: Έφυγε.', 'Σωστά.']);
});
test('to these two a recorded word is no answer, but the way is still told by the map', () => {
  const dull = { mood: 'agree', firm: true, reply: false, marks: { absurd: 0, real: 0, taxi: 0, mean: false } };
  assert.deepEqual([enough(q({ rhythm: 'give' }), dull), enough(q({ rhythm: 'give', pair: undefined, role: undefined, guide: undefined }), dull), enough(q(), { way: 'turn' })], [false, true, true]);
});
test('every pair has two live voices, a word about each of them, and with a child the rules for that', () => {
  for (const id of NAMES as Pair[]) {
    const [a, b] = PAIRS[id].who as { name: string; voice: string; child?: number }[], told = both(id);
    assert.ok(voicesOf(id).every((v) => LIVE.includes(v)), id);
    assert.notEqual(...voicesOf(id));
    assert.ok(told.includes(a.name) && told.includes(b.name) && !/undefined/.test(told));
    assert.equal(/is a child/.test(told), b.voice in CHILDREN, id);
  }
  assert.ok(TWO.includes('two passengers'));
  for (const { who } of Object.values(PAIRS)) for (const { name } of who) assert.ok(!TWO.includes(name), 'the same for all of them, or the cache of an hour is of no use');
});
test('with a child Opus writes, for all others Sonnet, without the word about their family', () => {
  assert.deepEqual((NAMES as Pair[]).filter(young).sort(), ['babas', 'giagia', 'mama']);
  for (const id of NAMES as Pair[]) assert.equal(pairs(id)?.model, young(id) ? undefined : SONNET.model, id);
  assert.ok(!(NAMES as Pair[]).some((id) => pairs(id)?.add) && SONNET.add === KIN);
});
test('with a child both keep off drink, violence, death and crude words, and the child off where it lives and which school it goes to', () => {
  for (const id of NAMES as Pair[]) {
    const told = both(id), child = PAIRS[id].who[1].name;
    for (const rule of ['nothing sexual or romantic', 'neither 1 nor 2 speaks of drink, violence or death', 'a crude word, not even one of the driver', `${child} never says where they live, which school they go to or that they are alone at home`, `${child} says at most which class they are in`]) assert.equal(told.includes(rule), young(id), `${id}: ${rule}`);
  }
});
test('a child knows what to call the one it is with, and is called as Greek has it', () => {
  assert.ok(both('giagia').includes('Πάνος calls 1 «γιαγιά», never by name, and 1 calls the child «Πάνο»'));
});
test('a page can only name a pair that there is', () => {
  const pair = (p: unknown) => Turn.shape.pair.parse(p);
  assert.deepEqual([pair('mama'), pair('nobody'), pair(undefined), pair('toString')], ['mama', undefined, undefined, undefined]);
});
test('how a line begins is counted without the name of the second before it', () => {
  const p = (...lines: string[]) => lines.map((text) => ({ who: 'p' as const, text }));
  assert.deepEqual(worn(p('κύριος Βασίλης: Μάλιστα.', 'Ωραία.', 'κύριος Βασίλης: Καλά.')), []);
  assert.deepEqual(worn(p('Μυρτώ: Μαμά, κοίτα.', 'Πού;', 'Μυρτώ: Μαμά, εκεί.', 'Ένα λέω: φτάσαμε.')), ['μαμά']);
});
