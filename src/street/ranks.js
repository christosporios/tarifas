// The game's own cabs at a large taxi rank (ROADS.cabs): they wait in a row beside the one that players stand in. Every half a minute the first one drives off with somebody, all others move up, and another one comes in behind.
// Only the page knows them, as the buses at the stops: no city counts them. They keep off whoever is ahead of them, and nobody drives through them.
import { ROADS } from '#here';
import { HALF, LENS } from '../game/flow.js';

const NEAR = 330, LOST = 420; // metres from the cab of the player: so near they come, and further away they are gone
const BEFORE = 170, AWAY = 110, MOST = 2500; // metres: how far behind the row a new one sets out, how far the player has to be when one comes or goes, and after how many it is gone all the same
const FULL = 0.85; // of the row
const EVERY = [8, 14]; // seconds until the first one has somebody: from the end of the row to the front in three minutes, where a real one takes hours
const FAST = 9, CREEP = 3.2, PULL = 1.6, BRAKE = 3; // m/s and m/s²
const GAP = 1.6, SIDE = 2.05; // metres to the one ahead, and how far to the side of it one still is in its way

/** A line to drive along: from `back` metres before a street, always straight on, as far as it is asked for. { at(s): [x, z, dx, dz] in its lane }. */
export class Track {
  constructor(nav, x, z, back) {
    this.nav = nav, (this.list = []), (this.from = 0);
    const hit = nav.nearest(x, z, 12, (e) => e.one && !e.up);
    if (!hit) return;
    this.list.push({ e: hit.e, from: 0 });
    for (let e = hit.e, s = 0; s > -back - e.len; ) {
      const p = this.next(e, -1);
      if (!p) break;
      (s -= p.len), this.list.unshift({ e: p, from: s }), (e = p);
    }
    this.from = this.list[0].from;
  }
  /** The street that goes straight on after one, or came before it. */
  next(e, dir) {
    const { nav } = this, [, , dx, dz] = nav.at(e, dir > 0 ? e.len : 0);
    let best = null, most = 0.8;
    for (const o of nav.nodes[dir > 0 ? e.b : e.a].all) {
      if (o === e || !o.one || (dir > 0 ? o.a !== e.b : o.b !== e.a)) continue;
      const [, , u, v] = nav.at(o, dir > 0 ? 0 : o.len), c = dx * u + dz * v;
      if (c > most) (most = c), (best = o);
    }
    return best;
  }
  /** Where that is, or null at the end of the road. */
  at(s) {
    for (let l = this.list.at(-1); l && s > l.from + l.e.len; l = this.list.at(-1)) { const e = this.next(l.e, 1); if (!e) return null; this.list.push({ e, from: l.from + l.e.len }); }
    const l = this.list.findLast((o) => o.from <= s) || this.list[0], [x, z, dx, dz] = this.nav.at(l.e, s - l.from), lane = l.e.fwd?.at(-1) || 0;
    return [x, z, dx, dz, lane];
  }
  /** How far along it a place is that lies beside it, and how far to the right. */
  find(x, z) {
    let best = [Infinity, 0, 0];
    for (const { e, from } of this.list) for (let s = 0; s <= e.len; s += 1) { const [a, b, dx, dz] = this.nav.at(e, s), d = Math.hypot(x - a, z - b); if (d < best[0]) best = [d, from + s + (x - a) * dx + (z - b) * dz, (z - b) * dx - (x - a) * dz]; }
    return best.slice(1);
  }
}
/** How fast one may drive that has so many metres ahead. */
export const pace = (gap, most) => Math.min(most, Math.sqrt(Math.max(0, 2 * BRAKE * 0.6 * gap)));

