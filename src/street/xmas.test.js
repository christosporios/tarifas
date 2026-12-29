// Christmas in the centre and in the south: it is where it says, and after Epiphany nothing of it is left anywhere, without anybody doing anything.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import * as THREE from 'three';

const nothing = () => null;
Object.assign(globalThis, { matchMedia: () => ({ matches: false, addEventListener() {} }), localStorage: { getItem: nothing, setItem() {} }, document: { createElement: () => ({ getContext: nothing }) } });
globalThis.location = { search: '?q=high', href: 'http://x/', protocol: 'http:', host: 'x' };
const { ALL, BOAT, dressed, LAMPS, TREES, VILLAGE, Xmas } = await import('./xmas.js'), { both } = await import('../game/sheets.js'), { Nav } = await import('../game/nav.js'), { houses } = await import('../../tools/more.mjs');
const { CHUNK, X0, Z0 } = await import('../../tools/geo.mjs');

const at = (name, file) => new URL(`../../public/${name}/${file}`, import.meta.url), read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const sheet = (name) => ({ graph: read(at(name, 'graph.json')), places: read(at(name, 'places.json')), stops: read(at(name, 'stops.json')) }), { graph, places } = both(sheet('map'), sheet('south'));
const nav = new Nav().read(graph, places), day = (s) => Date.parse(`${s}+02:00`);

/** A street with walls eight metres to each side, eight lamps and eight small trees, and the cab in it. */
function town(car, now) {
  const metal = new THREE.BufferGeometry(), kept = [], chunks = new Map(), spots = [];
  const i = Math.floor((car.x - X0) / CHUNK), j = Math.floor((car.z - Z0) / CHUNK), lamps = new THREE.InstancedMesh(metal, new THREE.MeshBasicMaterial(), 8), here = new THREE.Vector3(X0 + (i + 0.5) * CHUNK, 0, Z0 + (j + 0.5) * CHUNK);
  for (let k = 0; k < 8; k++) lamps.setMatrixAt(k, new THREE.Matrix4().makeTranslation(car.x - here.x + (k - 4) * 6, 0, car.z - here.z));
  const crown = new THREE.BoxGeometry(1, 3, 1), trees = new THREE.InstancedMesh(crown, new THREE.MeshBasicMaterial(), 8);
  for (let k = 0; k < 8; k++) trees.setMatrixAt(k, new THREE.Matrix4().makeTranslation(car.x - here.x + (k - 4) * 5, 0, car.z - here.z + 6));
  // close to the cab a better model stands in for each tree, and here its size is 0 (lod.js)
  const src = trees.instanceMatrix.array.slice(), treeLods = [{ groups: new Set([{ mesh: trees, src }]) }];
  for (let k = 0; k < src.length; k++) if (k % 16 < 11) trees.instanceMatrix.array[k] = 0;
  const c = { i, j, base: 'on', detail: 'on', group: { children: [trees], position: here }, d: { group: { children: [lamps] }, spots } };
  const g = {
    car, scene: new THREE.Scene(), clock: { now }, vehicles: { blobMat: new THREE.MeshBasicMaterial() }, nav,
    city: { H: () => 0, normal: (x, z, n) => n.set(0, 1, 0), dressing: { glows: [] }, version: 1, chunks: { get: () => c, values: () => [c] }, around: () => [], lamp: { metal }, trees: [{ far: crown }], treeLods },
  };
  const things = { mesh: { material: new THREE.MeshBasicMaterial() }, put: (name) => (kept.push(name), name), drop: (t) => t && kept.splice(kept.indexOf(t), 1) };
  const stage = { walls: (x, z, dx, dz, r, f) => f(8, 24) }, spot = (_, ...s) => spots.push(...s);
  const xmas = new Xmas({ g, k: 1, things, places: { stage, spot, clear: () => true, paved: () => true, seen: () => true, y: () => 0 } });
  const drive = () => { for (let k = 0; k < 400; k++) xmas.update(k, false); };
  return { drive, g, xmas, left: () => ({ hung: xmas.things.items.size - 1, large: kept.length, glows: g.city.dressing.glows.length, inTheWay: spots.filter((v, k) => k % 3 === 0 && v < 1e6).length }) };
}
const NONE = { hung: 0, large: 0, glows: 0, inTheWay: 0 };
const PLACES = { 'Πεδίον του Άρεως': [-190, -1800], 'Σύνταγμα': [30, 20], 'Πανεπιστημίου': [-230, -560], 'the theatre of Piraeus': [-7700, 3590], 'Πασαλιμάνι': [-7490, 4040], 'Νέα Σμύρνη': [-1785, 3000], 'Γλυφάδα': [1757, 12633] };

