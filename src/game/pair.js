// Two who get in together. Who they are and what they say is in pairs.js. Here: which ride is theirs, how the second of them walks along, and whose turn it is to speak.
// For everything else, the fare, the way, the stars and a driver who talks to them, they are one passenger: the first of the two, with the other one as `mate`.
import * as THREE from 'three';
import { walk } from '../actors/gait.js';
import { look } from '../actors/people.js';
import { dayAt } from './season.js';
import { CHILDREN, NAMES, PAIRS, voiceOf } from './pairs.js';
import { open } from './workshop.js';

export const OFTEN = 1 / 25, FROM = 4; // of all who wait at the kerb, and rides before the first of them: a beginner has enough to listen to
const APART = 2; // rides, counted from the start of one with two to that of the next
const FIRST = 9, LEAST = 22, MOST = 50, SEIZED = 8; // seconds until the first talk after they have sat down, and from one to the next: spread over the way that is left. What waits for its moment may follow sooner
const NEAR = 200, PACE = 7; // metres before the end where they fall silent, and metres a second that a cab makes with lights and all
const KEEPS = 12; // seconds after which nobody takes up again what they were saying when something came in between
const PLEASED = 0.4; // of a mood, for a driver who answers them
const TALL = 1.75; // metres, of the figure on the pavement at size 1 (people.js)
const HAND = 0.2; // of a raised arm: that of a child whose hand is held
const GAP = { child: 0.42, grown: 0.58 }, ASIDE = 0.95, FAST = 4.6; // metres between the two, and that the first steps back from the door for the second; m/s
const STEPS_OUT = 0.9, TRAILS = 45, FAR = 120; // seconds until the second gets out as well, and how long and how many metres off we still see to it that they stay together
const DAY = 86400e3, ATHENS = 2 * 3600e3;
const GREY = [0x7f7b76, 0xb8b4ae], BROWN = [0x120d0a, 0x20150e, 0x32241a, 0x5a3f25], BRIGHT = [0xb3261e, 0x1e5fa8, 0xd8a31f, 0x2f7d4f, 0x7a3f8c];
const TO_DRIVER = /(^|[^α-ωά-ώ])(σας|σάς|εσείς)([^α-ωά-ώ]|$)|[έάίύεασ]τε([^α-ωά-ώ]|$)/i;
/** Where no two of them go for a joke. The names of places in places.json. */
export const SOLEMN = /νεκροταφ|κοιμητ|νοσοκομ|φυλακ|δικαστ|ογκολογ/i;

const pick = (a) => a[Math.floor(Math.random() * a.length)];

/** What one of them looks like. */
function figure({ woman, old, child }) {
  let l;
  do l = look();
  while (l.kind[0] < 0.94 !== woman);
  l.hair = new THREE.Color(pick(old ? GREY : BROWN));
  if (!child) return l;
  const young = Math.min(1, Math.max(0.3, (1.78 - child) / 0.5));
  Object.assign(l, { young, size: (child / TALL) * (0.98 + 0.04 * Math.random()) });
  l.top = new THREE.Color(pick(BRIGHT));
  l.kind[2] = 0, l.kind[3] = pick([0, 1, 4]);
  return l;
}
const SMOKE = Object.fromEntries(NAMES.filter((id) => PAIRS[id].smoke).map((id) => [id, PAIRS[id].smoke.map(([, el]) => ({ el, en: '' }))]));

