// Photographs of the real streets, and which house of the game each of them looks at, so that somebody can write down what the shutters, the doors and the walls there are like (tools/street-facts.json).
//   node tools/street-photos.mjs cover gyzi            how many photos there are per 100 m of street, the newest first
//   node tools/street-photos.mjs list gyzi             what each photo looks at
//   node tools/street-photos.mjs get gyzi --n 30       downloads those that show the most houses; or the ones whose ids are given
//   python3 tools/street-fronts.py DIR                cuts one picture per house out of those, with its number under it: that is what to look at
//   node tools/street-photos.mjs facts                 street-facts.json -> src/cities/athens/street-facts.js, which the houses go by (src/world/seen.js)
// A place is a name from HOODS, `athens`, or west,south,east,north in degrees. --street Ευριπίδου keeps to one street, --since 2023 leaves out older photos, --to DIR says where the downloads go (data/raw/streets), --fresh asks again. CITY_ID=thessaloniki for that city: there only degrees say where.
// The photos come from Mapillary if ~/.mapillary-token has a token of its API, otherwise from Panoramax, which needs none (--panoramax: in any case).
// No picture goes into the game or into git, only what somebody saw on it: colour, sort, how much. No people, faces, number plates or names.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as G from './geo.mjs';
import { houses } from './more.mjs';
import { inPublic } from './whole.mjs';
import { lookOf, packed } from '../src/world/seen.js';

const here = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url)), { PI, abs, cos, hypot, max, min, round, sin } = Math;
const AGENT = 'street-photos/1.0', TOKEN = path.join(os.homedir(), '.mapillary-token');
const STREET = 1; // the sort of a wall that looks out on a street, see `wall` in lowly.js
const SEES = 45, STEP = 3, GOOD = { near: 3, far: 30, slant: 0.5 }; // metres; degrees between two rays; from where a front can be judged, and how squarely it has to be looked at (1: straight on)
const FULL = 1000, ZOOM = 14; // the most photos that Panoramax gives for one box, and the size of Mapillary's tiles

/** Parts of town, by the middle of each. A street belongs to the nearest. */
export const HOODS = Object.entries({
  exarchia: ['Εξάρχεια', 37.9865, 23.7345], neapoli: ['Νεάπολη', 37.985, 23.7415], kolonaki: ['Κολωνάκι', 37.978, 23.7425], syntagma: ['Σύνταγμα', 37.9755, 23.7345], plaka: ['Πλάκα', 37.9725, 23.7295], psyrri: ['Ψυρρή', 37.978, 23.7235],
  omonia: ['Ομόνοια', 37.9845, 23.727], metaxourgio: ['Μεταξουργείο', 37.9855, 23.7185], gazi: ['Γκάζι', 37.978, 23.7125], thisio: ['Θησείο', 37.975, 23.718], petralona: ['Πετράλωνα', 37.968, 23.711], koukaki: ['Κουκάκι', 37.964, 23.724],
  makrygianni: ['Μακρυγιάννη', 37.968, 23.7285], mets: ['Μετς', 37.966, 23.7365], neoskosmos: ['Νέος Κόσμος', 37.958, 23.728], pangrati: ['Παγκράτι', 37.969, 23.747], vyronas: ['Βύρωνας', 37.96, 23.753], kesariani: ['Καισαριανή', 37.968, 23.765],
  ilisia: ['Ιλίσια', 37.977, 23.756], zografou: ['Ζωγράφου', 37.976, 23.77], goudi: ['Γουδή', 37.983, 23.771], ampelokipi: ['Αμπελόκηποι', 37.988, 23.76], gyzi: ['Γκύζη', 37.9895, 23.75], kypseli: ['Κυψέλη', 38, 23.74], agpanteleimonas: ['Άγιος Παντελεήμονας', 37.9975, 23.7255],
  patisia: ['Πατήσια', 38.015, 23.733], sepolia: ['Σεπόλια', 38.003, 23.713], kolonos: ['Κολωνός', 37.993, 23.713], votanikos: ['Βοτανικός', 37.983, 23.703], kallithea: ['Καλλιθέα', 37.956, 23.702], neasmyrni: ['Νέα Σμύρνη', 37.945, 23.714], faliro: ['Παλαιό Φάληρο', 37.932, 23.7],
  piraeus: ['Πειραιάς', 37.943, 23.647], nikaia: ['Νίκαια', 37.966, 23.647], alimos: ['Άλιμος', 37.911, 23.723], glyfada: ['Γλυφάδα', 37.865, 23.753],
}).map(([key, [name, lat, lon]]) => ({ key, name, lat, lon, x: G.toX(lon), z: G.toZ(lat) }));
const HOOD = 1500, ROUND = 600; // metres: further from every middle there is no name; and how far to each side one reaches who gives only a name
const ATHENS = [23.6855, 37.9475, 23.792, 38.0342];
const hoodOf = (x, z) => { let best = null, d = HOOD; for (const h of HOODS) { const l = hypot(h.x - x, h.z - z); if (l < d) (d = l), (best = h); } return best?.name || '–'; };

