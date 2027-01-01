// The cab that turns in the workshop, behind the page of the garage (garage.js). It is drawn with the game's own renderer on the game's own canvas while the city rests: a second one would be a second set of everything on the card, and phones give a page only so much.
// What a car is made of is what it is made of in the street (actors/models.js), without the sun, the shadows and the light of the houses, which there are none of in here. All of it goes again with the page.
import * as THREE from 'three';
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js';
import { cabPaint } from '../actors/cab-paint.js';
import { staged } from '../actors/fits.js';
import { first } from '../actors/models.js';
import { CAB, plate } from '../actors/plates.js';
import { carOf } from '../game/cars.js';
import { LEAN, LEVEL, LEVELS, PLATES } from '../level.js';
import { FS } from '../picture/quad.js';
import { U } from '../world/materials.js';
import { makeRoom, ROUND } from './workshop.js';

export { workshop } from './workshop.js';

const FINE = LEAN ? 1 : 0; // the version of the models
const MOST = LEVELS[LEVEL].most || 2.2e6, SAMPLES = Math.max(2, LEVELS[LEVEL].msaa || 0); // pixels, and how often each is looked at. One car on a floor has few dots to work out, but every one of them is an edge or a highlight
const SPIN = 0.32, REST = 3.5, GLIDE = 4; // radians a second, seconds that it stands still after somebody has turned it or picked something, and how quickly it gets to where it is to be
/** From where one sees best what is being picked: how far the car is turned (less than 0: its front to us), how near one stands (1: all of it), and how high one looks. */
const AT = { wheels: [-0.35, 0.74, 0.5], sign: [-0.95, 0.6, 1.3], sticker: [-0.12, 0.9, 0.7], own: [-0.42, 0.72, 0.72], tint: [0.5, 0.82, 1], bonnet: [-1.15, 0.72, 0.95], front: [-1.05, 0.92, 0.66], back: [2.1, 0.95, 0.66], right: [-0.15, 1, 0.62], left: [3.3, 1, 0.62] }, ALL = [-0.6, 1, 0.66];
const TOWARDS = 1.25, NOSE = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -TOWARDS); // radians: how the cab stands while one sits in it, its nose to the bench and the tools
const MELTS = 0.6, WHIRL = 0.9; // seconds in which one cab becomes the next, and radians that both turn meanwhile
const LOW = 0.05, HIGH = 0.55, FOV = 28; // radians between which one looks down on it; degrees

const SHOWN = /* glsl */ `
  #include <tonemapping_pars_fragment>
  uniform sampler2D t; uniform float uThere; varying vec2 u;
  void main(){
    vec3 c = sRGBTransferOETF(vec4(AgXToneMapping(texture2D(t, u).rgb), 1.)).rgb;
    c = mix(c, c * c * (3. - 2. * c), .6); // as the street is graded, see view.js
    gl_FragColor = vec4(c + (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 255., uThere);
  }`;

