// The bridges and underpasses that are drawn (tools/decks.mjs) are where the game thinks they are (src/game/decks.js), and nothing stands in the way there.
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { CENTRE, CHUNK, DYTIKA, Hash, makeHeight, SOUTH, X0, Z0 } from '../../tools/geo.mjs';
import { readHeights } from '../../tools/gentle.mjs';
import { graded, raised, viaducts } from '../../tools/viaducts.mjs';
import { Car } from '../cab/drive.js';
import { Decks, liftAt, onStreet } from '../game/decks.js';
import { LIFTS, PIECES, STREETS } from '../cities/athens/lifts.js';
import { Nav } from '../game/nav.js';
import { both } from '../game/sheets.js';
import { over } from './over.js';

const file = (f) => new URL(`../../public/${f}`, import.meta.url), read = (f) => JSON.parse(readFileSync(file(f), 'utf8'));
const sheet = (name) => ({ graph: read(`${name}/graph.json`), places: read(`${name}/places.json`), stops: read(`${name}/stops.json`) }), { graph, places } = both(sheet('map'), sheet('south'), sheet('dytika'));
const nav = new Nav().read(graph, places), [inCentre, inSouth, inWest] = [['map', CENTRE], ['south', SOUTH], ['dytika', DYTIKA]].map(([name, of]) => makeHeight(readHeights(file(`${name}/height.bin`).pathname), of)), Q = 1 / 50;
const H = over(inCentre, inSouth, inWest), pieceOf = (x, z) => `${Math.floor((x - X0) / CHUNK)}_${Math.floor((z - Z0) / CHUNK)}`;

/** Every triangle and every wall of the bridges, in metres. */
const faces = new Hash(6), walls = new Hash(12), rails = new Hash(12), roofs = new Set(), pieces = PIECES.split(' '), centre = existsSync(file('levels/c')), drawn = new Map(centre ? pieces.map((p) => [p, `levels/c/${p}.bin`]) : []);
for (const e of nav.edges) if (e.up) for (let s = 0; s < e.len; s += 5) {
  const [x, z] = nav.at(e, s);
  for (const o of [-e.hw, e.hw]) for (const p of [-e.hw, e.hw]) { const name = pieceOf(x + o, z + p); const from = ['dytika', 'south', 'levels', 'map'].find((f) => existsSync(file(`${f}/c/${name}.bin`))); if (from) drawn.set(name, `${from}/c/${name}.bin`); }
}
for (const [name, from] of drawn) {
  const buf = readFileSync(file(from)), ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength), n = new DataView(ab).getUint32(0, true), { s } = JSON.parse(new TextDecoder().decode(new Uint8Array(ab, 4, n)));
  const T = { i2: Int16Array, u2: Uint16Array, u4: Uint32Array }, get = (k) => (s[k] ? new T[s[k][0]](ab, 4 + n + s[k][1], s[k][2]) : []), P = get('deckP'), I = get('deckI'), R = get('rails'), D = get('dark');
  const [ox, oz] = name.split('_').map((v, k) => [X0, Z0][k] + v * CHUNK), corner = (v) => [ox + P[v * 4] * Q, P[v * 4 + 2] * Q, oz + P[v * 4 + 1] * Q];
  for (let k = 0; k < I.length; k += 3) {
    const t = [corner(I[k]), corner(I[k + 1]), corner(I[k + 2])], xs = t.map((p) => p[0]), zs = t.map((p) => p[2]);
    faces.insert(Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs), { t, road: P[I[k] * 4 + 3] < 2 });
  }
  for (let k = 0; k < R.length; k += 6) {
    const [x0, z0, x1, z1, lo, hi] = [...R.slice(k, k + 6)].map((v) => v * Q), w = [ox + x0, oz + z0, ox + x1, oz + z1, lo, hi];
    for (const [all, one] of [[walls, w], [rails, [...w.slice(0, 4), w[5], w[4]]]]) all.insert(Math.min(w[0], w[2]), Math.min(w[1], w[3]), Math.max(w[0], w[2]), Math.max(w[1], w[3]), one); // the other one as in city.js
  }
  for (let k = 0; k < D.length; k += 3) roofs.add(`${ox + D[k]} ${oz + D[k + 1]}`);
}
/** The city as a cab knows it, without its houses, trees and cars. */
const city = { H, around: () => [{ rails }], roofed: (x, z) => roofs.has(`${Math.floor(x)} ${Math.floor(z)}`) };
/** The heights at which something flat is drawn there. */
function layers(x, z) {
  const out = [];
  for (const { t: [a, b, c], road } of faces.query(x, z, x, z)) {
    const D = (b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0]);
    if (Math.abs(D) < 1e-4) continue; // upright
    const u = ((x - a[0]) * (c[2] - a[2]) - (z - a[2]) * (c[0] - a[0])) / D, v = ((b[0] - a[0]) * (z - a[2]) - (b[2] - a[2]) * (x - a[0])) / D;
    if (u >= -0.001 && v >= -0.001 && u + v <= 1.001) out.push({ y: a[1] + (b[1] - a[1]) * u + (c[1] - a[1]) * v, road });
  }
  return out;
}
const driven = nav.edges.filter((e) => e.main && e.cls < 6), at = ({ x, z }, y) => `${Math.round(x)},${Math.round(z)} at ${y.toFixed(1)} m`;
/** Along the lanes of every street that goes over a bridge or comes close to one: each(x, z, how high it is there, how high the road is, direction). */
function drive(list, each) {
  for (const e of list) for (const [lanes, dir] of [[e.fwd, 1], [e.bwd, -1]]) for (const off of lanes || []) for (let s = 2; s < e.len - 2; s += 2) {
    const [x, z, dx, dz] = nav.at(e, s, dir), along = dir > 0 ? s : e.len - s, px = x - dz * off, pz = z + dx * off, up = liftAt(e, along);
    if (up && !drawn.has(pieceOf(px, pz))) continue; // the last metres of a street that leaves the map
    each(px, pz, up, H(px, pz) + nav.decks.at(px, pz, up), dx, dz, e);
  }
}

