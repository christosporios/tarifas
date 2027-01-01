// Pedestrians, people hailing a cab, and the passenger in the back seat.
import * as THREE from 'three';
import { gently } from '../breathe.js';
import { WEAVE } from '../world/grain.js';
import { follow } from '../picture/motion.js';
import { pose, walk } from './gait.js';
import { U } from '../world/materials.js';
import { casts, CLOSE, MIDDLE } from '../world/rings.js';
import { ZEBRA } from '../game/nav.js';
import { dressed, quarter, theirs } from '../world/quarters.js';
import { KEEN, LEAN, SMALL } from '../level.js';
import { Passenger } from '../cab/passenger.js';
import { inFront } from '../game/guests.js';
import { far, near, posed, SEAT } from './body.js';
import { together } from './together.js';

const pick = (a, r = Math.random) => a[Math.floor(r() * a.length)];
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const TOPS = [0x2a3548, 0x6e2a28, 0xdedad0, 0x37503f, 0x17181c, 0x7e8790, 0xb8a47e, 0x4e3a55, 0x9c4a35, 0x486580, 0xcfcabd, 0x5c6040, 0x22252b, 0x3a3c40, 0x8b9bb0, 0xc7b9a4];
const LEGS = [0x1d2638, 0x1c1e22, 0x54514a, 0x35476a, 0x7d7059, 0x242424, 0x2b3a57, 0x44423e];
const HAIR = [0x120d0a, 0x20150e, 0x32241a, 0x7f7b76, 0xb8b4ae, 0x5a3f25, 0x160f0b, 0x24190f];
const SKIN = [0xd0a07e, 0xbf8a66, 0xa87251, 0xdcae90, 0x7d5139, 0xc79473];
/** Somebody. r: where chance comes from; what everybody should see alike brings its own (src/street/paper.js). */
export function look(r = Math.random) {
  const f = r() < 0.5, skirt = f && r() < 0.28;
  // build: who is below 0.94 is a woman, and within each the higher the heavier; long hair; 1 a skirt, 2 a long coat; what they carry (0 nothing, 1 rucksack, 2 bag), 4 more for a striped jumper, 8 for the jacket of the police. 19 has a beard, an open half zip over a black T-shirt, a dark hem, and boots the colour of wheat
  const who = {
    top: new THREE.Color(pick(TOPS, r)), legs: new THREE.Color(pick(LEGS, r)), hair: new THREE.Color(pick(HAIR, r)), skin: new THREE.Color(pick(SKIN, r)),
    size: (f ? 0.9 : 0.96) + r() * 0.1,
    kind: [f ? 0.86 + r() * 0.05 : 0.98 + r() * 0.12, f && r() < 0.72 ? 1 : 0, skirt ? 1 : 0, Math.floor(r() * 3) + (r() < 0.25 ? 4 : 0)],
  };
  if (!skirt && who.kind[3] < 4 && (who.size * 1000) % 1 < 0.4) who.kind[2] = 2;
  return who;
}

const PARTS = `#include <common>
      attribute float slot, limb; attribute vec4 woman, fat, iWear, iPose, iKind, iStep; attribute vec3 iFeet; uniform float uTime;
      mat2 rot2(float a){ float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
      vec3 dye(float f){ vec3 c = mod(floor(f / vec3(65536., 256., 1.)), 256.) / 255.; return c * c; }`;
