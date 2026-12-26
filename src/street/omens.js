// The city believes your stories. After a tale the driver told, something in the street quietly proves it.
// Each theme has three steps, from "did I just see that?" to beyond doubt.
import * as THREE from 'three';
import { sink, walk } from '../actors/gait.js';
import { U } from '../world/materials.js';
import { SIGHTS } from './lines.js';

const rnd = (a = 1, b = 0) => b + Math.random() * (a - b), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (v, a, b) => Math.min(Math.max(v, a), b);
const ease = (t) => (t = clamp(t, 0, 1)) * t * (3 - 2 * t);
const C = (h) => new THREE.Color(h), BLACK = C(0x0b0b0d), FUR = [0x2b2927, 0xc98a4e, 0x9b958b, 0xefe8da].map(C);
const _m = new THREE.Matrix4(), _p = new THREE.Vector3();

/** One performance: its props, where it is, and what it does each frame. */
class Act {
  constructor(om, theme, level) {
    Object.assign(this, { om, st: om.st, theme, level, line: level, age: 0, seen: 0, need: 0.4, far: 40, life: 110, at: [0, 0, 0], own: [], step: null });
  }
  put(name, x, y, z, h, o) {
    const it = this.st.things.put(name, x, y, z, h, { far: 200, ...o });
    this.own.push(() => this.st.things.drop(it));
    return it;
  }
  set(it, o) { if (it) this.st.things.set(Object.assign(it, o)); }
  person(pose, x, z, h, o, style) {
    const w = this.st.folk.add(pose, x, this.st.places.y(x, z), z, h, o);
    if (!w) return null;
    Object.assign(w.look, style), (w.worn = []);
    this.own.push(() => this.st.folk.drop(w));
    this.spot(x, z, 0.45);
    return w;
  }
  /** Something a person carries: u forward, y up, v to the right, all from the feet. */
  wear(w, name, u, y, v = 0, o) {
    const it = w && this.put(name, w.x, w.y + y, w.z, w.h, o);
    if (it) w.worn.push([it, u, y, v]), this.fit(w);
    return it;
  }
  fit(w) {
    const c = Math.cos(w.h), s = Math.sin(w.h), k = w.look.size;
    for (const [it, u, y, v] of w.worn) this.set(it, { x: w.x + (c * u - s * v) * k, y: w.y + (y + sink(w)) * k, z: w.z + (s * u + c * v) * k, h: w.h });
  }
  turn(w, to, dt, rate = 3) {
    const d = wrap(to - w.h);
    if (Math.abs(d) < 0.004) return;
    w.h += d * Math.min(1, dt * rate);
    this.fit(w);
  }
  to(w) { const { car } = this.st.g; return Math.atan2(car.z - w.z, car.x - w.x); }
  /** Walkers go round it for as long as it is there. how: 'spot' if it holds a cab up too, 'soft' if not. */
  spot(x, z, r, how = 'spot') {
    for (const c of this.st.g.city.around(x, z, 0)) if (c.d?.spots) {
      const d = c.d, all = () => (how === 'soft' ? d.soft : d.spots);
      this.st.places[how](c, x, z, r);
      this.own.push(() => {
        for (let k = 0, S = all(); k < S.length; k += 3) if (Math.abs(S[k] - x) < 1e-3 && Math.abs(S[k + 1] - z) < 1e-3) S[k] = 1e6;
      });
      return;
    }
  }
  end() { this.own.forEach((f) => f()), (this.own.length = 0); }
}

/** A place in a group: v metres along the street and `back` from the kerb, since people in a row hide each other from the road. */
const apart = (om, p, v, back) => {
  const x = p.x + p.ux * v, z = p.z + p.uz * v, bx = x - Math.cos(p.h) * back, bz = z - Math.sin(p.h) * back;
  return om.st.places.clear(bx, bz, 0.4, 0.5) ? [bx, bz] : [x, z];
};
const face = (p) => [p.x, p.y + 1.4, p.z];

