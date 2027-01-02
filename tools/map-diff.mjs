// What a change of the map does, for whoever reads the pull request: the files themselves are one line of numbers each.
//   usage: node tools/map-diff.mjs [old: main] [new: the files here] [--svg changes.svg]
// It prints Markdown. With --svg also a drawing: with several cities one for each, changes-patra.svg.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { CHUNK } from './grid.mjs';

const ROOT = new URL('..', import.meta.url), MOST = 25; // rows of a list: a new city would be thousands
const SHIFT = 12; // metres that a street may move and still be the same one
const NEAR = 5; // metres that a light may move and still be the same one

const hypot = ([ax, az, bx, bz]) => Math.hypot(bx - ax, bz - az) / 10;
/** Street by street the numbers and the ends change whenever somebody puts in a junction. What stays is each straight bit between two points, so those are compared. */
function bits({ names, edges }) {
  const out = new Map();
  for (const [, , cls, name, one, hw, speed, , lanes, flat, walk = 15, park = 0, ...rest] of edges) for (let k = 2; k < flat.length; k += 2) {
    const at = flat.slice(k - 2, k + 2), turned = at[0] > at[2] || (at[0] === at[2] && at[1] > at[3]);
    if (turned) at.push(...at.splice(0, 2));
    out.set(at.join(), { at, name: names[name]?.[0] || '', cls, one: one ? (turned ? -1 : 1) : 0, wide: hw / 5, speed, lanes, walk: walk / 10, rest: JSON.stringify([park, rest]) });
  }
  return out;
}
const says = {
  name: () => 'renamed', cls: () => 'another kind of street', one: (a, b) => (!b ? 'two-way now' : a ? 'one-way the other way round' : 'one-way now'), wide: (a, b) => (b > a ? 'wider' : 'narrower'),
  speed: (a, b) => `${a} → ${b} km/h`, lanes: (a, b) => `lanes ${a} → ${b}`, walk: (a, b) => (b > a ? 'wider pavement' : 'narrower pavement'), rest: () => 'parking, sides or tracks',
};
/** The bit of the same street that this one has been, or has become, if it was only moved a little: `far` metres, and `way` is -1 where the two are written down from opposite ends. */
function beside({ at: [ax, az, bx, bz] }, others = []) {
  const x = (ax + bx) / 2, z = (az + bz) / 2, ux = bx - ax, uz = bz - az, most = SHIFT * 10;
  let best = null;
  for (const of of others) {
    const [cx, cz, dx, dz] = of.at, vx = dx - cx, vz = dz - cz, vv = vx * vx + vz * vz, t = Math.max(0, Math.min(1, ((x - cx) * vx + (z - cz) * vz) / vv || 0)), far = Math.hypot(x - cx - t * vx, z - cz - t * vz);
    if (far > most || (best && far >= best.far)) continue;
    const cos = (ux * vx + uz * vz) / Math.sqrt((ux * ux + uz * uz) * vv);
    if (Math.abs(cos) > 0.9) best = { of, far, way: Math.sign(cos) };
  }
  return best && { ...best, far: best.far / 10 };
}
function lights({ nodes, edges, names }) {
  const at = new Map();
  for (const [a, b, , name] of edges) for (const n of [a, b]) if (nodes[n][2] && names[name]?.[0]) (at.get(n) ?? at.set(n, new Set()).get(n)).add(names[name][0]);
  return nodes.flatMap(([x, z, group], n) => (group ? [{ x: x / 10, z: z / 10, name: [...(at.get(n) || [])].sort().join(' × ') || 'no name' }] : []));
}
/** What is in `a` and has nothing like it in `b`. */
function without(a, b) {
  const cell = (v) => Math.floor(v / NEAR), all = new Map();
  for (const l of b) { const k = `${cell(l.x)},${cell(l.z)}`; (all.get(k) ?? all.set(k, []).get(k)).push(l); }
  return a.filter((l) => ![-1, 0, 1].some((i) => [-1, 0, 1].some((j) => all.get(`${cell(l.x) + i},${cell(l.z) + j}`)?.some((o) => Math.hypot(o.x - l.x, o.z - l.z) <= NEAR))));
}
const count = (list) => { const by = new Map(); for (const k of list) by.set(k, (by.get(k) || 0) + 1); return by; };
const minus = (a, b) => [...a].flatMap(([k, n]) => (n > (b.get(k) || 0) ? [[k, n - (b.get(k) || 0)]] : []));

