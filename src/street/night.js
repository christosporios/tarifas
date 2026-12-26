// What late.js knows, as one sees it from the cab: a few women on the pavement of Συγγρού, alone or two together, and the lamps over some doors round Φυλής.
// They cost what passers-by and signs cost: no light of their own, no new material, no further draw call.
import { Color } from 'three';
import { CITY } from '#here';
import { walk } from '../actors/gait.js';
import { look } from '../actors/people.js';
import { AVENUE, clothes, groups, lampOver, late, nightAt, ROOM, STREETS } from './late.js';
import { Kit } from './kit.js';

const REACH = 170, GONE = 200, SIGHT = 90; // metres: nearer than the first they are there, further than the second no longer, and nobody comes or goes nearer than the third before the driver's eyes
const KERBSIDE = [0.9, 1.7], STROLL = 0.75, WAY = 2.6; // metres behind the kerb (the second where a tree or a post is in the way), metres a second, and how far they walk up and down
const EITHER = 90, KERB = [5, 14]; // metres: how far from their place they may stand, and how much of the kerb before them has to be free of parked cars, and had better be: otherwise the driver sees nothing but roofs
const LAMP = { reach: 1.7, out: 0.45, high: [2.86, 3.42] }; // over the door of a block of flats, and of an old house
const RED = { glass: new Color(0.042, 0.0004, 0.0002), light: [4.4, 0.08, 0.06] }, PLAIN = { glass: new Color(0.8, 0.55, 0.3), light: [2, 1.45, 0.85] };
const turned = (a) => Math.atan2(Math.sin(a), Math.cos(a));

/** A bulb in a glass, on a short iron arm. The wall is at 0 and it looks towards +x. */
export function doorLamp() {
  const k = new Kit(), iron = 0x23262a;
  k.box(0.02, 0.13, 0.09, 0.01, -0.02, 0, iron).tube([0, 0.05, 0], [0.19, 0.09, 0], 0.011, 0.011, iron, {}, 5).tube([0.19, 0.03, 0], [0.19, 0.11, 0], 0.045, 0.03, iron, {}, 8);
  return k.ball(0.19, -0.03, 0, 0.082, 0.1, 0.082, 0xffffff, { rough: 0.2, glow: 9, paint: 1 }, 10).done();
}

export class Night {
  constructor(street) {
    Object.assign(this, { st: street, g: street.g, frame: 0, here: new Map(), lamps: new Map() });
  }
  update(dt, playing) {
    if (!CITY.late) return;
    if (this.frame++ % 20 === 0) this.look(playing);
    for (const { who } of this.here.values()) for (const p of who) this.live(p, dt), this.g.people.others.push(p); // passers-by walk round them; the list is emptied for each picture (evzones.js)
  }
  /** Is somebody of them that near? */
  near(x, z, d = ROOM) {
    for (const { who } of this.here.values()) for (const p of who) if (Math.hypot(p.x - x, p.z - z) < d) return true;
    return false;
  }
  look(playing) {
    const { clock, car } = this.g, night = nightAt(clock.moment);
    this.light(night, clock.hour);
    const near = AVENUE.some(([x, z], k) => k && Math.hypot(car.x - (x + AVENUE[k - 1][0]) / 2, car.z - (z + AVENUE[k - 1][1]) / 2) < 700);
    if (!near && !this.here.size) return;
    if (night !== this.night) (this.night = night), (this.all = groups(night));
    const { rain } = this.g.weather, fits = (q) => late(clock.hour) && !(q.phone && rain > 0.12), far = (q) => Math.hypot(q.x - car.x, q.z - car.z), seen = (q) => playing && this.st.closed.seen(q.x, q.z, SIGHT);
    for (const [n, q] of this.here) if ((far(q) > GONE && far(q.place) > GONE) || (!(q.night === night && fits(q)) && !seen(q))) this.go(n);
    for (const q of this.all) if (!this.here.has(q.n) && !(q.again > this.frame) && fits(q) && far(q) < REACH && !seen(q) && this.known(q.x, q.z)) this.come(q, seen);
  }

