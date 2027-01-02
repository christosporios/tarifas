// The mountains round the city: what tools/hills.mjs writes and hills.js reads.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import * as THREE from 'three';
import { ATTICA, CELL, CENTRE, DYTIKA, SOUTH, WEST } from '../../tools/geo.mjs';
import { ashore, BRIM, ENDS, HALF, NET, brim, brimmed, ended, fold, place, settle, squares, unfold } from './hills-shape.js';

const { points, sides } = unfold(Uint8Array.from(readFileSync(new URL('../cities/athens/hills/shape.bin', import.meta.url))).buffer), corners = (t, k) => [0, 1, 2].map((e) => [0, 1, 2].map((q) => points[t[k + e] * 3 + q]));

test('what is folded comes out again, in half metres', () => {
  const h = (i, j) => Math.round(400 * Math.sin(i / 40) * Math.cos(j / 60) * 2) / 2, { points: p, sides: s } = unfold(fold(h, (a, b, m) => Math.hypot(a[0] - b[0], a[1] - b[1]) > 30 || (m[0] > 200 && m[0] < 230)).buffer);
  assert.ok(p.length / 3 > 1000 && s.every((t) => t.length));
  for (let k = 0; k < p.length; k += 3) assert.equal(p[k + 1] + 0, 0 + h(((p[k] + HALF) / (2 * HALF)) * NET, ((p[k + 2] + HALF) / (2 * HALF)) * NET));
});

test('they cover all the land once, seen from above, and without cracks', () => {
  let area = 0;
  const edges = new Map();
  for (const t of sides) for (let k = 0; k < t.length; k += 3) {
    const [a, b, c] = corners(t, k), twice = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
    assert.ok(twice > 0);
    area += twice / 2;
    for (const [p, q] of [[0, 1], [1, 2], [2, 0]]) { const key = [t[k + p], t[k + q]].sort((v, w) => v - w).join(); edges.set(key, (edges.get(key) || 0) + 1); }
  }
  assert.ok(Math.abs(area - (2 * HALF) ** 2) < 1);
  for (const [key, n] of edges) if (n === 1) { const [a, b] = key.split(',').map((v) => points.subarray(v * 3, v * 3 + 3)); assert.ok([0, 2].some((q) => a[q] === b[q] && Math.abs(a[q]) === HALF), `a crack at ${a}`); }
});

test('Parnitha, Penteli, Hymettus and Aigaleo are where they are, and phones can draw them', () => {
  const top = (x, z, r) => { let most = 0; for (let k = 0; k < points.length; k += 3) if (Math.hypot(points[k] - x, points[k + 2] - z) < r) most = Math.max(most, points[k + 1]); return most; };
  for (const [name, x, z, high] of [['Parnitha', -1500, -22000, 1413], ['Penteli', 14500, -12500, 1109], ['Hymettus', 7000, 3500, 1026], ['Aigaleo', -9500, -4500, 468]]) { const h = top(x, z, 6000); assert.ok(h > high * 0.93 && h < high * 1.03, `${name}: ${h}`); }
  // twice as many as before the map went out to the airport: its outline is longer, and the land has to fit whichever of its parts are there. Less than half of them are drawn at a time, see below
  assert.ok(Math.max(...sides.map((t) => t.length / 3)) < 21000 && sides.reduce((n, t) => n + t.length / 3, 0) < 53000);
});

test('by squares they are the same triangles, and whoever looks one way upright draws less than half of them', () => {
  const all = squares(points, sides), of = (lists) => lists.flatMap((t) => Array.from({ length: t.length / 3 }, (_, k) => t.slice(k * 3, k * 3 + 3).join())).sort(), total = of(sides).length;
  assert.deepEqual(of(all), of(sides));
  assert.ok(all.length <= 25);
  const v = new THREE.Vector3(), camera = new THREE.PerspectiveCamera(56, 0.46, 0.35, 40000), sight = new THREE.Frustum(), balls = all.map((t) => {
    const box = new THREE.Box3();
    for (const i of t) box.expandByPoint(v.fromArray(points, i * 3));
    return box.getBoundingSphere(new THREE.Sphere());
  });
  let sum = 0;
  for (let k = 0; k < 16; k++) {
    camera.position.set(1000, 60, -500), camera.lookAt(1000 + Math.cos((k / 8) * Math.PI), 60, -500 + Math.sin((k / 8) * Math.PI)), camera.updateMatrixWorld();
    sight.setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    sum += all.reduce((n, t, i) => n + (sight.intersectsSphere(balls[i]) ? t.length / 3 : 0), 0);
  }
  assert.ok(sum / 16 < total * 0.45, `${Math.round(sum / 16)} of ${total}`);
});

test('they lie under the ground that the city has of its own, and come out right where it ends', () => {
  const on = ({ x0, z0, nx, nz }) => (x, z) => x >= x0 && x <= x0 + (nx - 1) * CELL && z >= z0 && z <= z0 + (nz - 1) * CELL, city = on(CENTRE), south = on(SOUTH), H = () => 80, { x0, z0 } = CENTRE;
  assert.equal(settle(x0 + 400, 90, 0, city, H), -60);
  assert.equal(settle(x0 + 300, 90, 0, city, H), 78);
  assert.equal(settle(x0 - 50, 90, 0, city, H), 90);
  assert.equal(settle(x0 - 50, 0, z0 - 50, city, H), -2); // the sea
  assert.equal(settle(-6000, 30, 5000, city, H), 30);
  assert.equal(settle(-6000, 30, 5000, (x, z) => city(x, z) || south(x, z), H), -60);
  assert.equal(place(0), -HALF);
});

