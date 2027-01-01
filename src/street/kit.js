// What street life is made and drawn with: a small modelling kit, one printed sheet, one material,
// and one batch that draws every rigid thing in a single call.
import * as THREE from 'three';
import { CAST } from '../world/grain.js';
import { followParts } from '../picture/motion.js';
import { casts, CLOSE, MIDDLE } from '../world/rings.js';
import { LEAN } from '../level.js';
import { spent } from '../world/photo.js';
import { lighterBatch } from '../world/lean.js';
import { AWAY } from './onward.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { U } from '../world/materials.js';

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const UP = V(0, 1, 0);

// ---------------------------------------------------------------- printed matter
const SIZE = 1024;
const SPOTS = { white: [2, 2, 12, 12], paper: [0, 32, 256, 330], banner1: [272, 32, 736, 150], banner2: [272, 190, 736, 150], placard1: [272, 350, 180, 220], placard2: [460, 350, 180, 220], placard3: [648, 350, 180, 220], ticket: [836, 350, 180, 220], tavli: [0, 372, 256, 256], note: [272, 580, 240, 120], screen: [520, 580, 240, 135], koulouri: [0, 640, 256, 60], chestnut: [0, 706, 256, 60], scrap: [272, 710, 256, 60], walkout: [2, 778, 528, 116], menu: [540, 724, 110, 150], knob: [660, 724, 150, 150], police: [820, 580, 192, 192], mover: [820, 782, 200, 112], married: [536, 877, 280, 22], ...Object.fromEntries(Array.from({ length: AWAY }, (_, k) => [`away${k}`, [2 + 256 * k, 902, 252, 84]])) };
const box = (name) => SPOTS[name].map((v) => v / SIZE);

