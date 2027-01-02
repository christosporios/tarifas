// The driver's own hands on the table of the nail salon, behind its page (salon.js). As in the garage (stage.js) it is drawn with the game's own renderer on the game's own canvas while the city rests, and all of it goes again with the page.
import * as THREE from 'three';
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js';
import { claws, held, worn } from '../cab/fingers.js';
import { jewels, mirrored, polish, shape } from '../cab/hands.js';
import { rbox } from '../cab/kit.js';
import { dip } from '../cab/nails.js';
import { COLOURS } from '../game/nails.js';
import { LEAN, LEVEL, LEVELS } from '../level.js';
import { FS } from '../picture/quad.js';
import { SHOWN } from './shown.js';

const ROW = COLOURS.length / 2; // bottles in each of two rows
const MOST = LEVELS[LEVEL].most || 2.2e6, SAMPLES = Math.max(2, LEVELS[LEVEL].msaa || 0), FOV = 26, GLIDE = 7;
const AWAY = [0, 1.2], YAW = 0.7, TIP = [0.55, 1.45]; // how one looks at them: turned, and down, in radians; and how far that goes
const LIES = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, -1, 0), new THREE.Vector3(0, 0, -1), new THREE.Vector3(1, 0, 0)).multiply(new THREE.Matrix4().makeBasis(new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 0.65, -0.76).normalize(), new THREE.Vector3().crossVectors(new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 0.65, -0.76).normalize())).transpose()); // out of the space of the grip (fingers.js): the palm down, the fingers away from us
const IN = new THREE.Matrix4().makeRotationY(-0.1).multiply(LIES), APART = 0.097; // the arms come from the sides; metres from the middle to each hand

