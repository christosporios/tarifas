// Christmas in the streets, from 24 December to 6 January: the tree of Syntagma and those of the southern suburbs, lights across
// the streets that have them, figures on the lamps of the wide ones, a village with a big wheel in a park, small trees on squares and bulbs on balconies. Everything stands
// where walls, lamps and trees leave room for it, so everybody sees the same.
// Nothing of it is on the map: when `christmas` in season.js says no, `clear` takes all of it down, also in pages that are open.
import * as THREE from 'three';
import { CITY } from '#here';
import { LOOK } from '#look';
import { christmas } from '../game/season.js';
import { casts } from '../world/rings.js';
import { LIGHT } from '../level.js';
import { CABINS, HUB, RIM, ornaments } from './fir.js';
import { Things } from './kit.js';

/** What the city has of it: src/cities/<id>/life.js. */
const HAS = LOOK.life.xmas, { trees: TREES, boat: BOAT, streets: STREETS, village: VILLAGE } = HAS;
const ROUND = 150; // seconds in which the wheel turns once
const LOW = 7.7, FREE = 5.6; // nothing hangs lower than this where trolleys have their wires, at 6.6 m, and elsewhere: buses are 3.3 m
const TRUNKS = { 0: 0.1, 1: 0.17, 4: 0.3, 5: 0.24, 8: 0.38 }; // how thick those are that one can wind something round, by their kind: treeKinds in props.js
export { BOAT, TREES, VILLAGE };
export const ALL = [...STREETS, ...HAS.southern], LAMPS = { ...HAS.lamps, ...HAS.coast };
/** What hangs over a street, or nothing. Other towns have streets of the same name. */
const over = (nav, e) => e.main && !e.up && e.len >= 22 && (nav.towns ? ALL : STREETS).find((s) => s[0] === nav.names[e.name]?.[0] && Math.hypot(e.pts[0][0] - s[1], e.pts[0][1] - s[2]) <= s[3]);
/** The streets with such things over them. */
export const dressed = (nav) => nav.edges.filter((e) => e && over(nav, e));

export class Xmas {
  constructor(street) {
    const { g } = street, k = LIGHT ? 0.25 : street.k, few = k < 0.5;
    Object.assign(this, { st: street, ...g, k, few, reach: 150 + 170 * k, sites: null, bags: new Map(), trees: [], jobs: [], stood: [], crowns: new WeakMap(), fair: null });
    this.things = new Things(g.scene, street.things.mesh.material, ornaments(few, HAS.own), Math.round(110 + 410 * k), g.vehicles.blobMat, g.city);
    casts(this.things.mesh, 0); // threads and bulbs: their shadow would be nothing, and cost as much as they do
    this.at = 0;
  }
  put(bag, ...a) {
    const t = this.things.spare(...a);
    if (t) bag.push(t);
    return t;
  }

  update(frame, playing) {
    if (frame % 15 === 7) this.things.cull(this.car.x, this.car.z, 1);
    const on = christmas(this.clock.now);
    if (on !== this.on && !TREES.some(([x, z]) => this.close(x, z, 12))) this.on = on, on || this.clear();
    if (!this.on) return;
    this.raise(frame), this.shine();
    if (VILLAGE) this.village(frame);
    for (let n = playing ? 1 : 12; n--; ) this.hang();
    if (this.version !== this.city.version) this.version = this.city.version, this.follow();
    for (const until = performance.now() + (playing ? 0.3 : 3); this.jobs.length && performance.now() < until; ) if (this.jobs[0].next().done) this.jobs.shift();
  }
  /** Is everything there that is going to be there? */
  built(x, z, r) {
    for (const u of [-r, r]) for (const v of [-r, r]) if (this.city.chunks.get(Math.floor((x + u - CITY.x0) / 250) + '_' + Math.floor((z + v - CITY.z0) / 250))?.base !== 'on') return false;
    return true;
  }
  within(c, x, z) { return c.i === Math.floor((x - CITY.x0) / 250) && c.j === Math.floor((z - CITY.z0) / 250); }
  close(x, z, r) { return Math.hypot(this.car.x - x, this.car.z - z) < r; }
  /** Down with what hangs. The caps of the children in kalanta.js are among the things too, and stay: they may be at somebody's window. */
  clear() {
    const sites = this.sites || [];
    for (const bag of [...this.bags.values(), ...sites.map((s) => s.bag || [])]) for (const t of bag) this.things.drop(t);
    this.trees.forEach((t) => this.fell(t)), this.trees = [];
    for (const s of sites) this.light(s.glow, false), (s.bag = s.glow = null);
    this.leave();
    for (const [d, x, z] of this.stood) for (let S = d.spots, k = 0; k < S.length; k += 3) if (Math.hypot(S[k] - x, S[k + 1] - z) < 0.01) S[k] = 1e6;
    Object.assign(this, { version: -1, jobs: [], stood: [] }), this.bags.clear();
  }
  /** Light on the ground and on the walls around: a piece of the list that lamplight.js reads. */
  light(glow, on) {
    const G = this.city.dressing.glows, seen = this.version === this.city.version;
    if (!glow) return;
    if (on) G.push(...glow);
    else for (let k = 0; k < G.length; k += 7) if (G[k] === glow[0] && G[k + 2] === glow[2]) { G.splice(k, 7); break; }
    this.city.version++;
    if (seen) this.version = this.city.version; // else pieces came in the meantime that `follow` has not looked at
  }

