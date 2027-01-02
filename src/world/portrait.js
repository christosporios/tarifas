// Houses that have been measured on photographs, front by front: where the shops, the pillars, the balconies and the walls without windows are. A city keeps them in `portraits` of its ground.js.
// Everything is in metres. A front is seen from the street: u to the right from its left end, o out of its wall, y up from the pavement.
import { rnd } from '../../tools/grid.mjs';
import { promises } from './brands.js';
import { stones } from './kerbs.js';
import { KAFE, PIE, PITA, ROOM } from './rooms.js';

const DOWN = [0, -1, 0], UP = [0, 1, 0], RAW = 200, Q = 1 / 50;
/** What the wall shader takes instead of throwing dice, in place of the number of a door: see pickLayer in materials.js. */
export const forced = (layer) => RAW + layer;

function between(A, B, base = [0, 0]) {
  const len = Math.hypot(A[0] - B[0], A[1] - B[1]), r = [(A[0] - B[0]) / len, (A[1] - B[1]) / len], n = [-r[1], r[0]];
  return { len, r, n, N3: [n[0], 0, n[1]], R3: [r[0], 0, r[1]], at: (u, o = 0, y = 0) => [B[0] + r[0] * u + n[0] * o + base[0], y, B[1] + r[1] * u + n[1] * o + base[1]] };
}
/** The outline and the fronts of a portrait on the piece of the map whose corner is at ox, oz. */
function sites(p, ox, oz) {
  const ring = p.ring.map(([x, z, sort]) => [x + p.at[0] - ox, z + p.at[1] - oz, sort, 0]), frames = {};
  for (const [name, f] of Object.entries(p.frames)) {
    const whole = between(ring[f.wall], ring[(f.wall + 1) % ring.length]);
    if (!f.from) frames[name] = whole;
    else { const [L, R] = [f.from, f.to].map(([u, o]) => { const [x, , z] = whole.at(u, o); return [x, z]; }); frames[name] = between(R, L); }
  }
  return { ring, frames };
}
const APART = 100; // metres. In a piece of the map two houses can have one number, and then only one of them was measured. No house is as large as this, and a measured one moves by a few metres at most
/** Is the house whose first corner is at x, z (in the world) the one of this portrait? */
export const stands = ({ at, ring: [[x0, z0]] }, x, z) => Math.hypot(at[0] + x0 - x, at[1] + z0 - z) < APART;
/** How worn a wall is, 0 to 1, for the shader: where a shop would say what it sells, for behind these walls there is none. The first three numbers stay 0, or it would be taken for a room. */
export const worn = (much = 0) => [0, 0, 0, Math.round(much * 255)];
/** How worn a front is: `worn` of a portrait, one number for the whole house or one for each front. */
const wornOf = (p, front) => (typeof p.worn === 'number' ? p.worn : p.worn?.[front]);
/** Gives a house of the map the outline, the storeys and the fronts of its portrait. What `flats` says of the balconies that the game makes ({ rail: 'wall', 'bars', 'ornate', 'glass' or 'none', iron: colour, cloth: colour or false, stripes }) holds for the whole house, and what a part of a front says for that part. A front of several parts becomes as many walls, so that all that is made wall by wall goes on working. */
export function pose(b, p, ox, oz) {
  const { ring, frames } = sites(p, ox, oz), n = ring.length;
  const out = [];
  ring.forEach((A, i) => {
    const parts = p.storeys[i];
    if (!parts) return void out.push(A);
    const { at, len } = between(A, ring[(i + 1) % n]), old = wornOf(p, Object.keys(p.frames).find((f) => p.frames[f].wall === i && !p.frames[f].from));
    for (let k = parts.length - 1; k >= 0; k--) {
      const [to, kind, more] = parts[k], from = k ? parts[k - 1][0] : 0, [x, , z] = at(to), bays = Math.max(1, Math.round((Math.min(to, len) - from) / 3.1)), flats = kind === 'flats';
      out.push([...(k === parts.length - 1 ? [A[0], A[1]] : [x, z]), 1, 0, 0, { own: true, flag: flats ? 1 : 0, n: flats ? bays : 1, b0: 0, b1: flats ? bays : 0, door: flats ? 0 : RAW, ware: worn(more?.worn ?? old), ...p.flats, ...more }]);
    }
  });
  Object.assign(b, { rings: [out], levels: p.levels, height: p.gf + p.fh * (p.levels - 1), style: p.style ?? 0, kept: true, homely: false, low: false, own: null, shops: [], seed: p.seed ?? b.seed, portrait: { ...p, frames } });
}