const PLAYS = {
  agents(a, lv, om) {
    if (lv === 0) return om.saloon(a);
    const p = om.stage.ahead(lv === 1 ? { r: 0.5 } : { wide: 2.7, r: 0.45 });
    if (!p) return false;
    a.at = face(p);
    const men = (lv === 1 ? [0] : [-1.15, 0, 1.15]).map((v) => {
      const w = a.person(undefined, p.x + p.ux * v, p.z + p.uz * v, p.h, {}, { top: BLACK, legs: BLACK, hair: C(0x15110e), size: 1.02, kind: [1.06, 0, 0, 0] });
      a.wear(w, 'shades', 0.108, 1.635), a.wear(w, 'hat', 0.0, 1.71), a.wear(w, 'shirt', 0.128, 1.26);
      return w;
    }).filter(Boolean);
    if (lv === 2) om.saloon(a, true);
    a.step = (dt, d) => men.forEach((w, i) => a.turn(w, d < 13 && a.told ? a.to(w) + Math.PI * 0.8 : a.to(w), dt, d < 13 ? 6 - i : 2.5));
    return men.length > 0;
  },

  spray(a, lv, om) {
    const h = om.heading(), sky = om.stage.skyline(h), rise = clamp(sky.tan + 0.09, 0.2, 0.36), { car } = om.g;
    if (sky.tan > 0.3 || om.trails.mesh.visible) return false;
    om.trails.start(lv, car.x, car.y, car.z, h, rise, [24, 46, 50][lv]);
    const m = om.trails.mesh.position;
    a.own.push(() => (om.trails.mesh.visible = false));
    a.at = [m.x, m.y, m.z], (a.far = 9000), (a.life = 200), (a.need = 1.2);
    om.sounds.jet(m.x, m.z);
    // nothing to say before there is something to see
    a.ready = () => om.trails.t > om.trails.secs * [0.55, 0.5, 0.5][lv];
    a.step = () => { if (!om.trails.mesh.visible) a.done = true; };
    a.stay = true;
    return true;
  },

  aliens(a, lv, om) {
    if (lv === 2) return om.parked(a);
    return U.night.value > 0.5 ? om.lights(a, lv) : om.peek(a, lv);
  },

  birds(a, lv, om) {
    const { car } = om.g, P = om.st.pigeons;
    let f = [...P.flocks].filter((f) => !f.birds.some((b) => b.go) && f.birds.length > 9 && Math.hypot(f.homes[f.at][0] - car.x, f.homes[f.at][1] - car.z) < 70).find((f) => om.stage.visible(f.homes[f.at][0], om.st.places.y(...f.homes[f.at]) + 0.2, f.homes[f.at][1], 60));
    if (!f) {
      const p = om.stage.ahead({ min: 34, max: 90, r: 0.5, wide: lv ? 3.6 : 1.8, low: true });
      if (!p) return false;
      f = P.add([[p.x, p.z, 1.0]], [14, 24, 27][lv], { along: [p.ux, p.uz], calm: 1e9 });
      a.own.push(() => P.drop(f));
    }
    const [x, z] = f.homes[f.at], cols = lv === 2 ? 3 : Math.ceil(Math.sqrt(f.birds.length) * (f.along ? 1.7 : 1)), gap = 0.4, [ux, uz] = f.along || [1, 0], y = om.st.places.y(x, z);
    a.at = [x, y + 0.2, z], (a.far = 23), (a.need = 0.5);
    let t = 0, shift = 0, way = 1;
    a.ready = () => t > (lv ? 3.5 : 1.2);
    f.mind = (b, _, dt) => {
      const red = t % 1.5 < 0.16 ? 1 : 0;
      b.blink = t > 1 ? red : 0;
      b.eat = false, (b.peck *= 0.8);
      const look = clamp(wrap(Math.atan2(car.z - b.z, car.x - b.x) - b.h), -2.5, 2.5);
      if (!lv) return void ((b.walk = 0), (b.head += (look - b.head) * Math.min(1, dt * 7)));
      const i = b.i % cols, j = Math.floor(b.i / cols), rows = Math.ceil(f.birds.length / cols), u = (lv === 2 ? (j - rows / 2) * 0.42 + shift : (i - (cols - 1) / 2) * gap), v = lv === 2 ? (i - 1) * 0.3 : (j - (rows - 1) / 2) * gap;
      const tx = x + ux * u - uz * v, tz = z + uz * u + ux * v, dx = tx - b.x, dz = tz - b.z, l = Math.hypot(dx, dz), v0 = lv === 2 && t > 4 ? 0.42 : 0.7;
      if (l > 0.02) {
        const s = Math.min(l, v0 * dt);
        (b.x += (dx / l) * s), (b.z += (dz / l) * s);
        if (l > 0.06) b.h += wrap((lv === 2 && t > 4 ? Math.atan2(uz * way, ux * way) : Math.atan2(dz, dx)) - b.h) * Math.min(1, dt * 7);
        b.ph = lv === 2 && t > 4 ? t * 11 : b.ph + dt * 15;
      } else if (lv === 1) b.h += wrap(Math.atan2(uz, ux) - b.h) * Math.min(1, dt * 6);
      b.head += ((lv === 1 && l < 0.1 ? look : 0) - b.head) * Math.min(1, dt * 6);
    };
    const mind = f.mind;
    a.step = (dt) => {
      t += dt;
      if (lv === 2 && t > 4) (shift += way * dt * 0.36), Math.abs(shift) > (f.along ? 0.9 : 1.6) && (way = -Math.sign(shift));
      if (!f.mind) a.done = a.stay = true; // they took off: the parade is over
    };
    a.own.push(() => { if (f.mind === mind) f.mind = null; for (const b of f.birds) (b.blink = 0), (b.walk = 0); });
    return true;
  },

  moustache(a, lv, om) {
    const reader = (p, v = 0, big = 1, back = 0) => {
      const w = a.person('hold', ...apart(om, p, v, back), p.h, {}, { top: C(0x4a4237), legs: C(0x2b2a28), hair: C(0x15110e), skin: C(0xbf8a66), size: 1, kind: [1.08, 0, 0, 0] });
      a.wear(w, 'hat', 0, 1.71), a.wear(w, 'eyes', 0.1, 1.632), a.wear(w, 'moustache', 0.122, 1.545, 0, { s: big });
      const paper = a.wear(w, 'newspaper', 0.33, 1.24);
      return w && { w, paper, big, down: 0 };
    };
    const men = [];
    const p = om.stage.ahead(lv === 2 ? { wide: 2.7, r: 0.5 } : { max: 95 });
    if (!p) return false;
    a.at = face(p), (a.far = 34);
    if (lv === 2) for (const v of [0, 1, 2]) men.push(reader(p, v * 0.7 - 0.7, 1.9, v * 1.1));
    else men.push(reader(p, 0, 1 + lv * 0.5));
    a.step = (dt, d) => {
      for (const m of men) if (m) {
        a.turn(m.w, a.to(m.w), dt, 3);
        // the paper sinks once the cab is close, just enough
        m.down += ((d < 15 ? 1 : 0) - m.down) * Math.min(1, dt * 3);
        m.w.worn[3][2] = 1.24 - 0.31 * m.down, a.fit(m.w);
      }
      if (lv === 1 && a.told && !a.twice && d > 16) {
        // and there he is again, one corner further on
        const q = om.stage.ahead({ min: 75, max: 170 });
        if (q) (a.twice = true), men.push(reader(q, 0, 1.5)), (a.life = a.age + 60), (a.stay = true), setAt(q);
      }
    };
    const setAt = (q) => (a.at = face(q));
    return men.some(Boolean);
  },

  under(a, lv, om) {
    const p = om.stage.ahead({ r: 0.55, back: 1, min: 38, max: 100, low: true });
    if (!p) return false;
    const { x, y, z } = p, S = om.sounds;
    a.at = [x, y + 0.4, z], (a.far = 38);
    a.put('hole', x, y + 0.004, z, 0), a.spot(x, z, 0.5);
    const lid = a.put('lid', x, y + 0.012, z, p.h), up = lv && a.put(lv === 1 ? 'periscope' : 'order', x, y - 0.9, z, p.h, { s: lv === 1 ? 1.15 : 1.25 });
    let puff = null, t = 0, open = 0, near = false;
    const steam = (on) => { if (on && !puff) puff = om.st.puffs.add(x, y + 0.05, z, 'under', 1.5); else if (!on && puff) om.st.puffs.drop(puff), (puff = null); };
    a.own.push(() => steam(false));
    a.ready = () => open > 0.5;
    a.step = (dt, d) => {
      if (d < 46) near = true;
      if (!near) return;
      t += dt;
      const was = open, stay = lv ? 9 : 5.5, back = t > stay || d < 5;
      open = clamp(open + (back ? -dt * 2.6 : dt * 0.8), 0, 1);
      if (!was && open) S.clank(x, z), steam(true);
      if (was && !open) S.clank(x, z), steam(false), (a.done = true);
      const c = Math.cos(p.h), s = Math.sin(p.h);
      if (!lv) { const q = ease(open) * 0.5 + (open > 0.95 ? 0.03 * Math.sin(t * 5) : 0); a.set(lid, { p: -q, x: x - c * 0.3 * (1 - Math.cos(q)), y: y + 0.012 + Math.sin(q) * 0.3, z: z - s * 0.3 * (1 - Math.cos(q)) }); }
      else {
        const q = ease(open * 1.6), r = ease(open * 1.6 - 0.6);
        a.set(lid, { x: x - c * 0.62 * q, y: y + 0.012 + 0.03 * Math.sin(q * 3.14), z: z - s * 0.62 * q });
        a.set(up, { y: y - 0.9 + r * (lv === 1 ? 1.25 : 1.05), h: lv === 1 ? up.h + wrap(a.to({ x, z }) - up.h) * Math.min(1, dt * 2.5) : p.h + 0.5 * Math.sin(t * 5) * r, r: lv === 1 ? 0 : 0.16 * Math.sin(t * 7) * r });
        if (lv === 2 && r > 0.9 && !a.cried) (a.cried = true), om.st.shout('under');
      }
    };
    return true;
  },

  cats(a, lv, om) {
    const { places, things } = om.st, mine = new Set();
    const cat = (x, y, z, h, i) => { const c = places.cat(null, x, y, z, h, false, FUR[i % 4], 1.18); if (c) (c.stare = true), mine.add(c); };
    a.own.push(() => mine.forEach((c) => (places.cats.delete(c), things.drop(c.body), things.drop(c.head))));
    a.far = 34;
    if (lv === 1) {
      // one on the roof of every parked car
      const { car } = om.g, h = om.heading(), found = [];
      for (const k of places.cars(car.x, car.z, 85)) {
        const dx = k.x - car.x, dz = k.z - car.z, d = Math.hypot(dx, dz);
        if (d > 24 && Math.abs(wrap(Math.atan2(dz, dx) - h)) < 0.42) found.push([d, k]);
      }
      if (found.length < 4) return (a.line = 0), PLAYS.cats(a, 0, om);
      found.sort((p, q) => p[0] - q[0]);
      for (const [, k] of found.slice(0, 9)) cat(k.x, k.y - 0.006, k.z, k.h + (Math.random() < 0.5 ? 1.57 : -1.57), mine.size);
      const m = found[Math.min(3, found.length - 1)][1];
      a.at = [m.x, m.y + 0.3, m.z];
      return mine.size > 3;
    }
    const p = om.stage.ahead(lv ? { min: 34, max: 95, r: 0.85, back: 1.35, low: true } : { min: 34, max: 95, r: 0.35, back: 0.8, wide: 3.6, low: true });
    if (!p) return false;
    a.at = [p.x, p.y + 0.3, p.z];
    if (!lv) for (let i = -4; i < 5; i++) { const x = p.x + p.ux * i * 0.42, z = p.z + p.uz * i * 0.42; cat(x, places.y(x, z), z, p.h, i + 4), a.spot(x, z, 0.25, 'soft'); }
    else {
      a.put('table', p.x, p.y, p.z, p.h, { blob: [0.75, 0.75] }), a.spot(p.x, p.z, 1);
      cat(p.x, p.y + 0.745, p.z, p.h, 3);
      for (let i = 0; i < 7; i++) { const b = p.h + 0.5 + i * 0.88, x = p.x + Math.cos(b) * 0.78, z = p.z + Math.sin(b) * 0.78; cat(x, places.y(x, z), z, b + Math.PI, i); }
      for (const c of mine) c.stare = false, (c.idle = 99), (c.look = 0);
    }
    a.step = (dt, d) => { if (lv && d < 26 && !a.hush) (a.hush = true), om.sounds.meow(p.x, p.z), mine.forEach((c) => (c.stare = true)); };
    return mine.size > 4;
  },

  phones(a, lv, om) {
    const { car } = om.g, { places, things } = om.st;
    if (lv === 0) {
      const h = om.heading();
      let mid = null, best = 0.4;
      for (const d of places.dishes) {
        const dx = d.x - car.x, dz = d.z - car.z, l = Math.hypot(dx, dz), off = Math.abs(wrap(Math.atan2(dz, dx) - h)) + Math.max(0, (d.y - car.y) / l - 0.12);
        if (l > 26 && l < 78 && off < best && om.stage.visible(d.x, d.y, d.z, 80)) (best = off), (mid = d);
      }
      if (!mid) return false;
      a.at = [mid.x, mid.y, mid.z], (a.far = 80), (a.need = 1), (a.life = 45), (a.stay = true);
      let t = 0;
      const all = [...places.dishes].filter((d) => Math.hypot(d.x - car.x, d.z - car.z) < 170);
      a.ready = () => t > 1.4;
      const aim = (d, to, k) => { d.h += wrap(to - d.h) * k, things.items.has(d) && things.set(d); };
      a.step = (dt) => { t += dt; for (const d of all) aim(d, Math.atan2(car.z - d.z, car.x - d.x), Math.min(1, dt * 1.7)); };
      a.own.push(() => all.forEach((d) => aim(d, d.home, 1)));
      return true;
    }
    const p = om.stage.ahead(lv === 1 ? { r: 0.6, back: 1.1 } : { r: 0.45, wide: 3.6 });
    if (!p) return false;
    a.at = face(p);
    if (lv === 1) {
      a.put('booth', p.x, p.y, p.z, p.f, { blob: [0.8, 0.95] }), a.spot(p.x, p.z, 0.5);
      const c = Math.cos(p.f), s = Math.sin(p.f), ear = a.put('handset', p.x + c * 0.1 + s * 0.13, p.y + 1.53, p.z + s * 0.1 - c * 0.13, p.f);
      let t = 0;
      a.step = (dt, d) => {
        if (d > 50) return;
        t += dt;
        const on = t % 3.2 < 1.1;
        if (on && !a.rang) om.sounds.ring(p.x, p.z);
        a.rang = on;
        a.set(ear, { y: p.y + 1.53 + (on ? 0.018 * Math.abs(Math.sin(t * 34)) : 0), r: on ? 0.1 * Math.sin(t * 41) : 0 });
      };
      return true;
    }
    const crowd = [[-1.5, 0.2], [-0.7, 1.3], [0, 0], [0.7, 2], [1.4, 0.8]].map(([v, back]) => {
      const w = a.person('hold', ...apart(om, p, v, back), p.h + rnd(0.4, -0.4));
      a.wear(w, 'mobile', 0.46, 1.27, 0, { s: 1.4 });
      return w;
    }).filter(Boolean);
    a.step = (dt) => crowd.forEach((w) => a.turn(w, a.to(w), dt, 6));
    return crowd.length > 2;
  },

  football(a, lv, om) {
    const p = om.stage.ahead(lv === 2 ? { r: 0.6, wide: 1.8 } : {});
    if (!p) return false;
    const v = lv === 2 ? 0.75 : 0, w = a.person(undefined, p.x + p.ux * v, p.z + p.uz * v, p.h, {}, { top: C(0xd9e021), legs: C(0x101012), size: 0.99, kind: [1.05, 0, 0, 0] });
    if (!w) return false;
    a.at = face(p);
    a.wear(w, 'whistle', 0.125, 1.565);
    const card = a.wear(w, lv ? 'red' : 'yellow', 0, 0.9);
    if (lv === 2) {
      a.put('replay', p.x - p.ux * 0.75, p.y, p.z - p.uz * 0.75, p.f, { blob: [0.8, 1.2] }), a.spot(p.x - p.ux * 0.75, p.z - p.uz * 0.75, 0.6);
    }
    let shown = 0;
    a.step = (dt, d) => {
      const now = d < 38 && a.age > 1 && (lv < 2 || d < 26);
      a.turn(w, lv === 2 && !now ? Math.atan2(-p.uz, -p.ux) : a.to(w), dt, 5);
      if (now && !shown) om.sounds.whistle(w.x, w.z), om.st.shout('referee');
      shown = clamp(shown + (now ? dt * 3.5 : -dt * 3), 0, 1);
      w.wave = shown > 0.02 ? shown : 0;
      // where the shader puts the raised hand this very moment
      const g = shown * (2.45 + 0.28 * Math.sin(U.time.value * 7)), k = 0.64, up = 1.42 + k * -Math.cos(g), out = 0.2 + k * Math.sin(g), c = Math.cos(w.h), s = Math.sin(w.h), z = w.look.size;
      a.set(card, { x: w.x + (c * 0.08 - s * out) * z, y: w.y + (up + 0.05 * shown) * z, z: w.z + (s * 0.08 + c * out) * z, h: w.h, s: Math.max(0.01, shown) });
    };
    a.ready = () => shown > 0.8 || lv === 2 && a.age > 4;
    return true;
  },

  power(a, lv, om) {
    const { car } = om.g, night = U.night.value > 0.5, L = om.lamps(140), mine = new Set();
    if (L.length < 5) return false;
    a.own.push(() => om.relight(mine));
    if (!lv) {
      const h = om.heading(), front = L.filter((l) => { const dx = l.x - car.x, dz = l.z - car.z; return Math.hypot(dx, dz) > 12 && Math.abs(wrap(Math.atan2(dz, dx) - h)) < 0.3; });
      if (front.length < 3) return false;
      a.life = 34, (a.stay = true), (a.far = 60), (a.need = 0.5);
      a.at = [car.x, car.y, car.z];
      a.ready = () => mine.size > 2;
      a.inView = () => true; // it happens right in front of the cab
      let wait = 0;
      a.step = (dt) => {
        if ((wait -= dt) > 0 || mine.size > 16 || Math.abs(car.v) < 1) return;
        const c = Math.cos(car.h), s = Math.sin(car.h);
        for (const l of om.lamps(30)) {
          if ([...mine].some((m) => m.x === l.x && m.z === l.z)) continue;
          const u = (l.x - car.x) * c + (l.z - car.z) * s;
          if (u < 6 || u > 27) continue;
          om.snuff(l, night), mine.add(l), om.sounds.pop(l.x, l.z);
          wait = 0.35;
          return;
        }
      };
      return true;
    }
    const p = om.stage.ahead({ r: 0.55, wide: 1.8 });
    if (!p) return false;
    a.at = face(p);
    a.put('board', p.x, p.y, p.z, p.f, { blob: [0.4, 1.1] }), a.spot(p.x, p.z, 0.5);
    const c = Math.cos(p.f), s = Math.sin(p.f), lever = a.put('lever', p.x + c * 0.085 - s * 0.21, p.y + 1.16, p.z + s * 0.085 + c * 0.21, p.f);
    const man = a.person(undefined, p.x + p.ux * 0.95, p.z + p.uz * 0.95, p.h, {}, { top: C(0x2f5b8c), legs: C(0x2f4a6b), size: 0.98, kind: [1.08, 0, 0, 0] });
    let t = -1, off = false;
    a.ready = () => off || t > 7;
    a.step = (dt, d) => {
      if (man) a.turn(man, d < 40 ? a.to(man) : p.h, dt, 3), (man.wave = lv === 2 && t > 1.5 && t < 6 || t > -0.4 && t < 0.4 ? 1 : 0);
      if (t < 0 && d < 34) t = Math.max(t, -0.4);
      if (t < -0.5) return;
      t += dt;
      const down = t > 0 && t < 7;
      a.set(lever, { p: lever.p + ((down ? -2.3 : 0) - lever.p) * Math.min(1, dt * 11) });
      if (down !== off) {
        off = down;
        om.sounds.clunk(p.x, p.z);
        if (off) for (const l of om.lamps(110)) om.snuff(l, night), mine.add(l);
        else om.relight(mine);
      }
    };
    return true;
  },

  money(a, lv, om) {
    const p = om.stage.ahead(lv === 0 ? { min: 30, max: 90, r: 0.6 } : lv === 1 ? { r: 0.5, wide: 1.8 } : { r: 0.6, back: 1.2 });
    if (!p) return false;
    const notes = [], { places } = om.st;
    const loose = (x, y, z, vx = 0, vy = 0, vz = 0) => {
      const n = notes.length < 26 ? a.put('note', x, y, z, rnd(6.3), { far: 80, s: lv ? 1.3 : 1.8 }) : notes[(a.next = ((a.next ?? -1) + 1) % notes.length)].n;
      if (!n) return;
      const q = notes.length < 26 ? {} : notes[a.next];
      Object.assign(q, { n, vx, vy, vz, ph: rnd(6.3), down: false });
      Object.assign(n, { x, y, z });
      if (!notes.includes(q)) notes.push(q);
    };
    const flutter = (dt) => {
      for (const q of notes) if (!q.down) {
        const { n } = q, t = a.age * 3 + q.ph, floor = places.y(n.x, n.z) - (om.g.nav.offRoad(n.x, n.z) ? 0 : 0.13) + 0.015;
        q.vy = Math.max(-1.15, q.vy - 5 * dt), (q.vx *= 1 - 1.5 * dt), (q.vz *= 1 - 1.5 * dt);
        const x = n.x + (q.vx + 0.9 * Math.sin(t)) * dt, z = n.z + (q.vz + 0.7 * Math.cos(t * 0.8)) * dt, y = n.y + q.vy * dt;
        q.down = y < floor;
        a.set(n, q.down ? { x, z, y: floor, p: 0, r: 0 } : { x, y, z, h: n.h + dt * 2, p: 0.7 * Math.sin(t), r: 0.9 * Math.cos(t * 1.3) });
      }
    };
    a.at = face(p);
    if (lv === 0) {
      let left = 26, wait = 0;
      a.at = [p.x, p.y + 2.2, p.z], (a.life = 40);
      a.ready = () => notes.length > 8;
      a.step = (dt, d) => {
        if (d < 60 && left && (wait -= dt) < 0) (wait = 0.14), left--, loose(p.x + rnd(3.4, -3.4), p.y + rnd(7, 3.5), p.z + rnd(3.4, -3.4));
        flutter(dt);
      };
      return true;
    }
    if (lv === 1) {
      let go = 0;
      const free = (q) => places.clear(p.x + p.ux * q, p.z + p.uz * q, 0.35, 0.45) && om.g.nav.offRoad(p.x + p.ux * q, p.z + p.uz * q);
      while (go < 26 && free(go + 0.8)) go += 0.8;
      const way = Math.atan2(p.uz, p.ux), w = a.person(undefined, p.x, p.z, way, {}, { top: C(0x3a3f4a), legs: C(0x23262e), size: 1, kind: [1.04, 0, 0, 0] });
      if (!w) return false;
      a.wear(w, 'hat', 0, 1.71, 0, { tint: C(0xffffff) }), a.wear(w, 'suitcase', 0.03, 0.34, 0.275);
      let s = 0, wait = 0;
      a.step = (dt, d) => {
        if (d < 62 && s < go) {
          s += dt * 1.25;
          (w.x = p.x + p.ux * s), (w.z = p.z + p.uz * s), (w.y = places.y(w.x, w.z));
          a.at = [w.x, w.y + 0.8, w.z];
          if ((wait -= dt) < 0) (wait = 0.42), loose(w.x - p.uz * 0.3, w.y + 0.65, w.z + p.ux * 0.3, rnd(0.5, -0.5), 0.6, rnd(0.5, -0.5));
        } else if (d < 62) a.turn(w, a.to(w), dt, 4);
        walk(w, dt), a.fit(w);
        flutter(dt);
      };
      a.ready = () => notes.length > 3;
      return true;
    }
    a.put('machine', p.x, p.y, p.z, p.f, { blob: [0.95, 1.1] }), a.spot(p.x, p.z, 0.6);
    const c = Math.cos(p.f), s = Math.sin(p.f);
    let wait = 0;
    a.step = (dt, d) => {
      if (d < 55 && (wait -= dt) < 0) {
        wait = 0.16;
        const v = rnd(2.6, 1.3), b = rnd(0.5, -0.5);
        loose(p.x + c * 0.38, p.y + 0.76, p.z + s * 0.38, (c - s * b) * v, rnd(1.6, 0.7), (s + c * b) * v);
        if (Math.random() < 0.2) om.sounds.rustle(p.x, p.z);
      }
      flutter(dt);
    };
    a.ready = () => notes.length > 5;
    return true;
  },

  ghosts(a, lv, om) {
    const p = om.stage.ahead(lv === 2 ? { r: 0.5, wide: 2.7 } : { r: 0.5, max: 95 });
    if (!p) return false;
    const { places, puffs } = om.st, all = [];
    const add = (q, v, size, bag, back = 0) => {
      const [x, z] = apart(om, q, v, back), g = { x, z, y: places.y(x, z), h: q.h, size, gone: 0, ph: rnd(6), q };
      g.it = a.put('ghost', x, g.y, z, q.h, { s: size, far: 170, blob: [0.75, 0.75] });
      if (bag) g.bag = a.put('shopping', x, g.y, z, q.h, { s: size });
      a.spot(x, z, 0.45);
      all.push(g);
    };
    if (lv === 2) add(p, -0.5, 1.02, true), add(p, 0.35, 0.9, false, 1.15), add(p, -0.35, 0.58, true, 2.1);
    else add(p, 0, 1, true);
    a.at = face(p);
    a.own.push(() => all.forEach((g) => g.puff && puffs.drop(g.puff)));
    a.step = (dt, d) => {
      let left = 0;
      all.forEach((g, i) => {
        if (g.gone >= 1) { if (g.puff && (g.ttl -= dt) < 0) puffs.drop(g.puff), (g.puff = null); return; }
        left++;
        const near = Math.hypot(om.g.car.x - g.x, om.g.car.z - g.z) < 15 - i * 2;
        if (near && a.told && !g.gone) om.sounds.boo(g.x, g.z), i || om.st.shout('ghost'), (g.puff = puffs.add(g.x, g.y + 0.9, g.z, 'steam', 0.7)), (g.ttl = 1.6), (g.gone = 0.01);
        if (g.gone) g.gone = Math.min(1, g.gone + dt * 3.4);
        g.h += wrap(a.to(g) - g.h) * Math.min(1, dt * 2);
        const k = g.size * (1 - ease(g.gone)), lift = 0.035 * (1 + Math.sin(a.age * 1.7 + g.ph)), c = Math.cos(g.h), s = Math.sin(g.h);
        a.set(g.it, { h: g.h, y: g.y + lift, s: [k, g.size * (1 + g.gone * 0.5), k].map((v) => Math.max(v, 0.001)), r: 0.02 * Math.sin(a.age * 1.3 + g.ph) });
        if (g.bag) a.set(g.bag, { h: g.h, x: g.x + (c * 0.12 - s * 0.36) * k, y: g.y + 0.38 * g.size + lift, z: g.z + (s * 0.12 + c * 0.36) * k, s: Math.max(k, 0.001) });
      });
      if (!left && lv === 1 && !a.twice) {
        // gone here, there already
        const q = om.stage.ahead({ min: 60, max: 150 });
        if (q) (a.twice = true), add(q, 0, 1, true), (a.at = face(q)), (a.life = a.age + 60), (a.stay = false);
        else if (a.age > a.life - 5) a.done = true;
      } else if (!left && all.every((g) => !g.puff)) a.done = true;
    };
    if (lv === 1) a.stay = true;
    return true;
  },
};

