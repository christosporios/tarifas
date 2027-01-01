// What happens when in a film: who speaks, what is written under it, where the driver looks, and where on the road the cab is.
import { PAUSE, seconds } from '../game/tape.js';
import { FPS } from './able.js';
import { turn } from '../side.js';

const LEAD = 0.35, REST = 0.45, PAPER = 2.5, END = 2; // seconds: before the first word, after the last, for the receipt, and for the yellow card
const MAP = 2.8, LONGER = 0.4, LONGEST = 4.4, SHORT = 150; // seconds that the way is drawn on the map, how many more for every kilometre, and how many at most. Below so many metres there is nothing to draw
const AHEAD = 0.15; // the eyes turn a moment before somebody speaks
const ROOM = 62; // letters that fit under the picture at once
/** Where the driver looks, at the first of two or at the second too: how wide, how far to the left and up, and how much lighter the picture gets there. */
export const LOOKS = { face: { fov: 36, yaw: -2.6, pitch: -0.035, gain: 1.5 }, second: { fov: 36, yaw: -3.08, pitch: -0.07, gain: 1.5 }, road: { fov: 70, yaw: -0.2, pitch: -0.06, gain: 1.15 }, mirror: { fov: 42, yaw: -0.47, pitch: 0.035, gain: 1.15 } };
/** The same with somebody on the seat beside the driver: they are nearer, and in the mirror there is nobody. */
export const BESIDE = { ...LOOKS, face: { fov: 46, yaw: -1.6, pitch: -0.06, gain: 1.4 }, mirror: { fov: 62, yaw: -0.85, pitch: -0.05, gain: 1.15 } };

/** Of two passengers the one whose line it is, or a child's «μαμά» would come with her face. */
const whose = (line) => (line?.two ? 'second' : 'face');
/** clip: as tape.js gives it. map: when the map comes, or null. hits: crashes to be heard. at(t): where on the road the cab is. */
export const plan = (clip) => (clip.lines ? talk(clip) : quick(clip));

const HIT = 2.7, LOOK = { crash: 0.3, speed: 1 }, STARE = 1.6; // seconds: when the best moment comes, how long after it the driver looks at the passenger, and for how long at least
const DRAWN = 2.7, READ = 2.3; // for the map and for the receipt
/** Ten seconds of a ride without a talk: its best moment, what the passenger says to it, the way and the receipt. No yellow card: whoever sends every ride has shown it often enough. */
function quick({ peak, road, way = [], flat }) {
  if (flat) return { says: [], subs: [], shots: [], hits: [], map: 0, paper: DRAWN + 1, end: DRAWN + 1 + READ, secs: DRAWN + 1 + READ, at: () => road.at(-1).t };
  const { line, force } = peak, turn = HIT + (force ? LOOK.crash : LOOK.speed), from = turn + 0.05, secs = Math.max(STARE, line ? (line.sound.length ? seconds(line) : line.secs) : 0);
  const says = line ? [{ line, who: 'p', from, to: from + secs }] : [], done = from + secs + 0.25, map = (metres(way).at(-1) ?? 0) < SHORT ? null : done, paper = map === null ? done : map + DRAWN, end = paper + READ;
  const first = road[0].t, last = road.at(-1).t;
  return { says, subs: says.flatMap(written), shots: [{ from: 0, is: 'road' }, { from: turn, is: whose(line) }], hits: force ? [{ at: HIT, force }] : [], map, paper, end, secs: end, at: (t) => Math.min(last, Math.max(first, peak.at - HIT + t)) };
}
function talk({ lines, road, way = [] }) {
  const says = [], shots = [];
  let t = LEAD, roads = 0;
  lines.forEach((line, i) => {
    if (i) t += lines[i - 1].who === line.who ? 0.1 : PAUSE;
    says.push({ line, who: line.who, from: t, to: (t += seconds(line)) });
  });
  const look = (at, is) => shots.at(-1)?.is !== is && shots.push({ from: shots.length ? Math.max(0, at - AHEAD) : 0, is });
  for (const { who, line, from, to } of says) {
    const secs = to - from;
    if (who === 'd') {
      look(from, roads++ % 2 ? 'mirror' : 'road');
      if (secs > 6.5) look(from + secs * 0.55, shots.at(-1).is === 'road' ? 'mirror' : 'road');
    } else {
      look(from, whose(line));
      if (secs > 8.5) look(from + secs * 0.6, 'mirror');
    }
  }
  const far = metres(way).at(-1) ?? 0, map = far < SHORT ? null : t + REST, paper = map === null ? t + REST : map + Math.min(LONGEST, MAP + (LONGER * far) / 1000), end = paper + PAPER;
  if (map === null) look(paper + AHEAD, 'road');
  // the cab arrives with the last word. On a road that is shorter than the talk they stand there and finish it
  const first = road[0].t, last = road.at(-1).t, start = Math.max(first, last - (map ?? paper));
  return { says, shots, subs: says.flatMap(written), hits: [], map, paper, end, secs: end + END, at: (t) => Math.min(last, start + t) };
}
/** How far it is from the first place to each of them. */
export const metres = (way) => {
  let n = 0;
  return way.map(([x, z], i) => (n += i && Math.hypot(x - way[i - 1][0], z - way[i - 1][1])));
};
/** The part of the map that a way is on, in a picture of w by h that has room for it only between the edges. { x, z, k }: its middle, and how many pixels a metre gets. */
export function around(way, [w, h], [top, right, low, left], most) {
  const [X, Z] = [0, 1].map((i) => way.map((p) => p[i])), [a, b, c, d] = [Math.min(...X), Math.max(...X), Math.min(...Z), Math.max(...Z)];
  const k = Math.min(most, (w - left - right) / Math.max(1, b - a), (h - top - low) / Math.max(1, d - c));
  return { x: (a + b) / 2 + (turn() * (right - left)) / 2 / k, z: (c + d) / 2 + (low - top) / 2 / k, k };
}