  // ---------------------------------------------------------------- Συγγρού
  /** Has all that stands about there been loaded, the parked cars as well? */
  known(x, z) {
    const all = this.g.city.around(x, z, 0);
    return all.length > 0 && all.every((c) => c.detail === 'on');
  }
  /** Room for them on the pavement near the place: away from trees, stops and whoever hails a cab, and where cars are not parked right before them. */
  room({ x, z, dx, dz, walks }) {
    const { g: { nav, people, fares }, st: { places } } = this, cars = [...places.cars(x, z, EITHER + KERB[1])], way = walks ? [-1, 0, 1] : [0];
    let best = null, [most, plenty] = KERB;
    for (let off = 0; off <= EITHER && most < plenty; off = off > 0 ? -off : 6 - off) {
      const hit = nav.nearest(x + dx * off, z + dz * off, 30, (e) => STREETS.includes(nav.names[e.name]?.[0]) && people.path(e, 1));
      if (!hit || hit.s < WAY + 3 || hit.s > hit.e.len - WAY - 3 || !this.known(hit.x, hit.z)) continue;
      for (const behind of KERBSIDE) {
        const [px, pz, ux, uz] = people.side(hit.e, hit.s, 1, behind), free = (o) => places.clear(px + ux * WAY * o, pz + uz * WAY * o, walks ? 0.4 : 0.65) && nav.offRoad(px + ux * WAY * o, pz + uz * WAY * o);
        if (!way.every(free) || fares.hail.some((h) => Math.hypot(h.x - px, h.z - pz) < ROOM)) continue;
        let kerb = plenty;
        for (const c of cars) {
          const ahead = (c.x - px) * ux + (c.z - pz) * uz;
          if (ahead < 3.5 && Math.abs((c.z - pz) * ux - (c.x - px) * uz) < 3.4) kerb = Math.min(kerb, Math.max(0, -ahead - 2.3));
        }
        if (kerb > most) (most = kerb), (best = { x: px, z: pz, dx: ux, dz: uz });
      }
    }
    return best;
  }
  come(q, seen) {
    const at = this.room(q);
    if (!at || seen(at)) return void (q.again = this.frame + 200); // somebody hails a cab there, or the driver would see them come: look again in some seconds
    const { st, g: { people, city } } = this, along = Math.atan2(at.dz, at.dx), few = st.k < 0.45 ? 1 : q.many;
    const who = Array.from({ length: few }, (_, k) => {
      const two = few > 1, side = k ? 1 : -1, x = at.x + (two ? at.dx * 0.42 * side : 0), z = at.z + (two ? at.dz * 0.42 * side : 0);
      // two talk to each other; one alone looks along the pavement, and not at the road like somebody who wants a cab
      const h = two ? along + (k ? Math.PI : 0) + 0.35 * side : along + (q.n % 2 ? Math.PI : 0) + 0.3, o = { x, z, h, look: clothes(look(), q.n * 2 + k), phase: q.n + k * 2, stride: 0, wave: 0, umbrella: false };
      if (q.phone) {
        const w = st.folk.add('hold', x, city.H(x, z) + 0.14, z, h, o);
        return Object.assign(w, { it: st.things.put('phone', x, w.y, z, h, { far: 60, s: w.look.size }), home: h });
      }
      people.actors.push(o);
      return Object.assign(o, { home: h, walks: q.walks, from: at, to: 0, wait: 2 + (q.n % 5) });
    });
    this.here.set(q.n, { ...q, place: q, night: this.night, x: at.x, z: at.z, who });
  }
  go(n) {
    const { st, g: { people } } = this;
    for (const p of this.here.get(n).who) {
      if (p.it) st.things.drop(p.it), st.folk.drop(p);
      else people.actors = people.actors.filter((q) => q !== p);
    }
    this.here.delete(n);
  }
  /** They shift about, and one alone walks a few steps up and down. */
  live(p, dt) {
    if (p.it) return;
    p.umbrella = this.g.weather.rain > 0.12;
    let want = p.home + 0.22 * Math.sin(this.g.clock.moment / 4100 + p.phase);
    if (p.walks && (p.wait -= dt) < 0) {
      const { from } = p, x = from.x + from.dx * p.to * WAY, z = from.z + from.dz * p.to * WAY, dx = x - p.x, dz = z - p.z, l = Math.hypot(dx, dz), step = Math.min(l, STROLL * dt);
      if (l < 0.05) (p.wait = 4 + ((p.phase * 7.3) % 6)), (p.to = p.to > 0 ? -1 : 1), (p.home = Math.atan2(from.dz, from.dx) + (p.to > 0 ? 0.3 : Math.PI - 0.3));
      else {
        want = Math.atan2(dz, dx);
        if (Math.abs(turned(want - p.h)) < 0.6) (p.x += (dx / l) * step), (p.z += (dz / l) * step);
      }
    }
    p.h += turned(want - p.h) * Math.min(1, dt * 3);
    walk(p, dt);
  }

  // ---------------------------------------------------------------- Φυλής
  /** Hangs up the lamps of the pieces that have come, takes along those of the pieces that have gone, and lights each at its own time. */
  light(night, hour) {
    const { city } = this.g, { things } = this.st;
    if (city.version !== this.version) {
      const now = new Set();
      for (const c of city.chunks.values()) if (c.detail === 'on' && c.d.doors?.length) now.add(c.d), this.lamps.has(c.d) || this.lamps.set(c.d, this.hang(c.d, night));
      for (const [d, list] of this.lamps) if (!now.has(d)) list.forEach((l) => things.drop(l.it)), this.lamps.delete(d);
      this.version = city.version;
    }
    let news = false;
    for (const [d, list] of this.lamps) for (const l of list) {
      const on = late(hour, [l.on, l.off]);
      if (on === l.lit) continue;
      (l.lit = on), (l.it.lit = on ? 1 : 0), things.paint(l.it), (news = true);
      l.light.forEach((v, k) => (d.glows[l.at + k] = on ? v : 0));
    }
    if (news) this.version = ++city.version;
  }
  hang({ doors: D, glows }, night) {
    const out = [];
    for (let k = 0; k < D.length; k += 6) {
      const [x, y, z, nx, nz, old] = D.subarray(k, k + 6), l = lampOver(x, z, old, night);
      if (!l) continue;
      const { glass, light } = l.red ? RED : PLAIN, it = this.st.things.put('doorLamp', x, y + LAMP.high[old], z, Math.atan2(nz, nx), { tint: glass, lit: 0, far: 150 });
      if (!it) break;
      glows.push(x + nx * LAMP.out, y, z + nz * LAMP.out, LAMP.reach, 0, 0, 0);
      out.push({ ...l, it, light, at: glows.length - 3, lit: false });
    }
    return out;
  }
}
