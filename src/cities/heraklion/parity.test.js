// Heraklion's runtime parity data: church bells, daily air, localised shared texts, extra places, weekly markets and night checks.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import city from './city.js';
import { SEA } from './coast.js';
import { EXTRA, PLACES, TOWARDS } from './doors.js';
import ground from './ground.js';
import look from './look.js';
import roads, { SPOTS } from './roads.js';
import { CAUSES, MARCHES, MARKETS, WEEK } from './closed.js';

process.env.CITY_ID = 'heraklion'; // every test file is a process of its own

const read = (f) => JSON.parse(readFileSync(new URL(`../../../public/heraklion/map/${f}.json`, import.meta.url), 'utf8'));
const graph = read('graph'), places = read('places');
const { Nav } = await import('../../game/nav.js');
const nav = new Nav().read(graph, places);
const GREEK = /\p{Script=Greek}/u;
const ATHENS = /Αθήνα|Αθηναί|Πειραιάς|Πειραιά|Περιστέρι|ΠΕΡΙΣΤΕΡΙ|Πάρνηθα|Σύνταγμα|Ομόνοια|Πλάκα|Ακρόπολη|Υμηττ|Acropolis|Piraeus|Peristeri|Parnitha/;
const CHUNK = 250, SHEET = 48 * CHUNK, X0 = -6000, Z0 = -1750;
const inside = (x, z) => x >= X0 && x <= X0 + SHEET && z >= Z0 && z <= Z0 + SHEET;
const wet = (x, z) => SEA.reduce((n, r) => { for (let i = 0; i < r.length - 2; i += 2) if (r[i + 1] > z !== r[i + 3] > z && x < r[i] + ((z - r[i + 1]) * (r[i + 2] - r[i])) / (r[i + 3] - r[i + 1])) n++; return n; }, 0) % 2 === 1;
const source = (f) => readFileSync(new URL(`../../${f}`, import.meta.url), 'utf8');

test('Heraklion gives the scribe the names passengers say, with no place of Athens among them', () => {
  assert.ok(Array.isArray(city.heard) && city.heard.length >= 6 && city.heard.length <= 40, `heard names: ${city.heard?.length}`);
  assert.ok(city.heard.every((n) => typeof n === 'string' && n.trim() === n && GREEK.test(n)), 'heard names are Greek');
  assert.equal(new Set(city.heard).size, city.heard.length, 'a heard name is listed twice');
  for (const n of city.heard) assert.doesNotMatch(n, ATHENS, `Athens in heard name: ${n}`);
});

test('Heraklion has bells in its centre and a daily air for the mountains', () => {
  const named = new Map(places.churches.filter((c) => c[3]).map((c) => [`${c[0]},${c[1]}`, c[3]]));
  assert.ok(look.bells.length >= 7 && look.bells.length <= 9, `${look.bells.length} bells`);
  for (const [x, z] of look.bells) {
    assert.ok(Number.isFinite(x) && Number.isFinite(z) && inside(x, z) && !wet(x, z), `bell at ${x}, ${z}`);
    const church = [...named.entries()].find(([key]) => { const [cx, cz] = key.split(',').map(Number); return Math.hypot(cx - x, cz - z) < 5; });
    assert.ok(church, `no church of places.json at ${x}, ${z}`);
  }
  assert.ok(new Set(look.bells.map((b) => b.join())).size === look.bells.length, 'two bells on one church');
  const central = ['Άγιος Μηνάς', 'Αγίου Τίτου', 'Αγίου Μάρκου', 'Αγίου Πέτρου', 'Αγία Σοφία', 'Μιχαήλ Αρχαγγέλου', 'Άγιος Ελευθέριος', 'Αγία Βαρβάρα', 'Παναγίτσα'];
  const churchAt = ([x, z]) => [...named.entries()].find(([key]) => { const [cx, cz] = key.split(',').map(Number); return Math.hypot(cx - x, cz - z) < 5; })?.[1];
  for (const bell of look.bells) assert.ok(central.some((n) => churchAt(bell)?.includes(n)), `${churchAt(bell)} is not one of the central churches`);
  for (const n of central) assert.ok(look.bells.some((b) => churchAt(b)?.includes(n)), `no bell for ${n}`);
  assert.ok(Array.isArray(look.airs) && look.airs.length >= 3 && look.airs.length <= 8, 'airs');
  assert.ok(look.airs.every((a) => Number.isFinite(a) && a > 0), `airs ${look.airs}`);
});