/** One map out of the sheets of a city, as `both` in src/game/sheets.js does it: of a sheet whose centre is another one that would make nothing, and here the old one may be like that. */
export function joined(sheets) {
  const all = { names: [], nodes: [], edges: [], addresses: [], landmarks: [], churches: [], stops: [] };
  for (const { graph: g, places: p, stops } of sheets) {
    for (const k of ['names', 'nodes', 'edges']) for (const v of g?.[k] || []) all[k].push(v);
    for (const [i, t] of g?.now?.nodes || []) all.nodes[i] = t;
    for (const [i, t] of g?.now?.edges || []) all.edges[i] = t;
    for (const k of ['addresses', 'landmarks', 'churches']) for (const v of p?.[k] || []) all[k].push(v);
    for (const v of stops || []) all.stops.push(v);
  }
  return all;
}
/** What is different between two of them. */
export function compare(was, is) {
  const A = bits(was), B = bits(is), streets = new Map(), drawn = [];
  const add = (what, name, b) => { const k = JSON.stringify([what, name]), s = streets.get(k) ?? streets.set(k, { what, name, metres: 0 }).get(k); s.metres += hypot(b.at); return s; };
  const only = (X, Y) => Map.groupBy([...X].filter(([k]) => !Y.has(k)).map(([, v]) => v), (v) => v.name), gone = only(A, B), fresh = only(B, A);
  for (const [k, b] of B) {
    const shift = A.has(k) ? null : beside(b, gone.get(b.name)), a = A.get(k) || shift?.of, other = a && Object.keys(says).filter((f) => a[f] !== b[f] && f !== 'one');
    if (!a) { add('new', b.name, b), drawn.push([b.at, 'new']); continue; }
    if (shift) { const s = add('moved', b.name, b); s.far = Math.max(s.far || 0, shift.far); }
    if (a.one * (shift?.way ?? 1) !== b.one) add(says.one(a.one, b.one), b.name, b), other.push('one');
    other.forEach((f) => f !== 'one' && add(says[f](a[f], b[f]), f === 'name' ? `${a.name || 'no name'} → ${b.name || 'no name'}` : b.name, b));
    if (shift || other.length) drawn.push([b.at, 'changed']);
  }
  for (const [name, list] of gone) for (const a of list) if (!beside(a, fresh.get(name))) add('gone', name, a), drawn.push([a.at, 'gone']);
  const l = [was, is].map((m) => lights(m)), named = (m) => count([...m.landmarks.map((l) => `${l[0]} (${l[2]})`), ...m.churches.map((c) => `${c[3] || 'no name'} (church)`)]);
  const [pa, pb] = [was, is].map(named), rows = (m, of) => count(of(m).map((r) => JSON.stringify(r))), homes = (m) => m.addresses.map(([name, number]) => [m.names[name]?.[0], number]), halts = (m) => m.stops.map(([, ...stop]) => stop); // without the number of the street
  const both = (of) => [[is, was], [was, is]].map(([x, y]) => minus(rows(x, of), rows(y, of)).reduce((n, [, k]) => n + k, 0));
  const known = new Set(is.edges.map((t) => t[9].join()));
  return {
    streets: [...streets.values()].filter((s) => s.metres >= 1).sort((a, b) => b.metres - a.metres), drawn, lights: { new: without(l[1], l[0]), gone: without(l[0], l[1]) },
    places: { new: minus(pb, pa).map(([k]) => k), gone: minus(pa, pb).map(([k]) => k) }, addresses: both(homes), stops: both(halts), all: B,
    renumbered: was.edges.filter((t, i) => { const k = t[9].join(); return known.has(k) && is.edges[i]?.[9].join() !== k; }).length,
  };
}

