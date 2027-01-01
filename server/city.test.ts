import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { type Cab, City, FLAG, type Rammed, type Step, T, telling, type ToPlayer, type Word } from './city';
import { holds, LAST, MOST } from '../lib/settings';

const FULL = holds(1); // as many as a city with few licences holds
import type { Spoken } from '../lib/moderate';
import { EVER, EXTREME, MINOR, shelter } from '../lib/terms';
import { SPAWNS, spawn } from './spawns';
import { FLAG as PALM } from '../src/actors/others.js';
import { BASE, TAPED } from '../src/game/wire.js';
import { STANDS, T as AT } from '../src/game/stands.js';
import { TURN } from './turns';

/** A city with a clock we turn by hand. got: everything it told each player. */
function open(licences = 2, from = 0, ready = true, more: Partial<ConstructorParameters<typeof City>[0]> = {}) {
  let t = from;
  const got: Record<string, ToPlayer[]> = {}, hung: string[] = [], heard: string[] = [], out: (ToPlayer | Uint8Array)[] = [], spoken: Spoken[] = [], lost: unknown[] = [];
  const city = new City({
    lost: (m) => void lost.push(m),
    now: () => t, send: (id, m) => void (got[id] ??= []).push(m), close: (id) => void hung.push(id), chance: () => 0, sound: (ids) => void heard.push(ids.join('')), outside: (m) => void out.push(m), spoke: (what) => void spoken.push(what),
    seal: (what, id) => `${what}|${id}`, open: (k, id) => (k.endsWith(`|${id}`) ? k.slice(0, k.lastIndexOf('|')) : null), ...more,
  }, { licences, radio: 0, moderate: false, quiet: {} });
  const wait = (secs: number) => { for (let i = 0; i < secs; i++) (t += 1000), city.tick(); };
  if (ready) wait(T.grace / 1000);
  const last = <K extends ToPlayer['t']>(id: string, k: K) => got[id]?.findLast((m) => m.t === k) as Extract<ToPlayer, { t: K }> | undefined;
  return { city, got, hung, heard, out, spoken, lost, wait, skip: (ms: number) => (t += ms), last, state: (id: string) => city.people.get(id)?.state, drive: (...ids: string[]) => ids.forEach((id) => (city.join(id), city.take(id))), get t() { return t; } };
}

