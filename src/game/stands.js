// Taxi ranks: cabs wait there for passengers, one behind the other, and passengers for cabs. Whoever was there first gets the next one, wherever in the row they stand: driving to the front gains nothing.
// The city server keeps the queues, so that everybody at a rank sees the same one; a page that is on its own keeps its own (src/street/piatsa.js). Neither streets nor pictures in here.
// (`rank` is what a driver has earned, see fares.js. So the places are called stands.)
import { ROADS } from '#here';
import { places } from './bays.js';

/** All of them: { key, busy: 0 to 2, x, z: the front of the queue, places: [{ x, z, h }] for one cab each, the first in line first }. key: the same in every version, as long as the place is. */
export const STANDS = (ROADS.stands || []).map((s) => ({ key: `${Math.round(s[1])} ${Math.round(s[2])}`, busy: s[0], x: s[1], z: s[2], places: places(s) }));
export const NEAR = 400; // metres: from so near a rank goes on living, and a driver hears of it
const HALF = 3.7, WIDE = 2.1, AHEAD = 5, BEHIND = 15; // metres from the middle of a place within which a cab stands in it, along the street and across; before the first place, and behind the last one: two more fit there
const ALONE = { WIDE: 4.6, AHEAD: 11 }; // the same as long as nobody else is there: whoever stops beside somebody who waits means them
const STILL = 0.5, OFF = 2.5, MOVED = 14; // metres a second of a cab that stands, and of one that drives off; metres from where it stood when somebody was sent to it

const S = 1000;
export const T = {
  walk: 14 * S, // whoever comes is seen for this long before they are there
  next: [5 * S, 26 * S], // until the next one sets out, as long as a cab waits for them
  quiet: [70 * S, 200 * S], // and while none does
  settle: 1.2 * S, // a cab has to stand for this long before anybody walks over to it
  board: 20 * S, // and they have to be in it after this long, or it is the next one's turn
  lost: 15 * S, // a driver whose line has been cut keeps the place for this long
  after: 60 * S, // a rank with nobody near it is forgotten after this long
};
const HASTE = [1.25, 1, 0.75]; // times as long, by how busy it is
const CROWD = 0.3; // how much sooner the next one comes for each cab more that waits
export const THERE = [0.3, 0.42, 0.6]; // how often somebody waits there already when a cab comes near, by how busy it is

/** Does a cab stand at this rank? alone: nobody else does. */
export function within({ places }, { x, z, h }, alone) {
  const wide = alone ? ALONE.WIDE : WIDE, ahead = alone ? ALONE.AHEAD : AHEAD;
  return places.some((p, i) => {
    const c = Math.cos(p.h), s = Math.sin(p.h), u = (x - p.x) * c + (z - p.z) * s, v = (z - p.z) * c - (x - p.x) * s;
    return Math.abs(v) < wide && u < (i ? HALF : ahead) && u > (i < places.length - 1 ? -HALF : -BEHIND) && Math.cos(h - p.h) > 0.6;
  });
}

