// Whoever brings somebody along who is no passenger: a dog, so far (`brings` in guests.js). At the door they ask whether it may come too, and what they offer for it is paid with the fare.
// A no costs nothing: they thank and walk on. Here is also where the dog goes, on the pavement and after the ride. How it looks is in src/actors/dog.js.
import { means } from './answers.js';
import { SECOND } from './dog.js';
import { GUESTS } from './guests.js';
import { plain } from './out.js';
import { room } from './space.js';

// Where they ask and the dog sits beside them, metres ahead of the middle of the cab and to its right: [they, the dog]. In the first the driver sees both, further back the pillar and the door hide them, and further
// ahead the bonnet hides the dog. Where a parked car or a scooter stands the next one is taken, and the last are before the bonnet, where there is always room
export const ASKS = [
  ...[[2.6, 1.75], [3.2, 1.9], [2.2, 1.6], [3.8, 1.9], [2.6, 2.3], [1.6, 1.6]].flatMap(([u, v]) => [[0, 0.5], [0.75, 0.15], [-0.45, 0.6], [0.5, 0.65], [-0.75, 0.05]].map(([a, b]) => [[u, v], [u + a, v + b]])),
  ...[1, 0.5].flatMap((v) => [[[3.3, v], [3.3, v - 0.75]], [[3.3, v], [4, v - 0.2]]]),
];
export const ASIDE = [[-0.35, 2.3], [0.15, 2.1], [0.5, 1.8], [-1.7, 2.1], [0.9, 1.55], [1.4, 1.45], [-2.3, 1.5], [2.6, 1.75], [-3, 1], [3.3, 1], [3.3, 0.3]]; // where they step back to from the door, for the dog to get in first
export const ROOM = [0.28, 0.36]; // metres round somebody who stands, and round a dog that sits
const LANE = 1.25; // metres to the right of the middle of the cab: past whatever is parked beside it the dog runs along the doors
const SETTLED = 0.4; // metres that the cab may still roll before they choose another place
const PATIENCE = 16; // seconds for the answer: it takes a while to hear the question, and there are two to look at
const HEEL = [[0.52, -0.12], [-0.52, -0.12], [0.35, -0.65], [-0.35, -0.65], [0, -0.85], [0, 0.8]], SWAPS = 1; // where it keeps, metres to their left and ahead of them, and seconds until it goes to another side again
const FAST = 4.6, NEAR = 0.3; // m/s, and metres from the door
const FOLLOWS = 0.8, TRAILS = 45, FAR = 120; // seconds until it jumps out after them, and how long and how many metres off we still see to it that they stay together
const GREETS = 16; // metres from a cab that stops for them, where it barks once
const BARKS = [45, 95], HORN = 6, QUIET = 0.4; // seconds from one bark for no reason to the next, from one answer to the horn to the next, and after the last word that somebody has said
const PANTS = [14, 30];
const HARD = -6, SORRY = 9; // m/s² of braking at which it whines, and seconds until it does so again
const SHAKES = [2.5, 0.7]; // seconds after it has got in, and out, until it shakes itself
const OPENS = /^(ας ερθ\S*|να ερθ\S*|ελατε|περαστε|μπειτε|ανεβ\S*|χωρα\S*|εννοειται|ευχαριστωσ|μετα χαρασ|λατρευω|αγαπαω|τον? παιρν\S*|παιρνω)( |$)/;
const MINDS = /(^| )(δεν|δε) (με |μασ |θα με )?(πειραζ\S*|ενοχλ\S*)|(^| )(κανενα προβλημα|(δεν|δε) (εχω|υπαρχει) (κανενα )?προβλημα)/; // a no that is a yes
const ALONE = /(^| )(χωρισ (τον?|το) (σκυλ\S*|μπαμπη)|μονο (εσεισ|εσασ)|αλλεργ\S*|λερων\S*|τριχεσ|απαγορευ\S*|(δεν|δε) (τον? )?(παιρν\S*|γινεται|μπορω))( |$)/;
const yes = means(OPENS);

