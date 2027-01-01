// What a driver has done on the road: heard from the same notes as our server hears it, and with the same names.
import assert from 'node:assert/strict';
import { test } from 'node:test';

const kept = {};
globalThis.localStorage = { getItem: (k) => kept[k] ?? null, setItem: (k, v) => void (kept[k] = String(v)), removeItem: (k) => void delete kept[k] };
Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '' });
const { DEEDS, Deeds, ODD, deed } = await import('./deeds.js'), { KINDS, found } = await import('../../lib/events.ts');

const all = [
  ...['tree', 'nuts', 'souvlaki', 'coffee', 'cigar', 'bougatsa'].flatMap((ware) => [['seller', { ware, yes: true }], ['seller', { ware, yes: false, late: true }], ['seller', { ware, left: true }]]),
  ['kalanta', { yes: true, coin: 1 }], ['kalanta', { yes: true, coin: 0 }], ['kalanta', { yes: false }], ['kalanta', { yes: true, left: true }], ['washer', { yes: true }], ['washer', { yes: true, left: true }], ['washer', { missed: 'gone' }], ['washer', {}],
  ['check', { secs: 9 }], ['check', { secs: 9, fine: 10 }], ['check', { secs: 9, fine: 20, meter: true }], ['check', { ran: true, fine: 4 }], ['check', { crash: true, fine: 4 }], ['check', { crash: true, own: true }], ['check', { secs: 2, left: true }], ['check', { secs: 2, again: true }], ['closed', { kind: 'march', in: true }], ['closed', { kind: 'market', in: true }], ['closed', { kind: 'march' }],
  ...ODD.map((theme) => ['omen', { theme, level: 1 }]), ['omen', { theme: 'nothing' }], ['fireworks', null], ['air', { secs: 3 }], ...['check', 'closed', 'jam', 'rank'].map((what) => ['told', { what, asked: true }]),
  ['board', { at: '12 -40', queue: 3 }], ['board', { metres: 10 }], ['stand', { at: '12 -40', there: 1 }], ['refused', { stars: 1 }], ['refused', {}], ['put out', { stars: 1 }], ['put out', {}], ['deal', { extra: 2 }], ['open', {}], ['hit', { kind: 'tree' }],
  ['pita', { yes: true, coin: true }], ['pita', { yes: true, theirs: true }], ['pita', { yes: true }], ['pita', { yes: false }], ['pita', null],
  ['petrol', { filled: true, euros: 20 }], ['petrol', { filled: true, finer: true, euros: 20 }], ['petrol', { dry: true, euros: 40 }], ['petrol', { low: 1 }], ['petrol', {}],
];
const ours = new Set([...Object.values(DEEDS).flatMap(([, of]) => of), ...ODD.map((t) => `omen ${t}`)]);

test('a note is the same thing here and on the server', () => {
  for (const [what, more] of all) {
    const theirs = found([[1, what, more]]).map((e) => `${e.what} ${e.how}`).filter((id) => ours.has(id));
    assert.deepEqual([deed(what, more)].filter(Boolean), theirs, `${what} ${JSON.stringify(more)}`);
  }
  assert.deepEqual([...ours].filter((id) => !(id.split(' ')[0] in KINDS)), []);
  assert.deepEqual([...ODD].sort(), Object.keys(KINDS.omen[2]).sort());
});
test('it is counted, joined once with what is known from before, and gone with a new game', () => {
  const mine = new Deeds();
  mine.note('seller', { ware: 'coffee', yes: true }), mine.note('seller', { ware: 'coffee', yes: true }), mine.note('hit', { kind: 'tree' }), mine.use('palm'), mine.use('menu'), mine.note('omen', { theme: 'cats' });
  assert.deepEqual([mine.did, mine.odd, mine.whole], [{ 'seller coffee': 2, 'palm given': 1, 'omen cats': 1 }, 1, false]);
  mine.join({ 'seller coffee': 9, 'palm given': 1, 'putout star': 2, 'putout out': 1, 'kalanta coin': 4, 'seller no': 7 });
  mine.note('seller', { ware: 'coffee', yes: true });
  const page = new Deeds(), { done, left } = page.list; // another page of the same browser
  assert.deepEqual(done, [['Φρέντο από καφέ', 10], ['Πελάτης που κατεβάσατε', 3], ['Μούντζα', 1], ['Κάλαντα', 4]]);
  assert.equal(left, Object.values(DEEDS).filter(([, , rare]) => !rare).length - 3); // the carols come once a year
  page.forget();
  assert.deepEqual([new Deeds().did, new Deeds().whole], [{}, true]);
  kept['tarifas-deeds'] = '{"did":{"seller coffee":"<b>","nonsense":3,"palm given":-1}}';
  assert.deepEqual(new Deeds().did, {});
});
