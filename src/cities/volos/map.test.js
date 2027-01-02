// Volos' map, as ../larissa/map.test.js for that one. Has the map been made anew? Then every tool of ../README.md in its order.
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';

process.env.CITY_ID = 'volos'; // before anything asks which city it is: every test file is a process of its own
const [{ PLACE }, { inPublic }, { everything, dividers, pieces }] = await Promise.all(['cities/index', 'whole', 'dividers'].map((f) => import(`../../../tools/${f}.mjs`)));
const HERE = existsSync(inPublic('map/graph.json')), only = { skip: !HERE && 'its map is not here yet' }, read = (f) => JSON.parse(readFileSync(inPublic(`map/${f}.json`), 'utf8'));

test('no petrol station stands in another one: CITY_ID=volos node --import tsx tools/fuel.mjs', async () => {
  const { FUEL } = await import('./fuel-map.js');
  FUEL.forEach(([x, z], i) => FUEL.slice(i + 1).forEach(([a, b]) => assert.ok(Math.hypot(a - x, b - z) > 15, `two at ${x}, ${z}`)));
});
test('every famous building that somebody drew stands in the map', only, () => {
  const there = new Set(read('landmarks').map((l) => l.name));
  assert.deepEqual(PLACE.landmarks.map(([name]) => name).filter((name) => !there.has(name)), []);
});
test('and so does every place that a passenger may ask for', only, async () => {
  const there = new Set(read('places').famous.map(([to]) => to));
  assert.deepEqual(PLACE.famous.map(([, , to]) => to).filter((to) => !there.has(to)), []);
});
test('streets have the names that we put right, and none of these is itself put right once more', only, async () => {
  const { SPELT } = await import('../../../tools/cities/volos-names.mjs'), right = Object.values(SPELT), { graph, places } = (await import('../../../tools/whole.mjs')).whole();
  assert.deepEqual(right.filter((name) => name in SPELT), []);
  assert.deepEqual([...graph.names, ...places.landmarks].map(([name]) => name).filter((name) => name in SPELT), []);
});
test('guard rails, arrows and forbidden turns belong to the streets as they are', only, async () => {
  const nav = everything(), [{ RAILS }, { ARROWS, OVER }, { MARKS }, { arrows, over }, { mark }] = await Promise.all([import('./dividers.js'), import('./avenues-map.js'), import('./bans.js'), import('../../../tools/avenues.mjs'), import('../../../tools/bans.mjs')]);
  assert.deepEqual(pieces(dividers(nav).runs), RAILS, 'CITY_ID=volos node tools/dividers.mjs');
  assert.deepEqual(ARROWS, arrows(nav), 'CITY_ID=volos node tools/avenues.mjs');
  assert.deepEqual(OVER, over(nav).out);
  for (const [st, at] of MARKS) assert.equal(mark(nav, st), at, 'CITY_ID=volos node tools/bans.mjs');
});
test('no cable goes through a bridge, where it would lie on the road up there', only, async () => {
  const [{ bridged }, { read: cables }] = await Promise.all([import('../../../tools/poles.mjs'), import('../../world/poles.js')]), nav = everything(), { buffer } = Uint8Array.from(readFileSync(new URL('./poles.bin', import.meta.url)));
  const all = [...cables(buffer).values()].flat().filter((p) => p.next);
  assert.ok(all.length > 5000, `${all.length}`);
  assert.deepEqual(all.filter((p) => bridged(nav, [p.x, p.z], p.next)).map((p) => [p.x, p.z]), [], 'CITY_ID=volos node tools/poles.mjs');
});
test('nobody waits for a light that is not there', only, async () => {
  const { lit } = await import('../../../tools/whole.mjs'), groups = new Set(everything().stops.map((s) => s.cl));
  assert.ok(groups.size > 70, `${groups.size}`), assert.deepEqual([...groups.difference(lit())], [], 'CITY_ID=volos node tools/relight.mjs');
});
test('a cab gets through every street: no house stands in one', only, async () => {
  const [{ narrow, LEAST }, { houses }, { Hash, pointInRing }] = await Promise.all(['passable', 'more', 'grid'].map((f) => import(`../../../tools/${f}.mjs`))), folder = inPublic('map/c'), hash = new Hash(25);
  for (const f of readdirSync(folder)) for (const h of houses(`${folder}/${f}`, ...f.split(/[_.]/).map(Number))) { const [x, z] = [0, 1].map((k) => h.rings[0].map((p) => p[k])); (h.box = [Math.min(...x), Math.min(...z), Math.max(...x), Math.max(...z)]), hash.insert(...h.box, h); }
  const nav = everything(), blocked = (e) => {
    const [x, z] = [0, 1].map((k) => e.pts.map((p) => p[k])), near = [...hash.query(Math.min(...x) - 5, Math.min(...z) - 5, Math.max(...x) + 5, Math.max(...z) + 5)].filter(({ box: [a, b, c, d] }) => c > Math.min(...x) - 5 && a < Math.max(...x) + 5 && d > Math.min(...z) - 5 && b < Math.max(...z) + 5);
    return near.length && narrow(e, (x, z) => near.some(({ box, rings }) => x > box[0] && z > box[1] && x < box[2] && z < box[3] && pointInRing(x, z, rings[0])), LEAST - 0.7).length;
  };
  const shut = nav.edges.filter((e) => e.cls < 6 && e.main && !e.up && blocked(e)).map((e) => `${nav.names[e.name][0]} ${e.pts[0].map(Math.round)}`);
  assert.deepEqual(shut, [], 'tools/passable.mjs, and `sunk` and `walled` in tools/cities/volos.mjs');
});
test('no famous building has a column, a step or a mast in a street', only, async () => {
  const [{ makeHeight }, { readHeights }] = await Promise.all(['geo', 'gentle'].map((f) => import(`../../../tools/${f}.mjs`))), H = makeHeight(readHeights(inPublic('map/height.bin'))), nav = everything(), found = new Set();
  for (const l of read('landmarks')) {
    // whatever a cab would meet: more than a kerb over the ground and lower than a roof that one drives under
    const at = (x, z, low, high) => {
      const X = l.x + x / 100, Z = l.z + z / 100, g = (H(X, Z) - l.y) * 100;
      if (low - g > 360 || high - g < 30) return;
      const hit = nav.nearest(X, Z, 8, (e) => e.cls < 6 && !e.up);
      if (hit && hit.d < hit.e.hw - 0.5) found.add(`${l.name}: ${nav.names[hit.e.name][0]} ${Math.round(X)},${Math.round(Z)}`);
    };
    for (const [low, high, , , , , , skin, rings] of l.parts) for (const r of rings) {
      if (Array.isArray(skin)) for (let k = 0; k < r.length; k += 3) at(r[k], r[k + 2], r[k + 1], r[k + 1] + 31);
      else for (let k = 0; k < r.length; k += 2) {
        const [x, z] = r.slice(k, k + 2), [u, v] = [r[(k + 2) % r.length], r[(k + 3) % r.length]], n = Math.ceil(Math.hypot(u - x, v - z) / 100);
        for (let i = 0; i < n; i++) at(x + ((u - x) * i) / n, z + ((v - z) * i) / n, low, high);
      }
    }
  }
  assert.deepEqual([...found], [], 'its recipe in tools/cities/volos-*.mjs, then CITY_ID=volos node tools/build-map.mjs --famous');
});
test('Pelion stands over the city in the north-east, and phones can draw it', async () => {
  const { unfold } = await import('../../world/hills-shape.js'), file = readFileSync(new URL('./hills/shape.bin', import.meta.url)), { points: p, sides } = unfold(Uint8Array.from(file).buffer);
  let best = [0];
  for (let q = 0; q < p.length; q += 3) { const way = (Math.atan2(p[q], -p[q + 2]) * 180) / Math.PI; if (way > 10 && way < 90 && p[q + 1] > best[0]) best = [p[q + 1], Math.hypot(p[q], p[q + 2]), way].map(Math.round); }
  assert.ok(best[0] > 1300, `${best}`);
  assert.ok(Math.max(...sides.map((t) => t.length / 3)) < 13000 && sides.reduce((n, t) => n + t.length / 3, 0) < 36000, `${sides.map((t) => t.length / 3)} triangles`);
});
test('no big street ends for the other cars where it goes straight on, as Tsimiski did at Agias Sofias', only, async () => {
  const [{ Flow }, nav] = [await import('../../game/flow.js'), everything()], flow = new Flow(nav, 0), lost = [];
  for (const e of nav.edges) if (e?.main && e.cls < 3) for (const dir of e.one ? [1] : [1, -1]) {
    const [, , dx, dz] = nav.at(e, e.len - Math.min(5, e.len / 2), dir), on = nav.nodes[dir > 0 ? e.b : e.a].out.filter((o) => o.e !== e && o.e.main && o.e.cls <= 4 && (([, , x, z]) => dx * x + dz * z)(nav.at(o.e, Math.min(5, o.e.len / 2), o.dir)) > 0.8);
    if (on.length && !flow.goes(e, dir).length) lost.push(`${nav.names[e.name]?.[0]} #${e.i}`);
  }
  assert.deepEqual(lost, []);
});
