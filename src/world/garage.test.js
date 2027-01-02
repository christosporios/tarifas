// The small petrol stations in the middle of the city: the house behind the pumps really gets its open ground floor with the name over it, once, right behind them. CITY_ID=thessaloniki for those of Thessaloniki.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { ROADS } from '#here';
import { CHUNK, X0, Z0 } from '../../tools/geo.mjs';
import { inPublic } from '../../tools/whole.mjs';
import { plan } from '../game/stations.js';
import { word } from './written.js';

let said = [];
const ctx = new Proxy({}, { get: (t, k) => (k === 'fillText' ? (s) => said.push(s) : k === 'measureText' ? (s) => ({ width: s.length * 12 }) : String(k).startsWith('create') ? () => ({ addColorStop() {} }) : (t[k] ?? (() => {}))), set: (t, k, v) => ((t[k] = v), true) });
globalThis.ImageBitmap ??= class {};
globalThis.OffscreenCanvas ??= class { getContext() { return ctx; } transferToImageBitmap() { return new ImageBitmap(); } };
globalThis.fetch = async (url) => { const f = new URL(`../../public${new URL(url, 'http://localhost').pathname}`, import.meta.url); return existsSync(f) ? new Response(readFileSync(f)) : new Response(null, { status: 404 }); };
const { work } = await import('./chunk.worker.js'), ask = (m) => new Promise((ok) => work(m, ok));

const bytes = (f) => { const b = readFileSync(inPublic(f)); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); };

test('each has its front in the house behind it', async () => {
  await ask({ type: 'init', height: bytes('map/height.bin'), look: true, squares: 3, fine: true });
  for (const type of ['south', 'dytika']) if (existsSync(inPublic(`${type}/height.bin`))) work({ type, height: bytes(`${type}/height.bin`) });
  const painted = new Map(); // piece of the map: how many of them it has
  for (const s of ROADS.fuel.map(plan).filter((q) => q.front && !q.there)) {
    const [x, z] = s.at(0, s.back), near = new Set([-30, 0, 30].flatMap((a) => [-30, 0, 30].map((c) => `${Math.floor((x + a - X0) / CHUNK)}_${Math.floor((z + c - Z0) / CHUNK)}`))); // the house may belong to the piece beside this one
    for (const k of near) if (!painted.has(k)) {
      const [i, j] = k.split('_').map(Number), from = ['dytika', 'south', 'map'].find((f) => existsSync(inPublic(`${f}/c/${k}.bin`)));
      said = [];
      const { error } = from ? await ask({ type: 'detail', from, i, j }) : {};
      assert.ok(!error, error);
      painted.set(k, said.filter((t) => t === word('ΟΧΙ ΒΕΡΕΣΕ', 'NO CREDIT')).length); // a picture is painted once in a piece, however often it hangs there
    }
    assert.ok([...near].some((k) => painted.get(k)), `nothing behind the pumps at ${Math.round(s.x)}, ${Math.round(s.z)}`);
  }
});