/** away: the other cities whose road signs hang where a shift begins, see onward.js. strike: what the banner of the metro's says, in two lines (walkout.js). */
export function printSheet(away = [], strike = ['', '']) {
  const c = document.createElement('canvas');
  c.width = c.height = SIZE;
  const g = c.getContext('2d'), F = '"Arial Narrow", Arial, sans-serif';
  const area = (name, back) => {
    const [x, y, w, h] = SPOTS[name];
    g.setTransform(1, 0, 0, 1, x, y);
    g.fillStyle = back;
    g.fillRect(-2, -2, w + 4, h + 4);
    return [w, h];
  };
  const text = (s, x, y, size, colour, width, weight = 800) => {
    g.font = `${weight} ${size}px ${F}`;
    g.fillStyle = colour;
    g.textAlign = 'center';
    g.fillText(s, x, y, width);
  };
  g.fillStyle = '#fff';
  g.fillRect(0, 0, SIZE, 24);
  {
    const [w] = area('paper', '#dcd6c6');
    text('ΤΑ ΑΠΟΚΡΥΦΑ', w / 2, 42, 40, '#1a1917', w - 20);
    g.fillRect(10, 50, w - 20, 3);
    text('ΚΑΠΟΙΟΣ ΤΑ ΞΕΡΕΙ ΟΛΑ', w / 2, 92, 34, '#8e1a14', w - 24);
    text('Και είναι ταρίφας', w / 2, 118, 22, '#1a1917', w - 40, 600);
    g.fillStyle = '#77726a';
    g.fillRect(14, 132, 108, 78);
    g.fillStyle = '#3b3833';
    g.beginPath(), g.arc(68, 166, 20, 0, 7), g.fill(), g.fillRect(38, 186, 60, 24);
    g.fillStyle = '#6d685f';
    for (let y = 136; y < 320; y += 7) for (const x of [14, 132]) if (x > 100 || y > 218) g.fillRect(x, y, 104 - ((y * 7) % 23), 3);
  }
  for (const [name, s, back, ink] of [['banner1', 'ΟΧΙ ΑΛΛΕΣ ΔΕΥΤΕΡΕΣ', '#e9e4d6', '#a3161a'], ['banner2', 'ΣΙΕΣΤΑ ΓΙΑ ΟΛΟΥΣ, ΤΩΡΑ', '#a3161a', '#f3eee0']]) {
    const [w, h] = area(name, back);
    text(s, w / 2, h * 0.7, 92, ink, w - 50, 900);
  }
  {
    const [w] = area('walkout', '#efe9d9');
    text(strike[0], w / 2, 66, 68, '#a3161a', w - 24, 900);
    text(strike[1], w / 2, 102, 32, '#1b1b1d', w - 40, 900);
  }
  for (const [name, lines, back, ink] of [['placard1', ['ΠΕΝΤΕ', 'ΛΕΠΤΑ', 'ΑΚΟΜΑ!'], '#efe9d9', '#1b1b1d'], ['placard2', ['ΚΑΤΩ ΤΑ', 'ΞΥΠΝΗ-', 'ΤΗΡΙΑ'], '#e3b51f', '#1b1b1d'], ['placard3', ['ΦΡΕΝΤΟ', 'ΚΑΙ', 'ΥΠΝΟΣ'], '#efe9d9', '#14508f']]) {
    const [w, h] = area(name, back);
    lines.forEach((l, i) => text(l, w / 2, h * (0.3 + i * 0.27), 54, ink, w - 16, 900));
  }
  {
    // sheets of lottery tickets
    area('ticket', '#f1ecdc');
    for (let j = 0; j < 6; j++) for (let i = 0; i < 3; i++) {
      g.fillStyle = ['#d9742c', '#3d86b8', '#c23b56', '#5b9a4b', '#d9b13a', '#7a5aa6'][(j * 2 + i) % 6];
      g.fillRect(i * 60 + 3, j * 36.6 + 3, 54, 31);
      g.fillStyle = '#f7f3e6';
      g.fillRect(i * 60 + 8, j * 36.6 + 19, 30, 10);
    }
  }
  {
    const [, h] = area('tavli', '#7a4a26');
    g.fillStyle = '#c99a5e';
    g.fillRect(12, 12, 110, h - 24), g.fillRect(134, 12, 110, h - 24);
    for (let i = 0; i < 12; i++) for (const s of [0, 1]) {
      const x = 12 + (i % 6) * 18.3 + (i > 5 ? 122 : 0);
      g.fillStyle = (i + s) % 2 ? '#5c2f17' : '#e2c593';
      g.beginPath();
      s ? (g.moveTo(x, 12), g.lineTo(x + 18, 12), g.lineTo(x + 9, 108)) : (g.moveTo(x, h - 12), g.lineTo(x + 18, h - 12), g.lineTo(x + 9, h - 108));
      g.fill();
    }
  }
  {
    // a hundred of something, issued by nobody
    const [w, h] = area('note', '#8fb48c');
    g.strokeStyle = '#2f5a3a';
    g.lineWidth = 4;
    g.strokeRect(7, 7, w - 14, h - 14);
    g.beginPath(), g.ellipse(w / 2, h / 2, 34, 42, 0, 0, 7), g.stroke();
    g.fillStyle = '#2f5a3a';
    for (const s of [-1, 1]) g.beginPath(), g.arc(w / 2 + s * 13, h / 2 - 8, 9, 0, 7), g.fill();
    g.fillRect(w / 2 - 3, h / 2 + 4, 6, 12);
    for (const x of [38, w - 38]) text('100', x, 40, 34, '#2f5a3a', 60);
    text('ΜΥΘΟΙ', 42, h - 18, 22, '#2f5a3a', 60);
  }
  {
    const [w, h] = area('screen', '#2f7d3a');
    g.strokeStyle = '#dff0df', g.lineWidth = 4;
    g.strokeRect(14, 12, w - 28, h - 24), g.beginPath(), g.arc(w / 2, h / 2, 26, 0, 7), g.moveTo(w / 2, 12), g.lineTo(w / 2, h - 12), g.stroke();
    g.fillStyle = '#e8c11c', g.fillRect(w * 0.62, h * 0.52, 34, 17); // a cab on the pitch
    g.strokeStyle = '#d3221c', g.lineWidth = 5, g.strokeRect(w * 0.55, h * 0.4, 66, 48);
  }
  for (const [name, s, back] of [['koulouri', 'ΚΟΥΛΟΥΡΙΑ', '#a3161a'], ['chestnut', 'ΚΑΣΤΑΝΑ', '#5a3018'], ['scrap', 'ΠΑΛΙΑΤΖΗΣ', '#e8e2d2']]) {
    const [w, h] = area(name, back);
    text(s, w / 2, h * 0.78, 48, name === 'scrap' ? '#7a1712' : '#f4e6bd', w - 20, 900);
  }
  {
    const [w] = area('menu', '#1d2a22');
    text('ΚΑΦΕΣ', w / 2, 34, 28, '#f0ead8', w - 14);
    g.fillStyle = '#c9c4b4';
    for (let y = 50; y < 136; y += 14) g.fillRect(12, y, 50 + ((y * 5) % 23), 4), g.fillRect(84, y, 16, 4);
  }
  {
    const [w] = area('knob', '#d8b21c');
    text('ΡΕΥΜΑ', w / 2, 44, 40, '#1a1a1a', w - 16);
    text('ΜΗΝ ΤΟ', w / 2, 92, 32, '#8e1a14', w - 16), text('ΠΕΙΡΑΖΕΤΕ', w / 2, 126, 32, '#8e1a14', w - 16);
  }
  {
    const [w] = area('police', '#f4f4f0'), m = w / 2;
    g.strokeStyle = '#c4121a', g.lineWidth = 20;
    g.beginPath(), g.arc(m, m, m - 10, 0, 7), g.stroke();
    g.fillStyle = '#16181c', g.fillRect(24, m - 5, w - 48, 10);
    text('ΑΣΤΥΝΟΜΙΑ', m, m - 20, 32, '#16181c', w - 46), text('ΕΛΕΓΧΟΣ', m, m + 44, 34, '#16181c', w - 58);
  }
  {
    const [w] = area('mover', '#e9e6dc');
    text('Η ΜΕΣΟΥΛΑ ΜΟΥ', w / 2, 38, 32, '#8e1a14', w - 14, 900), text('ΜΕΤΑΚΟΜΙΣΕΙΣ', w / 2, 72, 26, '#1b1b1d', w - 24), text('ΜΕ ΑΝΥΨΩΤΙΚΟ', w / 2, 98, 20, '#1b1b1d', w - 50);
  }
  {
    const [w] = area('married', '#fbf8f0');
    text('ΜΟΛΙΣ ΠΑΝΤΡΕΥΤΗΚΑΜΕ', w / 2, 18, 20, '#a3161a', w - 8, 900);
  }
  away.forEach(({ sign, latin, km }, k) => paintAway(g, ...area(`away${k}`, '#ffffff'), sign, latin, km));
  const t = spent(new THREE.CanvasTexture(c));
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** The way to another city, white, blue and yellow like the big signs over the wide streets. The link that lies over it on the first page is drawn alike: .signs in ui/style.css. */
function paintAway(g, wide, high, sign, latin, km) {
  const w = 336, h = 112; // in parts of these, as in ui/style.css
  g.scale(wide / w, high / h);
  const F = 'Commissioner, Arial, sans-serif', put = (s, x, y, size, colour, wide, align = 'left', weight = 800) => {
    g.font = `${weight} ${size}px ${F}`, g.fillStyle = colour, g.textAlign = align;
    g.fillText(s, x, y, wide);
  };
  g.fillStyle = '#123f94', g.fillRect(4, 4, w - 8, h - 8);
  g.fillStyle = '#ffd21f', g.fillRect(w - 70, 12, 58, h - 24);
  g.strokeStyle = '#123f94', g.lineWidth = 9, g.beginPath();
  for (const [a, b] of [[-14, 14], [14, -14], [-8, -14], [14, -14], [14, 8]]) g.lineTo(w - 41 + a, h / 2 + b);
  g.stroke();
  put(sign, 18, 55, 30.5, '#ffd21f', w - 100), put(latin, 18, 90, 20, '#ffffff', w - 160, 'left', 700), put(km, w - 84, 90, 26, '#ffffff', 60, 'right');
}

// ---------------------------------------------------------------- modelling
/** surface: rough (negative = metal), glow (to 10: at night only; above 10: always, less ten; negative = shines back
 *  into headlights), sway in metres, paint 1 = takes the colour given to each copy, pic = a piece of the printed sheet, by its name
 *  or, on a sheet of one's own (closed.js), as [x, y, width, height] in parts of the whole. */
export class Kit {
  constructor() {
    this.parts = [];
    this.m = null;
  }
  at(x = 0, y = 0, z = 0, ry = 0, rz = 0, rx = 0, s = 1) {
    this.m = new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YZX')), typeof s === 'number' ? V(s, s, s) : V(...s));
    return this;
  }
  add(g, colour, o = {}) {
    const n = g.attributes.position.count, own = g.attributes.color, P = g.attributes.position;
    if (!g.index) g.setIndex(Array.from({ length: n }, (_, i) => i));
    const surf = new Float32Array(n * 4), col = new Float32Array(n * 3), uv = new Float32Array(n * 2), c = new THREE.Color(colour ?? 0xffffff), b = Array.isArray(o.pic) ? o.pic : box(o.pic || 'white');
    for (let i = 0; i < n; i++) {
      surf.set([o.rough ?? 0.75, o.glow ?? 0, typeof o.sway === 'function' ? o.sway(P.getX(i), P.getY(i), P.getZ(i)) : o.sway ?? 0, o.paint ?? 0], i * 4);
      own ? col.set([own.getX(i) * c.r, own.getY(i) * c.g, own.getZ(i) * c.b], i * 3) : c.toArray(col, i * 3);
      const u = o.pic ? g.attributes.uv.getX(i) : 0.5, v = o.pic ? g.attributes.uv.getY(i) : 0.5;
      uv.set([b[0] + u * b[2], 1 - b[1] - (1 - v) * b[3]], i * 2);
    }
    if (this.m) g.applyMatrix4(this.m);
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.setAttribute('surf', new THREE.BufferAttribute(surf, 4));
    this.parts.push(g);
    return this;
  }
  box(w, h, d, x, y, z, c, o) { return this.add(new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z), c, o); }
  /** A box with softened edges. */
  slab(w, h, d, x, y, z, r, c, o) {
    const s = new THREE.Shape(), a = w / 2 - r, b = d / 2 - r;
    s.absarc(a, b, r, 0, Math.PI / 2), s.absarc(-a, b, r, Math.PI / 2, Math.PI), s.absarc(-a, -b, r, Math.PI, Math.PI * 1.5), s.absarc(a, -b, r, Math.PI * 1.5, Math.PI * 2);
    const e = Math.min(r * 0.5, h * 0.3), g = new THREE.ExtrudeGeometry(s, { depth: h - 2 * e, bevelThickness: e, bevelSize: e, bevelOffset: -e, bevelSegments: 2, curveSegments: 4 });
    return this.add(g.translate(0, 0, e).rotateX(-Math.PI / 2).translate(x, y, z), c, o);
  }
  tube(a, b, r0, r1, c, o, seg = 10) {
    const d = V(...b).sub(V(...a)), len = d.length();
    return this.add(new THREE.CylinderGeometry(r1, r0, len, seg).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, d.normalize())).translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), c, o);
  }
  ball(x, y, z, sx, sy, sz, c, o, seg = 14) { return this.add(new THREE.SphereGeometry(1, seg, Math.ceil(seg * 0.7)).scale(sx, sy, sz).translate(x, y, z), c, o); }
  ring(x, y, z, R, r, c, o, seg = 20) { return this.add(new THREE.TorusGeometry(R, r, 7, seg).rotateX(Math.PI / 2).translate(x, y, z), c, o); }
  lathe(profile, c, o, seg = 24) { return this.add(new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), seg), c, o); }
  /** A bent rod through some points. */
  rod(pts, r, c, o, seg = 24, sides = 6) { return this.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => V(...p))), seg, r, sides), c, o); }
  /** Upright sheet facing +x, w along z. */
  sheet(w, h, x, y, z, c, o, nw = 1, nh = 1) { return this.add(new THREE.PlaneGeometry(w, h, nw, nh).rotateY(Math.PI / 2).translate(x, y + h / 2, z), c, o); }
  done() {
    const g = mergeGeometries(this.parts);
    g.computeBoundingSphere(), g.computeBoundingBox();
    return g;
  }
}

