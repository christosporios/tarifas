// The road map: for every spot near the car, where it lies in the street. The street network is drawn from above into
// one small picture, and the asphalt and the paint read them to put wear where wheels, oil and rain put it.
import * as THREE from 'three';
import { LOOK } from '#look';
import { SMALL } from '../level.js';

const N = SMALL ? 512 : 1024, TEXEL = 0.4, SPAN = N * TEXEL;
const STEP = SMALL ? 20 : 45; // metres driven before it is drawn again

export class Roads {
  constructor() {
    this.target = new THREE.WebGLRenderTarget(N, N * 2, { type: THREE.HalfFloatType, depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, anisotropy: 8 });
    this.uniforms = {
      // lower half: metres from the nearest lane's centre, from the street's centre (right is plus), half width, how much of this holds
      // upper half: way along the street as a clock hand (128 m a turn), how near a stop, a number of its own
      tRoad: { value: this.target.texture },
      uRoadAt: { value: new THREE.Vector3(1e6, 1e6, 1 / SPAN) },
    };
    this.camera = new THREE.OrthographicCamera(-SPAN / 2, SPAN / 2, SPAN / 2, -SPAN / 2, -1, 1);
    this.scene = new THREE.Scene();
    this.mesh = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, side: THREE.DoubleSide, uniforms: { half_: { value: SPAN / 2 }, upper: { value: false } },
      vertexShader: /* glsl */ `
        in vec4 way; in vec4 lanes; in vec4 ends; out vec4 vWay; flat out vec4 vLanes, vEnds; uniform float half_;
        void main(){ vWay = way; vLanes = lanes; vEnds = ends; gl_Position = vec4(position.xy / half_, 0., 1.); }`,
      fragmentShader: /* glsl */ `
        in vec4 vWay; flat in vec4 vLanes, vEnds; out vec4 o; uniform bool upper;
        void main(){
          // vWay: from the centre, along, half width, number. vEnds: length, how wide the crossing is at either end (minus: goes straight on), lanes that go the other way
          float d = vWay.x, s = vWay.y; vec4 l = abs(d - vLanes); float m = min(min(l.x, l.y), min(l.z, l.w));
          int n = int(vEnds.w); bool back = n > 0 && m == l.x || n > 1 && m == l.y;
          float a = s - abs(vEnds.y), b = vEnds.x - s - abs(vEnds.z);
          float hold = (vEnds.y > 0. ? smoothstep(-2., 4., a) : 1.) * (vEnds.z > 0. ? smoothstep(-2., 4., b) : 1.);
          float on = back ? a : b, stop = (back ? vEnds.y : vEnds.z) == 0. ? 0. : exp(-max(on, 0.) / 13.);
          float t = s * 6.2831853 / 128.;
          o = upper ? vec4(cos(t), sin(t), stop, vWay.w) : vec4(min(m, 4.), d, vWay.z, hold);
        }`,
    }));
    this.mesh.frustumCulled = false;
    this.scene.add(this.mesh);
  }

  /** Strips for the streets in reach, small ones first so that the large ones lie on top. */
  build(cx, cz) {
    const R = SPAN / 2 + 10, seen = new Set(), pos = [], way = [], lanes = [], ends = [], idx = [];
    for (const { e } of this.nav.hash.query(cx - R, cz - R, cx + R, cz + R)) if (e.cls < 6) seen.add(e);
    const out = (e, n) => { // direction in which a street leaves a crossing
      const p = e.pts, a = n === e.a ? p[0] : p[p.length - 1], b = n === e.a ? p[1] : p[p.length - 2], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    };
    /** Width of the crossing at an end; minus when the wheels just carry on, 0 when nothing crosses. */
    const end = (e, n) => {
      const others = (this.nav.nodes[n].all || []).filter((o) => o !== e && o.cls < 6);
      if (!others.length) return 0;
      const [x, z] = out(e, n), side = (o) => { const [a, b] = out(o, n); return x * a + z * b; };
      const on = others.find((o) => side(o) < -0.9), across = others.filter((o) => o !== on && Math.abs(side(o)) < 0.9);
      if (!across.length) return on ? 0 : 0.01;
      const w = Math.max(...across.map((o) => o.hw)), greater = across.some((o) => o.cls < e.cls || (o.cls === e.cls && o.i > e.i));
      return on && !greater ? -w : w;
    };
    for (const e of [...seen].sort((a, b) => b.cls - a.cls || a.i - b.i)) {
      const p = e.pts, n = p.length, own = ((e.i * 0.61803) % 1) * 0.98 + 0.01 + 2 * (LOOK.setts?.kind(e) || 0), L = [...(e.one ? e.bwd : e.bwd.slice(0, 2)).map((o) => -o), ...e.fwd].slice(0, 4), E = [e.len, end(e, e.a), end(e, e.b), Math.min(2, e.bwd.length)];
      while (L.length < 4) L.push(99);
      for (let k = 0; k < n; k++) {
        const a = p[Math.max(0, k - 1)], b = p[Math.min(n - 1, k + 1)], c = p[k];
        let x = 0, z = 0;
        for (const [u, v] of [[a, c], [c, b]]) {
          const l = Math.hypot(v[0] - u[0], v[1] - u[1]);
          if (l > 0.01) (x += (v[0] - u[0]) / l), (z += (v[1] - u[1]) / l);
        }
        const l = Math.hypot(x, z) || 1, two = k > 0 && k < n - 1 ? Math.min(1.6, 2 / l) : 1, w = e.hw + 0.6, over = k === 0 ? -1 : k === n - 1 ? 1 : 0;
        (x /= l), (z /= l);
        const q = pos.length / 3;
        for (const s of [-1, 1]) {
          pos.push(c[0] - cx + x * over - z * s * w * two, c[1] - cz + z * over + x * s * w * two, 0);
          way.push(s * w, e.cum[k] + over, e.hw, own), lanes.push(...L), ends.push(...E);
        }
        if (k) idx.push(q - 2, q - 1, q, q - 1, q + 1, q);
      }
    }
    const g = new THREE.BufferGeometry();
    for (const [n, a, s] of [['position', pos, 3], ['way', way, 4], ['lanes', lanes, 4], ['ends', ends, 4]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, s));
    g.setIndex(idx);
    this.mesh.geometry.dispose();
    this.mesh.geometry = g;
  }

  /** Called before every picture; mostly has nothing to do. */
  draw(renderer, x, z) {
    const at = this.uniforms.uRoadAt.value;
    if (!this.nav || Math.max(Math.abs(x - at.x), Math.abs(z - at.y)) < STEP) return;
    at.set(Math.round(x / TEXEL) * TEXEL, Math.round(z / TEXEL) * TEXEL, 1 / SPAN);
    this.build(at.x, at.y);
    const was = renderer.getRenderTarget(), c = renderer.getClearColor(new THREE.Color()), a = renderer.getClearAlpha();
    renderer.setClearColor(0, 0);
    for (const upper of [false, true]) {
      this.target.viewport.set(0, upper ? N : 0, N, N);
      this.target.scissor.copy(this.target.viewport);
      this.target.scissorTest = true;
      this.mesh.material.uniforms.upper.value = upper;
      renderer.setRenderTarget(this.target);
      renderer.clear();
      renderer.render(this.scene, this.camera);
    }
    renderer.setClearColor(c, a);
    renderer.setRenderTarget(was);
  }
}

export const roads = new Roads();

/** road(): reads the map at a place. Fills rL (from the lane's centre), rD (from the street's), rK (to the kerb), rOn (how much it holds), rS (along), rStop, rId. */
export const ROAD_GLSL = /* glsl */ `
uniform sampler2D tRoad; uniform vec3 uRoadAt;
float rL = 2., rD = 0., rK = 9., rOn = 0., rS = 0., rStop = 0., rId = 0.;
void road(vec2 p){
  vec2 u = (p - uRoadAt.xy) * uRoadAt.z, e = abs(u); float rim = smoothstep(.49, .45, max(e.x, e.y));
  if (rim <= 0.) return;
  u.y = u.y * .5 + .25; vec4 a = texture2D(tRoad, u + vec2(.5, 0.)), b = texture2D(tRoad, u + .5);
  rL = a.x; rD = a.y; rK = a.z - abs(a.y); rOn = rim * smoothstep(.35, .95, a.w); rStop = b.z * rim; rId = floor(b.w * 64. + .5);
  rS = (atan(b.y, b.x + 1e-6) / 6.2831853 + .5) * 128.; // where no street runs both are 0, and that has no angle
}
`;
