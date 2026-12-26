// What a march in Thessaloniki carries, by its cause (CAUSES in closed.js). Shared code knows it as LOOK.march. No names of people, parties or firms.
import * as THREE from 'three';
import { disc, line } from '../../street/pen.js';

/** Χαλκιδική as on a map, east to the right and north up, in metres of the thing that is carried: the land with its three legs, from the south-west corner on against the clock. The fourth is their own. */
const LAND = [[-0.44, -0.14], [-0.3, -0.24], [-0.21, -0.35], [-0.24, -0.62], [-0.33, -0.84], [-0.22, -0.92], [0.02, -0.86], [0.2, -1], [0.27, -0.94], [0.1, -0.68], [-0.06, -0.5], [-0.12, -0.32], [0, -0.2], [0.2, -0.16], [0.3, -0.24], [0.36, -0.5], [0.42, -0.74], [0.58, -0.96], [0.7, -0.98], [0.72, -0.8], [0.62, -0.52], [0.52, -0.3], [0.5, -0.12],
  [0.66, 0], [0.8, -0.06], [0.98, -0.18], [1.2, -0.36], [1.42, -0.6], [1.5, -0.56], [1.36, -0.32], [1.12, -0.06], [0.92, 0.12], [0.86, 0.32], [0.62, 0.42], [0.5, 0.68], [0.24, 0.78], [-0.1, 0.72], [-0.5, 0.82], [-0.96, 0.72], [-1.3, 0.5], [-1.42, 0.24], [-1.24, 0.08], [-0.86, 0.06]];
const FOURTH = [[-1.2, 0.2], [-1.16, -0.2], [-1.1, -0.56], [-1.2, -0.86], [-1.02, -1], [-0.84, -0.94], [-0.8, -0.62], [-0.86, -0.24], [-0.84, 0.16]];
/** Stands upright and is seen from in front and from behind. */
const plate = (at, deep, out) => {
  const s = new THREE.Shape();
  s.moveTo(...at[0]), s.splineThru([...at.slice(1), at[0]].map((p) => new THREE.Vector2(...p)));
  return new THREE.ExtrudeGeometry(s, { depth: deep, curveSegments: 3, bevelThickness: 0.03, bevelSize: 0.03, bevelOffset: out, bevelSegments: 2 }).translate(0, 0, -deep / 2).rotateY(Math.PI / 2);
};
const pen = (g, at) => { g.beginPath(); for (const [x, y] of at) g.lineTo(x * 38, -y * 38 - 4); g.closePath(); };
/** The colour of each corner of a shape: from its place to [r, g, b], 0 to 255. */
const dye = (g, f) => {
  const P = g.attributes.position, c = new THREE.Color(), a = new Float32Array(P.count * 3);
  for (let i = 0; i < P.count; i++) c.setRGB(...f(P.getX(i), P.getY(i), P.getZ(i)).map((v) => v / 255), THREE.SRGBColorSpace).toArray(a, i * 3);
  return g.setAttribute('color', new THREE.BufferAttribute(a, 3));
};
const bumps = (a, b) => 0.5 + 0.25 * Math.sin(a * 7.1 + b * 3.3) + 0.25 * Math.sin(b * 8.7 - a * 4.1); // 0 to 1
/** A second floor on four posts, so many metres above the board: what stands there is seen over the flags. */
const raised = (k, y) => {
  for (const x of [-0.8, 0.8]) for (const z of [-0.62, 0.62]) k.tube([x, 1.4, z], [x * 0.94, 1.4 + y, z * 0.94], 0.035, 0.035, 0xb58a55, {}, 6);
  k.slab(1.9, 0.05, 1.6, 0, 1.35 + y, 0, 0.03, 0x8a6a42, { rough: 0.9 });
};
/** A block of something minced. */
const lumpy = (w, h, d, n) => {
  const g = new THREE.BoxGeometry(w, h, d, 4, 1, 4).translate(0, h / 2, 0), P = g.attributes.position;
  for (let v = 0; v < P.count; v++) { const q = 1 + 0.07 * (bumps((P.getX(v) + P.getY(v)) * 9 + n, (P.getZ(v) - P.getY(v)) * 9) - 0.6); P.setX(v, P.getX(v) * q), P.setZ(v, P.getZ(v) * q); }
  return g.computeVertexNormals(), g;
};

