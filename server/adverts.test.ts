import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Adverts, type Airing, type Spot, type ToRadio } from './adverts';

const MIN = 60_000;
/** An hour of radio in no time. told: who heard of which advert, and how long before its first word. */
function set(...spots: Partial<Spot>[]) {
  let t = 1_000_000_000_000;
  const told: [string, string, number][] = [], out: Airing[] = [], said: [string, ToRadio][] = [], heard: [number, string][] = [], opened: [number, string][] = [];
  const a = new Adverts({ now: () => t, tell: (id, m: ToRadio) => (told.push([id, m.hash, m.in]), said.push([id, m])), aired: (x) => out.push(x), heard: (at, id) => heard.push([at, id]), opened: (at, id) => opened.push([at, id]) });
  const all = spots.map((s, i): Spot => ({ id: 'abcde'[i], name: 'Για μένα', link: '', hash: '#' + 'abcde'[i], secs: 10, gain: 1, on: true, last: 0, ...s }));
  a.plan(all, 0, 15);
  const pass = (ms: number) => { for (const end = t + ms; t < end; t += 1000) a.tick(); };
  return { a, all, told, said, out, heard, opened, pass, now: () => t };
}
const minutes = (out: Airing[], from: number) => out.map((o) => [o.id, Math.round((o.at - from) / MIN)]);

