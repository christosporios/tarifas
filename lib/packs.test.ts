import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { eq } from 'drizzle-orm';
import { fresh } from './fresh';

// a database of its own, in memory
Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '' });
const { db } = await import('./db'), s = await import('../db/schema'), { GUESTS } = await import('../src/game/guests.js'), { H, W, hang, spread } = await import('../src/world/posters.js');
const { adverts, divide, hanging, hangUp, light, showing, takeDown } = await import('./ads'), { keep, radioAdverts, spots, turnOn, wasHeard, wasOpened, wentOut } = await import('./radio'), { board, finish, forget, start } = await import('./play');
const { allPacks, called, dropPack, gotIn, keepPack, instant, newKey, openedTheirs, putIn, sponsors, tried, typed } = await import('./packs'), { behind, breaks, results } = await import('./results'), { byDay, calendar, length, nextBreak, places, standing, timeline, told } = await import('./figures'), { reserved, state } = await import('./runs'), { hold } = await import('./settings'), { MINOR } = await import('./terms');

const HOUR = 3600e3, book = GUESTS as Record<string, object>;
before(async () => {
  await fresh();
  book.lent = { ...book.airbnb, sponsor: true };
});
const png = (n: number) => Buffer.from([0x89, ...Buffer.from('PNG\r\n\x1a\n', 'latin1'), 0, 0, 0, 13, ...Buffer.from('IHDR'), 0, 0, W >> 8, W & 255, 0, 0, H >> 8, H & 255, n, ...Array(40).fill(7)]);
const mp3 = (secs: number, fill = 0) => Buffer.concat(Array.from({ length: Math.round((secs * 44100) / 1152) }, () => Buffer.concat([Buffer.from([0xff, 0xfb, 0x90, 0]), Buffer.alloc(413, fill)])));
const made = async (to: Parameters<typeof keepPack>[0]) => { const r = await keepPack(to); assert.ok('id' in r, JSON.stringify(r)); return r.id; };
const wrong = async (to: Parameters<typeof keepPack>[0], what: RegExp) => { const r = await keepPack(to); assert.match('error' in r ? r.error : 'fine', what); };
const wipe = async () => { for (const { id } of await allPacks()) await dropPack(id); };
const drive = async (city = 'athens') => start(null, { touch: false, quality: '', hour: 1, weather: '', loadMs: null, city } as never);
const id = () => crypto.randomUUID();

