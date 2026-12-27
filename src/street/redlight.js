// The cameras at red lights as one sees them: a grey box on a post just before the line, a blue sign further back, a flash and a shutter. When they take a picture is in src/game/redlight.js.
// For now only for a page that is opened with ?cameras. It is money of the game, and never more than half of what somebody has.
import { fine } from '../game/check.js';
import { Camera, CAMERAS, CAUGHT, place, SIGN } from '../game/redlight.js';
import { Kit } from './kit.js';

export const CAMERAS_ON = typeof location !== 'undefined' && new URLSearchParams(location.search).has('cameras');
const NEAR = 220, BYE = 280; // metres: from here on they are put up, and beyond that taken away
const KERB = 0.45; // metres from the kerb to a post
const FLASH = 0.16; // seconds that the lamp is lit
const GREY = 0x8d9396;

const post = () => new Kit().tube([0, 0, 0], [0, 2.75, 0], 0.055, 0.055, GREY, { rough: -0.45 }, 10).box(0.3, 0.02, 0.3, 0, 0, 0, 0x5c6164)
  .slab(0.44, 0.56, 0.34, 0, 2.7, 0, 0.04, 0xb9bec0, { rough: 0.5 }).box(0.16, 0.03, 0.38, 0.17, 3.24, 0, 0x5c6164)
  .tube([0.215, 3.1, 0], [0.245, 3.1, 0], 0.075, 0.075, 0x0c0d10, { rough: 0.1 }, 16).box(0.012, 0.15, 0.24, 0.222, 2.78, 0, 0x2a2d30).done();
const lamp = () => new Kit().box(0.012, 0.13, 0.22, 0.231, 2.79, 0, 0xf4f8ff, { glow: 40 }).done();
const sign = () => new Kit().tube([0, 0, 0], [0, 2.75, 0], 0.03, 0.03, GREY, { rough: -0.45 }, 8).box(0.02, 0.62, 0.92, 0.035, 2.1, 0, 0x7d8285).sheet(0.9, 0.6, 0.047, 2.11, 0, 0xffffff, { pic: 'camera', glow: 0.5 }).done();
export const redlightModels = () => ({ eye: post(), eyeLamp: lamp(), eyeSign: sign() });

export class Redlight {
  constructor(st) {
    Object.assign(this, { st, g: st.g, up: new Map(), eyes: [], wait: 0, said: [] }); // up, eyes: by their number in CAMERAS. An eye stays, for it knows whom it has just fined
  }
  update(dt, playing) {
    const { car, traffic, nav } = this.g;
    if ((this.wait -= dt) <= 0) (this.wait = 0.5), this.stand();
    for (const c of this.up.values()) {
      if (c.lit > 0 && (c.lit -= dt) <= 0) this.shine(c, 0);
      if (playing && c.eye.look(car, traffic.time) && !nav.shut.off(c.at.e)) this.caught(c);
    }
  }
  /** Puts up those that are near, once their street and its houses are there. */
  stand() {
    const { car, nav, city } = this.g;
    CAMERAS.forEach((o, n) => {
      const d = Math.hypot(o[1] - car.x, o[2] - car.z), c = this.up.get(n);
      if (c && d > BYE) [c.post, c.lamp, c.sign].forEach((t) => this.st.things.drop(t)), this.up.delete(n);
      if (d > NEAR || (c && c.sign)) return;
      const at = c?.at ?? place(nav, o);
      if (!at) return;
      const detail = ([x, z]) => city.around(x, z, 0).some((k) => k.detail === 'on');
      if (!c && detail([at.x, at.z])) this.raise(n, at);
      const up = this.up.get(n);
      if (up && detail(this.spot(at, -SIGN))) up.sign = this.warn(at);
    });
  }
  /** A place so many metres past the line, at the kerb to the right of whoever drives there. */
  spot({ x, z, dx, dz, e }, u) { const v = e.hw + KERB; return [x + dx * u - dz * v, z + dz * u + dx * v]; }
  /** The first of these places that is free. */
  free(at, us) {
    const { st, g } = this;
    for (const u of us) { const [x, z] = this.spot(at, u); if (g.nav.offRoad(x, z) && st.places.clear(x, z, 0.2, 0.25)) return { x, z }; }
    return null;
  }
  put(name, { x, z }, h, o) { return this.st.things.put(name, x, this.g.city.H(x, z) + 0.14, z, h, o); }
  /** Without a post that one can see there is no camera. */
  raise(n, at) {
    const p = this.free(at, [-3, -4, -5, -6, -7, -8, -9, -10, -12, -14]), h = Math.atan2(at.dz, at.dx);
    if (!p) return;
    (this.eyes[n] ??= new Camera(at)).at = at;
    this.up.set(n, { at, eye: this.eyes[n], lit: 0, sign: null, x: p.x, z: p.z, post: this.put('eye', p, h, { far: 160, blob: [0.5, 0.5] }), lamp: this.put('eyeLamp', p, h, { far: 160, lit: 0 }) });
  }
  warn(at) {
    const p = this.free(at, [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6, 8, -8, 10, -10].map((u) => u - SIGN));
    return p && this.put('eyeSign', p, Math.atan2(-at.dz, -at.dx), { far: 160, blob: [0.3, 0.3] });
  }
  shine(c, lit) { (c.lamp.lit = lit), this.st.things.paint(c.lamp); }
  caught(c) {
    const { fares, record } = this.g, { sounds } = this.st, euros = fine(fares.money);
    (c.lit = FLASH), this.shine(c, 1), this.blink();
    sounds.once(c.x, c.z, 0.35, (A, t, o) => { for (const k of [0, 0.09]) sounds.puff(A, t + k, o, 3600, 1.2, 0.03, 0.9), sounds.note(A, t + k, o, 1500, 0.025, 0.3, 'square'); }, 30);
    if (euros) fares.spend(euros, `Κάμερα, κόκκινο: −${euros} €`);
    record.note('camera', { ...(euros && { fine: euros }) });
    this.passenger();
  }
  /** The post is already behind the driver, but the street before them lights up. Once, and faint for whoever has asked for less movement. */
  blink() {
    const e = document.createElement('div'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    e.style.cssText = 'position:fixed;inset:0;z-index:1;pointer-events:none;background:#f4f8ff;opacity:0';
    document.body.append(e);
    e.animate([{ opacity: calm ? 0.12 : 0.55 }, { opacity: 0 }], { duration: calm ? 500 : 260, easing: 'ease-out' }).onfinish = () => e.remove();
  }
  /** They see it too. Where they can be answered it is part of the conversation: see `saw` in talk.js. */
  passenger() {
    const { fares } = this.g, R = fares.ride;
    if (!R || R.p.guest) return;
    const left = CAUGHT.filter((l) => !this.said.includes(l)), all = left.length ? left : CAUGHT, line = all[Math.floor(Math.random() * all.length)], [el, en] = line;
    this.said.push(line);
    if (fares.talk.on) this.st.sights.push({ el, en, theme: 'camera', time: performance.now() });
    else fares.tell([line]);
  }
}
