// What every dashboard is made of, the first car's (cabin.js) and those of the others (boards.js), which come later: the pad on top, what is set into that and stands on it, and the middle down to the lever.
import * as THREE from 'three';
import { LIGHT } from '../level.js';
import { spent } from '../world/photo.js';
import { canvas, curve, frame, lerp, oval, pane, panel, puff, plain as smooth, rbox, skin, sm, sown, sweep, tube, V } from './kit.js';

export const DZ = -0.37; // the driver's centre line

// ---------------------------------------------------------------- the pad on top
export const ends = (z) => 0.1 * sm(0.56, 0.78, Math.abs(z)) ** 1.5;
const stackOut = (z) => sm(0.21, 0.12, Math.abs(z)) * 0.03;
export const well = (z) => sm(0.208, 0.186, Math.abs(z - DZ)); // where the instruments sit
/** By how much the face of the dashboard stands nearer to the driver at z than its profile says: at the ends of it, and in the middle, where the radio is. */
export const bend = (z) => ends(z) + stackOut(z);
/** What a pad is like. line: its profile from the glass over its front edge, [ahead, up]; tray: how deep the shallow one before the passenger is; well: whether there is a hollow for the instruments; lift: metres on top of that at a place [ahead, to the right]. */
export const pad = ({ line, tray = 0, well = 1, lift = () => 0 }) => ({ curve: new THREE.CatmullRomCurve3(line.map((p) => V(...p, 0)), false, 'centripetal'), tray, well, lift });
/** That of the first car, by which everything that lies on a dashboard was measured. */
const PAD = pad({ line: [[1.075, 0.9], [0.93, 0.906], [0.8, 0.913], [0.68, 0.915], [0.6, 0.911], [0.562, 0.899], [0.548, 0.882], [0.55, 0.868], [0.562, 0.861]], tray: 0.012 });
/** A place on the top of the dashboard: t from the glass (0) over its front edge (1), z across the car. */
export function onDash(t, z, p = PAD) {
  const { x, y } = p.curve.getPoint(t), k = sm(0.2, 0.8, t), dip = well(z) * sm(0.7, 0.6, x) * p.well;
  // a shallow tray in front of the passenger and a crown across the car
  const tray = p.tray * sm(0.2, 0.26, z) * sm(0.62, 0.56, z) * sm(0.88, 0.84, x) * sm(0.63, 0.67, x);
  return [x - z * z * 0.14 * (1 - k) - ends(z) * k - stackOut(z) * k + dip * 0.012, y - z * z * 0.035 - tray - dip * 0.082 + p.lift(x, z), z];
}
/** How high it is so far ahead. */
export function topAt(x, z, p = PAD) {
  let t = 0.4, at = onDash(t, z, p);
  for (let q = 0; q < 10; q++) (t = Math.min(0.75, Math.max(0.02, t + (at[0] - x) * 1.2))), (at = onDash(t, z, p));
  return at[1];
}
/** By how much another pad is higher at a place than that of the first car. */
export const rise = (x, z, p) => (p === PAD ? 0 : topAt(Math.max(x, 0.6), z, p) - topAt(Math.max(x, 0.6), z));
/** Lays a cloth, or sugar, that was made for the first car on the pad that is there now. dx: how far ahead it has been pushed. */
export function relaid({ geometry: g }, p, dx = 0) {
  const { position: q } = g.attributes, first = (g.userData.first ??= q.array.slice());
  for (let i = 0; i < q.count; i++) { const x = Math.max(first[i * 3], 0.6), z = first[i * 3 + 2]; q.setY(i, first[i * 3 + 1] + topAt(x + dx, z, p) - topAt(x, z)); }
  q.needsUpdate = true, g.computeVertexNormals();
}

/** One stitch. At the resolution of a weak phone it is thinner than a dot, so three sides will do: a sixth of the triangles, of which the seams had more than the dashboard. */
export const stitch = (r, l) => (LIGHT ? new THREE.CylinderGeometry(r * 1.2, r * 1.2, l + r, 3, 1, true) : new THREE.CapsuleGeometry(r, l, 1, 5));
/** Short stitches along lines that lie on a surface. */
export function seams(lines, step = 0.0085) {
  const all = [], up = V(0, 1, 0), q = new THREE.Quaternion();
  for (const pts of lines) {
    const c = new THREE.CatmullRomCurve3(pts.map((p) => V(...p)), false, 'centripetal'), n = Math.floor(c.getLength() / step);
    for (let i = 0; i < n; i++) all.push(new THREE.Matrix4().compose(c.getPointAt((i + 0.5) / n), q.setFromUnitVectors(up, c.getTangentAt((i + 0.5) / n)), V(1, 1, 1)));
  }
  return sown(stitch(0.0007, 0.00425), all);
}

