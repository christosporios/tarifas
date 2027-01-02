// The taxi seen from the driver's seat. Car space: x forward, y up, z right; origin on the road under the car.
import * as THREE from 'three';
import { CITY } from '#here';
import { cabPaint } from '../actors/cab-paint.js';
import { LOOK } from '#look';
import { LIGHT, SMALL } from '../level.js';
import { coins } from '../world/letters.js';
import { spent } from '../world/photo.js';
import { thrifty } from '../world/rings.js';
import { U } from '../world/materials.js';
import { buildBack } from './back.js';
import { buckle, buildBody } from './body.js';
import { WIPE } from './glass.js';
import { driver } from '../game/driver.js';
import { BOTH } from '../game/flow.js';
import { drink } from './cup.js';
import { Dirt } from './dirt.js';
import { Drops } from './drops.js';
import { snow } from '../world/snow.js';
import * as clay from './clay/index.js';
import { apron, bend, DZ, ends, knob, lids, LOW, pad, printed, rails, rim, rise, scale, sheet, shield, standing, stitch, taximeter, thick, top, topAt, tuners } from './front.js';
import { buildHands, clothe, Fingers } from './fingers.js';
import { FOREARM, WRIST } from './hands.js';
import { BARE, canvas, compiled, curve, frame, GRAIN, grains, lerp, oval, pane, panel, PARTS, plain, puff, rbox, sheer, skin, sm, sown, stuff, sweep, textured, tube, V } from './kit.js';
import { COAT, furs, SHIRT } from './fur.js';
import { joins } from './joined.js';
import { again, packing } from './pack.js';
import { paintMaterial } from './paint.js';
import { SKODA, badge } from '../actors/makes.js';
import { Sleeve, Watch } from './sleeve.js';
import { Soap } from './soap.js';
import { turn } from '../side.js';

const FLESH = { buildHands, clothe, Fingers, Sleeve, Watch };
export const EYE = new THREE.Vector3(-0.24, 1.2, -0.37);
export const WING = 0.18; // where the outside mirrors look: so far outwards from straight behind (radians), the middle of what mirrorMaterial cuts out for them
export const RIM = 0.183; // the steering wheel: from its middle to that of its rim ...
/** ... and how thick that is, where the hands hold it a little more. a: round the wheel, from its right side. */
const swell = (a) => Math.exp(-(((Math.abs(Math.atan2(Math.sin(a), Math.abs(Math.cos(a)))) - 0.62) / 0.2) ** 2)) * (Math.sin(a) > 0 ? 1 : 0.3);
/** Its surface. b: round the rim, out: metres above the leather. */
export function onRim(a, b, out = 0) {
  const grip = swell(a), q = RIM + Math.cos(b) * (0.0158 + grip * 0.0022 * (0.4 + Math.max(0, -Math.cos(b))) + out);
  return [Math.cos(a) * q, Math.sin(a) * q, Math.sin(b) * (0.0152 + grip * 0.001 + out)];
}

/** A spoke of the wheel. a: which way it goes, w0 and w1: half of its width at either end. */
export const spoke = (a, w0, w1, r0 = 0.055, r1 = RIM - 0.008, n = 22) => skin(Array.from({ length: n }, (_, i) => {
  const t = i / (n - 1), r = lerp(r0, r1, t), w = lerp(w0, w1, sm(0, 1, t)) + 0.012 * sm(0.75, 1, t), dip = Math.sin(t * Math.PI) * 0.007;
  return [...oval(w, 0.0075, n, 0.6), oval(w, 0.0075, n, 0.6)[0]].map(([u, v]) => {
    const c = Math.cos(a), s = Math.sin(a);
    return [c * r - s * u, s * r + c * u, v - 0.004 - dip];
  });
}));
/** The seam of the airbag, where the middle of the wheel would open. */
export const crease = (a, b, seg = 120) => tube(oval(a, b, 60, 0.6).map(([x, y]) => [x, y - 0.004, 0.0165 - x * x * 1.1]), 0.0008, seg, true, 6);
/** Fore-and-aft slots in black plastic, one per tile. */
const slats = () => {
  const { g, t } = canvas(64, 128);
  g.fillStyle = '#26272a';
  g.fillRect(0, 0, 64, 128);
  g.fillStyle = '#34363a';
  g.fillRect(15, 6, 4, 116);
  g.fillStyle = '#030303';
  g.beginPath();
  g.roundRect(18, 6, 40, 116, 14);
  g.fill();
  t.wrapS = THREE.RepeatWrapping;
  return t;
};

const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg', '-': 'g', ' ': '' };
/** Slanted LED digits, unlit segments just visible. */
function digits(g, text, right, y, h, color) {
  const w = h * 0.54, t = h * 0.115, step = w * 1.36;
  let x = right;
  for (const ch of [...text].reverse()) {
    if (ch === '.') {
      g.fillStyle = color;
      g.beginPath();
      g.arc(x - w * 0.18 - step * 0.1, y + h - t * 0.2, t * 0.72, 0, 7);
      g.fill();
      x -= step * 0.2;
      continue;
    }
    x -= step;
    g.save();
    g.translate(x + h * 0.1, y);
    g.transform(1, 0, -0.1, 1, 0, 0);
    const bar = (a, b, len, vert) => {
      g.beginPath();
      const q = t / 2;
      if (vert) g.moveTo(a, b), g.lineTo(a + q, b + q), g.lineTo(a + q, b + len - q), g.lineTo(a, b + len), g.lineTo(a - q, b + len - q), g.lineTo(a - q, b + q);
      else g.moveTo(a, b), g.lineTo(a + q, b - q), g.lineTo(a + len - q, b - q), g.lineTo(a + len, b), g.lineTo(a + len - q, b + q), g.lineTo(a + q, b + q);
      g.fill();
    };
    const e = t * 0.12;
    for (const s of 'abcdefg') {
      g.fillStyle = SEG[ch]?.includes(s) ? color : 'rgba(255,60,30,.05)';
      if (s === 'a') bar(e, 0, w - 2 * e, false);
      if (s === 'g') bar(e, h / 2, w - 2 * e, false);
      if (s === 'd') bar(e, h, w - 2 * e, false);
      if (s === 'f') bar(0, e, h / 2 - 2 * e, true);
      if (s === 'b') bar(w, e, h / 2 - 2 * e, true);
      if (s === 'e') bar(0, h / 2 + e, h / 2 - 2 * e, true);
      if (s === 'c') bar(w, h / 2 + e, h / 2 - 2 * e, true);
    }
    g.restore();
  }
}

/** The instruments of a cab. x, y: where a dial is on the panel, and r: how large, all in metres; from: where its needle starts, clockwise from the right, and span: how far it goes. info: where the small screen is, and how large next to that of the first cab. lamps: the two that are painted, flash: the indicators, half of the distance between them and how high. */
const HAND = { from: Math.PI * 0.75, span: Math.PI * 1.5 };
/** The display of the radio: grey-green with dark letters, as in the plain cars. Off, it is only darker. */
export const LCD = { ground: '#8ea08a', ink: '#0e1712', dim: '#71836f', off: '#5a6858' };
export const FACE = {
  dials: [{ ...HAND, what: 'revs', x: -0.0875, y: 0, r: 0.056, max: 7, step: 1, minor: 0.25, label: 'στροφές x1000', red: 6 }, { ...HAND, what: 'speed', x: 0.0875, y: 0, r: 0.056, max: 200, step: 20, minor: 10, label: 'χλμ/ώ' }],
  info: [0, (-10 / 640) * 0.14, 1], lamps: [0, 0.0416], flash: [0.03, 0.0455],
  radio: LCD,
};
/** A dial for the speed where they count in miles. */
const miles = (d) => (d.what === 'speed' ? { ...d, max: d.max > 200 ? 160 : 120, step: 20, minor: 10, label: d.label && 'mph' } : d);
const SHEET = [0.316, 0.1934, -0.0155]; // the print around the radio: how wide, how high, and how far its middle is above that of the radio's front
const PLAIN = pad({ line: [[1.075, 0.9], [0.93, 0.907], [0.8, 0.914], [0.68, 0.916], [0.6, 0.913], [0.565, 0.904], [0.549, 0.887], [0.549, 0.869], [0.562, 0.861]], tray: 0.004 }); // the top of the dashboard: a little squarer than the one before it
/** What the colours of a cabin hang on, and what another car may have differently (boards.js). */
export const TONES = ['dash', 'lower', 'wood', 'cloth', 'seat', 'seatSide'];

/** What a seat is made of, the cushion and the back: how long and thick each is, and where its points are. at(t, u, v): t from the front edge, or from below, to the other end, u across from -1 to 1, v from the back (-1) to where one sits (1). */
export const cushions = (x, z, H, bench) => [
  { len: 0.52, thick: 0.15, bol: 0.028, place: (u, l, d) => [x + 0.27 - l, 0.475 + d + l * -0.09, z + u] },
  { len: 0.64, thick: 0.13, bol: 0.04, place: (u, l, d) => [x - 0.24 - l * 0.3 + d * 0.95, 0.5 + l * 0.95 + d * 0.3, z + u * (1 - 0.12 * (bench ? 0 : l / 0.64))] },
].map((s) => ({ ...s, at(t, u, v) {
  const e = Math.min(t, 1 - t), k = Math.min(1, Math.sqrt(1 - (1 - Math.min(1, e / 0.12)) ** 2) + 0.02), front = v > 0 ? 1 : 0;
  const roll = s.bol * sm(0.52, 0.8, Math.abs(u)) * sm(1.02, 0.86, Math.abs(u)) * front, flute = bench ? 0 : front * 0.0035 * Math.cos(t * Math.PI * 14) * sm(0.55, 0.48, Math.abs(u));
  return s.place(u * H * (0.95 + 0.05 * k), t * s.len, (v * s.thick * 0.5 + roll + flute) * k);
} }));
/** The two in front: how far ahead and to the right each is, and how wide. The first is the driver's neighbour's. */
export const FRONT = [[-0.13, 0.37, 0.5], [-0.13, DZ, 0.5]];

