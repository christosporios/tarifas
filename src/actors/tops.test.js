// The shapes of the real cars, as they come out of their files.
// Cats sleep on parked cars: on the roof and the bonnet of the car that really stands there, not of the shape in whose place it is.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import * as THREE from 'three';

Object.assign(globalThis, {
  location: { search: '?q=high' }, matchMedia: () => ({ matches: false, addEventListener() {} }), localStorage: { getItem: () => null, setItem() {} },
  document: { createElement: () => ({ getContext: () => new Proxy({}, { get: () => () => {}, set: () => true }) }) },
});
globalThis.fetch = async (url) => new Response(readFileSync(new URL('../../public' + url, import.meta.url)));
const { REAL } = await import('./makes.js');
const { first, tops } = await import('./models.js');
const { Vehicles } = await import('./vehicles.js');

test('the height of the car that is parked there', async () => {
  const v = Object.create(Vehicles.prototype), group = new THREE.Group(), add = () => () => {};
  await v.load();
  Object.assign(v, { mats: {}, material: [{}, {}, {}], blobMat: {}, blobGeo: new THREE.PlaneGeometry(), lods: [{ add }] });
  const it = Vehicles.prototype.build.call({ mats: {}, get geo() { return v.geo; }, set geo(g) { v.geo = g; } });
  while (!v.geo) it.next();
  (v.tops = v.geo.map(tops)), (v.still = [[], [], v.geo]);
  const no = Array.from({ length: 600 }, (_, i) => i), m = () => new Float32Array(no.length * 16);
  v.parked({ group, lod: [] }, [{ m: m(), v: no }, { m: m(), v: no }, { m: m(), v: no }], 0, 0);
  const met = new Set();
  for (const mesh of group.children.filter((c) => v.material.includes(c.material))) for (const i of no) {
    const [[, roof], [, bonnet]] = v.topsOf(mesh, i);
    assert.ok(roof > 1.3 && roof < 1.9 && bonnet > 0.75 && bonnet < 1.2 && bonnet < roof - 0.3, `${roof} ${bonnet}`);
    met.add(roof.toFixed(3) + bonnet.toFixed(3));
  }
  assert.ok(met.size > REAL.length * 0.6, `${met.size} heights only`);
});

test('every corner takes four bytes or a multiple of it, or Apple keeps a second copy', async () => {
  const [{ plain }] = await first(REAL.slice(0, 1)), box = plain.boundingBox;
  let bytes = 0;
  for (const [name, a] of Object.entries(plain.attributes)) {
    const { array, stride = a.itemSize } = a.data ?? a, one = stride * array.BYTES_PER_ELEMENT;
    assert.equal(one % 4, 0, name);
    assert.equal(array.length / stride, plain.attributes.position.count, name);
    bytes += one;
  }
  assert.ok(bytes <= 40, `${bytes} bytes to a corner`);
  // the shader's metres: a wheel's middle lies inside the car, and the kinds are whole numbers
  const { hubs, surfs } = plain.attributes, met = new Set();
  for (let i = 0; i < hubs.count; i++) {
    const [x, y, z] = [hubs.getX(i), hubs.getY(i), hubs.getZ(i)].map((v) => (v * 32767) / 8192), kind = surfs.getZ(i) * 255;
    if (Math.abs(z) > 0.5) met.add([x > 0, z > 0].join()), assert.ok(x > box.min.x && x < box.max.x && y > 0.2 && y < 0.45 && Math.abs(z) < 1, `${x} ${y} ${z}`);
    assert.ok(Math.abs(kind - Math.round(kind)) < 1e-3 && kind < 15, `${kind}`);
  }
  assert.equal(met.size, 4);
});
