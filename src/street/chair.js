// A chair or a crate that keeps a parking place, in a street where people live. A cab that touches it knocks it over, and now and then she whose place it is comes out on her balcony and says so.
// It stops nobody: it stands where a car would be parked, between two that are, and no lane goes there.
import { look } from '../actors/people.js';
import { Kit } from './kit.js';
import { PLACE, SCOLDS } from './lines.js';
import { dice } from './paper.js';
import { balcony } from './room.js';
import { Scene } from './seldom.js';

const SCOLDED = 0.65, UP = [8, 23.5]; // how often she has heard it, and from when to when she is awake
const LONG = 2.3, WIDE = 0.95, HALF = 0.23; // metres from the middle of a cab to its bumper and its side, and half of a chair
const OUT = 0.9, STAY = 6.5, GONE = 1.2; // seconds: until she is at the rail, how long she stays there, and until she is inside again
const INSIDE = 0.75; // metres from the rail to her door

/** Of the kitchen: turned wood and a seat of straw. x is forward. */
function straw() {
  const k = new Kit(), wood = 0x8a5a2e, m = { rough: 0.6 }, reed = 0xcfae6a;
  for (const s of [-1, 1]) {
    k.tube([0.19, 0, s * 0.19], [0.18, 0.46, s * 0.185], 0.015, 0.018, wood, m, 7), k.tube([-0.2, 0, s * 0.175], [-0.18, 0.46, s * 0.165], 0.015, 0.018, wood, m, 7), k.tube([-0.18, 0.46, s * 0.165], [-0.245, 0.9, s * 0.165], 0.018, 0.013, wood, m, 7);
    k.tube([0.187, 0.16, s * 0.188], [-0.193, 0.16, s * 0.171], 0.009, 0.009, wood, m, 5), k.tube([0.185, 0.29, s * 0.187], [-0.187, 0.29, s * 0.169], 0.009, 0.009, wood, m, 5);
  }
  k.tube([0.187, 0.22, -0.188], [0.187, 0.22, 0.188], 0.009, 0.009, wood, m, 5);
  k.slab(0.4, 0.035, 0.4, 0, 0.435, 0, 0.04, reed, { rough: 0.95 });
  for (let i = 0; i < 5; i++) { const q = 0.17 - i * 0.034; for (const s of [-1, 1]) k.box(0.006, 0.003, q * 2, s * q, 0.47, 0, 0xa98544, { rough: 1 }), k.box(q * 2, 0.003, 0.006, 0, 0.47, s * q, 0xa98544, { rough: 1 }); }
  for (const y of [0.6, 0.73, 0.85]) k.box(0.014, 0.05, 0.33, -0.18 - (y - 0.46) * 0.148, y - 0.025, 0, wood, m);
  return k.done();
}
/** Of the street market: slats with corners, standing on its end so that one sees it. */
function crate() {
  const k = new Kit(), m = { rough: 0.9 }, slat = [0xc9a46c, 0xbf9558, 0xd2b07c];
  for (const s of [-1, 1]) for (const t of [-1, 1]) k.box(0.03, 0.56, 0.03, s * 0.14, 0, t * 0.18, 0xa57c46, m);
  for (let i = 0; i < 5; i++) { const y = 0.012 + i * 0.112; for (const s of [-1, 1]) k.box(0.3, 0.085, 0.008, 0, y, s * 0.199, slat[(i + s + 3) % 3], m); k.box(0.008, 0.085, 0.4, -0.158, y, 0, slat[i % 3], m); }
  k.box(0.3, 0.01, 0.4, 0, 0.001, 0, slat[0], m).box(0.3, 0.01, 0.4, 0, 0.55, 0, slat[1], m);
  return k.done();
}
export const chairModels = () => ({ straw: straw(), crate: crate() });

export function lady(r) {
  let l;
  do l = look(r); while (l.kind[0] >= 0.94);
  l.top.set([0x7d4a63, 0x3f6a72, 0x8a6a3f][Math.floor(r() * 3)]), l.legs.set(0x2c2724), l.hair.set([0xb8b4ae, 0x5b2f1f, 0x2a1d14][Math.floor(r() * 3)]);
  (l.kind = [0.9, 0, 1, 0]), (l.size = 0.94);
  return l;
}

