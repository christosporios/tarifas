// The bougatsa that the driver has bought at a shop (street/bougatsa.js): it lies in its paper on the dashboard, before the icon, cut into eight. The driver eats it by himself, one piece at a time and only when
// there is nothing else to do, and with every piece there is more icing sugar on the dashboard. That stays for a few rides. What it does to the passengers is in game/bougatsa.js. Fetched by own.js for those who have one.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { bought, RIDES, SLICES } from '../game/bought.js';
import { onDash, relaid, rise } from './front.js';
import { between, Eater } from './eater.js';
import { joints, PIVOT } from './fingers.js';
import { compiled, lerp, mesh, pane, skin, sm, stuff, V } from './kit.js';
import { frame } from './loose.js';

const FIRST = [5, 9], AGAIN = [24, 44]; // seconds until the first piece, and from one to the next
const LIES = { x: 0.634, z: 0.146, turn: -0.1 }; // the middle of the paper: ahead, to the right of the middle of the cab
const W = 0.036, D = 0.034, H = 0.021, GAP = 0.0035; // metres of a piece: across, ahead and up, and what the knife has left between two
const PAPER = [0.112, 0.196], UP = 0.0038; // ahead and across; above the dashboard, for there may be a doily under it
const CRUMBS = 0xa8713a; // what falls from the ones without sugar
const noise = (a, b) => { const s = Math.sin(a * 91.7 + b * 47.3) * 43758.5; return s - Math.floor(s); };
/** The dashboard at a place, however far ahead. */
function under(x, z) {
  let t = 0.4;
  for (let q = 0; q < 8; q++) t = Math.min(0.8, Math.max(0.05, t + (onDash(t, z)[0] - x) * 1.2));
  return onDash(t, z)[1];
}

