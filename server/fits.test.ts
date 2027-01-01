// What the cabs of others look like: who hears of it, how often, and what nobody gets to see.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CARS, heard } from '../src/game/cars.js';
import { Others } from '../src/actors/others.js';
import { City, T, type Fit, type ToPlayer } from './city';

const json = <X>(x: X): X => JSON.parse(JSON.stringify(x));
function open() {
  let t = 1e6, got: Record<string, ToPlayer[]> = {};
  const make = () => new City({ now: () => t, send: (id, m) => void (got[id] ??= []).push(m), close() {}, chance: () => 0, seal: () => '', open: () => null }, { licences: 9, radio: 0, moderate: false, quiet: {} });
  const c = {
    now: make(),
    wait(secs: number) { for (let i = 0; i < secs; i++) (t += 1000), c.now.tick(); },
    /** Everything they were told of others since the last time we asked. */
    told(id: string) { const all = (got[id] || []).filter((m) => m.t === 'fits'); got[id] = []; return all as Extract<ToPlayer, { t: 'fits' }>[]; },
    join: (id: string, garage = true, fine = 0) => c.now.join(id, undefined, fine ? { until: t + 9e6, which: id, fine: t + fine, at: t } : null, true, false, true, false, garage),
    /** One whose page also knows of dents. */
    dented(id: string) { c.now.join(id, undefined, null, true, false, true, false, true, false, true), c.now.take(id); return c.now.people.get(id)!.licence; },
    drive(id: string, garage = true, fine = 0) { c.join(id, garage, fine), c.now.take(id); return c.now.people.get(id)!.licence; },
    move() { const was = json(c.now.save()); (c.now = make()), c.now.load(was), (got = {}); },
  };
  c.wait(T.grace / 1000);
  return c;
}
const PRIUS = [1, 0, 0, 0, 0, 0], GOLD = [1, 5, 0, 0, 0, 0], GIVEN = [5, 0, 0, 0, 0, 0];
const of = (all: { of: Fit[] }[]) => all.flatMap((m) => m.of);

