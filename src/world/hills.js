// The land round the city as one sees it from the streets: in Athens Hymettus, Penteli, Parnitha, Aigaleo, the islands, and the suburbs that the map does not have. The form comes from
// hills-shape.js, the colours and the folds of the slopes from two pictures that tools/fetch-hills.py has made out of what a satellite saw.
import * as THREE from 'three';
import { LOOK } from '#look';
import { CELL, CENTRE, DYTIKA, pointInRing, SOUTH, WEST } from '../../tools/geo.mjs';
import { SMALL } from '../level.js';
import { sure, whole } from '../files.js';
import { inSteps } from '../breathe.js';
import { CLEAR } from './sky.js';
import { ashore, brim, brimmed, ENDS, outlines, WIDE, HALF, settle, squares, unfold } from './hills-shape.js';
import { spent } from './photo.js';
import { Runs } from './runs.js';

const on = ({ x0, z0, nx, nz }) => (x, z) => x >= x0 && x <= x0 + (nx - 1) * CELL && z >= z0 && z <= z0 + (nz - 1) * CELL, MIDDLE = on(CENTRE), CORNER = WEST ? on(WEST) : () => false, FIRST = (x, z) => MIDDLE(x, z) || CORNER(x, z), SECOND = SOUTH && on(SOUTH), THIRD = DYTIKA && on(DYTIKA);

/** The air between them and us is laid over the finished picture (view.js), where it knows how high something is. What three.js adds on a clear day would be the same haze
    a second time: it took all of Parnitha and half of Hymettus. In the rain it stays. */
export const thinner = (shader) => (shader.fragmentShader = shader.fragmentShader.replace('#include <fog_fragment>', THREE.ShaderChunk.fog_fragment.replaceAll('fogDensity', `max(0., fogDensity - ${CLEAR})`)));

/** A picture of one dot, for as long as the real one is on its way. */
const dot = (...rgb) => {
  const t = new THREE.DataTexture(new Uint8Array([...rgb, 255]), 1, 1);
  t.needsUpdate = true;
  return t;
};
async function picture(url, colour) {
  const t = new THREE.Texture(await createImageBitmap(await whole(url.href), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }));
  t.flipY = false;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.anisotropy = 4;
  if (colour) t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  return spent(t);
}