/** Everything of it in one picture: the paper on the left, the baked top on the right, and below them what one sees where it is cut. */
const SIDE = 0.25; // of the height of the picture
/** What one sees where it is cut: the colour of it, and what is in that: [how many, how large, colours, how strong]. */
const FILLS = {
  cream: ['#f8e6a8', [90, 22, ['rgba(255,246,210,1)', 'rgba(236,200,120,1)'], 0.45]],
  cheese: ['#f3eddb', [420, 7, ['rgba(255,254,248,1)', 'rgba(196,182,146,1)', 'rgba(255,252,240,1)'], 0.8]],
  mince: ['#8c6852', [620, 6, ['rgba(88,58,42,1)', 'rgba(186,146,118,1)', 'rgba(112,78,58,1)', 'rgba(228,200,166,1)'], 0.85]],
};
function paint(c, inside) {
  const g = c.getContext('2d'), sweet = inside === 'cream', blot = (x, y, r, colour, a) => { const b = g.createRadialGradient(x, y, 0, x, y, r); b.addColorStop(0, colour), b.addColorStop(1, colour.replace(',1)', ',0)')), (g.globalAlpha = a), (g.fillStyle = b), g.fillRect(x - r, y - r, 2 * r, 2 * r), (g.globalAlpha = 1); };
  const part = (x, colour, paint) => (g.save(), g.beginPath(), g.rect(x, 0, 512, 384), g.clip(), (g.fillStyle = colour), g.fillRect(x, 0, 512, 384), paint(), g.restore());
  const dust = (x, n, a) => { for (let i = 0; i < n; i++) (g.fillStyle = `rgba(255,253,248,${a * noise(i, 31)})`), g.beginPath(), g.arc(x + noise(i, 32) * 512, noise(i, 33) * 384, 1 + 3.4 * noise(i, 34) ** 2, 0, 7), g.fill(); };
  part(0, '#f3f1ea', () => {
    for (let i = 0; i < 26; i++) blot(80 + noise(i, 1) * 352, 60 + noise(i, 2) * 264, 16 + 40 * noise(i, 3), 'rgba(206,176,112,1)', 0.35); // butter comes through
    for (let i = 0; i < 90; i++) (g.fillStyle = ['#b9792f', '#d9a552', '#8f5420'][i % 3]), g.fillRect(90 + noise(i, 4) * 332, 70 + noise(i, 5) * 244, 2 + 7 * noise(i, 6), 2 + 3 * noise(i, 7)); // crumbs
    if (sweet) dust(0, 500, 0.9);
  });
  part(512, '#d6993f', () => {
    for (let i = 0; i < 150; i++) blot(512 + noise(i, 8) * 512, noise(i, 9) * 384, 10 + 34 * noise(i, 10), i % 3 ? 'rgba(126,66,20,1)' : 'rgba(248,212,132,1)', 0.62); // blisters
    g.lineWidth = 1.5;
    for (let i = 0; i < 70; i++) { const x = 512 + noise(i, 11) * 512, y = noise(i, 12) * 384, a = noise(i, 13) * 6; (g.strokeStyle = i % 2 ? 'rgba(98,50,14,.6)' : 'rgba(255,232,176,.7)'), g.beginPath(), g.moveTo(x, y), g.quadraticCurveTo(x + 26 * Math.cos(a), y + 26 * Math.sin(a), x + 46 * Math.cos(a + 0.7), y + 46 * Math.sin(a + 0.7)), g.stroke(); } // where the leaves of it have cracked
    if (!sweet) return; // baked, and that is all
    for (let i = 0; i < 170; i++) blot(512 + noise(i, 14) * 512, noise(i, 15) * 384, 24 + 46 * noise(i, 16), 'rgba(255,252,246,1)', 0.8); // sugar, a lot of it
    dust(512, 5200, 1);
    for (let i = 0; i < 1100; i++) (g.fillStyle = `rgba(122,62,24,${0.25 + 0.6 * noise(i, 17)})`), g.fillRect(512 + noise(i, 18) * 512, noise(i, 19) * 384, 1.5 + 1.8 * noise(i, 20), 1.5 + 1.8 * noise(i, 21)); // and cinnamon
  });
  // from the foot up: thin leaves of pastry, a lot of what is in it, and leaves again
  const [ground, [n, size, colours, strong]] = FILLS[inside];
  g.fillStyle = ground, g.fillRect(0, 384, 1024, 128);
  for (let i = 0; i < n; i++) blot(noise(i, 22) * 1024, 410 + noise(i, 23) * 70, size * (0.36 + noise(i, 24)), colours[i % colours.length], strong);
  for (const [y, n, step] of [[384, 13, 2.6], [490, 8, 2.8]]) for (let k = 0; k < n; k++) for (let x = 0; x < 1024; x += 16) (g.fillStyle = ['#c98a38', '#8f5420', '#e6b766', '#b06f2a'][(k + (noise(x, k) > 0.6 ? 1 : 0)) % 4]), g.fillRect(x, y + k * step + 1.6 * noise(x, k + 40), 17, step + 0.4);
}
function picture() {
  const c = document.createElement('canvas');
  c.width = 1024, c.height = 512;
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace, t.anisotropy = 8;
  return t;
}
/** Two rows of four, the last of them the first that is eaten: the row that is nearer to the driver goes first. [ahead, across] from the middle of the paper. */
export const CUT = Array.from({ length: SLICES }, (_, i) => { const k = SLICES - 1 - i; return [(k < SLICES / 2 ? -1 : 1) * (D + GAP) / 2, ((k % (SLICES / 2)) - (SLICES / 2 - 1) / 2) * (W + GAP)]; });
/** One piece, its middle at the origin and its foot at 0. No two are quite alike. */
function piece(i) {
  const g = new THREE.BoxGeometry(D, H, W, 4, 1, 4), { position: P, uv: U } = g.attributes, [u, v] = CUT[i], all = [2 * D + GAP, 4 * W + 3 * GAP];
  for (let k = 0; k < P.count; k++) {
    const x = P.getX(k), y = P.getY(k), z = P.getZ(k), top = y > 0, up = k >= 20 && k < 45, a = Math.round((x / D) * 4) + i * 7, b = Math.round((z / W) * 4) + i * 3; // the top: after two ends of 10 corners each
    const edge = Math.max(Math.abs(x) * 2 / D, Math.abs(z) * 2 / W);
    if (up) U.setXY(k, 0.5 + 0.5 * (0.5 + (v + z) / all[1]), SIDE + (1 - SIDE) * (0.5 + (u + x) / all[0]));
    else U.setXY(k, (U.getX(k) * 0.12 + i * 0.121 + Math.floor(k / 25) * 0.03) % 0.88, SIDE * (top ? 0.985 : 0.015));
    P.setXYZ(k, x + 0.0016 * (noise(a, b + top * 5) - 0.5), top ? H + 0.0042 * (noise(a, b) - 0.35) - 0.0022 * edge ** 6 : 0, z + 0.0016 * (noise(b, a + top * 9) - 0.5));
  }
  g.computeVertexNormals();
  return g;
}
/** The paper, opened: flat towards the driver, and standing up a little where it was folded. It lies at the origin, on something flat. */
function paper() {
  const n = 14, m = 20, [deep, wide] = PAPER, g = skin(Array.from({ length: n + 1 }, (_, r) => Array.from({ length: m + 1 }, (_, c) => {
    const a = 1 - (2 * r) / n, b = 1 - (2 * c) / m, far = sm(0.55, 1, a), side = sm(0.72, 1, Math.abs(b)), fold = Math.abs(((b + 1) * 2) % 1 - 0.5) * 0.0022;
    return [(a * deep) / 2 - far * 0.006, fold + far * (0.017 + 0.007 * Math.sin(b * 7)) + side * (0.007 + 0.004 * noise(r, b > 0 ? 1 : 2)) + 0.0012 * noise(r, c), (b * wide) / 2 + 0.004 * (noise(r, 5) - 0.5)];
  }))), U = g.attributes.uv;
  for (let i = 0; i < U.count; i++) U.setXY(i, (1 - U.getX(i)) * 0.5, SIDE + (1 - SIDE) * (0.985 - 0.97 * U.getY(i)));
  return g;
}
/** The whole of it, lying at the origin. `fill(inside)`: with what, one of INSIDE. `show(n)`: how many pieces are in the paper. */
export function opened() {
  const all = new THREE.Group(), looks = stuff({ map: picture(), roughness: 0.82 }), pieces = CUT.map(([u, v], i) => piece(i).rotateY(0.09 * (noise(i, 50) - 0.5)).translate(u, 0.0024, v)), each = pieces[0].index.count;
  mesh(paper(), looks, all);
  const pie = mesh(mergeGeometries(pieces), looks, all), bit = mesh(piece(0), looks, all);
  let filled;
  Object.assign(all.userData, { bit, fill(inside) { if (inside !== filled) paint(looks.map.image, (filled = inside)), (looks.map.needsUpdate = true); }, show(n) { pie.geometry.setDrawRange(0, n * each), (pie.visible = n > 0); } });
  bit.visible = false;
  return all;
}