const near = (l, x, z, r) => (l.x - x) ** 2 + (l.z - z) ** 2 < r * r;
/** What else can stand there: trees by their number in props.js (8 is a fan palm in Athens and a privet elsewhere), and small things by theirs in tools/chunk-worker.mjs. */
const TREES = { orange: 0, mulberry: 1, pine: 2, cypress: 3, palm: 4, plane: 5, bush: 6, thicket: 7, fan: 8, privet: 8 }, THINGS = { scooter: 0, planter: 2, cabinet: 3, bench: 5, bollard: 6, basket: 7, lamp: 8 };
/** How far the middle of each of them stays from the kerb, in metres; of a kiosk half its width and a hand. */
const KERBSIDE = { bush: 0.6, thicket: 0.6, fan: 0.6, scooter: 0.6, planter: 0.5, cabinet: 0.45, bench: 0.5, bollard: 0.25, basket: 0.3, lamp: 0.3 }, TREE = 0.45, HEDGE = 0.4;
const FOOT = 0.6; // no cab comes so near to a wall: what stands there may stay, even where the map has no pavement
const AWAY = 4; // metres that something is moved at most. What would have to go further stood on an island that the map does not have
/** How far out in the road x, z is, below 0 if it is not in the road, and the way back to the nearest kerb: [metres, x, z of the kerb, the way to the road from there]. list: the stones of the kerbs, see kerbs.js. */
function kerb(list, x, z) {
  let best = null, least = 1e9;
  for (const s of list) {
    if (!s.dx && !s.dz) continue;
    const u = Math.min(s.l, Math.max(0, (x - s.ax) * s.dx + (z - s.az) * s.dz)), kx = s.ax + s.dx * u, kz = s.az + s.dz * u, d = Math.hypot(x - kx, z - kz), v = (x - kx) * s.nx + (z - kz) * s.nz;
    // where two stones meet, that one knows which side it is that looks at it more squarely
    if (d < least - 1e-3 || (d < least + 1e-3 && Math.abs(v) > Math.abs(best.v))) (least = d), (best = { v, kx, kz, s });
  }
  return best && [best.v < 0 ? -least : least, best.kx, best.kz, best.s.nx, best.s.nz];
}
/** Where something can stand that the photographs show at x, z. They are measured from the wall, and a pavement of the map is often narrower than the real one: then it stands at the kerb, `room` metres from it. Nothing if that is too far away, or in the wall `front`. */
export function ashore(list, x, z, room, { at, r, n, len }) {
  const [x0, z0] = [x, z], [a, , c] = at(0);
  for (let k = 0; k < 4; k++) {
    const [out, kx, kz, nx, nz] = kerb(list, x, z) || [-1e9];
    if (out <= 0.02 - room) {
      const u = (x - a) * r[0] + (z - c) * r[1], o = (x - a) * n[0] + (z - c) * n[1], free = u < 0 || u > len || o >= Math.min(room, 0.4) + 0.1;
      return (x === x0 && z === z0) || (free && Math.hypot(x - x0, z - z0) <= AWAY) ? [x, z] : null;
    }
    (x = kx - nx * room), (z = kz - nz * room);
  }
  return null;
}
/** What the photographs show on the pavement before the houses of a corner, in the lists of a piece of the map: `street` of a portrait, u and o as everywhere in it. Before anything has been made of them.
    ['clear', front, u, o, metres round it, 'tree', 'pole', 'fence' or 'stuff' if not all of the four], ['kiosk', front, u, o, how wide, turned by], [one of TREES, front, u, o, size], [one of THINGS, front, u, o, turned by].
    Nothing is turned that looks away from the houses; the angle is in degrees, to the right as seen from the street. size: of the piece, fell: see poles.js. */
