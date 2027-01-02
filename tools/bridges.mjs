// Where one road crosses over another, which of the two is up in the air or down in a cutting, and by how much.
// Every street gets the height of its surface above (or below) the ground every STEP metres, if any.
import * as G from './geo.mjs';

export const STEP = 5; // metres between two of the numbers
export const CLEAR = 5.2; // metres from the surface of one road to that of the road above it: a lorry, and the slab
export const GRADE = 0.09; // how much steeper than the ground a ramp may get, where there is room
const NONE = 0.02; // metres that nobody sees
const STEEP = 0.17, SOFT = 8; // how steep a ramp may get that has to be down before it reaches another street, and how many metres it takes to get that steep
const LAP = 2; // metres that a ramp may reach into the street beside it: that much two lanes have to spare, and it can begin so much earlier
const SAME = 0.3; // metres: two roads beside each other that are no further apart than that look like one

/** Its floor in the map data: bridges are above 0, tunnels below. */
export function floorOf(tags) {
  const said = parseInt(tags?.layer), on = (v) => v && v !== 'no';
  if (!Number.isNaN(said)) return said;
  if (on(tags?.bridge)) return 1;
  return on(tags?.tunnel) ? -1 : 0;
}

/** Every place where two streets cross without a junction: { up, low, x, z, du, dl }, how far along each of them it is. */
export function crossings(edges) {
  const hash = new G.Hash(50), found = new Map(), list = [];
  for (const e of edges) {
    e.cum = [0];
    for (let k = 1; k < e.pts.length; k++) {
      const [ax, az] = e.pts[k - 1], [bx, bz] = e.pts[k];
      e.cum.push(e.cum[k - 1] + Math.hypot(bx - ax, bz - az));
      if (e.floor) list.push([e, k]);
      hash.insert(Math.min(ax, bx), Math.min(az, bz), Math.max(ax, bx), Math.max(az, bz), [e, k]);
    }
  }
  for (const [e, k] of list) {
    const [a, b] = [e.pts[k - 1], e.pts[k]];
    for (const [f, m] of hash.query(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1]))) {
      if (f === e || f.floor === e.floor || [f.a, f.b].some((n) => n === e.a || n === e.b)) continue;
      const [c, d] = [f.pts[m - 1], f.pts[m]], rx = b[0] - a[0], rz = b[1] - a[1], sx = d[0] - c[0], sz = d[1] - c[1], X = rx * sz - rz * sx;
      if (Math.abs(X) < 1e-6) continue;
      const t = ((c[0] - a[0]) * sz - (c[1] - a[1]) * sx) / X, u = ((c[0] - a[0]) * rz - (c[1] - a[1]) * rx) / X;
      if (t < 0 || t >= 1 || u < 0 || u >= 1) continue;
      const [up, low] = e.floor > f.floor ? [e, f] : [f, e], de = e.cum[k - 1] + t * (e.cum[k] - e.cum[k - 1]), df = f.cum[m - 1] + u * (f.cum[m] - f.cum[m - 1]);
      found.set(`${up.i}_${low.i}`, { up, low, x: a[0] + rx * t, z: a[1] + rz * t, du: up === e ? de : df, dl: up === e ? df : de });
    }
  }
  return [...found.values()];
}

export const ease = (t) => (t <= 0 ? 1 : t >= 1 ? 0 : 1 - t * t * (3 - 2 * t));

