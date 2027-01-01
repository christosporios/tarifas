// Taxi ranks: cabs wait there for passengers, one behind the other, and passengers for cabs. Whoever was there first gets the next one, wherever in the row they stand: driving to the front gains nothing.
// The city server keeps the queues, so that everybody at a rank sees the same one; a page that is on its own keeps its own (src/street/piatsa.js). Neither streets nor pictures in here.
// (`rank` is what a driver has earned, see fares.js. So the places are called stands.)
import { ROADS } from '#here';
import { places } from './bays.js';

/** All of them: { key, busy: 0 to 2, x, z: the front of the queue, places: [{ x, z, h }] for one cab each, the first in line first }. key: the same in every version, as long as the place is. */
export const STANDS = (ROADS.stands || []).map((s) => ({ key: `${Math.round(s[1])} ${Math.round(s[2])}`, busy: s[0], x: s[1], z: s[2], places: places(s) }));
export const NEAR = 400; // metres: from so near a rank goes on living, and a driver hears of it
const HALF = 3.7, WIDE = 5.2, AHEAD = 11, BEHIND = 22; // metres from the middle of a place within which a cab stands at it, along the street and across: the lane beside it counts too; before the first place, and behind the last one: three more fit there
// (26 Dec 2026: with 2.1 across, a cab beside the places waited for nobody, and one that was first in line lost its turn as soon as a second one came. Who was there first decides, so whoever only waits at a red light there takes nothing from anybody.)
const SEEN = 120; // metres
const STILL = 0.5, OFF = 2.5, MOVED = 14; // metres a second of a cab that stands, and of one that drives off; metres from where it stood when somebody was sent to it

const S = 1000;
export const T = {
  walk: 14 * S, // whoever comes is seen for this long before they are there
  next: [18 * S, 55 * S], // until the next one sets out, as long as a cab waits for them
  quiet: [500 * S, 1000 * S], // and while none does
  stay: [60 * S, 120 * S], // whoever finds no cab there gives up after this long, once nobody sees them go (26 Dec 2026: before, somebody stood at nearly every rank in the centre, as there is always a driver in the neighbourhood, and hardly anybody ever had to wait)
  settle: 1.2 * S, // a cab has to stand for this long before anybody walks over to it
  board: 20 * S, // and they have to be in it after this long, or it is the next one's turn
  lost: 15 * S, // a driver whose line has been cut keeps the place for this long
  after: 60 * S, // a rank with nobody near it is forgotten after this long
};
const HASTE = [1.25, 1, 0.75]; // times as long, by how busy it is
const CROWD = 0.5; // how much sooner the next one comes for each cab more that waits
export const MANY = [0.1, 3, 4]; // now and then so many turn up together where no cab waits, and not one: how often, and from how many to how many. That is what drivers tell each other of
export const THERE = [0.08, 0.1, 0.15]; // how often somebody waits there already when a cab comes near, by how busy it is. Drivers stop three times as often where they see somebody: with 0.15 to 0.3, and `quiet` 3 to 7 minutes, 28 of 57 who stopped had their passenger at once (26 Dec 2026). The owner: a wait of 4 seconds is «way too low»; half a minute or a little more is meant for whoever is in the middle

const LONG = 8, FIRST = 5; // places: a rank with so many is one where everybody moves up, as at the airport, and there only the first few are served: nobody walks past twenty cabs
/** Is this the front of its rank? In a short one every place is. */
export const ahead = ({ places }, { x, z }) => places.length < LONG || places.slice(0, FIRST).some((p) => Math.hypot(x - p.x, z - p.z) < WIDE + 0.5);

/** Does a cab stand at this rank? anyhow: whichever way it looks. */
export function within({ places }, { x, z, h }, anyhow) {
  return places.some((p, i) => {
    const c = Math.cos(p.h), s = Math.sin(p.h), u = (x - p.x) * c + (z - p.z) * s, v = (z - p.z) * c - (x - p.x) * s;
    return Math.abs(v) < WIDE && u < (i ? HALF : AHEAD) && u > (i < places.length - 1 ? -HALF : -BEHIND) && (anyhow || Math.cos(h - p.h) > 0.6);
  });
}

export class Stands {
  /** now(): milliseconds. closed(x, z): is there a market or a march in this street?
      @param {{ now: () => number, chance?: () => number, closed?: (x: number, z: number) => boolean, list?: typeof STANDS }} o */
  constructor({ now, chance = Math.random, closed = () => false, list = STANDS }) {
    Object.assign(this, { now, chance, closed, list });
    /** By key, those that somebody is near: { cabs: [{ id, since, seen }] in line, folk: [{ n, seed, at }]: who waits or is on the way there and when they arrive, given: [{ id, n, seed, x, z, until }]: who walks to which cab, next: when the next one sets out, or 0, soon: because a cab waits for them, seen: when somebody was last near, held: see hold() } */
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
      if (near.length || now < L.held) L.seen = now;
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
      return c ? !c.ride && within(s, c) : now - q.seen < T.lost;
    });
    const waits = (id) => L.cabs.some((q) => q.id === id) || L.given.some((g) => g.id === id);
    const front = (c) => (c.x - s.x) * Math.cos(s.places[0].h) + (c.z - s.z) * Math.sin(s.places[0].h), come = near.filter((c) => !c.ride && Math.abs(c.v) < STILL && !waits(c.id) && within(s, c));
    for (const c of come.sort((a, b) => front(b) - front(a))) L.cabs.push({ id: c.id, since: now, seen: now }); // of two at once the one in front
    if (!L.cabs.length && !(now < L.held) && !near.some((c) => Math.hypot(c.x - s.x, c.z - s.z) < SEEN)) L.folk = L.folk.filter((f) => now < f.at + T.stay[0] + ((f.seed % 1000) / 1000) * (T.stay[1] - T.stay[0]));
    if (this.closed(s.x, s.z)) return void (L.folk = L.folk.filter((f) => f.at <= now)); // nobody comes any more. Those who are there may still get away
    // somebody sets out for every cab, and when there is none now and then all the same
    const many = L.cabs.length, draw = () => now + (many ? (this.between(T.next) * HASTE[s.busy]) / (1 + CROWD * (many - 1)) : this.between(T.quiet) * HASTE[s.busy]);
    if (L.folk.length >= Math.max(many, 1)) L.next = 0;
    else if (!L.next) L.next = draw();
    else if (many && !L.soon) L.next = Math.min(L.next, draw());
    L.soon = many > 0;
    if (L.next && now >= L.next) {
      const [often, least, most] = MANY, n = !many && this.chance() < often ? least + Math.floor(this.chance() * (most - least + 1)) : 1;
      for (let k = 0; k < n; k++) this.come(L, now + k * 2 * S);
      L.next = 0;
    }
    const first = L.cabs.find((q) => by.has(q.id) && ahead(s, by.get(q.id))), c = first && by.get(first.id), f = L.folk.findIndex((o) => o.at <= now);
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
  /** How many stand there and have no cab in line. */
  spare(key) {
    const L = this.live.get(key), now = this.now();
    return L ? Math.max(0, L.folk.filter((f) => f.at <= now).length - L.cabs.length) : 0;
  }
  /** Somebody has told the others of those who wait there (server/reports.ts): until then they do not give up, and the rank is not forgotten. */
  hold(key, until) {
    const L = this.live.get(key);
    if (L) L.held = until;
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
