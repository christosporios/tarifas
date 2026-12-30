// What a street seller has at a red light, as it is once it is in the cab: a scented tree at the mirror, a magnet on the taximeter, and company for the dog under the rear window (back.js).
// And a paper cone of chestnuts from the street, which gets emptier with every passenger who takes one. The potato is from us, for whoever we give it to, and the koulouri for whoever has found the places of Thessaloniki (game/visits.js).
// Fetched by own.js for those who have bought any of it. All of it wears the shaders the cab has already, so nothing has to be compiled for it.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { inSteps } from '../breathe.js';
import { bought, PIECES } from '../game/bought.js';
import { driver } from '../game/driver.js';
import { SMALL } from '../level.js';
import { TOUCH } from '../ui/touch.js';
import { rise } from './front.js';
import { carve, compiled, mesh, panel, puff, rbox, stuff } from './kit.js';

const FACE = -Math.PI / 2; // towards the back of the cab
const clamp = THREE.MathUtils.clamp;
function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w, c.height = h;
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return { g: c.getContext('2d'), t };
}

// ---------------------------------------------------------------- the tree
const TREE = { w: 0.046, h: 0.074, string: 0.036 };
/** Three tiers and a foot, from the top down the right side: [how far from the middle, how high], in parts of its size. */
const TIERS = [[0, 0.5], [0.1, 0.39], [0.27, 0.22], [0.17, 0.225], [0.38, 0.0], [0.25, 0.005], [0.5, -0.27], [0.16, -0.27], [0.18, -0.5]];
function tree(M) {
  const { w, h, string } = TREE, all = new THREE.Group(), s = new THREE.Shape(), side = TIERS.map(([x, y]) => [x * w, y * h]), { g, t } = canvas(256, 412);
  s.moveTo(...side[0]);
  for (const [x, y] of side.slice(1)) s.lineTo(x, y);
  for (const [x, y] of side.slice(1).reverse()) s.lineTo(-x, y);
  s.closePath();
  g.fillStyle = '#1c7a3c', g.fillRect(0, 0, 256, 412);
  g.strokeStyle = '#0e5528', g.lineWidth = 7, g.lineCap = 'round';
  for (let y = 62; y < 316; y += 21) for (let x = -120 + ((y / 21) % 2) * 14; x < 390; x += 28) g.beginPath(), g.moveTo(x, y), g.lineTo(x + 9, y + 15), g.stroke(); // needles
  g.fillStyle = '#f2efdf', g.fillRect(0, 322, 256, 90);
  g.fillStyle = '#1c7a3c', g.textAlign = 'center', g.font = '800 34px Arial', g.fillText('ΠΕΥΚΟ', 128, 372, 80);
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.0014, bevelEnabled: false }), { position: p, uv } = geo.attributes;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  mesh(geo.translate(0, -string - h / 2, -0.0007), stuff({ map: t, roughness: 0.7 }), all);
  mesh(new THREE.CylinderGeometry(0.0006, 0.0006, string, 5).translate(0, -string / 2, 0), M.thread, all, false);
  return all;
}

// ---------------------------------------------------------------- the magnet
const PLATE = [0.084, 0.047];
/** As it is sold in every kiosk, for whoever has children at home. */
function plate(woman) {
  const { g, t } = canvas(672, 376), text = (s, y, size) => ((g.font = `800 ${size}px "Arial Narrow", Arial`), g.fillText(s, 336, y, 584));
  const blue = g.createLinearGradient(0, 0, 0, 376);
  blue.addColorStop(0, '#2350a8'), blue.addColorStop(1, '#143078');
  g.fillStyle = blue, g.fillRect(0, 0, 672, 376);
  g.strokeStyle = '#e9e4d2', g.lineWidth = 8, g.strokeRect(20, 20, 632, 336);
  g.fillStyle = '#fbf7ea', g.textAlign = 'center';
  text('ΜΗΝ ΤΡΕΧΕΙΣ,', 168, 122), text(woman ? 'ΜΑΜΑ' : 'ΜΠΑΜΠΑ', 306, 134);
  return t;
}
function magnet() {
  const all = new THREE.Group(), [w, h] = PLATE, face = stuff({ map: plate(driver.woman), roughness: 0.24, clearcoat: 0.8 });
  mesh(rbox(w, h, 0.0032, 0.0014), stuff({ color: 0xc4c7ca, metalness: 1, roughness: 0.3 }), all);
  mesh(panel(w - 0.003, h - 0.003, 0.0022).translate(0, 0, 0.0018), face, all, false);
  Object.assign(all.userData, { face, woman: driver.woman });
  return all;
}

