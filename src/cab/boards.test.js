// The dashboards of the garage: every car has one, none is in anybody's way or dearer than the first, and all of them go again without a trace.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from 'three';

globalThis.matchMedia ??= () => ({ matches: false });
globalThis.location = { search: '?q=light' }; // as on a phone, where most of the cabin is one mesh (joined.js)
const pen = () => new Proxy({}, { get: (_, k) => (k === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : /Gradient$/.test(k) ? () => ({ addColorStop() {} }) : k === 'measureText' ? () => ({ width: 1, actualBoundingBoxAscent: 1 }) : () => {}), set: () => true });
globalThis.document = { body: { classList: { add() {} } }, createElement: () => ({ getContext: pen, style: {} }), addEventListener() {} };
globalThis.Path2D ??= class {};
const { Cabin, EYE } = await import('./cabin.js'), { rise, topAt } = await import('./front.js'), { Boards, BOARDS } = await import('./boards.js'), { joined } = await import('./joined.js'), { deck } = await import('./body.js'), { CARS } = await import('../game/cars.js'), { GRAIN } = await import('./kit.js'), { Inside } = await import('./inside.js');

const view = { camera: new THREE.PerspectiveCamera(), rearCabCam: new THREE.PerspectiveCamera(), renderer: { compileAsync: async () => {}, getRenderTarget() {}, setRenderTarget() {} }, rear: { texture: null }, rearCab: { texture: null }, q: {}, scene: new THREE.Scene(), csm: {} };
const cabin = new Cabin(view);
for (const _ of cabin.build(null, null));
Object.assign(cabin, { pmrem: { fromScene: () => ({ texture: null }) } });
const boards = new Boards(cabin, view), OTHERS = CARS.map((c) => c.id).filter((id) => id !== 'octavia2');
const meshes = (...roots) => { const all = []; for (const r of roots) r?.traverse((m) => m.isMesh && all.push(m)); return all; };
const triangles = (all) => all.reduce((n, { geometry: g }) => n + (g.index ?? g.attributes.position).count / 3, 0);
const v = new THREE.Vector3();
/** Every corner of what this car has of its own, in the cab. */
function corners(...roots) {
  cabin.scene.updateMatrixWorld(true);
  return meshes(...roots).flatMap((m) => Array.from({ length: m.geometry.attributes.position.count }, (_, i) => v.fromBufferAttribute(m.geometry.attributes.position, i).applyMatrix4(m.matrixWorld).toArray()));
}
const steep = ([x, y, z]) => (y - EYE.y) / Math.hypot(x - EYE.x, z - EYE.z);
const top = (all) => all.reduce((m, p) => Math.max(m, steep(p)), -9);

test('every car in the garage has a dashboard, and those who keep the first car load nothing for it', () => {
  for (const { id } of CARS) assert.ok(BOARDS[id], id);
  assert.deepEqual(BOARDS.octavia2, {});
});

test('none takes more triangles or calls than that of the first car, but for the needles of three more dials', async () => {
  const { dash, wheel } = cabin.stock, was = meshes(dash, wheel);
  for (const id of OTHERS) {
    await boards.turn(id);
    const now = meshes(boards.now.dash ?? dash, boards.now.wheel ?? wheel);
    assert.ok(triangles(now) <= triangles(was) * 1.1 && now.length <= was.length + 3, `${id}: ${triangles(now)} triangles in ${now.length} calls instead of ${triangles(was)} in ${was.length}`);
  }
});

test('every car has the button of the hazard lights and what shines over it, only the Tesla has none on the dashboard', async () => {
  for (const id of ['octavia2', ...OTHERS]) {
    await boards.turn(id);
    assert.equal(meshes(boards.now.dash ?? cabin.stock.dash).some((m) => m.material === cabin.hazardMat), id !== 'modely', id);
  }
  assert.equal(cabin.hazardMat.visible, false, 'nor is it drawn before that');
});

