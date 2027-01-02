// What can be bought with the fares: from whom, when, and what the cab is like afterwards.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CITIES as ALL } from '../cities/all.js';

globalThis.location = new URL('http://localhost/?q=light');
globalThis.matchMedia = () => ({ matches: false, addEventListener() {} });
const kept = {}, CITIES = Object.values(ALL);
globalThis.localStorage = { getItem: (k) => kept[k] ?? null, setItem: (k, v) => void (kept[k] = v), removeItem: (k) => void delete kept[k] };
const { Bought, bought, called, CIGARS, GIVES, HORNS, NAMES, PRICES, STAYS } = await import('./bought.js'), { Fares } = await import('./fares.js');
const { may, offers, SAY, WARES } = await import('./seller.js'), { could, deal, DONE, HINT, LINES, OFFER, OWNERS, PARTS, REPLY, wonders, Workshop } = await import('./workshop.js'), { agrees, Answers } = await import('./answers.js'), dealer = await import('./dealer.js');
const { Car, PARTS: BETTER, TUNES } = await import('../cab/drive.js');

test('the seller offers what the driver can pay and does not have, the finest that takes no more than half of it, and what was refused last', () => {
  const b = new Bought(), is = (money, hour = 12) => offers({ money, hour }, b);
  assert.deepEqual([2.9, 3, 9.9, 10, 20, 24, 30, 49, 50, 59, 60].map((money) => is(money)), [undefined, 'tree', 'tree', 'magnet', 'dog', 'fringe', 'leopard', 'leopard', 'fan', 'fan', 'doily']);
  assert.deepEqual([is(45), is(45, 21), is(45, 6)], ['leopard', 'lights', 'lights'], 'the lights only when they show');
  b.no('doily'), assert.equal(is(200), 'fan');
  for (const id of WARES) if (id !== 'doily') b.add(id);
  assert.deepEqual([is(200), is(29)], ['doily', undefined], 'it is all that is left');
  b.add('doily'), assert.equal(is(200, 22), undefined);
  assert.equal(b.refused(WARES), 0, 'who has it all after all has refused nothing');
  b.clear();
});
test('it is there the next time as well, and gone when somebody starts all over', () => {
  const b = new Bought();
  b.add('brakes'), b.no('dog'), b.call('seller', 5000);
  const again = new Bought();
  assert.deepEqual([[...again.has], again.nos, again.since('seller', 65000), again.since('mechanic', 0)], [['brakes'], { dog: 1 }, 60, Infinity]);
  again.clear();
  assert.deepEqual([[...new Bought().has], kept['tarifas-bought']], [[], undefined]);
  for (const odd of ['{', 'null', '{"has":["yacht","tree"]}']) (kept['tarifas-bought'] = odd), assert.ok([...new Bought().has].every((id) => PRICES[id]));
  again.clear();
});
test('what is put away is still there the next time, is not offered again, and is nothing that passengers see', () => {
  const b = new Bought();
  for (const id of ['tree', 'magnet', 'dog', 'cigar', 'fringe', 'leopard', 'fan', 'doily', 'brakes']) b.add(id);
  assert.deepEqual([b.stow('leopard', true), b.stow('leopard', true), b.stow('brakes', true), b.stow('lights', true)], [true, false, false, false]);
  const again = new Bought();
  assert.deepEqual([[...again.away], again.has.has('leopard'), again.seen.has('leopard'), again.seen.has('dog')], [['leopard'], true, false, true]);
  assert.equal(offers({ money: 500, hour: 12 }, again), undefined);
  assert.ok(again.lasting.includes('leopard'), 'it is theirs');
  again.stow('leopard', false), assert.ok(new Bought().seen.has('leopard'));
  again.stow('dog', true), again.clear(), assert.equal(again.away.size, 0);
});
test('what only we give is never offered or counted as something to buy, has a name, and is still there the next time', () => {
  const b = new Bought();
  assert.deepEqual([b.given(['potato', 'yacht']), b.given(['potato'])], [['potato'], []]);
  b.add('gps');
  assert.deepEqual([[...new Bought().has], b.lasting, called('potato'), called('gps')], [['potato', 'gps'], ['gps', 'potato'], 'Πατατούλα', 'GPS']);
  assert.ok(!STAYS.includes('potato') && !WARES.includes('potato') && !PRICES.potato && GIVES.includes('potato'));
  b.clear();
});
test('a box of cigars lasts as long as there is one in it, also over shifts, and then he sells the next', () => {
  const b = new Bought();
  assert.equal(b.light(), false, 'a cigarette, for those who bought none');
  b.add('cigar');
  assert.deepEqual([b.cigars, b.light(), new Bought().cigars, b.has.has('cigar')], [CIGARS, true, CIGARS - 1, true]);
  for (let i = 1; i < CIGARS; i++) assert.equal(b.light(), true);
  assert.deepEqual([b.light(), b.cigars, b.has.has('cigar'), new Bought().has.has('cigar'), offers({ money: 16, hour: 12 }, b)], [false, 0, false, false, 'cigar']);
  b.clear();
});