const POSED = `
      float isWoman = step(iKind.x, .94), carry = mod(iKind.w, 4.), bond = slot > .5 && slot < 1.5 && limb < 2.5 && iKind.z > .5 ? 0. : woman.w; // a jacket goes along with the legs, unless there is a skirt under it
      vec3 objectNormal = normal, stood = position + woman.xyz * isWoman + fat.xyz * (pow(abs(mix((iKind.x - .98) / .12, (iKind.x - .86) / .05, isWoman)), 2.) * .8 - .1), q = stood;
      bool gone = (slot > 6.5 && slot < 7.5 && iKind.y < .5) || (slot > 7.5 && slot < 8.5 && iKind.z < .5) || (slot > 8.5 && slot < 9.5 && abs(carry - 1.) > .5) || (slot > 10.5 && slot < 11.5 && abs(carry - 2.) > .5);
      if (slot > 1.5 && slot < 2.5 && iKind.z > .5) q.xz = mix(q.xz, vec2(0., .09 * sign(q.z)), (iKind.z > 1.5 ? .36 * smoothstep(.4, .55, q.y) : .26) * smoothstep(1., .85, q.y)); // tights under a skirt, and nothing thick under a coat
      if (iKind.w > 15.5 && slot > 1.5 && slot < 2.5) { float low = smoothstep(.16, .08, q.y); q.y -= .035 * low, q.z = mix(q.z, sign(q.z) * .09, .22 * smoothstep(.20, .13, q.y)); } // the legs of the boots reach down into the shoes
      // iStep: thigh and knee, left and right. iFeet: both ankles, and how much lower than standing the body is. See gait.js
      if (limb > .5 && limb < 2.5) {
        vec2 bent = limb < 1.5 ? iStep.xy : iStep.zw;
        float ankle = (limb < 1.5 ? iFeet.x : iFeet.y) * step(3.5, slot), knee = bent.y * smoothstep(.57, .39, position.y), thigh = bent.x * bond;
        q.xy = rot2(ankle) * (q.xy - vec2(0., .07)) + vec2(0., .07);
        q.xy = rot2(-knee) * (q.xy - vec2(0., .48)) + vec2(0., .48);
        q.xy = rot2(thigh) * (q.xy - vec2(0., .92)) + vec2(0., .92);
        objectNormal.xy = rot2(thigh - knee + ankle) * objectNormal.xy;
        if (slot > 3.5) q.y = max(q.y, -iFeet.z); // toes bend, and do not go into the ground
      } else if (slot > 7.5 && slot < 8.5) { // a skirt goes along with the knees
        float far = position.x > 0. ? max(iStep.x, iStep.z) : -min(iStep.x, iStep.z);
        q.x *= mix(1., max(1., (.42 * sin(max(far, 0.)) + .09) / .18), smoothstep(.86, .52, position.y));
      } else if (limb > 2.5 && limb < 4.5) {
        // iPose: swing of the right arm, how far the elbows are bent, wave, and what they hold: 1 an umbrella, 2 a small animal in both arms
        bool right = limb > 3.5, arms = iPose.w > 1.5, holds = right && iPose.w > .5 && !arms;
        float a = arms ? .3 : holds ? .15 : right ? iPose.x : -iPose.x;
        // the elbow bends a little more on the forward swing
        float elbow = smoothstep(1.16, 1.06, position.y) * bond, bend = arms ? 1.3 : holds ? 2.1 : iPose.y + .5 * max(0., a);
        q.xy = rot2(bend * elbow) * (q.xy - vec2(0., 1.11)) + vec2(0., 1.11);
        objectNormal.xy = rot2(bend * elbow) * objectNormal.xy;
        if (arms) { // both forearms come together in front, under what lies on them
          float in_ = (right ? -.8 : .8) * elbow, side = right ? .2 : -.2;
          q.xz = rot2(in_) * (q.xz - vec2(0., side)) + vec2(0., side), objectNormal.xz = rot2(in_) * objectNormal.xz;
        }
        q.xy = rot2(a * bond) * (q.xy - vec2(0., 1.38)) + vec2(0., 1.38);
        objectNormal.xy = rot2(a * bond) * objectNormal.xy;
        if (right && iPose.z > .01) { // the whole shoulder comes along, up and towards the neck; most of the wave is in the forearm, which points higher than the upper arm
          float up = iPose.z, rock = sin(uTime * 7.), top = smoothstep(1.36, 1.44, stood.y), b = bond * (1. - .45 * top), w = up * (2.34 + .08 * rock) * b, fore = up * (.42 + .24 * rock) * smoothstep(1.19, 1.03, position.y) * bond;
          vec2 r = rot2(fore) * vec2(1.11 - stood.y, stood.z - .2) + vec2(.28, .025);
          r = rot2(w) * r;
          q = vec3(stood.x + .06 * up * bond, 1.39 - r.x, .175 + r.y) + up * vec3(0., .06, -.025) * max(bond, smoothstep(.05, .17, stood.z) * smoothstep(1.2, 1.38, stood.y));
          objectNormal.yz = rot2(-w - fore) * normal.yz;
        }
      } else if (limb > 4.5 && abs(iPose.w - 1.) > .5) q = vec3(0., 1., 0.);
      if (gone) q = vec3(0., 1., 0.);`, PLACED = 'vec3 transformed = q; transformed.y += iFeet.z;';