export class Chair extends Scene {
  constructor(street, where, luck = Math.random) {
    super(street, 'chair', where);
    Object.assign(this, { luck, last: -1 });
  }
  build([x, z, h, ...rail], k, c) {
    const kind = k % 3 ? 'chair' : 'crate', y = this.g.city.H(x, z), it = this.st.things.put(kind === 'crate' ? 'crate' : 'straw', x, y, z, h + (dice(k)() - 0.5) * 0.5 + (k % 2 ? Math.PI / 2 : 0), { blob: [0.6, 0.6], far: 110 });
    return { folk: [], things: [it], it, kind, rail, k, down: 0, vx: 0, vz: 0, c };
  }
  play(q, dt) {
    this.falls(q, dt);
    if (q.her) this.scolds(q, dt);
  }
  /** As the cones of a police check do (check.js), but it has a front and a side: it goes over the way it is pushed. */
  falls(q, dt) {
    const { it } = q, { car, city, nav } = this.g;
    if (!q.down) {
      const dx = it.x - car.x, dz = it.z - car.z, c = Math.cos(car.h), s = Math.sin(car.h), u = dx * c + dz * s, v = dz * c - dx * s;
      if (Math.abs(u) > LONG + HALF || Math.abs(v) > WIDE + HALF || Math.abs(car.v) < 0.2) return;
      const go = Math.max(0.8, Math.min(5, Math.abs(car.v))) * Math.sign(car.v), a = Math.atan2(s * Math.sign(go), c * Math.sign(go)) - it.h, ahead = Math.abs(Math.cos(a)) > Math.abs(Math.sin(a));
      Object.assign(q, { down: 0.01, vx: c * go, vz: s * go, tip: ahead ? [-Math.sign(Math.cos(a)), 0] : [0, Math.sign(Math.sin(a))] }), (it.blob = null);
      this.st.sounds.clack(it.x, it.z);
      const { hour } = this.g.clock;
      if (hour >= UP[0] && hour < UP[1] && balcony(this.st.places, q.rail) && this.luck() < SCOLDED) (q.her = { t: 0, line: PLACE[this.pick(q.kind)] }), this.g.sound.preload([q.her.line[0]], SCOLDS.place0[1]);
    }
    const v = Math.hypot(q.vx, q.vz);
    if (q.down === 1 && v < 0.05) return;
    q.down = Math.min(1, q.down + dt * 3.5);
    const x = it.x + q.vx * dt, z = it.z + q.vz * dt;
    if (this.free(q.c, x, z)) (it.x = x), (it.z = z), (q.vx *= Math.exp(-dt * 3)), (q.vz *= Math.exp(-dt * 3));
    else q.vx = q.vz = 0;
    Object.assign(it, { p: (q.tip[0] * Math.PI * q.down) / 2, r: (q.tip[1] * Math.PI * q.down) / 2, y: city.H(it.x, it.z) + 0.2 * Math.min(1, q.down * 1.5) + (nav.offRoad(it.x, it.z) ? 0.14 : 0) });
    this.st.things.set(it);
  }
  /** Not into the cars it stood between. */
  free(c, x, z) {
    for (let k = 0, S = c.d.solid || []; k < S.length; k += 3) {
      const dx = x - S[k], dz = z - S[k + 1], cs = Math.cos(S[k + 2]), sn = Math.sin(S[k + 2]);
      if (Math.abs(dx * cs + dz * sn) < 2.45 && Math.abs(dz * cs - dx * sn) < 1.05) return false;
    }
    return true;
  }
  scolds(q, dt) {
    const { her, rail: [x, up, z, h] } = q, { sound, hud, city, car } = this.g;
    her.t += dt;
    if (!her.w) {
      if (her.t < 0.5) return;
      her.w = this.person(q.folk, lady(dice(q.k * 53 + 1)), x, city.H(x, z) + up, z, h, 'hold');
      her.t = 0;
    }
    const { w, t } = her, out = Math.min(1, t / OUT), back = Math.max(0, (t - OUT - STAY) / GONE), at = INSIDE * (1 - out + back);
    (w.x = x - Math.cos(h) * at), (w.z = z - Math.sin(h) * at);
    // her hands go with her shoulders: she shakes them at the cab while she speaks
    const to = Math.atan2(car.z - z, car.x - x) - h, talks = her.said && t - her.said < her.secs;
    w.h = h + Math.max(-0.7, Math.min(0.7, Math.atan2(Math.sin(to), Math.cos(to)))) + (talks ? 0.13 * Math.sin(t * 9) : 0), w.lean = 0.12 * out + (talks ? 0.06 * Math.sin(t * 6.3) : 0);
    // whoever is in the cab may finish first; if they go on and on, she has only shaken her hands
    if (out === 1 && !her.said && t < OUT + 4 && !sound.speaking && !sound.listening) {
      const [el, en] = her.line, far = Math.hypot(car.x - x, car.z - z);
      (her.said = t), (her.secs = sound.say(el, SCOLDS.place0[1], Math.max(0.25, 1 / (1 + (far / 22) ** 2))) || 3);
      if (far < 60) hud.subtitle(el, 'Από το μπαλκόνι', her.secs + 1.2, en);
    }
    if (back >= 1) this.st.folk.hold.who.delete(w), (q.folk.length = 0), (q.her = null);
  }
  /** Which of her lines: not the one before, and none about a chair if it was a crate. */
  pick(kind) {
    const all = PLACE.flatMap(([, , what], k) => ((what && what !== kind) || k === this.last ? [] : [k]));
    return (this.last = all[Math.floor(this.luck() * all.length)]);
  }
}
