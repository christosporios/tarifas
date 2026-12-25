// Cuts the map of public/map into the pieces that a page loads while somebody drives: src/game/pieces.js says which there are. Before the site is built, and before `npm run dev`.
// The whole map stays where it is: this, the city server, the tests and the big map in /admin read it from there, and whoever makes it need not know of any pieces.
//   usage: node tools/pieces.mjs
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';

const at = (f) => new URL(f, import.meta.url), read = (f) => JSON.parse(readFileSync(at(`../public/map/${f}.json`), 'utf8'));
Object.assign(globalThis, { localStorage: { getItem: () => null, setItem() {} }, matchMedia: () => ({ matches: false }), location: new URL('http://localhost/?q=light') }); // some of what is read here thinks it is in a page
const { Flow } = await import('../src/game/flow.js'), { LONG, square, toSteps } = await import('../src/game/pieces.js'), { Nav } = await import('../src/game/nav.js');
const { fromSteps } = await import('./geo.mjs'), { FAR } = await import('../src/world/gone.js'), { LOW } = await import('../src/world/known.js'), { pack: packed, large, upTo } = await import('../src/world/far.js');
const { dressed } = await import('../src/street/xmas.js'), { closing } = await import('../src/game/shut.js'), { SPOTS } = await import('../src/game/check.js');

const dm = (v) => Math.round(v * 10), mm = (v) => Math.round(v * 1000) / 1000;
/** A list by whatever `key` says about each. */
function by(list, key) {
  const out = new Map();
  for (const v of list) { const k = key(v); out.has(k) ? out.get(k).push(v) : out.set(k, [v]); }
  return out;
}

/** Puts a file with the others, and what is in it into its name: a page that was open before the map changed finds what it knows of, or nothing, but never something else. Returns that part of the name. */
function put(files, name, v) {
  const mark = createHash('sha1').update(v instanceof Uint8Array ? v : JSON.stringify(v)).digest('hex').slice(0, 6);
  files.set(`${name}.${mark}`, v);
  return mark;
}

/** The files, by name. nav: all of the map, as Nav reads it. g, p, halts: graph.json, places.json and stops.json. */
export function cut(g, p, halts) {
  const nav = new Nav().read(g, p).serve(halts), flow = new Flow(nav, 0), files = new Map(), of = (n) => nav.names[n]?.[0];
  flow.leads(nav.edges[0], 1), flow.reach(nav.edges[0], 1); // works them out for all
  const numbers = (l) => [...new Set(l)].sort((a, b) => a - b), named = (l) => { const all = numbers(l); return [toSteps(all), all.map((n) => nav.names[n][0]), all.map((n) => nav.names[n][1])]; };
  const bits = (e, has) => (has(e.i) ? 1 : 0) + (has(-1 - e.i) ? 2 : 0);

  /** Some of the streets, in columns. */
  const pack = (list) => {
    const nodes = numbers(list.flatMap((e) => [e.a, e.b])), at = new Map(nodes.map((n, k) => [n, k])), N = nodes.map((n) => nav.nodes[n]);
    const names = numbers(list.map((e) => e.name)), raw = list.map((e) => g.edges[e.i]), sides = list.map((e, k) => e.sides.map((P, m) => P && raw[k][12].slice(m * 4, m * 4 + 4)));
    const col = (f) => list.map((e, k) => f(e, raw[k]));
    return {
      names: named(names),
      n: toSteps(nodes), x: toSteps(N.map((n) => dm(n.x))), z: toSteps(N.map((n) => dm(n.z))), w: N.map((n) => dm(n.hw)), deg: N.map((n) => n.deg || 0),
      lights: N.flatMap((n, k) => (n.cl ? [[k, n.cl, n.axis, n.cross ? 1 : 0, ...(n.split ? [n.split] : [])]] : [])),
      i: toSteps(list.map((e) => e.i)), a: col((e) => at.get(e.a)), b: col((e) => at.get(e.b) - at.get(e.a)), cls: col((e) => e.cls), name: col((e) => names.indexOf(e.name)), one: col((e) => e.one), hw: col((e, r) => r[5]),
      speed: col((e) => e.speed), main: col((e) => e.main), lanes: col((e) => e.lanes), walk: col((e, r) => r[10] ?? 15), park: col((e, r) => r[11] || 0), own: col((e, r) => r[13] || 0),
      bends: col((e, r) => r[9].length / 2 - 2), p: raw.flatMap((r) => r[9].slice(2, -2).map((v, k) => v - r[9][k])),
      has: sides.map(([a, b]) => (a ? 1 : 0) + (b ? 2 : 0)), sides: sides.flat(2).filter((v) => v !== null),
      up: list.flatMap((e, k) => (e.up ? [[k, ...e.up.map((v) => Math.round(v * 100))]] : [])),
      stops: list.flatMap((e, k) => Object.entries(e.stop || {}).map(([dir, o]) => [k, +dir, mm(o.s), o.cl, o.ph])),
      open: col((e) => bits(e, (k) => flow.open.has(k))),
      far: flow.far.map((far) => { const all = list.flatMap((e, k) => [e.i, -1 - e.i].flatMap((key, back) => (far.get(key) ? [[k, back, Math.ceil(far.get(key))]] : []))); return [toSteps(all.map((r) => r[0])), all.map((r) => r[1]), all.map((r) => r[2])]; }),
      halts: list.flatMap((e, k) => [e.i, -1 - e.i].flatMap((key, back) => (nav.halts.get(key) || []).map((h) => [k, back, dm(back ? e.len - h.s : h.s), dm(h.x), dm(h.z), (h.bus ? 1 : 0) + (h.wired ? 2 : 0)]))),
    };
  };

  // what is known by its number or its name, wherever the cab is
  const first = new Set([...closing(nav), ...dressed(nav), ...SPOTS.map((_, n) => nav.checks.place(0, n, 0, 0)?.e).filter(Boolean)]), at = [];
  for (const { rail } of nav.trams?.lines || []) for (let s = 0; s < rail.len; s += 2) { // its poles stand clear of these (src/world/tram.js), all along the line
    const [x, z] = rail.at(s, at);
    for (const { e } of nav.hash.query(x - 24, z - 24, x + 24, z + 24)) if (e.cls < 5 && !first.has(e) && nav.nearest(x, z, e.hw + 12, (q) => q === e)) first.add(e);
  }
  const mid = (e) => nav.at(e, e.len / 2), wide = (e) => e.cls < 4 || e.len > LONG, rest = nav.edges.filter((e) => !first.has(e)), index = {};
  for (const [kind, list] of [['wide', rest.filter(wide)], ['side', rest.filter((e) => !wide(e))]]) {
    const all = by(list, (e) => square(kind, ...mid(e)));
    index[kind] = [...all].map(([k, l]) => [k, put(files, `${kind}/${k}`, pack(l))]);
  }
  // [name, number, x, z, street, x and z of the door], those in through streets first: beginners are not sent into the side streets
  const doors = by(nav.places.addresses, (a) => square('doors', a[2] / 10, a[3] / 10));
  index.doors = [...doors].map(([k, l]) => {
    const [big, small] = [true, false].map((v) => l.filter((a) => nav.edges[a[4]].cls < 4 === v)), all = [...big, ...small], names = numbers(all.map((a) => a[0]));
    const mark = put(files, `doors/${k}`, { names: named(names), big: big.length, name: all.map((a) => names.indexOf(a[0])), no: all.map((a) => a[1]), x: toSteps(all.map((a) => a[2])), z: toSteps(all.map((a) => a[3])), e: toSteps(all.map((a) => a[4])), px: all.map((a) => a[5] - a[2]), pz: all.map((a) => a[6] - a[3]) });
    return [k, mark, big.length, all.length];
  });
  const sights = put(files, 'sights', { names: named(p.landmarks.map((l) => l[3])), landmarks: p.landmarks, churches: p.churches });
  files.set('first', {
    edges: nav.edges.length, nodes: nav.nodes.length, named: new Set(nav.edges.filter((e) => e.main && e.name > 0 && e.cls < 5).map((e) => e.name)).size,
    index, sights, boundary: g.boundary, tram: g.tram && { ...g.tram, gates: nav.gates, over: [] }, famous: nav.places.famous, streets: pack([...first].sort((a, b) => a.i - b.i)),
  });
  return files;
}

