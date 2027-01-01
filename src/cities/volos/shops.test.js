// The real shops of Volos: each stands in a wall, all of them come with their pieces, and nobody is named who should not be.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import test from 'node:test';

process.env.CITY_ID = 'volos';
const [{ CHUNK, X0, Z0 }, { houses }, { inPublic }] = await Promise.all(['geo', 'more', 'whole'].map((f) => import(`../../../tools/${f}.mjs`)));
const { SHOPS } = await import('./shops-list.js'), { shopsOf } = await import('./shops.js'), { FACES } = await import('../../world/letters.js'), { edge } = await import('./squares-build.js');
const piece = ([x, z]) => `${Math.floor((x - X0) / CHUNK)}_${Math.floor((z - Z0) / CHUNK)}`, pieces = [...new Set(SHOPS.map(piece))];

test('every shop comes with its piece of the map', async () => {
  assert.equal((await Promise.all(pieces.map(shopsOf))).flat().length, SHOPS.length);
  assert.deepEqual(await shopsOf('30_30'), []);
});
test('they have a name that can be read, and none is a doctor, a lawyer, a chemist or a telephone number', () => {
  for (const [, , name, kind, room, back, ink, face] of SHOPS) {
    assert.ok(name.length > 0 && name.length < 27 && room > 0 && back !== ink && FACES[face], name);
    assert.ok(kind !== 1 && !/\d{5}|ιατρ|γιατρ|δικηγ|φαρμακ|doctor|pharm/i.test(name), name);
  }
});
test('two of them do not share a door', () => {
  for (const [k, [x, z, name]] of SHOPS.entries()) for (const [u, v, other] of SHOPS.slice(0, k)) assert.ok(Math.hypot(u - x, v - z) > 4, `${name} and ${other}`);
});
const MODELLED = 6; // tools/landmarks.mjs
test('each stands in a wall', { skip: !existsSync(inPublic('map/graph.json')) && 'its map is not here yet' }, () => {
  const all = pieces.flatMap((k) => { const [i, j] = k.split('_').map(Number); return [-1, 0, 1].flatMap((a) => [-1, 0, 1].flatMap((b) => { const f = inPublic(`map/c/${i + a}_${j + b}.bin`); return existsSync(f) ? [...houses(f, i + a, j + b)] : []; })); });
  const lost = SHOPS.filter(([x, z]) => { const h = all.filter((b) => edge(b.rings[0], x, z) < 0.3); return !h.length || h.some((b) => b.style === MODELLED); });
  assert.deepEqual(lost, []); // in no wall, or in that of a building that has a model of its own
});
test('what the map calls by the name of a chemist or a doctor, and what has no board, is not written over a shop', async () => {
  const { shown, tend } = await import('./nameless.js'), row = (name, kind = 0, how) => [0, 0, 0, 180, name, kind, ...(how ? [how] : [])];
  const c = { shops: [row('Τάδε Δείνα', 1), row('Οδοντιατρείο Τάδε'), row('Άγιος Γεώργιος'), row('Zara'), row('Ο γιατρός της πείνας', 2), row('Chargespot - Γαλαξίας')] };
  tend(c);
  assert.deepEqual(c.shops.map((s) => s[4]), ['ΦΑΡΜΑΚΕΙΟ', 'Zara', 'Ο γιατρός της πείνας']);
  for (const [, , name] of SHOPS) assert.ok(shown(name), name);
});