export class Pair {
  always = null; // one of NAMES, or 'any': all who wait are two, for whoever wants to see them (?pair in a debug build)
  was = -Infinity; // how many rides there had been when the last two got in
  lately = [];
  talk = null; // what they are saying: { R, left, all, ask, at, id }
  voice = null; // whose turn it is: { who, until, mute, across }
  left = null; // the two who have just got out: { p, wait, t }
  constructor(fares) {
    this.f = fares;
  }
  /** Two of them stand there now, instead of anybody else: the start of a hailer, or nothing. */
  next(luck = Math.random()) {
    const { f } = this, { clock, petrol, street } = f.g;
    if (f.hail.some((p) => p.pair)) return;
    if (this.always) return this.two(PAIRS[this.always] ? this.always : pick(NAMES));
    if (luck > OFTEN || f.done < FROM || f.stranger || f.done - this.was < APART || f.hail.some((p) => p.guest) || petrol?.low || street?.walkout?.on) return;
    const can = NAMES.filter((id) => this.out(id, clock) && !this.lately.includes(id));
    return can.length ? this.two(can[Math.floor((luck / OFTEN) * can.length) % can.length]) : undefined;
  }
  /** Whether these are about at this hour. */
  out(id, { hour, now }) {
    const { hours: [from, to], days } = PAIRS[id], { m, d } = dayAt(now), day = Math.floor((now + ATHENS) / DAY) % 7; // 1 January 1970 was a Thursday, which is 0
    return (from < to ? hour >= from && hour < to : hour >= from || hour < to) && (!days || (day !== 2 && day !== 3 && !(m === 1 && (d === 1 || d === 6)) && !(m === 12 && (d === 25 || d === 26))));
  }
  two(id) {
    const { who: [a, b], kin } = PAIRS[id], first = figure(a), second = figure(b);
    if (kin) second.skin = first.skin.clone(); // drawn apart, a grandmother and her grandson had no feature in common
    return { pair: id, voice: a.voice, woman: a.woman, old: a.old, tourist: false, look: first, mate: { on: false, look: second, child: !!CHILDREN[b.voice] && b.child < 1.4 } };
  }

  // ---- on foot
  /** Once in every picture. */
  update(dt) {
    for (const p of this.f.hail) if (p.pair) this.beside(p, dt, (p.stood ??= p.h));
    if (this.left) this.trails(dt);
  }
  put(m, x, z, h) {
    Object.assign(m, { x, z, h, phase: 0, stride: 0, umbrella: false, wave: 0, on: true, inside: false, wasX: x, wasZ: z });
    this.f.g.people.actors.push(m);
  }
  drop({ mate: m }) {
    if (!m?.on) return;
    m.on = false;
    this.f.g.people.actors = this.f.g.people.actors.filter((q) => q !== m);
  }
  /** The second keeps to the left of the first: a child's right hand is in their left one. */
  beside(p, dt, h = p.h) {
    const m = p.mate, gap = m.child ? GAP.child : GAP.grown, x = p.x + Math.sin(h) * gap, z = p.z - Math.cos(h) * gap;
    if (!m.on) return this.put(m, x, z, h);
    this.goes(m, x, z, dt, p.h);
    m.wave = m.child ? HAND : 0;
    m.umbrella = !m.child && p.umbrella;
  }
  /** One picture's worth of walking. h: where they look once they are there. Returns how far it still is. */
  goes(m, x, z, dt, h) {
    const dx = x - m.x, dz = z - m.z, d = Math.hypot(dx, dz), step = Math.min(d, Math.min(FAST, 1.4 + d * 1.5) * dt);
    if (d > 0) (m.x += (dx / d) * step), (m.z += (dz / d) * step);
    const to = d > 0.25 ? Math.atan2(dz, dx) : h ?? m.h;
    m.h += Math.atan2(Math.sin(to - m.h), Math.cos(to - m.h)) * Math.min(1, dt * 7);
    walk(m, dt);
    return d - step;
  }
  /** The cab waits for them. The second gets in first and moves over, for both come from the pavement and nobody walks round into the traffic. Where the first has to go until then, or nothing if that is the door. */
  door(p, dt) {
    const { f } = this, { car, people, sound } = f.g, m = p.mate;
    if (!m || m.inside) return null;
    const c = Math.cos(car.h), s = Math.sin(car.h), x = car.x - c * 0.75 - s * 1.35, z = car.z - s * 0.75 + c * 1.35, at = [x - s * ASIDE + c * 0.4, z + c * ASIDE + s * 0.4];
    if (!m.on) this.beside(p, 0);
    if (Math.hypot(at[0] - p.x, at[1] - p.z) > 1.2) return this.beside(p, dt), at;
    p.stride *= Math.exp(-dt * 8);
    m.wave = 0;
    if (this.goes(m, x, z, dt) < 0.35) (m.inside = true), (m.on = false), (people.actors = people.actors.filter((q) => q !== m)), sound.door();
    return at;
  }
  /** Whether the first has to wait at the door for the second. */
  waits(p) {
    return !!p.mate && !p.mate.inside && this.f.wait < 14;
  }
  /** The first of them has got out. */
  leave(p) {
    const { car } = this.f.g, c = Math.cos(car.h), s = Math.sin(car.h);
    if (this.left) this.drop(this.left.p);
    this.left = { p, wait: STEPS_OUT, t: 0, at: [car.x - c * 0.75 - s * 1.35, car.z - s * 0.75 + c * 1.35, car.h + Math.PI / 2] };
    this.voice = null;
    if (this.talk?.left.length) this.queue(this.talk); // the end of a goodbye
  }
  trails(dt) {
    const L = this.left, { people, car } = this.f.g, { p } = L;
    if ((L.wait -= dt) > 0) return;
    if (!p.mate.on) this.put(p.mate, ...L.at);
    const off = Math.hypot(p.x - car.x, p.z - car.z), there = people.walkers.includes(p) || people.actors.includes(p); // whoever has gone in at a door is in neither
    if (!there || off > FAR || ((L.t += dt) > TRAILS && off > 60)) return this.drop(p), void (this.left = null);
    this.beside(p, dt);
  }