/** Of every so many times that something could come although nobody has told a story, it does so once. Two of three came like that on the first evening,
    and there were too many: with 4, half of all are left, and a story is proven as often as before. */
export const RARE = 4;

export class Omens {
  constructor(street, stage, wheels, trails) {
    Object.assign(this, { st: street, g: street.g, stage, wheels, trails, sounds: street.sounds, acts: [], queue: [], told: {}, wait: 0, lone: 200 + Math.random() * 260 });
  }
  /** The driver has told a story about `theme`. */
  tell(theme) {
    if (!PLAYS[theme] || this.queue.length > 5) return false;
    const n = (this.told[theme] = (this.told[theme] || 0) + 1);
    this.queue.push({ theme, level: n > 3 ? Math.floor(Math.random() * 3) : n - 1, in: 4 + Math.random() * 8, tries: 60 });
    return true;
  }
  heading() {
    const r = this.stage.road(60).find((q) => q.run + q.e.len > 25);
    if (!r) return this.g.car.h;
    const [, , x, z] = this.g.nav.at(r.e, r.e.len / 2, r.dir);
    return Math.cos(Math.atan2(z, x) - this.g.car.h) > 0.7 ? Math.atan2(z, x) : this.g.car.h;
  }

  update(dt, playing) {
    const { car, camera } = this.g;
    if (!playing) return;
    if ((this.lone -= dt) < 0) {
      // now and then nobody asked, and still
      this.lone = 300 + Math.random() * 420;
      const all = Object.keys(PLAYS);
      if (Math.random() * RARE < 1 && !this.queue.length && !this.acts.length) this.queue.push({ theme: all[Math.floor(Math.random() * all.length)], level: 0, in: 0, tries: 12 });
    }
    for (const q of this.queue) q.in -= dt;
    if ((this.wait -= dt) < 0) {
      this.wait = 0.5;
      const i = this.acts.length < 2 ? this.queue.findIndex((q) => q.in < 0) : -1;
      if (i >= 0) {
        const q = this.queue[i], a = new Act(this, q.theme, q.level);
        if (PLAYS[q.theme](a, q.level, this) === false || (!a.step && !a.at)) a.end(), (q.in = 1), --q.tries || (this.queue.splice(i, 1), this.told[q.theme] && this.told[q.theme]--);
        else this.queue.splice(i, 1), this.acts.push(a);
      }
    }
    for (const a of [...this.acts]) {
      a.age += dt;
      const dx = a.at[0] - car.x, dz = a.at[2] - car.z, d = Math.hypot(dx, dz);
      a.step?.(dt, d);
      if (!a.told && (a.peep = (a.peep ?? 0) - dt) < 0) {
        a.peep = 0.12;
        if ((!a.ready || a.ready()) && (a.inView ? a.inView() : this.stage.visible(...a.at, a.far))) a.seen += 0.12;
        if (a.seen > a.need) (a.told = true), this.sight(a);
      }
      const past = !a.stay && d > 50 && dx * Math.cos(car.h) + dz * Math.sin(car.h) < 0;
      if (a.done || past || a.age > a.life || (d > 260 && a.far < 1000)) {
        a.end();
        this.acts.splice(this.acts.indexOf(a), 1);
        if (!a.told && this.told[a.theme] && !a.again) this.queue.push({ theme: a.theme, level: a.level, in: 3, tries: 25 });
      }
    }
    void camera;
  }
  sight(a) {
    const S = SIGHTS[a.theme], L = Array.isArray(S) ? S : S[U.night.value > 0.5 ? 'night' : 'day'], [el, en] = L[a.line], { sights } = this.st;
    sights.push({ el, en, theme: a.theme, at: { x: a.at[0], z: a.at[2], time: performance.now() } });
    if (sights.length > 8) sights.shift();
    this.g.record.note('omen', { theme: a.theme, level: a.level, ...(!this.told[a.theme] && { alone: true }) });
  }