export class Hills {
  /** lit: from materials.js. H: how high the city's own ground is. missed: hears why something did not come. */
  constructor(scene, lit, H, missed) {
    Object.assign(this, { scene, H, more: { south: false, dytika: false, round: [] } });
    this.colour = { value: dot(52, 56, 42) };
    this.relief = { value: dot(128, 128, 0) };
    this.material = lit('terrain', new THREE.MeshStandardMaterial({ roughness: 1 }), (s) => this.patch(s));
    // until they are here one triangle lies under the ground, so that their shader is ready with the others
    this.geometry = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, -900, 0, 1, -900, 0, 0, -900, 1]), 3)).setAttribute('normal', new THREE.BufferAttribute(new Int8Array(9), 3));
    this.meshes = [new THREE.Mesh(this.geometry, this.material)];
    scene.add(...this.meshes);
    this.here = sure(() => this.load(), missed);
  }
  async load() {
    const FILES = LOOK.hills;
    if (!FILES) return this.hem([ENDS[0]]); // nobody has made any yet
    const size = SMALL ? '512' : '', [shape, colour, relief] = await Promise.all([whole(FILES.shape.href).then((b) => b.arrayBuffer()), picture(FILES['colour' + size], true), picture(FILES['relief' + size], false)]);
    const { points, sides } = unfold(shape);
    this.heights = points.filter((_, k) => k % 3 === 1);
    if (FILES.wet) for (let k = 0; k < this.heights.length; k++) if (pointInRing(points[k * 3], points[k * 3 + 2], FILES.wet)) this.heights[k] = 0;
    for (const [k, t] of [['colour', colour], ['relief', relief]]) this[k].value.dispose(), (this[k].value = t);
    const position = new THREE.BufferAttribute(points, 3), normal = new THREE.BufferAttribute(new Int8Array((points.length / 3) * 4).fill(127), 4, true); // the pictures know better
    this.scene.remove(...this.meshes);
    this.geometry.dispose();
    const land = (index) => new THREE.BufferGeometry().setAttribute('position', position).setAttribute('normal', normal).setIndex(new THREE.BufferAttribute(index, 1)), holds = (s) => {
      const box = new THREE.Box3(), v = new THREE.Vector3();
      for (const i of s) box.expandByPoint(v.fromBufferAttribute(position, i));
      return box.getBoundingSphere(new THREE.Sphere());
    };
    if (SMALL) {
      const all = squares(points, sides), index = new Uint16Array(all.reduce((n, s) => n + s.length, 0)), parts = [];
      let from = 0;
      for (const s of all) {
        const { center, radius } = holds(s);
        index.set(s, from), parts.push([from, s.length, ...center, radius]), (from += s.length);
      }
      this.meshes = [new Runs(land(index), this.material, parts)];
    } else this.meshes = sides.map((s) => {
      const g = land(s);
      g.boundingSphere = holds(s);
      return new THREE.Mesh(g, this.material);
    });
    this.position = position;
    await this.settle();
    this.scene.add(...this.meshes);
  }
  /** They go under the ground that the city has of its own. change: whether the southern or the western suburbs are here from now on. */
  async settle(change) {
    const now = (this.more = { ...this.more, ...change }), { south, dytika, round } = now, parts = round.map(on);
    if (!this.position) return; // it will be asked for once they are here
    const { heights, position: p } = this, has = (x, z) => FIRST(x, z) || (south && SECOND(x, z)) || (dytika && THIRD(x, z)) || parts.some((is) => is(x, z)), ends = round.length ? outlines([CENTRE, WEST, south && SOUTH, dytika && DYTIKA, ...round].filter(Boolean)) : [(dytika ? WIDE : ENDS)[south ? 1 : 0]], there = ends.map(brimmed);
    await inSteps(sunk(p, heights, has, this.H, (x, z) => there.some((is) => is(x, z)), () => this.more === now));
    p.needsUpdate = true;
    if (this.more === now) this.hem(ends);
  }
  /** What lies right round the city: brim() says why. */
  hem(ends) {
    if (this.around) this.scene.remove(this.around), this.around.geometry.dispose();
    const all = ends.map((e) => brim(e, this.H)), points = Float32Array.from(all.flatMap((b) => [...b.points])), index = [];
    for (let k = 0, from = 0; k < all.length; from += all[k++].points.length / 3) for (const i of all[k].index) index.push(i + from);
    if (LOOK.hills?.wet) ashore(points, (x, z) => pointInRing(x, z, LOOK.hills.wet));
    const g = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(points, 3)).setIndex(new THREE.BufferAttribute(Uint16Array.from(index), 1));
    g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array((points.length / 3) * 4).fill(127), 4, true));
    this.scene.add((this.around = new THREE.Mesh(g, this.material)));
  }

  patch(s) {
    Object.assign(s.uniforms, { tColour: this.colour, tRelief: this.relief });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vOn;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvOn = position.xz;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec2 vOn; uniform sampler2D tColour, tRelief, tNoise; uniform float uNight;
        float luck(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }`)
      .replace('#include <map_fragment>', `
        vec2 on = vOn / ${2 * HALF}. + .5; vec3 fold = texture2D(tRelief, on).rgb; float town = smoothstep(.12, .6, fold.b);
        diffuseColor.rgb = texture2D(tColour, on).rgb * mix(.62 + .42 * texture2D(tNoise, vOn / 1400.).r + .34 * texture2D(tNoise, vOn / 310. + .3).g, 1., fold.b);
        // the houses of other suburbs: pale, one in ten with tiles on it, and dark streets between them. Too small to be told apart they are all one
        vec2 plot = floor(vOn / 34.); float whose = luck(plot), wide = max(fwidth(vOn.x), fwidth(vOn.y));
        vec3 house = mix(mix(vec3(.60, .55, .47), vec3(.80, .77, .70), whose), vec3(.44, .27, .18), step(.9, whose)) * mix(1., .38, step(.7, luck(plot + 7.3)));
        // and from close by one would see that they are only painted on the ground
        house = mix(vec3(.19, .18, .16), mix(house, vec3(.50, .46, .39), clamp(wide * .0162, 0., .75)), smoothstep(500., 1700., length(vViewPosition)));
        diffuseColor.rgb = mix(diffuseColor.rgb, house * .72, town * .92);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        vec2 lean = fold.rg * 2. - 1.; normal = normalize((viewMatrix * vec4(lean.x, sqrt(max(0., 1. - dot(lean, lean))), lean.y, 0.)).xyz);`)
      .replace('#include <emissivemap_fragment>', `
        if (uNight > .01) {
          vec2 q = vOn / 52., lamp = floor(q); float a = luck(lamp + 3.1), lit = step(.42, a) * smoothstep(.34, .12, length(fract(q) - .3 - .4 * vec2(luck(lamp + 1.7), luck(lamp + 9.2))));
          totalEmissiveRadiance += mix(vec3(1., .62, .3), vec3(.95, .92, .8), step(.86, a)) * mix(lit, .12, clamp(wide * .0154 - .2, 0., 1.)) * uNight * smoothstep(.12, .7, fold.b) * .55;
        }`);
    thinner(s);
  }
}

/** Puts all corners where settle() wants them, some at a time, for as long as they are to be there. */
function* sunk(p, heights, has, H, brimmed, still) {
  for (let k = 0; k < p.count && still(); k++) {
    p.setY(k, settle(p.getX(k), heights[k], p.getZ(k), has, H, brimmed));
    if (k % 500 === 499) yield;
  }
}
