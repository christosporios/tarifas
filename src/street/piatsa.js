// The taxi ranks as one sees them: a blue sign at the front, yellow places on the asphalt, and the people who come for a cab and wait for one. Who is first in line, and when anybody comes, the city says (src/game/stands.js);
// a page without one works it out for itself. Everybody at a rank sees the same people walk to the same cab: they come out of a house nearby, or across the square, and stand by the sign.
import * as THREE from 'three';
import { walk } from '../actors/gait.js';
import { look } from '../actors/people.js';
import { ahead, NEAR, STANDS, Stands, T, within } from '../game/stands.js';
import { dressed, quarter, theirs } from '../world/quarters.js';
import { Kit } from './kit.js';
import { dice } from './paper.js';

const SEEN = 135, LOST = 170; // metres: from so near a rank is there, and until then it stays
const FOLK = 110; // metres from which one sees who waits
const KERB = 1.02, STAND = 0.5, APART = 0.9; // metres from the middle of a place to the kerb, from there to those who wait, and from one to the next
const WALK = 1.4, HURRY = 2.2, RUN = 4.4; // metres a second: along the pavement, for whoever comes from further away, and most of all to a cab that waits
const OUT = [0, -2, 2, -4, 4, -6, -8], DEEP = 15, OPEN = 24, BEHIND = 30; // where they come out of a house, in metres along the street from where they will wait; how far from the kerb it may be; across a square; and along the pavement where there is neither
const TELL = 120; // metres from which the driver is told of somebody who waits there
const BESIDE = 90, SLOW = 5, FAST = 9; // metres from a rank within which an empty cab is told where to stand; how slow it has to be for that, in metres a second, and how fast for the sign to go away
const PASSED = 38; // metres from a rank at which one has seen who waits there: a little less than in server/city.ts
const ROOM = 70; // metres from a rank within which nobody hails a cab in the street
const EVERY = 0.5; // seconds between two looks at a rank without a city
const PAINT = 0xd9a514, BLUE = 0x1b4f9c;

// ---------------------------------------------------------------- models
/** The word ΤΑΞΙ in straight strokes, 1 high and 2.9 wide around the middle: [x, y, x, y] each. */
const WORD = [[-1.45, 1, -0.75, 1], [-1.1, 1, -1.1, 0], [-0.6, 0, -0.27, 1], [-0.27, 1, 0.06, 0], [-0.47, 0.33, -0.07, 0.33], [0.28, 1, 0.94, 1], [0.34, 0.5, 0.88, 0.5], [0.28, 0, 0.94, 0], [1.3, 0, 1.3, 1]];
/** One stroke as a flat strip; put(a, b): where a point of the word is. */
function stroke([ax, ay, bx, by], thick, put) {
  const l = Math.hypot(bx - ax, by - ay), nx = (-(by - ay) / l) * thick, ny = ((bx - ax) / l) * thick, ex = ((bx - ax) / l) * thick, ey = ((by - ay) / l) * thick;
  const g = new THREE.BufferGeometry(), at = [[ax - ex + nx, ay - ey + ny], [ax - ex - nx, ay - ey - ny], [bx + ex - nx, by + ey - ny], [bx + ex + nx, by + ey + ny]].map((p) => put(...p));
  g.setAttribute('position', new THREE.Float32BufferAttribute(at.flat(), 3)), g.setAttribute('uv', new THREE.Float32BufferAttribute(8, 2)), g.setIndex([0, 1, 2, 0, 2, 3]);
  g.computeVertexNormals();
  return g;
}
/** A blue board on a pole. It looks towards +x, where the cabs come from. */
function board() {
  const k = new Kit(), o = { rough: 0.5 };
  k.tube([0, 0, 0], [0, 2.9, 0], 0.03, 0.03, 0x8f9498, o, 8).box(0.035, 0.52, 1.02, 0.03, 2.3, 0, 0xeef0f2, o).box(0.012, 0.46, 0.96, 0.053, 2.33, 0, BLUE, { rough: 0.45, glow: 0.35 });
  for (const s of WORD) k.add(stroke(s, 0.075, (a, b) => [0.0625, 2.43 + b * 0.26, -a * 0.28]), 0xffffff, { rough: 0.45, glow: 0.7 });
  return k.done();
}
/** A place for one cab, on the asphalt: a yellow line on three sides, and the word to be read by whoever drives up. */
function bay() {
  const k = new Kit(), o = { rough: 0.8 }, flat = (x, z) => [x, 0, z];
  for (const s of [[-3.1, -1.12, 3.1, -1.12], [-3.1, -1.12, -3.1, 0.9], [3.1, -1.12, 3.1, 0.9]]) k.add(stroke(s, 0.05, flat), PAINT, o);
  for (const s of WORD) k.add(stroke(s, 0.06, (a, b) => [-2.6 + b * 2, 0, -0.1 + a * 0.55]), PAINT, o);
  return k.done();
}
export const piatsaModels = () => ({ taxiBoard: board(), taxiBay: bay() });

