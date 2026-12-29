// The room that the garage shows: round the cab on its stage (stage.js), and round the same cab out in the city for whoever sits in it. So everything in its shader is reckoned in the room's own measures: origin on the floor where the cab stands, y up, the bench towards -z and the yard towards +z, and where the group is put, turned or raised makes no difference.
// Its light is linear, before tone mapping, as that of the street's materials. Nothing in here moves but the cab, so how much of each light gets where is reckoned once, on the processor, when the room is made: per corner for the things, and as a small picture for floor and walls, which have few corners and all the shadows.
import * as THREE from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { LEAN } from '../level.js';
import { U } from '../world/materials.js';
import { PRINT, prints } from './prints.js';

const WIDE = 14, TALL = 4.3, BACK = -4.4, FRONT = 13.4, DEEP = FRONT - BACK, MID = (FRONT + BACK) / 2;
/** Where it hangs, over the bonnet. */
const LAMP = [0.4, 3.05, 0.5];
/** The battens on the ceiling stand in two rows of three, so that the shader finds the nearest without looking through a list. */
const TUBES = { x: 2.5, y: 3.74, z: -2.1, step: 5.6, half: 0.72 };
const OVER = [-0.4, 2.72, BACK + 0.2, 0.6]; // the one over the bench: x, y, z and half its length
const DOOR = { half: 2.2, top: 2.95 }, PANES = [[-3.1, 3.25], [3.1, 3.25]].map(([x, y]) => ({ x, y, half: 0.95, high: 0.42 }));
const THING = 0, FLOOR = 1, WALL = 2, GLOW = 3, PAPER = 4, METAL = 5, TYRE = 6, SLATS = 7, YARD = 8, WOOD = 9, HOLES = 10;
const MAP = 256, FAR = 4; // the picture of the light on floor and walls, and the most light that fits into a byte
/** Which part of that picture is whose, in its dots: x, y, width, height. */
const FACE = { floor: [0, 0, 112, 146], left: [114, 0, 140, 36], right: [114, 38, 140, 36], back: [114, 76, 112, 36], front: [114, 114, 112, 36], top: [114, 152, 100, 100] };
/** From a place on one of them to where it is in its part, 0 to 1, and back. */
const LIES = {
  floor: [(x, y, z) => [x / WIDE + 0.5, (z - BACK) / DEEP], (u, v) => [(u - 0.5) * WIDE, 0, BACK + v * DEEP], [0, 1, 0]],
  top: [(x, y, z) => [x / WIDE + 0.5, (z - BACK) / DEEP], (u, v) => [(u - 0.5) * WIDE, TALL, BACK + v * DEEP], [0, -1, 0]],
  left: [(x, y, z) => [(z - BACK) / DEEP, y / TALL], (u, v) => [-WIDE / 2, v * TALL, BACK + u * DEEP], [1, 0, 0]],
  right: [(x, y, z) => [(z - BACK) / DEEP, y / TALL], (u, v) => [WIDE / 2, v * TALL, BACK + u * DEEP], [-1, 0, 0]],
  back: [(x, y) => [x / WIDE + 0.5, y / TALL], (u, v) => [(u - 0.5) * WIDE, v * TALL, BACK], [0, 0, 1]],
  front: [(x, y) => [x / WIDE + 0.5, y / TALL], (u, v) => [(u - 0.5) * WIDE, v * TALL, FRONT], [0, 0, -1]],
};
const { PI, abs, cos, hypot, max, min, sin, sqrt } = Math;

const RED = [0.25, 0.022, 0.018], BLUE = [0.025, 0.07, 0.2], BLACK = [0.018, 0.018, 0.02], STEEL = [0.42, 0.43, 0.45], GREY = [0.17, 0.18, 0.18], GREEN = [0.05, 0.13, 0.1], CREAM = [0.44, 0.395, 0.315], RUBBER = [0.028, 0.028, 0.03], TIMBER = [0.23, 0.14, 0.075], CARD = [0.34, 0.225, 0.125];

/** Puts things together: every shape goes in with what it is made of, where the pen stands. */
class Kit {
  constructor(lean) { Object.assign(this, { lean, pen: new THREE.Matrix4(), parts: [], solids: [], count: 0, tris: 0, seed: 7 }); }
  any(a = 0, b = 1) { return (this.seed = (this.seed * 16807) % 2147483647), a + (b - a) * (this.seed / 2147483647); }
  /** Without what one only sees from near: on small machines, and wherever neither the stage nor the driver gets close. */
  get plain() { const [x, , z] = this.pen.elements.slice(12); return this.lean || hypot(x, z) > 6.4; }
  round(n) { return this.lean ? max(5, Math.round(n * 0.4)) : this.plain ? max(6, Math.round(n * 0.75)) : n; }
  /** What draw makes stands there, turned by yaw; its own +z is to the front. */
  at(x, y, z, yaw, draw, lean = 0, roll = 0) {
    const was = this.pen;
    this.pen = was.clone().multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(lean, yaw, roll, 'YXZ')).setPosition(x, y, z));
    draw(), (this.pen = was);
  }
  add(g, tone, { is = THING, gloss = 0.25, print } = {}) {
    if (!g.index) { const was = g; (g = mergeVertices(g)), was.dispose(); }
    g.applyMatrix4(this.pen);
    if (print) {
      const [x, y, w, h] = PRINT[print], { uv } = g.attributes, e = 0.02; // e: away from the neighbours, which the smaller versions of the picture run into
      for (let i = 0; i < uv.count; i++) uv.setXY(i, (x + e + uv.getX(i) * (w - 2 * e)) / 16, 1 - (y + e + (1 - uv.getY(i)) * (h - 2 * e)) / 8);
    }
    this.parts.push({ g, tone, is, gloss }), (this.count += g.attributes.position.count), (this.tris += g.index.count / 3);
  }
  /** It keeps the light off what is behind it. Reckoned as an upright box, whatever its shape. */
  solid(w, h, d, x, y, z) {
    const b = new THREE.Box3(new THREE.Vector3(x - w / 2, y - h / 2, z - d / 2), new THREE.Vector3(x + w / 2, y + h / 2, z + d / 2)).applyMatrix4(this.pen);
    this.solids.push([b.min.x, b.min.y, b.min.z, b.max.x, b.max.y, b.max.z]);
  }
  /** A box with its edges taken off by r: no edge of a real thing is sharp, and it is there that it catches the light. */
  box(w, h, d, x, y, z, tone, o = {}) {
    const r = this.plain ? 0 : min(o.r ?? 0.006, w / 3, h / 3, d / 3);
    let g;
    if (!r) g = new THREE.BoxGeometry(w, h, d);
    else {
      const half = [w / 2, h / 2, d / 2], pos = [], nor = [], idx = [], id = (c, a) => c * 3 + a, bit = (c, a) => ((c >> a) & 1 ? 1 : -1);
      for (let c = 0; c < 8; c++) for (let a = 0; a < 3; a++) for (let j = 0; j < 3; j++) pos.push(bit(c, j) * (half[j] - (j === a ? 0 : r))), nor.push(j === a ? bit(c, a) : 0);
      const tri = (a, b, c) => { // turned outwards
        const [p, q, s] = [a, b, c].map((i) => new THREE.Vector3().fromArray(pos, i * 3)), out = q.clone().sub(p).cross(s.clone().sub(p)).dot(p.clone().add(q).add(s));
        idx.push(a, ...(out > 0 ? [b, c] : [c, b]));
      }, quad = (a, b, c, e) => { tri(a, b, c), tri(b, e, c); };
      for (let a = 0; a < 3; a++) {
        const [b, c] = [1 << (a + 1) % 3, 1 << (a + 2) % 3];
        for (const s of [0, 1 << a]) quad(id(s, a), id(s | b, a), id(s | c, a), id(s | b | c, a));
        for (const s of [0, b, c, b | c]) quad(id(s, (a + 1) % 3), id(s | (1 << a), (a + 1) % 3), id(s, (a + 2) % 3), id(s | (1 << a), (a + 2) % 3)); // the edges along a
      }
      for (let c = 0; c < 8; c++) tri(id(c, 0), id(c, 1), id(c, 2));
      g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)).setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)).setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(48), 2)).setIndex(idx);
    }
    this.add(g.translate(x, y, z), tone, o);
    if (o.solid ?? (w > 0.12) + (h > 0.12) + (d > 0.12) > 1) this.solid(w, h, d, x, y, z);
  }
  /** Standing up, or along: 'x' or 'z'. */
  cyl(r, h, x, y, z, tone, o = {}) {
    const g = new THREE.CylinderGeometry(o.top ?? r, r, h, this.round(o.n ?? 16), 1, !!o.open);
    if (o.along === 'x') g.rotateZ(-PI / 2);
    if (o.along === 'z') g.rotateX(PI / 2);
    this.add(g.translate(x, y, z), tone, o);
    if (o.solid ?? r > 0.09) this.solid(...(o.along === 'x' ? [h, r * 1.8, r * 1.8] : o.along === 'z' ? [r * 1.8, r * 1.8, h] : [r * 1.8, h, r * 1.8]), x, y, z);
  }
  /** Turned on a lathe: [radius, height] from below. */
  turned(points, x, y, z, tone, o = {}) {
    const g = new THREE.LatheGeometry(points.map((p) => new THREE.Vector2(...p)), this.round(o.n ?? 20));
    if (o.along === 'x') g.rotateZ(-PI / 2);
    if (o.along === 'z') g.rotateX(PI / 2);
    this.add(g.translate(x, y, z), tone, o);
  }
  /** Pipes, cables and hoses, bent softly or, with o.sharp, at each point. */
  wire(points, r, tone, o = {}) {
    const p = points.map((q) => new THREE.Vector3(...q));
    if (o.sharp) for (let i = 1; i < p.length; i++) {
      const way = p[i].clone().sub(p[i - 1]), long = way.length();
      this.add(new THREE.CylinderGeometry(r, r, long + r, this.lean ? 5 : 8, 1, true).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), way.normalize())).translate(...p[i].clone().add(p[i - 1]).multiplyScalar(0.5)), tone, o);
    } else this.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), (this.lean ? 1 : 3) * p.length, r, this.lean ? 3 : 6), tone, o);
  }
  flat(w, h, x, y, z, tone, o = {}) { this.add(new THREE.PlaneGeometry(w, h).translate(x, y, z), tone, o); }
  /** Paper, tin or cloth with something on it: the picture, a plate of its own thickness behind it. */
  paper(print, w, h, x, y, z, o = {}) { this.flat(w, h, x, y, z + 0.004, [1, 1, 1], { is: PAPER, gloss: 0.1, print, ...o }); }
  /** Cut out of a plate, t thick: an outline in metres. */
  cut(points, t, x, y, z, tone, o = {}) {
    const s = new THREE.Shape(points.map((p) => new THREE.Vector2(...p)));
    for (const [a, b, r] of o.holes || []) s.holes.push(new THREE.Path().absarc(a, b, r, 0, 2 * PI, true));
    this.add((t ? new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: this.lean ? 3 : 6 }) : new THREE.ShapeGeometry(s, this.round(8))).rotateZ(o.roll || 0).translate(x, y, z), tone, o);
  }
}