const shader = (s) => {
  s.vertexShader = s.vertexShader
    .replace('#include <common>', PARTS + ' varying vec3 vCol, vBody, vIn; varying vec4 vPart;')
    .replace('#include <beginnormal_vertex>', POSED)
    .replace('#include <begin_vertex>', `${PLACED} vBody = position; vPart = vec4(slot, iKind.w, fat.w, isWoman);
      vec3 iTop = dye(iWear.x), iLegs = dye(iWear.y), iHair = dye(iWear.z), iSkin = dye(iWear.w); float odd = fract(iKind.x * 173.3);
      vIn = odd < .5 ? vec3(.5, .49, .46) : iLegs.bgr * .7 + .03; // what is under the jacket
      vCol = slot < .5 ? iSkin : slot < 1.5 ? iTop : slot < 2.5 ? iLegs : slot < 3.5 ? iHair : slot < 4.5 ? (odd < .22 ? vec3(.36) : odd < .3 ? vec3(.12, .07, .04) : vec3(.03, .025, .022)) : slot < 5.5 ? mix(vec3(.02, .02, .025), iTop, .5) : slot < 6.5 ? vec3(.02) : slot < 7.5 ? iHair : slot < 8.5 ? (iKind.z > 1.5 ? iTop : iLegs * 1.1) : slot < 9.5 ? iLegs.bgr * .8 + .01 : slot < 11.5 ? vec3(.10, .055, .03) : vec3(.62, .6, .57);`);
  s.fragmentShader = s.fragmentShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vCol, vBody, vIn; varying vec4 vPart;')
    .replace('#include <color_fragment>', `
      vec3 col = vCol, b = vBody; float part = vPart.x, z = abs(b.z);
      if (part > .5 && part < 1.5) {
        float front = step(.02, b.x);
        if (vPart.y > 15.5) {
          float open = clamp((b.y - 1.32) * 10., 0., 1.), gape = .0535 * pow(open, 2.6); // the numbers of the one in the cab (guests.js), whose eyes are 1.572 m up
          col = mix(col, vec3(.011, .015, .024), max(front * max(step(z, gape + .0055 + .016 * smoothstep(.8, 1., open)) * step(1.255, b.y), step(abs(b.z + .034 - .08 * max(0., 1.385 - b.y)), .006) * step(1.255, b.y) * step(b.y, 1.385)), step(b.y, z > .185 ? .888 : .858)));
          col = mix(col, vec3(.004), front * step(z, gape));
        }
        else if (vPart.y > 7.5) col = mix(col, vec3(.86, .88, .87), max(step(abs(abs(b.y - 1.1) - .09), .024), step(1.1, b.y) * step(abs(z - .095), .022))); // the police: bright bands round it and over the shoulders
        else if (vPart.y > 3.5) col *= mix(1., .5, step(.5, fract(b.y * 13.))); // a striped jumper
        else if (vPart.y > 1.5) { float open = .012 + max(b.y - 1.16, 0.) * .2; col = mix(col, vIn, front * step(z, open)), col *= 1. - .45 * front * smoothstep(.012, .004, abs(z - open)); } // an open jacket
        else col *= 1. - .55 * front * step(z, .005); // a zip
        col *= 1. - .4 * front * smoothstep(.006, .002, abs(b.y - 1.0 - z * .5)) * step(.07, z) * step(z, .14) * step(vPart.y, 15.5); // pockets
      }
      if (part > 7.5 && part < 8.5) col *= 1. - .5 * step(z, .005) * step(0., b.x);
      if (part < .5 && b.y > 1.5) {
        vec2 e = vec2(z - .029, b.y - 1.6355); // from the middle of an eye
        float ahead = smoothstep(.07, .1, b.x);
        col = mix(col, col * vec3(1.08, .74, .7), ahead * smoothstep(.03, .008, length(e - vec2(.014, -.033))) * .4);
        col *= 1. - .6 * ahead * smoothstep(.0045, .002, abs(e.y - .0195 + e.x * e.x * 14.)) * step(abs(e.x), .022);
        col *= 1. - .5 * ahead * smoothstep(.016, .009, length(e * vec2(.75, 1.4)));
        float lips = ahead * smoothstep(.0105, .008, abs(e.y + .0765) + z * .14) * step(z, .026);
        col = mix(col, col * mix(vec3(.9, .66, .62), vec3(.85, .4, .4), vPart.w), lips), col *= 1. - .4 * lips * smoothstep(.0025, .001, abs(e.y + .0755));
        if (vPart.y > 2.5 && vPart.y < 3.5 || vPart.y > 15.5) col = mix(col, vec3(.05, .035, .03), (vPart.y > 15.5 ? .85 : .7) * smoothstep(-.03, -.045, e.y - z * .35) * step(.03, b.x) * (1. - lips)); // beard
      }
      if (part > 2.5 && part < 3.5 || part > 6.5 && part < 7.5) col *= .92 + .16 * sin(b.z * 420. + 3. * sin(b.y * 23.) + b.x * 60.); // strands
      if (vPart.y > 15.5 && (part > 3.5 && part < 4.5 || part > 1.5 && part < 2.5 && b.y < .17)) { // boots, laced up over the end of the trousers
        col = vec3(.50, .27, .085);
        col = mix(col, vec3(.10, .055, .03), step(.147, b.y)); // the padded collar
        col *= 1. - .6 * step(.06, b.y) * step(b.y, .147) * step(.5, fract(b.y * 62.)) * step(.03, b.x) * step(abs(z - .1), .022); // laces
        col = mix(col, vec3(.09, .05, .03), step(b.y, .028) * step(.35, fract(b.x * 42.) + step(.012, b.y))); // lugs
      } else if (part > 3.5 && part < 4.5) col = mix(col, vec3(.35), step(b.y, .02)); // soles
      if (part > 11.5) col = mix(col, vec3(.02, .012, .008), step(length(vec2(z - .029, b.y - 1.6355)), .0062));
      diffuseColor.rgb = col * mix(.25, 1., vPart.z);`)
    // skin, cloth, hair and shoe leather each shine in their own way
    .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vPart.x < .5 ? .52 : vPart.x < 2.5 ? .88 : vPart.x < 3.5 || vPart.x > 5.5 && vPart.x < 7.5 ? .5 : vPart.x > 3.5 && vPart.x < 4.5 ? .38 : vPart.x > 11.5 ? .15 : .7;');
  s.grainLess = 'vPart.x < .5 ? .18 : vPart.x < 2.5 ? 1. : .5';
};

/** Their shadows: the same figure in the same step, without the umbrella that nobody has opened. */
const shade = new THREE.MeshDepthMaterial();
shade.onBeforeCompile = (s) => {
  s.uniforms.uTime = U.time;
  s.vertexShader = s.vertexShader.replace('#include <common>', PARTS).replace('#include <begin_vertex>', POSED + PLACED);
};

export function pool(geo, mat, max, rings = CLOSE | MIDDLE, outside = true) {
  const g = geo.clone();
  const a = {};
  for (const [k, n] of [['iWear', 4], ['iPose', 4], ['iKind', 4], ['iStep', 4], ['iFeet', 3]]) {
    a[k] = new THREE.InstancedBufferAttribute(new Float32Array(max * n), n).setUsage(THREE.DynamicDrawUsage);
    g.setAttribute(k, a[k]);
  }
  const mesh = new THREE.InstancedMesh(g, mat, max);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.frustumCulled = false;
  casts(mesh, rings).receiveShadow = true;
  mesh.customDepthMaterial = shade;
  mesh.count = 0;
  if (outside) follow(mesh);
  return { mesh, a, geo: g, send: together(mesh, { instanceMatrix: mesh.instanceMatrix, ...a }, SMALL) };
}
const _g = pose({}, []), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _l = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), SIDE = new THREE.Vector3(0, 0, 1);
/** A colour in one number: a card takes no more than sixteen values for each point, and legs need some of them. */
const dye = ({ r, g, b }) => Math.round(Math.sqrt(r) * 255) * 65536 + Math.round(Math.sqrt(g) * 255) * 256 + Math.round(Math.sqrt(b) * 255);
export function write(pl, i, p, y) {
  _q.setFromAxisAngle(UP, -p.h);
  if (p.lean) _q.multiply(_l.setFromAxisAngle(SIDE, -p.lean)); // bends forward, from the feet
  _m.compose(_p.set(p.x, y, p.z), _q, _s.setScalar(p.look.size));
  pl.mesh.setMatrixAt(i, _m);
  pl.mesh.before?.(i, p);
  const { top, legs, hair, skin } = p.look, W = pl.a.iWear.array;
  (W[i * 4] = dye(top)), (W[i * 4 + 1] = dye(legs)), (W[i * 4 + 2] = dye(hair)), (W[i * 4 + 3] = dye(skin));
  pl.a.iKind.array.set(p.look.kind, i * 4);
  pose(p, _g);
  const { iStep: { array: S }, iFeet: { array: F }, iPose: { array: A } } = pl.a;
  for (let k = 0; k < 4; k++) S[i * 4 + k] = _g[k];
  for (let k = 0; k < 3; k++) F[i * 3 + k] = _g[4 + k];
  (A[i * 4] = _g[7]), (A[i * 4 + 1] = _g[8]), (A[i * 4 + 2] = p.wave || 0), (A[i * 4 + 3] = p.pet ? 2 : p.umbrella ? 1 : 0);
}
export function flush(pl, n) {
  pl.mesh.count = n;
  pl.mesh.visible = n > 0;
  if (n) pl.send(n);
}