/** Sugar as it falls when somebody does not hold his breath: most of it around the paper, some as far as the edge. White everywhere, and only where a grain is can it be seen. */
function powder() {
  const n = 256, data = new Uint8Array(n * n * 4), grain = (x, y, r, a) => {
    for (let j = Math.max(0, Math.floor(y - r)); j <= Math.min(n - 1, y + r); j++) for (let i = Math.max(0, Math.floor(x - r)); i <= Math.min(n - 1, x + r); i++) {
      const at = (j * n + i) * 4 + 3, k = 1 - Math.hypot(i - x, j - y) / (r + 0.4);
      if (k > 0) data[at] = Math.min(255, data[at] + 255 * a * Math.min(1, k * 1.6));
    }
  };
  for (let i = 0; i < data.length; i += 4) (data[i] = 250), (data[i + 1] = 247), (data[i + 2] = 240);
  for (let i = 0; i < 2600; i++) {
    const out = Math.sqrt(-2 * Math.log(1 - 0.985 * noise(i, 61))), a = noise(i, 62) * Math.PI * 2, r = i % 40 ? 0.5 + 1.1 * noise(i, 63) : 5 + 9 * noise(i, 63); // now and then a cloud of it
    grain(n * (0.5 + 0.155 * out * Math.cos(a)), n * (0.55 + 0.165 * out * Math.sin(a)), r, i % 40 ? 0.45 + 0.55 * noise(i, 64) : 0.16);
  }
  const t = new THREE.DataTexture(data, n, n);
  return Object.assign(t, { colorSpace: THREE.SRGBColorSpace, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, anisotropy: 8, needsUpdate: true, onUpdate: () => ((t.onUpdate = null), (t.image.data = null)) });
}
/** It lies on the dashboard and over its edge, from the taximeter to the other side of the icon. */
function spilt() {
  const g = skin(Array.from({ length: 13 }, (_, r) => Array.from({ length: 17 }, (_, c) => { const z = LIES.z + lerp(0.19, -0.19, c / 16), [x, y] = onDash(lerp(0.24, 0.64, r / 12), z); return [x - 0.0012, y + 0.0034, z]; })));
  const m = mesh(g, Object.assign(pane({ map: powder(), depthWrite: false, roughness: 1, specularIntensity: 0 }), { alphaTest: 0 }), new THREE.Group(), false);
  m.renderOrder = 3; // after a doily
  return m;
}