const PLAIN = [[0.198, -0.085], [0.275, -0.102], [0.313, -0.065], [0.313, 0.065], [0.275, 0.102], [0.198, 0.085]], TREAD = [[0.198, -0.085], [0.236, -0.1], [0.285, -0.102], [0.307, -0.084], [0.315, -0.055], [0.315, 0.055], [0.307, 0.084], [0.285, 0.102], [0.236, 0.1], [0.198, 0.085]];
/** Lying on its side, its middle at x, y, z; along: 'x' or 'z' when it stands. rim: 0 none, 1 plain steel, 2 cast. */
function tyre(k, x, y, z, along, rim = 0) {
  const p = k.plain ? PLAIN : TREAD;
  k.turned([...p, p[0]], x, y, z, RUBBER, { is: TYRE, gloss: 0.12, along, n: 22 });
  k.solid(...(along === 'x' ? [0.2, 0.5, 0.5] : along === 'z' ? [0.5, 0.5, 0.2] : [0.5, 0.2, 0.5]), x, y, z);
  if (rim) k.turned([[0.198, -0.08], [0.17, -0.02], [0.13, 0.02], [0.07, 0.03], [0.055, 0.055], [0, 0.058]], x, y, z, rim > 1 ? [0.5, 0.5, 0.52] : [0.2, 0.2, 0.21], { is: METAL, gloss: 0.5, along, n: 24 });
}
/** Combination spanner: a ring below, a jaw above. */
function spanner(k, x, y, z, long, tone = STEEL) {
  const w = long * 0.045, r = long * 0.085, a = [];
  const N = k.lean ? 4 : 8;
  for (let i = 0; i <= N; i++) { const t = PI * 0.62 + (i / N) * PI * 1.76; a.push([sin(t) * r, cos(t) * r]); }
  const jaw = [[w, -r * 1.2], [r * 1.15, -r * 0.1], [r * 0.95, r * 1.1], [r * 0.45, r * 1.05], [r * 0.45, r * 0.1], [-r * 0.45, r * 0.1], [-r * 0.45, r * 1.05], [-r * 0.95, r * 1.1], [-r * 1.15, -r * 0.1], [-w, -r * 1.2]];
  k.cut([...jaw.map(([p, q]) => [p, q + long / 2]), [-w, r - long / 2], ...a.slice(1, -1).map(([p, q]) => [p, q - long / 2]).reverse(), [w, r - long / 2]].reverse(), 0.008, x, y, z, tone, { is: METAL, gloss: 0.7, holes: k.lean ? [] : [[0, -long / 2, r * 0.55]] });
}
/** The board over the bench, with everything a hand reaches for. Its middle is where the pen stands. */
function board(k) {
  const W = 2.7, H = 1.02, z = 0.03, shade = (draw) => { // what hangs there keeps the light of the batten off the board, too finely for the corners of anything
    draw(0);
    if (k.lean) return;
    const from = k.parts.length;
    draw(1);
    for (const p of k.parts.slice(from)) {
      const { position } = p.g.attributes, inv = k.pen.clone().invert(), v = new THREE.Vector3();
      for (let i = 0; i < position.count; i++) v.fromBufferAttribute(position, i).applyMatrix4(inv), v.set(v.x + 0.004 + (v.z - z) * 0.2, v.y - 0.012 - (v.z - z) * 0.7, z + 0.0015), v.applyMatrix4(k.pen), position.setXYZ(i, v.x, v.y, v.z);
      (p.tone = [0.03, 0.026, 0.021]), (p.is = THING), (p.gloss = 0);
    }
  };
  k.box(W, H, 0.02, 0, 0, z - 0.011, [0.23, 0.195, 0.145], { is: HOLES, gloss: 0.1 });
  for (const s of [1, -1]) k.box(W + 0.06, 0.035, 0.03, 0, s * H / 2, z - 0.012, TIMBER, { is: WOOD }), k.box(0.035, H, 0.03, s * W / 2, 0, z - 0.012, TIMBER, { is: WOOD });
  shade(() => { for (let i = 0; i < 9; i++) spanner(k, -1.24 + i * 0.082, 0.34 - i * 0.012, z + 0.012, 0.29 - i * 0.02); });
  shade(() => { for (let i = 0; i < 6; i++) k.cyl(0.013, 0.1, -0.38 + i * 0.075, 0.4, z + 0.03, [RED, [0.4, 0.22, 0.02], BLUE, BLACK, RED, GREEN][i], { n: 8, gloss: 0.5 }), k.cyl(0.0045, 0.15 - i * 0.012, -0.38 + i * 0.075, 0.28 + i * 0.006, z + 0.03, STEEL, { n: 5, is: METAL, gloss: 0.7 }); });
  shade(() => { // hammers and a mallet
    for (const [x, long, head, tone] of [[0.2, 0.3, 0.1, STEEL], [0.36, 0.34, 0.13, STEEL], [0.54, 0.3, 0.12, BLACK]]) k.cyl(0.011, long, x, 0.24, z + 0.03, TIMBER, { n: 7, is: WOOD, top: 0.014 }), tone === BLACK ? k.cyl(0.035, head, x, 0.24 + long / 2, z + 0.04, BLACK, { along: 'x', n: 12 }) : (k.box(head * 0.62, 0.034, 0.034, x - head * 0.14, 0.24 + long / 2, z + 0.034, tone, { is: METAL, gloss: 0.6 }), k.cyl(0.019, 0.03, x + head * 0.36, 0.24 + long / 2, z + 0.034, tone, { along: 'x', is: METAL, n: 10, gloss: 0.6 }));
  });
  shade(() => { // pliers and cutters: two handles that cross
    for (const [x, tone] of [[0.72, RED], [0.86, BLUE], [1.0, [0.38, 0.2, 0.02]]]) {
      for (const s of [1, -1]) k.wire([[x + s * 0.035, 0.18, z + 0.02], [x + s * 0.034, 0.25, z + 0.02], [x + s * 0.008, 0.31, z + 0.02]], 0.0085, tone, { gloss: 0.5 }), k.cut([[0, 0], [s * 0.02, 0.012], [s * 0.012, 0.07], [0, 0.085]], 0.012, x, 0.31, z + 0.014, STEEL, { is: METAL, gloss: 0.5 });
    }
  });
  shade(() => { // a hacksaw, a big adjustable, a wheel brace, a torque wrench
    k.wire([[-1.2, -0.2, z + 0.02], [-1.2, -0.12, z + 0.02], [-0.84, -0.12, z + 0.02], [-0.84, -0.2, z + 0.02]], 0.007, STEEL, { is: METAL, sharp: true }), k.box(0.36, 0.012, 0.003, -1.02, -0.2, z + 0.02, GREY, { is: METAL }), k.box(0.035, 0.12, 0.022, -0.81, -0.2, z + 0.02, RED);
    k.at(-0.62, -0.18, 0, 0, () => spanner(k, 0, 0, z + 0.012, 0.36, [0.3, 0.3, 0.32]), 0, 0.12);
    for (const a of [0.78, -0.78]) k.at(-0.28, -0.2, z + 0.03, 0, () => { k.cyl(0.0095, 0.42, 0, 0, 0, STEEL, { n: 7, is: METAL, gloss: 0.6 }); for (const s of [1, -1]) k.cyl(0.016, 0.05, 0, s * 0.2, 0, STEEL, { n: 8, is: METAL, gloss: 0.6 }); }, 0, a);
    k.at(0.2, -0.32, z + 0.03, 0, () => { k.cyl(0.012, 0.5, 0, 0, 0, STEEL, { along: 'x', n: 8, is: METAL, gloss: 0.8 }), k.cyl(0.016, 0.13, -0.24, 0, 0, BLACK, { along: 'x', n: 8 }), k.cyl(0.024, 0.035, 0.24, 0, 0.005, STEEL, { along: 'z', n: 10, is: METAL, gloss: 0.8 }); });
  });
  // belts and gaskets on hooks, two rolls of tape
  for (const [x, long, tone] of [[0.6, 0.42, BLACK], [0.68, 0.5, [0.03, 0.03, 0.035]], [0.78, 0.37, BLACK]]) shade(() => k.wire([[x, 0.07, z + 0.03], [x + 0.035, 0.03, z + 0.025], [x + 0.03, 0.05 - long, z + 0.02], [x, 0.03 - long, z + 0.02], [x - 0.03, 0.05 - long, z + 0.02], [x - 0.035, 0.03, z + 0.025], [x, 0.07, z + 0.03]], 0.007, tone, { gloss: 0.15 }));
  for (const [x, tone] of [[1.0, BLACK], [1.14, [0.45, 0.42, 0.35]], [1.02, [0.3, 0.03, 0.03]]]) k.add(new THREE.TorusGeometry(0.045, 0.014, k.lean ? 4 : 6, k.round(18)).translate(x, x === 1.02 ? -0.3 : -0.16, z + 0.02), tone);
}
/** Five litres, with a handle and a spout. */
function can(k, x, y, z, tone, print, s = 1) {
  k.box(0.17 * s, 0.24 * s, 0.09 * s, x, y + 0.12 * s, z, tone, { r: 0.014, gloss: 0.45, solid: true });
  if (!k.lean) k.box(0.08 * s, 0.03 * s, 0.045 * s, x - 0.035 * s, y + 0.255 * s, z, tone, { r: 0.01 }), k.cyl(0.018 * s, 0.035 * s, x + 0.052 * s, y + 0.257 * s, z, BLACK, { n: 8 });
  k.paper(print, 0.13 * s, 0.17 * s, x, y + 0.115 * s, z + 0.045 * s, { gloss: 0.4 });
}
function tin(k, x, y, z, r, h, tone) { k.cyl(r, h, x, y + h / 2, z, tone, { gloss: 0.5, solid: true, n: 14 }); k.plain || k.cyl(r * 1.04, 0.008, x, y + h - 0.004, z, STEEL, { is: METAL, n: 14 }); }
function carton(k, x, y, z, w, h, d, print, yaw = 0) {
  k.at(x, y, z, yaw, () => {
    k.box(w, h, d, 0, h / 2, 0, CARD.map((c) => c * k.any(0.8, 1.15)), { gloss: 0.04, r: 0, solid: true });
    k.box(0.05, 0.002, d + 0.002, 0, h, 0, [0.45, 0.36, 0.22], { solid: false, r: 0 });
    if (print) k.paper(print, min(w, h) * 0.8, min(w, h) * 0.8, 0, h / 2, d / 2);
  });
}
function battery(k, x, y, z, tone) {
  k.box(0.24, 0.16, 0.17, x, y + 0.08, z, BLACK, { gloss: 0.35, solid: true }), k.box(0.245, 0.03, 0.175, x, y + 0.172, z, tone, { gloss: 0.4 });
  if (!k.plain) for (const s of [1, -1]) k.cyl(0.011, 0.02, x + s * 0.08, y + 0.197, z + 0.04, STEEL, { n: 7, is: METAL });
}
/** Something for x0 to x1 of a shelf. */
function load(k, x0, x1, y, z, deep, room, what) {
  for (let x = x0, i = 0; x < x1 - 0.12; i++) {
    const kind = what[i % what.length];
    if (kind === 'carton') { const w = min(k.any(0.26, 0.42), x1 - x), h = min(room, k.any(0.18, 0.32)); carton(k, x + w / 2, y, z, w - 0.02, h, deep * 0.8, k.any() < 0.65 && ['boxA', 'boxB'][k.any() < 0.5 ? 0 : 1], k.any(-0.06, 0.06)), k.any() < 0.4 && room - h > 0.16 && carton(k, x + w / 2, y + h, z, w * 0.7, min(0.14, room - h - 0.02), deep * 0.6, null, k.any(-0.2, 0.2)), (x += w + 0.02); }
    else if (kind === 'can') can(k, x + 0.1, y, z + 0.06, [[0.03, 0.06, 0.16], [0.02, 0.02, 0.022], [0.3, 0.03, 0.025], [0.3, 0.3, 0.29]][Math.floor(k.any(0, 4))], k.any() < 0.5 ? 'oil' : 'oil2', min(1, room / 0.28)), (x += 0.2);
    else if (kind === 'tin') { const r = k.any(0.045, 0.075); tin(k, x + r, y, z + k.any(-0.05, 0.08), r, min(room, k.any(0.1, 0.2)), [[0.35, 0.35, 0.33], RED, BLUE, GREEN, [0.4, 0.28, 0.05]][Math.floor(k.any(0, 5))]), (x += r * 2 + 0.02); }
    else if (kind === 'battery') battery(k, x + 0.13, y, z, [RED, GREY, BLUE][i % 3]), (x += 0.28);
    else if (kind === 'part') k.at(x + 0.12, y, z, 0, () => { k.cyl(0.1, 0.05, 0, 0.026, 0, [0.16, 0.13, 0.11], { is: METAL, gloss: 0.3, n: 20 }), k.cyl(0.055, 0.09, 0, 0.09, 0, [0.2, 0.19, 0.18], { is: METAL, gloss: 0.4, n: 14 }); }), (x += 0.25); // brake discs, or what looks like them
    else x += k.any(0.1, 0.25);
  }
}
/** Slotted angles and tin shelves, its back to the wall. */
function shelves(k, w, h, d, floors, fill) {
  const tone = [0.2, 0.22, 0.23], gap = (h - 0.12) / (floors - 1);
  for (const x of [-w / 2, w / 2]) for (const z of [0.03, d]) k.box(0.035, h, 0.035, x, h / 2, z, tone, { solid: false, gloss: 0.3 });
  for (let i = 0; i < floors; i++) {
    const y = 0.12 + i * gap;
    k.box(w, 0.03, d, 0, y - 0.015, d / 2 + 0.015, tone, { solid: true, gloss: 0.3 });
    load(k, -w / 2 + 0.04, w / 2 - 0.03, y + 0.001, d / 2, d, i === floors - 1 ? 0.34 : gap - 0.06, fill[i % fill.length]);
  }
}
function vice(k) {
  k.cyl(0.075, 0.035, 0, 0.018, 0, BLUE, { n: 16, solid: true }), k.box(0.09, 0.09, 0.15, 0, 0.075, -0.02, BLUE, { r: 0.015, solid: true }), k.box(0.17, 0.075, 0.045, 0, 0.145, 0.0, BLUE, { r: 0.01 }), k.box(0.17, 0.075, 0.045, 0, 0.145, 0.085, BLUE, { r: 0.01 });
  for (const z of [0.024, 0.061]) k.box(0.165, 0.04, 0.012, 0, 0.165, z, STEEL, { is: METAL, gloss: 0.6 });
  k.box(0.06, 0.05, 0.16, 0, 0.085, 0.1, BLUE), k.cyl(0.013, 0.16, 0, 0.085, 0.24, STEEL, { along: 'z', n: 8, is: METAL, gloss: 0.7 }), k.cyl(0.007, 0.24, 0, 0.085, 0.31, STEEL, { along: 'x', n: 6, is: METAL, gloss: 0.7 });
}
function bench(k, w) {
  k.box(w, 0.07, 0.7, 0, 0.885, 0.37, TIMBER, { is: WOOD, gloss: 0.18 }), k.box(w - 0.1, 0.03, 0.55, 0, 0.28, 0.33, TIMBER, { is: WOOD });
  for (const s of [-1, 0, 1]) for (const z of [0.08, 0.64]) k.box(0.06, 0.85, 0.06, s * (w / 2 - 0.08), 0.425, z, GREEN, { gloss: 0.35 });
  k.box(w - 0.1, 0.06, 0.03, 0, 0.82, 0.66, GREEN);
  for (const x of [w / 4 - 0.05]) k.box(0.62, 0.17, 0.5, x, 0.755, 0.42, GREY, { gloss: 0.3 }), k.box(0.58, 0.13, 0.015, x, 0.755, 0.678, [0.2, 0.21, 0.21], { gloss: 0.35 }), k.box(0.18, 0.018, 0.025, x, 0.77, 0.695, STEEL, { is: METAL });
  load(k, -w / 2 + 0.15, -0.12, 0.296, 0.3, 0.45, 0.4, ['carton', 'tin', 'can', 'carton']), load(k, 0.12, w / 2 - 0.12, 0.296, 0.3, 0.45, 0.34, ['battery', 'battery', 'tin', 'part', 'carton']);
  k.at(-w / 2 + 0.42, 0.92, 0.5, 0.15, () => vice(k));
  // what was put down there and never put away
  k.at(0.1, 0.92, 0.4, 0.2, () => { k.box(0.42, 0.13, 0.2, 0, 0.066, 0, RED, { r: 0.012, gloss: 0.5, solid: true }), k.box(0.42, 0.04, 0.2, 0, 0.155, 0, RED, { r: 0.018, gloss: 0.5 }), k.wire([[-0.1, 0.17, 0], [-0.1, 0.215, 0], [0.1, 0.215, 0], [0.1, 0.17, 0]], 0.008, BLACK, { sharp: true }), k.box(0.03, 0.04, 0.01, 0.12, 0.135, 0.102, STEEL, { is: METAL }); });
  can(k, 0.52, 0.92, 0.3, BLACK, 'oil'), can(k, 0.7, 0.92, 0.24, [0.3, 0.3, 0.29], 'oil2'), tin(k, 0.95, 0.92, 0.3, 0.055, 0.12, [0.35, 0.33, 0.3]), tin(k, 1.08, 0.92, 0.36, 0.045, 0.1, RED), part(k, w / 2 - 0.35, 0.92, 0.42);
  // a cold coffee, as in every one of them
  k.cyl(0.032, 0.12, -0.38, 0.98, 0.52, [0.28, 0.19, 0.12], { n: 12, top: 0.042, gloss: 0.7 }), k.cyl(0.043, 0.014, -0.38, 1.043, 0.52, [0.6, 0.58, 0.54], { n: 12, gloss: 0.6 }), k.cyl(0.004, 0.12, -0.37, 1.09, 0.52, GREEN, { n: 5 });
  k.lean || k.box(0.26, 0.018, 0.17, -0.65, 0.93, 0.6, [0.2, 0.05, 0.045], { r: 0.008, gloss: 0 }); // a rag
}
/** An alternator, more or less. */
function part(k, x, y, z) { k.at(x, y + 0.075, z, 0.5, () => { k.cyl(0.072, 0.11, 0, 0, 0, [0.33, 0.33, 0.33], { along: 'x', is: METAL, gloss: 0.4, solid: true }), k.cyl(0.05, 0.03, 0.08, 0, 0, STEEL, { along: 'x', is: METAL }), k.cyl(0.05, 0.05, -0.07, 0, 0, BLACK, { along: 'x' }); }); }
function chest(k) {
  k.box(0.78, 0.86, 0.48, 0, 0.56, 0.3, RED, { r: 0.014, gloss: 0.6 }), k.box(0.8, 0.03, 0.5, 0, 1.0, 0.3, BLACK, { gloss: 0.15, r: 0.012 });
  let y = 0.93;
  for (const h of [0.075, 0.075, 0.075, 0.1, 0.1, 0.14, 0.17]) (y -= h / 2), k.box(0.7, h - 0.012, 0.02, 0, y, 0.545, RED, { r: 0.007, gloss: 0.65 }), k.box(0.62, 0.014, 0.022, 0, y + h / 2 - 0.022, 0.562, STEEL, { is: METAL, gloss: 0.7, r: 0.005 }), (y -= h / 2);
  for (const sx of [1, -1]) for (const z of [0.12, 0.48]) k.cyl(0.055, 0.035, sx * 0.31, 0.055, z, BLACK, { along: 'x', n: 14 }), k.box(0.05, 0.05, 0.07, sx * 0.31, 0.11, z, GREY);
  k.wire([[0.4, 0.93, 0.14], [0.45, 0.93, 0.14], [0.45, 0.93, 0.46], [0.4, 0.93, 0.46]], 0.011, STEEL, { is: METAL, gloss: 0.7, sharp: true });
  k.box(0.34, 0.05, 0.22, -0.14, 1.04, 0.3, [0.03, 0.035, 0.04], { r: 0.01, solid: true }); // a case of sockets, open
  for (let i = 0; i < (k.lean ? 0 : 7); i++) k.cyl(0.011 + i * 0.0012, 0.03, -0.27 + i * 0.043, 1.075, 0.33, STEEL, { n: 8, is: METAL, gloss: 0.8 });
  tin(k, 0.2, 1.015, 0.22, 0.03, 0.19, [0.04, 0.12, 0.3]), tin(k, 0.28, 1.015, 0.25, 0.03, 0.21, [0.35, 0.05, 0.03]);
}
function rack(k) { // tyres side by side on two tubes, twice
  for (const [y, n, rim] of [[0.42, 8, 0], [1.2, 7, 1]]) {
    for (const z of [0.16, 0.5]) k.cyl(0.018, 1.9, 0, y - 0.27, z, GREY, { along: 'x', n: 8, gloss: 0.4 });
    for (let i = 0; i < n; i++) tyre(k, -0.8 + i * 0.222 + k.any(-0.006, 0.006), y + 0.01, 0.335 + k.any(-0.008, 0.008), 'x', rim && i % 3 === 1 ? 1 : 0);
  }
  for (const x of [-0.95, 0.95]) for (const z of [0.05, 0.6]) k.box(0.04, 1.55, 0.04, x, 0.775, z, GREY, { gloss: 0.4 }), z < 0.1 && k.box(0.03, 0.03, 0.56, x, 0.15, 0.32, GREY), z < 0.1 && k.box(0.03, 0.03, 0.56, x, 0.93, 0.32, GREY);
}
function compressor(k) {
  const tone = [0.26, 0.03, 0.022];
  k.turned([[0, -0.52], [0.1, -0.51], [0.175, -0.46], [0.2, -0.4], [0.2, 0.4], [0.175, 0.46], [0.1, 0.51], [0, 0.52]], 0, 0.4, 0.3, tone, { along: 'x', gloss: 0.55, n: 24 }), k.solid(1, 0.36, 0.36, 0, 0.4, 0.3);
  k.box(0.6, 0.025, 0.24, 0, 0.61, 0.3, tone);
  for (const z of [0.12, 0.48]) k.cyl(0.11, 0.045, -0.36, 0.11, z, BLACK, { along: 'z', n: 18 }), k.cyl(0.05, 0.05, -0.36, 0.11, z, GREY, { along: 'z', n: 10 });
  k.box(0.04, 0.2, 0.26, 0.36, 0.1, 0.3, tone), k.cyl(0.095, 0.24, 0.16, 0.73, 0.28, GREY, { along: 'x', gloss: 0.4 });
  k.box(0.17, 0.12, 0.15, -0.17, 0.68, 0.28, [0.1, 0.1, 0.11], { is: METAL });
  for (let i = 0; i < 6; i++) k.box(0.18, 0.012, 0.17, -0.17, 0.76 + i * 0.026, 0.28, [0.28, 0.28, 0.29], { is: METAL, solid: false });
  k.cyl(0.17, 0.035, -0.14, 0.76, 0.43, BLACK, { along: 'z', n: 20, open: false }), k.cyl(0.035, 0.05, 0.1, 0.63, 0.5, STEEL, { along: 'z', n: 12, is: METAL }), k.paper('gauge', 0.06, 0.06, 0.1, 0.63, 0.525);
}
function drum(k, x, z, tone, y = 0) {
  k.turned([[0, 0], [0.285, 0], [0.292, 0.02], [0.285, 0.03], [0.285, 0.28], [0.296, 0.295], [0.285, 0.31], [0.285, 0.57], [0.296, 0.585], [0.285, 0.6], [0.285, 0.85], [0.292, 0.87], [0.28, 0.88], [0.275, 0.86], [0, 0.86]], x, y, z, tone, { gloss: 0.45, n: 22 }), k.solid(0.5, 0.86, 0.5, x, y + 0.43, z);
}
function jack(k) {
  for (const s of [1, -1]) k.cut([[-0.32, 0], [0.32, 0], [0.32, 0.05], [0.1, 0.11], [-0.24, 0.13], [-0.32, 0.09]], 0.02, 0, 0.05, s * 0.1 - 0.01, RED, { gloss: 0.5 });
  for (const [x, r] of [[0.27, 0.05], [-0.27, 0.04]]) for (const s of [1, -1]) k.cyl(r, 0.035, x, r, s * 0.14, GREY, { along: 'z', is: METAL, n: 14 });
  k.box(0.4, 0.05, 0.05, 0.05, 0.17, 0, RED, { solid: false }), k.cyl(0.05, 0.03, 0.24, 0.215, 0, BLACK, { n: 14 }), k.solid(0.6, 0.12, 0.2, 0, 0.1, 0);
  k.wire([[-0.24, 0.14, 0], [-0.62, 1.02, 0]], 0.014, STEEL, { is: METAL, gloss: 0.6, sharp: true }), k.at(-0.6, 0.97, 0, 0, () => k.cyl(0.02, 0.16, 0, 0, 0, BLACK, { n: 9 }), 0, 0.41);
}
function extinguisher(k) { k.turned([[0, 0], [0.07, 0], [0.075, 0.02], [0.075, 0.38], [0.055, 0.44], [0.025, 0.46], [0.02, 0.5], [0, 0.5]], 0, 0, 0.1, [0.42, 0.02, 0.015], { gloss: 0.7, n: 18 }), k.solid(0.13, 0.42, 0.13, 0, 0.22, 0.1), k.box(0.03, 0.04, 0.13, 0, 0.52, 0.13, BLACK), k.wire([[0.02, 0.5, 0.12], [0.1, 0.45, 0.12], [0.1, 0.2, 0.13], [0.09, 0.1, 0.13]], 0.009, BLACK), k.paper('danger', 0.09, 0.09, 0, 0.27, 0.174); }
/** Two posts and what hangs on them, its arms down on the floor, with room for a car between. */
function lift(k) {
  for (const s of [1, -1]) k.at(s * 1.5, 0, 0, s > 0 ? -PI / 2 : PI / 2, () => {
    k.box(0.5, 0.02, 0.44, 0, 0.01, -0.06, BLUE), k.box(0.3, 3.6, 0.04, 0, 1.82, -0.2, BLUE, { gloss: 0.45, solid: false });
    for (const e of [1, -1]) k.box(0.04, 3.6, 0.22, e * 0.14, 1.82, -0.1, BLUE, { gloss: 0.45, solid: false }), k.box(0.07, 3.6, 0.02, e * 0.11, 1.82, 0.012, BLUE, { gloss: 0.45, solid: false });
    k.solid(0.3, 3.6, 0.22, 0, 1.82, -0.11), k.cyl(0.028, 3.3, 0, 1.8, -0.1, STEEL, { is: METAL, gloss: 0.8, n: 10 });
    k.box(0.22, 0.72, 0.16, 0, 0.5, -0.03, [0.03, 0.03, 0.034], { gloss: 0.3 }), k.box(0.34, 0.12, 0.14, 0, 0.17, 0.1, [0.3, 0.2, 0.02], { gloss: 0.4 });
    for (const e of [1, -1]) k.at(e * 0.13, 0.14, 0.12, e * 0.95, () => { k.box(0.09, 0.08, 0.62, 0, 0, 0.31, BLUE, { gloss: 0.4 }), k.box(0.065, 0.06, 0.4, 0, 0, 0.72, STEEL, { is: METAL }), k.cyl(0.055, 0.05, 0, 0.055, 0.9, BLACK, { n: 14 }); });
    k.flat(0.16, 0.16, 0, 1.6, 0.0245, [1, 1, 1], { is: PAPER, print: 'danger' });
    for (let i = 0; i < 6; i++) k.at(0, 0, 0, 0, () => k.box(0.296, 0.06, 0.004, 0, 0.12 + i * 0.12, -0.222, i % 2 ? BLACK : [0.34, 0.23, 0.02], { solid: false, r: 0 }));
  });
  k.box(3.2, 0.12, 0.16, 0, 3.66, 0, BLUE, { gloss: 0.45 });
  k.at(-1.72, 1.35, 0.02, PI / 2 + PI, () => { k.box(0.2, 0.3, 0.14, 0, 0.26, 0.06, GREY, { gloss: 0.4 }), k.cyl(0.085, 0.26, 0, 0.55, 0.08, [0.24, 0.25, 0.25]), k.box(0.16, 0.24, 0.12, 0, -0.02, 0.06, BLACK), k.cyl(0.022, 0.03, 0.03, 0.3, 0.14, [0.02, 0.2, 0.05], { along: 'z', n: 10 }), k.cyl(0.028, 0.035, -0.04, 0.3, 0.14, [0.45, 0.02, 0.02], { along: 'z', n: 10 }); });
  k.wire([[-1.66, 1.4, 0.1], [-1.72, 0.7, 0.16], [-1.66, 0.2, 0.12]], 0.012, BLACK), k.wire([[-1.7, 1.9, 0], [-1.72, 2.8, 0.05], [-1.6, 3.7, 0]], 0.012, BLACK);
}
/** A car that has been waiting for its parts for years, under a sheet. Along z. */
function covered(k) {
  const L = k.lean ? 20 : 40, N = k.lean ? 14 : 28, long = 4.2, pos = [], uv = [], idx = [], roof = [[0, 0.6], [0.05, 0.78], [0.25, 0.92], [0.42, 1.36], [0.55, 1.43], [0.7, 1.38], [0.88, 1.02], [0.97, 0.94], [1, 0.72]];
  const high = (s) => { let i = 1; while (roof[i][0] < s) i++; const [a, b] = [roof[i - 1], roof[i]], t = (s - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * t * t * (3 - 2 * t); };
  for (let i = 0; i <= L; i++) {
    const s = 0.5 - 0.5 * cos((PI * i) / L), h = high(min(1, s)), w = 0.88 * (1 - abs(2 * s - 1) ** 9) ** 0.36;
    for (let j = 0; j <= N; j++) {
      // over the edge of the wings it hangs straight down, and the glass above leans inwards
      const t = (2 * j) / N - 1, e = abs(t), side = Math.sign(t), waist = min(h, 0.86), drop = max(0, (e - 0.6) / 0.4), over = min(1, e / 0.6), roofy = h - waist;
      const wheel = max(0, 1 - abs(abs(s - 0.51) - 0.32) / 0.085), hang = drop * (0.02 * sin(s * 61 + side) + 0.022 * sin(s * 37 + 2 * side) + 0.05 * wheel * (1 - abs(drop - 0.6) * 1.6));
      const up = over < 0.72 ? 1 - 0.06 * (over / 0.72) ** 2 : 0.94 * (1 - ((over - 0.72) / 0.28) ** 1.6);
      const y = drop ? waist * (1 - 0.06 * min(1, drop * 9)) * (1 - drop) : waist + roofy * up - 0.012 * sin(s * 40 + t * 9) * over;
      const x = drop ? w * (0.93 + 0.07 * min(1, drop * 5)) + (w > 0.3 ? hang + 0.05 * drop ** 6 : 0) : w * (roofy > 0.1 ? min(0.93, over < 0.72 ? over * 0.98 : 0.705 + (over - 0.72) * 0.8) : over * 0.93);
      pos.push(side * x, max(0.004, y), (s - 0.5) * long + Math.sign(s - 0.5) * drop * 0.05), uv.push(0, 0);
      if (i && j) { const q = i * (N + 1) + j; idx.push(q, q - N - 2, q - 1, q, q - N - 1, q - N - 2); }
    }
  }
  const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)).setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)).setIndex(idx);
  g.computeVertexNormals(), k.add(g, [0.15, 0.17, 0.19], { gloss: 0.04 });
  k.solid(1.6, 0.8, 4, 0, 0.45, 0), k.solid(1.3, 0.5, 1.7, 0, 1.05, 0.15);
}
/** Three lockers, one of them never shut. */
function lockers(k) {
  for (let i = 0; i < 3; i++) {
    const x = (i - 1) * 0.4, tone = [0.12, 0.15, 0.15];
    k.box(0.4, 1.8, 0.46, x, 0.95, 0.24, tone, { gloss: 0.4, r: 0.008 }), k.box(0.37, 1.72, 0.016, x, 0.95, 0.475, tone.map((c) => c * 1.15), { gloss: 0.45, solid: false }), k.box(0.02, 0.1, 0.02, x + 0.14, 1, 0.49, STEEL, { is: METAL });
    for (let j = 0; j < (k.lean ? 0 : 5); j++) k.box(0.2, 0.008, 0.004, x, 1.6 + j * 0.03, 0.484, BLACK, { r: 0 });
  }
  carton(k, -0.2, 1.85, 0.22, 0.5, 0.26, 0.36, 'boxA', 0.08), k.cyl(0.13, 0.08, 0.38, 1.89, 0.24, STEEL, { is: METAL, n: 18 });
}
/** For lifting an engine out, and the one that it lifted. */
function crane(k) {
  const tone = [0.24, 0.028, 0.02];
  for (const s of [1, -1]) k.box(0.07, 0.07, 1.3, s * 0.36, 0.12, 0.1, tone, { gloss: 0.5 }), k.cyl(0.05, 0.03, s * 0.36, 0.05, 0.7, BLACK, { along: 'x', n: 12 }), k.cyl(0.05, 0.03, s * 0.36, 0.05, -0.5, BLACK, { along: 'x', n: 12 });
  k.box(0.8, 0.07, 0.07, 0, 0.12, -0.5, tone), k.box(0.09, 1.5, 0.09, 0, 0.88, -0.5, tone, { gloss: 0.5 });
  k.at(0, 1.62, -0.5, 0, () => k.box(0.075, 0.075, 1.35, 0, 0, 0.6, tone, { gloss: 0.5 }), -0.18), k.wire([[0, 0.7, -0.44], [0, 1.68, 0.02]], 0.028, STEEL, { is: METAL, sharp: true, gloss: 0.7 });
  k.wire([[0, 1.82, 0.72], [0, 1.0, 0.72]], 0.01, STEEL, { is: METAL, sharp: true });
  k.at(0, 0.62, 0.72, 0.3, () => { const iron = [0.13, 0.12, 0.115]; k.box(0.34, 0.3, 0.5, 0, 0, 0, iron, { is: METAL, gloss: 0.3, r: 0.02 }), k.box(0.26, 0.1, 0.48, 0, 0.2, 0, [0.27, 0.27, 0.27], { is: METAL, gloss: 0.4, r: 0.02 }), k.box(0.2, 0.05, 0.44, 0, 0.27, 0, [0.03, 0.03, 0.035], { r: 0.02 }), k.box(0.24, 0.14, 0.4, 0, -0.21, 0.02, BLACK, { r: 0.03 }), k.cyl(0.1, 0.04, 0, -0.08, 0.28, STEEL, { along: 'z', is: METAL }); for (let i = 0; i < 4; i++) k.wire([[0.16, 0.1, -0.18 + i * 0.12], [0.26, 0.06, -0.18 + i * 0.12], [0.27, -0.08, -0.12 + i * 0.08]], 0.02, [0.18, 0.11, 0.07], { is: METAL }); });
}
/** What has been taken off cars: an exhaust on hooks, a door and a bonnet that lean on the wall. */
function scrap(k) {
  for (const [y, tone] of [[2.32, [0.2, 0.16, 0.13]], [2.02, [0.3, 0.3, 0.3]]]) {
    k.wire([[-1.1, y + 0.03, 0.12], [-0.5, y + 0.02, 0.12], [-0.3, y - 0.05, 0.14], [0.1, y - 0.04, 0.12], [1.15, y, 0.12]], 0.025, tone, { is: METAL, gloss: 0.3 });
    k.turned([[0.03, -0.24], [0.085, -0.21], [0.09, 0], [0.085, 0.21], [0.03, 0.24]], 0.55, y - 0.01, 0.12, tone, { along: 'x', is: METAL, gloss: 0.35, n: 16 });
    for (const x of [-0.7, 0.9]) k.box(0.025, 0.08, 0.2, x, y - 0.05, 0.09, GREY);
  }
  k.at(-0.75, 0.02, 0.36, 0, () => k.cut([[-0.5, 0], [0.42, 0], [0.52, 0.2], [0.5, 0.62], [0.3, 1.05], [-0.28, 1.08], [-0.52, 0.66]], 0.05, 0, 0, 0, [0.03, 0.05, 0.13], { gloss: 0.7, holes: [] }), -0.22);
  k.at(-0.75, 0.02, 0.36, 0, () => { k.cut([[-0.42, 0.66], [0.4, 0.66], [0.25, 1.0], [-0.25, 1.02]], 0, 0, 0, 0.056, [0.03, 0.035, 0.04], { gloss: 0.9 }), k.box(0.15, 0.025, 0.02, 0.32, 0.55, 0.06, BLACK); }, -0.22);
  k.at(0.55, 0.03, 0.42, 0, () => { k.cut([[-0.62, 0], [0.62, 0], [0.68, 0.1], [0.6, 1.0], [0.3, 1.1], [-0.3, 1.1], [-0.6, 1.0], [-0.68, 0.1]], 0.03, 0, 0, 0, [0.26, 0.27, 0.28], { gloss: 0.7 }); for (const s of [1, -1]) k.wire([[s * 0.42, 0.05, 0.035], [s * 0.3, 1.02, 0.035]], 0.008, [0.24, 0.25, 0.26], { gloss: 0.7, sharp: true }); }, -0.24);
  k.solid(2.4, 0.9, 0.2, 0, 0.46, 0.24);
}
/** One batten: a white tray, and the tube under it. */
function batten(k, half) {
  k.box(half * 2 + 0.1, 0.05, 0.13, 0, 0.055, 0, [0.5, 0.5, 0.48], { gloss: 0.3, solid: false });
  k.cyl(0.017, half * 2, 0, 0, 0, [0.9, 0.98, 1], { along: 'x', is: GLOW, gloss: 1, n: 10 });
  for (const s of [1, -1]) k.box(0.03, 0.06, 0.05, s * (half + 0.015), 0.01, 0, [0.5, 0.5, 0.48], { solid: false });
}
/** Steel sashes with bars behind old glass. */
function pane(k, { x, y, half, high }) {
  k.flat(half * 2, high * 2, x, y, BACK + 0.012, [0.62, 0.8, 0.95], { is: GLOW, gloss: 0.1 });
  for (const s of [1, -1]) k.box(half * 2 + 0.1, 0.05, 0.07, x, y + s * (high + 0.01), BACK + 0.035, GREY), k.box(0.05, high * 2 + 0.07, 0.07, x + s * (half + 0.01), y, BACK + 0.035, GREY);
  for (let i = 1; i < 4; i++) k.box(0.025, high * 2, 0.035, x - half + (i * half) / 2, y, BACK + 0.03, GREY);
  k.box(half * 2, 0.025, 0.035, x, y, BACK + 0.03, GREY), k.box(half * 2 + 0.2, 0.035, 0.12, x, y - high - 0.05, BACK + 0.06, CREAM);
}
function hose(k, tone, turns = 4) { // rolled up on a hook
  for (let i = 0; i < (k.lean ? 2 : turns); i++) k.add(new THREE.TorusGeometry(0.17 + (i % 3) * 0.012, 0.011, k.lean ? 3 : 5, k.round(24)).translate((i % 2) * 0.01, -0.17 - (i % 2) * 0.014, 0.05 + i * 0.016), tone, { gloss: 0.35 });
  k.box(0.05, 0.05, 0.14, 0, 0, 0.07, GREY), k.wire([[0.17, -0.2, 0.07], [0.2, -0.5, 0.07], [0.12, -0.72, 0.06]], 0.011, tone, { gloss: 0.35 });
}
/** A spring of red hose from the air line, stretched by its own weight. */
function spiral(k, x, y0, y1, z) {
  const p = [], n = k.lean ? 30 : 110;
  for (let i = 0; i <= n; i++) { const t = i / n, a = t * PI * 2 * (k.lean ? 6 : 13); p.push([x + cos(a) * 0.045, y0 + (y1 - y0) * t ** 1.25, z + sin(a) * 0.045]); }
  k.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map((q) => new THREE.Vector3(...q))), n, 0.008, k.lean ? 3 : 4), [0.32, 0.025, 0.018], { gloss: 0.5 });
}

