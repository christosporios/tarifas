import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { Nav } from './nav.js';
import { Way } from './way.js';

const read = (f) => JSON.parse(readFileSync(new URL(`../../public/map/${f}.json`, import.meta.url), 'utf8'));
const nav = new Nav().read(read('graph'), read('places')), ways = new Way(nav, nav.places.famous.map((f) => [f[0], f[1], f[2] / 10, f[3] / 10]));
/** Just outside each gate, and a place well inside. */
const NTUA = { gates: { zografou: [3850, -76], kokkinopoulou: [4040, -764], xenonon: [3848, -602], katechaki: [4355, -660] }, inside: [[4148, -274], [4294, -447], [3814, -100], [4501, -8]] };
const UOA = { gates: { zografou: [4128, 480], kaisarianis: [3480, 1000], ilisia: [2700, 320] }, inside: [[3933, 659], [4279, 744], [3683, 671], [4252, 989], [2791, 801]] };
const at = ([x, z]) => { const h = nav.nearest(x, z, 40, (e) => e.main && e.cls <= 5), [cx, cz, dx, dz] = nav.at(h.e, h.s, 1); return { x: cx, z: cz, px: cx, pz: cz, e: h.e, s: h.s, en: '', h: Math.atan2(dz, dx) }; };

for (const [name, { gates, inside }] of Object.entries({ NTUA, UOA })) test(`${name}: in by every gate and out by every other, past each of the schools`, () => {
  for (const [g, gate] of Object.entries(gates)) for (const p of inside) for (const [from, to] of [[gate, p], [p, gate]]) {
    const w = ways.plan(at(from), at(to)), far = Math.hypot(from[0] - to[0], from[1] - to[1]);
    assert.ok(w && w.dist < 3 * far + 1500, `${g} and ${p}: ${w?.dist}`);
    assert.ok(w.legs.every((l) => l.e.cls <= 5));
  }
});
test('the roads of the campuses are slow, and those with bare kerbs have no cars at them', () => {
  const quiet = nav.edges.filter((e) => e.quiet);
  assert.ok(quiet.length > 200);
  for (const e of quiet) assert.ok(e.main && e.cls >= 4 && e.cls <= 5 && e.speed <= 40, `${e.i}`);
  for (const e of quiet) if (e.bare) assert.ok(!e.kerbside && !e.kerbleft, `${e.i}`);
});