test('a moment is that of Athens, in summer and in winter', () => {
  for (const [text, utc] of [['2027-01-04T09:00', '2027-01-04T07:00'], ['2027-07-04 09:00', '2027-07-04T06:00'], ['2027-03-28T04:00', '2027-03-28T01:00'], ['2027-10-31T03:30', '2027-10-31T00:30']]) assert.equal(new Date(instant(text)!).toISOString().slice(0, 16), utc, text);
  for (const no of ['', 'αύριο', '2027-02-31T10:00', '2027-01-04', '2027-03-28T03:30', '2027-01-04T25:00']) assert.equal(instant(no), null, no);
  assert.equal(typed(instant('2027-01-04T09:00')!), '2027-01-04T09:00');
});
test('it runs from its first moment to its last, and only when it is on', () => {
  const p = { on: true, starts: 100, ends: 200 };
  assert.deepEqual([99, 100, 199, 200].map((t) => state(p, t)), ['wait', 'runs', 'runs', 'over']);
  assert.deepEqual([state({ ...p, on: false }, 150), state({ on: true, starts: null, ends: null }, 1), state({ ...p, on: false }, 300)], ['off', 'runs', 'over']);
  const q = { on: true, share: 60 };
  assert.equal(reserved([{ ...q, starts: null, ends: 200 }, { ...q, starts: 200, ends: 300 }], 100), 60, 'one after the other');
  assert.equal(reserved([{ ...q, starts: null, ends: 201 }, { ...q, starts: 200, ends: 300 }], 100), 120);
  assert.equal(reserved([{ ...q, starts: null, ends: 50 }, { ...q, on: false, starts: null, ends: null }], 100), 0);
});
test('what is wrong with one is said, and a new one is off', async () => {
  await wrong({ name: '' }, /όνομα/), await wrong({ name: 'α', link: 'althyna' }, /σύνδεσμος/), await wrong({ name: 'α', starts: 5, ends: 5 }, /πριν/), await wrong({ name: 'α', share: 101 }, /ακέραιος/), await wrong({ id: 'pnone', name: 'α' }, /υπάρχει/);
  const a = await made({ name: 'Φούρνος', link: 'fournos.gr', share: 60 }), [p] = await allPacks();
  assert.deepEqual([p.on, p.link, p.shared, p.key.length, p.guests, p.starts], [false, 'https://fournos.gr', true, 24, [], null]);
  await made({ id: a, on: true });
  assert.deepEqual([(await allPacks())[0].on, (await allPacks())[0].share], [true, 60], 'what is left out stays');
  const b = await made({ name: 'Άλλος', share: 50 });
  await wrong({ id: b, on: true }, /110%/);
  await made({ id: a, ends: Date.now() + HOUR }), await made({ id: b, starts: Date.now() + 2 * HOUR, on: true }); // after the other
  await wrong({ id: b, starts: null }, /110%/);
  assert.match((await divide(new Map([['sheep', 41]])))!, /101%, με 60%/);
  await made({ id: a, ends: Date.now() - 1 });
  await wrong({ id: a, on: true }, /τελειώσει/);
  await wipe();
});
test('posters hang while it runs, share what it has, and change places by the hour', async () => {
  const p = await made({ name: 'Φούρνος', share: 20 }), [x, y] = await Promise.all([1, 2].map(async (n) => { const r = await hangUp({ name: 'n' + n, picture: png(n), pack: p }); return 'id' in r ? r.id : ''; }));
  assert.equal((await showing()).on.length, 12, 'not before it is on');
  await made({ id: p, on: true });
  const { on, parts } = await showing();
  assert.deepEqual([on.length, Object.values(parts)], [14, [10, 10]]);
  const n = spread(on, parts) as Record<string, number>, theirs = on.slice(0, 2).map((h) => n[h]);
  assert.ok(theirs.every((s) => Math.abs(s - 303.8) < 12), String(theirs));
  const all = await adverts(), first = (t: number) => hanging(all, t)[0].id;
  assert.deepEqual(new Set([first(0), first(HOUR)]), new Set([x, y])), assert.equal(first(0), first(HOUR - 1));
  assert.ok(hang(on, parts).cut.every(Number.isInteger));
  assert.match((await divide(new Map([[x, 5]])))!, /πακέτο/);
  await light(x, false), assert.deepEqual(Object.values((await showing()).parts), [20], 'the other has all of it');
  assert.equal(await putIn('poster', y, null), null);
  assert.deepEqual([(await showing()).on.length, (await adverts()).find((a) => a.id === y)!.on], [12, false], 'outside it would hang for ever');
  assert.match((await putIn('poster', 'sheep', p))!, /υπάρχει/), assert.match((await putIn('poster', y, 'pnone'))!, /υπάρχει/);
  await light(y, true), await divide(new Map([[y, 7]])), await putIn('poster', y, p);
  assert.equal((await adverts()).find((a) => a.id === y)!.share, null);
  // whoever has paid hangs also when all places are taken
  await light(x, true);
  for (let i = 0; i < 12; i++) await hangUp({ name: 'm' + i, picture: png(50 + i) });
  const full = await showing();
  assert.equal(full.on.length, 24), assert.equal(Object.keys(full.parts).length, 2);
  // and with more posters than places each package keeps what it was promised
  const many = await made({ name: 'Πολλές', on: true }), last = await made({ name: 'Δύο', on: true, share: 40 });
  for (let i = 0; i < 24; i++) await putIn('poster', (await adverts()).filter((a) => a.hash && !a.pack)[0]?.id ?? '', many);
  for (let i = 0; i < 14; i++) await hangUp({ name: 'k' + i, picture: png(90 + i), pack: many });
  for (let i = 0; i < 9; i++) await hangUp({ name: 'd' + i, picture: png(120 + i), pack: last });
  const packed = hanging(await adverts()), part = (id: string) => packed.filter((a) => a.pack?.id === id).reduce((n, a) => n + (a.part || 0), 0);
  assert.equal(packed.length, 24), assert.ok(Math.abs(part(last) - 40) < 1e-9 && Math.abs(part(p) - 20) < 1e-9, `${part(last)} and ${part(p)}`);
  await dropPack(many), await dropPack(last);
  // one with a percentage of its own does not make room for the game's
  for (const a of await adverts()) if (a.hash && !a.pack) await takeDown(a.id);
  for (let i = 0; i < 9; i++) await hangUp({ name: 'e' + i, picture: png(140 + i) });
  const own = await hangUp({ name: 'με ποσοστό', picture: png(160) }), mark = 'id' in own ? own.id : ''; await divide(new Map([[mark, 25]]));
  for (let i = 0; i < 4; i++) await hangUp({ name: 'f' + i, picture: png(170 + i), pack: p });
  const tight = hanging(await adverts());
  assert.deepEqual([tight.length, tight.find((a) => a.id === mark)?.part, tight.filter((a) => !a.hash).length], [24, 25, 8]);
  // the same picture twice: once, with what both have
  await hangUp({ name: 'η ίδια', picture: png(160), pack: p });
  const twice = await showing(), same = (await adverts()).find((a) => a.id === mark)!.hash!;
  assert.deepEqual([twice.on.filter((h) => h === same).length, new Set(twice.on).size, Math.round(Object.values(twice.parts).reduce((n, x) => n + x, 0))], [1, twice.on.length, 45]), assert.ok(twice.parts[same] > 25);
  await dropPack(p);
  assert.deepEqual((await adverts()).filter((a) => [x, y].includes(a.id)).map((a) => [a.on, a.pack]), [[false, null], [false, null]]);
});
test('the radio has its adverts only while it runs, and knows which belong together', async () => {
  const p = await made({ name: 'Φούρνος' }), other = { name: 'Χωρίς πακέτο', sound: mp3(3, 9) };
  await keep(other), await keep({ name: 'Α', sound: mp3(3, 1), pack: p }), await keep({ name: 'Β', sound: mp3(3, 2), pack: p });
  for (const a of await radioAdverts()) await turnOn(a.id, true);
  const on = async () => (await spots()).filter((x) => x.on).map((x) => x.name);
  assert.deepEqual([await on(), (await spots()).map((x) => x.pack)], [['Χωρίς πακέτο'], [null, p, p]]);
  await made({ id: p, on: true }), assert.deepEqual(await on(), ['Χωρίς πακέτο', 'Α', 'Β']);
  await made({ id: p, starts: Date.now() + HOUR }), assert.equal((await on()).length, 1);
  assert.match((await keep({ name: 'Γ', sound: mp3(3, 3), pack: 'pnone' }))!, /πακέτο/);
  const [a] = (await radioAdverts()).filter((x) => x.pack);
  assert.deepEqual([a.pack!.name, state(a.pack!)], ['Φούρνος', 'wait']);
  await dropPack(p), assert.deepEqual((await radioAdverts()).map((x) => x.on), [true, false, false]);
});
test('a passenger comes to those who have not met them in this package, and is counted once, by us alone', async () => {
  const p = await made({ name: 'Φούρνος', link: 'fournos.gr', small: 'Με σουσάμι', adults: true, ends: Date.now() + HOUR }), { player, session } = await drive(), ride = id(), b = { session, ride, passenger: 'Μάκης', voice: 'lent', tourist: false, destination: 'εκεί', city: 'athens' as const, sponsor: p };
  assert.match((await putIn('guest', 'airbnb', p))!, /ειδικός/);
  await putIn('guest', 'lent', p);
  assert.deepEqual(await sponsors(player), []);
  await made({ id: p, starts: Date.now() + HOUR / 2 }), await board(player, b), assert.equal(await (await db()).$count(s.meetings), 0, 'it has not begun'), await made({ id: p, starts: null });
  const [{ ends }] = await allPacks();
  await made({ id: p, on: true });
  assert.deepEqual([await tried('lent'), await tried('nobody')], [[{ guest: 'lent', pack: p, name: 'Φούρνος', link: 'https://fournos.gr', small: 'Με σουσάμι' }], []], 'an admin tries them');
  assert.deepEqual(await sponsors(player), [{ guest: 'lent', pack: p, name: 'Φούρνος', link: 'https://fournos.gr', small: 'Με σουσάμι', adults: true, until: ends }]);
  await board(player, b), await board(player, b);
  const mine = async () => (await (await db()).select().from(s.meetings).where(eq(s.meetings.playerId, player)));
  assert.deepEqual((await mine()).map((m) => [m.ride, m.packId, m.guest, m.city, m.done, m.opened]), [[ride, p, 'lent', 'athens', false, 0]]);
  assert.deepEqual(await sponsors(player), []);
  const stranger = await drive();
  await gotIn(stranger.player, ride, 'lent', p), await openedTheirs(stranger.player, ride), assert.equal((await mine())[0].opened, 0);
  for (let i = 0; i < 25; i++) await openedTheirs(player, ride);
  await finish(player, { session, ride, outcome: 'paid', seconds: 9, km: 1, talk: [] });
  assert.deepEqual([(await mine())[0].opened, (await mine())[0].done], [20, true]);
  const anew = id();
  await board(player, { ...b, ride: anew }), assert.deepEqual((await mine()).map((m) => [m.ride, m.opened, m.done]), [[anew, 20, true]], 'the page was opened anew: the same meeting');
  await board(player, { ...b, ride: id(), voice: 'airbnb' }), assert.equal((await mine()).length, 1);
  // the package is over before they arrive, and the page is opened anew after that
  const slow = await drive(), way = { ...b, session: slow.session, ride: id() }, rest = id(), its = async () => (await (await db()).select().from(s.meetings).where(eq(s.meetings.playerId, slow.player))).map((m) => [m.ride, m.done]);
  await board(slow.player, way), await made({ id: p, on: false }), await board(slow.player, { ...way, ride: rest }), await finish(slow.player, { session: slow.session, ride: rest, outcome: 'paid', seconds: 9, km: 1, talk: [] });
  assert.deepEqual(await its(), [[rest, true]]), await forget(slow.player), await made({ id: p, on: true });
  // whoever has said that they are a child gets nobody who is only for adults, whatever their browser says
  const kid = await drive(); await hold('quiet', kid.player, MINOR);
  assert.deepEqual(await sponsors(kid.player), []), await made({ id: p, adults: false }), assert.equal((await sponsors(kid.player)).length, 1);
  const q = await made({ name: 'Ο επόμενος', on: true });
  await putIn('guest', 'lent', q), assert.deepEqual((await sponsors(player)).map((x) => x.pack), [q], 'with another package they come again');
  const kerb = await drive(); await board(kerb.player, { ...b, session: kerb.session, ride: id() }); // they waved for the first one, and are in the next by now
  assert.deepEqual((await (await db()).select().from(s.meetings).where(eq(s.meetings.playerId, kerb.player))).map((m) => m.packId), [p]), await forget(kerb.player);
  assert.deepEqual((await allPacks()).find((x) => x.id === p)!.guests, []);
  assert.deepEqual((await results((await allPacks()).find((x) => x.id === p)!)).guests.list.map((g) => [g.met, g.done]), [[1, 1]], 'and what was counted stays where it was');
  await forget(player), assert.equal((await mine()).length, 0);
  await wipe();
});
test('the advertiser sees sums of their own and nothing else, for as long as the page is open to them', async () => {
  const start = Date.now() - 2 * HOUR, p = await made({ name: 'Φούρνος', link: 'fournos.gr', on: true, starts: start, share: 20 }), q = await made({ name: 'Μυστικός', on: true });
  await keep({ name: 'Σποτ', link: 'fournos.gr', sound: mp3(3, 21), pack: p }), await keep({ name: 'Ξένο', sound: mp3(3, 22), pack: q }), await hangUp({ name: 'Αφίσα', picture: png(90), pack: p }), await putIn('guest', 'lent', p);
  const ad = async (name: string) => (await radioAdverts()).find((a) => a.name === name)!.id, [one, two] = [await drive(), await drive('patra')], t = Date.now() - HOUR;
  const outs: [string, number, boolean][] = [['Σποτ', t, false], ['Σποτ', t + 1000, false], ['Σποτ', t + 2000, true], ['Ξένο', t + 3000, false]];
  await putIn('radio', await ad('Σποτ'), null), await wentOut({ id: await ad('Σποτ'), at: t - 1000, byHand: false, radios: 2 }), await wasHeard(t - 1000, one.player), await putIn('radio', await ad('Σποτ'), p); // before it was in there
  for (const [name, at, byHand] of outs) await wentOut({ id: await ad(name), at, byHand, radios: 2 }), await wasHeard(at, one.player);
  await wasHeard(t, two.player), await wasOpened(t, two.player), await wasOpened(t, two.player);
  for (const d of [one, one, two]) await board(d.player, { session: d.session, ride: id(), passenger: '', voice: 'lent', tourist: false, destination: '', city: 'athens' as const, sponsor: p });
  const { key } = (await allPacks()).find((x) => x.id === p)!, r = (await behind(key))!;
  assert.deepEqual(r.radio, { spots: [{ name: 'Σποτ', hash: r.radio.spots[0].hash, gain: r.radio.spots[0].gain, link: true, secs: r.radio.spots[0].secs, times: 2, heard: 3, people: 2, opened: 2, openers: 1 }], heard: 3, people: 2, opened: 2, openers: 1 }, 'not by hand, and not from before it was in there');
  assert.deepEqual(r.guests, { list: [{ name: called('lent'), met: 2, people: 2, done: 0, opened: 0, openers: 0 }], met: 2, people: 2, opened: 0, openers: 0 });
  assert.deepEqual([r.posters.pictures.length, r.posters.percent, r.posters.shelters], [1, 20, 616]);
  assert.deepEqual([r.days.reduce((n, d) => n + d.heard, 0), r.days.reduce((n, d) => n + d.met, 0), r.days.reduce((n, d) => n + d.opened, 0)], [3, 2, 2]);
  await putIn('radio', await ad('Σποτ'), q), assert.equal((await results((await allPacks()).find((x) => x.id === p)!)).radio.heard, 3, 'what was counted stays'), assert.equal((await results((await allPacks()).find((x) => x.id === q)!)).radio.heard, 1), await putIn('radio', await ad('Σποτ'), p);
  assert.deepEqual(places(r).map((x) => [x.title, x.figures.map((f) => f.join(' '))]), [
    ['Ραδιόφωνο', ['2 παίκτες άκουσαν το σποτ', '3 φορές ακούστηκε συνολικά', '2 φορές άνοιξε ο σύνδεσμος']],
    ['Ειδικός επιβάτης', ['2 παίκτες τον πήραν στο ταξί τους', '0 τον πήγαν ως τον προορισμό του', '0 φορές άνοιξε ο σύνδεσμος']],
    ['Στάσεις λεωφορείων', ['616 στάσεις έχουν τώρα τις αφίσες', '20 % όλων των στάσεων']],
  ]);
  const said = JSON.stringify(r);
  for (const no of [one.player, two.player, 'Μυστικός', 'Ξένο', key]) assert.ok(!said.includes(no), no);
  for (const no of ['', 'x'.repeat(24), key.slice(1), key + '=', "' or 1=1 --"]) assert.equal(await behind(no), null);
  await made({ id: p, shared: false }), assert.equal(await behind(key), null, 'closed');
  const next = (await newKey(p))!;
  assert.deepEqual([await behind(key), (await behind(next))?.name, await newKey('pnone')], [null, 'Φούρνος', null]);
  await wipe(), assert.equal(await behind(next), null);
});