  // ---------------------------------------------------------------- a car that goes your way
  saloon(a, extra) {
    let c = this.wheels.tail(), late = 0;
    if (!c) return false;
    a.own.push(() => (c.tail = false));
    if (extra) return true;
    a.at = [c.x, 0, c.z], (a.far = 60), (a.life = 100), (a.stay = true), (a.need = 1.4);
    a.inView = () => this.stage.mirrored(c.x, c.z, 7, 46);
    a.ready = () => c.hops > 0 || a.age > 12;
    a.step = (dt) => {
      const { car } = this.g;
      a.at = [c.x, 0, c.z];
      if (!a.told && (late -= dt) < 0 && (c.gone || Math.hypot(c.x - car.x, c.z - car.z) > 95) && !this.stage.mirrored(c.x, c.z, 0, 150)) {
        // left behind at the lights: there is always another one
        late = 1;
        const next = this.wheels.tail(68);
        if (next) this.wheels.drop(c), (c = next);
      }
      if (c.gone) return void (a.done = a.told || a.age > 50);
      // look straight at it and it remembers an errand elsewhere
      const eyes = Math.abs(wrap(Math.atan2(c.z - car.z, c.x - car.x) - (car.gaze ?? car.h))) < 0.7;
      if (a.told && (eyes || a.age > 60)) c.tail = false;
      if (!c.tail && c.away && Math.hypot(c.x - car.x, c.z - car.z) > 60) a.done = true;
    };
    return true;
  }