export class Cabin {
  constructor(view) {
    this.view = view;
  }
  /** Everything in it, in steps. Nothing else of it may be used before. hand: from flesh.js, or nothing for the hands of before (HANDS in level.js). lit(): its lights are there, and refreshEnv may be called. */
  *build(hand, lit) {
    const { view } = this;
    const { buildHands, Sleeve, Watch } = (this.hold = hand ? FLESH : clay);
    const S = (this.scene = new THREE.Scene());
    this.camera = new THREE.PerspectiveCamera(view.camera.fov, 1, 0.03, 12);
    this.camera.rotation.order = 'YXZ';
    view.cabin = S;
    view.cabinCamera = this.camera;
    this.eaters = []; // what the driver eats, once there is any (own.js)
    this.hideRear = []; // glass and mirrors: not drawn in the mirror's own picture

    PARTS.on = SMALL;
    yield* grains();
    const std = (o, tx) => textured(new THREE.MeshStandardMaterial(o), { joins: true, ...tx });
    const phys = (o, tx) => textured(new THREE.MeshPhysicalMaterial({ clearcoat: BARE, ...o }), { grain: 'felt', size: 0.03, amount: 0, joins: true, ...tx });
    const smooth = (o) => std(o, { grain: 'felt', amount: 0, smudge: 0 }); // no grain: a small part that costs no call of its own
    const M = (this.mat = {
      dash: std({ color: 0x4b4d50, roughness: 0.7 }, { size: 0.045, amount: 0.34, dust: 0.03 }),
      lower: std({ color: 0x686b6e, roughness: 0.7 }, { size: 0.045, amount: 0.3 }),
      plastic: std({ color: 0x34363a, roughness: 0.5 }, { grain: 'felt', size: 0.02, amount: 0.1 }),
      rubber: std({ color: 0x141414, roughness: 0.85 }, { grain: 'felt', size: 0.03, amount: 0.12 }),
      void: smooth({ color: 0x050505, roughness: 1 }),
      gloss: phys({ color: 0x08090a, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.05 }, { smudge: 0.18 }),
      satin: std({ color: 0x9a9da0, roughness: 0.34, metalness: 0.92 }, { grain: 'felt', size: 0.012, amount: 0.05, smudge: 0.1 }),
      chrome: phys({ color: 0xd4d7da, roughness: 0.12, metalness: 1 }, { smudge: 0.08 }),
      wood: phys({ color: 0x8b8e92, roughness: 0.38, clearcoat: 0.35, clearcoatRoughness: 0.08 }, { amount: 0.05, smudge: 0.1 }), // the strips across the dashboard and the doors: plastic painted silver in this one, and real wood in others (boards.js)
      leather: std({ color: 0x232222, roughness: 0.56 }, { size: 0.034, amount: 0.42, smudge: 0.4 }),
      pillar: std({ color: 0x9c988f, roughness: 0.95 }, { grain: 'felt', size: 0.03, amount: 0.3, joins: false }), // these two follow the light, see refreshEnv
      roof: std({ color: 0xaea89d, roughness: 1 }, { grain: 'felt', size: 0.03, amount: 0.34, joins: false }),
      carpet: std({ color: 0x201f1e, roughness: 1 }, { grain: 'felt', size: 0.06, amount: 0.9 }),
      cloth: std({ color: 0x505357, roughness: 0.96 }, { grain: 'weave', size: 0.075, amount: 0.5 }),
      seat: std({ color: 0x14171c, roughness: 0.96 }, { grain: 'weave', size: 0.075, amount: 0.5 }),
      seatSide: std({ color: 0x101216, roughness: 0.85 }, { size: 0.04, amount: 0.4 }),
      thread: plain({ color: 0x9b9488, roughness: 0.9 }),
      belt: std({ color: 0x1a1b1d, roughness: 0.7 }, { grain: 'weave', size: 0.028, amount: 0.4 }),
      sleeve: std({ color: SHIRT, roughness: 0.96 }, { grain: 'weave', size: 0.03, amount: 0.5 }),
      jeans: std({ color: 0x262e3b, roughness: 0.98 }, { grain: 'weave', size: 0.03, amount: 0.6 }),
      paint: paintMaterial(view, this.camera),
      cowl: std({ color: 0x1b1c1e, roughness: 0.72 }, { grain: 'felt', size: 0.03, amount: 0.2 }),
      grille: sheer({ map: slats(), roughness: 0.75 }),
      wiper: std({ color: 0x0c0c0d, roughness: 0.5 }, { grain: 'felt', size: 0.03, amount: 0.06 }),
      glassSeal: std({ color: 0x101011, roughness: 0.8 }, { grain: 'felt', size: 0.03, amount: 0.1 }),
    });
    this.tones = Object.fromEntries(TONES.map((k) => [k, { color: M[k].color.getHex(), roughness: M[k].roughness, clearcoat: M[k].clearcoat, grain: { ...GRAIN.get(M[k]) } }]));
    const add = (geo, mat, x = 0, y = 0, z = 0, parent = S) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      m.castShadow = m.receiveShadow = true;
      parent.add(m);
      return m;
    };
    /** Group whose local x points right and local z towards the driver, leaning back by tilt. */
    const facing = (x, y, z, tilt = 0, turn = 0, parent = S) => {
      const g = new THREE.Group();
      g.position.set(x, y, z);
      g.rotation.set(0, -Math.PI / 2 - turn, 0, 'YXZ');
      g.rotateX(-tilt);
      parent.add(g);
      return g;
    };

