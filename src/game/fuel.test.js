// The petrol stations: each beside a real one, on an open plot that a cab can drive onto or, in the middle of the city, on the pavement before a house, and never far from one. CITY_ID=thessaloniki for those of Thessaloniki.
// Has the map been made anew? Then run `node --import tsx tools/fuel.mjs` again.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CITY, ROADS } from '#here';
import { nav, town } from '../../tools/fuel.mjs';
import { CHUNK, toX, toZ, X0, Z0 } from '../../tools/geo.mjs';
import { stations } from '../world/station.js';
import { beside, nearest, plan, PUMPS } from './stations.js';

const { default: real, PAVEMENT, THERE = [], PLACED = [] } = await import(`../../tools/cities/${CITY.id}-fuel.mjs`), all = ROADS.fuel.map(plan), site = stations(ROADS.fuel), built = all.filter((s) => !s.there);
const far = ([ax, az, bx, bz], x, z) => { const dx = bx - ax, dz = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(ax + dx * t - x, az + dz * t - z); };
/** What stops a cab near a place: the houses of the map, and what the station has brought. */
const walls = (x, z) => { const i = Math.floor((x - X0) / CHUNK), j = Math.floor((z - Z0) / CHUNK); return [-1, 0, 1].flatMap((a) => [-1, 0, 1].flatMap((b) => [...(town.piece(i + a, j + b)?.walls.query(x - 20, z - 20, x + 20, z + 20) || []), ...site.walls(i + a, j + b)])); };