test('there are lights in the centre and in the south at Christmas, and nothing at all once it is over', () => {
  for (const [name, [x, z]] of Object.entries(PLACES)) {
    const t = town({ x, z, h: 0 }, day('2026-12-25T20:00:00'));
    t.drive();
    const up = t.left();
    if (name === 'Πεδίον του Άρεως') {
      const { rim, cabins } = t.xmas.fair, was = rim.p, high = Math.max(...cabins.map((c) => c.y)), low = Math.min(...cabins.map((c) => c.y)) - 2;
      assert.ok(high > 32 && high < 34 && low > 0, `33 metres, and nothing drags on the ground: ${low} to ${high}`);
      t.g.clock.now += 5000, t.drive();
      assert.notEqual(rim.p, was, 'it turns');
    }
    if (name === 'Γλυφάδα') assert.ok([...t.xmas.things.items].some((i) => i.name === 'coil' && i.s > 0.3), 'round the trunks');
    assert.ok(up.hung > 3 && up.large + up.hung > 5 && up.glows >= 7, `${name}: ${JSON.stringify(up)}`);
    // the page stays open over midnight, and the cab stands beside the tree
    t.g.clock.now = day('2027-01-06T23:59:59'), t.drive();
    assert.deepEqual(t.left(), up, name);
    t.g.clock.now = day('2027-01-07T00:00:01'), t.drive();
    assert.deepEqual(t.left(), NONE, name);
  }
});
test('nobody who comes later sees any of it', () => {
  for (const [x, z] of Object.values(PLACES)) for (const now of ['2027-01-07T00:00:01', '2027-01-08T12:00:00', '2027-02-10T21:00:00', '2027-07-01T21:00:00']) {
    const t = town({ x, z, h: 0 }, day(now));
    t.drive();
    assert.deepEqual(t.left(), NONE, now);
  }
});
test('every street with lights over it or on its lamps is on the map', () => {
  const names = new Set(nav.edges.filter((e) => e.main).map((e) => nav.names[e.name]?.[0])), over = dressed(nav);
  for (const [name, x, z, r] of ALL) assert.ok(over.some((e) => nav.names[e.name][0] === name && Math.hypot(e.pts[0][0] - x, e.pts[0][1] - z) <= r), name);
  for (const name of Object.keys(LAMPS)) assert.ok(names.has(name), name);
});
test('the large trees and the boat stand clear of streets and houses', () => {
  const near = (x, z, [a, b], [c, d]) => { const vx = c - a, vz = d - b, t = Math.max(0, Math.min(1, ((x - a) * vx + (z - b) * vz) / (vx * vx + vz * vz || 1))); return Math.hypot(a + vx * t - x, b + vz * t - z); };
  for (const [x, z, r] of [...TREES.map(([x, z, s]) => [x, z, 4.3 * s]), ...[-4.5, 0, 4.5].map((u) => [VILLAGE.wheel[0] + Math.cos(VILLAGE.wheel[2]) * u, VILLAGE.wheel[1] + Math.sin(VILLAGE.wheel[2]) * u, 2.9]), ...VILLAGE.huts.map(([x, z]) => [x, z, 1.9]), [BOAT[0], BOAT[1], 3.2 * BOAT[3]]]) {
    for (const e of nav.edges) for (let k = 1; k < e.pts.length; k++) assert.ok(near(x, z, e.pts[k - 1], e.pts[k]) > e.hw + r + 1.5, `${x} ${z}: ${nav.names[e.name]?.[0]}`);
    const i = Math.floor((x - X0) / CHUNK), j = Math.floor((z - Z0) / CHUNK), files = ['south', 'map'].map((n) => at(n, `c/${i}_${j}.bin`)).filter((f) => fs.existsSync(f));
    for (const h of files.length ? houses(files[0], i, j) : []) h.rings[0].forEach((a, k, l) => assert.ok(near(x, z, a, l[(k + 1) % l.length]) > r + 1, `${x} ${z}: house ${h.seed}`));
  }
});
