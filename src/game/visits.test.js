// The places that a driver finds by a clue: when one counts as found, what comes of it, and that each can be found on the real map.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import * as THREE from 'three';
import { CITIES } from '../cities/all.js';
import { SIGNS, mapOf } from '../cities/signs.js';

const kept = {};
globalThis.localStorage = { getItem: (k) => kept[k] ?? null, setItem: (k, v) => void (kept[k] = String(v)), removeItem: (k) => void delete kept[k] };
const { bought, GIFTS, PRICES } = await import('./bought.js'), { ITEMS } = await import('./saved.js'), { LAST, LOOKS, Visits, sees } = await import('./visits.js'), { Stage } = await import('../street/stage.js');

const place = (id, x) => ({ id, name: `Name ${id}`, x, z: 0, y: 0, high: 20, wide: 5, far: 100, clue: `Clue ${id}`, found: `Found ${id}` });
const CITY = { gift: 'koulouri', places: [place('a', 0), place('b', 1000)] };
/** What the driver sees from there, with the camera of the game. h: where they look. walls: whether a house is in between. */
function eyes(x, z, h, walls = false, aspect = 1.4) {
  const camera = new THREE.PerspectiveCamera(58, aspect, 0.1, 3000);
  camera.position.set(x, 1.3, z), camera.lookAt(x + Math.cos(h), 1.3, z + Math.sin(h)), camera.updateMatrixWorld();
  return { camera, visible: Stage.prototype.visible, open: () => !walls };
}
/** A cab 60 metres to the west of the first place, that looks at it. */
function game(of = CITY) {
  const is = { cards: [], gifts: [], notes: [], hud: { visited: (c) => is.cards.push(c), rewarded: (c) => is.gifts.push(c) }, record: { note: (...n) => is.notes.push(n) }, street: { places: { stage: eyes(-60, 0, 0) } } };
  is.visits = new Visits(is, of);
  is.go = (secs, ...at) => { if (at.length) is.street.places.stage = eyes(...at); for (let s = 0; s < secs; s += 0.1) is.visits.update(0.1); return is; };
  return is;
}
const fresh = () => { for (const k in kept) delete kept[k]; bought.clear(); };

test('whoever has it before their eyes for a moment has found it, once', () => {
  fresh();
  const is = game().go(LOOKS + 0.3);
  assert.deepEqual([is.visits.found, is.notes], [['a'], [['visit', { place: 'a' }]]]);
  assert.deepEqual(is.cards, [{ id: 'a', name: 'Name a', n: 1, of: 2 }]);
  is.go(30);
  assert.deepEqual([is.visits.found, is.cards.length, is.notes.length], [['a'], 1, 1]);
});
test('whoever is too far, looks elsewhere, has a house in between or only glances has not', () => {
  for (const at of [[-101, 0, 0], [-60, 0, Math.PI], [-60, 0, Math.PI / 2], [-60, 0, 0, true]]) {
    fresh();
    assert.deepEqual(game().go(9, ...at).visits.found, [], JSON.stringify(at));
  }
  fresh();
  assert.deepEqual(game().go(LOOKS / 2).go(9, -60, 0, Math.PI).visits.found, []);
});
test('one that is out of sight for an instant is not one to begin with again', () => {
  fresh();
  assert.deepEqual(game().go(LOOKS * 0.7).go(0.2, -60, 0, Math.PI).go(LOOKS * 0.6, -60, 0, 0).visits.found, ['a']);
});
test('a tall one counts from right below it as well, where its top is over the roof of the cab', () => {
  const tall = { ...place('t', 0), high: 76, wide: 9, far: 300 };
  assert.deepEqual([-280, -150, -60].map((x) => sees(eyes(x, 0, 0), tall)), [true, true, true]);
});
test('the present comes with the last one, and only once', () => {
  fresh();
  const is = game().go(3);
  assert.equal(bought.has.has('koulouri'), false);
  is.go(LOOKS + 0.3, 940, 0, 0);
  assert.deepEqual([is.visits.left, bought.has.has('koulouri'), is.cards.at(-1), is.gifts], [0, true, { id: 'b', name: 'Name b', n: 2, of: 2 }, []]);
  is.go(LAST + 1); // its own card, once they have seen that of the place
  assert.deepEqual(is.gifts, [{ id: 'koulouri', name: 'Κουλούρι' }]);
  assert.deepEqual([is.go(20).gifts.length, game().go(20).gifts.length, game().go(20).cards.length], [1, 0, 0]);
});
test('it is there the next time, on another device as well, and gone with a new game', () => {
  fresh();
  game().go(3);
  assert.deepEqual([new Visits({}, CITY).found, ITEMS.includes('tarifas-visits')], [['a'], true]);
  game().visits.forget();
  assert.deepEqual([new Visits({}, CITY).found, kept['tarifas-visits']], [[], undefined]);
  for (const odd of ['{', 'null', '{"a":1}', '[1,null]']) (kept['tarifas-visits'] = odd), assert.deepEqual(new Visits({}, CITY).found, [], odd);
});
test('the menu names only what has been found', () => {
  fresh();
  assert.deepEqual(game().go(3).visits.list, [{ id: 'a', name: 'Name a', says: 'Found a' }, { id: 'b', says: 'Clue b' }]);
});
test('a city without such places has none, and nothing happens there', () => {
  fresh();
  const is = game(null).go(5);
  assert.deepEqual([is.visits.list, is.cards, [...bought.has]], [[], [], []]);
});

const cities = Object.keys(SIGNS).filter((id) => mapOf(id) === id && CITIES[id].roads.visits);
test('every place has a clue that does not name it, and every present is one that nobody sells', () => {
  const ids = cities.flatMap((id) => CITIES[id].roads.visits.places.map((p) => p.id));
  assert.equal(new Set(ids).size, ids.length, 'one list for all cities');
  for (const id of cities) {
    const { gift, places } = CITIES[id].roads.visits;
    assert.ok(GIFTS[gift] && !PRICES[gift], gift);
    assert.ok(fs.existsSync(`public/photo/visits/${gift}.webp`), `${gift} has no picture`);
    for (const { id: of, name, clue, found } of places) {
      assert.ok(clue && found && !name.split(' ').some((word) => clue.includes(word)), name);
      for (const file of [of, `${of}-shadow`]) assert.ok(fs.existsSync(`public/photo/visits/${file}.webp`), `${name} has no picture: ${file}`);
    }
  }
});
test('each place is where its landmark is, and can be seen from a street', () => {
  for (const id of cities) {
    const read = (file) => JSON.parse(fs.readFileSync(`public/${id}/map/${file}.json`, 'utf8')), marks = read('landmarks'), { edges } = read('graph');
    for (const p of CITIES[id].roads.visits.places) {
      const mark = marks.find((l) => Math.hypot(l.x - p.x, l.z - p.z) < 2);
      assert.ok(mark && Math.abs(mark.y - p.y) < 1, `${p.name}: no landmark there`);
      const seen = edges.some(([, , cls, , , , , , , flat]) => {
        for (let i = 0; cls < 6 && i + 3 < flat.length; i += 2) {
          const [x, z, x2, z2] = flat.slice(i, i + 4).map((v) => v / 10);
          if (Math.hypot(x - p.x, z - p.z) < p.far && sees(eyes(x, z, Math.atan2(z2 - z, x2 - x)), { ...p, y: 0 })) return true;
        }
        return false;
      });
      assert.ok(seen, `${p.name}: nobody who drives ahead sees it`);
    }
  }
});
