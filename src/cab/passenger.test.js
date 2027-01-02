import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { before, test } from 'node:test';

// what the modules want of a browser before they load
const G = globalThis;
G.location ??= new URL('http://localhost/?q=light');
G.localStorage ??= { getItem: () => null, setItem() {} };
G.matchMedia ??= () => ({ matches: false, addEventListener() {} });
G.document ??= { createElement: () => ({ style: {}, getContext: () => new Proxy({}, { get: (t, k) => (k in t ? t[k] : () => ({ data: new Uint8ClampedArray(4 << 16), addColorStop() {} })), set: (t, k, v) => ((t[k] = v), true) }) }) };

let M, build, character, look, seed = 11;
const chance = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
before(async () => {
  const from = await import('./passenger.js'), file = readFileSync(new URL('../../public/photo/passenger.bin', import.meta.url));
  ({ build, character } = from);
  ({ look } = await import('../actors/people.js'));
  M = from.read(file.buffer.slice(file.byteOffset, file.byteOffset + file.length));
});
const made = (who) => { const work = build(M, who, { data: new Uint8Array(512 * 512 * 4).fill(255) }); for (;;) { const { done, value } = work.next(); if (done) return value; } };

test('the same person has the same face every time, and two people do not', () => {
  const a = look(chance), b = look(chance);
  assert.deepEqual(character(a), character(a));
  assert.notDeepEqual(character(a).shape, character(b).shape);
});

test('every kind of person can be put together', () => {
  const seen = new Set();
  for (let i = 0; i < 60; i++) {
    const who = character(look(chance), i % 2 > 0);
    if (seen.has(who.hair) && seen.has(who.wear) && seen.has(who.glasses) && !(who.beard > 0.9 && !seen.has('beard'))) continue;
    for (const k of [who.hair, who.wear, who.glasses, who.beard > 0.9 ? 'beard' : '']) seen.add(k);
    const { g, eye } = made(who), { position: p, normal, part } = g.attributes;
    assert.ok(p.count < 40000, `${who.hair}: ${p.count} corners`);
    for (const v of p.array) assert.ok(Math.abs(v) < 1.3, 'nothing sticks out, and every number is one');
    for (const v of part.array) assert.ok(Number.isFinite(v));
    assert.equal(normal.count, p.count);
    assert.ok(g.index.array.every((n) => n < p.count));
    assert.ok(eye[0] > -0.05 && eye[0] < 0.03 && Math.abs(eye[1]) < 0.02 && eye[2] > 0.02 && eye[2] < 0.045, 'the eyes are where eyes are');
  }
  for (const k of ['long', 'crop', 'jacket', 'coat', 'beard']) assert.ok(seen.has(k), k);
});

test('the rare passengers can be put together too, with what they hold', async () => {
  const { LOOKS } = await import('./guests.js'), { GUESTS } = await import('../game/guests.js');
  assert.deepEqual(Object.keys(LOOKS).sort(), Object.keys(GUESTS).sort());
  for (const [name, { look }] of Object.entries(LOOKS)) {
    const { g } = made(character({ ...look, guest: name })), { position: p, part } = g.attributes;
    assert.ok(p.count < 40000, `${name}: ${p.count} corners`);
    for (const v of p.array) assert.ok(Number.isFinite(v));
    for (const v of part.array) assert.ok(Number.isFinite(v));
    assert.ok(g.index.array.every((n) => n < p.count));
  }
});