// ---------------------------------------------------------------- the ranks
const turn = (p, h, k) => { p.h += Math.atan2(Math.sin(h - p.h), Math.cos(h - p.h)) * Math.min(1, k); };
const off = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

export class Piatsa {
  constructor(street) {
    Object.assign(this, { st: street, g: street.g });
    this.at = []; // what the city has said last, as near() in stands.js
    this.up = new Map(); // the ranks that stand there: { things, front: where those who wait are, ways }
    this.folk = new Map(); // by number: who waits, comes or walks over to a cab
    this.mine = null; // our own place in a queue: { stand, place: 0 is the first in line, since }
    this.fare = null; // who walks over to our own cab
    this.next = null; // who will
    this.waiting = []; // those with no cab there, whom a driver sees who comes by
    this.wait = 0;
  }
  hear({ at }) { this.at = at; }
  /** Nobody hails a cab in the street right next to a rank. */
  near(x, z) { return STANDS.some((s) => Math.abs(s.x - x) < ROOM && Math.abs(s.z - z) < ROOM); }
  /** The rank that is nearest to our cab, and how far it is. */
  get nearest() {
    const { car } = this.g;
    return STANDS.map((s) => ({ stand: s, metres: off(s, car) })).sort((a, b) => a.metres - b.metres)[0];
  }
  /** The rank right here, if somebody waits there for whom there is no cab, not even ours: { stand, n }. */
  get left() {
    const { car, clock, fares } = this.g, ours = fares.state === 'free' && !this.mine ? 1 : 0;
    for (const [key, cabs, folk] of this.at) {
      const stand = STANDS.find((s) => s.key === key), n = folk.filter(([, , at]) => at <= clock.frame).length - cabs.length - ours;
      if (stand && n > 0 && off(stand, car) < PASSED) return { stand, n };
    }
    return null;
  }
  /** Does our cab stand where this one would come over to it? */
  reaches(p) { return within(p.stand, this.g.car); }
  /** Does it stand at a rank, with or without a passenger? */
  get here() { return STANDS.some((s) => within(s, this.g.car, true)); }

