// The city's clock. The hour and the weather are worked out from it alone, so every page has the same ones without being told.

// How long a day is there, and since when: [from this moment on, milliseconds that an hour takes]. Nothing else says so, and whatever has to do with the hour follows from here.
// For another length add a line, with a moment that is still to come, and never change one that has begun: at that moment it is as late as it was, on the same day, and only goes on slower or faster.
// Hours lie between the release and that moment, because a page that was opened before it does not know the line. When it is seven in the morning in the city nothing is under way that would have to begin anew: the police
// have gone home, and no street is closed yet. Which seven o'clock it is decides what time it is there when a real day begins: a day of forty minutes fits 36 times into one of ours, so it is the same every time.
const PACES = [
  [0, 50_000], // a day in twenty minutes
  [Date.UTC(2026, 11, 27, 4, 11, 40), 100_000], // in forty: twenty of light and twenty of night. From then on it is midnight there whenever an even hour begins outside, so a new year begins in the dark
];
const FIRST = 17; // the hour in the city at the moment 0

const LINES = []; // { from, hour: how long it takes, at: how many hours had passed in the city by then }
for (const [from, hour] of PACES) { const l = LINES.at(-1); LINES.push({ from, hour, at: l ? l.at + (from - l.from) / l.hour : FIRST }); }
const lineAt = (ms) => LINES.findLast((l) => ms >= l.from) ?? LINES[0];
/** All the hours that have passed in the city, and the moment at which it was so many. */
const passed = (ms) => { const l = lineAt(ms); return l.at + (ms - l.from) / l.hour; };
const when = (hours) => { const l = LINES.findLast((l) => hours >= l.at) ?? LINES[0]; return l.from + (hours - l.at) * l.hour; };

export const hourAt = (ms) => passed(ms) % 24;
/** The days of the city, counted from midnight to midnight, and the moment of an hour on one of them. An hour above 24 is one of the night after it. */
export const dayAt = (ms) => Math.floor(passed(ms) / 24);
export const momentOf = (day, hour) => when(day * 24 + hour);
/** Which night it is: one goes on until the next midday. */
export const nightAt = (ms) => Math.floor(passed(ms) / 24 - 0.5);
/** How many real minutes a day of the city takes. */
export const minutesOf = (ms) => (lineAt(ms).hour * 24) / 60_000;

const ROUND = 1020, WAVE = 437; // seconds: 17 and 7.3 minutes

/** Clouds and rain. Two slow waves that never meet the same way twice. Once in every round of the slower one the clouds are thick enough for a shower of up to three minutes. Only every other time it comes, the rest just drift by: it rains a fourteenth of the time. */
export function skyAt(ms) {
  const s = ms / 1000, t = s * 2 * Math.PI, w = Math.sin(t / ROUND) + 0.7 * Math.sin(t / WAVE + 1);
  return w > 1.05 && Math.floor(s / ROUND) % 2 ? { cover: 1, rain: Math.min(1, 0.35 + (w - 1.05)) } : { cover: Math.min(0.7, Math.max(0.05, 0.32 + w * 0.42)), rain: 0 };
}

/** How thick the air is, 1 as over Athens. Where a city has `airs` (LOOK.airs) it is another one every day: whether one sees the mountains is then the first thing to look for in the morning. */
export function airAt(ms, airs) {
  if (!airs) return 1;
  const h = hourAt(ms), day = dayAt(ms) - (h < 4 ? 1 : 0), of = (d) => airs[(Math.imul(d ^ 0x5bd1, 0x9e3779b1) >>> 7) % airs.length], t = h - 4;
  return t >= 0 && t < 1 ? of(day - 1) + (of(day) - of(day - 1)) * t : of(day); // the change takes the hour before the first light
}

const TURN = 0.05; // how much faster or slower it may run while it is being set
const FAR = 2000; // off by more than this it jumps

export class Clock {
  constructor(local = () => performance.now(), first = Date.now()) {
    this.local = local;
    this.off = this.best = first - local(); // until the city says better, this computer's own
    this.told = false;
    this.moved = 0; // hours, for tests only
    this.frame = this.now; // the moment that is being drawn
  }
  /** Milliseconds, the same everywhere. Never runs backwards, unless it was far off. */
  get now() {
    return this.local() + this.off;
  }
  /** The city has said what time it is. What came quickest is nearest to the truth; its advantage wears off, because no two clocks run alike. */
  heard(now) {
    const off = now - this.local();
    if (!this.told) (this.told = true), (this.best = off);
    this.best = Math.max(off, this.best - 0.02);
  }
  /** Once for each picture. at: its moment, by the browser. True if the clock had to jump. */
  tick(dt, at) {
    const d = this.best - this.off, most = dt * 1000 * TURN, jump = Math.abs(d) > FAR;
    this.off += jump ? d : Math.max(-most, Math.min(most, d));
    this.frame = at + this.off;
    return jump;
  }
  get hour() {
    return (hourAt(this.frame) + this.moved + 24) % 24;
  }
  /** The moment that is being drawn, with the hours that a test has moved it by. */
  get moment() {
    return this.moved ? when(passed(this.frame) + this.moved) : this.frame;
  }
  set hour(h) {
    this.moved = h - hourAt(this.frame);
  }
}