  // ---------------------------------------------------------------- the large trees, and the boat
  /** Puts up what the cab comes near, one look at a time. That of Syntagma is there from the first picture on. */
  raise(frame = 0) {
    const all = TREES.length + (BOAT ? 1 : 0);
    if (!all) return; // a city may have none
    const n = frame % all, [x, z, s, big] = TREES[n] || [BOAT[0], BOAT[1], 0, BOAT[3]], old = this.trees[n], d = Math.hypot(this.car.x - x, this.car.z - z);
    if (old ? d < 1900 : d > 1600 || (n >= HAS.known && !(this.nav.towns && this.built(x, z, 1)))) return;
    this.trees[n] = null;
    if (old) return this.fell(old);
    const y = this.city.H(x, z) + 0.1, T = this.things, o = { far: 1500 * (s || 1), s };
    this.trees[n] = big ? { fir: this.st.things.put('boat', x, y, z, BOAT[2], { far: 700, blob: [4.8 * big, 2.7 * big], s: big }), glow: [x, y + 3.4, z, 9, 6, 4, 2] }
      : { x, z, fir: this.st.things.put('fir', x, y, z, 0, { far: 700, blob: [9.4 * s, 9.4 * s], s }), glow: [x, y + 3.2 * s, z, 9 * s, 7 * s, 5 * s, 2.6 * s], near: [T.put('sparks0', x, y, z, 0, o), T.put('sparks1', x, y, z, 0, o)], away: [T.put('glow0', x, y, z, 0, o), T.put('glow1', x, y, z, 0, o)] };
    if (!n) this.trees[n].men = HAS.nutcrackers.map(([mx, mz, big]) => this.st.things.put('nutcracker', mx, this.city.H(mx, mz) + 0.1, mz, Math.atan2(mz - z, mx - x), { far: 320, blob: [1.8 * big, 1.8 * big], s: big }));
    this.light(this.trees[n].glow, true);
  }
  fell(t) {
    if (!t) return;
    for (const i of [...(t.near || []), ...(t.away || [])]) this.things.drop(i);
    for (const i of [t.fir, ...(t.men || [])]) this.st.things.drop(i);
    this.light(t.glow, false);
  }
  /** Their two halves take turns, and from afar the bulbs are fewer and thicker. */
  shine() {
    const t = this.clock.now / 1000, now = Math.floor(t * 8), beat = now !== this.beat;
    this.beat = now;
    for (const tree of this.trees) if (tree?.near) {
      const near = this.close(tree.x, tree.z, this.few ? 90 : 160);
      if (near !== tree.is) tree.is = near, tree.near.forEach((i) => i && (i.on = near)), tree.away.forEach((i) => i && (i.on = !near)), this.things.cull(this.car.x, this.car.z, 1);
      if (beat) [tree.near, tree.away].forEach((l) => l.forEach((i, k) => i && ((i.lit = 0.72 + 0.4 * Math.sin(t * 1.7 + k * Math.PI)), i.on && this.things.paint(i))));
    }
  }
  /** The village in the park, all of it at once: nobody sees its parts one by one. */
  village(frame) {
    const [x, z, h] = VILLAGE.wheel, d = Math.hypot(this.car.x - x, this.car.z - z), T = this.things, H = (x, z) => this.city.H(x, z) + 0.05;
    if (this.fair && d > 1300) return this.leave();
    if (!this.fair) {
      if (d > 1000 || frame % 30 !== 11 || !this.built(x, z, 1)) return;
      const y = H(x, z), far = { far: 1000 };
      const frameOf = T.put('wheelframe', x, y, z, h, { ...far, blob: [13, 5.4] }), rim = T.put('wheelrim', x, y + HUB, z, h, far), cabins = Array.from({ length: CABINS }, () => T.put('gondola', x, y, z, h, { far: 600 }));
      const stalls = VILLAGE.huts.map(([x, z, h], i) => T.put(`hut${i % 2}`, x, H(x, z), z, h, { far: 260, blob: [3, 4] })), arches = VILLAGE.arches.map(([x, z, h]) => T.put('arch', x, H(x, z), z, h, { far: 320 }));
      this.fair = { y, rim, cabins, all: [frameOf, rim, ...cabins, ...stalls, ...arches], glows: [[x, y + 6, z, 16, 2.6, 3, 4], ...VILLAGE.huts.filter((_, i) => i % 3 === 0).map(([x, z]) => [x, H(x, z) + 2, z, 6, 2.6, 1.8, 0.9])] };
      this.fair.glows.forEach((g) => this.light(g, true));
      T.cull(this.car.x, this.car.z, 1);
    }
    // by the clock of the city, so that everybody sees it stand the same way
    const { y, rim, cabins } = this.fair, turn = ((this.clock.now / 1000 / ROUND) % 1) * Math.PI * 2;
    rim.p = turn, T.set(rim);
    cabins.forEach((c, i) => {
      const a = turn + (i / CABINS) * Math.PI * 2, u = Math.cos(a) * RIM;
      (c.x = x + Math.cos(h) * u), (c.z = z + Math.sin(h) * u), (c.y = y + HUB + Math.sin(a) * RIM);
      T.set(c);
    });
  }
  leave() {
    if (!this.fair) return;
    this.fair.all.forEach((t) => this.things.drop(t)), this.fair.glows.forEach((g) => this.light(g, false));
    this.fair = null;
  }
  /** People walk round them and a cab bumps into them. */
  guard(c) {
    for (const [x, z, s] of TREES) if (this.within(c, x, z)) this.block(c, x, z, 3.7 * s);
    for (const [x, z, s] of HAS.nutcrackers) if (this.within(c, x, z)) this.block(c, x, z, 0.95 * s);
    if (VILLAGE) {
      const [x, z, h] = VILLAGE.wheel;
      for (const u of [-4.5, 0, 4.5]) if (this.within(c, x + Math.cos(h) * u, z + Math.sin(h) * u)) this.block(c, x + Math.cos(h) * u, z + Math.sin(h) * u, 2.9);
      for (const [x, z] of VILLAGE.huts) if (this.within(c, x, z)) this.block(c, x, z, 1.7);
    }
    if (!BOAT) return;
    const [x, z, h, big] = BOAT;
    if (this.within(c, x, z)) for (const u of [-1.3, 1.3]) this.block(c, x + Math.cos(h) * u * big, z + Math.sin(h) * u * big, 1.6 * big);
  }
  block(c, x, z, r) { c.d && (this.st.places.spot(c, x, z, r), this.stood.push([c.d, x, z])); }

