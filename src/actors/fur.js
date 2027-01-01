// What the animals that one sees from close by have in common: a body carved out of a few round parts, hair, bones and how they move. The shapes are in dog.js and pets.js.
import * as THREE from 'three';
import { carve, puff, sm } from '../cab/kit.js';

export const BODY = 0, NECK = 1, HEAD = 2, JAW = 3, EAR = 4, TAIL = 6, TIP = 7, LEG = 8, REST = 16; // of an ear or a leg the left one comes first; a leg has an upper and a lower bone, and the front legs come before the hind ones
const PARENT = (b) => (b === BODY ? -1 : b === HEAD ? NECK : b === JAW || (b >= EAR && b < TAIL) ? HEAD : b === TIP ? TAIL : b >= LEG && b % 2 ? b - 1 : BODY);
/** Which bone a part on that side belongs to. */
const on = (b, side) => b + (side > 0 ? (b === EAR ? 1 : b >= LEG ? 2 : 0) : 0);

const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
function away(x, y, z, a, b, ra, rb) {
  const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2], t = Math.min(Math.max((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz), 0), 1);
  return Math.hypot(px - bx * t, py - by * t, pz - bz * t) - (ra + (rb - ra) * t);
}
/** One body, in steps. fine: metres between its points. wears: paint(colour, bone, x, y, z, P), hair(bone, x, y, P) in metres, tuft: how wild it is, and things({ add, lump }, P): what is hard or wet. */
export function* body(P, fine, wears) {
  const { parts, collar: [ring, tilt] = [[0, -9, 0], 0], tuft: wild = 0.34 } = { ...wears, ...P }, each = parts.flatMap((p) => (p[6] ? [-1, 1].map((s) => ({ bone: on(p[0], s), is: p, a: [p[1][0], p[1][1], s * p[1][2]], b: [p[2][0], p[2][1], s * p[2][2]] })) : [{ bone: p[0], is: p, a: p[1], b: p[2] }]));
  const sdf = (x, y, z) => { let d = 1; for (const [, a, b, ra, rb, k, twin] of parts) d = smin(d, away(x, y, twin ? Math.abs(z) : z, a, b, ra, rb), k); return d; };
  const all = (x, y, z) => each.map((e) => [away(x, y, z, e.a, e.b, e.is[3], e.is[4]), e.bone]).sort((a, b) => a[0] - b[0]);
  const c = new THREE.Color(), paint = (x, y, z) => (wears.paint(c, all(x, y, z)[0][1], x, y, z, P), [c.r, c.g, c.b]);
  const skin = yield* carve(sdf, ...P.box, fine, paint), at = skin.attributes.position, n = at.count, out = { position: [...at.array], normal: [...skin.attributes.normal.array], color: [...skin.attributes.color.array], coat: [], skinIndex: [], skinWeight: [] }, index = [...skin.index.array];
  for (let i = 0; i < n; i++) {
    if (i % 200 === 0) yield;
    const x = at.getX(i), y = at.getY(i), near = all(x, at.getY(i), at.getZ(i)), by = new Map();
    for (const [d, b] of near) { const w = Math.exp((near[0][0] - d) / 0.011); if (w > 0.01) by.set(b, (by.get(b) || 0) + w); }
    const z = at.getZ(i), dx = x - ring[0], dy = y - ring[1], flat = Math.hypot(dx, dy, z) < 0.14 ? sm(0.01, 0.04, Math.abs(dx * Math.cos(tilt) + dy * Math.sin(tilt))) : 1; // the collar lies on its coat and not in it
    const long = Math.max(0.002, wears.hair(near[0][1], x, y, P) * flat), tuft = long > 0.01 ? long * wild * (Math.sin(x * 190 + y * 70 + Math.sin(z * 90) * 2) * Math.sin(z * 170 - y * 120 + Math.sin(x * 60) * 2)) : 0; // it has never been combed
    for (let k = 0; k < 3; k++) out.position[i * 3 + k] += out.normal[i * 3 + k] * tuft;
    const four = [...by].sort((a, b) => b[1] - a[1]).slice(0, 4), sum = four.reduce((s, [, w]) => s + w, 0);
    for (let k = 0; k < 4; k++) out.skinIndex.push(four[k]?.[0] ?? 0), out.skinWeight.push((four[k]?.[1] ?? 0) / sum);
    out.coat.push(0.9, long);
  }
  skin.dispose();
  /** A hard or wet thing that goes with one bone. */
  const add = (g, bone, c, rough) => {
    const from = out.position.length / 3, { position: p, normal } = g.attributes;
    out.position.push(...p.array), out.normal.push(...normal.array);
    for (let i = 0; i < p.count; i++) out.color.push(c.r, c.g, c.b), out.coat.push(rough, 0), out.skinIndex.push(typeof bone === 'number' ? bone : bone(i), 0, 0, 0), out.skinWeight.push(1, 0, 0, 0);
    for (const i of g.index.array) index.push(from + i);
    g.dispose();
  };
  wears.things({ add, lump: (r, at, bone, c, rough, turn) => { const g = puff(...r, 0.95, 0.95, 12, 8); turn && g.applyMatrix4(turn), add(g.translate(...at), bone, c, rough); } }, P);
  const g = new THREE.BufferGeometry();
  for (const [k, size] of [['position', 3], ['normal', 3], ['color', 3], ['coat', 2], ['skinWeight', 4]]) g.setAttribute(k, new THREE.Float32BufferAttribute(out[k], size));
  g.setAttribute('skinIndex', new THREE.Uint8BufferAttribute(out.skinIndex, 4));
  g.userData.skin = n; // so many points have hair
  return g.setIndex(index);
}