/** What the driver says to the question: true, false, or undefined if it is neither. */
export function takes(text, says) {
  const t = plain(text);
  return ALONE.test(t) ? false : MINDS.test(t) ? true : yes(text, says);
}

const between = ([a, b]) => a + Math.random() * (b - a), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

export class Brought {
  asked = null; // the question at the door: { p, q }
  refused = new Set(); // whom this driver has sent away since the page was opened
  left = null; // the two who have just got out, or walk on: { p, wait, t }
  next = 30;
  pant = 10;
  horn = -Infinity;
  sorry = -Infinity;
  constructor(fares) {
    this.f = fares;
  }
  of(p) {
    return GUESTS[p?.guest]?.brings;
  }

  // ---- on foot
  /** Once in every picture. */
  update(dt) {
    const { f } = this, { car } = f.g;
    for (const p of f.hail) {
      if (!this.of(p)) continue;
      if (!p.dog) f.g.sound.dog?.();
      if (p.dog?.in) p.dog = null; // the cab has driven off with the door open
      this.heel(p, dt);
      if (!p.greeted && Math.hypot(p.x - car.x, p.z - car.z) < GREETS) (p.greeted = true), this.bark(p.dog);
    }
    if (this.asked) this.stands(this.asked.p, dt);
    if (this.asked && (f.state !== 'boarding' || f.p !== this.asked.p)) f.answers.drop(this.asked.q), (this.asked = null);
    if (this.left) this.trails(dt);
    for (const d of new Set([...f.hail, f.p, this.left?.p].map((p) => p?.dog))) if (d) d.barks += dt;
  }
  /** Whoever asks has stopped walking, and looks at the driver. Near the place is enough to begin (fares.js), but beside a parked car the last step counts. */
  stands(p, dt) {
    const { car } = this.f.g, c = Math.cos(car.h), s = Math.sin(car.h), [u, v] = this.stops.asks[0], dx = car.x + c * u - s * v - p.x, dz = car.z + s * u + c * v - p.z, far = Math.hypot(dx, dz), step = far > 1 ? 0 : Math.min(1, (0.8 * dt) / (far || 1));
    (p.x += dx * step), (p.z += dz * step);
    p.stride *= Math.exp(-dt * 8);
    p.h += wrap(Math.atan2(car.z - p.z, car.x - p.x) - p.h) * Math.min(1, dt * 6);
  }
  /** How much room there is somewhere. */
  room(x, z) {
    const { city, traffic } = this.f.g;
    return room(city, x, z, traffic?.cars);
  }
  /** It keeps to their left, or to another side where that is the road or something stands there, and looks at the cab. at: where else it sits. */
  heel(p, dt, at) {
    const { car, nav } = this.f.g, c = Math.cos(p.h), s = Math.sin(p.h), by = (k) => [p.x + s * HEEL[k][0] + c * HEEL[k][1], p.z - c * HEEL[k][0] + s * HEEL[k][1]];
    const fits = (k) => { const [x, z] = by(k); return (this.room(x, z) >= ROOM[1] ? 2 : 0) + (nav.offRoad(x, z) ? 1 : 0); };
    let side = p.dog?.side ?? 0, since = (p.dog?.since ?? SWAPS) + dt;
    if (!at && since >= SWAPS) {
      const all = HEEL.map((_, k) => fits(k)), best = Math.max(...all);
      if (all[side] < best) (side = all.indexOf(best)), (since = 0);
    }
    const [x, z] = at || by(side), d = (p.dog ??= { x, z, h: p.h, barks: 99, glad: 0.4 });
    d.side = side, d.since = since;
    d.on = true;
    this.goes(d, x, z, dt, p.h);
    d.looks = Math.atan2(car.z - d.z, car.x - d.x);
  }
  /** One picture's worth of its way. h: where it turns once it is there. Returns how far it still is. */
  goes(d, x, z, dt, h) {
    const dx = x - d.x, dz = z - d.z, far = Math.hypot(dx, dz);
    if (far > 8) return Object.assign(d, { x, z, h }), 0; // somebody has been put elsewhere, and it does not race after them through the houses
    const step = far < 0.12 ? 0 : Math.min(far, Math.min(FAST, 1.2 + far * 2) * dt);
    if (step) (d.x += (dx / far) * step), (d.z += (dz / far) * step);
    d.h += wrap((far > 0.25 ? Math.atan2(dz, dx) : h) - d.h) * Math.min(1, dt * 8);
    return far - step;
  }