/** What was asked for, as west, south, east, north. */
export function boxOf(place) {
  if (place === 'athens') return ATHENS;
  const h = HOODS.find((o) => o.key === place || o.name === place), box = String(place).split(',').map(Number);
  if (h) return [G.toLon(h.x - ROUND), G.toLat(h.z + ROUND), G.toLon(h.x + ROUND), G.toLat(h.z - ROUND)];
  if (box.length === 4 && box.every(Number.isFinite) && box[0] < box[2] && box[1] < box[3]) return box;
  throw new Error(`where is ${place}? ${HOODS.map((o) => o.key).join(' ')}, athens or west,south,east,north`);
}

// ---------------------------------------------------------------- where photos come from
/** A photo as the rest of this file knows it. way: degrees from north, or null; wide: degrees of the street in it; id: with the site before it, so that it can be found again. */
const panoramax = (f) => {
  const p = f.properties, [lon, lat] = f.geometry.coordinates;
  return { id: `panoramax:${f.id}`, x: G.toX(lon), z: G.toZ(lat), way: p['view:azimuth'] ?? null, wide: p['pers:interior_orientation']?.field_of_view || 65, on: p.datetime.slice(0, 10), url: f.assets.sd.href };
};
const token = () => { try { return fs.readFileSync(TOKEN, 'utf8').trim(); } catch { return ''; } };
async function got(url, headers = {}) {
  for (let k = 0; ; k++) {
    const r = await fetch(url, { headers: { 'User-Agent': AGENT, ...headers }, signal: AbortSignal.timeout(90_000) }).catch((e) => ({ ok: false, status: e.name, headers: new Headers() }));
    if (r.ok) return r;
    if ((r.status >= 400 && r.status < 500 && r.status !== 429) || k === 3) throw Object.assign(new Error(`${new URL(url).host} answers ${r.status}`), { status: r.status });
    await new Promise((ok) => setTimeout(ok, 1000 * (Number(r.headers.get('retry-after')) || 2 ** k * 2)));
  }
}
const asked = async (url, headers) => (await got(url, headers)).json();
/** Two at a time: these are sites that people run for nothing. */
async function gently(list, work) {
  const left = [...list];
  await Promise.all([0, 1].map(async () => { while (left.length) await work(left.shift()); }));
}
const newest = (found) => [...found.values()].sort((a, b) => (a.on < b.on ? 1 : a.on > b.on ? -1 : a.id < b.id ? -1 : 1));
/** All photos that Panoramax has in a box. A box that is full, or too much for it to answer, is asked for in quarters. */
export async function fromPanoramax(box, ask = (b) => asked(`https://api.panoramax.xyz/api/search?bbox=${b.join()}&limit=${FULL}`)) {
  const found = new Map();
  const take = async (b, deep = 0) => {
    const list = await ask(b).catch((err) => { if (deep > 5 || (err.status >= 400 && err.status < 500)) throw err; return null; });
    if (list && (list.features.length < FULL || deep > 5)) return list.features.map(panoramax).forEach((p) => found.set(p.id, p));
    const x = (b[0] + b[2]) / 2, y = (b[1] + b[3]) / 2;
    for (const q of [[b[0], b[1], x, y], [x, b[1], b[2], y], [b[0], y, x, b[3]], [x, y, b[2], b[3]]]) await take(q, deep + 1);
  };
  await take(box);
  return newest(found);
}