/** The famous buildings: those of the map, and those that came after it (tools/more.mjs) in place of one of the same name. */
export function famous(old, more) {
  const near = (a, b) => a.name === b.name && Math.hypot(a.x - b.x, a.z - b.z) < 60, all = [...old.filter((l) => !more.some((m) => near(m, l))), ...more], files = new Map();
  return files.set('landmarks', all.map((l, k) => [l.name, l.x, l.y, l.z, l.win, l.seen || (l.y > 140 || l.name === 'Χίλτον' ? 9999 : 0), l.solid, l.signs, put(files, `landmarks/${k}`, l.parts)]));
}
/** The houses far away: src/world/far.js. all, groups: far.bin and far.json. */
export function houses(all, groups) {
  const files = new Map(), first = [], index = [], high = new Map(), out = new Set(FAR); // out: famous buildings stand there now
  for (let i = 0, k = 0; i < LOW.length; i += 2) high.set((k += LOW[i]), LOW[i + 1] * 10);
  for (const [k, [from, count]] of groups.entries()) {
    const list = Array.from({ length: count }, (_, i) => from + i).filter((i) => !out.has(i)).map((i) => Object.assign([...all.subarray(i * 8, i * 8 + 8)], high.has(i) && { 5: high.get(i) })), n = list.length;
    const [xs, zs] = [0, 1].map((j) => list.map((b) => b[j])), [x0, x1] = [Math.min(...xs), Math.max(...xs)], [z0, z1] = [Math.min(...zs), Math.max(...zs)];
    for (const b of list) (b[0] -= x0), (b[1] -= z0);
    list.sort((a, b) => large(b) - large(a));
    const [some, ...more] = [0, 1, 2].map((l) => packed(list.slice(upTo(n, l - 1), upTo(n, l))));
    first.push(some);
    index.push([x0, z0, x1, z1, n, ...more.map((v, l) => put(files, `far/${k}_${l + 1}`, v))]);
  }
  return files.set('far', index).set('far.bin', Buffer.concat(first));
}

if (process.argv[1] === import.meta.filename) {
  const began = performance.now(), to = at('../public/pieces/'), far = readFileSync(at('../public/map/far.bin')), more = JSON.parse(readFileSync(at('../src/world/more.json'), 'utf8'));
  for (const l of more) for (const p of l.parts) p[8].forEach(fromSteps);
  const files = [...cut(read('graph'), read('places'), read('stops')), ...famous(read('landmarks'), more), ...houses(new Int16Array(far.buffer, far.byteOffset, far.length / 2), read('far'))];
  rmSync(to, { recursive: true, force: true });
  let sum = 0;
  for (const [name, v] of files) {
    const plain = v instanceof Uint8Array, path = new URL(name + (!plain ? '.json' : name.endsWith('.bin') ? '' : '.bin'), to), what = plain ? v : JSON.stringify(v);
    mkdirSync(new URL('.', path), { recursive: true });
    writeFileSync(path, what);
    sum += what.length;
  }
  console.log(`${files.length} pieces, ${Math.round(sum / 1024)} KB, in ${((performance.now() - began) / 1000).toFixed(1)} s`);
}
