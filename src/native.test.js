import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MOST, clean, paced, place, sift } from './native.js';

const APP = { app: 'ios', version: '1.2.0', build: '45', web: 'e313c7e0d', system: 'iOS 27.2', model: 'iPhone17,1' };

test('what an app says of itself is kept as it is, and what is wrong or unknown falls out of it', () => {
  assert.deepEqual(clean('app', APP), APP);
  assert.deepEqual(clean('app', { ...APP, half: () => {}, crash: {}, owner: 'x', build: 45, web: 'x'.repeat(21) }), { app: 'ios', version: '1.2.0', system: 'iOS 27.2', model: 'iPhone17,1' });
  for (const bad of [null, 'ios', 7, [], {}, { app: 'ios' }, { ...APP, app: 'toaster' }, { ...APP, version: 'new' }, { ...APP, version: '1<b>' }]) assert.equal(clean('app', bad), null, JSON.stringify(bad));
});
test('a device that its owner has given a name to has none here', () => {
  for (const model of ['Maria’s iPhone', "Maria's iPhone", 'iPhone της Μαρίας', 'x'.repeat(41), '']) assert.equal(clean('app', { ...APP, model }).model, undefined, model);
  for (const model of ['MacBookPro18,3', 'SM-S918B', 'ASUSTeK ROG Strix G15 (G513)', 'Dell Inc. XPS 13 9310']) assert.equal(clean('app', { ...APP, model }).model, model);
});
test('numbers only within reason, and none is bent until it fits', () => {
  assert.deepEqual(clean('app half', { secs: 30, fps: 59.94, ms: 16.68, end: 22, gpu: 7.77, memory: 812.6, heat: 1, saver: false, battery: true, scale: 0.876, late: 0, missed: 2, sound: 1, more: 1 }), { secs: 30, fps: 59.9, ms: 16.7, end: 22, gpu: 7.8, memory: 813, heat: 1, saver: false, battery: true, scale: 0.88, late: 0, missed: 2, sound: 1 });
  assert.equal(clean('app half', { fps: -1, ms: NaN, end: Infinity, gpu: '7', memory: 1e9, heat: 4, saver: 'yes', scale: null }), null);
  assert.deepEqual(clean('app air', { ms: 181.4, route: 'Maria AirPods', gaps: 0 }), { ms: 181, gaps: 0 });
  assert.equal(clean('app air', { route: 'wired' }), null);
});
test('no place in the code tells whose computer it was', () => {
  const of = [
    ['draw /Users/maria/tarifas/ios/App/Renderer.swift:120', 'draw Renderer.swift:120'], ['C:\\Users\\Maria Papa\\AppData\\Local\\tarifas.dll+0x1f', 'tarifas.dll+0x1f'], ['/home/maria', 'home'], ['/Users/maria crashed', 'Users'],
    ['file:///home/maria p/x.js:3:4', 'file:x.js:3:4'], ['native/src/gl.rs:88', 'gl.rs:88'], ['maria@example.com gl.rs:8', 'gl.rs:8'], ['Μαρία main+0x10', 'main+0x10'], ['tarifas+0x1a2b3c', 'tarifas+0x1a2b3c'], ['-[Street draw:] + 44', '-[Street draw:] + 44'],
  ];
  for (const [from, to] of of) assert.equal(place(from), to);
  assert.equal(place('/Users/maria/'.repeat(200) + 'x').includes('maria'), false);
  assert.equal(place('x'.repeat(5000)).length, 120);
  const at = performance.now();
  for (const c of ['a', ' ', '/', 'a ', '\\Users\\', '@']) place(c.repeat(1e5));
  assert.ok(performance.now() - at < 200);
  const crash = clean('app crash', { kind: 'signal', name: 'SIGSEGV', place: 'a+0x1', frames: Array(50).fill('/Users/maria/b.swift:1'), message: 'Maria', ran: 5, version: '1.0', build: '3' });
  assert.deepEqual(crash, { kind: 'signal', name: 'SIGSEGV', place: 'a+0x1', frames: Array(8).fill('b.swift:1'), ran: 5, version: '1.0', build: '3' });
  assert.equal(clean('app crash', { name: 'SIGSEGV' }), null);
});
test('of a report the other notes stay, of an app only so many, and nothing that a later one may think of', () => {
  const air = [1, 'app air', { ms: 5 }], items = [[0, 'app', APP], [0, 'app', APP], ...Array(99).fill(air), [2, 'app mood', { is: 'good' }], [2, 'app __proto__', {}], [3, 'open', { app: 'Twitter' }], [4, 'approach', null]];
  const left = sift(items);
  assert.deepEqual([left.length, left.filter((n) => n[1] === 'app air').length, left.at(-1), left.at(-2)], [1 + MOST['app air'] + 2, MOST['app air'], [4, 'approach', null], [3, 'open', { app: 'Twitter' }]]);
});
test('the pictures of half a minute', () => {
  const p = paced([...Array(95).fill(0.02), ...Array(5).fill(0.1)]);
  assert.deepEqual([Math.round(p.fps), Math.round(p.ms), Math.round(p.end)], [42, 24, 100]);
  assert.deepEqual(paced([]), {});
});
