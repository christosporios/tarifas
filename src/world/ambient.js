// Light in the shade. A grid of points round the player, eight storeys deep, each knowing how much sky it sees and how much
// sunlight comes back at it from the house fronts and the street. Worked out on the graphics card from the real building
// heights and wall colours, a slice per frame, and read by every material.
import * as THREE from 'three';
import { atOnce, inSteps } from '../breathe.js';
import { Quad } from '../picture/quad.js';
import { once } from './free.js';
import { X0, Z0, CHUNK, CELL, CENTRE, makeHeight, sheet, SOUTH, WEST, DYTIKA, dytika, outside, partAt } from '../../tools/geo.mjs';

const N = 160, STEP = 2; // points across, metres between them
const LENT = 0.03; // the weight of a point inside a house, beside one in the street that has 1
const HEIGHTS = [0.5, 2.2, 4.6, 8, 12.5, 18.5, 26, 38];
const M = CHUNK * 4; // the city map wraps round every four chunks, one texel to the metre
export const RASTER = CHUNK + 50; // what the worker sends: a chunk with 25 m to spare on each side

const quad = 'void main(){ gl_Position = vec4(position.xy, 0., 1.); }';
const CITY = /* glsl */ `
  precision highp float; precision highp int; precision highp sampler2D;
  uniform sampler2D tCity, tGround, tShade; uniform vec3 uSunDir; uniform vec4 uGround;
  vec4 city(vec2 p){ return texelFetch(tCity, ivec2(mod(p - vec2(${X0}., ${Z0}.), ${M}.)), 0); }
  float ground(vec2 p){ return texture(tGround, ((p - uGround.xy) / ${CELL}. + .5) / uGround.zw).r; }
`;