export function tend(c, size, fell) {
  const all = (c.portraits?.street || []).flatMap((p) => { const { frames } = sites(p, c.ox, c.oz); return p.street.map((s) => [frames[s[1]], s]); });
  const list = all.length ? stones(c) : [], stand = [];
  delete c.stones; // others may still change the kerbs
  // first all that goes, or one house would take away what the next one has put there
  for (const go of [true, false]) {
    for (const [front, [what, , u, o, ...more]] of all) {
      const { at, r } = front;
      let [x, , z] = at(u, o);
      if ((what === 'clear') !== go) continue;
      if (what === 'clear') {
        const [far = 1.5, only] = more, gone = (kind) => !only || only === kind, by = (list, four, place) => { if (list?.length) { const stay = []; for (let k = 0; k < list.length; k += four) if (!near(place(k, list), x, z, far)) stay.push(...list.slice(k, k + four)); if (stay.length < list.length) return list.constructor.from(stay); } return list; };
        const spot = (k, l) => ({ x: l[k] * Q, z: l[k + 1] * Q });
        if (gone('tree')) c.s.trees = by(c.s.trees, 4, spot);
        if (gone('stuff')) c.s.stuff = by(c.s.stuff, 4, spot);
        if (gone('fence')) c.s.fences = by(c.s.fences, 6, (k, l) => ({ x: ((l[k] + l[k + 2]) / 2) * Q, z: ((l[k + 1] + l[k + 3]) / 2) * Q }));
        if (gone('pole')) fell(c.ox, c.oz, (X, Z) => near({ x: X - c.ox, z: Z - c.oz }, x, z, far));
        continue;
      }
      if (x < 0 || z < 0 || x >= size || z >= size) continue; // the next piece has it
      const spot = ashore(list, x, z, what === 'kiosk' ? (more[0] ?? 2.8) / 2 + 0.1 : KERBSIDE[what] ?? TREE, front);
      if (!spot || stand.some((q) => (q[0] - spot[0]) ** 2 + (q[1] - spot[1]) ** 2 < 0.16)) continue; // or two in one place
      stand.push(spot), ([x, z] = spot);
      const place = [Math.round(x / Q), Math.round(z / Q)], heading = (turn = 0) => Math.round((Math.atan2(r[1], r[0]) - (turn * Math.PI) / 180) * 1000), add = (list, ...one) => Int16Array.from([...(list || []), ...place, ...one]);
      if (what === 'kiosk') c.kiosks = [...(c.kiosks || []), [...place, heading(more[1]), Math.round((more[0] ?? 2.8) * 100)]];
      else if (what in TREES) (c.s.trees = add(c.s.trees, TREES[what], Math.round((more[0] ?? 1) * 100))), (c.rooted ??= new Set()).add(place.join()); // seen in a photograph, so no other kind may take its place
      else if (what in THINGS) c.s.stuff = add(c.s.stuff, heading((more[0] ?? 0) + (what === 'bench' ? 180 : 0)), THINGS[what]); // the back of a bench is to the right of its heading, which is the street
    }
  }
}