const calm = { red: true, ware: 'tree', hour: 12, rain: 0, still: 4, since: 1e9, refused: 0, shift: 500, done: 2, learning: false, busy: false, state: 'free', ride: 0, left: 1e9, hailer: 1e9 };
test('the seller comes when nothing else is going on, and less often to somebody who says no', () => {
  assert.equal(may(calm), '');
  assert.equal(may({ ...calm, state: 'ride', ride: 60, left: 900 }), '');
  for (const no of [{ ware: undefined }, { hour: 3 }, { rain: 0.6 }, { since: 479 }, { since: 719, refused: 1 }, { red: false }, { shift: 30 }, { done: 0 }, { learning: true }, { still: 1 }, { busy: true }, { hailer: 20 }, { state: 'paying' }, { state: 'ride', ride: 5, left: 900 }, { state: 'ride', ride: 60, left: 80 }])
    assert.notEqual(may({ ...calm, ...no }), '', JSON.stringify(no));
  assert.equal(may({ ...calm, since: 721, refused: 1 }), '');
  assert.equal(may({ ...calm, since: 1201, refused: 40 }), '', 'he never stays away for good');
});
test('there is something to say for everything, the price is the true one, and it is short', () => {
  const words = { 3: 'Τρία', 5: 'Πέντε', 8: 'Οκτώ', 10: 'Δέκα', 12: 'Δώδεκα', 15: 'Δεκαπέντε', 20: 'Είκοσι', 25: 'Είκοσι πέντε', 30: 'Τριάντα', 40: 'Σαράντα', 60: 'Εξήντα' };
  for (const id of WARES) assert.ok(SAY[id][0].includes(words[PRICES[id]] + ' ευρώ') && SAY[id + '_sold'] && NAMES[id], id);
  assert.ok(SAY.her[0].includes('μαμά') && SAY.her[0].includes('Πέντε ευρώ'));
  for (const [id, of] of [['brakes', 'brakes']]) assert.ok(OFFER[of][0].includes(words[PRICES[id]] + ' ευρώ') && DONE[id] && NAMES[id], of);
  for (const l of [...Object.values(SAY).flat(), ...LINES.map((l) => l[0])]) assert.ok(l.length < 90 && !l.includes('!'), l);
  for (const l of dealer.LINES) assert.ok(l[0].length < 90 && !l[0].includes('!') && l[1], l[0]);
  for (const l of Object.values(dealer.OFFER)) assert.ok(/νενήντα ευρώ/.test(l[0]) && PRICES.gps === 90);
  for (const all of [OWNERS, ...CITIES.map(({ talk }) => talk.dealers)]) assert.deepEqual(all.map((o) => o.is).sort(), ['anna', 'chrysa', 'miltiadis', 'stavros']);
  for (const o of [...OWNERS, ...CITIES.flatMap(({ talk }) => talk.dealers)]) assert.ok(o.facts.length >= 5 && o.facts.every((f) => f.length <= 120), o.name);
});

