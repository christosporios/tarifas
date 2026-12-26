// Cats and a cab, without a picture: it is never held up by one, and never drives over one.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { streets } from '../../server/traffic';

const nothing = () => null;
Object.assign(globalThis, { matchMedia: () => ({ matches: false, addEventListener() {} }), localStorage: { getItem: nothing, setItem() {} }, document: { createElement: () => ({ getContext: nothing }) }, window: globalThis });
globalThis.location = { search: '?q=high', href: 'http://x/', protocol: 'http:', host: 'x' };
const { Places } = await import('./places.js'), { Stage } = await import('./stage.js'), { Car } = await import('../cab/drive.js'), { CITY } = await import('#here');

/** A square of the city with nothing in it but its streets, its cats and a wall behind each of them. */
function square(walled) {
  const walls = [], nav = streets(), i = Math.floor(-CITY.x0 / 250), j = Math.floor(-CITY.z0 / 250), d = { spots: new Float32Array(), solid: [], group: { children: [] } };
  const chunk = { i, j, d, solid: [], walls: { query: () => walls }, group: { position: { x: CITY.x0 + i * 250, y: 0, z: CITY.z0 + j * 250 } } }, city = { H: () => 0, around: () => [chunk], chunks: new Map(), version: 0 };
  const things = { shown: new Set(), ids: {}, mesh: { setGeometryIdAt() {} }, set() {}, drop() {}, show: (t, on) => (t.on = on), put: (name, x, y, z, h, o) => ({ name, x, y, z, h, on: true, ...o }) };
  const g = { city, nav, vehicles: { material: [] }, car: Object.assign(new Car(city, nav), { len: 4.6 }) }, P = new Places({ g, things, k: 1 });
  Object.assign(P, { stage: new Stage(g, P), paved: () => true, version: 0 });
  for (let seed = 1; P.cats.size < 12; seed++) for (const _ of P.sleepers(chunk, { things: [], cats: [] }, () => (seed = (seed * 48271) % 2147483647) / 2147483647));
  // it looks across the street, so the wall is behind its back, along the pavement
  const cats = [...P.cats].map((c) => {
    const { e, s } = nav.nearest(c.x, c.z, 40, (o) => o.main && o.cls < 5 && o.walk > 1.2), [cx, cz, dx, dz] = nav.at(e, s, 1), g = (c.x - cx) * -dz + (c.z - cz) * dx > 0 ? 1 : -1, n = [-dz * g, dx * g];
    return { c, along: [dx, dz], n, wall: walled ? [[-30, 30].flatMap((u) => [c.x + n[0] * 0.35 + dx * u, c.z + n[1] * 0.35 + dz * u]).concat(9)] : [] };
  });
  return { P, g, d, cats, walls, things };
}
const deep = (car, c) => { const cs = Math.cos(car.h), sn = Math.sin(car.h), dx = c.x - car.x, dz = c.z - car.z; return Math.min(2.3 - Math.abs(dx * cs + dz * sn), 0.9 - Math.abs(dz * cs - dx * sn)); };

test('no cat holds a cab up, and people still walk round it', () => {
  const { P, g: { car }, d, cats } = square(false);
  for (const { c } of cats) {
    Object.assign(car, { x: c.x - 2, z: c.z, h: 0, v: 5, deck: 0, hits: [] }), car.collide([]);
    assert.equal(car.hits.length, 0);
  }
  assert.equal(d.spots.length, 0);
  assert.equal(d.soft.length, cats.length * 3);
  assert.equal(P.clear(cats[0].c.x, cats[0].c.z, 0.1), false);
});

test('a cat is out of the way before the cab is there, however fast it comes and from wherever', () => {
  for (const walled of [false, true]) for (const v of [0.6, 3, 9, 20, -3]) for (const off of [-0.7, 0, 0.55]) {
    const { P, g: { car }, cats, walls } = square(walled);
    for (const { c, along: [dx, dz], n, wall } of cats) {
      walls.splice(0, 9, ...wall);
      // with a wall there the middle of a cab is never less than 0.9 m from it
      const o = walled ? -Math.max(0.56, Math.abs(off)) : off, way = Math.sign(v), from = 45;
      for (let s = -from; s < 6; s += Math.abs(v) / 60) {
        Object.assign(car, { x: c.home ? c.home[0] : c.x, z: c.home ? c.home[2] : c.z, h: Math.atan2(dz * way, dx * way), v });
        (car.x += dx * s + n[0] * o), (car.z += dz * s + n[1] * o);
        P.watch(1 / 60);
        assert.ok(c.gone || deep(car, c) < 0, `${v} m/s, ${off} beside, wall ${walled}: ${deep(car, c).toFixed(2)} m inside it, ${s.toFixed(1)} m before`);
      }
      assert.ok(c.home, 'it stayed where it was');
      const was = c.home;
      (car.x += 100), P.watch(1 / 60);
      assert.deepEqual([c.x, c.y, c.z, c.h, c.gone, c.body.on, c.body.x], [...was, false, true, was[0]]);
    }
  }
});

test('a cat on a bonnet stays there, and one that no cab comes to as well', () => {
  const { P, g: { car }, cats: [{ c }, { c: far }] } = square(false);
  Object.assign(car, { x: far.x - 8, z: far.z + 3, h: 0, v: 9 }), P.watch(1 / 60);
  assert.ok(!far.home);
  const up = P.cat(null, c.x, 1.1, c.z, 0, true, { r: 0.5 });
  Object.assign(car, { x: c.x - 4, z: c.z }), P.watch(1 / 60);
  assert.ok(c.home && !up.home);
});
