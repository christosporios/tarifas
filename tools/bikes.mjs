// Real motorbikes for the street: from the drawings in tools/bikes to public/cars, each in four versions with fewer and fewer triangles.
// A car is one hull that can be cut along its lines (tools/cars.mjs). A bike is a hundred parts, half of them behind others: here goes first whatever nobody can see, or it would take most of the triangles.
//   node tools/bikes.mjs [id ...]
import { MeshoptSimplifier as simplifier } from 'three/examples/jsm/libs/meshopt_simplifier.module.js';
import * as THREE from 'three';
import { pack, weld } from '../src/world/thin.js';
import { KIND, MAKES, WORDS } from '../src/actors/makes.js';
import { MOTOS } from '../src/actors/motos.js';
import { build } from './bikes/bike.js';
import { names, write } from './cars/files.mjs';

const SIZES = { position: 3, normal: 3, color: 3, surf: 3, hub: 3, lines: 2 };
/** For each version: the triangles of all that stands still and of the two wheels, how far lamps and stripes stand off the panels so that these do not swallow them, and the smallest part that is still there. */
const VERSIONS = [
  { body: 8200, wheels: 2600, off: 0, small: 0, words: true },
  { body: 3000, wheels: 900, off: 0.004, small: 0.02, words: true },
  { body: 1150, wheels: 400, off: 0.012, small: 0.07 },
  { body: 480, wheels: 180, off: 0.02, small: 0.12 },
];
const LAMPS = { red: KIND.tail, lens: KIND.head, day: KIND.day, clear: KIND.bowl, amber: KIND.amber, screen: KIND.screen, tint: KIND.glass };
const DULL = { chrome: 0.62, silver: 0.55, steel: 0.6, mirror: 0.5, alloy: 0.7 }; // what a mirror shows is not told to the game: the colour has to say it
await simplifier.ready;

class Soup {
  v = Object.fromEntries(Object.keys(SIZES).map((k) => [k, []]));
  add(p, n, { color, surf }, hub = [0, 0, 0], lines = [0, 0]) {
    const { v } = this;
    v.position.push(...p), v.normal.push(...n), v.color.push(...color), v.surf.push(...surf), v.hub.push(...hub), v.lines.push(...lines);
  }
  get size() { return this.v.position.length / 3; }
  all() { return Object.fromEntries(Object.entries(this.v).map(([k, a]) => [k, { array: new Float32Array(a), itemSize: SIZES[k], normalized: false }])); }
}

/** For every triangle whether somebody in the street can see it: from all around, from the height of a wheel to that of a bus. Glass hides nothing. */
function seen(P, clear) {
  const n = P.length / 9, out = new Uint8Array(n), S = 0.004, W = 700, buf = new Float32Array(W * W), q = new Float32Array(9);
  for (const up of [-0.12, 0.2, 0.6, 1.1]) for (let k = 0; k < 12; k++) {
    const a = ((k + (up > 0.5 ? 0.5 : 0)) / 12) * Math.PI * 2, d = [Math.cos(a) * Math.cos(up), Math.sin(up), Math.sin(a) * Math.cos(up)], r = [-Math.sin(a), 0, Math.cos(a)], u = [r[1] * d[2] - r[2] * d[1], r[2] * d[0] - r[0] * d[2], r[0] * d[1] - r[1] * d[0]];
    const view = (t) => { for (let c = 0; c < 3; c++) { const o = t * 9 + c * 3, x = P[o] - 1.1, y = P[o + 1] - 0.6, z = P[o + 2]; (q[c * 3] = (x * r[0] + y * r[1] + z * r[2]) / S + W / 2), (q[c * 3 + 1] = (x * u[0] + y * u[1] + z * u[2]) / S + W / 2), (q[c * 3 + 2] = x * d[0] + y * d[1] + z * d[2]); } };
    buf.fill(-9);
    for (let t = 0; t < n; t++) {
      if (clear[t]) continue;
      view(t);
      const [x0, y0, z0, x1, y1, z1, x2, y2, z2] = q, area = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0);
      if (Math.abs(area) < 1e-6) continue;
      for (let y = Math.max(0, Math.ceil(Math.min(y0, y1, y2))); y <= Math.min(W - 1, Math.max(y0, y1, y2)); y++) for (let x = Math.max(0, Math.ceil(Math.min(x0, x1, x2))); x <= Math.min(W - 1, Math.max(x0, x1, x2)); x++) {
        const b = ((x - x0) * (y2 - y0) - (x2 - x0) * (y - y0)) / area, c = ((x1 - x0) * (y - y0) - (x - x0) * (y1 - y0)) / area;
        if (b < 0 || c < 0 || b + c > 1) continue;
        const z = z0 + b * (z1 - z0) + c * (z2 - z0), i = y * W + x;
        if (z > buf[i]) buf[i] = z;
      }
    }
    for (let t = 0; t < n; t++) {
      if (out[t]) continue;
      view(t);
      for (const w of [[0.34, 0.33, 0.33], [0.8, 0.1, 0.1], [0.1, 0.8, 0.1], [0.1, 0.1, 0.8]]) {
        const [x, y, z] = [0, 1, 2].map((i) => w[0] * q[i] + w[1] * q[3 + i] + w[2] * q[6 + i]), i = Math.round(y) * W + Math.round(x);
        if (z >= buf[i] - 0.004) { out[t] = 1; break; }
      }
    }
  }
  return out;
}

