// The lights of the two junctions where Larissa stood still on its first afternoon: PLACE.turns in tools/cities/larissa.mjs.
import assert from 'node:assert/strict';
import test from 'node:test';

process.env.CITY_ID = 'larissa'; // before anything asks which city it is: every test file is a process of its own
const [{ streets }, { ROADS }, { lightState }, { OWN }] = await Promise.all(['../../../server/traffic.ts', '#here', '../../game/nav.js', '../../game/turns.js'].map((m) => import(m)));
const nav = streets(), at = (name, x, z) => {
  const stop = nav.stops.find((s) => { const [u, v] = nav.at(s.e, s.s, s.dir); return nav.names[s.e.name][0] === name && Math.hypot(u - x, v - z) < 6; });
  assert.ok(stop?.lights?.every((l) => l >= OWN), `${name} at ${x}, ${z} has no greens of its own: the streets have other numbers now, see PLACE.turns in tools/cities/larissa.mjs`);
  return Array.from({ length: ROADS.greens[stop.lights[0] - OWN][0] * 2 }, (_, t) => lightState(stop.cl, stop.lights[0], t / 2) === 0);
}, both = (a, b) => a.filter((v, t) => v && b[t]).length / 2;

test('Παναγούλη, Ολύμπου and Κύπρου share one lane and are never green together', () => {
  const [a, b, c] = [at('Αλεξάνδρου Παναγούλη', 224, -50), at('Ολύμπου', 203, -63), at('Κύπρου', 194, -56)];
  assert.equal(both(a, b) + both(b, c) + both(a, c), 0);
});

test('whoever comes from Λαμπράκη into the square finds the light behind the next bend green all the time', () => {
  const from = at('Γρηγορίου Λαμπράκη', -363, -303), next = at('', -334, -293), out = at('Κενταύρων', -335, -268), green = from.filter(Boolean).length / 2;
  assert.ok(green >= 20);
  assert.equal(both(from, next), green);
  assert.equal(both(from, out), green);
  assert.equal(both(from, at('', -358, -304)), 0, 'and nobody comes round the square across its way');
});