  // ---------------------------------------------------------------- visitors
  peek(a, lv) {
    const { car } = this.g, S = this.stage, h0 = this.heading(), s = 0.62 + lv * 0.25;
    let best = null, bs = 0;
    for (const o of [0.16, -0.16, 0.26, -0.26, 0.36, -0.36, 0.06, -0.06]) {
      const k = S.skyline(h0 + o, 45);
      if (k.d < 200 && k.tan > 0.1 && k.tan < 0.34) { const q = 1 - Math.abs(k.tan - 0.2) * 3 + Math.random() * 0.4; if (q > bs) (bs = q), (best = { ...k, h: h0 + o }); }
    }
    if (!best) return false;
    const D = best.d + 4.7 * s + 3, x = car.x + Math.cos(best.h) * D, z = car.z + Math.sin(best.h) * D;
    const it = a.put('saucer', x, -200, z, 0, { s, far: 1e5 });
    let up = -1, t = 0, looked = 0;
    a.at = [x, car.y + D * best.tan, z], (a.far = 260), (a.need = 1.1), (a.life = 60);
    a.ready = () => up > 0.7;
    a.step = (dt) => {
      const dx = x - car.x, dz = z - car.z, d = Math.hypot(dx, dz) || 1, y0 = car.y + 1.25;
      if ((t -= dt) < 0) {
        // stays just above the roofs as the cab moves
        t = 0.2;
        const k = S.skyline(Math.atan2(dz, dx), 0, d - 1);
        a.line0 = y0 + k.tan * d;
      }
      if (a.told) looked += dt;
      up += ((looked > 2.4 ? -1.4 : 1) - up) * Math.min(1, dt * (looked > 2.4 ? 4 : 0.9));
      const y = Math.min(a.line0 ?? -200, car.y + 90) + up * (2.7 + lv * 0.6) * s + 0.4;
      a.set(it, { y, h: it.h + dt * 0.8, r: 0.05 * Math.sin(a.age * 1.9), p: 0.04 * Math.sin(a.age * 1.4) });
      a.at = [x, y + 1.5 * s, z];
      if (looked > 4) a.done = true;
    };
    return true;
  }
  lights(a, lv) {
    const { car } = this.g, S = this.stage, h0 = this.heading();
    // over Lycabettus if the hill can be seen from here, otherwise over whatever is ahead
    let h = Math.atan2(-750 - car.z, 750 - car.x), D = Math.hypot(750 - car.x, -750 - car.z), k = S.skyline(h), rise = (237.6 + 75 - car.y) / D;
    if (D < 420 || D > 3200 || Math.abs(wrap(h - h0)) > 0.45 || k.tan > rise - 0.03 || rise > 0.36) {
      (h = h0 + rnd(0.12, -0.12)), (D = 900), (k = S.skyline(h)), (rise = clamp(k.tan + 0.08, 0.17, 0.36));
      if (k.tan > 0.31) return false;
    }
    if (lv) D *= 0.55;
    const x = car.x + Math.cos(h) * D, z = car.z + Math.sin(h) * D, y = car.y + D * rise, R = D * (0.026 + lv * 0.014), ux = -Math.sin(h), uz = Math.cos(h);
    const lamps = [0, 1, 2].map((i) => a.put('star', x, y, z, 0, { s: D * 0.0021 * (1 + lv * 0.5), far: 1e5 }));
    a.at = [x, y, z], (a.far = 9000), (a.life = 70), (a.need = 1.6), (a.stay = true);
    let gone = 0;
    a.step = (dt) => {
      if (a.told) gone += dt;
      const go = ease((gone - 5) / 1.3), spin = ease((gone - 3) / 2) * 2.1 + (lv ? a.age * 0.12 : 0);
      lamps.forEach((it, i) => {
        // the third one is always a little late
        const late = i === 2 ? ease((gone - 5.7) / 1.1) : go, b = spin + 1.57 + i * 2.094, u = Math.cos(b) * R, v = Math.sin(b) * R * 0.72;
        a.set(it, { x: x + ux * (u + late * D * 1.4), y: y + v + late * D * 0.75, z: z + uz * (u + late * D * 1.4), s: D * 0.0021 * (1 + lv * 0.5) * (1 - late * 0.96) });
      });
      if (gone > 7.2) a.done = true;
    };
    return true;
  }
  /** Double-parked, in the air, with its hazard lights on. */
  parked(a) {
    const { nav } = this.g, S = this.stage;
    for (const { e, dir, run } of S.road(120)) {
      const q = Math.max(12, 58 - run);
      if (q > e.len - 8 || run + q > 115) continue;
      const [x, z] = nav.at(e, q, dir), y = this.g.city.H(x, z), s = Math.min(1, (this.st.places.wallNear(x, z, 9)?.d ?? 9) / 5.2);
      if (s < 0.55) continue;
      const h = Math.atan2(nav.at(e, q, dir)[3], nav.at(e, q, dir)[2]), it = a.put('saucer', x, y + 11, z, h, { s, far: 1e5 }), haz = [0.7, 2.44, 3.84, 5.58].map((b) => [b, a.put('hazard', x, y + 11, z, 0, { s: s * 0.95, far: 1e5 })]);
      let off = 0, tick = 0;
      a.at = [x, y + 10, z], (a.far = 130), (a.life = 90);
      a.step = (dt, d) => {
        if (d < 24 && a.told || off) off += dt;
        if ((tick -= dt) < 0 && d < 80) (tick = 2.2), this.sounds.hover(x, z);
        const t = a.age, go = ease((off - 1.1) / 1.4), lift = go * go * 420, side = go * 260, on = off ? (t * 3) % 1 < 0.5 : (t * 1.4) % 1 < 0.5, c = Math.cos(h), n = Math.sin(h);
        const at = { x: x + c * side, y: y + 11 + 0.18 * Math.sin(t * 1.3) + lift, z: z + n * side };
        a.set(it, { ...at, h: h + (off ? off * 3 : 0), p: 0.03 * Math.sin(t * 1.1) + go * 0.4, r: 0.03 * Math.cos(t * 0.9) });
        // before it leaves, it indicates
        haz.forEach(([b, l]) => a.set(l, { x: at.x + Math.cos(h + b) * 4.3 * s, y: at.y + 0.18 * s, z: at.z + Math.sin(h + b) * 4.3 * s, s: (off ? on && b < 3 : on) ? s * 0.95 : 0.001 }));
        if (off > 2.6) a.done = true;
      };
      return true;
    }
    return false;
  }

