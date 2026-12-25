// A ride that goes on after the page was loaded again: what the passenger was promised, or had made up their mind to do, is still so.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from 'three';

globalThis.location = new URL('http://localhost/?q=light');
globalThis.matchMedia = () => ({ matches: false, addEventListener() {} });
globalThis.localStorage = { kept: {}, getItem(k) { return this.kept[k] ?? null; }, setItem(k, v) { this.kept[k] = v; } };
const { ENOUGH, STOP } = await import('./bumps.js'), { Fares } = await import('./fares.js'), { Last, revive } = await import('./last.js'), { Refusal } = await import('./refuse.js'), { Talk } = await import('./talk.js'), { Tape } = await import('./tape.js'), { Answers } = await import('./answers.js');

const UNPAID = 'Ο πελάτης κατέβηκε χωρίς να πληρώσει';
/** A page with a cab that stands somewhere, and nobody in it yet. */
function page() {
  const said = [], notes = [], ends = [], toasts = [], jobs = [], none = () => {}, f = Object.create(Fares.prototype), car = { x: 700, z: 0, h: 0, v: 0, travel: 0, hits: [], lateral: 0 };
  const nav = { nearest: (x, z) => ({ e: { cls: 3 }, s: 0, x, z, d: 0 }), at: () => [0, 0, 1, 0] }, people = { setRider: none, send: none, enter: none, path: () => null, walkers: [], actors: [] };
  Object.assign(f, {
    t: 100, state: 'free', stopFor: 0, freeAt: 90, hush: 0, queue: [], stars: [], money: 10, done: 5, good: 0, shift: 0, empty: 0, signFor: 0, asking: null, hail: [], known: [['στο Σύνταγμα', 'Syntagma', 0, 0]], stuck: () => false,
    ways: { plan: () => null }, detour: { update: none }, tape: new Tape(), save: none, guide: none, converse(dt) { (this.hush -= dt), this.answers.update(dt); }, say(...l) { said.push(l[0]), (this.hush = 1); },
    g: {
      car, people, nav, touch: false, map: { ride: none }, clock: { hour: 12 }, weather: { rain: 0 }, cabin: { drawMeter: none }, sound: { meter: none, cash: none, door: none, hushNow: none, preload: none, left: 0 },
      hud: { prompt: none, toast: (m) => toasts.push(m), receipt: none, job: (dest, lost, free, extra) => dest && jobs.push(extra), stats: none, choices: none, runs: none, subtitle: none, promise: none, thirst: none },
      record: { note: (n) => notes.push(n), board: none, end: (R, how) => ends.push(how) },
    },
  });
  f.talk = Object.assign(Object.create(Talk.prototype), { f, g: f.g, can: {}, tales: [], state: 'idle', mic: { open: none }, leave: none, stop: none, update: none, weigh: () => null, streets: async () => {} });
  Object.defineProperties(f.talk, { on: { value: false }, busy: { value: false } });
  f.answers = new Answers(f), f.refusal = new Refusal(f);
  f.workshop = { board() {}, update() {}, waits() {}, arrive() {}, end() {} };
  f.treat = f.smell = f.admire = { update() {} };
  const go = (secs, v = 0) => {
    for (let i = 0; i < secs * 10 && f.state === 'ride'; i++) (car.v = v), (f.t += 0.1), (f.stopFor = v < 0.6 ? f.stopFor + 0.1 : 0), f.riding(0.1, v);
  };
  return { f, said, notes, ends, toasts, jobs, go };
}
/** The same ride on another page. */
function again(was) {
  const kept = JSON.parse(JSON.stringify(Last.prototype.ride(was.f.ride))), p = page();
  p.f.board(...revive(kept, p.f.g.nav));
  return p;
}
/** On the way to Syntagma. */
function ride() {
  const p = page(), look = Object.fromEntries(['top', 'legs', 'hair', 'skin'].map((k) => [k, new THREE.Color(1, 1, 1)])), dest = { x: 0, z: 0, px: 0, pz: 0, radius: 34, el: 'στο Σύνταγμα', en: 'Syntagma', ask: ['Στο Σύνταγμα, παρακαλώ.', 'To Syntagma, please.'] };
  p.f.board({ look, voice: 'anna', woman: true, tourist: false }, { dest });
  return p;
}

test('what they promised to a driver who refused stays on the note, with the arrow and after the page was loaded again', () => {
  const p = ride();
  p.f.ride.extra = 5;
  p.f.arrow();
  assert.deepEqual(p.jobs, [undefined, 5]);
  const more = again(p);
  assert.deepEqual([more.f.ride.extra, more.jobs], [5, [5]]);
});
test('while they wait for the answer it stays there too', () => {
  const p = ride();
  p.f.refusal.begin(), (p.f.refusal.offer = 3);
  p.f.arrow();
  assert.deepEqual(p.jobs, [undefined, 3]);
});
test('a passenger who has had enough still gets out when the page was loaded again, and pays nothing', () => {
  const p = ride();
  p.go(1, 10), p.f.quit(ENOUGH[0], 'had enough', UNPAID, STOP);
  assert.equal(p.f.state, 'ride', 'the cab still moves');
  const more = again(p);
  more.go(1);
  assert.deepEqual([more.f.state, more.f.ride, more.ends, more.f.money, more.said, more.toasts], ['leaving', null, ['left'], 10, [ENOUGH[0][0]], [UNPAID]]);
  assert.equal(more.notes.at(-1), 'had enough');
});
test('anybody else rides on', () => {
  const more = again(ride());
  more.go(3, 10), more.go(3);
  assert.deepEqual([more.f.state, more.ends], ['ride', []]);
});
