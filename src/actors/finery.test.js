// The coat of the cabs that have been to the garage. No graphics card is here to read the shader, so this reads it: that all that is sold is drawn, that every word in it is one that somebody has declared, and that the plain cars keep theirs to the letter.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import * as THREE from 'three';

Object.assign(globalThis, { location: { search: '?q=high' }, matchMedia: () => ({ matches: false, addEventListener() {} }) });
globalThis.Path2D = class {}, globalThis.document = { createElement: () => ({ getContext: () => ({ fillRect() {}, fill() {}, save() {}, restore() {}, translate() {}, scale() {} }) }) }; // for the picture of a logo
const { coat } = await import('./models.js'), { FINERY_GLSL, NO, refine } = await import('./finery.js'), { dressed, packed, ROOM, SIZES, unpacked } = await import('./fits.js');
const { CARS, FITS, SEEN, heard, told } = await import('../game/cars.js'), { file } = await import('./makes.js'), { mount } = await import('./plates.js'), { Vehicles } = await import('./vehicles.js');

const whole = (text) => text.replace(/^[ \t]*#include +<([\w\d./]+)>/gm, (_, name) => whole(THREE.ShaderChunk[name]));
function shader(more) {
  let out;
  coat({ lit(name, material, patch) {
    const { vertexShader, fragmentShader } = THREE.ShaderLib.physical, s = { uniforms: {}, vertexShader, fragmentShader };
    patch(s), (out = { name, material, ...s });
    return material;
  } }, null, { rows: 20, width: 2112 }, more);
  return out;
}
const plain = shader(), fine = shader((s) => refine(s, SIZES.octavia2));

test('one number says what is on a cab, and nothing on it is 0', () => {
  assert.deepEqual(Object.keys(ROOM), SEEN);
  for (const kind of SEEN) {
    assert.ok(FITS[kind].all.length <= ROOM[kind], `${kind}: more of them than there is room for`);
    for (const [id] of FITS[kind].all) assert.equal(unpacked(packed({ on: { [kind]: id } })).on[kind], id);
  }
  for (const none of [undefined, null, {}, { on: { wheels: 'square' } }, heard(told({ car: 'e212' }))]) assert.equal(packed(none), 0);
  const on = { wheels: 'gold', sign: 'disco', sticker: 'eyes', tint: 'dark' };
  assert.deepEqual(unpacked(packed(heard(told({ car: 'prius3', on })))), { on });
});

test('a paint without a fit stays the same number for number, and one with it still has its colour and its plate', () => {
  const paint = (fit) => { const a = new Float32Array(6); new THREE.Color(0xeaa800).toArray(a, 3), mount(a, 3, 3071); return dressed(a, 3, fit); };
  const bare = new Float32Array(6);
  new THREE.Color(0xeaa800).toArray(bare, 3), mount(bare, 3, 3071);
  assert.deepEqual(paint(undefined), bare);
  const fit = { on: { wheels: 'gold', sign: 'disco', sticker: 'eyes', tint: 'dark' } }, a = paint(fit);
  assert.deepEqual([a[3], a[5]], [bare[3], bare[5]]);
  assert.ok(Math.abs((a[4] % 2) - bare[4]) < 1e-3, 'what the shader takes out leaves the colour');
  assert.equal(Math.floor(a[4] / 2), packed(fit));
});

test('dents go into the blue of it, with everything else on, and leave the colour', () => {
  const a = new Float32Array(3), on = { wheels: 'gold', sign: 'disco', sticker: 'tipsool', tint: 'dark' };
  new THREE.Color(0xeaa800).toArray(a, 0);
  const [, , blue] = a;
  dressed(a, 0, { on }, 80);
  assert.deepEqual([Math.floor(a[2] / 2), Math.floor(a[1] / 2)], [80, packed({ on })]);
  assert.ok(Math.abs((a[2] % 2) - blue) < 1e-4);
  const n = packed({ on }) + 4096 * 80; // as the shader packs them into one
  assert.ok(Object.values(ROOM).reduce((x, y) => x * y) <= 4096 && Math.fround(n + 0.5) === n + 0.5);
});
test('there are sizes for every car of the garage, and they are those of its file', () => {
  assert.deepEqual(Object.keys(SIZES).sort(), [...CARS.map((c) => c.id), 'e210', 'octavia4', 'blackcab'].sort()); // the last two are what some cabs are that nobody has chosen: they can have dents too; and London has the black one (CITY.cab.shape)
  for (const [id, [front, long]] of Object.entries(SIZES)) {
    const b = readFileSync(`public/${file(id, 0)}`), n = b.readUInt32LE(0), v = JSON.parse(b.toString('utf8', 4, 4 + n)), at = (name, i) => b.readInt16LE(4 + n + v[name][0] + i * 2) / 8192, hubs = new Set();
    let far = 0;
    for (let i = 0; i < v.n; i++) if (Math.abs(at('hub', i * 3 + 2)) > 0.5) hubs.add(at('hub', i * 3)); else if (b[4 + n + v.surf[0] + i * 3] > 200) far = Math.max(far, at('position', i * 3));
    assert.ok(Math.abs(Math.max(...hubs) - front) < 0.002, id);
    assert.ok(Math.abs(far - long) < 0.03, `${id}: ${far}`);
  }
});

test('all that can be seen from outside is drawn', () => {
  const drawn = { wheels: /which == (\d+)/g, sign: /which == (\d+)/g, sticker: /which == (\d+)/g }, body = (name) => FINERY_GLSL.slice(FINERY_GLSL.indexOf(` ${name}(`)).split(/\n  }\n/)[0];
  const asks = (name) => [...body(name).matchAll(drawn.wheels)].map((m) => +m[1]).sort();
  const all = (kind, but) => FITS[kind].all.slice(1).map(([id]) => id).filter((id) => id !== but).map((id) => NO[kind][id]).sort();
  assert.deepEqual(asks('fitStuck'), all('sticker'));
  assert.deepEqual(asks('fitRim'), all('wheels', 'gold')); // the last one of each is what is left
  assert.deepEqual(asks('fitSign').slice(0, 3), all('sign', 'disco'));
  assert.match(fine.fragmentShader, new RegExp(`tintNo > 0\\) base \\*= mix\\(tintNo == ${NO.tint.smoke} `));
  assert.equal(FITS.tint.all.length, 3);
});

