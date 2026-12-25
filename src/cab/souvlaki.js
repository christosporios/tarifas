// The souvlaki that the driver has bought at a grill (street/souvlaki.js): a pita in white paper, which stands on the tunnel ahead of the coffee and gets shorter. The driver eats it by himself, two bites at a time
// and only when there is nothing else to do; it is the right hand's work, like the freddo. What it does to the passengers is in game/souvlaki.js. Fetched by own.js for those who have one.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { whole } from '../files.js';
import { bought, BITES } from '../game/bought.js';
import { compiled, lerp, mesh, sm, stuff, V } from './kit.js';
import { frame, Loose } from './loose.js';

const FIRST = [5, 9], AGAIN = [38, 65], TWO = 2; // seconds until the first time and from one to the next, and how many bites in one go
const STAND = [0.5, 0.557, 0.004]; // on the tunnel, ahead of the coffee
const HELD = 0.058; // how high up the paper the hand holds it
const LONG = 0.172, LOW = 0.021, WIDE = 0.0365; // of a whole one: the bread, and its radius at the foot and at the top
const N = 30, PAPER = 11, BREAD = 9; // corners round it, and rows of the paper and of the bread
const FACE = -1.25; // the side that is towards the driver while it is in the hand, round its axis from +x
const TAU = Math.PI * 2, between = ([a, b]) => a + Math.random() * (b - a);
// What tools/souvlaki.py prints: where each sound begins in the file, and how long it is
const FILE = new URL('./souvlaki.mp3', import.meta.url);
export const SOUNDS = { bite: [[0, 0.7], [0.85, 0.6], [1.6, 0.55]], paper: [[2.3, 1], [3.45, 1]] };
const LOUD = 0.6; // under a passenger who speaks

const noise = (a, b) => { const s = Math.sin(a * 91.7 + b * 47.3) * 43758.5; return s - Math.floor(s); };
const radius = (y) => LOW + (WIDE - LOW) * Math.min(1, Math.max(0, y) / LONG) ** 0.8;

