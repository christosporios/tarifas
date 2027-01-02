// The car around the driver: glass, pillars, doors and roof, and what the windows show of its outside.
import * as THREE from 'three';
import { EYE, WING } from './cabin.js';
import { glassMaterial } from './glass.js';
import { curve, lerp, oval, panel, plain, puff, rbox, skin, sm, sweep, tube, V } from './kit.js';
import { SIZE, ON as NOTICE } from '../actors/notice.js';
import { buildWipers } from './wipers.js';

const wb = (z) => [1.03 - z * z * 0.19, 0.905, z]; // base of the windscreen
export const wt = (z) => [0.27 - z * z * 0.13, 1.418 - z * z * 0.03, z]; // top
const BELT = 0.955, BELTZ = 0.775, TOPZ = 0.6, ROOF = 1.405;
const WN = 33, WR = 14;
const mid = (t) => Math.sin(Math.min(Math.max(t, 0), 1) * Math.PI);
const mix = (a, b, t) => a.map((v, k) => lerp(v, b[k], t));

/** A place on the windscreen: u across from -1 to 1, t from its base to its top (and a little beyond either). */
const onScreen = (u, t) => {
  const p = mix(wb(u * 0.72), wt(u * 0.575), t), bow = mid(t) * 0.035;
  return [p[0] + bow, p[1] + bow * 0.5, p[2]];
};
/** A place on the side glass line: x runs from front to back with u, v from belt to roof. */
const onSide = (s, x0, x1, t0, t1, u, v) => [lerp(lerp(x0, x1, u), lerp(t0, t1, u), v), lerp(BELT - 0.03, ROOF, v), s * (lerp(BELTZ + 0.006, TOPZ, v) + mid(v) * 0.018)];

/** The trim on a pillar of the windscreen. t: from its foot to its top, as in onScreen. W: its edge at the windscreen, e: which way the side glass is from there, and w how far, n: out of it, into the cab, thick: how far it stands out. */
export function post(s, t) {
  const W = V(...onScreen(s, t)), e = V(...onSide(s, 0.88, 0, 0.185, 0, 0, t)).sub(W), w = e.length(), n = V(-0.62, -0.25, -s * 0.74);
  e.divideScalar(w);
  n.addScaledVector(e, -n.dot(e)).normalize();
  return { W, e, w, n, thick: lerp(0.03, 0.024, t) };
}

// ---------------------------------------------------------------- painted outside
const shut = (x) => lerp(0.708, 0.655, sm(1, 2.15, x)); // half the width of the bonnet
const fold = (x) => lerp(0.47, 0.33, sm(1, 2.2, x)); // where its pressed crease runs
const lipX = (z) => 1.108 - z * z * 0.19; // rear edge, following the glass
const crown = (z) => 0.034 * (Math.abs(z) / 0.7) ** 2.3;
/** Height of the painted top at a place on the bonnet or a wing. */
export const deck = (x, z) => {
  const a = Math.abs(z), t = x - 1.1, c = fold(x), out = Math.max(0, a - 0.79);
  const top = 0.938 - 0.018 * t - 0.025 * t * t - crown(Math.min(a, 0.76)), flat = sm(1.3, 2, x); // the pressing fades out towards the nose
  // raised middle; the wings swell a little, then roll over; at the back they climb to the waist of the doors
  return top + lerp(0.0095, 0.006, flat) * (1 - sm(c - lerp(0.012, 0.06, flat), c + lerp(0.05, 0.13, flat), a)) + lerp(0.007, 0.003, flat) * sm(0.71, 0.78, a) + 0.043 * sm(1.12, 0.88, x) * sm(0.7, 0.8, a) - out * out * 5.5 - Math.max(0, a - 0.868) ** 2 * 60;
};