/** Something round: part of an upright tube about u, o of a front, r thick, from angle a to z in degrees: 0 looks out of the wall, 90 to the right. As flat pieces, each with its angles, and `way`: where an angle looks to. */
function round({ at, r: R, n }, [, u, o, r, , , , a = 0, z = 360, , pieces]) {
  const some = pieces || Math.max(1, Math.ceil((z - a) / (r < 0.4 ? 45 : r < 2 ? 22.5 : 11.25))), rad = (k) => ((a + ((z - a) * k) / some) * Math.PI) / 180;
  return { steps: Array.from({ length: some }, (_, k) => [rad(k), rad(k + 1)]), way: (t) => [n[0] * Math.cos(t) + R[0] * Math.sin(t), 0, n[1] * Math.cos(t) + R[1] * Math.sin(t)], on: (t, y, q = r) => at(u + q * Math.sin(t), o + q * Math.cos(t), y) };
}
/** What goes into the mesh of the houses: plain walls, and windows with a shop behind them. quad(corners, normal or those of its left and right edge, how many bays, storey, layer or null, room, colour, how worn a wall is) */
export function walls(b, quad) {
  const { frames, plain = [], panes = [], rounds = [] } = b.portrait;
  const four = (f, u0, u1, y0, y1, o) => [f.at(u0, o, b.y + y0), f.at(u1, o, b.y + y0), f.at(u1, o, b.y + y1), f.at(u0, o, b.y + y1)];
  const foot = (y) => (y < 0 ? Math.min(y, (b.y0 ?? b.y) - b.y) : y); // the ground of the map may be made anew after a house was measured, and then lies lower at one end
  for (const [f, u0, u1, y0, y1, o, col, much] of plain) quad(four(frames[f], u0, u1 ?? frames[f].len, foot(y0), y1, o), frames[f].N3, ((u1 ?? frames[f].len) - u0) / 3.1, 1, null, 0, col, much ?? wornOf(b.portrait, f));
  for (const [f, u0, u1, y0, y1, o, layer, room = 0, n = 1, storey = 0] of panes) quad(four(frames[f], u0, u1, y0, y1, o), frames[f].N3, n, storey, layer, room, b.tint);
  for (const it of rounds) {
    const [f, , , , y0, y1, col, , , layer, , room = 0, storey = 0] = it;
    if (layer === undefined) continue;
    const { steps, way, on } = round(frames[f], it), glass = layer !== null;
    for (const [a, z] of steps) quad([on(a, b.y + y0), on(z, b.y + y0), on(z, b.y + y1), on(a, b.y + y1)], [way(a), way(z)], glass ? 1 : 0.5, glass ? storey : 1, layer, room, glass ? b.tint : col, wornOf(b.portrait, f));
  }
}

const REACH = 2.7; // metres: what is higher than this, a pillar or a sign on a post, holds something up and stays
/** Whether a place before the measured house b is in the street, where a wall of its yard or a railing of its pavement has nothing to look for: they are measured from the house too, and stood in the middle of a lane where the pavement of the map is narrower than the real one. The foot of its walls is not. */
const lane = (b, asphalt) => (x, z) => asphalt(x, z) && !b.rings[0]?.some(([ax, az], k, R) => {
  const [bx, bz] = R[(k + 1) % R.length], u = bx - ax, v = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * u + (z - az) * v) / (u * u + v * v || 1)));
  return Math.hypot(ax + t * u - x, az + t * v - z) <= FOOT;
});
/** The stretches of a line from a to z that are not in the street. shut: whether it is, so far along. */
function stretches(a, z, shut) {
  const n = Math.max(1, Math.ceil((z - a) / 0.5)), at = (k) => a + ((z - a) * k) / n, out = [];
  const edge = (p, q) => { for (let k = 0; k < 5; k++) { const m = (p + q) / 2; shut(m) ? (q = m) : (p = m); } return p; }; // p is free, q is not
  let from = shut(a) ? null : a;
  for (let k = 1; k <= n; k++) {
    const no = shut(at(k));
    if (no && from !== null) out.push([from, edge(at(k - 1), at(k))]), (from = null);
    else if (!no && from === null) from = edge(at(k), at(k - 1));
  }
  if (from !== null) out.push([from, z]);
  return out.filter(([p, q]) => q - p > 0.3 || q - p === z - a);
}