/** Paper, bread and all that is in it, in one picture: the left half is paper, the right one bread, and along its foot are plain colours. */
const PLAIN = ['#7c431f', '#a5673a', '#e9c65a', '#f0d684', '#c5301f', '#e2553b', '#8d3f7c', '#eadbe6', '#f5f3ea', '#3f6d27'];
function picture() {
  const c = document.createElement('canvas');
  c.width = 512, c.height = 256;
  const g = c.getContext('2d'), blot = (x, y, r, colour, a) => { const b = g.createRadialGradient(x, y, 0, x, y, r); b.addColorStop(0, colour), b.addColorStop(1, 'rgba(0,0,0,0)'), (g.globalAlpha = a), (g.fillStyle = b), g.fillRect(x - r, y - r, 2 * r, 2 * r), (g.globalAlpha = 1); };
  g.fillStyle = '#f1efe8', g.fillRect(0, 0, 256, 256), g.fillStyle = '#d9ae6c', g.fillRect(256, 0, 256, 256);
  g.save(), g.beginPath(), g.rect(0, 0, 256, 224), g.clip();
  g.strokeStyle = 'rgba(40,86,150,.5)', g.lineWidth = 3;
  for (let x = -224; x < 512; x += 32) for (const s of [0, 224]) g.beginPath(), g.moveTo(x + s, 0), g.lineTo(x + 224 - s, 224), g.stroke(); // the blue checks of every such paper
  for (let i = 0; i < 9; i++) blot(noise(i, 1) * 256, noise(i, 2) * 200, 14 + 30 * noise(i, 3), 'rgba(196,160,92,1)', 0.5); // fat comes through
  g.restore(), g.save(), g.beginPath(), g.rect(256, 0, 256, 224), g.clip();
  for (let i = 0; i < 60; i++) blot(256 + noise(i, 4) * 256, noise(i, 5) * 224, 5 + 15 * noise(i, 6) ** 2, i % 3 ? 'rgba(122,66,22,1)' : 'rgba(247,222,170,1)', 0.55);
  g.restore();
  PLAIN.forEach((p, i) => ((g.fillStyle = p), g.fillRect(i * 51, 226, 51, 30)));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace, t.anisotropy = 8;
  return t;
}
/** Rows of corners all the way round, one above the other. */
function rows(n) {
  const g = new THREE.BufferGeometry(), I = [];
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < N; j++) { const p = i * (N + 1) + j; I.push(p, p + N + 1, p + 1, p + 1, p + N + 1, p + N + 2); }
  for (const [k, w] of [['position', 3], ['normal', 3], ['uv', 2]]) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(n * (N + 1) * w), w));
  return g.setIndex(I);
}
/** What one sees from above: meat, chips, tomato, onion and a lot of tzatziki. It lies at the origin and is as wide as the bread at its widest. */
function filling() {
  const parts = [], add = (g, colour, x, y, z, a = 0, b = 0, c = 0) => {
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (colour * 51 + 25) / 512, 15 / 256);
    parts.push(g.rotateX(a).rotateZ(b).rotateY(c).translate(x, y, z).toNonIndexed());
  };
  add(new THREE.SphereGeometry(0.031, 20, 6, 0, TAU, 0, Math.PI / 2).scale(1, 0.24, 1), 8, 0, -0.004, 0);
  // shavings: thin, and bent like a leaf
  for (let i = 0; i < 17; i++) { const a = i * 2.4, r = 0.026 * Math.sqrt((i + 0.6) / 17), g = new THREE.BoxGeometry(0.021, 0.0022, 0.0125, 4, 1, 1), P = g.attributes.position; for (let k = 0; k < P.count; k++) P.setY(k, P.getY(k) + 24 * P.getX(k) ** 2); g.computeVertexNormals(), add(g, i % 2, Math.cos(a) * r, 0.0035 + 0.005 * noise(i, 8), Math.sin(a) * r, 0.9 * noise(i, 9) - 0.4, 0.9 * noise(i, 10) - 0.45, a + 1.5 * noise(i, 14)); }
  for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.5 * noise(i, 15); add(new THREE.BoxGeometry(0.0056, 0.03 + 0.01 * noise(i, 16), 0.0056), 2 + (i % 2), Math.cos(a) * (0.014 + 0.01 * noise(i, 17)), 0.001 + 0.006 * noise(i, 11), Math.sin(a) * (0.014 + 0.01 * noise(i, 17)), 0.7 * noise(i, 12) - 0.35, 0.7 * noise(i, 13) - 0.35, a); }
  for (const [x, z, c] of [[0.014, 0.012, 4], [-0.016, 0.006, 5]]) add(new THREE.CylinderGeometry(0.013, 0.013, 0.004, 12, 1, false, 0, Math.PI), c, x, 0.008, z, 1.1, 0.3, x * 90);
  for (const [x, z, c] of [[0.004, -0.018, 0.4], [-0.012, -0.012, 2.2], [0.015, -0.004, 4]]) add(new THREE.TorusGeometry(0.009, 0.0013, 5, 14, 3.6), 6 + (x > 0.01 ? 1 : 0), x, 0.009, z, 1.2, 0.3, c);
  for (let i = 0; i < 5; i++) add(new THREE.BoxGeometry(0.004, 0.001, 0.003), 9, 0.018 * Math.cos(i * 2.1), 0.0105, 0.018 * Math.sin(i * 2.1), 0.3, 0.2, i);
  return mergeGeometries(parts);
}