  // ---- at the door
  /** The first of those places beside the cab with room for everybody in it, or else the one with the most. */
  free(places, by) {
    let best = null, most = -Infinity;
    for (const at of places) {
      const spare = Math.min(...at.map((q, k) => this.room(...by(q)) - ROOM[k]));
      if (spare > most) (best = at), (most = spare);
      if (spare >= 0) break;
    }
    return best;
  }
  /** Where they have to stand to ask, and then until the dog is in, or nothing if that is the door. */
  door(p, dt) {
    if (!this.of(p)) return null;
    if (p.dog?.in) return null;
    const { f } = this, { car, sound } = f.g, c = Math.cos(car.h), s = Math.sin(car.h), by = ([u, v]) => [car.x + c * u - s * v, car.z + s * u + c * v];
    if (!(this.stops?.p === p && Math.hypot(this.stops.x - car.x, this.stops.z - car.z) < SETTLED)) this.stops = { p, x: car.x, z: car.z, asks: this.free(ASKS, by), aside: this.free(ASIDE.map((q) => [q]), by)[0] };
    const { asks, aside } = this.stops;
    if (!p.comes) {
      const at = by(asks[0]);
      this.heel(p, dt, Math.hypot(at[0] - p.x, at[1] - p.z) < 1.5 && by(asks[1]));
      return at;
    }
    const d = p.dog, [x, z] = by([-0.75, 1.35]), at = by(aside);
    if (!p.aside && Math.hypot(at[0] - p.x, at[1] - p.z) > 1.2) return this.heel(p, dt), at;
    p.aside = true;
    d.glad = 1, d.looks = NaN;
    const u = (d.x - car.x) * c + (d.z - car.z) * s, v = (d.z - car.z) * c - (d.x - car.x) * s, way = [0.25, 0.5, 0.75].some((k) => this.room(d.x + (x - d.x) * k, d.z + (z - d.z) * k) < 0.15);
    if (way && v > LANE + 0.2 && u > 0) return this.goes(d, ...by([u, LANE]), dt, car.h - Math.PI / 2), at;
    if (this.goes(d, x, z, dt, car.h - Math.PI / 2) < NEAR) (d.in = true), (d.on = false), sound.door();
    return at;
  }
  /** Whether they stay at the door: because they have something to ask, wait for the answer, or the dog is not in yet. */
  waits(p) {
    if (!this.of(p)) return false;
    if (!p.comes && !p.refused && !this.asked) this.asks(p);
    if (p.comes && this.f.wait > 14) p.dog.in = true, p.dog.on = false; // whatever keeps it, nobody waits at the kerb for good
    return !p.dog?.in || this.f.hush > 0;
  }
  /** Who it is that asks, with the dog, for the driver's head to turn to (main.js). */
  get shows() {
    const p = this.asked?.p;
    return p ? { x: (p.x + p.dog.x) / 2, z: (p.z + p.dog.z) / 2 } : null;
  }
  asks(p) {
    const { f } = this, { ask, again, answers } = this.of(p);
    this.say(p, ask);
    f.g.sound.preload(answers.map((a) => a[1]), p.voice);
    f.g.hud.prompt('');
    this.asked = { p, q: f.answers.ask({ to: p.guest, says: answers.map((a) => a[0]), silent: 1, secs: PATIENCE, window: true, hears: takes, again: () => this.say(p, again), give: (i) => this.answer(p, i) }) };
  }
  answer(p, i) {
    const { f } = this;
    this.asked = null;
    this.say(p, this.of(p).answers[i][1]);
    f.g.record.note('brings', { who: p.guest, comes: !i });
    if (!i) return void ((p.comes = true), (f.wait = 0));
    p.refused = true;
    this.refused.add(p.guest);
    f.state = 'free', f.wait = 0;
    f.drop(p);
    f.walksOff(p);
    this.follows(p, 0);
  }
  say(p, line) {
    const { f } = this, secs = f.g.sound.say(line, p.voice);
    f.show(line);
    f.hush = Math.max(f.hush, secs + 0.4);
  }