function bonnet() {
  const rows = [];
  const across = (x, f) => {
    const S = shut(x), C = fold(x);
    const zs = [0, 0.22, 0.44, 0.63, 0.8, 0.92].map((k) => k * (C - 0.03)).concat([-0.026, -0.014, -0.004, 0.005, 0.014, 0.024, 0.036, 0.05, 0.066].map((d) => C + d), [0.25, 0.5, 0.75].map((k) => lerp(C + 0.066, S - 0.012, k)), [S - 0.012, S - 0.006, S - 0.002, S, S]);
    const drop = zs.map((_, i) => [0.0008, 0.0035, 0.0085, 0.024][i - zs.length + 4] || 0);
    return [...zs.map((z, i) => f(-z, drop[i])).reverse(), ...zs.slice(1).map((z, i) => f(z, drop[i + 1]))];
  };
  // folded edge at the back, long flat top, rounded nose
  const E = [[0.001, 0.0135], [0, 0.006], [0.002, 0.0018], [0.007, 0]], NOSE = [[0.03, 0.0025], [0.058, 0.011], [0.08, 0.026], [0.094, 0.05], [0.1, 0.09]];
  const nose = (z) => 2.12 - z * z * 0.42;
  for (const [dx, dy] of E) rows.push(across(1.1, (z, d) => [lipX(z) + dx, deck(lipX(z) + dx, z) - dy - d, z]));
  for (let i = 1; i <= 15; i++) rows.push(across(lerp(1.12, 2.1, i / 15), (z, d) => {
    const x = lerp(lipX(z) + 0.008, nose(z), i / 15);
    return [x, deck(x, z) - d, z];
  }));
  for (const [dx, dy] of NOSE) rows.push(across(2.12, (z, d) => [nose(z) + dx, deck(nose(z), z) - dy - d, z]));
  return skin(rows);
}
function wing(s) {
  const rows = [], cols = [0, 0, 0.003, 0.009, 0.022, 0.05, 0.08, 0.105, 0.125, 0.14, 0.152, 0.16, 0.166, 0.17, 0.172], drop = [0.024, 0.006, 0.0015];
  for (let i = 0; i <= 24; i++) {
    const t = i / 24, x = lerp(0.872, 2.012, t), S = lerp(0.795, shut(x) + 0.0045, sm(0.93, 1.0, x)), W = 0.9 - 0.11 * sm(1.5, 2.25, x) ** 1.6;
    const front = Math.max(0, t - 0.9) / 0.1;
    rows.push([...cols.map((c, k) => {
      const a = lerp(S, W, c / 0.172);
      return [x - Math.max(0, a * a - 0.45) * 0.55 * sm(1.4, 2.0, x), deck(x, S + (a - S) * ((0.9 - S) / (W - S))) - (drop[k] || 0) - front ** 2.5 * 0.09, s * a];
    }), [x, 0.8, s * (W + 0.002)], [x, 0.62, s * (W + 0.002)]]);
  }
  return skin(rows);
}

/** Metres by which a bonnet has come up at a place, after the front has run into something: a fold across it, nearer on the right, and the lip behind the grille. */
export const buckled = (x, z) => {
  const at = 1.78 + 0.16 * z, side = Math.exp(-(((z - 0.22) / 0.42) ** 2)), d = (x - at) / (x < at ? 0.2 : 0.09);
  return side * (0.05 * Math.exp(-d * d) + 0.014 * sm(1.9, 2.15, x)) * (1 + 0.22 * Math.sin(z * 23 + x * 9));
};
/** Bends what is there of the bonnet and the wings, or puts it back. */
export function buckle(g, on) {
  const { position: p, normal: n } = g.attributes, was = (g.userData.flat ??= { p: p.array.slice(), n: n.array.slice() }), E = 0.004;
  p.array.set(was.p), n.array.set(was.n);
  if (on) for (let i = 0; i < p.count; i++) {
    const [x, y, z] = was.p.subarray(i * 3, i * 3 + 3), [a, b, c] = was.n.subarray(i * 3, i * 3 + 3);
    if (x < 1.12 || y < 0.6 || Math.abs(z) > 0.9) continue; // the mirrors and the doors
    const h = buckled(x, z), u = a - b * ((buckled(x + E, z) - h) / E), w = c - b * ((buckled(x, z + E) - h) / E), l = Math.hypot(u, b, w) || 1;
    p.setY(i, y + h), n.setXYZ(i, u / l, b / l, w / l);
  }
  p.needsUpdate = n.needsUpdate = true;
}

