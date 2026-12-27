import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SPAWNS } from '../../server/spawns';
import { streets } from '../../server/traffic';
import { SPOTS } from './check.js';
import { lightState } from './nav.js';
import { Camera, CAMERAS, place, SIGN } from './redlight.js';

const LIGHT = { cl: 1, ph: 0 }, TICK = 0.05;
/** When this light turns to 0 green, 1 amber or 2 red, a few rounds in. */
const turns = (to) => { let t = 100; while (lightState(1, 0, t) === to) t += 0.01; while (lightState(1, 0, t) !== to) t += 0.01; return t; };
const [GREEN, AMBER, RED] = [0, 1, 2].map(turns);
/** A street from west to east with its line at 0, and a cab with its front so many metres before it at the moment `t`. */
function street(t, u = -5) {
  const eye = new Camera({ e: { hw: 5 }, x: 0, z: 0, dx: 1, dz: 0, ...LIGHT }), car = { x: u - 2.3, z: 2, h: 0, v: 0, hits: [] }, s = { eye, car, t, seen: 0 };
  /** Drives on like this for so many seconds. */
  s.drive = (v, secs) => { for (let k = 0; k < Math.round(secs / TICK); k++) (car.v = v), (car.x += v * Math.cos(car.h) * TICK), (s.t += TICK), (s.seen += eye.look(car, s.t)); return s.seen; };
  return s;
}

test('at red it takes one picture, at green and at amber none', () => {
  assert.equal(street(RED + 2).drive(10, 2), 1);
  assert.equal(street(GREEN + 2).drive(10, 2), 0);
  assert.equal(street(AMBER + 0.2).drive(10, 1.5), 0);
});
test('whoever crosses the line right after it has turned red is let off, also when it has long been red further on', () => {
  assert.equal(street(RED - 0.3).drive(10, 3), 0); // over the line after half a second, 0.2 s into red
  assert.equal(street(RED + 0.2).drive(10, 3), 1);
});
test('whoever stops just past the line pays nothing: not there, not on the way back, and not when they go on at green', () => {
  const s = street(RED + 1);
  s.drive(6, 1.3), s.drive(0, 2), assert.equal(s.seen, 0);
  s.drive(-3, 2), assert.equal(s.seen, 0);
  const waits = street(RED + 1);
  waits.drive(6, 1.3), waits.drive(0, GREEN + 46 - waits.t + 0.5), assert.equal(waits.drive(10, 2), 0);
  const goes = street(RED + 1);
  goes.drive(6, 1.3), goes.drive(0, 2), assert.equal(goes.drive(6, 1), 1, 'but at red they may not');
});
test('backwards, shoved, the other way, beside the street or put there: that is nobody who drives through', () => {
  const back = street(RED + 1);
  back.car.h = Math.PI, assert.equal(back.drive(-10, 2), 0);
  const shoved = street(RED + 1);
  shoved.car.hits = [{ own: 0 }], shoved.drive(0, TICK), (shoved.car.hits = []), assert.equal(shoved.drive(10, 1), 0);
  const ran = street(RED + 1);
  ran.car.hits = [{ own: 5 }], ran.drive(0, TICK), (ran.car.hits = []), assert.equal(ran.drive(10, 1), 1, 'who runs into somebody is to blame');
  const other = street(RED + 1, 15);
  other.car.h = Math.PI, assert.equal(other.drive(10, 3), 0);
  const beside = street(RED + 1);
  beside.car.z = 9, assert.equal(beside.drive(10, 2), 0);
  const put = street(RED + 1);
  put.drive(0, 1), (put.car.x += 30), assert.equal(put.drive(10, 1), 0);
});
test('the same camera rests for two minutes', () => {
  const s = street(RED + 1), again = () => { (s.car.x = -80), s.drive(0, TICK), (s.car.x = -7.3), s.drive(0, TICK * 2); return s.drive(10, 1); };
  assert.equal(s.drive(10, 1), 1);
  (s.t = RED + 47), assert.equal(again(), 1, 'one round later');
  (s.t = RED + 46 * 3 + 1), assert.equal(again(), 2, 'and three later');
});

// for the city of this process, and tools or CI may ask for the other one
const nav = streets();
test('every camera is at a line in the map, with a pavement for it and for the sign before it', () => {
  assert.ok(CAMERAS.length >= 4);
  CAMERAS.forEach((o) => {
    const [name, x, z] = o, at = place(nav, o);
    assert.ok(at && Math.hypot(at.x - x, at.z - z) < 1.5, `${name}: not there`);
    const { e, dir, s } = at, right = [-at.dz, at.dx], stand = (u) => [at.x + at.dx * u + right[0] * (e.hw + 0.45), at.z + at.dz * u + right[1] * (e.hw + 0.45)];
    assert.ok(at.ph < 2 && s > 15 && e.walk >= 2, `${name}: a light for people only, too close to the last junction, or a narrow pavement`);
    for (const u of [0, -SIGN]) assert.ok([0, 1, 2, 3, 4, 5, 6, 8, 10].some((k) => nav.offRoad(...stand(u - k))), `${name}: a post would stand in the road`);
    assert.ok(!(nav.halts.get(dir > 0 ? e.i : -1 - e.i) || []).some((h) => Math.abs(h.s - s) < 20), `${name}: a bus stop`);
    for (const [, a, b] of [...SPAWNS, ...SPOTS]) assert.ok(Math.hypot(a - x, b - z) > 70, `${name}: a shift begins there, or the police stop cars`);
    for (const p of CAMERAS) assert.ok(p === o || Math.hypot(p[1] - x, p[2] - z) > 200, `${name}: two of them close together`);
  });
});
