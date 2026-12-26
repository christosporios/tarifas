// What a ride leaves behind for the short video that its driver may make of it (src/clip): the talk, with its sound, the last of the road, and the whole way on the map. Without a talk it is the best moment of
// the drive: the hardest crash, or where it went fastest.
// All of it stays in the memory of this tab until the next passenger gets in, and nobody else gets to hear or see it.

export const LONG = 30; // seconds of talk in a clip
const GOOD = 1.6; // marks, 0 to 3 (worth in tales.js), that the best of it has to have ...
const FAIR = 0.8; // ... and what belongs to it, before and after
const KEPT = 90; // seconds of sound that stay in memory
const RATE = 16000; // of the driver's microphone
const ROAD = 36, STEP = 0.1; // seconds of road, and how often we look
const STAND = 1.5; // of a cab that stands we keep so many seconds
const BEFORE = 3, AFTER = 5; // seconds of road around the best moment
const FAST = 8, HARD = 3; // m/s: slower than that there is nothing to see, on the road and in a crash
const SEEN = 170; // metres: the cars that are kept with it
const SOME = 25; // places, 200 metres: a film of only the map needs that much
const APART = 8, MOST = 2000; // metres between two places of the way on the map, and how many of them are kept

/** One line. who: p or d, the passenger or the driver. sound: pieces, one after the other, `gap` seconds apart. */
const line = (who, text, sound = [], gap = 0) => ({ who, text, sound, gap });
const secsOf = (s) => s.duration ?? s.length / RATE;
export const seconds = (l) => l.sound.reduce((n, s) => n + secsOf(s) + l.gap, 0);

/** The microphone's pieces in one, without the silence before the first word and after the last. */
export function trim(pieces) {
  const all = new Int16Array(pieces.reduce((n, p) => n + p.length, 0)), W = RATE / 50, loud = [];
  let n = 0;
  for (const p of pieces) all.set(p, n), (n += p.length);
  for (let i = 0; i + W <= all.length; i += W) {
    let sum = 0;
    for (let k = i; k < i + W; k++) sum += all[k] * all[k];
    loud.push(Math.sqrt(sum / W));
  }
  const least = Math.max(...loud, 0) * 0.08, from = loud.findIndex((v) => v > least), to = loud.findLastIndex((v) => v > least);
  return from < 0 ? all.slice(0, 0) : all.slice(Math.max(0, from - 7) * W, (to + 10) * W);
}

export class Tape {
  constructor() {
    this.clear();
  }
  /** Whether this browser could make a clip at all. Otherwise nothing is kept. */
  on = false;
  short = false; // whether a ride without a talk gets a film too, of about ten seconds. In the game it does, for everybody: half of the players had it for a day, 13 of 393 of them sent something and 5 of the 368 others, and no more of them left (26 Dec 2026)
  flat = false; // on a phone that has no memory for the street only the way is kept, for a film of the map
  good = GOOD;
  clear() {
    this.takes = []; // what the driver said, with what came before and after it
    this.last = this.now = null; // the passenger's last line, and the exchange that is going on
    this.fresh = this.bad = false; // whether that line brought up something new, and whether there was anything in this ride that nobody should send around
    this.n = 0;
    this.road = [];
    this.way = [];
    this.at = this.wait = this.stood = 0;
    this.peak = null;
  }
  /** The passenger says something that is recorded. Returns where its sound goes, if it belongs to the talk: directions do not. */
  says(text, asks) {
    if (!this.on || !(this.now || asks)) return;
    const l = line('p', text, [], 0.1);
    this.put(l, asks);
    return l.sound;
  }
  /** One more line of the passenger's. */
  put(l, asks) {
    if (!this.on) return;
    if (this.now) this.now.after.push(l);
    else (this.last = l), (this.fresh = !!asks);
  }
  /** The driver has said something, and an answer is on its way. */
  heard(text, pieces) {
    this.now = null;
    this.n++;
    if (!this.on || !pieces) return;
    this.now = { n: this.n, before: this.last, fresh: this.fresh, mine: line('d', text, [trim(pieces)]), after: [], worth: 0 };
    this.fresh = false;
    return this.now;
  }
  /** What the marks say about the last thing that was said. */
  mark(worth, mean) {
    const t = this.now ?? this.takes.at(-1);
    if (t) t.worth = Math.max(t.worth, worth);
    if (mean) (this.bad = true), (this.takes = []);
  }
  /** The answer has been heard to its end. A recording may still be on its way into its line. */
  done(take) {
    if (!take || take !== this.now) return;
    this.now = null;
    this.last = take.after.at(-1) ?? null;
    if (this.bad) return;
    this.takes.push(take);
    this.thin();
  }
  /** Something else came in between. */
  stop() {
    this.now = null;
  }
  /** Lets go of what will not be in the clip. */
  thin() {
    const best = this.best() ?? [], of = (t) => seconds(t.mine) + t.after.reduce((n, l) => n + seconds(l), 0);
    let all = this.takes.reduce((n, t) => n + of(t), 0);
    for (const t of this.takes.slice(0, -1)) {
      if (all <= KEPT) break;
      if (best.includes(t)) continue;
      this.takes.splice(this.takes.indexOf(t), 1);
      all -= of(t);
    }
  }
  /** The exchange with the best marks, and its neighbours as long as they are about the same thing and there is room. */
  best() {
    const T = this.takes.filter(whole), fits = (a, b) => lengthOf(linesOf(T.slice(a, b + 1))) <= LONG;
    let from = -1;
    T.forEach((t, i) => t.worth >= this.good && t.worth >= (T[from]?.worth ?? 0) && fits(i, i) && (from = i));
    if (from < 0) return null;
    for (let to = from; ; ) {
      const before = !T[from].fresh && T[from - 1]?.n === T[from].n - 1 && fits(from - 1, to) ? T[from - 1].worth : -1, after = T[to + 1]?.n === T[to].n + 1 && !T[to + 1].fresh && fits(from, to + 1) ? T[to + 1].worth : -1;
      if (Math.max(before, after) < Math.min(FAIR, this.good)) return T.slice(from, to + 1);
      if (after >= before) to++;
      else from--;
    }
  }
  /** What the clip is made of, or null: { lines, road, way }. */
  cut() {
    const takes = !this.bad && this.best();
    return takes && this.road.length > 1 ? { lines: linesOf(takes), road: this.road, way: this.way, worth: takes.reduce((n, t) => Math.max(n, t.worth), 0) } : null;
  }

