// The street is drawn smaller than it is shown, each time a fraction of a pixel to the side, and put together from the last dozen
// pictures. That gives finer edges than drawing it whole, for less than half the work.
import * as THREE from 'three';
import { LEVEL, LEVELS } from '../level.js';
import { NEW } from '../look.js';
import { U } from '../world/materials.js';
import { half, LIN, pass } from './quad.js';
import { snow } from '../world/snow.js';

const halton = (i, b) => {
  let f = 1, r = 0;
  for (; i > 0; i = Math.floor(i / b)) (f /= b), (r += f * (i % b));
  return r;
};
const TURNS = 18, SHAKE = Array.from({ length: TURNS }, (_, i) => [halton(i + 1, 2) - 0.5, halton(i + 1, 3) - 0.5]);

/** A flake or a drop is somewhere else in every picture: put together with the last ones, nothing is left of it. Where one is the street is a little see-through (world/flakes.js, world/weather.js), and only this picture counts. */
export const FLAKE = 0.85;
export const FALLING = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.ConstantAlphaFactor, blendAlpha: NEW && LEVELS[LEVEL].fine ? FLAKE : 1 };
const FALLS = `float thin = texelFetch(tNow, clamp(o, ivec2(0), last), 0).a; if (max(rains, falls) > .01 && thin > .5 && thin < .97) take = 1.;`;