test('the advertiser reads whether it plays and how long is left', () => {
  const M = 60_000, H = 60 * M, D = 24 * H, at = Date.UTC(2027, 0, 4), of = (state: 'off' | 'wait' | 'runs' | 'over', starts: number | null, ends: number | null) => Object.values(standing({ state, starts, ends, at }));
  assert.deepEqual([1, 5 * M, H, H + M, 23 * H + 30 * M, D, D + 2 * H + 5 * M, 3 * D].map(length), ['1 λεπτό', '5 λεπτά', '1 ώρα', '1 ώρα και 1 λεπτό', '23 ώρες και 30 λεπτά', '1 ημέρα', '1 ημέρα και 2 ώρες', '3 ημέρες']);
  assert.deepEqual(of('wait', at + D, at + 4 * D), ['Δεν έχει αρχίσει ακόμα', 'Αρχίζει σε 1 ημέρα']);
  assert.deepEqual(of('runs', at - D, at + 2 * D), ['Παίζει τώρα', 'Τελειώνει σε 2 ημέρες']);
  assert.deepEqual(of('runs', null, null), ['Παίζει τώρα', 'Δεν έχει οριστεί τέλος']);
  assert.deepEqual([of('over', at - D, at - H), of('off', at - D, null), of('off', null, null), of('off', at + D, at + 4 * D)], [['Τελείωσε', ''], ['Δεν παίζει τώρα', 'Είναι κλειστή'], ['Δεν παίζει τώρα', 'Είναι κλειστή'], ['Δεν έχει αρχίσει ακόμα', 'Προγραμματισμένη']]);
});