test('a mechanic gets in only where there is something to do that the driver can pay', () => {
  const b = new Bought(), at = { money: 45, done: 9, now: 1e12, tourist: false, luck: 0 }, is = (more, parts = ['brakes']) => could({ ...at, ...more }, b, parts);
  assert.equal(could({ ...at, money: 900 }, b), undefined, 'since there are garages nobody does');
  assert.deepEqual([is(), is({ money: 39 }), is({ tourist: true }), is({ done: 3 }), is({ luck: 0.6 }), is({ money: 60 })], ['brakes', undefined, undefined, undefined, undefined, 'brakes']);
  b.call('mechanic', at.now - 700e3);
  assert.equal(is(), undefined);
  b.call('mechanic', at.now - 721e3);
  assert.equal(is(), 'brakes');
  b.no('brakes');
  assert.equal(is(), undefined, 'after a no they stay away for longer');
  b.clear(), b.add('brakes'), assert.equal(is({ money: 900 }), undefined, 'there is nothing left to do');
  b.clear();
});
test('a new horn is in the cab at once, the others can be put back, and that is still so the next time', () => {
  const b = new Bought();
  b.fit('truck'), assert.equal(b.horn, '', 'nobody has what they have not bought');
  b.add('limo'), assert.equal(b.horn, 'limo');
  b.add('truck'), b.add('dog'), assert.deepEqual([b.horn, new Bought().horn], ['truck', 'truck']);
  b.fit('limo'), assert.equal(new Bought().horn, 'limo');
  b.fit(''), assert.deepEqual([new Bought().horn, b.has.has('limo')], ['', true]);
  for (const odd of ['"horn":"truck"', '"has":["truck"],"horn":"yacht"', '"has":["truck"]']) (kept['tarifas-bought'] = `{${odd}}`), assert.equal(new Bought().horn, '', odd);
  b.fit('truck'), b.clear(), assert.deepEqual([b.horn, new Bought().horn], ['', '']);
  const all = Object.keys(HORNS).filter(Boolean);
  assert.ok(all.length === 4 && all.every((id) => PRICES[id] && NAMES[id] && STAYS.includes(id)));
});
test('a yes and a no are understood as people say them, and anything else is not', () => {
  for (const t of ['Ναι.', 'Εεε, ναι.', 'Λοιπόν, εντάξει', 'Ναι, ευχαριστώ.', 'Εντάξει, κάντε τα', "Κάν' τα", 'Φτιάξ’ τα', 'Άντε, βάλτε τα', 'Γιατί όχι;'.replace(';', ''), 'Οκ', 'Σύμφωνοι', 'Τα θέλω']) assert.equal(agrees(t), true, t);
  for (const t of ['Όχι.', 'Όχι, ευχαριστώ', 'Ευχαριστώ', 'Άλλη φορά', 'Δεν έχω τόσα', 'Μπα', 'Ακριβά μου φαίνονται', 'Ναι μεν, όχι όμως τώρα', 'Άστο']) assert.equal(agrees(t), false, t);
  for (const t of ['Πόσο είπατε;', 'Τι έχουν;', 'Ναι;', 'Ναι, αν μου κάνετε έκπτωση', '', 'Εγώ τα φρένα τα άλλαξα πέρσι τον Μάρτιο και τα πλήρωσα ακριβά', 'Στο Παγκράτι']) assert.equal(agrees(t), undefined, t);
});