const DETAILED = LEAN ? 17 : 30 * KEEN; // metres: whoever is further away is a simpler figure
export class People {
  constructor(scene, mats, city, nav, count) {
    Object.assign(this, { scene, mats, city, nav, count });
    const mat = mats.lit('people', new THREE.MeshStandardMaterial({ roughness: 0.85, side: THREE.DoubleSide }), shader, { relief: [WEAVE, 0.16, 0.42, 0.25], moves: true });
    this.pool = pool(near(), mat, count + 24);
    this.lite = pool(far(), mat, count + 24, MIDDLE);
    scene.add(this.pool.mesh, this.lite.mesh);
    this.walkers = [];
    this.actors = []; // people the game controls: hailers, passengers getting in and out
    this.others = []; // those who are drawn elsewhere and walk on the same pavements: src/street/evzones.js
  }

  /** The passenger, on the back seat or beside the driver, drawn in the cabin scene so the mirror shows them. */
  seat(cabin) {
    const mat = new THREE.MeshStandardMaterial({ roughness: 0.85, side: THREE.DoubleSide });
    mat.onBeforeCompile = (s) => {
      s.uniforms.uTime = { value: 0 };
      shader(s);
    };
    this.rider = pool(posed(this.pool.geo, [[0.62, 0.95, 0.35], [0.5, 1.15, 0.15]], true), mat, 2, 0, false);
    casts(this.rider.mesh, 0);
    cabin.add(this.rider.mesh);
    this.passenger = new Passenger(cabin);
    this.cabin = cabin;
  }
  /** Who sits in the cab, or null. Until their real face is there, and if it never comes, a plain figure like those on the pavement does. cold: they are dressed for winter. */
  setRider(p, sway = 0, cold = false) {
    if (p?.mate) this.second ??= new Passenger(this.cabin, this.passenger); // not before there is one: most who drive meet nobody but single ones for hours
    let n = 0;
    for (const [who, q, side] of [[this.passenger, p, 1], [this.second, p?.mate, -1]]) {
      if (!who || who.seat(q?.look, cold) || !q) continue;
      write(this.rider, n++, { ...q, ...(inFront(q) ? { x: -0.23, z: 0.37 } : { x: -1.12, z: side * 0.36 + sway * 0.02 }), h: 0, stride: 0, wave: 0, umbrella: false }, 0.02 - SEAT * q.look.size);
    }
    flush(this.rider, n);
    this.rode = p;
    if (p?.dog) this.fetches();
    this.dog?.sits(!!p?.dog);
    if (p?.pet) this.carries();
  }
  /** Another picture of whoever sits there. how: as in update() of passenger.js. faces: what is different for each, if there are two (pair.js). */
  rides(dt, how, faces) {
    this.passenger.update(dt, { ...how, ...faces?.[0] });
    if (faces) this.second?.update(dt, { ...how, ...faces[1] });
    if (this.rode?.dog) this.dog?.rides(dt, { ...how, barks: this.rode.dog.barks, twice: this.rode.dog.twice, speaks: how.voice > 0.05 });
    if (this.rode?.pet) this.pets?.rides(dt, this.rode.pet, this.passenger, how.seat || 0);
  }

  /** The pavement on one side of a street: [from, to, nearest, furthest from the kerb], or null where there is none (a median, say). */
  path(e, sgn) {
    return e.sides[sgn > 0 ? 0 : 1];
  }
  /** A point on that pavement; lane 0 is by the kerb, 1 by the houses. */
  spot(e, sgn, s, lane, shy = 0, P = this.nav.beyond(e, sgn) || this.path(e, sgn)) {
    const near = P.at(-2), far = P.at(-1), [x, z, dx, dz] = this.nav.at(e, s, 1);
    const o = sgn * (e.hw + Math.min(far + 0.35, Math.max(near - 0.1, near + (far - near) * lane + shy)));
    return [x - dz * o, z + dx * o, dx, dz];
  }
  /** Standing room at the kerb near a place on a street, for people waiting for a cab. */
  side(e, s, sgn, extra = 0.95) {
    let turned = 1;
    if (!this.path(e, sgn)) {
      const [x, z] = this.nav.at(e, s, 1);
      if (this.path(e, -sgn)) turned = -1;
      else {
        const hit = this.nav.nearest(x, z, 90, (q) => q.cls < 5 && (this.path(q, 1) || this.path(q, -1)));
        if (!hit) return [x - this.nav.at(e, s, 1)[3] * sgn * (e.hw + 0.6), z + this.nav.at(e, s, 1)[2] * sgn * (e.hw + 0.6), 1, 0];
        (e = hit.e), (s = hit.s);
        if (!this.path(e, sgn)) turned = -1;
      }
    }
    const P = this.path(e, sgn * turned), q = this.spot(e, sgn * turned, Math.min(Math.max(s, P[0] + 0.5), P[1] - 0.5), P[3] > P[2] ? Math.min(1, Math.max(0, (extra - 0.38) / (P[3] - P[2]))) : 0, 0, P);
    return [q[0], q[1], q[2] * turned, q[3] * turned];
  }