// ---------------------------------------------------------------- the dog
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
const bone = (x, y, z, [ax, ay, az], [bx, by, bz], ra, rb) => {
  const ux = bx - ax, uy = by - ay, uz = bz - az, px = x - ax, py = y - ay, pz = z - az, t = clamp((px * ux + py * uy + pz * uz) / (ux * ux + uy * uy + uz * uz), 0, 1);
  return Math.hypot(px - ux * t, py - uy * t, pz - uz * t) - (ra + (rb - ra) * t);
};
/** Bones in millimetres: [from, to, how thick there and there, how softly it joins the rest, whether there is one on either side]. */
const flesh = (bones) => (x, y, z) => bones.reduce((d, [a, b, ra, rb, k, twin]) => smin(d, bone(x * 1000, y * 1000, (twin ? Math.abs(z) : z) * 1000, a, b, ra, rb), k), 99) / 1000;
// it lies on its belly and looks ahead, towards +x. The head sits on a pin in the neck
const BODY = [[[-36, 18, 0], [16, 21, 0], 17, 16.5, 10], [[-36, 13, 13], [-19, 8, 19], 12.5, 7.5, 8, 1], [[-20, 6, 19], [-8, 5.5, 20], 6, 5, 5, 1], [[14, 13, 11], [30, 7, 11.5], 9.5, 6.5, 8, 1], [[30, 6.5, 11.5], [47, 5.8, 11], 6, 5.6, 5, 1], [[17, 24, 0], [29, 44, 0], 14, 8.5, 9], [[-50, 14, 0], [-62, 7, 12], 5, 3.6, 6], [[-62, 6, 12], [-50, 5, 28], 3.8, 2.6, 4]];
const NECK = [0.029, 0.047];
const HEAD = [[[-1, 9, 0], [8, 10, 0], 14.2, 13, 6], [[14, 5, 0], [28, 2.5, 0], 9, 7, 6], [[-1, 17, 11.5], [-5, -5, 17.5], 4.6, 6.6, 4, 1]];
/** As flock on plastic: lighter below and at the muzzle, darker on the back and the ears. At which place of a strip of colours, from 0 to 1. */
const COATS = [[210, 170, 116], [150, 96, 48], [66, 38, 20]];
function* dog() {
  const h = SMALL ? 0.0032 : 0.0023, { g, t } = canvas(64, 4), all = new THREE.Group(), head = new THREE.Group();
  const strip = g.createLinearGradient(2, 0, 62, 0);
  COATS.forEach(([r, gr, b], i) => strip.addColorStop(i / 2, `rgb(${r},${gr},${b})`));
  g.fillStyle = strip, g.fillRect(0, 0, 64, 4);
  const coat = stuff({ map: t, roughness: 0.86, specularIntensity: 0.5 }), dark = stuff({ color: 0x0c0a09, roughness: 0.12, clearcoat: 0.8 });
  const part = function* (bones, lo, hi, paint) {
    const m = yield* carve(flesh(bones), lo, hi, h, (...p) => [paint(...p), 0, 0]), { color, position } = m.attributes;
    m.setAttribute('uv', new THREE.BufferAttribute(Float32Array.from({ length: position.count * 2 }, (_, i) => (i % 2 ? 0.5 : (color.getX(i >> 1) * 60 + 2) / 64)), 2)); // colours in the points would take a shader of their own
    m.deleteAttribute('color');
    return m;
  };
  const S = THREE.MathUtils.smoothstep;
  mesh(yield* part(BODY, [-0.072, -0.001, -0.04], [0.058, 0.058, 0.04], (x, y, z) => clamp(0.5 * S(y, 0.004, 0.013) + 0.45 * S(y, 0.027, 0.036) * S(-x, -0.022, 0.004) - 0.3 * S(x, 0.03, 0.04) * S(-y, -0.012, -0.008) - 0.35 * S(x, 0.024, 0.032) * S(0.007 - Math.abs(z), 0, 0.004), 0, 1)), coat, all);
  head.position.set(...NECK, 0);
  all.add(head);
  mesh(yield* part(HEAD, [-0.024, -0.02, -0.03], [0.04, 0.03, 0.03], (x, y, z) => clamp(0.5 + 0.5 * S(Math.abs(z), 0.0125, 0.0155) * S(-x, -0.008, -0.002) - 0.5 * S(x, 0.014, 0.024) + 0.16 * S(y, 0.014, 0.022), 0, 1)), coat, head);
  mesh(puff(0.0032, 0.0028, 0.0042, 1, 1, 14, 10).translate(0.0345, 0.0052, 0), dark, head, false);
  for (const s of [-1, 1]) mesh(puff(0.0024, 0.0027, 0.0025, 1, 1, 12, 8).translate(0.0178, 0.0128, s * 0.0078), dark, head, false);
  mesh(new THREE.TorusGeometry(0.0108, 0.0019, 8, 28).rotateX(Math.PI / 2).rotateZ(-0.5).translate(0.0245, 0.0375, 0), stuff({ color: 0xb3261e, roughness: 0.45 }), all);
  Object.assign(all.userData, { head });
  return all;
}

