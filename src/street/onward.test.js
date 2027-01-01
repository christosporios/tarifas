import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { angle } from '../angle.js';
import { BOARD, Onward, sketch } from './onward.js';

/** A cab in a straight street that runs the way it looks, with the kerb so many metres to its right, and the first page over it. */
function street({ h = 0.7, lean = [-0.06, 0], kerb = 2.4, path = null, W = 1440, H = 900, to = [{ id: 'thessaloniki', km: 502 }], room = W > 720 ? 52 + 3.66 * Math.min(0.14 * W, 0.2 * H) : 0 } = {}) {
  Object.assign(globalThis, { innerWidth: W, innerHeight: H });
  const camera = new THREE.PerspectiveCamera(angle(W / H), W / H, 0.1, 500), car = { x: 100, z: -40, h }, r = [-Math.sin(h), Math.cos(h)];
  camera.position.set(car.x - 0.24 * Math.cos(h) + r[0] * -0.37, 1.2, car.z - 0.24 * Math.sin(h) + r[1] * -0.37);
  camera.rotation.set(lean[0], -h - Math.PI / 2, lean[1], 'YXZ');
  const all = new Set(), told = [], put = (name, x, y, z, turn, o) => { const it = { name, x, y, z, h: turn, on: true, ...o }; all.add(it); return it; };
  const nav = { under: ({ x, z }) => { const d = (x - car.x) * r[0] + (z - car.z) * r[1]; return { e: { hw: 5 }, x: x - r[0] * (d + 5 - kerb), z: z - r[1] * (d + 5 - kerb) }; }, at: () => [0, 0, Math.cos(h), Math.sin(h)], beyond: (_, side) => side > 0 && path };
  const g = { car, camera, nav, city: { H: () => 0 }, hud: { mn: { room, signs: (at) => told.push(at) } } };
  const o = new Onward({ g, things: { put, drop: (it) => all.delete(it), show: (it, on) => (it.on = on) } }, to), right = (it) => (it.x - car.x) * r[0] + (it.z - car.z) * r[1];
  return { o, g, all, told, car, right, kerb };
}
const SCREENS = [[1440, 900], [1024, 768], [1920, 1080], [900, 800], [390, 844], [360, 640]];

