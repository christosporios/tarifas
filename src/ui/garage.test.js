// The garage: what one tries on is gone again unless it is paid for, nobody pays with what they do not have, and the page stands without a picture of the cab.
import assert from 'node:assert/strict';
import { test } from 'node:test';

/** What one side of the page needs of the browser: elements that keep what they are given. */
globalThis.matchMedia ??= () => ({ matches: false });
class Fake {
  constructor(tag) { Object.assign(this, { tag, children: [], at: {}, on: {}, dataset: {}, className: '', textContent: '', style: { setProperty(k, v) { this[k] = v; } } }); }
  get classList() { const e = this, all = () => e.className.split(' ').filter(Boolean); return { add: (c) => void (e.className = [...new Set([...all(), c])].join(' ')), remove: (c) => void (e.className = all().filter((d) => d !== c).join(' ')), contains: (c) => all().includes(c), toggle: (c, on) => e.classList[on ? 'add' : 'remove'](c) }; }
  appendChild(e) { this.children.push(e); return e; }
  append(...all) { this.children.push(...all); }
  replaceChildren(...all) { this.children = all; }
  setAttribute(k, v) { this.at[k] = v; }
  addEventListener(k, f) { this.on[k] = f; }
  getBoundingClientRect() { return { left: 0, top: 0, width: 100, height: 100 }; }
  focus() { Fake.focused = this; }
  get all() { return this.children.flatMap((c) => [c, ...c.all]); }
  get text() { return [this.textContent, ...this.children.map((c) => c.text)].filter(Boolean).join(' '); }
}
Object.assign(globalThis, { document: { createElement: (tag) => new Fake(tag), head: new Fake('head') }, localStorage: { getItem: () => null, setItem() {}, removeItem() {} } });
const { bars, Bench, TABS } = await import('./bench.js'), { GaragePage } = await import('./garage.js'), { Garage, garage } = await import('../game/garage.js'), { CARS, CHOICE, FITS } = await import('../game/cars.js'), { Bought, bought, PRICES } = await import('../game/bought.js'), { SAYS, says } = await import('../game/rena.js');

function open({ money = 1000, pass = false, busy = false } = {}) {
  const is = { pass, busy, spent: [], notes: [] }, own = new Garage(), fares = { money, spend(euros, text) { (this.money -= euros), is.spent.push([euros, text]); } };
  const bench = new Bench({ garage: own, fares, pass: () => is.pass, busy: () => is.busy, note: (n) => is.notes.push(n) });
  return bench.open('car'), Object.assign(is, { own, fares, bench }); // nobody gets there yet, see CHOICE, but it has to be right when they do
}