/** All that stands out of the walls. L: the pictures of the props. For a rail 'net' is the one before a scaffold, that one sees through: every second dot of its picture is empty, which costs no more than a wall. 'glass' is milky, as that of the game's own balconies. asphalt: whether a place is in the street. A hedge that would stand there goes to the kerb, one of kerbs(), or is left out: see `ashore`; low walls, railings and tables end where it begins. others: whether a place is right before another house, whose doors and windows it would hide. */
export function build(P, L, b, asphalt = () => false, kerbs, others = () => false) {
  const { frames, boxes = [], cloths = [], rails = [], hedges = [], floors = [], sweeps = [], rounds = [] } = b.portrait, y = b.y, inLane = lane(b, asphalt), low = (y0, y1) => y0 < 2.2 && y1 <= REACH;
  /** What is left of something low between u0 and u1 of a front, o out. */
  const left = (f, u0, u1, o, y0, y1) => (low(y0, y1) ? stretches(u0, u1, (u) => { const [x, , z] = frames[f].at(u, o); return inLane(x, z); }) : [[u0, u1]]);
  for (const [f, a, e, y0, y1, o0, o1, col, layer = L.plain] of boxes) for (const [u0, u1] of left(f, a, e, Math.max(o0, o1), y0, y1)) {
    const { at, r, n } = frames[f];
    P.box(at((u0 + u1) / 2, (o0 + o1) / 2, y + y0), r, n, (u1 - u0) / 2, (o1 - o0) / 2, y1 - y0, L.plain, col, layer, layer === L.plain ? col : 0xffffff);
    if (y0 > 1.5) P.quad(at(u0, o0, y + y0), at(u1, o0, y + y0), at(u1, o1, y + y0), at(u0, o1, y + y0), DOWN, L.plain, col);
  }
  for (const it of rounds) {
    const [f, u, o, , y0, y1, col, , , layer] = it, { steps, way, on } = round(frames[f], it), lid = (h, N) => { const c = frames[f].at(u, o, h); for (let k = 0; k < steps.length; k += 2) { const [a, m] = steps[k], z = (steps[k + 1] || steps[k])[1], q = [on(a, h), on(m, h), on(z, h)]; N === UP ? P.quad(c, ...q, N, L.plain, col) : P.quad(c, q[2], q[1], q[0], N, L.plain, col); } };
    if (low(y0, y1)) { const [x, , z] = frames[f].at(u, o); if (inLane(x, z)) continue; }
    if (layer === undefined) for (const [a, z] of steps) P.quad(on(a, y + y0), on(z, y + y0), on(z, y + y1), on(a, y + y1), way((a + z) / 2), L.plain, col).bend(way(a), way(z));
    if (y1 < 9) lid(y + y1, UP);
    if (y0 > 1.5) lid(y + y0, DOWN);
  }
  for (const [f, u0, u1, top, out, drop, col, o = 0.02] of cloths) {
    if (o > FOOT && top <= 3.3) { const [x, , z] = frames[f].at((u0 + u1) / 2, o); if (inLane(x, z)) continue; } // a parasol, whose foot is not there
    const { at, n, N3 } = frames[f], s = Math.hypot(out, drop), t = y + top, wide = (u1 - u0) / 2.4;
    P.quad(at(u0, o + out, t - drop), at(u1, o + out, t - drop), at(u1, o, t), at(u0, o, t), [(n[0] * drop) / s, out / s, (n[1] * drop) / s], L.canvas, col, wide, 1);
    P.quad(at(u0, o + out, t - drop - 0.22), at(u1, o + out, t - drop - 0.22), at(u1, o + out, t - drop), at(u0, o + out, t - drop), N3, L.canvas, col, wide, 0.2);
  }
  for (const [f, u0, u1, y0, high, o, layer, col] of rails) {
    const { at, N3 } = frames[f];
    for (const [a, e] of left(f, u0, u1 ?? frames[f].len, o, y0, y0 + high)) P.quad(at(a, o, y + y0), at(e, o, y + y0), at(e, o, y + y0 + high), at(a, o, y + y0 + high), N3, L[layer], col, (e - a) / 2, layer === 'net' ? Math.max(1, Math.round(high / 2)) : 1);
  }
  for (const [f, u0, u1, o, high] of hedges) for (let u = u0, k = 0; u < u1; u += 0.55, k++) {
    const [x, , z] = frames[f].at(u, o), spot = o > FOOT && asphalt(x, z) ? ashore(kerbs(), x, z, HEDGE, frames[f]) : [x, z];
    if (!spot || (spot[0] !== x && others(...spot))) continue;
    const at = (...q) => { const p = frames[f].at(...q); return [p[0] + spot[0] - x, p[1], p[2] + spot[1] - z]; };
    for (const [a, c] of [[0.62, 0.3], [0.62, -0.3], [0.05, 0.6]]) P.quad(at(u - a, o - c, y - 0.25), at(u + a, o + c, y - 0.25), at(u + a, o + c, y + high + 0.1 * (k % 3)), at(u - a, o - c, y + high + 0.1 * (k % 3)), UP, L.plant, [0x8fa57c, 0x7d936c, 0x9ab088][k % 3]);
  }
  for (const [f, pts, h, up, col] of floors) {
    const q = pts.map(([u, o]) => frames[f].at(u, o, y + h));
    P.quad(...(up ? q : [q[0], q[3], q[2], q[1]]), up ? UP : DOWN, L.plain, col);
  }
  for (const { path, profile, col } of sweeps) {
    const pts = path.map(([f, u]) => { const [x, , z] = frames[f].at(u ?? frames[f].len); return [x, z]; }), ns = pts.slice(1).map((q, k) => { const p = pts[k], l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [-(q[1] - p[1]) / l, (q[0] - p[0]) / l]; });
    const out = pts.map((_, k) => { const a = ns[Math.max(0, k - 1)], c = ns[Math.min(ns.length - 1, k)], d = 1 + a[0] * c[0] + a[1] * c[1]; return [(a[0] + c[0]) / d, (a[1] + c[1]) / d]; });
    const at = (k, t, [o, h]) => { const [p, q] = [k, k + 1].map((e) => [pts[e][0] + out[e][0] * o, pts[e][1] + out[e][1] * o]); return [p[0] + (q[0] - p[0]) * t, y + h, p[1] + (q[1] - p[1]) * t]; };
    const far = Math.max(...profile.map(([o]) => o)), stands = low(Math.min(...profile.map(([, h]) => h)), Math.max(...profile.map(([, h]) => h)));
    for (let k = 0; k < ns.length; k++) {
      const long = Math.hypot(pts[k + 1][0] - pts[k][0], pts[k + 1][1] - pts[k][1]) || 1;
      for (const [u, v] of stands ? stretches(0, long, (u) => { const [x, , z] = at(k, u / long, [far, 0]); return inLane(x, z); }) : [[0, long]]) {
        const [t0, t1] = [u / long, v / long];
        for (let j = 1; j < profile.length; j++) {
          const [a, c] = [profile[j - 1], profile[j]], l = Math.hypot(c[0] - a[0], c[1] - a[1]), no = (c[1] - a[1]) / l, ny = -(c[0] - a[0]) / l;
          P.quad(at(k, t0, a), at(k, t1, a), at(k, t1, c), at(k, t0, c), [ns[k][0] * no, ny, ns[k][1] * no], L.plain, col);
        }
        // the ends: of the line, and where the street cuts it off
        for (const [e, s] of [[t0, -1], [t1, 1]]) {
          if (s < 0 ? k && !u : k < ns.length - 1 && v === long) continue;
          const N = [ns[k][1] * s, 0, -ns[k][0] * s];
          for (let j = 1; j + 1 < profile.length; j++) { const t = [at(k, e, profile[0]), at(k, e, profile[j]), at(k, e, profile[j + 1])]; s > 0 ? P.quad(t[0], t[1], t[2], t[2], N, L.plain, col) : P.quad(t[0], t[2], t[1], t[1], N, L.plain, col); }
        }
      }
    }
  }
}
/** Of a board without light of its own. All other signs shine a little, so that one can read them between two lamps: a pane or a dark board that did so stood out of its wall at night. See `sign` in materials.js. */
export const UNLIT = -0.01;
/** All signs of a piece of the map share one canvas, side by side: a stroke over the edge would be on somebody else's board, and a dashed line or a turned pen would go on into the next picture. */
function within(g, w, h, draw) {
  g.save(), g.beginPath(), g.rect(0, 0, w, h), g.clip(), g.beginPath();
  draw(g, w, h), g.restore();
}
/** Where the awning under a board is: how far out at the lower edge of the board, and how much less at the upper one. */
function on({ cloths = [] }, f, u0, u1, y0, y1) {
  const [, , , top, out, drop, , o = 0.02] = cloths.find(([g, a, z, top, , drop]) => g === f && a < (u0 + u1) / 2 && z > (u0 + u1) / 2 && y1 <= top + 0.01 && y0 >= top - drop - 0.01), s = Math.hypot(out, drop);
  return [o + (out * (top - y0)) / drop + (0.02 * s) / drop, (out * (y1 - y0)) / drop];
}
/** What is written on it. want and flat: see signsMesh. A board leans when its upper edge is `lean` metres nearer to the wall than the lower one, which is o out; 'cloth': it lies on the awning that is there. */
export function write(b, want, flat, asphalt = () => false) {
  const { frames, boards = [], pictures, name } = b.portrait, inLane = lane(b, asphalt);
  for (const [f, u0, u1, y0, y1, o, pic, lit = 0, lean = 0] of boards) {
    const [o1, back] = lean === 'cloth' ? on(b.portrait, f, u0, u1, y0, y1) : [o, lean], { at, r } = frames[f], [x, , z] = at((u0 + u1) / 2, o1 - back / 2), [w, h, draw] = pictures[pic];
    if (y0 < 2.2 && y1 <= REACH && [u0, (u0 + u1) / 2, u1].some((u) => { const [x, , z] = at(u, o); return inLane(x, z); })) continue; // what it hung on is not there either: see `build`
    flat(want(`${name} ${pic}`, w, h, (g) => within(g, w, h, draw)), x, b.y + (y0 + y1) / 2, z, r, (u1 - u0) / 2, (y1 - y0) / 2, lit || UNLIT, undefined, back);
  }
}
const SAME = 6, LOW = 5; // metres: signs nearer to each other are those of one shop, and a board that begins higher up belongs to a firm upstairs
/** What is written in a picture: it is drawn once on nothing. */
export function words([w, h, draw]) {
  const said = [], area = () => ({ width: 1, height: 1, data: new Uint8ClampedArray(4), addColorStop() {} });
  const pen = new Proxy({}, { get: (t, k) => (k === 'fillText' || k === 'strokeText' ? (s) => void said.push(String(s)) : k === 'measureText' ? (s) => ({ width: s.length * 8 }) : k in t ? t[k] : /^(create|get)/.test(String(k)) ? area : () => {}) });
  draw(pen, w, h);
  return said;
}
export const bare = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().trim();
/** Who sells what a driver can have at the cab: a shop for each word on its boards that promises some, as `fronts` in chunk.worker.js has the others. A shop with three signs is one. */
export function sellers(b) {
  const { frames, boards = [], pictures } = b.portrait, out = [], read = (b.portrait.words ??= {});
  for (const [f, u0, u1, y0, , , pic] of boards) if (y0 < LOW && u1 - u0 > 1) for (const [sort, room] of [[KAFE, ROOM.cafe], [PITA, ROOM.grill], [PIE, ROOM.bakery]]) {
    const name = (read[pic] ??= words(pictures[pic])).find((s) => sort.test(bare(s))), { at, n } = frames[f];
    if (!name || out.some((s) => s.room === room && s.f === f && s.u0 < u1 + SAME && s.u1 > u0 - SAME)) continue;
    out.push({ f, name, room, u0, u1, n, at: (u, o) => { const [x, , z] = at(u, o); return [x, z]; }, dice: (k) => rnd(b.seed, Math.round(u0 * 10), 60 + k) });
  }
  return out;
}
/** The boards on it that promise petrol, as `rivals` in brands.js has those of the shops. Two pictures of one station are one. */
export function pumps(b) {
  const { frames, boards = [], pictures } = b.portrait, out = [], read = (b.portrait.words ??= {});
  for (const [f, u0, u1, , , , pic] of boards) {
    if (out.some((s) => s.f === f) || !(read[pic] ??= words(pictures[pic])).some((s) => promises(s))) continue;
    const { at, n } = frames[f], [x, , z] = at((u0 + u1) / 2, 0);
    out.push({ f, place: [x, z, ...n] });
  }
  return out.map((s) => s.place);
}
/** Fronts made of `boxes` beyond the outline that the map has, `stops: [[front, from, to, how far out]]`: a cab would drive through them. */
export const stops = (b) => (b.portrait.stops || []).map(([f, u0, u1, o = 0]) => [u0, u1].map((u) => { const [x, , z] = b.portrait.frames[f].at(u, o); return [x, z]; }));
/** Light that falls out of its shops. */
export const glows = (b) => (b.portrait.glows || []).map(([f, u, o, reach, ...colour]) => { const [x, , z] = b.portrait.frames[f].at(u, o); return [x, b.y, z, reach, ...colour]; });
