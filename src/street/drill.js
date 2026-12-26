// The Presidential Guard and whoever else is on duty round the National Garden: who, where and when, and how they move. All of it follows from
// the city's clock, so everybody sees the same step at the same moment. No picture in here: those are in evzones.js and guards.js.
import { dayAt, hourAt, momentOf } from '../game/clock.js';
import { dayAt as dateAt } from '../game/season.js';

// ---------------------------------------------------------------- the police, and the crews outside Maximos
const OUT = Math.PI + 0.14, IN = 0.14; // out of the gates on the east side, and in from the pavement opposite
/** Where they stand: [who, x, z, heading, what they carry, or wear on the head]. The crews are there from the morning news to the late one. */
export const STAFF = [
  ['police', 485.7, 197.4, OUT, 'copcap'], ['police', 481.6, 241.8, OUT, 'copcap'], ['police', 470.2, 228, IN, 'copcap'], ['police', 465, 338.6, OUT, 'copcap'],
  ['soldier', 480.6, 262.2, OUT, 'beret'],
  ['press', 470.1, 219, IN, 'lens', 'hold'], ['press', 472.4, 219.7, OUT, 'mike', 'hold'], ['press', 468.8, 217.2, 0.5, 'phone', 'hold'],
  ['press', 471.4, 211, IN + 0.1, 'lens', 'hold'], ['press', 470, 213, 1.2, null, null], ['press', 469.6, 208.6, 0.2, 'zoom', 'hold'],
];
export const NEWS = [7.4, 23.6]; // from when until when there is somebody to broadcast to
export const STEPS = [[469.6, 210.1, 0.5]]; // what a photographer climbs on to see over the hedge

// ---------------------------------------------------------------- where the Evzones stand
/** halt: the u on which the relief comes to a stand, if it is not that of the posts.
    Each place has a frame of its own: u away from the street, v along it; `yaw` turns u out of the east. post: [u, v] of the guards, one at +v and one at -v. line: the u they march on. first: how many seconds after a real hour begins one of the changes comes. */
export const TOMB = { x: 132.6, z: 15.6, yaw: 0.184, post: [-0.7, 6.1], line: 2.5, first: 100, heading: 0, floor: { front: -2.4, side: 11.4, top: 0.48, step: 0.6 } };
export const GATE = { x: 478.4, z: 264, yaw: 0.132, post: [-0.95, 6.05], line: -1.75, first: 0, heading: Math.PI / 2, halt: -2.25 };
/** One more stands alone at the gate of the barracks, before his box. */
const LONE = { x: 495.5, z: 12.7, h: 0.12 };
export const place = (site, u, v) => { const c = Math.cos(site.yaw), s = Math.sin(site.yaw); return [site.x + c * u - s * v, site.z + s * u + c * v]; };
/** How high the marble floor in front of the monument is at (u, v), or nothing where there is none: it has three steps to the front and one to the sides. */
export function floor(site, u, v) {
  const f = site.floor;
  if (!f || Math.abs(v) > f.side || u < f.front - 2 * f.step - 0.1) return null;
  return u > f.front ? f.top : u > f.front - f.step ? (f.top * 2) / 3 : f.top / 3;
}
/** The way of the relief from the door of the guardhouse: out of the gate, and on the pavements to where they halt. */
const YARD = [[473.5, 7.4], [484, 7.2], [494.6, 7.5]];
TOMB.way = [...YARD, [497.7, 7.3], [497.6, -0.6], [493.6, -3.9], [454.4, -10.6], [436, -14.2], [421, -15.4], [375.7, -22.6], [318.4, -32.2], [271.1, -40.3], [246.4, -45.2], [243.6, -48.4], [183.5, -57.9], [123.4, -67.2], [113.4, -67], [105.6, -62.2], [101.6, -57.4], [100, -51], [98.4, -36], [91.6, 8], place(TOMB, TOMB.post[0], 0)];
GATE.way = [...YARD, [509.5, 9.4], [505, 48], [495, 128], [488, 182], [484.4, 198.8], [480.1, 240], place(GATE, GATE.halt, 0)];