  // ---------------------------------------------------------------- lamps
  /** Street lamps within R that are not already in somebody's hands. */
  lamps(R) {
    const { car, city } = this.g, out = [];
    for (const c of city.around(car.x, car.z, R)) for (const m of c.d?.group.children || []) if (m.material === city.lampHead) {
      const A = m.instanceMatrix.array, o = c.group.position, n = A.length / 16;
      for (let i = 0; i < n; i++) {
        const k = i * 16, x = A[k] * 1.8 + A[k + 4] * 7.15 + A[k + 12] + o.x, z = A[k + 2] * 1.8 + A[k + 6] * 7.15 + A[k + 14] + o.z;
        if (Math.hypot(x - car.x, z - car.z) < R) out.push({ x, z, d: c.d, i, A, k, o });
      }
    }
    return out;
  }
  /** Out at night, on by day. */
  snuff(l, night) {
    const { things } = this.st, { city } = this.g;
    l.it = things.put(night ? 'dark' : 'lit', l.x, 0, l.z, 0, { far: 220 });
    if (l.it) things.matrix(l.it, _m.fromArray(l.A, l.k).premultiply(new THREE.Matrix4().makeTranslation(_p.copy(l.o))));
    if (!night) return;
    const G = l.d.glows, k = l.i * 7;
    l.was = G.slice(k + 4, k + 7);
    for (let q = 4; q < 7; q++) G[k + q] = 0;
    city.version++;
  }
  relight(set) {
    const { city } = this.g;
    for (const l of set) {
      this.st.things.drop(l.it);
      if (l.was) l.was.forEach((v, q) => (l.d.glows[l.i * 7 + 4 + q] = v)), city.version++;
    }
    set.clear();
  }
}
