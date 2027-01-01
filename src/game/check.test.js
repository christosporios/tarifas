import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SPAWNS } from '../../server/spawns';
import { streets } from '../../server/traffic';
import { CAB, Checks, FINE, fine, plan, SAY, SPOTS, takes } from './check.js';
import { dayAt, hourAt, momentOf } from './clock.js';
import { BUS, Flow, HALF, LENS, MOTO, USUAL } from './flow.js';

const nav = streets(), TODAY = dayAt(Date.UTC(2027, 0, 1, 23, 40)), flow = new Flow(nav, USUAL);
const all = SPOTS.map((_, n) => nav.checks.place(n, n, 0, 1));

test('every place is in the map, and there is room for a queue, for the police, and for whoever has just been let go', () => {
  all.forEach((o, n) => {
    const [name, x, z] = SPOTS[n];
    assert.ok(o && Math.hypot(o.x - x, o.z - z) < 3, `${name}: not there`);
    const { e, dir, s } = o, { own } = flow.lanes(e, dir), from = nav.nodes[dir > 0 ? e.a : e.b], to = nav.nodes[dir > 0 ? e.b : e.a], end = Math.min(e.stop?.[dir]?.s ?? 1e9, e.len - (to.deg > 2 ? to.hw : 0));
    assert.ok(own < 0 && e.contra === null && e.walk >= 2, `${name}: a lane for buses, or a narrow pavement`);
    assert.ok(s - (from.deg > 2 ? from.hw : 0) > 33 && end - s > 17, `${name}: ${Math.round(s)} m before it and ${Math.round(end - s)} m after it`);
    for (let k = 0; k < flow.lanes(e, dir).n; k++) { const L = flow.lane(e, dir, k); assert.ok(!L.tracks && L.shy === null, `${name}: tracks`); }
    assert.ok(!(nav.halts.get(dir > 0 ? e.i : -1 - e.i) || []).some((h) => Math.abs(h.s - s) < 20), `${name}: a bus stop`);
    assert.ok(!SPAWNS.some(([, a, b]) => Math.hypot(a - o.x, b - o.z) < 70), `${name}: a shift begins there`);
  });
});
test('only at night, never two close together, never twice in a row in one place, and every place has its turn', () => {
  const seen = new Set(), checks = new Checks(nav), nights = 20;
  for (let k = 0; k < nights * 9; k++) {
    const list = plan(TODAY * 9 + k, k % 9), before = k % 9 ? plan(TODAY * 9 + k - 1, (k % 9) - 1) : [];
    assert.ok(!list.some((n) => before.includes(n)), 'twice in a row in the same place');
    assert.ok(list.length === 3 + ((TODAY * 9 + k) & 1) && new Set(list).size === list.length, `${list.length} of them`);
    for (const a of list) for (const b of list) assert.ok(a === b || Math.hypot(SPOTS[a][1] - SPOTS[b][1], SPOTS[a][2] - SPOTS[b][2]) >= 350);
    list.forEach((n) => seen.add(n));
  }
  assert.equal(seen.size, SPOTS.length);
  let on = [], had = [];
  for (let t = momentOf(TODAY, 0); t < momentOf(TODAY + 2, 0); t += 3000) {
    checks.set(t);
    if (checks.on !== on) (had = on.map((o) => o.n)), (on = checks.on);
    assert.ok(!on.some((o) => had.includes(o.n)));
    const h = hourAt(t), night = h >= 20 || h < 5;
    assert.equal(checks.on.length > 2, night, `${h}`);
    if (!night) assert.equal(checks.lines.size, 0);
  }
});
test('they stay in one place for two and a half minutes, however long the night is', () => {
  for (const [ms, places] of [[Date.UTC(2026, 11, 20), 3], [Date.UTC(2027, 0, 1, 23, 40), 9]]) {
    const checks = new Checks(nav), day = dayAt(ms), seen = new Map();
    for (let t = momentOf(day, 19); t < momentOf(day + 1, 6); t += 1000) { checks.set(t); for (const o of checks.on) seen.set(checks.spell, o); }
    assert.equal(seen.size, places);
    for (const o of seen.values()) assert.ok(Math.abs(o.to - o.from - 132_500) < 1, `${(o.to - o.from) / 1000} s`);
  }
});
test('it does not matter when somebody has come: everybody has the same ones', () => {
  const a = new Checks(nav), say = (c) => [c.on.map((o) => o.id).join(), [...c.lines.keys()].join()].join('|');
  for (let t = momentOf(TODAY, 18); t < momentOf(TODAY + 1, 18); t += 2300) {
    const b = new Checks(nav);
    a.set(t), b.set(t);
    assert.equal(say(a), say(b));
  }
  a.set(momentOf(TODAY, 21.5)); // a clock that was wrong
  assert.ok(a.lines.size > 2);
});