  // ---- in the cab
  /** They have got in. was: the same ride, before the page was closed. */
  board(R, was) {
    const { f } = this, id = R.p.pair;
    this.talk = this.voice = null;
    this.was = f.done;
    this.lately = [...this.lately, id].slice(-3);
    R.pair = was?.pair ?? { said: [], at: FIRST };
    if (was) return;
    f.g.record.note('pair', { who: id });
    this.tells(R, PAIRS[id].enter);
    this.fetch(R, [...PAIRS[id].enter, ...PAIRS[id].bump, ...PAIRS[id].talks[0].say]);
  }
  /** Turns that will be heard soon. */
  fetch(R, turns) {
    const { sound } = this.f.g;
    for (const [who, text] of turns) if (sound.recorded(text, voiceOf(R.p.pair, who))) sound.preload([text], voiceOf(R.p.pair, who));
  }
  /** Who the driver talks to: the first of them, who knows who sits beside them. */
  person(R) {
    const [a, b] = PAIRS[R.p.pair].who;
    return { is: a.voice, name: a.name, about: `${a.about}. In the back with you: ${b.name}, ${b.about}${R.p.mate.child ? '. A child is listening: nothing frightening or crude' : ''}`, facts: [] };
  }
  /** Several turns, one after the other. ask: the question that they end in, id: of the talk. */
  tells(R, turns, { ask, id } = {}) {
    this.talk = { R, left: [...turns], all: turns.length, ask, id, at: R.t };
    this.queue(this.talk);
  }
  queue(T) {
    for (const turn of T.left) this.f.queue.push(Object.assign([], { of: T, turn: () => this.says(T, turn) }));
  }
  /** The same at once, whatever they were saying. keep: as in say() of fares.js, for the first of them. Returns the seconds that one takes. */
  now(R, turns, keep) {
    const { f } = this;
    this.lets();
    f.hold();
    const T = (this.talk = { R, left: [...turns], all: turns.length, at: R.t }), secs = this.says(T, T.left[0], keep);
    this.queue(T);
    return secs;
  }
  says(T, [who, text], keep) {
    const { f } = this, { sound } = f.g, { R } = T, P = PAIRS[R.p.pair].who[who], secs = sound.recorded(text, P.voice) ? sound.say(text, P.voice, undefined, keep) : 0;
    T.left.shift(), (T.at = R.t);
    f.show(text, who ? 'two' : undefined);
    f.hush = Math.max(f.hush, secs + 0.4);
    if (f.ride === R) f.talk.note('p', who ? `${P.name}: ${text}` : text);
    this.voice = { who, until: f.t + f.hush, mute: !secs, across: !TO_DRIVER.test(text) };
    if (T.left.length) return secs;
    if (T.ask && f.ride === R) this.asks(R, T.ask);
    if (this.talk === T) this.talk = null;
    return secs;
  }
  /** One of them answers the driver in a live voice, or nobody any more. */
  live(turn, n) {
    if (turn) this.voice = { who: turn.who, until: Infinity, mute: turn.dumb, across: n > 0 && !TO_DRIVER.test(turn.text) };
    else if (this.voice?.until === Infinity) this.voice = null;
  }
  asks(R, { ask, yes, first, second }) {
    this.f.rare.question(R, { answers: ask.map(([mine]) => [mine]), yes, first, second }, (i) => { R.mood += PLEASED, this.tells(R, ask[i][1]); }, { to: R.p.pair, late: 30 });
  }
  /** Leaves off. A talk of which nobody has heard a word can still come later. */
  lets() {
    const T = this.talk;
    this.talk = null;
    if (T?.id && T.left.length === T.all) T.R.pair.said = T.R.pair.said.filter((id) => id !== T.id);
  }
  // ---- on the way
  ride(R, d) {
    const { f } = this, S = R.pair, T = this.talk;
    if (f.talk.busy) S.at = Math.max(S.at, R.t + 8); // the driver has something to say to them
    if (T && /thinking|answering/.test(f.talk.state)) return this.lets(); // and has said it: what the two were at is over
    if (T) {
      if (f.queue.some((q) => q.of === T)) return;
      if (R.t - T.at > KEEPS || d < NEAR) this.lets(); // directions came in between, or the wireless
      else if (open(f, R)) this.queue(T);
      return;
    }
    if (d < NEAR || !open(f, R)) return;
    const left = PAIRS[R.p.pair].talks.filter((l) => !S.said.includes(l.id)), c = f.scene();
    const l = (S.said.length && R.t > S.last + SEIZED && left.find((q) => q.when?.(c))) || (R.t >= S.at && left.find((q) => !q.when));
    if (!l) return;
    S.said.push(l.id);
    S.last = R.t;
    S.at = R.t + Math.min(MOST, Math.max(LEAST, (R.left - NEAR) / PACE / left.length));
    this.tells(R, l.say, { ask: l.ask && l, id: l.id });
    this.fetch(R, [...l.say, ...(l.ask ?? []).flatMap((a) => a[1])]);
    const next = left.find((q) => q !== l && !q.when);
    if (next) this.fetch(R, next.say);
  }
  /** What they say to the first crash, or nothing: after that they cry out like anybody. */
  crash(R) {
    if (R.pair.hit) return null;
    R.pair.hit = true;
    return PAIRS[R.p.pair].bump;
  }
  /** A wrong way, the first time. Whether they have said something to it. */
  lost(R) {
    if (R.pair.lost || this.f.talk.busy) return false;
    R.pair.lost = true;
    this.now(R, PAIRS[R.p.pair].lost);
    return true;
  }
  /** What is said to a cigarette with a child in the cab, for Loose.remark, or nothing: then what everybody says. */
  smoke(R) {
    return (R?.p.pair && SMOKE[R.p.pair]) || null;
  }
  bye(R) {
    return PAIRS[R.p.pair].bye;
  }
  /** What the two faces do just now, for passenger.js. mouth: how loud it is that is being heard, 0 to 1. */
  faces(mouth) {
    const { f } = this, { sound } = f.g, V = this.voice && f.t < this.voice.until ? this.voice : null;
    if (!V) return [{ voice: mouth }, { voice: 0, beside: !!sound.speaking && !sound.listening }];
    const loud = V.mute ? Math.max(0, Math.sin(f.t * 13) * Math.sin(f.t * 4.7 + 1)) * (V.until - f.t > 0.9 ? 1 : 0) : mouth; // while the voices are off there is only the line to read, and one should still see whose it is
    return [0, 1].map((i) => (i === V.who ? { voice: loud, beside: V.across } : { voice: 0, beside: true }));
  }
}