/** Who is about the monument, in its frame: [who, u, v, turned by, what he has, pose]. The soldier in camouflage looks after the two on guard, the police keep the visitors off the steps; `guest`: these come by day, to look and to take a picture. The way of the relief, |v| < 1.2, stays free. */
export const WATCH = [
  ['soldier', -4.7, 8.9, Math.PI, 'beret'], ['police', -9.6, 13.4, 2.6, 'copcap'], ['police', -8.7, 14.2, 3.4, 'copcap'], ['police', -7.5, -12.6, Math.PI, 'copcap'],
  ['guest', -8.4, -3.2, 0.1, 'phone', 'hold'], ['guest', -8.7, 3.6, -0.15, 'phone', 'hold'], ['guest', -9.2, 2.7, -0.1], ['guest', -8.8, -5.4, 0.3, 'phone', 'hold'], ['guest', -9.5, -6.2, 0.4], ['guest', -10.4, 5.4, -0.2, 'zoom', 'hold'], ['guest', -11.2, -2.4, 0], ['guest', -12.1, 3.1, 0, 'phone', 'hold'],
].map(([who, u, v, h, ...more]) => [who, ...place(TOMB, u, v), h + TOMB.yaw, ...more]);
export const VISIT = [8.5, 21.5]; // hours of the visitors
/** And who is at the main gate of the garden, before the balustrade, to see the palms; it closes at sunset. */
export const PALMS = [['guest', 72.3, 166.4, 0.15], ['guest', 71.4, 167.2, 0.2, 'phone', 'hold'], ['guest', 70.9, 173.8, 0.05, 'zoom', 'hold'], ['guest', 63.4, 162.4, 0.9], ['guest', 64.1, 163.3, -2.3], ['guest', 78.6, 180.9, -0.9, 'phone', 'hold']];

// ---------------------------------------------------------------- the clock of the guard
export const ROUND = 200; // real seconds from one change to the next, however long the day is: what they do meanwhile is written down to the second, and the walk from the barracks takes nearly seven minutes
export const PACE = 1.5, STEP = 0.75; // the relief on its way: metres a second, and metres from one footprint to the next. In step: two a second
export const SLOW = 1.45, LONG = 0.72; // the slow step: seconds and metres
const BEGIN = -12, LEAVE = 215.5, QUIT = LEAVE - ROUND; // seconds from the change: the relief halts, and the old guard is off again
export const BEHIND = 1.35, WIDE = 0.38; // the corporal behind the two, and those two beside each other

/** Which change was the last one at a place, and how many seconds ago. */
export function changed(site, ms) {
  const t = ms / 1000 - site.first, n = Math.floor(t / ROUND);
  return [n, t - n * ROUND];
}
/** The days of the city without a march are its Sundays (see `plan` in game/shut.js). */
export const sunday = (day) => ((day % 3) + 3) % 3 === 0;
const FEASTS = new Set(['1-1', '6-1', '25-3', '28-10', '25-12', '26-12']);
/** What those wear who came with this change: the white foustanella on Sundays, the city's and the real ones, and on feast days; else the long coat, dark blue in winter and sand-coloured in summer. */
export function dress(site, n) {
  const at = (site.first + n * ROUND) * 1000, { y, m, d } = dateAt(at);
  if (sunday(dayAt(at)) || FEASTS.has(`${d}-${m}`) || new Date(Date.UTC(y, m - 1, d)).getUTCDay() === 0) return 'white';
  return m > 4 && m < 10 ? 'summer' : 'winter';
}

// ---------------------------------------------------------------- what each of them does, written down like music
const FRONT = Math.PI, ease = (t) => t * t * (3 - 2 * t), clamp = (v, a, b) => Math.min(Math.max(v, a), b), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
/** The body stands still over the foot on the ground for the first half of a slow step, and then falls forward on to the other one. */
export const lean = (f) => ease(clamp((f - 0.5) / 0.5, 0, 1));

