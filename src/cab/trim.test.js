// Other seats and another dashboard: they come, change while one looks, go again without a trace, and leave the finer cab its leather.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from 'three';

const kept = {};
Object.assign(globalThis, { location: { search: '?q=high' }, matchMedia: () => ({ matches: false, addEventListener() {} }), localStorage: { getItem: (k) => kept[k] ?? null, setItem: (k, v) => void (kept[k] = v), removeItem: (k) => void delete kept[k] }, document: { body: { classList: { toggle() {} } }, createElement: () => ({ getContext: () => new Proxy({}, { get: () => () => ({ addColorStop() {} }), set: () => true }) }) } });
const { GRAIN, textured } = await import('./kit.js'), { pack } = await import('./pack.js'), { DASHES, DYED, SEATS, Trim } = await import('./trim.js'), { Extras } = await import('./fine.js'), { Own } = await import('./own.js');
const { FITS } = await import('../game/cars.js'), { garage } = await import('../game/garage.js'), { bought } = await import('../game/bought.js');

/** A cabin of boxes, packed as the real one is. */
function cabin() {
  const std = (color, more) => textured(new THREE.MeshStandardMaterial({ color, roughness: 0.7 }), { joins: true, ...more }), scene = new THREE.Scene(), lacquer = textured(new THREE.MeshPhysicalMaterial({ color: 0x43301f, clearcoat: 1 }), { joins: true, figure: 1 });
  const mat = { dash: std(0x2b2a29), lower: std(0x4b4842), seat: std(0x403f3e, { grain: 'weave', size: 0.075 }), seatSide: std(0x262524), wood: lacquer, thread: std(0x9b9488), satin: std(0x9a9da0) };
  Object.values(mat).forEach((m, i) => { const o = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), m); (o.position.x = i * 2), scene.add(o); });
  pack([scene]);
  /** All that the card gets to know about it. */
  const seen = () => scene.children.filter((o) => o.isMesh).map(({ geometry: { attributes: a } }) => ['aTone', 'aFeel', 'aMore'].map((k) => a[k].array.join()).join()).join('|');
  const says = () => JSON.stringify(Object.values(mat).map((m) => [m.color.toArray(), m.roughness, GRAIN.get(m)]));
  return { mat, scene, seen, says };
}

test('there is something for all that is sold', () => {
  assert.deepEqual([Object.keys(SEATS), Object.keys(DASHES)], ['seats', 'dash'].map((kind) => FITS[kind].all.slice(1).map(([id]) => id)));
  for (const one of [...Object.values(SEATS), ...Object.values(DASHES)]) for (const name in one) assert.ok(DYED.includes(name));
});

test('each of them can be told from the others, and stock is what it was, to the last corner', () => {
  const c = cabin(), was = [c.seen(), c.says()], trim = new Trim(c), looks = new Set([was[0]]);
  for (const [seats] of FITS.seats.all) for (const [dash] of FITS.dash.all) trim.show({ seats, dash }), looks.add(c.seen());
  assert.equal(looks.size, FITS.seats.all.length * FITS.dash.all.length);
  trim.show({ seats: 'stock', dash: 'stock' });
  assert.deepEqual([c.seen(), c.says()], was);
});

test('the wooden beads lie on both seats in front, on them and not in them, and are gone with the next choice', () => {
  const c = cabin(), trim = new Trim(c), v = new THREE.Vector3();
  trim.show({ seats: 'red' }), assert.ok(!trim.beads, 'nobody makes them for nothing');
  trim.show({ seats: 'beads' }), assert.ok(trim.beads.visible && trim.beads.parent === c.scene);
  const [{ geometry: g }] = trim.beads.children, at = g.attributes.position, sides = [0, 0];
  for (let i = 0; i < at.count; i += 15) v.fromBufferAttribute(at, i), sides[+(v.z > 0)]++, assert.ok(v.toArray().every(Number.isFinite) && v.y > 0.4 && v.y < 1.25, v.toArray().join());
  assert.ok(sides[0] && Math.abs(sides[0] - sides[1]) < 2);
  assert.ok(g.index.count / 3 < 80000, `${g.index.count / 3} triangles`);
  trim.show({ seats: 'stock' }), assert.equal(trim.beads.visible, false);
});

test('the finer cab keeps its leather, whichever came first, and gives back what is chosen', () => {
  for (const first of ['trim', 'finer']) {
    const c = cabin(), was = [c.seen(), c.says()], parts = { old: [], seat: {}, all: {}, star: {} }, white = { seats: 'red', dash: 'white' };
    let extras = first === 'finer' && new Extras(c);
    const trim = new Trim(c);
    if (!extras) trim.show(white), (extras = new Extras(c));
    Object.assign(extras, parts, { cabin: { ...c, make() {} } });
    const alone = c.seen();
    extras.show(true), trim.show(white, true);
    assert.equal(c.mat.dash.color.getHex(), 0x43271a, first);
    assert.equal(c.mat.wood.color.getHex(), 0xe6e3da);
    extras.show(false), trim.show(white, false);
    if (first === 'trim') assert.equal(c.seen(), alone);
    trim.show({}, false);
    assert.deepEqual([c.seen(), c.says()], was, first);
  }
});

test('it is fetched only by those who have any of it, and goes with the car', async () => {
  bought.clear(), garage.clear();
  let fetched = 0;
  const shown = [], better = { id: 'octavia2', on: false }, own = Object.assign(new Own({ car: {}, map: {}, cabin: {} }, null), { better, line: async () => (fetched++, { Trim: class { show({ seats, dash }, finer) { shown.push([seats, dash, finer].join(' ')); } } }) }), soon = () => new Promise((ok) => setImmediate(ok)), look = async () => { own.update(0.016, true), await soon(), own.update(0.016, true); };
  await look();
  assert.equal(fetched, 0);
  garage.buyFit('seats', 'red'), garage.put('octavia2', 'seats', 'red');
  await look(), await look();
  assert.deepEqual([fetched, shown], [1, ['red stock false']]);
  better.id = 'prius3', await look();
  better.id = 'octavia2', better.on = true, await look();
  assert.deepEqual(shown.slice(1), ['stock stock false', 'red stock true']);
});