/** All of it, standing on its foot at the origin. `shape(level)`: 1 is a whole one, 0 the paper alone. */
export function wrapped() {
  const all = new THREE.Group(), skin = stuff({ map: picture(), roughness: 0.75 }), paper = mesh(rows(PAPER), skin, all), bread = mesh(rows(BREAD), skin, all), top = mesh(filling(), skin, all);
  const lay = (g, n, at) => {
    const { position: P, uv: U } = g.attributes;
    for (let i = 0; i < n; i++) for (let j = 0; j <= N; j++) { const a = ((j % N) / N) * TAU, [r, y, v] = at(i, a, j % N), k = i * (N + 1) + j; P.setXYZ(k, Math.cos(a) * r, y, Math.sin(a) * r), U.setXY(k, ...v(j / N, y)); }
    P.needsUpdate = U.needsUpdate = true;
    g.computeVertexNormals(), g.computeBoundingSphere();
    const Q = g.attributes.normal; // no seam where it closes
    for (let i = 0; i < n; i++) { const p = i * (N + 1), q = p + N, w = V(Q.getX(p) + Q.getX(q), Q.getY(p) + Q.getY(q), Q.getZ(p) + Q.getZ(q)).normalize(); Q.setXYZ(p, w.x, w.y, w.z), Q.setXYZ(q, w.x, w.y, w.z); }
  };
  all.userData.shape = (level) => {
    const rim = lerp(0.04, 0.118, level), end = all.userData.top = lerp(0.026, LONG, level), bitten = Math.min(1, (1 - level) * 6), loose = 1 - level;
    // up the outside, over the edge and a little way down inside
    lay(paper.geometry, PAPER, (i, a, j) => {
      const t = Math.min(1, i / (PAPER - 4)), inside = Math.max(0, i - (PAPER - 4)), y = i ? t * (rim + 0.007 * noise(j, 21) * t) - inside * 0.007 : 0;
      return [(i ? radius(y) + 0.0016 + (0.0018 + 0.006 * loose) * (noise(j, i) - 0.45) * Math.min(1, t * 3) + 0.004 * sm(0.75, 1, t) : 0.002) - inside * 0.0016, y, (u, y) => [0.5 * u, 0.13 + 0.86 * Math.min(1, Math.max(0, y) / 0.13)]];
    });
    lay(bread.geometry, BREAD, (i, a) => {
      const out = Math.min(1, i / (BREAD - 4)), inside = Math.max(0, i - (BREAD - 4)), scoop = bitten * (0.5 + 0.5 * Math.cos(a - FACE)) * (0.018 + 0.004 * Math.abs(Math.sin(a * 5))), y = lerp(Math.max(0.004, rim - 0.03), Math.max(end, 0.012), out) - scoop * out - inside * inside * 0.0022;
      return [Math.max(0.001, radius(y) - 0.0012 - inside * 0.0024 + 0.0016 * Math.sin(a * 2 + 1)), y, (u, y) => [0.5 + 0.5 * u, 0.13 + 0.86 * Math.min(1, Math.max(0, y) / LONG)]];
    });
    const k = radius(end) / WIDE;
    top.scale.setScalar(k), top.position.set(0, end - 0.0065 - 0.009 * bitten, 0), top.quaternion.setFromUnitVectors(V(0, 1, 0), V(Math.cos(FACE) * 0.27 * bitten, 1, Math.sin(FACE) * 0.27 * bitten).normalize());
    top.visible = bread.visible = level > 0.01;
  };
  all.userData.shape(1);
  return all;
}