function shell(k) {
  const side = (w, h, x, y, z, yaw, pitch, face, tone, is = WALL) => {
    const g = new THREE.PlaneGeometry(w, h).rotateX(pitch).rotateY(yaw).translate(x, y, z), { position, uv } = g.attributes, [px, py, pw, ph] = FACE[face];
    for (let i = 0; i < 4; i++) { const [u, v] = LIES[face][0](position.getX(i), position.getY(i), position.getZ(i)); uv.setXY(i, (px + 0.5 + u * (pw - 1)) / MAP, (py + 0.5 + v * (ph - 1)) / MAP); }
    k.add(g, tone, { is, gloss: 0.3 });
  };
  side(WIDE, DEEP, 0, 0, MID, 0, -PI / 2, 'floor', [0.27, 0.26, 0.245], FLOOR), side(WIDE, DEEP, 0, TALL, MID, 0, PI / 2, 'top', [0.33, 0.32, 0.3]);
  side(WIDE, TALL, 0, TALL / 2, BACK, 0, 0, 'back', CREAM);
  for (const s of [1, -1]) side(DEEP, TALL, (s * WIDE) / 2, TALL / 2, MID, (s * -PI) / 2, 0, s > 0 ? 'right' : 'left', CREAM);
  const { half, top } = DOOR, rest = WIDE / 2 - half;
  for (const s of [1, -1]) side(rest, TALL, s * (half + rest / 2), TALL / 2, FRONT, PI, 0, 'front', CREAM);
  side(half * 2, TALL - top, 0, (TALL + top) / 2, FRONT, PI, 0, 'front', CREAM);
  // beams from wall to wall, and what runs along them
  for (const z of [-1.2, 3.4, 8, 12]) k.box(WIDE + 0.1, 0.34, 0.28, 0, TALL - 0.13, z, [0.36, 0.35, 0.33], { gloss: 0.05, r: 0.012 });
  for (const s of [1, -1]) for (let i = 0; i < 3; i++) k.at(s * TUBES.x, TUBES.y, TUBES.z + i * TUBES.step, 0, () => { batten(k, TUBES.half); for (const e of [1, -1]) k.wire([[e * 0.5, 0.08, 0], [e * 0.5, TALL - TUBES.y, 0]], 0.004, GREY, { sharp: true }); });
  for (const s of [1, -1]) k.wire([[s * 2.5, TALL - 0.33, BACK], [s * 2.5, TALL - 0.33, FRONT]], 0.012, [0.4, 0.4, 0.38], { sharp: true });
  const [x, y, z] = LAMP;
  k.wire([[x, TALL, z], [x, y + 0.2, z]], 0.009, BLACK, { sharp: true });
  k.turned([[0.29, 0.08], [0.25, 0.14], [0.13, 0.22], [0.06, 0.27], [0.045, 0.33], [0, 0.34]], x, y, z, [0.03, 0.1, 0.075], { gloss: 0.6, n: 28 }), k.turned([[0, 0.02], [0.045, 0.035], [0.065, 0.08], [0.05, 0.13], [0.03, 0.17]], x, y, z, [1, 0.72, 0.42], { is: GLOW, gloss: 0.8, n: 14 });
  PANES.forEach((p) => pane(k, p));
}
/** The way out: a shutter that is rolled up, and a yard with the sun in it. */
function yard(k) {
  const { half, top } = DOOR, z = FRONT;
  k.cyl(0.21, half * 2 + 0.3, 0, top + 0.3, z - 0.2, [0.27, 0.29, 0.29], { along: 'x', is: SLATS, gloss: 0.4, n: 22 }), k.box(half * 2, 0.34, 0.03, 0, top - 0.09, z - 0.05, [0.27, 0.29, 0.29], { is: SLATS, gloss: 0.4 }), k.box(half * 2, 0.07, 0.05, 0, top - 0.28, z - 0.05, GREY, { is: METAL });
  for (const s of [1, -1]) k.box(0.09, top + 0.1, 0.1, s * (half + 0.03), (top + 0.1) / 2, z - 0.05, GREY, { gloss: 0.4 }), k.box(0.06, 0.45, 0.42, s * (half + 0.2), top + 0.3, z - 0.2, GREY);
  k.wire([[half + 0.22, top + 0.1, z - 0.24], [half + 0.22, 1, z - 0.24], [half + 0.27, 0.9, z - 0.24], [half + 0.27, top + 0.1, z - 0.24]], 0.006, STEEL, { is: METAL });
  const out = { is: GLOW, gloss: 0.2 };
  k.add(new THREE.PlaneGeometry(16, 9).rotateX(-PI / 2).translate(0, -0.03, z + 4.5), [0.5, 0.46, 0.4], out);
  k.at(0, 0, z + 7.5, PI, () => k.flat(16, 8, 0, 4 - 0.03, 0, [1, 1, 1], { is: YARD, print: 'yard', gloss: 0.24 }));
  for (const s of [1, -1]) k.at(s * 7, 0, z + 4.52, -s * PI / 2, () => k.flat(9, 8, 0, 4, 0, s > 0 ? [0.3, 0.29, 0.3] : [0.78, 0.72, 0.62], out));
  for (const s of [1, -1]) k.at(s * (half + 0.12), 0, z + 0.12, s > 0 ? -PI / 2 : PI / 2, () => k.flat(0.26, top + 0.1, 0, (top + 0.1) / 2, 0.11, [0.6, 0.56, 0.5], out));
}