class Score {
  constructor(t, u, v, h, gun) { (this.now = { t, u, v, h, gun }), (this.bars = []); }
  add(kind, dur, to, more) {
    const from = { ...this.now };
    this.now = { ...from, ...to, t: from.t + dur };
    this.bars.push({ kind, from, to: this.now, ...more });
    return this;
  }
  until(t) { return t > this.now.t ? this.add('stand', t - this.now.t, {}) : this; }
  turn(h, dur = 0.8) { return Math.abs(wrap(h - this.now.h)) < 0.05 ? this : this.add('turn', dur, { h: this.now.h + wrap(h - this.now.h) }); }
  /** To (u, v), after turning that way. n: in how many steps. */
  go(u, v, n, kind = 'slow') {
    const du = u - this.now.u, dv = v - this.now.v, far = Math.hypot(du, dv);
    n ??= Math.max(1, Math.round(far / (kind === 'slow' ? LONG : STEP)));
    this.turn(Math.atan2(dv, du), kind === 'slow' ? 0.8 : 0.4);
    return this.add(kind, n * (kind === 'slow' ? SLOW : STEP / PACE), { u, v }, { n, far: far / n });
  }
  gun(gun) { return this.add('gun', 2.7, { gun }); }
  knock(n) { return this.add('knock', n * 0.7, {}, { n }); }
  /** From one post to the other, past each other in the middle. s: 1 or -1, on which side this one starts. Both take the same number of steps. */
  swap(site, s) {
    const [u0, V] = site.post, line = site.line + 0.36 * s, up = Math.max(1, Math.round(Math.abs(site.line - u0) / LONG)), side = Math.round((V - 0.72) / LONG);
    this.knock(2).gun(1).go(line, s * V, up).go(line, s * 0.72, side).until(this.now.t + 0.9).go(line, -s * V, side + 2).go(u0, -s * V, up);
    return this.turn(FRONT).gun(0).knock(1);
  }
}

/** One guard's time from the arrival (seconds before the change) to the departure after the next one. s: at which side he stands. */
function guard(site, s) {
  const [u0, V] = site.post, along = site.heading, c = Math.cos(along), n = Math.sin(along), stand = site.halt ?? u0, more = site.halt ? 2 : 1, start = (d) => [stand - n * d, c * d]; // beside each other, seen along their way
  const near = 5.1, steps = Math.round((near - 0.42) / LONG), a = new Score(BEGIN, ...start(WIDE * (c ? s : -s)), along, 1);
  a.until(-11).go(u0, s * 0.42, more, 'quick').turn((s * Math.PI) / 2, 0.5).until(-9.1).go(u0, s * near, steps).until(1).go(u0, s * V, 2, 'quick').turn(FRONT).gun(0).knock(1);
  a.until(24).swap(site, s).until(102).swap(site, -s);
  a.until(189.5).gun(1).turn((-s * Math.PI) / 2).until(200.2).go(u0 + 1.05, s * near, 2, 'quick').turn((-s * Math.PI) / 2, 0.5).go(u0, s * 0.42, steps);
  a.go(...start(WIDE * (c ? s : -s)), more, 'quick').turn(along + Math.PI, 0.6);
  return a.until(LEAVE).bars;
}
/** The corporal's: he gives the commands, and stands behind them meanwhile. */
function corporal(site) {
  const u0 = site.halt ?? site.post[0], along = site.heading, c = Math.cos(along), n = Math.sin(along), a = new Score(BEGIN, u0 - c * BEHIND, -n * BEHIND, along, 1);
  a.until(-7);
  if (site.halt) a.go(u0 - 1.1, 0, 2, 'quick').turn(0);
  else a.go(u0 + 1.75, 0, 4, 'quick').turn(FRONT);
  a.until(11.6).go(u0 + c * BEHIND, n * BEHIND, undefined, 'quick').turn(along + Math.PI, 0.6);
  return a.until(QUIT).bars;
}
for (const site of [TOMB, GATE]) Object.assign(site, { score: { '-1': guard(site, -1), 1: guard(site, 1), 0: corporal(site) }, line3: rule(site.way) });

