// Something the city tells us about, some times a second: drawn a moment late, on its way between two places we know.
const SPARE = 60; // milliseconds later than the latest place usually gets here
const LATEST = 600;
const STEP = 100, WIDEST = 200; // from one place to the next, usually, and how much more than that we wait for
const BLIND = 250, FADES = 500; // without news it rolls on as it did for so long, and then slower and slower: whoever stops all at once looks like a fault, and is far behind by the next news
const EASES = 0.12; // seconds in which what is left of a wrong guess goes away, if it is small
const CATCHES = 7, BACKS = 1.5; // metres a second that it goes at most to where it belongs, and at most in reverse. After a gap in the line it used to be there within a tenth of a second: the car ahead was thrown back into the cab at a red light (30 Dec 2026)
const ELSEWHERE = 30; // metres: whoever is off by more than this was put there, and does not drive there
const LONG = 12; // places. A page that nobody looks at draws nothing, but goes on hearing

export const turn = (a) => Math.atan2(Math.sin(a), Math.cos(a));

/** How late to draw what has just got here. t: when it was true, by the city's clock. last: the same of the news before. When the city takes longer over its steps, the next place comes later as well, and to wait for it is better than to guess where everybody goes until then. */
export const delay = (clock, t, last = t) => Math.min(LATEST, clock.now - t + SPARE + Math.max(0, Math.min(WIDEST, t - last - STEP)));
/** The delay follows the connection, a little at a time: it is time itself that runs slower or faster meanwhile. */
export const easing = (lag, late, dt) => lag + Math.max(-dt * 80, Math.min(dt * 160, late - lag));

/** How far it has rolled so many milliseconds after the last news, and how fast it still is. Whoever was braking goes on braking. */
function rolls(track, ms) {
  const last = track.at(-1), prev = track.at(-2), brakes = prev && last.t > prev.t ? Math.max(0, ((Math.abs(prev.v) - Math.abs(last.v)) * 1000) / (last.t - prev.t)) : 0;
  const more = ms - BLIND, secs = (more > 0 ? BLIND + FADES * (1 - Math.exp(-more / FADES)) : Math.max(0, ms)) / 1000, slower = more > 0 ? Math.exp(-more / FADES) : 1;
  const until = brakes ? Math.min(secs, Math.abs(last.v) / brakes) : secs, v = Math.sign(last.v) * Math.max(0, Math.abs(last.v) - brakes * until);
  return { s: ((last.v + v) / 2) * until, v: v * slower };
}
/** On the way between two places, or straight on from the last one. */
export function where(track, t) {
  const last = track.at(-1);
  if (t >= last.t || track.length < 2) {
    const { s, v } = rolls(track, t - last.t);
    return { x: last.x + Math.cos(last.h) * s, z: last.z + Math.sin(last.h) * s, h: last.h, v };
  }
  let i = track.length - 1;
  while (i > 1 && track[i - 1].t > t) i--;
  const a = track[i - 1], b = track[i], k = Math.max(0, (t - a.t) / (b.t - a.t));
  return { x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k, h: a.h + turn(b.h - a.h) * k, v: a.v + (b.v - a.v) * k };
}
/** One more place: { t, x, z, h, v }. at: the moment that is being drawn. */
export function heard(c, place, at) {
  // the guess of a moment ago was a little off: what is left of the difference goes away slowly
  const { track } = c, was = where(track, at);
  track.push(place);
  while (track.length > LONG || (track.length > 2 && track[1].t < at)) track.shift();
  const is = where(track, at);
  c.ex += was.x - is.x;
  c.ez += was.z - is.z;
  c.eh = turn(c.eh + was.h - is.h);
}
/** Puts it where it belongs now. p: from where(). */
export function settle(c, p, dt) {
  const rest = Math.exp(-dt / EASES), off = Math.hypot(c.ex, c.ez), back = c.ex * Math.cos(p.h) + c.ez * Math.sin(p.h); // back: how far ahead of its place it is drawn
  const most = off > ELSEWHERE ? Infinity : back > 0 ? Math.min(CATCHES, (Math.max(0, p.v) + BACKS) * (off / back)) : CATCHES, k = off > 0 ? Math.max(rest, 1 - (most * dt) / off) : rest;
  (c.ex *= k), (c.ez *= k), (c.eh *= rest);
  (c.x = p.x + c.ex), (c.z = p.z + c.ez), (c.h = p.h + c.eh), (c.v = p.v);
}