/** All of it as one mesh. tone: the root of the colour, and how smooth it is; glow: the light of the tubes and of the day and how open the place is, all as roots of a quarter, and what it is made of (0 to 255); uv: in the prints, on floor and walls in the picture of their light, on a tyre round and across it. */
export function workshop(lean = LEAN) { return build(lean).geometry; }

function build(lean) {
  const k = new Kit(lean), L = -WIDE / 2, R = WIDE / 2;
  shell(k), yard(k);
  // the back wall, that everybody sees
  k.at(-3.55, 0, BACK, 0, () => rack(k));
  k.at(-0.4, 0, BACK, 0, () => { bench(k, 3.1), k.at(0, 1.86, 0, 0, () => board(k)); });
  k.at(OVER[0], OVER[1], OVER[2], 0, () => batten(k, OVER[3])), k.box(0.03, 0.03, 0.2, OVER[0] - 0.5, OVER[1] + 0.09, BACK + 0.1, GREY), k.box(0.03, 0.03, 0.2, OVER[0] + 0.5, OVER[1] + 0.09, BACK + 0.1, GREY);
  k.at(1.72, 0, BACK, 0, () => chest(k));
  k.at(3.05, 0, BACK, 0, () => shelves(k, 1.5, 2.05, 0.42, 5, [['battery', 'carton', 'battery'], ['part', 'part', 'carton', 'tin'], ['can', 'can', 'can', 'tin'], ['carton', 'tin', 'carton'], ['carton', 'carton', '', 'carton']]));
  k.at(0, 0, BACK, 0, () => {
    k.paper('calendar', 0.36, 0.54, 1.45, 1.75, 0), k.paper('smoke', 0.62, 0.31, 1.86, 2.3, 0.004, { gloss: 0.5 }), k.paper('flag', 0.42, 0.28, -2.2, 2.42, 0.004), k.paper('credit', 0.5, 0.25, -2.25, 1.98, 0);
    k.cyl(0.16, 0.05, 1.2, 2.62, 0.03, BLACK, { along: 'z', n: 28, solid: false }), k.paper('clock', 0.28, 0.28, 1.2, 2.62, 0.054, { gloss: 0.6 }), k.cyl(0.06, 0.012, 1.98, 1.78, 0.02, [1, 1, 1], { along: 'z', n: 20, solid: false }), k.paper('eye', 0.12, 0.12, 1.98, 1.78, 0.026, { gloss: 0.9 });
    k.wire([[1.98, 1.84, 0.02], [1.98, 1.93, 0.012]], 0.003, BLUE);
    k.paper('handoil', 0.3, 0.15, 2.7, 1.2, 0.46);
    // the air line, with a tap where it is needed, and the pipe of the cables
    k.wire([[L + 0.03, 2.2, 0.045], [-2.55, 2.2, 0.045]], 0.013, [0.05, 0.12, 0.25], { sharp: true, gloss: 0.4 }), k.wire([[-2.55, 2.2, 0.045], [-2.55, 1.3, 0.045]], 0.013, [0.05, 0.12, 0.25], { sharp: true, gloss: 0.4 }), k.wire([[-2.55, 2.2, 0.045], [-2.55, 2.95, 0.045], [2.3, 2.95, 0.045], [4.6, 2.62, 0.045], [4.6, 0.75, 0.06]], 0.013, [0.05, 0.12, 0.25], { sharp: true, gloss: 0.4 });
    k.box(0.06, 0.1, 0.07, -2.55, 1.27, 0.05, STEEL, { is: METAL }), spiral(k, -2.55, 1.22, 0.55, 0.1);
    for (const x of [0.75, 2.25]) k.wire([[x, TALL, 0.018], [x, 1.32, 0.018]], 0.009, [0.36, 0.34, 0.3], { sharp: true }), k.box(0.085, 0.085, 0.035, x, 1.29, 0.02, [0.55, 0.53, 0.48], { r: 0.01 });
  });
  k.at(4.72, 0, BACK, 0, () => compressor(k));
  k.at(6.0, 0, BACK, 0, () => { k.box(1.02, 2.12, 0.05, 0, 1.06, 0.02, GREY), k.box(0.9, 2.02, 0.03, 0, 1.03, 0.05, [0.1, 0.13, 0.13], { gloss: 0.4 }), k.box(0.12, 0.02, 0.04, -0.35, 1.02, 0.09, STEEL, { is: METAL }); k.paper('danger', 0.16, 0.16, 0, 1.6, 0.066); });
  k.at(-5.3, 0, BACK, 0, () => { for (let i = 0; i < 5; i++) tyre(k, (i % 2) * 0.03, 0.105 + i * 0.204, 0.42, null, i === 4 ? 1 : 0); tyre(k, 0.62, 0.312, 0.32, 'z', 2); });
  k.at(-6.3, 0, BACK + 0.1, 0.25, () => drum(k, 0, 0.45, BLUE));
  k.at(4.15, 0, BACK + 1.05, 0.35, () => jack(k));
  // to the left of the cab, and the lift in front of it
  k.at(L, 0, 0, PI / 2, () => {
    k.at(3.0, 0, 0, 0, () => lockers(k)), k.at(0.6, 0, 0, 0, () => shelves(k, 2.2, 1.9, 0.45, 4, [['carton', 'battery', 'carton'], ['part', 'tin', 'part', 'carton'], ['carton', 'can', 'can'], ['carton', '', 'carton']]));
    k.at(-1.5, 1.9, 0, 0, () => hose(k, [0.35, 0.03, 0.02])), k.at(-2.1, 1.9, 0, 0, () => hose(k, BLACK, 4)), k.paper('plugs', 0.62, 0.93, 1.95, 2.35, 0);
    k.at(-1.8, 0, 0, 0, () => { k.box(1.1, 0.85, 0.5, 0, 0.425, 0.27, GREY, { gloss: 0.3 }), k.box(1.16, 0.04, 0.56, 0, 0.87, 0.28, TIMBER, { is: WOOD }), part(k, -0.2, 0.89, 0.25), can(k, 0.3, 0.89, 0.25, BLUE, 'oil'); });
    k.wire([[-4, 2.55, 0.045], [4.3, 2.55, 0.045]].map(([x, y, z]) => [-x, y, z]), 0.013, [0.05, 0.12, 0.25], { sharp: true });
    k.at(-4.9, 0, 0, 0, () => scrap(k)), k.at(-9.4, 0, 0, 0, () => shelves(k, 1.6, 1.9, 0.45, 4, [['battery', 'battery', 'battery'], ['part', 'tin', 'part'], ['carton', 'can'], ['carton', 'carton']]));
    k.wire([[-3.5, 3.1, 0.2], [-12, 3.1, 0.2]], 0.1, [0.3, 0.31, 0.31], { sharp: true, gloss: 0.4 }); // what takes the fumes out, with a hose for each exhaust
    for (const x of [-6.3, -8.6]) k.wire([[x, 3.05, 0.22], [x - 0.02, 2.4, 0.3], [x + 0.1, 1.2, 0.26], [x + 0.35, 0.75, 0.22], [x + 0.55, 1.3, 0.18], [x + 0.5, 1.9, 0.12]], 0.052, [0.035, 0.035, 0.038], { is: SLATS, gloss: 0.2 });
    // a ladder against the wall
    k.at(-11.2, 0, 0.62, 0, () => { for (const s of [1, -1]) k.box(0.035, 3, 0.07, s * 0.2, 1.5, 0, [0.4, 0.41, 0.42], { is: METAL, solid: false }); for (let i = 0; i < 9; i++) k.cyl(0.014, 0.4, 0, 0.3 + i * 0.3, 0, [0.4, 0.41, 0.42], { along: 'x', n: 7, is: METAL }); }, -0.18);
  });
  k.at(-4.75, 0, 7.6, 0, () => lift(k));
  // to the right: shelves, drums, the board of the current, the one that waits under its sheet
  k.at(R, 0, 0, -PI / 2, () => {
    k.at(-2.3, 0, 0, 0, () => shelves(k, 2, 2.1, 0.5, 5, [['carton', 'carton', 'battery'], ['can', 'can', 'tin', 'can'], ['part', 'carton', 'tin', 'tin'], ['carton', 'tin', 'can'], ['carton', 'carton']]));
    k.at(-0.4, 0, 0, 0, () => shelves(k, 1.6, 2.1, 0.5, 4, [['part', 'part', 'part'], ['carton', 'carton'], ['tin', 'can', 'can', 'tin'], ['carton', '', 'carton']]));
    k.at(1.5, 1.35, 0, 0, () => { k.box(0.5, 0.65, 0.16, 0, 0.3, 0.08, [0.34, 0.35, 0.34], { gloss: 0.4 }), k.box(0.44, 0.58, 0.01, 0, 0.3, 0.165, [0.38, 0.39, 0.38], { gloss: 0.4 }), k.paper('danger', 0.13, 0.13, 0, 0.42, 0.17); for (const x of [-0.12, 0, 0.12]) k.wire([[x, 0.62, 0.06], [x, TALL - 1.35, 0.06]], 0.012, [0.36, 0.34, 0.3], { sharp: true }); });
    k.paper('chart', 0.6, 0.9, 2.5, 1.95, 0), k.at(3.3, 0.85, 0, 0, () => extinguisher(k)), k.paper('ask', 0.8, 0.2, 2.5, 2.62, 0);
    drum(k, 1.35, 0.42, [0.04, 0.1, 0.09]), drum(k, 2.0, 0.4, BLUE), k.cyl(0.02, 0.5, 2, 1.1, 0.4, STEEL, { is: METAL }), k.wire([[2, 1.32, 0.4], [2.18, 1.36, 0.5], [2.24, 1.1, 0.56]], 0.016, STEEL, { is: METAL }), drum(k, 1.6, 1.02, [0.25, 0.03, 0.022]);
  });
  k.at(R, 0, 0, -PI / 2, () => {
    k.at(5.6, 0, 0, 0, () => { bench(k, 2.3), k.paper('plugs', 0.62, 0.93, -0.5, 2.05, 0), k.paper('smoke', 0.7, 0.35, 0.55, 2.2, 0); });
    k.at(9.2, 2.0, 0, 0, () => { hose(k, [0.05, 0.12, 0.25]), k.box(2.2, 0.04, 0.32, -0.9, 0.35, 0.17, TIMBER, { is: WOOD }), load(k, -1.9, 0.1, 0.37, 0.16, 0.3, 0.3, ['can', 'carton', 'tin', 'can', 'carton', 'tin', 'tin']); });
    k.wire([[-4.3, 2.75, 0.045], [12.5, 2.75, 0.045]], 0.013, [0.05, 0.12, 0.25], { sharp: true, gloss: 0.4 }), k.wire([[1.62, 3.1, 0.05], [12.5, 3.1, 0.05]], 0.016, [0.36, 0.34, 0.3], { sharp: true });
  });
  k.at(5.35, 0, 9.4, 0.04, () => covered(k)), k.at(5.6, 0, 5.4, -PI / 2 - 0.3, () => crane(k));
  // beside the way out
  k.at(0, 0, FRONT, PI, () => {
    k.at(-4.2, 0, 0, 0, () => { for (let i = 0; i < 4; i++) tyre(k, 0, 0.105 + i * 0.204, 0.42), tyre(k, 0.68, 0.105 + i * 0.204, 0.4, null, i === 3 ? 1 : 0); });
    k.at(3.4, 0.9, 0, 0, () => extinguisher(k)), k.paper('smoke', 0.8, 0.4, 3.4, 2.3, 0), k.paper('ask', 1.2, 0.3, -4.2, 2.3, 0);
    k.at(5, 0, 0, 0, () => { k.box(1.5, 0.05, 0.6, 0, 0.8, 0.32, TIMBER, { is: WOOD }), k.box(1.4, 0.75, 0.5, 0, 0.4, 0.3, GREY), carton(k, -0.3, 0.83, 0.3, 0.4, 0.25, 0.3, 'boxB'), can(k, 0.3, 0.83, 0.3, BLACK, 'oil2'); });
    k.wire([[2.9, 0.02, 0.12], [2.75, 1.45, 0.05]], 0.014, TIMBER, { is: WOOD, sharp: true }), k.box(0.4, 0.05, 0.08, 2.9, 0.05, 0.14, [0.2, 0.05, 0.04]);
  });
  return finish(k);
}

