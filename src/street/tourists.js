// The guide with her raised umbrella and those who follow her, as one sees them. Where they are at any moment is in src/game/tourists.js: a page only lets them get out of the way of its own cab, and catch up afterwards.
import { sink, walk } from '../actors/gait.js';
import { look } from '../actors/people.js';
import { U } from '../world/materials.js';
import { beware } from '../game/carols.js';
import { ACROSS, AFTER, along, BEFORE, MANY, Tours } from '../game/tourists.js';
import { SAY } from '../game/guide.js';
import { Kit } from './kit.js';
import { dice } from './paper.js';

const REACH = 110, POPS = 60; // metres: nearer than that they are there, and nobody appears before the driver's eyes who is closer than the other
const HEARD = 32, HOOTS = 28, HASTE = 2.3; // metres, and m/s for whoever has fallen behind
const GUIDE = 1; // she walks in the middle of the first row
const BRIGHT = 0xf0b51c;

/** Closed and held up high: it goes on from the arm, away from the hand. */
export const brolly = () => new Kit().tube([0, 0.14, 0], [0, -0.12, 0], 0.016, 0.016, 0x2a1c12, {}, 6).tube([0, -0.12, 0], [0, -0.36, 0], 0.03, 0.085, BRIGHT, { rough: 0.7 }, 10).tube([0, -0.36, 0], [0, -0.92, 0], 0.085, 0.018, BRIGHT, { rough: 0.7 }, 10).tube([0, -0.92, 0], [0, -1.02, 0], 0.008, 0.008, 0xb9bec2, { rough: -0.4 }, 5).done();

export class Tourists {
  constructor(street) {
    Object.assign(this, { st: street, g: street.g, groups: new Map(), hooted: false });
  }
  update(dt) {
    const { traffic, car, sound } = this.g, t = traffic.time, horn = !!sound.h && !this.hooted, now = traffic.tours.now(t);
    this.hooted = !!sound.h;
    for (const [o, g] of this.groups) if (!now.includes(o) || this.far(o) > REACH + 20 || (t - o.from > o.secs + AFTER && !this.st.closed.seen(o.x, o.z, REACH))) this.leave(o, g);
    for (const o of now) {
      const at = t - o.from, d = this.far(o);
      if (d > REACH || at < -BEFORE || at > o.secs + AFTER) continue;
      // whoever is there when they come sees them step out of the crowd only when it cannot be helped: the cars wait for them
      if (!this.groups.has(o) && (at < -1 || at > o.secs) && this.st.closed.seen(o.x, o.z, POPS)) continue;
      if (!this.groups.has(o)) this.groups.set(o, this.come(o, at));
    }
    if (dt) for (const [o, g] of this.groups) this.play(o, g, t - o.from, dt, horn);
  }
  far(o) { const { car } = this.g; return Math.hypot(o.x - car.x, o.z - car.z); }

  come(o, at) {
    const { people } = this.g, seed = Math.round(o.x * 7 + o.z * 3) + o.n, who = Array.from({ length: MANY }, (_, i) => {
      const l = look(dice(seed + i * 17));
      if (i === GUIDE) for (let k = 1; l.kind[0] >= 0.94 && k < 40; k++) Object.assign(l, look(dice(seed + k * 101))); // the voice is a woman's
      else if (i % 3) l.kind[3] = 1; // a rucksack
      return { i, look: l, h: 0, phase: i * 1.7, stride: 0, wave: 0, umbrella: false, v: 0 };
    });
    const g = { who, deep: [], said: false, waves: -99, brolly: this.st.things.put('brolly', o.x, -50, o.z, 0, { far: REACH }) };
    this.st.things.follow(g.brolly); // it swings so fast that it would dissolve otherwise
    // how far back from the kerb there is room for each row, on both sides of the street
    for (const side of [-1, 1]) g.deep.push(Array.from({ length: MANY / ACROSS }, (_, row) => { let d = row * 0.75; while (d > 0 && !this.st.places.clear(...Tours.at(o, 0, side * (o.wide + d)), 0.2, 0.3)) d -= 0.25; return Math.max(0, d); }));
    for (const p of who) [p.x, p.z] = this.spot(o, g, p.i, at);
    people.actors.push(...who);
    return g;
  }
  leave(o, g) {
    const { people } = this.g;
    people.actors = people.actors.filter((p) => !g.who.includes(p));
    this.st.things.drop(g.brolly), this.groups.delete(o);
  }
  /** Where somebody ought to be. Those behind stand further back, and on the other side whoever came first has gone furthest. */
  spot(o, g, i, at) {
    const row = Math.floor(i / ACROSS), v = along(i, at, o.wide), rows = MANY / ACROSS - 1, k = v / o.wide, back = k < 0 ? -g.deep[0][row] * Math.max(0, -k * 4 - 3) : g.deep[1][rows - row] * Math.max(0, k * 4 - 3);
    return Tours.at(o, ((i % ACROSS) - 1) * 0.85 + 0.12 * Math.sin(i * 5), v + back);
  }