  // ---------------------------------------------------------------- across the street
  /** Every place where something could hang. Whether there is room is seen when its houses are there. */
  plan() {
    const { nav } = this, S = (this.sites = []);
    const add = (x, z, dx, dz, fig, gap, { side = 'flake', wire = '' } = {}) => { if (!S.some((o) => Math.hypot(o.x - x, o.z - z) < gap * 0.7)) S.push({ x, z, dx, dz, fig, side, wire, n: S.length, bag: null }); };
    for (const e of dressed(nav)) {
      const s = over(nav, e);
      const n = Math.max(1, Math.round((e.len - 14) / s[5]));
      for (let i = 0; i < n; i++) add(...nav.at(e, 7 + ((i + 0.5) / n) * (e.len - 14)), s[4], s[5], s[6]);
    }
    for (const [[ax, az], [bx, bz], fig, more] of HAS.strolls) {
      const l = Math.hypot(bx - ax, bz - az);
      for (let d = 6; d < l; d += 27) add(ax + ((bx - ax) * d) / l, az + ((bz - az) * d) / l, (bx - ax) / l, (bz - az) / l, fig || ['star', 'bell', 'star', 'ship'][Math.floor(d / 27) % 4], 27, more);
    }
  }
  /** Looks at one place: comes into reach, or falls out of it. */
  hang() {
    if (!this.sites) this.plan();
    let s, d;
    // what is far and has nothing up costs next to nothing, so a slow machine is round as soon as a fast one
    for (let n = 24; n--; ) {
      (s = this.sites[(this.at = (this.at + 1) % this.sites.length)]), (d = Math.hypot(this.car.x - s.x, this.car.z - s.z));
      if (d < this.reach ? !s.bag : s.bag && d > this.reach + 120) break;
    }
    if (s.bag && d > this.reach + 120) s.bag.forEach((t) => this.things.drop(t)), this.light(s.glow, false), (s.bag = s.glow = null);
    if (s.bag || d > this.reach) return;
    if (!this.built(s.x, s.z, 40)) return;
    // a little further along there may be room
    const q = [0, 5, -5, 10, -10][(s.tries = (s.tries ?? -1) + 1)], o = { ...s, x: s.x + s.dx * q, z: s.z + s.dz * q }, room = this.room(o);
    if (!room && s.tries < 4) return void this.at--;
    (s.bag = []), (s.tries = -1);
    if (!room) return;
    const { a, b, y, k, sides } = room, len = a + b, off = (a - b) / 2, x = o.x - s.dz * off, z = o.z + s.dx * off, h = Math.atan2(s.dz, s.dx), wide = len > 16, far = this.reach + 40;
    if (!this.put(s.bag, s.wire + (wide ? 'wide' : 'short'), x, y, z, h, { s: [1, 1, len / (wide ? 23 : 11)], far })) return;
    this.put(s.bag, s.fig, x, y - len * 0.035 - 1.35 * k, z, h, { s: k, far: far + 60 });
    if (sides) for (const v of [-0.27, 0.27]) this.put(s.bag, s.side, x - s.dz * len * v, y - len * 0.025 - 0.9, z + s.dx * len * v, h, { s: 0.62, far });
    if (this.k > 0.4) this.light((s.glow = [x, y - 1.5, z, 7, ...(s.wire ? [0.7, 1.3, 2.6] : [2.3, 1.6, 0.8])]), true);
  }
  /** From which wall to which, and how high: { a, b (metres right and left), y, k (how big the figure may be), sides (room for two more) }, or null. */
  room({ x, z, dx, dz }) {
    const wire = this.nav.nearest(x, z, 18, (e) => e.wire);
    let a = 99, b = 99, ta = 0, tb = 0;
    this.st.places.stage.walls(x, z, -dz, dx, 26, (t, top) => { if (t < a) (a = t), (ta = top); });
    this.st.places.stage.walls(x, z, dz, -dx, 26, (t, top) => { if (t < b) (b = t), (tb = top); });
    const len = a + b, k = len > 16 ? 1.45 : len < 9 ? 0.75 : 1, sag = len * 0.035, g = Math.max(this.city.H(x, z), this.city.H(x - dz * a, z + dx * a), this.city.H(x + dz * b, z - dx * b)), low = g + (wire ? LOW : FREE) + 2.4 * k + sag, y = Math.min(ta - 0.7, tb - 0.7, low + 0.8); // as low as it may: from a cab one sees little of the sky
    if (len > 36 || len < 6 || y < low) return null;
    let sides = len > 14;
    // the crowns of trees
    for (const c of this.city.around(x, z, 24)) for (const [tx, tz, top, r] of this.crown(c)) {
      const u = (tx - x) * dx + (tz - z) * dz, v = -(tx - x) * dz + (tz - z) * dx;
      if (Math.abs(u) > r + 0.4 || v > a || v < -b) continue;
      const mid = Math.abs(v - (a - b) / 2);
      if (top > y - sag - (mid < r + 1.4 * k ? 2.4 * k : 1.1)) return null;
      if (top > y - sag - 1.7 && Math.abs(mid - len * 0.27) < r + 0.8) sides = false;
    }
    return { a, b, y, k, sides };
  }
  /** Where the trees of a chunk are, how high and how wide; then their kind, the height of the ground and how large they are. */
  crown(c) {
    let l = this.crowns.get(c);
    if (l) return l;
    this.crowns.set(c, (l = []));
    for (const m of c.group.children) {
      const kind = m.isInstancedMesh ? this.city.trees.findIndex((k) => k.far === m.geometry) : -1, t = this.city.trees[kind];
      if (!t) continue;
      if (!t.far.boundingBox) t.far.computeBoundingBox();
      // near the cab a better model takes a tree's place, and its size here is 0: lod.js keeps where they all are
      const M = [...this.city.treeLods[kind].groups].find((g) => g.mesh === m)?.src ?? m.instanceMatrix.array, { min, max } = t.far.boundingBox;
      for (let k = 0; k < M.length; k += 16) {
        const w = Math.hypot(M[k], M[k + 2]), hi = Math.hypot(M[k + 4], M[k + 5], M[k + 6]);
        l.push([M[k + 12] + c.group.position.x, M[k + 14] + c.group.position.z, M[k + 13] + max.y * hi, Math.max(max.x, -min.x, max.z, -min.z) * w * 0.85, kind, M[k + 13], w]);
      }
    }
    return l;
  }

