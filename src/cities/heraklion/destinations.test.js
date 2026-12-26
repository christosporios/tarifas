// Heraklion's destinations: the places everybody knows are really on its map, and a driver hears more than the same one or two.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

process.env.CITY_ID = 'heraklion'; // every test file is a process of its own
globalThis.location = new URL('http://localhost/?q=light');
globalThis.matchMedia = () => ({ matches: false, addEventListener() {} });
const kept = new Map();
globalThis.localStorage = { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => void kept.set(k, String(v)) };

const read = (f) => JSON.parse(readFileSync(new URL(`../../../public/heraklion/map/${f}.json`, import.meta.url), 'utf8'));
const graph = read('graph'), places = read('places'), stops = read('stops');
const { PLACES } = await import('./doors.js');
const { asks, asksDoor, asksEn, asksPlace, goes, town, unrecorded } = await import('../../game/doors.js');
const { Nav } = await import('../../game/nav.js');
const { cut } = await import('../../../tools/pieces.mjs');
const { Pieces, ROUND } = await import('../../game/pieces.js');
const { Fares } = await import('../../game/fares.js');
const { Way, called } = await import('../../game/way.js');
const { SPAWNS } = await import('./roads.js');
const talk = (await import('./talk.js')).default;
const GREEK = /\p{Script=Greek}/u, ATH_EL = /Αθήνα|Αθηναί|Περιστέρι|Πάρνηθα|Σύνταγμα|Ομόνοια|Πλάκα|Ακρόπολη|Υμηττ/;
const ATH_EN = /\b(?:Athens|Athenian|Peristeri|Parnitha|Syntagma|Omonia|Plaka|Acropolis|Hymettus|Hymettos)\b/;

const files = cut(graph, places, stops);
const pieces = new Pieces(new Nav(), async (k) => JSON.parse(JSON.stringify(files.get(k))), async (f) => (f === 'places' ? places : null));
await pieces.begin({ x: 255, z: -363, ...ROUND });
await pieces.rest();
const nav = pieces.nav, known = nav.places.famous.map((f) => [f[0], f[1], f[2] / 10, f[3] / 10]), ways = new Way(nav, known);
const cab = (x, z) => {
  const h = nav.nearest(x, z, 300, (e) => e.main && e.cls < 4) || nav.nearest(x, z, 300, (e) => e.main), [cx, cz, dx, dz] = nav.at(h.e, h.s, 1);
  return { x: cx, z: cz, h: Math.atan2(dz, dx), v: 0 };
};
const fare = (good, car) => Object.assign(Object.create(Fares.prototype), {
  g: { nav, car, pieces, clock: { hour: 12 }, sound: { recorded: () => false, learn() {}, preload() {} } },
  ways, p: { voice: 'stavros', tourist: false }, good, done: good, t: 100, lately: [], bound: null, tourist: false,
});
const rides = async (good, x, z, n) => {
  const car = cab(x, z), f = fare(good, car), out = [];
  for (let k = 0; k < n; k++) {
    f.bound = null;
    await f.expect({ voice: 'stavros', tourist: false });
    const to = f.bound?.to;
    assert.ok(to, `no destination from ${x}, ${z} after ${k} rides`);
    out.push({ to, dist: ways.plan(car, to)?.dist ?? Infinity });
    f.asked(to);
  }
  return out;
};
const tally = (list, of = (r) => r.to.en) => {
  const counts = new Map();
  for (const r of list) counts.set(of(r), (counts.get(of(r)) || 0) + 1);
  return { distinct: counts.size, most: Math.max(...counts.values()) };
};

test('every place of Heraklion that everybody knows stands on a named street of the map', () => {
  const fromMap = places.famous.filter((f) => !unrecorded(f[1])).length;
  assert.ok(PLACES.length >= 45, `${PLACES.length} places`);
  assert.equal(nav.places.famous.length, fromMap + PLACES.length);
  assert.equal(new Set(nav.places.famous.map((f) => f[1])).size, nav.places.famous.length, 'two places share a name');
  for (const [to, en] of PLACES) {
    assert.match(to, /^στ(ο|η|ον|ην|α|ις|ους|ου) /, to);
    assert.match(en, /^[ -~]+$/, en);
    assert.ok(nav.places.famous.some((f) => f[1] === en), en);
  }
});

test('a page with no recorded voices still has the map\'s addresses and landmarks', async () => {
  assert.deepEqual(files.get('first').index.doors, {});
  assert.equal(nav.places.addresses.length, places.addresses.length);
  assert.equal((await pieces.doors('stavros')).length, places.addresses.length);
});

test('a beginner is not sent far from any place where a shift starts', async () => {
  for (const [name, x, z] of SPAWNS) {
    const car = cab(x, z), f = fare(0, car);
    f.bound = null;
    await f.expect({ voice: 'stavros', tourist: false });
    const to = f.bound?.to, dist = to && (ways.plan(car, to)?.dist ?? Infinity);
    assert.ok(dist > 300 && dist < 2200, `${name}: ${Math.round(dist)} m`);
  }
});