/** The network as points about STEP metres apart. of: which ones a street has. next: for each the ones beside it, with the street and the how manieth piece of it is between them. */
function network(edges) {
  const at = new Map(), of = new Map(), next = [], byNode = new Map();
  let count = 0;
  const node = (i) => { if (!at.has(i)) at.set(i, count++); return at.get(i); };
  for (const e of edges) {
    const n = Math.max(1, Math.round(e.cum.at(-1) / STEP)), ids = [node(e.a)];
    for (let k = 1; k < n; k++) ids.push(count++);
    ids.push(node(e.b));
    of.set(e, { ids, step: e.cum.at(-1) / n });
    for (let k = 1; k <= n; k++) (next[ids[k - 1]] ??= []).push([ids[k], e, k - 1]), (next[ids[k]] ??= []).push([ids[k - 1], e, k - 1]);
    for (const i of [e.a, e.b]) byNode.has(i) ? byNode.get(i).push(e) : byNode.set(i, [e]);
  }
  const hash = new G.Hash(50), meets = new Map();
  for (const e of edges) if (e.cls < 6) { const { ids, step } = of.get(e); ids.forEach((id, k) => { const p = place(e, k * step); hash.insert(...p, ...p, { e, k, id, p }); }); }
  /** Points of other streets so near to this one that the two streets lie on top of each other there. */
  const touching = (e, k, more = -LAP) => {
    const key = `${e.i} ${k} ${more}`;
    if (!meets.has(key)) {
      const [x, z] = place(e, k * of.get(e).step), R = e.hw + 12, best = new Map();
      for (const o of hash.query(x - R, z - R, x + R, z + R)) {
        if (o.e === e) continue;
        const d = Math.hypot(o.p[0] - x, o.p[1] - z);
        if (d < (best.get(o.e)?.d ?? 1e9)) best.set(o.e, { d, id: o.id });
      }
      meets.set(key, [...best].filter(([f]) => off([x, z], f) < e.hw + f.hw + more).map(([, o]) => o.id));
    }
    return meets.get(key);
  };
  const beside = new Map(), around = (e) => [e.a, e.b].flatMap((i) => byNode.get(i));
  /** Whether that piece of a street is on a deck (or in a tunnel), or still beside one that it leaves or joins: all of that is level. */
  const level = (e, k, side) => {
    if (Math.sign(e.floor) === side) return true;
    const id = e.i * 2 + (side > 0 ? 1 : 0);
    if (!beside.has(id)) {
      const decks = [...new Set(around(e).flatMap((f) => [f, ...around(f)]))].filter((f) => f !== e && Math.sign(f.floor) === side), { ids, step } = of.get(e);
      beside.set(id, decks.length ? ids.map((_, m) => { const p = place(e, (m + 0.5) * step); return decks.some((f) => off(p, f) < e.hw + f.hw + 0.4); }) : null);
    }
    return beside.get(id)?.[k] ?? false;
  };
  return { of, next, count, level, touching, ties: null, spare: [] };
}
/** A number for every point, and in `on` the points that have one: nearly all of the city stays at 0, and nobody should have to look at it again and again. */
const blank = (net) => net.spare.pop() || Object.assign(new Float64Array(net.count), { on: new Set() });
/** Gives one back that nobody reads any more: in a city with a million points, making new ones took longer than all the rest. */
const back = (net, to) => { for (const i of to.on) to[i] = 0; to.on.clear(), net.spare.push(to); };
/** The streets these points are on, in the order of the map. */
const having = (net, to) => { const found = new Set(); for (const i of to.on) if (to[i]) for (const [, e] of net.next[i]) found.add(e); return [...found].sort((a, b) => a.i - b.i); };
const place = (e, d) => {
  let k = 1;
  while (k < e.cum.length - 1 && e.cum[k] < d) k++;
  const [ax, az] = e.pts[k - 1], [bx, bz] = e.pts[k], t = Math.min(1, Math.max(0, (d - e.cum[k - 1]) / (e.cum[k] - e.cum[k - 1] || 1)));
  return [ax + (bx - ax) * t, az + (bz - az) * t];
};
const off = ([x, z], e) => {
  let best = 1e9;
  for (let k = 1; k < e.pts.length; k++) {
    const [ax, az] = e.pts[k - 1], [bx, bz] = e.pts[k], dx = bx - ax, dz = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
    best = Math.min(best, Math.hypot(ax + dx * t - x, az + dz * t - z));
  }
  return best;
};

