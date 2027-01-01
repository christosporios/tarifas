// Whoever gets lost on the very first ride sees the arrow without asking for it. After that the city has to be known.
import assert from 'node:assert/strict';
import { test } from 'node:test';

globalThis.location = new URL('http://localhost/?q=light');
globalThis.matchMedia = () => ({ matches: false, addEventListener() {} });
globalThis.localStorage = { getItem: () => null, setItem() {} };
const { Fares } = await import('./fares.js');

/** A cab that has just taken another street than the one it was told to. */
function lost(first, more = {}) {
  const notes = [], none = () => {}, turn = { at: 80, exit: [7] }, w = { turns: [turn], dist: 900, back: false, kept: false, from: { e: { i: 1 } }, legs: [] };
  const f = Object.assign(Object.create(Fares.prototype), {
    state: 'ride', good: 0, queue: [], way: () => w, guideTo: none, follow: none, talk: {}, refusal: {},
    g: { car: { v: 5 }, record: { note: (n, m) => notes.push([n, m]) }, hud: { job: none, toast: none } },
    ride: { first, t: 5, best: 600, left: 900, lead: 2, missed: 0, said: new Set(), dist: 800, dest: { radius: 30 }, next: { exit: [3], left: 700 }, ...more },
  });
  return { f, R: f.ride, notes, asked: () => notes.filter((n) => n[0] === 'arrow').map((n) => !!n[1].given) };
}

test('a wrong turn on the first ride brings the arrow, once, and on later rides nothing', () => {
  const a = lost(true), b = lost(false);
  for (const { f, R } of [a, a, b]) f.guide(R, 500, 5);
  assert.deepEqual([a.R.arrow, a.asked(), b.R.arrow, b.asked()], [true, [true], undefined, []]);
});
test('so does going the wrong way for a while', () => {
  const { f, R, asked } = lost(true, { moan: -1, left: 900, best: 600, off: 0 });
  f.early(R, 1);
  assert.equal(R.arrow, undefined);
  f.early(R, 2);
  assert.deepEqual([R.arrow, asked()], [true, [true]]);
});
test('whoever asks for it is told apart', () => {
  const { f, R, asked } = lost(false);
  f.arrow();
  assert.deepEqual([R.arrow, R.given, asked()], [true, false, [false]]);
});
test('there is no end to it: whoever had asked five times before 1 January 2027 may ask again, ride after ride', (t) => {
  const { getItem } = localStorage;
  t.after(() => (localStorage.getItem = getItem));
  localStorage.getItem = (k) => (k === 'tarifas-helps' ? '{"n":5}' : null);
  for (let i = 0; i < 12; i++) {
    const { f, R } = lost(false);
    f.arrow(), assert.equal(R.arrow, true);
  }
});

test('«we are getting close» counts by road, not as the crow flies', () => {
  const says = (dist, back, d = 300) => {
    const { f, R } = lost(false, { t: 20, lead: 0, dist: 900, p: {} }), said = [];
    Object.assign(f, { way: () => ({ turns: [], dist, back, legs: [] }), tell: (l) => said.push(l[0][0]) });
    f.guide(R, d, 5);
    return said;
  };
  assert.deepEqual([says(640), says(400, true), says(400)], [[], [], ['Πλησιάζουμε. Λίγο ακόμα.']]);
});