/** What a score says at a moment: { u, v, h, gun, kind, k: which step, f: how far into it, far: metres of it }. */
export function read(bars, t, out) {
  let a = 0, b = bars.length - 1;
  while (a < b) { const m = (a + b + 1) >> 1; bars[m].from.t <= t ? (a = m) : (b = m - 1); }
  const { kind, from, to, n = 1, far = 0 } = bars[a], w = clamp((t - from.t) / (to.t - from.t || 1), 0, 1), all = Math.min(w * n, n - 1e-6), k = Math.floor(all), f = all - k;
  const part = kind === 'slow' ? (k + lean(f)) / n : w;
  (out.u = from.u + (to.u - from.u) * part), (out.v = from.v + (to.v - from.v) * part);
  out.h = kind === 'turn' ? from.h + (to.h - from.h) * ease(clamp((w - 0.15) / 0.6, 0, 1)) : to.h;
  out.gun = from.gun + (to.gun - from.gun) * w;
  return Object.assign(out, { kind: w < 1 ? kind : 'stand', k, f, n, far });
}

// ---------------------------------------------------------------- on their way
/** A line with its length at every corner. */
function rule(pts) {
  const at = [0];
  for (let k = 1; k < pts.length; k++) at.push(at[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
  return { pts, at, len: at.at(-1) };
}
const point = ({ pts, at }, s, out) => {
  let k = 1;
  while (k < at.length - 1 && at[k] < s) k++;
  const w = (s - at[k - 1]) / (at[k] - at[k - 1]);
  (out[0] = pts[k - 1][0] + (pts[k][0] - pts[k - 1][0]) * w), (out[1] = pts[k - 1][1] + (pts[k][1] - pts[k - 1][1]) * w);
  return out;
};
const _a = [0, 0], _b = [0, 0];
/** Where somebody is who has come so far, d to the right of the middle, with the corners cut: [x, z, heading]. */
export function along(line, s, d, back) {
  const q = back ? line.len - s : s, dir = back ? -1 : 1;
  point(line, q - 0.7 * dir, _a), point(line, q + 0.7 * dir, _b);
  const h = Math.atan2(_b[1] - _a[1], _b[0] - _a[0]);
  return [(_a[0] + _b[0]) / 2 - Math.sin(h) * d, (_a[1] + _b[1]) / 2 + Math.cos(h) * d, h];
}

/** The way is longer than the time from one change to the next: those who go back meet the next ones, always at the same places, and walk to the right of them there. d: metres from the place where they stood. */
export function aside(d) {
  const lap = (ROUND * PACE) / 2, off = ((BEGIN - QUIT) / 2) * PACE, q = d - off - Math.round((d - off) / lap) * lap;
  return d < lap / 2 ? 0 : 1.5 * (1 - ease(clamp((Math.abs(q) - 4) / 6, 0, 1)));
}
/** Everybody of the guard of one place at a moment. Each: { id, dress, site, x, z, h, ... } as read() has it; those on the way have kind 'quick' and `way`. */
export function parade(site, ms, out = []) {
  const [n, t] = changed(site, ms), D = site.line3.len / PACE, add = (id, m, at) => out.push(Object.assign(at, { id, m, site }));
  const at = (bars, sec) => { const q = read(bars, sec, {}); [q.x, q.z] = place(site, q.u, q.v); q.h += site.yaw; return q; };
  for (let m = n - Math.ceil((D + QUIT) / ROUND); m <= n + Math.ceil((D - BEGIN) / ROUND); m++) {
    const sec = t + (n - m) * ROUND; // since the change m
    for (const s of [-1, 1]) if (sec >= BEGIN && sec < LEAVE) add(m * 3 + s, m, at(site.score[s], sec));
    if (sec >= BEGIN && sec < QUIT) add(m * 3, m, at(site.score[0], sec));
    const going = sec < BEGIN, s = going ? (sec - BEGIN) * PACE + site.line3.len : (sec - QUIT) * PACE;
    if ((!going && sec < QUIT) || s < 0 || s > site.line3.len) continue;
    for (const q of [-1, 0, 1]) { // the new pair on the way there, the old one on the way back, and the corporal
      const who = going || q === 0 ? m : m - 1, d = s - (q ? 0 : BEHIND), side = Math.cos(site.heading) ? q : -q;
      const [x, z, h] = along(site.line3, d, WIDE * side * (going ? 1 : -1) + (going ? 0 : aside(d)), !going), all = s / STEP;
      add(who * 3 + q, who, { x, z, h, gun: 1, kind: 'quick', k: Math.floor(all), f: all % 1, n: 1, far: STEP, way: true });
    }
  }
  // the one at the barracks is another one every day, from the middle of the night on, when nobody looks
  if (site === TOMB) { const day = dayAt(ms) - (hourAt(ms) < 3 ? 1 : 0); add(1e6 + day, changed(site, momentOf(day, 11))[0], { ...LONE, u: 0, v: 0, gun: 0, kind: 'stand', k: 0, f: 0, n: 1, far: 0, lone: true }); }
  return out;
}

// ---------------------------------------------------------------- how the legs go
// Lengths of the figure as in actors/gait.js: thigh and knee forward are positive, a foot with its toes up as well.
const HIP = 0.92, KNEE = 0.48, ANKLE = 0.07, THIGH = HIP - KNEE, SHIN = KNEE - ANKLE, LEG = THIGH + SHIN - 0.0003, BALL = 0.11;
/** Thigh and knee for an ankle that is x in front of the hip and y below it. */
function bend(x, y) {
  const d = Math.min(Math.hypot(x, y), LEG);
  return [Math.atan2(x, y) + Math.acos(clamp((THIGH ** 2 + d * d - SHIN ** 2) / (2 * THIGH * d), -1, 1)), Math.PI - Math.acos(clamp((THIGH ** 2 + SHIN ** 2 - d * d) / (2 * THIGH * SHIN), -1, 1))];
}
/** A foot on the ground x in front of the hip, turned by p over its ball: [thigh, knee, ankle]. */
function ground(x, p, drop) {
  const ax = x + BALL - BALL * Math.cos(p) - ANKLE * Math.sin(p), ay = ANKLE * Math.cos(p) - BALL * Math.sin(p), [t, k] = bend(ax, HIP + drop - ay);
  return [t, k, p - t + k];
}
const mix = (a, b, w) => a.map((v, i) => v + (b[i] - v) * w), HIGH = [1.5, 0.02, 0.12];
const DOWN = 0.84; // when in a slow step the foot strikes the marble

/** The slow step of the guards. f: how far into it, far: its length in the figure's own metres. The free foot scrapes back, swings up in front of the body with the leg straight and the toes up, stays there, and comes down with a slap.
    Fills in: foot on the ground, free foot, and how much lower than standing the body is. */
export function slow(f, far, out) {
  const a = lean(f), drop = -0.012 - LEG * (1 - Math.cos(Math.asin((Math.min(a, 1 - a) * far) / LEG))), back = (g) => -0.55 - 0.5 * Math.sin(Math.PI * clamp(g / 0.16, 0, 1) * 0.5);
  out.stay = ground(-a * far, -0.55 * ease(clamp((a - 0.55) / 0.45, 0, 1)), drop);
  if (f < 0.16) out.free = ground(-far - 0.07 * Math.sin((Math.PI * f) / 0.32), back(f), drop);
  else if (f < 0.46) { const w = ease((f - 0.16) / 0.3), q = mix(ground(-far - 0.07, back(0.16), drop), HIGH, w); (q[1] += 0.55 * Math.sin(Math.PI * w) * (1 - w)), (out.free = q); }
  else if (f < 0.62) out.free = HIGH;
  else if (f < DOWN) out.free = mix(HIGH, ground(far - lean(DOWN) * far, 0, drop), ((f - 0.62) / (DOWN - 0.62)) ** 1.6);
  else out.free = ground(far - a * far, 0, drop);
  out.drop = drop;
  out.up = f < 0.46 ? ease(clamp((f - 0.12) / 0.32, 0, 1)) : f < 0.62 ? 1 : 1 - ease(clamp((f - 0.62) / 0.26, 0, 1)); // how far the arms have come: with the leg
  return out;
}