/** So many triangles of it, wherever they are missed least. */
function fewer(soup, target) {
  const all = soup.all(), first = weld(all), used = [...new Set(first)], at = new Map(used.map((v, i) => [v, i])), n = used.length, place = new Float32Array(n * 3), rest = new Float32Array(n * 3);
  used.forEach((v, i) => (place.set(all.position.array.subarray(v * 3, v * 3 + 3), i * 3), rest.set(all.normal.array.subarray(v * 3, v * 3 + 3), i * 3)));
  const left = simplifier.simplifyWithAttributes(Uint32Array.from(first, (v) => at.get(v)), place, 3, rest, 3, [0.02, 0.02, 0.02], null, target * 3, 0.2, ['ErrorAbsolute', 'Prune', 'Permissive'])[0];
  if (left.length < target * 4) return left.map((i) => used[i]);
  // parts that run through one another do not get any lighter so. From where these versions are seen it is enough that each colour keeps its outline
  const lots = new Map(), of = (i) => ['color', 'surf', 'lines'].flatMap((k) => soup.v[k].slice(used[i] * SIZES[k], (used[i] + 1) * SIZES[k])).join();
  for (let i = 0; i < left.length; i += 3) { const k = of(left[i]); lots.has(k) ? lots.get(k).push(...left.slice(i, i + 3)) : lots.set(k, [...left.slice(i, i + 3)]); }
  return [...lots.values()].flatMap((l) => [...simplifier.simplifySloppy(Uint32Array.from(l), place, 3, null, Math.min(l.length, Math.max(8, Math.round((l.length / left.length) * target)) * 3), 0.2)[0]]).map((i) => used[i]);
}

/** The colours that change from one scheme of the factory to the next: what is painted so, and all of it for each scheme. */
function palette(bike) {
  const own = { ...bike.colors }, keys = ['body', ...new Set(bike.colours.flatMap((c) => Object.keys(c.with ?? {})))], paints = Object.keys(own).filter((k) => k.startsWith('paint') && !keys.includes(k)), fixed = [];
  keys.push(...paints, 'ink');
  for (const w of bike.words ?? []) if (w.color !== undefined || Array.isArray(w.text)) { const c = w.color ?? w.text.find((t) => t[1])?.[1]; if (c !== undefined && !fixed.includes(c)) fixed.push(c); }
  const slots = [...keys, ...fixed];
  if (slots.length > 12) throw Error(`${bike.id}: ${slots.length} colours, and there is room for 12`);
  const schemes = bike.colours.map((c) => slots.map((k) => {
    const hex = k === 'body' ? c.hex : k === 'ink' ? c.ink ?? '#e9ecee' : fixed.includes(k) ? k : c.with?.[k] ?? own[k] ?? { seat: 0x141416, spring: 0x17181a, rim: 0xa9adb2 }[k];
    if (hex === undefined) throw Error(`${bike.id}: no colour for ${k}`);
    // fourth: how rough the varnish is, and nothing where there is none
    return [...new THREE.Color(hex).getHex().toString(16).padStart(6, '0').match(/../g).map((v) => parseInt(v, 16)), k === 'body' || k.startsWith('paint') ? (c.matt ? 150 : 77) : 0];
  }));
  return { slots, schemes };
}