const SHELLS = 11; // layers of hair in the cab, where one sees it from close by
/** The same again and again, each a little further out. */
export function furry(g) {
  const { skin } = g.userData, faces = [...g.index.array], n = g.attributes.position.count, soft = [], out = new THREE.BufferGeometry(), index = [...faces], shell = new Float32Array(n + skin * SHELLS);
  for (let i = 0; i < faces.length; i += 3) if (faces[i] < skin && g.attributes.coat.getY(faces[i]) > 0.005) soft.push(faces[i], faces[i + 1], faces[i + 2]);
  for (const [k, a] of Object.entries(g.attributes)) {
    const all = new a.array.constructor((n + skin * SHELLS) * a.itemSize);
    all.set(a.array);
    for (let l = 0; l < SHELLS; l++) all.set(a.array.subarray(0, skin * a.itemSize), (n + l * skin) * a.itemSize);
    out.setAttribute(k, new THREE.BufferAttribute(all, a.itemSize));
  }
  for (let l = 0; l < SHELLS; l++) shell.fill((l + 1) / SHELLS, n + l * skin, n + (l + 1) * skin), index.push(...soft.map((i) => n + l * skin + i));
  return out.setAttribute('shell', new THREE.BufferAttribute(shell, 1)).setIndex(index);
}

const NOISE = `float hash(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float strands(vec3 p){ vec3 i = floor(p), f = fract(p); f *= f * (3. - 2. * f); vec2 o = vec2(0., 1.);
    return mix(mix(mix(hash(i), hash(i + o.yxx), f.x), mix(hash(i + o.xyx), hash(i + o.yyx), f.x), f.y), mix(mix(hash(i + o.xxy), hash(i + o.yxy), f.x), mix(hash(i + o.xyy), hash(i + o.yyy), f.x), f.y), f.z); }`;