/** The lights as points: where, whither, how strong, and which of the two they are, the tubes or the day. */
function lights(lean) {
  const all = [], put = (x, y, z, dx, dy, dz, k, day, wide) => all.push({ x, y, z, dx, dy, dz, k, day, wide }), { half, top } = DOOR, n = lean ? 1 : 2, spread = (i) => (n > 1 ? i - 0.5 : 0);
  for (const s of [1, -1]) for (let i = 0; i < 3; i++) for (let j = 0; j < n; j++) put(s * TUBES.x + spread(j) * TUBES.half * 1.3, TUBES.y - 0.03, TUBES.z + i * TUBES.step, 0, -1, 0, 1.5 / n, 0, 0.35);
  for (let j = 0; j < n; j++) put(OVER[0] + spread(j) * OVER[3] * 1.3, OVER[1] - 0.03, OVER[2], 0, -0.8, -0.6, 0.62 / n, 0, 0.3);
  for (let i = 0; i < 3; i++) for (let j = 0; j < n; j++) put((i - 1) * half * 0.66, top * (0.5 + spread(j) * 0.5), FRONT, 0, 0, -1, (half * top * 2.4) / 3 / n, 1, 0);
  for (const p of PANES) put(p.x, p.y, BACK + 0.05, 0, 0, 1, 0.8, 1, 0);
  return all;
}