// ---------------------------------------------------------------- the one material
export const CAB = { at: { value: new THREE.Vector4(0, 0, 1, 0) }, beam: { value: 0 } };

export function streetMaterial(mats, sheet) {
  return mats.lit('street', new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide }), (s) => {
    Object.assign(s.uniforms, { tSheet: { value: sheet }, uCab: CAB.at, uBeam: CAB.beam });
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 surf; varying vec4 vSurf; varying vec2 vTx; varying float vEye; uniform float uTime, uBeam; uniform vec4 uCab;')
      .replace('#include <color_vertex>', `
        vec4 own = vec4(1.);
        #ifdef USE_BATCHING_COLOR
          own = getBatchingColor(getIndirectIndex(gl_DrawID));
        #endif
        vColor = vec4(color * mix(vec3(1.), own.rgb, surf.w), own.a); vSurf = surf; vTx = uv;`)
      .replace('#include <begin_vertex>', `
        vec3 transformed = position; mat4 place = modelMatrix;
        #ifdef USE_BATCHING
          place = modelMatrix * batchingMatrix;
        #endif
        if (surf.z > 0.) {
          float w = uTime * 1.9 + place[3].x * .7 + place[3].z;
          transformed.x += surf.z * (.7 * sin(w + position.z * 2.6 + position.y * 1.7) + .3 * sin(w * 2.3 + position.z * 6.) + .35 * sin(w * .31));
        }
        vEye = 0.;
        if (surf.y < -.001) {
          // eyes throw the headlights back, and glare looks bigger than what it comes from
          vec2 d = (place * vec4(transformed, 1.)).xz - uCab.xy; float l = length(d);
          vEye = uBeam * smoothstep(.8, .97, dot(d / l, uCab.zw)) * smoothstep(75., 12., l);
          transformed += objectNormal * vEye * clamp(l * .0011, 0., .026);
        }`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform sampler2D tSheet; uniform float uNight; varying vec4 vSurf; varying vec2 vTx; varying float vEye;')
      .replace('#include <color_fragment>', 'diffuseColor.rgb *= vColor.rgb * texture2D(tSheet, vTx).rgb;')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = max(abs(vSurf.x), .05);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vSurf.x < 0. ? .9 : 0.;')
      .replace('#include <emissivemap_fragment>', `
        if (vSurf.y > .001) totalEmissiveRadiance += diffuseColor.rgb * vColor.a * (vSurf.y > 10. ? vSurf.y - 10. : vSurf.y * uNight);
        else if (vSurf.y < -.001) totalEmissiveRadiance -= vSurf.y * vColor.a * vec3(.75, 1., .3) * vEye;`);
  }, { relief: [CAST, 0.45, 0.14, 0.3] });
}

