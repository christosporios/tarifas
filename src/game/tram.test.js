import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { Flow } from './flow.js';
import { Nav, lightState } from './nav.js';
import { EVERY, LONG, PARTS, Trams, trams } from './tram.js';

const data = JSON.parse(readFileSync(new URL('../../public/map/graph.json', import.meta.url), 'utf8')), skip = !data.tram && 'the map is from before tools/tram.mjs: npm run map';
const nav = new Nav().read(data, null), T = trams();
const now = 1.75e9; // seconds, as the clock of the city has them
/** Do two bodies stand in the same place? A hand's breadth does not count. */
function touch(a, b, less = 0.1) {
  const dx = b.x - a.x, dz = b.z - a.z, La = a.len / 2 - less, Lb = b.len / 2 - less, wa = a.hw - less, wb = b.hw - less;
  if (dx * dx + dz * dz > (La + Lb + 2) ** 2) return false;
  const ca = Math.cos(a.h), sa = Math.sin(a.h), cb = Math.cos(b.h), sb = Math.sin(b.h), c = Math.abs(ca * cb + sa * sb), s = Math.abs(ca * sb - sa * cb);
  return Math.abs(dx * ca + dz * sa) < La + Lb * c + wb * s && Math.abs(dz * ca - dx * sa) < wa + Lb * s + wb * c && Math.abs(dx * cb + dz * sb) < Lb + La * c + wa * s && Math.abs(dz * cb - dx * sb) < wb + La * s + wa * c;
}

