// Cats on the pavement get out of a cab's way, and never hold one up: from the wheel they cannot be seen.
const NEAR = 1.5, BESIDE = 1.85, LEAP = 0.5, PAWS = 0.3; // metres beside the middle of the cab: where a cat gets up, and where it is safe; seconds it is in the air for; how high above the ground still counts as on it
export const SHADE = [0.5, 0.42];
const NECK = { sit: [0.078, 0.345], lie: [0.165, 0.17] };
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

/** Where its head goes, however it holds itself. */
export function pose(c, T) {
  const [u, v] = NECK[c.leap || c.lie ? 'lie' : 'sit'], cs = Math.cos(c.p), sn = Math.sin(c.p), out = (u * cs - v * sn) * c.s;
  Object.assign(c.body, { x: c.x, y: c.y, z: c.z, h: c.h, p: c.p });
  Object.assign(c.head, { x: c.x + Math.cos(c.h) * out, y: c.y + (u * sn + v * cs) * c.s, z: c.z + Math.sin(c.h) * out, h: c.h + c.turn, p: c.p });
  T.set(c.body), T.set(c.head);
}
const show = (c, on, T) => { for (const t of [c.body, c.head]) T.show(t, on); };
const wear = (c, lie, T) => T.mesh.setGeometryIdAt(c.body.id, T.ids[c.body.name.replace(/Sit|Lie/, lie ? 'Lie' : 'Sit')]);
const sit = (c, T) => { wear(c, c.lie, T), (c.body.blob = SHADE); };

/** Is the cab about to be where it sits? Then how far to which side of the cab's way it is, and in how many seconds the bumper is there. */
export function threat(c, { x, z, h, v }) {
  const way = v < 0 ? -1 : 1, cs = Math.cos(h) * way, sn = Math.sin(h) * way, dx = c.x - x, dz = c.z - z, u = dx * cs + dz * sn, w = dz * cs - dx * sn, fast = Math.abs(v);
  if (Math.abs(w) > NEAR || u < -2.7 || u > 3 + fast * 0.9) return null;
  const side = w < 0 ? -1 : 1;
  return { w: Math.abs(w), n: [-sn * side, cs * side], f: [cs, sn], secs: Math.max(0, u - 2.5) / Math.max(fast, 0.5) };
}

/** It leaps to a free place beside the cab's way. Where there is none, it goes up the wall and over it, and is not seen again until the cab is gone. */
export function flee(c, car, P) {
  const t = threat(c, car);
  if (!t) return;
  const wall = (x, z, reach) => { let d = Infinity; P.stage.walls(c.x - x * 0.31, c.z - z * 0.31, x, z, reach + 0.31, (k) => ((d = Math.min(d, k - 0.31)), false)); return d; };
  const free = ([x, z], l) => P.clear(c.x + x * l, c.z + z * l, 0.12, 0.25) && P.nav.offRoad(c.x + x * l, c.z + z * l) && wall(x, z, l) === Infinity && !P.parked(c.x + x * l, c.z + z * l);
  const { n, f, w } = t, back = [-n[0], -n[1]], a = Math.SQRT1_2, slant = [(n[0] + f[0]) * a, (n[1] + f[1]) * a], l = Math.max(0.75, BESIDE - w);
  const to = [[n, l], [slant, l / a], ...(t.secs > 0.6 ? [[back, BESIDE + w]] : [])].find((q) => free(...q));
  const over = to ? null : [n, slant, back].map((d) => [d, wall(...d, 1.8)]).sort((p, q) => p[1] - q[1])[0], [[x, z], far] = to || (over[1] < Infinity ? [over[0], over[1] + 0.45] : [n, l]);
  c.home ??= [c.x, c.y, c.z, c.h];
  c.leap = { t: 0, secs: Math.min(LEAP, Math.max(0.28, t.secs * 0.7)), x: c.x, y: c.y, z: c.z, dx: x * far, dz: z * far, dy: to ? P.y(c.x + x * far, c.z + z * far) - c.y : 1.5, h: Math.atan2(z, x), high: to ? 0.2 + far * 0.12 : 0.15, gone: !to };
  (c.turn = 0), (c.body.blob = null); // no shadow under it in the air
  wear(c, true, P.st.things);
}
/** One picture of its leap. */
export function leap(c, dt, T) {
  const { leap: q } = c, k = (q.t = Math.min(1, q.t + dt / q.secs));
  Object.assign(c, { x: q.x + q.dx * k, z: q.z + q.dz * k, y: q.y + q.dy * k + 4 * q.high * k * (1 - k), h: c.h + wrap(q.h - c.h) * Math.min(1, dt * 22), p: q.gone ? 0.9 : 0.6 * (1 - 2 * k) });
  if (k === 1) {
    (c.leap = null), (c.p = 0), (c.gone = q.gone);
    if (c.gone) show(c, false, T);
    else sit(c, T);
  }
  pose(c, T);
}
/** Back to where it was, when nobody is there to see it. */
export function home(c, T) {
  [c.x, c.y, c.z, c.h] = c.home;
  Object.assign(c, { home: null, leap: null, gone: false, p: 0, turn: 0 });
  sit(c, T), show(c, true, T), pose(c, T);
}
/** Does it sit on the ground, or on a car or a table where no cab comes? */
export const low = (y, ground) => y - ground < PAWS;
