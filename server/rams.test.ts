// Who is taken for somebody who goes for others, and above all who is not.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Step } from './city';
import { GAP, MANY, PAIR, READ, Rams, SAME, type Told, meant } from './rams';

/** Where a cab was in the last three seconds: how fast, and how fast at the end. */
const trail = (t: number, v: number, end = v, long = 3000): Step[] => Array.from({ length: long / 100 + 1 }, (_, i) => ({ t: t - long + i * 100, x: 0, z: 0, h: 0, v: i * 100 > long - 700 ? v + (end - v) * ((i * 100 - long + 700) / 700) : v }));
/** A street with a clock. hit: a drives into b and is to blame, unless share says otherwise. */
function street(mild = false) {
  let t = 1_000_000;
  const rams = new Rams(() => t), cabs = ['', 'a', 'b', 'c', 'd', 'e'];
  const hit = (a: string, b: string, { why = 'behind', force = 7, share = 1, end = 12, stood = 5000, after = 40 } = {}): Told => {
    t += after * 1000;
    const side = (id: string, v: number, to = v, long = 3000) => ({ id, licence: cabs.indexOf(id), trail: trail(t, v, to, long) });
    return rams.crash(side(a, 12, end), why === 'stood' ? side(b, 0, 0, stood) : side(b, 6), { share, why }, force, mild);
  };
  return { rams, hit, wait: (secs: number) => ((t += secs * 1000), rams.tidy()) };
}
const said = (l: Told[]) => l.map((x) => (x.out ? `out ${x.out.id}` : x.warned ? `warned ${x.warned}` : ''));

