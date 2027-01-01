// What passengers bring up is recorded once. The voice service is played by a function.
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { ABROAD, ASK, OPENERS, OPENERS_EN, REACT } from '../src/game/tales.js';
import { fresh } from './fresh';

Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '', ELEVENLABS_API_KEY: '' });
const { db, rows } = await import('./db'), { LATER, SCENES, aloud, own, playing, voiced } = await import('./prompts'), { heard, sound, trouble } = await import('./spoken'), { prompts } = await import('../db/schema'), { eq, sql } = await import('drizzle-orm');

const AGAIN: Record<string, number> = (await import('./again-said.json')).default, PAIRS: Record<string, number> = (await import('../src/game/pairs-said.json')).default, STREET: Record<string, number> = (await import('../src/game/scenes-said.json')).default;
const PLACES = (await import('./asked-made.json')).default as unknown as Record<string, Record<string, [string, number]>>;
const HOUR = 3600e3, start = Date.now();
type Asked = { who: string; text: string; english: boolean };
let asked: Asked[] = [];
const by = async (w: Asked) => (asked.push(w), Buffer.alloc(8000 * 2)); // two seconds
const paid = async (now = start) => (await voiced({ by, now }, []), asked.splice(0).map((w) => `${w.who}: ${w.text}`).sort());
const [first, second] = OPENERS as { id: string; el: string; en: string }[], [abroad] = OPENERS_EN as { id: string; el: string; en: string }[];

before(async () => {
  await fresh();
  const row = (p: { id: string; el: string; en: string }, tourist = false) => ({ id: p.id, el: p.el, en: p.en, tourist, source: 'game' as const, status: 'on' as const });
  await (await db()).insert(prompts).values([row(first), row(second), row(abroad, true)]);
});

