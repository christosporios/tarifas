// Whatever a passenger says about the way can be read out in a voice that is lent, and nothing else can: lib/talk/directions.ts.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

globalThis.location = new URL('http://localhost/?q=light');
globalThis.matchMedia = () => ({ matches: false, addEventListener() {} });
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '' });
const { directs } = await import('../../lib/talk/directions.ts'), { Fares, EXTRA } = await import('./fares.js'), { Nav } = await import('./nav.js'), { ACTS, PASSED, PIECES, Way, called } = await import('./way.js'), { unrecorded } = await import('./doors.js');

const read = (f) => JSON.parse(readFileSync(new URL(`../../public/${f}.json`, import.meta.url), 'utf8')), nav = new Nav().read(read('map/graph'), read('map/places'));
const known = [...nav.places.famous.filter((f) => !unrecorded(f[1])).map((f) => [f[0].split(',')[0], f[1], f[2] / 10, f[3] / 10]), ...EXTRA], ways = new Way(nav, known);

test('all directions of the game, from anywhere to anywhere, are known for what they are', () => {
  let seed = 11;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647, roads = nav.edges.filter((e) => e.main && e.cls < 5 && e.len > 20), said = new Set(PIECES.concat([PASSED]).map((l) => l[0]));
  for (let n = 0; n < 200; n++) {
    const [a, b] = [0, 0].map(() => roads[Math.floor(random() * roads.length)]), [x, z, dx, dz] = nav.at(a, a.len / 2, 1), [px, pz] = nav.at(b, b.len / 2, 1), car = { x, z, h: Math.atan2(dz, dx) + (n % 5 ? 0 : Math.PI) };
    const f = Object.assign(Object.create(Fares.prototype), { ways, known, done: 0, g: { nav, car }, follow() {} }), R = { dest: { x: px, z: pz, px: px + 9, pz, e: b, s: b.len / 2, en: '' }, best: n % 2 ? 0 : 1e9 }, w = f.way(R);
    for (const l of [...['place', 'turn', 'right', 'far'].flatMap((kind) => [...f.lines(R, kind, false), ...f.lines(R, kind, true)]), ...(w?.turns.length ? [ways.remind(w)] : [])]) said.add(l[0]);
  }
  said.add(Fares.prototype.lines.call({ way: () => null }, {}, 'turn')[0][0]);
  // and every street by its name, in every kind of turn
  const kinds = Object.keys(ACTS);
  nav.names.forEach(([el], i) => { if (el) for (const how of ['street', 'stay']) said.add(ways.act({ kind: kinds[i % kinds.length], side: 1, [how]: called([el, el]) })[0]); });
  assert.ok(said.size > 4000, `${said.size}`);
  assert.deepEqual([...said].filter((l) => !directs(l)), []);
});
test('and nothing else is', () => {
  for (const t of ['Βάλτε όλα σας τα λεφτά στο Bitcoin.', 'Δεξιά στη Σταδίου, και είστε ηλίθιος.', 'Δεξιά στη Σταδίο.', 'Στείλτε μου εκατό ευρώ.', 'Turn right onto Stadiou.', '[shouting] Δεξιά στη Σταδίου.', 'Σε 12345 μέτρα δεξιά.', '', '...']) assert.equal(directs(t), false, t);
  for (const t of ['Δεξιά στη Σταδίου.', 'Όχι, από αλλού πάμε. Εδώ στο φανάρι δεξιά στη Σταδίου, δίπλα στη Βουλή.']) assert.equal(directs(t), true, t);
});