export class Pie extends Eater {
  constructor(game, view, right) {
    super(game, view, right);
    Object.assign(this, { pie: null, sugar: null, wait: between(FIRST), left: bought.slices });
    const tips = joints('cross', 0).at[3].clone().add(joints('cross', 1).at[3]).multiplyScalar(0.5);
    this.has = frame(tips, tips.clone().sub(PIVOT), V(1, 0, 0)); // the tips, the way there from the wrist, and the palm, as in cross.js
  }
  async make() {
    const { cabin } = this.g, pie = opened(), sugar = spilt(), all = new THREE.Group();
    pie.position.set(LIES.x, under(LIES.x, LIES.z) + UP, LIES.z), pie.rotation.y = LIES.turn;
    all.add(pie, sugar, pie.userData.bit);
    all.traverse((o) => (o.userData.loose = true));
    pie.visible = sugar.visible = false;
    cabin.scene.add(all), cabin.hideRear.push(all); // the mirror does without, and shows it again after that
    pie.userData.fill(bought.inside);
    await compiled(this.view, cabin, [all]);
    Object.assign(this, { pie, sugar });
  }
  plan() {
    const S = (this.steps = []), add = (secs, to, bend, does) => S.push({ secs, to, bend, does });
    this.goal = V(...[CUT[bought.slices - 1]].flatMap(([u, v]) => [u, H * 0.9, v])); // the next one, in the paper
    S.push({ secs: 0, to: 'rim', bend: 'grip' }, { secs: 1, to: 'above', bend: 'open', leave: true });
    add(0.4, 'piece', 'open');
    add(0.22, 'piece', 'cross');
    add(0.4, 'above', 'cross', () => ((this.taken = true), this.sound('paper')));
    add(0.75, 'near', 'cross');
    add(0.5, 'lips', 'cross');
    add(0.35, 'lips', 'cross', () => this.bite());
    add(0.5, 'near', 'cross');
    add(0.9, 'near', 'cross'); // the rest of it is on the fingers
    S.push({ secs: 1.05, to: 'rim', bend: 'grip', back: true });
  }
  /** As with the souvlaki, all of it is a little further from the face than in life. */
  places() {
    const { at, way } = this.face(), P = {}, on = this.goal.clone().applyMatrix4(this.pie.matrixWorld), down = V(0.7, -0.6, -0.15), palm = V(-0.6, -0.5, 0.2);
    P.piece = this.aim(this.has, on, down, palm);
    P.above = this.aim(this.has, on.clone().add(V(-0.05, 0.055, -0.02)), down, palm);
    P.near = this.aim(this.has, at(0.05, -0.17, -0.38), way(-0.5, 0.55, -0.1), way(-0.5, 0.1, 0.85));
    P.lips = this.aim(this.has, at(-0.01, -0.095, -0.19), way(-0.55, 0.6, 0.15), way(-0.45, 0.1, 0.9));
    P.rim = this.rim();
    return P;
  }
  bite() {
    this.taken = false;
    bought.slice();
    this.sound('bite');
  }
  /** After the cabin has set itself up for this picture. */
  update(dt, playing) {
    const { pie, sugar } = this, { slices, sugary } = bought, pad = this.g?.cabin.pad;
    if (!pie) return;
    if (pad && this.lies !== pad) (this.lies = pad), relaid(sugar, pad), (pie.position.y = under(LIES.x, LIES.z) + UP + rise(LIES.x, LIES.z, pad)); // another car
    pie.visible = this.on || sugary > 0; // the paper lies about for as long as the sugar
    sugar.visible = pie.visible;
    if (slices > this.left) this.wait = between(FIRST); // a new one
    this.left = slices;
    pie.userData.fill(bought.inside);
    pie.userData.show(Math.max(0, slices - (this.taken ? 1 : 0)));
    const sweet = bought.inside === 'cream';
    sugar.material.color.set(sweet ? 0xffffff : CRUMBS);
    sugar.material.opacity = (slices ? lerp(0.35, 1, 1 - slices / SLICES) : Math.min(1, sugary / RIDES)) * (sweet ? 1 : 0.55);
    pie.userData.bit.visible = !!this.taken;
    if (!playing) return;
    if (!this.on) {
      if (slices && (this.wait -= dt) < 0) this.fingers.make(), this.calm() && this.start();
      return;
    }
    this.go(dt);
    if (this.taken) this.hold();
    if (this.t >= this.end) this.back(), (this.taken = false), (this.wait = between(AGAIN));
  }
  /** The piece hangs from the tips of the fingers, and turns between them on its way up, so that the sugar stays on top. */
  hold() {
    const { bit } = this.pie.userData, { at, secs } = this.steps.find((s) => s.to === 'near');
    this.seen(this.palm.clone().multiply(this.has).multiply(_turn.makeRotationZ(LEVEL * sm(0, 1, (this.t - at) / secs))).multiply(IN)).decompose(bit.position, bit.quaternion, bit.scale);
  }
}
const IN = new THREE.Matrix4().makeRotationX(Math.PI).setPosition(0, 0.012, 0); // its top is where the fingers come from,
const LEVEL = -Math.PI * 0.72, _turn = new THREE.Matrix4(); // and how far it turns until it is level before the face
