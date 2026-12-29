// What the game's own apps note about themselves, and nothing else of it ever leaves one or is kept: game/record.js asks this before it sends, lib/log.ts again before it writes, because a page can say anything.
// An app puts `shell` into the page before the game's code comes. What is in it, and what may never be: docs/apps.md.
import { APPS } from './apps.js';

export const KINDS = ['signal', 'exception', 'panic', 'memory', 'hang', 'gpu', 'js', 'other'], ROUTES = ['speaker', 'builtin', 'wired', 'bluetooth', 'other'];
/** How many of each fit in one report. */
export const MOST = { app: 1, 'app half': 3, 'app air': 30, 'app crash': 2 };
const FRAMES = 8, LONG = 120;

const n = (least, most, by = 0) => (v) => (typeof v === 'number' && v >= least && v <= most ? +v.toFixed(by) : undefined);
const word = (is) => (v) => (typeof v === 'string' && is.test(v) ? v : undefined), one = (of) => (v) => (of.includes(v) ? v : undefined);
const yes = (v) => (typeof v === 'boolean' ? v : undefined);
/** A place in the code, without the folders it was built or installed in: whoever owns the computer is in their names. And in Latin letters, as code is and names of people here are not. */
export const place = (v) => {
  if (typeof v !== 'string') return undefined;
  const s = v.slice(0, 600).replace(/\s+/g, ' ').replace(/([\\/](?:Users|home|Documents and Settings))[\\/]+[^\\/:]*/gi, '$1')
    .replace(/(?:\b[a-z]:(?=[\\/]))?[^\\/:\s(]*[\\/](?:[^\\/:]*[\\/])*/gi, '').replace(/\S+@\S+/g, '').replace(/[^\w .:()[\]<>+\-$,*&~!=#?]/g, '').trim().slice(0, LONG);
  return s || undefined;
};
const frames = (v) => {
  const list = Array.isArray(v) ? v.slice(0, FRAMES).flatMap((f) => place(f) ?? []) : [];
  return list.length ? list : undefined;
};
// no ’ and no Greek in a model: «Maria’s iPhone» is what somebody has called theirs
const VERSION = word(/^\d[\w.+-]{0,19}$/), BUILD = word(/^[\w.+-]{1,20}$/), NAME = word(/^\w[\w .,()+-]{0,39}$/);
const FIELDS = {
  app: { app: one(APPS), version: VERSION, build: BUILD, web: BUILD, system: NAME, model: NAME },
  'app half': {
    secs: n(0, 600), fps: n(0, 500, 1), ms: n(0, 10_000, 1), end: n(0, 60_000, 1), gpu: n(0, 10_000, 1), memory: n(1, 1e6), heat: n(0, 3), saver: yes, battery: yes,
    scale: n(0.05, 9, 2), late: n(0, 1e4), missed: n(0, 1e4), sound: n(0, 1e5),
  },
  'app air': { ms: n(0, 60_000), route: one(ROUTES), gaps: n(0, 1e4) },
  'app crash': { kind: one(KINDS), name: word(/^\w[\w .:()-]{0,39}$/), place, frames, ran: n(0, 1e7), ago: n(0, 1e8), version: VERSION, build: BUILD, web: BUILD },
};
/** Without these a note says nothing. */
const NEEDS = { app: ['app', 'version'], 'app half': [], 'app air': ['ms'], 'app crash': ['kind'] };

export const isApp = (what) => what === 'app' || what.startsWith('app ');
/** The note with what is right in it. Null if that is too little, or for a kind that nobody here knows. */
export function clean(what, more) {
  const fields = Object.hasOwn(FIELDS, what) && FIELDS[what];
  if (!fields || !more || typeof more !== 'object') return null;
  const is = Object.fromEntries(Object.entries(fields).flatMap(([k, f]) => { const v = f(more[k]); return v === undefined ? [] : [[k, v]]; }));
  return Object.keys(is).length && NEEDS[what].every((k) => k in is) ? is : null;
}
/** All notes of a report, those of an app cleaned and no more of them than there can be. */
export function sift(items) {
  const had = {};
  return items.flatMap(([t, what, more]) => {
    if (!isApp(what)) return [[t, what, more]];
    const is = clean(what, more);
    if (!is || (had[what] = (had[what] || 0) + 1) > MOST[what]) return [];
    return [[t, what, is]];
  });
}

/** In half a minute: what came of its pictures, for an app that does not count them itself. took: seconds of each. */
export function paced(took) {
  if (!took.length) return {};
  const all = took.reduce((a, b) => a + b, 0), list = [...took].sort((a, b) => a - b);
  return { fps: took.length / all, ms: (all / took.length) * 1e3, end: list[Math.min(list.length - 1, Math.floor(list.length * 0.95))] * 1e3 };
}