test('the heights and the pieces of the centre belong to the map of today: node tools/levels.mjs', { skip: !centre && 'public/levels is not here' }, () => {
  assert.equal(read('map/graph.json').edges.length, STREETS);
  assert.ok(LIFTS.length > 200 && nav.decks);
  assert.deepEqual(readdirSync(file('levels/c')).sort(), pieces.map((p) => p + '.bin').sort());
});
test('Syggrou stays on the ground where Kallirrois goes under it, both ways, as on photographs', () => {
  const beside = (name, x, z, R) => nav.edges.filter((e) => e.cls < 6 && nav.names[e.name]?.[0] === name && onStreet(e, x, z)[0] < R).map((e) => liftAt(e, onStreet(e, x, z)[1])), under = beside('Καλλιρόης', -1078, 1575, 20).filter((up) => up < -4);
  assert.ok(beside('Ανδρέα Συγγρού', -1078, 1575, 60).every((up) => !up));
  assert.equal(under.length, 2, `${under}`);
});
test('Ηετιώνεια Ακτή comes down from its bridge evenly, both ways, before the big bend and the tunnel: node tools/viaducts.mjs', () => {
  for (const ids of [[61706, 61788, 61798], [61766, 61811, 61707, 61708]]) {
    const ys = ids.flatMap((i) => { const e = nav.edges[i]; return Array.from({ length: Math.floor(e.len) }, (_, s) => { const [x, z] = nav.at(e, s); return H(x, z) + liftAt(e, s); }); });
    for (let k = 10; k < ys.length; k++) assert.ok(Math.abs(ys[k] - ys[k - 10]) < 0.7, `${(ys[k] - ys[k - 10]).toFixed(1)} m in ten, ${k} m along ${ids}`); // it was 1.2
  }
});
test('no lane on the ground leads down a ramp beside it, or up one: see `besides` in tools/cities', () => {
  const decks = new Decks(nav), off = [];
  for (const e of nav.edges) if (e?.up) decks.add(e);
  for (const e of nav.edges) if (e?.main && e.cls < 6 && !e.up) for (const [dir, lanes] of [[1, e.fwd], [-1, e.bwd]]) for (const o of lanes) {
    const cab = { deck: 0 };
    for (let s = 0; s < e.len; s += 0.7) {
      const [x, z, dx, dz] = nav.at(e, s, dir);
      (cab.x = x - dz * o), (cab.z = z + dx * o), decks.follow(cab);
      if (Math.abs(cab.deck) > 0.8) { off.push(e.i); break; }
    }
  }
  assert.deepEqual(off.filter((i) => ![22688, 61784, 62035].includes(i)), []); // these begin where a ramp does, and it is up to 1.8 m
});
test('the lanes of Χαμοστέρνας stay beside the ramp under Πειραιώς and not above it: node tools/dividers.mjs', () => {
  const e = nav.nearest(-3033.8, 778.4, 6, (o) => o.main && o.one && !o.up).e;
  assert.ok(e.fwd.length === 3 && e.hw + e.fwd[0] > 3.5, `${e.fwd} in street ${e.i}`);
});
test('Ηετιώνεια Ακτή runs above the port of Piraeus from one end of its bridge to the other: node tools/viaducts.mjs', () => {
  const all = graded(nav, H, raised(nav, viaducts(nav)));
  for (const [e, up] of all) up.forEach((v, k) => assert.ok(Math.abs(liftAt(e, (k / (up.length - 1)) * e.len) - v) < 0.03, `${at({ x: nav.at(e, 0)[0], z: nav.at(e, 0)[1] }, v)}, ${k * 5} m along it`));
  const [east, west] = [...all.keys()].filter((e) => e.len > 600).map((e) => { let m = 0; for (let s = 0; s < e.len; s += 5) if (liftAt(e, s) > 5) m += 5; return m; });
  assert.ok(east > 500 && west > 500, `${east} and ${west} m are up`);
});