// ---------------------------------------------------------------- every rigid thing, one draw call
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _t = new THREE.Quaternion(), _p = V(), _s = V(), _e = new THREE.Euler(0, 0, 0, 'YZX'), _c = new THREE.Vector4(), _n = V();
const WHITE = new THREE.Color(1, 1, 1);

const MORE = 64; // places at a time

/** max: how much may stand about only because it looks good. */
export class Things {
  constructor(scene, mat, models, max, blobMat, city) {
    const list = Object.entries(models), sum = (f) => list.reduce((s, [, g]) => s + f(g), 0);
    this.mesh = new THREE.BatchedMesh(max, sum((g) => g.attributes.position.count), sum((g) => g.index.count), mat);
    this.ids = Object.fromEntries(list.map(([k, g]) => [k, this.mesh.addGeometry(g)]));
    // cull() decides what is drawn; testing every copy again in each shadow and mirror pass costs more than it saves, except
    // where the browser (Firefox) has to draw them one by one. The renderer has asked for that at the very start: a new canvas for the question waits until the card is through with all the shaders
    Object.assign(this.mesh, { sortObjects: false, perObjectFrustumCulled: !city.sky?.renderer.extensions.has('WEBGL_multi_draw'), frustumCulled: false, receiveShadow: true });
    casts(this.mesh, CLOSE | MIDDLE);
    if (LEAN) void lighterBatch(this.mesh, models, this.ids, 0.003);
    this.items = new Set();
    this.max = this.room = max;
    this.city = city;
    // soft contact shadows under whatever stands on the ground
    this.blob = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), blobMat, 220);
    this.blob.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.blob.frustumCulled = false;
    this.blob.count = 0;
    scene.add(this.mesh, this.blob);
    this.put(list[0][0], 0, -500, 0, 0, { far: 1e9 }); // keeps the batch and its colours alive
  }
  /** o: tint, lit (how strongly it glows), s size, p pitch (nose up), r roll, far (seen up to), blob [length, width], lean (follow the slope). */
  put(name, x, y, z, h = 0, o) {
    // Whoever has something to do gets a place, whatever hangs on the balconies. Round Omonia on 26 Dec 2026 satellite dishes, washing and cats had taken all of them, the policeman got no cap, and his cap stopped the picture for good
    if (this.items.size >= this.room) this.mesh.setInstanceCount((this.room += MORE));
    const it = { name, x, y, z, h, s: 1, p: 0, r: 0, far: 90, lit: 1, tint: WHITE, blob: null, on: true, ...o };
    it.id = this.mesh.addInstance(this.ids[name]);
    this.items.add(it);
    this.set(it);
    this.paint(it);
    return it;
  }
  /** The same for what nobody would miss: null once there is enough about. */
  spare(...a) { return this.items.size < this.max ? this.put(...a) : null; }
  set(it) {
    _q.setFromEuler(_e.set(it.r, -it.h, it.p));
    if (it.lean) _q.premultiply(_t.setFromUnitVectors(UP, this.city.normal(it.x, it.z, _n)));
    this.mesh.setMatrixAt(it.id, _m.compose(_p.set(it.x, it.y, it.z), _q, typeof it.s === 'number' ? _s.setScalar(it.s) : _s.set(...it.s)));
  }
  matrix(it, m) { this.mesh.setMatrixAt(it.id, m); }
  paint(it) { this.mesh.setColorAt(it.id, _c.set(it.tint.r, it.tint.g, it.tint.b, it.lit)); }
  show(it, on) { this.mesh.setVisibleAt(it.id, (it.on = on)); }
  /** Lets one that drives about be followed, so that it is blurred and put together like every other car. */
  follow(it) {
    const { start, count } = this.mesh.getGeometryRangeAt(this.ids[it.name]), g = new THREE.BufferGeometry().setIndex(this.mesh.geometry.index).setAttribute('position', this.mesh.geometry.attributes.position);
    g.setDrawRange(start, count);
    it.stop = followParts(1, ([m]) => (this.mesh.getMatrixAt(it.id, m), this.mesh.getVisibleAt(it.id) && g));
  }
  drop(it) {
    if (!it || !this.items.delete(it)) return;
    it.stop?.();
    this.mesh.deleteInstance(it.id);
  }
  /** Hides what is too far to matter and lays the contact shadows. */
  cull(x, z, k) {
    let n = 0;
    for (const it of this.items) {
      const dx = it.x - x, dz = it.z - z, d2 = dx * dx + dz * dz, far = it.far * k, on = it.on && d2 < far * far;
      this.mesh.setVisibleAt(it.id, on);
      if (!on || !it.blob || d2 > 3600 || n >= 220) continue;
      _q.setFromUnitVectors(UP, this.city.normal(it.x, it.z, _n)).multiply(_t.setFromAxisAngle(UP, -it.h));
      this.blob.setMatrixAt(n++, _m.compose(_p.set(it.x, it.y + 0.012, it.z), _q, _s.set(it.blob[0], 1, it.blob[1])));
    }
    this.blob.count = n;
    this.blob.visible = n > 0;
    this.blob.instanceMatrix.needsUpdate = true;
  }
}