/** The fields of a protocol buffer: [number, value]. Whole numbers are BigInt, since the ids of photos may be longer than a double can count. */
function* fields(b) {
  let i = 0;
  const number = () => { let v = 0n, s = 0n, c; do (c = b[i++]), (v |= BigInt(c & 127) << s), (s += 7n); while (c > 127); return v; };
  while (i < b.length) {
    const k = Number(number()), w = k & 7;
    if (w === 0) { yield [k >> 3, number()]; continue; }
    const n = w === 2 ? Number(number()) : w === 5 ? 4 : 8;
    yield [k >> 3, b.subarray(i, (i += n))];
  }
}
const numbers = (b) => { const out = []; for (let i = 0; i < b.length; ) { let v = 0, s = 1, c; do (c = b[i++]), (v += (c & 127) * s), (s *= 128); while (c > 127); out.push(v); } return out; }, zigzag = (v) => (v % 2 ? -(v + 1) / 2 : v / 2);
/** The photos in one of Mapillary's tiles (Mapbox vector tiles, layer `image`). */
export function* fromTile(buf, tx, ty) {
  for (const [f, layer] of fields(buf)) {
    if (f !== 3) continue;
    const all = [...fields(layer)], of = (k) => all.filter((q) => q[0] === k).map((q) => q[1]);
    if (String(of(1)[0]) !== 'image') continue;
    const keys = of(3).map(String), values = of(4).map((v) => { const [[kind, x] = []] = fields(v); return kind === 3 ? x.readDoubleLE() : kind === 2 ? x.readFloatLE() : x; }), size = Number(of(5)[0] ?? 4096n);
    for (const one of of(2)) {
      const p = {}, parts = Object.fromEntries(fields(one)), tags = numbers(parts[2]), [, x, y] = numbers(parts[4]).map(zigzag);
      for (let k = 0; k < tags.length; k += 2) p[keys[tags[k]]] = values[tags[k + 1]];
      const lon = ((tx + x / size) / 2 ** ZOOM) * 360 - 180, lat = (Math.atan(Math.sinh(PI * (1 - (2 * (ty + y / size)) / 2 ** ZOOM))) * 180) / PI, at = Number(p.captured_at);
      // some cameras do not know what year it is
      yield { id: `mapillary:${p.id}`, x: G.toX(lon), z: G.toZ(lat), way: p.compass_angle === undefined ? null : Number(p.compass_angle), wide: Number(p.is_pano) ? 360 : 65, on: at > Date.UTC(2005) && at < Date.now() ? new Date(at).toISOString().slice(0, 10) : '' };
    }
  }
}
/** All photos that Mapillary has in a box, from the tiles that its own map is drawn from: its search by box answers "none" for any place to a token that may not read photos. The tiles are kept, a few megabytes each. */
async function fromMapillary(box, dir, fresh) {
  const n = 2 ** ZOOM, tx = (lon) => Math.floor(((lon + 180) / 360) * n), ty = (lat) => Math.floor(((1 - Math.asinh(Math.tan((lat * PI) / 180)) / PI) / 2) * n), found = new Map(), tiles = [];
  for (let x = tx(box[0]); x <= tx(box[2]); x++) for (let y = ty(box[3]); y <= ty(box[1]); y++) tiles.push([x, y]);
  fs.mkdirSync(path.join(dir, 'tiles'), { recursive: true });
  await gently(tiles, async ([x, y]) => {
    const file = path.join(dir, 'tiles', `${x}-${y}.mvt`);
    // the tiles take the token in the address only; `got` never shows one
    if (fresh || !fs.existsSync(file)) fs.writeFileSync(file, Buffer.from(await (await got(`https://tiles.mapillary.com/maps/vtp/mly1_public/2/${ZOOM}/${x}/${y}?access_token=${encodeURIComponent(token())}`)).arrayBuffer()));
    const [w, s, e, north] = [G.toX(box[0]), G.toZ(box[1]), G.toX(box[2]), G.toZ(box[3])];
    for (const p of fromTile(fs.readFileSync(file), x, y)) if (p.x >= w && p.x <= e && p.z <= s && p.z >= north) found.set(p.id, p);
  });
  return newest(found);
}
/** A photo with the address of its picture, and with the place and direction that Mapillary's reconstruction found, if it did: a phone or a camera on a car is often wrong about both, and the tiles have only what it said. */
async function looked(p) {
  if (p.url) return p;
  const r = await asked(`https://graph.mapillary.com/${p.id.split(':')[1]}?fields=computed_geometry,computed_compass_angle,camera_parameters,camera_type,width,height,thumb_2048_url,thumb_original_url`, { Authorization: `OAuth ${token()}` }).catch((e) => { throw new Error(`Mapillary does not hand out ${p.id}: ${e.message}. Is it the client token in ${TOKEN}, and may the application read?`); });
  const round = r.camera_type === 'spherical' || r.camera_type === 'equirectangular', [lon, lat] = r.computed_geometry?.coordinates || [], focal = r.camera_parameters?.[0], url = round ? r.thumb_original_url : r.thumb_2048_url;
  if (!url) throw new Error(`Mapillary has no picture for ${p.id}`);
  return { ...p, url, round, ...(lon && { x: G.toX(lon), z: G.toZ(lat) }), way: r.computed_compass_angle ?? p.way, wide: round ? 360 : focal ? (2 * Math.atan(r.width / max(r.width, r.height) / 2 / focal) * 180) / PI : p.wide };
}

