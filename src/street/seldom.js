// An odd scene of the street that is at one of its places only now and then (how often: src/game/seldom.js, where: seldom-map.js of the city, made by tools/seldom-places.mjs).
// Whether it is there today follows from the city's clock, so all drivers see the same.
import { CITY } from '#here';
import { dayAt } from '../game/clock.js';
import { called, SELDOM } from '../game/seldom.js';
import { chance } from './paper.js';
import { ROOM } from './room.js';

const SEEN = 170, LOST = 230; // metres: from so near a place is made ready, and until then it stays
const GOES = 80; // metres from the cab at which nobody notices that they pack up and go

/** At how many of its places a scene is on a day, 0 to 1, so that a driver meets it as often as it should be. met: how many of the places a driver passes in an hour. long: hours of the day that it lasts. */
export const often = (name, met, long) => Math.min(1, SELDOM[name] / (met * (long / 24)));
/** Is it at the k-th of its places on this day? */
export const due = (name, k, day, p) => called(name) || chance(day * 131 + k, name.length * 1000 + name.charCodeAt(0)) < p;

export class Scene {
  /** where: { met, at: [places, each with x and z first] }, or nothing in a city that has none. hours: from and to when. wet: how much rain sends them home. */
  constructor(street, name, where, { hours = [0, 24], wet = Infinity } = {}) {
    Object.assign(this, { st: street, g: street.g, name, hours, wet, places: where?.at || [] });
    this.p = where ? often(name, where.met, hours[1] - hours[0]) : 0;
    this.up = new Map(); // number of the place -> what `build` returned
    this.asked = new Map(); // number of the place -> { d, ok }: whether there was room, and in which details of its square
  }
  on(k) {
    const { clock, weather } = this.g, [from, to] = this.hours;
    return due(this.name, k, dayAt(clock.now), this.p) && (called(this.name) || (clock.hour >= from && clock.hour < to && weather.rain < this.wet));
  }
  /** Once in every picture: brings and takes away what is near, and has `play` see to those who are there. */
  update(dt, playing) {
    if (this.places.length && this.st.frame % 20 === this.name.length) this.look();
    for (const [k, it] of this.up) this.play(it, dt, playing, k);
  }
  /** Whether the map of today leaves room there. Asked once: what a scene puts on the pavement itself must not send it away. */
  room(at, k, c) {
    let a = this.asked.get(k);
    if (a?.d !== c.d) this.asked.set(k, (a = { d: c.d, ok: ROOM[this.name](this.st.places, at) }));
    return a.ok;
  }
  look() {
    const { car, city } = this.g;
    this.places.forEach((at, k) => {
      const d = Math.hypot(at[0] - car.x, at[1] - car.z), it = this.up.get(k);
      if (it && (d > LOST || (d > GOES && !this.on(k)) || it.c.detail !== 'on')) this.leave(it), this.up.delete(k);
      else if (!it && d < SEEN && this.on(k)) {
        const [i, j] = [at[0] - CITY.x0, at[1] - CITY.z0].map((v) => Math.floor(v / 250)), c = city.chunks.get(`${i}_${j}`), made = c?.detail === 'on' && this.room(at, k, c) && this.build(at, k, c);
        if (made) this.up.set(k, { ...made, c });
      }
    });
  }
  /** Somebody who stands there; `leave` takes them away again. pose: 'hold', or nothing for one who stands as anybody does. */
  person(list, l, x, y, z, h, pose) {
    const w = { x, y, z, h, look: l, phase: 0, stride: 0, wave: 0, umbrella: false, pose };
    pose ? this.st.folk[pose].who.add(w) : this.g.people.actors.push(w);
    list.push(w);
    return w;
  }
  leave({ folk = [], things = [] }) {
    for (const w of folk) if (w.pose) this.st.folk[w.pose].who.delete(w);
    this.g.people.actors = this.g.people.actors.filter((q) => !folk.includes(q));
    things.forEach((t) => this.st.things.drop(t));
  }
  play() {}
}