export class Pita extends Loose {
  /** right: the fingers of the right hand, which it shares with the cross and the coffee. */
  constructor(game, view, right) {
    super(game, 1, null, right);
    Object.assign(this, { view, pita: null, level: bought.bites / BITES, wait: between(FIRST), left: bought.bites, bitten: 0 });
    const up = V(0, 0.76, 0.65), on = V(0, 0.65, -0.76); // how the freddo lies in the palm; this one is thinner
    this.has = frame(V(0.013, 0, 0).addScaledVector(on, 0.002).addScaledVector(up, -HELD), up, on);
  }
  async make() {
    const { cabin } = this.g, pita = wrapped();
    pita.userData.shape(this.level);
    pita.visible = false;
    pita.traverse((o) => (o.userData.loose = true));
    cabin.scene.add(pita), cabin.hideRear.push(pita);
    await compiled(this.view, cabin, [pita]);
    this.pita = pita;
  }
  calm() {
    const { car, fares, hud, cabin, street } = this.g;
    return this.fingers.twin.ready && !cabin.rightBusy && !street?.police?.holds && !street?.shows && this.steady(1.2) && this.free()
      && Math.abs(car.steer) < 0.12 && Math.abs(car.lateral) < 1.3 && Math.abs(car.accel) < 3 && !hud.wr && !fares.talk.busy && !fares.asking && !fares.turning;
  }
  plan() {
    const S = (this.steps = []), add = (secs, to, bend, does) => S.push({ secs, to, bend, does });
    S.push({ secs: 0, to: 'rim', bend: 'grip' }, { secs: 1.05, to: 'beside', bend: 'open', leave: true });
    add(0.3, 'stand', 'open');
    add(0.25, 'stand', 'cup');
    add(0.4, 'over', 'cup', () => ((this.taken = true), this.sound('paper')));
    add(0.8, 'near', 'cup');
    for (let i = 0; i < Math.min(TWO, bought.bites); i++) {
      add(0.6, 'lips', 'cup');
      add(0.4, 'lips', 'cup', () => this.bite());
      add(0.55, 'near', 'cup');
      add(i ? 0.5 : 2.1, 'near', 'cup'); // chewing
    }
    add(0.8, 'over', 'cup', () => this.sound('paper'));
    add(0.35, 'stand', 'cup');
    add(0.25, 'stand', 'open', () => (this.taken = false));
    add(0.3, 'beside', 'open');
    S.push({ secs: 1.05, to: 'rim', bend: 'grip', back: true });
  }
  /** As with the cup, all of it is a little further from the face than in life, or one would not see it. */
  places() {
    const { at, way } = this.face(), s = V(...STAND), up = V(0, 1, 0), side = V(0.4, 0, 0.9), P = {}, { top } = this.pita.userData;
    P.stand = this.aim(this.has, s, up, side);
    P.beside = this.aim(this.has, s.clone().add(V(-0.045, 0.03, -0.06)), up, side);
    P.over = this.aim(this.has, s.clone().add(V(-0.03, 0.15, -0.01)), up, side);
    P.near = this.aim(this.has, at(0.1, -0.26, -0.36), V(-0.06, 1, -0.05), way(-0.3, 0, -0.9));
    const tilt = frame(V(), way(-0.1, 0.8, 0.6), way(-0.55, 0.15, -0.8)); // a place whose y runs up the pita
    P.lips = this.aim(this.has, at(0.004, -0.078, -0.165).sub(V(0, top, 0).applyMatrix4(tilt)), way(-0.1, 0.8, 0.6), way(-0.55, 0.15, -0.8));
    P.rim = this.rim();
    return P;
  }
  bite() {
    if (!bought.bites) return; // a passenger was quicker
    bought.bite();
    this.sound('bite');
  }
  /** Fetched when the hand sets off, which leaves it two seconds. If that fails, the next time asks again. */
  fetch() {
    const { ctx } = this.g.sound;
    if (ctx) this.file ??= whole(FILE).then((b) => b.arrayBuffer()).then((b) => ctx.decodeAudioData(b)).then((b) => (this.clip = b)).catch(() => void (this.file = null));
  }
  sound(of) {
    const { sound } = this.g, A = sound.ctx, S = SOUNDS[of];
    if (!this.clip || sound.listening) return;
    const s = Object.assign(A.createBufferSource(), { buffer: this.clip }), last = (this.heard ??= {});
    last[of] = ((last[of] ?? -1) + 1 + Math.floor(Math.random() * (S.length - 1))) % S.length;
    s.connect(new GainNode(A, { gain: LOUD })).connect(sound.out);
    s.start(0, ...S[last[of]]);
  }
  /** After the cabin has set itself up for this picture. */
  update(dt, playing) {
    const { pita } = this, { bites, smells } = bought;
    if (!pita) return;
    pita.visible = this.on || bites > 0 || smells > 0; // the paper lies about for as long as it smells
    if (bites > this.left) (this.level = 1), pita.userData.shape(1), (this.wait = between(FIRST)); // a new one
    this.left = bites;
    const to = bites / BITES;
    if (this.level !== to) pita.userData.shape((this.level = to));
    if (!playing) return;
    if (!this.on) {
      pita.position.set(...STAND), pita.quaternion.identity();
      if (bites && (this.wait -= dt) < 0) this.fingers.make(), this.calm() && this.start();
      return;
    }
    this.go(dt);
    if (this.taken) this.seen(this.palm.clone().multiply(this.has)).decompose(pita.position, pita.quaternion, pita.scale);
    else pita.position.set(...STAND), pita.quaternion.identity();
    if (this.t >= this.end) this.back(), (this.taken = false), (this.wait = between(AGAIN));
  }
  start() {
    this.fetch();
    this.begin();
  }
}
