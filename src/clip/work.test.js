// A film whose page closes and opens again, with a stand-in for the game and one for the camera.
import assert from 'node:assert/strict';
import { test } from 'node:test';

globalThis.location = new URL('http://localhost/?q=phone&touch');
globalThis.matchMedia = () => ({ matches: true, addEventListener() {} });
globalThis.document = { body: { classList: { add() {} } }, createElement: () => ({ getContext: () => null }) };
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const { workOn } = await import('./work.js');

const nap = (ms = 5) => new Promise((ok) => setTimeout(ok, ms));
/** Draws a picture every few milliseconds, as film.js does it. */
const camera = (n, drawn) => async (set, film, clip, { show, done, rest, signal }) => {
  await nap();
  signal.throwIfAborted();
  show('canvas');
  for (let i = 0; i < n; i++) {
    if (rest.on) await rest.over(), signal.throwIfAborted();
    assert.equal(set.held, true, 'two would drive one cab');
    drawn.push(i);
    done((i + 1) / n);
    await nap();
  }
  return { packets: drawn };
};
function game() {
  const clip = { lines: [], road: [{ t: 0 }, { t: 9 }] };
  return { clip, set: { held: false, sizes: [], fares: { slip: { clip } }, hold(on) { this.held = on; } } };
}
const page = () => ({ canvas: null, share: 0, show(c) { this.canvas = c; }, done(s) { this.share = s; } });
const until = async (is) => { for (let k = 0; !is(); k++) assert.ok(k < 400, 'it never came'), await nap(); };

test('the page closes and opens again: the game goes on in between, and the film from where it was', async () => {
  const { set, clip } = game(), drawn = [], notes = [], make = camera(12, drawn), work = workOn(set, clip, (...n) => notes.push(n), make), first = work.open(page());
  await until(() => drawn.length > 3);
  work.close();
  await until(() => !set.held);
  const so = drawn.length, again = page();
  await nap(80);
  assert.equal(drawn.length, so);
  assert.equal(workOn(set, clip, null, make), work);
  const second = work.open(again);
  assert.deepEqual([set.held, again.canvas, again.share], [true, 'canvas', so / 12]);
  assert.equal(await second, await first);
  assert.deepEqual([drawn, work.rests, notes], [[...Array(12).keys()], 1, []]);
  work.close();
  assert.equal(set.held, false);
  assert.equal(workOn(set, clip, null, make).open(page()), work.made, 'it is ready at once');
  work.close();
  set.fares.slip = null;
});
test('closed before there is a picture: the next one begins once the first has put everything back', async () => {
  const { set, clip } = game(), drawn = [], notes = [], make = camera(3, drawn), one = workOn(set, clip, (...n) => notes.push(n), make), first = one.open(page());
  one.close();
  const two = workOn(set, clip, null, make), second = two.open(page());
  assert.notEqual(one, two);
  await assert.rejects(first, { name: 'AbortError' });
  await second;
  assert.deepEqual([drawn, set.held, notes[0][1].left], [[0, 1, 2], true, 0]);
  two.close();
  set.fares.slip = null;
});
test('they drive on: the film that rests is let go, and the game keeps its cab', async () => {
  const { set, clip } = game(), drawn = [], notes = [], work = workOn(set, clip, (...n) => notes.push(n), camera(9, drawn)), made = work.open(page());
  await until(() => drawn.length > 2);
  work.close('gas');
  set.fares.slip = null;
  await assert.rejects(made, { name: 'AbortError' });
  assert.deepEqual([set.held, notes.length, notes[0][1].rests, notes[0][1].by], [false, 1, 1, 'gas']);
  assert.ok(notes[0][1].first <= notes[0][1].seen && notes[0][1].seen <= notes[0][1].ms);
  assert.ok(notes[0][1].left > 0 && drawn.length < 9);
});