export class Stands {
  /** now(): milliseconds. closed(x, z): is there a market or a march in this street?
      @param {{ now: () => number, chance?: () => number, closed?: (x: number, z: number) => boolean, list?: typeof STANDS }} o */
  constructor({ now, chance = Math.random, closed = () => false, list = STANDS }) {
    Object.assign(this, { now, chance, closed, list });
    /** By key, those that somebody is near: { cabs: [{ id, since, seen }] in line, folk: [{ n, seed, at }]: who waits or is on the way there and when they arrive, given: [{ id, n, seed, x, z, until }]: who walks to which cab, next: when the next one sets out, or 0, soon: because a cab waits for them, seen: when somebody was last near } */
    this.live = new Map();
    this.n = 0;
  }
  between([from, to]) {
    return from + this.chance() * (to - from);
  }
  /** Everybody who drives, a few times a second: { id, x, z, h, v, ride: has a passenger }. */
  step(cabs) {
    const now = this.now();
    for (const s of this.list) {
      const near = cabs.filter((c) => Math.abs(c.x - s.x) < NEAR && Math.abs(c.z - s.z) < NEAR);
      let L = this.live.get(s.key);
      if (!near.length && !L) continue;
      if (!L) {
        this.live.set(s.key, (L = { cabs: [], folk: [], given: [], next: 0, soon: false, seen: now }));
        if (this.chance() < THERE[s.busy]) this.come(L, now - T.walk);
      }
      if (near.length) L.seen = now;
      else if (now - L.seen > T.after) { this.live.delete(s.key); continue; }
      this.play(s, L, near, now);
    }
  }
  come(L, from) {
    this.n = (this.n + 1) % 1e6;
    L.folk.push({ n: this.n, seed: Math.floor(this.chance() * 1e6), at: from + T.walk });
  }
  play(s, L, near, now) {
    const by = new Map(near.map((c) => [c.id, c]));
    // who has got in, or drove off without them
    L.given = L.given.filter((g) => {
      const c = by.get(g.id);
      if (c?.ride) return false;
      if (c && now < g.until && Math.abs(c.v) < OFF && Math.hypot(c.x - g.x, c.z - g.z) < MOVED) return true;
      L.folk.unshift({ n: g.n, seed: g.seed, at: Math.min(now, g.at) }); // first in line for the next cab
      return false;
    });
    L.cabs = L.cabs.filter((q) => {
      const c = by.get(q.id);
      if (c) q.seen = now;
      return c ? !c.ride && within(s, c, L.cabs.length < 2) : now - q.seen < T.lost;
    });
    const waits = (id) => L.cabs.some((q) => q.id === id) || L.given.some((g) => g.id === id);
    const front = (c) => (c.x - s.x) * Math.cos(s.places[0].h) + (c.z - s.z) * Math.sin(s.places[0].h), come = near.filter((c) => !c.ride && Math.abs(c.v) < STILL && !waits(c.id) && within(s, c, !L.cabs.length));
    for (const c of come.sort((a, b) => front(b) - front(a))) L.cabs.push({ id: c.id, since: now, seen: now }); // of two at once the one in front
    if (this.closed(s.x, s.z)) return void (L.folk = L.folk.filter((f) => f.at <= now)); // nobody comes any more. Those who are there may still get away
    // somebody sets out for every cab, and when there is none now and then all the same
    const many = L.cabs.length, draw = () => now + (many ? (this.between(T.next) * HASTE[s.busy]) / (1 + CROWD * (many - 1)) : this.between(T.quiet) * HASTE[s.busy]);
    if (L.folk.length >= Math.max(many, s.busy > 1 ? 2 : 1)) L.next = 0;
    else if (!L.next) L.next = draw();
    else if (many && !L.soon) L.next = Math.min(L.next, draw());
    L.soon = many > 0;
    if (L.next && now >= L.next) this.come(L, now), (L.next = 0);
    const first = L.cabs.find((q) => by.has(q.id)), c = first && by.get(first.id), f = L.folk.findIndex((o) => o.at <= now);
    if (f < 0 || !c || now - first.since < T.settle || Math.abs(c.v) >= STILL) return;
    const [{ n, seed, at }] = L.folk.splice(f, 1);
    L.cabs = L.cabs.filter((q) => q !== first);
    L.given.push({ id: c.id, n, seed, at, x: c.x, z: c.z, until: now + T.board });
  }
  /** Does this one wait in one of the queues, or for somebody who is walking over? */
  waits(id) {
    for (const L of this.live.values()) if (L.cabs.some((q) => q.id === id) || L.given.some((g) => g.id === id)) return true;
    return false;
  }
  /** What a driver at this place gets to see: [[key, the cabs in line, [n, seed, when they arrive] of those who wait, [cab, n, seed] of those who walk to one]]. of(id): what a cab is called there. */
  near(x, z, of = (id) => id) {
    const out = [];
    for (const s of this.list) {
      const L = this.live.get(s.key);
      if (!L || Math.abs(s.x - x) > NEAR || Math.abs(s.z - z) > NEAR || !(L.cabs.length + L.folk.length + L.given.length)) continue;
      out.push([s.key, L.cabs.map((q) => of(q.id)), L.folk.map((f) => [f.n, f.seed, Math.round(f.at)]), L.given.map((g) => [of(g.id), g.n, g.seed])]);
    }
    return out;
  }
  save() {
    return { n: this.n, live: [...this.live] };
  }
  /** Goes on from there. Everybody has just been cut off, and is back in a moment. */
  load(was) {
    const now = this.now();
    this.n = was.n;
    this.live = new Map(was.live.map(([key, L]) => [key, { ...L, seen: now, cabs: L.cabs.map((q) => ({ ...q, seen: now })), given: L.given.map((g) => ({ ...g, until: now + T.board })) }]));
  }
}
