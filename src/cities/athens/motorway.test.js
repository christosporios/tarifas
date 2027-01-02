// The motorways round Athens as the map has them: how steep they are, that the toll stations lie on their roads, and that nothing at an exit stands in a lane. Made by tools/evenly.mjs, plazas.mjs, tolls.mjs and motorway-signs.mjs.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ROADS } from '#here';
import { ground, whole } from '../../../tools/whole.mjs';
import { liftAt, onStreet } from '../../game/decks.js';
import { Nav } from '../../game/nav.js';
import { LEAST, opened, takes } from '../../game/tolls.js';
import { NOSES } from './motorway-signs.js';

const { graph, places } = whole(), nav = new Nav().read(graph, places), H = ground();
const big = nav.edges.filter((e) => e.cls === 0 && /^(Αττική Οδός|Περιφερειακή Υμηττού|Αυτοκινητόδρομος Α621)$/.test(nav.names[e.name]?.[0] || ''));

test('a motorway has no ramps like those in the middle of the city', () => {
  let steep = 0, all = 0;
  for (const e of big) for (let s = 0; s + 10 <= e.len; s += 5) {
    const [a, b] = [s, s + 10].map((d) => { const [x, z] = nav.at(e, d); return H(x, z) + liftAt(e, d); });
    all++, Math.abs(b - a) > 1 && steep++;
  }
  assert.ok(big.length > 100 && steep / all < 0.01, `${steep} of ${all} places climb more than 10 in a hundred`);
});
test('every booth stands beside the street that one pays in', () => {
  const on = (ROADS.tolls || []).filter((t) => t.zone);
  assert.ok(on.length > 30);
  for (const t of on) for (const [i] of t.zone.edges) assert.equal(nav.edges[i]?.cls, 0);
});
test('as many booths are open as the hour asks for, and those with a transponder always', () => {
  const at = (hour) => Array.from({ length: 200 }, (_, k) => opened(12, 4, k, Date.parse('2026-12-28T00:00:00+02:00') + hour * 36e5)), mean = (l) => l.reduce((a, b) => a + b) / l.length;
  assert.ok(mean(at(8.5)) > mean(at(3)) + 2);
  for (const h of [0, 3, 8.5, 13, 18.5, 23.9]) assert.ok(at(h).every((n) => n >= 5 && n <= 12));
  assert.ok(takes(0, 1) > takes(2, 1) && takes(20, 1) === LEAST);
});
test('the drum at an exit stands between the two roads', () => {
  assert.ok(NOSES.length > 80);
  for (const [x, z, a] of NOSES.map(([x, z, a]) => [x / 10, z / 10, a / 1000])) for (const u of [0, 2]) {
    const p = [x + Math.cos(a) * u, z + Math.sin(a) * u], r = nav.nearest(...p, 12, (e) => e.cls < 5 && !e.up);
    assert.ok(!r || onStreet(r.e, ...p)[0] > r.e.hw - 0.4, `${x}, ${z}`);
  }
});