// ---------------------------------------------------------------- the houses of the game
/** Every wall of the houses in a box (west, south, east, north), in a net that is quick to ask. */
export function wallsIn(box, spare = SEES + 20) {
  const [x0, x1] = [G.toX(box[0]) - spare, G.toX(box[2]) + spare], [z0, z1] = [G.toZ(box[3]) - spare, G.toZ(box[1]) + spare], net = new G.Hash(20), seen = new Set();
  for (const map of ['map', 'south']) for (let i = Math.floor((x0 - G.X0) / G.CHUNK); i <= Math.floor((x1 - G.X0) / G.CHUNK); i++) for (let j = Math.floor((z0 - G.Z0) / G.CHUNK); j <= Math.floor((z1 - G.Z0) / G.CHUNK); j++) {
    const piece = `${i}_${j}`, f = inPublic(`${map}/c/${piece}.bin`);
    if (seen.has(piece) || !fs.existsSync(f)) continue;
    seen.add(piece);
    for (const h of houses(f, i, j)) h.rings[0].forEach((a, k) => {
      const b = h.rings[0][(k + 1) % h.rings[0].length], len = hypot(b[0] - a[0], b[1] - a[1]);
      if (len < 0.3) return;
      const wall = { house: `${piece}/${h.seed}`, style: h.style, levels: h.levels, ring: h.rings[0], a, b, len, n: [(a[1] - b[1]) / len, (b[0] - a[0]) / len], front: h.walls[k] === STREET };
      net.insert(min(a[0], b[0]), min(a[1], b[1]), max(a[0], b[0]), max(a[1], b[1]), wall);
    });
  }
  return net;
}
/** The first of these walls that a ray from x, z meets, and how far off that is. */
function meets(walls, x, z, dx, dz, far) {
  let best = null, d = far;
  for (const w of walls) {
    const ex = w.b[0] - w.a[0], ez = w.b[1] - w.a[1], c = dx * ez - dz * ex;
    if (abs(c) < 1e-9) continue;
    const px = w.a[0] - x, pz = w.a[1] - z, t = (px * ez - pz * ex) / c, u = (px * dz - pz * dx) / c;
    if (t > 0 && t < d && u >= 0 && u <= 1) (d = t), (best = w);
  }
  return best && { w: best, d };
}
/** Which fronts a photo shows, the largest first: the house, how far off it is, where it is in the picture (0 left edge, 1 right edge; more than 1 where a panorama begins again), what part of the picture's width it takes and how squarely one looks at it.
    A phone is a few metres out in a narrow street, so whoever stands in a house is put back into the street before it. onto(x, z): that place, or nothing. */
