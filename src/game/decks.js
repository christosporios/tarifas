// Roads on two levels: the bridges and underpasses of the southern suburbs (tools/bridges.mjs works out how high they are). A street that is not on the ground all
// along has `up`: metres above it, or below, at so many places evenly from one end to the other. Who drives there has `deck`: how high the road is under them just now.
// Everything else stands on the ground, and the centre has only that.
import { CELL } from '../../tools/grid.mjs';

export const ROOM = 2.5; // metres between two who are not in each other's way
const STEP = 1.6; // metres: a road that is further above or below one's own is another road
const RIM = 0.6; // metres of a deck beside the asphalt
const BESIDE = 3, UP = 0.3; // metres: how far such a road can reach beside its lanes, for somebody who is at least so high or low already

/** Whether one of them is on a bridge that the other one is under. */
export const apart = (a, b) => Math.abs((a.deck || 0) - (b.deck || 0)) > ROOM;

/** How high a street is above the ground, d metres from where it starts. */
export function liftAt({ up, len }, d) {
  if (!up) return 0;
  const n = up.length - 1, t = Math.min(Math.max(d / len, 0), 1) * n, k = Math.min(n - 1, Math.floor(t));
  return up[k] + (up[k + 1] - up[k]) * (t - k);
}
/** Whether a street is on the same level as somebody at x, z who is `deck` metres above the ground. */
export const onLevel = (e, x, z, deck = 0) => Math.abs((e.up ? liftAt(e, onStreet(e, x, z)[1]) : 0) - deck) <= ROOM;
/** Where on a street one is at x, z: metres from its middle line, and along it. */
export function onStreet({ pts, cum }, x, z) {
  let d = Infinity, s = 0;
  for (let k = 1; k < pts.length; k++) {
    const [ax, az] = pts[k - 1], dx = pts[k][0] - ax, dz = pts[k][1] - az, t = Math.min(Math.max(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1), 0), 1), far = Math.hypot(ax + dx * t - x, az + dz * t - z);
    if (far < d) (d = far), (s = cum[k - 1] + (cum[k] - cum[k - 1]) * t);
  }
  return [d, s];
}
/** Is a street not on the ground at x, z, but in a tunnel, on a bridge or on the way there? Nobody gets in or out there. Of one that is not here (pieces.js) nobody knows. */
export const raised = (e, x, z) => !!e?.up && Math.abs(liftAt(e, onStreet(e, x, z)[1])) > 0.3;

export class Decks {
  constructor(nav) {
    this.nav = nav; // which says what comes and what goes
    this.cells = new Map();
  }
  /** The squares that a street runs through. */
  squares({ pts, hw }) {
    const far = hw + RIM + 3, seen = new Set();
    for (let k = 1; k < pts.length; k++) {
      const [ax, az] = pts[k - 1], [bx, bz] = pts[k];
      for (let i = Math.floor((Math.min(ax, bx) - far) / CELL); i <= Math.floor((Math.max(ax, bx) + far) / CELL); i++)
        for (let j = Math.floor((Math.min(az, bz) - far) / CELL); j <= Math.floor((Math.max(az, bz) + far) / CELL); j++) seen.add(i * 100003 + j);
    }
    return seen;
  }
  add(e) { for (const k of this.squares(e)) this.cells.has(k) ? this.cells.get(k).push(e) : this.cells.set(k, [e]); }
  remove(e) {
    for (const k of this.squares(e)) {
      const left = this.cells.get(k).filter((o) => o !== e);
      left.length ? this.cells.set(k, left) : this.cells.delete(k);
    }
  }
  near(x, z) { return this.cells.get(Math.floor(x / CELL) * 100003 + Math.floor(z / CELL)); }

  /** How high the road is above the ground for somebody who was so high a moment ago. Where several run side by side on the same level each counts the more the further one is from its edge, so that there is no step between them. */
  at(x, z, was = 0) {
    const list = this.near(x, z);
    if (!list) return 0;
    let sum = 0, all = 0, next = BESIDE, there = 0;
    for (const e of list) {
      const [d, s] = onStreet(e, x, z), w = e.hw + RIM + 0.1 - d, h = liftAt(e, s);
      if (Math.abs(h - was) > STEP) continue;
      if (w > 0) (sum += h * w), (all += w);
      else if (-w < next) (next = -w), (there = h);
    }
    if (all) return sum / all;
    if (next < BESIDE && Math.abs(was) > UP) return there; // between two lanes, or where a road becomes narrower (tools/decks.mjs)
    return Math.abs(was) > STEP ? was : 0;
  }
  /** Keeps up with somebody who moves. hint: how high they are said to be, if anybody has said so. */
  follow(o, hint) {
    if (!this.near(o.x, o.z)) return (o.deck = 0);
    const end = hint === TOP ? 1 : hint === LOW ? -1 : 0, said = end && !((o.deck - hint) * end > -ROOM) ? this.outer(o.x, o.z, hint, end) : hint, was = o.deck ?? said ?? this.find(o.x, o.z, o.h);
    return (o.deck = this.at(o.x, o.z, hint !== undefined && (end ? (said - was) * end : Math.abs(was - hint)) > ROOM ? said : was));
  }
  /** The highest road there (end: 1), or the deepest (-1): `least` is only the most that can be said on the wire. The bridge to Αντίρριο is four times as high, and the tunnels of Patra are up to six times as deep: everybody there was drawn under the deck, or in the rock over the tunnel. */
  outer(x, z, least, end) {
    let up = least;
    for (const e of this.near(x, z)) { const [d, s] = onStreet(e, x, z), h = liftAt(e, s); if (d < e.hw + RIM && (h - up) * end > 0) up = h; }
    return up;
  }
  /** For somebody who has just appeared, of whom only the direction is known: on the street that runs that way. */
  find(x, z, h) {
    const { nav } = this;
    let best = 1e9, up = 0;
    for (const { e } of nav.hash.query(x - 12, z - 12, x + 12, z + 12)) {
      const [d, s] = onStreet(e, x, z);
      if (d > e.hw + RIM) continue;
      const [, , dx, dz] = nav.at(e, s), along = dx * Math.cos(h) + dz * Math.sin(h), wrong = d + 10 * (1 - (e.one ? along : Math.abs(along))) + (e.main ? 0 : 5);
      if (wrong < best) (best = wrong), (up = liftAt(e, s));
    }
    return up;
  }
}

// On the wire there are four bits for it (wire.js): not how high exactly, which a page works out by itself, but which of the roads.
const LOW = -6, EACH = 1.2; // LOW: this deep or deeper
export const toBits = (up) => (Math.abs(up) < 0.6 ? 0 : Math.min(15, Math.max(1, 1 + Math.round((up - LOW) / EACH))));
export const fromBits = (b) => (b ? (b - 1) * EACH + LOW : 0);
const TOP = fromBits(15); // this high or higher
