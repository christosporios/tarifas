// Petrol: that a tank lasts as long and costs as much as it should, that the price swings as it should, and that nobody gets anything for nothing.
import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';

const kept = {};
globalThis.localStorage ??= { getItem: (k) => kept[k] ?? null, setItem: (k, v) => void (kept[k] = v), removeItem: (k) => void delete kept[k] };
const { AVERAGE, batch, blend, CAN, FINER, fill, first, full, HIGHEST, LASTS, LOW, LOWEST, metres, Petrol, price, REFUSED, rescue, side, TANK, worded } = await import('./petrol.js'), { Bought, bought } = await import('./bought.js'), { FUEL } = await import('../cities/athens/fuel-map.js');

const START = Date.UTC(2026, 11, 27), HOUR = 3600e3, EARNS = 28.25, DRIVES = 25.7; // euros and kilometres in an hour of play (get_economy and the shifts, 27 Dec 2026)
const euros = (v) => Math.round(v * 100) / 100;
/** A cab with so much in its tank, and what is kept of it. */
function cab(fuel = 1, { finer = 0, money = 100, ...more } = {}) {
  Object.assign(bought, { fuel, finer, mix: more.mix ?? 1 });
  const toasts = [], notes = [], paid = [], fares = { money, hush: -5, talk: {}, state: 'free', spend: (v) => (paid.push(v), (fares.money = euros(fares.money - v))), ...more };
  const g = { car: { x: FUEL[0][0] + 300, z: FUEL[0][1], h: 0, v: 0 }, clock: { now: START }, hud: { toast: (t) => toasts.push(t) }, fares, nav: { called: () => 'Λιοσίων' }, record: { note: (...n) => notes.push(n) } };
  const p = new Petrol(g, FUEL, 'athens');
  return { p, g, toasts, notes, paid, fares, drive: (km) => { for (let m = 0; m < km * 1000; m += 10) p.update(0.7, 10, true); } };
}
beforeEach(() => bought.clear());