test('everybody hears of a change once, newcomers of all, and an old page of nothing', () => {
  const c = open(), a = c.drive('a');
  c.drive('b'), c.drive('old', false), c.wait(1);
  assert.deepEqual(c.told('b'), [{ t: 'fits', of: [], all: true }]);
  c.now.fit('a', PRIUS), c.wait(30);
  assert.deepEqual(c.told('b'), [{ t: 'fits', of: [[a, ...PRIUS]] }]);
  c.now.fit('a', PRIUS), c.wait(5), assert.deepEqual(c.told('b'), []);
  c.drive('d'), c.wait(2);
  assert.deepEqual([c.told('d'), c.told('b'), c.told('old')], [[{ t: 'fits', of: [[a, ...PRIUS]], all: true }], [], []]);
  c.join('b'), c.wait(1); // the page was loaded again
  assert.deepEqual(c.told('b'), [{ t: 'fits', of: [[a, ...PRIUS]], all: true }]);
  c.now.leave('a'), c.wait(1);
  assert.deepEqual(of(c.told('b')), [[a]], 'whoever gets that number next starts from nothing');
});
test('nothing that nobody could have goes out, nor from somebody who does not drive', () => {
  const c = open();
  c.drive('a'), c.drive('b'), c.wait(1), c.told('b');
  for (const bad of [undefined, 'x', {}, [], [99, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 9], [...PRIUS, 1], [1.5, 0, 0, 0, 0, 0]]) c.now.fit('a', bad);
  c.now.fit('nobody', PRIUS), c.wait(2);
  assert.deepEqual(c.told('b'), []);
});
test('a car that nobody can have is seen under nobody, with the pass or without', () => {
  const c = open(), a = c.drive('a'), rich = c.drive('rich', true, 60_000);
  c.drive('b'), c.wait(1), c.told('b');
  for (const { id } of CARS.filter((car) => car.looks)) for (const who of ['a', 'rich']) c.now.fit(who, [CARS.findIndex((car) => car.id === id), 0, 0, 0, 0, 0]), c.wait(T.fits / 1000 + 1);
  assert.deepEqual(of(c.told('b')), []);
  c.now.fit('a', PRIUS), c.wait(T.fits / 1000 + 1), assert.deepEqual(of(c.told('b')), [[a, ...PRIUS]]);
  assert.ok(rich);
});
test('the Mercedes of the pass is there only for as long as it runs', () => {
  const c = open(), a = c.drive('a'), rich = c.drive('rich', true, 60_000);
  c.drive('b'), c.wait(1), c.told('b');
  c.now.fit('a', GIVEN), c.now.fit('rich', GIVEN), c.wait(2);
  assert.deepEqual(of(c.told('b')), [[rich, ...GIVEN]]);
  c.wait(60), assert.deepEqual(of(c.told('b')), [[rich]]);
  c.now.fit('rich', PRIUS), c.wait(T.fits / 1000), assert.deepEqual(of(c.told('b')), [[rich, ...PRIUS]]);
  assert.ok(a);
});
test('a page that changes it all the time is not heard all the time, and the last word counts', () => {
  const c = open(), a = c.drive('a');
  c.drive('b'), c.wait(1), c.told('b');
  for (let i = 0; i < 60; i++) c.now.fit('a', i % 2 ? PRIUS : GOLD), c.wait(1);
  c.now.fit('a', GOLD), c.wait(T.fits / 1000 + 1);
  const all = of(c.told('b'));
  assert.ok(all.length <= 61_000 / T.fits + 2, `${all.length}`);
  assert.deepEqual(all.at(-1), [a, ...GOLD]);
});
test('it goes over to the next city, also from one that did not know of it', () => {
  const c = open(), a = c.drive('a');
  c.drive('b'), c.now.fit('a', GOLD), c.wait(1);
  c.move(), c.wait(1), c.join('b'), c.wait(1);
  assert.deepEqual(c.told('b'), [{ t: 'fits', of: [[a, ...GOLD]], all: true }]);
  const was = json(c.now.save()) as any;
  for (const p of was.people) for (const k of ['garage', 'fit', 'shown', 'fitted', 'fits']) delete p[k];
  c.now.load(was), c.join('b'), c.join('a'), c.told('b'), c.now.fit('a', PRIUS), c.wait(1);
  assert.deepEqual(of(c.told('b')).at(-1), [a, ...PRIUS]);
});
test('where the cabs are says no more than it did', () => {
  const c = open();
  c.drive('a'), c.now.at('a', [1, 2, 0, 0, 0, 1e9]);
  const is = () => c.now.cabs().map((cab) => cab.slice(0, 6)), was = is(); // without how long ago that was
  c.now.fit('a', GOLD), c.wait(1);
  assert.deepEqual([is(), c.now.cabs()[0].length], [was, 7]);
});
test('the page puts it on the cabs that are there and on those that come later', () => {
  const o = new Others({ frame: 0, now: 0 }, {}), seen = () => [...o.all.values()].map((x: any) => x.fit);
  const cabs = (...n: number[]) => o.hear({ now: 0, cabs: n.map((l) => [l, 0, 0, 0, 0, 0, 0]), near: true });
  cabs(1), o.dress({ of: [[1, ...GOLD], [2, ...PRIUS], [3, 99]], all: true }), cabs(1, 2, 3);
  assert.deepEqual(seen(), [heard(GOLD), heard(PRIUS), undefined]);
  o.dress({ of: [[1]], all: undefined }), assert.deepEqual(seen(), [undefined, heard(PRIUS), undefined]);
  o.dress({ of: [], all: true }), assert.deepEqual(seen(), [undefined, undefined, undefined]);
});
test('what crashes leave on a cab is told to pages that can draw it, also on one that nobody has chosen, and until it is gone', () => {
  const c = open(), a = c.drive('a'), marks = (id: string) => c.told(id).map((m) => m.dents);
  c.dented('b'), c.drive('old'), c.wait(1), assert.deepEqual([marks('b'), marks('old')], [[undefined], [undefined]]);
  c.now.fit('a', null, 7), c.wait(5);
  assert.deepEqual([c.told('b'), c.told('old')], [[{ t: 'fits', of: [], dents: [[a, 7]] }], []]);
  c.dented('late'), c.wait(1), assert.deepEqual(marks('late'), [[[a, 7]]]);
  c.now.fit('a', PRIUS, 8), c.wait(T.fits / 1000 + 1);
  assert.deepEqual([marks('b').filter(Boolean), of(c.told('old'))], [[[[a, 8]]], [[a, ...PRIUS]]]);
  for (const bad of [81, -1, 1.5, '7', {}]) c.now.fit('a', PRIUS, bad), c.wait(1), assert.equal(c.now.people.get('a')!.hurt, 0);
  assert.deepEqual(marks('b'), [[[a, 0]]]);
});
test('the page draws them, and takes them off again', () => {
  const o = new Others({ frame: 0, now: 0 }, {}), seen = () => [...o.all.values()].map((x: any) => [!!x.fit, x.dents]);
  o.dress({ of: [], all: true, dents: [[1, 7], [2, 99]] } as any), o.hear({ now: 0, cabs: [1, 2].map((l) => [l, 0, 0, 0, 0, 0, 0]), near: true });
  assert.deepEqual(seen(), [[false, 7], [false, undefined]]);
  o.dress({ of: [], dents: [[1, 0]] } as any), assert.deepEqual(seen(), [[false, undefined], [false, undefined]]);
});

test('of a cab that is somebody\'s own the others hear its plate and its text, by the number on the roof, and an old page nothing', () => {
  let t = 1e6, got: Record<string, ToPlayer[]> = {};
  const city = new City({ now: () => t, send: (id, m) => void (got[id] ??= []).push(m), close() {}, chance: () => 0, seal: () => '', open: () => null }, { licences: 9, radio: 0, moderate: false, quiet: {} });
  const wait = (secs: number) => { for (let i = 0; i < secs; i++) (t += 1000), city.tick(); }, told = (id: string) => { const all = (got[id] || []).filter((m) => m.t === 'deeds'); got[id] = []; return all; };
  const drive = (id: string, new_ = true) => (city.join(id, undefined, null, true, false, true, false, true, false, false, new_), city.take(id), city.people.get(id)!.licence);
  wait(T.grace / 1000);
  const a = drive('a');
  drive('b'), drive('old', false), wait(2);
  assert.deepEqual(told('b'), [{ t: 'deeds', of: [], all: true }]);
  city.deeds(new Map([['a', { plate: 'TAE-1358', text: 'Μαρία' }]])), wait(3);
  assert.deepEqual([told('b'), told('old')], [[{ t: 'deeds', of: [[a, 'TAE-1358', 'Μαρία']] }], []]);
  city.deeds(new Map([['a', { plate: 'TAE-1358', text: 'Μαρία' }]])), wait(3), assert.deepEqual(told('b'), []);
  city.deeds(new Map([['a', { plate: 'TAE-1358', text: '' }]])), wait(3), assert.deepEqual(told('b'), [{ t: 'deeds', of: [[a, 'TAE-1358', '']] }]);
  drive('c'), wait(3), assert.deepEqual(told('c'), [{ t: 'deeds', of: [[a, 'TAE-1358', '']], all: true }]);
  told('b'), city.leave('a'), wait(3);
  assert.deepEqual(told('b'), [{ t: 'deeds', of: [[a]] }], 'whoever gets that number next has an ordinary cab');
});
