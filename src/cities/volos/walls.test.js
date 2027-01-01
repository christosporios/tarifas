// A cab gets along every lane, past every wall that the game itself builds: also outlines that nobody sees, as one stood across the tolls of Patra on 30 December 2026. map.test.js only knows the houses of the map.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';

process.env.CITY_ID = 'volos'; // before anything asks which city it is: every test file is a process of its own
const at = (f) => new URL(`../../../public/${f}`, import.meta.url), open = (f) => readFileSync(at(f));

test('no wall stands in a lane', { skip: !existsSync(at('volos/map/graph.json')) && 'its map is not here yet' }, async () => {
  const since = performance.now(), says = (what) => console.log(`# walls: ${what} after ${Math.round((performance.now() - since) / 1000)} s`);
  // the worker that builds the map, without a page: its files come from the disk, and its canvas swallows everything
  const ctx = new Proxy({}, { get: (t, k) => (k === 'measureText' ? (s) => ({ width: s.length * 12 }) : `${String(k)}`.startsWith('create') ? () => ({ addColorStop() {} }) : (t[k] ?? (() => {}))), set: (t, k, v) => ((t[k] = v), true) });
  globalThis.ImageBitmap ??= class {};
  globalThis.OffscreenCanvas ??= class { getContext() { return ctx; } transferToImageBitmap() { return new ImageBitmap(); } };
  const { theGround } = await import('../../../tools/camber.mjs'), { makeHeight, Hash } = await import('../../../tools/geo.mjs'), { nav, base, sheet } = theGround(), H = makeHeight(base, sheet), real = globalThis.fetch;
  // public/volos/pieces is there only after a build. Without it the answer is a server's 404: anything else is asked for three times, with seconds between, for each of 1,151 pieces
  globalThis.fetch = async (u) => { const f = new URL(u, 'http://x').pathname.slice(1); return f.startsWith('volos/pieces/') && !existsSync(at(f)) ? new Response(null, { status: 404 }) : new Response(open(f)); };
  const { work } = await import('../../world/chunk.worker.js'), { Car } = await import('../../cab/drive.js'), ask = (m) => new Promise((ok) => work(m, ok)), walls = new Hash(12);
  let count = 0;
  const add = ([a, b, c, d, top]) => (count++, walls.insert(Math.min(a, c), Math.min(b, d), Math.max(a, c), Math.max(b, d), [a, b, c, d, top]));
  await ask({ type: 'init', height: new Uint8Array(open('volos/map/height.bin')).buffer, look: true, squares: 3, fine: true });
  for (const f of readdirSync(at('volos/map/c'))) {
    const [i, j] = f.split(/[_.]/).map(Number), { r, error } = await ask({ type: 'base', i, j }), col = r?.bld?.col ?? [];
    assert.ok(!error, `${f}: ${error}`);
    for (let k = 0; k < col.length; k += 5) add(col.slice(k, k + 5));
  }
  globalThis.fetch = real;
  for (const l of JSON.parse(open('volos/map/landmarks.json'))) for (const w of l.solid ?? []) add([...w, 1e3]);
  says(`${count} walls`);
  assert.ok(count > 100_000, `${count} walls`);

  const car = new Car({ H, around: () => [{ walls }] }, null), shut = [];
  let lanes = 0;
  const hits = (e, s, dir, off) => { const [x, z, dx, dz] = nav.at(e, s, dir); car.place(x - dz * off, z + dx * off, Math.atan2(dz, dx)), (car.v = 8), (car.hits.length = 0), car.collide([]); return car.hits.length > 0; };
  for (const e of nav.edges) if (e && e.cls < 6 && !e.up) for (const dir of e.one ? [1] : [1, -1]) for (const lane of e.fwd?.length ? e.fwd : [0]) {
    lanes++;
    // in a narrow lane the mirror may touch where the other cars drive, as long as there is a way past
    for (let s = 1; s < e.len - 1; s++) if (hits(e, s, dir, lane) && [0, -0.3, 0.3, -0.6, 0.6, -0.9, 0.9].every((off) => hits(e, s, dir, off))) { shut.push(`${nav.names[e.name]?.[0]} #${e.i} at ${nav.at(e, s).slice(0, 2).map(Math.round)}`); break; }
  }
  says(`${lanes} lanes`);
  assert.ok(lanes > 15_000, `${lanes} lanes`);
  assert.deepEqual(shut, []);
});