test('children and their parents can be put together, and a child looks like one', async () => {
  const { Pair } = await import('../game/pair.js'), { NAMES } = await import('../game/pairs.js'), pair = new Pair(null);
  for (const id of NAMES) for (const { look } of [pair.two(id), pair.two(id).mate]) {
    const who = character(look, true), { g } = made(who), { position: p } = g.attributes;
    assert.ok(p.count < 40000, `${id}: ${p.count} corners`);
    for (const v of p.array) assert.ok(Math.abs(v) < 1.3);
    if (look.young) assert.deepEqual([who.age, who.beard, who.bald, who.makeup, who.lipstick, look.hair.r < 0.15], [0, 0, 0, 0, null, true], id);
  }
});
test('two sit side by side, the second no nearer than a shoulder and lower if it is a child, and they look at each other now and then', async () => {
  const { Passenger } = await import('./passenger.js'), THREE = await import('three'), { Pair } = await import('../game/pair.js'), cabin = new THREE.Scene(), one = new Passenger(cabin), two = new Passenger(cabin, one), p = new Pair(null).two('mama');
  one.takes(M, { data: new Uint8Array(512 * 512 * 4).fill(255), t: null });
  assert.ok(one.seat(p.look, true) && two.seat(p.mate.look, true), 'what the first has fetched is there for the second');
  while (one.work || two.work) one.update(0.01, {}), two.update(0.01, {});
  // two in a car look at each other now and then, and mostly not both at once: over five minutes it is how often that counts
  const often = (is, a, b) => { let n = 0; for (let i = 0; i < 10000; i++) one.update(0.03, a), two.update(0.03, b), (n += is()); return n / 10000; }, talk = [{ voice: 0.5, beside: true }, { beside: true }];
  const looks = (p) => p.now.to === p.sights.across, [speaks, listens] = [one, two].map((p) => often(() => looks(p), ...talk)), both = often(() => looks(one) && looks(two), ...talk);
  assert.ok(speaks > 0.2 && speaks < 0.5 && listens > speaks && listens < 0.65, `${speaks} of the time who speaks, ${listens} who listens`);
  assert.ok(both > 0.05 && both < 0.35, `${both} of it both`);
  assert.ok(often(() => one.now.head[0] > 0.3 || two.now.head[0] < -0.3, ...talk) < 0.5 && often(() => one.now.head[0] < -0.2, ...talk) > 0.1 && often(() => two.now.head[0] > 0.2, ...talk) > 0.1, 'one to the left, the other to the right');
  assert.ok(one.level() < -0.05 && two.level() > 0.05, 'the mother looks down, and the child up');
  assert.ok(one.mesh.position.z - two.mesh.position.z > 0.45 && two.mesh.position.y < one.mesh.position.y - 0.05 && two.mesh.scale.x < 0.9);
  assert.ok(often(() => two.now.to === two.sights.driver, {}, { beside: true, heard: true }) > 0.6, 'but to the driver, who speaks to them');
  two.seat(null), assert.equal(two.mesh.visible, false);
});
test('until the model has come, and if it never does, the second is a plain figure too and nothing breaks', async () => {
  const { Passenger } = await import('./passenger.js'), THREE = await import('three'), { Pair } = await import('../game/pair.js'), cabin = new THREE.Scene(), one = new Passenger(cabin), p = new Pair(null).two('giagia');
  one.seat(null);
  const two = new Passenger(cabin, one);
  assert.deepEqual([one.seat(p.look, true), two.seat(p.mate.look, true)], [false, false]);
  one.update(0.03, {}), two.update(0.03, { voice: 0.5 });
  assert.deepEqual([one.mesh.visible, two.mesh.visible], [false, false]);
});
test('a film may be the first to show them, before any time has passed', async () => {
  const { Passenger } = await import('./passenger.js'), THREE = await import('three'), one = new Passenger(new THREE.Scene());
  one.takes(M, { data: new Uint8Array(512 * 512 * 4).fill(255), t: null });
  one.seat(look(), true);
  while (one.work) one.update(0, {});
  one.update(0, {});
  assert.ok(one.mesh.visible);
});