export class Ambient {
  constructor() {
    this.map = new Uint8Array(M * M * 4);
    this.tCity = Object.assign(new THREE.DataTexture(this.map, M, M), { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping }); // the sea reads between its points
    this.tiles = new Map();
    this.stale = true;
    const target = () => {
      const t = new THREE.WebGLRenderTarget(N * 4, N * 2, { count: 4, type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
      t.scissorTest = true;
      return t;
    };
    this.now = target();
    this.next = target();
    this.shade = new THREE.WebGLRenderTarget(M / 2, M / 2, { type: THREE.HalfFloatType, format: THREE.RedFormat, depthBuffer: false, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping });
    this.at = new THREE.Vector2(1e6, 1e6);
    this.sun = new THREE.Vector3();
    this.lit = new THREE.Vector4();
    this.slice = -1;
    this.sweeps = 0;
    // all four parts under each other in one texture: some materials have no room for four
    this.flat = new THREE.WebGLRenderTarget(N * 4, N * 8, { type: THREE.HalfFloatType, depthBuffer: false });
    this.uniforms = { tA: { value: this.flat.texture }, uAmb: { value: new THREE.Vector4(1e6, 1e6, 0, 0) } };
  }

  /** The heights of a sheet of the map, for the graphics card. */
  *ground(grid, { x0, z0, nx, nz }) {
    const half = new Uint16Array(grid.length);
    for (let k = 0; k < half.length; k++) {
      half[k] = THREE.DataUtils.toHalfFloat(grid[k]);
      if (k % 20000 === 19999) yield;
    }
    const g = new THREE.DataTexture(half, nx, nz, THREE.RedFormat, THREE.HalfFloatType);
    g.minFilter = g.magFilter = THREE.LinearFilter;
    g.needsUpdate = true;
    return { g: once(g), box: new THREE.Vector4(x0, z0, nx, nz) };
  }
  /** The heights of the south have come ... */
  async join(grid) {
    this.south = await inSteps(this.ground(grid, SOUTH));
  }
  /** ... and go again. */
  part() {
    if (!this.south) return;
    this.stand(this.centre);
    this.south.g.dispose();
    this.south = null;
  }
  /** The same of the western suburbs. */
  async joinWest(grid) {
    this.west = await inSteps(this.ground(grid, DYTIKA));
  }
  partWest() {
    if (!this.west) return;
    this.stand(this.centre);
    this.west.g.dispose();
    this.west = null;
  }
  /** And of a part of what lies round all of them. */
  async joinPart(sheet, grid) {
    const on = await inSteps(this.ground(grid, sheet));
    (this.round ??= []).push({ ...sheet, on });
  }
  partPart({ id }) {
    const part = this.round?.find((p) => p.id === id);
    if (!part) return;
    this.stand(this.centre);
    part.on.g.dispose();
    this.round = this.round.filter((p) => p !== part);
  }
  stand(on) {
    (this.tGround.value = on.g), (this.uGround.value = on.box);
  }

  /** H: how high the ground is anywhere. */
  init(renderer, grid, sky, H) {
    this.r = renderer;
    this.sky = sky;
    this.H = H;
    // with what was added to it in the west, or a shadow there would fall on the ground of its edge
    const all = WEST ? sheet([WEST.i0, CENTRE.j0, CENTRE.ni - WEST.i0, CENTRE.nj]) : CENTRE, at = WEST && makeHeight(grid);
    this.centre = atOnce(this.ground(WEST ? Float32Array.from({ length: all.nx * all.nz }, (_, k) => at(all.x0 + (k % all.nx) * CELL, all.z0 + Math.floor(k / all.nx) * CELL)) : grid, all));
    (this.tGround = {}), (this.uGround = {});
    this.stand(this.centre);
    const common = { tCity: { value: this.tCity }, tGround: this.tGround, uGround: this.uGround, tShade: { value: this.shade.texture }, uSunDir: { value: this.sun } };
    // how high above the street the shadow of the houses reaches
    this.shadeQuad = new Quad(new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, uniforms: { ...common, uTurn: (this.turn = { value: new THREE.Vector2() }) }, vertexShader: quad,
      fragmentShader: /* glsl */ `${CITY} uniform vec2 uTurn; out float o;
        void main(){
          vec2 p = vec2(${X0}., ${Z0}.) + uTurn + mod(gl_FragCoord.xy * 2. - uTurn, ${M}.); float g = ground(p), s = -1., tanE = uSunDir.y / max(length(uSunDir.xz), .02);
          vec2 d = normalize(uSunDir.xz + 1e-5); float t = 1.5;
          for (int i = 0; i < 44; i++) { vec2 q = p + d * t; s = max(s, city(q).a * 63.75 + ground(q) - g - t * tanE); t *= 1.09; t += .6; }
          o = s;
        }`,
    }));
    const S = sky.uniforms;
    this.quad = new Quad(new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, vertexShader: quad,
      uniforms: {
        ...common, uOrg: { value: new THREE.Vector2() }, uTile: { value: new THREE.Vector2() }, uH: { value: 0 }, uSunE: { value: new THREE.Vector3() },
        zenith: S.zenith, horizon: S.horizon, sunCol: S.sunCol, sunAt: S.sunDir, glow: S.glow, cover: S.cover, night: S.night,
        tOld: { value: null }, uOld: { value: new THREE.Vector4(0, 0, 0, 0) }, uSlice: { value: 0 },
      },
      fragmentShader: /* glsl */ `${CITY}
        uniform vec2 uOrg, uTile; uniform float uH, glow, cover, night, uSlice; uniform vec3 uSunE, zenith, horizon, sunCol, sunAt; uniform sampler2D tOld; uniform vec4 uOld;
        layout(location = 0) out vec4 o0; layout(location = 1) out vec4 o1; layout(location = 2) out vec4 o2; layout(location = 3) out vec4 o3;
        const float PI = 3.14159265;
        vec3 sky(vec3 d){
          float up = max(d.y, 0.), s = max(dot(d, sunAt), 0.);
          vec3 c = mix(horizon, zenith, pow(smoothstep(0., .75, up), .55)) + sunCol * (pow(s, 6.) * .12 + pow(s, 24.) * .12) * glow;
          float lum = dot(mix(horizon, zenith, .4), vec3(.3, .5, .2));
          c = mix(c, mix(vec3(.74, .78, .84), vec3(1., .74, .52), night * .6) * (lum * .95 + night * .018) * .95, cover);
          // eyes take the blue of the shade half for granted
          c = mix(vec3(dot(c, vec3(.2126, .7152, .0722))) * vec3(1.03, 1., .99), c, .26) * 1.55;
          return c + vec3(.09, .062, .043) * night * exp(-up * 5.);
        }
        vec3 L0 = vec3(0.), Lx = vec3(0.), Ly = vec3(0.), Lz = vec3(0.);
        void add(vec3 L, float a, float b, vec2 dir){
          float sa = sin(a), sb = sin(b), h = .5 * (b + sb * cos(b) - a - sa * cos(a));
          L0 += L * (sb - sa); Ly += L * .5 * (sb * sb - sa * sa); Lx += L * h * dir.x; Lz += L * h * dir.y;
        }
        // light already falling there, from the last time round
        vec3 before(vec2 p){
          vec2 g = (p - uOld.xy) / ${STEP}. + .5; if (uOld.w < .5) return vec3(.25) * dot(zenith + horizon, vec3(.2));
          g = clamp(g, .5, ${N}. - .5);
          vec4 c = texture(tOld, (g + uTile * ${N}.) / vec2(${N * 4}., ${N * 2}.)); return c.a > .05 ? c.rgb / c.a : vec3(.1) * dot(zenith + horizon, vec3(.2));
        }
        void main(){
          vec2 ij = floor(gl_FragCoord.xy) - uTile * ${N}., p = uOrg + ij * ${STEP}.;
          float g = ground(p), y = uH; o1 = vec4(0., 0., 0., g);
          if (y < city(p).a * 63.75 + .2) { o0 = vec4(0.); o2 = o0; o3 = o0; return; }
          float turn = mod(ij.x + 2. * ij.y, 4.) * .25, open = 0.;
          for (int a = 0; a < 16; a++) {
            float phi = (float(a) + turn) * PI / 8.; vec2 dir = vec2(cos(phi), sin(phi));
            float th = -PI * .5, d = .8, last = 0.;
            for (int i = 0; i < 17; i++) {
              vec2 q = p + dir * d; vec4 c = city(q); float gq = ground(q) - g, b = c.a * 63.75, top = gq + b, el = atan(top - y, d);
              if (el > th) {
                vec2 mid = p + dir * mix(last, d, .5); float hh, sun; vec3 L;
                if (b > 2. && top > y - .5) {
                  // a house front: sunlit down to where the shadow of the houses opposite begins
                  hh = clamp(y + tan(max(mix(th, el, .5), -1.3)) * d - gq, .5, b);
                  vec2 k = vec2(city(q + vec2(1., 0.)).a - city(q - vec2(1., 0.)).a, city(q + vec2(0., 1.)).a - city(q - vec2(0., 1.)).a), n = dot(k, k) > 1e-4 ? -normalize(k) : -dir;
                  if (dot(n, dir) > .2) n = -dir;
                  sun = smoothstep(-1.5, 1.5, hh - texture(tShade, (q - dir * 2.5 - vec2(${X0}., ${Z0}.)) / ${M}.).r) * max(dot(uSunDir, vec3(n.x, 0., n.y)), 0.);
                  L = pow(c.rgb, vec3(2.2)) * .72;
                } else {
                  sun = smoothstep(1., -1., texture(tShade, (mid - vec2(${X0}., ${Z0}.)) / ${M}.).r - b) * uSunDir.y;
                  L = b > 2. ? vec3(.36, .34, .31) : vec3(.215, .205, .19);
                }
                L *= uSunE * sun / PI + before(b > 2. ? q - dir * 2.5 : mid);
                add(L, th, el, dir); th = el;
              }
              last = d; d = d * 1.27 + .55;
            }
            open += 1. - max(sin(th), 0.);
            for (int i = 0; i < 3; i++) {
              float a0 = mix(th, PI * .5, float(i) / 3.), a1 = mix(th, PI * .5, float(i + 1) / 3.), m = .5 * (a0 + a1);
              add(sky(vec3(dir.x * cos(m), sin(m), dir.y * cos(m))), a0, a1, dir);
            }
          }
          o0 = vec4(L0 / 32., 1.); o1.rgb = Lx * 3. / 32.; o2 = vec4(Ly * 3. / 32., open / 16.); vec4 here = city(p); o3 = vec4(Lz * 3. / 32., here.a > 0. ? 1. : here.r > 0. ? 1. - here.r : 1. + here.b); // how much of a street there is below this one
        }`,
    }));
    this.laid = new Quad(new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, vertexShader: quad, uniforms: { a: { value: null }, b: { value: null }, c: { value: null }, d: { value: null } },
      fragmentShader: `precision highp float; uniform sampler2D a, b, c, d; out vec4 o;
        vec4 at(int k, ivec2 p){ return k == 0 ? texelFetch(a, p, 0) : k == 1 ? texelFetch(b, p, 0) : k == 2 ? texelFetch(c, p, 0) : texelFetch(d, p, 0); }
        void main(){
          ivec2 p = ivec2(gl_FragCoord.xy); int k = p.y / ${N * 2}; p.y -= k * ${N * 2}; o = at(k, p);
          if (texelFetch(a, p, 0).a > .5) return;
          // inside a house nothing is known, and a pavement along its wall may lie between four such points. So the outermost
          // ones take what the street beside them has, but count for next to nothing where a point of the street is near
          ivec2 lo = p / ${N} * ${N}; vec4 sum = vec4(0.); float n = 0.;
          for (int i = 0; i < 4; i++) { ivec2 q = clamp(p + ivec2(i % 2, 1 - i % 2) * (1 - i / 2 * 2), lo, lo + ${N - 1}); if (texelFetch(a, q, 0).a > .5) sum += at(k, q), n++; }
          if (n > 0.) { sum *= ${LENT} / n; o = k == 1 ? vec4(sum.rgb, o.a) : sum; }
        }`,
    }));
  }

  /** Lays the four finished parts out for the materials. */
  lay() {
    this.now.textures.forEach((t, q) => (this.laid.material.uniforms['abcd'[q]].value = t));
    this.run(this.flat, this.laid);
  }

  /** How much of the sky a point sees, counted as the shader above does: for what the page itself has to know. */
  open(x, y, z) {
    if (y < this.H(x, z) - 1 && this.roofed?.(x, z)) return 0.1; // in a street below the others
    const roof = (x, z) => this.map[((((Math.floor(z - Z0) % M) + M) % M) * M + (((Math.floor(x - X0) % M) + M) % M)) * 4 + 3] / 4, H = this.H;
    if (y < H(x, z) + roof(x, z) + 0.2) return 1; // inside a house nothing is known
    let open = 0;
    for (let a = 0; a < 16; a++) {
      const c = Math.cos((a * Math.PI) / 8), s = Math.sin((a * Math.PI) / 8);
      let most = 0;
      for (let i = 0, d = 0.8; i < 17; i++, d = d * 1.27 + 0.55) {
        const u = x + c * d, v = z + s * d, up = H(u, v) + roof(u, v) - y;
        if (up > most * d) most = up / d;
      }
      open += 1 - most / Math.hypot(1, most);
    }
    return open / 16;
  }

  /** Building heights and colours of a freshly loaded chunk. */
  put(i, j, data) {
    this.tiles.set(i + '_' + j, { i, j, data });
    this.stale = true;
  }
  drop(k) {
    this.tiles.delete(k);
  }

  compose(x, z) {
    const i0 = Math.round((x - X0) / CHUNK) - 2, j0 = Math.round((z - Z0) / CHUNK) - 2;
    if (!this.stale && i0 === this.i0 && j0 === this.j0) return false;
    Object.assign(this, { i0, j0, stale: false });
    const out = new Uint32Array(this.map.buffer).fill(0);
    for (const { i, j, data } of this.tiles.values()) {
      if (i < i0 - 1 || j < j0 - 1 || i > i0 + 4 || j > j0 + 4) continue;
      const src = new Uint32Array(data.buffer), lo = (v, v0) => Math.max(0, v0 * CHUNK - (v * CHUNK - 25)), hi = (v, v0) => Math.min(RASTER, (v0 + 4) * CHUNK - (v * CHUNK - 25));
      for (let b = lo(j, j0); b < hi(j, j0); b++) {
        const row = (((j * CHUNK - 25 + b) % M) + M) % M;
        for (let a = lo(i, i0); a < hi(i, i0); a++) {
          const v = src[b * RASTER + a];
          if (v) out[row * M + ((((i * CHUNK - 25 + a) % M) + M) % M)] = v;
        }
      }
    }
    this.tCity.needsUpdate = true;
    this.turn.value.set(i0 * CHUNK, j0 * CHUNK); // the shade pass counts from the window's own corner
    return true;
  }

  /** One slice of work per frame; everything starts again when the player moves on or the sun does. */
  update(x, z) {
    if (!this.r) return;
    const s = this.sky, l = s.csm.lights[0], U = this.quad.material.uniforms;
    if (this.slice < 0) {
      const round = this.round?.length && outside(x, z) && partAt(x, z, this.round);
      if (round) this.stand(round.on);
      else if (this.south || this.west || this.round) this.stand(this.south && (z > 2550 || (x < -3800 && z > 1100)) ? this.south : this.west && dytika(x + 150, z) ? this.west : this.centre); // where both have heights they are the same
      const lit = l.intensity * (l.color.r + l.color.g + l.color.b);
      const built = this.wait > 0 ? (this.wait--, false) : this.compose(x, z);
      if (built) this.wait = 6;
      const sunny = this.sun.distanceToSquared(s.csm.lightDirection.clone().negate()) > 1e-4;
      const sky = s.uniforms.zenith.value.b + s.uniforms.cover.value + s.uniforms.night.value;
      if (built || sunny) {
        this.sun.copy(s.csm.lightDirection).negate();
        this.run(this.shade, this.shadeQuad);
      }
      if (built || sunny || Math.hypot(x - this.at.x, z - this.at.y) > 14 || Math.abs(lit - this.lit.x) > 0.02 * (lit + 0.2) || Math.abs(sky - this.lit.y) > 0.01) {
        this.sweeps = Math.max(this.sweeps, built ? 3 : 1);
        this.lit.set(lit, sky, 0, 0);
      }
      if (!this.sweeps) return;
      this.sweeps--;
      this.slice = 0;
      this.at.set(Math.round(x / STEP) * STEP, Math.round(z / STEP) * STEP);
      U.uOrg.value.set(this.at.x - (N / 2) * STEP, this.at.y - (N / 2) * STEP);
      U.uSunE.value.set(l.color.r, l.color.g, l.color.b).multiplyScalar(l.intensity);
      U.tOld.value = this.now.textures[0];
      U.uOld.value.copy(this.uniforms.uAmb.value);
    }
    const k = this.slice++, a = k % 4, b = k >> 2;
    U.uTile.value.set(a, b);
    U.uH.value = HEIGHTS[k];
    this.next.viewport.set(a * N, b * N, N, N);
    this.next.scissor.set(a * N, b * N, N, N);
    this.run(this.next, this.quad);
    if (this.slice < HEIGHTS.length) return;
    this.slice = -1;
    [this.now, this.next] = [this.next, this.now];
    this.lay();
    this.uniforms.uAmb.value.set(U.uOrg.value.x, U.uOrg.value.y, 0, 1);
  }

  /** Three sweeps at once, for the first picture. rest: waits for the card in between. */
  async catchUp(x, z, rest) {
    this.wait = 0;
    for (let i = 0; i < 3 * HEIGHTS.length; i++) this.update(x, z), await rest();
  }

  run(target, q) {
    const r = this.r, old = r.getRenderTarget(), auto = r.autoClear;
    r.autoClear = false;
    r.setRenderTarget(target);
    q.render(r);
    r.setRenderTarget(old);
    r.autoClear = auto;
  }
}