test('the same time gives the same trams, on every page', { skip }, () => {
  const other = new Trams(data.tram);
  for (let t = now; t < now + 2000; t += 97.3) assert.deepEqual(T.at(t), other.at(t));
  assert.deepEqual(T.at(now).map((o) => o.s), T.at(now + EVERY).map((o) => o.s)); // and one follows the other
});
test('they drive at a sensible speed, without a jump, and slowly through the bends', { skip }, () => {
  const was = new Map();
  let fast = 0;
  for (let t = now; t < now + T.trip; t += 0.25) for (const o of T.at(t)) {
    const p = was.get(o.id);
    if (p && p.line === o.line) assert.ok(o.s - p.s >= -1e-6 && o.s - p.s < 12 * 0.25, `${o.s - p.s} m in a quarter of a second`), assert.ok(Math.abs(o.v - p.v) < 0.5, `from ${p.v} to ${o.v} m/s`);
    else if (p) { // it turned round: the same place on the ground, the other way about
      const [a, b] = [T.parts(p), T.parts(o).reverse()];
      a.forEach(([x, z], i) => assert.ok(Math.hypot(b[i][0] - x, b[i][1] - z) < 1, 'it jumped at the end of the line'));
    }
    if (o.v > 6) assert.ok(T.lines[o.line].rail.bend(o.s) > 25, `${o.v} m/s in a bend`);
    fast = Math.max(fast, o.v), was.set(o.id, o);
  }
  assert.ok(fast > 9);
});
test('each of them waits at every stop, beside the platform', { skip }, () => {
  const seen = new Map();
  for (let t = now; t < now + EVERY; t += 0.5) for (const o of T.at(t)) if (o.stop) {
    seen.set(o.line + o.stop.name, (seen.get(o.line + o.stop.name) || 0) + 0.5);
    assert.ok(o.since >= 0 && o.left >= 0 && Math.abs(o.s - LONG / 2 - o.stop.s) < 2);
  }
  for (const [l, line] of T.lines.entries()) for (const s of line.stops) assert.ok(seen.get(l + s.name) >= 15, `${line.to}: ${s.name} ${seen.get(l + s.name)}`);
});
test('no two are ever in the same place', { skip }, () => {
  for (let t = now; t < now + EVERY; t += 1) {
    const all = T.at(t).map((o) => T.parts(o));
    all.forEach((a, i) => all.slice(i + 1).forEach((b) => a.forEach(([x, z, h], m) => b.forEach(([u, w, g], n) => {
      const d = Math.hypot(u - x, w - z);
      if (d > 8) return;
      const side = Math.abs(-(u - x) * Math.sin(h) + (w - z) * Math.cos(h)), along = Math.abs((u - x) * Math.cos(h) + (w - z) * Math.sin(h));
      assert.ok(side > 2.4 || along > (PARTS[m] + PARTS[n]) / 2 || Math.abs(Math.sin(h - g)) > 0.5, `${side} m apart at ${x}, ${z}`);
    }))));
  }
});
test('while one crosses, the cars have red, and most of the time they do not', { skip }, () => {
  for (const [cl, list] of T.gates) {
    let red = 0;
    for (let t = 0; t < EVERY; t++) red += T.closed(cl, t) === 2;
    assert.ok(red > 5 && red < EVERY * 0.35, `${cl} is red for ${red} s of ${EVERY}`);
    if (list.length) assert.ok([0, 1, 2].every((ph) => Array.from({ length: EVERY }, (_, t) => t).every((t) => T.closed(cl, t) < 2 || lightState(cl, ph, t) === 2)));
  }
  // wherever its front is over a street, the light of that street is red
  let checked = 0;
  for (const [i, l, s0, s1, e0, e1] of data.tram.over) for (const dir of [1, -1]) {
    const e = nav.edges[i], stop = e.stop?.[dir], here = dir > 0 ? e0 / 10 : e.len - e1 / 10;
    if (!stop || stop.s > here || stop.s < here - 45) continue;
    checked++;
    for (let t = 0; t < EVERY; t++) for (const o of T.at(t)) if (o.line === l && o.s > s0 / 10 + 0.5 && o.s < s1 / 10 + LONG - 0.5) assert.equal(lightState(stop.cl, stop.ph, t), 2, `street ${i} at ${t}`);
  }
  assert.ok(checked > 20, `${checked}`);
});
test('cars wait for it at a crossing', { skip }, () => {
  const [i, l, s0, s1] = data.tram.over.find(([i, , , , from]) => nav.edges[i].stop?.[1]?.s > 25 && nav.edges[i].stop[1].s < from / 10), e = nav.edges[i], f = new Flow(nav, 0), [x, z] = T.lines[l].rail.at((s0 + s1) / 20);
  let waited = 0, passed = 0;
  for (let run = 0; run < 60; run++) {
    f.clear(), (f.time = run * 4);
    const L = f.lane(e, 1, 0), c = f.make(L, 5, { think: 0 });
    f.plan(c), f.add(c);
    for (let k = 0, was = 0; k < 500 && f.cars.length && c.route[c.i] === L; k++) {
      f.time += 0.1;
      f.step(0.1, [{ x, z, h: 0, has: 0 }], 0);
      waited += c.v < 0.2;
      for (const o of T.at(f.time)) for (const [px, pz] of T.parts(o)) assert.ok(Math.hypot(px - c.x, pz - c.z) > 3, `a car in the tram at ${c.x}, ${c.z}`);
      const front = c.s + c.len / 2 - L.sig.s;
      if (front > 0.2 && was <= 0.2) passed++, assert.notEqual(f.state(L), 2, 'went over the line on red');
      was = front;
    }
  }
  assert.ok(passed > 40 && waited > 10, `${passed} passed, waited ${waited / 10} s`);
});
test('there is a light before every spot where it crosses a street, whichever way one comes', { skip }, () => {
  // when it is over that spot, in whole seconds
  const over = new Map(data.tram.over.map((o) => [o, []]));
  for (let t = 0; t < EVERY; t++) for (const o of T.at(t)) for (const [k, list] of over) if (o.line === k[1] && o.s > k[2] / 10 + 0.5 && o.s < k[3] / 10 + LONG - 0.5) list.push(t);
  let ways = 0;
  for (const [[i, , , , e0, e1], when] of over) {
    const e = nav.edges[i];
    if (!e.main || e.cls > 4) continue;
    for (const dir of e.one ? [1] : [1, -1]) {
      // back from the tracks, street by street, until there is a light everywhere
      const todo = [[e, dir, dir > 0 ? e0 / 10 : e.len - e1 / 10, 0]], done = new Set();
      while (todo.length) {
        const [f, d, end, gone] = todo.sort((a, b) => b[3] - a[3]).pop(), stop = f.stop?.[d];
        if (stop && stop.s <= end + 0.01) {
          ways++;
          for (const t of when) assert.equal(lightState(stop.cl, stop.ph, t), 2, `${nav.names[f.name][0]} #${f.i}, ${(gone + end - stop.s).toFixed(0)} m before the tracks in #${i}, is open at ${t}`);
          continue;
        }
        assert.ok(gone + end < 110, `no light for ${(gone + end).toFixed(0)} m before the tracks in ${nav.names[e.name][0]} #${i}, from ${nav.names[f.name][0]} #${f.i}`);
        const n = d > 0 ? f.a : f.b, [, , dx, dz] = nav.at(f, 0.1, d);
        for (const g of nav.nodes[n].all) for (const b of g.one ? [1] : [1, -1]) {
          if (g === f || !g.main || g.cls > 4 || (b > 0 ? g.b : g.a) !== n || done.has(g.i * b)) continue;
          const [, , x, z] = nav.at(g, g.len - 0.1, b);
          if (x * dx + z * dz > -0.8) done.add(g.i * b), todo.push([g, b, g.len, gone + end]);
        }
      }
    }
  }
  assert.ok(ways > 60, `${ways}`);
});
test('a queue behind the tracks: nobody waits on them', { skip }, () => {
  const f = new Flow(nav, 0);
  let tried = 0;
  for (const [i] of data.tram.over) for (const dir of [1, -1]) {
    const e = nav.edges[i], { n, lo } = f.lanes(e, dir);
    if (!e.main || e.cls > 4 || n <= lo) continue;
    const lanes = Array.from({ length: n - lo }, (_, k) => f.lane(e, dir, lo + k)), L = lanes[0], from = L.tracks?.[0].from;
    if (!lanes.every((l) => l.tracks?.length === 1 && l.tracks[0].from > 10 && l.len - l.tracks[0].to > 4)) continue;
    tried++, f.clear(), (f.time = now);
    // in every lane somebody stands so close behind them that no car fits in between
    const cabs = lanes.map((l) => { const [x, z, tx, tz] = l.at(l.tracks[0].to + 3.5, [0, 0, 0, 0]); return { x, z, h: Math.atan2(tz, tx), v: 0 }; });
    const c = f.make(L, 3, { think: 0 });
    f.plan(c), f.add(c), (f.cabs = cabs);
    for (let k = 0; k < 500; k++) (f.time += 0.1), f.step(0.1, cabs, 0), assert.ok(c.route[c.i].e === e && c.s + c.len / 2 < c.route[c.i].tracks[0].from, `it is on the tracks in ${nav.names[e.name][0]}`);
    assert.ok(c.s + c.len / 2 > from - 8, 'it does not come up to them');
    // and as soon as there is room it goes, unless a tram is due
    f.cabs = [];
    for (let k = 0; k < 900 && c.route[c.i].e === e && c.s - c.len / 2 < c.route[c.i].tracks[0].to; k++) (f.time += 0.1), f.step(0.1, cabs, 0);
    assert.ok(c.route[c.i].e !== e || c.s - c.len / 2 >= c.route[c.i].tracks[0].to, `it still waits in ${nav.names[e.name][0]}`);
  }
  assert.ok(tried > 2, `${tried}`);
});
/** Those of the timetable, and nobody in the streets but these. each(t, k) after every step. */
function run(T, t, secs, who, each) {
  const flow = { cabs: [], cars: [], around: () => flow.cars };
  for (let k = 0; k < secs * 10; k++) Object.assign(flow, { cabs: [], cars: [], ...who(k / 10) }), T.drive((t += 0.1), flow), each?.(t, k / 10);
  return t;
}
const apart = (T, a, b) => Math.min(...T.parts(a).flatMap(([x, z]) => T.parts(b).map(([u, w]) => Math.hypot(u - x, w - z))));
test('with nobody in the way they keep to the timetable', { skip }, () => {
  const T = new Trams(data.tram);
  run(T, now, 600, () => ({}), () => assert.equal(T.late.size, 0));
  assert.equal(T.tell(now + 600), undefined);
});
test('it brakes for whoever stands on the tracks, waits, and is on time again later', { skip }, () => {
  for (const [line, far] of [[0, 300], [1, 700], [1, 120]]) {
    const T = new Trams(data.tram), a = T.at(now).find((o) => o.line === line && o.v > 3 && o.s + far < T.lines[line].rail.len - 200), { rail } = T.lines[line], [x, z, tx, tz] = rail.at(a.s + far), was = new Map();
    const car = { x, z, h: Math.atan2(tz, tx) + 1.2, v: 0, len: 4.6, hw: 0.9 }, me = (t) => T.at(t).find((o) => o.id === a.id);
    let stood = 0;
    const watch = (t) => {
      const all = T.at(t);
      for (const o of all) {
        const w = was.get(o.id);
        if (w && w.line === o.line) assert.ok(Math.abs(o.v - w.v) < 0.36 && o.s - w.s > -1e-6 && o.s - w.s < 1.4, `from ${w.v} to ${o.v} m/s and ${o.s - w.s} m on in a tenth of a second`);
        was.set(o.id, o);
      }
      for (const b of all) for (const c of all) if (b.id < c.id && Math.round(t * 10) % 5 === 0) assert.ok(apart(T, b, c) > 2.4, 'two of them met');
    };
    let t = run(T, now, 400, () => ({ cars: [car] }), (t) => { const o = me(t); assert.ok(o.s < a.s + far - 1.5 && o.line === line, 'it ran into the car'), (stood += o.v === 0 && !o.stop), watch(t); });
    assert.ok(stood > 1000 && a.s + far - me(t).s < 9 && T.lateness(a.id, t) > 100, `${stood / 10} s, ${a.s + far - me(t).s} m before it`);
    t = run(T, t, 2400, () => ({}), watch);
    assert.ok(T.late.size === 0 && T.lateness(a.id, t) === 0, 'it is still late');
  }
});
test('a cab that does not move is pushed off the tracks, slowly', { skip }, () => {
  const T = new Trams(data.tram), a = T.at(now).find((o) => o.line === 1 && o.v > 3 && o.s < 3500), { rail } = T.lines[1], [x, z, tx, tz] = rail.at(a.s + 200), cab = { x, z, h: Math.atan2(tz, tx), v: 0 };
  let stood = 0, pushed = 0, fast = 0;
  run(T, now, 150, () => ({ cabs: [cab] }), (t) => {
    const o = T.at(t).find((o) => o.id === a.id), gap = a.s + 200 - 2.3 - o.s;
    if (gap > 0.3) stood += o.v === 0 && !o.stop, assert.ok(gap > 1.2 || o.v <= 1.3);
    else if (gap > -5) pushed++, (fast = Math.max(fast, o.v));
  });
  assert.ok(stood > 150 && pushed && fast < 1.5, `waits ${stood / 10} s, then ${fast} m/s`);
});
test('the city says which ones are late, and a page puts them in the same place', { skip }, () => {
  const T = new Trams(data.tram), page = new Trams(data.tram), a = T.at(now).find((o) => o.line === 0 && o.v > 3), [x, z] = T.lines[0].rail.at(a.s + 90), car = { x, z, h: 0, v: 0, len: 4.6, hw: 0.9 };
  let said = 0;
  run(T, now, 300, (k) => ({ cars: k < 60 ? [car] : [] }), (t) => {
    const list = T.tell(t);
    said += !!list;
    page.told(list && JSON.parse(JSON.stringify(list)), t);
    for (const at of [t, t - 0.2]) T.at(at).forEach((o) => { const p = page.at(at).find((q) => q.id === o.id); assert.ok(p && p.line === o.line && Math.abs(p.s - o.s) < 0.05 && Math.abs(p.v - o.v) < 0.05); });
  });
  assert.ok(said > 600);
  // a city that says nothing: by the timetable
  page.told(undefined, now), assert.deepEqual(page.at(now), new Trams(data.tram).at(now));
  // and one that has not been heard for long is not believed any more
  page.told([[a.id, 5, 0, 1]], now), assert.deepEqual(page.at(now + 20), new Trams(data.tram).at(now + 20));
});
test('a car and a tram that wait for each other: the car goes, and then the tram', { skip }, () => {
  let tried = 0;
  for (const [i, l, s0, s1] of data.tram.over) for (const dir of [1, -1]) {
    const f = new Flow(nav, 0), e = nav.edges[i], { n, lo } = f.lanes(e, dir), L = e.main && e.cls < 5 && n > lo && f.lane(e, dir, lo), g = L?.tracks?.[0];
    if (!g || g.from < 5) continue;
    tried++, T.late.clear();
    // it has got as far as the edge of the tracks, and the tram is almost there
    const id = Math.floor(now / EVERY), t0 = id * EVERY + T.lines[l].from + T.lines[l].run.when(Math.max(LONG, s0 / 10 - 25)), c = f.make(L, g.from + 0.4 - 2.3, { think: 0 });
    f.plan(c), f.add(c), (f.time = t0), (T.clock = t0);
    let through = false;
    for (let k = 0; k < 900 && !through; k++) {
      f.time += 0.1, f.step(0.1, [{ x: c.x, z: c.z, h: 0, has: 0, want: 9 }], 0);
      for (const o of T.at(f.time)) for (const [px, pz] of T.parts(o)) assert.ok(Math.hypot(px - c.x, pz - c.z) > 1.9, `run over in ${nav.names[e.name][0]}`);
      through = T.at(f.time).some((o) => o.id === id && o.line === l && o.s > s1 / 10 + 5);
    }
    assert.ok(through, `the tram still waits in ${nav.names[e.name][0]} #${i}`);
  }
  T.late.clear();
  assert.ok(tried > 4, `${tried}`);
});
test('it hits nobody in the busiest hour, but for a scratch', { skip, timeout: 120_000 }, () => {
  const random = Math.random, places = [];
  let seed = 3, hit = 0, touched = 0;
  Math.random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  for (const [, l, s0, s1] of data.tram.over) { const [x, z] = T.lines[l].rail.at((s0 + s1) / 20); if (!places.some((p) => Math.hypot(p[0] - x, p[1] - z) < 160)) places.push([x, z]); }
  for (const [x, z] of places) {
    const f = new Flow(nav, 90), at = nav.nearest(x, z, 200, (e) => e.main && e.cls < 5), me = { x: at.x, z: at.z, h: 0, v: 0, fresh: true }, under = new Set(), scratched = new Set();
    for (let k = 1; k <= 1500; k++) {
      (f.time = now + 60 + k / 10), f.fill([me], 18), f.step(0.1, [me], 0);
      if (k % 2) continue;
      for (const o of T.at(f.time)) for (const [px, pz] of T.parts(o)) if (Math.hypot(px - x, pz - z) < 190) for (const c of f.around(px, pz)) if (Math.hypot(c.x - px, c.z - pz) < 1.8) under.add(c); // the middle of a car within the tram
      if (k % 4 === 0) for (const o of T.at(f.time)) T.parts(o).forEach(([px, pz, h], n) => { if (Math.hypot(px - x, pz - z) < 190) for (const c of f.around(px, pz)) if (touch({ x: px, z: pz, h, len: PARTS[n], hw: 1.24 }, c)) scratched.add(c); });
    }
    (hit += under.size), (touched += scratched.size);
  }
  Math.random = random;
  assert.ok(hit < 2, `${hit} cars were run over at ${places.length} crossings`);
  assert.equal(touched, 0, `it touched ${touched} cars`);
});