  // ---- in the cab, and after it
  /** They have got in. was: the same ride, before the page was closed. */
  board(R, was) {
    const is = this.of(R.p);
    if (!is) return;
    R.p.dog = { barks: 99, glad: 0.3, in: true, on: false };
    if (!was) R.extra = is.extra;
    this.next = between(BARKS), (this.pant = between(PANTS));
    this.shake = was ? Infinity : SHAKES[0];
  }
  ride(R, dt) {
    const { dog } = R.p, { f } = this, { car, sound } = f.g;
    if (!dog) return;
    this.next -= dt, this.pant -= dt, this.shake -= dt;
    if (sound.h && f.t > this.horn + HORN) (this.horn = f.t), this.bark(dog);
    if ((car.hits?.length || car.accel < HARD) && f.t > this.sorry + SORRY) (this.sorry = f.t), sound.dog?.('whine');
    const quiet = f.hush < -QUIET && !f.talk.busy && !f.asking && !f.queue.length && !sound.listening;
    if (!quiet) return;
    if (this.shake < 0) (this.shake = Infinity), sound.dog?.('shake');
    else if (this.next < 0) (this.next = between(BARKS)), this.bark(dog);
    else if (this.pant < 0) (this.pant = between(PANTS)), sound.dog?.('pants');
  }
  bark(dog) {
    const twice = Math.random() < 0.5;
    dog.barks = 0, dog.twice = twice ? SECOND : 0;
    this.sounds(dog, twice ? 'barks' : 'bark');
  }
  sounds(dog, what) {
    const { car, sound } = this.f.g;
    if (dog.in) return sound.dog?.(what);
    const dx = dog.x - car.x, dz = dog.z - car.z, far = Math.hypot(dx, dz);
    sound.dog?.(what, far, Math.sin(Math.atan2(dz, dx) - (car.gaze ?? car.h)) * Math.min(0.8, far / 6));
  }
  /** They have got out, at the door behind the driver's seat or the one across from it. */
  leave(p) {
    if (p.dog) this.follows(p, FOLLOWS);
  }
  follows(p, wait) {
    const { car } = this.f.g, c = Math.cos(car.h), s = Math.sin(car.h);
    if (this.left) this.left.p.dog.on = false;
    this.left = { p, wait, t: 0, shake: wait ? SHAKES[1] : Infinity, at: [car.x - c * 0.75 - s * 1.35, car.z - s * 0.75 + c * 1.35, car.h + Math.PI / 2] };
  }
  trails(dt) {
    const L = this.left, { p } = L, { people, car } = this.f.g;
    if ((L.wait -= dt) > 0) return;
    if (p.dog.in) { const [x, z, h] = L.at; Object.assign(p.dog, { x, z, h, in: false, glad: 0.8 }); }
    const off = Math.hypot(p.x - car.x, p.z - car.z), there = people.walkers.includes(p) || people.actors.includes(p); // whoever has gone in at a door is in neither
    if (!there || off > FAR || ((L.t += dt) > TRAILS && off > 60)) return (p.dog.on = false), void (this.left = null);
    this.heel(p, dt);
    p.dog.looks = NaN;
    if ((L.shake -= dt) < 0) (L.shake = Infinity), this.sounds(p.dog, 'shake');
  }
}
