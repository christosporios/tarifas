// What the metro and the tram are put together from: flat pieces with a colour, a surface and a light of their own, all in one
// mesh. One material draws all of it, so that a whole station is one draw call.
import * as THREE from 'three';
import { STONE as MASONRY } from './grain.js';
import { casts } from './rings.js';
import { mirrored } from './round.js';
import { EYE_GLSL, ROOM_GLSL } from '../actors/room.js';

// Surfaces. ROOM is a window one sees through into what moves: in place of metres, how far what is behind it reaches forward and back. PIT is added for what lies in the stairwell: it is dark by day, and lit from the station at night.
export const PLAIN = 0, MARBLE = 1, TILES = 2, GRANITE = 3, STEEL = 4, SHEET = 5, IRON = 6, TREADS = 7, STONE = 8, CLAY = 9, GRASS = 10, CAST = 11, ROOM = 12, PIT = 20, ALWAYS = 10;
const linear = new Uint8Array(256).map((_, i) => Math.round(255 * new THREE.Color().setRGB(i / 255, 0, 0, THREE.SRGBColorSpace).r));

export class Build {
  constructor() {
    this.p = [], this.n = [], this.c = [], this.w = [];
  }
  get size() { return this.p.length / 9; }
  /** One corner. w: metres along and up the surface (or the place in the sheet), which surface, and its light: how deep in the pit, or how much it glows at night; ALWAYS and more: by day as well. */
  vert(q, n, col, u, v, kind, light) {
    this.p.push(q[0], q[1], q[2]);
    this.n.push(n[0] * 127, n[1] * 127, n[2] * 127, 0);
    this.c.push(linear[col >> 16], linear[(col >> 8) & 255], linear[col & 255], 255);
    this.w.push(u, v, kind, light);
  }
  /** Four corners in turn, seen from the side the normal points to. uv: [u, v] of each corner; light: one for all, or one each. */
  quad(a, b, c, d, n, col, kind = PLAIN, uv = null, light = 0) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    const q = [a, b, c, d], turn = (uy * vz - uz * vy) * n[0] + (uz * vx - ux * vz) * n[1] + (ux * vy - uy * vx) * n[2] < 0;
    for (const i of turn ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]) this.vert(q[i], n, col, uv ? uv[i][0] : 0, uv ? uv[i][1] : 0, kind, light.length ? light[i] : light);
  }
  /** A box by its middle, half sizes and the way it is turned; y0 to y1 upright. skip: faces nobody sees, of 'fblrtd' (front, back, left, right, top, down). */
  box(F, u0, u1, v0, v1, y0, y1, col, kind = PLAIN, { skip = 'd', light = 0, sheet } = {}) {
    const P = (u, v, y) => F.at(u, v, y), L = u1 - u0, W = v1 - v0, H = y1 - y0;
    const face = (name, a, b, c, d, n, w, h) => skip.includes(name) || this.quad(a, b, c, d, n, col, kind, sheet?.[name] || [[0, 0], [w, 0], [w, h], [0, h]], light);
    face('f', P(u1, v1, y0), P(u1, v0, y0), P(u1, v0, y1), P(u1, v1, y1), F.dir(1, 0), W, H);
    face('b', P(u0, v0, y0), P(u0, v1, y0), P(u0, v1, y1), P(u0, v0, y1), F.dir(-1, 0), W, H);
    face('r', P(u0, v1, y0), P(u1, v1, y0), P(u1, v1, y1), P(u0, v1, y1), F.dir(0, 1), L, H);
    face('l', P(u1, v0, y0), P(u0, v0, y0), P(u0, v0, y1), P(u1, v0, y1), F.dir(0, -1), L, H);
    face('t', P(u0, v0, y1), P(u1, v0, y1), P(u1, v1, y1), P(u0, v1, y1), [0, 1, 0], L, W);
    face('d', P(u0, v0, y0), P(u1, v0, y0), P(u1, v1, y0), P(u0, v1, y0), [0, -1, 0], L, W);
  }
  /** A round bar through some points, with smooth sides. */
  pipe(pts, r, col, kind = STEEL, sides = 6, light = 0, caps = false) {
    const V = pts.map((p) => new THREE.Vector3(...p)), up = new THREE.Vector3(0, 1, 0), rings = [];
    V.forEach((p, i) => {
      const t = V[Math.min(i + 1, V.length - 1)].clone().sub(V[Math.max(i - 1, 0)]).normalize(), s = new THREE.Vector3().crossVectors(t, Math.abs(t.y) > 0.95 ? new THREE.Vector3(1, 0, 0) : up).normalize(), w = new THREE.Vector3().crossVectors(s, t), R = r.length ? r[i] : r;
      rings.push(Array.from({ length: sides }, (_, k) => {
        const a = (k / sides) * Math.PI * 2, n = s.clone().multiplyScalar(Math.cos(a)).addScaledVector(w, Math.sin(a));
        return [p.clone().addScaledVector(n, R).toArray(), n.toArray()];
      }));
    });
    const L = (i) => (light.length ? light[i] : light);
    for (let i = 1; i < rings.length; i++)
      for (let k = 0; k < sides; k++) {
        const a = rings[i - 1][k], b = rings[i - 1][(k + 1) % sides], c = rings[i][(k + 1) % sides], d = rings[i][k];
        for (const [q, l] of [[a, L(i - 1)], [b, L(i - 1)], [c, L(i)], [a, L(i - 1)], [c, L(i)], [d, L(i)]]) this.vert(q[0], q[1], col, 0, 0, kind, l);
      }
    if (caps) for (const [i, s] of [[0, -1], [rings.length - 1, 1]]) {
      const n = V[i].clone().sub(V[i + (i ? -1 : 1)]).normalize().toArray(), ring = rings[i];
      for (let k = 1; k < sides - 1; k++) for (const j of s > 0 ? [0, k, k + 1] : [0, k + 1, k]) this.vert(ring[j][0], n, col, 0, 0, kind, L(i));
    }
  }
  /** Something round on an upright axis: [radius, height] from the bottom up. */
  lathe(F, u, v, prof, col, kind = IRON, sides = 10, light = 0) {
    for (let i = 1; i < prof.length; i++) {
      const [r0, y0] = prof[i - 1], [r1, y1] = prof[i], l = Math.hypot(r1 - r0, y1 - y0) || 1, ny = (r0 - r1) / l, nr = (y1 - y0) / l;
      for (let k = 0; k < sides; k++) {
        const at = (j, r, y) => { const a = (j / sides) * Math.PI * 2, d = F.dir(Math.cos(a), Math.sin(a)); return [F.at(u + Math.cos(a) * r, v + Math.sin(a) * r, y), [d[0] * nr, ny, d[2] * nr]]; };
        const a = at(k, r0, y0), b = at(k + 1, r0, y0), c = at(k + 1, r1, y1), d = at(k, r1, y1);
        for (const q of r0 < 1e-3 ? [a, d, c] : r1 < 1e-3 ? [a, c, b] : [a, c, b, a, d, c]) this.vert(q[0], q[1], col, 0, 0, kind, light);
      }
    }
  }
  ball(F, u, v, y, r, col, light = 0, n = 6) {
    this.lathe(F, u, v, Array.from({ length: n + 1 }, (_, i) => { const a = (i / n - 0.5) * Math.PI; return [i % n ? Math.cos(a) * r : 0, y + Math.sin(a) * r]; }), col, PLAIN, 10, light);
  }
  geometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(Int8Array.from(this.n), 4, true));
    g.setAttribute('color', new THREE.BufferAttribute(Uint8Array.from(this.c), 4, true));
    g.setAttribute('info', new THREE.Float32BufferAttribute(this.w, 4));
    g.computeBoundingSphere();
    return g;
  }
}

