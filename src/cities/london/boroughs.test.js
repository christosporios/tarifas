// The boroughs, the roads like motorways and the Greek quarter.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';

process.env.CITY_ID = 'london'; // before anything asks which city it is
globalThis.location = new URL('http://localhost/?q=light');
globalThis.matchMedia = () => ({ matches: false, addEventListener() {} });
const { nameplate, styleOf, council } = await import('./nameplate.js'), { named } = await import('./greek.js'), { painted } = await import('./painted.js'), { MOTORWAYS, swift } = await import('./swift.js');
const { COLUMNS, ark, apollo, bridge, columns } = await import('./hammersmith.js'), { trellick } = await import('./trellick.js'), { Nav } = await import('../../game/nav.js');
const { liftAt, onStreet } = await import('../../game/decks.js'), { CHUNK, X0, Z0 } = await import('../../../tools/geo.mjs'), { ground } = await import('../../../tools/whole.mjs'), { under } = await import('../../../tools/under.mjs');
const read = (f) => JSON.parse(readFileSync(new URL(`../../../public/london/map/${f}.json`, import.meta.url))), nav = new Nav().read(read('graph'), read('places'));

test('a borough writes its street names in its own way', () => {
  assert.notEqual(styleOf('Lewisham').paper, styleOf('Camden').paper);
  assert.equal(council('Camden'), 'London Borough of Camden'), assert.equal(council('Greenwich'), 'Royal Borough of Greenwich'), assert.equal(council('City of London'), 'City of London');
  const said = [], g = new Proxy({ measureText: (s) => ({ width: s.length * 15 }), fillText: (s, x, y, most) => said.push([s, x, most]) }, { get: (o, k) => o[k] ?? (() => {}), set: () => true });
  nameplate(g, 320, 64, 'Moscow Road', 2104, -245);
  assert.ok(said.some(([s]) => s === 'MOSCOW ROAD') && said.some(([s]) => s === 'W2') && said.some(([s]) => /WESTMINSTER/.test(s)), JSON.stringify(said));
});

test('shops are Greek round Moscow Road and nowhere else, and of the same trade', () => {
  const many = (x, z) => Array.from({ length: 200 }, (_, i) => named('BAKERY', x + (i % 20) - 10, z + Math.floor(i / 20))).filter((n) => n !== 'BAKERY').length;
  assert.ok(many(2104, -245) > 100 && many(2104, -245) < 180, `${many(2104, -245)}`);
  assert.equal(many(-1700, 500), 0);
  assert.equal(named('', 2104, -245), '');
});

test('the houses of Portobello Road have colours, and those of Piccadilly none', () => {
  const n = (x, z) => Array.from({ length: 100 }, (_, i) => painted(x, z, i)).filter((c) => c !== undefined).length;
  assert.ok(n(2947, -272) > 50), assert.equal(n(-1700, 500), 0);
});

test('nobody cycles on a motorway, and everywhere else they do', () => {
  assert.ok(MOTORWAYS.test('Westway') && !MOTORWAYS.test('Moscow Road'));
  const on = nav.edges.filter((e) => e?.cum && swift(nav.names[e.name]?.[0] || '', e)), km = on.reduce((s, e) => s + e.len, 0) / 1000;
  assert.ok(km > 15 && km < 80, `${km} km`);
});

test('the columns of the Hammersmith flyover stand beside the lanes below', () => {
  const low = nav.edges.filter((e) => e?.cum && e.cls < 6 && !(e.up && Math.max(...e.up) > 3.2));
  for (const [x, z] of COLUMNS) for (const e of low) {
    const [a] = nav.at(e, e.len / 2, 1), b = nav.at(e, e.len / 2, 1)[1];
    if (Math.hypot(a - x, b - z) > e.len / 2 + 20) continue;
    for (let s = 0; s <= e.len; s += 1) { const [u, v] = nav.at(e, s, 1); assert.ok(Math.hypot(u - x, v - z) > e.hw + 1, `${x}, ${z}`); }
  }
});

test('what is built in Hammersmith and beside the Westway is made of numbers, and not of too many', () => {
  const all = [bridge(3), ark(4), apollo(4), columns(() => 4), trellick(5)];
  for (const g of all) assert.ok(!g.attributes.position.array.some(Number.isNaN));
  assert.ok(all.reduce((s, g) => s + (g.index ?? g.attributes.position).count / 3, 0) < 18000);
});

test('no road is pulled up to another one that is over it or beside it', () => {
  const MAP = new URL('../../../public/london/map/c/', import.meta.url), H = ground(), up = nav.edges.filter((e) => e?.cum && e.up && e.cls < 6), steep = [];
  for (const f of readdirSync(MAP)) {
    const b = readFileSync(new URL(f, MAP)), l = b.readUInt32LE(0), { deckP, deckI } = JSON.parse(b.subarray(4, 4 + l)).s, [i, j] = f.split('.')[0].split('_').map(Number);
    if (!deckI) continue;
    const of = ([, at, n], T) => new T(b.buffer.slice(b.byteOffset + 4 + l + at, b.byteOffset + 4 + l + at + n * 2)), P = of(deckP, Int16Array), I = of(deckI, Uint16Array);
    for (let t = 0; t < I.length; t += 3) {
      const at = [0, 1, 2].map((k) => I[t + k] * 4), y = at.map((k) => P[k + 2] / 50), lo = Math.min(...y), hi = Math.max(...y);
      if (P[at[0] + 3] > 1 || hi - lo < 2.6) continue; // a wall and not a road, or nothing that stands in the way of one's eyes
      const [x, z] = [X0 + i * CHUNK, Z0 + j * CHUNK].map((o, k) => o + at.reduce((sum, q) => sum + P[q + k], 0) / 150);
      if (up.some((e) => { const [d, s] = onStreet(e, x, z), road = H(x, z) + liftAt(e, s); return d < e.hw - 0.4 && lo < road + 1.5 && lo > road - 1.2 && hi > road + 0.9; })) steep.push(`${Math.round(x)}, ${Math.round(z)}: ${(hi - lo).toFixed(1)} m`);
    }
  }
  assert.deepEqual(steep, []);
});

test('whoever rides on a motorway has an engine', async () => {
  const { Flow, MOTO, pedals } = await import('../../game/flow.js'), flow = new Flow(nav), p = { long: 9, want: 1 };
  const share = (e) => { let all = 0, some = 0; for (let k = 0; k < 6000; k++) { const c = { look: Math.floor(Math.random() * 1000), ...flow.kind(e, 1, 13, p) }; if (c.kind === MOTO) all++, pedals(c) && some++; } assert.ok(all > 600); return some / all; };
  const of = (fast) => nav.edges.find((e) => e?.cum && e.cls < 3 && e.len > 60 && swift(nav.names[e.name]?.[0] || '', e) === fast);
  assert.equal(share(of(true)), 0), assert.ok(share(of(false)) > 0.5);
});

test('the roof of a house under a bridge stays under it', () => {
  const house = (x, z, height) => ({ height, rings: [[[x - 6, z - 6], [x + 6, z - 6], [x + 6, z + 6], [x - 6, z + 6]]] }), H = () => 2;
  const road = { edges: [{ cum: [0, 100], up: [0, 5, 5, 0], len: 100, hw: 3, cls: 0 }], at: (e, s) => [s, 0, 1, 0] }, all = [house(50, 0, 9), house(50, 0, 3), house(50, 30, 9)];
  assert.equal(under(road, H, all), 1), assert.deepEqual(all.map((b) => b.height), [3.7, 3, 9]);
});