export class RankCabs {
  constructor(street) {
    Object.assign(this, { st: street, g: street.g, rows: (ROADS.cabs || []).map((r) => ({ r, all: null })), solid: [], n: 0 });
  }
  cab(s, aside) {
    this.n++;
    return { s, aside, x: 0, z: 0, h: 0, v: 0, kind: 0, taxi: true, licence: 300 + ((this.n * 37) % 600), len: LENS[0], hw: HALF[0], look: this.n * 7, brake: 0, blink: 0, deck: 0, is: 'car', gone: false };
  }
  update(dt, playing) {
    const { car } = this.g;
    if (!this.rows.length) return;
    this.solid = [];
    for (const row of this.rows) {
      const d = Math.hypot(row.r.at[0] - car.x, row.r.at[1] - car.z);
      if (row.all ? d > LOST : d > NEAR) { if (!row.all?.some((c) => c.gone && Math.hypot(c.x - car.x, c.z - car.z) < AWAY)) row.all = null; if (!row.all) continue; }
      if (!row.all) this.fill(row);
      if (playing && dt > 0) this.drive(row, Math.min(dt, 0.1));
      this.solid.push(...row.all);
    }
  }
  /** How many of them wait further ahead than a cab at the same rank. */
  before({ x, z, h }) {
    const c = Math.cos(h), s = Math.sin(h);
    return this.rows.reduce((n, { all }) => n + (all || []).filter((o) => { const u = (o.x - x) * c + (o.z - z) * s; return !o.gone && u > 2 && u < BEFORE && Math.abs((o.z - z) * c - (o.x - x) * s) < 14; }).length, 0);
  }
  fill(row) {
    const { nav } = this.g, { r } = row;
    row.track ??= new Track(nav, ...r.spots[r.spots.length >> 1], BEFORE);
    if (!row.track.list.length) return void (row.all = []);
    row.spots ??= r.spots.map((p) => row.track.find(...p));
    row.all = row.spots.slice(0, Math.round(r.spots.length * FULL)).map(([s, aside]) => this.cab(s, aside));
    (row.wait = EVERY[0] / 2), row.all.forEach((c) => this.put(row, c, 0));
  }
  put(row, c, dt) {
    const p = row.track.at(c.s);
    if (!p) return false;
    const [x, z, dx, dz, lane] = p, first = row.spots[0], to = c.gone ? lane : c.s > row.spots.at(-1)[0] - 9 ? first[1] : lane, was = c.aside, most = dt * Math.max(0.15, c.v * 0.22);
    c.aside += Math.max(-most, Math.min(most, to - c.aside));
    (c.x = x - dz * c.aside), (c.z = z + dx * c.aside);
    c.h = Math.atan2(dz, dx) + (dt && c.v > 0.3 ? Math.atan2((c.aside - was) / dt, c.v) : 0);
    return true;
  }
  drive(row, dt) {
    const { car, traffic, others } = this.g, all = row.all, line = all.filter((c) => !c.gone), many = Math.round(row.spots.length * FULL);
    if ((row.wait -= dt) < 0 && line.length > many / 2 && line[0].s > row.spots[0][0] - 1) (row.wait = EVERY[0] + Math.random() * (EVERY[1] - EVERY[0])), (line[0].gone = true), line.shift();
    const start = Math.max(row.track.from + 2, row.spots.at(-1)[0] - BEFORE), [sx, sz] = row.track.at(start);
    if (line.length < many && Math.hypot(sx - car.x, sz - car.z) > AWAY / 2 && !all.some((c) => c.s < start + 14)) { const c = this.cab(start, row.track.at(start)[4]); (c.v = FAST * 0.7), all.push(c), line.push(c); }
    const near = [car, ...traffic.cars, ...others.near].filter((o) => Math.hypot(o.x - row.r.at[0], o.z - row.r.at[1]) < LOST * 2);
    for (const c of all) {
      const k = line.indexOf(c), to = c.gone ? Infinity : row.spots[k][0] - c.s;
      let gap = to;
      const C = Math.cos(c.h), N = Math.sin(c.h), reach = 8 + c.v * 2.2;
      for (const o of [...near, ...all]) {
        if (o === c || Math.abs((o.deck || 0) - c.deck) > 2.5) continue;
        const dx = o.x - c.x, dz = o.z - c.z, u = dx * C + dz * N, v = Math.abs(dz * C - dx * N);
        if (u > 0.5 && u < reach + 4 && v < SIDE) gap = Math.min(gap, u - (c.len + (o.len || 4.5)) / 2 - GAP);
      }
      const want = gap < 0.05 ? 0 : pace(gap, c.gone || to > 25 ? FAST : CREEP);
      c.v += Math.max(-BRAKE * 2 * dt, Math.min(PULL * dt, want - c.v)), (c.v = Math.max(0, c.v)), (c.brake = want < c.v - 0.05 || (!c.v && !c.gone) ? 1 : 0);
      c.blink = c.gone && c.s < row.spots[0][0] + 14 ? -1 : 0;
      c.s += Math.min(c.v * dt, Math.max(0, gap));
      const away = Math.hypot(c.x - car.x, c.z - car.z);
      if (!this.put(row, c, dt) || (c.gone && ((away > AWAY && c.s > row.spots[0][0] + 320) || c.s > row.spots[0][0] + MOST))) c.over = true;
    }
    row.all = all.filter((c) => !c.over);
  }
}
