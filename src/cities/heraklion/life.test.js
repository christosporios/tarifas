// Heraklion's street life: what stands and who is about, the December lights, and the map streets they stand on.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import city from './city.js';
import life from './life.js';

const SHEET = 12000; // 48 squares of 250 m: city.x0..x0+12000, city.z0..z0+12000
const inHeraklion = (x, z) => x >= city.x0 && x <= city.x0 + SHEET && z >= city.z0 && z <= city.z0 + SHEET;
const readMap = (file) => JSON.parse(fs.readFileSync(new URL(`../../../public/heraklion/map/${file}`, import.meta.url), 'utf8'));
const graph = readMap('graph.json');
const streetNames = new Set(graph.names.map((n) => n[0]));
const edges = graph.edges.map((e) => {
  const flat = e[9];
  let len = 0;
  for (let k = 2; k < flat.length; k += 2) len += Math.hypot(flat[k] - flat[k - 2], flat[k + 1] - flat[k - 1]) / 10;
  return { name: graph.names[e[3]]?.[0], main: e[7] === 1, len, x: flat[0] / 10, z: flat[1] / 10 };
});

test('the people and things about town are in the right numbers and on the map', () => {
  assert.ok(life.cafes.length >= 15 && life.cafes.length <= 25, `cafes: ${life.cafes.length}`);
  assert.ok(life.hawkers.length >= 12 && life.hawkers.length <= 20, `hawkers: ${life.hawkers.length}`);
  assert.ok(life.flocks.length >= 8 && life.flocks.length <= 14, `flocks: ${life.flocks.length}`);
  assert.ok(life.dogs.length >= 4 && life.dogs.length <= 7, `dogs: ${life.dogs.length}`);
  for (const [x, z, n] of life.cafes) {
    assert.ok(inHeraklion(x, z), `cafe ${x},${z}`);
    assert.ok(Number.isInteger(n) && n >= 3 && n <= 8, `cafe ${x},${z}: ${n} tables`);
  }
  const kinds = new Set(['koulouri', 'brazier', 'lottery']);
  for (const kind of kinds) assert.ok(life.hawkers.some((h) => h[2] === kind), `no ${kind}`);
  for (const [x, z, kind] of life.hawkers) {
    assert.ok(inHeraklion(x, z), `hawker ${x},${z}`);
    assert.ok(kinds.has(kind), `hawker kind ${kind}`);
  }
  for (const [x, z, n] of life.flocks) {
    assert.ok(inHeraklion(x, z), `flock ${x},${z}`);
    assert.ok(Number.isInteger(n) && n >= 10 && n <= 40, `flock ${x},${z}: ${n} birds`);
  }
  for (const [x, z] of life.dogs) assert.ok(inHeraklion(x, z), `dog ${x},${z}`);
});

test('the harbour visitors and the rest keep their shape', () => {
  assert.equal(life.evzones, false);
  assert.deepEqual(life.rockets, [[300, -450, 1], [2700, 4500, 98]]);
  assert.deepEqual(life.sleep, [0, 0]);
  assert.equal(life.december, null);
  assert.ok(life.kept.some(([x, z, r]) => x === 0 && z === 0 && r === 14), 'Lions square kept circle');
  assert.ok(life.kept.some(([x, z, r]) => Math.hypot(x - 18.7, z + 18.15) + Math.hypot(6.7, 6.65) <= r), 'Morosini Fountain kept circle');
  assert.ok(life.posts.length >= 1);
  for (const post of life.posts) {
    assert.ok(Array.isArray(post.list) && post.list.length >= post.many[0], 'post list and many');
    assert.ok(post.from[0] <= post.from[1] && post.hours[0] < post.hours[1], 'post range and hours');
    for (const [who, x, z, h, thing, pose] of post.list) {
      assert.equal(who, 'guest');
      assert.ok(inHeraklion(x, z), `post guest ${x},${z}`);
      assert.ok(Number.isFinite(h));
      assert.ok(!thing || ['phone', 'zoom', 'lens', 'mike', 'trolley', 'beret', 'copcap'].includes(thing));
      assert.ok(!pose || pose === 'hold');
    }
  }
});

test('Christmas keeps its tree and base, and every street, lamp, coast and trunk it names is on the Heraklion map', () => {
  const { trees, known, nutcrackers, boat, streets, southern, own, strolls, lamps, coast, wound, squares, plazas } = life.xmas;
  assert.deepEqual(trees[0], [-10, -25, 1]);
  assert.equal(known, 1);
  assert.equal(boat, null);
  assert.ok(trees.length >= 6 && trees.length <= 12, `trees: ${trees.length}`);
  for (const [x, z, s] of trees) {
    assert.ok(inHeraklion(x, z), `tree ${x},${z}`);
    assert.ok(s > 0 && s <= 1.2, `tree size ${s}`);
  }
  assert.ok(nutcrackers.length >= 1);
  for (const [x, z, s] of nutcrackers) assert.ok(inHeraklion(x, z) && s > 0, `nutcracker ${x},${z}`);
  const ownKinds = new Set(['lustre', 'bluestar', 'blueflake', 'blueshort', 'bluewide']);
  for (const k of own) assert.ok(ownKinds.has(k), `own ornament ${k}`);

  // Mirrors over() in src/street/xmas.js: a street hangs only on main edges whose first point is within reach of its start.
  const all = [...streets, ...southern];
  for (const [name, x, z, reach, fig, gap] of all) {
    assert.ok(streetNames.has(name), `street name ${name}`);
    assert.ok(['star', 'ship', 'bell', 'flake'].includes(fig), `street ${name} figure ${fig}`);
    assert.ok(reach > 0 && gap >= 20 && inHeraklion(x, z), `street ${name} start`);
    assert.ok(
      edges.some((e) => e.main && e.len >= 22 && e.name === name && Math.hypot(e.x - x, e.z - z) <= reach),
      `street ${name} at ${x},${z} matches no main road on the map`,
    );
  }
  for (const [x, z] of [...squares, ...plazas]) assert.ok(inHeraklion(x, z), `square ${x},${z}`);
  for (const [name, fig] of [...Object.entries(lamps), ...Object.entries(coast)]) {
    assert.ok(streetNames.has(name), `lamp street ${name}`);
    assert.ok(['star', 'ship', 'bell', 'flake'].includes(fig), `lamp ${name} figure ${fig}`);
  }
  for (const name of wound) assert.ok(streetNames.has(name), `wound street ${name}`);
  for (const [a, b, fig] of strolls) {
    assert.ok(Array.isArray(a) && a.length === 2 && Array.isArray(b) && b.length === 2, 'stroll ends');
    assert.ok(inHeraklion(a[0], a[1]) && inHeraklion(b[0], b[1]), `stroll ${a} to ${b}`);
    assert.ok(Math.hypot(b[0] - a[0], b[1] - a[1]) >= 20, `stroll too short ${a} to ${b}`);
    assert.ok(!fig || ['star', 'ship', 'bell', 'flake'].includes(fig), `stroll figure ${fig}`);
  }
});
