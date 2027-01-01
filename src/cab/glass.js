// Window glass: shows the street behind it, bent through rain drops and cleared by the wipers.
import * as THREE from 'three';
import { snow } from '../world/snow.js';

/** The wipers' path, in the shader's metres on the glass (1.36 across, .8 up): spindles, reach, offset of the blade from its arm, resting angle, stroke. */
export const WIPE = { base: 0.022, sweep: 1.62, off: 0.062, blades: [{ at: [0.25, -0.044], r0: 0.07, r1: 0.7 }, { at: [0.76, -0.044], r0: 0.05, r1: 0.545 }] };
/** Where a place on the glass is for one of them: how far from its spindle, and how far it has swung when it gets there. */
export function stroke({ at }, x, y) {
  const dx = x - at[0], dy = y - at[1], l = Math.max(Math.hypot(dx, dy), WIPE.off);
  return { r: Math.sqrt(l * l - WIPE.off ** 2), a: Math.atan2(dy, dx) - Math.asin(WIPE.off / l) - WIPE.base };
}
const f = (v) => v.toFixed(4);
/** What has melted on the glass is a little rain, for which the wipers go now and then. */
export const MELTS = 0.08;
const swept = WIPE.blades.map((b) => `since(m, vec2(${b.at.map(f)}), ${f(b.r0)}, ${f(b.r1)})`).join(', ');

/** Flakes on the windscreen: each lies for a moment, turns to glass from its rim and is gone, or the blade takes it. */
const LANDS = /* glsl */ `
            if (snow > .01) {
              vec2 m = m0; float white = 0., age = min(${swept});
              for (int i = 0; i < 2; i++) {
                float cell = i == 0 ? .042 : .027; vec2 g = floor(m0 / cell); float h = h21(g + float(i) * 13.), pace = .16 + .2 * h, t = time * pace + h * 9., lies = fract(t) / pace, turn = floor(t);
                if (h21(g + turn * 1.7 + 4.) > snow * .2 || lies > age) continue;
                vec2 d = fract(m0 / cell) - .5 - (vec2(h21(g + turn), h21(g + turn + 7.)) - .5) * .5; float a = h21(g + turn + 11.) * 6.28; d *= cell;
                float big = mix(.0024, .0060, h21(g + turn + 2.)) * mix(.6, 1., smoothstep(.12, .5, length(m0 - vec2(.42, .42)))); // three crystals that have caught each other; small where the driver looks through
                float r = min(length(d), min(length(d - vec2(cos(a), sin(a)) * big * .8) * 1.35, length(d - vec2(cos(a + 2.3), sin(a + 2.3)) * big * .75) * 1.6));
                float melt = smoothstep(.3, .95, fract(t));
                white = max(white, smoothstep(big, big * .15, r + melt * big * .8) * (1. - .6 * melt) * smoothstep(0., .02, fract(t)));
              }
              c = mix(c, max(vec3(dot(dirtLit, vec3(.3, .5, .2))) * vec3(1.42, 1.46, 1.52), textureLod(tWorld, suv, 6.).rgb * 1.5 + .02), white * .88);
            }`;