    yield;
    // ---------------------------------------------------------------- light
    this.sun = new THREE.DirectionalLight(0xffffff, 3);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.setScalar(SMALL ? 1024 : 2048);
    Object.assign(this.sun.shadow.camera, { left: -1.8, right: 1.8, top: 1.8, bottom: -1.8, near: 0.5, far: 12 });
    this.sun.shadow.bias = -0.0016;
    this.sun.shadow.normalBias = 0.014;
    this.sun.shadow.radius = 2.5;
    thrifty(this.sun.shadow);
    this.sun.target.position.set(0.1, 0.95, 0);
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x8a7f70, 0.2);
    this.lamp = { p: V(0.44, 0.98, DZ), c: new THREE.Color(0xffd9b8), d: 1.2, k: 0.05 }; // where the light of the dials comes from at night, its colour, how far it goes and how bright it is
    this.glow = null; // one that takes its place, see dress.js
    this.dashGlow = new THREE.PointLight(this.lamp.c, 0, this.lamp.d, 2);
    this.street = new THREE.PointLight(0xffdfc2, 0, 6, 1.6);
    this.street.position.set(0.6, 2.2, 0.9);
    S.add(this.sun, this.sun.target, this.hemi, this.dashGlow, this.street);
    this.buildEnv();
    lit?.();

    // what another car has differently (boards.js) stands in two groups, which can go: one of the dashboard and one of the wheel
    const own = new THREE.Group(), middle = new THREE.Group();
    S.add(own), this.hideRear.push(own);

    yield;
    // ---------------------------------------------------------------- dashboard
    const Z = Array.from({ length: 121 }, (_, i) => lerp(-0.765, 0.765, i / 120));
    // plain grained plastic without a seam, and a compartment on top of the middle, whose lid nobody has closed properly since 2009
    this.pad = PLAIN, this.places = { meter: [0.66, 0.952, -0.055, 1] };
    top(add, M, PLAIN, { lids: [[0.625, 0, 0.27, 0.085, 0.014]], says: { text: ['AIRBAG'], at: [0.5655, 0.905, 0.62], lean: 0.95 } }, own);
    const band = [[0.566, 0.862], [0.556, 0.858], [0.549, 0.846], [0.546, 0.826], [0.547, 0.808], [0.554, 0.799]];
    const strip = (z0, z1, n, rows) => skin(curve(rows, 10).map(([x, y]) => Array.from({ length: n }, (_, i) => {
      const z = lerp(z0, z1, i / (n - 1));
      return [x - bend(z), y - z * z * 0.035, z];
    })));
    // a narrow band of silver between the dark upper half and the dark lower one, from door to door
    for (const [a, b, n] of [[-0.765, -0.565, 24], [-0.178, 0.765, 90]]) add(strip(a, b, n, band.slice(0, 4)), M.dash, 0, 0, 0, own), add(strip(a, b, n, [[0.546, 0.826], [0.5435, 0.8253], [0.543, 0.812], [0.5455, 0.801], [0.554, 0.799]]), M.wood, 0, 0, 0, own);
    // in the middle it stays behind the front of the radio, whose display it used to cover by three millimetres
    add(skin(LOW.filter((_, i) => i % 3 === 0 || i === LOW.length - 1).map(([x, y]) => Z.map((z) => [x - ends(z) - (bend(z) - ends(z)) * sm(0.55, 0.7, y) * lerp(1, 0.7, sm(0.797, 0.775, y)), y - z * z * 0.035 * sm(0.5, 0.75, y), z]))), M.lower);
    lids(add, M, [[0.45, 0.69, 0.44, 0.165, 0.02], [DZ, 0.68, 0.34, 0.15, 0.03]], [[0.31, 0.752, 0.085, 0.017, 'plastic']], own);

    yield;
    // ---------------------------------------------------------------- air vents
    const vent = (x, y, z, w, h, turn = 0) => {
      const g = facing(x, y, z, 0.05, turn, own);
      add(rbox(w + 0.012, h + 0.012, 0.03, 0.012, 4), M.plastic, 0, 0, -0.0125, g);
      add(panel(w - 0.002, h - 0.002, 0.009), M.void, 0, 0, 0.0031, g).castShadow = false;
      add(frame(w, h, 0.01, 0.0021), M.chrome, 0, 0, 0.0035, g);
      for (let i = 0; i < 4; i++) {
        const b = add(rbox(w - 0.006, 0.0024, 0.013, 0.0011), M.plastic, 0, (i - 1.5) * (h / 4.3), 0.0045, g);
        b.rotation.x = 0.42;
      }
      add(rbox(0.009, 0.011, 0.009, 0.002), M.satin, w * 0.12, (-0.5 * h) / 4.3, 0.011, g);
    };
    vent(0.502, 0.814, -0.655, 0.1, 0.044, -0.34);
    vent(0.502, 0.814, 0.655, 0.1, 0.044, 0.34);
    // those of the middle and the hazard button share a housing of their own
    const housing = facing(0.514, 0.838, 0, 0.05, 0, own), round = shield(0.172, 0.166, 0.033, -0.034, 0.014);
    add(thick(round, 0.05), M.dash, 0, 0, 0, housing), add(rim(round, 0.0016, 0.001), M.void, 0, 0, 0.0002, housing);
    vent(0.512, 0.838, -0.088, 0.126, 0.044);
    vent(0.512, 0.838, 0.088, 0.126, 0.044);
    const hazard = facing(0.512, 0.838, 0, 0.05, 0, own);
    add(rbox(0.03, 0.05, 0.026, 0.004), M.plastic, 0, 0, -0.0125, hazard);
    add(rbox(0.023, 0.03, 0.008, 0.003), plain({ color: 0xc21a14, roughness: 0.35, clearcoat: 0.6 }), 0, 0.002, 0.0015, hazard);
    // what lies over that button in every car while the lamps outside are lit. It is not drawn before that, and so costs a phone nothing
    this.hazardMat = stuff({ color: 0x3a0503, roughness: 0.4, emissive: 0xff0c05, emissiveIntensity: 0.62 });
    this.hazardMat.visible = false;
    add(panel(0.023, 0.03, 0.003), this.hazardMat, 0, 0.002, 0.0058, hazard).castShadow = false;

    yield;
    // ---------------------------------------------------------------- instruments
    const arch = [[0.84, 0.13, 0.03], [0.76, 0.165, 0.052], [0.68, 0.188, 0.082], [0.6, 0.2, 0.102], [0.54, 0.206, 0.112], [0.512, 0.2075, 0.1145], [0.503, 0.205, 0.1125], [0.5, 0.2005, 0.108], [0.503, 0.1965, 0.104], [0.53, 0.191, 0.098], [0.6, 0.176, 0.082]];
    add(skin(curve(arch, 40).map(([x, w, h]) => Array.from({ length: 56 }, (_, i) => {
      const a = lerp(-0.06, Math.PI + 0.06, i / 55), c = Math.cos(a), s = Math.sin(a);
      return [x, 0.862 + h * Math.sign(s) * Math.abs(s) ** 0.62, DZ - w * Math.sign(c) * Math.abs(c) ** 0.72];
    }))), M.dash, 0, 0, 0, own);
    const cl = facing(0.588, 0.884, DZ, 0.27, 0, own);
    add(panel(0.37, 0.17, 0.05), M.void, 0, -0.008, -0.004, cl);
    this.dial = canvas(1536, 640);
    this.dialMat = stuff({ color: 0x3a3a3a, roughness: 0.55, map: this.dial.t, emissive: 0xffffff, emissiveMap: this.dial.t, emissiveIntensity: 0.6 });
    add(new THREE.PlaneGeometry(0.336, 0.14), this.dialMat, 0, 0, 0, cl).castShadow = false;
    // The small screen between the dials is a picture of its own. Its clock moves on every second, and the dials are 5 MB to send to the graphics card.
    this.info = canvas(172, 268);
    this.infoMat = this.dialMat.clone();
    this.infoMat.map = this.infoMat.emissiveMap = this.info.t;
    add(panel((172 / 1536) * 0.336, (268 / 640) * 0.14, (12 / 1536) * 0.336), this.infoMat, 0, (-10 / 640) * 0.14, 0.0004, cl).castShadow = false;
    const needleMat = sheer({ color: 0xd22a10, roughness: 0.4, emissive: 0xff3a12, emissiveIntensity: 0.5 });
    this.needleMat = needleMat;
    this.face = FACE;
    this.needles = FACE.dials.map(({ x }) => {
      const bez = add(new THREE.TorusGeometry(0.0615, 0.0026, 10, 72), M.chrome, turn() * x, 0, 0.004, cl);
      bez.scale.z = 1.6;
      const funnel = new THREE.CylinderGeometry(0.0612, 0.056, 0.006, 64, 1, true).rotateX(Math.PI / 2);
      add(funnel, M.void, turn() * x, 0, 0.003, cl);
      const n = new THREE.Group();
      n.position.set(turn() * x, 0, 0.0045);
      cl.add(n);
      const blade = skin([[-0.012, 0.0017], [0.02, 0.0014], [0.051, 0.0006]].map(([l, w]) => [[l, -w, 0], [l, 0, 0.0009], [l, w, 0]]));
      add(blade, needleMat, 0, 0, 0, n);
      add(new THREE.CylinderGeometry(0.0082, 0.0095, 0.006, 32).rotateX(Math.PI / 2), M.gloss, 0, 0, 0.0005, n);
      return n;
    });
    // the arrows of the indicators, drawn on their own: the dials are not sent again twice a second
    const arrow = new THREE.Shape([[-0.0085, 0], [0, 0.007], [0, 0.003], [0.0075, 0.003], [0.0075, -0.003], [0, -0.003], [0, -0.007]].map((p) => new THREE.Vector2(...p)));
    const flashes = (this.flashes = new THREE.Group()), green = stuff({ color: 0x04140a, roughness: 0.5, emissive: 0x18e858, emissiveIntensity: 1 });
    cl.add(flashes);
    this.hideRear.push(flashes);
    this.arrows = [-1, 1].map((s) => {
      const m = add(new THREE.ShapeGeometry(arrow), green, s * FACE.flash[0], FACE.flash[1], 0.0008, flashes);
      if (s > 0) m.rotation.z = Math.PI;
      m.castShadow = m.visible = false;
      m.userData.loose = true;
      return m;
    });
    const lens = add(panel(0.36, 0.158, 0.045), pane({ color: 0x000000, opacity: 0.06, roughness: 0.04, specularIntensity: 1 }), 0, -0.004, 0.019, cl);
    lens.castShadow = lens.receiveShadow = false;
    lens.rotation.x = 0.16;

    yield;
    // ---------------------------------------------------------------- steering wheel
    const col = (this.column = facing(0.36, 0.855, DZ, 0.42));
    const wheel = (this.wheel = new THREE.Group());
    col.add(wheel), wheel.add(middle);
    const ring = Array.from({ length: 145 }, (_, i) => Array.from({ length: 21 }, (_, k) => onRim((i / 144) * Math.PI * 2, (k / 20) * Math.PI * 2)));
    add(skin(ring), M.leather, 0, 0, 0, wheel);
    for (const a of [0.98, Math.PI - 0.98, -0.42, Math.PI + 0.42]) {
      const s = add(new THREE.TorusGeometry(0.0158, 0.0009, 6, 32), M.void, Math.cos(a) * RIM, Math.sin(a) * RIM, 0, wheel);
      s.rotation.set(Math.PI / 2, 0, 0);
      s.rotation.set(0, 0, 0);
      s.lookAt(0, 0, 0);
      s.quaternion.setFromUnitVectors(V(0, 0, 1), V(-Math.sin(a), Math.cos(a), 0));
    }
    // baseball stitching round the inside of the rim
    const q0 = new THREE.Quaternion(), stitches = [];
    for (let i = 0; i < 230; i++) for (const s of [0, 1]) {
      const a = (i / 230) * Math.PI * 2, r = RIM - 0.0163;
      q0.setFromEuler(new THREE.Euler(s ? 0.95 : -0.95, 0, a, 'ZYX')).multiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), 0));
      stitches.push(new THREE.Matrix4().compose(V(Math.cos(a) * r, Math.sin(a) * r, s ? 0.0016 : -0.0016), q0, V(1, 1, 1)));
    }
    add(sown(stitch(0.00055, 0.0042), stitches), M.thread, 0, 0, 0, wheel);
    // two broad spokes at the sides and two below: the plain wheel, without a button
    for (const [a, w0, w1] of [[-0.1, 0.034, 0.021], [Math.PI + 0.1, 0.034, 0.021], [-Math.PI / 2 - 0.62, 0.026, 0.017], [-Math.PI / 2 + 0.62, 0.026, 0.017]]) add(spoke(a, w0, w1), M.plastic, 0, 0, 0, middle);
    add(puff(0.079, 0.06, 0.026, 0.55, 0.62, 64, 36), M.dash, 0, -0.004, -0.004, middle);
    add(crease(0.0655, 0.0475), M.void, 0, 0, 0, middle);
    add(new THREE.TorusGeometry(0.0185, 0.0015, 10, 40), M.chrome, 0, 0.001, 0.0222, middle);
    add(new THREE.CylinderGeometry(0.0175, 0.0175, 0.002, 36).rotateX(Math.PI / 2), M.gloss, 0, 0.001, 0.0212, middle);
    this.badge = add(new THREE.CircleGeometry(0.0175, 36), stuff({ map: this.paintBadge(SKODA), metalness: 0.6, roughness: 0.25 }), 0, 0.001, 0.0224, middle);
    this.badge.castShadow = false;
    // column shroud, stalks, key
    add(puff(0.056, 0.05, 0.1, 0.5, 0.45), M.plastic, 0, -0.012, -0.12, col);
    for (const s of [-1, 1]) {
      const path = curve([[s * 0.045, 0.004, -0.068], [s * 0.085, 0.012, -0.066], [s * 0.125, 0.026, -0.056], [s * 0.16, 0.042, -0.046]], 24);
      add(sweep(path, (t) => oval(lerp(0.0055, 0.0085, sm(0.35, 0.9, t)), lerp(0.0055, 0.0068, t) * (t > 0.96 ? 0.6 : 1), 14, 0.8), [0, 0, 1]), M.plastic, 0, 0, 0, col);
      add(sweep(path.slice(17, 19), () => oval(0.0086, 0.0071, 14, 0.8), [0, 0, 1]), M.satin, 0, 0, 0, col);
    }
    const key = new THREE.Group();
    key.position.set(0.058, -0.03, -0.11);
    key.rotation.set(0.2, 1.1, 0.1);
    col.add(key);
    add(new THREE.CylinderGeometry(0.014, 0.014, 0.012, 32).rotateX(Math.PI / 2), M.chrome, 0, 0, 0, key);
    add(rbox(0.02, 0.034, 0.008, 0.004), M.rubber, 0, 0, 0.024, key);
    add(new THREE.TorusGeometry(0.011, 0.0008, 6, 30), M.chrome, 0, -0.026, 0.024, key);

    yield;
    // ---------------------------------------------------------------- hands, sleeves, watch
    const grip = (this.grip = new THREE.Group());
    col.add(grip);
    this.hands = (yield* buildHands(hand)).map((g, i) => {
      const s = i ? 1 : -1, a = s > 0 ? 0.36 : Math.PI - 0.36;
      g.position.set(Math.cos(a) * RIM, Math.sin(a) * RIM, 0);
      g.rotation.z = s > 0 ? a : a - Math.PI;
      const w = new THREE.Object3D();
      w.position.set(s * (WRIST.x + FOREARM.x * 0.055), WRIST.y + FOREARM.y * 0.055, WRIST.z + FOREARM.z * 0.055);
      g.add(w);
      Object.assign(g.userData, { s, wrist: w, rest: g.rotation.z });
      grip.add(g);
      return g;
    });
    this.watch = new Watch(M, (geo, mat, to) => add(geo, mat, 0, 0, 0, to));
    // one wears it on the left wrist. Where the picture is turned round that is the other hand, and there it is the other way round itself (src/side.js)
    if (turn() > 0) this.hands[0].add(this.watch.group);
    else { const g = new THREE.Group(); g.scale.setX(-1), g.add(this.watch.group), this.hands[1].add(g); }
    this.sleeves = [-1, 1].map((s) => new Sleeve(s, DZ, SMALL));
    this.arms = [];
    for (const { geometry, still = [] } of this.sleeves) {
      for (const g of still) add(g, M.sleeve);
      const m = add(geometry, M.sleeve);
      this.arms.push(m);
      m.frustumCulled = false;
      m.userData.loose = true; // bent around the elbow every time the wheel moves
    }
    for (const s of [-1, 1]) {
      add(sweep(curve([[-0.34, 0.6, DZ + s * 0.09], [-0.05, 0.655, DZ + s * 0.12], [0.2, 0.63, DZ + s * 0.13], [0.27, 0.55, DZ + s * 0.13], [0.36, 0.32, DZ + s * 0.12]], 30), (t) => oval(lerp(0.085, 0.058, t), lerp(0.082, 0.056, t), 22)), M.jeans);
    }
    // the driver's belt, from the pillar over the shoulder
    add(sweep(curve([[-0.437, 1.127, -0.667], [-0.42, 1.112, -0.6], [-0.4, 1.098, -0.53], [-0.33, 0.99, -0.46], [-0.275, 0.82, -0.36], [-0.235, 0.66, -0.25], [-0.26, 0.56, -0.17]], 26), () => oval(0.0235, 0.0011, 10, 0.4), [0.55, 0.5, -0.65]), M.belt);
    add(sweep(curve([[-0.36, 0.58, DZ], [-0.4, 0.8, DZ], [-0.47, 1.0, DZ]], 14), (t) => oval(lerp(0.17, 0.19, t), 0.115, 24, 0.8), [1, 0, 0]), M.sleeve);

    yield;
    // ---------------------------------------------------------------- centre stack
    const stack = facing(0.509, 0.712, 0, 0.1), front = facing(0.509, 0.712, 0, 0.1, 0, own); // the radio stays, in every car
    // it gets narrower down to the lever, and a line of silver runs around it
    const outer = shield(0.178, 0.126, 0.09, -0.155, 0.016), inner = shield(0.158, 0.119, 0.081, -0.112, 0.012);
    add(thick(outer, 0.11), M.dash, 0, 0, 0, front), add(rim(inner, 0.0075, 0.0026), M.wood, 0, 0, 0, front);
    this.stackMat = stuff({ ...sheet((p) => this.paintStack(p), ...SHEET, 1536), roughness: 0.42, clearcoat: 0.3, clearcoatRoughness: 0.3, emissive: 0xffffff, emissiveIntensity: 0.05 });
    add(printed(inner, ...SHEET), this.stackMat, 0, 0, 0.0004, front);
    add(rbox(0.2, 0.042, 0.004, 0.003, 2), M.void, 0, -0.0095, 0, front), add(rbox(0.2, 0.0035, 0.008, 0.0015, 1), M.plastic, 0, -0.0315, 0.002, front); // a place for coins
    this.radio = canvas(640, 160);
    this.radioMat = stuff({ color: 0x050505, roughness: 0.12, clearcoat: 1, emissive: 0xffffff, emissiveMap: this.radio.t, emissiveIntensity: 0.95 });
    add(panel(0.148, 0.037, 0.004), this.radioMat, 0, 0.054, 0.0012, stack);
    // where the fingers find them (dial.js), also in a car that has only glass there
    [this.volume, this.tuner] = [-0.099, 0.099].map((x) => { const at = new THREE.Object3D(); return at.position.set(x, 0.054, 0), stack.add(at), at; });
    tuners(add, M, front);
    for (const x of [-0.076, 0, 0.076]) knob(add, M, x, -0.064, 0.0215, 0.019, front);

    yield;
    // ---------------------------------------------------------------- tunnel, gear lever, coffee
    add(skin(curve([[0.56, 0.6], [0.5, 0.555], [0.38, 0.525], [0.2, 0.515], [0, 0.53], [-0.12, 0.6], [-0.2, 0.625], [-0.5, 0.625], [-0.62, 0.6], [-0.64, 0.4]], 40).map(([x, y]) =>
      [[-0.125, y - 0.3], [-0.12, y - 0.03], [-0.108, y - 0.006], [-0.09, y], [-0.05, y - 0.001], [0, y - 0.001], [0.05, y - 0.001], [0.09, y], [0.108, y - 0.006], [0.12, y - 0.03], [0.125, y - 0.3]].map(([z, h]) => [x, h, z]))), M.lower);
    add(rbox(0.32, 0.05, 0.15, 0.02, 4), M.leather, -0.35, 0.64, 0);
    const gear = new THREE.Group();
    gear.position.set(0.24, 0.515, 0);
    gear.rotation.z = 0.12;
    own.add(gear);
    add(skin(apron([0.108, 0.082])), M.wood, 0, 0, 0, own), add(rbox(0.165, 0.007, 0.166, 0.003), M.wood, 0.248, 0.516, 0, own); // silver from the foot of the radio to behind the lever
    rails(add, M.dash, [[0.5, 0.6, 0.142], [0.42, 0.565, 0.13], [0.3, 0.535, 0.116], [0.16, 0.525, 0.112], [0.02, 0.535, 0.112], [-0.09, 0.52, 0.108]], 0.036, 0.034, own);
    add(skin(Array.from({ length: 20 }, (_, i) => {
      const t = i / 19, r = lerp(0.052, 0.012, t ** 0.7) + Math.sin(t * 26) * 0.0022 * (1 - t);
      return Array.from({ length: 33 }, (_, k) => [Math.cos((k / 32) * 6.2832) * r * 1.15, t * 0.1, Math.sin((k / 32) * 6.2832) * r]);
    })), M.leather, 0, 0, 0, gear);
    add(new THREE.CylinderGeometry(0.006, 0.006, 0.07, 14), M.chrome, 0, 0.12, 0, gear);
    add(puff(0.022, 0.029, 0.021, 0.8, 0.9), M.leather, 0, 0.17, 0, gear);
    add(new THREE.CylinderGeometry(0.0125, 0.0135, 0.004, 28), M.chrome, 0, 0.197, 0, gear);
    const cup = (this.cup = new THREE.Group());
    cup.position.copy((this.stand = V(0.4, 0.522, 0.045))); // where it stands between two sips
    S.add(cup);
    const freddo = canvas(8, 256);
    const gr = freddo.g.createLinearGradient(0, 0, 0, 256);
    [[0, '#efe3cf'], [0.26, '#e3cda9'], [0.36, '#9c6b41'], [0.55, '#4a2814'], [1, '#2a140a']].forEach(([o, c0]) => gr.addColorStop(o, c0));
    freddo.g.fillStyle = gr;
    freddo.g.fillRect(0, 0, 8, 256);
    cup.liquid = drink(freddo.t);
    cup.liquid.position.y = 0.006;
    cup.liquid.castShadow = cup.liquid.receiveShadow = cup.liquid.userData.loose = true;
    cup.add(cup.liquid);
    // one looks through both of its walls: nothing is written into the depth, and pack() gives the inside
    const plastic = (opacity) => Object.assign(pane({ color: 0xffffff, opacity, roughness: 0.08, clearcoat: 1, depthWrite: false }), { userData: { sheer: true } }), clear = plastic(0.2);
    add(new THREE.CylinderGeometry(0.0378, 0.0273, 0.111, 40, 1, true), plastic(0.04), 0, 0.0605, 0, cup).castShadow = false;
    add(new THREE.SphereGeometry(0.0385, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.72, 1), clear, 0, 0.116, 0, cup).castShadow = false;
    add(new THREE.TorusGeometry(0.0392, 0.0018, 8, 40).rotateX(Math.PI / 2), clear, 0, 0.116, 0, cup).castShadow = false;
    add(new THREE.CylinderGeometry(0.003, 0.003, 0.17, 12), M.rubber, 0.004, 0.125, 0.006, cup).rotation.z = -0.1;

    yield;
    // ---------------------------------------------------------------- taxi fittings
    this.meter = canvas(1024, 352);
    this.meterMat = stuff({ color: 0x060404, roughness: 0.1, clearcoat: 1, emissive: 0xffffff, emissiveMap: this.meter.t, emissiveIntensity: 1.35 });
    taximeter(add, M, this.meterMat, facing(0.66, 0.952, -0.055, 0.12, 0.34, own));
    this.drawMeter(0, 1, false);
    this.drawRadio(null);

    const icon = canvas(256, 330), card = (this.card = canvas(512, 330)), ban = canvas(768, 256);
    this.paintIcon(icon.g), this.paintCard(card.g), this.paintBan(ban.g);
    for (const { t } of [icon, card, ban]) spent(t);
    this.prints = { icon: stuff({ map: icon.t, roughness: 0.32, metalness: 0.35 }), card: sheer({ map: card.t, roughness: 0.4, clearcoat: 0.9 }), ban: stuff({ map: ban.t, roughness: 0.55 }) };
    standing(add, facing, M, this.prints, PLAIN, {}, own);

    yield;
    // ---------------------------------------------------------------- glass, pillars, doors, roof, bonnet
    this.glass = {
      tWorld: { value: null }, time: U.time, rain: U.rain, snow: snow.felt, wet: U.wet, night: U.night, wiper: { value: new THREE.Vector4(0, 1, 0, 0) },
      sunView: { value: new THREE.Vector3() }, sunCol: { value: new THREE.Color() }, dashLit: { value: new THREE.Color() }, speed: { value: 0 }, tNoise: U.noise,
      tDirt: { value: null }, dirt: { value: 0 }, dirtLit: { value: new THREE.Color() },
    };
    yield* buildBody(this, { add, facing });
    this.soap = new Soap(this, view);
    this.dirt = new Dirt(this.glass);

    yield;
    // ---------------------------------------------------------------- seats
    for (const at of FRONT) this.seat(add, M, ...at);
    this.seat(add, M, -1.02, 0, 1.24);
    this.nod = buildBack(this, add, M);
    LOOK.divide?.({ THREE, pane, plain, rbox, stuff, tube }, add, M); // the wall between front and back that a black cab has

    yield;
    // ---------------------------------------------------------------- mirror, beads and glass eye
    const mir = (this.mirror = facing(0.325, 1.338, -0.045, -0.1, 0.3));
    this.hideRear.push(mir);
    const mshape = puff(0.131, 0.0385, 0.019, 0.5, 0.42, 72, 28);
    {
      // slightly deeper in the middle, like the real thing
      const p = mshape.attributes.position;
      for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) * (1.05 - 0.16 * (p.getX(i) / 0.131) ** 2));
    }
    add(mshape, M.plastic, 0, 0, -0.0062, mir);
    const mgl = panel(0.244, 0.062, 0.017);
    {
      const p = mgl.attributes.position;
      for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) * (1.05 - 0.16 * (p.getX(i) / 0.131) ** 2));
    }
    add(mgl, this.mirrorMaterial(0), 0, 0, 0.0138, mir).castShadow = false;
    add(new THREE.SphereGeometry(0.0125, 20, 14), M.plastic, 0, 0.008, -0.03, mir);
    add(tube([[0.352, 1.352, -0.045], [0.375, 1.372, -0.045], [0.395, 1.378, -0.044]], 0.0065, 12), M.plastic);
    add(rbox(0.05, 0.03, 0.055, 0.01), M.plastic, 0.41, 1.362, -0.044).rotation.z = -0.55;
    this.charm = new THREE.Group();
    this.charm.position.set(0.338, 1.302, -0.045);
    S.add(this.charm);
    this.hideRear.push(this.charm);
    add(new THREE.CylinderGeometry(0.0008, 0.0008, 0.05, 5), M.thread, 0, -0.025, 0, this.charm);
    const amber = stuff({ color: 0xb5560c, roughness: 0.1, clearcoat: 1, emissive: 0x6a2600, emissiveIntensity: 0.25 });
    for (let i = 0; i < 17; i++) {
      const a = (i / 17) * Math.PI * 2;
      add(new THREE.SphereGeometry(0.0046, 16, 12), amber, Math.sin(a) * 0.006, -0.083 + Math.cos(a) * 0.034, Math.sin(a) * 0.0145, this.charm);
    }
    const eye = new THREE.Group();
    eye.position.y = -0.142;
    eye.rotation.y = -Math.PI / 2 - 0.3;
    this.charm.add(eye);
    const glaze = LIGHT ? smooth : (o) => stuff({ clearcoat: 1, ...o }); // one call for all four of it, or two layers of gloss
    const [fine, rough] = LIGHT ? [[24, 6], [18, 8]] : [[48, 28], [32, 12]], disc = (...a) => Object.assign(puff(...a), { userData: { whole: LIGHT } }); // world/lean.js is to leave them alone: its rings lie closer together than what it may move
    add(disc(0.0165, 0.0165, 0.0042, 0.9, 1, ...fine), glaze({ color: 0x0c2a9c, roughness: 0.05 }), 0, 0, 0, eye);
    [[0.0108, 0xf4f6f8, 0.0032], [0.0074, 0x58aee6, 0.0038], [0.0038, 0x05060a, 0.0043]].forEach(([r, c0, z]) =>
      add(disc(r, r, 0.0012, 0.9, 1, ...rough), glaze({ color: c0, roughness: 0.06 }), 0, 0, z, eye));
    this.swing = { a: 0, va: 0, b: 0, vb: 0 };

    S.traverse((m) => (m.material === M.chrome || m.material === M.thread) && (m.castShadow = false)); // too thin for a shadow anyone sees
    yield* packing([S, col, wheel, middle, grip, cup, ...this.hands, ...this.needles, mir, this.charm, ...this.hideRear.filter((o) => o.isGroup && o !== mir && o !== this.charm)], LIGHT);
    this.flag = LOOK.flag?.({ THREE, canvas, rise, skin, stuff, topAt }); // what only the cab of this city has on its dashboard
    if (this.flag) S.add(this.flag.all), this.hideRear.push(this.flag.all);
    if (SMALL) joins(S);
    // half of the dashboard's corners were worked out for the mirror, which looks the other way
    const room = new THREE.Box3();
    for (const m of S.children) if (m.isMesh && !this.hideRear.includes(m) && room.setFromObject(m).min.x > -0.04) this.hideRear.push(m);
    this.stock = { dash: own, wheel: middle, needles: this.needles, needleMat, stackMat: this.stackMat, face: FACE, pad: PLAIN, places: this.places }; // what boards.js takes out, and brings back
    this.dress(driver.woman);
    this.wipePhase = this.first = 0; // first: for how long it had rained when they began, until their first stroke is over
    this.drops = new Drops();
    this.lightLevel = 1;
    this.tmp = { v: V(), q: new THREE.Quaternion(), c: new THREE.Color() };
  }

  /** The front has run into something, or has been put right: what one sees of that from the seat. Worked out once, on what is there anyway, so it costs nothing afterwards. */
  crumple(on) {
    if (on === !!this.crumpled) return;
    this.crumpled = on;
    this.scene.traverse((m) => m.isMesh && m.material === this.mat.paint && buckle(m.geometry, on));
  }
  /** Whose hands are on the wheel. */
  dress(woman) {
    void this.hold.clothe(this.hands, woman);
    this.mat.sleeve.color.set(woman ? COAT : SHIRT), again(this.mat.sleeve);
    void this.trim(woman);
  }

  /** Fur on her coat. It has a shader of its own, so a man's cab never makes any, and those who go without the new hands (HANDS in level.js) without this too. */
  async trim(woman) {
    if (this.hold !== FLESH) return;
    this.woman = woman;
    if (woman && !this.furs) {
      this.furs = furs();
      await compiled(this.view, this, this.furs);
      this.furs.forEach((f, k) => ((this.sleeves[k].fur = f), this.scene.add(f)));
      this.poseArms();
    }
    for (const f of this.furs ?? []) f.visible = this.woman;
  }

  /** Bolstered seat: cushion and back with piped seams. */
  seat(add, M, x, z, w) {
    const H = w / 2, bench = w > 1;
    const slab = ({ len, thick, place, at }) => {
      const rows = Array.from({ length: 30 }, (_, i) => {
        const t = 0.5 - 0.5 * Math.cos((Math.PI * i) / 29);
        return Array.from({ length: 57 }, (_, j) => {
          const a = (j / 56) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
          return at(t, Math.sign(c) * Math.abs(c) ** 0.42, Math.sign(s) * Math.abs(s) ** 0.62);
        });
      });
      const g = skin(rows);
      add(g, M.seat);
      for (const s of [-1, 1]) add(tube(Array.from({ length: 14 }, (_, i) => place(s * H * 0.53, len * (0.07 + (0.86 * i) / 13), thick * 0.5 + 0.002)), 0.0026, 40), M.seatSide);
    };
    cushions(x, z, H, bench).forEach(slab);
  }

  mirrorMaterial(side) {
    // Reversed left-right like a real mirror; the wing mirrors show the road from straight behind to 20 degrees out on their side.
    const [x, w, y, h] = side === 0 ? [0, 1, 0, 1] : [side < 0 ? 0.5 : 0.12, 0.38, 0.2, 0.75];
    return new THREE.ShaderMaterial({
      uniforms: { t: { value: this.view.rear.texture }, c: { value: this.view.rearCab.texture } },
      vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `uniform sampler2D t, c; varying vec2 u; void main(){
        vec2 e = min(u, 1. - u); float b = smoothstep(0., .03, min(e.x * 3., e.y));
        vec2 q = vec2(${(x + w).toFixed(3)} - u.x * ${w.toFixed(3)}, ${y.toFixed(3)} + u.y * ${h.toFixed(3)});
        vec3 col = texture2D(t, q).rgb; ${side ? '' : 'vec4 k = texture2D(c, q); col = mix(col, k.rgb, k.a);'}
        gl_FragColor = vec4(col * vec3(.84, .87, .88) * mix(.8, 1., b), 1.); }`,
    });
  }

  // ---------------------------------------------------------------- daylight through the windows
  /** What the cabin's surfaces see around them: bright windows, dark floor, pale roof. */
  buildEnv() {
    this.envU = { sky: { value: new THREE.Color() }, low: { value: new THREE.Color() }, ground: { value: new THREE.Color() }, k: { value: 1 } };
    this.envScene = new THREE.Scene();
    const m = new THREE.Mesh(new THREE.SphereGeometry(5, 64, 40), new THREE.ShaderMaterial({
      side: THREE.BackSide, uniforms: this.envU,
      vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: /* glsl */ `
        uniform vec3 sky, low, ground; uniform float k; varying vec3 d;
        float band(float x, float a, float b, float s){ return smoothstep(a - s, a + s, x) * smoothstep(b + s, b - s, x); }
        void main(){
          vec3 n = normalize(d);
          float el = degrees(asin(n.y)), az = degrees(atan(n.z, n.x)), a = abs(az);
          float w = band(a, -90., 41., 2.) * band(el, -7., 34., 1.5) * smoothstep(2., 4., abs(a - 47.));
          w = max(w, band(a, 53., 103., 1.5) * band(el, -9., 31., 1.5));
          w = max(w, band(a, 111., 142., 1.5) * band(el, -6., 27., 1.5));
          w = max(w, band(a, 157., 200., 1.5) * band(el, 0., 19., 1.5));
          vec3 out_ = mix(ground, low, smoothstep(-6., 2., el));
          out_ = mix(out_, sky, smoothstep(9., 24., el));
          // walls of the cabin, lit softly by the windows
          vec3 fill = (low * .6 + sky * .4);
          vec3 in_ = fill * (n.y > 0. ? mix(.12, .2, smoothstep(.45, .9, n.y)) : mix(.05, .022, smoothstep(0., .6, -n.y)));
          gl_FragColor = vec4(mix(in_, out_, w) * k, 1.);
        }`,
    }));
    this.envScene.add(m);
    this.pmrem = new THREE.PMREMGenerator(this.view.renderer);
  }
  refreshEnv(sky) {
    const u = this.envU, fog = this.view.scene.fog.color, z = sky.uniforms.zenith.value, c = sky.cover;
    u.sky.value.copy(z).lerp(fog, 0.6 + 0.4 * c);
    const grey = u.sky.value.r * 0.3 + u.sky.value.g * 0.55 + u.sky.value.b * 0.15;
    u.sky.value.lerp(new THREE.Color(grey, grey, grey), 0.5).multiplyScalar(1.1); // facades across the street warm it
    u.low.value.copy(fog).lerp(new THREE.Color(0.72, 0.62, 0.5).multiplyScalar(0.25 + sky.day * 0.75), 0.5 * sky.day);
    u.ground.value.setRGB(0.3, 0.29, 0.27).multiplyScalar(0.05 + 0.75 * sky.day * (1 - 0.45 * c));
    // the glow of the city after dark
    const n = U.night.value;
    for (const [k, r, g, b] of [['low', 0.075, 0.05, 0.03], ['ground', 0.05, 0.032, 0.018], ['sky', 0.012, 0.012, 0.016]]) u[k].value.add(new THREE.Color(r * n, g * n, b * n));
    const old = this.env;
    this.env = this.pmrem.fromScene(this.envScene, 0, 0.1, 20, { size: 128 });
    this.scene.environment = this.env.texture;
    old?.dispose();
    this.mat.roof.envMap = this.mat.pillar.envMap = this.env.texture;
    this.mat.paint.envMap = this.view.scene.environment;
    this.mat.paint.envMapIntensity = 0.7;
  }

  // ---------------------------------------------------------------- printed and lit surfaces
  paintStack(p) {
    const { box, key, says } = p;
    // the radio, with a slot for the discs that nobody has any more
    box(0, 0.027, 0.296, 0.1, '#1a1c1e', 0.004), key(0, 0.0775, 0.16, 0.0042, '');
    for (const s of [-1, 1]) ['1 2 3', '4 5 6'].forEach((t, i) => key(s * 0.129, 0.063 - i * 0.017, 0.027, 0.0145, s < 0 ? t : ['SCAN', 'AS'][i], 0.0062));
    says('ΕΝΤΑΣΗ', -0.099, 0.0355, 0.005), says('ΣΤΑΘΜΟΣ', 0.099, 0.0355, 0.005);
    ['CD', 'FM', 'AM', 'TP', 'MENU', 'AUX'].forEach((t, i) => key(-0.0625 + i * 0.025, 0.0238, 0.0235, 0.0125, t, 0.0062));
    // the air
    box(0, -0.066, 0.244, 0.062, '#1f2123', 0.006);
    for (const x of [-0.076, 0, 0.076]) scale(p, x, -0.064, 0.0268, x < 0);
    ['A/C', '', 'ΠΙΣΩ', '', 'ESP'].forEach((t, i) => t && key((i - 2) * 0.034, -0.1035, 0.032, 0.0115, t, 0.0062));
  }

  paintIcon(g) {
    const gold = g.createRadialGradient(128, 120, 10, 128, 150, 230);
    gold.addColorStop(0, '#f3d27a');
    gold.addColorStop(0.6, '#c9973a');
    gold.addColorStop(1, '#8a5f1f');
    g.fillStyle = gold;
    g.fillRect(0, 0, 256, 330);
    g.fillStyle = '#6d1a1f'; // robe
    g.beginPath();
    g.moveTo(28, 330);
    g.quadraticCurveTo(40, 190, 92, 150);
    g.quadraticCurveTo(100, 70, 136, 66);
    g.quadraticCurveTo(176, 72, 178, 150);
    g.quadraticCurveTo(222, 200, 230, 330);
    g.fill();
    g.fillStyle = '#27406e';
    g.fillRect(112, 178, 46, 152);
    g.fillStyle = '#b98455';
    g.beginPath();
    g.ellipse(137, 122, 25, 34, 0, 0, 7);
    g.fill();
    g.beginPath();
    g.ellipse(88, 222, 17, 21, 0, 0, 7);
    g.fill();
    g.fillStyle = '#d9a441';
    g.fillRect(66, 242, 46, 60);
    g.fillStyle = '#3a2413';
    for (const [x, y] of [[127, 118], [148, 118]]) g.fillRect(x - 5, y, 10, 3.5);
    g.fillRect(136, 122, 3, 14);
    g.fillRect(130, 143, 14, 2.5);
    g.strokeStyle = '#7d5210';
    g.lineWidth = 3;
    g.beginPath();
    g.arc(137, 118, 62, 0, 7);
    g.stroke();
    g.beginPath();
    g.arc(88, 220, 32, 0, 7);
    g.stroke();
  }

  paintBadge(make) {
    const { g, t } = canvas(128, 128);
    g.fillStyle = '#08090a', g.fillRect(0, 0, 128, 128);
    if (CITY.cab.shape) (g.fillStyle = '#e9ebec'), (g.textAlign = 'center'), (g.textBaseline = 'middle'), (g.font = '800 40px Arial'), g.fillText('TAXI', 64, 67); // a cab that no single make built
    else badge(g, make, 64, 64, 54);
    return spent(t);
  }
  /** Which car it is, as in makes.js: where cabs are not all alike, the bonnet has the colour that the others see. */
  wears(car = this.car) {
    this.car = car;
    if (CITY.cab.dark) this.mat.paint.color.copy(cabPaint(car, this.licence));
  }
  /** Who made this car: a place in MAKES. */
  make(make) {
    const { material: m } = this.badge, old = m.map;
    m.map = this.paintBadge(make);
    old.dispose();
  }
  /** The number that the others see on the roof: «Ποιο ταξί είμαι;» is what drivers asked each other. On the meter while nobody is in the back, and on the card. */
  carry(licence) {
    if (!this.card || licence === this.licence) return;
    this.licence = licence;
    this.wears();
    const { c, g, t } = this.card;
    (c.width = 512), (c.height = 330); // it was let go of when the graphics card had it
    this.paintCard(g, licence), (spent(t).needsUpdate = true);
    if (!this.metered) this.drawMeter();
  }
  paintCard(g, licence = '') {
    g.fillStyle = '#f3efe2';
    g.fillRect(0, 0, 512, 330);
    g.fillStyle = '#1b4a97';
    g.fillRect(0, 0, 512, 76);
    g.fillStyle = '#fff';
    g.font = '700 62px Arial';
    g.fillText(`ΤΑΞΙ ${licence}`, 24, 60);
    g.fillStyle = '#b9b2a2';
    g.fillRect(24, 88, 120, 150);
    g.fillStyle = '#6d5a49';
    g.beginPath();
    g.arc(84, 145, 34, 0, 7);
    g.fill();
    g.fillRect(40, 186, 88, 52);
    g.fillStyle = '#26241f';
    g.font = '600 25px Arial';
    ['ΣΗΜΑΙΑ  1,80 €', 'ΤΑΡΙΦΑ 1  0,90 €/χλμ', 'ΤΑΡΙΦΑ 2  1,25 €/χλμ', 'ΕΛΑΧΙΣΤΟ  4,00 €'].forEach((t, i) => coins(g, t, 168, 116 + i * 40));
    g.fillStyle = '#8b8472';
    g.font = '500 20px Arial';
    g.fillText(LOOK.town, 24, 292);
  }

  paintBan(g) {
    g.fillStyle = '#d9d3bf';
    g.fillRect(0, 0, 768, 256);
    g.lineCap = 'round';
    g.strokeStyle = '#4b4a46'; // the cigarette and its smoke
    g.fillStyle = '#4b4a46';
    g.fillRect(66, 138, 92, 17);
    g.fillRect(163, 138, 14, 17);
    g.lineWidth = 7;
    g.beginPath();
    g.moveTo(170, 122), g.bezierCurveTo(168, 98, 142, 108, 146, 78);
    g.stroke();
    g.strokeStyle = '#b4574a';
    g.lineWidth = 21;
    g.beginPath();
    g.arc(124, 128, 92, 0, 7);
    g.moveTo(61, 65), g.lineTo(187, 191);
    g.stroke();
    g.fillStyle = '#5a5650';
    g.textAlign = 'center';
    g.font = '700 63px Arial';
    g.fillText('ΑΠΑΓΟΡΕΥΕΤΑΙ', 492, 112, 490);
    g.fillText('ΤΟ ΚΑΠΝΙΣΜΑ', 492, 190, 490);
    // sun, a thumb, and somebody who tried to peel it off
    for (let i = 0; i < 260; i++) {
      g.fillStyle = `rgba(233,226,205,${0.05 + 0.12 * Math.abs(Math.sin(i * 7.3))})`;
      g.fillRect(768 * Math.abs(Math.sin(i * 12.9)), 256 * Math.abs(Math.sin(i * 4.1)), 3 + 40 * Math.abs(Math.sin(i * 2.7)), 1.5);
    }
    g.fillStyle = '#26272a';
    g.beginPath();
    g.moveTo(768, 256), g.lineTo(716, 256), g.lineTo(738, 236), g.lineTo(742, 222), g.lineTo(768, 206);
    g.fill();
  }

  drawMeter(fare, tariff, on) {
    const { g, t } = this.meter, { licence } = this;
    this.metered = !!on;
    g.fillStyle = '#070303';
    g.fillRect(0, 0, 1024, 352);
    if (on) {
      digits(g, fare.toFixed(2), 930, 96, 196, '#ff4320');
      g.fillStyle = '#ff6a45';
      g.font = '700 38px Arial';
      coins(g, '€', 945, 130);
      g.fillText('ΤΑΡΙΦΑ', 40, 62);
      digits(g, String(tariff), 100, 100, 82, '#ff4320');
    } else {
      g.fillStyle = '#3fe07a';
      g.font = '700 138px Arial';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText('ΕΛΕΥΘΕΡΟ', 512, licence ? 122 : 184);
      if (licence) (g.font = '700 108px Arial'), g.fillText(`ΤΑΞΙ ${licence}`, 512, 268);
      g.textAlign = 'left';
      g.textBaseline = 'alphabetic';
    }
    t.needsUpdate = true;
  }

  /** st: { name, fm }, for the cassette and what has no frequency { name, by }, or null; state 'tuning' while the stream is on its way, 'ad' during an advert. volume: from 0 to 10, on the display and on its knob. */
  drawRadio(st, state, volume = 7) {
    this.volume.rotation.z = 2.4 - volume * 0.48;
    this.radioSays = [st, state, volume];
    const { g, t } = this.radio, { ground, ink, dim, off } = this.face.radio;
    g.fillStyle = st ? ground : off;
    g.fillRect(0, 0, 640, 160);
    g.fillStyle = st ? ink : dim;
    g.textAlign = 'left';
    g.font = '600 58px Arial';
    g.fillText(!st ? 'ΚΛΕΙΣΤΟ' : state === 'ad' ? 'ΔΙΑΦΗΜΙΣΗ' : st.name, 28, 72);
    if (st) {
      g.font = '600 38px Arial';
      g.fillText(st.by || `FM ${st.fm}`, 28, 130);
      g.textAlign = 'right';
      g.font = '600 26px Arial';
      if (state === 'tuning') g.fillText('ΣΥΝΤΟΝΙΣΜΟΣ…', 612, 128);
      else for (let i = 0; i < 10; i++) {
        const h = 10 + i * 4.6;
        g.fillStyle = i < volume ? ink : dim;
        g.fillRect(452 + i * 16, 130 - h, 10, h);
      }
      g.textAlign = 'left';
    }
    t.needsUpdate = true;
  }

  /** The needles move every frame; the printed face is redrawn only when its text changes. */
  drawDials(speed, rpm, tank, flags) {
    const { shown, low, finer } = tank, { lamps, paint, more } = this.face, dials = CITY.miles ? this.face.dials.map(miles) : this.face.dials, [h, m] = flags.clock.split(':').map(Number);
    if (flags.clock !== this.watched) this.watch.set((this.watched = flags.clock));
    if (paint) return paint(speed, rpm, tank, flags); // a car that has no dials
    const says = { revs: rpm, speed: CITY.miles ? speed / 1.609 : speed, fuel: shown, hour: (h % 12) + m / 60, minute: m };
    this.needles.forEach((needle, i) => { const { what, from, span, max } = dials[i]; const a = from + span * Math.min(says[what] / max, 1); needle.rotation.z = turn() < 0 ? Math.PI + a : -a; }); // the picture under them is turned round (side.js)
    const info = [flags.gear, flags.clock, Math.round(shown * 40), low, finer].join();
    if (info !== this.infoKey) (this.infoKey = info), this.drawInfo(flags, shown, low, finer);
    const key = [flags.lights, flags.brake, more && Math.round(shown * 10)].join();
    if (key === this.dialKey) return;
    this.dialKey = key;
    const { g, t } = this.dial, W = 1536, H = 640, px = W / 0.336;
    g.fillStyle = '#070809';
    g.fillRect(0, 0, W, H);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    // hidden: a second hand on a dial that is there already. inks: of its ground, from the middle out
    const face = ({ x, y, r, from, span, max, step, minor, label = '', red, reads = String, hidden, inks = ['#1d2023', '#0c0d0f', '#16181a'] }) => {
      if (hidden) return;
      const cx = W / 2 + x * px, cy = H / 2 - y * px, R = r * px, k = r / 0.056, bg = g.createRadialGradient(cx, cy, R * 0.15, cx, cy, R * 1.05);
      inks.forEach((c, i) => bg.addColorStop([0, 0.62, 1][i], c));
      g.fillStyle = bg;
      g.beginPath();
      g.arc(cx, cy, R * 1.08, 0, 7);
      g.fill();
      if (red) {
        g.strokeStyle = '#c2281a';
        g.lineWidth = 13 * k;
        g.beginPath();
        g.arc(cx, cy, R - 9 * k, from + span * (red / max), from + span);
        g.stroke();
      }
      for (let v = 0; v <= max + 1e-6; v += minor) {
        const a = from + (span * v) / max, big = Math.abs(v / step - Math.round(v / step)) < 1e-6, l = (big ? 34 : 18) * k;
        g.strokeStyle = big ? '#f2f4f5' : '#9aa2a7';
        g.lineWidth = (big ? 6 : 3) * k;
        g.beginPath();
        g.moveTo(cx + Math.cos(a) * (R - 3), cy + Math.sin(a) * (R - 3));
        g.lineTo(cx + Math.cos(a) * (R - 3 - l), cy + Math.sin(a) * (R - 3 - l));
        g.stroke();
        if (!big) continue;
        g.fillStyle = '#f2f4f5';
        g.font = `600 ${(max > 20 ? 34 : 42) * k}px "Helvetica Neue", Arial`;
        g.fillText(reads(v), cx + Math.cos(a) * (R - 66 * k), cy + Math.sin(a) * (R - 66 * k));
      }
      g.fillStyle = '#9aa2a7';
      g.font = `500 ${24 * k}px "Helvetica Neue", Arial`;
      g.fillText(label, cx, cy + R * 0.62);
    };
    dials.forEach(face);
    more?.(g, W / 2, H / 2, px, shown); // what this car has besides
    const lx = W / 2 + lamps[0] * px, ly = H / 2 - lamps[1] * px;
    if (flags.lights) {
      g.fillStyle = '#36d67c';
      g.strokeStyle = '#36d67c';
      g.lineWidth = 6;
      g.beginPath();
      g.arc(lx - 34, ly, 19, -1.57, 1.57);
      g.fill();
      for (const y of [-14, 0, 14]) g.beginPath(), g.moveTo(lx - 46, ly + y), g.lineTo(lx - 74, ly + y + 5), g.stroke();
    }
    if (flags.brake) {
      g.strokeStyle = g.fillStyle = '#ff3a28';
      g.lineWidth = 6;
      g.beginPath();
      g.arc(lx + 42, ly, 24, 0, 7);
      g.stroke();
      g.font = '700 32px Arial';
      g.fillText('P', lx + 43, ly + 2);
    }
    t.needsUpdate = true;
  }

  /** The gear, the clock, and how much petrol there is, from 0 to 1: a bar beside a pump, which is the lamp as well. low: that is on. finer: there is some of the finer sort in it. */
  drawInfo({ gear, clock }, fuel, low, finer) {
    const { g, t } = this.info, text = (s, x, y, font, colour) => ((g.font = `${font} "Helvetica Neue", Arial`), (g.fillStyle = colour), g.fillText(s, x, y));
    g.clearRect(0, 0, 172, 268);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = '#0b1116';
    g.beginPath();
    g.roundRect(0, 0, 172, 268, 12);
    g.fill();
    const n = /^\d/.test(gear) ? gear[0] : gear, up = gear.at(-1) === '▲'; // changed by hand: larger, and with an arrow when it is time to
    text(n, n === gear ? 86 : 66, 54, `600 ${n.length < 2 ? 92 : 76}px`, '#e9f1f5');
    if (n !== gear) (g.fillStyle = '#ffb000'), g.beginPath(), g.moveTo(108, up ? 66 : 42), g.lineTo(148, up ? 66 : 42), g.lineTo(128, up ? 34 : 74), g.fill();
    text(clock, 86, 120, '500 44px', '#e9f1f5');
    text(`${(LOOK.degrees?.[new Date().getMonth()] ?? 21.5).toFixed(1).replace('.', ',')} °C`, 86, 160, '500 24px', '#87939a');
    const ink = low ? '#ffb000' : finer ? '#4fd08a' : '#c3ccd1';
    g.fillStyle = g.strokeStyle = ink;
    g.fillRect(14, 196, 26, 42), g.fillRect(9, 240, 36, 6);
    g.fillStyle = '#0b1116', g.fillRect(19, 202, 16, 12);
    g.lineWidth = 4, g.beginPath(), g.moveTo(40, 220), g.lineTo(46, 220), g.lineTo(46, 234), g.lineTo(53, 234), g.lineTo(53, 208), g.lineTo(44, 199), g.stroke();
    g.fillStyle = '#263138', g.fillRect(64, 204, 98, 32);
    g.fillStyle = ink, g.fillRect(64, 204, 98 * fuel, 32);
    g.fillStyle = '#0b1116';
    for (const k of [1, 2, 3]) g.fillRect(64 + k * 24.5 - 1.5, 204, 3, 32);
    t.needsUpdate = true;
  }

  /** The right hand is off the wheel. */
  get rightBusy() {
    return !!((this.crosser?.on && this.crosser.k) || this.drinker?.on || this.eaters.some((e) => e.on) || this.tuning?.on || this.palms?.[1].on);
  }
  get leftBusy() {
    return !!(this.smoker?.on || this.palms?.[0].on || (this.crosser?.on && !this.crosser.k));
  }
  /** The right arm lies right across the seat beside the driver, and whoever chooses a cover for it wants to see it. */
  tuck(away) {
    if (this.arms[1].visible === !away) return;
    this.arms[1].visible = this.hands[1].visible = !away;
    if (this.furs) this.furs[1].visible = !away && this.woman;
  }
  /** After a hand has moved. */
  poseArms(from = 0, to = 2) {
    for (let k = from; k < to; k++) this.sleeves[k].pose(this.hands[k].userData.wrist);
  }

  /** s: car state for this frame. */
  update(dt, s, sky) {
    const T = this.tmp;
    this.camera.updateMatrixWorld();
    this.mat.paint.userData.car.value.multiplyMatrices(this.view.camera.matrixWorld, this.camera.matrixWorldInverse);
    this.wheel.rotation.z = -s.wheelAngle;
    // past half a turn the hands let the rim slide through
    this.grip.rotation.z = -Math.tanh(s.wheelAngle * 0.8) * 0.62;
    this.column.updateWorldMatrix(true, true);
    if (Math.abs(s.wheelAngle - (this.posed ?? 9)) > 0.002) (this.posed = s.wheelAngle), this.poseArms(this.leftBusy ? 1 : 0, this.rightBusy ? 1 : 2); // a hand that is busy looks after its own sleeve
    // beads and glass eye: a small pendulum pushed around by the car. It hangs straight down, whichever way the car leans
    const w = this.swing, nose = T.v.set(1, 0, 0).applyQuaternion(s.quat).y, side = T.v.set(0, 0, 1).applyQuaternion(s.quat).y;
    w.va += (-(w.a + nose) * 62 - w.va * 1.5 - s.accel * 4.5) * dt;
    w.vb += (-(w.b - side) * 62 - w.vb * 1.5 + s.lateral * 4.5) * dt;
    w.a = THREE.MathUtils.clamp(w.a + w.va * dt, -0.9, 0.9);
    w.b = THREE.MathUtils.clamp(w.b + w.vb * dt, -0.9, 0.9);
    this.charm.rotation.set(w.b, 0, w.a);
    this.flag?.update(this.pad, w, dt);
    this.nod(dt, s);

    // wipers: phase in seconds of a cosine sweep
    const foam = this.soap.update(dt, this.swung || 0, s.speed, !s.film), period = s.rain > 0.55 || foam ? 1.15 : 1.9, drops = this.drops.update(dt, s.rain), want = drops.enough || foam;
    const rest = s.rain > 0.3 || foam ? 0 : 2.4; // pause between strokes in light rain
    if (want && !this.wipePhase) this.first = drops.age;
    if (want || this.wipePhase > 0) {
      this.wipePhase += dt;
      if (this.wipePhase >= period + rest) (this.wipePhase = want ? this.wipePhase - period - rest : 0), (this.first = 0);
    }
    this.dirt.update(s.film ? 0 : dt, { speed: s.speed, rain: s.rain, foam: this.soap.left > 0 && !this.soap.done });
    const ph = Math.min(this.wipePhase, period);
    if (this.wipePhase > 0 && this.wipePhase - dt <= 0) s.onWipe?.();
    this.wipers.pose((this.swung = (WIPE.sweep * (1 - Math.cos((ph / period) * Math.PI * 2))) / 2));
    this.glass.wiper.value.set(ph, period, Math.max(0, this.wipePhase - period) + (want ? 0 : drops.age), ph < period ? this.first : 0);

    // light: direction in car space, dimmed when a building shades the car
    const dir = T.v.copy(this.view.csm.lightDirection).negate().applyQuaternion(T.q.copy(s.quat).invert());
    this.sun.position.copy(dir).multiplyScalar(6).add(this.sun.target.position);
    const L0 = this.view.csm.lights[0];
    this.lightLevel += (s.sunlit - this.lightLevel) * Math.min(1, dt * 9);
    this.sun.color.copy(L0.color);
    this.sun.intensity = L0.intensity * this.lightLevel;
    if (this.worldEnv !== this.view.scene.environment) (this.worldEnv = this.view.scene.environment), this.refreshEnv(sky);
    this.hemi.color.copy(sky.hemi.color).lerp(sky.bounce.color, 0.55);
    this.hemi.intensity = sky.hemi.intensity * 0.16 + sky.bounce.intensity * 0.3 * (0.6 + this.lightLevel);
    this.scene.environmentIntensity = 0.95 + 0.35 * this.lightLevel;
    if (this.view.eyes) {
      // between tall houses less sky comes in through the glass
      const k = 0.16 + 0.6 * this.view.eyes.open;
      (this.hemi.intensity *= k), (this.scene.environmentIntensity *= k);
    }
    // light thrown up from seats, dashboard and street reaches the lining, which looks down at all of it
    this.mat.roof.envMapIntensity = this.scene.environmentIntensity * 1.6;
    this.mat.roof.emissive.copy(this.envU.low.value).multiplyScalar(0.6).add(T.c.copy(this.envU.sky.value).multiplyScalar(0.4)).multiply(this.mat.roof.color).multiplyScalar(0.17 * this.scene.environmentIntensity);
    this.mat.pillar.envMapIntensity = this.scene.environmentIntensity * 1.35;
    // how bright the top of the dashboard is, for its image in the glass
    this.glass.dashLit.value.copy(this.hemi.color).multiplyScalar(2.2 * this.hemi.intensity).add(T.c.copy(this.sun.color).multiplyScalar(this.sun.intensity * Math.max(0, dir.y))).multiplyScalar(0.03 / Math.PI);
    // and how bright the sky and the sun make foam and dirt on it, or at night the lamps
    this.glass.dirtLit.value.copy(sky.hemi.color).multiplyScalar(0.95 * sky.hemi.intensity).add(T.c.copy(L0.color).multiplyScalar(0.27 * L0.intensity * this.lightLevel * Math.max(0, dir.y))).multiplyScalar(1 / Math.PI).add(T.c.setRGB(0.06, 0.05, 0.039).multiplyScalar(U.night.value));
    const n = U.night.value;
    this.dialMat.emissiveIntensity = this.infoMat.emissiveIntensity = 0.55 - 0.1 * n;
    this.needleMat.emissiveIntensity = 0.45 + 0.5 * n;
    this.stackMat.emissiveIntensity = 0.03 + 0.4 * n;
    this.arrows.forEach((m, i) => (m.visible = s.flash === BOTH || s.flash === (i ? 1 : -1)));
    this.hazardMat.visible = s.flash === BOTH;
    const { p, c, d, k } = this.glow ?? this.lamp;
    this.dashGlow.position.copy(p), this.dashGlow.color.copy(c), (this.dashGlow.distance = d), (this.dashGlow.intensity = k * n);
    this.street.intensity = n * (0.9 + 1.4 * Math.pow(0.5 + 0.5 * Math.sin(s.travel * 0.23), 6)); // street lamps sweeping past
    this.glass.sunCol.value.copy(sky.uniforms.sunCol.value).multiplyScalar(sky.uniforms.glow.value * L0.intensity * this.lightLevel);
    this.glass.sunView.value.copy(sky.sun).transformDirection(this.view.camera.matrixWorldInverse);
    this.glass.speed.value = s.speed;
  }
}