test('nobody turns the radio on and gets an advert, and after that there is a break by the clock', () => {
  const { a, out, told, pass, now } = set({}), from = now();
  pass(10 * MIN);
  assert.equal(out.length, 0); // nobody would have heard it
  a.dial('nikos', true);
  pass(19_000);
  assert.equal(out.length, 0);
  pass(3000);
  assert.deepEqual([out.length, out[0].radios, out[0].byHand, told], [1, 1, false, [['nikos', '#a', 6000]]]);
  pass(50 * MIN);
  assert.deepEqual(minutes(out, from), [['a', 10], ['a', 26], ['a', 41], ['a', 56]]); // fifteen minutes of music between them
});
test('a break has every advert that is on, once, one after the other and the same for everybody, each time in another order', () => {
  const { a, out, said, pass } = set({}, { secs: 7.3 }, { on: false }, {}, { secs: 20 }), orders = new Set<string>();
  a.dial('nikos', true), a.dial('eleni', true);
  for (let n = 0; n < 40; n++) {
    out.length = said.length = 0;
    while (!out.length) pass(1000);
    pass(MIN);
    assert.deepEqual(out.map((o) => o.id).sort(), ['a', 'b', 'd', 'e']);
    for (let i = 1; i < 4; i++) assert.ok(Math.abs(out[i].at - out[i - 1].at - a.spots.find((s) => s.id === out[i - 1].id)!.secs * 1000 - 500) <= 1);
    assert.deepEqual(said.map(([id]) => id), ['nikos', 'eleni']);
    for (const [, m] of said) assert.deepEqual([m, ...m.then!].map((p) => p.at), out.map((o) => o.at));
    orders.add(out.map((o) => o.id).join(''));
  }
  assert.ok(orders.size > 10, `${orders.size} of 24 orders`);
});
test('of a package one plays in each break, the one that has waited the longest, beside those that are in none', () => {
  const { a, out, pass } = set({}, { pack: 'p' }, { pack: 'p' }, { pack: 'p', on: false }, { pack: 'q' }), breaks: string[] = [];
  a.dial('nikos', true);
  for (let n = 0; n < 4; n++) {
    out.length = 0;
    while (!out.length) pass(1000);
    pass(MIN), breaks.push(out.map((o) => o.id).sort().join(''));
  }
  assert.deepEqual(breaks, ['abe', 'ace', 'abe', 'ace']);
});
test('an admin plays one alone at once, also one that is switched off, and the next break keeps its distance', () => {
  const { a, out, pass, now, told } = set({}, { on: false });
  assert.deepEqual(a.play('a'), { radios: 0, secs: 0 }); // nobody is listening: it does not go out
  assert.equal(out.length, 0);
  assert.equal(a.play('x'), null);
  a.plan(a.spots, now() - 14 * MIN, 15);
  a.dial('nikos', true), a.dial('eleni', true);
  assert.deepEqual(a.play('b'), { radios: 2, secs: 6 });
  assert.deepEqual([out[0].id, out[0].byHand, out[0].radios, told.length], ['b', true, 2, 2]);
  // while that one is on: as soon as it is over
  assert.equal(a.play('a')!.secs, 6 + 10 + 2 + 6);
  pass(20_000);
  assert.deepEqual([out.length, out[1]?.id, out[1]?.byHand], [2, 'a', true]);
  assert.ok(out[1].at - out[0].at >= 12_000);
  pass(19 * MIN);
  assert.deepEqual([out.length, out[2].byHand], [4, false]);
  assert.ok(Math.abs(out[2].at - out[1].at - 10_000 - 3 * MIN) < 2000); // it was due after one minute, and waits for three
  assert.ok(Math.abs(out[3].at - out[2].at - 10_000 - 15 * MIN) < 2000);
});
test('by hand in the middle of a break: when it is over', () => {
  const { a, out, pass } = set({}, {});
  a.dial('nikos', true), pass(25_000);
  assert.equal(out.length, 2);
  assert.ok(a.play('a')!.secs > 20);
  pass(10_000), assert.equal(out.length, 2);
  pass(20_000), assert.deepEqual([out.length, out[2]?.byHand], [3, true]);
  assert.ok(out[2].at > out[1].at + 12_000);
});
test('its name goes out only together with a link', () => {
  const said: ToRadio[] = [], spot: Spot = { id: 'a', name: 'Althyna', link: 'https://althyna.com', hash: '#a', secs: 10, gain: 1, on: true, last: 0 };
  for (const link of [spot.link, '']) {
    const a = new Adverts({ now: () => 1_000_000, tell: (_, m) => said.push(m), aired() {}, heard() {}, opened() {} });
    a.plan([{ ...spot, link }], 0, 15), a.dial('nikos', true), a.play('a');
  }
  const { name, link, ...rest } = said[0];
  assert.deepEqual([name, link], ['Althyna', 'https://althyna.com']);
  assert.deepEqual(said[1], rest);
});
test('who turns the radio on in the middle hears the rest, once', () => {
  const { a, told, pass } = set({});
  a.dial('nikos', true), a.play('a');
  pass(9000);
  a.dial('eleni', true), a.dial('eleni', true);
  assert.deepEqual(told.slice(1), [['eleni', '#a', -3000]]);
  pass(8000);
  a.dial('petros', true);
  assert.equal(told.length, 2);
});
test('only who had the radio on, at the end of the last one, has heard it', () => {
  const { a, heard, out, pass } = set({});
  a.dial('nikos', true), a.play('a');
  const { at } = out[0];
  pass(12_000);
  a.heard('nikos', at);
  assert.deepEqual(heard, []); // it is not over yet
  pass(5000);
  a.heard('nikos', at), a.heard('eleni', at), a.heard('nikos', at + 1);
  assert.deepEqual(heard, [[at, 'nikos']]);
  pass(2 * MIN);
  a.heard('nikos', at);
  assert.equal(heard.length, 1);
});
test('its link is opened while it plays or shortly after, by somebody whose radio is on', () => {
  const { a, opened, out, pass } = set({ link: 'https://althyna.com' }, {});
  a.dial('nikos', true), a.play('a');
  const { at } = out[0];
  a.opened('nikos', at);
  assert.deepEqual(opened, []); // nobody can have seen it yet
  pass(8000);
  a.opened('nikos', at), a.opened('nikos', at), a.opened('eleni', at), a.opened('nikos', at + 1);
  assert.deepEqual(opened, [[at, 'nikos'], [at, 'nikos']]);
  pass(2 * MIN);
  a.opened('nikos', at);
  a.play('b'), pass(8000), a.opened('nikos', out[1].at); // that one has no link
  assert.equal(opened.length, 2);
});
test('a new city server goes on where the one before stopped, and what the database does not know yet is not forgotten', () => {
  const { a, all, out, pass, now } = set({});
  a.dial('nikos', true), a.play('a');
  a.plan(all, 0, 15); // the database is slower than we are
  assert.equal(a.air?.last, out[0].at);
  const next = set({ last: out[0].at });
  next.a.plan(next.a.spots, out[0].at + 10_000, 15);
  next.a.dial('nikos', true);
  assert.deepEqual(next.told, [['nikos', '#a', 6000]]); // the one that is on: the page knows it by its first word
  next.pass(14 * MIN);
  assert.equal(next.out.length, 0);
  next.pass(2 * MIN);
  assert.equal(next.out.length, 1);
  assert.ok(now() > 0 && pass);
});
test('who turns the radio on in the middle of a break hears the rest of it, in the same order, also from a new city server', () => {
  const { a, all, out, said, pass, now } = set({}, {}, {});
  a.dial('nikos', true), pass(21_000);
  assert.equal(out.length, 3);
  pass(18_000); // the second one is on
  a.dial('petros', true);
  const rest = said.at(-1)![1];
  assert.deepEqual([rest.at, ...rest.then!.map((p) => p.at)], out.slice(1).map((o) => o.at));
  assert.ok(rest.in < 0 && rest.then![0].in > 0);
  const next = new Adverts({ now, tell: (_, m) => said.push(['new', m]), aired() {}, heard() {}, opened() {} });
  next.plan(all.map((s) => ({ ...s, last: out.find((o) => o.id === s.id)!.at })), 0, 15), next.dial('nikos', true);
  assert.deepEqual(said.at(-1), ['new', rest]);
});
test('when the next break is', () => {
  const { a, now } = set({}, { on: false }), at = (broke: number, every: number) => (a.plan(a.spots, broke, every), a.next!.at - now());
  assert.equal(at(now() - 5 * MIN, 15), 10 * MIN - 6000); // when the pages are told, not its first word
  assert.equal(at(now() - 5 * MIN, 3), 0);
  assert.equal(set({ on: false }).a.next, null);
});