  /** Can one walk along it? Not where the stalls of a market stand: who shops there is in src/street/market.js. */
  open(e) { return e.cls < 5 && this.nav.shut.why(e)?.kind !== 'market'; }
  spawn(px, pz, near) {
    const a = Math.random() * 6.283, d = (near ? 8 : 95) + Math.random() * 95;
    const hit = this.nav.nearest(px + Math.cos(a) * d, pz + Math.sin(a) * d, 40, (e) => this.open(e) && (this.path(e, 1) || this.path(e, -1)));
    if (!hit) return;
    const sgn = !this.path(hit.e, 1) ? -1 : !this.path(hit.e, -1) ? 1 : Math.random() < 0.5 ? 1 : -1, P = this.path(hit.e, sgn);
    const p = { lane: Math.random(), shy: 0, h: 0, v: 1.05 + Math.random() * 0.5, phase: Math.random() * 6, stride: 0, look: look(), dodge: 0, brolly: Math.random() < 0.72, held: 0 };
    this.enter(p, hit.e, sgn, Math.min(Math.max(hit.s, P[0]), P[1]), Math.random() < 0.5 ? 1 : -1);
    [p.x, p.z] = this.spot(p.e, p.sgn, p.s, p.lane);
    dressed(p.look, quarter(p.x, p.z), theirs(p.x, p.z).wear);
    this.walkers.push(p);
  }

  /** Somebody who knows where to: along these points, and gone at the last one, which is a door. road: over how many of them the way leads across the road. */
  send(p, way, road = 0) {
    this.walkers.push(Object.assign(p, { mode: 'way', way, road, v: 1.05, lane: 0.5, shy: 0, dodge: 0, brolly: true, held: 0, slow: 1 }));
  }

