// The sea. One flat sheet to the horizon, and all of its waves are in the shader. What a driver sees of it is a strip far away, looked at from almost the side: there
// no wave is seen by itself, but together they are what makes the sea dark and blue under a white horizon. So wherever a wave is smaller than a pixel we go on with how steep
// the waves are there on the average, and with the slopes among them that face us: those mirror the sky well above the horizon, and are partly looked into.
import * as THREE from 'three';
import { U } from './materials.js';
import { SANE } from '../picture/quad.js';
import { heaven } from './sky.js';
import { height, LAMP } from './lights.js';
import { N, STEEP } from './waves.js';
import { SMALL } from '../level.js';
import { X0, Z0, CHUNK, CELL, COAST } from '../../tools/geo.mjs';
import { CITY } from '#here';

const LAMPS = SMALL ? 8 : 16; // so many street lamps at a time are mirrored

export class Sea {
  /** q: what the machine can do, level.js. ground: the city as a map one metre fine, on which the coast is marked (ambient.js). wet: whether a place is in the sea. */
  constructor(q, sky, ground, waves, shelter, wet) {
    Object.assign(this, { sky, wet, many: q.sea ?? 0, wait: 0, want: new Map() });
    this.lamps = Array.from({ length: LAMPS }, () => ({ at: new THREE.Vector4(0, 1, 0, 0), tone: new THREE.Vector3(), key: null }));
    const { many } = this, small = !many || q.sea < 8, picture = (data, w, h, format, wrap) => Object.assign(new THREE.DataTexture(data, w, h, format), { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, wrapS: wrap, wrapT: wrap, needsUpdate: true, onUpdate: (t) => ((t.image.data = null), (t.onUpdate = null)) }); // the card has it then
    this.waves = Object.assign(picture(waves, N, N, THREE.RGBAFormat, THREE.RepeatWrapping), { minFilter: THREE.LinearMipmapLinearFilter, generateMipmaps: true, anisotropy: small ? 4 : 8 });
    this.shelter = picture(shelter, COAST.nx, COAST.nz, THREE.RGFormat, THREE.ClampToEdgeWrapping);
    this.light = { value: new THREE.Vector3() };
    this.material = new THREE.ShaderMaterial({
      name: 'sea', fog: true,
      uniforms: {
        ...sky.uniforms, fogColor: { value: new THREE.Color() }, fogDensity: { value: 0 }, fogNear: { value: 1 }, fogFar: { value: 2000 },
        tWaves: { value: this.waves }, tShelter: { value: this.shelter }, tGround: { value: ground }, uLight: this.light, uSun: U.sun, uFine: U.fine, uTurn: U.turn, uRain: U.rain,
        prevColor: U.prevColor, prevDepth: U.prevDepth, prevVP: U.prevVP, clip: U.clip,
        uLamp: { value: this.lamps.map((l) => l.at) }, uTone: { value: this.lamps.map((l) => l.tone) },
      },
      vertexShader: 'varying vec3 vP;\n#include <fog_pars_vertex>\nvoid main(){ vP = (modelMatrix * vec4(position, 1.)).xyz; vec4 mvPosition = viewMatrix * vec4(vP, 1.); gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}',
      fragmentShader: /* glsl */ `
        #include <common>
        #include <fog_pars_fragment>
        varying vec3 vP; ${SANE} uniform sampler2D tWaves, tShelter, tGround, prevColor, prevDepth; uniform vec3 uLight, uSun; uniform vec2 uFine, clip; uniform float uTurn, uRain; uniform mat4 prevVP; uniform vec4 uLamp[${LAMPS}]; uniform vec3 uTone[${LAMPS}];
        ${heaven(4)}
        vec2 slope = vec2(0.); float lost = 0., high = 0.;
        /** One lot of waves: a square so many metres wide, turned, drifting downwind, and how steep they are. */
        void lot(vec2 p, float wide, vec2 way, float speed, float steep) {
          mat2 M = mat2(way.x, -way.y, way.y, way.x); vec4 t = texture2D(tWaves, (M * p - vec2(time * speed, 0.)) / wide, uFine.y); vec2 s = (t.xy - .5) * ${(STEEP * 4).toFixed(1)};
          slope += steep * (s * M); lost += steep * steep * max(t.a * 8. - dot(s, s), 0.) * .5; high += steep * (t.z - .5) * 6.;
        }
        /** How much of a surface as rough as s is seen from so low (c, over 1 to the side): never nothing, for some waves always face us. */
        float seen(float c, float s) { return .5 * (sqrt(c * c + .64 * s * s) + c); }
        /** What these waves send to V of a light in direction L: as many small mirrors as lean the right way. */
        float mirrored(vec3 L, vec3 V, float c) {
          vec3 h = V + L; vec2 need = -h.xz / h.y - slope; float s2 = lost + .0015, s = sqrt(s2), l = length(h), hy = h.y / l;
          return exp(-.5 * dot(need, need) / s2) / (6.2832 * s2) / (4. * hy * hy * hy * hy * seen(c, s)) * max(L.y, 0.) / seen(L.y, s) * (.02 + .98 * pow(1. - clamp(dot(V, h) / l, 0., 1.), 5.));
        }
        void main(){
          vec3 E = cameraPosition, d = vP - E; float D = length(d); vec3 V = -d / D; vec2 p = vP.xz, f = normalize(V.xz + 1e-6); float c = V.y / max(length(V.xz), .02);
          vec2 at = (p - vec2(${COAST.x0}., ${COAST.z0}.)) / ${CELL}. + .5, in_ = at / vec2(${COAST.nx}., ${COAST.nz}.), e = abs(in_ - .5); vec2 shore = mix(texture2D(tShelter, in_).rg, vec2(1., 0.), step(.5, max(e.x, e.y)));
          if (shore.g > .998) discard; // land all around: a street that dips under the level of the sea is dry there
          float open = shore.r, near = smoothstep(420., 330., D) * texture2D(tGround, mod((p - vec2(${X0}., ${Z0}.)) / ${CHUNK * 4}., 1.)).g; // the last metres before the land
          // gusts: patches and long streaks where small waves stand closer
          vec3 g1 = texture2D(tNoise, p * vec2(.00061, .0011) + time * .00023).rgb, g2 = texture2D(tNoise, p.yx * vec2(.0071, .0032) - time * .0011).rgb;
          float gust = .62 + .75 * smoothstep(.3, .7, g1.r * .6 + g2.r * .4), wind = .115 * (1. + .55 * cover) , calm = mix(.34, 1., open), small = wind * gust * calm;
          lot(p, 67., vec2(.94, .34), 4.6, wind * open * .85);
          lot(p, 23.7, vec2(.80, -.60), 2.9, wind * mix(.25, .8, open));
          lot(p, 7.9, vec2(.62, .78), 1.6, small * .75);
          ${small ? '' : 'if (D < 260.) lot(p, 2.3, vec2(.98, -.17), .8, small * .7); else'} lost += small * small * .25;
          lost += .0006 + .006 * uRain;
          float sg = sqrt(lost), t0 = dot(slope, -f), side = dot(slope, vec2(-f.y, f.x)), cc = c + t0;
          // of the slopes too small to see, those that face us: how far they lean towards us on the average
          float t = t0 + .5 * (sqrt(cc * cc + 5.2 * lost) - cc);
          vec3 n = normalize(vec3(f.x * t + f.y * side, 1., f.y * t - f.x * side));
          float nv = clamp(dot(n, V), 0., 1.), F = .02 + .98 * pow(1. - nv, 5.) / (1. + 9. * lost);
          vec3 R = reflect(-V, n); R.y = abs(R.y);
          vec2 wall = vec2(0., 1e9); // how high something stands there, seen from down here, and how far away: it hides the sun and the lamps behind it
          vec3 sky = heaven(normalize(R + vec3(0., .5 * sg, 0.)));
          ${many ? /* glsl */ `
          // whatever stands beyond the water, from the last picture: straight up from here in it, every step is a slope that would show us that place
          {
            float turn = fract(52.9829189 * fract(dot(gl_FragCoord.xy + uTurn, vec2(.06711056, .00583715)))), from = asin(clamp(V.y, 0., 1.)), was = -c, all = 0., most, x = cc / sg;
            float P = .5 + .5 * tanh(.85 * x); most = sg * 2.5066 * (cc * P + sg * .3989 * exp(-.5 * x * x)); // of all slopes that face us
            vec3 sum = vec3(0.); float step_ = (.34 + from) / ${many}., lod = log2(step_ * float(textureSize(prevColor, 0).y)) - ${small ? '.6' : '1.4'};
            for (int i = 0; i < ${many}; i++) {
              float u = (float(i) + ${small ? '.5' : 'turn'}) / ${many}., a = (.34 + from) * pow(u, 1.5) - from; vec3 w = vec3(-f.x * cos(a), sin(a), -f.y * cos(a));
              vec4 q = prevVP * vec4(E + w * 100., 1.); float ahead = q.w * .01; vec2 s = q.xy / q.w * .5 + .5;
              if (q.w < 1. || min(s.x + .1, s.y) < 0. || max(s.x - .1, s.y) > 1.) continue; s.x = clamp(s.x, .01, .99); // a little over the edge we go by what stands at the edge
              float b = textureLod(prevDepth, s, 0.).r, far = clip.x * clip.y / (clip.y - b * (clip.y - clip.x)) / ahead; if (far * ahead < .4) continue; // the cab
              vec3 to = E + w * far - vP; if (far < D * 1.01 || to.y < .12) continue; // before it, or water again
              vec3 h = normalize(to) + V; float need = dot(h.xz, f) / h.y, wide = clamp(need - was, 0., .2); was = max(was, need); float away = length(to.xz); if (b < .99999 && to.y > wall.x * away) wall = vec2(to.y / away, away);
              float s2 = lost + wide * wide * .3, k = max(c + need, 0.) * exp(-.5 * (need - t0) * (need - t0) / s2) * sg / sqrt(s2) * wide;
              sum += k * min(sane(textureLod(prevColor, s, max(lod, 0.)).rgb), vec3(14.)); all += k;
            }
            all /= max(most, 1e-5); sum /= max(most, 1e-5); float too = max(all, 1.); sky = sky * max(1. - all / too, 0.) + sum / too;
          }` : ''}
          // looked into: the green of the shallows, the blue of the gulf, and the mud of a harbour. A crest lets some light through
          vec3 deep = mix(vec3(.014, .040, .040), vec3(.007, .040, .068), open), shoal = mix(vec3(.03, .07, .062), vec3(.055, .185, .175), open);${CITY.river ? ' deep = vec3(.036, .042, .022); shoal = vec3(.062, .066, .036); // a river carries the earth of the plain' : ''}
          float shallow = clamp((smoothstep(.10, .62, shore.g) * .6 + .7 * near * near) * mix(.25, 1., open), 0., 1.);
          vec3 water = mix(deep, shoal, shallow) * (1. + .35 * clamp(high / wind, -1., 2.) * open);
          vec3 dome = mix(horizon, zenith, .5), sum = (uLight * max(uSun.y, 0.) * .9 + 2.2 * mix(dome, vec3(.74, .78, .84) * dot(dome, vec3(.3, .5, .2)), cover)) * RECIPROCAL_PI;
          // the sun or the moon, and the lamps along the coast
          float glint = mirrored(uSun, V, c) * smoothstep(-.012, .012, uSun.y / max(length(uSun.xz), .01) - wall.x);
          vec3 lamps = vec3(0.);
          ${many ? /* glsl */ `if (night > .05) for (int i = 0; i < ${LAMPS}; i++) if (uLamp[i].w > 0.) {
            vec3 to = uLamp[i].xyz - vP; float far = dot(to, to), away = length(to.xz);
            lamps += uTone[i] * uLamp[i].w * mirrored(to / sqrt(far), V, c) / far * max(smoothstep(-.012, .012, to.y / away - wall.x), step(away, wall.y + 4.));
          }
          lamps *= .7 * night / (1. + .6 * max(lamps.r, lamps.g));` : ''}
          vec3 col = mix(water * sum, sky, F) + uLight * min(glint, 6.) + lamps;
          // foam: a seam along the land, small breakers that run up to it, and out there a few white horses when it blows
          float grit = texture2D(tNoise, p * .31 + time * .013).b * .6 + texture2D(tNoise, p.yx * .083 - time * .009).g * .4, run = fract(near * 1.8 - time * .11 + g2.g * 1.3 + grit * .4);
          float foam = smoothstep(.72, .98, near + (grit - .5) * .5) * mix(.06, .8, open);
          foam += smoothstep(.45, .92, run) * smoothstep(1., .95, run) * smoothstep(.15, .6, near) * smoothstep(.4, .7, g2.r * .6 + grit * .4 + (run - .8) * .5) * .75 * open;
          foam += smoothstep(2.6, 3.8, high / wind + 2. * (gust - 1.) + 1.2 * cover + (grit - .5) * 1.4) * .5 * open * smoothstep(500., 60., D);
          col = mix(col, .72 * sum, clamp(foam, 0., .9)${CITY.river ? ' * 0.' : ''});
          gl_FragColor = vec4(col, 1.);
          #include <fog_fragment>
        }`,
    });
    const line = [0, 20, 60, 160, 400, 1000, 3000, 9000, 40000], along = [...line.slice(1).reverse().map((v) => -v), ...line], n = along.length, idx = [];
    for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) { const a = j * n + i; idx.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); }
    const g = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(Float32Array.from({ length: n * n * 3 }, (_, k) => [along[Math.floor(k / 3) % n], 0, along[Math.floor(k / 3 / n)]][k % 3]), 3));
    g.setIndex(idx);
    this.mesh = new THREE.Mesh(g, this.material);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 1; // after the land that hides most of it
  }
  update(x, z) {
    const [l] = this.sky.csm.lights;
    this.mesh.position.set(Math.round(x), 0, Math.round(z));
    this.light.value.set(l.color.r, l.color.g, l.color.b).multiplyScalar(l.intensity);
  }
  /** Which of the street lamps the water mirrors for whoever looks through this camera: those with sea between them and it. They come and go softly. */
  shine(eye, chunks, dt) {
    if (!this.many || U.night.value < 0.05) return;
    if ((this.wait -= dt) < 0) {
      this.wait = 0.3;
      const { x, y, z } = eye.position, f = eye.getWorldDirection(_f), found = [];
      for (const { d } of chunks) for (let k = 0, L = d?.glows ?? []; k < L.length; k += 7) {
        const dx = L[k] - x, dz = L[k + 2] - z, r = L[k + 3];
        if (r <= LAMP || dx * f.x + dz * f.z < 0) continue;
        const high = L[k + 1] + height(r), from = Math.max(y, 1) / (Math.max(y, 1) + high), n = [0.6, 1, 1.5, 2.2, 3].reduce((n, m) => n + (from * m < 0.95 && this.wet(x + dx * from * m, z + dz * from * m)), 0);
        if (n) found.push({ key: L[k] + L[k + 2] * 7, at: [L[k], high, L[k + 2]], tone: [L[k + 4], L[k + 5], L[k + 6]].map((v) => v * r * r * 0.45), sort: (n * r * r) / (dx * dx + dz * dz) });
      }
      found.sort((a, b) => b.sort - a.sort).length = Math.min(found.length, LAMPS);
      this.want = new Map(found.map((l) => [l.key, l]));
    }
    for (const l of this.lamps) if (this.want.has(l.key)) this.want.get(l.key).has = true;
    const fresh = [...this.want.values()].filter((l) => !l.has);
    for (const l of this.lamps) {
      l.at.w = Math.min(1, Math.max(0, l.at.w + dt * (this.want.has(l.key) ? 2 : -4)));
      if (l.at.w > 0 || this.want.has(l.key) || !fresh.length) continue;
      const { key, at, tone } = fresh.pop();
      (l.key = key), l.at.set(...at, 0), l.tone.set(...tone);
    }
  }
  drop() {
    this.mesh.removeFromParent();
    this.mesh.geometry.dispose();
    this.material.dispose();
    this.waves.dispose();
    this.shelter.dispose();
  }
}
const _f = new THREE.Vector3();