test('the post stands on the pavement and the board hangs high over the lane, on every screen', () => {
  for (const [W, H] of SCREENS) for (const kerb of [1.4, 2.4, 6]) for (const h of [0, 0.7, -2.5]) {
    const { o, right } = street({ W, H, kerb, h }), on = `${W} x ${H}, the kerb at ${kerb}`;
    o.update(false);
    const [board] = o.boards, half = (BOARD.w * board.s) / 2;
    assert.ok(right(o.post) > kerb + 0.5 && right(o.post) > right(board) + half, on);
    assert.ok(right(board) - half < kerb && board.y > 3.4 && board.y < 6, `${on}: ${board.y}`);
    assert.ok(o.post.s[1] > board.y + BOARD.h * board.s, on);
    assert.equal(o.solid.length, 1);
  }
});
test('it leaves a bicycle path free', () => {
  const { o, right, kerb } = street({ path: [3.9, 5.2] });
  o.update(false);
  assert.ok(right(o.post) > kerb + 3.9);
});
test('the menu hears where the board is seen, once the street is there: beside the name of the game, and not in the mirror', () => {
  for (const [W, H, name, mirror] of [[1440, 900, 711, 1018], [1024, 768, 562, 800]]) {
    const { o, told } = street({ W, H, room: name });
    o.update(false);
    assert.equal(told.length, 0);
    o.open(), o.update(false);
    const [{ left, right, top, bottom, turn }] = told.at(-1);
    assert.ok(left > name && right < mirror, `${left} to ${right}`);
    assert.ok(top > 0.03 * H && bottom < 0.19 * H && Math.abs((right - left) / (bottom - top) - 3) < 0.15 && Math.abs(turn) < 0.03, `${top} to ${bottom}`);
  }
});
test('before there is a street the menu knows where they will be, to the pixel, and the post beside them', () => {
  for (const [W, H] of SCREENS) for (const lean of [[-0.0521, 0.0231], [-0.0814, -0.0238]]) for (const to of [[{ id: 'a' }], [{ id: 'a' }, { id: 'b' }]]) {
    const { o, g, told } = street({ W, H, lean, to }), { boards, post } = sketch(to.length, g.hud.mn.room, lean);
    o.open(), o.update(false);
    boards.forEach((b, k) => Object.entries(b).forEach(([side, at]) => assert.ok(Math.abs(at - told.at(-1)[k][side]) < 0.5, `${W} x ${H}: ${side} ${at}, then ${told.at(-1)[k][side]}`)));
    assert.equal(post.length, 2 * to.length + 2);
    const [, [[left, top], , [, foot]]] = post.at(-1);
    assert.ok(left > boards[0].right && left < boards[0].right + 0.03 * Math.max(W, H) && top < boards[0].top + 1 && foot > 0.8 * H, `${W} x ${H}: ${left} ${top} ${foot}`);
  }
});
test('so it does where a bicycle path keeps the post away', () => {
  for (const [W, H] of SCREENS) for (const h of [0, 0.7, -2.5]) {
    const { o, g, right } = street({ W, H, h, path: [3.9, 5.2] });
    o.open(), o.update(false);
    const { x, z } = o.post, { x: px } = new THREE.Vector3(x, 1.2, z).project(g.camera), [, [[l, y], [r], , [foot, low]]] = sketch(1, g.hud.mn.room, [-0.06, 0], 2.4 + 3.9 + 0.37).post.at(-1);
    const at = ((px + 1) / 2) * W, eye = H / 2 - (Math.tan(0.06) * H) / 2 / Math.tan((g.camera.fov * Math.PI) / 360), middle = (l + r) / 2 + ((foot - l) * (eye - y)) / (low - y);
    assert.ok(Math.abs(middle - at) < 0.01 * W && right(o.post) > 6.3, `${W} x ${H}: drawn at ${middle}, stands at ${at}`);
  }
});
test('the link is all one sees of a board as long as the menu is there, and then the board is', () => {
  const { o, g } = street();
  o.open(), o.update(false);
  assert.deepEqual(o.boards.map((b) => b.on), [false]);
  g.hud.mn = null;
  o.update(false);
  assert.deepEqual(o.boards.map((b) => b.on), [true]);
});
test('several cities hang one below the other, and nobody who drives meets any of it', () => {
  const { o, g, all, told } = street({ to: [{ id: 'a' }, { id: 'b' }, { id: 'c' }] });
  o.open(), o.update(false);
  const at = told.at(-1);
  assert.equal(all.size, 1 + 3 * 3);
  assert.ok(at[0].bottom < at[1].top && at[1].bottom < at[2].top);
  g.hud.mn = null;
  o.update(false);
  assert.equal(all.size, 10); // the screen is not black yet
  o.update(true);
  assert.deepEqual([all.size, o.solid.length], [0, 0]);
  o.update(false), o.open(), o.update(true); // they lose the licence and get another one
  assert.equal(all.size, 0);
});
test('four of them are hardly higher than three, and as clear of the name of the game and of the mirror', () => {
  for (const [W, H, name, mirror] of [[1440, 900, 711, 1018], [1024, 768, 562, 800]]) {
    const [three, four] = [3, 4].map((n) => { const { o, told } = street({ W, H, room: name, to: Array.from({ length: n }, (_, k) => ({ id: `${k}` })) }); o.open(), o.update(false); return told.at(-1); });
    assert.ok(four.every((b, k) => b.left > name && b.right < mirror && (!k || b.top > four[k - 1].bottom)));
    assert.ok(four[3].bottom - four[0].top < 1.16 * (three[2].bottom - three[0].top) && four[3].bottom < 0.5 * H, `${four[3].bottom} of ${H}`);
  }
});
test('five city signs fit beside the name of the game and above the street', () => {
  for (const [W, H, name, mirror] of [[1440, 900, 711, 1018], [1024, 768, 562, 800]]) {
    const { o, told } = street({ W, H, room: name, to: Array.from({ length: 5 }, (_, k) => ({ id: `${k}` })) });
    o.open(), o.update(false);
    const five = told.at(-1);
    assert.equal(five.length, 5);
    assert.ok(five.every((b, k) => b.left > name && b.right < mirror && b.top > 0 && b.bottom < 0.55 * H && (!k || b.top > five[k - 1].bottom)), `${W} x ${H}: ${JSON.stringify(five)}`);
  }
});
test('without another city there is nothing, nor where the poster covers the street', () => {
  for (const none of [{ to: [] }, { room: null }]) {
    const { o, all, told } = street(none);
    o.open(), o.update(false), o.update(true);
    assert.deepEqual([all.size, told.flat().length], [0, 0]);
  }
});
test('the street comes out once more after the menu has gone, where the city sends a new driver', () => {
  const { o, g, told } = street();
  o.open(), o.update(false);
  const heard = told.length;
  g.hud.mn = null;
  o.update(false), o.open(), o.update(false), o.update(true);
  assert.equal(told.length, heard);
});