test('the days of a campaign are all there, with nothing on those that had nothing', () => {
  const noon = (d: number) => Date.UTC(2027, 0, d, 10), some = [{ day: '2027-01-05', heard: 3, met: 1, opened: 0 }], of = (state: 'off' | 'wait' | 'runs' | 'over', at: number, ends: number | null = noon(7), days = some) => calendar({ state, at, starts: noon(4), ends, days }).map((d) => [+d.day.slice(8), d.heard]);
  assert.deepEqual(of('off', noon(1), undefined, []), [[4, 0], [5, 0], [6, 0], [7, 0]]), assert.deepEqual(of('wait', noon(1), undefined, []).length, 4);
  assert.deepEqual([of('runs', noon(6)), of('runs', noon(5), null), of('over', noon(20))], [[[4, 0], [5, 3], [6, 0]], [[4, 0], [5, 3]], [[4, 0], [5, 3], [6, 0], [7, 0]]]);
  assert.deepEqual(of('over', noon(20), Date.UTC(2027, 0, 6, 22)).length, 3, 'it ended at midnight in Athens');
  assert.deepEqual(calendar({ state: 'runs', at: noon(6), starts: null, ends: null, days: some }), some);
  // the chart: a short one by the hour with those to come, a long one or one without an end by the day
  const hours = [{ at: noon(4) - 3600e3 * 12 - 1800e3 * 2, heard: 1, met: 0, opened: 0 }, { at: noon(5), heard: 3, met: 1, opened: 0 }, { at: noon(5) + 3600e3, heard: 2, met: 0, opened: 1 }], chart = (starts: number | null, ends: number | null) => timeline({ state: 'runs', at: noon(6), starts, ends, hours, days: byDay(hours) } as never);
  assert.deepEqual(byDay(hours), [{ day: '2027-01-03', heard: 1, met: 0, opened: 0 }, { day: '2027-01-05', heard: 5, met: 1, opened: 1 }], 'days of Athens');
  const three = chart(noon(4), noon(7));
  assert.deepEqual([three.by, three.slots.length, three.slots[0].at, three.slots[24].heard, three.slots[25].opened, three.slots[71].at], ['hour', 72, noon(4), 3, 1, noon(7) - 3600e3]);
  assert.deepEqual([chart(noon(4), noon(20)).by, chart(noon(4), null).slots.map((x) => x.heard), chart(null, null).slots.length], ['day', [1, 0, 5, 0], 2]);
});

