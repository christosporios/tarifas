import test from 'node:test';
import assert from 'node:assert/strict';

const kept = new Map();
globalThis.localStorage = { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, v), removeItem: (k) => kept.delete(k) };
const { Garage } = await import('./garage.js'), { CARS, FITS, GIFT, heard, SEEN, SHOWN, told, TOOTS } = await import('./cars.js'), { bought, FREE, GIVES, HORNS, PRICES } = await import('./bought.js'), { REAL } = await import('../actors/makes.js'), { TUNES } = await import('../cab/drive.js');

test('every car is one that the game has, and none is as good as the finer cab', () => {
  for (const { id, tune, pass } of CARS) {
    assert.ok(REAL.some((r) => r.id === id), id);
    assert.equal(!tune, !!pass, id);
    if (tune) assert.ok(tune.pull < TUNES.fine.pull && tune.drag > TUNES.fine.drag && tune.brake < TUNES.fine.brake && tune.grip < TUNES.fine.grip && tune.most < TUNES.fine.most, id);
    if (tune) assert.ok(tune.pull <= 1.06 && tune.grip <= 1.05 && tune.most <= 41, id);
  }
});
test('what is neither driven for nor comes with the pass is in nothing better than the first car, and what is only for its looks is the same', () => {
  const MORE = ['pull', 'brake', 'grip', 'most'], LESS = ['drag', 'revs', 'noise', 'thirst'], [first] = CARS, all = (c) => ({ ...c.tune, thirst: c.thirst });
  assert.deepEqual(Object.keys(all(first)).sort(), [...MORE, ...LESS].sort(), 'a new value has to say here which way is better');
  for (const c of CARS) {
    if (c.looks) assert.deepEqual([all(c), c.price, !!c.pass], [all(first), 0, false], c.id);
    if (c.price || c.id === GIFT) continue;
    for (const k of MORE) assert.ok(all(c)[k] <= all(first)[k], `${c.id}: ${k}`);
    for (const k of LESS) assert.ok(all(c)[k] >= all(first)[k], `${c.id}: ${k}`);
  }
  assert.deepEqual(CARS.filter((c) => c.pass).map((c) => c.id), [GIFT]);
  assert.deepEqual(SHOWN.map((c) => c.id), ['octavia2', 'prius3', 'octavia', 'e213']);
});
test('what one buys is still there the next day, and goes on any of the cars', () => {
  const g = new Garage();
  assert.equal(g.now(), 'octavia2');
  g.buy('prius3'), g.buyFit('wheels', 'gold'), g.put('prius3', 'wheels', 'gold'), g.put('prius3', 'sticker', 'flames');
  const next = new Garage();
  assert.equal(next.now(), 'prius3');
  assert.deepEqual([next.look('prius3').on.wheels, next.look('prius3').on.sticker, next.look('octavia2').on.wheels], ['gold', 'none', 'stock']);
  next.clear();
  assert.equal(new Garage().cars.size, 1);
});
test('what an advertiser gave us stands in the garage only of whoever has it from us, and nobody can buy it', () => {
  kept.clear(), bought.clear?.();
  const g = new Garage(), theirs = FITS.sticker.all.filter((f) => f[3]).map(([id]) => id), seen = (one) => one.all('sticker').map(([id]) => id).filter((id) => theirs.includes(id));
  assert.deepEqual(theirs, ['wealthy', 'wealthyblue', 'wealthynight', 'tipsool']);
  assert.deepEqual([seen(g), theirs.map((id) => g.owns('sticker', id))], [[], [false, false, false, false]]);
  for (const id of theirs) g.buyFit('sticker', id), g.put('octavia2', 'sticker', id);
  assert.deepEqual([seen(g), g.look('octavia2').on.sticker], [[], 'none'], 'not for nothing either');
  g.given(bought.given(['wealthyhood', 'scent']));
  assert.deepEqual([seen(g), g.look('octavia2').on.sticker, g.look(GIFT).on.sticker], [['wealthy', 'wealthyblue', 'wealthynight'], 'wealthy', 'wealthy']);
  g.put('octavia2', 'sticker', 'wealthynight');
  assert.equal(heard(JSON.parse(new Garage().looks('octavia2'))).on.sticker, 'wealthynight', 'and others see it');
  assert.equal(g.all('wheels').length, FITS.wheels.all.length);
  kept.clear(), bought.clear?.();
});
test('the sticker of Πατατούλης is for sale to everybody, and whoever bought it before or has it from us has it already', () => {
  const sees = (g) => g.all('sticker').some(([id]) => id === 'potato');
  bought.clear(), kept.clear();
  const g = new Garage();
  assert.deepEqual([sees(g), g.owns('sticker', 'potato'), FITS.sticker.all.find(([id]) => id === 'potato')[2]], [true, false, 300]);
  g.put('octavia2', 'sticker', 'potato'), assert.equal(g.look('octavia2').on.sticker, 'none', 'not for nothing');
  g.buyFit('sticker', 'potato'), g.put('octavia2', 'sticker', 'potato');
  assert.deepEqual([new Garage().owns('sticker', 'potato'), new Garage().look('octavia2').on.sticker], [true, 'potato']);
  g.clear(), bought.given(['patatoulis']);
  assert.equal(new Garage().owns('sticker', 'potato'), true, 'from us');
  bought.clear(), kept.set('tarifas-car', JSON.stringify({ own: ['sticker:tipsool'] }));
  assert.equal(new Garage().owns('sticker', 'tipsool'), false);
  g.clear();
});
test('a sticker from us costs nothing, goes on the cab at once and stays, but not over one that they have chosen', () => {
  for (const [gift, [kind, id]] of Object.entries(FREE)) assert.ok(GIVES.includes(gift) && !PRICES[gift] && FITS[kind].all.some(([is]) => is === id), gift);
  const g = new Garage();
  assert.equal(g.owns('sticker', 'potato'), false);
  g.given(bought.given(['patatoulis', 'dog']));
  const next = new Garage();
  assert.deepEqual([next.owns('sticker', 'potato'), next.owns('sticker', 'flames'), next.look('octavia2').on.sticker, next.look(GIFT).on.sticker, heard(JSON.parse(next.looks('octavia2'))).on.sticker], [true, false, 'potato', 'potato', 'potato']);
  next.put('octavia2', 'sticker', 'none'), next.given(bought.given(['patatoulis']));
  assert.equal(new Garage().look('octavia2').on.sticker, 'none', 'a gift comes once');
  bought.clear(), next.clear();
  assert.equal(new Garage().owns('sticker', 'potato'), false, 'a new game is without it');
  const other = new Garage();
  other.buyFit('sticker', 'flames'), other.put('octavia2', 'sticker', 'flames'), other.given(bought.given(['patatoulis']));
  assert.deepEqual([other.look('octavia2').on.sticker, other.owns('sticker', 'potato')], ['flames', true]);
  bought.clear(), other.clear();
});
test('a car that nobody can have is the first one, whatever an old save or a page says', () => {
  for (const { id } of CARS.filter((c) => c.looks)) {
    kept.set('tarifas-car', JSON.stringify({ cars: [id, 'prius3'], car: id, own: ['wheels:gold'], on: { [id]: { wheels: 'gold' } } }));
    const g = new Garage();
    assert.deepEqual([g.now(), g.now(true), g.has(id), g.has(id, true), g.has('prius3')], ['octavia2', GIFT, false, false, true]);
    g.buy(id, 9e9), g.take(id), assert.deepEqual([g.now(), new Garage().now(), new Garage().has(id)], ['octavia2', 'octavia2', false]);
  }
});
test('the others hear nothing of a cab that nobody has chosen or put anything on', () => {
  kept.clear();
  const g = new Garage();
  assert.deepEqual([g.looks('octavia2'), g.looks(GIFT)], ['null', 'null']);
  g.buyFit('wheels', 'gold'), g.put('octavia2', 'wheels', 'gold');
  assert.deepEqual([JSON.parse(g.looks('octavia2')), g.looks(GIFT)], [told(g.look('octavia2')), 'null']);
  g.take('octavia2'), assert.deepEqual(JSON.parse(g.looks(GIFT)), told({ car: GIFT }));
});
test('the pass brings a cab of its own, and when it runs out they are back in the car from before', () => {
  kept.clear();
  const g = new Garage();
  g.buy('prius3');
  assert.deepEqual([g.now(), g.now(true), g.has('e213'), g.has('e213', true)], ['prius3', 'e213', false, true]);
});
test('with the pass one can also drive the plain ones: until it is over, also if it was made longer, and not in the next', () => {
  kept.clear();
  const DAY = 864e5, g = new Garage();
  g.take('octavia2', 3 * DAY), assert.equal(g.now(true), 'octavia2');
  g.runs(5 * DAY, 2 * DAY), assert.equal(new Garage().now(true), 'octavia2');
  const next = new Garage();
  next.runs(5 * DAY, 4 * DAY), assert.equal(next.now(true), 'octavia2');
  next.runs(9 * DAY, 8 * DAY), assert.deepEqual([next.now(true), new Garage().now(true)], ['e213', 'e213']);
});
test('others hear what a cab looks like, and nothing that nobody could have', () => {
  const look = { car: 'e211', on: { wheels: 'gold', sign: 'disco', sticker: 'eyes', tint: 'dark' } };
  assert.deepEqual(heard(told(look)), look);
  assert.deepEqual([heard(told({ ...look, horn: 'truck' })), TOOTS], [{ ...look, horn: 'truck' }, Object.keys(HORNS)]);
  const g = new Garage();
  kept.clear(), g.reset(), bought.add('melody'), assert.equal(heard(JSON.parse(g.looks('octavia2'))).horn, 'melody', 'also of a cab that looks like all others');
  bought.fit(''), assert.equal(g.looks('octavia2'), 'null'), bought.clear();
  for (const bad of [null, 'x', [], told(look).slice(1), [99, ...told(look).slice(1)], told(look).map((v) => v + 0.5), [...told(look), 0, 0], [0, -1, 0, 0, 0, 0], [0, 0, 0, 0, 0, 9]]) assert.equal(heard(bad), null);
  assert.equal(SEEN.length, 4);
  for (const kind in FITS) assert.equal(FITS[kind].all[0][2], 0);
});
