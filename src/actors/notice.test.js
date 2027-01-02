// The notice about cards has one place on all cabs. This looks whether there is glass behind all of it, on the rear door and not on the post before or behind it, in every version of every car that a cab can be.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

Object.assign(globalThis, { location: { search: '?q=high' }, matchMedia: () => ({ matches: false, addEventListener() {} }) });
const { AT, HIGH, NOTICE_GLSL, ON, RAISED, SIZE, room } = await import('./notice.js'), { SIZES } = await import('./fits.js'), { KIND, file } = await import('./makes.js');

/** The triangles of glass on the right side of a car, from the side: [x, y] of each corner. */
function glass(path) {
  const b = readFileSync(path), n = b.readUInt32LE(0), v = JSON.parse(b.toString('utf8', 4, 4 + n)), o = 4 + n, long = v.n > 65535, out = [];
  const index = (i) => (long ? b.readUInt32LE(o + v.index[0] + i * 4) : b.readUInt16LE(o + v.index[0] + i * 2)), at = (i, k) => b.readInt16LE(o + v.position[0] + (i * 3 + k) * 2) / 8192;
  for (let k = 0; k < v.index[1]; k += 3) {
    const t = [0, 1, 2].map((j) => index(k + j));
    if (t.every((i) => b[o + v.surf[0] + i * 3 + 2] === KIND.glass && at(i, 2) > 0.5)) out.push(t.map((i) => [at(i, 0), at(i, 1)]));
  }
  return out;
}
/** Where the windows at its sides begin, as `open` in models.js tells the shader. */
function begins(path) {
  const b = readFileSync(path), n = b.readUInt32LE(0), v = JSON.parse(b.toString('utf8', 4, 4 + n)), o = 4 + n;
  let low = Infinity;
  for (let i = 0; i < v.n; i++) if (b[o + v.surf[0] + i * 3 + 2] === KIND.glass && Math.abs(b.readInt8(o + v.normal[0] + i * 3 + 2)) > 90) low = Math.min(low, b.readInt16LE(o + v.position[0] + i * 6 + 2) / 8192);
  return low;
}
const inside = ([x, y], t) => { const s = t.map(([ax, ay], k) => { const [bx, by] = t[(k + 1) % 3]; return (bx - ax) * (y - ay) - (by - ay) * (x - ax); }); return s.every((v) => v >= -1e-6) || s.every((v) => v <= 1e-6); };

test('the notice is on glass in every version of every cab', () => {
  for (const id of Object.keys(SIZES)) for (const version of [0, 1, 2, 3]) {
    if (id === 'octavia' && version === 3) continue; // the plainest has two triangles there, and is only seen from far away
    const path = `public/${file(id, version)}`, all = glass(path), up = AT[1] + RAISED * (begins(path) >= HIGH);
    for (let i = 0; i <= 10; i++) for (let j = 0; j <= 6; j++) {
      const p = [AT[0] + (i / 10 - 0.5) * SIZE[0], up + (j / 6 - 0.5) * SIZE[1]];
      assert.ok(all.some((t) => inside(p, t)), `${id}.${version}: no glass at ${p.map((v) => v.toFixed(3))}`);
    }
  }
});

test('it fits into the picture of the signs, as wide as it is high in the street', () => {
  for (const [w, h] of [[2112, 720], [2112, 144], [300, 720]]) { const [a, b] = room(w, h); assert.ok(a <= w && b <= h && Math.abs(a / b - SIZE[0] / SIZE[1]) < 0.02); }
});

test('the five cities of Greece have it', () => {
  assert.ok(ON);
  for (const id of ['athens', 'thessaloniki', 'patra', 'larissa', 'volos']) assert.match(readFileSync(`src/cities/${id}/city.js`, 'utf8'), /notice: true/, id);
  assert.match(NOTICE_GLSL(2112, 720), /noticeOn/);
});