/** A long line comes in pieces, each for as long as it takes to say. */
function written({ line, who, from, to }) {
  const parts = pieces(line.text), all = parts.reduce((n, p) => n + p.length, 0);
  let t = from;
  return parts.map((text) => ({ who, text, from: t, to: (t += ((to - from) * text.length) / all) }));
}
/** Cuts a text where it takes a breath, or between two words. */
export function pieces(text, room = ROOM) {
  const out = [];
  for (let rest = text.trim(); rest; ) {
    if (rest.length <= room) return [...out, rest];
    const part = rest.slice(0, room + 1), stops = [...part.matchAll(/[.;!?…·](?=\s)|,(?=\s)|\s/g)];
    // near the end of what fits: a full stop is worth more than a comma, and that more than a space. And no crumbs are left over
    const worth = (m) => m.index / room + (/\s/.test(m[0]) ? 0 : m[0] === ',' ? 0.25 : 0.5) - (rest.length - m.index < 14 ? 0.6 : 0);
    const cut = stops.length ? stops.reduce((a, b) => (worth(b) >= worth(a) ? b : a)).index + 1 : room;
    out.push(rest.slice(0, cut).trim());
    rest = rest.slice(cut).trim();
  }
  return out;
}

/** How far the passenger's mouth is open in each picture, 0 to 1: as Sound.mouth() has it while they speak. */
export function lips({ says, secs }) {
  const out = new Float32Array(Math.ceil(secs * FPS));
  for (const { line, who, from } of says) {
    if (who !== 'p') continue;
    let at = from, most = 0.03;
    for (const b of line.sound) {
      const d = b.getChannelData(0), n = Math.round(b.sampleRate * 0.0107);
      for (let i = Math.ceil(at * FPS); i / FPS < at + b.duration && i < out.length; i++) {
        const k = Math.floor((i / FPS - at) * b.sampleRate);
        let sum = 0;
        for (let j = k; j < k + n && j < d.length; j++) sum += d[j] * d[j];
        const loud = Math.sqrt(sum / n);
        most = Math.max(loud, 0.03, most * 0.998);
        out[i] = loud / most;
      }
      at += b.duration + line.gap;
    }
  }
  return out;
}

const turned = (a, b) => b + Math.atan2(Math.sin(a - b), Math.cos(a - b)); // the angle a, as near to b as it gets
/** Somewhere between places that were noted a tenth of a second apart, without a jerk at any of them. */
export class Road {
  constructor(road) {
    this.road = road;
    this.i = 0;
  }
  /** Where the cab was: { x, z, h, v, ... }, and the other cars with it. */
  at(t) {
    const { road } = this, last = Math.max(0, road.length - 2);
    if (road[this.i].t > t) this.i = 0;
    while (this.i < last && road[this.i + 1].t <= t) this.i++;
    const [a, b, c, d] = [-1, 0, 1, 2].map((k) => road[Math.min(road.length - 1, Math.max(0, this.i + k))]), long = c.t - b.t, u = long ? Math.min(1, Math.max(0, (t - b.t) / long)) : 0;
    const curve = (of) => {
      const [p, q, r, s] = [a, b, c, d].map(of), m = c.t > a.t ? ((r - p) / (c.t - a.t)) * long : 0, n = d.t > b.t ? ((s - q) / (d.t - b.t)) * long : 0;
      return ((2 * u - 3) * u * u + 1) * q + (((u - 2) * u + 1) * u) * m + (3 - 2 * u) * u * u * r + (u - 1) * u * u * n;
    };
    const line = (k) => b[k] + (c[k] - b[k]) * u, pose = { x: curve((p) => p.x), z: curve((p) => p.z), h: curve((p) => turned(p.h, b.h)), gear: b.gear, braking: b.braking, time: line('time') };
    for (const k of ['v', 'steer', 'accel', 'lateral', 'travel', 'rpm', 'deck']) pose[k] = line(k);
    return { ...pose, cars: this.cars(b, c, u) };
  }
  /** Copies: the real ones drive on. One that is only there at one of the two moments stays where it is until then. */
  cars(b, c, u) {
    const seen = (this.seen ??= new Map()), next = (c.where ??= new Map(c.cars.map((o, i) => [o, i * 7])));
    return b.cars.map((o, i) => {
      const B = b.moves.subarray(i * 7, i * 7 + 7), k = next.get(o), C = k === undefined ? B : c.moves.subarray(k, k + 7), to = (n) => B[n] + (C[n] - B[n]) * u;
      if (!seen.has(o)) seen.set(o, { ...o, body: undefined, licence: 0, ghost: false, busy: false });
      const far = Math.hypot(C[0] - B[0], C[1] - B[1]) > 6; // somebody else took its place while the cab stood
      const car = seen.get(o);
      if (far) Object.assign(car, { x: B[0], z: B[1], h: B[2], v: 0 });
      else Object.assign(car, { x: to(0), z: to(1), h: B[2] + (turned(C[2], B[2]) - B[2]) * u, v: to(3) });
      return Object.assign(car, { brake: B[4], blink: B[5], deck: B[6] });
    });
  }
}