export class Rebuild {
  constructor() {
    this.pair = [half(4, 4), half(4, 4)];
    this.at = [0, 0];
    this.n = 0;
    this.fresh = true;
    this.eye = new THREE.Vector3();
    this.at3 = new THREE.Vector3();
    this.keep = new THREE.Matrix4();
    this.keepInv = new THREE.Matrix4();
    this.quad = pass({ tNow: { value: null }, tMotion: { value: null }, tOld: { value: null }, tWas: U.prevDepth, clip: U.clip, shake: { value: new THREE.Vector2() }, k: { value: new THREE.Vector2() }, go: { value: 0 }, rains: U.rain, falls: snow.felt }, /* glsl */ `
      uniform sampler2D tNow, tMotion, tOld, tWas; uniform vec2 shake, k, clip; uniform float go; varying vec2 u; uniform float rains, falls; ${LIN}
      // brightness and colour apart, and squeezed so that one lamp does not outvote everything round it
      vec3 toY(vec3 c){ c /= 1. + max(c.r, max(c.g, c.b)); return vec3(dot(c, vec3(.25, .5, .25)), .5 * (c.r - c.b), dot(c, vec3(-.25, .5, -.25))); }
      vec3 fromY(vec3 y){ vec3 c = max(vec3(y.x + y.y - y.z, y.x + y.z, y.x - y.y - y.z), 0.); return c / max(1. - max(c.r, max(c.g, c.b)), .004); }
      /** The old picture between its pixels, without the softness that plain reading would add every time. */
      vec3 old(vec2 p){
        vec2 S = vec2(textureSize(tOld, 0)), q = p * S, c = floor(q - .5) + .5, f = q - c;
        vec2 w0 = f * (-.5 + f * (1. - .5 * f)), w1 = 1. + f * f * (-2.5 + 1.5 * f), w2 = f * (.5 + f * (2. - 1.5 * f)), w3 = f * f * (-.5 + .5 * f), w = w1 + w2, m = (c + w2 / w) / S, a = (c - 1.) / S, b = (c + 2.) / S;
        vec4 s = vec4(textureLod(tOld, m, 0.).rgb, 1.) * w.x * w.y
          + vec4(textureLod(tOld, vec2(m.x, a.y), 0.).rgb, 1.) * w.x * w0.y + vec4(textureLod(tOld, vec2(m.x, b.y), 0.).rgb, 1.) * w.x * w3.y
          + vec4(textureLod(tOld, vec2(a.x, m.y), 0.).rgb, 1.) * w0.x * w.y + vec4(textureLod(tOld, vec2(b.x, m.y), 0.).rgb, 1.) * w3.x * w.y;
        return max(s.rgb / s.a, 0.);
      }
      void main(){
        ivec2 last = textureSize(tNow, 0) - 1; vec2 q = u * vec2(last + 1) + shake; ivec2 o = ivec2(floor(q));
        vec3 sum = vec3(0.), soft = vec3(0.), a = vec3(0.), b = vec3(0.), lo = vec3(9.), hi = vec3(-9.); float w = 0., ws = 0., n = 0., best = 0., near = 1e6, own = 0.; vec2 v = vec2(0.);
        for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) {
          ivec2 p = clamp(o + ivec2(x, y), ivec2(0), last); vec4 s = texelFetch(tNow, p, 0);
          if (s.a < .5) continue; // the cabin hides it
          vec3 c = toY(s.rgb); vec2 d = (vec2(o) + vec2(x, y) + .5 - q) * k.y; float g = exp(-3.2 * dot(d, d)), gs = exp(-.9 * dot(d, d));
          sum += c * g; w += g; soft += c * gs; ws += gs; best = max(best, g); a += c; b += c * c; n += 1.; lo = min(lo, c); hi = max(hi, c);
          if (x == 0 || y == 0) { vec4 m = texelFetch(tMotion, p, 0); if (m.z > .355 && m.z < near) { near = m.z; v = m.xy; own = m.a; } } // edges go with whatever is in front
        }
        if (n < .5) { gl_FragColor = vec4(texelFetch(tNow, clamp(o, ivec2(0), last), 0).rgb, -60.); return; } // far below any other: the least of it that is read along says that there is no past
        vec3 c = sum / max(w, 1e-4); vec2 p = u - v;
        if (k.x > .99 || min(p.x, p.y) < 0. || max(p.x, p.y) > 1. || textureLod(tOld, p, 0.).a < .99) { gl_FragColor = vec4(fromY(soft / ws), 1.); return; }
        // what something stood in front of until now has no past: a soft guess is better than the trail of a wheel. The last picture was shaken another way: with fewer dots than these a gap between two bars loses its past again and again while all stands still
        ivec2 i = ivec2(p * vec2(last + 1)); float was = 0., fore = 1.; for (int j = 0; j < 5; j++) { float d = texelFetch(tWas, clamp(i + ivec2(j == 1 ? 1 : j == 2 ? -1 : 0, j == 3 ? 1 : j == 4 ? -1 : 0), ivec2(0), last), 0).r; was = max(was, d); fore = min(fore, d); }
        if (lin(was) < near * .97 - .15) { gl_FragColor = vec4(fromY(soft / ws), 1.); return; }
        a /= n; b = sqrt(max(b / n - a * a, 0.));
        // while the cab moves, a lamp or a pole slides over what is behind it, and what it left there is no flicker: the sky kept a stripe of every lamp for a second. A wire in the sky is taken to be there, 15 m away: the last picture may have missed it
        float front = min(lin(fore), near > 2e4 ? 15. : 1e6), slid = front < near * .97 - .15 ? go / front : 0.;
        float noise = max(textureLod(tOld, p, 0.).a - 1., 0.) * .25 / (1. + 4. * slid), px = length(v * vec2(textureSize(tOld, 0))), wide = mix(2.6, 1., clamp(px * .1, 0., 1.));
        vec3 h = toY(old(p)), l = max(lo, a - b * wide), t = min(hi, a + b * wide), mid = .5 * (l + t), e = .5 * (t - l) + 1e-4 + noise / (1. + px), d = h - mid;
        vec3 r = abs(d / e); h = mid + d / max(1., max(r.x, max(r.y, r.z))); // no colour that is nowhere near here now
        float same = 1. - abs(c.x - h.x) / max(max(c.x, h.x), .15); // flicker is trusted less than a steady change
        float take = k.x * mix(.55, 1.25, clamp(px * .15, 0., 1.)) * mix(.45, 1., same * same) * mix(.35, 1., best);${FALLS}
        // 1 and four times how much this place differs from one shake to the next. A wire that only some of the pictures hit is not to be thrown out by those that miss it, or it blinks; a shadow or a car that comes by is new only once
        gl_FragColor = vec4(fromY(mix(h, c, take)), 1. + 4. * (own * px > .1 ? 0. : min(mix(noise, abs(c.x - h.x), .08), .4)));
      }`);
  }
  setSize(W, H, w) {
    this.W = W;
    this.H = H;
    this.quad.u.k.value.y = W / w;
  }
  /** Moves the lens a fraction of a pixel of a picture w by h. */
  shake(camera, w, h) {
    const [x, y] = (this.at = SHAKE[this.n++ % TURNS]), e = camera.projectionMatrix.elements;
    this.keep.copy(camera.projectionMatrix);
    this.keepInv.copy(camera.projectionMatrixInverse);
    e[8] -= (2 * x) / w;
    e[9] -= (2 * y) / h;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  }
  still(camera) {
    camera.projectionMatrix.copy(this.keep);
    camera.projectionMatrixInverse.copy(this.keepInv);
  }
  render(r, now, motion, camera) {
    const [old, next] = this.pair, u = this.quad.u;
    // how far the lens has come since the last picture, in dots of a thing that stands a metre away
    u.go.value = this.eye.distanceTo(this.at3.setFromMatrixPosition(camera.matrixWorld)) * camera.projectionMatrix.elements[5] * this.H * 0.5;
    this.eye.copy(this.at3);
    if (next.width !== this.W || next.height !== this.H) next.setSize(this.W, this.H); // the old one may still have another size: it is read all the same
    u.tNow.value = now.texture;
    u.tMotion.value = motion.texture;
    u.tOld.value = old.texture;
    u.shake.value.fromArray(this.at);
    u.k.value.x = this.fresh ? 1 : 0.11;
    this.fresh = false;
    this.quad.draw(r, next);
    this.pair = [next, old];
    return next;
  }
}
