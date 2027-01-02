// The driver of a double-parked car, who is in a shop: out of its door they call to whoever hoots or waits behind the car, and when it is to go they run back to it.
// When the car stops and drives off is up to the traffic (game/flow.js). Its hazard lights and its indicator are all that a page is told, and all that this goes by, so everybody sees the same.
import { rnd } from '../../tools/grid.mjs';
import { walk } from '../actors/gait.js';
import { look } from '../actors/people.js';
import { beware } from '../game/carols.js';
import { BOTH, MOTO, VAN } from '../game/flow.js';
import { pops, SAY, VOICES } from '../game/minute.js';
import { dice } from './paper.js';

const NEAR = 110, HEARD = 45; // metres from the cab within which there is somebody, and within which one hears them
const DOORS = ['cafes', 'pies', 'hatches'], REACH = 6, TAIL = 1.2; // the shops whose doors the page knows (chunk.worker.js), and how many metres along the street one of them may be from where the cab behind sees them best: so far behind the car, which hides whoever stands beside it
const INSIDE = 0.5, OUT = 0.7, SLIM = 0.4, KERB = 4, WIDE = 14; // metres behind the wall where nobody sees them, and before it when they call, or where the pavement is as narrow as in the old streets; how near the car they come where it is wide, and how far from it a wall may be
const WALKS = 1.6, RUNS = 3.4; // m/s
const STAYS = 3.4, REST = 2.2; // seconds at the door, and between two calls
const BEHIND = 13, PATIENT = 2.5, AGAIN = 14; // metres behind the car and seconds for which our cab waits there until they call without a horn, and seconds until they do it again
const ACROSS = [0.7, 1.6, 2.8, 4.2, 5.8]; // metres before its bonnet at which they try to get through between those who have parked

const stands = (c) => c.blink === BOTH && c.v < 0.2, one = (c) => (c.kind < MOTO || c.kind === VAN) && pops(c.look); // the refuse lorry has its hazard lights on as well

export class Minute {
  constructor(street) {
    Object.assign(this, { st: street, g: street.g, who: new Map(), came: new WeakSet(), still: 0 });
  }
  /** That car honks, or would: true if somebody calls instead. */
  hears(c) {
    const k = this.who.get(c);
    if (!k || k.step === 'none' || k.step === 'runs') return false;
    this.call(k);
    return true;
  }

  update(dt) {
    const { car, traffic } = this.g, far = (c) => Math.hypot(c.x - car.x, c.z - car.z);
    for (const c of traffic.cars) if (c.blink === BOTH && !this.who.has(c) && one(c) && far(c) < NEAR) stands(c) ? this.come(c) : this.came.add(c);
    if (!this.who.size) return;
    const here = new Set(traffic.cars);
    let waits = false;
    for (const [c, k] of this.who) {
      if (!here.has(c) || far(c) > NEAR + 20 || c.v > 1) { this.show(k, false), this.who.delete(c); continue; }
      if (k.step === 'none') continue;
      if (c.blink !== BOTH && k.step !== 'runs') this.run(k);
      if (this.behind(c)) {
        waits = true;
        if ((this.still += dt) > PATIENT && this.st.t - k.called > AGAIN && k.step !== 'runs') this.call(k);
      }
      if (dt && k.on) this.play(k, dt);
    }
    if (!waits) this.still = 0;
  }
  /** Does our cab stand behind that car, because of it? */
  behind(c) {
    const { car } = this.g, cs = Math.cos(c.h), sn = Math.sin(c.h), dx = car.x - c.x, dz = car.z - c.z, u = -(dx * cs + dz * sn) - c.len / 2;
    return Math.abs(car.v) < 0.4 && u > 0 && u < BEHIND && Math.abs(dz * cs - dx * sn) < 2.2 && Math.cos(car.h - c.h) > 0.6;
  }
  /** u metres ahead of the middle of a car, and v to its right. */
  at(c, u, v) { const cs = Math.cos(c.h), sn = Math.sin(c.h); return [c.x + cs * u - sn * v, c.z + sn * u + cs * v]; }