test('over all of them one sees the road as before', async () => {
  const hood = top(corners(cabin.stock.dash));
  let bonnet = -9;
  for (let x = 1.2; x < 2.05; x += 0.05) for (const z of [-0.27, -0.17, -0.07]) bonnet = Math.max(bonnet, steep([x, deck(x, z), z]));
  for (const id of OTHERS.filter((id) => BOARDS[id].dash)) {
    await boards.turn(id);
    const high = top(corners(boards.now.dash));
    // the figures of the Prius are where they are in the real one, under the glass, and the brow over the two screens of the W213 is long: before the bonnet, and well below its end
    if (['prius3', 'e213', 'bmw5g30'].includes(id)) assert.ok(high < bonnet - 0.03, `${high} and the bonnet ${bonnet}`);
    else assert.ok(high <= hood + 1e-3, `${id}: ${high}, and that of the first ${hood}`);
  }
});

/** What stands on the dashboard or before it, [ahead, up, to the right] from and to: cabin.js, gps.js, trinkets.js and fine.js. */
const TAKEN = {
  gps: [[0.37, 0.98, -0.7], [0.52, 1.12, -0.42]], dog: [[0.7, 0.917, 0.2], [0.79, 1.02, 0.3]], packet: [[0.68, 0.919, 0.24], [0.76, 1, 0.42]],
};
test('what stands on the dashboard has its place in every car, and so have the cup and the radio', async () => {
  for (const id of OTHERS.filter((id) => BOARDS[id].dash)) {
    await boards.turn(id);
    const all = corners(boards.now.dash), up = (a, b) => rise((a[0] + b[0]) / 2, (a[2] + b[2]) / 2, cabin.pad);
    for (const [what, [a, b]] of Object.entries(TAKEN)) assert.ok(!all.some((p) => p.every((q, k) => q > a[k] + (k === 1 && what !== 'gps' ? up(a, b) : 0) && q < b[k])), `${id}: something is where the ${what} is`);
    for (const [x, y, z] of all) if (Math.abs(z) < 0.3 && y > 0.79) assert.ok(x > 0.4935, `${id}: ${x} ${y} ${z} stands out`);
    const { stand, pad } = cabin, near = all.filter(([x, , z]) => Math.hypot(x - stand.x, z - stand.z) < 0.026);
    assert.ok(near.every(([, y]) => y < stand.y + 0.03), `${id}: something is where the cup is`);
    assert.ok(cabin.cup.position.equals(stand));
    // what stands on it: the taximeter, by its foot, and what lies there
    const [mx, my, mz, size] = cabin.places.meter, foot = my - 0.057 * size, on = topAt(mx, mz, pad);
    assert.ok(foot < on + 0.001 && foot > on - 0.03, `${id}: the taximeter stands at ${foot} on ${on}`);
  }
});

test('neither a dashboard nor what lies between the seats reaches the legs of somebody who sits beside the driver', async () => {
  // how far ahead and to the left those legs may be: passenger.test.js
  const free = (id, all) => { const near = all.filter(([, y, z]) => y < 1 && z < 0.68), knees = Math.min(...near.filter(([, , z]) => z > 0.155).map(([x]) => x)), side = Math.max(...near.filter(([x]) => x < 0.24).map(([, , z]) => z)); assert.ok(knees > 0.24 && side < 0.155, `${id}: ${knees} ahead, ${side} to the right`); };
  free('the first car', corners(cabin.stock.dash));
  for (const id of OTHERS.filter((id) => BOARDS[id].dash)) await boards.turn(id), free(id, corners(boards.now.dash));
});
test('a doily lies on every pad, neither in it nor above it, and nothing sticks out of it', async () => {
  const { relaid } = await import('./front.js'), { geometry } = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.2, 12, 8).rotateX(-Math.PI / 2).rotateY(Math.PI / 2)), { position: q } = geometry.attributes, off = 0.003;
  for (let i = 0; i < q.count; i++) q.setXYZ(i, q.getX(i) + 0.76, topAt(q.getX(i) + 0.76, q.getZ(i) + 0.108) + off, q.getZ(i) + 0.108);
  const first = q.array.slice();
  for (const id of [...OTHERS, 'octavia2']) {
    await boards.turn(id);
    const dx = cabin.places.doily ?? 0;
    relaid({ geometry }, cabin.pad, dx);
    for (let i = 0; i < q.count; i++) { const h = q.getY(i) - topAt(q.getX(i) + dx, q.getZ(i), cabin.pad); assert.ok(Math.abs(h - off) < 0.0015, `${id}: ${h}`); }
  }
  assert.notDeepEqual(q.array, first);
});