export const ambient = new Ambient();

export const AMBIENT_GLSL = /* glsl */ `
uniform sampler2D tA; uniform vec4 uAmb;
vec4 aRead(vec2 p, float part){ return texture2D(tA, vec2(p.x, (p.y + part) * .25)); }
vec3 aL0 = vec3(0.), aX = vec3(0.), aY = vec3(0.), aZ = vec3(0.); float aOpen = 1., aBore = 0., ambK = 0.;
void ambientAt(vec3 p, vec3 n){
  vec2 g = (p.xz + n.xz * 1.35 - uAmb.xy) / ${STEP}. + .5, e = abs(g / ${N}. - .5);
  ambK = uAmb.w * smoothstep(.495, .42, max(e.x, e.y));
  if (ambK <= 0.) return;
  g = clamp(g, .5, ${N}. - .5);
  const vec2 S = 1. / vec2(${N * 4}., ${N * 2}.);
  float h = p.y - aRead(g * S, 1.).a + n.y * .5, a = ${HEIGHTS[0].toFixed(1)}, b = ${HEIGHTS[1].toFixed(1)}; int k = 0; // between which two heights. Without an array to look it up in: see table() in actors/plates.js
  ${HEIGHTS.slice(1, -1).map((y, i) => `if (h > ${y.toFixed(1)}) k = ${i + 1}, a = ${y.toFixed(1)}, b = ${HEIGHTS[i + 2].toFixed(1)};`).join(' ')}
  float f = clamp((h - a) / (b - a), 0., 1.);
  vec2 u = (g + vec2(k % 4, k / 4) * ${N}.) * S, v = (g + vec2((k + 1) % 4, (k + 1) / 4) * ${N}.) * S;
  vec4 c = mix(aRead(u, 0.), aRead(v, 0.), f);
  if (c.a < ${(LENT * 0.1).toFixed(4)}) { ambK = 0.; return; }
  ambK *= smoothstep(${(LENT * 0.1).toFixed(4)}, ${(LENT * 0.7).toFixed(4)}, c.a); // where nothing was measured the plain light of the sky takes over, and not from one pixel to the next
  vec4 y = mix(aRead(u, 2.), aRead(v, 2.), f);
  aL0 = c.rgb / c.a; aY = y.rgb / c.a; aOpen = y.a / c.a;
  aX = mix(aRead(u, 1.).rgb, aRead(v, 1.).rgb, f) / c.a;
  vec4 z = mix(aRead(u, 3.), aRead(v, 3.), f) / c.a; aZ = z.rgb;
  // below the ground, where a street runs under another: no sky, but the lamps along its roof, day and night. At night the picture as a whole is darker, so there they count for more
  // and under a road on pillars (over 1, see raster() in chunk.worker.js), as before the terminal of an airport: up to there it is roofed as well
  aBore = max(max(1. - z.a, 0.) * smoothstep(-.5, -1.2, h), clamp(z.a - 1., 0., 1.) * smoothstep(5.1, 4.7, h));
  if (aBore > 0.) {
    vec3 L = vec3(.30, .262, .205) * (1. + .8 * uLampOn); float sky = 1. - aBore;
    aL0 = mix(aL0, L, aBore); aX *= sky; aY = mix(aY, L * .5, aBore); aZ *= sky; aOpen = mix(aOpen, -.2, aBore);
  }
}
/** Light falling on a surface facing n, and light arriving from direction d. */
vec3 ambientE(vec3 n){ return max(3.14159 * aL0 + 2.0944 * (aX * n.x + aY * n.y + aZ * n.z), aL0 * .85); }
vec3 ambientL(vec3 d){ return max(aL0 + aX * d.x + aY * d.y + aZ * d.z, aL0 * .15); }
/** 1 where direction d reaches the open sky. */
float ambientOpen(vec3 d){ return smoothstep(-.16, .16, d.y - (1. - aOpen)); }
`;