/** What a material of the street gets from mats.lit (world/materials.js), as far as there is any of it in here. */
export function lit(night) {
  return (name, material, patch) => {
    delete material.defines.PHYSICAL; // as there
    material.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, { uNight: { value: night }, uTime: U.time, tNoise: U.noise, uWet: { value: 0 }, uRain: { value: 0 }, uSun: U.sun, uDay: { value: 0 }, uTurn: { value: 0 } });
      patch?.(s);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nfloat fLampK = 1.;');
    };
    material.customProgramCacheKey = () => 'garage ' + name;
    return material;
  };
}

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export class Stage {
  /** game: { renderer, vehicles }. box(): the part of the page that is free for the cab, as getBoundingClientRect has it. */
  constructor({ renderer, vehicles }, box, licence = 0) {
    this.licence = licence; // stands on the sign, as in the street, for whoever has one
    Object.assign(this, { r: renderer, vehicles, box, on: false, gone: false, car: null, last: null, melt: 1, spare: new Map(), asked: 0, dirty: true, rest: 0, look: ALL, size: '' });
    [this.yaw, this.near, this.high] = ALL;
    this.to = null, this.tip = 0.2;
    this.scene = new THREE.Scene(), this.camera = new THREE.PerspectiveCamera(FOV, 1, 0.3, 40);
    this.room = makeRoom();
    const key = new THREE.DirectionalLight(0xffeedb, 2.6), hemi = new THREE.HemisphereLight(0xdfe8f0, 0x6a6258, 1.25);
    key.position.set(1.5, 3, 3.2); // more from the front than it hangs, or the side that one looks at would be the dark one
    this.scene.add(this.room.group, key, key.target, hemi);
    // The same cabs as in the street, with shapes of our own, that go when the page does, and in the light of this room
    this.models = {}, this.fleet = Object.create(vehicles, { mats: { value: { lit: lit(0.3) } }, fine: { value: {}, writable: true }, modelOf: { value: (id) => this.models[id] } });
    this.target = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: SAMPLES });
    this.screen = new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: { t: { value: this.target.texture }, uThere: { value: 1 }, toneMappingExposure: { value: 1 } }, vertexShader: FS, fragmentShader: SHOWN, transparent: true, depthTest: false, depthWrite: false, toneMapped: false }));
    const way = new THREE.Scene(), round = new THREE.Mesh(new THREE.SphereGeometry(5, 24, 16), new THREE.ShaderMaterial(ROUND)), pmrem = new THREE.PMREMGenerator(renderer);
    way.add(round);
    this.env = pmrem.fromScene(way, 0, 0.1, 20, { size: LEAN ? 64 : 128 });
    pmrem.dispose(), round.geometry.dispose(), round.material.dispose();
    (this.scene.environment = this.env.texture), (this.scene.environmentIntensity = 1.15);
  }
  /** The same workshop for the street's own way of drawing, with the driver's eyes in a cab that stands somewhere in the city: { scene, sky }. sky: the real one. What the cab asks of it is answered from in here. */
  hall({ pos, quat }, sky) {
    const { group } = this.room;
    if (!this.inside) {
      const scene = new THREE.Scene(), lamps = new THREE.Color(1, 0.93, 0.82), walls = new THREE.Color(0.8, 0.78, 0.72);
      (scene.fog = new THREE.FogExp2(0xe6ddcd, 0)), (scene.environment = this.env.texture);
      this.inside = { scene, sky: Object.create(sky, Object.fromEntries(Object.entries({
        scene, haze: 0, dusk: { value: 0 }, day: 1, cover: 1, hour: 12, hemi: { color: lamps, intensity: 7 }, bounce: { color: walls, intensity: 5 },
        uniforms: { ...sky.uniforms, glow: { value: 0 }, sunCol: { value: new THREE.Color(0) }, zenith: { value: new THREE.Color(0.9, 0.86, 0.78) } },
      }).map(([k, value]) => [k, { value }]))) };
    }
    if (group.parent !== this.inside.scene) this.inside.scene.add(group);
    group.position.copy(pos), group.quaternion.copy(quat).multiply(NOSE);
    this.room.uniforms.uCar.value.set(2.3, 0.9, Math.cos(TOWARDS), Math.sin(TOWARDS));
    return this.inside;
  }
  /** Puts this cab there: { car, on }, as garage.look has it. kind: what is being picked, to see that best. Resolves when it stands there, and throws if it did not come. */
  async show(look, kind) {
    const no = ++this.asked, at = AT[kind === 'sticker' && /^(eyes|stripe)$/.test(look.on?.sticker) ? 'bonnet' : kind] || ALL;
    if (at !== this.look) (this.look = at), (this.to = at[0]), (this.rest = REST);
    if (this.car?.id !== look.car) {
      if (this.last) { // two at a time are enough
        this.hurry = true;
        await this.melted(() => no !== this.asked);
        if (this.gone || no !== this.asked) return;
        this.hurry = false;
      }
      const mesh = await this.take(look.car);
      if (this.gone || no !== this.asked) return this.keep(look.car, mesh);
      const { min, max } = mesh.geometry.boundingBox;
      if (this.car) this.on && !still() ? ((this.last = this.car), (this.melt = -1)) : this.keep(this.car.id, this.car.mesh);
      this.car = { id: look.car, mesh, half: [(max.x - min.x) / 2, (max.z - min.z) / 2] };
      this.scene.add(mesh.wear(look));
      await this.make();
    } else this.car.mesh.wear(look);
    this.dirty = true;
  }
  /** Until there is one cab on the stage again, or that no longer matters. */
  async melted(over = () => false) {
    while (this.last && this.on && !this.gone && !over()) await new Promise((ok) => setTimeout(ok, 16));
  }
  /** The cabs to the right and to the left, before anybody asks for them. */
  async ahead(ids) {
    if (LEAN) return; // they have no room for three
    this.want = ids;
    for (const id of ids) {
      await this.melted(() => this.want !== ids); // to unpack one takes the page long enough to be seen
      if (this.gone || this.want !== ids) return;
      if (this.car?.id !== id && this.last?.id !== id && !this.spare.has(id)) this.keep(id, await this.fetch(id));
    }
  }
  async take(id) {
    const mesh = this.spare.get(id);
    return this.spare.delete(id) ? mesh : this.fetch(id);
  }
  /** Out of sight, but at hand if it stands next to the one that is shown. */
  keep(id, mesh) {
    mesh.removeFromParent?.();
    if (this.gone || !this.want?.includes(id) || this.spare.has(id)) this.free(mesh);
    else this.spare.set(id, mesh);
    for (const [k, m] of this.spare) if (!this.want?.includes(k)) this.spare.delete(k), this.free(m);
  }
  /** One of them, as it left the factory. Not before its finest shape is here: until then the one before stays. */
  async fetch(id) {
    const [model] = await first([{ id }]), finer = model?.finer;
    if (!model) throw new Error(`${id} did not come`);
    let came;
    this.models[id] = Object.assign(model, { finer: (v) => (came = finer.call(model, v)) });
    const mesh = await staged(this.fleet, id, { paint: cabPaint(id, this.licence), no: PLATES ? plate(7, CAB) : 0, licence: this.licence, version: FINE });
    if (!mesh) throw new Error(`${id} has nothing to wear`);
    await came?.catch(() => {}); // the plainest one is a car as well
    if (carOf(id)?.pass) mesh.geometry.attributes.iState.array[2] = 32 * Math.PI + 1e-4; // the finer cab and its line, see wheels() in sway.js, with nobody in it
    return mesh;
  }
  /** The street keeps its shapes. These are ours alone. */
  free(mesh) { mesh.free(), mesh.geometry.dispose(); }
  /** Its shader is asked for before there is a picture, where the browser can do that beside everything else. */
  async make() {
    if (this.made) return;
    const { r } = this, was = r.getRenderTarget();
    r.setRenderTarget(this.target);
    const made = r.compileAsync(this.scene, this.camera);
    r.setRenderTarget(was);
    await made;
    this.made = true;
  }
  /** Somebody turns it by hand. */
  push(yaw, tip = 0) {
    this.yaw += yaw, (this.tip = THREE.MathUtils.clamp(this.tip + tip, LOW, HIGH)), (this.to = null), (this.rest = REST), (this.dirty = true);
  }
  /** One picture, dt seconds after the last. Nothing is drawn where nothing has moved: the canvas keeps what it shows. */
  turn(dt) {
    if (!this.on || !this.car) return;
    this.fit(), this.move(dt);
    if (!this.dirty) return;
    this.dirty = false;
    const { r, car, room, camera, tip } = this;
    if (room.group.parent !== this.scene) this.scene.add(room.group), room.group.position.set(0, 0, 0), room.group.quaternion.identity(); // it has been round the cab in the street
    const c = Math.cos(this.yaw), s = Math.sin(this.yaw), auto = r.autoClear;
    const k = this.last ? THREE.MathUtils.smoothstep(this.melt, 0, 1) : 1, long = this.last ? THREE.MathUtils.lerp(this.last.half[0], car.half[0], k) : car.half[0];
    const wide = Math.tan((FOV * Math.PI) / 360), far = Math.min(12.5, Math.max((long + 0.35) / (wide * camera.aspect), 1.25 / wide) * this.near), down = Math.min(tip, Math.asin(Math.min(1, 2.7 / far)));
    camera.position.set(0, this.high + far * Math.sin(down), far * Math.cos(down)), camera.lookAt(0, this.high, 0);
    // Each cab has its own picture, one laid over the other: so there is never half a car, only half of what one sees of it
    for (const one of [this.last, car]) {
      if (!one) continue;
      for (const o of [this.last, car]) if (o) o.mesh.visible = o === one;
      one.mesh.rotation.y = this.yaw;
      room.uniforms.uCar.value.set(...one.half, c, s);
      this.screen.material.uniforms.uThere.value = one === car ? k : 1;
      r.autoClear = true, r.setRenderTarget(this.target), r.render(this.scene, camera);
      r.autoClear = false, r.setRenderTarget(null), this.screen.render(r);
    }
    r.autoClear = auto;
  }
  /** The one before goes and the next one comes. The first picture of a cab may take long, as all of it goes to the card then: the clock starts after that. */
  melts(dt) {
    if (!this.last) return;
    const was = Math.max(0, this.melt), ease = (t) => THREE.MathUtils.smoothstep(t, 0, 1);
    this.melt = this.melt < 0 ? 0 : Math.min(1, was + (Math.min(dt, 0.05) / MELTS) * (this.hurry ? 3 : 1));
    if (this.to === null) this.yaw += WHIRL * (ease(this.melt) - ease(was));
    this.dirty = true;
    if (this.melt < 1) return;
    const { id, mesh } = this.last;
    (this.last = null), this.keep(id, mesh);
  }
  move(dt) {
    this.melts(dt);
    if (still()) {
      if (this.to !== null || this.near !== this.look[1]) (this.yaw = this.to ?? this.yaw), (this.dirty = true);
      return void ((this.to = null), ([, this.near, this.high] = this.look));
    }
    const k = 1 - Math.exp(-dt * GLIDE);
    (this.near += (this.look[1] - this.near) * k), (this.high += (this.look[2] - this.high) * k);
    if (this.to !== null) { // the shorter way round
      const left = Math.atan2(Math.sin(this.to - this.yaw), Math.cos(this.to - this.yaw));
      this.yaw += left * k;
      if (Math.abs(left) < 0.01) this.to = null;
    } else if ((this.rest -= dt) <= 0) this.yaw += SPIN * dt;
    this.dirty = true;
  }
  /** As large as the page, however often that changes: the city, that sees to it otherwise, is away (rest() in view.js). */
  fit() {
    const W = innerWidth, H = innerHeight, b = this.box(), now = [W, H, b.left, b.top, b.width, b.height].map(Math.round).join();
    if (now === this.size || !(b.width > 0 && b.height > 0)) return;
    this.size = now;
    const { r, camera } = this, by = Math.min(devicePixelRatio, 2, Math.sqrt(MOST / (W * H)));
    r.setPixelRatio(by), r.setSize(W, H, false);
    const { width, height } = r.domElement;
    this.target.setSize(width, height);
    U.tall.value = height; // the gaps between the doors are drawn by it. The street puts it right again when it comes back
    camera.aspect = b.width / b.height;
    camera.setViewOffset(b.width, b.height, -b.left, -b.top, W, H); // the middle of what is free, and the workshop goes on under the page
    this.dirty = true;
  }
  drop() {
    if (this.gone) return;
    (this.gone = true), (this.on = false);
    for (const m of [this.car?.mesh, this.last?.mesh, ...this.spare.values()]) if (m) this.free(m);
    this.car = this.last = null, this.spare.clear();
    for (const o of [...Object.values(this.fleet.fine), this.target, this.env, this.screen.material]) o.dispose();
    this.room.drop();
  }
}