test('a tank costs about as much as the average driver earns in an hour, and lasts more than four: 30 % less is burnt than for three', () => {
  assert.ok(Math.abs(LASTS / DRIVES - 3 / 0.7) < 0.2, `${LASTS / DRIVES} hours`);
  assert.ok(Math.abs((TANK * AVERAGE) / EARNS - 1) < 0.1, `${TANK * AVERAGE} euros`);
  const { p, drive } = cab();
  drive(LASTS - 0.5), assert.ok(!p.dry && p.low), drive(1), assert.ok(p.dry);
  p.update(1, 0, true), assert.equal(p.g.car.dry, true);
});
test('whoever stands still, or has not begun, burns nothing', () => {
  const { p } = cab(0.5);
  for (let k = 0; k < 1000; k++) p.update(1, 0, true), p.update(1, 20, false);
  assert.equal(bought.fuel, 0.5);
});
test('the price swings between 1.40 and 2.30 round what petrol costs today, and is the same for everybody in a city', () => {
  for (const city of ['athens', 'thessaloniki']) {
    const all = Array.from({ length: 6 * 24 * 200 }, (_, k) => price(START + k * 600e3, city)), mean = all.reduce((a, b) => a + b) / all.length, sorted = [...all].sort((a, b) => a - b), at = (q) => sorted[Math.floor(q * (all.length - 1))];
    assert.ok(Math.abs(mean - AVERAGE) < 0.04, `${city}: ${mean}`);
    assert.ok(at(0) >= LOWEST && at(1) <= HIGHEST && at(0.05) < 1.56 && at(0.95) > 2.13, `${city}: ${[0, 0.05, 0.95, 1].map(at)}`);
    // it moves while somebody plays: within two hours it is another one
    let moves = 0;
    for (let k = 12; k < all.length; k += 12) { const now = all.slice(k - 12, k + 1); moves += Math.max(...now) - Math.min(...now); }
    assert.ok(moves / (all.length / 12) > 0.2, `${moves / (all.length / 12)}`);
    assert.equal(price(START + 1, city), price(START + 599e3, city));
  }
  assert.notEqual(price(START, 'athens'), price(START, 'thessaloniki'));
  for (let k = 0; k < 50; k++) { const a = price(START + k * HOUR, 'athens'), b = price(START + k * HOUR, 'athens', true); assert.ok(Math.abs(b / a - FINER) < 0.006 && /9$/.test(a.toFixed(3)) && /9$/.test(b.toFixed(3)), `${a} ${b}`); }
});
test('they fill it up, or put in as much as there is money for', () => {
  assert.deepEqual(fill(0.4, 100, 2), { part: 0.6, euros: 18, short: false });
  const { part, euros, short } = fill(0.4, 9, 2);
  assert.ok(short && euros === 9 && Math.abs(part - 0.3) < 1e-9);
  assert.ok(full(0.96) && !full(0.93));
});
test('on the road it costs double, whoever has less gives all of it, and nobody is left standing', () => {
  assert.deepEqual(rescue(100, 2), { part: 1, euros: 60, short: false });
  assert.deepEqual(rescue(45, 2), { part: 0.75, euros: 45, short: true });
  assert.deepEqual(rescue(3, 2), { part: CAN, euros: 3, short: true });
  assert.deepEqual(rescue(0, 2), { part: CAN, euros: 0, short: true });
});
test('the finer one lasts for exactly as many litres as were paid for, also in a tank that was nearly full', () => {
  const { p, g, drive, paid } = cab(1 - 1 / TANK), one = fill(bought.fuel, 100, p.price(true));
  assert.equal(one.euros, euros(p.price(true)), 'one litre');
  p.take(one, true, 'filled');
  assert.ok(Math.abs(bought.finer - 1 / TANK) < 1e-9 && bought.fuel === 1 && paid.length === 1);
  drive(LASTS / TANK - 0.1), assert.equal(g.car.finer, true);
  drive(0.2), assert.equal(g.car.finer, false);
  assert.ok(Math.abs(bought.fuel - (1 - 1 / TANK)) < 0.002, 'and it was that litre that was burnt');
  p.take(fill(1, 100, 2), true, 'filled'), assert.equal(bought.finer, 0, 'nothing into a full one');
});
test('a driver hears twice that it runs low, once each, and where to go', () => {
  const { toasts, notes, drive } = cab(LOW + 0.01);
  drive(0.5), assert.equal(toasts.length, 0);
  drive(5), assert.equal(toasts.length, 1);
  assert.match(toasts[0], /^Άναψε το λαμπάκι της βενζίνης\. Βενζινάδικο: Λιοσίων, 400 μ\. πίσω\. Σταματήστε δίπλα στις αντλίες και έρχεται ο βενζινάς\.$/);
  drive(LASTS * LOW - 5.5), assert.equal(toasts.length, 2), assert.match(toasts[1], /^Τελειώνει.*400 μ\. πίσω.*στις αντλίες.*τα διπλά\.$/);
  assert.deepEqual(notes.map(([what, { low }]) => [what, low]), [['petrol', 1], ['petrol', 2]]);
  assert.deepEqual([metres(20), metres(640), metres(1240)], ['100 μ.', '600 μ.', '1,2 χλμ.']);
});
test('with the lamp on they hear once more how it goes when they come to a station, and only once until they have filled up', () => {
  const { g, p, toasts } = cab(LOW - 0.01), come = (d) => ((g.car.x = FUEL[0][0] + d), p.update(1, 0, true));
  come(300), assert.equal(toasts.length, 0, 'it was on already when the page came');
  come(70), come(80), assert.equal(toasts.length, 1), assert.match(toasts[0], /^Εδώ έχει βενζίνη\. Σταματήστε δίπλα στις αντλίες/);
  bought.fuel = 0.9, come(70), assert.equal(toasts.length, 1);
  bought.fuel = LOW - 0.01, come(300), come(70), come(75), assert.equal(toasts.length, 3), assert.match(toasts[1], /Βενζινάδικο/), assert.match(toasts[2], /^Εδώ/);
});
test('it says on which side the station is, and that the GPS shows it to whoever has one', () => {
  const at = (h) => side({ x: 0, z: 0, h }, { x: 100, z: 5 });
  assert.deepEqual([at(0), at(-Math.PI / 2), at(Math.PI), at(Math.PI / 2)], ['μπροστά', 'δεξιά', 'πίσω', 'αριστερά']);
  const { toasts, drive } = cab(LOW + 0.01);
  bought.has.add('gps'), drive(5.5), assert.match(toasts[0], /πίσω, το δείχνει και το GPS\. Σταματήστε/);
  bought.off = true, assert.equal(bought.guided, false);
});
test('what is in the tank stays there from one shift to the next, and is full for whoever drove before there was any', () => {
  const { drive } = cab(0.7, { finer: 0.2 });
  drive(LASTS / 10);
  const next = new Bought();
  assert.ok(Math.abs(next.fuel - 0.6) < 0.03 && Math.abs(next.finer - 0.1) < 0.03, `${next.fuel}, ${next.finer}`);
  localStorage.setItem('tarifas-bought', JSON.stringify({ has: ['gps'] }));
  const old = new Bought();
  assert.deepEqual([old.fuel, old.finer, old.has.has('gps')], [1, 0, true]);
  for (const fuel of [-1, 7, 'x', null]) localStorage.setItem('tarifas-bought', JSON.stringify({ has: [], fuel, finer: 3 })), assert.deepEqual([new Bought().fuel, new Bought().finer], [1, 0], String(fuel));
});
test('at the window they can say it as well', () => {
  for (const s of ['ναι', 'Γέμισέ το', 'απλή', 'την απλή παρακαλώ', '95', 'φουλ']) assert.equal(worded(s), true, s);
  for (const s of ['premium', 'Την πρέμιουμ', 'εκατό οκτάνια', 'βάλε την ακριβή']) assert.equal(worded(s), false, s);
  for (const s of ['όχι', 'όχι ευχαριστώ', 'δεν θέλω premium']) assert.equal(worded(s), REFUSED, s);
  assert.equal(worded('όχι premium, απλή'), true);
  assert.equal(worded('τι καιρό θα κάνει αύριο στην Αθήνα'), undefined);
});
test('the first tank is full, or half full for whoever has driven for more than two hours, and that only once', () => {
  const tank = (secs, had = {}) => { const b = Object.assign(new Bought(), { begun: false, fuel: 1, finer: 0 }, had); return first(b, secs), b.fuel; };
  assert.deepEqual([tank(), tank(7000), tank(7300), tank(9e4)], [1, 1, 0.5, 0.5]);
  assert.equal(tank(9e4, { begun: true, fuel: 0.9 }), 0.9, 'they had it already');
  // whoever began with a full one before this was there: as if it had been half, and nobody loses what they paid for or is left on the road
  assert.deepEqual([tank(9e4, { fuel: 0.9 }), tank(9e4, { fuel: 0.6 }), tank(9e4, { fuel: 0.1 }), tank(9e4, { fuel: 1, finer: 0.7 })].map(euros), [0.4, 0.25, 0.1, 0.7]);
  const g = cab().g;
  Object.assign(bought, { fuel: 1, begun: false });
  const p = new Petrol(g, FUEL, 'athens', 9000);
  assert.deepEqual([bought.fuel, p.shown, p.low], [0.5, 0.5, false]);
  for (let m = 0; m < 3000; m += 10) p.update(0.7, 10, true);
  const again = new Bought(), had = again.fuel;
  first(again, 9e4), assert.ok(again.begun && had > 0.4 && again.fuel === had, 'the next page takes nothing');
  bought.clear(), first(bought, 9e4), assert.equal(bought.fuel, 1, 'a new game is a new driver');
});
test('one delivery in ten is watered down and one in five is good, the same for everybody, and another one before long', () => {
  for (const city of ['athens', 'thessaloniki', 'patra']) {
    const all = Array.from({ length: 40 }, (_, n) => Array.from({ length: 500 }, (_, k) => batch(START + k * 1800e3, city, n))), flat = all.flat(), part = (f) => flat.filter(f).length / flat.length;
    assert.ok(Math.abs(part((q) => q < 1) - 0.1) < 0.02 && Math.abs(part((q) => q > 1) - 0.2) < 0.02, `${city}: ${part((q) => q < 1)}, ${part((q) => q > 1)}`);
    assert.deepEqual([...new Set(flat)].sort(), [0.7, 0.75, 0.8, 0.85, 1, 1.1]);
    for (const one of all) assert.ok(one.some((q) => q < 1) && one.some((q) => q > 1), 'no station is always the good one');
    assert.ok(new Set(all.map((one) => one.slice(0, 20).join())).size > 35, 'each has its own');
  }
  assert.equal(batch(START, 'athens', 3), batch(START, 'athens', 3));
});
test('with a bad batch one gets as much less far as they are told, and with a good one further', () => {
  for (const [is, far] of [[0.7, 0.7], [1.1, 1.1]]) {
    const { p, drive } = cab(0);
    p.take({ part: 1, euros: 28 }, false, 'filled', is);
    drive(LASTS * far - 0.5), assert.ok(!p.dry, `${is}`), drive(1), assert.ok(p.dry, `${is}`);
  }
  assert.ok(Math.abs(blend(0.5, 1, 0.5, 0.8) - 0.9) < 1e-9 && blend(0, 0.7, 1, 1) === 1 && blend(0, 1, 0, 1) === 1, 'it mixes with what was there');
});
test('the driver notices it on the way, once, and not while somebody talks', () => {
  const bad = cab(0.5), good = cab(0.5), usual = cab(0.5);
  Object.assign(bought, { fuel: 0.5, mix: 1 }), bad.p.take({ part: 0.5, euros: 14 }, false, 'filled', 0.8);
  assert.deepEqual([bad.notes[0][1].batch, bad.toasts.length], [80, 0]);
  bad.fares.talk.busy = true, bad.drive(1), assert.equal(bad.toasts.length, 0);
  bad.fares.talk.busy = false, bad.drive(3), assert.equal(bad.toasts.length, 1), assert.match(bad.toasts[0], /νοθευμένη παρτίδα.* 10% λιγότερα/);
  assert.ok(Math.abs(new Bought().mix - 0.9) < 1e-3, 'it is still in there on the next page');
  const next = new Petrol(bad.g, FUEL, 'athens');
  for (let m = 0; m < 2000; m += 10) next.update(0.7, 10, true);
  assert.equal(bad.toasts.length, 2), assert.match(bad.toasts[1], /^Έχετε ακόμα νοθευμένη/);
  Object.assign(bought, { fuel: 0.5, mix: 1 }), good.p.take({ part: 0.5, euros: 14 }, false, 'filled', 1.1), good.drive(1), assert.match(good.toasts[0], /καλή παρτίδα/);
  Object.assign(bought, { fuel: 0.5, mix: 1 }), usual.p.take({ part: 0.5, euros: 14 }, false, 'filled'), usual.drive(3), assert.deepEqual([usual.toasts, 'batch' in usual.notes[0][1]], [[], false]);
});
test('whoever fills up hears a hint of it, and an odd number in the browser is no mix', () => {
  const { p } = cab(0.5);
  assert.deepEqual([p.word({}, false, 0.8), p.word({}, false, 1.1), p.word({}, true, 0.8), p.word({ short: true }, false, 0.8)], ['cut', 'good', 'finer', 'short']);
  for (const mix of [0, 9, 'x', null]) localStorage.setItem('tarifas-bought', JSON.stringify({ has: [], mix })), assert.equal(new Bought().mix, 1, String(mix));
});