test('nothing covers the display of the radio, and what is lit in a car can be seen', async () => {
  const ray = new THREE.Raycaster(), middle = new THREE.Vector3();
  for (const id of ['octavia2', ...OTHERS]) {
    await boards.turn(id);
    cabin.scene.updateMatrixWorld(true);
    const { dash } = boards.now, front = meshes(cabin.scene).filter((m) => m.visible && !m.geometry.attributes.aPart && !m.material.transparent && !cabin.cup.getObjectById(m.id) && !cabin.column.getObjectById(m.id));
    const lit = front.filter((m) => m.material === cabin.radioMat || (dash?.getObjectById(m.id) && m.material.emissiveMap && m.material !== cabin.stackMat && m.material !== cabin.mat.grille && m.material.emissiveIntensity > 0.2));
    for (const m of lit) {
      m.geometry.computeBoundingBox(), m.geometry.boundingBox.getCenter(middle).applyMatrix4(m.matrixWorld);
      ray.layers.enableAll(), ray.set(EYE, middle.clone().sub(EYE).normalize());
      const [hit] = ray.intersectObjects(front, false), far = middle.distanceTo(EYE);
      assert.ok(!hit || hit.distance > far - 0.0015, `${id}: a display at ${middle.toArray().map((q) => q.toFixed(3))} is ${((far - hit?.distance) * 1000).toFixed(1)} mm behind something`);
    }
  }
});

test('there and back leaves the cabin as it was, and nothing of the other car behind', async () => {
  await boards.turn('octavia2');
  const { scene, mat, hideRear, wheel } = cabin, prints = () => meshes(scene).filter((m) => m !== boards.star?.star && !boards.star?.star.getObjectById(m.id)).map((m) => [m.uuid, m.visible, m.parent.uuid, m.material.uuid, Object.values(m.geometry.attributes).map((a) => a.array.reduce((s, q, i) => (s * 31 + q * (i % 97)) % 1e9, 7)).join()].join()).sort();
  const colours = () => Object.values(mat).map((m) => [m.color?.getHex(), m.roughness, m.clearcoat, JSON.stringify(GRAIN.get(m))].join()), state = () => [prints(), colours(), [...hideRear].map((o) => o.uuid), cabin.needles.map((n) => n.uuid), cabin.stackMat.uuid, cabin.needleMat.uuid, cabin.flashes.parent.uuid, cabin.arrows.map((a) => a.position.toArray()), wheel.children.map((c) => c.uuid).sort()];
  const was = state();
  for (const id of OTHERS) {
    await boards.turn(id);
    let gone = 0;
    const { bin, dash, wheel: own } = boards.now, all = [...bin, ...new Set(meshes(dash, own).filter((m) => !cabin.arrows.includes(m)).map((m) => m.geometry))];
    for (const what of all) what.addEventListener('dispose', () => gone++);
    assert.notDeepEqual(colours(), was[1]);
    await boards.turn('octavia2');
    assert.deepEqual(state(), was, id);
    assert.equal(gone, all.length, `${id} is let go of`);
  }
});

test('on a phone the new dashboard is drawn with the rest again, and there is room for all that moves', async () => {
  const [calls] = joined(cabin.scene, cabin.camera, view.rearCabCam), whole = () => meshes(cabin.scene).filter((m) => m.geometry.attributes.aPart);
  assert.equal(whole().length, calls);
  for (const id of [...OTHERS, 'octavia2']) {
    await boards.turn(id);
    assert.ok(cabin.scene.userData.apart, id);
    assert.equal(whole().length, calls, id);
    cabin.scene.updateMatrixWorld(true), cabin.scene.onBeforeRender(null, cabin.scene, cabin.camera);
    const mine = meshes(boards.now.dash ?? cabin.stock.dash).filter((m) => m.material.userData.joined);
    assert.ok(mine.length > 2 && mine.every((m) => !m.layers.isEnabled(0)), `${id}: some of it is still drawn by itself`);
  }
  cabin.scene.userData.apart();
});

