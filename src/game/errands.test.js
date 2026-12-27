// «Στο φαρμακείο, Κυψέλης και Σκύρου»: only a driver with ten rides behind them hears that, and only in a voice that has it recorded.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

globalThis.location = new URL('http://localhost/?q=light');
globalThis.matchMedia = () => ({ matches: false, addEventListener() {} });
globalThis.localStorage = { getItem: () => null, setItem() {} };
const { cut } = await import('../../tools/pieces.mjs'), { errands } = await import('../../tools/errands.mjs'), { Fares, RANKS } = await import('./fares.js'), { Nav } = await import('./nav.js'), { Pieces, ROUND } = await import('./pieces.js'), { Way } = await import('./way.js');

const read = (f) => JSON.parse(readFileSync(new URL(`../../public/map/${f}.json`, import.meta.url), 'utf8')), g = read('graph'), p = read('places'), stops = read('stops'), made = read('../../lib/asked-made'), all = errands(new Nav().read(g, p));
const VOICES = ['anna', 'chrysa', 'miltiadis', 'stavros'], START = { x: 73, z: 40 };
/** The game with recordings of these errands, and of no others. */
async function world(some) {
  const voices = Object.fromEntries(VOICES.map((who) => [who, Object.fromEntries([...Object.entries(made[who]).filter(([text]) => !all.some((e) => e.text === text)), ...some.filter((e) => e.row[7] === who).map((e) => [e.text, [`id of ${e.text}`, 2.5]])])]));
  const files = cut(g, p, stops, voices), pieces = new Pieces(new Nav(), async (k) => JSON.parse(JSON.stringify(files.get(k)))), { nav } = pieces;
  await pieces.begin({ ...START, ...ROUND }), await pieces.rest(), await pieces.hold('cab', [{ ...START, ...ROUND }]);
  const known = nav.places.famous.map((f) => [f[0], f[1], f[2] / 10, f[3] / 10]), learned = [];
  return { nav, learned, cab: (done, good = done) => Object.assign(Object.create(Fares.prototype), { good, done, t: 100, lately: [], outside: 0, bound: null, known, ways: new Way(nav, known), rare: { places: () => [], asks: () => ({}) }, talk: { forget() {} }, g: { car: { ...START, h: 0, v: 0 }, nav, pieces, clock: { hour: 12 }, sound: { recorded: () => true, learn: (...clip) => learned.push(clip), preload() {} } } }) };
}
const every = await world(all), rows = new Map(all.map((e) => [e.row[0], e]));
/** Where so many passengers want to go. at: where the cab is. */
async function wishes(f, many, who, at = START) {
  const out = [];
  Object.assign(f.g.car, at);
  for (let k = 0; k < many; k++) {
    (f.bound = null), (every.learned.length = 0), await f.expect(who(k));
    f.bound.to && out.push([f.bound.to, who(k), [...every.learned]]);
  }
  return out;
}
const local = (k) => ({ tourist: false, voice: VOICES[k % 4], rank: k % 3 === 2 ? {} : undefined }), errand = ([to]) => rows.has(to.el);

test('with nine rides nobody asks for a shop at a corner, however good they were and whoever gets in', async () => {
  for (const good of [0, 9, RANKS[3].from, 40]) for (const at of [START, { x: -1400, z: -3300 }]) assert.deepEqual((await wishes(every.cab(9, good), 50, local, at)).filter(errand), []);
  const real = Math.random; // and not when chance would have it every time
  Math.random = () => real() * 0.12;
  try {
    assert.deepEqual((await wishes(every.cab(9, 40), 40, local)).filter(errand), []);
    // the same for whoever gets in before the way there has been settled
    const settled = (done) => Array.from({ length: 40 }, () => [Object.assign(every.cab(done), { p: { voice: 'anna' }, tourist: false }).destination()]).filter(errand).length;
    assert.deepEqual([settled(9), settled(10) > 0], [0, true]);
  } finally { Math.random = real; }
});
test('from the tenth on one passenger in eight or so does, in any rank', async () => {
  for (const good of [0, 10, 40]) {
    const l = await wishes(every.cab(10, good), 400, (k) => ({ tourist: false, voice: VOICES[k % 4] })), n = l.filter(errand).length;
    assert.ok(n > 20 && n < 90, `${n} of ${l.length} with ${good} good rides`);
  }
});
test('no tourist and no rare passenger ever does', async () => {
  const real = Math.random;
  Math.random = () => real() * 0.12;
  try {
    assert.ok((await wishes(every.cab(40), 20, local)).some(errand));
    for (const who of [{ tourist: true, voice: 'sloane' }, { tourist: false, voice: 'anna', guest: 'pateras' }]) assert.deepEqual((await wishes(every.cab(40), 40, () => who)).filter(errand), []);
  } finally { Math.random = real; }
});
test('it is heard in the voice that has it, and leads to the door and to the street before it', async () => {
  const l = (await wishes(every.cab(40), 400, (k) => ({ tourist: false, voice: VOICES[k % 4] }))).filter(errand);
  assert.ok(new Set(l.map(([to]) => to.el)).size > 15);
  for (const [to, { voice }, learned] of l) {
    const { text, row: [el, en, x, z, i, px, pz, who, ask] } = rows.get(to.el);
    assert.deepEqual([who, to.ask, to.en], [voice, [ask, `To ${en}, please.`], en]);
    assert.deepEqual(learned, [[who, text, { url: `spoken/id of ${text}.mp3`, secs: 2.5 }]]);
    assert.deepEqual([to.x, to.z, to.px, to.pz, to.e.i, to.seen], [x / 10, z / 10, px / 10, pz / 10, i, el]);
    assert.ok(Math.hypot(to.x - to.px, to.z - to.pz) < to.radius); // whoever stops before the door has arrived
  }
});
test('one without a recording is not asked for', async () => {
  const some = all.filter((e) => e.row[7] === 'anna').slice(0, 9), { nav, cab } = await world(some), f = cab(40);
  assert.deepEqual(nav.places.errands.map((e) => e[0]).sort(), some.map((e) => e.row[0]).sort());
  assert.deepEqual((await wishes(f, 150, (k) => ({ tourist: false, voice: VOICES[1 + (k % 3)] }))).filter(errand), []);
});
test('whoever begins again from the first day is asked nothing that was meant for the driver they were', () => {
  const f = Object.assign(every.cab(40), { save() {}, rare: { forget() {} }, bound: { to: {} } });
  f.reset();
  assert.deepEqual([f.done, f.bound], [0, null]);
});