  // ---------------------------------------------------------------- what comes and goes with the details of a chunk
  follow() {
    const now = new Set();
    for (const c of this.city.chunks.values()) if (c.detail === 'on') {
      now.add(c.d);
      if (this.bags.has(c.d)) continue;
      const bag = [];
      this.bags.set(c.d, bag), this.guard(c), this.jobs.push(this.dress(c, c.d, bag));
    }
    for (const [d, bag] of this.bags) if (!now.has(d)) bag.gone = true, bag.forEach((t) => this.things.drop(t)), this.bags.delete(d);
  }
  *dress(c, d, bag) {
    yield* this.lamps(c, d, bag);
    if (this.nav.towns) yield* this.wind(c, bag);
    for (const [x, z] of this.nav.towns ? [...HAS.squares, ...HAS.plazas] : HAS.squares) if (this.within(c, x, z)) yield* this.square(c, bag, x, z);
  }
  /** Figures on the poles of the avenues that are too wide for a rope, behind the lamp so that no bus can reach them. */
  *lamps(c, d, bag) {
    const { nav, city } = this, o = c.group.position;
    for (const m of d.group.children) {
      if (!m.isInstancedMesh || m.geometry !== city.lamp.metal) continue;
      const M = m.userData.src ?? m.instanceMatrix.array;
      for (let k = 0, n = 0; k < M.length; k += 16) {
        yield;
        if (bag.gone) return;
        const x = M[k + 12] + o.x, z = M[k + 14] + o.z, l = Math.hypot(M[k], M[k + 2]), ax = M[k] / l, az = M[k + 2] / l;
        const e = nav.nearest(x, z, 16, (e) => e.main)?.e, name = e && nav.names[e.name]?.[0], fig = HAS.lamps[name] || (nav.towns && HAS.coast[name]);
        if (!fig || (this.few && n++ % 2)) continue;
        const px = x - ax * 0.95, pz = z - az * 0.95, y = M[k + 13] + 5.1;
        if (city.around(px, pz, 8).some((c) => this.crown(c).some(([tx, tz, top, r]) => top > y && Math.hypot(tx - px, tz - pz) < Math.min(r, 2.2)))) continue;
        this.put(bag, fig, px, y, pz, Math.atan2(az, ax) + Math.PI / 2, { s: 0.56, far: 230 });
      }
    }
  }
  /** Bulbs round the trunks of the streets that have them. */
  *wind(c, bag) {
    let n = 0;
    for (const [x, z, , , kind, y, w] of this.crown(c)) {
      yield;
      if (bag.gone) return;
      if (!TRUNKS[kind] || !HAS.wound.includes(this.nav.names[this.nav.nearest(x, z, 14, (e) => e.main)?.e.name]?.[0]) || (this.few && n++ % 2)) continue;
      this.put(bag, 'coil', x, y, z, (x * 7) % 6, { s: (TRUNKS[kind] * w) / 0.2, far: this.few ? 80 : 150 });
    }
  }
  /** One tree as tall as somebody, on the open part of a square. */
  *square(c, bag, ax, az) {
    const P = this.st.places;
    for (let r = 2; r < 40; r += 3) for (let a = 0; a < 6.28; a += 3 / r) {
      const x = ax + Math.cos(a) * r, z = az + Math.sin(a) * r;
      yield;
      if (bag.gone) return;
      if (!this.nav.offRoad(x, z) || this.close(x, z, 9) || !P.clear(x, z, 1.5, 2.2) || !P.paved(x, z) || !P.seen(x, z)) continue;
      this.put(bag, 'small', x, P.y(x, z), z, a, { s: 1.15, far: 170, blob: [2.3, 2.3] });
      this.block(c, x, z, 0.9);
      return;
    }
  }
  /** places.js reads the balconies of a chunk anyway and offers some of them. */
  rail(d, x, y, z, h, len) {
    const bag = this.on && this.bags.get(d);
    if (bag && len < 6) this.put(bag, 'rail', x, y, z, h, { s: [1, 1, len], far: 100 });
  }
}