test('shared Athens shop and market texts are localised, and every default that names Athens has a Heraklion line', () => {
  const signs = source('world/signs.js'), paper = source('street/paper.js'), defaults = (text) => [...text.matchAll(/'([^'\n]*(?:Αθήνα|Πειραιάς|Περιστέρι|ΠΕΡΙΣΤΕΡΙ|Ακρόπολη|Πάρνηθα|Acropolis)[^'\n]*)'/g)].map((m) => m[1]);
  const shopKeys = new Set(defaults(signs)), paperKeys = new Set(defaults(paper));
  assert.ok(shopKeys.size >= 3 && paperKeys.size >= 1, 'shared defaults changed shape');
  for (const key of shopKeys) assert.ok(Object.hasOwn(ground.says, key), `GROUND.says is missing ${key}`);
  for (const key of paperKeys) assert.ok(Object.hasOwn(look.says, key), `LOOK.says is missing ${key}`);
  for (const [label, says] of [['GROUND.says', ground.says], ['LOOK.says', look.says]]) {
    for (const [key, value] of Object.entries(says)) {
      assert.ok(typeof value === 'string' && value.trim().length > 0, `${label} ${key}: empty`);
      assert.doesNotMatch(value, ATHENS, `${label} ${key}: Athens in Heraklion: ${value}`);
      assert.ok(defaults(signs).includes(key) || defaults(paper).includes(key), `${label} ${key}: no such shared default`);
    }
  }
  assert.match(ground.says['Αθήνα · Μύκονος'], GREEK);
  assert.match(look.says['ΠΑΡΙΖΙΑΝΙΚΑ/ΑΠΟ ΠΕΡΙΣΤΕΡΙ'], GREEK);
});

test('EXTRA has unique verified Heraklion places on land near the streets, with the new promoted POIs', () => {
  assert.ok(EXTRA.length >= 40 && EXTRA.length <= 60, `${EXTRA.length} EXTRA places`);
  assert.ok(PLACES.length >= 45, `${PLACES.length} PLACES`);
  assert.ok(TOWARDS.length >= 6, `${TOWARDS.length} TOWARDS`);
  const famousEl = new Set(places.famous.map((f) => f[0])), famousEn = new Set(places.famous.map((f) => f[1]));
  const placesEn = new Set(PLACES.map((p) => p[1]));
  assert.equal(new Set(EXTRA.map((p) => p[0])).size, EXTRA.length, 'two EXTRA places share a Greek name');
  assert.equal(new Set(EXTRA.map((p) => p[1])).size, EXTRA.length, 'two EXTRA places share an English name');
  for (const [to, en, x, z] of EXTRA) {
    assert.match(to, /^στ/, to);
    assert.match(en, /^[ -~]+$/, en);
    assert.ok(!famousEn.has(en) && !placesEn.has(en), `${en} repeats a famous place or PLACES`);
    assert.ok(!famousEl.has(to), `${to} repeats a famous Greek prompt`);
    assert.ok(inside(x, z) && !wet(x, z), `${en} is outside the map or in the sea at ${x}, ${z}`);
    assert.ok(nav.nearest(x, z, 100, (e) => e.cls < 6), `${en} is not within 100 m of a drivable street at ${x}, ${z}`);
    assert.ok(!EXTRA.some(([t2, e2, x2, z2]) => (t2 !== to || e2 !== en) && x === x2 && z === z2), `${en} shares its coordinates with another EXTRA place`);
  }
  const newOnes = ['the Priouli fountain', 'the Lakkos open theatre', 'the Bethlehem cinema', 'the University of Crete Library', 'the 5th General Lyceum', 'the Court of Appeal', 'Affidea Medical Centre', 'the Melina Merkouri Indoor Hall', 'the Fortetsa Sports Centre', 'Vardaxi Park'];
  for (const en of newOnes) assert.ok(EXTRA.some((p) => p[1] === en), `EXTRA is missing ${en}`);
});