test('the plain coat knows nothing of it, and has a name of its own', () => {
  assert.deepEqual([plain.name, fine.name], ['carmodel', 'carfinery']);
  assert.doesNotMatch(plain.vertexShader + plain.fragmentShader, /fit[A-Z]|uFit|wheelNo/);
  assert.deepEqual(Object.keys(plain.uniforms), ['tSign', 'uTall']);
});

test('every word of the shader is declared, and every function gets as much as it asks for', () => {
  // what lit() in world/materials.js and three.js add to every material
  const given = 'main uNight uWet tNoise fLampK fThrown', ours = 'gl_FragCoord gl_Position', words = `if else for return break continue discard const in out inout uniform varying attribute void float int uint bool true false vec2 vec3 vec4 ivec2 ivec3 uvec2 uvec3 mat2 mat3 mat4 sampler2D precision highp
    abs sign floor fract mod min max clamp mix step smoothstep length dot cross normalize sqrt sin cos atan log2 pow exp fwidth dFdx dFdy texture2D textureLod textureGrad texelFetch lessThan equal reflect inversesqrt`;
  for (const part of ['vertexShader', 'fragmentShader']) {
    const strip = (t) => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*/g, ''), text = strip(whole(fine[part])), was = strip(whole(plain[part])), known = new Set([...`${given} ${ours} ${words}`.split(/\s+/)]);
    for (const [, list] of text.matchAll(/\b(?:float|u?int|bool|[iu]?vec[234]|mat[234]|void|sampler2D)\s+([^;(){]*(?:[({;]))/g)) known.add(list.match(/^\w+/)?.[0]);
    for (const [, list] of text.matchAll(/\b(?:float|u?int|bool|[iu]?vec[234]|mat[234])\s+([^;]*);/g)) for (const [, name] of list.replace(/\((?:[^()]|\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\))*\)/g, '').matchAll(/(?:^|,)\s*(\w+)/g)) known.add(name);
    for (const [, name] of text.matchAll(/[(,]\s*(?:const |in |out |inout )*(?:float|u?int|bool|[iu]?vec[234]|mat[234]|sampler2D)\s+(\w+)/g)) known.add(name);
    const old = new Set(was.match(/\b[A-Za-z_]\w*/g)), fresh = [...new Set(text.replace(/\.[a-z]+\b/g, '').match(/\b[A-Za-z_]\w*/g))].filter((w) => !known.has(w) && !old.has(w));
    assert.deepEqual(fresh, [], part);
    const open = (t, [a, b]) => t.split(a).length - t.split(b).length;
    for (const pair of ['()', '{}', '[]']) assert.equal(open(text, pair), open(was, pair), `${part}: ${pair}`); // three.js itself has one too many, in what is only there #ifdef
    assert.doesNotMatch(text, /undefined|NaN|\$\{/);
    assert.doesNotMatch(text, /\b(long|short|half|fixed|input|output|active|filter|common|partition|double|unsigned|sample|patch|smooth|flat)\b(?! in| out| varying)/, 'a word that the card keeps for itself');
  }
  const text = FINERY_GLSL.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*/g, ''), counts = (t, from) => { let deep = 0, n = 1; for (let i = from; i < t.length; i++) { if (t[i] === '(') deep++; else if (t[i] === ')') { if (!--deep) return n; } else if (t[i] === ',' && deep === 1) n++; } };
  const takes = Object.fromEntries([...text.matchAll(/\b(?:float|vec3|void) (fit\w+)\(/g)].map((m) => [m[1], counts(text, m.index + m[0].length - 1)]));
  assert.ok(Object.keys(takes).length >= 8);
  for (const [, name] of fine.fragmentShader.matchAll(/\b(fit\w+)\(/g)) assert.ok(name in takes, name);
  for (const m of fine.fragmentShader.replace(/\/\/.*/g, '').matchAll(/\b(fit\w+)\(/g)) assert.equal(counts(fine.fragmentShader.replace(/\/\/.*/g, ''), m.index + m[0].length - 1), takes[m[1]], m[0]);
});

test('a pool wears it once the card has made it, and until then the cab is a plain one', async () => {
  const coatOf = {}, better = {}, mesh = () => ({ mesh: { material: coatOf }, geo: new THREE.BufferGeometry(), paint: { array: new Float32Array(3) } }), far = { ...mesh(), mesh: { material: {} } };
  const pool = { model: { id: 'octavia2' }, list: [mesh(), mesh(), far] }, V = Object.assign(Object.create(Vehicles.prototype), { coat: coatOf, finery: async () => better }), c = { fit: { on: { wheels: 'gold' } } }, [near] = pool.list;
  V.fit(pool, near, 0, c);
  assert.deepEqual([...near.paint.array, V.wanted === pool], [0, 0, 0, true]);
  let done, asked = 0;
  const made = V.tailor(pool, () => (asked++, new Promise((ok) => (done = ok))));
  await new Promise((ok) => setImmediate(ok));
  V.fit(pool, near, 0, c);
  assert.deepEqual([...near.paint.array, V.wanted, asked], [0, 0, 0, null, 1], 'asked for once');
  done(), await made;
  V.fit(pool, near, 0, c), V.fit(pool, far, 0, c);
  assert.deepEqual([...near.paint.array], [0, 2 * packed(c.fit), 0]);
  assert.deepEqual([...far.paint.array], [0, 0, 0], 'the shape from afar is another one, and would shine');
});
