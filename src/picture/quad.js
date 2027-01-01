// One triangle's worth of plumbing for everything that is worked out on the finished picture.
import * as THREE from 'three';
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js';
import { turn } from '../side.js';

export const FS = 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }';
/** Metres from the lens, from what the depth buffer holds. */
export const LIN = 'float lin(float d){ return clip.x * clip.y / (clip.y - d * (clip.y - clip.x)); }';

/** How far the driver's eyes are open: to the street, and to the cabin. Where nothing is known yet: as they are by nature. */
export const EYES = 'uniform sampler2D tEyes; vec2 eyes(){ vec2 e = texelFetch(tEyes, ivec2(0), 0).xy; return e.x > .1 && e.x < 10. ? e : vec2(1.); }';

/** A dot that is not a number, or without end, counts as black. It is asked by its bits: Direct3D's compiler takes for granted that there is none, so that it may leave out a comparison
    which only such a dot fails, and min(dot, 60.) makes the brightest there is of it. In a smaller size of the picture it takes everything round it along. */
export const SANE = 'bool wild(vec3 c){ return (floatBitsToUint(c.r + c.g + c.b) & 0x7f800000u) == 0x7f800000u; } vec3 sane(vec3 c){ return wild(c) ? vec3(0.) : c; }';

/** What goes to the page itself: from right to left where the city lies as in a mirror (src/side.js). A shader that asks for a dot by its number instead of `u` has to do so itself. */
export function turned(material) {
  if (turn() < 0) material.vertexShader = material.vertexShader.replace('u = uv;', 'u = vec2(1. - uv.x, uv.y);');
  return material;
}

/** All there are, so that their shaders can be asked for beforehand (warm.js). */
export const quads = [];
export class Quad extends FullScreenQuad {
  /** screen: it draws on the page itself, for which the shader is another one. */
  constructor(material, screen = false) {
    if (screen) turned(material);
    super(material);
    this._mesh.userData.screen = screen;
    quads.push(this._mesh);
  }
}

/** A shader over the whole picture. draw(renderer, target) runs it; `u` holds its uniforms. */
export function pass(uniforms, fragmentShader, more) {
  const quad = new Quad(new THREE.ShaderMaterial({ uniforms, depthTest: false, depthWrite: false, vertexShader: FS, fragmentShader, ...more }));
  return { u: uniforms, material: quad.material, draw: (r, target) => (r.setRenderTarget(target), quad.render(r)) };
}

export const half = (w, h, more) => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: false, ...more });