// What a place may do to get its roads apart, best first: how much steeper than GRADE its ramps are, and how much of a deck counts as way down.
// With 0 a deck is level from one end to the other. Where a road leaves it just before it crosses it again that is not possible.
const WAYS = [[1, 0], [1.3, 0], [1, 0.5], [1, 1], [1.3, 1], [1.65, 1]];
const FEW = 60; // metres of quiet streets that may be lifted for it before the next way is tried
const CUT = 40; // and as how many of them it counts when a ramp runs through another street
const near = (a, b) => Math.hypot(a.x - b.x, a.z - b.z) < 90 || a.up === b.up || (a.low === b.low && a.low.floor < 0);

/** Lifts the streets that cross without meeting, and those that lead there. fixed: says which streets nobody may touch. Returns a map: street -> metres above
    the ground, at so many places as there are numbers, evenly from one end to the other. Streets that stay on the ground are not in it.
    tracks: the lines of the tram, [[x, z] ...]. They stay on the ground too, and streets get over them or under them like over any other.
    level: says at which crossings the whole deck stays as high as it is there, down to its two ends.
    joined: the names of roads whose two ways share a bridge although the map leaves room between them.
    raised: { names, high, grade }, the roads that stay up on their viaducts also where nothing passes below them. */
export function lift(streets, { fixed, tracks = [], names, level = () => false, joined = [], raised = null, log = () => {} }) {
  const driven = (e) => e.main && e.cls < 6, laid = tracks.flatMap((line, l) => asStreets(line, l)), isFixed = (e) => !e.tags || fixed(e);
  laid.forEach((e, k) => (e.i = streets.at(-1).i + 1 + k));
  const edges = [...streets, ...laid];
  for (const e of edges) (e.floor = isFixed(e) ? 0 : floorOf(e.tags)), (e.joined = joined.includes(names[e.name]?.[0]));
  const wanted = crossings(edges).filter((c) => (driven(c.up) || driven(c.low)) && (c.up.floor > 0 || driven(c.low)));
  const net = Object.assign(network(edges), { ways: (list) => (list.some(level) ? WAYS.filter(([, deck]) => !deck) : WAYS) }), done = blank(net), flat = [];
  // Two that go up or down side by side without room for a wall between them do it together, or there would be a step between them. Which ones that are shows only afterwards
  const settle = (list) => {
    let best = solve(list, net, isFixed);
    if (!best) return best;
    // nobody wants a tunnel that comes up for air on the way: no more metres up and down than a few, for each of those that hang together
    const all = groups(knit(net, best.to)), tied = (ties) => { net.ties = new Map(ties.flat()); const b = solve(list, net, isFixed); net.ties = null; return b && climb(net, b.to) < climb(net, best.to) + 4 ? b : null; };
    const whole = all.length && tied(all);
    if (whole || all.length < 2) return whole || best;
    // where that does not work out for all of them it may for some
    for (let k = 0, kept = []; k < all.length; k++) { const more = tied([...kept, all[k]]); if (more) kept.push(all[k]), (best = more); }
    return best;
  };
  let open = places(wanted).map((list) => ({ list, best: settle(list) }));
  // what reaches into the streets of another place has to be solved together with it
  for (let a = 0; a < open.length; a++) {
    const p = open[a], b = p.best && open.findIndex((q, k) => k > a && q.best && [...q.best.to.on].some((i) => q.best.to[i] && p.best.to[i]));
    if (!p.best || b < 0) continue;
    const list = [...p.list, ...open[b].list];
    open = open.filter((_, k) => k !== a && k !== b);
    open.unshift({ list, best: settle(list) });
    a = -1;
  }
  for (const { list, best } of open) best ? best.to.on.forEach((i) => { if (best.to[i]) (done[i] = best.to[i]), done.on.add(i); }) : flat.push(...list);
  if (raised) hold(net, done, edges.filter((e) => e.tags && driven(e) && e.floor > 0 && raised.names.includes(names[e.name]?.[0])), wanted, raised);
  const lifts = new Map();
  for (const e of having(net, done)) { if (!e.tags) continue; const up = net.of.get(e).ids.map((i) => Math.round(done[i] * 100) / 100); if (up.some((v) => Math.abs(v) > NONE)) lifts.set(e, up); }
  const most = [...lifts.values()].flat();
  log('streets that cross on two levels:', wanted.length - flat.length, 'of', wanted.length, 'crossings,', lifts.size, 'streets lifted or lowered by', Math.min(...most).toFixed(1), 'to', Math.max(...most).toFixed(1), 'm',
    flat.length ? 'still flat: ' + flat.map((c) => `${names[c.up.name]?.[0]} over ${names[c.low.name]?.[0]} ${Math.round(c.x)},${Math.round(c.z)}`).join('; ') : '');
  return lifts;
}
/** The same for a map so large that it is quicker by districts: every part of it with crossings, by squares of a kilometre that touch, with the streets for as far around as any ramp goes. */
export function liftApart(streets, { tracks = [], fixed, ...how }) {
  const KM = 1000, cell = (x, z) => `${Math.floor(x / KM)} ${Math.floor(z / KM)}`, around = (k, by = 1) => { const [i, j] = k.split(' ').map(Number), out = []; for (let a = -by; a <= by; a++) for (let b = -by; b <= by; b++) out.push(`${i + a} ${j + b}`); return out; };
  for (const e of streets) e.floor = !e.tags || fixed(e) ? 0 : floorOf(e.tags);
  const laid = tracks.flatMap((line, l) => asStreets(line, l)).map((e) => Object.assign(e, { floor: 0 }));
  laid.forEach((e, k) => (e.i = streets.length + k));
  const open = new Set(crossings([...streets, ...laid]).map((c) => cell(c.x, c.z))), all = new Map();
  while (open.size) {
    const [first] = open, group = [first];
    open.delete(first);
    for (const k of group) for (const n of around(k, 2)) if (open.delete(n)) group.push(n);
    const here = new Set(group.flatMap((k) => around(k))), near = streets.filter((e) => e.pts.some((p) => here.has(cell(...p))));
    for (const [e, up] of lift(near, { ...how, fixed, tracks: tracks.filter((l) => l.some((p) => here.has(cell(...p)))) })) all.set(e, up);
  }
  return all;
}
/** Keeps a viaduct up: from where it leaves the ground, or meets a street that is not one, it climbs to `high` and stays there until it has to come down, or to pass under somebody. Nowhere lower than it was. */
function hold(net, done, decks, wanted, { high, grade }) {
  const own = new Set(decks), best = new Map(), todo = [];
  const from = (i, y) => { if (y < (best.get(i) ?? high)) best.set(i, y), todo.push(i); };
  for (const e of decks) for (const i of net.of.get(e).ids) if (net.next[i].some(([, f]) => !own.has(f))) from(i, done[i]);
  for (const { up, low, du, dl } of wanted) if (own.has(low)) { const at = (e, d) => { const { ids, step } = net.of.get(e); return ids[Math.round(d / step)]; }; from(at(low, dl), Math.max(done[at(low, dl)], done[at(up, du)] - CLEAR)); }
  while (todo.length) { const i = todo.pop(); for (const [k, e] of net.next[i]) if (own.has(e)) from(k, best.get(i) + grade * net.of.get(e).step); }
  for (const e of decks) for (const i of net.of.get(e).ids) { const y = best.get(i) ?? high; if (y > done[i]) (done[i] = y), done.on.add(i); }
}
/** A track in pieces of about 60 m, each of them like a street. */
function asStreets(line, l) {
  const out = [];
  for (let from = 0, k = 1, len = 0; k < line.length; k++) {
    len += Math.hypot(line[k][0] - line[k - 1][0], line[k][1] - line[k - 1][1]);
    if (len < 60 && k < line.length - 1) continue;
    out.push({ a: `${l}/${from}`, b: `${l}/${k}`, pts: line.slice(from, k + 1), hw: 1.4, cls: 2, main: true });
    (from = k), (len = 0);
  }
  return out;
}
/** The best way to get all of these apart, if there is one. */
function solve(list, net, fixed) {
  let best = null, last = null;
  const drop = () => { if (last && last !== best?.to) back(net, last); last = null; };
  for (const way of net.ways(list)) {
    let down = null; // how far it is to the next place where a ramp has to be down
    for (let round = 0; round < 6; round++) {
      drop();
      const to = (last = apart(list, net, way, down)), failed = list.filter((c) => !clears(c, net, to)), lifted = having(net, to).filter((e) => net.of.get(e).ids.some((i) => Math.abs(to[i]) > NONE));
      if (lifted.some(fixed) || (failed.length && !down)) break;
      if (failed.length) {
        // no room for that: what is close to the crossing cuts into it after all
        const kept = down.from.filter(({ p }) => failed.every((c) => Math.hypot(c.x - p[0], c.z - p[1]) > 25 + 15 * round));
        if (kept.length === down.from.length) break;
        down = distances(net, kept);
        continue;
      }
      const cut = cuts(lifted, net, to), quiet = lifted.reduce((s, e) => s + (!e.floor && e.cls >= 3 ? net.of.get(e).ids.filter((i) => Math.abs(to[i]) > 0.6).length * STEP : 0), 0);
      const cost = quiet + CUT * cut.reduce((s, c) => s + c.by, 0);
      if (!best || cost < best.cost * 0.7) best && back(net, best.to), (best = { to, cost, way });
      if (!cut.length) break;
      const known = new Set(down?.from.map((c) => c.id)), more = cut.filter((c) => !known.has(c.id));
      if (!more.length) break;
      down = distances(net, [...(down?.from || []), ...more]);
    }
    if (best?.cost < FEW) break;
  }
  drop();
  return best;
}
/** Where one of these streets runs through another one, or through the tram: neither as high as it, nor far enough above it or below. */
function cuts(lifted, net, to) {
  const out = [];
  for (const e of lifted) net.of.get(e).ids.forEach((id, k) => {
    if (Math.abs(to[id]) <= SAME) return;
    let by = 0;
    for (const o of net.touching(e, k)) { const gap = Math.abs(to[id] - to[o]); by = Math.max(by, Math.min(gap - SAME, CLEAR - 0.8 - gap)); }
    if (by > 0) out.push({ id, by, p: place(e, k * net.of.get(e).step) });
  });
  return out;
}
/** Metres along the streets from every point to the next one of these. */
function distances(net, from) {
  const far = new Map(from.map(({ id }) => [id, 0])), queue = from.map(({ id }) => [0, id]);
  while (queue.length) {
    const [w, p] = queue.pop();
    if (w > far.get(p)) continue;
    const go = (q, c) => { if (c < 80 && c < (far.get(q) ?? 1e9)) far.set(q, c), insert(queue, [c, q]); };
    for (const [q, f] of net.next[p]) go(q, w + net.of.get(f).step);
  }
  return { from, far };
}
/** Crossings that have to be solved together. */
function places(list) {
  const out = [];
  for (const c of list) {
    const with_ = out.filter((p) => p.some((o) => near(o, c)));
    for (const p of with_) out.splice(out.indexOf(p), 1);
    out.push([c, ...with_.flat()]);
  }
  return out;
}
const climb = (net, to) => having(net, to).reduce((sum, e) => net.of.get(e).ids.reduce((s, id, k, ids) => s + (k ? Math.abs(to[id] - to[ids[k - 1]]) : 0), sum), 0);
/** The ties that hang together, each as [[point, the others], ...]. */
function groups(ties) {
  const out = [], seen = new Set();
  for (const id of ties.keys()) {
    if (seen.has(id)) continue;
    const list = [], queue = [id];
    for (seen.add(id); queue.length; ) { const a = queue.pop(); list.push([a, ties.get(a)]); for (const b of ties.get(a)) if (!seen.has(b)) seen.add(b), queue.push(b); }
    out.push(list);
  }
  return out;
}
const TIE = 1; // metres of street that count as between two points that are tied together
const JOINED = 1.9; // metres between the two ways of a road that share a bridge
/** The points of streets that run so close to each other that one should be as high as the other, and is not: Map(point -> the others). */
function knit(net, to) {
  const beside = (e, k) => [...net.touching(e, k, 0.3), ...(e.joined ? net.touching(e, k, JOINED).filter((o) => net.next[o].some(([, f]) => f.joined)) : [])];
  const ties = new Map(), up = (id) => Math.abs(to[id]) > SAME, add = (a, b) => (ties.has(a) ? ties.get(a).add(b) : ties.set(a, new Set([b])));
  for (const e of having(net, to)) net.of.get(e).ids.forEach((id, k) => {
    if (up(id)) for (const o of beside(e, k)) {
      const gap = Math.abs(to[id] - to[o]);
      if (o !== id && up(o) && to[id] * to[o] > 0 && gap > SAME / 2 && gap < CLEAR - 0.8) add(id, o), add(o, id);
    }
  });
  return ties;
}
const read = (net, to, e, d) => { const { ids, step } = net.of.get(e); return to[ids[Math.min(ids.length - 1, Math.round(d / step))]]; };
const clears = (c, net, to) => read(net, to, c.up, c.du) - read(net, to, c.low, c.dl) > CLEAR - 0.2;
/** How high everything is once these crossings are apart, if that works out. What goes up and what goes down for others is kept apart and added, or there would be a step where they meet. */
function apart(place, net, way, low) {
  const up = blank(net), down = blank(net), to = blank(net);
  for (let round = 0; round < 8; round++) {
    const wrong = place.filter((c) => !clears(c, net, to));
    if (!wrong.length) break;
    // bridges go up, and what has no bridge over it goes down. One that got higher or lower for something else takes the other along
    for (const c of wrong) {
      if (c.up.floor > 0) spread(net, c.up, c.du, read(net, to, c.low, c.dl) + CLEAR - read(net, down, c.up, c.du), way, up, low?.far);
      else spread(net, c.low, c.dl, read(net, to, c.up, c.du) - CLEAR - read(net, up, c.low, c.dl), way, down, low?.far);
    }
    for (const part of [up, down]) for (const i of part.on) (to[i] = up[i] + down[i]), to.on.add(i);
    for (const [i, d] of low?.far || []) if (Math.abs(to[i]) > most(d)) to[i] = Math.sign(to[i]) * most(d);
  }
  back(net, up), back(net, down);
  return to;
}
/** Keeps a queue in order, the nearest last. */
function insert(queue, item) {
  let from = 0, to = queue.length;
  while (from < to) { const mid = (from + to) >> 1; if (queue[mid][0] > item[0]) from = mid + 1; else to = mid; }
  queue.splice(from, 0, item);
}
/** How high a ramp may be so far from the place where it has to be down. */
const most = (d) => STEEP * (Math.hypot(d, SOFT) - SOFT);
/** Lifts a street by so much at one place, and less and less along all the streets that go on from there: once it is down it stays down. */
function spread(net, e, d, by, [steep, deck], to, low) {
  const side = Math.sign(by), reach = (1.5 * Math.abs(by)) / (GRADE * steep), { ids, step } = net.of.get(e), from = ids[Math.min(ids.length - 1, Math.round(d / step))];
  const far = new Map([[from, 0]]), queue = [[0, from, Infinity]];
  while (queue.length) {
    const [w, p, above] = queue.pop();
    if (w > far.get(p)) continue;
    const limit = Math.min(above, low?.has(p) ? most(low.get(p)) : Infinity), v = side * Math.min(Math.abs(by) * ease(w / reach), limit);
    if (Math.abs(v) > Math.abs(to[p])) (to[p] = v), to.on.add(p);
    const go = (q, c) => { if (c < reach && c < (far.get(q) ?? 1e9)) far.set(q, c), insert(queue, [c, q, limit]); };
    for (const [q, f, k] of net.next[p]) go(q, w + (net.level(f, k, side) ? deck : 1) * net.of.get(f).step);
    for (const q of net.ties?.get(p) || []) go(q, w + TIE);
  }
}