/** shells: whether it has them. thick: hairs to a metre. */
export const wears = (shells, thick = 330) => (s) => {
  s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute vec2 coat; varying vec2 vCoat; varying vec3 vRest; ${shells ? 'attribute float shell; varying float vShell;' : ''}`)
    .replace('#include <begin_vertex>', `#include <begin_vertex>\nvCoat = coat; vRest = position; ${shells ? 'vShell = shell; transformed += (normal + vec3(-.25, -.7, 0.) * shell) * shell * coat.y;' : 'transformed += normal * coat.y * .45;'}`);
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vCoat; varying vec3 vRest; ${shells ? 'varying float vShell;' : ''} ${NOISE}`)
    .replace('#include <color_fragment>', `#include <color_fragment>
      if (vCoat.y > .001) {
        float near = smoothstep(.006, .001, fwidth(vRest.x) + fwidth(vRest.y)), lock = strands(vRest * vec3(34., 26., 60.) + 3.);
        diffuseColor.rgb *= (.74 + .42 * lock) * mix(1., .7 + .6 * strands(vRest * vec3(170., 210., 620.)), near);
        ${shells ? `vec3 q = vRest * ${thick.toFixed(1)}; float h = hash(floor(q));
        if (vShell > 0. && (h < .12 || length(fract(q) - .5) > .62 * (1. - vShell / (.35 + .65 * h)))) discard;
        diffuseColor.rgb *= mix(mix(1., .55, smoothstep(.004, .012, vCoat.y)), 1.15, vShell);` : ''}
      }`)
    .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vCoat.x;');
};

const _q = new THREE.Quaternion(), _e = new THREE.Euler(0, 0, 0, 'YZX'), _m = new THREE.Matrix4(), _t = new THREE.Matrix4(), _b = new THREE.Vector3();
const TROT = 0.5; // how far the legs swing, in radians
const ease = (t) => t * t * (3 - 2 * t);
/** Where the bones are. how: turn and nod of the head, jaw (0 to 1), ears, wag, lean (roll), pitch, breath, and for its feet phase, stride and down (how far it has sat down), each 0 to 1. */
export function pose(P, how, M) {
  const { turn = 0, nod = 0, jaw = 0, ears = 0, wag = 0, lean = 0, pitch = 0, breath = 0, phase = 0, stride = 0, down = 0, tilt = 0 } = how, set = (b, x, y, z) => {
    const side = b === EAR || (b >= LEG && (b - LEG) % 4 < 2) ? -1 : 1, two = b >= EAR && b < TAIL ? EAR : b >= LEG + 4 ? LEG + 4 + (b % 2) : b >= LEG ? LEG + (b % 2) : b, at = P.at[two] ?? [0, 0, 0], z0 = (b >= EAR && b < TAIL) || b >= LEG ? side * at[2] : at[2], up = PARENT(b);
    M[b].makeRotationFromQuaternion(_q.setFromEuler(_e.set(x, y, z))).setPosition(at[0], at[1], z0).multiply(_t.makeTranslation(-at[0], -at[1], -z0));
    if (up >= 0) M[b].premultiply(M[up]);
  };
  const d = ease(down), bob = stride * 0.011 * Math.cos(phase * 2);
  // it sits down by letting its hindquarters sink between its heels, with the front feet where they are
  _b.set(...P.pivot, 0);
  M[BODY].makeTranslation(_b.x + d * -0.06, _b.y + bob - d * 0.03, 0).multiply(_m.makeRotationFromQuaternion(_q.setFromEuler(_e.set(lean, 0, pitch + d * 0.62 + stride * 0.015 * Math.sin(phase * 2))))).multiply(_m.makeScale(1, 1, 1 + breath * 0.02)).multiply(_m.makeTranslation(-_b.x, -_b.y, 0));
  set(NECK, 0, -turn * 0.45, nod * 0.5 - d * 0.35 + stride * 0.03 * Math.sin(phase * 2 + 1)), set(HEAD, tilt, -turn * 0.55, nod * 0.5 - d * 0.27);
  set(JAW, 0, 0, -jaw * 0.42);
  for (const s of [0, 1]) set(EAR + s, (s ? -1 : 1) * ears * 0.5, 0, ears * 0.25);
  set(TAIL, 0, wag * 0.6, 0), set(TIP, 0, wag * 0.7, 0);
  for (let k = 0; k < 4; k++) { // a trot: the front leg on one side goes with the hind leg on the other
    const hind = k > 1, a = phase + (k === 0 || k === 3 ? 0 : Math.PI), swing = Math.sin(a) * TROT * stride, lift = Math.max(0, Math.cos(a)) * stride, still = -d * 0.62;
    set(LEG + k * 2, 0, 0, swing + still + (hind ? d * 1.5 : 0)), set(LEG + k * 2 + 1, 0, 0, hind ? -lift * 0.6 - d * 1.7 : -lift * 0.95);
  }
  return M;
}

/** One that is drawn: M are its bones, to be set by pose. reach: metres from its middle to the furthest point, with all that moves. */
export function figure(g, mat, count, size, reach) {
  const bones = Array.from({ length: count }, () => new THREE.Bone()), mesh = new THREE.SkinnedMesh(g, mat);
  mesh.bindMode = 'detached';
  mesh.bind(new THREE.Skeleton(bones, bones.map(() => new THREE.Matrix4())), new THREE.Matrix4());
  mesh.scale.setScalar(size);
  mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, reach * 0.26, 0), reach);
  mesh.visible = mesh.castShadow = false, mesh.receiveShadow = mesh.userData.loose = true;
  return { mesh, M: bones.map((b) => b.matrixWorld) };
}
