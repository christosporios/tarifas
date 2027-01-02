// Everyday life: what stands, sits, sleeps and smokes where. Dressed once per chunk, when its details appear,
// and gone with them. All positions are tested against walls, trees, street furniture and the carriageway.
import * as THREE from 'three';
import { CITY } from '#here';
import { LOOK } from '#look';
import { dayAt } from '../game/clock.js';
import { flee, home, leap, low, pose, SHADE } from './cats.js';
import { out } from './hawkers.js';
import { SHOUTS } from './lines.js';
import { LONG } from './rally.js';
import { middles } from './room.js';
import { ashore, terrace } from './shore.js';
import { FIRST } from '../world/slabs.js';

const C = (h) => new THREE.Color(h);
const FURS = [0xc98a4e, 0x2b2927, 0x9b958b, 0xefe8da, 0x7b6a58, 0xb9a58a, 0x4a4643].map(C), COATS = [0xc8a26a, 0x8a5f3a, 0xe3d2ae, 0x4b3a2c].map(C);
const CLOTH = [0xe2d9c4, 0xc9b48c, 0x7d2a26, 0x2f5a46, 0xd8cfbb].map(C), SEATS = [0x8a5a32, 0x2c5e7a, 0xd8d2c4, 0x6b2f2a, 0x44584a].map(C);

