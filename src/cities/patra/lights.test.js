// The lights where Ακτή Δυμαίων meets Ελευθερίου Βενιζέλου, before which cars stood in long queues on 30 December 2026: PLACE.turns in tools/cities/patra.mjs.
import assert from 'node:assert/strict';
import test from 'node:test';

process.env.CITY_ID = 'patra'; // before anything asks which city it is: every test file is a process of its own
const [{ streets }, { ROADS }, { lightState }, { AHEAD, LEFT, OWN, RIGHT, lanesOf }] = await Promise.all(['../../../server/traffic.ts', '#here', '../../game/nav.js', '../../game/turns.js'].map((m) => import(m)));
const nav = streets(), at = (name, x, z) => {
  const stop = nav.stops.find((s) => { const [u, v] = nav.at(s.e, s.s, s.dir); return nav.names[s.e.name][0] === name && Math.hypot(u - x, v - z) < 6; });
  assert.ok(stop?.lights?.every((l) => l >= OWN), `${name} at ${x}, ${z} has no greens of its own: the streets have other numbers now, see PLACE.turns in tools/cities/patra.mjs`);
  const green = Array.from({ length: ROADS.greens[stop.lights[0] - OWN][0] * 2 }, (_, t) => lightState(stop.cl, stop.lights[0], t / 2) === 0);
  return { stop, green, begins: green.findIndex((g, t) => g && !green.at(t - 1)) / 2, ends: green.findIndex((g, t) => !g && green.at(t - 1)) / 2, round: green.length / 2 };
};
const north = at('Ακτή Δυμαίων', -916, 1610), south = at('Ακτή Δυμαίων', -926, 1581), west = at('', -938, 1596), east = at('Ελευθερίου Βενιζέλου', -903, 1590);

test('those from the west and those who turn left from Βενιζέλου are never green together, nor with Ακτή Δυμαίων', () => {
  for (const [a, b] of [[west, east], [west, north], [west, south], [east, north], [east, south]]) assert.equal(a.green.filter((g, t) => g && b.green[t]).length, 0);
});

test('those from the west go before those from Βενιζέλου, who take long to get out of the junction', () => {
  const after = (a, b) => (b.begins - a.ends + a.round) % a.round;
  assert.ok(after(west, east) < 10, `${after(west, east)} s`);
  assert.ok(after(east, west) > 20, `${after(east, west)} s`);
});

test('no two lanes from the west cross each other', () => {
  assert.deepEqual(lanesOf(west.stop.e, west.stop.dir).ways, [LEFT | AHEAD, AHEAD, AHEAD | RIGHT, RIGHT]);
  assert.deepEqual(lanesOf(east.stop.e, east.stop.dir).ways, [LEFT, LEFT, RIGHT]);
});