test('whoever comes to a full city waits, and gets the first licence that comes free', () => {
  const c = open();
  c.drive('a', 'b');
  c.city.join('c'), c.city.join('d'), c.wait(1);
  assert.deepEqual([c.last('c', 'wait'), c.last('d', 'wait')], [{ t: 'wait', place: 1, of: 2 }, { t: 'wait', place: 2, of: 2 }]);
  c.city.leave('a');
  assert.deepEqual(c.last('c', 'offer'), { t: 'offer', licence: 1, secs: 45, spawn: SPAWNS[0] }); // d wants it too
  assert.deepEqual(c.last('d', 'wait'), { t: 'wait', place: 1, of: 1 });
  c.city.take('c');
  assert.equal(c.last('c', 'seat')?.licence, 1);
});
test('an app that is too old gets no licence and no place in the queue, and whoever has a passenger is let back', () => {
  const c = open(), old = (id: string, ticket?: string) => c.city.join(id, ticket, null, false, false, false, false, false, true);
  old('a'), assert.deepEqual([c.last('a', 'out'), c.state('a'), c.hung], [{ t: 'out', why: 'old' }, undefined, ['a']]);
  c.drive('b'), c.city.lost('b'), old('b'), assert.deepEqual([c.state('b'), c.last('b', 'out')], ['drive', undefined]);
  c.drive('d'), c.city.join('e'), c.wait(1), old('e'), assert.deepEqual([c.last('e', 'out')?.why, c.state('e')], ['old', undefined]);
  const next = open(2, c.t, false), ticket = c.last('b', 'ticket')!.ticket; // the city was started anew in the middle of the ride
  next.city.join('b', ticket, null, false, false, false, false, false, true), assert.equal(next.state('b'), 'drive');
});
test('a friend whom somebody has sent goes in front of those who wait, and behind whoever has a pass', () => {
  const c = open(1);
  c.drive('a');
  c.city.join('b'), c.wait(5), c.city.join('friend', undefined, null, false, true), c.wait(5), c.city.join('second', undefined, null, false, true), c.city.join('c'), c.wait(1);
  const places = () => ['friend', 'second', 'b', 'c'].map((id) => c.last(id, 'wait')?.place);
  assert.deepEqual(places(), [1, 2, 3, 4]);
  const { city } = open(1);
  city.load(JSON.parse(JSON.stringify(c.city.save()))); // also after a release
  assert.deepEqual(['friend', 'b'].map((id) => city.people.get(id)?.first), [true, false]);
  c.city.leave('a');
  assert.equal(c.state('friend'), 'offer');
  c.city.join('second'); // the web does not say it any more
  assert.deepEqual(places().slice(1), [2, 1, 3]);
});
test('an offer runs out only while somebody else waits', () => {
  const c = open(1);
  c.city.join('a');
  assert.equal(c.last('a', 'offer')?.secs, null);
  c.wait(200);
  assert.equal(c.state('a'), 'offer');
  c.city.join('b');
  assert.equal(c.last('a', 'offer')?.secs, 45); // the 45 seconds start now, not 200 seconds ago
  c.wait(44);
  assert.equal(c.state('a'), 'offer');
  c.wait(2);
  assert.deepEqual([c.last('a', 'out')?.why, c.state('b')], ['late', 'offer']);
  c.city.leave('b'), c.city.join('e');
  c.wait(301);
  assert.equal(c.last('e', 'out')?.why, 'late'); // not for ever either
});
test('whoever misses their turn has their place back for half an hour, and no licence waits for them meanwhile', () => {
  const c = open(1);
  c.drive('a');
  c.city.join('b');
  for (let i = 0; i < 120; i++) c.wait(60), c.city.alive('a'); // two hours
  c.city.join('d'), c.city.join('e'), c.city.join('f'), c.city.leave('a'), c.wait(46);
  assert.deepEqual([c.last('b', 'out'), c.state('d')], [{ t: 'out', why: 'late', kept: 1800 }, 'offer']);
  c.city.take('d'), c.wait(100), c.city.alive('d');
  const next = open(1, c.t, false);
  next.city.load(JSON.parse(JSON.stringify(c.city.save()))); // also after a release
  for (const { city, last, wait, state, drive } of [c, next]) {
    for (const id of ['d', 'e', 'f']) city.join(id);
    city.join('new'), city.join('b'), wait(5);
    assert.deepEqual(['b', 'e', 'f', 'new'].map((id) => last(id, 'wait')?.place), [1, 2, 3, 4]);
    city.leave('d');
    assert.equal(state('b'), 'offer');
    wait(46), assert.equal(state('e'), 'offer'); // missed it again
    drive('e'), city.join('b'), wait(1);
    assert.equal(last('b', 'wait')?.place, 1);
    city.leave('b'), city.join('b'), wait(1); // has left on their own: that is something else
    assert.equal(last('b', 'wait')?.place, 3);
  }
});
test('the web can ask what somebody still has here, also while their page is away', () => {
  const c = open(1);
  c.drive('a'), c.city.join('b'), c.city.join('d');
  assert.deepEqual([c.city.holds('a')?.cab, c.city.holds('b')?.cab, c.city.holds('nobody')], [true, false, null]);
  c.city.leave('b');
  assert.equal(c.city.holds('b'), null);
  c.city.join('e'), c.city.leave('a'), c.wait(46); // d does not take it, and e waits
  assert.equal(c.last('d', 'out')?.why, 'late');
  assert.equal(c.city.holds('d')?.cab, false, 'their place is kept, and so it is known');
  c.wait(1801);
  assert.equal(c.city.holds('d'), null);
});
test('half an hour later their place is gone', () => {
  const c = open(1);
  c.drive('a'), c.city.join('b'), c.city.join('d'), c.city.leave('a'), c.wait(46), c.city.take('d'), c.city.join('e');
  for (let i = 0; i < 31; i++) c.wait(60), c.city.alive('d');
  assert.equal(c.city.save().missed.length, 0);
  c.city.join('b'), c.wait(1);
  assert.deepEqual([c.last('e', 'wait')?.place, c.last('b', 'wait')?.place], [1, 2]);
});
test('nobody is put out for having driven long, only for being away while others wait', () => {
  const c = open(1);
  c.drive('a');
  c.city.join('b');
  for (let i = 0; i < 6 * 60; i++) c.wait(60), c.city.alive('a'); // six hours
  assert.equal(c.state('a'), 'drive');
  c.wait(181);
  assert.equal(c.last('a', 'warn')?.secs, 30);
  c.city.alive('a');
  assert.equal(c.last('a', 'warn')?.secs, null);
  c.wait(181 + 31);
  assert.deepEqual([c.last('a', 'out')?.why, c.state('b')], ['idle', 'offer']);
});
test('with nobody waiting an idle driver stays, and a warning is taken back when the queue empties', () => {
  const c = open(1);
  c.drive('a');
  c.wait(3600);
  assert.equal(c.state('a'), 'drive');
  c.city.join('b'), c.wait(1);
  assert.equal(c.last('a', 'warn')?.secs, 30);
  c.city.leave('b'), c.wait(1);
  assert.equal(c.last('a', 'warn')?.secs, null);
});
test('whoever has parked to see the fireworks of New Year keeps the licence without touching anything, unless their page is hidden', () => {
  const c = open(2, Date.parse('2026-12-31T23:48:00+02:00')), idle = () => c.city.cabs().map((cab) => !!(cab[5] & FLAG.idle));
  const parked = (secs: number, ...ids: string[]) => { for (let i = 0; i < secs; i++) ids.forEach((id, k) => c.city.at(id, [80 + k * 9, 45, 0, 0, FLAG.left | FLAG.right, c.t])), c.wait(1); };
  c.drive('a', 'b'), c.city.join('x'), c.city.join('y');
  parked(20 * 60, 'a', 'b'); // until 00:08
  assert.deepEqual([c.state('a'), c.state('b'), c.last('a', 'warn'), idle(), c.city.playing.length], ['drive', 'drive', undefined, [false, false], 2]);
  c.wait(5); // b looks at something else
  for (let i = 0; i < 30; i++) parked(1, 'a');
  assert.deepEqual([c.last('a', 'warn')?.secs ?? null, c.last('b', 'out')?.why, c.state('x')], [null, 'idle', 'offer']);
  c.city.take('x'); // from here on x drives, and only y waits
  parked(60, 'a'), c.city.alive('x'); // it is over at 00:10, and from then on the three minutes count
  parked(170, 'a'), c.city.alive('x');
  assert.equal(c.state('a'), 'drive');
  parked(60, 'a');
  assert.deepEqual([c.last('a', 'warn')?.secs, c.last('a', 'out')?.why, c.state('y')], [30, 'idle', 'offer']);
});
test('a warning from before that is taken back when it begins', () => {
  const c = open(1, Date.parse('2026-12-31T23:46:10+02:00'));
  c.drive('a'), c.city.join('b');
  for (let i = 0; i < 300; i++) c.city.at('a', [80, 45, 0, 0, 0, c.t]), c.wait(1);
  assert.deepEqual([c.got.a.filter((m) => m.t === 'warn').map((m) => m.secs), c.state('a')], [[30, null], 'drive']);
});
test('a lost connection keeps its place for a minute', () => {
  const c = open(1);
  c.drive('a');
  c.city.at('a', [80, 45, 1, 3, 0, c.t]);
  c.city.join('b'), c.city.join('c');
  c.city.lost('a'), c.wait(50);
  assert.deepEqual(c.city.cabs(), []); // the others do not see it meanwhile
  c.city.join('a');
  assert.deepEqual(c.last('a', 'back'), { t: 'back', licence: 1, at: [80, 45, 1, 3, 0] });
  c.city.lost('b'), c.city.leave('a');
  assert.equal(c.state('c'), 'offer'); // nobody can be offered anything on a dead line
  c.city.join('b');
  assert.equal(c.last('b', 'wait')?.place, 1);
  c.city.lost('c'), c.wait(62);
  assert.equal(c.state('b'), 'offer');
});
test('a page that says it loads once more keeps its cab for four minutes, and only that time', () => {
  const c = open(1);
  c.drive('a'), c.city.join('b');
  c.city.again('a'), c.city.lost('a'), c.wait(230);
  assert.deepEqual([c.state('a'), c.state('b')], ['drive', 'wait']);
  c.city.join('a'), assert.equal(c.last('a', 'back')?.licence, 1);
  c.city.lost('a'), c.wait(62);
  assert.deepEqual([c.state('a'), c.state('b')], [undefined, 'offer'], 'the next time it is a lost line like any other');
  const d = open(1);
  d.drive('a'), d.city.join('b');
  d.city.again('a'), d.city.lost('a'), d.wait(242);
  assert.equal(d.state('b'), 'offer', 'nobody holds a cab for ever');
  const e = open(1);
  e.drive('a'), e.city.join('b');
  e.city.again('a'), e.wait(20), e.city.lost('a'), e.wait(62);
  assert.equal(e.state('b'), 'offer', 'it did not load after all');
});
test('a phone that sleeps keeps its place in the queue for ten minutes, and nobody waits for it', () => {
  const c = open(1);
  c.drive('a');
  c.city.join('b'), c.city.join('c'), c.city.join('d'), c.wait(1);
  c.city.lost('b'), c.wait(30);
  assert.equal(c.last('c', 'wait')?.place, 2); // may be back in a moment
  c.wait(31);
  assert.deepEqual([c.last('c', 'wait'), c.last('d', 'wait')], [{ t: 'wait', place: 1, of: 2 }, { t: 'wait', place: 2, of: 2 }]);
  assert.equal(c.city.counts.waiting, 2);
  c.city.leave('a');
  assert.equal(c.state('c'), 'offer');
  c.city.take('c');
  for (let i = 0; i < 4; i++) c.wait(100), c.city.alive('c');
  c.city.join('b');
  assert.deepEqual([c.last('b', 'wait')?.place, c.last('d', 'wait')?.place], [1, 2]);
  c.city.lost('b'), c.wait(601);
  assert.equal(c.state('b'), undefined);
});
test('an offer to somebody who is gone passes on after ten seconds, and they are first when they come back', () => {
  const c = open(1);
  c.drive('a');
  c.city.join('b'), c.city.join('c');
  c.city.leave('a');
  assert.equal(c.state('b'), 'offer');
  c.city.lost('b'), c.wait(5);
  assert.equal(c.state('b'), 'offer'); // has only loaded the page again
  c.wait(6);
  assert.deepEqual([c.state('b'), c.state('c')], ['wait', 'offer']);
  c.city.join('d'), c.city.join('b');
  assert.deepEqual([c.last('b', 'wait')?.place, c.last('d', 'wait')?.place], [1, 2]);
});
test('hundreds who come at once are not news for each other every time', () => {
  const c = open(1);
  c.drive('a');
  c.city.shifts = Array.from({ length: 300 }, (_, i) => 5 + (i % 40));
  for (let i = 0; i < 400; i++) c.city.join('p' + i);
  c.wait(1);
  const words = Object.values(c.got).flat().filter((m) => m.t === 'wait').length;
  assert.ok(words <= 3 * 400, `${words} for 400 people`);
  assert.deepEqual([c.last('p0', 'wait')?.of, c.last('p399', 'wait')?.place], [400, 400]);
});
test('a restart loses nobody and lets nobody past the queue', () => {
  const c = open();
  c.drive('a', 'b');
  c.wait(5), c.city.join('c'), c.wait(5), c.city.join('d'), c.wait(100);
  const tickets = Object.fromEntries(['a', 'b', 'c', 'd'].map((id) => [id, c.last(id, 'ticket')!.ticket]));
  const n = open(2, c.t + 4000, false);
  n.city.join('new');
  n.wait(3);
  n.city.join('d', tickets.d), n.city.join('b', tickets.b), n.city.join('c', tickets.c), n.city.join('a', tickets.a);
  assert.deepEqual([n.last('a', 'back')?.licence, n.last('b', 'back')?.licence], [1, 2]);
  assert.deepEqual(['c', 'd', 'new'].map((id) => n.last(id, 'wait')?.place), [1, 2, 3]);
  n.wait(30);
  assert.deepEqual(n.city.counts, { licences: 2, driving: 2, offered: 0, waiting: 3 });
});
test('an offer that nobody has answered yet survives a restart as well', () => {
  const c = open(1);
  c.city.join('a'), c.city.join('b'), c.wait(1);
  const n = open(1, c.t + 2000, false);
  n.city.join('b', c.last('b', 'ticket')!.ticket), n.city.join('a', c.last('a', 'ticket')!.ticket);
  assert.deepEqual([n.last('a', 'offer'), n.last('b', 'wait')?.place], [{ t: 'offer', licence: 1, secs: 45, spawn: SPAWNS[0] }, 1]);
  n.city.take('a');
  assert.equal(n.last('a', 'seat')?.licence, 1);
});
test('after a restart whoever is late still has their place in the queue, and their licence if nobody else has it', () => {
  const c = open(3);
  c.drive('a', 'b', 'e');
  c.wait(5), c.city.join('c'), c.wait(5), c.city.join('d'), c.wait(60);
  const k = Object.fromEntries(['a', 'b', 'c', 'd', 'e'].map((id) => [id, c.last(id, 'ticket')!.ticket])), n = open(3, c.t + 2000, false);
  n.city.join('a', k.a), n.city.join('d', k.d), n.city.join('new');
  n.wait(25); // the licences of b and e are given out: to d and to the new one
  assert.deepEqual([n.state('d'), n.state('new'), n.city.counts.driving], ['offer', 'offer', 1]);
  for (const id of ['x', 'y']) n.wait(1), n.city.join(id);
  n.city.join('b', k.b); // is too late for the licence, but comes before all who are new
  assert.deepEqual(['b', 'x', 'y'].map((id) => n.last(id, 'wait')?.place), [1, 2, 3]);
  n.city.take('d'), n.city.take('new'), n.wait(120);
  n.city.join('c', k.c); // a phone that slept through it all
  assert.ok(n.last('c', 'wait')!.place < n.last('y', 'wait')!.place);
  n.city.leave('c'), n.city.join('c', k.c); // the same ticket again
  assert.equal(n.last('c', 'wait')!.place, n.city.counts.waiting);
  const m = open(3, c.t + 2000, false);
  m.city.join('a', k.a), m.wait(25), m.city.join('e', k.e); // nobody else wants it
  assert.equal(m.last('e', 'back')?.licence, 3);
  m.wait(60), m.city.join('b', k.b);
  assert.deepEqual([m.last('b', 'back'), m.state('b')], [undefined, 'offer']);
});
test('a ticket is worth nothing later, for somebody else, or in the life of the server that gave it', () => {
  const c = open(1);
  c.drive('a'), c.wait(70);
  const k = c.last('a', 'ticket')!.ticket;
  const late = open(1, c.t + 1000);
  late.city.join('z'), late.city.join('a', k);
  assert.equal(late.state('a'), 'wait');
  const other = open(1, c.t + 1000, false);
  other.city.join('thief', k);
  assert.equal(other.state('thief'), 'wait');
  const old = open(1, c.t + T.ticket + 60_000, false);
  old.city.join('a', k);
  assert.equal(old.state('a'), 'wait');
});
test('fewer licences throw nobody out', () => {
  const c = open(3);
  c.drive('a', 'b', 'c');
  c.city.join('d');
  c.city.change({ licences: 1, radio: 0, moderate: false, quiet: {} });
  c.city.leave('a'), c.city.leave('b');
  assert.deepEqual(c.city.counts, { licences: 1, driving: 1, offered: 0, waiting: 1 });
  c.city.leave('c');
  assert.equal(c.state('d'), 'offer');
});
const DAY = 86400_000;
test('the licences are for all who drive: with a pass one gets in also when they are taken, nobody is put out for it, and the next one waits until there are fewer', () => {
  const c = open(4), come = (id: string) => (c.city.join(id, undefined, { until: c.t + DAY, which: id }), c.city.take(id));
  c.drive('a', 'b'), come('p'), c.drive('d');
  c.city.join('f');
  assert.deepEqual([c.state('f'), c.city.counts], ['wait', { licences: 4, driving: 4, offered: 0, waiting: 1 }]); // three for nothing and one with a pass
  come('q'), come('r');
  assert.deepEqual(c.city.counts, { licences: 4, driving: 6, offered: 0, waiting: 1 });
  assert.deepEqual(['a', 'b', 'd'].map(c.state), ['drive', 'drive', 'drive']);
  c.city.leave('a'), c.city.leave('q');
  assert.equal(c.state('f'), 'wait'); // four again, and those are all
  c.city.leave('r'); // whoever leaves makes room, with a pass or without
  assert.equal(c.state('f'), 'offer');
  for (const id of ['s', 't', 'u']) come(id);
  c.city.leave('b'), c.city.leave('d'), c.city.leave('f'), c.city.join('g'), c.wait(1);
  assert.deepEqual([c.state('g'), c.last('g', 'wait')], ['wait', { t: 'wait', place: 1, of: 1 }]); // also when only those with a pass drive. The city is for everybody all the same, and does not say otherwise
  c.city.change({ licences: 5, radio: 0, moderate: false, quiet: {} });
  assert.equal(c.state('g'), 'offer');
});
test('how long the queue takes goes by all who drive, for each of them makes room, as long as few of them have a pass', () => {
  const c = open(4);
  c.city.shifts = Array.from({ length: 300 }, (_, i) => 10 + (i % 5));
  c.city.join('p', undefined, { until: c.t + DAY, which: 'p' }), c.city.take('p'), c.drive('q', 'r', 's');
  c.city.join('a'), c.wait(30);
  assert.deepEqual(c.last('a', 'wait'), { t: 'wait', place: 1, of: 1, eta: [5, 10] });
});
test('whoever has paid is in at once, before those who wait, and with a number of their own', () => {
  const c = open(1), until = c.t + DAY;
  c.drive('a');
  c.city.join('b'), c.city.join('p', undefined, { until, which: 'x' });
  assert.deepEqual([c.last('p', 'offer')?.licence, c.last('p', 'offer')?.until, c.last('p', 'offer')?.secs], [21, until, null]); // nobody else can have number 21
  c.city.take('p');
  assert.equal(c.last('b', 'wait')?.place, 1);
  c.city.leave('a');
  assert.equal(c.state('b'), 'wait'); // the one licence there is has p now
  c.city.leave('p');
  assert.deepEqual([c.state('b'), c.last('b', 'offer')?.licence], ['offer', 1]);
});
test('a city for those with a pass alone lets nobody else in, says so to whoever waits, and opens for them when an admin says so', () => {
  const c = open(3), rules = { licences: 3, radio: 0, moderate: false, quiet: {} }, paid = { until: c.t + 90_000, which: 'x' };
  c.city.change({ ...rules, members: true });
  c.city.join('a'), c.city.join('p', undefined, paid), c.city.join('b'), c.wait(20);
  assert.deepEqual([c.state('a'), c.state('b'), c.last('a', 'wait'), c.last('b', 'wait')], ['wait', 'wait', { t: 'wait', place: 1, of: 2, pass: true }, { t: 'wait', place: 2, of: 2, pass: true }]); // and nobody guesses how long it will take
  assert.deepEqual([c.state('p'), c.last('p', 'offer')?.secs, c.city.counts.licences], ['offer', null, 0]); // nobody is after their number
  c.city.take('p'), c.wait(100); // the pass is over at the wheel: they drive on, as everywhere
  for (let i = 0; i < 10; i++) c.wait(60), c.city.alive('p');
  assert.deepEqual([c.state('p'), c.last('p', 'warn'), c.state('a')], ['drive', undefined, 'wait']);
  c.wait(400); // and may even be away: nobody else can have the cab
  assert.equal(c.state('p'), 'drive');
  c.city.change(rules); // open for everybody: p is one of the three now
  assert.deepEqual([c.state('a'), c.state('b'), c.last('a', 'offer')?.licence, c.city.counts.licences], ['offer', 'offer', 1, 3]);
  c.city.join('d'), c.wait(1);
  assert.deepEqual(c.last('d', 'wait'), { t: 'wait', place: 1, of: 1 });
});
test('whoever has paid is never put out for being away', () => {
  const c = open(1), paid = { until: c.t + DAY, which: 'x' };
  c.drive('a');
  c.city.join('p', undefined, paid);
  c.city.take('p'), c.city.join('b'), c.city.join('q', undefined, { until: c.t + DAY, which: 'y' }), c.city.take('q');
  c.wait(3600);
  assert.deepEqual([c.state('p'), c.state('q'), c.last('p', 'warn'), c.last('a', 'out')?.why], ['drive', 'drive', undefined, 'idle']); // whoever plays for nothing is
  c.city.lost('p'), c.wait(500); // a long tunnel
  c.city.join('p', undefined, paid);
  assert.equal(c.last('p', 'back')?.licence, 21);
});
test('when passengers answer again, those with a pass who drive hear of it, and nobody else', () => {
  const c = open(2);
  c.drive('a');
  for (const id of ['p', 'q']) c.city.join(id, undefined, { until: c.t + DAY, which: id }), c.city.take(id);
  c.city.lost('q');
  c.city.anew();
  assert.deepEqual([c.last('p', 'back')?.licence, c.last('q', 'back'), c.last('a', 'back')], [21, undefined, undefined]);
});
test('after the 24 hours they drive on, like whoever never had a pass', () => {
  const c = open(1);
  c.city.join('p', undefined, { until: c.t + 60_000, which: 'x' }), c.city.take('p');
  const backs = () => c.got.p.filter((m) => m.t === 'back').length;
  c.wait(70);
  assert.equal(backs(), 0); // who is talking has heard it first
  c.wait(30);
  assert.deepEqual([c.state('p'), backs()], ['drive', 1]); // the page is told to ask what it has now, once
  c.city.join('b'), c.city.join('d'), c.wait(1);
  assert.deepEqual([c.state('b'), c.last('b', 'wait')?.place], ['wait', 1]);
  c.wait(100); // the three minutes begin when the pass is over
  assert.equal(c.state('p'), 'drive');
  c.wait(90);
  assert.deepEqual([c.last('p', 'out')?.why, c.state('b'), c.state('d')], ['idle', 'offer', 'wait']);
});
test('whoever types in a code while driving keeps the licence, and there is none more for the queue', () => {
  const c = open(1);
  c.drive('a');
  c.city.join('b'), c.city.join('a', undefined, { until: c.t + DAY, which: 'x' });
  assert.deepEqual([c.last('a', 'back')?.licence, c.state('b')], [1, 'wait']); // the number stays on the roof
});
test('there is an end to them too, because of the machine: then whoever has paid is first in the queue', () => {
  const c = open(1);
  c.drive('a');
  for (let i = 0; i < FULL - 1; i++) assert.ok(c.city.room), c.city.join(`p${i}`, undefined, { until: c.t + DAY, which: `x${i}` }), c.city.take(`p${i}`);
  assert.equal(c.city.room, false);
  c.city.join('b'), c.city.join('late', undefined, { until: c.t + DAY, which: 'z' });
  assert.deepEqual([c.last('late', 'wait')?.place, c.last('b', 'wait')?.place], [1, 2]);
  c.city.leave('a');
  assert.deepEqual([c.last('late', 'offer')?.licence, c.state('b')], [1, 'wait']);
  c.city.leave('p7');
  assert.equal(c.state('b'), 'wait'); // there is a number, but no licence left
  assert.equal(new Set(c.city.drivers.map((d) => d.licence)).size, FULL - 2);
});
test('with fifty licences the numbers still go to the last one there is and no further', () => {
  const c = open(50), pass = (which: string) => ({ until: c.t + DAY, which });
  for (let i = 0; i < 60; i++) c.city.join(`f${i}`), c.city.take(`f${i}`);
  assert.deepEqual([c.city.counts.driving, c.city.counts.waiting], [50, 10]);
  for (let i = 0; i < FULL - 50; i++) assert.ok(c.city.room, `${i}`), c.city.join(`p${i}`, undefined, pass(`x${i}`)), c.city.take(`p${i}`);
  assert.equal(c.city.room, false);
  assert.deepEqual([...c.city.people.values()].filter((p) => p.state === 'drive').map((p) => p.licence).sort((a, b) => a - b), [...Array(FULL).keys()].map((i) => i + 1));
  c.city.change({ licences: 20, radio: 0, moderate: false, quiet: {} }); // throws nobody out, and those who are still there keep their numbers
  c.city.leave('f0');
  assert.deepEqual([c.city.counts.driving, c.city.room], [FULL - 1, true]);
});
test('a city with more than 150 licences holds twenty more than those, or a tenth more, up to the last number, and one that gets fewer again puts nobody out', () => {
  assert.deepEqual([1, 135, 150, 151, 180, 200, 400, MOST].map(holds), [170, 170, 170, 171, 200, 220, 440, LAST]);
  const c = open(MOST), pass = (which: string) => ({ until: c.t + DAY, which });
  for (let i = 0; i < MOST + 5; i++) c.city.join(`f${i}`), c.city.take(`f${i}`);
  for (let i = 0; i < LAST - MOST; i++) assert.ok(c.city.room, `${i}`), c.city.join(`p${i}`, undefined, pass(`x${i}`)), c.city.take(`p${i}`);
  assert.deepEqual([c.city.counts.driving, c.city.counts.waiting, c.city.room, new Set(c.city.drivers.map((d) => d.licence)).size], [LAST, 5, false, LAST]);
  c.city.change({ licences: 150, radio: 0, moderate: false, quiet: {} });
  c.city.leave('f3'), c.city.join('late', undefined, pass('late'));
  assert.deepEqual([c.city.counts.driving, c.state('late'), c.state(`f${MOST}`)], [LAST - 1, 'offer', 'wait']); // there is a number and a place: more than 170 count only without a pass
});
test('a city for those with a pass alone holds as many of them as there are numbers', () => {
  const c = open(20);
  c.city.change({ licences: 20, radio: 0, moderate: false, quiet: {}, members: true });
  for (let i = 0; i < FULL; i++) assert.ok(c.city.room, `${i}`), c.city.join(`p${i}`, undefined, { until: c.t + DAY, which: `x${i}` }), c.city.take(`p${i}`);
  assert.equal(c.city.room, false);
  assert.equal(new Set(c.city.drivers.map((d) => d.licence)).size, FULL);
});
test('nobody pays for a place that others are about to pay for, of whom one in five does', () => {
  const c = open(1), pass = (which: string) => ({ until: c.t + DAY, which });
  for (let i = 2; i < FULL; i++) c.city.join(`p${i}`, undefined, pass(`x${i}`)), c.city.take(`p${i}`);
  const at = [...Array(10).keys()].map((i) => `a${i}`);
  assert.deepEqual([...at, 'c', 'a0'].map((id) => c.city.reserve(id)), [...at.map(() => true), false, true]);
  c.city.join('a0', undefined, pass('a')); // has paid
  assert.deepEqual([c.state('a0'), c.city.reserve('c')], ['offer', false]);
  c.city.take('a0');
  c.wait(31 * 60 + 1); // the others have thought better of it
  assert.equal(c.city.reserve('c'), true);
  c.city.join('d', undefined, pass('d')), c.city.take('d');
  assert.deepEqual([c.state('d'), c.city.reserve('e')], ['drive', false]);
});
/** What the books say of one of them, as if they had been asked just now. */
const word = (c: ReturnType<typeof open>, id: string, now: Word['now']) => new Map([[id, { was: c.city.people.get(id)!.paid!, now }]]);
test('when the money goes back, so does the licence that came with it', () => {
  const c = open(1), pass = (which: string) => ({ until: c.t + DAY, which });
  c.drive('a');
  c.city.join('b'), c.city.join('p', undefined, pass('x')), c.city.take('p'), c.city.join('q', undefined, pass('y')), c.city.take('q');
  c.city.books(['x'], word(c, 'p', 'refund'));
  assert.deepEqual([c.last('p', 'out')?.why, c.state('q'), c.state('a')], ['refund', 'drive', 'drive']);
  c.city.join('p', undefined, pass('x')); // the page still has what it was given
  assert.equal(c.last('p', 'wait')?.place, 2);
});
test('whoever has other hours left when one payment goes back drives on with those, and the page hears of it', () => {
  const c = open(1), until = c.t + DAY, more = { until: until + 2 * DAY, which: 'fine', fine: until + 2 * DAY }, backs = () => c.got.p.filter((m) => m.t === 'back').length;
  c.drive('a'), c.city.join('b');
  c.city.join('p', undefined, more), c.city.take('p');
  c.city.books([], word(c, 'p', { ...more }));
  assert.equal(backs(), 0); // nothing new
  c.city.books(['fine'], word(c, 'p', { until, which: 'plain' }));
  assert.deepEqual([c.state('p'), c.city.people.get('p')?.paid, backs(), c.last('p', 'out')], ['drive', { until, which: 'plain' }, 1, undefined]);
  c.city.at('p', [80, 45, 0, 3, 0, c.t]);
  assert.equal(c.city.cabs().find((cab) => cab[0] === 21)![5] & FLAG.fine, 0);
  c.city.books(['fine', 'other'], word(c, 'p', { until: until + 1000, which: 'plain' })); // or they have bought more meanwhile
  assert.deepEqual([c.city.people.get('p')?.paid?.until, backs()], [until + 1000, 2]);
  c.city.books(['fine', 'plain'], word(c, 'p', 'refund')); // that one as well
  assert.deepEqual([c.last('p', 'out')?.why, c.state('a'), c.state('b')], ['refund', 'drive', 'wait']);
});
test('a pass that somebody has typed in elsewhere is good there, and lets nobody stay here', () => {
  // the friend's code for a year goes to a browser with a pass of its own, so the two do not come in with the same one
  const c = open(1), year = { until: c.t + 365 * DAY, which: 'year' };
  c.drive('a'), c.city.join('b');
  c.city.join('p', undefined, year), c.city.take('p');
  c.city.join('q', undefined, { until: c.t + 366 * DAY, which: 'day' }), c.city.take('q');
  assert.deepEqual([c.state('p'), c.state('q')], ['drive', 'drive']);
  c.city.books(['year'], new Map()); // nothing is known of them: nobody loses anything by that
  assert.equal(c.state('p'), 'drive');
  const asked = word(c, 'p', 'elsewhere');
  c.city.join('p', undefined, { until: c.t + DAY, which: 'new' }); // meanwhile they have come in with another one
  c.city.books([], asked);
  assert.deepEqual([c.state('p'), c.city.people.get('p')?.paid?.which], ['drive', 'new']);
  c.city.books([], word(c, 'p', 'elsewhere'));
  assert.deepEqual([c.last('p', 'out')?.why, c.state('q')], ['elsewhere', 'drive']);
  // one that is only over is no reason to stop: they are like everybody else from then on
  const backs = () => c.got.q.filter((m) => m.t === 'back').length, before = backs();
  c.wait(400); // has not touched the wheel for a long time, which was theirs to do
  c.city.join('d'), c.city.books([], word(c, 'q', 'over'));
  assert.deepEqual([c.state('q'), c.city.people.get('q')?.paid, c.last('q', 'out'), backs() - before], ['drive', null, undefined, 1]); // and the page is told, so that it can say so and sell another one
  c.wait(60);
  assert.equal(c.state('q'), 'drive', 'the minutes that they have to move begin now');
});
test('a phone that has slept does not take the pass back from the computer that it has moved to', () => {
  const c = open(1), pass = (at?: number) => ({ until: c.t + DAY, which: 'x', ...(at && { at }) }), asleep = pass(1000);
  c.drive('a'), c.city.join('b');
  c.city.join('phone', undefined, asleep), c.city.take('phone');
  c.city.join('computer', undefined, pass(5000)), c.city.take('computer'); // they have typed the code in there
  assert.deepEqual([c.last('phone', 'out')?.why, c.state('computer')], ['elsewhere', 'drive']);
  c.city.join('phone', undefined, asleep); // it wakes up, and has heard nothing of that
  assert.deepEqual([c.state('phone'), c.city.people.get('phone')?.paid, c.state('computer')], ['wait', null, 'drive']);
  c.city.join('phone', undefined, pass(9000)); // they have typed it in there again
  assert.deepEqual([c.last('computer', 'out')?.why, c.city.people.get('phone')?.paid?.at], ['elsewhere', 9000]);
  // from pages of an older version, which do not say when they heard: whoever comes last has it, as before
  const d = open(1), old = () => ({ until: d.t + DAY, which: 'x' });
  d.city.join('p', undefined, old()), d.city.join('q', undefined, old());
  assert.deepEqual([d.last('p', 'out')?.why, !!d.city.people.get('q')?.paid], ['elsewhere', true]);
});
test('a line that is cut while the books are asked costs nobody the hours they have left', () => {
  const c = open(1), until = c.t + DAY, both = { until: until + DAY, which: 'two', at: 1000 };
  c.drive('a');
  c.city.join('p', undefined, { ...both }), c.city.take('p');
  const asked = word(c, 'p', { until, which: 'one', at: 2000 });
  c.city.lost('p'), c.city.join('p', undefined, { ...both, at: 1500 }); // back in the same moment, with the seat of before
  c.city.books(['two'], asked);
  assert.deepEqual([c.state('p'), c.last('p', 'out')], ['drive', undefined]);
  c.city.books(['two'], word(c, 'p', { until, which: 'one', at: 3000 })); // the next time
  assert.deepEqual([c.state('p'), c.city.people.get('p')?.paid?.which], ['drive', 'one']);
  // and what the books have said counts more than the seat that a page still has
  c.city.lost('p'), c.city.join('p', undefined, { until: until + 9 * DAY, which: 'three', at: 1500 });
  assert.deepEqual(c.city.people.get('p')?.paid, { until, which: 'one', at: 3000 });
});
test('a page that was opened before they had a pass does not take it away', () => {
  const c = open(1), paid = { until: c.t + DAY, which: 'x' };
  c.drive('a');
  c.city.join('p', undefined, paid), c.city.take('p');
  c.city.join('p'); // the other tab
  c.city.join('q', undefined, paid); // and the code is still in one cab only
  assert.deepEqual([c.last('p', 'out')?.why, c.state('q'), c.city.people.size], ['elsewhere', 'offer', 2]);
  c.city.take('q'), c.city.join('q');
  c.city.lost('q'), c.wait(120);
  c.city.join('q');
  assert.notEqual(c.state('q'), 'wait');
});
test('one pass is not in two cabs', () => {
  const c = open(1), paid = { until: c.t + DAY, which: 'x' };
  c.city.join('p', undefined, paid), c.city.take('p');
  c.city.join('friend', undefined, paid);
  assert.deepEqual([c.last('p', 'out')?.why, c.state('friend'), c.city.people.size], ['elsewhere', 'offer', 1]);
});
test('whoever goes to pay keeps the place for ten minutes, and after paying is in', () => {
  const c = open(1);
  c.drive('a');
  c.city.join('b'), c.city.join('d'), c.city.pay('b'), c.city.lost('b');
  c.wait(400);
  c.city.join('b'); // thought better of it
  assert.equal(c.last('b', 'wait')?.place, 1);
  c.city.pay('b'), c.city.lost('b'), c.wait(100), c.city.join('b', undefined, { until: c.t + DAY, which: 'x' });
  assert.equal(c.last('b', 'offer')?.licence, 21);
  c.city.pay('d'), c.city.lost('d'), c.wait(601);
  assert.equal(c.state('d'), undefined);
});
test('whoever pays on our own page is not offered anything behind it, and is first again when they come back', () => {
  const c = open(1);
  c.drive('a');
  c.city.join('b'), c.city.join('d'), c.city.pay('b', true), c.city.leave('a');
  assert.deepEqual([c.state('b'), c.state('d')], ['wait', 'offer']);
  c.wait(60);
  c.city.pay('b', false), c.city.leave('d');
  assert.equal(c.state('b'), 'offer');
  c.city.take('b'), c.city.join('e'), c.city.pay('e', true), c.wait(601), c.city.leave('b'); // has fallen asleep over it
  assert.equal(c.state('e'), 'offer');
});
test('whoever fell asleep at the till and drives after all has a free licence like any other, and keeps it for a minute', () => {
  const c = open(1);
  c.drive('a');
  c.city.join('b'), c.city.pay('b', true), c.wait(601), c.city.leave('a');
  c.city.take('b'), c.city.pay('b', false), c.city.join('d'); // the page tells of it too late
  assert.equal(c.state('b'), 'drive');
  c.city.lost('b'), c.wait(62);
  assert.deepEqual([c.state('b'), c.state('d')], [undefined, 'offer']);
});
test('those who never pay do not close the till for the others, and whoever has a pass needs no other place', () => {
  const c = open(1);
  for (let i = 0; i < 2000; i++) c.city.reserve(`x${i}`);
  assert.equal(c.city.reserve('p'), true);
  for (let i = 0; i < FULL; i++) c.city.join(`p${i}`, undefined, { until: c.t + DAY, which: `w${i}` });
  assert.deepEqual([c.city.reserve('q'), c.city.reserve('p0')], [false, true]);
});
test('while the radio is off nothing that is sent mentions it', () => {
  const c = open();
  c.drive('a', 'b'), c.city.join('c'), c.wait(100), c.city.leave('a');
  assert.ok(!/radio|air|talk/i.test(JSON.stringify(c.got)));
  c.city.change({ licences: 2, radio: 5, moderate: false, quiet: {} });
  assert.deepEqual(c.last('b', 'set'), { t: 'set', licences: 2, radio: 5 });
});
test('impossible jumps are not passed on, but a cab may be put back on the road', () => {
  const c = open();
  c.drive('a');
  const at = () => c.city.cabs()[0].slice(1, 3);
  c.city.at('a', [80, 45, 0, 3, 255, c.t]);
  assert.deepEqual(c.city.cabs()[0], [1, 80, 45, 0, 3, 63, 0]); // the page cannot say it is a ghost, or a finer cab
  c.city.at('a', [900, 900, 0, 0, 0, c.t]);
  assert.deepEqual(at(), [80, 45]);
  for (let i = 0; i < 9; i++) c.city.at('a', [900, 900, 0, 0, 0, c.t]);
  assert.deepEqual(at(), [900, 900]);
  for (const bad of [null, [1, 2], [NaN, 0, 0, 0, 0, 0], ['1', 2, 3, 4, 5, 6], [1e9, 0, 0, 0, 0, 0]]) c.city.at('a', bad);
  assert.deepEqual(at(), [900, 900]);
  c.wait(4);
  assert.equal(c.city.cabs()[0][5] & FLAG.idle, FLAG.idle);
});
test('a driver hears of the cabs nearby, and of all of them until we know where that driver is', () => {
  const c = open(3), who = () => c.city.nearby('a', c.city.cabs()).map((cab) => cab[0]);
  c.drive('a', 'b', 'c');
  c.city.at('b', [700, 0, 0, 0, 0, c.t]), c.city.at('c', [900, 0, 0, 0, 0, c.t]);
  assert.deepEqual(who(), [2, 3]);
  c.city.at('a', [0, 0, 0, 0, 0, c.t]);
  assert.deepEqual(who(), [1, 2]);
});
test('what is said about some of the cabs reads like any other list, also when there is none and no tram is late', () => {
  const cabs: Cab[] = [[1, 0, 0.25, -1.5, 3, 1, 40], [2, 700, 0, 0, 0, 0, 9999]], rest = { t: 'cabs', now: 5, near: true, trams: [[3, 512, 8.2, 14]] };
  for (const some of [cabs, cabs.slice(1), []]) assert.deepEqual(JSON.parse(telling(rest, cabs)(some)), { ...rest, cabs: some });
  assert.deepEqual(JSON.parse(telling({ t: 'cabs', trams: undefined }, cabs)(cabs)), { t: 'cabs', cabs });
});
test('a cab is seen by the others wherever there is a street, also at the far end of the southern suburbs', () => {
  const nodes: [number, number][] = ['map', 'south', 'dytika', 'attica'].flatMap((of) => JSON.parse(readFileSync(new URL(`../public/${of}/graph.json`, import.meta.url), 'utf8')).nodes);
  const last = (k: 0 | 1, way: 1 | -1) => nodes.reduce((a, b) => (b[k] * way > a[k] * way ? b : a)).map((n) => Math.round(n / 10)); // the files have tenths of a metre
  for (const [x, z] of [last(0, 1), last(0, -1), last(1, 1), last(1, -1)]) {
    const c = open();
    c.drive('a', 'b');
    c.city.at('a', [x, z, 0, 0, 0, c.t]), c.city.at('b', [x + 4, z, 0, 0, 0, c.t]);
    assert.deepEqual(c.city.cabs().map((cab) => cab.slice(1, 3)), [[x, z], [x + 4, z]], `at ${x}, ${z}`);
    assert.deepEqual(c.city.drivers.map((d) => d.at), [[x, z], [x + 4, z]]);
  }
});
test('an open palm goes through to the others as it came', () => {
  const c = open();
  c.drive('a', 'b');
  c.city.at('a', [80, 45, 0, 3, PALM.palm | FLAG.ride, c.t]);
  assert.equal(c.city.cabs()[0][5], PALM.palm | FLAG.ride);
});
test('the others see a finer cab for as long as the web says, and the next city knows it too', () => {
  const c = open(), fine = () => c.city.cabs().map((cab) => !!(cab[5] & FLAG.fine)), at = () => (c.city.at('a', [80, 45, 0, 3, 0, c.t]), c.city.at('b', [90, 45, 0, 3, 64, c.t]));
  c.city.join('a', undefined, { until: c.t + 48 * 3600e3, which: 'x', fine: c.t + 60e3 }), c.city.take('a');
  c.city.join('b', undefined, { until: c.t + 48 * 3600e3, which: 'y' }), c.city.take('b');
  at();
  assert.deepEqual(fine(), [true, false]);
  const next = open();
  next.city.load(JSON.parse(JSON.stringify(c.city.save())));
  assert.deepEqual(next.city.cabs().map((cab) => cab[5] & FLAG.fine), [64, 0]);
  c.wait(61), at();
  assert.deepEqual([fine(), c.state('a')], [[false, false], 'drive']); // the hours of the other one go on
});
test('a place comes with its age, whatever the page says about the time', () => {
  const c = open(), age = (when: number) => (c.city.at('a', [80, 45, 0, 0, 0, when]), c.city.cabs()[0][6]);
  c.drive('a');
  assert.deepEqual([age(c.t - 70), age(c.t + 5000), age(c.t - 60_000), age(0)], [70, 0, 1000, 1000]);
});
test('two who are offered a cab at the same time do not start on top of each other', () => {
  const c = open(3);
  c.city.join('a'), c.city.join('b');
  assert.notDeepEqual(c.last('a', 'offer')?.spawn, c.last('b', 'offer')?.spawn);
  c.city.take('a'), c.city.join('d');
  assert.equal(new Set(['a', 'b', 'd'].map((id) => c.last(id, 'offer')?.spawn[0])).size, 3); // a has not said yet where it is
});
test('a new driver starts near somebody, but not on top of anybody', () => {
  const place = (name: string): [number, number] => { const [, x, z] = SPAWNS.find((s) => s[0] === name)!; return [x, z]; };
  assert.equal(spawn([place('Ψυρρή')], () => 0)[0], 'Ομόνοια'); // Psyrri itself is taken
  assert.notEqual(spawn([place('Ομόνοια'), place('Ομόνοια'), place('Ομόνοια'), place('Ομόνοια')], () => 0)[0], 'Ψυρρή'); // enough of them there
  assert.equal(spawn([], () => 0.999)[0], SPAWNS.at(-1)![0]);
  assert.ok(spawn(SPAWNS.map(([, x, z]) => [x, z])));
});
test('starting places are round the centre, not in it, and fill up evenly', () => {
  for (const [name, x, z] of SPAWNS) assert.ok(Math.hypot(x, z) > 700 && Math.hypot(x, z) < 2600, name);
  const cabs: [number, number][] = [], seen = new Map<string, number>();
  for (let k = 0; k < 48; k++) { const [name, x, z] = spawn(cabs, () => (k * 0.618) % 1); seen.set(name, (seen.get(name) || 0) + 1), cabs.push([x + 60 + k, z]); } // each has driven off a little when the next one comes
  assert.ok(seen.size > SPAWNS.length - 3 && Math.max(...seen.values()) < 7, [...seen].join(' '));
});
test('a whole evening: never too many, never two with the same licence, first come first served', () => {
  const c = open(20);
  let n = 0, seed = 7;
  const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647, asked: string[] = [], came: string[] = [], until = new Map<string, number>();
  for (let s = 0; s < 6 * 3600; s++) {
    if (rnd() < 1 / 40) { const id = `p${n++}`; asked.push(id), c.city.join(id); }
    for (const p of [...c.city.people.values()]) {
      if (p.state === 'offer') c.city.take(p.id), came.push(p.id), until.set(p.id, s + 300 + rnd() * 2400);
      else if (p.state === 'drive') s > until.get(p.id)! ? c.city.leave(p.id) : s % 60 || c.city.alive(p.id);
    }
    c.wait(1);
    const held = [...c.city.people.values()].filter((p) => p.state !== 'wait').map((p) => p.licence);
    assert.ok(held.length <= 20 && new Set(held).size === held.length && held.every((l) => l >= 1 && l <= 20));
  }
  assert.ok(came.length > 100 && c.city.counts.waiting > 0);
  assert.deepEqual(came, asked.slice(0, came.length));
});
test('an admin sees who drives and can take a licence away, which goes to the next one', () => {
  const c = open(2), since = c.t;
  c.drive('a', 'b');
  c.city.join('d');
  c.wait(60), c.city.alive('b'), c.city.at('b', [812.345, -90.6, 1, 8.3, FLAG.ride, c.t]), c.wait(121), c.city.lost('b');
  assert.equal(c.city.drivers[1].away, false); // everybody is, for a moment, when a new version of the city takes over
  c.wait(4);
  assert.deepEqual(c.city.drivers, [{ id: 'a', licence: 1, since, at: null, h: 0, v: 0, ride: false, trip: null, idle: true, away: false, paid: false, payer: false, radio: false, quiet: 0 }, { id: 'b', licence: 2, since, at: [812, -91], h: 1, v: 8.3, ride: true, trip: null, idle: false, away: true, paid: false, payer: false, radio: false, quiet: 0 }]);
  c.city.out('a', 'admin');
  assert.deepEqual([c.last('a', 'out')?.why, c.last('d', 'offer')?.licence, c.city.drivers.length], ['admin', 1, 1]);
  c.city.out('nobody', 'admin'); // gone already
  assert.equal(c.city.drivers.length, 1);
});
test('an admin sees where a passenger got in and where they want to go, for as long as they are in the cab', () => {
  const c = open(2), trip = () => c.city.drivers[0].trip, at = (flags: number) => c.city.at('a', [10, 20, 0, 5, flags, c.t]), to = 'στο Θησείο';
  (c.city as unknown as { io: { street: unknown } }).io.street = (x: number, z: number) => `street at ${x} ${z}`;
  c.city.ride('a', [1, 2], [3, 4], to); // not here yet
  c.drive('a'), at(0), c.city.ride('a', [10.4, 19.6], [-1700.2, 300], to);
  assert.equal(trip(), null); // and the cab says that it is empty
  at(FLAG.ride);
  assert.deepEqual(trip(), { from: [10, 20], to: [-1700, 300], street: 'street at 10 20', name: to });
  const next = open(2);
  next.city.load(JSON.parse(JSON.stringify(c.city.save())));
  assert.deepEqual(next.city.drivers[0].trip, trip()); // a new version of the city knows it as well
  c.city.ride('a', undefined, undefined, undefined);
  assert.equal(trip(), null);
  for (const [from, to] of [[[1, 2], [3]], [['1', 2], [3, 4]], [[1, 2], [3, 1e9]], ['12', { 0: 1, 1: 2 }]]) c.city.ride('a', from, to, 'x'), assert.equal(trip(), null);
  c.city.ride('a', [1, 2], [3, 4], { no: 'name' }), assert.equal(trip()?.name, '');
  c.city.ride('a', [1, 2], [3, 4], 'x'.repeat(999)), assert.equal(trip()?.name.length, 120);
});
test('the queue is told how long it will take, and afterwards we know whether it was true', () => {
  const c = open(1), waited: unknown[] = [];
  (c.city as unknown as { io: { waited: unknown } }).io.waited = (...a: unknown[]) => waited.push(a);
  c.drive('a');
  c.city.join('b');
  assert.equal(c.last('b', 'wait')?.eta, undefined); // no past shifts to go by
  c.city.leave('b');
  c.city.shifts = Array.from({ length: 300 }, () => 8);
  c.wait(3), c.city.join('b');
  assert.deepEqual(c.last('b', 'wait')?.eta, [5, 10]);
  for (let i = 0; i < 7; i++) c.wait(60), c.city.alive('a');
  assert.deepEqual(c.last('b', 'wait')?.eta, [0, 5]);
  c.city.leave('a');
  assert.deepEqual(waited, [[1, [5, 10], 7]]);
  c.city.take('b'), c.city.leave('b'), c.city.join('e');
  assert.equal(waited.length, 1); // walked straight in
});
test('where many drive with a pass the queue is told nothing until the city has seen how it moves', () => {
  for (const [passes, tells] of [[1, true], [2, false]] as const) {
    const c = open(4);
    c.city.shifts = Array.from({ length: 300 }, (_, i) => 5 + (i % 40));
    for (let i = 0; i < 4; i++) c.city.join(`p${i}`, undefined, i < passes ? { until: c.t + DAY, which: `p${i}` } : undefined), c.city.take(`p${i}`);
    c.city.join('q'), c.wait(20);
    assert.equal(!!c.last('q', 'wait')?.eta, tells, `${passes} of 4`);
  }
});
test('how long somebody would wait who joins now: not at all where a place is free, and nobody knows where nobody gets in without a pass', () => {
  const c = open(2);
  c.drive('a');
  assert.deepEqual(c.city.next, { eta: [0, 0], got: 0, minutes: 0, pass: true, paid: 0 });
  c.city.join('p', undefined, { until: c.t + DAY, which: 'p' }), c.city.take('p');
  assert.deepEqual([c.city.next.eta, c.city.next.paid], [null, 1]);
  c.city.change({ licences: 9, members: true, radio: 0, moderate: false, quiet: {} } as never);
  assert.equal(c.city.next.eta, null);
});
test('the city notes who of the queue gets in and who gives up, and a new version of it knows that', () => {
  const c = open(1), noted = () => (c.city.save().pace as { in: number; left: number }[]).reduce((s, m) => [s[0] + m.in, s[1] + m.left], [0, 0]);
  c.drive('a');
  for (const id of ['b', 'd', 'e']) c.wait(1), c.city.join(id);
  for (let i = 0; i < 4; i++) c.wait(60), c.city.alive('a'); // long enough to have made up their mind
  c.city.leave('d'), c.wait(1);
  assert.deepEqual(noted(), [0, 1]);
  c.city.leave('a'), c.wait(1);
  assert.deepEqual(noted(), [1, 1]);
  c.city.join('f'), c.wait(1), c.city.leave('f'), c.wait(1);
  assert.deepEqual(noted(), [1, 1], 'whoever turns away at once is counted apart');
  assert.equal((c.city.save().pace as { gone: number }[]).reduce((s, m) => s + m.gone, 0), 1);
  const next = open(1);
  next.city.load(JSON.parse(JSON.stringify(c.city.save())));
  assert.deepEqual(next.city.save().pace, c.city.save().pace);
  c.city.change({ licences: 2, radio: 0, moderate: false, quiet: {} } as never);
  assert.deepEqual(noted(), [0, 0]);
});