/** A ride with somebody who owns a workshop. */
function ride(part = 'brakes', more = {}) {
  const said = [], notes = [], toasts = [], f = Object.create(Fares.prototype), none = () => {};
  Object.assign(f, {
    money: 50, done: 9, good: 0, stars: [], state: 'ride', hush: -9, queue: [], asking: null, refusal: { step: null }, talk: { busy: false, note: none }, say(el, en, who) { said.push(who === 'me' ? '> ' + el : el), (this.hush = 1); },
    ride: { t: 0, p: {}, repair: { part }, mood: 0 }, g: { car: { accel: 0 }, weather: { wet: 0 }, clock: { now: 1e12 }, record: { note: (...n) => n[0] !== 'reply' && notes.push(n) }, hud: { choices: (l) => (f.shown = l), runs: none, stats: none, toast: (t) => toasts.push(t) }, sound: { left: 0 } }, ...more,
  });
  Object.defineProperty(f, 'turning', { value: false });
  f.answers = new Answers(f), f.workshop = new Workshop(f);
  const go = (secs, d = 2000) => { for (let i = 0; i < secs * 10; i++) (f.ride.t += 0.1), f.converse(0.1), f.workshop.update(f.ride, d); };
  return { f, said, notes, toasts, go };
}
test('they speak up once, sooner if the cab has braked hard, and what is agreed is paid when they get there', () => {
  bought.clear();
  const a = ride();
  a.go(30);
  assert.deepEqual([a.said.length, a.f.workshop.waits(a.f.ride, 2000)], [0, true]);
  a.go(20);
  assert.deepEqual([a.said, a.f.shown.length, a.f.workshop.waits(a.f.ride, 2000)], [[OFFER.brakes[0]], 2, false]);
  a.f.answers.give(0, 'key'), a.go(5);
  assert.deepEqual([a.said.slice(1), a.f.money, bought.has.has('brakes')], [['> Εντάξει, κάντε τα.', REPLY.yes[0]], 50, false], 'nothing is paid on the way');
  a.go(60);
  assert.equal(a.said.length, 3);
  assert.deepEqual([a.f.workshop.arrive(a.f.ride), a.f.money, bought.has.has('brakes'), a.toasts], [DONE.brakes, 10, true, ['Φρένα: −40 €']]);
  assert.deepEqual(a.notes, [['mechanic', { part: 'brakes', yes: true }], ['repaired', { part: 'brakes' }]]);
  const b = ride();
  b.go(10), (b.f.g.car.accel = -6), b.go(8);
  assert.equal(b.said[0], OFFER.brakes[0]);
  bought.clear();
});
test('a no is a no, silence costs nothing, and near the end they say nothing any more', () => {
  const no = ride(), quiet = ride(), late = ride();
  no.go(42), no.f.answers.give(1, 'button'), no.go(3);
  assert.deepEqual([no.said.at(-1), no.f.workshop.arrive(no.f.ride), bought.nos], [REPLY.no[0], null, { brakes: 1 }]);
  quiet.go(60), quiet.f.workshop.end(quiet.f.ride);
  assert.deepEqual([quiet.f.shown, quiet.f.workshop.arrive(quiet.f.ride), quiet.notes], [null, null, [['mechanic', { part: 'brakes', yes: false, late: true }]]]);
  late.go(60, 200);
  assert.deepEqual([late.said, late.f.workshop.waits(late.f.ride, 200)], [[], false]);
  bought.clear();
});
test('whoever talks to them may answer in words, also after a question of their own', () => {
  const r = ride(), { answers } = r.f;
  assert.equal(answers.hears('Ναι'), false, 'they have not asked yet');
  while (!r.said.length) r.go(0.1);
  r.f.hold(true); // the driver holds the key to talk, before the buttons are there
  assert.deepEqual([r.f.shown.length, answers.hears('Πόσο είπατε;'), r.f.shown.length], [2, false, 2], 'and they stay');
  assert.equal(answers.hears('Εντάξει, φτιάξτε τα'), true);
  r.go(2);
  assert.deepEqual([r.said.slice(1), r.f.ride.repair.yes, r.f.shown, answers.hears('Όχι')], [[REPLY.yes[0]], true, null, false], 'nobody repeats what the driver has just said');
  const after = ride(), late = ride();
  after.go(60), assert.deepEqual([after.f.shown, after.f.answers.hears('Ναι'), after.f.ride.repair.yes], [null, true, true], 'the buttons have gone, but it is still the answer');
  late.go(100), assert.equal(late.f.answers.hears('Ναι'), false, 'by then it is one to something else');
  bought.clear();
});
test('who has said no to the GPS, or nothing, still gets it for a word that can mean nothing else', () => {
  for (const t of ['Το παίρνω.', 'Εεε, το θέλω το GPS. Το θέλω.', 'Τελικά το αγοράζω', 'Το GPS θα το πάρω, λέω', 'Δώστε μου το GPS', "Φέρ' το το GPS", 'Θα το πάρω', 'Βάλ’ το το GPS']) assert.ok(dealer.wants(t), t);
  for (const t of ['Ναι.', 'Ωραία.', 'Μου το δίνετε το GPS;', 'Δεν το θέλω το GPS', 'Θέλω να πάω χωρίς GPS', 'Θέλω να βρω τον δρόμο με το GPS', 'Αν είχα λεφτά, θα το έπαιρνα το GPS', 'Παίρνω την Πατησίων', 'Το GPS φταίει', '']) assert.ok(!dealer.wants(t), t);
  const r = ride('gps', { money: 95 }), { answers } = r.f;
  r.f.money = 95, r.f.ride.dest = {}, r.f.g.hud.job = () => {};
  r.go(42), assert.equal(answers.hears('Όχι.'), true), r.go(3);
  assert.deepEqual([r.said.at(-1), r.f.money, bought.nos.gps, answers.hears('Ναι')], [dealer.REPLY.no[0], 95, 1, false], 'a bare yes is one to something else by now');
  assert.match(deal(r.f.ride.repair), /90 euros, never for less. It stays in its box/);
  r.go(120), assert.equal(answers.hears('Εε, το θέλω το GPS'), true), r.go(3);
  assert.deepEqual([r.said.slice(-1), r.f.money, bought.has.has('gps'), r.said.length], [[dealer.REPLY.yes[0]], 5, true, 3], 'and after a no nobody asks a second time');
  assert.match(deal(r.f.ride.repair), /has just bought/);
  assert.equal(answers.hears('Το παίρνω το GPS'), false, 'once is enough');
  assert.deepEqual(r.notes, [['dealer', { yes: false }], ['dealer', { yes: true }]]);
  bought.clear();
});
test('who asks for the GPS in words that only the server understands gets it as well, once, and only with the money', () => {
  const r = ride('gps', { money: 95 }), { answers, workshop } = r.f, R = r.f.ride;
  r.f.money = 95, R.dest = {}, r.f.g.hud.job = () => {};
  assert.equal(workshop.sells(R), false, 'nobody has said a word of it yet');
  r.go(42), assert.equal(workshop.sells(R), true, 'while the buttons are there');
  assert.equal(answers.hears('Όχι.'), true), r.go(3);
  r.f.money = 60, assert.equal(workshop.sells(R), false);
  r.f.money = 95, assert.deepEqual([workshop.sells(R), answers.takes('mechanic'), answers.hears('Στο τζάμι το βλέπω εγώ αυτό')], [true, false, false]);
  assert.equal(answers.takes('dealer'), true), r.go(3);
  assert.deepEqual([r.said.at(-1), r.f.money, bought.has.has('gps'), workshop.sells(R), answers.takes('dealer')], [dealer.REPLY.yes[0], 5, true, false, false]);
  bought.clear();
});
test('the GPS is offered a second time in the ride if nobody said anything to it, but not without the money, and never after the ride', () => {
  const r = ride('gps'), poor = ride('gps');
  r.f.money = poor.f.money = 95;
  poor.go(60), (poor.f.money = 20), poor.go(200);
  assert.deepEqual([poor.said, poor.f.answers.hears('Το παίρνω')], [[dealer.OFFER.gps[0]], false]);
  r.go(60), assert.equal(r.f.shown, null);
  r.go(300), assert.deepEqual(r.said, [dealer.OFFER.gps[0], dealer.OFFER.again[0]]);
  r.f.hold(false, true), assert.equal(r.f.answers.hears('Το παίρνω'), false);
  r.f.workshop.end(r.f.ride), assert.deepEqual(r.notes, [['dealer', { yes: false, late: true }]]);
  assert.equal(deal(), ''), assert.match(deal({ part: 'brakes', at: 9, yes: true }), /brakes for 40 euros.*agreed/);
  bought.clear();
});
test('whoever talks all the time hears the offer in the first quiet moment, and if there was none the log says so', () => {
  const r = ride('gps'), never = ride('gps');
  r.f.money = 95, r.f.talk.busy = never.f.talk.busy = true;
  r.go(400), assert.deepEqual([r.said, r.f.workshop.waits(r.f.ride, 2000)], [[], true]);
  (r.f.talk.busy = false), r.go(1), assert.deepEqual(r.said, [dealer.OFFER.gps[0]]);
  never.go(400), never.f.workshop.end(never.f.ride), assert.deepEqual([never.said, never.notes], [[], [['no moment', { part: 'gps' }]]]);
  bought.clear();
});
test('an offer outlives a direction or a cry, before its buttons are there and after', () => {
  const r = ride();
  while (!r.said.length) r.go(0.1);
  r.f.hold(), r.go(2), assert.equal(r.f.shown?.length, 2);
  r.f.hold(), r.go(1), assert.equal(r.f.shown?.length, 2);
  r.f.answers.give(0, 'key'), assert.equal(r.f.ride.repair.yes, true);
  bought.clear();
});

