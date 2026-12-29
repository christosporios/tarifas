// «Στο Αιγινήτειο»: only drivers with some rides behind them hear that, from people of the town, at hours when it is open, and only in a voice that has it recorded.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

globalThis.location = new URL('http://localhost/?q=light');
globalThis.matchMedia = () => ({ matches: false, addEventListener() {} });
globalThis.localStorage = { getItem: () => null, setItem() {} };
const { cut } = await import('../../tools/pieces.mjs'), { asksInsider, insider, signed } = await import('./asks.js'), { INSIDER } = await import('./doors.js'), { Fares } = await import('./fares.js'), { Nav } = await import('./nav.js'), { Pieces, ROUND } = await import('./pieces.js'), { Way } = await import('./way.js');

const read = (f) => JSON.parse(readFileSync(new URL(`../../public/map/${f}.json`, import.meta.url), 'utf8')), START = { x: 73, z: 40 }, VOICES = ['anna', 'chrysa', 'miltiadis', 'stavros'];
const files = cut(read('graph'), read('places'), read('stops'), Object.fromEntries(VOICES.map((v) => [v, {}]))), pieces = new Pieces(new Nav(), async (k) => JSON.parse(JSON.stringify(files.get(k)))), { nav } = pieces;
await pieces.begin({ ...START, ...ROUND }), await pieces.rest(), await pieces.hold('cab', [{ ...START, ...ROUND }]);
const known = nav.places.famous.map((f) => [f[0], f[1], f[2] / 10, f[3] / 10]), rows = new Map(INSIDER.map((f) => [f[0], f])), asked = new Map(INSIDER.map((f) => [asksInsider(f[0]), insider(f[0])]));
const spoken = (text, who) => !asked.has(text) || asked.get(text) === who;
const cab = (done, hour = 12, recorded = spoken) => Object.assign(Object.create(Fares.prototype), { good: done, done, t: 100, lately: [], outside: 0, bound: null, known, ways: new Way(nav, known), rare: { places: () => [], asks: () => ({}) }, talk: { forget() {} }, g: { car: { ...START, h: 0, v: 0 }, nav, pieces, clock: { hour }, sound: { recorded, learn() {}, preload() {} } } });
/** Which of them so many passengers ask for. */
async function wishes(f, many, more = {}) {
  const out = [];
  for (let k = 0; k < many; k++) {
    const p = { tourist: false, voice: VOICES[k % 4], ...more };
    f.bound = null;
    await f.expect(p);
    if (rows.has(f.bound.to?.el)) out.push([f.bound.to, p]);
  }
  return out;
}
const said = (l) => l.filter(([to]) => !to.el.includes(','));

test('with nine rides nobody asks for them; with ten some do, saying where it is; with twenty-five also those who leave that out', async () => {
  assert.equal((await wishes(cab(9), 150)).length, 0);
  const some = await wishes(cab(10), 500), more = await wishes(cab(25), 900);
  assert.ok(some.length > 15 && some.length < 130, `${some.length} of 500`);
  assert.equal(said(some).length, 0);
  assert.ok(said(more).length > 0);
});
test('tourists and well-known passengers never do, nor a voice that has no recording of it', async () => {
  assert.equal((await wishes(cab(40), 150, { tourist: true, voice: 'sloane' })).length, 0);
  assert.equal((await wishes(cab(40), 150, { guest: 'somebody' })).length, 0);
  assert.equal((await wishes(cab(40), 150)).filter(([to, p]) => insider(to.el) !== p.voice).length, 0);
  assert.equal((await wishes(cab(40, 12, (text) => !asked.has(text)), 150)).length, 0);
});
test('nobody goes to a closed shop, or to a club in the morning', async () => {
  const shut = ([, , , , , , , open], h) => open && !(open[0] < open[1] ? h >= open[0] && h < open[1] : h >= open[0] || h < open[1]);
  for (const hour of [3.5, 10, 23.5]) {
    const got = await wishes(cab(40, hour), 400);
    assert.ok(got.length > 0);
    assert.deepEqual(got.filter(([to]) => shut(rows.get(to.el), hour)).map(([to]) => to.el), []);
  }
});
test('they ask in the words that are recorded, and the passenger gets out at the door', async () => {
  for (const [to] of await wishes(cab(40), 200)) {
    const [el, en, , , , px, pz] = rows.get(to.el);
    assert.deepEqual([to.forms, to.en, Math.round(to.px), Math.round(to.pz)], [[asksInsider(el)], en, px, pz]);
  }
});
test('each voice has its share of them', () => {
  const many = VOICES.map((v) => INSIDER.filter((f) => insider(f[0]) === v).length);
  assert.ok(Math.min(...many) * 2 > Math.max(...many), many.join());
});
test('the map writes the name without what kind of place it is', () => {
  assert.deepEqual(['στο Θανάση, το σουβλατζίδικο στο Μοναστηράκι', 'στα Καραμανλίδικα, το μεζεδοπωλείο στην Ευριπίδου', 'στου Φιλίππου, την ταβέρνα στο Κολωνάκι'].map(signed), ['Θανάση', 'Καραμανλίδικα', 'Φιλίππου']);
});