  update(dt, playing) {
    const { car, others, fares, clock, record } = this.g, city = fares.g.licence?.line.on, me = city ? others.mine : 0; // the licence is newer than the street
    if (!city && playing) this.alone(dt);
    if (this.st.frame % 20 === 0) this.set();
    const said = new Map(), was = this.mine, had = this.fare;
    let there = 0; // passengers at the rank where we are
    this.mine = this.fare = this.next = null;
    for (const [key, cabs, folk, given] of playing ? this.at : []) {
      const stand = STANDS.find((s) => s.key === key), up = this.up.get(key), place = cabs.indexOf(me);
      if (!stand) continue; // the city knows another map
      if (place >= 0 || given.some(([id]) => id === me)) there = folk.filter(([, , at]) => at <= clock.frame).length + given.filter(([id]) => id === me).length;
      if (place >= 0) this.mine = { stand, place, since: was?.stand === stand ? was.since : clock.frame, cabs: cabs.length };
      folk.forEach(([n, seed, at], k) => {
        const p = up && this.one(n, seed, stand, up);
        if (!p) return;
        said.set(n, p);
        this.come(p, at, k, dt, !cabs.length);
        if (place === 0 && !k && ahead(stand, car)) this.next = p;
      });
      for (const [id, n, seed] of given) {
        const p = up && this.one(n, seed, stand, up);
        if (!p) continue;
        said.set(n, p);
        if (id === me) (this.fare = p), this.show(p, true);
        else this.over(p, others.all.get(id), dt);
      }
    }
    for (const [n, p] of this.folk) if (!said.has(n) && p !== fares.p) this.show(p, false), this.folk.delete(n);
    this.waiting = fares.state === 'free' && !this.mine ? [...this.folk.values()].filter((p) => p.hails && off(p, car) < TELL) : [];
    // for /admin: who got into a queue, and left it again without anybody. Those who got a passenger are under `board`
    if ((this.mine || this.fare) && !was && !had) record.note('stand', { at: (this.mine?.stand || this.fare.stand).key, place: (this.mine?.place || 0) + 1, there });
    if (was && !this.mine && !this.fare) record.note('rank', { at: was.stand.key, secs: Math.round((clock.frame - was.since) / 1000), place: was.place + 1 });
    if (this.fare && !had) this.since = was ? was.since : clock.frame; // whoever stood there already may come over at once
  }
  /** Without a city: the same queue, and nobody else in it. */
  alone(dt) {
    const { car, clock, fares, nav } = this.g;
    if ((this.wait -= dt) > 0) return;
    this.wait = EVERY;
    this.own ??= new Stands({ now: () => clock.frame, closed: (x, z) => { const e = nav.nearest(x, z, 20)?.e; return !!e && nav.shut.off(e); } });
    this.own.step([{ id: 0, x: car.x, z: car.z, h: car.h, v: car.v, ride: !!fares.ride }]);
    this.at = this.own.near(car.x, car.z);
  }

  // ---- what stands there
  set() {
    const { car, city } = this.g, { things } = this.st;
    for (const s of STANDS) {
      const d = off(s, car), up = this.up.get(s.key);
      if (up && d > LOST) up.things.forEach((t) => things.drop(t)), this.up.delete(s.key);
      if (!up && d < SEEN && city.around(s.x, s.z, 0).length) this.up.set(s.key, this.build(s));
    }
  }
  /** u metres ahead of the first place and v to its right, or beside those behind it. */
  spot({ places }, u, v) {
    let p = places[0], back = 0;
    for (const q of places.slice(1)) { const l = off(p, q); if (u + back > -l) break; back += l, p = q; }
    const c = Math.cos(p.h), s = Math.sin(p.h), a = u + back;
    return [p.x + c * a - s * v, p.z + s * a + c * v];
  }
  build(s) {
    const { city, nav } = this.g, { things, places } = this.st, free = (u, v, r, wall = r) => { const [x, z] = this.spot(s, u, v); return nav.offRoad(x, z) && places.clear(x, z, r, wall); };
    const list = s.places.map(({ x, z, h }) => things.put('taxiBay', x, city.H(x, z) + 0.025, z, h, { far: SEEN, lean: true }));
    const spots = [3.6, 4.4, 2.8, 5.2, 2, 6, -3.2, -4, -2.4, -5], at = spots.find((u) => free(u, KERB + 0.4, 2.4, 0.3)) ?? spots.find((u) => free(u, KERB + 0.4, 0.3)); // not in the crown of a tree, if there is another place
    if (at !== undefined) { const [x, z] = this.spot(s, at, KERB + 0.4); list.push(things.put('taxiBoard', x, city.H(x, z) + 0.14, z, s.places[0].h + Math.PI, { far: LOST, blob: [0.5, 0.5] })); }
    return { things: list.filter(Boolean), front: [1, 0, -1, 2, -2, -3].find((u) => free(u, KERB + STAND, 0.25)) ?? 0, ways: new Map() };
  }

