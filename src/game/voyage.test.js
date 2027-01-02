// Where those go who get in at a taxi rank: often a very long way. CITY_ID=thessaloniki for that city.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { whole } from '../../tools/whole.mjs';
Object.assign(globalThis, { localStorage: { getItem: () => null, setItem() {} }, matchMedia: () => ({ matches: false, addEventListener() {} }), location: new URL('http://localhost/?q=light') });
const { Fares } = await import('./fares.js'), { Nav } = await import('./nav.js'), { STANDS } = await import('./stands.js'), { Way } = await import('./way.js');

const { graph, places, stops } = whole(), nav = new Nav().read(graph, places).serve(stops), ways = new Way(nav, nav.places.famous.map((f) => [f[0], f[1], f[2] / 10, f[3] / 10]), null);
/** Where somebody goes who gets in at the front of this rank, or beside it in the street. good: rides of the driver that went well. */
function goes({ places: [p] }, good, rank, tourist = false) {
  const f = Object.assign(Object.create(Fares.prototype), { ways, known: ways.known, good, done: 5, lately: [], tourist, p: { voice: 'anna', rank }, g: { nav, car: { ...p, v: 0 }, sound: { recorded: () => true }, clock: { hour: 14 } } });
  return f.destination();
}
/** The part of the rides that go further than so many metres as the crow flies. */
const share = (metres, ...how) => { let n = 0, k = 0; for (const s of STANDS) for (let i = 0; i < 12; i++) { const to = goes(s, ...how); if (to && ++n && Math.hypot(to.x - s.x, to.z - s.z) > metres) k++; } return k / n; };

test('at every rank everybody knows where to go, whoever drives', () => {
  for (const s of STANDS) for (const good of [2, 6, 11, 20]) for (const tourist of [false, true]) for (let i = 0; i < 4; i++) assert.ok(goes(s, good, true, tourist), `${s.key}, ${good} good rides`);
});
test('from a rank very long rides are much more likely than from the street beside it', () => {
  for (const [good, far] of [[2, 3000], [6, 4500], [11, 4500]]) {
    const street = share(far, good, false), rank = share(far, good, true);
    assert.ok(rank > street + 0.2, `${good} good rides: ${rank.toFixed(2)} and ${street.toFixed(2)} in the street`);
    assert.ok(rank < 0.75, `${rank.toFixed(2)}: some go round the corner`);
  }
});
test('one in twenty from the street goes to the airport and one in fifteen from a rank, but nobody with a beginner', async () => {
  const { field } = await import('./air.js'), [s] = STANDS.filter((s) => Math.hypot(s.x, s.z) < 2500);
  const part = (good, rank, N = 4000) => { let n = 0; for (let i = 0; i < N; i++) { const to = goes(s, good, rank); if (to && field(to)) n++; } return n / N; };
  const street = part(11, false), rank = part(11, true);
  assert.ok(street > 0.036 && street < 0.066, `street ${street}`), assert.ok(rank > 0.05 && rank < 0.085, `rank ${rank}`), assert.equal(part(2, true, 400), 0);
});