/** Metres from 50 km/h until the cab stands. */
function stop({ tune = 'plain', wet = 0, ...parts }) {
  const c = Object.assign(new Car({ H: () => 0, rocks: null, around: () => [] }, null), parts, { tune: TUNES[tune] });
  c.place(0, 0, 0), (c.v = 50 / 3.6);
  for (let t = 0; t < 1200 && c.v > 0.05; t++) c.update(1 / 60, { gas: 0, brake: 1, steer: 0 }, wet, []);
  return +c.x.toFixed(1);
}
test('the brakes stop any cab two metres sooner, the finer one one metre, and the tyres help only in the rain', () => {
  assert.deepEqual([stop({}), stop({ tune: 'fine' }), stop({ brakes: true }), stop({ brakes: true, tune: 'fine' })], [10.7, 9.6, 8.6, 8.6]);
  assert.equal(stop({ tyres: true }), stop({}));
  const wet = stop({ wet: 1 }), better = stop({ wet: 1, tyres: true });
  assert.ok(wet - stop({}) > 5 && better < wet - 3 && better > stop({}) + 1, `${stop({})} m, wet ${wet}, with the tyres ${better}`);
  assert.ok(BETTER.tyres > 0 && PARTS.every((id) => BETTER[id]));
});

test('a GPS is offered to who can pay it, and mentioned once a day to who is on the way there', () => {
  const b = new Bought(), at = { money: 160, done: 9, now: 1e12, tourist: false, luck: 0 }, is = (more) => dealer.sells({ ...at, ...more }, b);
  assert.deepEqual([is(), is({ money: 89 }), is({ money: 39 }), is({ tourist: true }), is({ done: 4 }), is({ money: 60, luck: 0.6 })], [{ part: 'gps' }, { part: 'gps', soon: true }, undefined, undefined, undefined, undefined]);
  assert.ok(is({ luck: 0.99 }), 'whoever has the money and has never met them meets them now');
  b.call('gps', at.now - 3600e3), assert.deepEqual([is({ money: 60 }), is()], [undefined, { part: 'gps' }], 'whoever has the money by now need not wait');
  b.call('dealer', at.now - 601e3), assert.deepEqual([is(), is({ luck: 0.6 })], [{ part: 'gps' }, undefined]);
  b.no('gps'), assert.equal(is(), undefined, 'after a no they stay away for longer');
  b.call('dealer', at.now - 1201e3), assert.ok(is());
  b.add('gps'), assert.equal(is(), undefined);
  b.clear();
});
test('whoever has money and has met nobody who sells hears once what it is for', () => {
  const b = new Bought(), is = (more) => wonders({ money: 12, tourist: false, ...more }, b);
  assert.deepEqual([is(), is({ money: 9.9 }), is({ tourist: true })], [true, false, false]);
  b.call('washer', 1e12), assert.ok(is(), 'he sells nothing');
  b.call('seller', 1e12), assert.ok(!is());
  b.clear(), b.add('nuts'), assert.ok(!is());
  bought.clear();
  const a = ride('hint', { money: 12 });
  a.go(60), a.f.workshop.end(a.f.ride);
  assert.deepEqual([a.said, a.f.ride.ask, a.notes, a.f.ride.repair, a.f.workshop.arrive(a.f.ride)], [[HINT[0]], undefined, [['hint']], null, null]);
  assert.equal(deal(a.f.ride.repair), '', 'and whoever talks to them afterwards still gets an answer');
  assert.ok(!wonders({ money: 12, tourist: false }));
  bought.clear();
});
test('who takes it pays at once, and who does not hears about Περιστέρι', () => {
  bought.clear();
  const jobs = [], of = (repair, money = 170) => { const r = ride('gps', { money }); return Object.assign(r.f.ride, { repair, dest: {} }), (r.f.g.hud.job = (...j) => jobs.push(j)), r; };
  const yes = of({ part: 'gps' });
  yes.go(42), assert.deepEqual([yes.said, yes.f.shown.length], [[dealer.OFFER.gps[0]], 2]);
  yes.f.answers.give(0, 'key'), yes.go(3);
  assert.deepEqual([yes.said.at(-1), yes.f.money, bought.has.has('gps'), yes.toasts, yes.notes, jobs.length], [dealer.REPLY.yes[0], 80, true, ['GPS: −90 €'], [['dealer', { yes: true }]], 1]);
  assert.deepEqual([yes.f.workshop.arrive(yes.f.ride), yes.f.money], [dealer.DONE, 80], 'nothing more is paid at the end');
  bought.clear();
  const no = of({ part: 'gps' }), again = of({ part: 'gps' }), soon = of({ part: 'gps', soon: true }, 60), quiet = of({ part: 'gps' });
  no.go(42), no.f.answers.give(1, 'button'), no.go(3);
  assert.deepEqual([no.said.at(-1), no.f.money, bought.nos], [dealer.REPLY.no[0], 170, { gps: 1 }]);
  again.go(42), assert.equal(again.said[0], dealer.OFFER.again[0]);
  soon.go(60), soon.f.workshop.end(soon.f.ride), assert.deepEqual([soon.said, soon.f.ride.ask, soon.notes], [[dealer.OFFER.soon[0]], undefined, [['dealer', { soon: true }]]]);
  quiet.go(60), quiet.f.workshop.end(quiet.f.ride), assert.deepEqual(quiet.notes, [['dealer', { yes: false, late: true }]]);
  for (const t of ['Το παίρνω', 'Το παίρνω, 90 €', 'Ναι, κολλήστε το']) assert.equal(agrees(t, dealer.TAKE), true, t);
  assert.equal(agrees('Δεν το παίρνω', dealer.TAKE), false);
  bought.clear();
});
test('while the GPS is off the arrow can be bought, and it stays off until somebody switches it on', () => {
  const jobs = [], dest = { el: 'στο Σύνταγμα' }, f = Object.assign(Object.create(Fares.prototype), { state: 'ride', ride: { dest, first: false, t: 0, left: 0 }, refusal: { offer: 0 }, g: { hud: { job: (d, lost) => jobs.push(lost) }, record: { note() {} } } });
  bought.clear(), bought.add('gps');
  f.guided(), f.arrow(), assert.deepEqual([jobs, f.ride.arrow], [[false], undefined], 'nobody pays for what the GPS says anyway');
  (bought.off = true), bought.save();
  const again = new Bought();
  assert.deepEqual([again.off, again.guided, again.has.has('gps')], [true, false, true], 'also after the page was loaded again');
  f.guided(), assert.equal(jobs.at(-1), true);
  f.arrow(), assert.equal(f.ride.arrow, true);
  (bought.off = false), f.guided(), assert.equal(jobs.length, 3, 'what is paid stays');
  (bought.off = true), bought.add('gps'), assert.equal(bought.guided, true, 'a new one is on');
  bought.clear(), assert.equal(bought.guided, false);
});