// ---------------------------------------------------------------- smoke, steam, breath
const KINDS = {
  smoke: { n: 12, how: [4.2, 0.62, 2.7, 0.9], hue: [0.62, 0.65, 0.72, 0.34] },
  wisp: { n: 6, how: [2.6, 0.16, 0.8, 0.2], hue: [0.8, 0.82, 0.86, 0.3] },
  steam: { n: 12, how: [3, 0.5, 1.7, 0.5], hue: [0.95, 0.97, 1, 0.42] },
  flare: { n: 18, how: [6.5, 1.5, 3.4, 2.1], hue: [1.15, 0.13, 0.1, 0.66] }, // red smoke, at a march
  under: { n: 12, how: [2.6, 0.42, 1.5, 0.35], hue: [0.95, 0.95, 0.95, 1.46] }, // lit from below
};
/** Puffs live in the shader alone: an emitter costs nothing once it is set down. */
export class Puffs {
  constructor(scene, sky, max) {
    this.max = max;
    const g = (this.g = new THREE.InstancedBufferGeometry());
    g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    this.a = ['at', 'how', 'hue'].map((k) => {
      const a = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4);
      g.setAttribute(k, a);
      return a;
    });
    g.instanceCount = 0;
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: { time: U.time, night: U.night, tNoise: U.noise, horizon: sky.uniforms.horizon, sunCol: sky.uniforms.sunCol, glow: sky.uniforms.glow },
      vertexShader: /* glsl */ `
        attribute vec4 at, how, hue; uniform float time; varying vec2 vU; varying float vT, vS, vF; varying vec4 vHue;
        void main(){
          // how: life, size, rise, drift
          float n = time / how.x + at.w, t = fract(n), k = fract(sin(floor(n) * 12.9 + at.w * 78.2) * 43758.5);
          vec3 p = at.xyz + vec3(how.w * t * t + .25 * how.y * sin(k * 40. + t * 3.), how.z * t * (1.3 - .3 * t), .6 * how.w * t * t + .25 * how.y * cos(k * 70. + t * 2.));
          vec4 v = viewMatrix * vec4(p, 1.);
          v.xy += position.xy * how.y * (.25 + .95 * t);
          vU = position.xy; vT = t; vS = k; vHue = hue; vF = smoothstep(145., 105., -v.z);
          gl_Position = projectionMatrix * v;
        }`,
      fragmentShader: /* glsl */ `
        uniform sampler2D tNoise; uniform vec3 horizon, sunCol; uniform float night, glow; varying vec2 vU; varying float vT, vS, vF; varying vec4 vHue;
        void main(){
          float r = length(vU), n = texture2D(tNoise, vU * .16 + vS * 7. + vec2(0., -vT * .12)).r;
          float a = smoothstep(1., .15, r + (n - .5) * .9) * smoothstep(0., .12, vT) * (1. - vT) * (1. - vT * .4);
          vec3 c = vHue.rgb * (horizon * .8 + sunCol * glow * .22 + vec3(.2, .13, .07) * night);
          if (vHue.a > 1.) c += vec3(2.4, 1.35, .5) * pow(1. - vT, 5.);
          gl_FragColor = vec4(c, a * vF * fract(vHue.a));
          if (gl_FragColor.a < .004) discard;
        }`,
    }));
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 3;
    scene.add(this.mesh);
    this.from = new Set();
  }
  add(x, y, z, kind, k = 1) {
    const e = { x, y, z, k, ...KINDS[kind] };
    this.from.add(e);
    this.lay();
    return e;
  }
  drop(e) { if (this.from.delete(e)) this.lay(); }
  lay() {
    const [A, B, C] = this.a.map((a) => a.array);
    let i = 0;
    for (const e of this.from) for (let k = 0; k < e.n && i < this.max; k++, i++) {
      A.set([e.x, e.y, e.z, k / e.n + ((e.x * 7 + e.z * 3) % 1)], i * 4);
      B.set([e.how[0], e.how[1] * e.k, e.how[2] * e.k, e.how[3]], i * 4);
      C.set(e.hue, i * 4);
    }
    for (const a of this.a) a.needsUpdate = true;
    this.g.instanceCount = i;
    this.mesh.visible = i > 0;
  }
}
