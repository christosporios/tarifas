// Where the last shift in this city stopped, kept in the browser: the cab, the radio and whoever was in the back. The hour and the weather are the city's.
import * as THREE from 'three';
import { SIGNS } from '../cities/signs.js';
import { kept } from './kept.js';
import { RANKS, title } from './fares.js';
import { GUESTS } from './guests.js';
import { sent } from './sent.js';

const LAST = 'tarifas-last', STORE = kept(LAST);
const EVERY = 5, SHORT = 30; // seconds: how often it is written down, and what is too short to go back to
const PLAYED = 'tarifas-played', RIDE_TAKES = 420, AT_LEAST = 150; // for how many seconds they have driven since they last began from nothing, in all cities together. Before 27 Dec 2026 nobody counted, and then it is what a paid ride took with all that is around it. The rides may also have come from another browser: no less than AT_LEAST for each
const COLOURS = ['top', 'legs', 'hair', 'skin'];
// what the fare, the tip and the conversation of a ride depend on
const RIDE = ['t', 'held', 'km', 'way', 'wait', 'dist', 'best', 'expect', 'hits', 'hurt', 'anger', 'notice', 'asks', 'help', 'lost', 'kerb', 'against', 'mood', 'arrow', 'extra', 'quits', 'thrown', 'worth', 'turns', 'person', 'rumour', 'trip', 'topic', 'start', 'chats', 'missed', 'warned', 'shy', 'seen', 'sane', 'baited', 'recalled', 'repair', 'nut', 'fed', 'smells', 'sugar', 'smelled', 'looked', 'admired', 'rare', 'pair', 'host', 'invited', 'gives', 'deal'];

function read(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}

const played = (done = 0) => Math.max(read(PLAYED) ?? done * RIDE_TAKES, done * AT_LEAST);

/** The shift to go back to, or null. money, done, good and stars are the earnings, secs is for how long they have driven for them, spot is where the cab was, or where an admin wants it. */
export function recall() {
  const earned = read('tarifas'), spot = sent() || read(STORE), there = [spot?.x, spot?.z, spot?.h].every(Number.isFinite);
  if (!earned?.done && !there) return null;
  const { money = 0, done = 0, good = done, stars = [] } = earned || {};
  return { money, stars, secs: played(done), get rank() { return title(RANKS.filter((r) => good >= r.from).at(-1)); }, spot: there ? spot : null };
}

/** The passenger and the ride as they were, or null if the map no longer has the destination, or the game no longer has this passenger: those of advertisers come and go. */
export function revive({ p, dest, ...ride }, nav) {
  const on = nav.nearest(dest.x, dest.z, 60);
  if (!on || (p.guest && !GUESTS[p.guest])) return null;
  for (const { look } of p.mate ? [p, p.mate] : [p]) for (const k of COLOURS) look[k] = new THREE.Color(look[k]);
  return [p, { ...ride, dest: { ...dest, e: on.e, s: on.s } }];
}

export class Last {
  constructor(game) {
    this.g = game;
    this.wait = EVERY;
    this.kept = false; // whether there is anything worth going back to
    this.before = played(read('tarifas')?.done); // seconds, on other pages
    const leaving = () => this.on && this.keep();
    addEventListener('pagehide', leaving);
    document.addEventListener('visibilitychange', () => document.hidden && leaving());
  }
  update(dt) {
    this.on = true;
    if ((this.wait -= dt) > 0) return;
    this.wait = EVERY;
    this.keep();
  }
  keep() {
    const { car, fares, nav, sound, record } = this.g;
    try {
      localStorage.setItem(PLAYED, Math.round(this.before + record.driven));
    } catch {}
    this.kept ||= fares.t > SHORT || !!fares.ride;
    if (!this.kept) return;
    const road = nav.under(car, 40, (e) => e.name);
    const spot = { x: car.x, z: car.z, h: car.h, dial: sound.tuned ? sound.dialAt : -1, street: road && nav.names[road.e.name][0], ride: this.ride(fares.ride) };
    try {
      localStorage.setItem(STORE, JSON.stringify(spot));
    } catch {}
  }
  /** A new driver, in every city. */
  clear() {
    this.before = 0;
    for (const id of Object.keys(SIGNS)) localStorage.removeItem(kept(LAST, id));
    localStorage.removeItem(PLAYED);
  }
  ride(R) {
    if (!R || R.follower) return null; // they sit there themselves, and not in this browser
    const { look, voice, tourist, woman, old, guest, pair, mate } = R.p, { e, s, ...dest } = R.dest;
    return { p: { look, voice, tourist, woman, old, guest, ...(pair && { pair, mate: { look: mate.look, child: mate.child } }) }, dest, talk: R.talk.slice(-60), ...Object.fromEntries(RIDE.map((k) => [k, R[k]])) };
  }
}
