// An ambulance on a call, and how the cars ahead of it make room between the lanes.
// Runs wherever Flow does: in the city server for everybody, or in the page.
import { apart } from './decks.js';

export const AMBULANCE = 1003; // fits the ten-bit look of game/wire.js
const VAN = 5;
const NEARBY = 240; // metres within which no second ambulance starts for the same driver

/** Moves a car to the outer edge of its lane while an ambulance approaches behind it, without mounting the kerb or touching a neighbour. */
export function yieldTo(flow, c, van) {
  const p = c.route[c.i];
  if (!p?.lane || c.halt || c.pass !== null || c.kind > 2 || apart(c, van)) return;
  const dx = c.x - van.x, dz = c.z - van.z, cs = Math.cos(van.h), sn = Math.sin(van.h);
  const ahead = dx * cs + dz * sn;
  if (ahead < -5 || ahead > 56 || Math.abs(dz * cs - dx * sn) > 5.4 || Math.cos(c.h - van.h) < 0.78) return;
  const offsets = p.dir > 0 ? p.e.fwd : p.e.bwd, { lo, n } = flow.lanes(p.e, p.dir), right = n - lo === 1 || p.k > lo;
  const edge = right ? (p.dir > 0 ? p.e.free[1] : -p.e.free[0]) : (p.dir > 0 ? p.e.free[0] : -p.e.free[1]);
  const gap = Math.min(0.95, Math.max(0, (edge - offsets[p.k]) * (right ? 1 : -1) - 0.07));
  let by = (right ? 1 : -1) * gap;
  flow.eachNear(c.x, c.z, 9, (o) => {
    if (o === c || o === van || apart(o, c)) return;
    const x = o.x - c.x, z = o.z - c.z, side = z * cs - x * sn;
    if (side * by > 0 && Math.abs(x * cs + z * sn) < (o.len + c.len) * 0.5 + 0.7) {
      by = Math.sign(by) * Math.max(0, Math.min(Math.abs(by), Math.abs(side + c.side) - o.hw - c.hw - 0.22));
    }
  });
  for (const o of flow.cabs) {
    if (apart(o, c) || Math.hypot(o.x - c.x, o.z - c.z) > 9) continue;
    const x = o.x - c.x, z = o.z - c.z, side = z * cs - x * sn;
    if (side * by > 0 && Math.abs(x * cs + z * sn) < ((o.len || 4.65) + c.len) * 0.5 + 0.7) {
      by = Math.sign(by) * Math.max(0, Math.min(Math.abs(by), Math.abs(side + c.side) - (o.hw || 0.91) - c.hw - 0.22));
    }
  }
  c.yieldSide = by;
  c.yieldUntil = flow.time + 0.75;
}

/** Puts an ambulance on a main street near `driver`, preferably coming up from behind out of close sight. */
export function spawnAmbulance(flow, driver, drivers = [driver]) {
  if (!flow.usual) return null;
  const { nav } = flow, { x, z, h = 0 } = driver, cs = Math.cos(h), sn = Math.sin(h);
  if (flow.cars.some((c) => c.look === AMBULANCE && Math.hypot(c.x - x, c.z - z) < NEARBY)) return null;
  const near = nav.under(driver, 30, (e) => e.main);
  const candidates = [], seen = new Set();
  for (const { e } of nav.hash.query(x - 135, z - 135, x + 135, z + 135)) {
    if (seen.has(e) || !e.main || e.cls > 4 || e.len < 32 || nav.shut.off(e)) continue;
    seen.add(e);
    for (const dir of e.one ? [1] : [1, -1]) {
      const { lo, n } = flow.lanes(e, dir);
      if (n <= lo || !flow.mine(e, dir)) continue;
      const P = flow.lane(e, dir, lo);
      for (let at = 5; at < P.len - 6; at += 11) {
        const [px, pz, fx, fz] = P.at(at, [0, 0, 0, 0]);
        const dx = px - x, dz = pz - z, d = Math.hypot(dx, dz), dot = dx * cs + dz * sn;
        if (d < 45 || d > 135) continue;
        const behind = dot < 0 && fx * cs + fz * sn > 0.7;
        const score = d + (e !== near?.e ? 28 : 0) + (behind ? -60 : dot < d * 0.5 ? 66 : 0) + Math.abs(dx * sn - dz * cs) + Math.random() * 6;
        candidates.push({ P, at, score });
      }
    }
  }
  for (const { P, at } of candidates.sort((a, b) => a.score - b.score).slice(0, 48)) {
    const van = flow.make(P, at, { kind: VAN, look: AMBULANCE, eager: 1.35, free: true, think: 0, v: Math.min(P.v, 11) });
    if (apart(van, driver)) continue;
    if (drivers.some((q) => Math.hypot(van.x - q.x, van.z - q.z) < 32 || (Math.hypot(van.x - q.x, van.z - q.z) < 85 && flow.seen(van.x, van.z, q)))) continue;
    if (flow.around(van.x, van.z).some((o) => Math.hypot(van.x - o.x, van.z - o.z) < (van.len + o.len) / 2 + 2.2)) continue;
    if (flow.cabs.some((o) => Math.hypot(van.x - o.x, van.z - o.z) < 16)) continue;
    flow.plan(van);
    if (van.rails?.length || (van.end && van.route.length < 2)) continue;
    flow.add(van);
    return van;
  }
  return null;
}

/** Runs on every Flow tick: occasionally dispatches an ambulance and opens a corridor ahead of any that are on the street. */
export function rescuing(flow, dt, drivers) {
  if (flow.usual > 0) {
    for (const p of drivers) {
      if (p.here === false || !flow.home(p) || (p.rescue = (p.rescue ?? 65 + Math.random() * 75) - dt) > 0) continue;
      p.rescue = 4;
      const van = spawnAmbulance(flow, p, drivers);
      if (van) for (const q of drivers) if (Math.hypot(van.x - q.x, van.z - q.z) < NEARBY) q.rescue = 110 + Math.random() * 90;
    }
  }
  for (const van of flow.cars) {
    if (van.look !== AMBULANCE) continue;
    flow.eachNear(van.x, van.z, 62, (car) => {
      if (car !== van) yieldTo(flow, car, van);
    });
  }
}