export default {
  /** For each cause the banner in front first. A slash is a new line. */
  banners: [
    ['ΤΕΤΑΡΤΟ ΠΟΔΙ ΤΩΡΑ', 'ΜΕ ΤΡΙΑ ΠΟΔΙΑ ΚΟΥΤΣΑΙΝΕΙ', 'ΧΩΡΑΝΕ ΚΙ ΑΛΛΕΣ ΟΜΠΡΕΛΕΣ'],
    ['Η ΜΠΟΥΓΑΤΣΑ ΕΧΕΙ ΚΑΙ ΚΙΜΑ', 'Η ΑΧΝΗ ΔΕΝ ΕΙΝΑΙ ΥΠΟΧΡΕΩΤΙΚΗ', 'ΟΧΙ ΜΟΝΟ ΚΡΕΜΑ'],
    ['ΜΙΑ ΘΕΣΗ ΓΙΑ ΟΛΟΥΣ', 'ΓΥΡΙΖΟΥΜΕ ΑΠΟ ΤΗΝ ΤΡΙΤΗ', 'ΔΥΟ ΛΕΠΤΑ ΜΕ ΑΛΑΡΜ'],
    ['ΟΧΙ ΣΤΗ ΒΙΑΣΥΝΗ', 'ΘΑ ΓΙΝΕΙ, ΑΛΛΑ ΟΧΙ ΣΗΜΕΡΑ', 'ΧΑΛΑΡΑ ΘΑ ΝΙΚΗΣΟΥΜΕ'],
  ],
  /** Four small ones for each cause. */
  placards: [
    ['ΕΝΑ/ΑΚΟΜΑ', 'ΑΣ ΕΙΝΑΙ/ΚΑΙ/ΜΙΚΡΟ', 'ΟΥΤΕ/ΤΡΑΠΕΖΙ/ΕΤΣΙ', 'ΓΙΑ ΤΑ/ΠΑΙΔΙΑ/ΜΑΣ'],
    ['ΚΟΜΜΕΝΗ,/ΠΑΡΑΚΑΛΩ', 'ΖΕΣΤΗ/Ή ΤΙΠΟΤΑ', 'ΑΠΟ/ΤΙΣ ΕΞΙ/ΤΟ ΠΡΩΙ', 'ΔΙΠΛΗ/ΜΕΡΙΔΑ'],
    ['ΦΕΥΓΕΤΕ;', 'ΧΩΡΑΕΙ./ΕΛΑ,/ΕΛΑ', 'ΠΕΡΙΜΕΝΩ/ΚΑΠΟΙΟΝ', 'ΜΟΝΟ/ΓΙΑ/ΣΗΜΕΡΑ'],
    ['ΣΕ/ΛΙΓΟ', 'ΕΝΑΣ/ΚΑΦΕΣ/ΑΚΟΜΑ', 'ΠΟΥ/ΠΑΤΕ;', 'ΠΗΓΑΙΝΕΤΕ,/ΕΡΧΟΜΑΙ'],
  ],
  /** A flag for each cause, and after them more pictures, for what is carried: [ground, how wide for a height of 1, what is on it], drawn 100 high around the middle. */
  flags: [
    // the three legs, and with dashes the one that is missing
    ['#17679a', 1.42, (g) => { (g.fillStyle = '#efe6cc'), pen(g, LAND), g.fill(), (g.strokeStyle = '#f2c12e'), (g.lineWidth = 4), g.setLineDash([7, 7]), pen(g, FOURTH), g.stroke(), g.setLineDash([]); }],
    // cut into nine, and one of them is gone
    ['#7a1f2b', 1.42, (g) => { for (let i = 0; i < 9; i++) if (i !== 2) (g.fillStyle = i % 2 ? '#dc9f4a' : '#e8b765'), g.fillRect(-43 + (i % 3) * 30, -39 + Math.floor(i / 3) * 27, 26, 23), (g.fillStyle = '#5a3420'), g.fillRect(-43 + (i % 3) * 30, -20 + Math.floor(i / 3) * 27, 26, 4); }],
    // the sign they have been looking for
    ['#1c56a6', 1.42, (g) => { g.lineWidth = 13, (g.strokeStyle = '#f4efe2'), line(g, 13, [-30, 36], [-30, -34], [-8, -34]), g.beginPath(), g.arc(-8, -15, 19, -Math.PI / 2, Math.PI / 2), g.stroke(), line(g, 13, [-8, 4], [-28, 4]), g.beginPath(), (g.lineWidth = 8), g.arc(33, -16, 13, -Math.PI * 0.95, Math.PI * 0.4), g.lineTo(33, 12), g.stroke(), disc(g, 33, 30, 5.5); }],
    // there is time
    ['#2c6848', 1.42, (g) => {
      g.beginPath(), g.moveTo(-52, 32), g.quadraticCurveTo(-30, 12, 8, 18), g.quadraticCurveTo(30, 20, 34, -8), g.quadraticCurveTo(38, -22, 48, -14), g.quadraticCurveTo(54, 6, 44, 22), g.quadraticCurveTo(38, 32, 22, 32), g.fill(), disc(g, -6, -6, 29);
      g.strokeStyle = '#f4efe2', line(g, 3.5, [41, -14], [36, -34]), line(g, 3.5, [47, -14], [52, -32]), disc(g, 36, -35, 3.5), disc(g, 52, -33, 3.5);
      g.strokeStyle = '#2c6848', g.lineWidth = 5, g.beginPath();
      for (let a = 0; a < 15; a += 0.3) g.lineTo(-6 + Math.cos(a) * (2 + a * 1.5), -6 + Math.sin(a) * (2 + a * 1.5));
      g.stroke();
    }],
    ['#f2c12e', 1.5, (g, F) => { (g.fillStyle = '#a3161a'), (g.textAlign = 'center'), (g.font = `900 62px ${F}`), g.fillText('ΝΕΟ!', 0, 22, 136); }],
    ['#f6f3ea', 1.4, (g, F) => { (g.fillStyle = '#14306e'), (g.textAlign = 'center'); for (const [t, y] of [['ΕΡΧΟΜΑΙ', -8], ['ΣΕ ΔΥΟ ΛΕΠΤΑ', 32]]) (g.font = `900 34px ${F}`), g.fillText(t, 0, y, 126); }],
    ['#f1ede2', 1.7, (g, F) => { (g.fillStyle = '#7a1f2b'), (g.textAlign = 'center'); for (const [t, y] of [['ΑΠΟ ΠΙΣΩ', -8], ['ΕΙΝΑΙ ΜΕ ΚΡΕΜΑ', 32]]) (g.font = `900 32px ${F}`), g.fillText(t, 0, y, 154); }],
  ],
  /** For each cause something much too large, on two poles. It took them all night. k: a Kit, pic: where picture n of `flags` is on the sheet. */
  bigs: [
    // Χαλκιδική, on her legs. The new one is of planks, and held by tape
    (k, pic) => {
      const m = 0.88, put = (x = 0, y = 0, z = 0, ...turn) => k.at(x * m, 2.91 + y * m, z * m - 0.15, turn[0] ?? 0, turn[1] ?? 0, 0, m);
      raised(k, 0.6), put().add(plate(LAND, 0.1, 0.02), 0xe6d3a0, { rough: 0.95 }).add(plate(LAND, 0.19, -0.05), 0x7f9450, { rough: 0.95 }).add(plate(FOURTH, 0.14, 0), 0xc4351f, { rough: 0.8 });
      for (const y of [-0.74, -0.42, -0.1]) k.box(0.21, 0.012, 0.44, 0, y, 1, 0x7c1c10); // where one plank ends
      for (const s of [1, -1]) {
        for (const [y, z] of [[0.5, 0.75], [0.38, 0.45], [0.52, 0.3], [0.2, 0.2], [0.4, -0.15], [0.3, -0.42], [0.05, -0.2], [-0.62, -0.5]]) k.tube([s * 0.12, y, z], [s * 0.12, y + 0.17, z], 0.055, 0, 0x3e5c2c, { rough: 1 }, 6);
        k.add(new THREE.PlaneGeometry(0.46, 0.31).rotateY((s * Math.PI) / 2).translate(s * 0.115, -0.46, 1), 0xffffff, { pic: pic(4), rough: 0.7 });
      }
      for (const s of [1, -1]) for (const r of [0.3, -0.35]) put(s * 0.132, 0.1, 1.02, 0, 0).add(new THREE.BoxGeometry(0.012, 0.07, 0.62).rotateX(r), 0xc9ced2, { rough: 0.35 });
      // the first parasol is up
      put(0, 0.74, 0.12, 0, 0.12).tube([0, 0, 0], [0, 0.62, 0], 0.014, 0.014, 0xf1efe6, {}, 6);
      for (let i = 0; i < 8; i++) k.add(new THREE.ConeGeometry(0.46, 0.18, 2, 1, true, (i * Math.PI) / 4, Math.PI / 4).translate(0, 0.6, 0), i % 2 ? 0xf4efe2 : 0x17679a, { rough: 0.9 });
      k.at();
    },
    // the whole tray, cut
    (k, pic) => {
      k.at(0, 2.75, 0, 0, -0.92).slab(2, 0.05, 2.5, 0, -0.06, 0, 0.04, 0xaeb4b8, { rough: -0.35 }).slab(1.92, 0.012, 2.42, 0, 0, 0, 0.02, 0xf1ede2, { rough: 0.9 });
      const N = 5, M = 4, w = 2.06 / N, l = 1.6 / M, spot = (i, j) => [(j - (M - 1) / 2) * (l + 0.055), (i - (N - 1) / 2) * (w + 0.055)];
      for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) {
        const [x, z] = spot(i, j), n = i * 7 + j * 3;
        if ((i === N - 1 && j === 0) || (i === 1 && j === 3)) { // somebody could not wait
          for (let c = 0; c < 7; c++) k.ball(x + (bumps(c * 2, n) - 0.5) * 0.3, 0.025, z + (bumps(n, c * 3) - 0.5) * 0.3, 0.022, 0.018, 0.02, c % 3 ? 0x5a3520 : 0xd8a254, { rough: 0.9 }, 5);
          continue;
        }
        k.box(l, 0.07, w, x, 0.012, z, 0xd8a254, { rough: 0.8 }).add(lumpy(l - 0.02, 0.17, w - 0.02, n).translate(x, 0.075, z), n % 2 ? 0x5a3520 : 0x68402a, { rough: 0.95 });
        const g = new THREE.BoxGeometry(l + 0.012, 0.1, w + 0.012, 5, 1, 6).translate(0, 0.05, 0), P = g.attributes.position;
        for (let v = 0; v < P.count; v++) if (P.getY(v) > 0.09) P.setY(v, 0.07 + 0.06 * bumps(P.getX(v) * 3 + n, P.getZ(v) * 3 - n) * (Math.abs(P.getX(v)) < l * 0.47 && Math.abs(P.getZ(v)) < w * 0.47));
        g.computeVertexNormals();
        k.add(dye(g.translate(x, 0.235, z), (a, b, c) => { const t = bumps(a * 5, c * 5) ** 1.5 * (b > 0.3 ? 1 : 0.35); return [236 - 88 * t, 180 - 100 * t, 94 - 66 * t]; }), 0xffffff, { rough: 0.5 });
      }
      k.add(new THREE.PlaneGeometry(1.26, 0.74).rotateZ(Math.PI / 2).rotateX(Math.PI / 2).translate(0, -0.068, 0), 0xffffff, { pic: pic(6), rough: 0.8 });
      // what it is cut with
      k.at(0.32, 3.57, -0.52, 0.5, 0.1, 0.12).slab(0.02, 0.5, 0.86, 0, -0.42, 0, 0.008, 0xc9ced2, { rough: -0.18 }).tube([0, -0.02, 0.36], [0, 0.02, 0.9], 0.045, 0.055, 0x2a1a12, { rough: 0.5 }, 10).at();
      for (const z of [-0.7, 0.7]) k.tube([-0.75, 1.42, z], [-0.35, 3.17, z], 0.03, 0.03, 0xb58a55, {}, 6).tube([0.62, 1.42, z], [0.5, 2.04, z], 0.03, 0.03, 0xb58a55, {}, 6);
    },
    // they have not found one, so they still have it with them. Its warning lights are on
    (k, pic) => {
      const side = (at, deep, colour, o, edge = 0.05) => {
        const s = new THREE.Shape();
        s.moveTo(...at[0]);
        for (const p of at.slice(1)) p.length > 2 ? s.quadraticCurveTo(...p) : s.lineTo(...p);
        k.add(new THREE.ExtrudeGeometry(s, { depth: deep, curveSegments: 8, bevelThickness: edge, bevelSize: edge, bevelSegments: 3 }).translate(0, 0, -deep / 2), colour, o);
      };
      const body = 0xe9d9a8, [m, put] = [1.28, (x = 0, y = 0, z = 0) => k.at(x * m, 2.3 + y * m, z * m, 0, 0, 0, m)];
      raised(k, 0.9), put(), side([[-1.02, 0.24], [-1.1, 0.24, -1.1, 0.4], [-1.08, 0.66, -0.96, 0.7], [0.4, 0.72], [0.98, 0.66, 1.06, 0.46], [1.08, 0.24, 1, 0.24]], 0.98, body, { rough: 0.25 });
      side([[-0.9, 0.7], [-0.78, 1.04, -0.66, 1.06], [-0.05, 1.08, 0.06, 1.05], [0.3, 0.88, 0.44, 0.7]], 0.84, 0x1d2529, { rough: 0.08 }, 0.03);
      side([[-0.75, 1.055], [-0.7, 1.13, -0.6, 1.13], [-0.1, 1.15, 0, 1.13], [0.08, 1.11, 0.1, 1.06]], 0.86, body, { rough: 0.25 }, 0.03);
      for (const s of [1, -1]) {
        for (const [a, b] of [[[-0.92, 0.7], [-0.72, 1.07]], [[-0.2, 0.7], [-0.22, 1.08]], [[0.46, 0.7], [0.08, 1.07]]]) k.tube([...a, s * 0.45], [...b, s * 0.445], 0.026, 0.022, body, { rough: 0.25 }, 6);
        for (const x of [-0.66, 0.66]) k.tube([x, 0.2, s * 0.42], [x, 0.2, s * 0.56], 0.2, 0.2, 0x17181a, { rough: 0.9 }, 18).tube([x, 0.2, s * 0.555], [x, 0.2, s * 0.575], 0.11, 0.09, 0xd3d7d9, { rough: -0.25 }, 14);
        k.box(0.62, 0.012, 0.012, -0.5, 0.56, s * 0.535, 0x8d8157).box(0.09, 0.022, 0.02, -0.3, 0.6, s * 0.54, 0xd3d7d9, { rough: -0.3 }).box(1.7, 0.03, 0.012, 0, 0.42, s * 0.54, 0xb9bec2, { rough: -0.3 });
        k.ball(1.04, 0.52, s * 0.36, 0.07, 0.095, 0.095, 0xeef2f2, { rough: 0.05 }, 12).box(0.03, 0.055, 0.15, 1.12, 0.37, s * 0.42, 0xff8a1c, { glow: 12.5 });
        k.box(0.03, 0.15, 0.1, -1.145, 0.46, s * 0.43, 0xa3161a, { glow: 1 }).box(0.032, 0.055, 0.1, -1.146, 0.4, s * 0.43, 0xff8a1c, { glow: 12.5 });
        k.ball(0.36, 0.76, s * 0.6, 0.04, 0.045, 0.06, body, { rough: 0.25 }, 8);
      }
      for (const [x, y] of [[1.09, 0.29], [-1.12, 0.29]]) k.slab(0.07, 0.07, 1.06, x, y, 0, 0.03, 0xb9bec2, { rough: -0.3 });
      k.box(0.02, 0.07, 0.3, 1.135, 0.38, 0, 0xf4f4f0).box(0.02, 0.02, 0.46, 1.075, 0.55, 0, 0x2a2c2e);
      // the note behind the windscreen
      put(0.325, 0.9, 0.12), k.add(new THREE.PlaneGeometry(0.3, 0.2).rotateY(Math.PI / 2).rotateZ(0.78), 0xffffff, { pic: pic(5), rough: 0.8 });
      put(-0.93, 0.88, 0), k.add(new THREE.PlaneGeometry(0.34, 0.2).rotateY(-Math.PI / 2).rotateZ(-0.42), 0xffffff, { pic: pic(5), rough: 0.8 });
      k.at();
    },
    // one coffee, for the whole day. A snail is on its way up
    (k) => {
      k.at(0, 1.4).lathe([[0, 0.03], [0.86, 0.03], [0.96, 0.08], [0.98, 0.07], [0.88, 0], [0, 0]], 0xb9bec2, { rough: -0.25 }, 28);
      const g = new THREE.LatheGeometry([[0, 0.05], [0.5, 0.05], [0.53, 0.1], [0.55, 0.5], [0.58, 0.9], [0.61, 1.3], [0.635, 1.6], [0.66, 1.9], [0.675, 2.1]].map(([r, y]) => new THREE.Vector2(r, y)), 28);
      k.add(dye(g, (x, y, z) => { const a = Math.atan2(z, x), t = Math.min(1, Math.max(0, (y - 1.1 - 0.35 * bumps(a * 2.2, y)) / 0.62)); return [62 + 148 * t, 34 + 140 * t, 20 + 108 * t]; }), 0xffffff, { rough: 0.1 });
      k.ring(0, 2.11, 0, 0.678, 0.022, 0xe9f1f3, { rough: 0.05 }, 28).ring(0, 0.09, 0, 0.53, 0.03, 0xdfe8ea, { rough: 0.05 }, 24);
      const foam = new THREE.SphereGeometry(0.665, 26, 8, 0, Math.PI * 2, 0, Math.PI / 2), P = foam.attributes.position;
      for (let i = 0; i < P.count; i++) P.setY(i, 2.07 + P.getY(i) * 0.3 + 0.03 * bumps(P.getX(i) * 4, P.getZ(i) * 4));
      foam.computeVertexNormals(), k.add(dye(foam, (x, y, z) => { const b = bumps(x * 6, z * 6); return [205 + 25 * b, 172 + 30 * b, 128 + 32 * b]; }), 0xffffff, { rough: 0.9 });
      for (const [x, z, r] of [[0.28, 0.2, 0.4], [-0.12, -0.34, 1.1], [0.3, -0.24, 0.1]]) k.at(x, 3.66, z, r, 0.35, 0.2).slab(0.26, 0.22, 0.26, 0, 0, 0, 0.04, 0xcfe0e4, { rough: 0.04 });
      const bend = [[-0.05, 2.2, 0.1], [-0.16, 2.95, 0.24], [-0.2, 3.12, 0.31], [-0.16, 3.2, 0.4], [-0.06, 3.3, 0.78]];
      k.at(0, 1.4).rod(bend, 0.05, 0xb3261e, { rough: 0.4 }, 24, 9);
      for (let i = 0; i < 6; i++) k.ring(-0.075 - i * 0.017, 2.42 + i * 0.1, 0.13 + i * 0.02, 0.05, 0.012, 0xf4efe2, { rough: 0.4 }, 9);
      // the snail, on the edge as one sees it from in front
      k.at(0.08, 2.36, -0.66, -Math.PI / 2, Math.PI / 2 - 0.05, 0, 0.95).ball(0, 0, 0, 0.36, 0.09, 0.12, 0xc9b48a, { rough: 0.35 }, 12).ball(0.33, 0.1, 0, 0.09, 0.13, 0.08, 0xc9b48a, { rough: 0.35 }, 10);
      k.ball(-0.06, 0.22, 0, 0.24, 0.23, 0.13, 0x8a5226, { rough: 0.3 }, 14);
      for (const q of [1, -1]) k.rod(Array.from({ length: 15 }, (_, i) => [-0.06 + Math.cos(i * 0.85) * (0.21 - i * 0.0135), 0.22 + Math.sin(i * 0.85) * (0.21 - i * 0.0135), q * (0.08 + i * 0.004)]), 0.022, 0xe3c48c, { rough: 0.3 }, 40, 4);
      for (const z of [-0.045, 0.045]) k.tube([0.37, 0.2, z], [0.45, 0.36, z * 1.8], 0.013, 0.01, 0xc9b48a, {}, 5).ball(0.45, 0.37, z * 1.8, 0.024, 0.024, 0.024, 0x1b1b1d, { rough: 0.2 }, 6);
      k.at();
    },
  ],
  /** What they shout, one tape for each cause (rally.js). */
  tapes: ['march-thessaloniki-0', 'march-thessaloniki-1', 'march-thessaloniki-2', 'march-thessaloniki-3'],
};