/** a and b drive, d waits, and all three want to hear the radio. */
function radio() {
  const c = open(3);
  c.city.change({ licences: 3, radio: 5, moderate: false, quiet: {} });
  c.drive('a', 'b', 'c');
  c.city.join('d');
  for (const id of 'abd') c.city.radio(id, true);
  return { ...c, air: (id: string) => c.last(id, 'air')?.licence };
}
const SOME = new Uint8Array(404);
/** Others who wait and listen. */
const crowd = (c: ReturnType<typeof radio>, ids: string) => { for (const id of ids) c.city.join(id), c.city.radio(id, true); };
test('whoever holds the key again and again for nothing lets the others speak in between', () => {
  const c = radio(), hold = (secs: number, nothing = true) => {
    c.city.talk('a');
    const got = c.got.a.at(-1)!;
    if (got.t !== 'air' || got.licence !== 1) return got;
    for (let i = 0; i < secs; i++) c.city.sound('a', SOME), c.wait(1);
    return c.city.over('a'), c.city.held('a', nothing, secs), c.wait(2), 'spoke';
  };
  assert.deepEqual([hold(14), hold(2), hold(14)], ['spoke', 'spoke', 'spoke']); // two seconds do not count
  assert.deepEqual(hold(9), { t: 'busy', mum: 28 });
  c.city.talk('b'), assert.equal(c.air('d'), 2), c.city.over('b');
  c.wait(28), assert.equal(hold(9), 'spoke');
  c.wait(28), assert.deepEqual(hold(9), { t: 'busy', mum: 30 });
  c.wait(30), assert.deepEqual([hold(1, false), hold(9), hold(9)], ['spoke', 'spoke', 'spoke']); // a word is enough to begin anew
});
test('one speaks at a time, to those who want to hear it, the queue included', () => {
  const c = radio();
  c.city.talk('a');
  assert.deepEqual([c.air('a'), c.air('b'), c.air('c'), c.air('d')], [1, 1, undefined, 1]); // c never asked for it
  c.city.talk('b'), c.city.sound('b', SOME), c.city.sound('a', SOME);
  assert.deepEqual([c.last('b', 'busy'), c.heard], [{ t: 'busy' }, ['bd']]);
  c.city.over('b'); // not b's to end
  assert.equal(c.air('b'), 1);
  c.city.over('a');
  assert.deepEqual([c.air('a'), c.air('d')], [null, null]);
  c.city.talk('d'), c.city.talk('c');
  assert.deepEqual([c.air('b'), c.air('d')], [null, null]); // who waits only listens, and who has it off does not speak
  c.city.talk('b');
  assert.equal(c.air('a'), 2);
  c.city.radio('b', false);
  assert.equal(c.air('a'), null); // switched it off in the middle of a sentence
});
test('who drives is told how many others would hear them, once a second at most and only if it has changed', () => {
  const c = radio(), ears = (id: string) => c.last(id, 'set')?.ears, told = () => c.got.a.filter((m) => m.t === 'set' && m.ears !== undefined).length;
  assert.equal(ears('a'), undefined);
  c.wait(1);
  assert.deepEqual([ears('a'), ears('b'), ears('c'), ears('d')], [2, 2, 3, undefined]); // c has it off, but would be heard by three. d waits, and cannot speak
  assert.deepEqual(c.last('a', 'set'), { t: 'set', licences: 3, radio: 5, ears: 2 }); // all of it: a page from before reads the rest as ever
  c.city.radio('a', false), c.wait(5);
  assert.deepEqual([ears('a'), ears('b'), told()], [2, 1, 1]); // nothing new for a
  c.city.radio('a', true), c.city.mute('b', 1, true), c.wait(1);
  assert.deepEqual([ears('a'), ears('b')], [1, 2]); // b does not hear a any more
  c.city.lost('b'), c.wait(1);
  assert.deepEqual([ears('a'), ears('c')], [1, 2]);
  c.city.join('b'), c.wait(1);
  assert.equal(ears('b'), 2); // the page may be a new one: it hears it again
  for (let i = 0; i < 4; i++) c.wait(50), c.city.alive('a'), c.city.alive('c');
  assert.equal(ears('c'), 2); // b has not touched anything for minutes, and would not answer
  (c.city as unknown as { io: { ears: unknown } }).io.ears = () => 4;
  c.wait(1);
  assert.deepEqual([ears('a'), ears('c')], [5, 6]); // and those on the menu
  const next = open(3);
  next.city.load(JSON.parse(JSON.stringify(c.city.save()))), next.city.change({ licences: 3, radio: 5, moderate: false, quiet: {} }), next.city.join('a'), next.wait(1);
  assert.equal(next.last('a', 'set')?.ears, 0); // the others are still on their way
});
test('those who only listen, from the menu, hear all of it, and are not in the city', () => {
  const c = radio(), n = c.city.people.size;
  assert.equal(c.city.speaks(), null);
  c.city.talk('a');
  assert.deepEqual(c.city.speaks(), { t: 'air', licence: 1 });
  c.city.sound('a', SOME), c.city.over('a');
  assert.deepEqual([c.out, c.city.speaks(), c.city.people.size], [[{ t: 'air', licence: 1 }, SOME, { t: 'air', licence: null }], null, n]);
  c.city.change({ licences: 3, radio: 0, moderate: false, quiet: {} });
  c.city.talk('a'), c.city.sound('a', SOME);
  assert.equal(c.out.length, 3);
});
test('who tells of a check gets a star, and those who listen find it on their map', () => {
  const check = { id: 'check 1', what: 'check' as const, x: 0, z: 0, until: 1e9 }, mark = { id: 'check 1', what: 'check', x: 0, z: 0, licence: 1 };
  const c = open(9, 0, true, { there: (x) => (x < 40 ? [check] : []) }), on = (o: object) => c.city.change({ ...c.city.settings, radio: 1, ...o }), at = (id: string, x: number) => c.city.at(id, [x, 0, 0, 0, 0, c.t]), marks = (id: string) => c.got[id].filter((m) => m.t === 'set' && 'marks' in m).map((m) => (m as { marks: unknown }).marks);
  on({}), c.drive('a', 'b', 'c', 'd'), at('a', 0), at('b', 900), at('c', 900);
  for (const id of ['a', 'b', 'c']) c.city.radio(id, true);
  c.wait(3);
  assert.deepEqual([marks('a'), c.city.told({ id: 'a', licence: 1, at: c.t }, 'έχει μπλόκο')], [[], false], 'nobody writes down what is said: then it brings nothing');
  on({ moderate: true }), c.wait(3);
  assert.deepEqual([marks('a'), marks('b'), marks('d')], [[[]], [[]], []], 'now it does, for those who have it on');
  c.city.mute('c', 1, true), c.wait(1);
  assert.deepEqual([c.city.told({ id: 'b', licence: 2, at: c.t }, 'έχει μπλόκο'), c.city.told({ id: 'a', licence: 1, at: c.t }, 'έχει μπλόκο'), c.city.told({ id: 'a', licence: 1, at: c.t }, 'έχει μπλόκο')], [false, true, false]);
  assert.deepEqual(c.got.a.at(-1), { t: 'set', licences: 9, radio: 1, told: { what: 'check', ears: 1 } });
  c.wait(1);
  assert.deepEqual([marks('a').at(-1), marks('b').at(-1), marks('c')], [[mark], [mark], [[]]], 'whoever does not want to hear them sees nothing of it');
  const next = open(9, 0, false);
  next.city.load(JSON.parse(JSON.stringify(c.city.save()))), next.city.change(c.city.settings), next.city.join('b'), next.wait(1);
  assert.deepEqual(next.got.b.filter((m) => m.t === 'set' && 'marks' in m).at(-1), { t: 'set', licences: 9, radio: 1, marks: [mark] }, 'the next city says it anew');
  const { reports, ...old } = c.city.save();
  assert.ok(reports), open(9, 0, false).city.load(old);
  on({ moderate: true, thanks: 'off' }), c.wait(1);
  assert.deepEqual(marks('b').at(-1), null);
});
test('on the third channel a report is worth the same, but the same check brings one star on all channels together, and none where nobody hears it', () => {
  const [one, two] = [1, 2].map((n) => ({ id: `check ${n}`, what: 'check' as const, x: 900 + n * 100, z: 0, until: 1e9 })); // near each other: the city does not believe in jumps
  const c = open(9, 0, true, { there: (x) => [one, two].filter((k) => Math.abs(k.x - x) < 40) }), all = ['a', 'b', 'c'], go = (x: number) => { for (const id of all) c.city.at(id, [x, 0, 0, 0, 0, c.t]); c.wait(3); };
  c.city.change({ ...c.city.settings, radio: 1, moderate: true }), c.drive(...all);
  for (const id of all) c.city.radio(id, true, 2, true, true);
  c.city.veterans(['a', 'b']), c.city.channel('a', 3), go(1000);
  const tell = (id: string, channel: 1 | 3) => c.city.told({ id, licence: all.indexOf(id) + 1, at: c.t, channel }, 'έχει μπλόκο'), stars = () => all.map((id) => c.got[id].filter((m) => m.t === 'set' && m.told).length);
  assert.equal(tell('a', 3), false, 'alone there');
  c.city.channel('a', 1), c.wait(2), assert.equal(tell('a', 3), false, 'nor by going over to the others right after it');
  c.city.channel('a', 3), c.city.channel('b', 3), go(1000), assert.equal(tell('a', 3), true);
  c.city.channel('a', 1), c.wait(2);
  assert.deepEqual([tell('a', 1), tell('b', 3), tell('c', 1), stars()], [false, false, false, [1, 0, 0]], 'not again on the first, by them or anybody else');
  assert.deepEqual(all.map((id) => (c.got[id].findLast((m) => m.t === 'set' && 'marks' in m) as { marks: { id: string }[] }).marks.map((m) => m.id)), [['check 1'], ['check 1'], ['check 1']], 'and it is on the map of all of them');
  go(1100), assert.deepEqual([tell('c', 1), tell('b', 3), stars()], [true, false, [1, 0, 1]], 'and the other way round');
});
test('who tells of passengers at a taxi rank gets a star, and only the nearest empty cab finds it on the map', () => {
  const c = open(9, 0, true, { chance: () => 0 }), [s] = STANDS, ids = ['a', 'b', 'c', 'd'], at: Record<string, [number, number]> = { a: [20, FLAG.ride], b: [900, 0], c: [500, 0], d: [300, FLAG.ride] };
  const go = (secs: number) => { for (let i = 0; i < secs; i++) { for (const id of ids) for (let k = 0; k < 40; k++) c.city.at(id, [s.x + at[id][0], s.z, 0, 0, at[id][1], c.t]); c.city.queues(), c.wait(1); } };
  const last = (id: string) => { const m = c.got[id].filter((m) => m.t === 'set' && 'marks' in m).at(-1) as { marks: unknown; ranks?: unknown }; return [m.marks, m.ranks]; };
  c.city.change({ ...c.city.settings, radio: 1, moderate: true });
  for (const id of ids) c.city.join(id, undefined, null, true), c.city.take(id), c.city.radio(id, true);
  go(3), assert.deepEqual([last('a'), c.city.ranks.find((r) => r.key === s.key)?.folk], [[[], undefined], 1]);
  assert.ok(c.city.told({ id: 'a', licence: 1, at: c.t }, 'έχει κόσμο στην πιάτσα'));
  assert.deepEqual(c.got.a.at(-1), { t: 'set', licences: 9, radio: 1, told: { what: 'rank', ears: 3 } });
  const known = [[], [{ key: s.key }]];
  go(1), assert.deepEqual(ids.map(last), [known, known, [[], [{ key: s.key, n: 1, licence: 1 }]], known]);
  at.c = [0, FLAG.ride], go(1), assert.deepEqual([last('b'), last('c')], [[[], [{ key: s.key, n: 1, licence: 1 }]], known], 'c has a passenger now');
});
/** a has bought a pass, b was given one and c has none. All three drive and hear the radio. */
function speakers() {
  const c = open(3), until = c.t + 3600_000, rules = { licences: 3, radio: 5, moderate: false, quiet: {} }, to = (speak?: 'open' | 'paid' | 'closed') => c.city.change({ ...rules, ...(speak && { speak }) });
  to(), c.city.join('a', undefined, { until, which: 'bought', bought: true, at: 9 }), c.city.join('b', undefined, { until, which: 'given' }), c.city.join('c');
  for (const id of 'abc') c.city.take(id), c.city.radio(id, true);
  c.wait(3);
  const listen = () => [...'abc'].map((id) => c.last(id, 'set')?.listen);
  /** Who of them gets the channel, and gives it back. */
  const speak = () => [...'abc'].filter((id) => { c.city.talk(id); const has = c.city.voice === c.city.people.get(id)?.licence; c.city.over(id), c.wait(3); return has; }).join('');
  return { ...c, to, listen, speak };
}
test('in a city where only those who have paid may speak a present does not count, and all of them hear it', () => {
  const c = speakers();
  assert.deepEqual([c.speak(), c.listen()], ['abc', [undefined, undefined, undefined]]); // an older setting says nothing of it
  c.to('open');
  assert.equal(c.speak(), 'abc');
  c.to('paid');
  assert.deepEqual([c.listen(), c.speak()], [[undefined, 'paid', 'paid'], 'a']); // they are told at once
  c.city.talk('b');
  assert.deepEqual(c.got.b.slice(-2), [{ t: 'set', licences: 3, radio: 5, listen: 'paid' }, { t: 'busy' }]); // a page from before reads the last one
  c.city.talk('a'), c.city.sound('b', SOME), c.city.sound('a', SOME);
  assert.deepEqual(c.heard, ['bc']);
  assert.deepEqual([...'abc'].map((id) => c.city.drivers.find((d) => d.id === id)!).map((d) => [d.paid, d.payer]), [[true, true], [true, false], [false, false]]);
});
test('nobody but an admin speaks where it is closed, and whoever is speaking at that moment stops', () => {
  const c = speakers();
  c.city.talk('a'), c.city.sound('a', SOME), c.to('closed');
  assert.deepEqual([c.city.voice, c.got.a.slice(-2)], [null, [{ t: 'set', licences: 3, radio: 5, listen: 'closed' }, { t: 'air', licence: null }]]); // first why, then that it is over
  assert.deepEqual([c.speak(), c.listen()], ['', ['closed', 'closed', 'closed']]);
  assert.equal(c.city.base(), 3); // so many hear it
  c.to('paid');
  assert.equal(c.city.voice, BASE); // nothing cuts it off
  c.city.over(BASE), c.to('open');
  assert.deepEqual([c.speak(), c.listen()], ['abc', [undefined, undefined, undefined]]);
  c.to('closed'), c.city.change({ licences: 3, radio: 0, moderate: false, quiet: {}, speak: 'closed' });
  assert.deepEqual(c.last('a', 'set'), { t: 'set', licences: 3 }); // without a radio there is nothing to say
});
test('who buys a pass may speak within a second, and no longer when it is over, also not in the next city server', () => {
  const c = speakers(), p = (id: string) => c.city.people.get(id)!;
  c.to('paid');
  const was = p('b').paid!;
  c.city.books([], new Map([['b', { was, now: { ...was, bought: true as const } }]])), c.wait(1);
  assert.deepEqual([c.listen(), c.speak()], [[undefined, undefined, 'paid'], 'ab']);
  const next = open(3, c.t);
  next.city.load(JSON.parse(JSON.stringify(c.city.save()))), next.city.change(c.city.settings), next.city.join('a', undefined, { until: p('a').paid!.until, which: 'bought', at: 8 }), next.city.radio('a', true), next.city.talk('a');
  assert.equal(next.city.voice, p('a').licence); // the ticket of a page from before does not say that it was money, and the city knows better
  c.city.talk('a'), c.skip(3600_000), c.city.tick();
  assert.equal(c.city.voice, null);
  c.wait(1);
  assert.deepEqual([c.listen(), c.speak()], [['paid', 'paid', 'paid'], '']);
});
test('nobody keeps the radio: not by speaking on, by letting go without a word, or by leaving', () => {
  const c = radio();
  c.city.talk('a');
  for (let i = 0; i < 14; i++) c.city.sound('a', SOME), c.wait(1);
  assert.equal(c.air('b'), 1);
  c.city.sound('a', SOME), c.wait(1), c.city.sound('a', SOME), c.wait(1);
  assert.equal(c.air('b'), null);
  c.city.talk('a');
  assert.deepEqual(c.got.a.at(-1), { t: 'busy' }); // let others have a chance
  c.wait(2), c.city.talk('a');
  assert.equal(c.air('b'), 1);
  c.wait(2);
  assert.equal(c.air('b'), null);
  c.wait(2), c.city.talk('a'), c.city.lost('a');
  assert.equal(c.air('b'), null);
  c.city.talk('b'), c.city.leave('b');
  assert.equal(c.air('d'), null);
});
test('at the end of it the city says how uneven it came in', () => {
  const c = radio();
  c.city.talk('a'), c.wait(1); // the first word may take its time
  c.city.sound('a', SOME), c.city.sound('a', SOME), c.wait(1), c.city.sound('a', SOME), c.city.over('a');
  assert.deepEqual(c.last('b', 'air'), { t: 'air', licence: null, late: 1000 });
});
test('and when the same one speaks again it says so before the first word, also after a new version, until it has gone well for a while', () => {
  const c = radio(), says = (c: Pick<ReturnType<typeof open>, 'city' | 'wait' | 'skip' | 'last'>, gap: number) => {
    c.wait(3), c.city.talk('a');
    const m = c.last('b', 'air') as { late?: number };
    c.city.sound('a', SOME), c.skip(gap), c.city.sound('a', SOME), c.city.over('a');
    return m.late;
  };
  assert.deepEqual([says(c, 700), says(c, 100), says(c, 100)], [undefined, 700, 665]);
  c.wait(3), c.city.talk('b');
  assert.deepEqual(c.last('a', 'air'), { t: 'air', licence: 2 }); // nobody else pays for it
  c.city.over('b'), c.wait(3), c.city.talk('a'), c.city.radio('b', false), c.city.radio('b', true);
  assert.deepEqual([c.last('b', 'air'), c.city.speaks()], [{ t: 'air', licence: 1, late: 632 }, { t: 'air', licence: 1, late: 632 }]); // to whoever begins to listen in the middle as well
  c.city.over('a');
  const next = open(3, c.skip(1000), false);
  next.city.load(JSON.parse(JSON.stringify(c.city.save()))), next.city.change({ licences: 3, radio: 5, moderate: false, quiet: {} });
  for (const id of ['a', 'b']) next.city.join(id), next.city.radio(id, true);
  assert.equal(says(next, 100), 600);
  for (let i = 0; i < 60; i++) says(next, 100);
  assert.equal(says(next, 1450), 100);
  assert.equal(says(next, 100), 1200); // as long as anybody waits
});
test('a blow is passed on to the cab that was hit, if it stands right there', () => {
  const c = open();
  c.drive('a', 'b');
  const at = (id: string, x: number) => c.city.at(id, [x, 0, 0, 0, 0, c.t]);
  at('a', 0), at('b', 4.7);
  c.city.bump('a', 2, [3, 0], 99);
  assert.deepEqual(c.last('b', 'bump'), { t: 'bump', licence: 1, way: [1, 0], force: 30 });
  c.city.bump('a', 2, [1, 0], 5); // too soon
  c.wait(1), at('a', 0), at('b', 14);
  c.city.bump('a', 2, [1, 0], 5), c.city.bump('a', 1, [1, 0], 5), c.city.bump('a', 2, 'x', 5), c.city.bump('a', 2, [0, 0], 5), c.city.bump('zz', 2, [1, 0], 5);
  assert.equal(c.got.b.filter((m) => m.t === 'bump').length, 1);
  assert.equal(c.last('a', 'bump'), undefined);
});
test('the city says whose fault a crash was, the same to both, and to nobody who does not ask', () => {
  const asked: number[][] = [], c = open(2, 0, true, { blame: (a, b) => (asked.push([a.at(-1)!.x, b.at(-1)!.x, a.length, b.length]), { share: 1, why: 'behind' }) });
  c.drive('a', 'b');
  for (let k = 10; k >= 0; k--) c.city.at('a', [-k, 0, 0, 10, 0, c.t]), c.city.at('b', [4.7 - k * 0.5, 0, 0, 5, 0, c.t]), k && c.skip(100);
  c.city.bump('a', 2, [1, 0], 99, c.t - 200);
  assert.deepEqual(asked.map((l) => l.map((v) => v + 0)), [[0, 3.7, 11, 9]]); // b as a page saw it, a moment ago
  assert.deepEqual(c.last('b', 'bump'), { t: 'bump', licence: 1, way: [1, 0], force: 8, share: 0, why: 'behind' }); // no harder than the two can have met
  assert.deepEqual(c.last('a', 'fault'), { t: 'fault', licence: 2, force: 8, share: 1, why: 'behind' });
  c.city.bump('b', 1, [-1, 0], 5, c.t); // the other page has felt the same crash
  assert.deepEqual([asked.length, c.last('b', 'fault')?.share, c.last('a', 'bump')?.share], [1, 0, 1]);
  c.skip(1100), c.city.at('a', [0, 0, 0, 10, 0, c.t]), c.city.at('b', [4.7, 0, 0, 5, 0, c.t]);
  c.city.bump('b', 1, [-1, 0], 3, c.t); // they still push each other
  assert.deepEqual([asked.length, c.last('b', 'fault')?.share], [1, 0]);
  const heard = c.got.a.length;
  c.city.bump('a', 2, [1, 0], 6); // hard once more, and from a page from before
  assert.deepEqual([asked.length, c.got.a.length, c.last('b', 'bump')?.share], [2, heard, 0]);
  assert.ok(!JSON.stringify(c.city.save()).includes('behind'), 'nothing of it is handed over');
});
test('whoever was thrown into somebody by a hard blow does not pay for that one, and a moment later does again', () => {
  const c = open(3, 0, true, { blame: () => ({ share: 1, why: 'stood' }) });
  c.drive('a', 'b', 'c');
  const all = () => (c.city.at('a', [0, 0, 0, 10, 0, c.t]), c.city.at('b', [4.7, 0, 0, 0, 0, c.t]), c.city.at('c', [9.4, 0, 0, 0, 0, c.t]));
  const share = (id: string, licence: number, force: number) => (all(), c.city.bump(id, licence, [1, 0], force, c.t), c.last(id, 'fault')?.share);
  assert.equal(share('a', 2, 9), 1);
  c.skip(100);
  assert.deepEqual([share('b', 3, 8), c.last('c', 'bump')?.share], [0.5, 0.5]); // a red light: b stood there, and c behind it
  c.skip(1200);
  assert.equal(share('b', 1, 6), 0.5); // and back into a
  c.skip(5000);
  assert.equal(share('b', 3, 8), 1);
  c.skip(5000);
  assert.equal(share('a', 2, 3), 1);
  c.skip(100);
  assert.equal(share('b', 3, 8), 1); // a touch throws nobody
});