const list = (rows) => [...rows.slice(0, MOST).map((r) => `- ${r}`), ...(rows.length > MOST ? [`- and ${rows.length - MOST} more`] : [])];
const FEW = 8, LEAST = ['wider pavement', 'narrower pavement', 'moved', 'parking, sides or tracks']; // these last: a whole city has them at once, when its streets are laid anew
const plain = (s) => s.replace(/[\\`*_[\]<>@|#]/g, '\\$&'); // names come from OpenStreetMap, and this is read as Markdown
const long = (m) => (m >= 1000 ? `${(m / 1000).toFixed(1)} km` : `${Math.round(m)} m`);
export function told(city, d, files) {
  const out = [`### ${city}`, ''], part = (title, rows) => rows.length && out.push(`**${title}**`, '', ...list(rows), '');
  const of = (what) => d.streets.filter((s) => s.what === what), row = (s) => `${plain(s.name) || 'without a name'}, ${long(s.metres)}`, total = (l) => long(l.reduce((n, s) => n + s.metres, 0));
  for (const [what, title] of [['new', 'New streets'], ['gone', 'Streets that are gone']]) if (of(what).length) part(`${title}: ${total(of(what))}`, of(what).map(row));
  const how = [...Map.groupBy(d.streets.filter((s) => s.what !== 'new' && s.what !== 'gone'), (s) => s.what)].sort(([a], [b]) => LEAST.indexOf(a) - LEAST.indexOf(b)), far = (l) => Math.max(...l.map((s) => s.far));
  part('Streets that changed', how.map(([what, l]) => `${plain(what)}${what === 'moved' ? `, by ${far(l) < 0.5 ? 'less than half a metre' : `up to ${Math.round(far(l))} m`}` : ''}: ${total(l)}. ${l.slice(0, FEW).map(row).join('; ')}${l.length > FEW ? `; and ${l.length - FEW} more` : ''}`));
  for (const [what, title] of [['new', 'New lights'], ['gone', 'Lights that are gone']]) part(`${title}: ${d.lights[what].length}`, d.lights[what].map((l) => `${plain(l.name)} (${Math.round(l.x)}, ${Math.round(l.z)})`));
  part('New places', d.places.new.map(plain)), part('Places that are gone', d.places.gone.map(plain));
  const rest = [d.addresses.some(Boolean) && `addresses: ${d.addresses[0]} new, ${d.addresses[1]} gone`, d.stops.some(Boolean) && `bus stops: ${d.stops[0]} new or moved, ${d.stops[1]} gone or moved`,
    d.renumbered && `${d.renumbered} streets have another number: every page has to fetch their pieces anew`, files.squares.length && `squares (${CHUNK} m) with other houses, trees or ground: ${files.squares.length}`, files.others.length && `other files: ${files.others.join(', ')}`].filter(Boolean);
  part('Also', rest);
  if (out.length === 2) out.push('Nothing that this tool can see.', '');
  return out.join('\n');
}

const LOOKS = { new: ['#0a7d3c', ''], gone: ['#c2261c', '6 4'], changed: ['#c77700', ''] };
/** The changes from above, north at the top, with the streets around them. */
export function svg(d, squares, { x0, z0 }) {
  const boxes = squares.map(([i, j]) => [x0 + i * CHUNK, z0 + j * CHUNK]), pts = [...d.drawn.flatMap(([[ax, az, bx, bz]]) => [[ax / 10, az / 10], [bx / 10, bz / 10]]), ...[...d.lights.new, ...d.lights.gone].map((l) => [l.x, l.z]), ...boxes.flatMap(([x, z]) => [[x, z], [x + CHUNK, z + CHUNK]])];
  if (!pts.length) return null;
  let [l, t, r, b] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const [x, z] of pts) (l = Math.min(l, x)), (t = Math.min(t, z)), (r = Math.max(r, x)), (b = Math.max(b, z));
  (l -= 100), (t -= 100), (r += 100), (b += 100);
  const k = 900 / Math.max(r - l, b - t), W = Math.max(340, Math.round((r - l) * k)), H = Math.round((b - t) * k), X = (x) => ((x - l) * k).toFixed(1), Z = (z) => ((z - t) * k).toFixed(1);
  const path = (bits) => bits.map(([ax, az, bx, bz]) => `M${X(ax / 10)} ${Z(az / 10)}L${X(bx / 10)} ${Z(bz / 10)}`).join('');
  const seen = [...d.all.values()].filter(({ at: [ax, az, bx, bz], cls }) => cls < (k > 0.2 ? 6 : 4) && Math.max(ax, bx) / 10 > l && Math.min(ax, bx) / 10 < r && Math.max(az, bz) / 10 > t && Math.min(az, bz) / 10 < b);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H + 30}" width="${W}" height="${H + 30}" font-family="sans-serif" font-size="13"><rect width="100%" height="100%" fill="#fff"/>` +
    boxes.map(([x, z]) => `<rect x="${X(x)}" y="${Z(z)}" width="${(CHUNK * k).toFixed(1)}" height="${(CHUNK * k).toFixed(1)}" fill="#e8eefc"/>`).join('') +
    `<path d="${path(seen.map((s) => s.at))}" stroke="#b5b5b5" fill="none"/>` +
    Object.entries(LOOKS).map(([what, [colour, dash]]) => `<path d="${path(d.drawn.filter(([, w]) => w === what).map(([at]) => at))}" stroke="${colour}" stroke-width="3" stroke-dasharray="${dash}" fill="none"/>`).join('') +
    ['new', 'gone'].flatMap((what) => d.lights[what].map((p) => `<circle cx="${X(p.x)}" cy="${Z(p.z)}" r="5" fill="${what === 'new' ? LOOKS.new[0] : '#fff'}" stroke="${LOOKS[what][0]}" stroke-width="2"/>`)).join('') +
    `<g transform="translate(10 ${H + 20})">${Object.entries(LOOKS).map(([what, [colour]], i) => `<text x="${i * 75}" fill="${colour}">${what}</text>`).join('')}<text x="225" fill="#555">${long(r - l)} across</text></g></svg>\n`;
}

