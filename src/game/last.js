// Where the last shift in this city stopped, kept in the browser: the cab, the radio and whoever was in the back. The hour and the weather are the city's.
import * as THREE from 'three';
import { SIGNS } from '../cities/signs.js';
import { kept } from './kept.js';
import { RANKS, title } from './fares.js';
import { sent } from './sent.js';

const LAST = 'tarifas-last', STORE = kept(LAST);
const EVERY = 5, SHORT = 30; // seconds: how often it is written down, and what is too short to go back to
const COLOURS = ['top', 'legs', 'hair', 'skin'];
// what the fare, the tip and the conversation of a ride depend on
const RIDE = ['t', 'held', 'km', 'way', 'wait', 'dist', 'best', 'expect', 'hits', 'hurt', 'anger', 'notice', 'asks', 'help', 'lost', 'mood', 'arrow', 'extra', 'quits', 'worth', 'turns', 'person', 'rumour', 'topic', 'start', 'chats', 'missed', 'warned', 'shy', 'seen', 'sane', 'baited', 'recalled', 'repair', 'nut', 'fed', 'smells', 'smelled', 'looked', 'admired'];

function read(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}

/** The shift to go back to, or null. money, done, good and stars are the earnings, spot is where the cab was, or where an admin wants it. */
export function recall() {
  const earned = read('tarifas'), spot = sent() || read(STORE), there = [spot?.x, spot?.z, spot?.h].every(Number.isFinite);
  if (!earned?.done && !there) return null;
  const { money = 0, done = 0, good = done, stars = [] } = earned || {};
  return { money, stars, get rank() { return title(RANKS.filter((r) => good >= r.from).at(-1)); }, spot: there ? spot : null };
}

/** The passenger and the ride as they were, or null if the map no longer has the destination. */
export function revive({ p, dest, ...ride }, nav) {
  const on = nav.nearest(dest.x, dest.z, 60);
  if (!on) return null;
  for (const k of COLOURS) p.look[k] = new THREE.Color(p.look[k]);
  return [p, { ...ride, dest: { ...dest, e: on.e, s: on.s } }];
}

export class Last {
  constructor(game) {
    this.g = game;
    this.wait = EVERY;
    this.kept = false; // whether there is anything worth going back to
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
    const { car, fares, nav, sound } = this.g;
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
    for (const id of Object.keys(SIGNS)) localStorage.removeItem(kept(LAST, id));
  }
  ride(R) {
    if (!R) return null;
    const { look, voice, tourist, woman, old } = R.p, { e, s, ...dest } = R.dest;
    return { p: { look, voice, tourist, woman, old }, dest, talk: R.talk.slice(-60), ...Object.fromEntries(RIDE.map((k) => [k, R[k]])) };
  }
}
