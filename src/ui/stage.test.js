// The workshop round the cab. A browser has to say whether the shaders are any good; here is what has to be right before that.
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { test } from 'node:test';

const nothing = () => null;
Object.assign(globalThis, { matchMedia: () => ({ matches: false }), addEventListener() {}, localStorage: { getItem: nothing, setItem() {} }, sessionStorage: { getItem: nothing, setItem() {}, removeItem() {} }, location: new URL('https://www.tarifas.cab/?q=medium'), document: { createElement: () => ({ getContext: nothing }), documentElement: { dataset: {} }, addEventListener() {} } });
registerHooks({ resolve: (what, from, next) => (what === '../actors/fits.js' ? { url: 'data:text/javascript,export const staged = (...all) => globalThis.stages(...all);', shortCircuit: true } : next(what, from)) });
const THREE = await import('three'), { lit, Stage, workshop } = await import('./stage.js'), { makeRoom } = await import('./workshop.js');

test('the workshop is one mesh, of a size that the machine can bear, and nothing in it stands where the cabs turn or where one looks from', () => {
  for (const [lean, most] of [[false, 60000], [true, 20000]]) {
    const g = workshop(lean), { position, normal, tone, glow, uv } = g.attributes, seen = new Set();
    assert.ok(g.index.count / 3 < most, `${g.index.count / 3} triangles`);
    for (const list of [normal, tone, glow, uv]) assert.equal(list.count, position.count);
    for (let i = 0; i < position.count; i++) {
      const [x, y, z] = [position.getX(i), position.getY(i), position.getZ(i)], what = Math.round(glow.getW(i) * 255), room = what === 1 || what === 2;
      seen.add(what), assert.ok([x, y, z].every(Number.isFinite));
      if (room || y > 2.6) continue;
      assert.ok(Math.hypot(x, z) > 3.2, `something stands at ${x}, ${y}, ${z}`);
      assert.ok(z < 3.2 || z > 13 || Math.abs(x) > 2.8, `something is before the lens at ${x}, ${y}, ${z}`);
    }
    assert.deepEqual([...seen].sort((a, b) => a - b), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  }
});
test('under the bench it is darker than before it, and the room takes everything along when it goes', () => {
  const room = makeRoom(true), { image: { data, width } } = room.uniforms.tGlow.value, at = (x, z) => data[(Math.round(((z + 4.4) / 17.8) * 72) * width + Math.round((x / 14 + 0.5) * 55)) * 4 + 2];
  assert.ok(at(-0.4, -4.1) < at(-0.4, -2.5) * 0.85);
  const scene = new THREE.Scene().add(room.group), [mesh] = room.group.children, gone = [];
  for (const o of [mesh.geometry, mesh.material, room.uniforms.tPrint.value, room.uniforms.tGlow.value]) o.addEventListener('dispose', () => gone.push(o));
  room.drop();
  assert.deepEqual([gone.length, scene.children.length], [4, 0]);
});
test('what the street gives its materials is there for the shader of a car, and its own name keeps the two apart', () => {
  const m = lit(0.3)('carmodel', new THREE.MeshPhysicalMaterial(), (s) => (s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNight;'))), s = { uniforms: {}, fragmentShader: '#include <common>\nvoid main(){}' };
  m.onBeforeCompile(s);
  assert.match(s.fragmentShader, /#include <common>\s+float fLampK = 1\.;\s+uniform float uNight;/);
  for (const k of ['uNight', 'uTime', 'tNoise', 'uWet']) assert.ok(s.uniforms[k], k);
  assert.equal(m.customProgramCacheKey(), 'garage carmodel');
});
test('whoever goes on to the next car while one is on its way gets only the last', async () => {
  const put = [], freed = [], wait = {}, mesh = (id) => ({ id, geometry: { boundingBox: { min: { x: -2, z: -1 }, max: { x: 2, z: 1 } } }, wear() { return this; } });
  const stage = Object.assign(Object.create(Stage.prototype), { asked: 0, spare: new Map(), scene: { add: (m) => put.push(m.id) }, make: async () => {}, free: (m) => freed.push(m.id), fetch: (id) => new Promise((ok) => (wait[id] = () => ok(mesh(id)))) });
  const a = stage.show({ car: 'octavia' }), b = stage.show({ car: 'e212' });
  wait.e212(), await b, wait.octavia(), await a;
  assert.deepEqual([put, freed, stage.car.id], [['e212'], ['octavia'], 'e212']);
});
test('it glides the shorter way to where one sees best, rests there, and only then turns on', () => {
  const stage = Object.assign(Object.create(Stage.prototype), { look: [-0.35, 0.74, 0.5], to: -0.35, yaw: 2 * Math.PI, near: 1, high: 0.66, rest: 1 });
  const go = (secs) => { for (let t = 0; t < secs; t += 0.05) stage.move(0.05); };
  go(1.8), assert.ok(Math.abs(stage.yaw - (2 * Math.PI - 0.35)) < 0.02 && Math.abs(stage.near - 0.74) < 0.01);
  const was = stage.yaw;
  go(2), assert.ok(stage.yaw > was + 0.3);
  globalThis.matchMedia = () => ({ matches: true });
  Object.assign(stage, { to: 1, dirty: false }), stage.move(0.05);
  assert.deepEqual([stage.yaw, stage.dirty], [1, true]);
  stage.dirty = false, stage.move(0.05);
  assert.deepEqual([stage.yaw, stage.dirty], [1, false], 'whoever wants nothing to move turns it by hand');
});
test('one cab melts into the next, and the one before waits beside the stage for whoever goes back', async () => {
  globalThis.matchMedia = () => ({ matches: false });
  const freed = [], mesh = (id) => ({ id, geometry: { boundingBox: { min: { x: -2, z: -1 }, max: { x: 2, z: 1 } } }, wear() { return this; } }), asked = [];
  const stage = Object.assign(Object.create(Stage.prototype), { on: true, asked: 0, want: ['octavia'], spare: new Map(), scene: { add() {} }, make: async () => {}, free: (m) => freed.push(m.id), fetch: async (id) => (asked.push(id), mesh(id)), look: [0, 1, 1], to: null, yaw: 0, near: 1, high: 1, rest: 9 });
  await stage.show({ car: 'octavia' }), await stage.show({ car: 'e212' });
  assert.deepEqual([stage.last.id, stage.car.id], ['octavia', 'e212']);
  Object.assign(stage, { to: null, yaw: 0, rest: 9 });
  stage.move(3), assert.equal(stage.melt, 0, 'the first picture may take as long as it likes');
  for (let i = 0; i < 20; i++) stage.move(0.04);
  assert.deepEqual([stage.last, stage.melt, freed], [null, 1, []]);
  assert.ok(Math.abs(stage.yaw - 0.9) < 1e-6);
  stage.want = ['e212'], await stage.show({ car: 'octavia' });
  assert.deepEqual(asked, ['octavia', 'e212']);
});