/** Everything in one set of lists, and the light on it. */
function finish(k) {
  const n = k.count, position = new Float32Array(n * 3), normal = new Int8Array(n * 4), tone = new Uint8Array(n * 4), glow = new Uint8Array(n * 4), uv = new Uint16Array(n * 2), index = new Uint32Array(k.tris * 3), lit = daylight(k), out = [0, 0, 0];
  let v = 0, t = 0;
  for (const { g, tone: c, is, gloss } of k.parts) {
    const { position: p, normal: m, uv: w } = g.attributes, bare = is === GLOW || is === YARD || is === FLOOR || is === WALL;
    for (const i of g.index.array) index[t++] = v + i;
    for (let i = 0; i < p.count; i++, v++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = m.getX(i), b = m.getY(i), d = m.getZ(i);
      position.set([x, y, z], v * 3), normal.set([a * 127, b * 127, d * 127], v * 4), uv.set([w.getX(i), w.getY(i)].map((q) => Math.round(min(1, max(0, q)) * 65535)), v * 2);
      for (let j = 0; j < 3; j++) tone[v * 4 + j] = Math.round(sqrt(min(1, c[j])) * 255);
      tone[v * 4 + 3] = Math.round(gloss * 255);
      if (!bare) lit(x, y, z, a, b, d, out), glow.set(out.map(code), v * 4);
      glow[v * 4 + 3] = is;
    }
    g.dispose();
  }
  const geometry = new THREE.BufferGeometry().setIndex(new THREE.BufferAttribute(index, 1));
  for (const [name, list, size] of [['position', position, 3], ['normal', normal, 4], ['tone', tone, 4], ['glow', glow, 4], ['uv', uv, 2]]) geometry.setAttribute(name, new THREE.BufferAttribute(list, size, name !== 'position'));
  return { geometry, lit };
}
const code = (e) => Math.round(sqrt(min(1, max(0, e) / FAR)) * 255);