export function sights(photo, net, onto = () => null) {
  if (photo.way === null) return [];
  let { x, z, way, wide } = photo;
  let walls = net.query(x - SEES, z - SEES, x + SEES, z + SEES);
  for (const w of walls) if (G.pointInRing(x, z, w.ring)) { const to = onto(x, z); if (!to) return []; [x, z] = to; walls = net.query(x - SEES, z - SEES, x + SEES, z + SEES); break; }
  const n = max(1, round(wide / STEP)), by = new Map(), rays = Array.from({ length: n }, (_, k) => { const a = ((way + ((k + 0.5) / n - 0.5) * wide) * PI) / 180, d = [sin(a), -cos(a)]; return { d, hit: meets(walls, x, z, ...d, SEES) }; });
  // a panorama has no edge: it is gone through from where one wall ends, so that none is cut in two
  const first = wide < 360 ? 0 : max(0, rays.findIndex((r, k) => r.hit?.w !== rays.at(k - 1).hit?.w));
  for (let i = first; i < first + n; i++) {
    const { d: [dx, dz], hit } = rays[i % n], across = (i + 0.5) / n;
    if (!hit?.w.front) continue;
    const key = `${hit.w.house} ${hit.w.a}`, s = by.get(key) || by.set(key, { house: hit.w.house, style: hit.w.style, d: 1e9, from: across, to: across, rays: 0, square: 0 }).get(key);
    (s.d = min(s.d, hit.d)), (s.to = across), s.rays++, (s.square = max(s.square, abs(dx * hit.w.n[0] + dz * hit.w.n[1])));
  }
  return [...by.values()].map(({ rays, ...s }) => ({ ...s, part: rays / n })).sort((a, b) => b.part - a.part);
}
export const judged = (s) => s.d >= GOOD.near && s.d <= GOOD.far && s.square >= GOOD.slant && s.part >= 0.08;

// ---------------------------------------------------------------- how much there is
/** Photos per street and part of town. streets: { name, len, x, z } for each stretch, photos: with `street`, the number of its stretch, or -1. */
export function coverage(streets, photos) {
  const groups = { streets: new Map(), hoods: new Map() }, add = (m, k) => m.get(k) || m.set(k, { name: k, metres: 0, photos: 0, seen: new Set(), newest: '' }).get(k);
  const both = (s) => { const hood = hoodOf(s.x, s.z); return [add(groups.streets, `${s.name || '(no name)'}, ${hood}`), add(groups.hoods, hood)]; };
  for (const s of streets) for (const g of both(s)) g.metres += s.len;
  for (const p of photos) if (p.street >= 0) for (const g of both(streets[p.street])) { g.photos++; if (p.on > g.newest) g.newest = p.on; for (const s of p.sees) if (judged(s)) g.seen.add(s.house); }
  const rows = (m) => [...m.values()].map(({ seen, ...g }) => ({ ...g, fronts: seen.size, per100: g.metres ? (g.photos * 100) / g.metres : 0 })).sort((a, b) => (a.newest < b.newest ? 1 : a.newest > b.newest ? -1 : b.per100 - a.per100));
  return { streets: rows(groups.streets), hoods: rows(groups.hoods) };
}

/** As many photos as asked for, each time the one that adds the most houses. */
export function chosen(photos, n) {
  const left = photos.map((p) => ({ p, sees: p.sees.filter(judged) })), had = new Set(), out = [];
  while (out.length < n) {
    let best = null, most = 0;
    for (const o of left) { const worth = o.sees.reduce((s, q) => s + (had.has(q.house) ? 0 : 1 + q.part), 0); if (worth > most) (most = worth), (best = o); }
    if (!best) break;
    out.push(best.p), best.sees.forEach((s) => had.add(s.house));
  }
  return out;
}