export function* buildBody(cab, { add, facing }) {
  const S = cab.scene, M = cab.mat;
  /** Outside parts: they catch the cabin's shadow but never throw one into it. */
  const out = (geo, mat, ...at) => {
    const m = add(geo, mat, ...at);
    m.castShadow = false;
    return m;
  };

  yield;
  // ---------------------------------------------------------------- glass
  cab.softMats = [M.glassSeal];
  cab.window = { value: 0 }; // how far the driver's window is open, from 0 to 1
  const SHUT = { value: 0 };
  const pane = (geo, screen, down = SHUT) => {
    const m = add(geo, glassMaterial(screen ? cab.glass : { ...cab.glass, down }, screen));
    m.castShadow = m.receiveShadow = false;
    m.renderOrder = -10; // drawn first: bonnet and cabin go on top
    m.userData.loose = true;
    cab.hideRear.push(m);
    return m;
  };
  const grid = Array.from({ length: WR + 1 }, (_, r) => Array.from({ length: WN }, (_, c) => onScreen((c / (WN - 1)) * 2 - 1, r / WR)));
  pane(skin(grid), true);
  /** x, y: metres on the glass as its shader counts them. Below the glass the slope just goes on. */
  cab.screenAt = (x, y, o = V()) => {
    const c = THREE.MathUtils.clamp(x / 1.36, 0, 1) * (WN - 1), r = Math.min(y / 0.8, 1) * WR;
    const c0 = Math.min(Math.floor(c), WN - 2), r0 = THREE.MathUtils.clamp(Math.floor(r), 0, WR - 1), fc = c - c0, fr = r - r0, g = (k) => lerp(lerp(grid[r0][c0][k], grid[r0][c0 + 1][k], fc), lerp(grid[r0 + 1][c0][k], grid[r0 + 1][c0 + 1][k], fc), fr);
    return o.set(g(0), g(1), g(2));
  };
  const Z = (a, n) => Array.from({ length: n }, (_, i) => lerp(-a, a, i / (n - 1)));

  yield;
  // ---------------------------------------------------------------- bonnet, wings, scuttle
  out(bonnet(), M.paint);
  for (const s of [-1, 1]) {
    out(wing(s), M.paint);
    // the shoulder of the doors, just showing beyond the glass
    out(skin([1, 0.5, 0].map((t) => lerp(-1.42, 0.868, t)).map((x) => [[0.785, 0.93], [0.787, 0.941], [0.794, 0.9455], [0.812, 0.946], [0.83, 0.9435], [0.848, 0.937], [0.864, 0.926], [0.878, 0.909], [0.889, 0.885], [0.896, 0.85], [0.9, 0.8], [0.902, 0.62]].map(([z, y]) => [x, y, s * z]))), M.paint);
  }
  // dark hold under the bonnet, so the shut lines are black and not windows onto the road
  out(skin([0.86, 1.02, 1.2, 1.6, 1.95, 2.04].map((x) => [-0.89, -0.8, -0.66, -0.4, 0, 0.4, 0.66, 0.8, 0.89].map((z) => [x - z * z * 0.52 * sm(1.4, 2, x), deck(Math.max(x, 1.02), Math.min(0.78, Math.abs(z))) - (x < 1.1 ? 0.075 : x > 2 ? 0.012 : 0.03), z * (x > 1.9 ? 0.94 : 1)]))), M.void);
  // plastic scuttle: from under the glass forward beneath the bonnet, up against its seal
  const scuttle = (z, d, up = 0) => {
    const x = wb(z)[0] + d, low = 0.9135 - crown(Math.min(Math.abs(z), 0.76)) * 0.95;
    return [x, lerp(0.9035, low, sm(0.004, 0.05, d)) + up, z];
  };
  const zs = Z(0.8, 45);
  out(skin([[-0.02, -0.025], [-0.008, -0.008], [0, 0], [0.01, 0.0012], [0.018, 0], [0.03, 0], [0.05, 0], [0.068, 0], [0.09, 0], [0.12, 0.001]].map(([d, up]) => zs.map((z) => scuttle(z, d, up))).concat([zs.map((z) => [lipX(z) + 0.055, deck(lipX(z) + 0.055, Math.min(Math.abs(z), 0.7)) - 0.003, z])])), M.cowl);
  for (const [a, b] of [[-0.66, -0.52], [-0.45, 0.02], [0.1, 0.64]]) {
    const n = Math.round((b - a) / 0.016), g = skin([0.02, 0.034, 0.05, 0.066].map((d) => Array.from({ length: 12 }, (_, i) => scuttle(lerp(a, b, i / 11), d, 0.0012))));
    out(g, M.grille);
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * n);
  }
  // rubber where the glass sits on it, and a curtain down behind the dashboard
  out(tube(Z(0.735, 15).map((z) => [wb(z)[0] + 0.004, 0.9045, z]), 0.0042, 60, false, 7), M.rubber);
  out(skin([[-0.004, 0.905], [0.012, 0.88], [0.02, 0.78]].map(([d, y]) => Z(0.8, 13).map((z) => [wb(z)[0] + d, y, z]))), M.void);
  for (const s of [-1, 1]) out(skin([0.3, 0.7, 0.97].map((x) => [[0.93, 0.783], [0.8, 0.8], [0.3, 0.8]].map(([y, z]) => [x, y, s * z]))), M.void);
  cab.wipers = buildWipers(S, M.wiper, cab.screenAt);
  for (const at of cab.wipers.spindles) {
    const p = cab.screenAt(at[0], at[1]).addScaledVector(V(0.56, 0.83, 0), 0.034), g = facing(p.x, p.y, p.z, 1.05);
    out(new THREE.CylinderGeometry(0.0125, 0.017, 0.03, 20).rotateX(Math.PI / 2), M.wiper, 0, 0, -0.012, g);
    out(puff(0.0115, 0.0115, 0.006, 0.8, 1, 16, 8), M.wiper, 0, 0, 0.006, g);
  }

  for (const s of [-1, 1]) {
    const front = pane(skin(Array.from({ length: 9 }, (_, r) => Array.from({ length: 9 }, (_, c) => onSide(s, 0.88, -0.42, 0.185, -0.4, c / 8, r / 8)))), false, s < 0 ? cab.window : SHUT);
    if (s < 0) cab.pane = front; // the driver's
    pane(skin(Array.from({ length: 9 }, (_, r) => Array.from({ length: 9 }, (_, c) => onSide(s, -0.5, -1.32, -0.48, -1.05, c / 8, r / 8)))), false);
    if (s > 0 && NOTICE) {
      // the back of the notice, which is to be read from outside: plain film (actors/notice.js)
      const at = (c, r) => onSide(s, -0.5, -1.32, -0.48, -1.05, 0.16 + (c / 4) * (SIZE[0] / 0.78), 0.19 + (r / 4) * (SIZE[1] / 0.51));
      out(skin(Array.from({ length: 5 }, (_, r) => Array.from({ length: 5 }, (_, c) => { const p = at(c, r); return [p[0], p[1], p[2] + 0.002]; }))), plain({ color: 0xb9bec8, roughness: 0.6, side: THREE.DoubleSide }));
    }

    yield;
    // ---------------------------------------------------------------- windscreen pillar
    // trim with a flat face and rolled edges, an inch proud of the glass on either side
    const lip = [], weather = [];
    add(skin(Array.from({ length: 30 }, (_, i) => {
      const { W, e, w, n, thick: th } = post(s, lerp(-0.09, 1.03, i / 29)), at = (k, d) => W.clone().addScaledVector(e, k).addScaledVector(n, d).toArray();
      lip.push(at(-0.019, 0.0025));
      weather.push(at(w + 0.0155, 0.004));
      return [...curve([at(-0.0165, 0), at(-0.0165, th * 0.26), at(-0.0155, th * 0.36), at(-0.013, th * 0.44)], 7), ...curve([at(0.004, th * 0.93), at(0.0062, th * 0.985), at(0.0092, th * 1.01), at(w * 0.55, th * 1.05), at(w - 0.004, th * 0.98), at(w + 0.005, th * 0.8), at(w + 0.0105, th * 0.5), at(w + 0.0115, 0)], 24)];
    })), M.pillar);
    add(tube(lip.filter((_, i) => i % 3 === 0 || i === 29), 0.0034, 40, false, 7), M.glassSeal);
    add(tube(weather.filter((_, i) => i % 3 === 0 || i === 29), 0.0062, 40, false, 9), M.glassSeal);

    // rail above the doors
    add(sweep(curve([[0.2, 1.408, s * 0.578], [-0.1, 1.418, s * 0.585], [-0.5, 1.417, s * 0.583], [-1.08, 1.395, s * 0.55]], 30), () => oval(0.023, 0.017, 16, 0.75)), M.pillar);
    add(tube([[0.2, 1.397, s * 0.598], [-0.4, 1.402, s * 0.603], [-1.06, 1.38, s * 0.58]], 0.006, 40), M.rubber);
    // grab handles, on hinged feet
    for (const x of s > 0 ? [-0.12, -0.8] : [-0.8]) {
      add(sweep(curve([[x + 0.105, 1.4, s * 0.566], [x + 0.098, 1.38, s * 0.553], [x + 0.06, 1.3705, s * 0.545], [x, 1.369, s * 0.543], [x - 0.06, 1.3705, s * 0.545], [x - 0.098, 1.38, s * 0.553], [x - 0.105, 1.4, s * 0.566]], 28), () => oval(0.0105, 0.0065, 12, 0.7)), M.pillar);
      for (const k of [-1, 1]) add(rbox(0.034, 0.012, 0.026, 0.005), M.pillar, x + k * 0.104, 1.4015, s * 0.566);
    }

    door(s, add, M);

    yield;
    // ---------------------------------------------------------------- middle and rear pillars, belt
    add(sweep(curve([[-0.46, 0.9, s * 0.768], [-0.455, 1.15, s * 0.703], [-0.44, 1.41, s * 0.585]], 18), (t) => oval(lerp(0.06, 0.054, t), 0.019, 26, 0.45), [0, 0, 1]), M.pillar);
    for (const [u, x0, x1, t0, t1] of [[1, 0.88, -0.42, 0.185, -0.4], [0, -0.5, -1.32, -0.48, -1.05]])
      add(tube([0.06, 0.35, 0.65, 1].map((v) => onSide(s, x0, x1, t0, t1, u, v)).map(([x, y, z]) => [x + (u ? 0.012 : -0.012), y, z - s * 0.007]), 0.006, 20, false, 7), M.rubber);
    // belt: slot high on the pillar, loop, then the strap
    const strap = (pts, n) => add(sweep(curve(pts, n), () => oval(0.0235, 0.0011, 10, 0.4), [0, 0, 1]), M.belt);
    if (s > 0) strap([[-0.43, 1.128, 0.668], [-0.425, 1.0, 0.69], [-0.42, 0.9, 0.692], [-0.42, 0.6, 0.694], [-0.43, 0.34, 0.7]], 18);
    add(rbox(0.05, 0.11, 0.012, 0.006), M.plastic, -0.445, 1.15, s * 0.681).rotation.x = s * 0.23;
    add(rbox(0.066, 0.034, 0.018, 0.008), M.plastic, -0.437, 1.135, s * 0.669).rotation.x = s * 0.23;
    add(rbox(0.05, 0.006, 0.0195, 0.002), M.void, -0.437, 1.131, s * 0.669).rotation.x = s * 0.23;
    if (s > 0) add(rbox(0.036, 0.055, 0.007, 0.003), M.satin, -0.419, 0.86, 0.688);
    add(skin(curve([[-1.3, 0.94, 0.775], [-1.38, 0.95, 0.74], [-1.52, 0.97, 0.69], [-1.68, 0.97, 0.62]], 10).map(([x, y, z], i) => {
      const k = i / 9, B = [lerp(-1.04, -1.12, k), lerp(1.405, 1.385, k), lerp(0.6, 0.5, k)];
      return Array.from({ length: 10 }, (_, j) => [lerp(x, B[0], j / 9), lerp(y, B[1], j / 9), s * (lerp(z, B[2], j / 9) - Math.sin((j / 9) * Math.PI) * -0.012)]);
    })), M.pillar);

    // side trim from the back door round behind the bench, or the street shows between them
    add(skin([0.965, 0.945, 0.9, 0.6, 0.27].map((y, r) => curve([[-1.33, 0.722], [-1.4, 0.72], [-1.52, 0.69], [-1.76, 0.6]].map(([x, z]) => [x, y, s * (z + [0.03, 0.008, 0, 0.004, 0.02][r])]), 10))), M.lower);

    yield;
    // ---------------------------------------------------------------- outside mirror
    const mg = new THREE.Group(), head = new THREE.Group();
    mg.position.set(0.69, 1.005, s * 0.945);
    S.add(mg);
    cab.hideRear.push(mg);
    mg.add(head);
    // turned in towards the driver, half of the way: what they see in its middle lies WING outwards from straight behind
    head.rotation.y = (-s * (Math.atan2(Math.abs(mg.position.z - EYE.z), mg.position.x - EYE.x) - WING)) / 2;
    const shell = puff(0.062, 0.072, 0.112, 0.62, 0.62);
    shell.translate(0.036, 0, 0);
    out(shell, M.paint, 0, 0, 0, head);
    out(sweep(curve([[0.05, -0.05, -s * 0.03], [0.055, -0.056, -s * 0.09], [0.05, -0.052, -s * 0.17]], 10), (t) => oval(lerp(0.036, 0.042, t), 0.016, 18, 0.7)), M.plastic, 0, 0, 0, mg);
    const gm = new THREE.Group();
    gm.position.set(-0.034, 0.002, 0);
    gm.rotation.y = -Math.PI / 2;
    head.add(gm);
    out(rbox(0.2, 0.124, 0.02, 0.009, 4), M.rubber, 0, 0, -0.012, gm);
    out(panel(0.186, 0.11, 0.026), cab.mirrorMaterial(s), 0, 0, 0.0012, gm);
    out(rbox(0.012, 0.012, 0.07, 0.005), plain({ color: 0xe06a10, roughness: 0.2, clearcoat: 1 }), 0.092, 0.01, s * 0.05, head);
  }
  roof(cab, add, M);

  yield;
  // ---------------------------------------------------------------- shell that keeps daylight out
  add(rbox(2.9, 0.03, 1.56), M.carpet, -0.35, 0.2, 0);
  for (const z of [-0.41, 0.41]) add(rbox(0.52, 0.012, 0.42, 0.006), M.rubber, 0.4, 0.222, z);
  for (const s of [-1, 1]) add(rbox(2.9, 0.22, 0.03), M.void, -0.35, 0.29, s * 0.77);
  add(rbox(0.03, 0.62, 1.5, 0.01), M.void, 0.9, 0.55, 0);
  add(rbox(0.37, 0.03, 1.36, 0.01), M.seatSide, -1.59, 0.94, 0);
  add(rbox(0.03, 0.75, 1.5, 0.01), M.void, -1.76, 0.58, 0);
  pane(skin(Array.from({ length: 7 }, (_, r) => Array.from({ length: 13 }, (_, c) => {
    const v = r / 6, u = (c / 12) * 2 - 1;
    return [lerp(-1.74, -1.12, v) + u * u * 0.05 - Math.sin(v * Math.PI) * 0.02, lerp(0.955, 1.385, v), u * lerp(0.63, 0.52, v)];
  }))), false);
  for (let i = 0; i < 9; i++) {
    const v = 0.12 + i * 0.095;
    add(tube([-1, -0.5, 0, 0.5, 1].map((u) => [lerp(-1.74, -1.12, v) + u * u * 0.05 + 0.004, lerp(0.955, 1.385, v), u * lerp(0.6, 0.5, v)]), 0.0007, 16, false, 4), M.rubber);
  }
}