/** How much of the tubes, of the day and of the room itself gets to a place that faces a, b, c. */
function daylight({ solids, lean }) {
  const near = 2.4, W = Math.ceil(WIDE) + 2, D = Math.ceil(DEEP) + 2, cells = Array.from({ length: W * D }, () => []), close = cells.map(() => []), all = lights(lean), RAYS = lean ? 9 : 16, reach = 1.4;
  // only what is near keeps light off that one would miss
  for (const s of solids) for (let i = 0; i < W; i++) for (let j = 0; j < D; j++) {
    const x = i - WIDE / 2 - 0.5, z = j + BACK - 0.5;
    const off = hypot(max(0, s[0] - x, x - s[3]), max(0, s[2] - z, z - s[5]));
    if (off < near) cells[j * W + i].push(s);
    if (off < reach + 0.7) close[j * W + i].push(s);
  }
  /** How far until something is in the way, or far; with any, whatever comes first will do. What one starts inside of is not: round things are boxes in here. */
  const hit = (list, x, y, z, a, b, c, far, any) => {
    let best = far;
    for (const s of list) {
      let t0 = -1e9, t1 = best;
      if (abs(a) < 1e-6) { if (x < s[0] || x > s[3]) continue; } else { const p = (s[0] - x) / a, q = (s[3] - x) / a; (t0 = max(t0, min(p, q))), (t1 = min(t1, max(p, q))); }
      if (t0 > t1) continue;
      if (abs(b) < 1e-6) { if (y < s[1] || y > s[4]) continue; } else { const p = (s[1] - y) / b, q = (s[4] - y) / b; (t0 = max(t0, min(p, q))), (t1 = min(t1, max(p, q))); }
      if (t0 > t1) continue;
      if (abs(c) < 1e-6) { if (z < s[2] || z > s[5]) continue; } else { const p = (s[2] - z) / c, q = (s[5] - z) / c; (t0 = max(t0, min(p, q))), (t1 = min(t1, max(p, q))); }
      if (t0 <= t1 && t0 > 0) { if (any) return t0; best = t0; }
    }
    return best;
  };
  const rays = Array.from({ length: RAYS }, (_, i) => { const u = (i + 0.5) / RAYS, r = sqrt(u), f = i * 2.39996; return [r * cos(f), r * sin(f), sqrt(1 - u)]; });
  return (x, y, z, a, b, c, out) => {
    const e = 0.015;
    (x += a * e), (y += b * e), (z += c * e);
    const cell = min(D - 1, max(0, Math.round(z - BACK + 0.5))) * W + min(W - 1, max(0, Math.round(x + WIDE / 2 + 0.5))), list = cells[cell], round = close[cell];
    out[0] = out[1] = out[2] = 0;
    for (const l of all) {
      let dx = l.x - x, dy = l.y - y, dz = l.z - z;
      const far = hypot(dx, dy, dz);
      (dx /= far), (dy /= far), (dz /= far);
      const on = a * dx + b * dy + c * dz, off = l.wide + (1 - l.wide) * max(0, -(l.dx * dx + l.dy * dy + l.dz * dz));
      const e = (l.k * on * off) / (far * far + 0.12);
      if (on > 0 && e > 0.002 && hit(list, x, y, z, dx, dy, dz, far - 0.1, true) >= far - 0.1) out[l.day] += e;
    }
    const flat = hypot(a, c) || 1, tx = flat < 0.01 ? 1 : c / flat, tz = flat < 0.01 ? 0 : -a / flat, bx = b * tz, by = c * tx - a * tz, bz = -b * tx; // two ways across it
    let open = 0;
    for (const [p, q, r] of rays) {
      const dx = tx * p + bx * q + a * r, dy = by * q + b * r, dz = tz * p + bz * q + c * r;
      let far = hit(round, x, y, z, dx, dy, dz, reach);
      if (dy < 0) far = min(far, 0.5 * reach + y / -dy / 2); // floor and walls send some of it back
      if (dx) far = min(far, 0.45 * reach + max(0, ((dx > 0 ? WIDE / 2 - x : -WIDE / 2 - x) / dx) / 1.8));
      if (dz) far = min(far, 0.45 * reach + max(0, ((dz > 0 ? FRONT - z : BACK - z) / dz) / 1.8));
      open += far / reach;
    }
    out[2] = open / RAYS;
  };
}
/** The same for floor and walls, as a picture. */
function painted(lit, lean) {
  const N = lean ? MAP / 2 : MAP, k = N / MAP, data = new Uint8Array(N * N * 4), out = [0, 0, 0];
  for (const [name, [x, y, w, h]] of Object.entries(FACE)) {
    const [, back, [a, b, c]] = LIES[name], W = w * k, H = h * k;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      // the picture of half the size has its dots elsewhere: what counts is where the middle of each one lies on the wall
      const u = min(1, max(0, ((i + 0.5) / k - 0.5) / (w - 1))), v = min(1, max(0, ((j + 0.5) / k - 0.5) / (h - 1)));
      lit(...back(u, v), a, b, c, out), data.set([...out.map(code), 255], ((y * k + j) * N + x * k + i) * 4);
    }
  }
  const t = new THREE.DataTexture(data, N, N);
  (t.minFilter = t.magFilter = THREE.LinearFilter), (t.needsUpdate = true);
  return t;
}

const f = (n) => Number(n).toFixed(4);
/** centroid: on a sliver at the rim of a thing the card would otherwise reckon on beyond its corners, to any brightness. */
const ROOM = {
  vertexShader: /* glsl */ `
    attribute vec4 tone, glow; centroid varying vec4 vTone, vGlow; centroid varying vec3 vUp; varying vec3 vAt, vEye; varying vec2 vUv;
    void main(){
      vTone = tone, vGlow = glow, vAt = position, vUp = normal, vUv = uv;
      vEye = (inverse(modelMatrix) * vec4(cameraPosition, 1.)).xyz;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
    }`,
  fragmentShader: /* glsl */ `
    uniform sampler2D tNoise, tPrint, tGlow; uniform vec3 uLamp; uniform vec4 uCar; centroid varying vec4 vTone, vGlow; centroid varying vec3 vUp; varying vec3 vAt, vEye; varying vec2 vUv;
    const vec3 TUBE = vec3(.9, 1., .98), DAY = vec3(.86, .95, 1.08), BULB = vec3(1., .8, .56);
    /** A strip of light, h to each side of 0, looked at through a blur w wide: no brighter than there is light in it. */
    float strip(float x, float h, float w){ return clamp((x + h) / w * .5 + .5, 0., 1.) - clamp((x - h) / w * .5 + .5, 0., 1.); }
    /** What somebody at p sees of the room looking towards r, the less clearly the rougher. */
    vec3 mirror(vec3 p, vec3 r, float rough){
      vec3 c = mix(vec3(.045, .046, .045), vec3(.1, .098, .092), smoothstep(-.2, .7, r.y));
      if (r.y > .03) {
        float t = (${f(TUBES.y)} - p.y) / r.y, w = .04 + t * rough;
        vec2 q = p.xz + r.xz * t;
        q.x = abs(q.x) - ${f(TUBES.x)}, q.y -= ${f(TUBES.z)} + clamp(floor((q.y - ${f(TUBES.z)}) / ${f(TUBES.step)} + .5), 0., 2.) * ${f(TUBES.step)};
        c += TUBE * (t > 0. ? 7. * strip(q.x, ${f(TUBES.half)}, w) * strip(q.y, .05, w) : 0.);
        t = (uLamp.y + .08 - p.y) / r.y, w = .06 + t * rough * .8;
        c += BULB * (t > 0. ? 16. * .012 / (w * w + .012) * exp(-dot(p.xz + r.xz * t - uLamp.xz, p.xz + r.xz * t - uLamp.xz) / (w * w)) : 0.);
      }
      if (r.z > .03) { float t = (${f(FRONT)} - p.z) / r.z, w = .05 + t * rough; vec2 q = p.xy + r.xy * t; c += DAY * 1.5 * strip(q.x, ${f(DOOR.half)}, w) * strip(q.y - ${f(DOOR.top / 2)}, ${f(DOOR.top / 2)}, w); }
      if (r.z < -.03) {
        // the wall behind the bench is the brightest of them, and dark as far as it is painted
        float t = (${f(BACK)} - p.z) / r.z, w = .05 + t * rough; vec2 q = p.xy + r.xy * t;
        c = mix(c, mix(vec3(.018, .034, .034), vec3(.15, .135, .11) + vec3(.2) * exp(-dot(q - vec2(-.4, 2.5), q - vec2(-.4, 2.5)) * .7), smoothstep(-w, w, q.y - 1.4)), smoothstep(7.4, 6.6, abs(q.x)) * smoothstep(4.5, 4.1, q.y));
        c += TUBE * 7. * strip(q.x - ${f(OVER[0])}, ${f(OVER[3])}, w) * strip(q.y - ${f(OVER[1])}, .05, w);
        c += DAY * .8 * strip(abs(q.x) - ${f(PANES[1].x)}, ${f(PANES[1].half)}, w) * strip(q.y - ${f(PANES[1].y)}, ${f(PANES[1].high)}, w); }
      return c;
    }
    vec2 turn(vec2 v){ return vec2(v.x * uCar.z - v.y * uCar.w, v.x * uCar.w + v.y * uCar.z); }
    void main(){
      int what = int(vGlow.w * 255. + .5);
      vec4 tone = vTone;
      vec3 c = tone.rgb * tone.rgb, n = normalize(vUp), view = normalize(vEye - vAt), glow = vGlow.rgb;
      float gloss = tone.a, metal = 0.;
      if (what == ${GLOW}) {
        // old glass in a frame in the back wall is not as clean as a tube
        if (vAt.z < ${f(BACK + 0.02)}) c *= .42 + .6 * texture2D(tNoise, vAt.xy * .21).r - .35 * smoothstep(.45, .7, texture2D(tNoise, vAt.xy * vec2(.6, .17)).g);
        gl_FragColor = vec4(c * gloss * 12., 1.); return;
      }
      if (what == ${YARD}) { 
        // a wall in the sun, out of focus and too bright for eyes that are used to the room: rough, with the shadow of the roof that one stands under
        c = texture2D(tPrint, vUv, 1.6).rgb; c *= c * (.72 + .4 * texture2D(tNoise, vAt.xy * .16).r + .25 * texture2D(tNoise, vAt.xy * .9).b);
        gl_FragColor = vec4(c * gloss * 12. * mix(vec3(.3, .36, .46), vec3(1., .95, .86), smoothstep(.02, -.02, vAt.y - 3.9 + vAt.x * .28 + .1 * texture2D(tNoise, vAt.xy * .3).g - (vAt.y > 6.6 ? 20. : 0.))), 1.); return;
      }
      if (!gl_FrontFacing) n = -n;
      if (what == ${FLOOR} || what == ${WALL}) glow = texture2D(tGlow, vUv).rgb;
      glow *= glow * ${f(FAR)};
      float rough = mix(.5, .06, gloss), dim = 1., mine = 1.;
      if (what == ${FLOOR}) {
        vec2 p = vAt.xz;
        vec3 big = texture2D(tNoise, p * .061).rgb, some = texture2D(tNoise, p * .23 + .37).rgb, fine = texture2D(tNoise, p * .93).rgb;
        float worn = smoothstep(.3, .7, big.r * .6 + some.g * .4);
        c *= .62 + .42 * worn + .22 * (fine.g - .5) + .34 * (fine.b - .5);
        c = mix(c, c * vec3(1.06, .98, .86), some.r);
        // oil lies where engines have stood: under the cab, on the lift, and in drops along the way in. Drops are round, and where many fell they have run together
        vec2 e = (p - vec2(.1, .2)) / vec2(1.6, 2.4), l = (p - vec2(-4.75, 7.4)) / vec2(1., 1.8);
        float where = max(exp(-dot(e, e)), exp(-dot(l, l))), oil = 0., wet = 0., big0 = big.g;
        for (int i = 0; i < 3; i++) {
          float size = i == 0 ? 2.1 : i == 1 ? .9 : .33; vec2 g = p / size + float(i) * 7.3 + (some.rg - .5) * .5, id = floor(g); vec3 h = fract(sin(vec3(dot(id, vec2(127.1, 311.7)), dot(id, vec2(269.5, 183.3)), dot(id, vec2(419.2, 371.9)))) * 43758.5453);
          float big = h.z * h.z * h.z * .19 + .025, d = length((fract(g) - .36 - .28 * h.xy) * (1. + .3 * (h.yx - .5))) + (fine.g - .5) * .1, few = .8 - .5 * where - .25 * smoothstep(.5, .65, big0), on = smoothstep(few, few + .2, fract(h.z * 7.7));
          oil = max(oil, smoothstep(big, big * .35, d) * on * (i == 0 ? .55 : .8)), wet = max(wet, smoothstep(big * .6, big * .3, d) * on * step(.8, fract(h.x * 9.1)));
        }
        oil = max(oil, .55 * smoothstep(.35, .8, where * (.55 + .8 * some.g)));
        // what wheels have left between the door and here
        float track = (exp(-pow((abs(p.x + .06 * sin(p.y * .7)) - .76) * 7., 2.)) + .7 * exp(-pow((abs(p.x - .5 - .05 * p.y) - .74) * 8., 2.))) * smoothstep(-1.5, 2.5, p.y) * (.35 + .65 * some.r) * smoothstep(.2, .6, big.g + .2);
        // poured in fields, sawn, and cracked all the same
        vec2 slab = abs(fract(p / vec2(3.5, 3.56) + vec2(.5, .236)) - .5) * vec2(3.5, 3.56);
        float gap = min(slab.x, slab.y), px = fwidth(p.x) + fwidth(p.y) * .5, joint = 1. - smoothstep(.006, .012 + px, gap);
        float crack = abs(texture2D(tNoise, p * .087 + .61).r - .5 + (some.g - .5) * .06), split = (1. - smoothstep(.0012, .0035 + px * .06, crack)) * smoothstep(.45, .6, big.b * .4 + big.g * .6);
        float drain = abs(p.y - 5.35), grid = step(drain, .1) * step(abs(p.x), 6.4);
        c *= 1. - .58 * oil; c *= 1. - .34 * track; c *= 1. - .55 * joint * (1. - grid); c *= 1. - .4 * split;
        c = mix(c, c * .62, smoothstep(.35, 0., gap) * .35 * some.g + .5 * smoothstep(.5, 0., drain));
        // yellow lines that nobody has painted again
        float line = smoothstep(.055, .045, abs(abs(p.x) - 3.42)) * step(p.y, 12.) * smoothstep(.32, .55, some.b * .35 + fine.g * .35 + big.r * .4);
        c = mix(c, vec3(.36, .23, .035), line * .7);
        gloss = (mix(1.9, 1.2, fine.g) - .4 * line) * mix(.45, 1.1, worn) * (1. - .5 * joint) + wet, rough = mix(.12, .055, worn) - .02 * wet;
        if (grid > .5) { float s = abs(fract(p.x / .034) - .5) * 2., see = clamp(1.6 - fwidth(p.x) / .02, 0., 1.); c = mix(vec3(.06), mix(vec3(.006), vec3(.13), smoothstep(.35, .55, s)), see) * (drain > .088 ? 1.6 : 1.), gloss = .3, rough = .2; }
        n = normalize(vec3((some.r - .5) * .05 + (fine.r - .5) * .03, 1., (some.g - .5) * .05 + (fine.g - .5) * .03));
        // the car keeps the light off the floor. uCar: half as long, half as wide, and the cosine and sine of how far it is turned
        vec2 q = abs(turn(p)) - uCar.xy + .5;
        float off = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - .5;
        dim = mix(.05, 1., smoothstep(-.45, .75, off)), mine = mix(.05, 1., smoothstep(-.3, .35, off)) * mix(.6, 1., smoothstep(0., 1.4, off));
      } else if (what == ${WALL}) {
        vec2 p = abs(n.x) > .5 ? vAt.zy + 3.7 : vAt.xy;
        if (n.y < -.5) { float board = abs(fract(vAt.x / .5) - .5) * .5; c *= (.7 + .45 * texture2D(tNoise, vAt.xz * .12).r) * mix(.75, 1., smoothstep(.0, .012, board)), gloss = 0.; }
        else {
          vec3 big = texture2D(tNoise, p * .07).rgb, some = texture2D(tNoise, p * .31 + .2).rgb, fine = texture2D(tNoise, p * 1.3).rgb;
          float y = vAt.y, edge = 1.42 + .008 * (some.g - .5), chip = smoothstep(.0, .03, some.g * .62 + fine.g * .38 + .13 * exp(-y * 3.) + .05 * exp(-abs(y - 1.) * 4.) - .735);
          vec3 plaster = c * (.78 + .3 * big.r + .14 * (fine.b - .5));
          plaster = mix(plaster, plaster * vec3(.74, .66, .54), smoothstep(.55, .85, texture2D(tNoise, vec2(p.x * .33 + .02 * some.r, p.y * .03)).g) * smoothstep(1.6, 4.3, y) * smoothstep(.4, .7, big.g) * .6); // what ran down from the roof
          vec3 paint = vec3(.03, .082, .08) * (.86 + .3 * big.g);
          paint = mix(paint, vec3(.02, .05, .05), smoothstep(.03, .015, abs(y - edge + .03)));
          float below = smoothstep(edge + .002, edge - .002, y);
          c = mix(plaster, mix(paint, vec3(.3, .28, .24) * (.7 + .5 * fine.g), chip), below);
          c *= mix(1., mix(.42, .8, some.r), smoothstep(.55, .0, y + .25 * (some.g - .5))); // splashed by the broom
          c = mix(c, c * vec3(.62, .57, .5), smoothstep(.55, .85, big.b * .3 + some.r * .7) * smoothstep(2.6, 1.2, y) * .6);
          gloss = mix(.03, .5, below * (1. - chip)), rough = .2;
          n = normalize(n + (vec3(some.r, some.g, some.b) - .5) * .06);
        }
      } else if (what == ${PAPER}) { c = texture2D(tPrint, vUv).rgb; c *= c * .5; }
      else if (what == ${TYRE}) {
        float across = abs(vUv.y - .45) * 2.; // the last of its rings closes it behind
        float see = clamp(1.5 - fwidth(vUv.x) * 60., 0., 1.), on = step(across, .34), cut = step(.72, fract(vUv.x * 54. + across * 2.)) * step(.1, across) + step(abs(across - .11), .022);
        c *= mix(1., mix(1., .25, clamp(cut, 0., 1.)) * 1.5, on * see); c *= .8 + .7 * texture2D(tNoise, vAt.xy * .7 + vAt.zz).r;
        gloss *= 1. - .6 * on;
      } else if (what == ${SLATS}) { float s = fract(vAt.y / .085); n = normalize(n + vec3(0., (s - .5) * .9, 0.)); c *= .6 + .5 * smoothstep(0., .2, s); }
      else if (what == ${WOOD}) { vec3 s = vAt * (abs(vAt.x) > 6. ? vec3(9., 9., .5) : vec3(.5, 9., 9.)); float g = texture2D(tNoise, vec2(s.x + s.y * .13, s.z + s.y) * .23).g; c *= .55 + .9 * g; c *= 1. - .5 * smoothstep(.55, .75, texture2D(tNoise, vAt.xz * .8).r); }
      else if (what == ${HOLES}) { vec2 h = fract(vAt.xy / .05) - .5; float w = fwidth(vAt.x) / .05; c *= .85 + .3 * texture2D(tNoise, vAt.xy * .5).r; c *= 1. - .75 * mix(.13, smoothstep(.17 + w, .17 - w, length(h)), clamp(1.6 - w * 2.2, 0., 1.)); }
      else {
        // years of hands, oil and dust
        vec3 d = texture2D(tNoise, vAt.xy * .7 + vAt.zx * .53).rgb;
        c *= .74 + .5 * d.r, gloss *= .7 + .5 * d.g, metal = what == ${METAL} ? 1. : 0.;
        c = mix(c, vec3(.11, .1, .085), smoothstep(.5, 1., n.y) * .3 * d.g * (1. - metal));
      }
      // the bulb is the only one that is reckoned here: its shade lets it out downwards
      vec3 to = uLamp - vAt; float far = dot(to, to); to /= sqrt(far);
      float lamp = max(dot(n, to), 0.) * 5. / (1.5 + far) * smoothstep(.12, .7, to.y) * min(1., glow.b * 1.3);
      vec3 light = (TUBE * glow.r * 1.25 + DAY * glow.g) * dim + BULB * lamp * dim + vec3(.98, 1., .96) * (.17 + .05 * n.y) * glow.b * glow.b * mine;
      vec3 r = reflect(-view, n), seen = mirror(vAt, r, rough);
      float open = min(1., glow.b * 1.4), edge = pow(clamp(1. - dot(n, view), 0., 1.), 5.);
      if (what == ${FLOOR}) {
        // and the car stands in what the floor mirrors, in its own colour
        vec3 a = vec3(turn(vAt.xz), 0.), b = vec3(turn(r.xz), 0.); vec3 o = vec3(a.x, vAt.y, a.y), w = vec3(b.x, r.y, b.y), i = 1. / (w + vec3(1e-5)), m = vec3(uCar.x, 1.12, uCar.y) * .94;
        o.y -= .22; vec3 t0 = min(-o * i - m.xyx * 0. - abs(i) * m * vec3(1., 0., 1.), (vec3(0., m.y, 0.) - o) * i), t1 = max(-o * i + abs(i) * m * vec3(1., 0., 1.), (vec3(0., m.y, 0.) - o) * i);
        float s = max(max(t0.x, t0.y), t0.z), z = min(min(t1.x, t1.y), t1.z);
        seen = mix(seen, vec3(.3, .165, .03) * (.35 + .9 * clamp((o.y + w.y * s) / m.y, 0., 1.)), smoothstep(-.05, .35 + s * rough * 2., z - s) * step(0., z) * step(0., s) * .6);
        open = min(1., glow.b * 1.4) * mix(.25, 1., mine);
      }
      vec3 shine = min(seen, what == ${FLOOR} ? 6. : metal > .5 ? 3. : 1.5) * open;
      if (what != ${FLOOR}) edge *= .4; // every edge is turned away from the eye somewhere, and would sparkle there
      vec3 sum = metal > .5 ? c * (light * .45 + shine * (1.2 + 2.2 * gloss)) : c * light + shine * gloss * (.045 + .8 * edge);
      gl_FragColor = vec4(sum, 1.);
    }`,
};