const across = (n, a = -0.765, b = 0.765) => Array.from({ length: n }, (_, i) => lerp(a, b, i / (n - 1)));
/** The pad with what is set into it. slots: where the air for the glass comes from, [from, to] on either side; lids: compartments, [ahead, to the right, how wide, how deep, how round]; crease: lines along it, [ahead, from, to]; says: what is pressed into it before the passenger, sensor: where the sun is felt; tweeters: small grilles at its ends. */
export function top(add, M, p, { slots = [0.035, 0.625], lids = [], creases = [], says, sensor = 0.94, tweeters }, to) {
  const all = across(121), on = (x, z, up = 0) => [x, topAt(x, z, p) + up, z];
  add(skin(Array.from({ length: 34 }, (_, r) => all.map((z) => onDash(r / 33, z, p)))), M.dash, 0, 0, 0, to);
  if (slots) for (const k of [-1, 1]) {
    const g = skin([0.062, 0.078, 0.095].map((d) => across(16, k * slots[0], k * slots[1]).map((z) => on(1.03 - z * z * 0.19 - d, z, 0.0012 + (d - 0.062) * 0.02)))), { uv } = g.attributes;
    for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * 78 * (slots[1] - slots[0]));
    add(g, M.grille, 0, 0, 0, to).castShadow = false;
  }
  if (sensor) add(puff(0.011, 0.005, 0.011, 0.7, 1, 20, 10), M.gloss, ...on(sensor, 0, 0.001), to);
  for (const [x, z, w, d, r] of lids) {
    const s = frame(w, d, r, 0.0011), q = s.attributes.position;
    for (let i = 0; i < q.count; i++) { const Z = z + q.getX(i), X = x - q.getY(i); q.setXYZ(i, X, topAt(X, Z, p) + q.getZ(i), Z); }
    s.computeVertexNormals(), add(s, M.void, 0, 0, 0, to).castShadow = false;
  }
  for (const [x, a, b] of creases) add(tube(across(24, a, b).map((z) => on(x, z, 0.0006)), 0.0013, 60, false, 5), M.void, 0, 0, 0, to).castShadow = false;
  if (tweeters) for (const k of [-1, 1]) {
    const g = new THREE.Group(), [x, z] = tweeters;
    g.position.set(...on(x, k * z, 0.001)), g.rotation.set(k * 0.05, 0, 0), to.add(g);
    add(new THREE.CylinderGeometry(0.034, 0.036, 0.003, 32), M.plastic, 0, 0, 0, g), add(new THREE.CylinderGeometry(0.028, 0.028, 0.0036, 28), M.void, 0, 0.0002, 0, g);
    for (let i = 0; i < 7; i++) add(rbox(0.0026, 0.0015, 2 * Math.sqrt(0.028 ** 2 - ((i - 3) * 0.0076) ** 2), 0.0006, 1), M.plastic, (i - 3) * 0.0076, 0.0024, 0, g);
  }
  if (says) {
    const { g, t } = canvas(512, 160), m = pane({ color: 0x9b9ea1, map: t, roughness: 0.6 });
    g.font = '600 62px Arial', g.textAlign = 'center', (g.fillStyle = '#fff'), says.text.forEach((q, i) => g.fillText(q, 256, (says.text.length > 1 ? 66 : 100) + i * 68));
    const at = add(new THREE.PlaneGeometry(0.075, 0.0234), m, says.at[0], says.at[1], says.at[2], to);
    at.rotation.set(0, -Math.PI / 2, 0, 'YXZ'), at.rotateX(-says.lean), (at.castShadow = false);
    return m; // whoever lets go of the dashboard lets go of this
  }
}