/** Door card: soft roll under the window, cloth, padded armrest, pocket. */
function door(s, add, M) {
  const xs = Array.from({ length: 64 }, (_, i) => lerp(0.965, -1.36, i / 63));
  const nose = (x) => 0.07 * sm(0.88, 0.965, x) ** 1.4; // the front end dips behind the dashboard
  const layer = (pts, n, mat, from = 9, to = -9) => add(skin(curve(pts, n).map(([y, z, k]) => xs.filter((x) => x < from && x > to).map((x) => {
    const arm = k * sm(0.5, 0.36, x) * sm(-0.52, -0.42, x) + k * sm(-0.62, -0.7, x) * 0.7;
    return [x, y + k * 0.03 * sm(0.1, 0.42, x) - (y > 0.9 ? nose(x) : 0), s * (z - arm * 0.075)];
  }))), mat);
  const line = (y, z, x0, x1, r, mat, n = 40) => add(tube(Array.from({ length: 7 }, (_, i) => lerp(x0, x1, i / 6)).map((x) => [x, y - (y > 0.9 ? nose(x) : 0), s * z]), r, n, false, 6), mat);
  layer([[0.95, 0.779, 0], [0.957, 0.765, 0], [0.953, 0.735, 0], [0.938, 0.715, 0], [0.912, 0.708, 0], [0.885, 0.708, 0], [0.872, 0.713, 0]], 20, M.dash);
  layer([[0.873, 0.716, 0], [0.86, 0.722, 0], [0.8, 0.73, 0], [0.745, 0.728, 0], [0.728, 0.722, 0]], 12, M.cloth);
  layer([[0.728, 0.724, 0], [0.722, 0.716, 0.4], [0.716, 0.71, 0.92], [0.7, 0.706, 1], [0.67, 0.708, 1], [0.655, 0.716, 0.7], [0.65, 0.728, 0], [0.6, 0.735, 0], [0.5, 0.735, 0], [0.42, 0.75, 0], [0.33, 0.765, 0]], 40, M.lower);
  layer([[0.8685, 0.7125, 0], [0.866, 0.7105, 0], [0.856, 0.711, 0], [0.846, 0.7155, 0], [0.8435, 0.724, 0]], 6, M.wood, 0.9, -0.44); // the strip of the dashboard goes on along the front doors
  line(0.872, 0.7135, 0.86, -1.36, 0.0018, M.chrome, 60);
  // waist seal wiping the glass
  add(skin([0.9, 0.3, -0.42, -1.34].map((x) => [[0.94, 0.7715], [0.958, 0.7645], [0.9615, 0.7675], [0.9625, 0.772], [0.9615, 0.777], [0.958, 0.7805], [0.945, 0.7815]].map(([y, z]) => [x, y, s * z]))), M.rubber);
  // sewn pad along the armrest, a grip to pull the door by, a pocket below
  add(sweep(curve([[0.33, 0.747, 0.672], [0.26, 0.74, 0.662], [0.1, 0.7265, 0.662], [-0.3, 0.7225, 0.662], [-0.4, 0.7225, 0.674]].map(([x, y, z]) => [x, y, s * z]), 24), (t) => oval(0.034 * Math.min(1, 0.3 + 6 * Math.min(t, 1 - t)), 0.0095, 16, 0.6)), M.leather);
  add(sweep(curve([[0.29, 0.745, 0.688], [0.285, 0.775, 0.668], [0.25, 0.797, 0.659], [0.12, 0.8, 0.657], [0.03, 0.788, 0.66], [-0.005, 0.758, 0.67], [-0.012, 0.735, 0.684]].map(([x, y, z]) => [x, y, s * z]), 30), () => oval(0.0125, 0.0115, 14, 0.75)), M.plastic);
  layer([[0.555, 0.7345, 0], [0.558, 0.722, 0], [0.555, 0.707, 0], [0.545, 0.7, 0], [0.5, 0.697, 0], [0.42, 0.702, 0], [0.36, 0.725, 0], [0.34, 0.765, 0]].map(([y, z]) => [y, z, 0]), 16, M.lower, 0.4, -0.4);
  // door handle in its scoop, window switches, speaker
  add(puff(0.056, 0.026, 0.012, 0.5, 0.6), M.void, 0.33, 0.815, s * 0.735);
  add(sweep(curve([[0.372, 0.815, s * 0.726], [0.35, 0.816, s * 0.716], [0.315, 0.816, s * 0.712], [0.288, 0.815, s * 0.714]], 14), (t) => oval(lerp(0.004, 0.0075, t), 0.0095, 12, 0.7)), M.chrome);
  for (let i = 0; i < (s < 0 ? 4 : 1); i++) add(rbox(0.024, 0.007, 0.016, 0.003), M.gloss, 0.225 - (i >> 1) * 0.034, 0.747 - (i >> 1) * 0.003, s * (0.65 + (i & 1) * 0.022)).rotation.z = 0.09;
  add(new THREE.CylinderGeometry(0.075, 0.075, 0.006, 48).rotateX(Math.PI / 2), M.plastic, 0.5, 0.52, s * 0.733);
  add(new THREE.TorusGeometry(0.075, 0.003, 8, 60), M.satin, 0.5, 0.52, s * 0.73);
  // corner panel that carries the mirror: a rounded three-cornered plate leaning in with the glass
  const c = new THREE.Shape();
  c.moveTo(0.862, 0.95), c.lineTo(0.672, 0.95), c.lineTo(0.672, 1.063), c.quadraticCurveTo(0.673, 1.071, 0.681, 1.066), c.lineTo(0.862, 0.95);
  const g = new THREE.ExtrudeGeometry(c, { depth: 0.006, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 3, curveSegments: 6 }), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, s * (0.771 - (p.getY(i) - 0.95) * 0.35 - p.getZ(i)));
  if (s < 0) for (let i = 0; i < p.count; i += 3) for (const a of [p, g.attributes.uv]) for (let k = 0; k < a.itemSize; k++) {
    const q = a.getComponent(i, k);
    a.setComponent(i, k, a.getComponent(i + 1, k)), a.setComponent(i + 1, k, q);
  }
  g.computeVertexNormals();
  add(g, M.plastic);
  add(puff(0.017, 0.017, 0.007, 0.6, 1, 28, 10), M.gloss, 0.722, 0.985, s * 0.749);
}