/** Two and more in a street where a drives into b with every blow, whoever is told to be at fault. */
function rough(ramming: 'on' | 'watch' | 'off', more: Partial<ConstructorParameters<typeof City>[0]> = {}) {
  const put: Rammed[] = [], counts: string[] = [], io = { blame: (a: Step[]) => ({ share: a.at(-1)!.v > 8 ? 1 : 0, why: 'behind' }), rammed: (r: Rammed) => void put.push(r), warned: () => 600, tally: (what: string) => void counts.push(what), ...more }, c = open(3, 0, true, io);
  c.city.change({ ...c.city.settings, ramming });
  const blow = (a: string, b: string, licence: number) => {
    c.wait(39);
    for (let k = 10; k >= 0; k--) c.city.at(a, [-k, 0, 0, 10, 0, c.t]), c.city.at(b, [4.7 - k * 0.5, 0, 0, 5, 0, c.t]), k && c.skip(100);
    for (const id of ['a', 'b', 'c']) c.city.alive(id);
    c.city.bump(a, licence, [1, 0], 9, c.t);
  };
  c.drive('a', 'b', 'c');
  return { ...c, put, counts, blow, settings: () => c.city.settings };
}
test('whoever goes on driving into one cab is warned, is written down, and the two drive through each other', () => {
  const c = rough('on');
  c.blow('a', 'b', 2);
  assert.deepEqual([c.last('a', 'fault')?.last, c.last('b', 'bump')?.last], [undefined, undefined]);
  c.blow('a', 'b', 2);
  assert.deepEqual([c.last('a', 'fault')?.last, c.last('b', 'bump')?.last, c.put.length], [600, undefined, 0]); // only the one who is warned reads it
  c.blow('a', 'b', 2);
  assert.deepEqual([c.put.map((p) => [p.id, p.licence, p.kind, p.hits.length, p.mild]), c.counts], [[['a', 1, 'same', 3, false]], ['warned', 'apart']]);
  assert.deepEqual([c.last('a', 'fault')?.apart, c.last('b', 'bump')?.apart, c.last('a', 'set')?.apart, c.last('b', 'set')?.apart, c.last('c', 'set')?.apart], [true, true, [[2, 600]], [[1, 600]], undefined]);
  const heard = c.got.b.filter((m) => m.t === 'bump').length;
  c.blow('a', 'b', 2);
  assert.equal(c.got.b.filter((m) => m.t === 'bump').length, heard, 'nothing gets through any more');
  c.blow('c', 'b', 2);
  assert.equal(c.got.b.filter((m) => m.t === 'bump').length, heard + 1, 'but others do');
});
test('a page that is opened anew hears through whom it drives, and all are solid again when it is over', () => {
  const c = rough('on');
  for (let i = 0; i < 3; i++) c.blow('a', 'b', 2);
  c.city.join('b'), c.wait(1);
  assert.equal(c.last('b', 'set')?.apart?.[0][0], 1);
  const { city } = open(3);
  city.load(JSON.parse(JSON.stringify(c.city.save()))); // a restart
  assert.equal(city.save().rams.through.length, 1);
  for (let i = 0; i < 62; i++) c.wait(10), ['a', 'b', 'c'].forEach((id) => (c.city.join(id), c.city.alive(id)));
  assert.deepEqual([c.city.save().rams.through.length, c.last('b', 'set')?.apart ?? []], [0, []]);
});
test('watching puts nobody out and warns nobody, and off does nothing at all', () => {
  const c = rough('watch');
  for (let i = 0; i < 3; i++) c.blow('a', 'b', 2);
  assert.deepEqual([c.put.map((p) => p.mild), c.counts, c.got.a.some((m) => 'last' in m)], [[true], ['apart'], false]);
  c.city.change({ ...c.settings(), ramming: 'off' }), c.wait(1);
  assert.deepEqual([c.last('a', 'set')?.apart ?? [], c.city.save().rams.through], [[], []]);
  const off = rough('off');
  for (let i = 0; i < 5; i++) off.blow('a', 'b', 2);
  assert.deepEqual([off.put, off.counts], [[], []]);
});
test('through a cab that keeps the street shut everybody drives, until it moves on or an admin has switched that off', () => {
  const c = rough('watch'), idle = () => [!!(c.city.cabs().find((o) => o[0] === 1)![5] & FLAG.idle), c.city.wheels().find((w) => w.id === 'a')!.here];
  c.blow('a', 'b', 2);
  assert.deepEqual(idle(), [false, true]);
  c.city.pass(new Set(['a'])), c.city.pass(new Set(['a']));
  assert.deepEqual([idle(), c.counts], [[true, false], ['blocked']]);
  c.city.change({ ...c.settings(), ramming: 'off' });
  assert.deepEqual(idle(), [false, true]);
  c.city.change({ ...c.settings(), ramming: 'watch' }), c.city.pass(new Set());
  assert.deepEqual(idle(), [false, true]);
});
test('friends may do to each other what they like', () => {
  const c = rough('on');
  c.city.mates({ friends: [{ of: 'a', is: 'b' }, { of: 'b', is: 'a' }], asks: [], blocked: [] } as never);
  for (let i = 0; i < 5; i++) c.blow('a', 'b', 2);
  assert.deepEqual([c.put, c.counts], [[], []]);
});
test('whoever has lost their cab for it reads until when and what comes next, does not get in again, and does as soon as it is over', () => {
  const c = rough('on'), until = c.t + 600_000;
  c.city.change({ ...c.settings(), parked: { a: until } });
  assert.deepEqual([c.last('a', 'out'), c.hung.at(-1), c.state('a')], [{ t: 'out', why: 'rammed', until, next: 600 }, 'a', undefined]);
  c.city.join('a');
  assert.deepEqual([c.state('a'), c.last('a', 'out')?.why], [undefined, 'rammed']);
  c.city.change({ ...c.settings(), banned: { a: until * 2 } }), c.city.join('a');
  assert.deepEqual(c.last('a', 'out'), { t: 'out', why: 'admin', until: until * 2 }); // a ban goes before it
  c.city.change({ ...c.settings(), banned: {} }), c.wait(601), c.city.join('a');
  assert.notEqual(c.state('a'), undefined);
  c.city.change({ ...c.settings(), ramming: 'watch', parked: { b: c.t + 600_000 } });
  assert.equal(c.state('b'), 'drive'); // switched back to watching, all may drive
});
test('whoever is muted by one is not heard by that one, and by ten is off the air for ten minutes', () => {
  const c = radio();
  c.city.radio('c', true);
  c.city.mute('b', 1, true), c.city.talk('a'), c.city.sound('a', SOME);
  assert.deepEqual([c.air('b'), c.air('d'), c.heard.at(-1)], [undefined, 1, 'cd']);
  crowd(c, 'efghijk');
  for (const id of 'bbcdefghij') c.city.mute(id, 1, true); // twice the same one is one
  assert.equal(c.air('k'), 1);
  c.city.mute('k', 1, true);
  assert.deepEqual([c.last('a', 'air')?.licence, c.last('a', 'quiet')], [null, { t: 'quiet', secs: 600, mutes: true }]);
  const drive = (secs: number) => { for (let i = 0; i < secs; i += 50) c.wait(50), ['a', 'b', 'c'].forEach((id) => c.city.alive(id)); };
  drive(300), c.city.talk('a');
  assert.deepEqual(c.last('a', 'quiet'), { t: 'quiet', secs: 300, mutes: true });
  drive(350), c.city.mute('b', 1, false), c.city.talk('a');
  assert.deepEqual([c.air('a'), c.air('b')], [1, 1]);
});
test('whoever has muted somebody and left does not count any more, and nothing of it is handed on for ever', () => {
  const c = radio(), kept = () => { const { enough, quiet } = c.city.save(); return [enough.map(([whom, who]) => [whom, who.join('')]), quiet.length]; };
  c.city.radio('c', true);
  crowd(c, 'efghijk');
  for (const id of 'bcdefghij') c.city.mute(id, 1, true);
  c.city.lost('b'), c.wait(30);
  assert.deepEqual(kept(), [[['a', 'bcdefghij']], 0]); // may be back in a moment
  c.wait(31), c.city.mute('k', 1, true); // nine who are here, and one who was
  assert.deepEqual([kept(), c.last('a', 'quiet')], [[[['a', 'cdefghijk']], 0], undefined]);
  for (const id of 'cdefghijk') c.city.mute(id, 1, false);
  c.city.mute('d', 3, false), c.wait(1);
  assert.deepEqual(kept(), [[], 0]);
  c.city.join('b'), c.city.radio('b', true);
  for (const id of 'bcdefghijk') c.city.mute(id, 1, true);
  assert.deepEqual([kept(), c.last('a', 'quiet')?.secs], [[[], 1], 600]);
  c.wait(601);
  assert.deepEqual(kept(), [[], 0]);
});
test('an admin keeps somebody out of the city: at once, whatever they have paid, and until the time is over', () => {
  const c = radio(), set = { licences: 3, radio: 5, moderate: false, quiet: {} }, until = c.t + 3600_000, why = { t: 'out', why: 'admin', until };
  c.city.talk('a');
  c.city.change({ ...set, banned: { a: until, z: until } });
  assert.deepEqual([c.last('a', 'out'), c.air('b'), c.city.drivers.map((d) => d.id)], [why, null, ['b', 'c']]);
  c.city.join('a'), c.city.join('z', undefined, { until: c.t + 86400e3, which: 'p1' });
  assert.deepEqual([c.last('a', 'out'), c.last('z', 'out'), c.city.counts.waiting, c.city.reserve('z'), c.city.reserve('y')], [why, why, 0, false, true]);
  c.city.change({ ...set, banned: { a: until, z: until, y: EXTREME } }), c.city.join('y');
  assert.deepEqual(c.last('y', 'out'), { t: 'out', why: 'extreme', until: EXTREME, who: 'y' }, 'who is kept out for extremism reads that');
  c.wait(3601), c.city.join('a'); // nobody has to let them in again
  assert.equal(c.last('a', 'offer')?.t, 'offer');
  c.city.change({ ...set, banned: { a: c.t + 3600_000 } }), c.city.change(set), c.city.join('a');
  assert.equal(c.last('a', 'offer')?.t, 'offer');
  c.city.out('b', 'admin');
  assert.deepEqual(c.last('b', 'out'), { t: 'out', why: 'admin' }); // only their licence is gone
  c.city.refuse('new', until);
  assert.deepEqual([c.last('new', 'out'), c.city.people.has('new')], [{ t: 'out', why: 'near', until }, false]); // from the address of such a one
});
test('whoever presses the key while the AI has them off the air hears that it was the AI, also from the next city, and not when an admin has made it longer', () => {
  const c = radio(), from = c.t, rules = { licences: 3, radio: 5, moderate: true, quiet: { a: from + 3600_000 - 20 } }, why = (of: typeof c | ReturnType<typeof open>) => (of.city.talk('a'), of.last('a', 'quiet'));
  c.city.struck('a', 3600), c.city.struck('b', 1), c.city.change(rules);
  assert.deepEqual(why(c), { t: 'quiet', secs: 3600, ai: true });
  c.wait(60);
  assert.deepEqual(c.city.save().ai.map(([id]) => id), ['a'], 'and whose time is over is forgotten');
  const next = open(3, from + 60_000, false);
  next.city.load(JSON.parse(JSON.stringify(c.city.save()))), next.city.change(rules), next.city.join('a'), next.city.radio('a', true);
  assert.deepEqual(why(next), { t: 'quiet', secs: 3540, ai: true });
  c.city.change({ ...rules, quiet: { a: from + 86460_000 } });
  assert.deepEqual(why(c), { t: 'quiet', secs: 86400 });
  c.city.change({ ...rules, quiet: { a: MINOR } });
  assert.deepEqual(why(c), { t: 'quiet', secs: Math.ceil((MINOR - from - 60_000) / 1000), young: true, who: 'a' }, 'who has said that they are a child sees the kind sign again, with where to write');
  c.city.change({ ...rules, quiet: { a: shelter(from + 86460_000) } });
  assert.deepEqual(why(c), { t: 'quiet', secs: 86401, guard: true, who: 'a' }, 'and whom an admin protects reads that');
  c.city.change({ ...rules, quiet: { a: EXTREME } });
  assert.deepEqual(why(c), { t: 'quiet', secs: Math.ceil((EXTREME - from - 60_000) / 1000), extreme: true, ai: true, who: 'a' }, 'and who is gone for extremism reads that');
  const { ai, ...older } = c.city.save();
  open(3).city.load(older); // the one before does not know of it
});
test('somebody new from the address of one who has just been cut off only listens for a while, and is told until when and nothing else', () => {
  const c = radio(), rules = { licences: 3, radio: 5, moderate: true, quiet: {} }, talk = () => (c.city.talk('a'), c.last('a', 'quiet'));
  c.city.waits = new Map([['a', c.t + 1500_000]]);
  assert.deepEqual([talk(), c.air('b')], [{ t: 'quiet', secs: 1500, later: true }, undefined]);
  c.city.change({ ...rules, quiet: { a: c.t + 60_000 } });
  assert.deepEqual(talk(), { t: 'quiet', secs: 60 }, 'what they have done themselves comes first');
  c.city.change({ ...rules, speak: 'closed' }), talk();
  assert.equal(c.last('a', 'busy')?.t, 'busy', 'nobody is promised that it opens while it is closed for all');
  c.city.change(rules), c.skip(1500_000), talk();
  assert.equal(c.air('b'), 1);
});
test('the others at the wheel who have the radio on read how many were cut, for how long and why, but not who, and at most once a minute', () => {
  const c = radio(), told = () => Object.fromEntries(Object.entries(c.got).map(([id, got]) => [id, got.splice(0).flatMap((m) => (m.t === 'set' && (m.cuts || m.cut) ? [m.cuts || m.cut] : []))]).filter(([, cuts]) => (cuts as unknown[]).length));
  const wait = (secs: number) => { c.skip(secs * 1000), c.city.tick(); };
  c.city.radio('c', true), c.city.radio('b', false), told();
  c.city.struck('a', 3600, 'attack');
  assert.deepEqual(c.lost.splice(0), [{ cuts: { n: 1, secs: 3600, kind: 'attack' } }], 'and so does whoever only listens');
  assert.deepEqual(told(), { c: [{ n: 1, secs: 3600, kind: 'attack' }] }); // not a itself, not b who has it off, not d in the queue
  c.city.radio('b', true), wait(20), c.city.struck('c', 3600, 'attack'), c.city.struck('b', 43_200, 'attack');
  assert.deepEqual(told(), {}, 'not yet');
  wait(41);
  assert.deepEqual(told(), { a: [{ n: 2, secs: 43_200, most: true, kind: 'attack' }], b: [{ n: 1, secs: 3600, kind: 'attack' }], c: [{ n: 1, secs: 43_200, kind: 'attack' }] }, 'and then together, and nobody of themselves');
  wait(61), c.city.struck('b', 70 * 365 * 86400), wait(5);
  assert.deepEqual(told(), {}, 'of a child nobody hears');
  c.city.struck('b', 70 * 365 * 86400, 'extreme'), c.city.struck('b', 70 * 365 * 86400, 'extreme');
  assert.deepEqual(c.lost, [{ cuts: { n: 2, secs: 43_200, most: true, kind: 'attack' } }, { cut: 'extreme' }], 'all of them, and nothing of the child');
  assert.deepEqual(told(), { a: ['extreme'], c: ['extreme'] }, 'that somebody is gone for good for extremism has a line of its own');
});
test('of whom an admin takes off the radio the others read as well, and of a strike only once', () => {
  const c = radio();
  let t = c.t;
  const told = () => c.got.b.splice(0).flatMap((m) => (m.t === 'set' && m.cuts ? [m.cuts] : [])), day = 86_400_000;
  const quiet = (id: string, until: number) => (c.city.change({ ...c.city.settings, quiet: { ...c.city.settings.quiet, [id]: until } }), c.city.silenced(id, until)), wait = (secs: number) => ((t += secs * 1000), c.skip(secs * 1000), c.city.tick());
  quiet('a', t + day), wait(1);
  assert.deepEqual(told(), [], 'it may still be a strike');
  wait(3);
  assert.deepEqual(told(), [{ n: 1, secs: 86_400 }]);
  wait(61), quiet('c', t + 3_600_000), c.city.struck('c', 3600, 'hate'), quiet('c', t + 3_600_000), wait(70), wait(70);
  assert.deepEqual(told(), [{ n: 1, secs: 3600, kind: 'hate' }]);
  quiet('a', t + 2 * day), quiet('a', 0), quiet('d', t + day), quiet('c', MINOR), quiet('b', shelter(t + day)), wait(70);
  assert.deepEqual(told(), [], 'taken back, somebody who does not drive, a child, and one who may be');
});
test('an admin takes one driver off the air, or all of them, at once', () => {
  const c = radio();
  c.city.talk('a');
  c.city.change({ licences: 3, radio: 5, moderate: false, quiet: { a: c.t + 3600_000 } });
  assert.equal(c.air('b'), null);
  c.wait(3), c.city.talk('a');
  assert.ok(c.last('a', 'quiet')!.secs > 3000), assert.equal(c.last('a', 'quiet')!.mutes, undefined); // an admin, not the others
  c.city.talk('b');
  c.city.change({ licences: 3, radio: 0, moderate: false, quiet: {} });
  assert.deepEqual([c.air('d'), c.last('d', 'set')], [null, { t: 'set', licences: 3 }]);
  const before = JSON.stringify(c.got);
  c.city.radio('a', true), c.city.talk('a'), c.city.sound('a', SOME), c.city.mute('a', 2, true), c.city.over('a');
  assert.equal(JSON.stringify(c.got), before); // as if there had never been one
});
/** Drivers with the radio on, whose pages know that there may be two channels, and that a turn may take a moment. */
function talkers(ids: string, old = '') {
  const c = open(ids.length);
  c.city.change({ licences: ids.length, radio: 5, moderate: true, quiet: {} });
  c.drive(...ids);
  for (const id of ids) c.city.radio(id, true, 2, !old.includes(id));
  const step = (ms: number) => { for (let i = 0; i < ms; i += 100) c.skip(100), c.city.turns(); }, speaks = (id: string) => c.city.speaks(c.city.people.get(id)!.channel)?.licence === c.city.people.get(id)!.licence;
  /** Holds the key for so long, and says whether anybody heard it. */
  const say = (id: string, secs = 5) => {
    c.city.talk(id);
    if (!speaks(id)) return false;
    for (let i = 0; i < secs; i++) c.city.sound(id, SOME), c.wait(1);
    return c.city.over(id), true;
  };
  /** Everybody says something in turn, until so many seconds have passed. gap: between two of them. */
  const chat = (who: string, secs: number, gap: number) => { for (let i = 0, t = 0; t < secs; i++, t += 5 + gap) say(who[i % who.length]), c.wait(gap); };
  return { ...c, get t() { return c.t; }, step, speaks, say, chat, on: (id: string) => c.city.people.get(id)?.channel };
}
test('who speaks a lot lets somebody go first who has tried in vain, for a moment and only then', () => {
  const c = talkers('abcd');
  c.say('a', 14), c.wait(3), c.say('a', 14), c.wait(3), c.say('b', 5), c.step(500);
  c.city.talk('a');
  assert.ok(c.speaks('a'), 'nobody else has wanted to: not a moment is lost');
  c.wait(1), c.city.sound('a', SOME), c.city.want('c'), c.city.over('a'), c.wait(3), c.say('b', 5), c.step(500);
  const told = c.got.a.length;
  c.city.talk('a');
  assert.deepEqual([c.city.voice, c.got.a.length], [null, told], 'c wants to: a waits, and reads nothing about it');
  c.step(400), c.city.talk('c');
  assert.deepEqual([c.speaks('c'), c.got.a.slice(told)], [true, [{ t: 'air', licence: 3, fine: true }, { t: 'busy' }]], 'c gets it at once');
  c.city.over('c'), c.step(500), c.city.talk('a');
  assert.ok(c.speaks('a'), 'c has had a turn');
});
test('whoever has let somebody go first is not asked to do so again before they have spoken', () => {
  const c = talkers('abcd'), late = (who: string) => (c.say('b', 1), c.city.want(who), c.step(300), c.city.talk('a'), !c.speaks('a'));
  c.say('a', 14), c.wait(3), c.say('a', 14), c.wait(3);
  assert.ok(late('c')), assert.ok(c.say('c', 2)), c.wait(1);
  assert.equal(late('d'), false, 'd wants to as well, but it is their turn');
  c.wait(1), c.city.over('a'), c.wait(3), assert.ok(late('d'), 'and after that it begins anew');
});
test('whoever got their turn after a wait is heard for longer than they hold the key, and nobody else can press before that: they do not get the next one as well', () => {
  const c = talkers('abcd');
  c.say('a', 14), c.wait(3), c.say('a', 14), c.wait(3);
  c.city.talk('a'); // the page had kept 1.6 seconds of it, and all of that comes now
  for (let i = 0; i < 16; i++) c.city.sound('a', SOME);
  for (let i = 0; i < 20; i++) c.skip(100), c.city.sound('a', SOME);
  c.city.want('c'), c.city.over('a'), c.step(2100), c.city.talk('a');
  assert.deepEqual([c.city.voice, c.got.a.at(-1)], [null, { t: 'busy' }], 'two seconds after they let go is half a second after they were heard');
  c.city.talk('c'), assert.ok(c.speaks('c'));
});
test('nobody is heard for longer than a turn lasts, however much their page sends', () => {
  const c = talkers('ab'), n = c.heard.length;
  c.city.talk('a');
  for (let i = 0; i < 900; i++) c.city.sound('a', SOME);
  assert.equal(c.heard.length - n, 180);
});
test('and if nobody comes they speak all the same, a moment later, and nobody waits for more than that', () => {
  const c = talkers('abcd'), much = () => { c.say('a', 14), c.wait(3), c.say('a', 14), c.wait(3), c.say('b', 5), c.city.want('c'); };
  much(), c.step(600), c.city.talk('a');
  c.step(1000), assert.equal(c.city.voice, null);
  c.step(300), assert.ok(c.speaks('a'), 'at most 1.8 seconds after the last one');
  c.city.over('a'), c.wait(3), c.say('b', 1), c.wait(2), c.city.talk('a');
  assert.ok(c.speaks('a'), 'it has been free for longer than that: they are not kept');
  c.city.over('a'), c.wait(21), c.say('b', 1), c.step(300), c.city.talk('a');
  assert.ok(c.speaks('a'), 'c tried long ago');
  c.city.over('a'), c.wait(300), c.say('b', 1), c.city.want('c'), c.step(300), c.city.talk('a');
  assert.ok(c.speaks('a'), 'and what they said five minutes ago counts no more');
});
test('whoever cannot speak, or speaks nearly as much, keeps nobody waiting', () => {
  const c = talkers('abcd'), late = (id: string) => { c.say('b', 1), c.city.want(id), c.step(300), c.city.talk('a'); const at_once = c.speaks('a'); c.step(2000), c.city.over('a'), c.wait(3); return !at_once; };
  c.say('a', 14), c.wait(3), c.say('a', 14), c.wait(3);
  assert.equal(late('c'), true);
  c.city.radio('c', false), assert.equal(late('c'), false), c.city.radio('c', true, 2, true);
  c.city.change({ ...c.city.settings, quiet: { c: c.t + 1e6 } }), assert.equal(late('c'), false), c.city.change({ ...c.city.settings, quiet: {} });
  c.city.want('c'), c.city.lost('c'), c.say('b', 1), c.step(300), c.city.talk('a'), assert.ok(c.speaks('a')), c.city.over('a'), c.wait(3), c.city.join('c'), c.city.radio('c', true, 2, true);
  c.say('d', 14), c.wait(3), c.say('d', 3), c.wait(3), assert.equal(late('d'), false, 'd has spoken for more than half of it');
});
test('nor does somebody new who only listens for now, because somebody else at their address was cut off', () => {
  const c = talkers('abc'), free = () => (c.city.want('c'), c.say('b', 1), c.step(300), c.city.talk('a'), c.speaks('a'));
  c.say('a', 14), c.wait(3), c.say('a', 14), c.wait(3);
  c.city.waits = new Map([['c', c.t + 1e6]]), assert.equal(free(), true);
  c.city.over('a'), c.wait(3), c.city.waits = new Map(), assert.equal(free(), false);
});
test('a page from before is never kept waiting: it would not know why nobody answers', () => {
  const c = talkers('abc', 'a');
  c.say('a', 14), c.wait(3), c.say('a', 14), c.wait(3), c.say('b', 5), c.city.want('c'), c.step(300), c.city.talk('a');
  assert.ok(c.speaks('a'));
});
test('of two who let others go first it is the one who has spoken less, and the other hears that they were too late', () => {
  const c = talkers('abcd');
  for (const [id, n] of [['a', 3], ['b', 2]] as const) for (let i = 0; i < n; i++) c.say(id, 14), c.wait(3);
  c.say('d', 2), c.city.want('c'), c.step(300), c.city.talk('a'), c.city.talk('b'), c.city.talk('a');
  assert.equal(c.city.voice, null);
  c.step(1600);
  assert.deepEqual([c.city.voice, c.got.a.at(-1), c.got.a.filter((m) => m.t === 'busy').length], [2, { t: 'busy' }, 1]);
});
test('whoever waits for their turn and is gone, cut off or on the other channel by then does not get it', () => {
  const gone = { lost: (c) => c.city.lost('a'), leave: (c) => c.city.leave('a'), over: (c) => c.city.over('a'), off: (c) => c.city.radio('a', false), page: (c) => c.city.join('a'), base: (c) => c.city.base(), mutes: (c) => c.city.struck('a', 300, 'attack'), quiet: (c) => c.city.change({ ...c.city.settings, quiet: { a: c.t + 60_000 } }) } satisfies Record<string, (c: ReturnType<typeof talkers>) => unknown>;
  for (const [how, f] of Object.entries(gone)) {
    const c = talkers('abcd');
    c.say('a', 14), c.wait(3), c.say('a', 14), c.wait(3), c.say('b', 5), c.city.want('c'), c.step(300), c.city.talk('a');
    f(c), c.step(2000);
    assert.equal(c.city.voice, how === 'base' ? BASE : null, how);
    if (how === 'base') assert.deepEqual(c.got.a.slice(-2), [{ t: 'air', licence: BASE }, { t: 'busy' }]);
    if (how === 'quiet') assert.equal(c.got.a.filter((m) => m.t === 'quiet').length, 1, 'and hears why');
  }
});
test('the second channel opens when the first is full, and closes when one is enough, but not at once and not while somebody is there', () => {
  const c = talkers('abcdefgh'), channels = () => [...'ah'].map((id) => c.last(id, 'set')?.channel);
  c.chat('abcdef', 290, 5);
  assert.deepEqual([!!c.city.two, channels()], [false, [undefined, undefined]], 'half of the time is an ordinary evening');
  const { of: [one, two], opens } = c.city.fill; // what /admin shows of it
  assert.deepEqual([one.full > 0.4 && one.full < opens.full, one.voices, two, opens], [true, 6, { full: 0, voices: 0 }, { full: TURN.full, voices: TURN.voices }]);
  c.wait(TURN.span / 1000), c.chat('abc', 360, 1); // the pause: the six from before do not count any more
  assert.equal(!!c.city.two, false, 'three who talk a lot are not a crowd');
  c.chat('abcdef', 290, 1);
  assert.deepEqual([!!c.city.two, channels(), c.on('a')], [true, [1, 1], 1], 'and everybody stays where they are');
  assert.ok(c.city.fill.of[0].full >= TURN.full);
  c.city.channel('h', 2);
  assert.deepEqual([c.on('h'), c.got.h.at(-1)], [2, { t: 'set', licences: 8, radio: 5, channel: 2, ears: 0 }]);
  c.wait(Math.floor((c.city.save().second + TURN.least - c.t) / 1000) - 5);
  assert.equal(!!c.city.two, true, 'silent for minutes, but it has only just opened');
  c.city.talk('h'), c.city.sound('h', SOME);
  for (let i = 0; i < 14; i++) c.wait(1), c.city.sound('h', SOME);
  assert.ok(c.city.two && c.speaks('h'), 'nobody is cut off');
  c.city.over('h'), c.wait(50), assert.equal(!!c.city.two, true, 'and somebody may answer');
  c.wait(15);
  assert.deepEqual([!!c.city.two, c.on('h'), channels()], [false, 1, [undefined, undefined]]);
});
test('on two channels two speak at a time, and each hears their own', () => {
  const c = talkers('abcd');
  c.city.change({ ...c.city.settings, second: 'on' }), c.wait(1);
  c.city.channel('c', 2), c.city.channel('d', 2), c.wait(1);
  assert.deepEqual([...'abcd'].map((id) => c.last(id, 'set')?.ears), [1, 1, 1, 1]);
  c.heard.length = c.out.length = 0;
  c.city.talk('a'), c.city.talk('c'), c.city.talk('b'), c.city.talk('d'), c.city.sound('a', SOME), c.city.sound('c', SOME);
  assert.deepEqual([c.heard, c.last('b', 'air')?.licence, c.last('d', 'air')?.licence, c.got.b.at(-1), c.got.d.at(-1)], [['b', 'd'], 1, 3, { t: 'busy' }, { t: 'busy' }]);
  c.city.over('c'), c.wait(1);
  assert.deepEqual([c.last('b', 'air')?.licence, c.last('d', 'air')?.licence, c.spoken.map((s) => [s.licence, s.channel])], [1, null, [[3, 2]]]);
  c.city.sound('a', SOME), c.city.channel('d', 1);
  assert.deepEqual(c.got.d.slice(-2), [{ t: 'set', licences: 4, radio: 5, channel: 1, ears: 2 }, { t: 'air', licence: 1 }], 'whoever goes over hears who speaks there');
  c.city.channel('a', 2);
  assert.deepEqual([c.city.voice, c.last('b', 'air'), c.spoken.at(-1)?.channel, c.on('a')], [null, { t: 'air', licence: null, late: 1000 }, 1, 2], 'and whoever does so while they speak has finished');
  c.city.channel('a', 3), c.city.channel('a', '1'), c.city.channel('a', null);
  assert.equal(c.on('a'), 2);
});
/** a and b have driven for long, and their pages know of the third channel. */
function elders(ids = 'abcd', who = 'ab') {
  const c = talkers(ids);
  for (const id of ids) c.city.radio(id, true, 2, true, true);
  c.city.veterans([...who, 'nobody']), c.wait(1);
  return c;
}
test('whoever has driven for long has a third channel, however few they are and whether there is a second or not', () => {
  const c = elders();
  assert.deepEqual([c.got.a.flatMap((m) => (m.t === 'set' && m.third ? [[m.third, m.channel]] : []))[0], c.got.a.findLast((m) => m.t === 'set' && m.elders !== undefined), c.got.c.some((m) => m.t === 'set' && 'third' in m), c.city.younger], [[1, undefined], { t: 'set', licences: 4, radio: 5, third: 1, ears: 3, elders: 0 }, false, ['c', 'd']]);
  c.city.channel('c', 3), c.city.channel('a', 2), assert.deepEqual([c.on('c'), c.on('a')], [1, 1], 'neither that of others nor one that is closed');
  c.city.channel('a', 3), c.city.channel('b', 3), c.wait(1);
  assert.deepEqual([...'abc'].map((id) => c.last(id, 'set')?.ears), [1, 1, 1]);
  c.heard.length = 0, c.city.talk('a'), c.city.talk('c'), c.city.sound('a', SOME), c.city.sound('c', SOME);
  assert.deepEqual(c.heard, ['b', 'd']);
  c.city.over('a'), c.city.over('c'), assert.deepEqual(c.spoken.map((s) => [s.licence, s.channel]), [[1, 3], [3, 1]], 'and it is written down and checked like every other');
  c.city.channel('b', 1), c.wait(1), assert.equal(c.last('b', 'set')?.elders, 1);
  c.wait(TURN.span / 1000), assert.equal(c.on('a'), 3, 'nothing closes it by itself');
  c.city.change({ ...c.city.settings, second: 'on' }), c.city.channel('b', 2), c.city.change({ ...c.city.settings, second: 'off' });
  assert.deepEqual([c.on('a'), c.on('b')], [3, 1], 'the end of the second is not that of the third');
  c.city.talk('a'), c.city.base(0), assert.deepEqual([...'abcd'].map((id) => c.last(id, 'air')?.licence), [BASE, BASE, BASE, BASE], 'an admin can be heard on all');
  c.city.over(BASE), c.city.change({ ...c.city.settings, third: 'off' }), c.wait(1);
  assert.deepEqual([c.on('a'), 'third' in c.last('a', 'set')!, c.city.younger], [1, false, []]);
});
test('while only those who paid may speak, whoever has the third channel does so there and nowhere else', () => {
  const c = elders(), may = (id: string) => { c.wait(3), c.city.talk(id); const is = c.speaks(id); return c.city.over(id), is; };
  c.city.change({ ...c.city.settings, speak: 'paid' }), c.wait(1);
  assert.deepEqual([may('a'), c.last('a', 'set')?.listen, may('c')], [false, 'paid', false]);
  c.city.channel('a', 3), assert.deepEqual([c.last('a', 'set')?.listen, may('a')], [undefined, true]);
  c.city.channel('a', 1), assert.deepEqual([c.last('a', 'set')?.listen, may('a')], ['paid', false]);
  c.city.channel('a', 3), c.city.change({ ...c.city.settings, speak: 'closed' }), assert.equal(may('a'), false);
});
test('a strike counts on the third as well, and whoever is off the air for good does not have it', () => {
  const c = elders();
  c.city.channel('a', 3), c.city.change({ ...c.city.settings, quiet: { a: c.t + 300_000 } }), c.wait(3), c.city.talk('a');
  assert.deepEqual([c.got.a.at(-1)?.t, c.on('a')], ['quiet', 3], 'for minutes: they hear it');
  c.city.change({ ...c.city.settings, quiet: { a: EVER } }), c.wait(1);
  assert.deepEqual([c.on('a'), 'third' in c.last('a', 'set')!], [1, false]);
  c.city.channel('a', 3), assert.equal(c.on('a'), 1);
});
test('a new version of the server leaves them on the third, and one from before it would find them on the first', () => {
  const c = elders();
  c.city.channel('a', 3);
  const was = JSON.parse(JSON.stringify(c.city.save())), next = open(4, c.t, false), p = (id: string) => was.people.find((p: { id: string }) => p.id === id);
  assert.deepEqual([p('a').channel, p('a').away, p('b').away], [1, true, undefined]);
  next.city.load(was), next.city.change(c.city.settings), next.city.join('a'), next.city.radio('a', true, 2, true, true), next.wait(1);
  assert.deepEqual([next.city.people.get('a')!.channel, next.last('a', 'set')?.third], [3, 3]);
  next.city.radio('a', true, 2, true), assert.equal(next.city.people.get('a')!.channel, 1, 'an old page has no way back from there');
});
test('those on the first hear how many are on the second, only when that has changed', () => {
  const c = talkers('abcd'), told = (id: string) => c.got[id].flatMap((m) => (m.t === 'set' && m.there !== undefined ? [m.there] : []));
  c.wait(2), assert.deepEqual(told('a'), [], 'there is only one');
  c.city.radio('b', true, 2), c.city.change({ ...c.city.settings, second: 'on' }), c.wait(2);
  c.city.channel('c', 2), c.wait(2), c.city.channel('d', 2), c.wait(20);
  assert.deepEqual([...'abcd'].map(told), [[0, 1, 2], [], [0], [0, 1]], 'an old page has no switch');
  c.city.radio('d', false), c.wait(2), c.city.channel('c', 1), c.wait(2);
  assert.deepEqual([told('a'), told('c')], [[0, 1, 2, 1, 0], [0, 0]], 'also when somebody has closed it there');
  c.city.change({ ...c.city.settings, second: 'off' }), c.wait(2);
  assert.deepEqual([told('a').length, c.city.save().second], [5, 0]);
});
test('whoever is cut off, muted or silent is so on both channels', () => {
  const c = talkers('abcd'), quiet = () => c.got.a.at(-1)?.t === 'quiet';
  c.city.change({ ...c.city.settings, second: 'on' }), c.wait(1);
  c.city.channel('b', 2), c.city.mute('b', 1, true), c.city.channel('a', 2), c.city.channel('c', 2), c.heard.length = 0;
  c.city.talk('a'), c.city.sound('a', SOME);
  assert.deepEqual(c.heard, ['c'], 'b has muted a on the first');
  c.city.change({ ...c.city.settings, quiet: { a: c.t + 300_000 } });
  assert.equal(c.city.speaks(2), null, 'cut off in the middle of it');
  c.wait(3), c.city.talk('a'), assert.ok(quiet());
  c.city.channel('a', 1), c.city.talk('a'), assert.ok(quiet() && !c.city.voice);
  c.city.change({ ...c.city.settings, quiet: {} }), c.city.channel('b', 1), c.city.channel('b', 2), c.city.channel('c', 1);
  for (let i = 0; i < 2; i++) c.city.held('a', true, 9);
  c.city.people.get('a')!.spoke = c.t, c.city.channel('a', 2), c.city.talk('a');
  assert.equal(c.last('a', 'busy')?.mum, 30, 'also for holding the key for nothing');
  c.got.b = [], c.got.c = [], c.city.struck('a', 300, 'attack');
  assert.deepEqual([c.got.b, c.got.c].map((l) => l.filter((m) => m.t === 'set' && m.cuts).length), [1, 1], 'and of a cut everybody reads, on both');
});
test('an admin speaks to one channel, and those on the others hear nothing of it and go on', () => {
  const c = talkers('abcdef'), air = (id: string) => c.last(id, 'air')?.licence ?? null;
  c.city.change({ ...c.city.settings, second: 'on', moderate: true }), c.wait(1);
  for (const id of 'ef') c.city.radio(id, true, 2, true, true);
  c.city.veterans(['e', 'f']);
  for (const [id, n] of [['c', 2], ['d', 2], ['e', 3], ['f', 3]] as const) c.city.channel(id, n);
  for (const [n, those, first] of [[1, 'ab', 'a'], [2, 'cd', 'c'], [3, 'ef', 'e']] as const) {
    c.wait(20);
    for (const id of 'ace') c.city.talk(id), c.city.sound(id, SOME);
    c.heard.length = 0;
    assert.equal(c.city.base(n), 2, 'so many hear it');
    c.city.sound(BASE, SOME);
    assert.deepEqual([c.heard, [...'abcdef'].filter((id) => air(id) === BASE).join(''), c.city.speaks(n)], [[those], those, { t: 'air', licence: BASE }]);
    for (const id of 'ace') if (id !== first) c.city.sound(id, SOME);
    assert.equal(c.heard.length, 3, 'the other two were not cut off');
    c.city.talk(those[1]), assert.deepEqual(c.got[those[1]].at(-1), { t: 'busy' });
    assert.equal(c.city.base(0), null, 'one admin at a time');
    c.city.over(BASE), assert.deepEqual([c.spoken.at(-1)?.licence, c.spoken.at(-1)?.channel, air(those[1])], [BASE, n, null]);
    for (const id of 'ace') c.city.over(id);
  }
  const full = c.city.fill;
  c.wait(1), c.city.base(2), c.wait(1), c.city.sound(BASE, SOME), c.city.change({ ...c.city.settings, second: 'off' });
  assert.equal(c.city.base(1), 4, 'it has closed: that was the end of it, and c and d are on the first');
  c.city.over(BASE), c.city.base(3), c.city.change({ ...c.city.settings, third: 'off' }), c.wait(1);
  assert.equal(c.city.base(1), 6);
  c.city.over(BASE), assert.ok(full);
});
test('what an admin says does not count for how full a channel is', () => {
  const c = talkers('abcd'), before = JSON.stringify(c.city.save().airtime);
  c.city.base(1);
  for (let i = 0; i < 40; i++) c.city.sound(BASE, SOME), c.wait(1);
  c.city.over(BASE), assert.equal(JSON.stringify(c.city.save().airtime), before);
});
test('an admin speaks on all channels at once, if they want to', () => {
  const c = talkers('abcd');
  c.city.change({ ...c.city.settings, second: 'on' }), c.wait(1), c.city.channel('c', 2), c.city.channel('d', 2);
  c.city.talk('a'), c.city.talk('c'), c.city.sound('a', SOME), c.city.sound('c', SOME), c.heard.length = 0;
  assert.equal(c.city.base(0), 4);
  assert.deepEqual([c.last('a', 'air'), c.city.speaks(2)], [{ t: 'air', licence: BASE, all: true }, { t: 'air', licence: BASE, all: true }]);
  c.city.sound(BASE, SOME), c.city.talk('d'), c.city.talk('b');
  assert.deepEqual([[...'abcd'].map((id) => c.last(id, 'air')?.licence), c.heard, c.got.d.at(-1), c.spoken.map((s) => s.channel)], [[BASE, BASE, BASE, BASE], ['abcd'], { t: 'busy' }, [1, 2]]);
  c.city.over(BASE), assert.deepEqual([c.city.speaks(1), c.city.speaks(2), c.spoken.at(-1)?.channel], [null, null, 0]);
});
test('whoever sings on the first channel hears once in a shift that there is room on the second, while there is one', () => {
  const c = talkers('abcdef'), roomy = (id: string) => c.got[id].filter((m) => m.t === 'set' && 'roomy' in m).length;
  c.city.roomy('a'), assert.equal(roomy('a'), 0, 'there is only one');
  c.chat('abcdef', 290, 1), assert.ok(c.city.two);
  c.city.channel('b', 2);
  for (const id of ['a', 'a', 'b', 'nobody']) c.city.roomy(id);
  assert.deepEqual([roomy('a'), roomy('b'), roomy('c'), c.on('a')], [1, 0, 0, 1], 'only they, only once, and they stay where they are');
});
test('whoever has read that and sings on is taken to the second, reads why, and may come back', () => {
  const c = talkers('abcdef'), moved = (id: string) => c.got[id].filter((m) => m.t === 'set' && m.roomy === 'moved').length;
  c.chat('abcdef', 290, 1), assert.ok(c.city.two);
  c.city.roomy('a', true), assert.deepEqual([moved('a'), c.on('a')], [0, 1], 'nobody without having read it first');
  c.city.roomy('a', true), assert.deepEqual([moved('a'), c.on('a'), c.last('a', 'set')?.channel], [1, 2, 2]);
  c.city.roomy('a', true), assert.equal(moved('a'), 1, 'they are there already');
  c.city.channel('a', 1), assert.equal(c.on('a'), 1);
  c.city.roomy('b'), c.city.channel('b', 2), c.city.roomy('b', true), assert.equal(moved('b'), 0, 'they have gone by themselves');
  c.city.change({ ...c.city.settings, second: 'off' }), c.city.roomy('a', true), assert.deepEqual([moved('a'), c.on('a')], [1, 1], 'there is none any more');
});
test('a few who chat with each other all read at once that they have room on the second, which opens for them', () => {
  const c = talkers('abcdefghi', 'c'), all = (id: string) => c.got[id].filter((m) => m.t === 'set' && m.roomy === 'all').length, read = () => [...'abcdefghi'].map(all).join('');
  assert.deepEqual(c.city.free([...'abcd', 'nobody']), [...'abd'], 'the page of c knows of one channel');
  for (const id of 'efghi') c.city.radio(id, false);
  c.city.company([...'abd']), assert.deepEqual([!!c.city.two, read()], [false, '000000000'], 'there is nobody to leave in peace');
  for (const id of 'efghi') c.city.radio(id, true, 2, true);
  c.city.change({ ...c.city.settings, second: 'off' }), c.city.company([...'abd']), assert.deepEqual([!!c.city.two, read()], [false, '000000000']);
  c.city.change({ ...c.city.settings, second: 'auto' }), c.city.company(['a']), assert.equal(!!c.city.two, false, 'one alone would find nobody there');
  c.city.company([...'abcd']);
  assert.deepEqual([!!c.city.two, read(), c.last('e', 'set')?.channel, c.on('a')], [true, '110100000', 1, 1], 'they stay where they are, and the others see that there are two');
  c.city.company([...'abd']), c.city.roomy('a'), assert.equal(read(), '110100000', 'once in a shift');
  c.city.channel('a', 2), c.city.channel('b', 2), c.wait(TURN.least / 1000 - 100);
  c.say('a', 5), c.wait(TURN.still / 1000 + 60), c.say('b', 5), c.wait(TURN.still / 1000 + 60);
  assert.equal(!!c.city.two, true, 'two who talk slowly are still there');
  c.wait(70), assert.equal(!!c.city.two, false);
});
test('an admin closes the second channel at once, or the whole of it', () => {
  const c = talkers('abc');
  c.city.change({ ...c.city.settings, second: 'on' }), c.wait(1), c.city.channel('c', 2), c.city.talk('a'), c.city.sound('a', SOME), c.city.talk('c'), c.city.sound('c', SOME);
  c.city.change({ ...c.city.settings, second: 'off' });
  assert.deepEqual([!!c.city.two, c.on('c'), c.city.voice, c.got.c.slice(-4, -1)], [false, 1, 1, [{ t: 'air', licence: null }, { t: 'set', licences: 3, radio: 5 }, { t: 'air', licence: 1 }]]);
  c.city.channel('c', 2), c.wait(1), assert.equal(c.on('c'), 1);
  c.city.change({ ...c.city.settings, second: 'on' }), c.wait(1), c.city.channel('c', 2), c.city.change({ ...c.city.settings, radio: 0 });
  assert.deepEqual([!!c.city.two, c.on('c'), c.got.c.at(-1)], [false, 1, { t: 'set', licences: 3 }]);
});
test('a line that is cut, a new version and a page from before: everybody is where their page can show it', () => {
  const c = talkers('abcd');
  c.city.change({ ...c.city.settings, second: 'on' }), c.wait(1), c.city.channel('b', 2), c.city.channel('c', 2);
  c.city.lost('b'), c.wait(2), c.city.join('b'), c.city.radio('b', true, 2, true);
  assert.deepEqual([c.on('b'), c.last('b', 'set')?.channel], [2, 2]);
  const next = open(4, c.t);
  next.city.load(JSON.parse(JSON.stringify(c.city.save()))), next.city.change(c.city.settings);
  for (const id of 'abcd') next.city.join(id), next.city.radio(id, true, 2, id !== 'c');
  assert.deepEqual([!!next.city.two, [...'abcd'].map((id) => [next.city.people.get(id)?.channel, next.last(id, 'set')?.channel])], [true, [[1, 1], [2, 2], [1, 1], [1, 1]]], 'c has an old page, with no way back from the second');
  const { second, airtime, ...rest } = JSON.parse(JSON.stringify(c.city.save())), old = open(4, c.t);
  old.city.load({ ...rest, people: rest.people.map(({ channel, two, vain, ...p }: Record<string, unknown>) => p) }), old.city.change({ ...c.city.settings, second: 'auto' }), old.city.join('b'), old.city.radio('b', true, 2, true), old.city.talk('b');
  assert.deepEqual([!!old.city.two, old.city.voice, second > 0, airtime], [false, 2, true, []], 'from a version that knew nothing of all this');
  const back = open(4, c.t); // to that version and forward again: it hands on every word about a person, also those that it does not know
  back.city.load(rest), back.city.change({ ...c.city.settings, second: 'auto' }), back.city.join('b'), back.city.radio('b', true, 2, true);
  assert.deepEqual([c.on('b'), !!back.city.two, back.city.people.get('b')?.channel], [2, false, 1], 'nobody is alone on a channel that is not there');
});
test('those who only listen from outside hear the channel they are on', () => {
  const heard: unknown[] = [], c = open(2, 0, true, { outside: (m, channel) => void heard.push([m instanceof Uint8Array ? 'sound' : m.t, channel]), ears: (channel) => channel * 10 });
  c.city.change({ licences: 2, radio: 5, moderate: false, quiet: {}, second: 'on' }), c.drive('a', 'b');
  for (const id of 'ab') c.city.radio(id, true, 2, true);
  c.wait(1), c.city.channel('b', 2), c.wait(1);
  assert.deepEqual([c.last('a', 'set')?.ears, c.last('b', 'set')?.ears], [10, 20]);
  c.city.talk('b'), c.city.sound('b', SOME), c.city.base(0), c.city.sound(BASE, SOME), c.city.over(BASE), c.city.base(1), c.city.sound(BASE, SOME);
  assert.deepEqual([heard, c.city.set(undefined, 2).channel, c.city.set().channel], [[['air', 2], ['sound', 2], ['air', 2], ['air', 0], ['sound', 0], ['air', 0], ['air', 1], ['sound', 1]], 2, 1]);
});
test('an admin speaks before everybody else, a minute at most, and nobody can mute it', () => {
  const c = radio(), air = (id: string) => c.got[id].flatMap((m) => (m.t === 'air' ? [m.licence] : []));
  c.city.change({ licences: 3, radio: 5, moderate: true, quiet: {} });
  c.city.talk('a'), c.city.sound('a', SOME);
  assert.equal(c.city.base(), 3); // a, b and d: c has it off
  assert.deepEqual([air('a'), air('b'), c.spoken.length], [[1, null, BASE], [1, null, BASE], 1]); // whoever was speaking hears that they do not any more
  assert.equal(c.city.base(), null); // another admin
  c.city.mute('a', BASE as never, true), c.city.mute('b', BASE as never, true), c.city.mute('d', BASE as never, true);
  c.city.talk('b'), c.city.sound('a', SOME), c.city.sound(BASE, SOME);
  assert.deepEqual([c.last('b', 'busy'), c.heard, c.city.voice], [{ t: 'busy' }, ['bd', 'abd'], BASE]);
  for (let i = 0; i < T.base / 1000; i++) c.city.sound(BASE, SOME), c.wait(1);
  assert.equal(c.city.voice, BASE);
  c.city.sound(BASE, SOME), c.wait(1);
  assert.deepEqual([c.city.voice, c.air('b'), c.spoken.map((s) => [s.licence, s.pieces.length])], [null, null, [[1, 1], [BASE, 62]]]); // and it is written down as well
  assert.equal(c.city.base(), 3); // at once again
  for (let i = 0; i < 700; i++) c.city.sound(BASE, SOME);
  c.city.over(BASE);
  assert.equal(c.spoken.at(-1)!.pieces.length, 630); // all of a minute
  c.city.change({ licences: 3, radio: 5, moderate: false, quiet: {} }), c.city.base(), c.city.sound(BASE, SOME), c.city.over(BASE);
  assert.equal(c.spoken.length, 3); // but only while the drivers' words are
  c.city.base();
  c.city.change({ licences: 3, radio: 0, moderate: false, quiet: {} });
  assert.deepEqual([c.city.voice, c.city.base()], [null, null]);
});
test('whoever is checked sends a finer copy too: it is written down, and nobody hears it', () => {
  const c = radio(), set = { licences: 3, radio: 5, quiet: {} }, fine = (i: number) => Uint8Array.of(0, 0, 0, 2, i), said = () => c.spoken.at(-1)!.pieces.map((p) => p.at(-1));
  const say = (n: number, finer: number) => { c.wait(3), c.city.talk('a'); for (let i = 0; i < n; i++) { c.city.sound('a', Uint8Array.of(i)); if (i < finer) c.city.sound('a', fine(50 + i)); } };
  say(2, 2);
  assert.deepEqual([c.last('b', 'air'), c.heard.length], [{ t: 'air', licence: 1 }, 2]); // not asked for
  c.city.over('a'), c.city.change({ ...set, moderate: true });
  say(3, 3);
  assert.deepEqual([c.last('a', 'air'), c.heard.length], [{ t: 'air', licence: 1, fine: true }, 5]);
  c.city.over('a');
  assert.deepEqual(said(), [50, 51, 52]);
  say(3, 2), c.city.over('a'); // the line was too thin for both
  assert.deepEqual(said(), [0, 1, 2]);
  c.wait(3), c.city.talk('a'), c.city.sound('a', fine(1)), c.city.over('a'); // only what nobody has heard
  assert.equal(c.spoken.length, 2);
});
test('while it is checked, all that somebody says goes on to be written down, and otherwise nothing', () => {
  const c = radio(), set = { licences: 3, radio: 5, quiet: {} }, say = (id: string, n: number) => { c.city.talk(id); for (let i = 0; i < n; i++) c.city.sound(id, Uint8Array.of(i)); };
  say('a', 5), c.city.over('a');
  assert.equal(c.spoken.length, 0);
  c.wait(3), say('a', 2); // in the middle of it an admin switches it on: only from their next word on
  c.city.change({ ...set, moderate: true });
  c.city.sound('a', SOME), c.city.over('a');
  assert.equal(c.spoken.length, 0);
  c.wait(3), say('a', 3), c.city.over('a');
  say('b', 1000), c.wait(T.speech / 1000 + 1); // and whoever does not let go is cut off
  c.wait(3), c.city.talk('a'), c.city.over('a'); // not a sound
  assert.deepEqual(c.spoken.map((s) => [s.id, s.licence, s.pieces.length, [...s.pieces.at(-1)!]]), [['a', 1, 3, [2]], ['b', 2, 180, [179]]]);
  c.wait(3), say('a', 3), c.city.change({ ...set, moderate: false }), c.city.over('a'); // or off
  assert.equal(c.spoken.length, 2);
});
test('only whose page has told them that it is recorded, and only while an admin has it recorded, is', () => {
  const c = radio(), set = { licences: 3, radio: 5, moderate: true, quiet: {} }, last = () => c.spoken.at(-1)!, say = (id: string) => { c.wait(3), c.city.talk(id), c.city.sound(id, SOME); }, said = (id: string) => (say(id), c.city.over(id), last());
  c.city.change({ ...set, tape: true });
  assert.ok(!('agreed' in said('a')), 'a page from before says nothing about rules');
  c.city.radio('a', true, TAPED - 1), assert.ok(!('agreed' in said('a')), 'nor does the page before');
  c.city.radio('a', true, TAPED), assert.deepEqual([said('a').agreed, said('b').agreed], [TAPED, undefined]);
  c.city.radio('a', true), assert.ok(!('agreed' in said('a')), 'an older page of theirs in another window');
  c.city.radio('a', true, TAPED + 1), say('a'), c.city.leave('a'), assert.deepEqual([last().id, last().agreed], ['a', TAPED + 1], 'also who is gone in the middle of a word');
  c.city.radio('b', true, TAPED), c.city.change({ ...set, tape: false }), assert.ok(!('agreed' in said('b')));
  c.city.change({ ...set, tape: true }), c.wait(3), c.city.base(), c.city.sound(BASE, SOME), c.city.over(BASE), assert.deepEqual([last().licence, 'agreed' in last()], [BASE, false], 'nobody has asked the admin');
});
test('something new in the game reaches everybody at once, at the wheel and in the queue, and whoever comes later when they come', () => {
  const c = open(1), u = (id: string, at: number) => ({ id, title: id, reload: false, at }), news = (id: string) => c.got[id].flatMap((m) => (m.t === 'new' ? [m.list.map((n) => [n.id, n.ago])] : []));
  c.drive('a'), c.city.join('b'), c.wait(5);
  assert.deepEqual([c.state('a'), c.state('b'), news('a'), news('b')], ['drive', 'wait', [], []]);
  const one = [u('x', c.t - 2000)];
  c.city.tell(one), assert.deepEqual([news('a'), news('b')], [[[['x', 2000]]], [[['x', 2000]]]]);
  c.city.tell([...one]), c.wait(3), assert.deepEqual([news('a').length, news('b').length], [1, 1]); // it looks every three seconds
  c.city.join('c'), assert.deepEqual(news('c'), [[['x', 5000]]]);
  c.city.tell([]), assert.deepEqual(['a', 'b', 'c'].map((id) => news(id).at(-1)), [[], [], []]); // taken back
});
test('news for one city are heard only by those whom they concern, also when it turns out later that they do', () => {
  const c = open(3), been = new Set(['a']), u = (id: string, city?: 'thessaloniki') => ({ id, title: id, reload: false, at: c.t, ...(city && { city }) }), news = (id: string) => c.got[id].flatMap((m) => (m.t === 'new' ? [m.list.map((n) => n.id)] : [])), theirs = () => { const now = new Set(been); return (id: string, n: { city?: string }) => n.city === 'thessaloniki' && now.has(id); };
  c.drive('a', 'b');
  const list = [u('s', 'thessaloniki'), u('x')];
  c.city.tell([list[1]], theirs()), c.city.tell(list, theirs());
  assert.deepEqual([news('a'), news('b')], [[['x'], ['s', 'x']], [['x']]]); // to the others nothing has happened
  c.city.join('d'), assert.deepEqual(news('d'), [['x']]);
  been.add('d'), c.city.tell(list, theirs()), c.city.tell(list, theirs());
  assert.deepEqual([news('a').length, news('b').length, news('d')], [2, 1, [['x'], ['s', 'x']]]); // the books are asked every three seconds
  c.city.tell([list[1]], theirs()), assert.deepEqual([news('a').at(-1), news('b').length], [['x'], 1]); // taken back
  c.city.tell([list[0]], theirs()), c.city.join('e'), assert.equal(news('b').at(-1)!.length, 0);
  assert.ok(!c.got.e.some((m) => m.t === 'new'));
});
/** Cabs at the first taxi rank there is, each in a place of its own. */
function rank(c: ReturnType<typeof open>, ...ids: string[]) {
  const stand = (id: string, i: number, flags = 0) => { const p = STANDS[0].places[i]; for (let k = 0; k < 9; k++) c.city.at(id, [p.x, p.z, p.h, 0, flags, c.t]); };
  const said = (id: string) => (c.got[id] || []).flatMap((m) => (m.t === 'stands' ? [m.at] : [])), here = (id: string) => said(id).at(-1)?.find((s) => s[0] === STANDS[0].key);
  for (const id of ids) c.city.join(id, undefined, null, true), c.city.take(id);
  return { stand, said, here, go: (secs: number, still: () => void) => { for (let i = 0; i < secs; i++) still(), c.wait(1), still(), c.city.queues(); } };
}
test('everybody at a taxi rank hears of the same queue, only when it has changed, and an old page of none', () => {
  const c = open(3), r = rank(c, 'a', 'b'), all = () => (r.stand('a', 1), r.stand('b', 0), r.stand('old', 2));
  c.drive('old');
  r.stand('a', 1), c.city.queues();
  assert.deepEqual(r.here('a')?.[1], [1]); // b is still looking for the way there
  all(), c.city.queues(), c.city.queues(), c.city.queues();
  assert.deepEqual([r.here('a')?.[1], r.here('b')?.[1]], [[1, 2], [1, 2]]); // whoever was there first, wherever they stand
  assert.equal(r.said('a').length, 2);
  assert.deepEqual(c.city.ranks.find((q) => q.key === STANDS[0].key)?.cabs, [1, 2]); // the same for /admin, next to other ranks where passengers wait
  assert.ok(!c.got.old.some((m) => m.t === 'stands'));
  let first = 0;
  for (let i = 0; i < 60 && !first; i++) r.go(1, all), first = r.here('a')?.[3][0]?.[0] || 0;
  assert.equal(first, 1);
  assert.deepEqual([r.here('b')?.[1], r.here('b')?.[3]], [[2], r.here('a')?.[3]]); // both see who walks to whom
  r.stand('a', 1, FLAG.ride), r.stand('b', 0), c.city.queues();
  assert.deepEqual(r.here('b')?.[3], []);
});
test('whoever waits at a taxi rank is not away, whoever only stands somewhere is', () => {
  const c = open(2), r = rank(c, 'a', 'b'), [, second] = STANDS;
  c.city.join('c');
  const all = () => { r.stand('a', 0); for (let k = 0; k < 9; k++) c.city.at('b', [second.x + 60, second.z + 60, 0, 0, 0, c.t]); };
  r.go((T.idle + T.warning) / 1000 + 9, all);
  assert.deepEqual([c.state('a'), c.state('b')], ['drive', undefined]);
});
test('the next city knows the queues, and a line that was cut for a moment costs nobody their place', () => {
  const c = open(2), r = rank(c, 'a', 'b');
  r.stand('a', 0), c.city.queues(), r.stand('b', 1), c.city.queues();
  const n = open(2, c.t, false), next = rank(n);
  n.city.load(JSON.parse(JSON.stringify(c.city.save())));
  n.city.join('b', undefined, null, true), next.stand('b', 1), n.city.queues();
  assert.deepEqual(next.here('b')?.[1], [1, 2]);
  n.city.join('a', undefined, null, true), next.stand('a', 0), n.city.queues();
  assert.deepEqual(next.here('a')?.[1], [1, 2]);
  for (let i = 0; i <= AT.lost / 1000; i++) next.stand('b', 1), n.wait(1), next.stand('b', 1), n.city.queues();
  assert.ok(!next.here('b')?.[1].includes(1)); // a is gone for good
  const old = open(2);
  const { stands: _, ...was } = c.city.save();
  assert.doesNotThrow(() => old.city.load(JSON.parse(JSON.stringify(was)))); // one from before there were ranks
});
test('the leaderboard goes to whoever knows what it is, when it has changed, and has only those on it who are at the wheel', () => {
  const c = open(5), told = (id: string) => (c.got[id] || []).filter((m) => m.t === 'top'), ride = (sum: number, stars = 5) => ({ from: 0, to: 300_000, sum, stars, today: true }), five = (s: number) => Array.from({ length: 5 }, () => ride(4, s));
  for (const id of ['a', 'b', 'c']) c.city.join(id, undefined, null, true, false, true), c.city.take(id);
  c.drive('old'); // a page from before
  const books = new Map([['a', [ride(12)]], ['b', five(4)], ['old', [ride(9)]]]);
  c.city.rank(books);
  assert.deepEqual(c.last('a', 'top'), { t: 'top', euros: { list: [[2, 20], [1, 12], [4, 9]], of: 3, me: [2, 12] }, stars: { list: [[2, 4]], of: 1 } });
  assert.deepEqual([c.last('c', 'top')?.euros.me, told('old').length], [undefined, 0]);
  c.city.rank(books);
  assert.equal(told('a').length, 1);
  c.city.stars('b', { n: 5, mean: 3.2 }), c.city.rank(books);
  assert.deepEqual([told('a').length, c.last('a', 'top')?.stars.list], [2, [[2, 3.2]]]);
  c.city.lost('b'), c.wait(30), c.city.rank(books);
  assert.equal(told('a').length, 2, 'the page loads again');
  c.wait(40), c.city.rank(books);
  assert.deepEqual(c.last('a', 'top')?.euros.list.map(([n]) => n), [1, 4]);
  c.city.join('a', undefined, null, true, false, true), c.city.rank(books);
  assert.equal(told('a').length, 4, 'whoever comes back hears it again');
  c.city.alive('c'), c.wait(170), c.city.alive('c'), c.wait(20), c.city.rank(books);
  assert.deepEqual(c.last('c', 'top')?.euros, { list: [], of: 0 }, 'nobody who has not touched anything for minutes');
});
test('friends who drive here are told of each other, by a page that knows what it is, and only when something has changed', () => {
  const c = open(4), NO = { friends: [], asks: [], blocked: [] }, two = (since = 0) => ({ ...NO, friends: [{ id: 'tie', of: 'a', is: 'b', was: 9, since }, { id: 'tie', of: 'b', is: 'a', was: 8, since }] }), told = (id: string) => c.got[id].filter((m) => m.t === 'mates');
  const drive = (id: string, knows = true) => { c.city.join(id, undefined, null, true, false, true, knows), c.city.take(id); };
  drive('a'), drive('b'), drive('old', false);
  c.city.mates({ ...NO, asks: [{ of: 'old', was: 5, at: 1 }] });
  assert.deepEqual([told('a'), told('old')], [[], []]);
  c.skip(10 * T.fresh), c.city.mates(two(-1)), c.city.mates(two(-1));
  assert.deepEqual([told('a'), told('b')], [[{ t: 'mates', here: [['tie', 2, 0]], asks: 0 }], [{ t: 'mates', here: [['tie', 1, 0]], asks: 0 }]]);
  assert.ok(!JSON.stringify(told('a')).includes('"b"'), 'not who it is');
  c.city.mates({ ...two(-1), asks: [{ of: 'a', was: 5, at: 1 }, { of: 'a', was: 7, at: 2 }] });
  assert.deepEqual([told('a').at(-1), told('b').length], [{ t: 'mates', here: [['tie', 2, 0]], asks: 2, last: 7 }, 1]);
  const named = two(-1);
  named.friends[0] = { ...named.friends[0], says: 'Νίκος' } as never, c.city.mates(named);
  assert.deepEqual([told('a').at(-1), told('b').length], [{ t: 'mates', here: [['tie', 2, 0, 'Νίκος']], asks: 0 }, 1], 'what a calls b only a hears');
  c.city.leave('b'), c.city.mates(two(-1));
  assert.deepEqual(told('a').at(-1), { t: 'mates', here: [], asks: 0 });
  drive('b'), c.city.mates(two(c.t));
  assert.deepEqual(told('a').at(-1), { t: 'mates', here: [['tie', 2, 1]], asks: 0 }, 'only just');
  drive('a'), c.city.mates(two(-1));
  assert.deepEqual(told('a').at(-1), { t: 'mates', here: [['tie', 2, 0]], asks: 0 }, 'a page that comes back hears it again');
});
test('whom somebody has blocked they do not hear, on any day, and the others do', () => {
  const c = radio();
  c.city.radio('c', true), c.city.mates({ friends: [], asks: [], blocked: [{ by: 'b', whom: 'a' }] });
  c.city.talk('a'), c.city.sound('a', SOME);
  assert.deepEqual([c.air('b'), c.air('d'), c.heard.at(-1)], [undefined, 1, 'cd']);
  c.wait(2);
  const ears = c.got.a.findLast((m) => 'ears' in m) as { ears: number } | undefined;
  assert.equal(ears?.ears, 3, 'and by the number of those who hear them they cannot see it');
  c.city.over('a'), c.wait(3), c.city.talk('b'), c.city.sound('b', SOME);
  assert.equal(c.heard.at(-1), 'acd', 'the other way round it is as before');
  c.city.over('b'), c.wait(3), c.city.mates({ friends: [], asks: [], blocked: [] }), c.city.talk('a'), c.city.sound('a', SOME);
  assert.equal(c.heard.at(-1), 'bcd');
});
test('who is meant by the number of a taxi: whoever sat in it when it was heard', () => {
  const c = open(3);
  c.drive('a', 'b'), c.city.join('w'), c.wait(100);
  assert.deepEqual(c.city.whom('a', 2, 50_000), { cab: 1, mum: false, whom: { id: 'b', licence: 2, deaf: false } });
  assert.deepEqual([c.city.whom('a', 1), c.city.whom('a', 7), c.city.whom('w', 1), c.city.whom('nobody', 1)], [{ cab: 1, mum: false, whom: null }, { cab: 1, mum: false, whom: null }, null, null]);
  c.city.leave('b'), c.city.leave('w'), c.drive('new'), c.wait(10);
  assert.deepEqual([c.city.whom('a', 2, 50_000)?.whom, c.city.whom('a', 2, 5000)?.whom?.id], [null, 'new']);
  c.city.mates({ friends: [], asks: [], blocked: [{ by: 'new', whom: 'a' }] });
  assert.equal(c.city.whom('a', 2)?.whom?.deaf, true);
});
test('a block in the middle of a word ends it for whoever has blocked them, and is there at once after a release', () => {
  const c = radio(), block = { friends: [], asks: [], blocked: [{ by: 'b', whom: 'a' }] };
  c.city.radio('c', true), c.city.talk('a'), c.city.sound('a', SOME);
  assert.deepEqual([c.air('b'), c.air('d')], [1, 1]);
  c.city.mates(block);
  assert.deepEqual([c.air('b'), c.air('d')], [null, 1]);
  const n = c.got.b.length;
  c.city.mates(block), c.city.sound('a', SOME), c.city.over('a');
  assert.deepEqual([c.got.b.length, c.heard.at(-1)], [n, 'cd']);
  const next = open(3, c.t, false), was = JSON.parse(JSON.stringify(c.city.save()));
  next.city.load(was);
  assert.equal(next.city.whom('b', 1)?.whom?.deaf, false), assert.equal(next.city.whom('a', 2)?.whom?.deaf, true);
  delete was.shut, open(3, c.t, false).city.load(was); // the one before does not know of it
});
test('whoever is off the wireless, by whomever, is said to be so when they ask to be friends', () => {
  const c = radio();
  crowd(c, 'efghijk');
  for (const id of 'bdefghijk') c.city.mute(id, 1, true);
  assert.equal(c.city.whom('a', 2)?.mum, false);
  c.city.radio('c', true), c.city.mute('c', 1, true);
  assert.equal(c.city.whom('a', 2)?.mum, true);
});
test('a few friends have a channel of their own with a code, and nobody else hears them or finds them', () => {
  const c = talkers('abcdef'), set = (id: string) => c.last(id, 'set')!, knows = (ids: string) => { for (const id of ids) c.city.radio(id, true, 2, true, true, true); };
  c.city.apart('a', { open: true }), assert.equal(set('a')?.room, undefined, 'a page from before knows of none');
  knows('abcde'), assert.deepEqual([set('a').rooms, c.city.set().rooms, c.city.set('f').rooms], [true, undefined, undefined]);
  c.city.apart('a', { open: true });
  const { room: code } = set('a');
  assert.match(code!, /^\d{6}$/), assert.deepEqual([set('a').inside, set('a').ears], [true, 0]);
  c.city.apart('b', { code: '12' }), assert.deepEqual([set('b').wrong, set('b').room, c.on('b')], ['code', undefined, 1]);
  c.city.apart('b', { code }), assert.deepEqual([set('b').inside, set('b').room, set('b').ears, c.on('b') === c.on('a')], [true, code, 1, true]);
  c.wait(3), assert.equal(c.city.people.get('a')!.ears, 1);
  assert.deepEqual(c.city.drivers.map((d) => [d.channel, d.room && d.room === c.on('a')]).slice(0, 3), [[4, true], [4, true], [undefined, undefined]], 'the panel sees who is there');
  c.heard.length = 0, c.city.talk('a'), c.city.sound('a', SOME), c.city.talk('c'), c.city.sound('c', SOME);
  assert.deepEqual(c.heard, ['b', 'def'], 'at the same time as somebody on the first');
  c.city.over('a'), c.city.over('c'), assert.ok((c.spoken.at(-2)?.channel ?? 0) >= 1000, 'and it is written down and checked');
  c.wait(3), c.city.channel('b', 1), assert.deepEqual([set('b').inside, set('b').room, c.on('b')], [undefined, code, 1], 'they may look in elsewhere');
  c.city.channel('b', 'room'), assert.equal(set('b').inside, true);
  c.city.apart('b', {}), assert.deepEqual([set('b').inside, set('b').room, c.on('b')], [undefined, undefined, 1]);
  c.city.channel('b', 'room'), assert.equal(c.on('b'), 1);
  c.city.apart('a', {}), c.city.apart('b', { code }), assert.equal(set('b').wrong, 'code', 'it is gone with the last one');
});
test('whoever is off the wireless is off it in a room as well, however that came, and may still come in and listen', () => {
  for (const until of [(c: { t: number }) => c.t + 3600_000, () => MINOR, () => EXTREME, (c: { t: number }) => shelter(c.t + 7 * 86400_000)]) {
    const c = talkers('abc'), set = (id: string) => c.last(id, 'set')!;
    for (const id of 'abc') c.city.radio(id, true, 2, true, true, true);
    c.city.apart('a', { open: true });
    const { room: code } = set('a');
    c.city.change({ ...c.city.settings, quiet: { b: until(c) } }), c.wait(1);
    c.city.apart('b', { code }), assert.deepEqual([set('b').inside, c.on('b') === c.on('a')], [true, true]);
    c.heard.length = 0, c.city.talk('b'), c.city.sound('b', SOME);
    assert.deepEqual([c.heard, c.last('b', 'quiet') !== undefined], [[], true], 'nobody hears them');
    c.wait(3), c.city.talk('a'), c.city.sound('a', SOME), assert.deepEqual(c.heard, ['b'], 'and they hear their friends');
    c.city.change({ ...c.city.settings, quiet: { a: until(c) } }), c.city.sound('a', SOME), assert.deepEqual(c.heard, ['b'], 'it counts at once, also in the middle of a word');
  }
});
test('nobody finds a room by trying, it outlives a new version of the city, and there is none while nobody checks what is said', () => {
  const c = talkers('abcd'), set = (id: string) => c.last(id, 'set')!;
  for (const id of 'abcd') c.city.radio(id, true, 2, true, true, true);
  c.city.apart('a', { open: true });
  const { room: code } = set('a');
  for (let i = 0; i < 5; i++) c.city.apart('b', { code: String(i) });
  c.city.apart('b', { code }), assert.deepEqual([set('b').wrong, set('b').room], ['wait', undefined]);
  c.wait(601), c.city.apart('b', { code }), assert.equal(set('b').inside, true);
  const saved = JSON.parse(JSON.stringify(c.city.save()));
  assert.ok(saved.people.every((p: { channel: number }) => p.channel < 4), 'a version from before leaves nobody where no one hears them');
  const at = c.on('a');
  c.city.load(saved), assert.deepEqual([c.on('a'), c.on('b'), c.on('c')], [at, at, 1]);
  c.city.change({ ...c.city.settings, moderate: false }), c.wait(1), assert.deepEqual([c.on('a'), c.on('b'), c.city.set('a').room, c.city.set('a').rooms], [1, 1, undefined, undefined]);
  c.city.apart('c', { open: true }), assert.equal(c.on('c'), 1);
});