function random(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class Places {
  constructor(street) {
    this.st = street;
    Object.assign(this, { city: street.g.city, nav: street.g.nav });
    this.bags = new Map(); // detail of a chunk -> what was put there
    this.queue = [];
    this.ticks = new Set();
    this.dishes = new Set();
    this.cats = new Set();
  }

  // ---------------------------------------------------------------- is there room?
  clear(x, z, r, wall = r, map = false) {
    for (const c of this.city.around(x, z, r + 3)) {
      for (const S of map ? [c.solid, c.d?.mapped] : [c.solid, c.d?.spots, c.d?.soft]) if (S) for (let k = 0; k < S.length; k += 3) if (Math.hypot(S[k] - x, S[k + 1] - z) < S[k + 2] + r) return false;
      for (const w of c.walls.query(x - wall, z - wall, x + wall, z + wall)) {
        const dx = w[2] - w[0], dz = w[3] - w[1], t = Math.min(Math.max(((x - w[0]) * dx + (z - w[1]) * dz) / (dx * dx + dz * dz || 1), 0), 1);
        if (Math.hypot(w[0] + dx * t - x, w[1] + dz * t - z) < wall) return false;
      }
    }
    return !LOOK.life.kept.some(([kx, kz, kr]) => Math.hypot(x - kx, z - kz) <= kr + r);
  }
  /** The same of the map alone, in which all pages agree, and of its motorbikes: not of what street life has put there since. */
  vacant(x, z, r, wall = r) {
    for (const c of this.city.around(x, z, r + 3)) for (let k = 12, S = c.d?.scooters || [], { x: ox, z: oz } = c.group.position; k < S.length; k += 16) if (Math.hypot(ox + S[k] - x, oz + S[k + 2] - z) < 0.6 + r) return false;
    return this.clear(x, z, r, wall, true);
  }
  /** Which ground is here: 0 carriageway, 1 pavement, 2 paved square, 3 grass, 6 water, 8 the slabs of everything else. */
  floor(x, z) {
    for (const c of this.city.around(x, z, 0)) {
      const g = c.group.children[0]?.geometry;
      if (!g?.index || !g.attributes.layer) continue;
      const P = g.attributes.position.array, L = g.attributes.layer.array, I = g.index.array, px = x - c.group.position.x, pz = z - c.group.position.z;
      if (px < 0 || pz < 0 || px > 250 || pz > 250) continue;
      let best = -1;
      for (let k = 0; k < I.length; k += 3) {
        const a = I[k] * 3, b = I[k + 1] * 3, d = I[k + 2] * 3;
        const s = (P[b] - P[a]) * (pz - P[a + 2]) - (P[b + 2] - P[a + 2]) * (px - P[a]), t = (P[d] - P[b]) * (pz - P[b + 2]) - (P[d + 2] - P[b + 2]) * (px - P[b]);
        if (s * t < 0) continue;
        const u = (P[a] - P[d]) * (pz - P[d + 2]) - (P[a + 2] - P[d + 2]) * (px - P[d]);
        if (s * u < 0 || t * u < 0) continue;
        const l = L[I[k]] > FIRST ? 1 : L[I[k]];
        if (l < 9 && (best < 0 || best === 8 || (l && l !== 8 && l > best))) best = l;
      }
      return best;
    }
    return -1;
  }
  /** Can it be seen from a street, or is it a yard behind the houses? */
  seen(x, z, R = 42) {
    const hit = this.nav.nearest(x, z, R, (e) => e.main && e.cls < 6);
    return hit && (hit.d < 1 || !this.stage.walls(x, z, (hit.x - x) / hit.d, (hit.z - z) / hit.d, hit.d, () => true)) ? hit : null;
  }
  paved(x, z) { const f = this.floor(x, z); return f === 1 || f === 2 || f === 8; }
  y(x, z) { return this.city.H(x, z) + 0.14; }

  /** Best place on a pavement near (ax, az), r wide, `back` metres behind the kerb; faces the street. */
  *kerb(ax, az, R, r, back, taken) {
    let best = null, bd = 1e9;
    const streets = new Set();
    for (const { e } of this.nav.hash.query(ax - R, az - R, ax + R, az + R)) streets.add(e);
    for (const e of streets) {
      if (!e.main || e.cls > 5 || e.len < 14) continue;
      for (let s = 7; s < e.len - 6; s += 4) for (const sgn of [1, -1]) {
        const [cx, cz, dx, dz] = this.nav.at(e, s, 1), o = sgn * (e.hw + back + (this.nav.beyond(e, sgn)?.[0] || 0)), x = cx - dz * o, z = cz + dx * o, d = Math.hypot(x - ax, z - az) + e.cls * 5;
        if (d > R || d >= bd || taken?.some((t) => Math.hypot(t.x - x, t.z - z) < 14) || !this.clear(x, z, r, r + 0.15) || !this.nav.offRoad(x, z) || !this.paved(x, z)) continue;
        (bd = d), (best = { x, z, h: Math.atan2(-dx * sgn, dz * sgn), e, s, sgn });
      }
      yield;
    }
    return best;
  }

  // ---------------------------------------------------------------- comings and goings
  update(dt, budget = 0.7) {
    const { city } = this;
    if (city.version !== this.version) {
      this.version = city.version;
      const now = new Set();
      for (const c of city.chunks.values()) if (c.detail === 'on') {
        now.add(c.d);
        if (!this.bags.has(c.d)) this.bags.set(c.d, { c, things: [], folk: [], flocks: [], puffs: [], ticks: [], cats: [], dishes: [] }), this.queue.push([c, c.d, this.dress(c, this.bags.get(c.d))]);
      }
      for (const [d, bag] of this.bags) if (!now.has(d)) this.clearOut(bag), this.bags.delete(d);
    }
    const until = performance.now() + budget;
    while (this.queue.length && performance.now() < until) {
      const [c, d, work] = this.queue[0];
      if (c.d !== d || work.next().done) this.queue.shift(); // the chunk may have gone in the meantime
    }
    for (const f of this.ticks) f(dt);
    this.watch(dt);
  }
  clearOut(bag) {
    const { things, folk, pigeons, puffs } = this.st;
    bag.things.forEach((t) => things.drop(t)), bag.folk.forEach((w) => folk.drop(w)), bag.flocks.forEach((f) => pigeons.drop(f)), bag.puffs.forEach((p) => puffs.drop(p));
    bag.ticks.forEach((f) => this.ticks.delete(f)), bag.cats.forEach((c) => this.cats.delete(c)), bag.dishes.forEach((d) => this.dishes.delete(d));
  }
  /** Those who roast chestnuts near enough to be there. */
  get fires() { return [...this.bags.values()].flatMap((b) => (b.fire?.man ? [b.fire] : [])); }
  put(bag, name, x, y, z, h, o) {
    const t = this.st.things.spare(name, x, y, z, h, o);
    if (t) bag.things.push(t);
    return t;
  }
  person(bag, pose, x, y, z, h, o) {
    const w = this.st.folk.add(pose, x, y, z, h, o);
    if (w) bag.folk.push(w);
    return w;
  }
  /** People walk round it and the cab bumps into it. */
  spot(c, ...xzr) { c.d.spots = Float32Array.of(...c.d.spots, ...xzr); }
  /** People walk round it, and nothing stops a cab there. */
  soft(c, ...xzr) { c.d.soft = Float32Array.of(...(c.d.soft || []), ...xzr); }
  /** Is a parked car there? */
  parked(x, z) {
    for (const { d } of this.city.around(x, z, 4)) for (let k = 0, S = d?.solid || []; k < S.length; k += 3) {
      const dx = x - S[k], dz = z - S[k + 1], c = Math.cos(S[k + 2]), s = Math.sin(S[k + 2]);
      if (Math.abs(dx * c + dz * s) < 2.4 && Math.abs(dz * c - dx * s) < 1.1) return true;
    }
    return false;
  }

  *dress(c, bag) {
    const here = (x, z) => Math.floor((x - CITY.x0) / 250) === c.i && Math.floor((z - CITY.z0) / 250) === c.j, r = random(c.i * 977 + c.j * 31), k = this.st.k, has = LOOK.life;
    for (const [x, z, n] of has.cafes) if (here(x, z)) yield* this.cafe(c, bag, x, z, Math.max(2, Math.round(n * k)), r);
    for (const at of has.terraces || []) if (here(at[0], at[1])) yield* terrace(this, c, bag, at, r);
    for (const at of has.shore || []) if (here(at[0], at[1])) ashore(this, c, bag, at, r), yield;
    const taken = [];
    for (const [x, z, kind] of has.hawkers) if (here(x, z)) yield* this.hawker(c, bag, x, z, kind, taken, r);
    for (const [x, z, n] of has.flocks) if (here(x, z)) yield* this.flock(bag, x, z, n * k, r);
    for (const [x, z] of has.dogs) if (here(x, z)) yield* this.dog(bag, x, z, r);
    if (has.sleep && here(...has.sleep)) yield* this.march(c, bag, ...has.sleep);
    if (has.december && here(...has.december.boat) && this.st.december) yield* this.lights(c, bag, has.december);
    yield* this.sleepers(c, bag, r);
    yield* this.balconies(c, bag, r);
  }

  /** A few tables on the open part of a square, set out along the nearest house. */
  *cafe(c, bag, ax, az, n, r) {
    let best = null, bs = -1;
    for (let x = ax - 48; x <= ax + 48; x += 4) {
      for (let z = az - 48, i = 0; z <= az + 48; z += 4) {
        if (++i % 6 === 0) yield;
        if (!this.nav.offRoad(x, z) || !this.clear(x, z, 1.6, 2.4)) continue;
        let room = 0;
        for (const [u, v] of [[3, 0], [-3, 0], [0, 3], [0, -3]]) if (this.nav.offRoad(x + u, z + v) && this.clear(x + u, z + v, 1.2, 1.4)) room++;
        if (room < 3) continue;
        const road = this.seen(x, z), wall = this.wallNear(x, z, 12);
        if (!road) continue;
        const s = room * 2 + 10 - Math.abs(road.d - road.e.hw - 7) * 0.5 + (wall ? 5 : 0) - Math.hypot(x - ax, z - az) * 0.05;
        if (s > bs && this.paved(x, z)) (bs = s), (best = { x, z, wall, road });
      }
      yield;
    }
    if (!best) return;
    const a = best.wall ? best.wall.h : best.road ? Math.atan2(best.road.z - best.z, best.road.x - best.x) : 0, cs = Math.cos(a), sn = Math.sin(a);
    const cloth = CLOTH[Math.floor(r() * CLOTH.length)], seat = SEATS[Math.floor(r() * SEATS.length)], spots = [];
    let made = 0, sum = [0, 0];
    for (let row = 0; row < 3 && made < n; row++) for (let i = -2; i < 3 && made < n; i++) {
      const u = (row - 0.5) * 2.5, v = i * 2.35 + (row % 2) * 0.5, x = best.x + cs * u - sn * v, z = best.z + sn * u + cs * v;
      if (!this.nav.offRoad(x + cs, z + sn) || !this.nav.offRoad(x, z) || !this.clear(x, z, 0.95, 1.1) || !this.paved(x, z)) continue;
      const turn = a + (r() - 0.5) * 0.5, tavli = r() < 0.3, y = this.y(x, z);
      this.put(bag, tavli ? 'tavli' : 'table', x, y, z, turn, { blob: [0.75, 0.75], far: 95 });
      const seats = tavli ? [0, Math.PI] : [[0.2, Math.PI + 0.2], [0.4, 2.3, 4.2], [0.1, 1.9]][Math.floor(r() * 3)], talk = 0.05 + r() * 0.08;
      for (const q of seats) {
        const b = turn + q, sx = x + Math.cos(b) * 0.66, sz = z + Math.sin(b) * 0.66, sy = this.y(sx, sz), h = b + Math.PI + (r() - 0.5) * 0.3;
        this.put(bag, 'chair', sx, sy, sz, h, { tint: seat, blob: [0.6, 0.6], far: 95 });
        if (r() < 0.8) this.person(bag, 'sit', sx, sy, sz, h, { talk });
      }
      if (made % 2 === 0 && this.clear(x + 0.9, z + 0.9, 0.4)) {
        const px = x - cs * 0.95 - sn * 0.95, pz = z - sn * 0.95 + cs * 0.95;
        if (this.nav.offRoad(px, pz) && this.clear(px, pz, 0.3, 1.5)) this.put(bag, 'parasol', px, this.y(px, pz), pz, turn, { tint: cloth, blob: [0.7, 0.7], far: 170 });
      }
      spots.push(x, z, 1.0);
      (sum[0] += x), (sum[1] += z), made++;
      yield;
    }
    if (!made) return;
    this.spot(c, ...spots);
    const [mx, mz] = [sum[0] / made, sum[1] / made];
    bag.cafe = [mx, mz];
    this.tick(bag, () => this.st.sounds.keep('crowd', mx, mz, 0.05, 9));
  }
  /** The outside of the nearest wall, and which way it looks. */
  wallNear(x, z, R) {
    let best = null, bd = R;
    for (const c of this.city.around(x, z, R)) for (const w of c.walls.query(x - R, z - R, x + R, z + R)) {
      const dx = w[2] - w[0], dz = w[3] - w[1], l = Math.hypot(dx, dz), t = Math.min(Math.max(((x - w[0]) * dx + (z - w[1]) * dz) / (l * l || 1), 0), 1), px = w[0] + dx * t, pz = w[1] + dz * t, d = Math.hypot(px - x, pz - z);
      if (d < bd && l > 3) (bd = d), (best = { x: px, z: pz, d, h: Math.atan2(z - pz, x - px) });
    }
    return best;
  }
  tick(bag, f) { this.ticks.add(f), bag.ticks.push(f); }
  /** Calls out now and then while the cab is near. */
  shout(bag, who, x, z, far = 26) {
    let wait = 2 + Math.random() * 5;
    this.tick(bag, (dt) => {
      const { car } = this.st.g, d = Math.hypot(car.x - x, car.z - z);
      if (d < far && !bag.fire?.man?.away && (wait -= dt) < 0) (wait = 11 + Math.random() * 14), this.st.shout(who, 1 - (0.75 * d) / far);
    });
  }

  *hawker(c, bag, ax, az, kind, taken, r) {
    if (kind === 'brazier' && this.st.month > 1 && this.st.month < 9) return; // chestnuts are for the cold months
    if (!out(kind, ax, az, dayAt(this.st.clock.now))) return;
    const at = yield* this.kerb(ax, az, 60, kind === 'lottery' ? 0.6 : 1.0, 1.25, taken);
    if (!at) return;
    taken.push(at);
    const { x, z, h } = at, y = this.y(x, z), cs = Math.cos(h), sn = Math.sin(h), old = Math.random() < 0.6;
    const man = (u, v, turn, pose, o) => {
      const px = x + cs * u - sn * v, pz = z + sn * u + cs * v, w = this.person(bag, pose, px, this.y(px, pz), pz, h + turn, o);
      if (w) Object.assign(w.look, { kind: [1.02, 0, 0, 0] }), old && w.look.hair.set(0x9a958c);
      return w;
    };
    if (kind === 'koulouri') this.put(bag, 'koulouri', x, y, z, h, { blob: [0.95, 1.4], far: 130 }), man(-0.72, 0.15, 0, 'hold');
    if (kind === 'brazier') {
      this.put(bag, 'brazier', x, y, z, h, { blob: [1.1, 1.3], far: 150 });
      bag.fire = { x, z, h, man: man(-0.72, -0.1, 0.1, 'hold') }; // chestnuts.js: he comes over to a cab that stops
      bag.puffs.push(this.st.puffs.add(x, y + 0.72, z, 'smoke', 0.55));
      this.tick(bag, () => this.st.sounds.keep('sizzle', x, z, 0.022, 5));
    }
    if (kind === 'lottery') {
      const w = man(0, 0, 0, 'hold');
      if (w) this.put(bag, 'lottery', x + cs * 0.44, y, z + sn * 0.44, h, { far: 120 });
    }
    this.spot(c, x, z, kind === 'lottery' ? 0.5 : 0.95);
    this.shout(bag, kind === 'brazier' ? 'chestnut' : kind, x, z);
    void r;
  }

  *flock(bag, ax, az, n, r) {
    const homes = [];
    for (let k = 0; k < 40 && homes.length < 3; k++) {
      const a = r() * 6.28, d = k ? 4 + r() * 34 : 0, x = ax + Math.cos(a) * d, z = az + Math.sin(a) * d;
      if (homes.some((h) => Math.hypot(h[0] - x, h[1] - z) < 13)) continue;
      let ok = this.clear(x, z, 1.6, 4.4) && this.paved(x, z) && !!this.seen(x, z);
      for (let i = 0; ok && i < 6; i++) ok = this.nav.offRoad(x + Math.cos(i * 1.05) * 4.2, z + Math.sin(i * 1.05) * 4.2);
      if (ok) homes.push([x, z, 3.4]);
      yield;
    }
    if (homes.length) bag.flocks.push(this.st.pigeons.add(homes, n, { x: homes[0][0], z: homes[0][1] }));
  }

  *dog(bag, ax, az, r) {
    for (let k = 0; k < 40; k++) {
      const x = ax + (r() - 0.5) * 40, z = az + (r() - 0.5) * 40;
      if (this.nav.offRoad(x, z) && this.clear(x, z, 0.9, 1.0) && this.paved(x, z) && this.seen(x, z)) {
        this.put(bag, r() < 0.5 ? 'dog' : 'dogPlain', x, this.y(x, z), z, r() * 6.28, { tint: COATS[Math.floor(r() * COATS.length)], blob: [1.3, 0.62], far: 70, lean: true, s: 0.9 + r() * 0.2 });
        this.spot(bag.c, x, z, 0.4);
        return;
      }
      yield;
    }
  }

  /** Parked cars near a point, with the height of their roof. */
  *cars(x, z, R) {
    const V = this.st.g.vehicles, m = new THREE.Matrix4(), p = new THREE.Vector3();
    for (const c of this.city.around(x, z, R)) for (const mesh of c.d?.group.children || []) {
      const kind = mesh.isInstancedMesh ? V.material.indexOf(mesh.material) : -1;
      if (kind < 0) continue;
      const M = mesh.userData.src, o = c.group.position;
      for (let k = 0; k < M.length; k += 16) if (Math.hypot(M[k + 12] + o.x - x, M[k + 14] + o.z - z) < R) {
        p.set(...V.topsOf(mesh, k / 16)[0], 0).applyMatrix4(m.fromArray(M, k)).add(o);
        yield { x: p.x, y: p.y, z: p.z, h: Math.atan2(M[k + 2], M[k]) };
      }
    }
  }

  /** Cats: on warm bonnets and roofs, and along the walls. */
  cat(bag, x, y, z, h, lie, tint, size = 1) {
    const plain = tint.r < 0.1 || tint.r > 0.7, s = size * (0.95 + Math.random() * 0.12);
    const body = this.st.things.spare((lie ? 'catLie' : 'catSit') + (plain ? 'Plain' : ''), x, y, z, h, { tint, s, far: 55, blob: SHADE });
    const head = body && this.st.things.spare('catHead' + (plain ? 'Plain' : ''), x, y, z, h, { tint, s, far: 55 });
    if (!head) return this.st.things.drop(body), null;
    const cat = { x, y, z, h, p: 0, s, body, head, turn: 0, idle: 0, lie, low: low(y, this.y(x, z)) };
    pose(cat, this.st.things);
    this.cats.add(cat);
    if (bag) bag.things.push(body, head), bag.cats.push(cat);
    return cat;
  }
  *sleepers(c, bag, r) {
    let n = 0;
    const V = this.st.g.vehicles, m = new THREE.Matrix4(), p = new THREE.Vector3();
    for (const mesh of c.d.group.children) {
      const kind = mesh.isInstancedMesh ? V.material.indexOf(mesh.material) : -1;
      if (kind < 0) continue;
      const M = mesh.userData.src;
      for (let k = 0; k < M.length; k += 16) {
        if (r() > 0.07 || n > 4) continue;
        const [lx, ly] = V.topsOf(mesh, k / 16)[r() < 0.45 ? 0 : 1];
        m.fromArray(M, k);
        p.set(lx + (r() - 0.5) * 0.15, ly, 0.12).applyMatrix4(m).add(c.group.position);
        this.cat(bag, p.x, p.y - 0.006, p.z, r() * 6.28, r() < 0.7, FURS[Math.floor(r() * FURS.length)]);
        n++;
      }
      yield;
    }
    for (let k = 0, made = 0; k < 14 && made < 3; k++) {
      const x = c.group.position.x + r() * 250, z = c.group.position.z + r() * 250, hit = this.nav.nearest(x, z, 40, (e) => e.main && e.cls < 5 && e.walk > 1.2);
      yield;
      if (!hit) continue;
      const [cx, cz, dx, dz] = this.nav.at(hit.e, hit.s, 1), g = r() < 0.5 ? 1 : -1, o = g * (hit.e.hw + hit.e.walk - 0.35), px = cx - dz * o, pz = cz + dx * o;
      if (!this.clear(px, pz, 0.35, 0.28) || !this.nav.offRoad(px, pz) || !this.paved(px, pz)) continue;
      this.cat(bag, px, this.y(px, pz), pz, Math.atan2(-dx * g, dz * g) + (r() - 0.5), r() < 0.3, FURS[Math.floor(r() * FURS.length)]);
      this.soft(c, px, pz, 0.28);
      made++;
    }
  }
  /** Heads turn after the cab when it is close, otherwise to whatever cats look at. Those on the ground leap out of its way. */
  watch(dt) {
    const { car } = this.st.g, T = this.st.things;
    for (const c of this.cats) {
      const dx = car.x - c.x, dz = car.z - c.z, d2 = dx * dx + dz * dz;
      if (d2 > 3600 && c.home) home(c, T);
      if (d2 > 2500 || c.gone) continue;
      if (c.low && !c.leap && d2 < 900 && Math.abs(car.deck || 0) < 2) flee(c, car, this); // not from a cab on the bridge above
      if (c.leap) { leap(c, dt, T); continue; }
      let to = c.turn;
      if (c.stare || d2 < 260) to = Math.atan2(dz, dx) - c.h;
      else if ((c.idle -= dt) < 0) (c.idle = 1.5 + Math.random() * 5), (c.look = (Math.random() - 0.5) * 2);
      if (!c.stare && d2 >= 260) to = c.look || 0;
      to = Math.max(-1.75, Math.min(1.75, Math.atan2(Math.sin(to), Math.cos(to))));
      const go = (to - c.turn) * Math.min(1, dt * 5);
      if (Math.abs(go) < 0.0015) continue;
      c.turn += go;
      c.head.h = c.h + c.turn;
      T.set(c.head);
    }
  }

  /** Reads the balcony rails out of the chunk's own mesh: washing, dishes, and somebody who sees everything. */
  *balconies(c, bag, r) {
    const { pos: P, nrm: N, lay: A } = c.d.built ?? {}, k = this.st.k;
    c.d.built = null; // nobody needs it after this
    if (!A) return;
    let wash = 0, dish = 0, gran = 0;
    // an awning in front hides everything on the rail
    const shade = new Set(), key = (x, y, z) => `${Math.round(x / 2.4)},${Math.round(y / 2.4)},${Math.round(z / 2.4)}`;
    for (let v = 0; v < A.length; v += 4) {
      if (v % 8000 === 0 && v) yield;
      if (A[v] !== 3 && A[v] !== 4) continue;
      const q = v * 3;
      for (const t of [0, 0.5, 1]) for (const h of [0, -1.8]) shade.add(key(P[q] + (P[q + 3] - P[q]) * t, P[q + 1] + h, P[q + 2] + (P[q + 5] - P[q + 2]) * t));
    }
    yield;
    const ox = c.group.position.x, oz = c.group.position.z, rails = [];
    for (let v = 0, n = P.length / 3 - 3; v < n; v += 4) {
      if (v % 8000 === 0 && v) yield;
      const a = v * 3, b = a + 3, d = a + 6;
      if (Math.abs(P[d + 1] - P[b + 1] - 1.02) < 0.004 && Math.abs(P[a + 1] - P[b + 1]) < 0.004 && Math.hypot(P[b] - P[a], P[b + 2] - P[a + 2]) > 2.1) rails.push(v);
    }
    c.d.rails = middles(P, rails, ox, oz);
    yield;
    // picked at random over the whole chunk, and only where a street can see them
    const W = Math.round(18 * k), D = Math.round(14 * k), G = Math.round(4 * k);
    for (let i = 0, left = Math.min(rails.length, 260); i < left && (wash < W || dish < D || gran < G); i++) {
      if (i % 6 === 5) yield;
      const j = i + Math.floor(r() * (rails.length - i)), v = rails[j], a = v * 3, b = a + 3;
      rails[j] = rails[i];
      const ux = P[b] - P[a], uz = P[b + 2] - P[a + 2], len = Math.hypot(ux, uz);
      const nx = N[v * 4] / 127, nz = N[v * 4 + 2] / 127, h = Math.atan2(nz, nx), y = P[a + 1], t = 1.05 / len + r() * (1 - 2.1 / len), x = ox + P[a] + ux * t, z = oz + P[a + 2] + uz * t, up = y - this.city.H(x, z);
      if (up > 26 || shade.has(key(x - ox, y + 1, z - oz)) || !this.nav.nearest(x + nx * 9, z + nz * 9, 13, (e) => e.main)) continue;
      if (i % 3 === 0) this.st.xmas?.rail(c.d, ox + (P[a] + P[b]) / 2 + nx * 0.05, y + 1.0, oz + (P[a + 2] + P[b + 2]) / 2 + nz * 0.05, h, len);
      const q = r();
      if (q < 0.45 && wash < W && up < 22) this.put(bag, 'wash' + Math.floor(r() * 3), x + nx * 0.15, y + 0.98, z + nz * 0.15, h, { far: 75 }), wash++;
      else if (q > 0.45 && q < 0.85 && dish < D && nx * 0.5 + nz * 0.87 > 0.15) {
        this.put(bag, 'post', x + nx * 0.05, y + 0.62, z + nz * 0.05, h, { far: 70 });
        const it = this.put(bag, 'dish', x + nx * 0.09, y + 1.42, z + nz * 0.09, 1.05, { far: 130 });
        if (it) it.home = 1.05, this.dishes.add(it), bag.dishes.push(it), dish++;
      } else if (q > 0.85 && gran < G && up < 14) {
        const w = this.person(bag, 'hold', x - nx * 0.46, y, z - nz * 0.46, h);
        if (w) w.look.hair.set(r() < 0.7 ? 0xb8b4ae : 0x24190f), (w.look.size *= 0.96), gran++;
      }
    }
  }

  // ---------------------------------------------------------------- the march for sleep, gathered at Propylaia
  *march(c, bag, ax, az) {
    if (this.st.clock.hour < 9.5 || this.st.clock.hour > 21) return;
    let at = null, bs = -1;
    for (let x = ax - 34; x < ax + 35; x += 3) {
      for (let z = az - 34, i = 0; z < az + 35; z += 3) {
        if (++i % 6 === 0) yield;
        const road = this.nav.nearest(x, z, 30, (e) => e.main && e.cls < 4);
        if (!road || road.d < road.e.hw + 2.4 || !this.clear(x, z, 2.2, 3)) continue;
        const h = Math.atan2(road.z - z, road.x - x), cs = Math.cos(h), sn = Math.sin(h);
        let room = 0;
        for (const u of [0, -2.6, -5]) for (const v of [-3.6, 0, 3.6]) if (this.clear(x + cs * u - sn * v, z + sn * u + cs * v, 1.1, 1.4) && this.nav.offRoad(x + cs * u - sn * v, z + sn * u + cs * v)) room++;
        const s = room - (road.d - road.e.hw) * 0.22;
        if (s > bs && room > 6 && this.paved(x, z)) (bs = s), (at = { x, z, h });
      }
      yield;
    }
    if (!at) return;
    const { x, z, h } = at, cs = Math.cos(h), sn = Math.sin(h), P = (u, v) => [x + cs * u - sn * v, z + sn * u + cs * v], spots = [];
    const stand = (u, v, o) => {
      const [px, pz] = P(u, v), py = this.y(px, pz), w = this.person(bag, 'hold', px, py, pz, h + (Math.random() - 0.5) * 0.12, { march: true, ...o });
      spots.push(px, pz, 0.4);
      return w && [px, py, pz, w];
    };
    for (const v of [-2.0, -0.65, 0.65, 2.0]) stand(0, v);
    const [bx, bz] = P(0.44, 0);
    this.put(bag, 'banner1', bx, this.y(bx, bz), bz, h, { far: 220 });
    for (const [u, v, sign] of [[-1.5, -2.6, 1], [-1.7, -0.9, 0], [-1.4, 0.8, 2], [-1.8, 2.4, 0], [-3.1, -1.9, 3], [-3.3, -0.2, 0], [-3.0, 1.6, 1], [-4.5, -2.6, 0], [-4.6, -0.8, 2], [-4.4, 0.9, 0], [-4.7, 2.5, 3], [-6, -1.6, 0], [-6.1, 1.2, 1]].slice(0, Math.round(14 * this.st.k + 1))) {
      const w = stand(u + (Math.random() - 0.5) * 0.4, v + (Math.random() - 0.5) * 0.5);
      if (w && sign) this.put(bag, 'placard' + sign, w[0] + cs * 0.42, w[1], w[2] + sn * 0.42, h + (Math.random() - 0.5) * 0.3, { far: 160, p: (Math.random() - 0.5) * 0.12 });
      yield;
    }
    const lead = stand(1.5, -3.1, { talk: 0.2 });
    if (lead) lead[3].h = h + Math.PI, this.put(bag, 'loudhailer', lead[0] - cs * 0.34, lead[1] + 1.52, lead[2] - sn * 0.34, h + Math.PI, { far: 60 });
    this.spot(c, ...spots);
    const here = { x, z }, { sounds } = this.st;
    // these few are here every day: one verse, and then they only talk for the next two
    this.tick(bag, () => { const ms = this.nav.shut.now; sounds.rally.hear({ cause: 0, ms, horn: here, near: here, rear: here, loud: Math.floor(ms / 1000 / LONG) % 3 ? 0.05 : 0.35 }); });
    this.shout(bag, 'march', x, z, 45);
    bag.march = [x, z];
  }

  // ---------------------------------------------------------------- December on the main square
  *lights(c, bag, { boat: [bx0, bz0], box: [west, east, north, south], posts, pairs }) {
    let at = null, bd = 1e9;
    for (let x = west; x < east; x += 2) {
      for (let z = north; z < south; z += 2) {
        const d = Math.hypot(x - bx0, z - bz0);
        if (d < bd && this.clear(x, z, 3.4, 6) && this.paved(x + 2.4, z + 1) && this.paved(x - 2.4, z - 1)) (bd = d), (at = [x, z]);
      }
      yield;
    }
    if (at) {
      const [x, z] = at, y = this.y(x, z);
      this.put(bag, 'boat', x, y - 0.05, z, -0.35, { far: 420, blob: [6, 3.4], s: 1.25 });
      this.spot(c, x - 1.6, z + 0.6, 1.7, x + 1.6, z - 0.6, 1.7);
      if (!this.shone) this.city.dressing?.glows.push(x, y + 3, z, 7.5, 5, 3.3, 1.5), this.city.version++;
      this.shone = true;
    }
    // bulbs from lamp to lamp
    for (const [a, b] of pairs) {
      const [ax, az] = posts[a], [bx, bz] = posts[b], len = Math.hypot(bx - ax, bz - az), y0 = this.y(ax, az) + 3.3, y1 = this.y(bx, bz) + 3.3;
      this.put(bag, 'garland', (ax + bx) / 2, (y0 + y1) / 2, (az + bz) / 2, Math.atan2(bz - az, bx - ax) - Math.PI / 2, { s: [10, 10, len], r: Math.atan2(y0 - y1, len), far: 260 });
    }
    yield;
  }
}