  /** The same for a ride without a talk. bye: the passenger's last line, for one in which nothing happened. */
  quick(bye) {
    const { peak, way } = this;
    if (!this.short || this.bad) return null;
    if (this.flat) return this.road.length && way.length > SOME ? { flat: true, road: this.road, way } : null;
    return this.on && peak?.road.length > 1 ? { peak: { ...peak, line: peak.force ? peak.line : bye }, road: peak.road, way } : null;
  }
  /** Something to look at has just happened, `ago` seconds ago. The best of it stays. what: { worth, force, line, meter }: line is what the passenger said to it, and force how hard it was if it was a crash. */
  moment(ago, what) {
    if (!this.on || !this.short || what.force < HARD || what.worth <= (this.peak?.worth ?? 0)) return;
    const at = this.at - ago;
    this.peak = { ...what, at, road: this.road.filter((p) => p.t > at - BEFORE) };
  }

  /** Where the ride has been, from its first metre: [x, z], [x, z], ... */
  trace({ x, z }) {
    const last = this.way.at(-1);
    if (last && Math.hypot(x - last[0], z - last[1]) < APART) return;
    this.way.push([x, z]);
    if (this.way.length > MOST) this.way = this.way.filter((_, i) => i % 2 === 0);
  }
  /** The road as it was driven, with the cars that were there: all() has them. time: the traffic lights' clock. talk: whether this may become a film of a talk, which needs more of it. */
  drive(dt, car, all, time, talk) {
    if (!(this.on ? talk || this.short : this.flat && this.short)) return;
    this.stood = Math.abs(car.v) < 0.3 ? this.stood + dt : 0;
    if (this.stood > STAND) return;
    this.at += dt;
    if ((this.wait -= dt) > 0) return;
    this.wait = STEP;
    const near = this.flat ? [] : all().filter((c) => Math.abs(c.x - car.x) < SEEN && Math.abs(c.z - car.z) < SEEN);
    const { x, z, h, v, steer, accel, lateral, travel, gear, rpm, braking, deck = 0 } = car;
    const now = { t: this.at, time, x, z, h, v, steer, accel, lateral, travel, gear, rpm, deck, braking: !!braking, cars: near, moves: Float32Array.from(near.flatMap((c) => [c.x, c.z, c.h, c.v, c.brake || 0, c.blink || 0, c.deck || 0])) }, room = talk ? ROAD : BEFORE + 1;
    this.road.push(now);
    if (this.road.length > (1.3 * room) / STEP) this.road = this.road.filter((p) => p.t > this.at - room);
    if (this.peak && this.at < this.peak.at + AFTER) this.peak.road.push(now);
    const fast = car.v / 100; // always less than any crash
    if (car.v > FAST && fast > (this.peak?.worth ?? 0) + 0.003) this.moment(0, { worth: fast });
  }
}

export const PAUSE = 0.35; // seconds between two people. What they thought in the meantime is left out
const lengthOf = (lines) => lines.reduce((n, l) => n + seconds(l) + PAUSE, 0);
/** Whether everything that was said can be heard too. read: a line that somebody had to read, as there was no voice for it. */
const whole = (t) => t.mine.sound[0].length > 0 && t.after.some((l) => l.sound.length) && !t.after.some((l) => l.read && !l.sound.length);
/** The lines of some exchanges in a row, with the question that they began with if there is room for it. */
export function linesOf(takes) {
  const all = takes.flatMap((t, i) => [...(t.before && (!i || t.fresh) ? [t.before] : []), t.mine, ...t.after]).filter((l) => l.sound.length);
  return all[0]?.who === 'p' && lengthOf(all) > LONG ? all.slice(1) : all;
}