test('each is one of the real ones, and all of those are there', () => {
  for (const [list, front] of [[real, false], [PAVEMENT, true]]) {
    const there = built.filter((s) => s.front === front);
    assert.equal(there.length, list.length + (front ? 0 : PLACED.length), 'run node --import tsx tools/fuel.mjs');
    for (const [lat, lon] of list) assert.ok(nearest(there, toX(lon), toZ(lat)).metres < 63, `${lat}, ${lon}`);
  }
  assert.deepEqual(ROADS.fuel.filter((row) => row[5] === 2), THERE);
});
test('it lies beside a street, and a cab gets in, to the pumps on both sides, and out again', () => {
  for (const s of all.filter((q) => !q.front)) {
    const where = `${nav.called(s.x, s.z)} (${Math.round(s.x)}, ${Math.round(s.z)})`, near = walls(s.x, s.z), o = s.long / 2;
    const [kx, kz] = s.at(0, -PUMPS - 1), road = nav.nearest(kx, kz, 12);
    assert.ok(road && !nav.offRoad(kx, kz) && nav.offRoad(...s.at(0, -PUMPS + 0.7)), `${where}: the kerb`);
    for (const [name, v] of [['the lane by the kerb', -3], ['the one before the shop', 2.6]]) for (let u = -o + 1; u < o - (v > 0 && s.hut ? 4 : 2.2); u += 0.5) {
      const [x, z] = s.at(u, v), least = Math.min(...near.map((w) => far(w, x, z)));
      assert.ok(least > 1.05, `${where}: ${least.toFixed(2)} m of room in ${name}, ${u} m along it`);
    }
    for (const v of [-3, 2.6]) assert.ok(beside(s, ...s.at(3, v)) && !beside(s, ...s.at(3, -PUMPS - 2.5)), 'whoever drives past on the street does not stand at them');
  }
});
test('those on the pavement stand on it, and a cab pulls in before them, but whoever drives past is not there', () => {
  for (const s of all.filter((q) => q.front)) {
    const where = `${nav.called(s.x, s.z)} (${Math.round(s.x)}, ${Math.round(s.z)})`, near = walls(s.x, s.z);
    assert.ok(!nav.offRoad(...s.at(0, -s.kerb - 0.4)) && nav.offRoad(...s.at(0, -s.kerb + 0.4)), `${where}: the kerb`);
    for (let u = -9; u <= 9; u += 0.5) {
      const [x, z] = s.at(u, -s.kerb - 1.3), least = Math.min(...near.map((w) => far(w, x, z)));
      assert.ok(least > 1.05, `${where}: ${least.toFixed(2)} m of room at the kerb, ${u} m along it`);
    }
    assert.ok(beside(s, ...s.at(3, -s.kerb - 1.3)) && !beside(s, ...s.at(3, -s.kerb - 4)));
    // whoever works there gets out of the door and between the pumps
    for (let v = s.back - 0.6; v > -s.kerb - 0.1; v -= 0.2) { const [x, z] = s.at(0, v), least = Math.min(...near.map((w) => far(w, x, z))); assert.ok(least > 0.5, `${where}: ${least.toFixed(2)} m of room for whoever works there, ${v.toFixed(1)} m from the pumps`); }
  }
});
test('nobody has far to go, and no two are neighbours', () => {
  const away = nav.edges.filter((e) => e.main && e.name && e.len > 20).map((e) => nearest(all, ...nav.at(e, e.len / 2)).metres).sort((a, b) => a - b), at = (q) => Math.round(away[Math.floor(q * (away.length - 1))]);
  assert.ok(at(0.5) < 900 && at(0.9) < 2300, `half of the streets are within ${at(0.5)} m of one, nine in ten within ${at(0.9)}`);
  for (const [k, s] of built.entries()) if (!PLACED.some(([x, z]) => x === s.x && z === s.z)) assert.ok(nearest(built.filter((_, q) => q !== k), s.x, s.z).metres > 250, `${s.x}, ${s.z}`);
});
test('it takes away what stood there, and nothing else', () => {
  const s = all[0], i = Math.floor((s.x - X0) / CHUNK), j = Math.floor((s.z - Z0) / CHUNK), ox = X0 + i * CHUNK, oz = Z0 + j * CHUNK, row = ([x, z]) => [Math.round((x - ox) * 50), Math.round((z - oz) * 50), 0, 0];
  const c = { ox, oz, s: { trees: [...row(s.at(0, 0)), ...row(s.at(30, 0))], cars: [...row(s.at(0, -PUMPS - 1)), ...row(s.at(0, -PUMPS - 5))] }, shops: [[...row(s.at(20, 0)), 'BP Shop', 'fuel'], [...row(s.at(20, 0)), 'Κάβα', 'alcohol']], traffic: [[[6]], [[1], [5]], [[1]]].map((on) => [...row(s.at(3, -PUMPS + 0.5)).slice(0, 3), on]) };
  site.tend(c);
  assert.deepEqual([c.s.trees.length, c.s.cars.length, c.shops.map((q) => q[4]), c.traffic.map((q) => q[3])], [4, 4, ['Κάβα'], [[[1]], [[1]]]]);
});
test('its name and the displays of its pumps are read from outside', () => {
  for (const s of [...built.slice(0, 6), ...built.slice(-6)]) {
    const i = Math.floor((s.x - X0) / CHUNK), j = Math.floor((s.z - Z0) / CHUNK), seen = {}, [, , front] = s.shop;
    for (const { key, x, z, r: [a, b] } of site.boards(i, j, () => 0)) {
      if (/post|mast/.test(key)) continue; // the only ones that are painted on both sides
      const [u, v] = s.of(X0 + i * CHUNK + x, Z0 + j * CHUNK + z), [U, V] = s.of(s.x - b, s.z + a); // U, V: where whoever reads it stands. r is their right hand
      const [p, q] = key === 'fuel side' ? [Math.sign(u), 0] : /shop|hut/.test(key) ? [0, v < front ? -1 : 1] : [0, Math.sign(v)];
      assert.ok(U * p + V * q > 0.99, `${key} at ${u.toFixed(1)}, ${v.toFixed(1)}`), (seen[key] = (seen[key] || 0) + 1);
    }
    assert.deepEqual([seen['fuel band'], seen['fuel side'], seen['fuel pump']], s.front ? [undefined, undefined, 4] : [2, 2, 4]);
  }
});