test('the advertiser reads when the next break of each city is, and no promise that nobody can keep', async () => {
  const M = 60_000, at = Date.UTC(2027, 0, 4, 10), of = (next: number | null, ends: number | null = null, air: object | null = null) => told({ city: '', ...nextBreak({ radios: 3, air, next: next === null ? null : { at: next } } as never, at, ends) } as never, at);
  assert.deepEqual([of(at + 12 * M - 6000), of(at + 30_000)], [['12:12', 'σε 12 λεπτά'], ['12:00', 'σε λιγότερο από 1 λεπτό']], 'the first word, in Athens');
  assert.deepEqual([of(at)[0], of(at - M)[0], of(at + M, null, { id: 'x' })[0], of(at + 5 * M, at + 3 * M)[0], of(null)[0]], ['Σε αναμονή', 'Σε αναμονή', 'Τώρα', '–', '–']);
  assert.equal(nextBreak(null, at, null).is, 'silent');
  const p = await made({ name: 'Φούρνος', on: true, starts: Date.now() + HOUR }), look = async () => breaks((await allPacks()).find((x) => x.id === p)!, async () => ({ radios: 1, air: null, next: { at: Date.now() + HOUR } }));
  await keep({ name: 'Σποτ', sound: mp3(3, 41), pack: p }); const [ad] = (await radioAdverts()).filter((a) => a.pack?.id === p);
  await turnOn(ad.id, true), assert.equal(await look(), null, 'it has not begun');
  await made({ id: p, starts: null }), assert.deepEqual((await look())!.next.map((b) => [b.city, b.is]), [['Αθήνα', 'at']], 'only where everybody may drive');
  await turnOn(ad.id, false), assert.equal(await look(), null, 'none is on');
  await wipe();
});