test('what is only tried on is seen at once and is gone when one looks at something else', () => {
  const { bench, own, spent } = open();
  bench.open('wheels');
  assert.equal(bench.pick('gold'), 'gold');
  assert.deepEqual([bench.look.on.wheels, own.look('octavia2').on.wheels, bench.offer.text], ['gold', 'stock', 'Αγορά, 120 €']);
  bench.open('sign');
  assert.equal(bench.look.on.wheels, 'stock');
  assert.deepEqual(spent, []);
});
test('what is paid for stays, is paid for once, and can be taken off again for nothing', () => {
  const { bench, own, fares, spent } = open({ money: 50 });
  bench.open('wheels'), bench.pick('five');
  assert.equal(bench.press(), 'fit');
  assert.deepEqual([own.look('octavia2').on.wheels, fares.money, spent], ['five', 5, [[45, 'Ζάντες, πεντάκτινες: −45 €']]]);
  assert.equal(bench.offer, null);
  bench.pick('stock'), assert.equal(own.look('octavia2').on.wheels, 'stock');
  bench.pick('five'), assert.deepEqual([own.look('octavia2').on.wheels, spent.length], ['five', 1]);
});
test('who has too little is told how much is missing, and nothing is taken', () => {
  const { bench, own, spent } = open({ money: 198.6 });
  bench.step(1);
  assert.equal(bench.shown, 'prius3');
  assert.deepEqual([bench.offer.off, bench.offer.why, bench.press(), spent, own.has('prius3')], [true, 'Σας λείπουν 2 €.', 'poor', [], false]);
  bench.fares.money = 199.5;
  assert.equal(bench.offer.why, 'Σας λείπει 1 €.');
  bench.fares.money = 200;
  assert.equal(bench.press(), 'buy');
  assert.deepEqual([own.now(), spent, bench.fares.money, bench.offer], ['prius3', [[200, 'Toyota Prius: −200 €']], 0, { why: 'Αυτό οδηγείτε.' }]);
  bench.step(-1), assert.equal(bench.press(), 'take'), assert.equal(own.now(), 'octavia2');
});
test('brakes, tyres and the GPS are sold there, once, and whoever has them from a passenger has them already', () => {
  const { bench, fares, spent, notes } = open({ money: 160 }), goods = (bench.goods = new Bought());
  goods.add('brakes'), bench.open('works');
  assert.equal(bench.offer.does, undefined, 'nothing is chosen yet');
  bench.pick('brakes'), assert.deepEqual([bench.offer.does, bench.offer.why.startsWith('Το έχετε.'), bench.press()], [undefined, true, null]);
  bench.pick('tyres'), assert.deepEqual([bench.offer.text, bench.offer.off, spent.length], ['Αγορά, 60 €', false, 0]);
  assert.equal(bench.press(), 'tyres'), bench.press();
  assert.deepEqual([goods.has.has('tyres'), fares.money, spent], [true, 100, [[60, 'Λάστιχα: −60 €']]]);
  bench.busy = () => true, bench.pick('gps'), assert.deepEqual([bench.press(), goods.has.has('gps')], ['busy', false]);
  bench.busy = () => false, fares.money = 89, assert.equal(bench.press(), 'poor');
  fares.money = 90, assert.equal(bench.press(), 'gps');
  assert.deepEqual([[...goods.has], fares.money, notes], [['brakes', 'tyres', 'gps'], 0, [{ part: 'tyres', euros: PRICES.tyres }, { part: 'gps', euros: PRICES.gps }]]);
});
test('the engine is the dearest thing of the workshop, and is paid for once for every cab', () => {
  const { bench, fares, notes } = open({ money: 499 }), goods = (bench.goods = new Bought());
  bench.open('works'), bench.pick('engine');
  assert.deepEqual([bench.offer.text, bench.offer.off, bench.press(), goods.has.has('engine')], ['Αγορά, 500 €', true, 'poor', false]);
  fares.money = 501;
  assert.deepEqual([bench.press(), goods.has.has('engine'), fares.money, notes], ['engine', true, 1, [{ part: 'engine', euros: 500 }]]);
  assert.deepEqual([bench.offer.does, bench.press(), fares.money], [undefined, null, 1]);
  assert.ok(bench.wares.every(([, , price]) => price <= PRICES.engine) && SAYS.engine.length);
});
test('a meter that shows too much is sold there too, and one reads what it risks before one pays', () => {
  const { bench, fares, notes } = open({ money: 31 }), goods = (bench.goods = new Bought());
  bench.open('works'), bench.pick('meter');
  assert.deepEqual([bench.offer.text, bench.offer.why], ['Αγορά, 30 €', 'Γράφει 25% παραπάνω. Αν το δουν σε μπλόκο, πρόστιμο ως 20 €.']);
  assert.deepEqual([bench.press(), goods.has.has('meter'), fares.money, notes], ['meter', true, 1, [{ part: 'meter', euros: PRICES.meter }]]);
  assert.deepEqual([bench.offer.text, bench.press(), goods.has.has('meter'), goods.seen.has('meter'), bench.offer.text], ['Βγάλτε το', 'out', true, false, 'Βάλτε το'], 'it comes out');
  bench.busy = () => true, assert.deepEqual([bench.offer.off, bench.press(), goods.seen.has('meter')], [true, 'busy', false]);
  bench.busy = () => false, assert.deepEqual([bench.press(), goods.seen.has('meter'), fares.money, notes.slice(1), bench.decor], ['back', true, 1, [{ out: 'meter' }, { back: 'meter' }], []], 'and goes back in, for nothing');
});
test('a horn is heard before it is paid for, and those that are theirs can be changed for nothing', () => {
  const { bench, spent } = open({ money: 30 }), goods = (bench.goods = new Bought()), heard = [];
  bench.sample = (id) => heard.push(id), bench.open('horn');
  assert.equal(bench.trial, '');
  bench.pick('truck'), assert.deepEqual([heard, goods.horn, bench.offer.text], [['truck'], '', 'Αγορά, 25 €']);
  bench.press(), assert.deepEqual([goods.horn, spent], ['truck', [[25, 'Κόρνα νταλίκας: −25 €']]]);
  bench.pick(''), assert.deepEqual([goods.horn, goods.has.has('truck')], ['', true]);
  bench.busy = () => true, bench.pick('truck'), assert.equal(goods.horn, '');
  bench.busy = () => false, bench.pick('melody'), bench.press(), assert.deepEqual([goods.horn, spent.length], ['', 1], 'five euros are left');
});
test('the cars that nobody can have are not in the garage, neither with the arrows nor on the stage', () => {
  for (const pass of [false, 9e9]) {
    const { bench } = open({ money: 9999, pass }), seen = new Set();
    for (const by of [1, -1]) for (let i = 0; i < CARS.length; i++) bench.step(by), seen.add(bench.shown), bench.beside.forEach((id) => seen.add(id));
    assert.deepEqual([...seen].sort(), ['e213', 'octavia', 'octavia2', 'prius3']);
  }
});
test('the one that comes with the pass is not for sale', () => {
  const is = open({ money: 9999 }), { bench, own } = is;
  bench.shown = 'e213';
  assert.deepEqual([bench.offer.does, bench.press()], ['pass', null]);
  is.pass = 9e9;
  assert.deepEqual([bench.driven, own.has('e213', true)], ['e213', true]);
});
test('with somebody in the back one only looks', () => {
  const { bench, own, spent } = open({ busy: true });
  own.buyFit('sign', 'blue');
  bench.step(1), assert.deepEqual([bench.offer.off, bench.press()], [true, 'busy']);
  bench.open('sign'), bench.pick('blue');
  assert.deepEqual([bench.look.on.sign, own.look('octavia2').on.sign, spent], ['blue', 'stock', []]);
});
test('whoever has the pass and never chose is in the cab that came with it, and sees how much worse the others drive', () => {
  const { bench } = open({ pass: 9e9 });
  assert.deepEqual([bench.driven, bench.shown, bench.offer], ['e213', 'e213', { why: 'Αυτό οδηγείτε.' }]);
  assert.deepEqual(bars('octavia2', 'e213').map((b) => Math.sign(b.by)), [-1, -1, -1, 0]);
  assert.equal(bars('prius3', 'e213')[3].by, 40);
});
test('whoever has left the Mercedes while the pass runs gets back into it with one press', () => {
  const is = open({ pass: 9e9 }), { bench, own } = is;
  bench.shown = 'octavia2', assert.equal(bench.press(), 'take');
  assert.deepEqual([bench.driven, bench.offer.does, bench.offer.text], ['octavia2', 'take', 'Πίσω στη Mercedes']);
  is.busy = true, assert.deepEqual([bench.offer.off, bench.press()], [true, 'busy']);
  is.busy = false, bench.press();
  assert.deepEqual([own.now(9e9), bench.shown, bench.offer], ['e213', 'e213', { why: 'Αυτό οδηγείτε.' }]);
  own.take('octavia2', 9e9), (is.pass = false), (bench.shown = 'octavia2'), assert.deepEqual(bench.offer, { why: 'Αυτό οδηγείτε.' });
});
test('a longer bar is always the better one, for petrol too', () => {
  const petrol = bars('prius3', 'octavia2')[3], thirsty = bars('octavia2', 'prius3')[3];
  assert.ok(petrol.share > petrol.mine && petrol.by === 40 && petrol.words === 'καίει 40% λιγότερο');
  assert.ok(thirsty.share < thirsty.mine && thirsty.words === 'καίει 67% περισσότερο');
  for (const a of CARS) for (const b of CARS) for (const { share, mine, by } of bars(a.id, b.id)) assert.ok(share > 0 && share <= 1 && Number.isFinite(by) && Math.sign(Math.round((share - mine) * 1e3)) * by >= 0);
});
test('a bar is longer by as much as the car is better, and no more', () => {
  for (const { id } of CARS) for (const { share, mine, by } of bars(id, 'octavia2')) assert.ok(Math.abs((share / mine - 1) * 100 - by) < 0.51, id);
});
test('Ρένα has something for each cab and never says a line twice in a row', () => {
  for (const { id } of CARS) assert.ok(SAYS[id]?.length > 1, id);
  for (const group in SAYS) for (const last of SAYS[group]) for (const luck of [0, 0.5, 1]) assert.notEqual(says(group, last, luck), last);
  const all = Object.values(SAYS).flat();
  assert.equal(new Set(all).size, all.length);
});