// ---------------------------------------------------------------- the chestnuts
const CONE = { r: 0.036, h: 0.115 };
/** Where they lie, from the bottom up: whoever takes one takes the uppermost. [across, up, towards the driver, how it is turned] */
const PILE = [[-0.013, -0.017, -0.008, 0.4], [0.013, -0.016, 0.009, 2.1], [-0.017, 0.002, 0.012, 1.2], [0.018, 0.003, -0.009, 3.6], [-0.004, 0.005, -0.017, 5.1], [0.003, 0.017, 0.006, 2.7]];
function nuts() {
  const { r, h } = CONE, all = new THREE.Group(), { g, t } = canvas(256, 128), of = (l) => l.map(([x, y]) => new THREE.Vector2(x, y));
  g.fillStyle = '#c3a878', g.fillRect(0, 0, 256, 128);
  for (let i = 0; i < 260; i++) (g.fillStyle = i % 2 ? 'rgba(120,90,50,.10)' : 'rgba(255,240,210,.10)'), g.fillRect((i * 97) % 256, (i * 53) % 128, 14 + (i % 9), 1);
  (g.fillStyle = 'rgba(90,64,34,.55)'), g.fillRect(70, 0, 3, 128); // where the paper ends
  mesh(new THREE.LatheGeometry(of([[0.002, -h], [r * 0.52, -h * 0.5], [r, 0], [r * 1.02, 0.0014], [r * 0.95, 0.0006], [r * 0.5, -h * 0.5]]), 28), stuff({ map: t, roughness: 0.85 }), all);
  const one = (x, y, z, turn) => new THREE.SphereGeometry(0.0128, 14, 10).scale(1.12, 0.8, 1).rotateX(0.5).rotateY(turn).translate(x, y, z), shell = stuff({ color: 0x3f1d0d, roughness: 0.3, clearcoat: 0.5 });
  const pile = mesh(mergeGeometries(PILE.map((p) => one(...p))), shell, all), cut = mesh(mergeGeometries(PILE.map(([x, y, z, turn]) => new THREE.SphereGeometry(0.0062, 8, 6).scale(1, 0.5, 0.42).translate(0, 0.0088, 0).rotateX(0.5).rotateY(turn).translate(x, y, z))), stuff({ color: 0xe0c38a, roughness: 0.7 }), all, false); // slit before they go on the fire
  Object.assign(all.userData, { parts: [pile, cut] });
  return all;
}