test('the instruments say what the cab does', async () => {
  const say = (speed, rpm, clock, shown = 0.5) => cabin.drawDials(speed, rpm, { shown, low: false, finer: false }, { gear: 'D', clock, lights: true, brake: false }), turned = (what) => { const i = cabin.face.dials.findIndex((d) => d.what === what), { from, span } = cabin.face.dials[i]; return (-cabin.needles[i].rotation.z - from) / span; }, near = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, `${a} is not ${b}`);
  await boards.turn('e212'), say(130, 3.5, '15:30', 0.25);
  near(turned('speed'), 0.5), near(turned('revs'), 0.5), near(turned('hour'), 3.5 / 12), near(turned('minute'), 0.5), near(turned('fuel'), 0.25);
  await boards.turn('octavia'), say(60, 7, '00:00'), near(turned('speed'), 0.25), near(turned('revs'), 1);
  await boards.turn('prius3');
  say(33, 1.2, '09:05'), assert.deepEqual(cabin.needles, []);
  await boards.turn('octavia2'), say(100, 0, '09:05'), near(turned('speed'), 0.5);
});

test('seats and dashboards that somebody has chosen stay through a change of cars, and go back to what the new car has', async () => {
  await boards.turn('octavia2');
  const { wood, seat } = cabin.mat, hex = (m) => m.color.getHex();
  for (const m of [wood, seat]) m.userData.stock = { color: m.color.clone(), roughness: m.roughness, grain: { ...GRAIN.get(m) } }; // as trim.js does
  seat.color.set(0x7a1015);
  await boards.turn('e211');
  assert.equal(hex(seat), 0x7a1015);
  assert.equal(hex(wood), BOARDS.e211.tones.wood.color);
  assert.equal(GRAIN.get(wood).figure, 1);
  assert.equal(seat.userData.stock.color.getHex(), BOARDS.e211.tones.seat.color);
  // the pass ends, and fine.js brings back what it found when it began, in another car
  cabin.mat.dash.color.set(BOARDS.prius3.tones.dash.color), boards.update({ travel: 0 });
  assert.equal(hex(cabin.mat.dash), BOARDS.e211.tones.dash.color);
  seat.color.copy(seat.userData.stock.color), delete seat.userData.stock, delete wood.userData.stock;
  await boards.turn('octavia2');
  assert.equal(hex(seat), cabin.tones.seat.color);
});

test('every Mercedes has its star, also without the pass, and no other car', async () => {
  for (const id of [...OTHERS, 'octavia2']) await boards.turn(id), assert.equal(boards.star?.star.visible ?? false, /^e2/.test(id), id);
});

test('nobody who drives the first car loads any of this, and the rest follows the cab', async (t) => {
  const soon = () => new Promise((ok) => setImmediate(ok)), seen = [], better = { id: null, shows: undefined, due: false };
  class Fake { async turn(id) { seen.push(id); } update() {} }
  let broken = false;
  const inside = new Inside({ cabin: {}, car: {} }, {}, better, async () => { if (broken) throw new Error('offline'); return seen.push('loaded'), { Boards: Fake }; });
  await inside.first(), (better.id = 'octavia2'), inside.update(), await soon();
  assert.deepEqual(seen, []);
  better.id = 'e211', inside.update(), inside.update(), await soon(), inside.update(), await soon();
  assert.deepEqual(seen, ['loaded', 'e211']);
  better.shows = 'e213', inside.update(), await soon(), (better.shows = 'e211'), inside.update(), await soon(); // the page of the pass, and closed again
  assert.deepEqual(seen.slice(2), ['e213', 'e211']);
  t.mock.method(console, 'warn', () => {});
  broken = true, (inside.boards = null), (better.shows = 'prius3');
  for (let i = 0; i < 3; i++) inside.update(), await soon();
  assert.equal(inside.on, 'e211'), assert.ok(!inside.busy);
  broken = false, (inside.later = 0), inside.update(), await soon();
  assert.equal(inside.on, 'prius3');
});
test('the right arm goes out of the way for whoever looks at the seats, and comes back', () => {
  const both = () => [cabin.arms[0], cabin.hands[0], cabin.arms[1], cabin.hands[1]].map((o) => o.visible);
  cabin.tuck(true), assert.deepEqual(both(), [true, true, false, false]);
  cabin.tuck(false), assert.deepEqual(both(), [true, true, true, true]);
});