function bake(bike) {
  const { M, lots } = build(bike), { slots, schemes } = palette(bike), L = bike.length;
  const mat = (of) => {
    const m = M[of], slot = slots.indexOf(of) + 1, k = DULL[of] ?? 1, painted = of === 'body' || of.startsWith('paint');
    return { color: slot ? [1, 1, 1] : m.color.toArray().map((v) => v * k), surf: [painted ? 1 : 0, painted ? 0.3 : m.roughness ?? 0.6, LAMPS[of] ?? 0], lines: [slot / 8, 0] };
  };
  // all triangles, with what each belongs to
  const place = [], clear = [], tris = [], tops = { seat: [], all: [] };
  let grip = null;
  for (const [of, list] of Object.entries(lots)) for (const g of list) {
    const p = g.attributes.position, n = g.attributes.normal, { hub, mark } = g.userData;
    g.computeBoundingBox();
    const b = g.boundingBox, size = Math.hypot(b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z);
    // the highest rubber far out is what the hands hold
    if (of === 'rubber' && b.min.z > 0.18 && b.min.y > 0.7 && b.max.x < L / 2) grip = [(b.min.x + b.max.x) / 2, (b.min.y + b.max.y) / 2, (b.min.z + b.max.z) / 2];
    if (!hub && !mark && !LAMPS[of]) for (let i = 0; i < p.count; i++) if (Math.abs(p.getZ(i)) < 0.15) tops.all.push([p.getX(i), p.getY(i)]), of === 'seat' && tops.seat.push([p.getX(i), p.getY(i)]);
    for (let i = 0; i < p.count; i += 3) { tris.push({ of, g, i, hub, mark, size }), clear.push(of === 'screen' ? 1 : 0); for (let k = 0; k < 3; k++) place.push(p.getX(i + k), p.getY(i + k), p.getZ(i + k)); }
  }
  const visible = seen(Float32Array.from(place), clear);
  const top = (list, x, r = 0.04) => list.reduce((y, p) => (Math.abs(p[0] - x) < r && p[1] > y ? p[1] : y), 0);
  if (!tops.seat.length) tops.seat = tops.all.filter(([x]) => x > L * 0.42 && x < L * 0.75); // some seats are drawn in a colour of their own
  const from = Math.min(...tops.seat.map((p) => p[0])), rear = bike.wheels[1].x;
  grip ??= [Math.max(0.6, from - 0.25), bike.height - 0.12, 0.28];
  // whoever rides sits where the seat is low, and not further from the bars than their arms reach
  const cost = (x) => top(tops.seat, x) + Math.abs(x - grip[0] - 0.5) * 0.25;
  const x = [0.14, 0.18, 0.22, 0.26, 0.3, 0.34, 0.38].map((d) => from + d).reduce((a, b) => (cost(b) < cost(a) ? b : a)), fit = { seat: [L / 2 - x, top(tops.seat, x)], grip: [L / 2 - grip[0], grip[1], grip[2]], rack: [L / 2 - rear - 0.12, top(tops.all, rear + 0.12)] };
  if (process.env.WHY) console.log(bike.id, 'seen', visible.reduce((s, v) => s + v, 0), 'of', visible.length, JSON.stringify(fit, (k, v) => (typeof v === 'number' ? +v.toFixed(2) : v)), slots.join());

  const versions = VERSIONS.map(({ body, wheels, off, small, words }, level) => {
    const still = new Soup(), round = [new Soup(), new Soup()], flat = new Soup(), mats = {}, at = new THREE.Vector3(), way = new THREE.Vector3();
    tris.forEach(({ of, g, i, hub, mark, size }, t) => {
      if ((!hub && !visible[t]) || ((mark || !LAMPS[of]) && size < small)) return;
      const m = (mats[of] ??= mat(of)), s = hub ? round[Math.abs(hub[0] - rear) < 0.1 ? 1 : 0] : still;
      for (let k = i; k < i + 3; k++) {
        at.fromBufferAttribute(g.attributes.position, k), way.fromBufferAttribute(g.attributes.normal, k).normalize();
        if (mark && off) at.addScaledVector(way, off);
        s.add(at.toArray(), way.toArray(), m, hub, m.lines);
      }
    });
    // the number plate, and what is written on the panels. lines: metres from the middle
    const { at: [px, py], lean = 0.25 } = bike.plate, c = Math.cos(lean), q = Math.sin(lean);
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, -1], [1, 1], [-1, 1]]) flat.add([px - b * 0.08 * q + 0.004 * c + off * 0.5, py + b * 0.08 * c + 0.004 * q, -a * 0.1], [c, q, 0], { color: [1, 1, 1], surf: [0, 0.5, KIND.plate] }, undefined, [a * 0.1, b * 0.08]);
    if (words) write_(bike, slots, lots, flat, off);
    const kinds = [[still, body], [round[0], wheels / 2], [round[1], wheels / 2], [flat, 0]], whole = new Soup(), index = [], sums = [];
    for (const [soup, target] of kinds) {
      const { position: p, normal: n, hub: h } = soup.v;
      for (let i = 0; i < p.length; i += 3) (p[i] = L / 2 - p[i]), (p[i + 2] *= -1), (n[i] *= -1), (n[i + 2] *= -1), h[i + 1] && (h[i] = L / 2 - h[i]);
      const I = target ? fewer(soup, target) : weld(soup.all()), from = whole.size;
      sums.push(I.length / 3);
      for (const k of Object.keys(SIZES)) for (const v of soup.v[k]) whole.v[k].push(v);
      for (const i of I) index.push(i + from);
    }
    // a face that looks away from what its corners say would be lit from behind, and look like a hole
    const { position: at3, normal: n3 } = whole.v, corner = (a, i) => new THREE.Vector3(a[i * 3], a[i * 3 + 1], a[i * 3 + 2]);
    for (let i = 0; i < index.length; i += 3) {
      const [a, b, c] = index.slice(i, i + 3), p = corner(at3, a), face = corner(at3, b).sub(p).cross(corner(at3, c).sub(p));
      if (face.dot(corner(n3, a).add(corner(n3, b)).add(corner(n3, c))) < 0) (index[i + 1] = c), (index[i + 2] = b);
    }
    const list = Uint32Array.from(index), all = pack(whole.all(), [list]);
    console.log(bike.id, level, 'triangles', list.length / 3, '= body, wheels, …', sums.join(' '), 'corners', all.position.array.length / 3);
    return { all, list };
  });
  return { versions, head: { schemes, fit } };
}