/** A place on the ground, turned by a: u goes along it, v to the right. (ox, oz) is where the mesh stands. */
export class Frame {
  constructor(x, z, a, ox = 0, oz = 0) {
    Object.assign(this, { x, z, c: Math.cos(a), s: Math.sin(a), ox, oz });
  }
  at(u, v, y) { return [this.x + this.c * u - this.s * v - this.ox, y, this.z + this.s * u + this.c * v - this.oz]; }
  world(u, v) { return [this.x + this.c * u - this.s * v, this.z + this.s * u + this.c * v]; }
  dir(u, v) { return [this.c * u - this.s * v, 0, this.s * u + this.c * v]; }
}

/** The material for all of it, and one shader for all who ask. sheet: the picture with the signs, if there are any, or { value: that picture } if it can be another one later. */
export function buildMaterial(mats, sheet, moves) {
  return mats.lit(moves ? 'built-moving' : 'built', new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 }), (s) => {
    s.uniforms.tSheet = sheet && !sheet.isTexture ? sheet : { value: sheet };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 info; varying vec4 vI;' + (moves ? ' varying vec3 vLoc; varying vec3 vNor;' : '')).replace('#include <begin_vertex>', '#include <begin_vertex>\nvI = info;' + (moves ? ' vLoc = position; vNor = normal;' : ''));
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform sampler2D tSheet, tNoise; uniform float uNight, uWet; varying vec4 vI; vec3 ownLight; float rough, metal;' + (moves ? ` varying vec3 vLoc; varying vec3 vNor; ${ROOM_GLSL}` : ''))
      .replace('#include <color_fragment>', /* glsl */ `#include <color_fragment>
        float kind = floor(vI.z + .5), pit = step(19.5, kind); kind -= 20. * pit;
        vec2 q = vI.xy, px = fwidth(q) + 1e-4; float far = smoothstep(.25, .9, max(px.x, px.y) * 3.);
        rough = .7, metal = 0.;
        ${moves ? EYE_GLSL('vLoc', 'vNor') : ''}
        if (kind < .5) ;
        ${moves ? `else if (kind > ${ROOM - 0.5}) { diffuseColor.rgb = room(vLoc, -eye, wide, q, vec3(1.17, .36, 2.5), vec2(1.02, 2.36), 1.5, q.x * 100., 99.) * .8; rough = .08; }` : ''}
        else if (kind < 1.5) { // slabs of white marble with grey veins
          vec2 g = q / vec2(.42, .62), near = min(fract(g), 1. - fract(g)) * vec2(.42, .62); vec2 id = floor(g);
          float r = fract(sin(dot(id, vec2(12.9, 78.2))) * 43758.5), v = texture2D(tNoise, vec2(q.x * .9 + q.y * .5, q.y * .28 - q.x * .1) + r).r;
          diffuseColor.rgb *= (.93 + .1 * r) * mix(1., .8, smoothstep(.55, .75, v) * (1. - far));
          diffuseColor.rgb *= 1. - .35 * (1. - far) * (1. - smoothstep(.003, .006 + px.x, min(near.x, near.y)));
          rough = .42;
        } else if (kind < 2.5) { // small glazed tiles
          vec2 g = q / .15, near = min(fract(g), 1. - fract(g)); vec2 id = floor(g);
          diffuseColor.rgb *= .88 + .2 * fract(sin(dot(id, vec2(12.9, 78.2))) * 43758.5);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.6), .7 * (1. - far) * (1. - smoothstep(.02, .05 + px.x * 7., min(near.x, near.y)))); rough = .25;
        } else if (kind < 3.5) { // speckled granite
          vec3 n = texture2D(tNoise, q * 1.9).rgb; diffuseColor.rgb *= mix(.72 + .5 * n.g, .98, far) * mix(.92, 1.04, texture2D(tNoise, q * .12).r); rough = .6;
        } else if (kind < 4.5) { metal = .75; rough = .36 + .1 * texture2D(tNoise, vec2(q.x * .2, q.y * 3.)).r; }
        else if (kind < 5.5) { diffuseColor.rgb *= texture2D(tSheet, q).rgb; rough = .3; }
        else if (kind < 6.5) { rough = .45; metal = .15; }
        else if (kind < 7.5) { // moving stairs: ribs along, an edge at every step
          diffuseColor.rgb *= mix(.55 + .7 * step(.5, fract(q.y * 26.)), .9, smoothstep(.2, .6, px.y * 26.)); float e = fract(q.x / .4);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.62, .45, .03), step(.9, e) * (1. - far)); metal = .4; rough = .5;
        } else if (kind > 10.5) { // concrete as it came out of its boards: sheets of it, darker where water runs down, black with soot at the foot
          vec2 g = q / vec2(2.4, 1.25), near = min(fract(g), 1. - fract(g)) * vec2(2.4, 1.25); float n = texture2D(tNoise, vec2(q.x * .21, q.y * .023)).g, m = texture2D(tNoise, q * .11).r;
          diffuseColor.rgb *= (.9 + .16 * fract(sin(dot(floor(g), vec2(12.9, 78.2))) * 43758.5)) * (1. - .3 * (1. - far) * (1. - smoothstep(.008, .02 + px.x, min(near.x, near.y)))) * (1. - .42 * smoothstep(.5, .72, n)) * (.8 + .4 * m); rough = .9;
        } else if (kind > 9.5) { // short dry grass
          vec3 n = texture2D(tNoise, q * .45).rgb; diffuseColor.rgb *= mix(vec3(.8, .86, .7), vec3(1.5, 1.2, .95), n.r) * mix(.65 + .7 * texture2D(tNoise, q * 3.7).g, 1., far); rough = .95;
        } else if (kind > 8.5) { // round roof tiles
          diffuseColor.rgb *= mix(.62 + .5 * abs(sin(q.x * 14.)), .95, far) * (.85 + .25 * texture2D(tNoise, q * .8).r); rough = .9;
        } else { // rough stone in courses
          vec2 g = vec2(q.x / .7 + .5 * mod(floor(q.y / .34), 2.), q.y / .34), near = min(fract(g), 1. - fract(g)) * vec2(.7, .34);
          diffuseColor.rgb *= (.8 + .3 * fract(sin(dot(floor(g), vec2(12.9, 78.2))) * 43758.5)) * (1. - .24 * (1. - far) * (1. - smoothstep(.006, .016 + px.x, min(near.x, near.y)))) * (.86 + .24 * texture2D(tNoise, q * .35).r); rough = .85;
        }
        float deep = max(vI.w, 0.) * pit;
        ownLight = pit > .5 ? diffuseColor.rgb * vec3(1., .9, .7) * smoothstep(.1, 3.2, deep) * (uNight * .85 + .03) : vI.w > ${ALWAYS - 0.5} ? diffuseColor.rgb * (vI.w - ${ALWAYS}.) : diffuseColor.rgb * vI.w * (uNight * 1.25 + .02);
        diffuseColor.rgb *= mix(1., .035, smoothstep(.2, 4.2, deep)); // the sun does not get far down
        diffuseColor.rgb *= 1. - .25 * uWet * (1. - pit);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(rough, .2, uWet * .6 * (1. - pit));')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = metal * (1. - pit * smoothstep(.5, 2.5, deep));')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += ownLight;');
    s.grainLess = '(kind > 11.5 ? 0. : kind < .5 ? .5 : kind > 7.5 ? 1.6 : kind > 2.5 && kind < 3.5 ? 1. : .2)'; // stone and tiles are rough, metal, glass and marble are not
  }, { relief: [MASONRY, 0.7, 0.16, 0.25], moves });
}

/** Things that are made when somebody comes near, and thrown away again far behind him. */
export class Works {
  constructor(scene, mat, glass) {
    Object.assign(this, { scene, mat, glass, list: [] });
    // the shaders have to be known before the game starts (src/warm.js), so one of each is there from the beginning
    const B = new Build();
    B.quad([0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [0, 0, 1], 0);
    this.first = [mat, glass].filter(Boolean).map((m) => { const o = new THREE.Mesh(B.geometry(), m); o.position.set(0, -900, 0), (o.visible = false), scene.add(o); return o; });
  }
  /** x, z: where the mesh stands; draw(B, G) puts it together, G for what is of glass; r: how near one has to be to any of the places `all`; rings: how far it casts shadows. */
  add(x, z, draw, r, rings, all) {
    this.list.push({ x, z, draw, r, rings, all, meshes: null });
  }
  put(o, B, m, cast) {
    const mesh = new THREE.Mesh(B.geometry(), m);
    mesh.position.set(o.x, 0, o.z);
    if (cast) casts(mesh, o.rings);
    mesh.receiveShadow = true;
    this.scene.add(cast ? mirrored(mesh) : mesh);
    o.meshes.push(mesh);
  }
  /** Nothing of it is there any more, until the next update. */
  clear() {
    this.at = null;
    for (const o of this.list) this.drop(o);
  }
  drop(o) {
    for (const m of o.meshes || []) this.scene.remove(m), m.geometry.dispose();
    o.meshes = null;
  }
  update(x, z) {
    if (this.at?.n === this.list.length && Math.hypot(this.at.x - x, this.at.z - z) < 2) return; // some have hundreds of places, and this is asked in every picture
    this.at = { x, z, n: this.list.length };
    for (const o of this.list) {
      let d = 1e9;
      for (const e of o.all) d = Math.min(d, Math.hypot(e[0] - x, e[1] - z));
      if (d < o.r && !o.meshes) {
        const B = new Build(), G = new Build();
        o.meshes = [];
        o.draw(B, G, o.meshes);
        if (B.size) this.put(o, B, this.mat, o.rings);
        if (G.size) this.put(o, G, this.glass, 0);
      } else if (d > o.r * 1.25 && o.meshes) this.drop(o);
    }
  }
}