export const glassMaterial = (uniforms, screen) =>
  new THREE.ShaderMaterial({
      side: THREE.DoubleSide, depthWrite: false, uniforms, defines: screen ? { SCREEN: 1 } : {},
      vertexShader: 'varying vec2 vU; varying vec4 vC; varying vec3 vP, vL, vN; void main(){ vU = uv; vL = position; vN = normal; vec4 p = modelViewMatrix * vec4(position, 1.); vP = p.xyz; gl_Position = vC = projectionMatrix * p; }',
      fragmentShader: /* glsl */ `
        uniform sampler2D tWorld, tNoise; uniform float time, rain, wet, night, speed; uniform vec4 wiper; uniform vec3 sunView, sunCol, dashLit;
        #ifdef SCREEN
          uniform sampler2D tDirt; uniform float dirt; uniform vec3 dirtLit; // see dirt.js
        #else
          uniform float down; // how far this window is open
        #endif
        varying vec2 vU; varying vec4 vC; varying vec3 vP, vL, vN;
        float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
        const float SWEEP = ${f(WIPE.sweep)};
        // Seconds since the blade last crossed this point; large where it never reaches.
        float since(vec2 m, vec2 pivot, float r0, float r1) {
          vec2 d = m - pivot; float l = length(d);
          if (l <= ${f(WIPE.off)}) return 60.;
          float r = sqrt(l * l - ${f(WIPE.off ** 2)}), a = atan(d.y, d.x) - asin(${f(WIPE.off)} / l) - ${f(WIPE.base)};
          if (r < r0 || r > r1 || a < 0. || a > SWEEP) return 60.;
          float T = wiper.y, x = acos(1. - 2. * a / SWEEP) / 6.28318 * T;
          float now = wiper.x;
          if (wiper.w > 0. && now < x) return wiper.w; // the first stroke has not come by here yet: what has fallen so far is still there
          return min(mod(now - x, T), mod(now - (T - x), T)) + wiper.z;
        }
        // Drops on a jittered grid; each forms after its own delay. Returns lens offset and mask.
        vec3 drops(vec2 p, float cell, float age, float fill, float seed) {
          vec2 g = floor(p / cell), f = fract(p / cell) - .5;
          float h = h21(g + seed), born = h21(g + seed + 9.) * fill;
          if (age < born) return vec3(0.);
          float grow = clamp((age - born) * 3., 0., 1.);
          vec2 c = (vec2(h21(g + seed + 3.), h21(g + seed + 5.)) - .5) * .5;
          vec2 d = (f - c) * vec2(1., .82);
          float rad = mix(.12, .34, h * h) * grow;
          float r = length(d);
          float m = smoothstep(rad, rad * .72, r);
          return vec3(d / rad * m, m);
        }
        void main(){
          vec2 suv = vC.xy / vC.w * .5 + .5;
          vec2 off = vec2(0.); float mask = 0., film = 0.;
          vec2 m0 = vec2(vU.x * 1.36, vU.y * .8);
          #ifndef SCREEN
            // above the edge of the lowered glass there is nothing but the street
            float edge = (1. - down - vU.y) * .48;
            if (edge < 0.) { gl_FragColor = vec4(textureLod(tWorld, suv, 0.).rgb, 1.); return; }
          #endif
          if (wet > .02) {
            #ifdef SCREEN
              vec2 m = vec2(vU.x * 1.36, vU.y * .8);
              float age = min(${swept});
            #else
              vec2 m = vec2(vU.x * 1.1, (vU.y + down) * .42); float age = 60.;
            #endif
            float fill = mix(26., 2.2, rain);
            float amt = clamp(rain * 1.4 + wet * .25, 0., 1.);
            for (int i = 0; i < 3; i++) {
              float s = i == 0 ? .034 : i == 1 ? .019 : .011;
              vec3 d = drops(m + vec2(0., i == 0 ? time * .004 : 0.), s, age * (i == 2 ? 2. : 1.), fill * 1.5, float(i) * 17.);
              if (h21(floor(m / s) + float(i) * 31.) > amt) d *= 0.;
              off += d.xy * (i == 0 ? 1. : .7); mask = max(mask, d.z);
            }
            // trickles
            float cx = floor(m.x / .045), tr = h21(vec2(cx, 3.));
            float head = fract(time * (.05 + .09 * tr) + tr * 7.);
            float wob = sin(m.y * 40. + tr * 30.) * .006;
            float dx = m.x - (cx + .5) * .045 - wob, y = 1. - vU.y;
            float trail = smoothstep(.0055, .002, abs(dx)) * step(y, head) * smoothstep(head - .55, head, y) * step(.45, tr) * step(1.2, age) * rain;
            off += vec2(dx * 120., -.35) * trail; mask = max(mask, trail);
            film = smoothstep(.0, 5., age) * rain * .55;
          }
          vec2 uv = suv + off * vec2(-.055, -.07);
          vec3 c = textureLod(tWorld, clamp(uv, .002, .998), mask > .05 ? 1.2 : film * 2.4).rgb;
          c = mix(c, c * vec3(.93, .97, .955), .8);LANDS
          if (mask > .05) c = c * (.72 + .5 * smoothstep(-.6, .8, off.y)) + sunCol * .015;
          // dust catching low sun
          float g = pow(max(dot(normalize(vP), sunView), 0.), 10.);
          float dust = texture2D(tNoise, vU * vec2(2.1, 1.3)).g * .6 + texture2D(tNoise, vU * 9.).b * .4;
          c += sunCol * g * (.003 + .022 * dust * dust) * (1. - mask) * (1. - .8 * wet);
          #ifdef SCREEN
            if (dirt > .004) {
              vec2 d = texture2D(tDirt, vU).rg * dirt * (1. - mask) * (1. - .7 * min(wet * 1.5, 1.));
              c = mix(c, dirtLit * vec3(1.02, .94, .8), d.r * .3) + sunCol * g * .07 * d.r; // pale against the street, and it glows towards the sun
              c = mix(c, dirtLit * vec3(.3, .25, .19), d.g * .8);
            }
            // sun strip along the top
            c *= mix(vec3(.36, .52, .56), vec3(1.), smoothstep(1., .86, vU.y));
            // the top of the dashboard mirrored in the glass, where the mirrored ray comes down on it
            vec3 I = normalize(vL - cameraPosition), N = normalize(vN), R = reflect(I, N);
            vec3 h = vL + R * ((.911 - vL.y) / min(R.y, -.02));
            float back = 1.035 - .19 * h.z * h.z - h.x, on = smoothstep(.57, .6, h.x) * smoothstep(0., .02, back) * smoothstep(.76, .72, abs(h.z)) * step(R.y, -.02);
            on *= 1. - .7 * smoothstep(.055, .062, back) * smoothstep(.1, .093, back) * smoothstep(.03, .04, abs(h.z)) * smoothstep(.63, .62, abs(h.z)); // the vents are holes
            c += dashLit * on * (.09 + 1.9 * pow(max(1. - abs(dot(I, N)), 0.), 5.)) * (1. - mask);
            // black ceramic border, breaking up into dots too fine to count from the seat
            vec2 e = vec2(min(vU.x, 1. - vU.x) * 1.34, min(1. - vU.y, vU.y * 1.6) * .8), pod = abs(vU - vec2(.468, 1.)) * vec2(1.36, .8);
            float edge = min(min(e.x, e.y), length(max(pod - vec2(.012, .082), 0.)) - .014);
            float cover = 1. - smoothstep(.011, .033, edge), px = fwidth(m0.x) / .0036 + fwidth(m0.y) / .0036, rad = sqrt(cover) * .62;
            float dots = smoothstep(rad + px * .5, rad - px * .5, length(fract(m0 / .0036) - .5));
            c = mix(c, vec3(.005), max(mix(dots, cover, smoothstep(.22, .55, px)), smoothstep(.96, 1., cover)) * step(1e-3, cover));
          #else
            c *= vec3(.93, .97, .95);
            if (down > 0.) c = mix(c, c * vec3(.5, .75, .66) + .06 * max(c.g, .02) , smoothstep(.0045, .002, edge) * .85);
          #endif
          gl_FragColor = vec4(c, 1.);
        }`.replace('LANDS', snow.on && screen ? LANDS : '').replace('uniform vec4 wiper;', snow.on ? `uniform vec4 wiper; uniform float snow;\n#define rain max(rain, snow * ${MELTS / 2})\n#define wet (wet * .12)\n` : 'uniform vec4 wiper;'),
  });