test('the panel says of every time on the radio for which package it was, also once the advert is in none', async () => {
  const { aired, coming, daily } = await import('./radio'), p = await made({ name: 'Φούρνος', on: true, starts: Date.now() + HOUR });
  assert.equal(await keep({ name: 'ψωμί', sound: mp3(3, 9), pack: p }), null);
  const { id: ad } = (await radioAdverts()).find((a) => a.name === 'ψωμί')!, at = Date.now(), next = async (ahead: number) => (await coming(await radioAdverts(), { radios: 1, air: null, next: { at: at + ahead } }, 'patra')).some((a) => a.id === ad);
  await turnOn(ad, true);
  assert.deepEqual([await next(0), await next(2 * HOUR)], [false, true], 'it is in the next break if the package has begun by then');
  await wentOut({ id: ad, at, byHand: false, radios: 1 }, 'patra');
  await putIn('radio', ad, null);
  await wentOut({ id: ad, at: at + 60e3, byHand: true, radios: 1 });
  assert.deepEqual((await aired(2)).map((r) => [r.name, r.city, r.pack]), [['ψωμί', 'athens', null], ['ψωμί', 'patra', 'Φούρνος']]);
  assert.deepEqual((await daily()).filter((d) => d.id === ad).map((d) => d.pack)[0], 'Φούρνος');
  await wipe();
});