test('what the game came with is never recorded again', async () => {
  assert.deepEqual(await paid(), []);
  assert.ok([...(await playing()).greek, ...(await playing()).tourist].every((p) => !('say' in p)));
  const [greek, english] = await heard([{ ...first, tourist: false, old: false }, { ...abroad, tourist: true, old: false }]);
  assert.deepEqual([greek.map((v) => v.who).sort(), english.map((v) => v.who), greek.every((v) => /^\/voices\/\w+\/tel\d+\.mp3$/.test(v.url))], [['anna', 'chrysa', 'miltiadis', 'stavros'], ['sloane'], true]);
});
test('each quick reaction and question came with the game or is recorded later', async () => {
  const later = new Set(LATER.flatMap((l) => [l.el, l.en])), lines = [REACT, ASK].flatMap((o) => Object.values(o).flat()) as string[][];
  const [greek, english] = [0, 1].map((i) => lines.map((l) => ({ el: l[0], en: l[1], tourist: !!i, old: false })));
  english.push(...ABROAD.map(([el, en]) => ({ el, en, tourist: true, old: false })));
  for (const list of [greek, english]) (await heard(list)).forEach((voices, i) => assert.ok(voices.length === (list[i].tourist ? 1 : 4) || later.has(list[i].tourist ? list[i].en : list[i].el), JSON.stringify(list[i])));
});
test('something new is recorded once, in each voice that may say it', async () => {
  const d = await db();
  await d.insert(prompts).values([
    { id: 'n1', el: 'Ακούσατε τα νέα;', en: 'Have you heard?', source: 'news', status: 'on' },
    { id: 'n2', el: 'Στα χρόνια μου…', en: 'In my day…', old: true, source: 'news', status: 'on' },
  ]);
  assert.deepEqual(await paid(), ['anna: Ακούσατε τα νέα;', 'chrysa: Ακούσατε τα νέα;', 'chrysa: Στα χρόνια μου…', 'miltiadis: Ακούσατε τα νέα;', 'miltiadis: Στα χρόνια μου…', 'stavros: Ακούσατε τα νέα;']);
  assert.deepEqual(await paid(start + 5 * HOUR), []);
  const [n] = (await playing()).news.filter((p) => p.id === 'n1') as unknown as { say: Record<string, [string, number]> }[];
  assert.deepEqual([Object.keys(n.say).sort(), n.say.anna[1], (await sound(n.say.anna[0]))?.length], [['anna', 'chrysa', 'miltiadis', 'stavros'], 2, 16000]);
  assert.equal(await sound('0'.repeat(24)), undefined);
});
test('other words are another recording, and what waits for its turn or was taken out is none', async () => {
  const d = await db();
  await d.update(prompts).set({ el: 'Κάτι άλλο;' }).where(eq(prompts.id, first.id));
  await d.update(prompts).set({ en: 'Something else?' }).where(eq(prompts.id, abroad.id));
  await d.insert(prompts).values([{ id: 'q1', el: 'Πρόχειρη;', en: '', source: 'ai', status: 'draft' }, { id: 'q2', el: 'Σβηστή;', en: '', source: 'own', status: 'off' }]);
  assert.deepEqual(await paid(), ['anna: Κάτι άλλο;', 'chrysa: Κάτι άλλο;', 'miltiadis: Κάτι άλλο;', 'sloane: Something else?', 'stavros: Κάτι άλλο;']);
  // changed back: the game has it
  await d.update(prompts).set({ el: first.el }).where(eq(prompts.id, first.id));
  assert.deepEqual(await paid(), []);
});
test('one that fails holds up no other, and is not tried again at once', async () => {
  const d = await db(), broken = async (w: Asked) => { if (w.who === 'anna') throw (asked.push(w), new Error('quota')); return by(w); };
  await d.update(prompts).set({ el: 'Τρίτη φορά;' }).where(eq(prompts.id, first.id));
  const now = start + 10 * HOUR;
  await voiced({ by: broken, now }, []);
  assert.deepEqual([asked.splice(0).length, await trouble()], [4, 'anna: quota']);
  await voiced({ by: broken, now: now + HOUR / 2 }, []);
  assert.deepEqual([asked.splice(0).length, await trouble()], [0, 'anna: quota']);
  assert.deepEqual([await paid(now + 2 * HOUR), await trouble()], [['anna: Τρίτη φορά;'], '']);
});
test('two who come at the same moment do not pay twice', async () => {
  await (await db()).update(prompts).set({ el: 'Μαζί;' }).where(eq(prompts.id, first.id));
  const slow = async (w: Asked) => (await new Promise((ok) => setTimeout(ok, 5)), by(w)), now = start + 20 * HOUR;
  await Promise.all([voiced({ by: slow, now }, []), voiced({ by: slow, now }, [])]);
  assert.equal(asked.splice(0).length, 4);
});
test('what nobody says any more stays for two days, however old it is, and then goes', async () => {
  const all = async (hours: number) => (assert.deepEqual(await paid(start + hours * HOUR), []), (await rows<{ n: number }>(sql`select count(*)::int as n from spoken`))[0].n), before = await all(40);
  assert.ok(before > 15);
  await (await db()).execute(sql`update prompts set created_at = now() - interval '3 days' where source = 'news'`); // no news any more
  const without = await all(87);
  assert.ok(without > 4 + 1 && without < before); // the first question had other words twice, and those are long gone
  assert.equal(await all(89), 4 + 1); // the first question as it is now, and the tourist's
  // switched off, and on again the next day
  const turn = async (status: 'on' | 'off') => (await db()).update(prompts).set({ status }).where(eq(prompts.id, first.id));
  await turn('off');
  assert.equal(await all(120), 4 + 1);
  await turn('on');
  assert.equal(await all(130), 4 + 1);
});
test('without a key for the voices nothing is tried', async () => {
  await (await db()).update(prompts).set({ el: 'Χωρίς κλειδί;' }).where(eq(prompts.id, first.id));
  await voiced();
  assert.equal(Object.keys((await playing()).greek.find((p) => p.id === first.id)!).includes('say'), false);
});
test('where they want to go, and what they say when they are put out, is recorded once as well, after the news', async () => {
  const now = start + 400 * HOUR, { ways } = await import('./spoken'), some = [own('athens').find((l) => !l.tourist && !l.by && ways(l).every((w) => !w.file))!, LATER.find((l) => l.tourist)!];
  await paid(now); // what the others left
  await (await db()).insert(prompts).values({ id: 'n9', el: 'Και τώρα;', en: 'And now?', source: 'news', status: 'on' });
  await voiced({ by, now }, some);
  const said = asked.splice(0).map((w) => `${w.who}: ${w.text}`);
  assert.deepEqual([said.slice(0, 4).every((t) => t.endsWith('Και τώρα;')), said.slice(4).sort()], [true, ['anna', 'chrysa', 'miltiadis', 'stavros'].map((w) => `${w}: ${some[0].el}`).concat(`sloane: ${some[1].en}`).sort()]);
  await voiced({ by, now }, some);
  assert.equal(asked.length, 0);
  const { ALL: NAMES } = await import('../src/game/guests.js'), got = (await playing()).said.filter((l) => !NAMES.some((n) => n in l.say) && !Object.values(l.say).some(([file]) => file.slice(0, -4) in AGAIN || file.slice(0, -4) in PAIRS || file.slice(0, -4) in STREET)); // those came with the game
  assert.deepEqual(got.map((l) => [l.text, Object.keys(l.say).length]).sort((a, b) => +a[1] - +b[1]), [[some[1].en, 1], [some[0].el, 4]]);
  // each line is there once, and none that the game came with
  assert.equal(new Set(LATER.map((l) => l.el + l.en)).size, LATER.length);
  assert.ok((await heard(LATER)).every((l) => l.every((v) => v.raw || v.url.slice('/spoken/'.length, -4) in AGAIN)));
});
test('each city has its own questions, besides those that are heard in every one, and says some things in its own words', async () => {
  const d = await db(), now = start + 450 * HOUR, ids = async (city: 'athens' | 'thessaloniki') => (await playing(city)).greek.map((p) => p.id).filter((id) => id.startsWith('of-')).sort();
  await d.insert(prompts).values([...aloud(), null].map((city) => ({ id: `of-${city}`, el: `Εδώ, ${city};`, en: '', source: 'own' as const, city })));
  assert.deepEqual([await ids('athens'), await ids('thessaloniki')], [['of-athens', 'of-null'], ['of-null', 'of-thessaloniki']]);
  // nobody pays for a city that has no map yet, or whose words may still change
  assert.deepEqual((await paid(now)).filter((t) => t.includes('Εδώ')), [...aloud(), 'null'].flatMap((c) => ['anna', 'chrysa', 'miltiadis', 'stavros'].map((w) => `${w}: Εδώ, ${c};`)).sort());
  const here = own('thessaloniki').map((l) => l.el);
  assert.ok(here.includes('Μη με το λέτε!') && here.includes('Εδώ, στη Θεσσαλονίκη;'));
  assert.ok(!here.includes('Χαθήκαμε. Με είπε ότι ήταν συντόμευση.')); // that is written on receipts, and nobody says it
  // a man's words in a man's voice
  const his = own('athens').filter((l) => /φοιτ(ητής|ήτρια)/.test(l.el));
  assert.deepEqual(his.map((l) => l.by), [['stavros', 'miltiadis'], ['anna', 'chrysa']]);
});
test('the streets that come up most are recorded by name, and read the way people say them', async () => {
  const { STREETS, streets } = await import('./streets'), now = start + 500 * HOUR, read = (l: (typeof STREETS)[number]) => l.aloud ?? (l.el || l.en);
  assert.ok(STREETS.length > 900 && new Set(STREETS.map((l) => l.el + l.en)).size === STREETS.length);
  assert.deepEqual(STREETS.map(read).filter((t) => /[&΄'\d]|(^| )\p{Lu}\p{L}{0,2}\. /u.test(t.replace('3rd', ''))), []); // no signs, numbers or initials
  const some = STREETS.filter((l) => /^Δεξιά στη Βασιλέως Γεωργίου Β|^Turn right onto 3rd of S/.test(l.el || l.en)), heardAloud: (string | undefined)[] = [];
  await voiced({ by: async (w: Asked & { aloud?: string }) => (heardAloud.push(w.aloud), by(w)), now }, some);
  assert.deepEqual([asked.splice(0).filter((w) => w.text.includes('Γεωργίου Β')).length, heardAloud.filter((t) => t === 'Δεξιά στη Βασιλέως Γεωργίου Δευτέρου.').length], [4, 4]);
  const [text, plain, id, secs] = (await streets('anna')).find(([, , id]) => !id.endsWith('.mp3'))!;
  assert.deepEqual([text, plain, secs, (await sound(id))?.length], ['Δεξιά στη Βασιλέως Γεωργίου Β΄.', 'δεξιά', 2, 16000]);
  assert.deepEqual([(await streets('sloane'))[0].slice(0, 2), await streets('nobody')], [['Turn right onto 3rd of September.', 'turn right'], []]);
});
test('the streets of the southern suburbs came with the game, in every voice', async () => {
  const { SOUTHERN, STREETS, streets } = await import('./streets'), { ways } = await import('./spoken'), { readdirSync, readFileSync, statSync } = await import('node:fs'), made: Record<string, number> = (await import('./turns-made.json')).default;
  const wanted = SOUTHERN.flatMap(ways), folder = new URL('../public/spoken/', import.meta.url), many = (who: string) => wanted.filter((w) => w.who === who).length;
  assert.deepEqual(SOUTHERN.map((l) => l.aloud ?? (l.el || l.en)).filter((t) => /[&΄'\d]|(^| )\p{Lu}\p{L}{0,2}\. |[α-ω][a-z]|[a-z][α-ω]/u.test(t)), []);
  assert.ok(SOUTHERN.length > 1000 && !SOUTHERN.some((l) => STREETS.some((s) => s.el === l.el && s.en === l.en))); // the server would pay for those
  // whoever adds a street brings its recordings along (tools/street-voices.ts), and leaves none that nobody hears
  const ids = wanted.map((w) => w.id).sort(), names = new Set(ids.map((id) => id + '.mp3')), places = Object.values(PLACES).flatMap((o) => Object.values(o).map(([id]) => id + '.mp3'));
  assert.deepEqual(Object.keys(made).sort(), ids);
  const { BROUGHT } = await import('./spoken'), { ELSEWHERE } = await import('./streets'), later = Object.keys(ELSEWHERE).flatMap((id) => Object.values(JSON.parse(readFileSync(new URL(`../src/cities/${id}/asked.json`, import.meta.url), 'utf8')) as typeof PLACES).flatMap((o) => Object.values(o).map(([clip]) => clip)));
  const cities = [...Object.keys(BROUGHT), ...Object.values(ELSEWHERE).flatMap((c) => Object.keys(c.made)), ...later].map((id) => id + '.mp3'); // what the other cities say: tools/said.ts, and this same tool with their CITY_ID
  assert.deepEqual(readdirSync(folder).sort(), [...new Set([...names, ...places, ...cities])].sort());
  assert.deepEqual(wanted.filter((w) => !(made[w.id] > 0.9 && made[w.id] < 1 + w.text.length * 0.09 && Math.abs(statSync(new URL(w.id + '.mp3', folder)).size / 5000 - made[w.id]) < 0.3)).map((w) => `${w.who}: ${w.text} ${made[w.id]}`), []); // 40 kbit/s
  for (const who of ['anna', 'sloane']) {
    const all = (await streets(who)).filter(([, , id]) => !(id.slice(0, -4) in AGAIN)), first = all.find(([, , id]) => !id.endsWith('.mp3'))!, more = all.filter((l) => l !== first); // the one that the test before this has recorded, and those of the south
    assert.deepEqual([made[first[2].slice(0, -4)], more.length], [undefined, many(who)]);
    assert.ok(more.every(([text, plain, file, secs]) => (plain || /^Συνεχίζει|^Staying/.test(text)) && made[file.slice(0, -4)] === secs));
  }
});
test('where passengers want to go is recorded: every landmark in two voices, and enough addresses in each', async () => {
  const { asked: list } = await import('../tools/asked'), { ways } = await import('./spoken'), { statSync } = await import('node:fs'), all = (await list()).flatMap(ways), folder = new URL('../public/spoken/', import.meta.url);
  const { errands } = await import('../tools/errands.mjs'), { Nav } = await import('../src/game/nav.js'), { whole } = await import('../tools/whole.mjs'), { graph, places } = whole(), corners = new Set(errands(new Nav().read(graph, places)).map((e) => `${e.row[7]}: ${e.text}`));
  // a shop at a corner may wait for its recording: until then nobody asks for it (src/game/errands.test.js)
  const wanted = all.filter((w) => PLACES[w.who]?.[w.text] || !corners.has(`${w.who}: ${w.text}`));
  assert.ok(corners.size > 80 && [...corners].every((c) => all.some((w) => `${w.who}: ${w.text}` === c)));
  // whoever changes the map or the words brings its recordings along (tools/street-voices.ts): a place without one is not asked for any more
  assert.deepEqual(wanted.filter((w) => PLACES[w.who]?.[w.text]?.[0] !== w.id).map((w) => `${w.who}: ${w.text}`), []);
  const far = wanted.filter((w) => { const secs = PLACES[w.who][w.text][1]; return !(secs > 0.7 && secs < 1.6 + w.text.length * 0.09 && Math.abs(statSync(new URL(w.id + '.mp3', folder)).size / 5000 - secs) < 0.3); });
  assert.deepEqual(far.map((w) => `${w.who}: ${w.text} ${PLACES[w.who][w.text][1]}`), []);
  assert.deepEqual(Object.keys(PLACES).sort(), ['anna', 'chrysa', 'miltiadis', 'stavros']);
  for (const [who, o] of Object.entries(PLACES)) assert.ok(Object.keys(o).filter((t) => /\d/.test(t)).length > 250, who);
});
test('what is said in Thessaloniki only came with the game: nobody pays for it, and no page of Athens is told of it', async () => {
  const { BROUGHT, ways } = await import('./spoken'), { CITIES } = await import('../src/cities/all.js'), { statSync } = await import('node:fs'), folder = new URL('../public/spoken/', import.meta.url), { talk } = CITIES.thessaloniki;
  const line = (o: { el: string; en: string; old?: boolean }, tourist: boolean) => ({ el: o.el, en: o.en, tourist, old: !!o.old }), said = [...own('thessaloniki'), ...talk.openers.map((o) => line(o, false)), ...talk.openersEn.map((o) => line(o, true))];
  const theirs = new Set([...LATER, ...own('athens')].flatMap(ways).map((w) => w.id)), here = said.flatMap(ways).filter((w) => !theirs.has(w.id));
  // whoever adds a line brings its recordings along
  assert.deepEqual(here.filter((w) => !w.file).map((w) => `${w.who}: ${w.text}`), []);
  assert.ok(here.length > 1900 && Object.keys(BROUGHT).every((id) => !theirs.has(id) || id in AGAIN));
  const brought = here.filter((w) => BROUGHT[w.id]), far = brought.filter((w) => !(BROUGHT[w.id] > 0.4 && BROUGHT[w.id] < 1.6 + w.text.length * 0.09 && Math.abs(statSync(new URL(w.id + '.mp3', folder)).size / 5000 - BROUGHT[w.id]) < 0.3));
  assert.deepEqual(far.map((w) => `${w.who}: ${w.text} ${BROUGHT[w.id]}`), []);
  // the page finds them by the words that the game says
  const got = new Map((await playing('thessaloniki')).said.map((l) => [l.text, l.say])), tower = got.get('Δίπλα στον Λευκό Πύργο.')!;
  assert.deepEqual(Object.keys(tower).sort(), ['anna', 'chrysa', 'miltiadis', 'stavros']);
  assert.ok(Object.values(tower).every(([file, secs]) => /^[0-9a-f]{24}\.mp3$/.test(file) && secs > 0.5));
  for (const text of ['Στο Ντεπώ, όσο πιο γρήγορα γίνεται.', 'Λίγο πιο πέρα, αν ξέρετε να πάτε στην Τούμπα.', 'Near Kapani Market.', 'Μη με το λέτε!']) assert.ok(got.has(text), text);
  const { ALL: NAMES } = await import('../src/game/guests.js');
  assert.deepEqual((await playing('athens')).said.filter((l) => Object.entries(l.say).some(([who, say]) => !NAMES.includes(who) && say[0].endsWith('.mp3') && !(say[0].slice(0, -4) in AGAIN || say[0].slice(0, -4) in PAIRS || say[0].slice(0, -4) in STREET))), []);
});
test('what the rare passengers say came with the game, and the server records none of it', async () => {
  const { BROUGHT, ways } = await import('./spoken'), { rare } = await import('./prompts'), { ALL: NAMES } = await import('../src/game/guests.js'), { statSync } = await import('node:fs'), folder = new URL('../public/spoken/', import.meta.url);
  const lines = rare().flatMap(ways), secs = (id: string) => BROUGHT[id];
  assert.deepEqual([...new Set(lines.map((w) => w.who))].sort(), [...NAMES].sort());
  // whoever changes a line brings its recording along: npx tsx tools/said.ts guests
  assert.deepEqual(lines.filter((w) => !w.file || !secs(w.id)).map((w) => `${w.who}: ${w.text}`), []);
  assert.deepEqual(lines.filter((w) => !(secs(w.id) > 0.4 && secs(w.id) < 2 + w.text.length * 0.1 && Math.abs(statSync(new URL(w.id + '.mp3', folder)).size / 5000 - secs(w.id)) < 0.3)).map((w) => `${w.who}: ${w.text} ${secs(w.id)}`), []);
  assert.ok(![...LATER, ...own('athens'), ...own('thessaloniki')].flatMap(ways).some((w) => NAMES.includes(w.who)));
  for (const [city, here, there, who] of [['athens', 'Στη Βουλή, παρακαλώ.', 'Στη ΔΕΘ, παρακαλώ.', ['frapes', 'pateras']], ['thessaloniki', 'Στη ΔΕΘ, παρακαλώ.', 'Στη Βουλή, παρακαλώ.', ['frapes']]] as const) {
    const { said } = await playing(city);
    assert.deepEqual(said.filter((l) => l.text === here).flatMap((l) => Object.keys(l.say)).sort(), who);
    assert.ok(!said.some((l) => l.text === there));
  }
});
test('nor what two say who get in together, and a page is told of all of it', async () => {
  const { BROUGHT, ways } = await import('./spoken'), { pairs } = await import('./prompts'), { statSync } = await import('node:fs'), lines = pairs().flatMap(ways), secs = (w: { id: string }) => PAIRS[w.id];
  // whoever changes a line brings its recording along: npx tsx tools/said.ts pairs
  assert.deepEqual(lines.filter((w) => !w.file).map((w) => `${w.who}: ${w.text}`), []);
  const theirs = lines.filter((w) => w.id in PAIRS);
  assert.deepEqual([new Set(theirs.map((w) => w.id)).size, theirs.every((w) => w.id in BROUGHT)], [Object.keys(PAIRS).length, true]);
  assert.deepEqual(theirs.filter((w) => !(secs(w) > 0.4 && secs(w) < 2 + w.text.length * 0.1 && Math.abs(statSync(new URL(`../public/spoken/${w.id}.mp3`, import.meta.url)).size / 5000 - secs(w)) < 0.3)).map((w) => `${w.who}: ${w.text} ${secs(w)}`), []);
  const { said } = await playing('thessaloniki');
  for (const w of theirs) assert.ok(said.some((l) => l.text === w.text && w.who in l.say), w.text);
});
test('a recording that goes on long after the words is not kept', async () => {
  const { STREETS } = await import('./streets'), now = start + 510 * HOUR, one = STREETS.filter((l) => l.el === 'Δεξιά στη Σταδίου.');
  await voiced({ by: async (w: Asked) => (asked.push(w), Buffer.alloc(8000 * 20)), now }, one);
  assert.equal(asked.splice(0).length, 4);
  assert.match(await trouble(), /20 s for «Δεξιά στη Σταδίου\.»/);
});
test('what the servers had recorded in another way comes with the game: whole, and nothing that nobody says', async () => {
  const { ways } = await import('./spoken'), { STREETS } = await import('./streets'), { newer } = await import('./prompts'), { statSync } = await import('node:fs'), folder = new URL('../public/spoken/', import.meta.url);
  const lines = new Map([...LATER, ...aloud().flatMap(own), ...aloud().flatMap(newer), ...STREETS].flatMap(ways).map((w) => [w.id, w])), secs = Object.entries(AGAIN);
  assert.ok(secs.length > 1000);
  // whoever changes one of these lines runs npx tsx tools/said.ts again <folder>, or lets the server record it
  assert.deepEqual(secs.filter(([id]) => !lines.has(id)), []);
  assert.deepEqual(secs.filter(([id, s]) => !(s > 0.4 && s < 1.6 + lines.get(id)!.text.length * 0.1 && Math.abs(statSync(new URL(id + '.mp3', folder)).size / 5000 - s) < 0.3)).map(([id, s]) => `${lines.get(id)!.who}: ${lines.get(id)!.text} ${s}`), []);
});
test('what is said in the rare scenes of the street came with the game, every line in each voice that says it', async () => {
  const { ways } = await import('./spoken'), { statSync } = await import('node:fs'), all = SCENES.flatMap(ways), folder = new URL('../public/spoken/', import.meta.url);
  assert.deepEqual(all.filter((w) => !w.file).map((w) => `${w.who}: ${w.text}`), []);
  assert.deepEqual(Object.keys(STREET).filter((id) => !all.some((w) => w.id === id)), []);
  assert.ok(all.every((w) => statSync(new URL(w.id + '.mp3', folder)).size > 1000 && !/\[/.test(w.text)));
});
test('how a line is said is worked out once, and anew when anything about it changes', async () => {
  const { ways } = await import('./spoken'), l = own('athens').find((one) => !one.tourist && !one.by)!;
  assert.equal(ways({ ...l }), ways(l));
  for (const other of [{ ...l, el: l.el + ' Ναι.' }, { ...l, by: ['stavros'] }, { ...l, aloud: 'Ναι.' }]) assert.notDeepEqual(ways(other as typeof l).map((w) => w.id), ways(l).map((w) => w.id));
});