test('whoever goes for one cab is warned at the second hit and out at the third', () => {
  const s = street(), l = [s.hit('a', 'b'), s.hit('a', 'b', { why: 'side' }), s.hit('a', 'b')];
  assert.deepEqual(said(l), ['', 'warned a', 'out a']);
  assert.deepEqual([l[2].out!.kind, l[2].out!.hits.map((h) => [h.licence, h.why, h.force])], ['same', [[2, 'behind', 7], [2, 'side', 7], [2, 'behind', 7]]]);
  assert.equal(l[2].apart, true); // and the other one is safe from them even before they are gone
});
test('and whoever goes from one to the next', () => {
  const s = street(), l = ['b', 'c', 'b', 'd', 'e'].map((b) => s.hit('a', b, { after: 60 }));
  assert.deepEqual([said(l), l[4].out?.kind, l[4].out?.hits.length], [['', '', 'warned a', 'warned a', 'out a'], 'many', 5]);
});
test('nobody is out who has not been warned first, however it adds up, nor long after it', () => {
  const s = street(); // two on b and three on others: the third on b comes before any warning could for several
  assert.deepEqual(said([s.hit('a', 'b'), s.hit('a', 'c'), s.hit('a', 'd'), s.hit('a', 'b')]), ['', '', '', 'warned a']);
  const late = street();
  late.hit('a', 'b'), late.hit('a', 'b'), late.wait(MANY.within / 1000 + 1);
  assert.deepEqual(said([late.hit('a', 'b'), late.hit('a', 'b'), late.hit('a', 'b')]), ['', 'warned a', 'out a']); // it begins from the start, with a warning of its own
});
test('whoever has only just been warned has the time to read it, and the next one is one too many, whoever it is', () => {
  const s = street(), l = [s.hit('a', 'b'), s.hit('a', 'b', { after: 25 }), s.hit('a', 'b', { after: 13 })];
  assert.deepEqual([said(l), l[2].apart], [['', 'warned a', ''], true]); // the other one is safe from them all the same
  assert.deepEqual(said([s.hit('a', 'c', { after: 12 })]), ['']); // 25 seconds after the warning
  const out = s.hit('a', 'd', { after: 12 }).out!;
  assert.deepEqual([out.id, out.kind, out.hits.map((h) => h.licence)], ['a', 'same', [2, 2, 2, 3, 4]]);
  const calm = street(); // and nothing comes of it for whoever stops
  calm.hit('a', 'b'), calm.hit('a', 'b'), calm.hit('a', 'b', { after: 13 }), calm.wait(MANY.within / 1000 + 1);
  assert.deepEqual(said([calm.hit('a', 'c')]), ['']);
  assert.ok(READ > GAP && READ < SAME.within);
});
test('whoever is pinned to a wall is not to blame, and is free after the third time', () => {
  const s = street(); // the troll stands in front of them for a moment only, and they cannot help hitting it
  const l = [1, 2, 3].map(() => s.hit('b', 'a', { why: 'stood', stood: 1500 }));
  assert.deepEqual([said(l), l.map((x) => !!x.apart)], [['', '', ''], [false, false, true]]);
  assert.ok(s.rams.apart('a', 'b') && s.rams.apart('b', 'a') && !s.rams.apart('a', 'c'));
  assert.deepEqual([s.rams.of('a').map(([id]) => id), s.rams.of('b').map(([id]) => id), s.rams.of('c')], [['b'], ['a'], []]);
  assert.deepEqual(s.hit('b', 'a'), {}); // nothing counts between them now
  s.wait(PAIR.last / 1000);
  assert.deepEqual([s.rams.apart('a', 'b'), s.rams.any], [0, false]);
});
test('a brake that comes too late, a light touch, a junction, and what nobody can tell: none of it counts', () => {
  for (const how of [{ end: 7 }, { force: 3.5 }, { why: 'red' }, { why: 'turn' }, { why: 'yield' }, { why: 'both', share: 0.5 }]) {
    const s = street(), l = ['b', 'c', 'd', 'e', 'b', 'c', 'd', 'e'].map((b) => s.hit('a', b, how));
    assert.deepEqual(said(l), Array(8).fill(''), JSON.stringify(how));
  }
});
test('in a jam cabs touch for minutes, and it is one crash', () => {
  const s = street(), l = Array.from({ length: 40 }, () => s.hit('a', 'b', { force: 2, after: 2 }));
  assert.deepEqual([said(l).filter(Boolean), l.some((x) => x.apart)], [[], false]);
  const hard = street(), quick = [0, 1, 2].map(() => hard.hit('a', 'b', { after: GAP / 1000 / 4 })); // one crash that goes on and on
  assert.deepEqual(said(quick), ['', '', '']);
});
test('two who give as much as they get are playing', () => {
  const s = street(), l = [['a', 'b'], ['b', 'a'], ['a', 'c'], ['a', 'b'], ['b', 'c'], ['b', 'a']].map(([a, b]) => s.hit(a, b));
  assert.deepEqual(said(l).filter((x) => x.startsWith('out')), []);
});
test('whoever has been hit once and hits back once stays in, and whoever began it goes', () => {
  const s = street();
  s.hit('a', 'b'), s.hit('b', 'a', { after: 12 });
  const l = [s.hit('a', 'c'), s.hit('a', 'c'), s.hit('a', 'c')];
  assert.deepEqual(said(l), ['', 'warned a', 'out a']);
});
test('share 0 is the other way round', () => {
  const s = street();
  const back = (n: number) => s.rams.crash({ id: 'b', licence: 2, trail: trail(n, 6) }, { id: 'a', licence: 1, trail: trail(n, 12) }, { share: 0, why: 'behind' }, 7);
  s.wait(40); const l = [back(1), (s.wait(40), back(2)), (s.wait(40), back(3))];
  assert.deepEqual(said(l), ['', 'warned a', 'out a']);
});
test('while it is only watched nobody is warned, and it says who would have been out', () => {
  const s = street(true), l = [s.hit('a', 'b'), s.hit('a', 'b'), s.hit('a', 'b')];
  assert.deepEqual([said(l), l[2].apart], [['', '', 'out a'], true]);
});
test('it all begins again after they were out, and nothing is kept of what is over', () => {
  const s = street();
  s.hit('a', 'b'), s.hit('a', 'b'), s.hit('a', 'b');
  assert.deepEqual(said([s.hit('a', 'c'), s.hit('a', 'c')]), ['', 'warned a']);
  s.wait(MANY.within / 1000 + 1), s.wait(1);
  assert.deepEqual(Object.values(s.rams.save()).map((l) => l.length), [0, 0, 0, 0]);
});
test('a city that is restarted in between goes on counting', () => {
  const s = street();
  s.hit('a', 'b'), s.hit('a', 'b'), s.rams.load(JSON.parse(JSON.stringify(s.rams.save())));
  assert.deepEqual(said([s.hit('a', 'b')]), ['out a']);
  s.rams.load(undefined); // from a version that knew nothing of it
  assert.equal(s.rams.any, false);
});
test('the limits are apart enough', () => {
  assert.ok(SAME.within >= PAIR.within && MANY.n > SAME.n);
  assert.equal(meant('behind', 9, [], []), false); // we have not seen them
});
