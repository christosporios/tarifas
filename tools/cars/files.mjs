// The files that tools/cars.mjs and tools/bikes.mjs make, and what the page is told about them.
import { createHash } from 'node:crypto';
import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';

// metres to a sixteenth of a millimetre and so on: 28 bytes to a corner
const FORM = { position: [Int16Array, 8192], normal: [Int8Array, 127], color: [Uint16Array, 65535], surf: [Uint8Array, 1], hub: [Int16Array, 8192], lines: [Int16Array, 8192] };
/** One version in one file: how long its head is, the head, and what the head points to. What is in it is in its name, so that browsers can keep it for good and still get another one as soon as the drawing changes.
    more: what else its head says. */
export function write(id, level, more, { all, list }) {
  const blobs = [];
  let at = 0;
  const lay = (a) => { const b = Buffer.from(a.buffer, a.byteOffset, a.byteLength), o = at, gap = (4 - (b.length % 4)) % 4; blobs.push(b, Buffer.alloc(gap)), (at += b.length + gap); return [o, a.length]; };
  const corners = all.position.array.length / 3, surf = all.surf.array.map((v, i) => (i % 3 === 2 ? v : v * 255));
  const head = { ...more, n: corners, index: lay(corners > 65535 ? list : Uint16Array.from(list)), ...Object.fromEntries(Object.entries(FORM).map(([k, [T, scale]]) => [k, lay(T.from(k === 'surf' ? surf : all[k].array, (v) => Math.round(v * scale)))])) };
  const json = Buffer.from(JSON.stringify(head)), pad = (4 - (json.length % 4)) % 4, n = Buffer.alloc(4);
  n.writeUInt32LE(json.length + pad);
  const file = Buffer.concat([n, json, Buffer.alloc(pad, 32), ...blobs]);
  mkdirSync('public/cars', { recursive: true });
  for (const f of readdirSync('public/cars')) if (f.startsWith(`${id}.${level}.`)) rmSync(`public/cars/${f}`);
  writeFileSync(`public/cars/${id}.${level}.${createHash('sha1').update(file).digest('hex').slice(0, 6)}.bin`, file);
}
/** What the page asks for. From the folder, because each run may make only some of them. */
export function names() {
  const all = {};
  for (const f of readdirSync('public/cars')) { const [id, level, mark] = f.split('.'); (all[id] ??= [])[level] = mark; }
  writeFileSync('src/actors/baked.js', `// Made by tools/cars.mjs and tools/bikes.mjs: the marks in the names of the files in public/cars, the finest version first.\nexport const BAKED = {\n${Object.entries(all).sort().map(([id, marks]) => `  ${id.includes('-') ? `'${id}'` : id}: '${marks.join(' ')}',\n`).join('')}};\n`);
}