export class SalonStage {
  /** cabin: whose hands. box(): the part of the page that is free for them. */
  constructor(renderer, cabin, box) {
    Object.assign(this, { r: renderer, box, on: false, gone: false, dirty: true, size: '', own: [] });
    [this.yaw, this.tip] = [this.toYaw, this.toTip] = [...AWAY];
    const { model, woman, wears } = cabin.hands[0].userData, scene = (this.scene = new THREE.Scene()), keep = (o) => (this.own.push(o), o);
    this.woman = woman, this.camera = new THREE.PerspectiveCamera(FOV, 1, 0.05, 6);
    scene.background = new THREE.Color(0x5a2447);
    const key = new THREE.DirectionalLight(0xfff1e6, 1.35), side = new THREE.DirectionalLight(0xffc7df, 0.35);
    key.position.set(-0.5, 1.2, 0.35), side.position.set(1, 0.5, -0.4);
    scene.add(key, side, new THREE.HemisphereLight(0xfdf3f6, 0xb9808f, 0.55));

    const skin = (wears.table ??= wears.material()), lacquer = (this.lacquer = keep(polish(woman, true))), gold = woman && keep(jewels());
    const flesh = model.flesh.clone(), full = model.flesh.userData.full;
    flesh.userData = { thin: model.flesh.userData.thin };
    if (full) flesh.attributes.position.array.set(full);
    shape(flesh, woman);
    const lie = (g, k) => held(model, g, false, k ? 'idle' : 'table').applyMatrix4(IN), pair = [0, 1].map((k) => lie(flesh, k));
    const boxes = pair.map((g) => (g.computeBoundingBox(), g.boundingBox)), { min } = boxes[0]; // where the towel is, and the tips of the fingers
    const put = (g, k) => (k ? mirrored(g) : g).translate((k ? 1 : -1) * APART + (k ? 0.004 : 0), 0.003 - boxes[k].min.y, k ? 0.007 : 0);
    const dark = keep(new THREE.MeshBasicMaterial({ color: 0x3c0f2b, transparent: true, opacity: 0.34 }));
    this.nails = [], (this.aim = min.z + 0.07); // what one looks at is the fingers, and not the wrists
    for (const k of [0, 1]) {
      const g = keep(put(pair[k].clone(), k)), hand = new THREE.Mesh(g, skin), nails = new THREE.Mesh(keep(put(lie(claws(model, k, woman), k), k)), lacquer), flat = new THREE.Mesh(g, dark);
      // what the lamp leaves dark: the same hand once more, pressed flat onto the towel away from the light
      flat.matrixAutoUpdate = false, flat.matrix.set(1, 0.35, 0, 0, 0, 0.0005, 0, 0.0018, 0, -0.3, 1, 0, 0, 0, 0, 1);
      scene.add(flat, hand, nails), this.nails.push(nails);
      if (gold) scene.add(new THREE.Mesh(keep(put(lie(worn(model, k), k), k)), gold));
      // the sleeve goes round wherever the wrist ends
      const P = g.attributes.position, end = new THREE.Box3(), v = new THREE.Vector3();
      let last = -1;
      for (let n = 0; n < P.count; n++) last = Math.max(last, P.getZ(n));
      for (let n = 0; n < P.count; n++) if (P.getZ(n) > last - 0.03) end.expandByPoint(v.fromBufferAttribute(P, n));
      const mid = end.getCenter(new THREE.Vector3()), R = Math.max(end.max.x - end.min.x, end.max.y - end.min.y) * 0.56, cloth = keep(new THREE.MeshStandardMaterial({ color: cabin.mat.sleeve.color, roughness: 0.95, side: THREE.DoubleSide }));
      const arm = new THREE.Mesh(keep(new THREE.LatheGeometry([[R * 0.96, 0.012], [R * 1.02, 0], [R * 1.1, 0.002], [R * 1.12, 0.012], [R * 1.1, 0.03], [R * 1.06, 0.034], [R * 1.16, 0.06], [R * 1.4, 0.4]].map(([x, y]) => new THREE.Vector2(x, y)), LEAN ? 20 : 36).rotateX(Math.PI / 2)), cloth);
      arm.position.set(mid.x, mid.y, last - 0.035), scene.add(arm);
    }
    for (const g of [flesh, ...pair]) g.dispose();

    // the table: white, a towel under the hands, and all the colours in a row behind them
    const mesh = (g, o, x, y, z) => { const m = new THREE.Mesh(keep(g), keep(new THREE.MeshStandardMaterial(o))); return m.position.set(x, y, z), scene.add(m), m; };
    mesh(rbox(1.5, 0.05, 0.9, 0.012), { color: 0xf3e6e6, roughness: 0.35 }, 0, -0.03, 0.1);
    mesh(rbox(0.4, 0.008, 0.33, 0.004), { color: 0x9fd8c6, roughness: 1 }, 0, -0.0025, 0.0);
    for (const x of [-0.17, 0.17]) mesh(new THREE.BoxGeometry(0.012, 0.0006, 0.33), { color: 0xfaf6ee, roughness: 1 }, x, 0.0016, 0);
    const glass = keep(new THREE.LatheGeometry([[0, 0], [0.0125, 0], [0.0145, 0.002], [0.0145, 0.022], [0.0115, 0.0275], [0.006, 0.03], [0, 0.03]].map(([x, y]) => new THREE.Vector2(x, y)), LEAN ? 16 : 28)), cap = keep(new THREE.CylinderGeometry(0.0058, 0.0068, 0.034, LEAN ? 12 : 20).translate(0, 0.047, 0)), black = keep(new THREE.MeshStandardMaterial({ color: 0x1a1018, roughness: 0.3 }));
    this.bottles = COLOURS.map(([id, , color, , metal = 0], k) => {
      const b = new THREE.Group(), m = keep(new THREE.MeshPhysicalMaterial({ color, roughness: 0.14, metalness: metal, clearcoat: 1, clearcoatRoughness: 0.04 }));
      b.add(new THREE.Mesh(glass, m), new THREE.Mesh(cap, black)), b.position.set(((k % ROW) - (ROW - 1) / 2) * 0.046 + (k < ROW ? 0 : 0.01), -0.005, k < ROW ? -0.19 : -0.232), (b.userData = { id, z: b.position.z }), scene.add(b);
      return b;
    });

    // what shines in the lacquer: a long lamp over the table, and a window
    const way = new THREE.Scene(), glow = (c, w, h, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(6), side: THREE.DoubleSide })); m.position.set(x, y, z), m.lookAt(0, 0, 0), way.add(m); };
    way.background = new THREE.Color(0.55, 0.42, 0.46), glow(0xffffff, 2.6, 0.4, 0, 3, -0.6), glow(0xfff0f6, 1.2, 1.6, -3, 1.6, 1);
    const pmrem = new THREE.PMREMGenerator(renderer);
    this.env = pmrem.fromScene(way, 0.01, 0.1, 20, { size: LEAN ? 64 : 128 }), pmrem.dispose(), way.traverse((o) => (o.geometry?.dispose(), o.material?.dispose()));
    (scene.environment = this.env.texture), (scene.environmentIntensity = 0.8);
    this.target = keep(new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: SAMPLES }));
    this.screen = new FullScreenQuad(keep(new THREE.ShaderMaterial({ uniforms: { t: { value: this.target.texture }, uThere: { value: 1 }, uRich: { value: 0.35 }, toneMappingExposure: { value: 1 } }, vertexShader: FS, fragmentShader: SHOWN, depthTest: false, depthWrite: false, toneMapped: false })));
  }
  /** look: { colour, art }, '' for what they had before the first time. */
  show(look) {
    const on = !!(look.colour || look.art), { map } = this.lacquer;
    for (const n of this.nails) n.visible = on || this.woman; // a man's own are on his skin
    dip(this.lacquer, look, this.woman);
    if (map?.isCanvasTexture) map.dispose();
    this.colour = look.colour, (this.dirty = true);
  }
  /** Its shaders are asked for before there is a picture. */
  async make() {
    const { r } = this, was = r.getRenderTarget();
    r.setRenderTarget(this.target);
    const made = r.compileAsync(this.scene, this.camera);
    r.setRenderTarget(was), await made;
  }
  push(yaw, tip = 0) { (this.toYaw = THREE.MathUtils.clamp(this.toYaw - yaw, -YAW, YAW)), (this.toTip = THREE.MathUtils.clamp(this.toTip + tip, ...TIP)); }
  /** One picture, dt seconds after the last. Nothing is drawn where nothing has moved: the canvas keeps what it shows. */
  turn(dt) {
    if (!this.on) return;
    this.fit();
    const k = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 1 - Math.exp(-dt * GLIDE), near = (a, b) => (Math.abs(b - a) < 1e-4 ? b : ((this.dirty = true), a + (b - a) * k));
    (this.yaw = near(this.yaw, this.toYaw)), (this.tip = near(this.tip, this.toTip));
    for (const b of this.bottles) b.position.z = near(b.position.z, b.userData.z + (b.userData.id === this.colour ? 0.03 : 0)); // the one that is open stands before the others
    if (!this.dirty) return;
    this.dirty = false;
    const { r, camera } = this, auto = r.autoClear, far = Math.max(0.335 / 2 / (Math.tan((FOV * Math.PI) / 360) * camera.aspect), 0.29 / 2 / Math.tan((FOV * Math.PI) / 360)) * 1.02, flat = Math.cos(this.tip) * far;
    camera.position.set(Math.sin(this.yaw) * flat, Math.sin(this.tip) * far, Math.cos(this.yaw) * flat + this.aim), camera.lookAt(0, 0.01, this.aim);
    r.autoClear = true, r.setRenderTarget(this.target), r.render(this.scene, camera);
    r.setRenderTarget(null), this.screen.render(r), (r.autoClear = auto);
  }
  /** As in stage.js. */
  fit() {
    const W = innerWidth, H = innerHeight, b = this.box(), now = [W, H, b.left, b.top, b.width, b.height].map(Math.round).join();
    if (now === this.size || !(b.width > 0 && b.height > 0)) return;
    this.size = now;
    const { r, camera } = this;
    r.setPixelRatio(Math.min(devicePixelRatio, 2, Math.sqrt(MOST / (W * H)))), r.setSize(W, H, false);
    this.target.setSize(r.domElement.width, r.domElement.height);
    camera.aspect = b.width / b.height, camera.setViewOffset(b.width, b.height, -b.left, -b.top, W, H), (this.dirty = true);
  }
  drop() {
    if (this.gone) return;
    (this.gone = true), (this.on = false);
    if (this.lacquer.map?.isCanvasTexture) this.lacquer.map.dispose();
    for (const o of this.own) o.dispose();
    this.env.dispose();
  }
}