/** Traffic at one place, as somebody sees it who comes up behind the queue and stops there. each: ten times a second. */
function watch(o, from, secs, each, cab = null, seed = 7) {
  const real = Math.random;
  Math.random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  const f = new Flow(nav, USUAL), me = { x: o.x - o.dx * 160, z: o.z - o.dz * 160, h: Math.atan2(o.dz, o.dx), v: 0, here: false, fresh: true };
  try {
    for (let k = 0; k < secs * 10; k++) {
      const now = from + k * 100;
      nav.tell(now), (f.time = now / 1000), (f.cabs = cab ? [cab] : []);
      f.fill([me], hourAt(now)), f.step(0.1, [me], 0), each(f, k / 10, now);
    }
  } finally { Math.random = real; }
  return f;
}
const lane = (c) => c.route[c.i], there = (o, c) => lane(c).lane && lane(c).e === o.e && lane(c).dir === o.dir;
const NIGHT = momentOf(TODAY, 20);

test('they queue, are let go one after another, and nobody is left when it is over', () => {
  let most = 0, went = 0;
  nav.tell(NIGHT + 20_000);
  // one evening says little: in one of twenty the lights further on hold somebody up for longer than this
  for (const o of nav.checks.on.slice(0, 4)) for (const late = []; late.length < 3; ) {
    let slow = 0;
    const since = new Map(), stood = new Set(), last = new Set(); // last: who was still in the queue when it was over
    watch(o, NIGHT, 172, (f, t, now) => {
      let queue = 0;
      for (const c of f.cars) {
        if (!there(o, c)) continue;
        const front = c.s + c.len / 2 - f.before(o, lane(c)), open = now >= o.from + 2500 && now < o.to;
        if (front < 0 && c.v < 1) queue++, since.has(c) || since.set(c, t);
        if (Math.abs(front) < 1.3 && c.v < 0.1) stood.add(c);
        if (open && front > 0.4 && front < 4 && c.kind < BUS && since.has(c)) assert.ok(c.clear === o.id, `${o.name}: one of them drove on`);
        if (c.clear === o.id && since.get(c) > 0) assert.ok(t - since.get(c) < 120, `${o.name}: one waits for ${Math.round(t - since.get(c))} s`), since.set(c, -1), went++;
      }
      most = Math.max(most, queue);
      // the junction further on may hold them up again, but not the police
      const behind = f.cars.filter((c) => there(o, c) && c.kind < BUS && c.s + c.len / 2 < f.before(o, lane(c)));
      if (now >= o.to && now < o.to + 100) behind.forEach((c) => last.add(c));
      const again = nav.checks.on.some((p) => p.id !== o.id && p.e === o.e); // another place in this street has its turn in the next round. One round the corner may as well, with a queue of its own
      if (now > o.to + 4000 && !again) assert.ok(!f.cars.some((c) => c.why === 'police' && c.v < 0.5 && !(lane(c).lane && nav.checks.has(lane(c).e)) && Math.hypot(c.x - o.x, c.z - o.z) < 150), `${o.name}: somebody is still held`);
      if (now > o.to + 30_000 && !again && behind.some((c) => last.has(c) && c.v < 0.5)) slow = 1; // the last of a long queue may only just be rolling
    }, null, 7 + late.length);
    late.push(slow);
    assert.ok(late.filter(Boolean).length < 2, `${o.name}: somebody still stands there`);
  }
  assert.ok(most > 3 && went > 60, `at most ${most} in a queue, ${went} let go`);
});
test('behind a cab in the queue they wait and do not go round it, unless it never moves again', () => {
  const o = all[1], { e, dir } = o, L = flow.lane(e, dir, 0), [x, z, dx, dz] = L.at(flow.before(o, L) - 2.6, [0, 0, 0, 0]), cab = { x, z, h: Math.atan2(dz, dx), v: 0 };
  nav.checks.set(NIGHT + 20_000);
  const { on } = nav.checks, mine = { ...o, id: 1e9, from: 0, to: Infinity }, lines = new Map([[dir > 0 ? e.i : -1 - e.i, mine]]), tell = nav.tell;
  nav.tell = () => ((nav.checks.lines = lines), nav.checks);
  let honks = 0, round = 1e9, behind = 0;
  try {
    const c = {};
    watch(mine, NIGHT + 20_000, 75, (f, t) => {
      if (!t) {
        for (const other of f.cars.filter((q) => there(mine, q))) f.remove(other); // chance may have put one of them right behind the cab
        c.one = f.make(f.lane(e, dir, 0), f.before(mine, L) - 14, { look: 5, think: 0.5 }), f.plan(c.one), f.add(c.one), (f.onHonk = (o) => o === c.one && c.one.stuck < 25 && honks++);
      }
      if (c.one.pass !== null) round = Math.min(round, t);
      if (Math.hypot(c.one.x - x, c.one.z - z) < 9 && c.one.v < 0.1) behind = Math.max(behind, t);
    }, cab);
  } finally { (nav.tell = tell), (nav.checks.on = on); }
  assert.ok(behind > 20 && round > 25 && !honks, `behind until ${behind} s, round it after ${round} s, ${honks} honks`);
});
test('a motorcycle does not ride past the queue to the front of it, and a bus is waved through', () => {
  const o = { ...all[17], id: 2e9, from: 0, to: Infinity }, { e, dir } = o, f = new Flow(nav, 0), L = f.lane(e, dir, 0), tell = nav.tell, me = { x: o.x, z: o.z, h: 0, v: 0, here: false };
  nav.checks.lines = new Map([[dir > 0 ? e.i : -1 - e.i, o]]);
  const put = (s, more) => { const c = f.make(L, s, { len: LENS[more.kind || 0], hw: HALF[more.kind || 0], think: 0, ...more }); return f.plan(c), f.add(c), c; }, at = f.before(o, L), first = put(at - 4, { look: 1 }), second = put(at - 11, { look: 2 }), moto = put(at - 24, { kind: MOTO, look: 3, v: 6 });
  let order = [];
  for (let k = 0; k < 1500; k++) { // the last one is alone there, and is kept for the longest
    (f.time = 1e6 + k / 10), f.step(0.1, [me], 0);
    for (const c of [first, second, moto]) if (c.clear === o.id && !order.includes(c)) order.push(c);
  }
  assert.deepEqual(order.map((c) => c.look), [1, 2, 3]);
  const bus = put(at - 30, { kind: BUS, v: 5, eager: 0.75 });
  let slow = 9;
  for (let k = 0; k < 120 && bus.route[bus.i] === L && bus.s < at + 8; k++) (f.time += 0.1), f.step(0.1, [me], 0), (slow = Math.min(slow, bus.v));
  nav.tell = tell, (nav.checks.lines = new Map());
  assert.ok(slow > 2, `the bus came down to ${slow} m/s`);
});
test('a cab hurries them once it stands in the queue, and not while it drives up to it', () => {
  const o = { ...all[17], id: 3e9 }, f = new Flow(nav, 0), L = f.lane(o.e, o.dir, 0), at = f.before(o, L), put = (s) => { const c = f.make(L, s, { look: 1 }); return f.plan(c), f.add(c), c; }, first = put(at - 2.5);
  put(at - 9.5), f.step(0.01, [{ x: o.x, z: o.z, h: 0 }], 0);
  const [x, z, dx, dz] = L.at(at - 17, [0, 0, 0, 0]), cab = { x, z, h: Math.atan2(dz, dx), v: 9 };
  f.cabs = [cab];
  assert.equal(f.waiting(first, L), 1);
  cab.v = 0.5;
  assert.equal(f.waiting(first, L), 1 + CAB);
});
test('whoever drives up to it late at night finds somebody waiting in every lane, and sees none of them appear', () => {
  const { on, lines } = nav.checks;
  for (const n of [0, 1, 2, 3, 4, 5]) {
    const o = { ...all[n], id: 4e9 + n }, { e, dir } = o, f = new Flow(nav, 0), me = { h: Math.atan2(o.dz, o.dx), v: 14, here: false }, known = new Set(); // nobody else drives at all
    nav.checks.lines = new Map([[dir > 0 ? e.i : -1 - e.i, o]]);
    for (let far = 365; far > 60; far -= 1.4) {
      Object.assign(me, { x: o.x - o.dx * far, z: o.z - o.dz * far }), (f.time += 0.1), (f.cabs = [me]);
      f.fill([me], 3);
      for (const c of f.cars) if (!known.has(c)) known.add(c), assert.ok(!f.watched(c.x, c.z), `${o.name}: one appears before their eyes`);
      f.step(0.1, [me], 0);
    }
    for (let k = 0; k < f.lanes(e, dir).n; k++) {
      const L = f.lane(e, dir, k), wait = f.cars.filter((c) => lane(c) === L && c.s < f.before(o, L) && c.v < 1).length;
      assert.ok(wait > 0 && wait < 4, `${o.name}: ${wait} in lane ${k}`);
    }
  }
  Object.assign(nav.checks, { on, lines });
});
test('the longer the queue the faster it goes, and what they say fits on the screen', () => {
  for (let q = 1; q < 9; q++) assert.ok(takes(q, 1) <= takes(q - 1, 1));
  assert.ok(takes(0, 1) > 30 && takes(1, 1) > 15 && takes(CAB, 1) < 5 && takes(9, 1) > 1, 'one alone waits for a queue, and nobody with a driver behind them');
  for (const l of Object.values(SAY).flat()) assert.ok(l.length < 75, l);
});
test('a fine takes whole euros, never more than half of what they have', () => {
  assert.deepEqual([0, 0.9, 1.99, 2, 9, 19.99, 20, 500].map((n) => fine(n)), [0, 0, 0, 1, 4, 9, FINE, FINE]);
});