/** The front of it below the band across, [ahead, up]. */
export const LOW = curve([[0.556, 0.799], [0.545, 0.786], [0.54, 0.76], [0.545, 0.7], [0.57, 0.63], [0.62, 0.56], [0.7, 0.48], [0.78, 0.4]], 60);
export const before = (y) => LOW.reduce((a, q) => (Math.abs(q[1] - y) < Math.abs(a[1] - y) ? q : a))[0];
/** The lids in that, [to the right, up, how wide, how high, how round], and what one opens them with: [to the right, up, how wide, how high, of what]. */
export function lids(add, M, gaps, pulls, to) {
  for (const [z0, y0, w, h, r] of gaps) {
    const s = frame(w, h, r, 0.0016), p = s.attributes.position;
    for (let i = 0; i < p.count; i++) { const z = p.getX(i) + z0, y = p.getY(i) + y0; p.setXYZ(i, before(y) - ends(z) - 0.0005 + p.getZ(i), y - z * z * 0.035, z); }
    add(s, M.void, 0, 0, 0, to);
  }
  for (const [z, y, w, h, of] of pulls) add(rbox(0.012, h, w, Math.min(h, w) * 0.28), M[of], before(y) - 0.004, y - z * z * 0.035, z, to);
}
/** What every driver has standing on it. Each has its own way to lean, and how high it is depends on the pad. at: how far ahead of its usual place, aside: how far the notice has made way for a wide screen. */
export function standing(add, facing, M, { icon, card, ban }, p, at = {}, to) {
  const y = (x, z) => rise(x, z, p), { icon: ix = 0, card: cx = 0, ban: bx = 0, aside = 0 } = at;
  // a small gilded icon, as in every other Athens cab
  const a = facing(0.72 + ix, 0.946 + y(0.72 + ix, 0.155), 0.155, 0.2, 0.42, to);
  add(rbox(0.052, 0.066, 0.007, 0.002), smooth({ color: 0x43301f, roughness: 0.4 }), 0, 0, 0, a), add(panel(0.044, 0.0567, 0.001), icon, 0, 0, 0.0038, a);
  add(frame(0.0455, 0.058, 0.001, 0.0011), smooth({ color: 0xc9983c, metalness: 1, roughness: 0.3 }), 0, 0, 0.004, a);
  // the licence
  add(panel(0.074, 0.0477, 0.003), card, 0, 0.02, 0.012, facing(0.553 + cx, 0.873, 0.36, 0.5, 0.12, to));
  // a notice for the passengers, faded by many summers, right where the driver holds his cigarette
  const b = facing(0.655 + bx, 0.937 + y(0.655 + bx, -0.612 - aside), -0.612 - aside, 0.3, -0.1, to);
  add(rbox(0.128, 0.0445, 0.0026, 0.0012), M.plastic, 0, 0, -0.0017, b), add(panel(0.125, 0.0417, 0.004), ban, 0, 0, 0, b).castShadow = false;
}

// ---------------------------------------------------------------- the middle
/** A plate with rounded corners, wider at its top than at its bottom (halves of its width), y from `low` to `high`. */
export function shield(top, bottom, high, low, r = 0.012) {
  const s = new THREE.Shape(), k = ((top - bottom) / (high - low)) * r;
  s.moveTo(-top + r, high), s.lineTo(top - r, high), s.quadraticCurveTo(top, high, top - k, high - r);
  s.lineTo(bottom + k, low + r), s.quadraticCurveTo(bottom, low, bottom - r, low);
  s.lineTo(-bottom + r, low), s.quadraticCurveTo(-bottom, low, -bottom - k, low + r);
  s.lineTo(-top + k, high - r), s.quadraticCurveTo(-top, high, -top + r, high);
  return s;
}
/** Its front is at 0. */
export const thick = (shape, depth, bevel = 0.003) => new THREE.ExtrudeGeometry(shape, { depth: depth - bevel, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 2, curveSegments: 5 }).translate(0, 0, -depth);
/** A line of metal along the edge of a shape, w wide and standing out by d. */
export const rim = (shape, w, d = 0.0022, n = 72) => sweep([...shape.getSpacedPoints(n).slice(0, -1), ...shape.getSpacedPoints(n).slice(0, 2)].map(({ x, y }) => [x, y, 0]), () => oval(w / 2, d, 8, 0.7), [0, 0, 1]);
/** A flat piece of a printed sheet: W wide and H high, whose middle is at y = mid. */
export function printed(shape, W, H, mid, segments = 5) {
  const g = new THREE.ShapeGeometry(shape, segments), { position: p, uv } = g.attributes;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / W + 0.5, (p.getY(i) - mid) / H + 0.5);
  return g;
}