const settle = () => new Promise((ok) => setTimeout(ok, 0));
function page({ stage, finer, fares = { money: 500, spend(euros) { this.money -= euros; } } } = {}) {
  const root = new Fake('div'), e = new Fake('section'), parts = Object.fromEntries(['.view', '.board', '.money'].map((s) => [s, new Fake(s)]));
  e.querySelector = (s) => parts[s];
  const sheets = { root, show: (kind) => ((e.className = 'sheet ' + kind), e) }, p = new GaragePage(sheets, {}, { fares, pass: () => false, busy: () => false, note() {}, finer, stage });
  return { p, e, sheets, root, board: parts['.board'], find: (text) => parts['.board'].all.find((c) => c.tag === 'button' && c.text.startsWith(text)) };
}
test('one cannot choose among cars yet, and no button takes money without saying that it is not real', async () => {
  garage.reset();
  const { p, board, find } = page();
  await p.ready;
  assert.deepEqual([CHOICE, TABS[0][0], p.bench.tab, TABS.some(([id]) => id === 'car')], [false, 'works', 'works', false]);
  for (const [tab, what] of [['Συνεργείο', 'GPS'], ['Ζάντες', 'Χρυσές'], ['Κόρνα', 'Νταλίκας'], ['Ταμπλό', 'Λευκό']]) find(tab).onclick(), find(what).onclick(), assert.match(find('Αγορά').text, /^Αγορά, \d+ €\s?ψεύτικα λεφτά του παιχνιδιού$/);
  assert.ok(!/Skoda|Toyota|Mercedes/.test(board.text));
});
test('without a card for the picture the page is whole: every tab opens, and one can buy', async () => {
  for (const stage of [null, async () => { throw new Error('no WebGL'); }]) {
    garage.reset();
    const { p, e, board, find } = page({ stage });
    await p.ready;
    assert.ok(e.classList.contains('flat') && !e.classList.contains('lit'));
    assert.equal(find('Στολίδια'), undefined, 'they have none');
    for (const [id, name] of TABS.filter(([id]) => id !== 'decor')) find(name).onclick(), assert.equal(p.bench.tab, id);
    assert.equal(find('Τζάμια'), undefined, 'not yet');
    find('Ταμπλό').onclick(), find('Σαν ξύλο').onclick();
    assert.match(board.text, /Αγορά, 35 €/);
    find('Αγορά').onclick();
    assert.deepEqual([garage.look('octavia2').on.dash, p.money.textContent, find('Σαν ξύλο').at['aria-pressed']], ['wood', '465,00 €', 'true']);
    assert.equal(p.button.hidden, true);
  }
});
test('the stage shows what is tried on, and is taken down with the page, even if that has gone before it came', async () => {
  garage.reset();
  const seen = [], stage = { show: async (look, kind) => void seen.push([look.car, look.on.wheels, kind]), drop: () => seen.push('drop'), push: (by) => seen.push(by) };
  const { p, e, sheets, root, find } = page({ stage: async () => stage });
  await p.ready;
  assert.ok(stage.on && e.classList.contains('lit') && root.classList.contains('garaged'));
  find('Ζάντες').onclick(), find('Χρυσές').onclick(), assert.deepEqual(seen.at(-1), ['octavia2', 'gold', 'wheels']);
  sheets.gone();
  assert.deepEqual([seen.at(-1), p.stage, root.className, garage.look('octavia2').on.wheels], ['drop', null, '', 'stock']);
  let bring;
  const late = page({ stage: () => new Promise((ok) => (bring = ok)) }), one = { show: async () => assert.fail('nobody looks'), drop: () => seen.push('late') };
  late.sheets.gone(), bring(one), await late.p.ready;
  assert.equal(seen.at(-1), 'late');
});
test('seats and dashboard are looked at from the driver\'s seat, with what is tried on, also where there is no stage', async () => {
  for (const bring of [null, async () => ({ show: async () => {}, drop() {}, push() {} })]) {
    garage.reset();
    const { p, e, sheets, find } = page({ stage: bring });
    await p.ready;
    find('Καθίσματα').onclick(), find('Κόκκινα').onclick();
    assert.deepEqual([p.within.look.car, p.within.look.on.seats, garage.look('octavia2').on.seats], ['octavia2', 'red', 'stock']);
    assert.ok(e.classList.contains('lit') && !e.classList.contains('flat') && !p.stage?.on);
    for (let k = 0; k < 90; k++) p.within.turn(1 / 30);
    assert.ok(p.within.yaw < -0.4 && p.within.pitch < -0.4, 'down to the seat beside them');
    const { yaw } = p.within;
    find('Ταμπλό').onclick(), assert.equal(p.within.yaw, yaw, 'the head turns, it does not jump');
    find('Ζάντες').onclick(), assert.deepEqual([p.within, !!p.stage?.on, e.classList.contains('flat')], [null, !!bring, !bring]);
    find('Ταμπλό').onclick(), sheets.gone(), assert.equal(p.within, null);
  }
});
test('the arrows turn the pages and not the wheel, and the pass has a way to its own page only where it is sold', async () => {
  garage.reset();
  const went = [], { p, e, find } = page({ finer: { name: 'Ταρίφας Excellence', open: () => went.push('pass') } }), press = (key, target = e) => { const k = { key, target, stopPropagation: () => went.push(key), preventDefault() {} }; p.key(k); };
  p.goes('car'), press('ArrowLeft'), assert.equal(p.bench.shown, 'e213');
  p.bench.shown = 'e213', p.tell(), assert.match(p.why.textContent, /Excellence/), find('Δείτε το').onclick();
  assert.deepEqual(went, ['ArrowLeft', 'pass']);
  p.goes('works'), press('ArrowRight', p.tabs.children[0]), assert.equal(p.bench.tab, 'panel'), p.goes('works');
  press('ArrowRight'), assert.equal(p.bench.trial, 'brakes');
  const none = page().p;
  none.goes('car'), none.bench.shown = 'e213', none.tell(), assert.equal(none.button.hidden, true);
  await settle();
});
test('what is from the street comes out and goes back in for nothing, stays theirs, and not with somebody in the back', async () => {
  garage.reset(), bought.clear();
  const { bench, fares, notes } = open({ money: 7 }), goods = (bench.goods = new Bought());
  for (const id of ['brakes', 'leopard', 'dog', 'lights']) goods.add(id);
  bench.open('decor');
  assert.deepEqual([bench.inside, bench.decor.map(([id, , on]) => [id, on])], [true, [['dog', true], ['leopard', true], ['lights', true]]]);
  goods.dim = true;
  assert.deepEqual([bench.stows('leopard'), bench.stows('lights'), goods.seen.has('leopard'), goods.has.has('leopard'), goods.seen.has('dog'), goods.seen.has('brakes')], ['out', 'out', false, true, true, true]);
  assert.deepEqual([bench.stows('lights'), goods.seen.has('lights'), goods.dim], ['back', true, false], 'and they shine');
  bench.busy = () => true, assert.deepEqual([bench.stows('dog'), goods.seen.has('dog')], ['busy', true]);
  assert.deepEqual([fares.money, bench.offer.does, notes], [7, undefined, [{ out: 'leopard' }, { out: 'lights' }, { back: 'lights' }]]);
  bought.add('dog');
  const { p, find } = page();
  await p.ready;
  find('Στολίδια').onclick(), assert.match(find('Σκυλάκι').text, /Στο ταξί/);
  find('Σκυλάκι').onclick(), assert.match(find('Σκυλάκι').text, /Στο συρτάρι/), assert.equal(p.button.hidden, true);
  bought.clear(), await settle();
});
test('the panel beater puts right one side or all of them, takes no more than there is, and has nothing to do on a whole cab', () => {
  const { bench, own, fares, notes, spent } = open({ money: 6 });
  bench.open('panel');
  assert.deepEqual([bench.panels, bench.offer.does, bench.press()], [[], undefined, null]);
  own.dent('octavia2', 'front', 2), own.dent('octavia2', 'left', 1), own.dent('octavia2', 'right', 2);
  bench.open('panel');
  assert.deepEqual(bench.panels.map(([id, , , price]) => [id, price]), [['all', 9], ['front', 4], ['left', 1], ['right', 4]]);
  assert.deepEqual([bench.trial, bench.offer.short, bench.press(), fares.money, bench.look.dents], ['all', 3, 'poor', 6, own.look('octavia2').dents]);
  bench.step(1), assert.equal(bench.trial, 'front');
  assert.deepEqual([bench.press(), fares.money, bench.trial, own.dents('octavia2')], ['mended', 2, 'all', [0, 0, 1, 2]]);
  bench.pick('left'), bench.press();
  assert.deepEqual([bench.panels.map(([id]) => id), bench.trial, fares.money], [['right'], 'right', 1]);
  fares.money = 50, bench.press();
  assert.deepEqual([own.look('octavia2').dents, bench.panels, bench.offer.does], [undefined, [], undefined]);
  assert.deepEqual([notes.map((n) => [n.panel, n.euros]), spent.length], [[['front', 4], ['left', 1], ['right', 4]], 3]);
});
test('with somebody in the back nothing is hammered', () => {
  const { bench, own, fares } = open({ busy: true });
  own.dent('octavia2', 'back', 2), bench.open('panel');
  assert.deepEqual([bench.offer.off, bench.press(), fares.money, own.dents('octavia2')], [true, 'busy', 1000, [0, 2, 0, 0]]);
});