test('every road that is up in the air or down in a cutting is drawn at that height', () => {
  const wrong = [];
  let n = 0;
  drive(driven.filter((e) => e.up), (x, z, up, y, dx, dz, e) => {
    if (Math.abs(up) < 0.3) return;
    n++;
    if (!layers(x, z).some((l) => l.road && Math.abs(l.y - y) < 0.3)) wrong.push(`${e.i} ${at({ x, z }, up)}: ${layers(x, z).filter((l) => l.road).map((l) => (l.y - y).toFixed(2))}`);
  });
  assert.ok(n > 8000, `${n}`);
  assert.ok(wrong.length < 15, `two ramps that lie too close to each other share the asphalt between them, but that is rare: ${wrong.length} of ${n}, ${wrong.join('; ')}`);
});
test('nothing hangs lower than a van is high over any road', () => {
  const low = [];
  let n = 0;
  drive(driven.filter((e) => faces.query(...e.pts.reduce(([a, b, c, d], [x, z]) => [Math.min(a, x), Math.min(b, z), Math.max(c, x), Math.max(d, z)], [1e9, 1e9, -1e9, -1e9])).size), (x, z, up, y, dx, dz, e) => {
    n++;
    const over = layers(x, z).filter((l) => l.y > y + 0.35 && l.y < y + 2.3);
    if (over.length) low.push(`${e.i} ${at({ x, z }, up)}: ${over.map((l) => (l.y - y).toFixed(2))}`);
  });
  assert.ok(n > 40000, `${n}`);
  assert.ok(low.length < n / 1000, `where there is no room for a longer ramp a car may touch what is above it, but that is rare: ${low.length} of ${n}, ${low.slice(0, 9).join('; ')}`);
});
test('no wall stands across a lane', () => {
  // half a metre of a corner that reaches into the edge of one is no wall
  const shut = new Map();
  drive(driven, (x, z, up, y, dx, dz, e) => {
    for (const [ax, az, bx, bz, lo, hi] of walls.query(x - 2, z - 2, x + 2, z + 2)) {
      if (y + 1.6 < lo || y + 0.1 > hi) continue;
      // does the way from here to 2 m on cross it, with half a car to either side?
      const cross = (px, pz) => { const X = dx * 2 * (bz - az) - dz * 2 * (bx - ax); if (Math.abs(X) < 1e-6) return false; const t = ((ax - px) * (bz - az) - (az - pz) * (bx - ax)) / X, u = ((ax - px) * dz * 2 - (az - pz) * dx * 2) / X; return t >= 0 && t <= 1 && u >= 0 && u <= 1; };
      if (![-0.8, 0, 0.8].some((o) => cross(x - dz * o, z + dx * o))) continue;
      const street = `${e.i} ${nav.names[e.name]?.[0]}`;
      shut.set(street, [...(shut.get(street) || []), at({ x, z }, up)]);
      break;
    }
  });
  assert.deepEqual([...shut].filter(([, v]) => v.length > 1).map(([k, v]) => `${k}: ${v.length} times, ${v[0]}`), []);
});
test('whoever drives beside a ramp does not get over its edge, to go on in the air above the underpass', () => {
  const near = (x, z) => nav.decks.near(x, z) || [];
  let tried = 0;
  for (const e of driven) for (let s = 5; s < e.len - 5; s += 40) {
    const [x, z, dx, dz] = nav.at(e, s), ramp = Math.abs(liftAt(e, s)) < 0.3 && near(x, z).map((o) => [o, ...onStreet(o, x, z)]).find(([o, d, t]) => o !== e && d > o.hw && d < 12 && Math.abs(liftAt(o, t)) > 1.6);
    if (!ramp) continue;
    const [mx, mz] = nav.at(ramp[0], ramp[2]), side = Math.sign((mx - x) * -dz + (mz - z) * dx);
    for (const turn of [0.12, 0.5]) {
      const car = new Car(city, nav);
      car.place(x, z, Math.atan2(dz, dx)), car.settle(0.01);
      if (Math.abs(car.deck) > 0.5) continue;
      Object.assign(car, { h: car.h + turn * side, v: 8 }), tried++;
      for (let t = 0, lost = 0; t < 3; t += 0.04) {
        car.update(0.04, { gas: 0.5, brake: 0, steer: 0 }, 0, []);
        const by = near(car.x, car.z).map((o) => [o, ...onStreet(o, car.x, car.z)]).filter(([o, d]) => d < o.hw).map(([o, , t]) => liftAt(o, t) - car.deck);
        const fine = !by.length || by.some((v) => Math.abs(v) <= 1.6 || v > 3) || city.roofed(car.x, car.z) || nav.nearest(car.x, car.z, 12, (o) => !o.up && o.cls < 6 && onStreet(o, car.x, car.z)[0] < o.hw);
        lost = fine ? 0 : lost + 0.04;
        assert.ok(lost < 0.3, `${by.map((v) => v.toFixed(1))} m from the road, beside ${e.i}, ${at(car, car.deck)}`);
      }
    }
  }
  assert.ok(tried > 500, `${tried}`);
});

test('a street that crosses an underpass does not sag into it: it would be taken for a ramp, and the tunnel would have no roof there', () => {
  const sags = new Set();
  for (const e of nav.edges) if (e.up && e.cls < 6) for (let s = 0; s <= e.len; s += 2) {
    const u = liftAt(e, s), [x, z] = nav.at(e, s);
    if (u > -0.06 || u < -2.4) continue;
    for (const { e: f } of nav.hash.query(x - 1, z - 1, x + 1, z + 1)) if (f !== e && f.up) { const [d, t] = onStreet(f, x, z); if (d < f.hw && liftAt(f, t) < u - 2.5) sags.add(`${nav.names[e.name]?.[0]} ${e.i} at ${Math.round(x)},${Math.round(z)}: \`meets\` in tools/cities`); }
  }
  assert.deepEqual([...sags], []);
});