// ---------------------------------------------------------------- the potato
const SPUD = { h: 0.082, r: 0.029 };
const LIME = '#c9ee1c', SILVER = '#c3c8cb', NAVY = '#131b33', GOLD = '#d2a33a';
/** Where its skin is. a: how far round, 0 is the middle of the face; t: how high, from 0 to 1; off: how far outside, for what it wears. */
function spud(a, t, off = 0) {
  const c = 2 * t - 1, r = (SPUD.r * (1.04 - 0.13 * t) + 0.0011 * Math.sin(2 * a + 5 * t) + 0.0008 * Math.sin(3 * a - 7 * t)) * Math.max(0, 1 - Math.abs(c) ** 2.5) ** 0.5 + off;
  return [Math.sin(a) * r + 0.003 * Math.sin(3 * t), t * SPUD.h + off * c, Math.cos(a) * r * 0.9];
}
/** A cloth or a skin on it: from the height `from(a)` to `to(a)`. Its picture goes once round, with the face in the middle, and from the foot to the top. */
function round(from, to, off, nu = 48, nv = 28) {
  const g = new THREE.PlaneGeometry(1, 1, nu, nv), { position: p, uv } = g.attributes;
  for (let i = 0; i < p.count; i++) {
    const a = (uv.getX(i) - 0.5) * 2 * Math.PI, t = from(a) + (to(a) - from(a)) * uv.getY(i);
    p.setXYZ(i, ...spud(a, t, off)), uv.setY(i, t);
  }
  g.computeVertexNormals();
  const { normal: n } = g.attributes;
  for (let j = 0; j <= nv; j++) { // no seam at the back
    const l = j * (nu + 1), r = l + nu, v = new THREE.Vector3(n.getX(l) + n.getX(r), n.getY(l) + n.getY(r), n.getZ(l) + n.getZ(r)).normalize();
    n.setXYZ(l, ...v), n.setXYZ(r, ...v);
  }
  return g;
}
/** Bored, with a moustache, a driver's cap and the vest that has to be in every car. Nobody sells it. */
function potato() {
  const all = new THREE.Group(), body = new THREE.Group(), W = 1024, H = 512, X = (a) => (a / (2 * Math.PI) + 0.5) * W, Y = (t) => (1 - t) * H;
  all.add(body);
  const skin = canvas(W, H), { g } = skin;
  g.fillStyle = '#c99f62', g.fillRect(0, 0, W, H);
  for (let i = 0; i < 420; i++) { // blotches and pores, always the same ones
    const x = (i * 379) % W, y = (i * 211 + ((i * i) % 97)) % H, big = i % 6 === 0;
    g.fillStyle = big ? (i % 4 ? 'rgba(226,190,128,.22)' : 'rgba(140,98,50,.16)') : 'rgba(92,60,28,.5)';
    g.beginPath(), g.ellipse(x, y, big ? 26 + (i % 19) : 1.6 + (i % 3) * 0.8, big ? 15 + (i % 11) : 1.4, i, 0, 7), g.fill();
  }
  g.strokeStyle = 'rgba(96,62,30,.75)', g.lineWidth = 4, g.lineCap = 'round';
  for (const [a, t] of [[1.05, 0.62], [-1.2, 0.7], [2.3, 0.6], [-2.4, 0.75]]) g.beginPath(), g.arc(X(a), Y(t), 11, 0.3, 2.6), g.stroke(); // its eyes, as a potato has them
  g.lineWidth = 6, g.strokeStyle = '#7a4a2c', g.beginPath(), g.moveTo(X(-0.17), Y(0.475)), g.quadraticCurveTo(X(0.02), Y(0.485), X(0.2), Y(0.462)), g.stroke(); // the mouth: not impressed
  mesh(round(() => 0, () => 1, 0), stuff({ map: skin.t, roughness: 0.78, specularIntensity: 0.5 }), body);

  const white = stuff({ color: 0xf4f1e8, roughness: 0.2, clearcoat: 0.7 }), black = stuff({ color: 0x0d0b0a, roughness: 0.25, clearcoat: 0.6 }), lid = stuff({ color: 0xb98c52, roughness: 0.75 }), hair = stuff({ color: 0x24170f, roughness: 0.85 });
  const on = (a, t, off) => new THREE.Vector3(...spud(a, t, off));
  for (const s of [-1, 1]) {
    const eye = new THREE.Group();
    eye.position.copy(on(s * 0.36, 0.655, -0.0022)), (eye.rotation.y = s * 0.2);
    mesh(new THREE.SphereGeometry(0.0066, 20, 14), white, eye, false);
    mesh(new THREE.SphereGeometry(0.0033, 14, 10).scale(1, 1, 0.45).translate(-0.0014, -0.0008, 0.0059), black, eye, false); // both look at the driver
    mesh(new THREE.SphereGeometry(0.0072, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(0.32), lid, eye, false); // half shut: it has been on since six
    mesh(puff(0.0078, 0.0017, 0.0022, 1, 1, 16, 10).rotateZ(-s * 0.16).translate(0, 0.0094, 0.0038), hair, eye, false);
    body.add(eye);
    mesh(puff(0.0088, 0.0031, 0.003, 1, 1, 18, 10).rotateZ(-s * 0.3).rotateY(s * 0.28).translate(...on(s * 0.26, 0.525, 0.0012)), hair, body, false); // half a moustache
  }
  mesh(puff(0.0042, 0.0046, 0.0044, 1, 1, 16, 12).translate(...on(0, 0.592, 0.0014)), stuff({ color: 0xc08e52, roughness: 0.7 }), body, false);

  const vest = canvas(W, H), v = vest.g;
  v.fillStyle = LIME, v.fillRect(0, 0, W, H);
  v.fillStyle = SILVER, v.fillRect(0, Y(0.31), W, 24), v.fillRect(0, Y(0.2), W, 24);
  v.fillStyle = '#7f9a10', v.fillRect(X(0) - 2, 0, 4, H); // the zip
  const neck = (a) => 0.36 + 0.11 * THREE.MathUtils.smoothstep(Math.abs(a), 0.05, 0.95);
  const cloth = stuff({ map: vest.t, roughness: 0.6, side: THREE.DoubleSide });
  mesh(round(() => 0.07, neck, 0.0016, 64, 12), cloth, body);

  const cap = new THREE.Group(), of = (l) => new THREE.LatheGeometry(l.map(([x, y]) => new THREE.Vector2(x, y)), 36), navy = stuff({ color: NAVY, roughness: 0.8 }), gold = stuff({ color: GOLD, metalness: 0.9, roughness: 0.3 });
  cap.position.set(...spud(0, 0.795).map((n, k) => (k === 1 ? n : k ? 0 : 0.0022))), cap.rotation.set(-0.1, 0, -0.13);
  mesh(of([[0.0243, 0], [0.0249, 0.0085], [0.0325, 0.0175], [0.0322, 0.0196], [0.026, 0.0226], [0.012, 0.0242], [0, 0.0245]]).scale(1, 1, 0.95), navy, cap);
  mesh(of([[0.0251, 0.0058], [0.0256, 0.0064], [0.0258, 0.0078], [0.0253, 0.0086]]).scale(1, 1, 0.95), gold, cap, false);
  const peak = new THREE.RingGeometry(0.0236, 0.0375, 32, 4, Math.PI * 1.17, Math.PI * 0.66), { position: q } = peak.attributes;
  for (let i = 0; i < q.count; i++) { // as wide as the cap at both ends, and it falls towards its edge
    const x = q.getX(i), y = q.getY(i), r = Math.hypot(x, y), far = ((r - 0.0236) / 0.0139) * Math.max(0, Math.sin((Math.atan2(-y, x) / Math.PI - 0.17) / 0.66 * Math.PI)) ** 0.6, w = 0.0236 + far * 0.0139;
    q.setXYZ(i, (x / r) * w, 0.0012 - far * 0.0058, (-y / r) * w * 0.95);
  }
  peak.computeVertexNormals();
  mesh(peak, stuff({ color: 0x0b0c10, roughness: 0.12, clearcoat: 1, side: THREE.DoubleSide }), cap);
  mesh(puff(0.0046, 0.0046, 0.0014, 1, 1, 18, 10).rotateX(-0.6).translate(0, 0.0132, 0.0278), gold, cap, false);
  body.add(cap);
  Object.assign(all.userData, { body });
  return all;
}

// ---------------------------------------------------------------- the koulouri
const RING = { r: 0.0235, thick: 0.0074, string: 0.026, seeds: SMALL ? 380 : 820 };
const TURN = Math.PI * 2;
const colors = (...all) => all.map((c) => new THREE.Color(c));
const CRUST = colors(0xe3a550, 0xc47a2a, 0x8f4d1a), SESAME = colors(0xfff1cd, 0xf3d9a0, 0xd9a75f); // from pale to well baked

/** How uneven the dough is, from -1 to 1. a: round the ring, b: round the dough itself. It is the same again after a full round. */
const uneven = (a, b) => Math.sin(a * 3 + 0.8) * 0.5 + Math.sin(a * 5 - b * 2) * 0.3 + Math.sin(a * 11 + b * 3) * 0.2;
/** A place on the crust. It was rolled by hand: thicker here than there, and not quite round. */
function onCrust(a, b, out) {
  const thick = RING.thick * (1 + uneven(a, 0) * 0.13 + uneven(a, b) * 0.05);
  const far = RING.r * (1 + Math.cos(a * 2 + 0.6) * 0.035) + Math.cos(b) * thick;
  return out.set(Math.cos(a) * far, Math.sin(a) * far, Math.sin(b) * thick * 0.9);
}
/** How well it is baked there, from 0 to 1: most on the outside, least in the hole. */
const baked = (a, b) => clamp(0.5 + Math.cos(b) * 0.28 + uneven(a + 2, b) * 0.34, 0, 1);
const shade = ([pale, middle, dark], k, out) => (k < 0.5 ? out.lerpColors(pale, middle, k * 2) : out.lerpColors(middle, dark, k * 2 - 1));
/** Gives every point of a shape its colour: color(i). */
function tint(geo, color) {
  const all = new Float32Array(geo.attributes.position.count * 3);
  for (let i = 0; i < all.length; i += 3) color(i / 3).toArray(all, i);
  return geo.setAttribute('color', new THREE.BufferAttribute(all, 3));
}

function dough() {
  const geo = new THREE.TorusGeometry(RING.r, RING.thick, SMALL ? 12 : 18, SMALL ? 48 : 80), { position, uv } = geo.attributes;
  const p = new THREE.Vector3(), color = new THREE.Color();
  for (let i = 0; i < position.count; i++) position.setXYZ(i, ...onCrust(uv.getX(i) * TURN, uv.getY(i) * TURN, p));
  geo.computeVertexNormals();
  return tint(geo, (i) => shade(CRUST, baked(uv.getX(i) * TURN, uv.getY(i) * TURN), color));
}

/** One seed, lying flat on the crust and pointing where it fell. */
function seed(i) {
  const any = (k) => (Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1; // from -1 to 1, and the same every time
  const a = i * 0.7548777 * TURN + any(1) * 0.1, b = i * 0.5698403 * TURN + any(2) * 0.35; // steps that leave no part of the ring bare
  const geo = new THREE.SphereGeometry(1, 6, 3), { position } = geo.attributes, size = 1 + any(3) * 0.18;
  for (let k = 0; k < position.count; k++) {
    const x = position.getX(k), narrow = 0.72 - x * 0.28; // a drop, pointed at one end
    position.setXYZ(k, x * 0.0017 * size, position.getY(k) * 0.0006, position.getZ(k) * 0.0014 * narrow * size);
  }
  const at = onCrust(a, b, new THREE.Vector3()), core = new THREE.Vector3(Math.cos(a), Math.sin(a), 0).multiplyScalar(RING.r);
  const up = at.clone().sub(core).normalize(), along = new THREE.Vector3(any(4), any(5), any(6)).cross(up).normalize();
  const lies = new THREE.Matrix4().makeBasis(along, up, along.clone().cross(up)).setPosition(at.addScaledVector(up, 0.0002));
  geo.applyMatrix4(lies).computeVertexNormals();
  const color = shade(SESAME, clamp(baked(a, b) * 0.7 + any(7) * 0.35, 0, 1), new THREE.Color());
  return tint(geo, () => color);
}

/** A ring of bread with sesame all over, on a string at the mirror. */
function koulouri(M) {
  const { r, thick, string, seeds } = RING, all = new THREE.Group(), middle = -string - r - thick;
  mesh(dough().translate(0, middle, 0), stuff({ vertexColors: true, roughness: 0.62 }), all);
  mesh(mergeGeometries(Array.from({ length: seeds }, (_, i) => seed(i))).translate(0, middle, 0), stuff({ vertexColors: true, roughness: 0.5 }), all, false);
  mesh(new THREE.CylinderGeometry(0.0006, 0.0006, string + thick, 5).translate(0, -(string + thick) / 2, 0), M.thread, all, false);
  return all;
}

// ---------------------------------------------------------------- where it goes
/** x: ahead, y: up, z: to the right of the middle of the cab; turn: towards the driver, lean: back. up: on a phone held upright, which sees less to the right. */
const BEHIND = { at: [0.705, 1.03, 0.025], turn: 0.2, lean: 0.05 }; // stuck behind the taximeter, next to the magnet
const PLACE = {
  tree: { at: [0.342, 1.3, 0.006], turn: 0.42, up: { at: [0.335, 1.3, -0.142], turn: 0.3 } },
  koulouri: { at: [0.342, 1.3, -0.114], turn: 0.42, up: { at: [0.335, 1.3, -0.206], turn: 0.3 } }, // to the left of the beads and of the tree, and so far that they do not touch when all of them swing
  magnet: { at: [0.6665, 1.0075, -0.055], turn: 0.34, lean: 0.12 }, // on top of the taximeter
  dog: { at: [0.742, 0.905, 0.25], turn: 0.55, up: { at: [0.635, 0.906, -0.183], turn: 0.2 } }, // to the right of the icon, or between the dials and the taximeter
  nuts: TOUCH ? BEHIND : { at: [0.476, 0.868, 0.062], turn: 0.3, lean: -0.25, up: BEHIND }, // its tip between the slats of a vent, to the right of the driver's arm. On a phone the pedals are there
  potato: { at: [0.725, 0.903, 0.24], turn: 0.4, up: { at: [0.64, 0.904, -0.183], turn: 0.2 } }, // where the dog would be. fine.js makes room for it as well
  beside: { at: [0.725, 0.903, 0.45], turn: 0.55, up: { at: [0.76, 0.955, 0.03], turn: 0.25 } }, // and where it goes if there is a dog: on a phone it looks over the taximeter
};

export class Trinkets {
  constructor(cabin, view) {
    Object.assign(this, { cabin, view, made: {}, up: cabin.camera.aspect < 1, dog: bought.seen.has('dog') });
    this.swing = { a: 0, va: 0, b: 0, vb: 0, w: 0, vw: 0 }; // the tree and the koulouri: forward, sideways, and round its string
    this.nod = { a: 0, va: 0, b: 0, vb: 0 }; // the head: up and down, and to the sides
    this.rock = { a: 0, va: 0, b: 0, vb: 0 }; // the potato, on its round foot: forward, and sideways
  }
  /** Makes one of them and hands it to the card. It is seen once `update` says so. */
  async make(id) {
    const { cabin } = this, thing = id === 'dog' ? await inSteps(dog()) : { tree, magnet, nuts, potato, koulouri }[id](cabin.mat), g = new THREE.Group();
    g.add(thing);
    this.put(id, g);
    thing.visible = false;
    cabin.scene.add(g);
    cabin.hideRear.push(g); // the mirror does without, and shows it again after that
    await compiled(this.view, cabin, [g]);
    this.made[id] = g;
  }
  /** Where it is seen: that depends on how the picture is held. */
  put(id, g) {
    const is = PLACE[id === 'potato' && this.dog ? 'beside' : id], place = (this.up && is.up) || is, { turn, lean = 0 } = place, [x, y, z] = place.at, { places, pad } = this.cabin, [mx, my, mz, size] = places.meter;
    // the taximeter is not in the same place in every car, and neither are the vents
    if (id === 'magnet') g.position.set(mx + 0.0065 * size, my + 0.0555 * size, mz);
    else if (id === 'nuts') g.position.set(...(place === BEHIND ? [mx + 0.045, my + 0.078 * size, mz + 0.08] : places.nuts ?? place.at));
    else g.position.set(x, y + (id === 'dog' || id === 'potato' ? rise(x, z, pad) : 0), z);
    g.userData.turn = FACE - turn + (id === 'dog' ? -Math.PI / 2 : 0); // it looks where the others have their right side
    g.children[0].rotation.set(-lean, g.userData.turn, 0, 'YXZ');
  }
  update(dt, car, has) {
    const { tree, koulouri, magnet, dog, nuts, potato } = this.made, d = Math.min(dt, 0.033), { swing: S, nod: N, cabin } = this, { accel, lateral } = car;
    const up = cabin.camera.aspect < 1, pet = has.has('dog'), turned = up !== this.up || pet !== this.dog || this.pad !== cabin.pad;
    (this.up = up), (this.dog = pet), (this.pad = cabin.pad);
    for (const [id, g] of Object.entries(this.made)) (g.children[0].visible = has.has(id)), turned && this.put(id, g);
    const hang = [tree, koulouri].filter(Boolean);
    if (hang.length) {
      // lighter than the beads next to them: they swing faster, and turn on their strings
      const { a, b } = cabin.swing;
      S.va += ((a - S.a) * 120 - S.va * 3) * d, (S.a += S.va * d);
      S.vb += ((b - S.b) * 120 - S.vb * 3) * d, (S.b += S.vb * d);
      S.vw += (-S.w * 7 - S.vw * 0.7 + lateral * 0.8 - accel * 0.5) * d, (S.w = clamp(S.w + S.vw * d, -0.9, 0.9));
      for (const g of hang) g.rotation.set(S.b, 0, S.a), (g.children[0].rotation.y = g.userData.turn + S.w);
    }
    if (magnet && magnet.children[0].userData.woman !== driver.woman) {
      const { face } = Object.assign(magnet.children[0].userData, { woman: driver.woman });
      face.map.dispose(), (face.map = plate(driver.woman));
    }
    if (nuts && nuts.userData.left !== bought.nuts) {
      const { parts } = nuts.children[0].userData;
      nuts.userData.left = bought.nuts;
      for (const { geometry: q } of parts) q.setDrawRange(0, (q.index.count / PIECES) * bought.nuts);
    }
    if (dog) {
      // a weight on a pin: braking throws the nose down, a bump sets it going, and the road never lets it rest entirely
      const { springs } = car, shake = (Math.random() - 0.5) * Math.min(Math.abs(car.v), 14) * 0.9;
      N.va += (-N.a * 150 - N.va * 2.2 + accel * 7.5 - (springs?.push || 0) * 5 + shake) * d, (N.a = clamp(N.a + N.va * d, -0.55, 0.4));
      N.vb += (-N.b * 110 - N.vb * 2.2 - lateral * 5) * d, (N.b = clamp(N.b + N.vb * d, -0.5, 0.5));
      dog.children[0].userData.head.rotation.set(N.b * 0.5, N.b, N.a);
    }
    if (potato) {
      // it leans forward when the cab brakes and out of every bend, and stands up again by itself
      const R = this.rock, { body } = potato.children[0].userData, bump = (Math.random() - 0.5) * Math.min(Math.abs(car.v), 14) * 0.25;
      R.va += (-R.a * 130 - R.va * 3 + accel * 2.6 + bump) * d, (R.a = clamp(R.a + R.va * d, -0.2, 0.2));
      R.vb += (-R.b * 130 - R.vb * 3 + lateral * 2.6) * d, (R.b = clamp(R.b + R.vb * d, -0.22, 0.22));
      body.rotation.set(R.a, 0, R.b);
    }
  }
}