  come(c) {
    const door = this.door(c);
    if (!door) return void this.who.set(c, { step: 'none' }); // no pavement there: it is a car like any other
    const l = look(dice(c.look * 13 + 5)), [x, z] = door.in, k = { c, door, x, z, h: 0, look: l, phase: 0, stride: 0, wave: 0, umbrella: false, step: 'in', t: 0, calls: 0, called: -99, way: [], voices: VOICES[+(l.kind[0] < 0.94)], on: false };
    this.who.set(c, k);
    if (!this.came.has(c)) return;
    // we have seen it stop, so we see them get out
    ([k.x, k.z] = door.way[0]), (k.h = c.h), (k.step = 'goes'), (k.way = [...door.way.slice(1), door.out, door.in]);
    this.show(k, true);
  }
  /** Where they have gone: a shop beside the car, or else up to the houses. way: from the driver's door to the pavement. Null where there is none. */
  door(c) {
    const { city } = this.g, { places } = this.st, cs = Math.cos(c.h), sn = Math.sin(c.h), aside = (x, z) => (z - c.z) * cs - (x - c.x) * sn;
    const seen = -c.len / 2 - TAIL;
    let best = null, least = REACH;
    for (const { detail, d } of city.around(c.x, c.z, 20)) for (const kind of detail === 'on' ? DOORS : []) for (let i = 0, S = d[kind] || []; i < S.length; i += 4) {
      const [x, z, nx, nz] = S.slice(i, i + 4), u = Math.abs((x - c.x) * cs + (z - c.z) * sn - seen), v = aside(x, z);
      if (u < least && v > c.hw + 1 && v < 14 && nx * sn - nz * cs > 0.5) (least = u), (best = { coffee: kind === 'cafes', x, z, nx, nz });
    }
    // of the places by the houses rather one that nobody who has parked hides from the cab behind
    const eye = [seen - 6, -0.4], shows = (u, v) => [0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9].every((k) => !places.parked(...this.at(c, eye[0] + (u - eye[0]) * k, eye[1] + (v - eye[1]) * k)));
    for (const u of best ? [] : [seen, seen - 2.5, seen + 2.5, 1]) {
      const from = this.at(c, u, 0);
      let v = WIDE;
      places.stage.walls(...from, -sn, cs, WIDE, (t) => ((v = Math.min(v, t)), false));
      if (v === WIDE || v < c.hw + 2 * SLIM || !places.clear(...this.at(c, u, v - SLIM), 0.2, 0.25)) continue;
      const [x, z] = this.at(c, u, v), good = shows(u, Math.min(v - SLIM, c.hw + KERB));
      if (good || !best) best = { x, z, nx: sn, nz: -cs };
      if (good) break;
    }
    if (!best) return null;
    const { x, z, nx, nz } = best, deep = aside(x, z) - c.hw, off = Math.max(SLIM, Math.min(OUT, deep - SLIM), deep - KERB), out = [x + nx * off, z + nz * off], v = aside(...out), left = -c.hw - 0.45, half = c.len / 2;
    const through = (u) => { for (let w = c.hw; w < v; w += 0.5) { const p = this.at(c, half + u, w); if (places.parked(...p) || !places.clear(...p, 0.2, 0.25)) return false; } return true; };
    const u = half + (ACROSS.find(through) ?? ACROSS[0]);
    return { ...best, out, in: [x - nx * INSIDE, z - nz * INSIDE], way: [[0.3, left], [half + 0.6, left], [u, c.hw + 0.5], [u, Math.max(v - 0.3, c.hw + 0.6)]].map((p) => this.at(c, ...p)) };
  }

  call(k) {
    const { t } = this.st;
    if (t - k.called < REST) return;
    k.called = t;
    this.say(k, k.calls++ % 3 ? 'again' : k.door.coffee ? 'coffee' : 'wait');
    if (k.step === 'goes') return; // over their shoulder
    this.show(k, true);
    (k.step = 'calls'), (k.t = 0), (k.way = [k.door.out]);
  }
  run(k) {
    const { way, out } = k.door, left = k.step === 'goes' ? Math.max(0, k.way.length - 2) : 0; // of the way there, if they are still on it
    if (k.calls) this.say(k, 'go');
    this.show(k, true);
    (k.way = [...(k.step === 'goes' ? [] : [out]), ...way.slice(0, way.length - left).reverse()]), (k.step = 'runs');
  }
  play(k, dt) {
    const { car } = this.g, cs = Math.cos(car.h), sn = Math.sin(car.h), { wait, push } = beware((k.x - car.x) * cs + (k.z - car.z) * sn, (k.z - car.z) * cs - (k.x - car.x) * sn, car.v, dt);
    k.t += dt;
    if (k.step === 'calls' && k.t > STAYS && !k.way.length) (k.step = 'back'), (k.way = [k.door.in]);
    (k.x -= sn * push), (k.z += cs * push);
    const [to] = k.way, at = k.step === 'calls' ? car : k.c, dx = (to ? to[0] : at.x) - k.x, dz = (to ? to[1] : at.z) - k.z, d = Math.hypot(dx, dz), turn = Math.atan2(dz, dx) - k.h;
    if (d > 0.05) k.h += Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, dt * 9);
    if (to && !wait) {
      const go = Math.min(d, (k.step === 'runs' || k.step === 'calls' ? RUNS : WALKS) * dt);
      (k.x += (dx / (d || 1)) * go), (k.z += (dz / (d || 1)) * go);
      if (d - go < 0.1) k.way.shift();
      if (!k.way.length && k.step !== 'calls') this.show(k, false), k.step !== 'runs' && (k.step = 'in'); // in the shop, or at the wheel
    }
    k.wave += ((k.step === 'calls' && !to ? 1 : 0) - k.wave) * Math.min(1, dt * 6);
    walk(k, dt);
  }
  /** Among the walkers, or out of sight. */
  show(k, on) {
    const { people } = this.g;
    if (!!k.on === on) return;
    k.on = on;
    if (on) people.actors.push(k);
    else people.actors = people.actors.filter((q) => q !== k);
  }
  say(k, what) {
    const { car, hud, sound, fares } = this.g, d = Math.hypot(k.x - car.x, k.z - car.z);
    if (d > HEARD || sound.listening) return;
    const [el, en] = SAY[what][Math.floor(rnd(k.c.look, k.calls, 5) * SAY[what].length)], usual = k.voices[k.c.look % 2], voice = usual === fares.ride?.p.voice ? k.voices.find((v) => v !== usual) : usual;
    sound.say(el, voice, Math.max(0.35, 1 - d / HEARD));
    if (!(sound.left > 0.1)) hud.subtitle(el, 'Από το μαγαζί', 0, en); // the words of a passenger who is speaking stay on the screen
  }
}
