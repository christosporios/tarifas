// How far every point of the street has moved in the picture since the last one: from the camera's own movement for all that stands
// still, and from their own for cars, riders and people. The rebuilt picture and the blur of movement both need to know.
import * as THREE from 'three';
import { U } from '../world/materials.js';
import { half, LIN, pass } from './quad.js';

const movers = new THREE.Scene(), DRAWN = Symbol('drawn');
const now = { value: new THREE.Matrix4() }, was = { value: new THREE.Matrix4() }, tDepth = { value: null };
movers.matrixWorldAutoUpdate = false;

/** Rigid is close enough for a walker as well: arms and legs stay within a pixel or two of where the body says. */
const material = new THREE.ShaderMaterial({
  uniforms: { now, was, tDepth, clip: U.clip }, side: THREE.DoubleSide, depthTest: false, depthWrite: false,
  vertexShader: /* glsl */ `attribute vec4 w0, w1, w2, w3; uniform mat4 now, was; varying vec4 a, b;
    void main(){ a = now * instanceMatrix * vec4(position, 1.); b = was * mat4(w0, w1, w2, w3) * vec4(position, 1.); gl_Position = projectionMatrix * viewMatrix * instanceMatrix * vec4(position, 1.); }`,
  fragmentShader: /* glsl */ `uniform sampler2D tDepth; uniform vec2 clip; varying vec4 a, b; ${LIN}
    void main(){ float z = lin(gl_FragCoord.z); if (abs(z - lin(texelFetch(tDepth, ivec2(gl_FragCoord.xy), 0).r)) > .02 + z * .02) discard; gl_FragColor = vec4((a.xy / a.w - b.xy / b.w) * .5, z, 1.); }`,
});

/** Lets a pool of moving things be followed. before(i, thing) goes with every setMatrixAt(i, m): it notes where the thing was drawn last. */
export function follow(mesh) {
  const max = mesh.instanceMatrix.count, all = new THREE.InstancedInterleavedBuffer(new Float32Array(max * 16), 16).setUsage(THREE.DynamicDrawUsage);
  for (let k = 0; k < 4; k++) mesh.geometry.setAttribute('w' + k, new THREE.InterleavedBufferAttribute(all, 4, k * 4));
  const twin = new THREE.InstancedMesh(mesh.geometry, material, 0);
  twin.instanceMatrix = mesh.instanceMatrix;
  twin.frustumCulled = twin.matrixAutoUpdate = false;
  movers.add(twin);
  twin.mesh = mesh;
  mesh.before = (i, thing) => {
    const m = mesh.instanceMatrix.array, o = i * 16, old = (thing[DRAWN] ??= m.slice(o, o + 16));
    // whoever has just turned up somewhere else has not flown there
    if (Math.abs(old[12] - m[o + 12]) + Math.abs(old[14] - m[o + 14]) > 6) old.set(m.subarray(o, o + 16));
    all.array.set(old, o);
    for (let k = 0; k < 16; k++) old[k] = m[o + k];
    all.needsUpdate = true;
  };
}

/** The same for what is not in a pool: n parts, each with a place of its own. now(A) writes their matrices into A and gives the geometry,
    or nothing while it is not to be seen. Returns how to stop. */
export function followParts(n, now) {
  const A = Array.from({ length: n }, () => new THREE.Matrix4()), B = A.map((m) => m.clone()), own = material.clone();
  Object.assign(own, { uniforms: { ...material.uniforms, A: { value: A }, B: { value: B } } });
  own.vertexShader = `${n > 1 ? 'attribute vec4 skinIndex;' : ''} uniform mat4 A[${n}], B[${n}], now, was; varying vec4 a, b;
    void main(){ int k = ${n > 1 ? `int(skinIndex.x); if (k >= ${n}) k = (k - ${n}) / 4` : '0'}; vec4 p = A[k] * vec4(position, 1.); a = now * p; b = was * B[k] * vec4(position, 1.); gl_Position = projectionMatrix * viewMatrix * p; }`;
  const twin = new THREE.Mesh(new THREE.BufferGeometry(), own);
  twin.frustumCulled = twin.matrixAutoUpdate = false;
  let seen = false;
  twin.look = () => {
    const g = now(A);
    if ((twin.visible = !!g)) twin.geometry = g;
    if (g && !seen) twin.done(); // it was not there before, so it has not moved
    seen = !!g;
  };
  twin.done = () => { for (let i = 0; i < n; i++) B[i].copy(A[i]); };
  movers.add(twin);
  return () => (movers.remove(twin), own.dispose());
}

export class Motion {
  constructor() {
    this.out = half(4, 4, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    // out.xy: distance moved, in widths and heights of the picture. out.z: metres from the lens. out.a: 1 for what can move by itself
    this.still = pass({ tDepth, clip: U.clip, back: { value: new THREE.Matrix4() } }, /* glsl */ `
      uniform sampler2D tDepth; uniform vec2 clip; uniform mat4 back; varying vec2 u; ${LIN}
      void main(){ float d = texelFetch(tDepth, ivec2(gl_FragCoord.xy), 0).r; vec4 b = back * vec4(vec3(u, d) * 2. - 1., 1.); gl_FragColor = vec4(u - (b.xy / b.w * .5 + .5), min(lin(d), 6e4), 0.); }`);
  }
  setSize(w, h) {
    this.out.setSize(w, h);
  }
  /** view: this picture's matrix without the shake. The camera's own projection still has it. */
  render(r, src, camera, view) {
    tDepth.value = src.depthTexture;
    now.value.copy(view);
    was.value.copy(U.prevVP.value);
    this.still.u.back.value.copy(view).invert().premultiply(was.value);
    this.still.draw(r, this.out);
    let any = false;
    for (const t of movers.children) {
      const m = t.mesh;
      if (t.look) t.look();
      else (t.visible = m.visible && m.count > 0), (t.count = m.count);
      any ||= t.visible;
    }
    if (!any) return;
    const auto = r.autoClear;
    r.autoClear = false;
    r.render(movers, camera);
    for (const t of movers.children) if (t.visible) t.done?.();
    r.autoClear = auto;
  }
}