  play(o, g, at, dt, horn) {
    const { car, others } = this.g, { t } = this.st, crossing = at > 0 && at < o.secs, d = this.far(o), guide = g.who[GUIDE];
    if (crossing && !g.said) g.said = this.say(o, 'go', d);
    if (horn && crossing && d < HOOTS && t - g.waves > 9) (g.waves = t), this.say(o, 'horn', d);
    for (const p of g.who) {
      let hold = false;
      for (const c of [car, ...(others?.near || [])]) {
        const cs = Math.cos(c.h), sn = Math.sin(c.h), { wait, push } = beware((p.x - c.x) * cs + (p.z - c.z) * sn, (p.z - c.z) * cs - (p.x - c.x) * sn, c.v || 0, dt);
        (hold ||= wait), (p.x -= sn * push), (p.z += cs * push);
      }
      const [x, z] = this.spot(o, g, p.i, at), dx = x - p.x, dz = z - p.z, l = Math.hypot(dx, dz), go = hold ? 0 : Math.min(l, HASTE * dt);
      if (l > 1e-4) (p.x += (dx / l) * go), (p.z += (dz / l) * go);
      // on the way they look ahead, and before and after it at her
      const to = go > 0.004 ? Math.atan2(dz, dx) : p === guide || at < 0 ? this.across(o, at < 0 ? 1 : -1) : Math.atan2(guide.z - p.z, guide.x - p.x), turn = to - p.h;
      p.h += Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, dt * 6);
      p.wave += ((p === guide || t - g.waves < 3.5 ? 1 : 0) - p.wave) * Math.min(1, dt * 4);
      walk(p, dt);
    }
    this.hold(g.brolly, guide);
  }
  across({ h, side }, way) { return h + (side * way * Math.PI) / 2; }
  /** In her right hand, which the shader of people.js swings: the same numbers as in check.js. */
  hold(it, w) {
    const { things } = this.st, { city, nav } = this.g, k = w.look.size, hc = Math.cos(w.h), hs = Math.sin(w.h), a = w.wave * (2.45 + 0.28 * Math.sin(U.time.value * 7)), f = 0.06 * w.wave, up = 1.42 - Math.cos(a) * 0.6, b = 0.2 + Math.sin(a) * 0.6;
    Object.assign(it, { x: w.x + (hc * f - hs * b) * k, z: w.z + (hs * f + hc * b) * k, y: city.H(w.x, w.z) + (nav.offRoad(w.x, w.z) ? 0.14 : 0) + (sink(w) + up) * k, h: w.h, r: -a }), things.set(it);
  }
  say(o, what, d) {
    const { sound, hud, fares } = this.g;
    if (d > HEARD || sound.listening || sound.left > 0.1 || fares.ride?.p.voice === 'sloane') return false; // whoever is talking in the cab goes first, and nobody talks to a passenger with the same voice
    const [en, el] = SAY[what][Math.abs(o.n + Math.round(o.x)) % SAY[what].length];
    sound.say(en, 'sloane', Math.max(0.35, 1 - d / HEARD)), hud.subtitle(en, 'Η ξεναγός', 0, el);
    return true;
  }
}