test('no ditch full of water runs along the edge of the city', () => {
  const box = ({ x0, z0, nx, nz }) => [x0, z0, x0 + (nx - 1) * CELL, z0 + (nz - 1) * CELL], HIGH = 20;
  for (const more of [[], [SOUTH], [DYTIKA], [SOUTH, DYTIKA]]) { // whichever suburbs are there
    const sheets = [CENTRE, WEST, ...more].map(box), has = (x, z) => sheets.some(([a, b, c, d]) => x >= a && x <= c && z >= b && z <= d);
    const at = (k) => [points[k * 3], settle(points[k * 3], HIGH, points[k * 3 + 2], has, () => HIGH), points[k * 3 + 2]];
    for (const t of sides) for (let k = 0; k < t.length; k += 3) {
      const [a, b, c] = [t[k], t[k + 1], t[k + 2]].map(at);
      if (Math.min(a[1], b[1], c[1]) > 0) continue;
      // whatever of a triangle that goes deep is above the ground of the city lies outside it
      for (let u = 0; u <= 8; u++) for (let v = 0; u + v <= 8; v++) { const p = [0, 1, 2].map((q) => (a[q] * (8 - u - v) + b[q] * u + c[q] * v) / 8); assert.ok(p[1] > 0 || has(p[0], p[2]), `${p.map(Math.round)} with ${more.length}`); }
    }
  }
});

test('where a street leaves the city there is flat ground for it, seen from above, and none over the sea', () => {
  const H = (x, z) => (z > 14000 ? 0 : 40 + 10 * Math.sin(x / 300) + 10 * Math.sin(z / 300)), { points: p, index } = brim(ENDS[1], H), there = brimmed(ENDS[1]);
  assert.ok(index.length / 3 > 1000 && index.length / 3 < 6000);
  for (let k = 0; k < index.length; k += 3) {
    const [a, b, c] = [0, 1, 2].map((e) => p.subarray(index[k + e] * 3, index[k + e] * 3 + 3));
    assert.ok((b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) > -1.1 * BRIM); // but for a seam of a metre at each corner
    assert.ok(Math.min(a[2], b[2], c[2]) < 14250);
  }
  assert.ok(there(WEST.x0 - 100, 0) && there(CENTRE.x0 - 100, -3000) && !there(WEST.x0 - 100, 700) && there(0, CENTRE.z0 - BRIM + 1) && !there(0, CENTRE.z0 - BRIM - 1) && there(0, 14300) && !there(-9000, 700));
  assert.ok(settle(0, 200, CENTRE.z0 - 200, () => false, () => 80, there) < 80); // the land stays under it
});

test('the map ends right behind the last houses of Nikaia, and half a kilometre outside the others', () => {
  const { x0, z0 } = CENTRE;
  for (const [x, z] of [[0, 0], [-8600, 800], [-8600, SOUTH.z0 - 5], [x0 - 5, 300], [x0 - BRIM + 5, -3000], [WEST.x0 + 5, 0], [WEST.x0 - BRIM + 5, 0], [0, z0 - BRIM + 5], [0, 14300], [-11900, 5000]]) assert.ok(!ended(x, z), `${x}, ${z}`);
  for (const [x, z] of [[-9000, -3000], [DYTIKA.x0 - BRIM + 5, -3000], [-11300, SOUTH.z0 + 5]]) assert.ok(!ended(x, z), `${x}, ${z}`); // the western suburbs
  for (const [x, z] of [[DYTIKA.x0 - BRIM - 5, -3000], [-12100, 5000]]) assert.ok(ended(x, z), `${x}, ${z}`);
  for (const [x, z] of [[0, z0 - BRIM - 5], [18600, 4350], [3400, 18000], ...ATTICA.filter((s) => !s.bare).map((s) => [s.x0 + s.nx * 12.5, s.z0 + s.nz * 12.5])]) assert.ok(!ended(x, z), `${x}, ${z}`); // what lies round all that
  const north = Math.min(...ATTICA.map((s) => s.z0)), east = Math.max(...ATTICA.map((s) => s.x0 + (s.nx - 1) * 25));
  for (const [x, z] of [[0, north - BRIM - 5], [east + BRIM + 5, 4350]]) assert.ok(ended(x, z), `${x}, ${z}`);
});
test('where the sea is nearer the brim ends at the water', () => {
  const p = Float32Array.from([0, 5, 0, 500, 5, 0, 540, -35, 0, 0, 5, 25, 500, 5, 25, 540, -35, 25]);
  ashore(p, (x, z) => x > 100 && z < 10);
  assert.ok(p[3] <= 100 && p[3] > 85 && p[6] > p[3] && p[7] < 0);
  assert.deepEqual([...p.slice(9)], [0, 5, 25, 500, 5, 25, 540, -35, 25]);
});
