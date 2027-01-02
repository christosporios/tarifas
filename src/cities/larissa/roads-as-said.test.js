// Lanes and taxi ranks as drivers of the city and photographs have them.
import assert from 'node:assert/strict';
import test from 'node:test';

process.env.CITY_ID = 'larissa'; // before anything asks which city it is: every test file is a process of its own
const [{ Town, whole }, { stretch }, { PLACE }, { lines }] = await Promise.all(['halfup', 'renew', 'cities/index', 'halfup'].map((f) => import(`../../../tools/${f}.mjs`))), nav = whole();

test('streets have the lanes that photographs show, and no line where there is one lane only', () => {
  for (const s of PLACE.renewed) for (const e of stretch(nav, s)) {
    if (s.lanes) assert.equal(e.fwd.length, s.lanes, `${s.name} #${e.i}: CITY_ID=larissa node tools/renew.mjs`), assert.equal(lines(e).length, s.lanes - 1);
    if (s.speed) assert.equal(e.speed, s.speed);
    if (s.cabs) assert.ok(e.main, s.name);
  }
});
test('the Φρούριο is as high as in the survey, and the yard of Άγιος Αχίλλιος level', async () => {
  const [{ makeHeight, CENTRE }, { readHeights }, { inPublic }] = await Promise.all(['geo', 'gentle', 'whole'].map((f) => import(`../../../tools/${f}.mjs`))), H = makeHeight(readHeights(inPublic('map/height.bin')), CENTRE), way = 'CITY_ID=larissa node tools/hill.mjs';
  assert.ok(H(-140, -335) > 16.5, way);
  const yard = [[-281, -336], [-247, -336], [-281, -305], [-247, -305], [-264, -320]].map((p) => H(...p));
  assert.ok(Math.max(...yard) - Math.min(...yard) < 1, `${yard}`);
});
test('five ranks are in the street where a driver of the city has them, and not in the next one', async () => {
  const [{ STANDS }, { default: real }, { toX, toZ }] = await Promise.all(['../../game/stands.js', '../../../tools/cities/larissa-stands.mjs', '../../../tools/geo.mjs'].map((f) => import(f))), told = real.filter((r) => r[3]);
  assert.equal(told.length, 5);
  for (const [lat, lon, , [x, z]] of told) {
    const { e } = nav.nearest(x, z, 12, (o) => o.main), s = STANDS.find((o) => o.places.some((p) => nav.nearest(p.x, p.z, 6, (o) => o === e)));
    assert.ok(s && s.places.some((p) => Math.hypot(p.x - toX(lon), p.z - toZ(lat)) < 45), `${nav.names[e.name]?.[0]} ${x}, ${z}: CITY_ID=larissa node --import tsx tools/stands.mjs`);
  }
});
test('the traffic keeps out of the streets that are for buses and cabs, and a cab may go in', async () => {
  const { Flow } = await import('../../game/flow.js'), flow = new Flow(nav, 0);
  for (const [name, x, z] of [['Ελευθερίου Βενιζέλου', 150, -134], ['Μεγάλου Αλεξάνδρου', 14, 20], ['Μεγάλου Αλεξάνδρου', 18, 200]]) {
    const { e } = nav.nearest(x, z, 12, (o) => nav.names[o.name]?.[0] === name);
    assert.ok(e.main && !flow.leads(e, 1), `${name} ${x}, ${z}`);
    for (const o of nav.nodes[e.a].all) if (o !== e && o.cls < 5) for (const d of [1, -1]) assert.ok(!flow.goes(o, d).some((g) => g === e || g?.e === e), name);
  }
});
test('the ring road does not go down between two bridges and up again, and the bridges over the river stay as level as they are', async () => {
  const [{ makeHeight, CENTRE }, { readHeights }, { heightOf, steepness }, { inPublic }] = await Promise.all(['geo', 'gentle', 'even', 'whole'].map((f) => import(`../../../tools/${f}.mjs`))), H = makeHeight(readHeights(inPublic('map/height.bin')), CENTRE), y = heightOf(nav, H);
  const { most } = steepness(nav, H);
  assert.ok(most < 0.09, `${most}: CITY_ID=larissa node tools/even.mjs`);
  for (const [x, z] of [[-1127, 2529], [-991, 2608]]) { const { e, s } = nav.nearest(x, z, 12, (o) => o.cls === 0); assert.ok(y(e, s) > 14.2, `${y(e, s)} m at ${x}, ${z}`); }
  for (const [x, z] of [[-1290, 70], [-745, -1550]]) { const { e, s } = nav.nearest(x, z, 25, (o) => o.up && o.cls === 0), v = [-30, 0, 30].map((d) => y(e, Math.min(e.len, Math.max(0, s + d)))); assert.ok(Math.abs(v[0] + v[2] - 2 * v[1]) < 0.4, `${v}`); }
});
test('nobody parks in the fields, nor on the avenues with a guard rail', async () => {
  const [{ houses, lonely }, { open }, { CHUNK, X0, Z0 }] = await Promise.all(['lonely', 'halfup', 'geo'].map((f) => import(`../../../tools/${f}.mjs`))), town = new Town(), none = new Set(lonely(nav, houses(town)));
  assert.ok(none.size > 1000 && [...none].every((e) => e.lone && !e.kerbside && !e.kerbleft), 'CITY_ID=larissa node tools/lonely.mjs, then halfup');
  let n = 0;
  for (const [k, [f]] of town.files) { const [i, j] = k.split('_').map(Number), C = open(f).s.cars || []; for (let q = 0; q < C.length; q += 4) n += none.has(nav.nearest(X0 + i * CHUNK + C[q] / 50, Z0 + j * CHUNK + C[q + 1] / 50, 9, (e) => e.cls < 6)?.e); }
  assert.equal(n, 0);
  for (const [k, [f]] of town.files) { const [i, j] = k.split('_').map(Number), S = open(f).s.stuff || []; for (let q = 0; q < S.length; q += 4) n += S[q + 3] === 0 && none.has(nav.nearest(X0 + i * CHUNK + S[q] / 50, Z0 + j * CHUNK + S[q + 1] / 50, 12, (e) => e.cls < 6)?.e); }
  assert.equal(n, 0, 'scooters');
});
test('no trees where photographs show a bare verge or a lawn', async () => {
  const { goes, trees } = await import('../../../tools/thinned.mjs'), gone = goes(nav, PLACE.thinned);
  let left = 0;
  for (const { at } of trees(new Town())) left += at.filter((t) => gone(...t)).length;
  assert.equal(left, 0, 'CITY_ID=larissa node tools/thinned.mjs');
});
test('the two directions of Ανδρέα Παπανδρέου are as wide as they are, and the strip between them is narrower', () => {
  for (const e of nav.edges) if (e.one && !e.up && e.cls < 3 && nav.names[e.name]?.[0] === 'Ανδρέα Παπανδρέου') assert.ok(e.hw >= 4.2, `${e.i}: CITY_ID=larissa node tools/widen.mjs --shoulders`);
});
test('Ιωαννίνων has the width that was measured', async () => {
  const { said } = await import('../../../tools/widen.mjs'), roads = nav.edges.filter((e) => said(nav, e));
  assert.ok(roads.length > 30 && roads.every((e) => e.hw > said(nav, e) - 0.05 && e.fwd.length === 1 && e.bwd.length === 1), 'CITY_ID=larissa node tools/widen.mjs');
});
test('nobody walks where photographs show a bare verge', async () => {
  const { bare } = await import('../../../tools/verge.mjs'), roads = nav.edges.filter((e) => bare(nav, e));
  assert.ok(roads.length > 10 && roads.every((e) => e.walk < 1 && !e.sides[0] && !e.sides[1]), 'CITY_ID=larissa node tools/verge.mjs');
});
test('the noise barrier of Λαττάμυας stands beside the street as it is', async () => {
  const [{ lines }, { RAILSIDE }] = await Promise.all([import('../../../tools/railside.mjs'), import('./railside-map.js')]);
  assert.deepEqual(RAILSIDE, lines(nav, new Town()), 'CITY_ID=larissa node tools/railside.mjs');
});
test('Διακλάδωση goes over the railway, no pillar stands on the tracks and no other street has to climb', async () => {
  const [{ raised, tracks }, { onStreet, liftAt }] = await Promise.all([import('../../../tools/over.mjs'), import('../../game/decks.js')]), place = PLACE.over.find((p) => p.ramp);
  for (const [e, up] of raised(nav, place)) assert.deepEqual(e.up?.map((v) => Math.round(v * 100)), up.map((v) => Math.round(v * 100)), 'CITY_ID=larissa node tools/over.mjs');
  const { e } = nav.nearest(...place.at, 12), over = tracks().filter(({ rings: [r] }) => r.some(([x, z]) => onStreet(e, x, z)[0] < e.hw));
  assert.ok(over.length && over.every(({ rings: [r] }) => liftAt(e, onStreet(e, ...r[0])[1]) > 5));
});
test('the bridge of Διακλάδωση over the river is a low one', async () => {
  const { bridge } = await import('../../../tools/lower.mjs');
  for (const [x, z, high] of PLACE.lower) { const { all, top } = bridge(nav, x, z); assert.ok(all.size && top <= high + 0.05, `${top} m: CITY_ID=larissa node tools/lower.mjs`); }
});