/** Names and emblems, on the panels as they are seen from the side they stand on. */
function write_(bike, slots, lots, flat, off) {
  const solid = Object.entries(lots).filter(([of]) => !['screen'].includes(of)).flatMap(([, l]) => l).filter((g) => !g.userData.hub), AXES = { side: [0, 1, 2, 1], front: [2, 1, 0, -1], rear: [2, 1, 0, 1], top: [0, 2, 1, 1] };
  const put = (view, u, v, w, h, turn, sides, color, kind) => {
    const [U, V, D, sign] = AXES[view];
    for (const s of view === 'side' ? sides : [1]) {
      const way = view === 'side' ? s : view === 'front' ? -1 : 1, cs = Math.cos(turn), sn = Math.sin(turn) * (way < 0 && view === 'side' ? -1 : 1), nx = 3, ny = 1, face = sign * (view === 'side' ? s : 1);
      const at = (i, j) => {
        const a = (i / nx - 0.5) * w, b = (j / ny - 0.5) * h, x = view === 'rear' ? u - a * cs + b * sn : view === 'front' ? u + a * cs - b * sn : u + way * a * cs - way * b * sn, y = v + a * sn + b * cs, hit = deepest(solid, U, V, D, face, x, y) ?? deepest(solid, U, V, D, face, u, v);
        if (!hit) return null;
        const p = [0, 0, 0], n = hit.n;
        (p[U] = x), (p[V] = y), (p[D] = hit.d);
        return [p.map((q, k) => q + n[k] * (off + 0.004)), n, [a, b]];
      };
      for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const c = [at(i, j), at(i + 1, j), at(i, j + 1), at(i + 1, j + 1)]; if (c.every(Boolean)) for (const k of [0, 1, 2, 1, 3, 2]) flat.add(c[k][0], c[k][1], { color, surf: [0, 0.4, kind] }, undefined, c[k][2]); }
    }
  };
  const ink = slots.indexOf('ink') + 1;
  for (const [view, u, v, r, make = bike.make] of bike.badges ?? []) put(view, u, v, r * 2, r * 2, 0, [1, -1], [r, MAKES.indexOf(make) / 64, ink / 16], KIND.badge);
  for (const { view = 'side', at: [u, v], text, w, color, turn = 0, one, h = 0.22 } of bike.words ?? []) {
    const say = (Array.isArray(text) ? text.map(([t]) => t).join('') : text).trim().toUpperCase(), word = WORDS.indexOf(say), c = color ?? (Array.isArray(text) ? text.find((t) => t[1])?.[1] : undefined);
    if (word < 0) throw Error(`${bike.id}: ${say} is not among the words of makes.js`);
    put(view, u, v, w, w * h, turn, one ? [one] : [1, -1], [w / 2, word / 256, (c === undefined ? ink : slots.indexOf(c) + 1) / 16], KIND.name);
  }
}
/** The outermost surface at a place of a view. */
function deepest(list, U, V, D, face, x, y) {
  let best = null;
  for (const g of list) {
    const P = g.attributes.position.array, N = g.attributes.normal.array, b = g.boundingBox, lo = b.min.toArray(), hi = b.max.toArray();
    if (x < lo[U] || x > hi[U] || y < lo[V] || y > hi[V]) continue;
    for (let i = 0; i < P.length; i += 9) {
      const x0 = P[i + U], y0 = P[i + V], x1 = P[i + 3 + U], y1 = P[i + 3 + V], x2 = P[i + 6 + U], y2 = P[i + 6 + V], area = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0);
      if (Math.abs(area) < 1e-10) continue;
      const s = ((x - x0) * (y2 - y0) - (x2 - x0) * (y - y0)) / area, t = ((x1 - x0) * (y - y0) - (x - x0) * (y1 - y0)) / area;
      if (s < 0 || t < 0 || s + t > 1) continue;
      const w = [1 - s - t, s, t], d = w.reduce((q, k, j) => q + k * P[i + j * 3 + D], 0);
      if (best && d * face <= best.d * face) continue;
      const n = [0, 1, 2].map((k) => w.reduce((q, m, j) => q + m * N[i + j * 3 + k], 0)), l = Math.hypot(...n) || 1;
      best = { d, n: n.map((v) => v / l) };
    }
  }
  return best;
}

const want = process.argv.slice(2);
for (const { id } of MOTOS.filter((m) => !want.length || want.includes(m.id))) {
  const { default: bike } = await import(`./bikes/${id}.js`), { versions, head } = bake(bike);
  versions.forEach((v, level) => write(id, level, level === versions.length - 1 ? head : undefined, v));
}
names();
