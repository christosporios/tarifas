import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ROADS } from '#here';
import { whole } from '../../tools/halfup.mjs';
import { fast, motorway, onMotorway, ranked, waits } from './motorways.js';
import { STANDS } from './stands.js';

const nav = whole(), named = (re) => nav.edges.filter((e) => e && e.one && e.cls === 0 && e.speed >= 70 && re.test(nav.names[e.name]?.[0] || '')), share = (re) => { const l = named(re); return l.filter((e) => motorway(nav, e)).length / l.length; };

test('the motorways are motorways, and the avenues are not', () => {
  for (const re of [/^Αττική Οδός$/, /^Περιφερειακή Υμηττού$/, /^Κορωπί - Αεροδρόμιο$/, /^Αθήνα - Θεσσαλονίκη/]) assert.ok(share(re) > 0.95, `${re} ${share(re)}`);
  for (const e of nav.edges) if (e && motorway(nav, e)) assert.ok(e.cls === 0 && e.one);
  const e = named(/^Αττική Οδός$/).find((q) => q.len > 60), [x, z] = nav.at(e, 30);
  assert.ok(onMotorway(nav, x, z) && !onMotorway(nav, 0, 0));
  assert.ok(fast(nav, x, z) && !fast(nav, 0, 0));
});
test('a motorway stays one where it is slow, before a toll station', () => {
  for (const e of nav.edges) if (e?.main && e.cls === 0 && e.one && /^Αττική Οδός$/.test(nav.names[e.name]?.[0] || '')) assert.ok(motorway(nav, e), `${e.i}, ${e.speed} km/h`);
  assert.ok(fast(nav, 13353.2, 4239.8) && fast(nav, 5617.1, -7526.7));
});
test('around the airport people wait at the rank alone', () => {
  const [[x, z, r]] = ROADS.ranked;
  assert.ok(ranked(x, z) && !ranked(0, 0) && !ranked(x + r + 1, z) && ranked(x + r + 1, z, 9));
  assert.equal(STANDS.filter((s) => ranked(s.x, s.z)).length, 1);
});
test('people wait for a cab in town, and neither in the fields nor beside a motorway', () => {
  const from = (x, z, r) => nav.edges.filter((e) => e?.main && e.cls <= 4 && e.name && e.len > 24 && !motorway(nav, e)).map((e) => [e, ...nav.at(e, e.len / 2)]).filter(([, a, b]) => Math.hypot(a - x, b - z) < r), part = (l) => l.filter(([e, x, z]) => waits(nav, e, x, z)).length / l.length;
  assert.ok(part(from(0, 0, 1500)) > 0.95, `${part(from(0, 0, 1500))}`);
  assert.ok(part(from(16500, 6500, 1500)) < 0.35, `${part(from(16500, 6500, 1500))}`);
  for (const [e, x, z] of from(5617, -7526, 500)) if (waits(nav, e, x, z)) { const hit = nav.nearest(x, z, 90, (q) => motorway(nav, q)); assert.ok(!hit || hit.d - hit.e.hw >= 60); }
});