/** A pen for what is printed there: x and y in metres from the middle of the radio's front. In the shade by day a true black swallows every key, so nothing here is one but glass. */
export function pen(g, px, W, H, mid, ground = '#3a3d40', night = false) {
  const X = (x) => (x + W / 2) * px, Y = (y) => (H / 2 + mid - y) * px;
  g.fillStyle = night ? '#000' : ground, g.fillRect(0, 0, W * px, H * px);
  g.textAlign = 'center', g.textBaseline = 'middle';
  const box = (x, y, w, h, colour, r = 0.002) => { g.fillStyle = night && gaudy(colour) < 18 ? '#000' : colour, // keys and their gaps are grey, displays are not
     g.beginPath(), g.roundRect(X(x - w / 2), Y(y + h / 2), w * px, h * px, r * px), g.fill(); };
  const says = (text, x, y, size = 0.0052, colour = '#f0f3f5', weight = 700) => { g.fillStyle = colour, g.font = `${weight} ${size * px}px Arial`, g.fillText(text, X(x), Y(y)); };
  const key = (x, y, w, h, text, size, colour = '#54585c') => { // light from above on its upper edge, and a gap around it
    box(x, y, w, h, '#0c0d0e'), box(x, y, w - 0.0012, h - 0.0012, '#92979b'), box(x, y - 0.0005, w - 0.0012, h - 0.0021, colour);
    if (text) says(text, x, y - 0.0003, size);
  };
  const line = (y, w, colour, h = 0.0012) => box(0, y, w, h, colour, 0);
  return { box, says, key, line, X, Y, g, px };
}
/** How far a colour is from grey. */
const gaudy = (c) => { const v = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); return Math.max(...v) - Math.min(...v); };
/** What `print` draws, as two pictures: the front by day, and what of it shines after dark: letters and displays, and no keys. */
export function sheet(print, W, H, mid, wide, ground) {
  const [map, emissiveMap] = [1, 0.5].map((k, night) => { const w = wide * k, { g, t } = canvas(w, Math.round((H / W) * w)); return print(pen(g, w / W, W, H, mid, ground, !!night)), spent(t); });
  return { map, emissiveMap };
}
/** Around a knob: blue to red, or points. */
export function scale({ g, X, Y, px }, x, y, r, colours) {
  for (let i = 0; i < 13; i++) {
    const a = Math.PI * (0.75 + i * 0.125);
    (g.fillStyle = colours ? (i < 6 ? '#4d97ee' : i > 6 ? '#ee5442' : '#f0f3f5') : '#f0f3f5'), g.beginPath(), g.arc(X(x) + Math.cos(a) * r * px, Y(y) + Math.sin(a) * r * px, 0.0012 * px, 0, 7), g.fill();
  }
}

/** One to turn, its front h before what it sits on. */
export function knob(add, M, x, y, r, h, to) {
  const g = new THREE.Group(), p = Array.from({ length: 65 }, (_, i) => i);
  g.position.set(x, y, 0), to.add(g);
  add(skin([[r * 1.02, 0], [r, h * 0.2], [r * 0.95, h * 0.8], [r * 0.88, h], [0.0001, h]].map(([q, z]) => p.map((i) => {
    const a = (i / 64) * Math.PI * 2, k = q > r * 0.9 ? 1 + 0.018 * Math.cos(a * 32) : 1;
    return [Math.cos(a) * q * k, Math.sin(a) * q * k, z];
  }))), M.plastic, 0, 0, 0, g);
  add(new THREE.TorusGeometry(r * 0.93, r * 0.055, 8, 48), M.chrome, 0, 0, h * 0.9, g);
  add(rbox(r * 0.1, r * 0.55, 0.0008, 0.0003), M.thread, 0, r * 0.5, h + 0.0003, g);
  g.rotation.z = Math.sin(x * 90 + y * 40) * 0.9;
}
/** The two of the radio. They belong to the car: some have none. */
export const tuners = (add, M, to) => { for (const x of [-0.099, 0.099]) knob(add, M, x, 0.054, 0.0115, 0.013, to); };

/** To both sides of the lever, from the foot of the radio down to the armrest: [ahead, up, to the side]. Between them the cup has its place. */
export function rails(add, mat, path, wide, high, to) {
  for (const s of [-1, 1]) add(sweep(curve(path.map(([x, y, z]) => [x, y, s * z]), 18), () => oval(wide / 2, high / 2, 14, 0.5).map(([a, b]) => [a, b < 0 ? b - 0.06 : b]), [0, 1, 0]), mat, 0, 0, 0, to); // down to the tunnel, or one sees the floor in between
}
/** What lies on the tunnel before the lever, from the foot of the radio on. w: half of its width there and at the lever. */
export const apron = ([w0, w1]) => [[0.52, 0.572], [0.5, 0.5585], [0.44, 0.5375], [0.38, 0.5275], [0.2, 0.5178], [0.12, 0.5215]].map(([x, y]) => Array.from({ length: 9 }, (_, i) => [x, y + 0.001, lerp(-1, 1, i / 8) * Math.min(lerp(w1, w0, (x - 0.2) / 0.3), 0.094)]));

/** The taximeter: it belongs to what changes with the car, because it stands lower where the instruments are behind it. */
export function taximeter(add, M, mat, box) {
  add(rbox(0.176, 0.066, 0.046, 0.009, 4), M.plastic, 0, 0, 0, box);
  add(rbox(0.05, 0.03, 0.03, 0.006), M.plastic, 0, -0.042, -0.004, box);
  add(panel(0.134, 0.046, 0.004), mat, -0.0145, 0.003, 0.0232, box).castShadow = false;
  [0x1f8a45, 0xa31d14, 0xc9ccd0, 0xc9ccd0].forEach((color, i) => add(rbox(0.018, 0.0085, 0.005, 0.0025), smooth({ color, roughness: 0.45 }), 0.0705, 0.019 - i * 0.0115, 0.0235, box));
}