/** Headlining, sun visors, lamp console and the trim over the windscreen. */
function roof(cab, add, M) {
  const rows = [];
  for (let r = 0; r <= 14; r++) {
    const t = r / 14;
    rows.push(Array.from({ length: 25 }, (_, c) => {
      const u = (c / 24) * 2 - 1, f = wt(u * 0.575);
      return [lerp(f[0] + 0.012, -1.14, t), lerp(f[1] + 0.003, 1.4, t) + Math.sin(t * Math.PI) * 0.042 * (1 - u * u * 0.6), u * lerp(0.578, 0.53, t) * (1 + 0.05 * Math.sin(t * Math.PI))];
    }));
  }
  add(skin(rows), M.roof);
  add(tube(Array.from({ length: 13 }, (_, i) => wt(lerp(-0.575, 0.575, i / 12))).map(([x, y, z]) => [x - 0.004, y - 0.001, z]), 0.007, 60), M.rubber);
  for (const s of [-1, 1]) {
    const v = new THREE.Group();
    v.position.set(0.165, 1.4145, s * 0.31);
    v.rotation.z = -0.075;
    cab.scene.add(v);
    add(rbox(0.17, 0.017, 0.38, 0.0083, 5), M.roof, 0, 0, 0, v);
    add(tube([[0.078, -0.0088, -0.18], [0.078, -0.0088, 0.18]], 0.0009, 4), M.void, 0, 0, 0, v);
    add(new THREE.CylinderGeometry(0.0045, 0.0045, 0.07, 12).rotateX(Math.PI / 2), M.plastic, 0.075, 0.004, s * 0.2, v);
  }
  add(rbox(0.15, 0.022, 0.1, 0.01, 4), M.pillar, 0.13, 1.42, 0);
  for (const s of [-1, 1]) add(rbox(0.04, 0.004, 0.034, 0.002), plain({ color: 0xdfdccf, roughness: 0.3, clearcoat: 1 }), 0.12, 1.4085, s * 0.024);
}