/** Everything of one city as it was in a commit, or as it is here. */
function read(rev, folders) {
  const get = (f) => { try { return JSON.parse(rev ? git('show', `${rev}:public/${f}.json`) : readFileSync(new URL(`public/${f}.json`, ROOT), 'utf8')); } catch (e) { if (e.status || e.code === 'ENOENT') return null; throw e; } }; // not there: a new city
  return joined(folders.map((f) => ({ graph: get(`${f}/graph`), places: get(`${f}/places`), stops: get(`${f}/stops`) })));
}
const git = (...a) => execFileSync('git', a, { cwd: ROOT, encoding: 'utf8', maxBuffer: 1e9, stdio: ['ignore', 'pipe', 'pipe'] });

if (process.argv[1] === import.meta.filename) {
  const args = process.argv.slice(2), at = args.indexOf('--svg'), [, file] = at < 0 ? [] : args.splice(at, 2), [old = 'main', now] = args;
  const from = git('merge-base', old, now || 'HEAD').trim(); // what others have done on main since then is not part of this change
  const files = [...git('diff', '--name-only', '--no-renames', from, ...(now ? [now] : []), '--', 'public').split('\n'), ...(now ? [] : git('ls-files', '-o', '--exclude-standard', '--', 'public').split('\n'))].flatMap((f) => /^public\/((?:[a-z]+\/)?(?:map|south|dytika|attica|levels))\/(.+)$/.exec(f)?.slice(1, 3) ? [/^public\/((?:[a-z]+\/)?(?:map|south|dytika|attica|levels))\/(.+)$/.exec(f).slice(1, 3)] : []);
  const by = Map.groupBy(files, ([folder]) => (folder.includes('/') ? folder.split('/')[0] : 'athens'));
  if (!by.size) console.log('The map is the same.');
  for (const [id, all] of [...by].sort()) {
    const folders = id === 'athens' ? ['map', 'south', 'dytika', 'attica'] : [`${id}/map`], { default: CITY } = await import(`../src/cities/${id}/city.js`);
    const d = compare(read(from, folders), read(now, folders)), squares = [...new Set(all.flatMap(([, f]) => /^c\/(-?\d+_-?\d+)\./.exec(f)?.[1] ?? []))].map((k) => k.split('_').map(Number));
    console.log(told(id, d, { squares, others: all.filter(([, f]) => !/^(c\/|(graph|places|stops)\.json$)/.test(f)).map(([folder, f]) => `${folder}/${f}`) }));
    const picture = file && svg(d, squares, CITY);
    if (picture) writeFileSync(by.size > 1 ? file.replace(/(\.svg)?$/, `-${id}.svg`) : file, picture);
  }
}