const seen = 0.75; // how high the middle of a cab is, from where the lacquer looks round
/** What the lacquer mirrors, on the inside of a ball round the cab: the battens and the bulb, the open door, the windows over the bench, and the walls, dark up to the shoulder. */
export const ROUND = {
  side: THREE.BackSide, depthWrite: false,
  vertexShader: 'varying vec3 vWay; void main(){ vWay = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: /* glsl */ `
    varying vec3 vWay;
    float box(vec2 p, vec2 half_, float soft){ vec2 d = abs(p) - half_; return 1. - smoothstep(-soft, soft, max(d.x, d.y)); }
    void main(){
      vec3 d = normalize(vWay); float side = min(${f(WIDE / 2)} / max(abs(d.x), 1e-4), (d.z > 0. ? ${f(FRONT)} : ${f(-BACK)}) / max(abs(d.z), 1e-4)), y = ${f(seen)} + side * d.y;
      vec3 c = mix(vec3(.022, .036, .036), vec3(.1, .092, .078), smoothstep(1.3, 1.55, y));
      c = mix(c, vec3(.075, .073, .07), smoothstep(4.2, 4.4, y)), c = mix(c, vec3(.06, .055, .05), smoothstep(.05, -.05, y));
      if (d.y > .05) {
        vec2 p = d.xz / d.y * ${f(TUBES.y - seen)}; p.x = abs(p.x) - ${f(TUBES.x)}, p.y -= ${f(TUBES.z)} + clamp(floor((p.y - ${f(TUBES.z)}) / ${f(TUBES.step)} + .5), 0., 2.) * ${f(TUBES.step)};
        c += vec3(6.6, 7., 6.9) * box(p, vec2(${f(TUBES.half)}, .11), .09);
        c += vec3(5., 3.5, 1.9) * (1. - smoothstep(.1, .3, length(d.xz / d.y - vec2(${f(LAMP[0] / (LAMP[1] - seen))}, ${f(LAMP[2] / (LAMP[1] - seen))}))));
      }
      if (d.z > .05) c += vec3(1.7, 1.85, 2.) * box(d.xy / d.z * ${f(FRONT)} + vec2(0., ${f(seen - DOOR.top / 2)}), vec2(${f(DOOR.half)}, ${f(DOOR.top / 2)}), .3);
      if (d.z < -.05) { vec2 p = d.xy / -d.z * ${f(-BACK)} + vec2(0., ${f(seen)}); c += vec3(.9, 1.05, 1.2) * box(vec2(abs(p.x) - ${f(PANES[1].x)}, p.y - ${f(PANES[1].y)}), vec2(${f(PANES[1].half)}, ${f(PANES[1].high)}), .1) + vec3(5., 5.3, 5.2) * box(p - vec2(${f(OVER[0])}, ${f(OVER[1])}), vec2(${f(OVER[3])}, .05), .05); }
      gl_FragColor = vec4(c, 1.);
    }`,
};

/** All of it: { group, uniforms, drop }. uniforms.uCar: half the length and half the width of the cab that stands in it, and the cosine and sine of how far that is turned against the room, for its shadow. */
export function makeRoom(lean = LEAN) {
  const { geometry, lit } = build(lean), print = prints(lean), light = painted(lit, lean), group = new THREE.Group();
  const uniforms = { tNoise: U.noise, tPrint: { value: print }, tGlow: { value: light }, uLamp: { value: new THREE.Vector3(...LAMP) }, uCar: { value: new THREE.Vector4(2.3, 0.9, 1, 0) } };
  const mesh = new THREE.Mesh(geometry, new THREE.ShaderMaterial({ ...ROOM, uniforms, side: THREE.DoubleSide }));
  mesh.frustumCulled = false, group.add(mesh);
  return { group, uniforms, drop() { group.removeFromParent(); for (const o of [geometry, mesh.material, print, light]) o.dispose(); } };
}
