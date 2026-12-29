// What tools/west.mjs added to the map between the centre and the south: the Kifisos is one road from Φάληρο to Νέα Φιλαδέλφεια, both ways.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import test from 'node:test';
import { CHUNK, makeHeight, SOUTH, WEST, X0, Z0 } from '../../tools/geo.mjs';
import { readHeights } from '../../tools/gentle.mjs';
import { inPublic, whole } from '../../tools/whole.mjs';
import { liftAt, onStreet } from '../game/decks.js';
import { Nav } from '../game/nav.js';

const { graph, places } = whole(), nav = new Nav().read(graph, places), AVENUE = 'Αθήνα - Θεσσαλονίκη - Εύζωνοι', is = (name) => (e) => nav.names[e.name]?.[0] === name;

test('one can drive along the whole Kifisos on the avenue itself, and does not have to leave it', () => {
  const from = new Map();
  for (const e of nav.edges) if (e.cls === 0 && e.main) from.has(e.a) ? from.get(e.a).push(e) : from.set(e.a, [e]);
  for (const [[x, z], to, most] of [[[-5200, 548], [-4084, -1691], 3000], [[-4344, -1399], [-5226, 549], 3000]]) {
    const queue = [[0, nav.nodes.findIndex((n) => Math.hypot(n.x - x, n.z - z) < 2)]], done = new Set();
    let far = Infinity;
    while (queue.length) {
      const [d, n] = queue.sort((a, b) => b[0] - a[0]).pop();
      if (done.has(n)) continue;
      done.add(n);
      if (Math.hypot(nav.nodes[n].x - to[0], nav.nodes[n].z - to[1]) < 2) { far = d; break; }
      for (const e of from.get(n) || []) queue.push([d + e.len, e.b]);
    }
    assert.ok(far < most, `from ${x}, ${z} it is ${far} m`);
  }
});

test('it goes over Πέτρου Ράλλη on a bridge, high enough for a lorry', () => {
  const below = nav.edges.filter((e) => is('Πέτρου Ράλλη')(e) && !e.up);
  let over = 0;
  for (const e of nav.edges.filter((e) => is(AVENUE)(e) && e.up)) for (let s = 0; s < e.len; s += 2) {
    const [x, z] = nav.at(e, s);
    if (below.some((o) => onStreet(o, x, z)[0] < 1)) over++, assert.ok(liftAt(e, s) > 5, `${x}, ${z}: ${liftAt(e, s)}`);
  }
  assert.ok(over >= 4, `${over}`);
});

test('there is a piece of the map for every place on the way, and the ground has no step where it begins', () => {
  for (const e of nav.edges.filter((e) => e.main && e.cls <= 2)) for (let s = 0; s < e.len; s += 40) {
    const [x, z] = nav.at(e, s);
    if (x < -4500 && x > -5250 && z > -1500 && z < 750) assert.ok(['map', 'south', 'dytika'].some((f) => existsSync(inPublic(`${f}/c/${Math.floor((x - X0) / CHUNK)}_${Math.floor((z - Z0) / CHUNK)}.bin`))), `${x}, ${z}`);
  }
  const centre = makeHeight(readHeights(inPublic('map/height.bin'))), south = makeHeight(readHeights(inPublic('south/height.bin')), SOUTH);
  for (let x = WEST.x0; x < X0; x += 5) assert.ok(Math.abs(centre(x, SOUTH.z0 - 0.1) - south(x, SOUTH.z0 + 0.1)) < 0.2, `${x}`);
});