  // ---------------------------------------------------------------- the way on at a corner
  enter(p, e, sgn, s, dir, crossNow) {
    Object.assign(p, { e, sgn, s, dir, mode: 'walk', wait: 0, ax: 0, az: 0, slow: p.slow ?? 1 });
    p.link = this.onward(p, dir, crossNow);
    p.stop = p.link ? p.link.s : this.path(e, sgn)[dir > 0 ? 1 : 0];
  }
  /** Whether a street has been put away since (game/pieces.js): nothing is known any more of where it leads. */
  gone(e) {
    return !!e && this.nav.edges[e.i] !== e;
  }
  /** Where the zebra crosses a street at one of its ends, if it has one there. */
  zebra(e, end) {
    const n = end ? e.b : e.a, N = this.nav.nodes[n];
    if (N.cl && N.deg === 2) return end ? e.len - 0.5 : 0.5; // in the middle of a block it lies across the node itself
    if (!N.cl || e.len <= ZEBRA || (N.deg || 0) < 3) return null;
    let m = 0;
    for (const o of N.all) if (o !== e) m = Math.max(m, o.hw);
    return end ? e.len - m - 3.2 : m + 3.2;
  }
  /** Which streets a straight line runs across: [{ e, from, to, s }], or null if it goes along one. */
  strips(ax, az, bx, bz) {
    const L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L, near = new Map(), out = [];
    for (const { e, k } of this.nav.hash.query(Math.min(ax, bx) - 9, Math.min(az, bz) - 9, Math.max(ax, bx) + 9, Math.max(az, bz) + 9)) if (e.cls < 6) near.has(e) ? near.get(e).push(k) : near.set(e, [k]);
    let last = null;
    for (let d = 0; d <= L; d += 0.6) {
      const x = ax + ux * d, z = az + uz * d;
      let best = 0, on = null;
      for (const [e, ks] of near) for (const k of ks) {
        const a = e.pts[k - 1], b = e.pts[k], dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz || 1, t = Math.min(Math.max(((x - a[0]) * dx + (z - a[1]) * dz) / l2, 0), 1);
        const q = Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z) - e.hw;
        if (q < best) (best = q), (on = { e, from: d, to: d, s: e.cum[k - 1] + Math.sqrt(l2) * t, dx: dx / Math.sqrt(l2), dz: dz / Math.sqrt(l2) });
      }
      if (on && last && last.e === on.e) last.to = d;
      else if (on) out.push(on);
      last = on && last && last.e === on.e ? last : on;
    }
    for (const q of out) if (Math.abs(q.dx * ux + q.dz * uz) > 0.5) return null;
    return out;
  }
  onward(p, dir, crossNow) {
    const { nav } = this, end = dir > 0 ? 1 : 0, P = this.path(p.e, p.sgn), at = P[end ? 1 : 0], [cx, cz, dx, dz] = this.spot(p.e, p.sgn, at, p.lane);
    const zeb = this.zebra(p.e, end), zs = zeb === null ? at : Math.min(Math.max(zeb, P[0]), P[1]), [zx, zz] = this.spot(p.e, p.sgn, zs, p.lane), near = new Set();
    for (const { e } of nav.hash.query(cx - 34, cz - 34, cx + 34, cz + 34)) if (this.open(e)) near.add(e);
    const corners = [], across = [];
    for (const e of near) for (const sgn of [1, -1]) {
      const Q = this.path(e, sgn);
      if (Q) for (const q of [0, 1]) {
        if (e === p.e && sgn === p.sgn) continue;
        const [x, z, ex, ez] = this.spot(e, sgn, Q[q], p.lane), d = Math.hypot(x - cx, z - cz), away = q ? -1 : 1;
        if (d < 9) corners.push({ e, sgn, q, x, z, d, s: at, s2: Q[q], dir: away, on: (ex * away * dx + ez * away * dz) * dir });
        if (d > 4 && d < 34) {
          const z2 = this.zebra(e, q), s2 = z2 === null ? Q[q] : Math.min(Math.max(z2, Q[0]), Q[1]), [tx, tz] = this.spot(e, sgn, s2, p.lane);
          across.push({ e, sgn, q, x: tx, z: tz, s: zs, s2, dir: away, d: Math.hypot(tx - zx, tz - zz), cross: true });
        }
      }
    }
    const turn = () => {
      let best = null, bw = 0;
      for (const c of corners) {
        const w = (c.on > 0.6 ? 2.6 : 1) * (0.3 + Math.random()) / (1 + c.d * 0.2);
        if (w > bw && (c.d < 1.3 || this.strips(cx, cz, c.x, c.z)?.length === 0)) (best = c), (bw = w);
      }
      return best;
    };
    const over = () => {
      across.sort((a, b) => a.d + Math.random() * 0.01 - b.d);
      const good = [];
      for (const c of across.slice(0, 14)) {
        const roads = this.strips(zx, zz, c.x, c.z);
        if (!roads?.length || roads.reduce((s, r) => s + r.to - r.from, 0) > 27) continue;
        const fine = roads.every((r) => {
          const q = r.s < r.e.len / 2 ? 0 : 1, N = nav.nodes[(r.node = q ? r.e.b : r.e.a)], z = this.zebra(r.e, q), off = q ? r.e.len - r.s : r.s;
          r.sig = N.cl;
          if ((N.deg || 0) < 3 && !N.cl) return false; // not in the middle of a block, unless there are lights for it
          if (z !== null) return Math.abs(r.s - z) < 3.5; // where there is a zebra, use it
          return off < N.hw + 9 && (N.cl || (r.e.cls > 2 && r.to - r.from < 11)); // big avenues only at the lights
        });
        if (fine) good.push(Object.assign(c, { roads }));
        if (good.length > 2) break;
      }
      return good.length ? pick(good) : null;
    };
    return crossNow || Math.random() < 0.3 ? over() || turn() : turn() || over();
  }
  /** Somewhere else altogether: everybody new. */
  anew() {
    this.walkers.length = 0;
    this.started = false;
  }
  /** Green man, or nobody coming. */
  clear(p) {
    const { nav, traffic } = this, t = traffic ? traffic.time : 0;
    for (const r of p.link.roads) {
      const from = r.from / 1.3, till = (r.to + 0.6) / 1.3;
      if (r.sig) {
        if (![0, from, till].every((s) => nav.walk(r.e, r.node === r.e.b ? 1 : -1, t + s))) return false;
        continue;
      }
      const [mx, mz] = nav.at(r.e, r.s, 1), hurry = p.wait > 9;
      for (const c of traffic ? [...traffic.cars, ...traffic.cabs] : [this.cab]) {
        const dx = mx - c.x, dz = mz - c.z, d = Math.hypot(dx, dz), v = Math.abs(c.v);
        if (d > 48 || (dx * Math.cos(c.h) + dz * Math.sin(c.h)) * Math.sign(c.v || 1) < 0 || Math.abs(-dx * Math.sin(c.h) + dz * Math.cos(c.h)) > r.e.hw + 5) continue;
        if (hurry ? d < 7 + (v * v) / 4 && v > 0.5 : v > 0.5 && d / v < till + 1.5) return false;
      }
    }
    return true;
  }
  /** Is somebody's car in the way of the next step? */
  blocked(x, z) {
    for (const c of this.traffic ? [...this.traffic.cars, ...this.traffic.cabs] : [this.cab]) {
      const dx = x - c.x, dz = z - c.z;
      if (dx * dx + dz * dz > ((c.len || 4.4) / 2 + 2.3) ** 2) continue;
      const u = dx * Math.cos(c.h) + dz * Math.sin(c.h), w = -dx * Math.sin(c.h) + dz * Math.cos(c.h);
      if (Math.abs(u) < (c.len || 4.4) / 2 + 0.35 && Math.abs(w) < (c.hw || 0.9) + 0.35) return true;
    }
    return false;
  }

  /** How much slower somebody goes who has another one right in front of them. */
  behind(p, o, fx, fz) {
    const dx = o.x - p.x, dz = o.z - p.z, f = dx * fx + dz * fz;
    if (f > 1 || f < -0.3 || Math.abs(dz * fx - dx * fz) > 0.4 || Math.cos(o.h - p.h) < 0.5) return 1;
    return f > 0.1 || (f > -0.1 && o.v > p.v) ? 0.45 + 0.5 * Math.max(0, f) : 1;
  }
  /** One picture's worth of walking towards a place. They turn first, and go where they are facing: nobody slides sideways. (fx, fz): which way the pavement runs, when the place moves along with them. */
  go(p, dt, tx, tz, v, fx, fz) {
    let dx = tx - p.x, dz = tz - p.z, most = Math.hypot(dx, dz), fast = v;
    if (most > 1.5) fast *= 1.25;
    else if (fx !== undefined) {
      // a bit faster or slower until they are level with it, but never back, and over to its side at an angle
      const along = dx * fx + dz * fz, ax = dx - fx * along, az = dz - fz * along, off = Math.hypot(ax, az), over = off && Math.min(off * 1.6, 0.6 * v) / off;
      fast = v * Math.min(1.25, Math.max(0.4, 1 + along * 0.8));
      (dx = fx * fast + ax * over), (dz = fz * fast + az * over), (fast = Math.hypot(dx, dz)), (most = 9);
    }
    const way = Math.atan2(dz, dx);
    p.h += Math.min(5 * dt, Math.max(-5 * dt, wrap(way - p.h) * Math.min(1, dt * 8)));
    const step = Math.min(most, fast * dt) * Math.max(0, Math.cos(way - p.h));
    (p.x += Math.cos(p.h) * step), (p.z += Math.sin(p.h) * step);
  }

  update(dt, player, rain) {
    const W = this.walkers;
    const want = Math.round(this.count * (1 - 0.45 * rain));
    if (W.length < want) for (let k = 0; k < (this.started ? 1 : want); k++) this.spawn(player.x, player.z, !this.started);
    this.started = true;
    this.cab = player;
    const c = Math.cos(player.h), s = Math.sin(player.h);
    this.near = [...this.city.around(player.x, player.z, 60)];
    const stands = Math.abs(player.v) < 1 && this.nav.offRoad(player.x, player.z); // on the pavement: at a petrol station, say, whose pumps are right behind it
    for (let i = W.length - 1; i >= 0; i--) {
      const p = W[i];
      const dx = p.x - player.x, dz = p.z - player.z, d = Math.hypot(dx, dz);
      if (d > 215 || (W.length > want && d > 80) || this.gone(p.e) || this.gone(p.link?.e)) {
        W.splice(i, 1);
        continue;
      }
      const v = p.v * (rain > 0.3 && !p.brolly ? 1.9 : 1) * p.slow;
      let tx, tz, fx, fz, going = 1, slow = 1;
      if (p.mode === 'cross') {
        (tx = p.link.x + p.ax), (tz = p.link.z + p.az);
        const l = Math.hypot(tx - p.x, tz - p.z);
        if (l < 0.3) this.enter(p, p.link.e, p.link.sgn, p.link.s2, p.link.dir, !p.link.cross && this.zebra(p.link.e, p.link.q) !== null && Math.random() < 0.6);
        else if (p.link.cross && p.held < 25 && this.blocked(p.x + ((tx - p.x) / l) * 0.8, p.z + ((tz - p.z) / l) * 0.8)) (p.held += dt), (going = 0);
        else p.held = Math.max(0, p.held - dt * 0.2);
      } else if (p.mode === 'wait') {
        p.wait += dt;
        going = 0;
        if (p.wait > 0.5 && ((p.look2 = (p.look2 || 0) + dt) > 0.3) && ((p.look2 = 0), this.clear(p))) p.mode = 'cross';
        else if (p.wait > 75) this.enter(p, p.e, p.sgn, p.s, -p.dir); // thought better of it
        [tx, tz] = this.spot(p.e, p.sgn, p.s, p.lane);
        // room for everybody who waits there
        for (const o of W) if (o !== p && o.mode === 'wait') { const ax = p.x - o.x, az = p.z - o.z, l = Math.hypot(ax, az) || 1; if (l < 0.6) (p.ax += (ax / l) * dt * 0.7), (p.az += (az / l) * dt * 0.7); }
        const most = Math.hypot(p.ax, p.az);
        if (most > 0.9) (p.ax *= 0.9 / most), (p.az *= 0.9 / most);
        (tx += p.ax), (tz += p.az);
      }
      if (p.mode === 'way') {
        if (Math.hypot(p.way[0][0] - p.x, p.way[0][1] - p.z) < 0.6) p.way.shift(), p.road--;
        if (!p.way.length) { W.splice(i, 1); continue; }
        [tx, tz] = p.way[0];
        // over the road, unless a car stands there or a tram comes nearer
        const l = Math.hypot(tx - p.x, tz - p.z), rail = Math.min(99, ...(this.trams?.solid || []).map((c) => Math.hypot(c.x - p.x, c.z - p.z) - c.len / 2)), comes = rail < 20 && p.rail - rail > 2 * dt;
        p.rail = rail;
        if (p.road > 0 && p.held < 25 && (comes || this.blocked(p.x + ((tx - p.x) / l) * 0.8, p.z + ((tz - p.z) / l) * 0.8))) (p.held += dt), (going = 0);
      }
      if (p.mode === 'walk') {
        p.s += v * dt * p.dir;
        if ((p.stop - p.s) * p.dir <= 0) {
          p.s = p.stop;
          if (!p.link) this.enter(p, p.e, p.sgn, p.s, -p.dir);
          else p.mode = p.link.cross ? 'wait' : 'cross';
        }
        let ax, az;
        [tx, tz, ax, az] = this.spot(p.e, p.sgn, p.s, p.lane);
        // step round trees, scooters, bins and one another, but never off the pavement
        const px = -az * p.sgn, pz = ax * p.sgn;
        (fx = ax * p.dir), (fz = az * p.dir);
        let want = 0;
        const dodge = (x, z, r) => {
          const qx = x - p.x, qz = z - p.z, f = qx * fx + qz * fz;
          if (f < -0.4 || f > 2.4) return;
          const l = (x - tx) * px + (z - tz) * pz, need = r + 0.36;
          if (Math.abs(l) < need) { const w = l > 0 ? l - need : l + need; if (Math.abs(w) > Math.abs(want)) want = w; }
        };
        for (const c of this.near) for (const S of [c.solid, c.d?.spots, c.d?.soft]) if (S) for (let k = 0; k < S.length; k += 3) if (Math.abs(S[k] - p.x) < 3.2 && Math.abs(S[k + 1] - p.z) < 3.2) dodge(S[k], S[k + 1], S[k + 2]);
        for (const o of this.others) if (Math.abs(o.x - p.x) < 3.2 && Math.abs(o.z - p.z) < 3.2) dodge(o.x, o.z, 0.45);
        for (const o of W) if (o !== p && Math.abs(o.x - p.x) < 2.4 && Math.abs(o.z - p.z) < 2.4) dodge(o.x, o.z, 0.2), (slow = Math.min(slow, this.behind(p, o, fx, fz)));
        if (stands) { const f = -dx * fx - dz * fz, l = (player.x - tx) * px + (player.z - tz) * pz; if (f > 0 && f < 4.4 && Math.abs(l) < 1.35 + 1.35 * Math.abs(c * px + s * pz)) this.enter(p, p.e, p.sgn, p.s, -p.dir); } // nobody walks through it
        p.shy += (Math.max(-1.2, Math.min(1.2, want)) - p.shy) * Math.min(1, dt * 3);
        [tx, tz] = this.spot(p.e, p.sgn, p.s, p.lane, p.shy);
      }
      // jump clear of the cab
      const u = dx * c + dz * s, w = -dx * s + dz * c;
      const fast = Math.abs(player.v);
      if (stands && Math.abs(w) < 1.2 && Math.abs(u) < 2.7) { const k = (Math.sign(w) || 1) * dt * 3; (p.x -= s * k), (p.z += c * k); }
      if (Math.abs(w) < 1.75 && u * Math.sign(player.v || 1) > -2.6 && Math.abs(u) < 3 + fast * 0.75 && fast > 1) {
        const k = Math.sign(w) || 1;
        p.dodge = 0.9;
        p.x += -s * k * dt * 6;
        p.z += c * k * dt * 6;
        p.h += wrap(Math.atan2(c * k, -s * k) - p.h) * Math.min(1, dt * 14);
        if (Math.abs(u) < 5 && fast > 4 && !p.scared) (p.scared = 6), this.onScare?.(p);
      }
      p.scared = Math.max(0, (p.scared || 0) - dt);
      p.dodge = Math.max(0, p.dodge - dt);
      if (p.mode === 'cross') for (const o of W) if (o.mode === 'cross' && o !== p) slow = Math.min(slow, this.behind(p, o, Math.cos(p.h), Math.sin(p.h)));
      p.slow += (slow - p.slow) * Math.min(1, dt * 4);
      if (!p.dodge) {
        const l = Math.hypot(tx - p.x, tz - p.z);
        if (p.mode === 'wait' && l < 0.25) p.h += wrap(Math.atan2(p.link.z - p.z, p.link.x - p.x) - p.h) * Math.min(1, dt * 3); // face the road
        else if (going || p.mode === 'wait') this.go(p, dt, tx, tz, v, fx, fz);
        if (l > 2.5 && p.mode === 'walk') p.s -= v * dt * p.dir; // jumped aside: let them catch up
      }
      walk(p, dt);
      p.on = p.mode === 'cross' ? !!p.link.cross : p.mode === 'way' && p.road > 0;
      p.umbrella = p.brolly && rain > 0.12;
    }
    let n = 0, m = 0;
    const H = this.city.H, max = this.count + 24;
    for (const p of [...W, ...this.actors]) {
      const far = (p.x - player.x) ** 2 + (p.z - player.z) ** 2 > DETAILED ** 2, y = H(p.x, p.z) + (this.nav.offRoad(p.x, p.z) ? 0.14 : 0);
      if (far && m < max) write(this.lite, m++, p, y);
      else if (!far && n < max) write(this.pool, n++, p, y);
    }
    flush(this.pool, n);
    flush(this.lite, m);
    const p = this.actors.find((q) => q.dog?.on) || W.find((q) => q.dog?.on), y = p && H(p.dog.x, p.dog.z) + (this.nav.offRoad(p.dog.x, p.dog.z) ? 0.14 : 0);
    if (p) this.fetches();
    const a = p?.h, off = p && (p.dog.x - p.x) * Math.sin(a) - (p.dog.z - p.z) * Math.cos(a); // how far to their left it is
    if (p && Math.abs(off) > 0.15) p.dog.hand = Math.sign(off); // it changes hands, or the leash would go through them
    const r = p && 0.27 * (p.dog.hand ?? 1);
    this.dog?.walks(dt, p?.dog, y, p && [p.x + Math.sin(a) * r, H(p.x, p.z) + (this.nav.offRoad(p.x, p.z) ? 0.14 : 0) + 0.8 * p.look.size, p.z - Math.cos(a) * r]);
    this.holds(dt, player, (q) => H(q.x, q.z) + (this.nav.offRoad(q.x, q.z) ? 0.14 : 0));
  }
  /** The small animals that people carry: src/game/lap.js. They come with the first, and go with the last. */
  holds(dt, eye, high) {
    const who = [...this.walkers, ...this.actors].filter((p) => p.pet), inside = this.rode?.pet;
    if (who.length || inside) this.carries();
    this.pets?.walks(dt, who, high, eye);
    this.pets?.keeps(new Set(who.map((p) => p.pet)), inside);
    if (!who.length && !inside) this.pets?.free(), (this.pets = this.petsAsked = null);
  }
  carries() {
    const asked = (this.petsAsked ??= {});
    asked.work ??= import('./pets.js').then(({ Pets }) => this.petsAsked === asked && (this.pets = new Pets({ scene: this.scene, mats: this.mats, cabin: this.cabin, ready: this.ready, make: gently }))).catch((e) => console.warn('[pet]', e.message));
  }
  /** What draws a dog comes with the first of them: most shifts have none. ready: see main.js. */
  fetches() {
    this.dogs ??= import('./dog.js').then(({ Dog }) => Dog.come({ scene: this.scene, mats: this.mats, cabin: this.cabin, ready: this.ready, make: gently })).then((dog) => (this.dog = dog).sits(!!this.rode?.dog)).catch((e) => console.warn('[dog]', e.message));
  }
}