test('weekly markets are on real continuous Heraklion streets, on land, and WEEK picks only real markets', () => {
  assert.ok(MARKETS.length >= 4 && MARKETS.length <= 7, `${MARKETS.length} markets`);
  assert.deepEqual(roads.markets, MARKETS);
  assert.deepEqual(roads.week, WEEK);
  assert.deepEqual(roads.marches, MARCHES);
  assert.deepEqual(roads.causes, CAUSES);
  assert.deepEqual(MARCHES, []);
  assert.deepEqual(CAUSES, []);
  assert.ok(WEEK.length >= MARKETS.length && WEEK.every((i) => Number.isInteger(i) && i >= 0 && i < MARKETS.length), `WEEK ${WEEK}`);
  const names = new Set(graph.names.map((n) => n[0]));
  const trace = (name, a, b) => {
    const all = nav.edges.filter((e) => e && nav.names[e.name]?.[0] === name && e.cls < 5);
    assert.ok(all.length, `${name}: no street in graph.json`);
    const near = ([x, z]) => all.flatMap((e) => [e.a, e.b]).reduce((p, q) => (Math.hypot(nav.nodes[q].x - x, nav.nodes[q].z - z) < Math.hypot(nav.nodes[p].x - x, nav.nodes[p].z - z) ? q : p));
    const from = near(a), to = near(b), came = new Map([[from, null]]), queue = [from];
    while (queue.length && !came.has(to)) {
      const n = queue.shift();
      for (const e of all) for (const dir of [1, -1]) {
        const next = dir > 0 ? e.b : e.a;
        if ((dir > 0 ? e.a : e.b) === n && !came.has(next)) came.set(next, { e, dir, n }), queue.push(next);
      }
    }
    const way = [];
    for (let l = came.get(to); l; l = came.get(l.n)) way.unshift({ e: l.e, dir: l.dir });
    assert.ok(way.length, `${name}: no continuous stretch from ${a} to ${b}`);
    return { way, len: way.reduce((s, l) => s + l.e.len, 0), from: [nav.nodes[from].x, nav.nodes[from].z], to: [nav.nodes[to].x, nav.nodes[to].z] };
  };
  const streets = new Set();
  for (const [name, where, ax, az, bx, bz] of MARKETS) {
    assert.ok(names.has(name), `${name}: unknown street name`);
    assert.match(where, GREEK, `${name}: where is not Greek`);
    for (const [x, z] of [[ax, az], [bx, bz]]) assert.ok(Number.isFinite(x) && Number.isFinite(z) && inside(x, z) && !wet(x, z), `${name}: endpoint ${x}, ${z} is off the map or in the sea`);
    const t = trace(name, [ax, az], [bx, bz]);
    assert.ok(Math.hypot(t.from[0] - ax, t.from[1] - az) < 3 && Math.hypot(t.to[0] - bx, t.to[1] - bz) < 3, `${name}: endpoints are not on the street`);
    assert.ok(t.len >= 200, `${name}: only ${Math.round(t.len)} m`);
    assert.ok(new Set(t.way.map((l) => l.e.i)).size === t.way.length, `${name}: the way goes round in a loop`);
    streets.add(name);
  }
  assert.equal(streets.size, MARKETS.length, 'two markets share a street');
  assert.equal(new Set(WEEK).size, MARKETS.length, 'a market never has its turn');
});

test('night police checks are on real main streets, aligned with one-way traffic, on land and at least 350 m apart', () => {
  assert.ok(SPOTS.length >= 8 && SPOTS.length <= 12, `${SPOTS.length} checks`);
  assert.deepEqual(roads.checks, SPOTS);
  const names = new Set(graph.names.map((n) => n[0]));
  const placed = SPOTS.map((_, n) => nav.checks.place(n, n, 0, 1));
  placed.forEach((o, n) => {
    const [name, x, z, deg] = SPOTS[n];
    assert.ok(names.has(name), `${name}: unknown street name`);
    assert.ok(Number.isFinite(x) && Number.isFinite(z) && Number.isInteger(deg) && deg >= -180 && deg <= 180, `${name}: spot ${x}, ${z}, ${deg}`);
    assert.ok(o, `${name}: no main street there at ${x}, ${z}`);
    assert.ok(Math.hypot(o.x - x, o.z - z) < 3, `${name}: checks stop ${Math.hypot(o.x - x, o.z - z).toFixed(1)} m away`);
    assert.ok(o.e.main && nav.names[o.e.name]?.[0] === name, `${name}: not a main street of that name`);
    assert.ok(inside(o.x, o.z) && !wet(o.x, o.z), `${name}: in the sea or off the map`);
    if (o.e.one) {
      const [, , dx, dz] = nav.at(o.e, o.s, 1), h = Math.atan2(dz, dx) * 180 / Math.PI, diff = Math.abs(((deg - h + 540) % 360) - 180);
      assert.ok(diff < 3, `${name}: heading ${deg} is not along the one-way street (${h.toFixed(0)})`);
    } else {
      const [, , dx, dz] = nav.at(o.e, o.s, o.dir), h = Math.atan2(dz, dx) * 180 / Math.PI, diff = Math.abs(((deg - h + 540) % 360) - 180);
      assert.ok(diff < 6, `${name}: heading ${deg} is not along the street (${h.toFixed(0)})`);
    }
  });
  for (let a = 0; a < SPOTS.length; a++) for (let b = a + 1; b < SPOTS.length; b++) {
    const d = Math.hypot(SPOTS[a][1] - SPOTS[b][1], SPOTS[a][2] - SPOTS[b][2]);
    assert.ok(d >= 350, `${SPOTS[a][0]} and ${SPOTS[b][0]} are only ${Math.round(d)} m apart`);
  }
});