/** Everything that shows of a front passenger, in the cab, as they sit still: corners, x ahead, y up, z right. */
async function front() {
  const { Passenger } = await import('./passenger.js'), { LOOKS } = await import('./guests.js'), THREE = await import('three'), p = new Passenger(new THREE.Scene());
  p.takes(M, { data: new Uint8Array(512 * 512 * 4).fill(255), t: null });
  p.seat({ ...LOOKS.veteranos.look, guest: 'veteranos' }, true);
  while (p.work) p.update(0.01, {});
  return p;
}
const corners = ({ mesh }) => { mesh.updateMatrixWorld(true); const a = mesh.geometry.attributes.position, v = mesh.position.clone(); return Array.from({ length: a.count }, (_, i) => v.fromBufferAttribute(a, i).applyMatrix4(mesh.matrixWorld).toArray()); };
test('beside the driver there is room for somebody, in a bend and at the brakes too', async () => {
  const p = await front();
  for (const how of [{}, { lateral: 9 }, { lateral: -9 }, { accel: -9 }, { accel: 5 }]) {
    for (let i = 0; i < 200; i++) p.update(0.03, how);
    const all = corners(p), most = (k, s, is = () => true) => all.filter(is).reduce((m, q) => Math.max(m, s * q[k]), -9);
    assert.ok(most(0, 1) < 0.24 + (how.accel < 0 ? 0.08 : 0), `${JSON.stringify(how)}: ${most(0, 1)} ahead`); // see boards.test.js for what is there in each car
    if (!how.lateral) assert.ok(-most(2, -1, ([x, y]) => x > 0 && y < 0.6) > 0.15, `${-most(2, -1, ([x, y]) => x > 0 && y < 0.6)}: the tunnel between the seats`);
    assert.ok(most(2, 1) < 0.7, `${JSON.stringify(how)}: ${most(2, 1)} is in the door`);
    assert.ok(-most(2, -1) > -0.06, `${JSON.stringify(how)}: ${-most(2, -1)} is where the driver's arm is`);
    assert.ok(-most(2, -1, ([x, y]) => x > 0.12 && y > 0.6) > 0.06, 'the gear lever and the hand on it');
    assert.ok(-most(0, -1, ([, y]) => y > 1.1) > -0.53, 'the headrest');
  }
});
const MIRROR = [0.69, 1.005, 0.945]; // the outside one on the right: body.js
test('past whoever sits there the driver sees the right mirror whole', async () => {
  const { EYE } = await import('./cabin.js'), p = await front();
  for (const lateral of [0, 9, -9]) {
    for (let i = 0; i < 200; i++) p.update(0.03, { lateral });
    const all = corners(p).filter(([x]) => x > EYE.x + 0.02), yaw = ([x, , z]) => Math.atan2(z - EYE.z, x - EYE.x), head = all.filter(([, y]) => y > 1.02);
    const near = Math.min(...head.map(yaw)), glass = yaw(MIRROR);
    assert.ok(near > glass + 0.05, `they begin at ${near}, and the mirror is at ${glass}`);
  }
});
test('who sits in front turns to the driver on the left, and the next one sits in the back again', async () => {
  const p = await front(), one = look(chance), at = [];
  let n = 0;
  for (let i = 0; i < 1000; i++) p.update(0.03, { heard: true }), (n += p.now.head[0] < -0.9);
  assert.ok(n > 500, `${n} of 1000`);
  at.push(p.mesh.position.x);
  p.seat(one, true);
  while (p.work) p.update(0.01, {});
  p.update(0.03, {}), at.push(p.mesh.position.x);
  assert.ok(at[0] > -0.35 && at[1] < -1, at.join(' and '));
  assert.ok(Object.values(p.sights).includes(p.now.to));
});

/** The left forearm with all that is in its hand, where the shader puts it. */
function arm(p) {
  p.mesh.updateMatrixWorld(true);
  const { position, open } = p.mesh.geometry.attributes, { uArm: { value: turn }, uElbow: { value: elbow }, uRaise: { value: up } } = p.u, axis = turn.clone().normalize(), all = [];
  for (let i = 0; i < position.count; i++) if (open.getW(i) > 0.9) all.push(elbow.clone().fromBufferAttribute(position, i).sub(elbow).applyAxisAngle(axis, turn.length() * open.getW(i)).add(elbow).addScaledVector(up, open.getW(i)).applyMatrix4(p.mesh.matrixWorld));
  return all;
}
test('who sits in front reaches into the picture of a driver who looks ahead, and hides neither the taximeter nor the radio', async () => {
  const THREE = await import('three'), { EYE } = await import('./cabin.js'), { angle } = await import('../angle.js'), p = await front();
  const seen = (wide, yaw = 0) => {
    const eye = new THREE.PerspectiveCamera(angle(wide), wide, 0.02, 9), on = (v) => v.clone().applyMatrix4(eye.matrixWorldInverse).applyMatrix4(eye.projectionMatrix);
    eye.position.set(EYE.x, EYE.y, EYE.z - yaw * 0.05), eye.quaternion.setFromEuler(new THREE.Euler(-0.06, yaw - Math.PI / 2, 0, 'YXZ')), eye.updateMatrixWorld();
    const all = arm(p), at = all.map(on).filter((v) => Math.abs(v.x) < 1 && Math.abs(v.y) < 1);
    return { share: at.length / all.length, left: Math.min(9, ...at.map((v) => v.x)), taken: Math.max(on(new THREE.Vector3(0.66, 0.952, 0.06)).x, on(new THREE.Vector3(0.509, 0.78, 0.08)).x) };
  };
  const goes = (how) => { for (let i = 0; i < 60; i++) p.update(0.03, how); };
  goes({}), assert.equal(seen(16 / 9).share, 0, 'at rest nobody would know');
  for (const how of [{ shows: true }, { accel: -8 }]) {
    goes(how);
    for (const wide of [16 / 9, 16 / 10]) { const q = seen(wide); assert.ok(q.share > 0.6 && q.left > q.taken, `${JSON.stringify(how)} at ${wide}: ${JSON.stringify(q)}`); }
    assert.ok(seen(390 / 844, -0.25).share > 0.6, 'on an upright phone, in a turn to the right');
    const ahead = Math.max(...arm(p).map((v) => v.x));
    assert.ok(ahead < 0.4935, `${ahead} is in a dashboard, see boards.test.js`);
    goes({ ...how, kept: true }), assert.equal(seen(16 / 9).share, 0, 'the hand of the driver is there');
  }
});