  // ---- who comes
  one(n, seed, stand, up) {
    const { car } = this.g, was = this.folk.get(n);
    if (was || off(stand, car) > FOLK) return was;
    const r = dice(seed), [x, z] = this.spot(stand, up.front, KERB + STAND), p = { n, stand, up, x, z, h: stand.places[0].h + Math.PI / 2, look: dressed(look(r), quarter(x, z), theirs(x, z).wear), wave: 0, phase: 0, stride: 0, umbrella: false, rank: true, on: false, way: this.way(stand, up, Math.floor(r() * OUT.length)) };
    this.folk.set(n, p);
    return p;
  }
  /** Is there a wall right here? */
  wall(x, z) {
    for (const c of this.g.city.around(x, z, 1)) for (const [ax, az, bx, bz] of c.walls.query(x - 0.3, z - 0.3, x + 0.3, z + 0.3)) {
      const dx = bx - ax, dz = bz - az, t = Math.min(Math.max(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1), 0), 1);
      if (Math.hypot(ax + dx * t - x, az + dz * t - z) < 0.3) return true;
    }
    return false;
  }
  /** From where somebody comes: out of a house beside the rank, across a square, or along the pavement from behind. { from, long } in metres, all the way to where they wait. */
  way(s, up, n) {
    if (up.ways.has(n)) return up.ways.get(n);
    const { nav } = this.g, u0 = up.front, row = [...OUT.slice(n), ...OUT.slice(0, n)];
    let open = null, found = null;
    for (const du of row) {
      for (let v = KERB + 1.6; ; v += 0.4) {
        const [x, z] = this.spot(s, u0 + du, v);
        if (!nav.offRoad(x, z)) break;
        if (v < DEEP && this.wall(x, z)) { found = [[u0 + du, v + 0.6], [u0 + du * 0.5, KERB + 1.1]]; break; }
        if (v > OPEN) { open ??= [[u0 + du, v], [u0 + du * 0.5, KERB + 1.1]]; break; }
      }
      if (found) break;
    }
    const pts = (found || open || [[u0 - BEHIND, KERB + 1.1], [u0 - BEHIND / 2, KERB + 1.1], [u0 - 2, KERB + 1.1]]).map((p) => this.spot(s, ...p));
    const way = { pts, long: pts.reduce((l, p, i) => l + Math.hypot(...[0, 1].map((k) => p[k] - (pts[i + 1] || this.spot(s, u0, KERB + STAND))[k])), 0) };
    up.ways.set(n, way);
    return way;
  }
  show(p, on) {
    if (p.on === on) return;
    p.on = on;
    const { people } = this.g;
    if (on) people.actors.push(p);
    else people.actors = people.actors.filter((q) => q !== p);
  }
  /** On the way there, and then in their place, the k-th of those who wait. at: when they arrive, by the city's clock. hails: no cab is there, and they look out for one. */
  come(p, at, k, dt, hails) {
    const { clock, car, weather, fares } = this.g, { stand, up, way } = p, pace = Math.min(HURRY, Math.max(WALK, way.long / ((T.walk / 1000) - 1)));
    const left = Math.max(0, (at - clock.frame) / 1000) * pace, [ex, ez] = this.spot(stand, up.front - k * APART, KERB + STAND);
    p.umbrella = weather.rain > 0.12;
    p.hails = hails && !left;
    const eyes = p.hails && fares.state === 'free' && off(p, car) < 60;
    p.wave += ((eyes ? 1 : 0) - p.wave) * Math.min(1, dt * 4);
    if (left > way.long) return this.show(p, false);
    if (left > 0) {
      let l = left, a = [ex, ez];
      for (const b of [...way.pts].reverse()) {
        const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (l <= d) { const x = a[0] + ((b[0] - a[0]) * l) / d, z = a[1] + ((b[1] - a[1]) * l) / d; if (!p.on) (p.x = p.wasX = x), (p.z = p.wasZ = z), (p.h = Math.atan2(a[1] - b[1], a[0] - b[0])); this.step(p, x, z, HURRY * 1.5, dt); break; }
        (l -= d), (a = b);
      }
    } else {
      if (!p.on) (p.x = p.wasX = ex), (p.z = p.wasZ = ez);
      this.step(p, ex, ez, WALK, dt);
      if (Math.hypot(ex - p.x, ez - p.z) < 0.3) turn(p, eyes ? Math.atan2(car.z - p.z, car.x - p.x) : stand.places[0].h + Math.PI * 0.8, dt * 3); // towards those who come
    }
    this.show(p, true);
  }
  step(p, x, z, v, dt) {
    const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz), go = Math.min(d, v * dt);
    if (d > 0.02) (p.x += (dx / d) * go), (p.z += (dz / d) * go), d > 0.08 && turn(p, Math.atan2(dz, dx), dt * 8);
    walk(p, dt);
  }
  /** To the door of somebody else's cab, and in. */
  over(p, c, dt) {
    p.wave = 0, p.hails = false;
    if (!c || p.in) return this.show(p, false);
    const cs = Math.cos(c.h), s = Math.sin(c.h), x = c.x - cs * 0.75 - s * 1.35, z = c.z - s * 0.75 + cs * 1.35, d = Math.hypot(x - p.x, z - p.z);
    if (d < 0.35) return (p.in = true), this.show(p, false);
    this.show(p, true), this.step(p, x, z, Math.min(RUN, Math.max(1.9, d / 3)), dt);
  }
  /** What the blue sign says to whoever waits here, [the words, their number]. The owner, 26 Dec 2026: «there should be a clear indication, περιμένετε στην πιάτσα, νούμερο 2». */
  get line() {
    if (!this.mine) return null;
    const n = this.mine.place + 1;
    if (!ahead(this.mine.stand, this.g.car)) { const all = n + (this.st?.cabs?.before(this.g.car) || 0); return [`Είστε νούμερο ${all} στην πιάτσα.\nΠροχωρήστε όταν αδειάζει μπροστά`, all]; } // with the game's own cabs in the row beside ours
    return [n > 1 ? `Περιμένετε στην πιάτσα.\nΕίστε νούμερο ${n}` : this.next?.on ? 'Είστε νούμερο 1.\nΈρχεται ο πελάτης σας' : 'Περιμένετε στην πιάτσα.\nΟ επόμενος πελάτης είναι δικός σας', n];
  }
  /** And to an empty cab that is near one and not in its queue: where to stand. where(x, z): in words, seen from the cab. */
  tip(where) {
    const { car } = this.g, v = Math.abs(car.v), { stand } = this.nearest || {};
    if (!stand || v > (this.told ? FAST : SLOW)) return (this.told = false), '';
    const [p, d] = stand.places.map((q) => [q, off(q, car)]).sort((a, b) => a[1] - b[1])[0];
    if (!(this.told = d < BESIDE)) return '';
    if (within(stand, car)) return ''; // in a moment they are in it
    if (within(stand, car, true)) return 'Για την ουρά, γυρίστε το ταξί προς τη φορά του δρόμου';
    return d < 15 ? 'Για την ουρά, σταματήστε στις κίτρινες θέσεις' : `Η πιάτσα είναι ${where(p.x, p.z)}, ${Math.round(d / 10) * 10} μέτρα. Σταματήστε στις κίτρινες θέσεις`;
  }
}