// ---------------------------------------------------------------- what was seen
/** Notes: { house: 'piece/number' } or { along: [[lon, lat], [lon, lat]], side: 'left' or 'right' for whoever goes from the first to the second }, any of WORDS and LOOKS in src/world/seen.js, photos: [ids], on: the day they were taken,
    sure: what in the picture says that it is this house. The place that a phone gives can be a street away, so a note about one house needs a number or a sign, or neighbours in the same row that have one.
    Notes about houses, and about all fronts along a stretch that nobody has looked at one by one -> { piece: [[number, facts], ...] }. netOf(box): the walls there. */
export function table(notes, netOf = wallsIn) {
  const own = new Map(), along = new Map(), REACH = 14;
  for (const o of notes) {
    if (!o.photos?.length) throw new Error(`which photo says so? ${JSON.stringify(o)}`);
    if (o.house && !o.sure) throw new Error(`how do we know that it is ${o.house}?`);
    const look = lookOf(o), code = [packed(o), ...(look ? [look] : [])];
    if (o.house) own.set(o.house, code);
    if (!o.along) continue;
    const [p, q] = o.along.map(([lon, lat]) => [G.toX(lon), G.toZ(lat)]), l = hypot(q[0] - p[0], q[1] - p[1]), d = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], lon = o.along.map((k) => k[0]), lat = o.along.map((k) => k[1]);
    for (const w of netOf([min(...lon), min(...lat), max(...lon), max(...lat)]).query(min(p[0], q[0]) - REACH, min(p[1], q[1]) - REACH, max(p[0], q[0]) + REACH, max(p[1], q[1]) + REACH)) {
      const m = [(w.a[0] + w.b[0]) / 2 - p[0], (w.a[1] + w.b[1]) / 2 - p[1]], s = m[0] * d[0] + m[1] * d[1], side = m[1] * d[0] - m[0] * d[1]; // more than nothing: on the right
      const faces = abs(w.n[0] * d[1] - w.n[1] * d[0]) > 0.8;
      if (w.front && faces && s >= 0 && s <= l && abs(side) <= REACH && (!o.side || (o.side === 'right') === side > 0)) along.set(w.house, code);
    }
  }
  const out = {};
  for (const [house, code] of [...new Map([...along, ...own])].sort(([a], [b]) => (a < b ? -1 : 1))) { const [piece, seed] = house.split('/'); (out[piece] ??= []).push([Number(seed), ...code]); }
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const run = async () => {
    const [what, place, ...rest] = process.argv.slice(2), option = (k, or) => { const i = rest.indexOf(`--${k}`); return i < 0 ? or : rest.splice(i, 2)[1]; }, flag = (k) => { const i = rest.indexOf(`--${k}`); return i >= 0 && !!rest.splice(i, 1); };
    if (what === 'facts') {
      const made = table(JSON.parse(fs.readFileSync(here('tools/street-facts.json'), 'utf8')));
      fs.writeFileSync(here('src/cities/athens/street-facts.js'), `// Made by \`node tools/street-photos.mjs facts\` from tools/street-facts.json: [number of the house, facts], by piece of the map. src/world/seen.js says what they mean.\nexport const SEEN = ${JSON.stringify(made)};\n`);
      console.log(Object.values(made).flat().length, 'houses in', Object.keys(made).length, 'pieces,', JSON.stringify(made).length, 'bytes');
    } else if (['cover', 'list', 'get'].includes(what) && place) {
      const site = flag('panoramax') || !token() ? 'panoramax' : 'mapillary', fresh = flag('fresh'), since = option('since', ''), street = option('street', ''), n = Number(option('n', 20)), dir = path.resolve(option('to', here('data/raw/streets'))), box = boxOf(place), file = path.join(dir, `panoramax-${String(place).replace(/[^\p{L}\d.-]+/gu, '_')}.json`);
      fs.mkdirSync(dir, { recursive: true });
      let all;
      if (site === 'mapillary') all = await fromMapillary(box, dir, fresh);
      else if (!fresh && fs.existsSync(file)) all = JSON.parse(fs.readFileSync(file, 'utf8'));
      else fs.writeFileSync(file, JSON.stringify((all = await fromPanoramax(box))));
      const { everything } = await import('./dividers.mjs'), nav = everything(), net = wallsIn(box), [x0, x1, z0, z1] = [G.toX(box[0]), G.toX(box[2]), G.toZ(box[3]), G.toZ(box[1])];
      const onto = (x, z) => { const h = nav.nearest(x, z, 15, (e) => e.cls < 6); return h && [h.x, h.z]; }, streets = [], number = new Map();
      for (const e of nav.edges) { const [x, z] = e.pts[e.pts.length >> 1]; if (e.cls < 6 && x >= x0 && x <= x1 && z >= z0 && z <= z1) number.set(e, streets.push({ name: nav.names[e.name]?.[0], len: e.len, x, z }) - 1); }
      const photos = all.filter((p) => p.on >= since).map((p) => ({ ...p, sees: sights(p, net, onto), street: number.get(nav.nearest(p.x, p.z, 20, (e) => number.has(e))?.e) ?? -1 })).filter((p) => !street || streets[p.street]?.name === street);
      const line = (s) => `${s.house} ${s.d.toFixed(0)} m, ${round(s.from * 100)}-${round(s.to * 100)}%`, degrees = (p) => `${G.toLat(p.z).toFixed(5)},${G.toLon(p.x).toFixed(5)}`;
      console.log(`${site}: ${photos.length} photos, ${photos.filter((p) => p.way !== null).length} with a direction, ${photos.filter((p) => p.sees.some(judged)).length} with a front one can judge`);
      if (what === 'cover') {
        const { streets: S, hoods } = coverage(streets, photos), show = (rows) => rows.forEach((r) => console.log(`${r.newest || '-         '}  ${r.per100.toFixed(1).padStart(6)}  ${String(r.photos).padStart(6)}  ${String(r.fronts).padStart(6)}  ${String(round(r.metres)).padStart(6)}  ${r.name}`));
        console.log('\nnewest       /100 m  photos  fronts  metres'), show(hoods), console.log(), show(S.filter((r) => r.photos).slice(0, 60));
        const bare = S.filter((r) => !r.photos);
        console.log(`\n${bare.length} of ${S.length} streets have none, ${round(bare.reduce((s, r) => s + r.metres, 0) / 100) / 10} km`);
      } else {
        const ids = new Set(rest), pick = ids.size ? photos.filter((p) => ids.has(p.id)) : what === 'get' ? chosen(photos, n) : photos;
        if (what === 'get') {
          await gently([...pick.keys()], async (k) => {
            const p = await looked(pick[k]), to = path.join(dir, `${p.id.replace(':', '-')}.jpg`);
            if (!fs.existsSync(to)) fs.writeFileSync(to, Buffer.from(await (await got(p.url)).arrayBuffer()));
            pick[k] = { ...p, sees: sights(p, net, onto) };
          });
          // without the addresses: Mapillary's stop working after a while, and carry a key
          fs.writeFileSync(path.join(dir, 'fronts.json'), JSON.stringify(pick.map(({ url, ...p }) => ({ ...p, sees: p.sees.filter(judged) }))));
        }
        for (const p of pick) console.log(`${p.id}  ${p.on}  ${degrees(p)}  ${p.way === null ? 'no direction' : `${round(p.way)}°`}  ${streets[p.street]?.name || '-'}  | ${p.sees.filter(judged).map(line).join(' | ') || 'no front'}`);
      }
    } else console.log(fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\nimport')[0].replace(/^\/\/ ?/gm, ''));
  };
  await run().catch((e) => { console.error(e.message); process.exitCode = 1; });
}