test('nobody hears the same one or two places all evening, even where few are near', async () => {
  const atStart = await rides(0, 255, -363, 40), karteros = await rides(0, 2400, 50, 40), knossos = await rides(0, 2500, 4500, 40);
  for (const [label, list, least, most] of [['start', atStart, 15, 10], ['Karteros', karteros, 6, 14], ['Knossos', knossos, 6, 15]]) {
    const { distinct, most: top } = tally(list);
    assert.ok(distinct >= least && top <= most, `${label}: ${distinct} different, one asked ${top} times`);
  }
});

test('higher ranks hear landmarks and numbers, and never get left without a destination', async () => {
  for (const [good, x, z, least] of [[4, 255, -363, 15], [4, 2500, 4500, 10], [12, 60, 60, 15], [12, -3500, 0, 15]]) {
    const list = await rides(good, x, z, 40), { distinct } = tally(list);
    assert.ok(distinct >= least, `${good} from ${x}, ${z}: ${distinct} different`);
    assert.ok(list.some((r) => r.to.radius === 60 || r.to.radius === 34), `${good} from ${x}, ${z}: only famous places`);
  }
});

/** A line that will be said in Greek, with the place in it and nothing of Athens. */
function aloud(text, where) {
  assert.ok(typeof text === 'string' && text.trim().length > 0, `${where}: empty`);
  assert.match(text, GREEK, `${where}: not Greek: ${text}`);
  assert.doesNotMatch(text, ATH_EL, `${where}: Athens in Heraklion: ${text}`);
}

test('every famous place of Heraklion is asked for by its Greek name, and with nothing of Athens in it', () => {
  assert.equal(talk.draft, true);
  assert.ok(nav.places.famous.length >= 120, `${nav.places.famous.length} famous places`);
  const knossos = nav.places.famous.find((f) => f[1] === 'Knossos');
  assert.ok(knossos, 'Knossos is a destination');
  assert.equal(asks(knossos[0])[0], 'Καλησπέρα! Στην Κνωσό, παρακαλώ.');
  for (const [to, en] of PLACES) { // the places of doors.js are part of the amended famous list
    const dest = nav.places.famous.find((f) => f[1] === en);
    assert.ok(dest && dest[0] === to, `PLACES ${to} (${en}) is not a destination`);
    aloud(asks(to)[0], `PLACES ${to}`);
  }
  for (const [to, en] of nav.places.famous) {
    for (const form of asks(to)) {
      aloud(form, `famous ${to}`);
      assert.ok(form.includes(to.slice(1)), `${to}: ${form} does not name the place`);
    }
    const english = asksEn(en);
    assert.ok(!GREEK.test(english) && english.includes(en), `${to}: English ask is «${english}»`);
    assert.doesNotMatch(english, ATH_EN, `${to}: Athens in English ask: ${english}`);
  }
});

test('landmarks and street addresses are asked for in Greek too, never by their English name or a bare greeting', () => {
  let landmarks = 0, doors = 0;
  for (const l of nav.places.landmarks.filter(goes)) {
    const [name, , kind, si] = l;
    if (kind === 'station') continue;
    const text = asksPlace(name, called(nav.names[si])[0]);
    aloud(text, `landmark ${name}`);
    assert.ok(text.includes(name), `landmark ${name}: ${text}`);
    landmarks++;
  }
  for (const a of nav.places.addresses) {
    const st = nav.names[a[0]];
    if (!st) continue;
    const [, at] = town(nav.towns?.[a[8]], a[2] / 10, a[3] / 10) || [];
    const text = asksDoor(st[0], a[1], at);
    aloud(text, `address ${st[0]} ${a[1]}`);
    assert.ok(text.includes(`${st[0]} ${a[1]}`), `address ${st[0]} ${a[1]}: ${text}`);
    doors++;
  }
  assert.ok(landmarks >= 20, `${landmarks} landmarks`);
  assert.ok(doors >= 500, `${doors} addresses`);
});

test('a destination handed to a passenger is always the Greek phrase that will be said, whatever kind it is', async () => {
  const kinds = new Set();
  for (const [good, n] of [[0, 60], [12, 60]]) {
    const f = fare(good, cab(255, -363));
    for (let k = 0; k < n; k++) {
      f.bound = null;
      await f.expect({ voice: 'stavros', tourist: false });
      const to = f.bound?.to;
      assert.ok(to, `no destination after ${k} rides at rank ${good}`);
      const dest = f.asked(to), text = dest.ask[0];
      aloud(text, `destination ${to.el}`);
      assert.ok(text.toLowerCase().includes(to.el.toLowerCase()), `${to.el}: «${text}» does not name it`);
      if (!GREEK.test(dest.ask[1])) assert.doesNotMatch(dest.ask[1], ATH_EN, `${to.el}: ${dest.ask[1]}`); // a tourist's English names no place of Athens
      kinds.add(to.radius === 34 ? 'address' : to.radius === 60 ? 'landmark' : 'famous'); // 34 m: a door, 60 m: a landmark, 80 m: a famous place
    }
  }
  assert.deepEqual([...kinds].sort(), ['address', 'famous', 'landmark']);
});
