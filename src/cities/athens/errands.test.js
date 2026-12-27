// The shops that passengers name by their corner: each hangs its sign on a measured house, stands at that corner, and is the only one of its kind there.
import assert from 'node:assert/strict';
import { test } from 'node:test';

Object.assign(globalThis, { location: new URL('http://localhost/?q=light'), matchMedia: () => ({ matches: false }), localStorage: { getItem: () => null, setItem() {} } });
globalThis.Path2D ??= class { constructor() { return new Proxy({}, { get: () => () => {} }); } };
const { ERRANDS, SHOPS, titled } = await import('./errands.js'), { CORNERS } = await import('./portraits/index.js'), { MOVED } = await import('./portraits/moved.js'), { errands, meets } = await import('../../../tools/errands.mjs'), { whole } = await import('../../../tools/whole.mjs'), { Nav } = await import('../../game/nav.js'), { Way } = await import('../../game/way.js');
const { graph, places } = whole(), nav = new Nav().read(graph, places), all = Object.values(ERRANDS).flat(), found = errands(nav);
const plain = (s) => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/ς/g, 'σ');

/** What stands on the signs for each of them. A chain has its name there. */
const SIGN = {
  φαρμακείο: /φαρμακει|pharmac/, φούρνος: /φουρνοσ|αρτοπ|αρτοζ|bakery/, ζαχαροπλαστείο: /ζαχαροπλαστειο|patisserie/, καφεκοπτείο: /καφεκοπτ/, κρεοπωλείο: /κρεοπ|κρεατα/, ψητοπωλείο: /ψητοπωλει/, κάβα: /καβα( |$)/, 'σούπερ μάρκετ': /super ?market/,
  βιβλιοπωλείο: /βιβλιοπ|books/, βιβλιοχαρτοπωλείο: /βιβλιοχαρτοπ/, φωτοτυπάδικο: /φωτοτυπι/, φωτογραφείο: /φωτογραφειο|kodak/, ανθοπωλείο: /ανθοπ|(^|[ /])ανθη|flowers/, κοσμηματοπωλείο: /κοσμημα/, 'μαγαζί με τα παιχνίδια': /παιχνιδια/, 'pet shop': /pet ?shop|pet \/ panic|pets ville/,
  οπτικά: /οπτικα|οπτικοσ οικοσ|ptical/, κομμωτήριο: /κομμωτηρι/, κουρείο: /κουρειο|barber/, καθαριστήριο: /καθαριστηρι/, σιδηρικά: /σιδηρικα/, χρωματοπωλείο: /χρωματα/, κλειδαράς: /κλειδαρ|κλειδια/, ταχυδρομείο: /ταχυδρομ/,
}, sign = (shop) => SIGN[shop] ?? new RegExp(`(^|[ /])${plain(shop)}`);

/** Every sign of the measured houses: [words, x, z, house]. */
const signs = [];
for (const [, load] of Object.values(CORNERS)) for (const [piece, of] of Object.entries((await load()).PORTRAITS || {})) for (const [seed, p] of Object.entries(of)) {
  const [mx, mz] = MOVED[piece]?.[seed] || [0, 0], ring = p.ring.map(([x, z]) => [x + p.at[0] + mx, z + p.at[1] + mz]);
  const between = (A, B) => { const len = Math.hypot(A[0] - B[0], A[1] - B[1]), r = [(A[0] - B[0]) / len, (A[1] - B[1]) / len]; return { len, at: (u, o) => [B[0] + r[0] * u - r[1] * o, B[1] + r[1] * u + r[0] * o] }; }; // as in src/world/portrait.js
  const words = ([w, h, draw]) => {
    const out = [], none = { addColorStop() {} }, own = { fillText: (t) => out.push(t), measureText: (t) => ({ width: String(t).length * 10 }), createLinearGradient: () => none, createRadialGradient: () => none, canvas: { width: w, height: h } };
    try { draw(new Proxy(own, { get: (o, k) => (k in o ? o[k] : () => {}), set: () => true }), w, h); } catch {} // a picture that needs more than words
    return plain(out.join(' / '));
  };
  for (const [front, from, to, , , , picture] of p.boards || []) {
    const f = p.frames[front], wall = between(ring[f.wall], ring[(f.wall + 1) % ring.length]), { len, at } = f.from ? between(wall.at(...f.to), wall.at(...f.from)) : wall;
    if (Array.isArray(p.pictures?.[picture])) signs.push([words(p.pictures[picture]), ...at((from + (to ?? len)) / 2, 0), `${piece}/${seed}`]);
  }
}

test('there are about ninety, of many kinds, and each voice has as many', () => {
  assert.ok(all.length >= 85 && all.length <= 100 && new Set(all.map(([shop]) => shop)).size > 20);
  assert.equal(new Set(all.map(titled)).size, all.length);
  assert.deepEqual(Object.keys(ERRANDS).sort(), ['anna', 'chrysa', 'miltiadis', 'stavros']);
  const each = Object.values(ERRANDS).map((l) => l.length);
  assert.ok(Math.max(...each) - Math.min(...each) < 2);
  for (const [shop] of all) assert.match(SHOPS[shop][0], /^στ(ο|ον|η|ην|α) /);
});
test('each has its sign on a measured house, and nobody else there has such a one', () => {
  for (const e of all) {
    const [shop, , , x, z] = e, like = signs.filter(([text]) => sign(shop).test(text)).map(([, a, b, house]) => [Math.hypot(a - x, b - z), house]).sort((a, b) => a[0] - b[0]);
    assert.ok(like[0]?.[0] < 3, `${titled(e)}: the nearest sign is ${like[0]?.[0]} m away`);
    assert.deepEqual(like.filter(([d, house]) => d < 45 && house !== like[0][1]), [], titled(e));
  }
});
test('each is at the corner of the two streets that they say', () => {
  for (const e of all) {
    const [, at, , x, z] = e, met = new Map();
    for (const { e: s } of nav.hash.query(x - 35, z - 35, x + 35, z + 35)) for (const n of [s.a, s.b]) for (const [k, one] of at.split(' και ').entries()) if (meets(one, nav.names[s.name]?.[0])) met.set(n, (met.get(n) || 0) | (1 << k));
    assert.ok([...met].some(([n, both]) => both === 3 && Math.hypot(nav.nodes[n].x - x, nav.nodes[n].z - z) < 25), titled(e));
  }
});
test('a cab gets to all of them', () => {
  assert.deepEqual(all.map(titled).filter((name) => !found.some((e) => e.row[0] === name)), []);
  const way = new Way(nav, nav.places.famous.map((f) => [f[0], f[1], f[2] / 10, f[3] / 10]));
  for (const { row: [name, en, x, z, i, px, pz] } of found) {
    const e = nav.edges[i], hit = nav.nearest(x / 10, z / 10, 25, (q) => q === e);
    assert.ok(e.main && way.plan({ x: 73, z: 40, h: -1.5, v: 0 }, { x: x / 10, z: z / 10, px: px / 10, pz: pz / 10, e, s: hit.s, en })?.dist > 200, name);
  }
});
