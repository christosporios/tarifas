// What a march in Volos carries, by its cause (`causes` in talk.js, CAUSES in closed.js). Shared code knows it as LOOK.march. No names of people, parties or firms, and no cause that anybody marches for in earnest.
import * as THREE from 'three';
import { disc, line } from '../../street/pen.js';

/** A second floor on four posts, so many metres above the board: what stands there is seen over the flags. */
const raised = (k, y) => {
  for (const x of [-0.8, 0.8]) for (const z of [-0.62, 0.62]) k.tube([x, 1.4, z], [x * 0.94, 1.4 + y, z * 0.94], 0.035, 0.035, 0xb58a55, {}, 6);
  k.slab(1.9, 0.05, 1.6, 0, 1.35 + y, 0, 0.03, 0x8a6a42, { rough: 0.9 });
};
/** Two sheets back to back: the material shows both sides of one, and one of them mirrored. */
const both = (k, w, h, x, y, z, pic) => { for (const t of [1, -1]) k.add(new THREE.PlaneGeometry(w, h).rotateY((t * Math.PI) / 2).translate(x + t * 0.022, y, z), 0xffffff, { pic, rough: 0.8 }); };
/** One sandal seen from above, its toes up. */
const sandal = (g, sole, strap) => {
  (g.fillStyle = sole), g.beginPath(), g.moveTo(0, -44), g.bezierCurveTo(24, -44, 24, -12, 15, 6), g.bezierCurveTo(12, 20, 18, 44, 0, 44), g.bezierCurveTo(-18, 44, -12, 20, -17, 6), g.bezierCurveTo(-26, -14, -22, -44, 0, -44), g.fill();
  (g.strokeStyle = strap), line(g, 5, [0, -30], [-18, -4]), line(g, 5, [0, -30], [16, -4]), line(g, 5, [-14, 20], [14, 20]);
};

export default {
  /** For each cause the banner in front first. A slash is a new line. */
  banners: [
    ['ΜΙΑ ΕΥΘΕΙΑ ΚΑΙ ΓΙΑ ΕΜΑΣ', 'ΟΧΙ ΑΛΛΗ ΦΟΥΡΚΕΤΑ', 'ΣΤΗ ΛΑΡΙΣΑ ΕΧΟΥΝ ΠΟΛΛΕΣ,/ΑΣ ΔΩΣΟΥΝ ΜΙΑ'],
    ['Ο ΚΑΤΑΛΟΓΟΣ ΔΕΝ ΘΑ ΠΕΡΑΣΕΙ', 'Ο,ΤΙ ΦΕΡΕΙ Ο ΜΑΓΕΙΡΑΣ', 'ΕΝΑΣ ΓΥΡΟΣ, ΕΝΑ ΠΙΑΤΑΚΙ'],
    ['ΦΕΡΤΕ ΠΙΣΩ ΤΟ ΣΑΝΔΑΛΙ', 'ΤΡΕΙΣ ΧΙΛΙΑΔΕΣ ΧΡΟΝΙΑ/ΜΕ ΕΝΑ ΠΑΠΟΥΤΣΙ', 'ΤΟ ΔΕΡΑΣ ΤΟ ΒΡΗΚΑΜΕ. ΑΥΤΟ;'],
    ['ΠΑΓΚΑΚΙΑ ΣΤΗΝ ΠΑΡΑΛΙΑ', 'ΔΕΝ ΣΤΑΜΑΤΑΜΕ:/ΔΕΝ ΕΧΟΥΜΕ ΠΟΥ', 'ΚΑΘΙΣΤΕ, ΕΙΝΑΙ ΔΙΚΑΙΩΜΑ'],
  ],
  /** Four small ones for each cause. */
  placards: [
    ['ΤΡΙΤΗ/ΤΑΧΥΤΗΤΑ/ΕΣΤΩ', 'ΖΑΛΙΖΟΜΑΙ', 'ΙΣΙΑ/ΤΟ/ΤΙΜΟΝΙ', '100/ΜΕΤΡΑ/ΦΤΑΝΟΥΝ'],
    ['ΜΗ/ΡΩΤΑΣ,/ΤΡΩΓΕ', 'ΜΕ', 'ΧΩΡΙΣ', 'ΑΛΛΟΣ/ΕΝΑΣ/ΓΥΡΟΣ'],
    ['ΝΟΥΜΕΡΟ/44', 'ΚΟΥΤΣΑΜΕ/ΟΛΟΙ', 'ΤΟ ΕΙΔΕ/ΚΑΝΕΙΣ;', 'ΔΕΚΤΑ/ΚΑΙ/ΜΟΝΑ'],
    ['ΕΧΕΤΕ/ΘΕΣΗ;', 'ΛΙΓΟ/ΠΙΟ/ΚΕΙ', 'ΑΠΟ ΤΟ/ΛΙΜΑΝΙ/ΟΡΘΙΟΣ', 'ΘΕΑ/ΜΕ/ΠΛΑΤΗ'],
  ],
  /** A flag for each cause, and after them more pictures, for what is carried: [ground, how wide for a height of 1, what is on it], drawn 100 high around the middle. */
  flags: [
    // the mountain with the road that it has, and across it the one that is asked for
    ['#2f6b52', 1.42, (g) => { g.beginPath(), g.moveTo(-60, 40), g.lineTo(0, -38), g.lineTo(60, 40), g.fill(), (g.strokeStyle = '#8a8f94'), line(g, 4, [-34, 34], [30, 26], [-20, 14], [18, 4], [-10, -8], [6, -18]), (g.strokeStyle = '#c4351f'), line(g, 7, [0, 40], [0, -36]); }],
    // a small bottle, a glass, and what comes with them
    ['#1c5d8c', 1.42, (g) => {
      g.beginPath(), g.moveTo(-40, 38), g.lineTo(-40, -10), g.quadraticCurveTo(-40, -22, -32, -26), g.lineTo(-32, -42), g.lineTo(-20, -42), g.lineTo(-20, -26), g.quadraticCurveTo(-12, -22, -12, -10), g.lineTo(-12, 38), g.fill();
      g.beginPath(), g.moveTo(-2, 10), g.lineTo(18, 10), g.lineTo(15, 38), g.lineTo(1, 38), g.fill();
      g.beginPath(), g.ellipse(42, 32, 20, 7, 0, 0, 7), g.fill(), (g.strokeStyle = '#e98a2b'), (g.lineWidth = 6), g.beginPath(), g.arc(42, 20, 9, 2.4, 6.6), g.stroke();
    }],
    ['#e8c24a', 1.42, (g) => sandal(g, '#6a3f1f', '#f4efe2')],
    // a bench by the water, and the sun
    ['#f1ede2', 1.42, (g) => {
      (g.fillStyle = '#f2a51e'), disc(g, 34, -22, 14), (g.strokeStyle = '#2b6f94'); for (const y of [4, 14]) { g.beginPath(); for (let x = -62; x <= 62; x += 4) g.lineTo(x, y + Math.sin(x / 8) * 3); (g.lineWidth = 5), g.stroke(); }
      (g.strokeStyle = '#7a4a26'), line(g, 7, [-44, -8], [20, -8]), line(g, 7, [-44, 6], [20, 6]), line(g, 8, [-48, 22], [24, 22]), line(g, 6, [-38, 22], [-38, 42]), line(g, 6, [14, 22], [14, 42]);
    }],
    ['#1b4f8a', 2.2, (g, F) => { (g.fillStyle = '#ffffff'), (g.textAlign = 'center'), (g.font = `900 50px ${F}`), g.fillText('ΕΥΘΕΙΑ', 0, 18, 200); }],
    ['#f6f3ea', 1.4, (g, F) => { (g.fillStyle = '#1b1b1d'), (g.textAlign = 'center'), (g.font = `900 30px ${F}`), g.fillText('ΚΑΤΑΛΟΓΟΣ', 0, -14, 126), (g.fillStyle = '#9a958a'); for (const y of [2, 14, 26]) g.fillRect(-46, y, 62, 4), g.fillRect(34, y, 12, 4); (g.strokeStyle = '#c4351f'), line(g, 9, [-56, 38], [56, -36]); }],
    ['#f6f3ea', 1.4, (g, F) => { (g.fillStyle = '#a3161a'), (g.textAlign = 'center'); for (const [t, y] of [['ΜΟΝΟ', -8], ['ΕΝΑ', 32]]) (g.font = `900 40px ${F}`), g.fillText(t, 0, y, 126); }],
  ],
  /** For each cause something much too large, on two poles. It took them all night. k: a Kit, pic: where picture n of `flags` is on the sheet. */
  bigs: [
    // the mountain, snow on top, and one road that goes up and down again without a bend
    (k, pic) => {
      raised(k, 0.5);
      const R = 0.98, top = 1.35, high = (r) => top * 0.5 * (1 + Math.cos(Math.PI * Math.min(1, r / R))), part = (from, to, c) => k.lathe(Array.from({ length: 9 }, (_, i) => { const r = from + ((to - from) * i) / 8; return [r, high(r)]; }), c, { rough: 1 }, 30);
      k.at(0, 1.9), part(R, 0.62, 0x6f8f45), part(0.62, 0.3, 0x3f6b3a), part(0.3, 0, 0xf6f8fa);
      for (let i = 0; i < 28; i++) { const a = 0.35 + i * 2.4, r = 0.42 + ((i * 7) % 10) * 0.045, x = Math.cos(a) * r, z = Math.sin(a) * r; if (Math.abs(z) > 0.14) k.at(x, 1.9 + high(r) - 0.02, z).lathe([[0.07, 0], [0.045, 0.1], [0, 0.22]], 0x2f5c2c, { rough: 1 }, 7); }
      const road = new THREE.PlaneGeometry(2 * R, 0.17, 40, 1).rotateX(-Math.PI / 2), P = road.attributes.position;
      for (let v = 0; v < P.count; v++) P.setY(v, high(Math.hypot(P.getX(v), P.getZ(v))) + 0.022);
      road.computeVertexNormals(), k.at(0, 1.9).add(road, 0x4a4d52, { rough: 0.9 });
      for (let i = 0; i < 12; i++) { const x = -0.88 + i * 0.16; if (Math.abs(x) < 0.2) continue; const s = (high(Math.abs(x + 0.03)) - high(Math.abs(x - 0.03))) / 0.06; k.at(x, 1.9 + high(Math.abs(x)) + 0.028, 0, 0, Math.atan(s)).box(0.08, 0.006, 0.018, 0, 0, 0, 0xffffff); }
      k.at(0, 1.9 + top - 0.05, 0.16).tube([0, 0, 0], [0, 0.74, 0], 0.018, 0.016, 0xd8dadc, {}, 6), both(k, 0.86, 0.39, 0, 0.6, 0, pic(4));
      k.at();
    },
    // a bottle and a glass among small plates, and over them the menu that nobody wants
    (k, pic) => {
      raised(k, 0.35);
      const Y = 1.75;
      k.at(0, Y).slab(1.78, 0.02, 1.48, 0, 0, 0, 0.03, 0xf4f1ea);
      for (let i = -3; i <= 3; i++) k.box(0.1, 0.004, 1.44, i * 0.25, 0.02, 0, 0x3d78a8);
      k.at(-0.15, Y + 0.02, 0).lathe([[0, 0], [0.24, 0], [0.26, 0.05], [0.26, 0.72], [0.22, 0.86], [0.1, 0.98], [0.09, 1.2], [0.11, 1.22], [0.11, 1.28], [0, 1.28]], 0xb9d9e2, { rough: 0.08 }, 22).lathe([[0.1, 1.26], [0.1, 1.38], [0, 1.4]], 0xb58a55, { rough: 0.9 }, 14);
      k.at(0.42, Y + 0.02, 0.1).lathe([[0, 0], [0.11, 0], [0.15, 0.36], [0.135, 0.36], [0.1, 0.05], [0, 0.05]], 0xd6ebf0, { rough: 0.06 }, 16);
      const plates = [[0.55, -0.45], [0.02, -0.52], [-0.58, -0.42], [-0.6, 0.45], [0.02, 0.52], [0.6, 0.5]];
      plates.forEach(([x, z], n) => {
        k.at(x, Y + 0.02, z).lathe([[0, 0.02], [0.12, 0.02], [0.2, 0.055], [0.205, 0.045], [0.12, 0], [0, 0]], 0xfafaf6, { rough: 0.25 }, 20);
        if (n % 3 === 0) for (const s of [-0.06, 0.05]) k.rod(Array.from({ length: 7 }, (_, i) => { const a = 0.5 + i * 0.75; return [s + Math.cos(a) * 0.07, 0.06 + i * 0.004, Math.sin(a) * 0.07]; }), 0.026, 0xe8763a, { rough: 0.5 }, 16, 7); // prawns
        else if (n % 3 === 1) for (let i = 0; i < 7; i++) k.ball(Math.cos(i * 2.4) * 0.03 * Math.sqrt(i), 0.05, Math.sin(i * 2.4) * 0.03 * Math.sqrt(i), 0.026, 0.03, 0.026, i % 2 ? 0x3b2a3a : 0x5c6b2a, { rough: 0.3 }, 8); // olives
        else for (let i = 0; i < 3; i++) k.ball(-0.06 + i * 0.06, 0.055, (i % 2) * 0.03, 0.022, 0.018, 0.1, 0x9fb0ba, { rough: 0.25 }, 9); // small fish
      });
      k.at(0, Y).tube([-0.72, 0, 0], [-0.72, 1.32, 0], 0.018, 0.016, 0xf1efe6, {}, 6), both(k, 0.9, 0.64, -0.72, 1.16, 0, pic(5));
      k.at();
    },
    // the sandal, of the size that three thousand years have given it
    (k, pic) => {
      raised(k, 0.35);
      const Y = 1.75, plan = (s) => { const p = new THREE.Shape(); p.moveTo(-1.1 * s, 0), p.bezierCurveTo(-1.12 * s, 0.34 * s, -0.6 * s, 0.32 * s, -0.2 * s, 0.24 * s), p.bezierCurveTo(0.3 * s, 0.2 * s, 0.5 * s, 0.46 * s, 0.86 * s, 0.4 * s), p.bezierCurveTo(1.25 * s, 0.3 * s, 1.2 * s, -0.36 * s, 0.8 * s, -0.4 * s), p.bezierCurveTo(0.4 * s, -0.42 * s, 0.2 * s, -0.26 * s, -0.2 * s, -0.26 * s), p.bezierCurveTo(-0.7 * s, -0.32 * s, -1.12 * s, -0.34 * s, -1.1 * s, 0); return p; };
      const sole = (s, y, h, c) => k.add(new THREE.ExtrudeGeometry(plan(s), { depth: h, bevelEnabled: false, curveSegments: 14 }).rotateX(-Math.PI / 2).translate(0, y, 0), c, { rough: 0.95 });
      k.at(0, Y, 0, 0, 0.14), sole(1, 0.12, 0.1, 0x5c351a), sole(0.95, 0.22, 0.03, 0xb98149);
      const strap = (x, w, h) => k.rod(Array.from({ length: 9 }, (_, i) => { const a = (i / 8) * Math.PI; return [x + (i - 4) * 0.012, 0.2 + Math.sin(a) * h, Math.cos(a) * w]; }), 0.05, 0x7a4622, { rough: 0.85 }, 26, 7);
      strap(0.62, 0.42, 0.36), strap(0.28, 0.34, 0.44), strap(-0.72, 0.29, 0.52);
      k.rod([[0.95, 0.24, 0], [0.7, 0.5, 0], [0.3, 0.64, 0]], 0.05, 0x7a4622, { rough: 0.85 }, 20, 7);
      k.rod([[-1.0, 0.24, 0], [-1.04, 0.5, 0], [-0.86, 0.72, 0]], 0.05, 0x7a4622, { rough: 0.85 }, 16, 7);
      for (const s of [1, -1]) k.ball(0.62, 0.42, s * 0.37, 0.07, 0.07, 0.035, 0xd8b04a, { rough: 0.25 }, 10); // gilt, he was a prince
      k.at(-0.3, Y).tube([0, 0.2, 0], [0, 1.55, 0], 0.018, 0.016, 0xf1efe6, {}, 6), both(k, 0.76, 0.54, 0, 1.3, 0, pic(6));
      k.at();
    },
    // a bench with legs so long that one sees the islands from it, and it is taken
    (k) => {
      k.at(0, 1.4);
      for (const z of [-0.72, 0.72]) for (const x of [-0.24, 0.24]) k.tube([x * 1.7, 0, z], [x, 1.35, z], 0.045, 0.04, 0x26384a, { rough: 0.45 }, 8);
      for (const z of [-0.72, 0.72]) k.tube([-0.33, 0.62, z], [0.33, 0.62, z], 0.025, 0.025, 0x26384a, { rough: 0.45 }, 6).tube([-0.24, 1.35, z], [-0.36, 2.0, z], 0.035, 0.03, 0x26384a, { rough: 0.45 }, 7);
      for (let i = 0; i < 5; i++) k.slab(0.1, 0.04, 1.8, -0.24 + i * 0.12, 1.35, 0, 0.015, 0x9a6a3c, { rough: 0.7 });
      for (let i = 0; i < 3; i++) k.slab(0.035, 0.12, 1.8, -0.275 - i * 0.03, 1.5 + i * 0.17, 0, 0.012, 0x9a6a3c, { rough: 0.7 });
      // a seagull, who was here first
      const G = 1.39, z = 0.3;
      for (const s of [-1, 1]) k.tube([0, G, z + s * 0.05], [0, G + 0.16, z + s * 0.045], 0.012, 0.012, 0xe8a03a, {}, 5).box(0.09, 0.012, 0.06, 0.03, G, z + s * 0.05, 0xe8a03a);
      k.ball(0, G + 0.28, z, 0.24, 0.14, 0.13, 0xfafafa, { rough: 0.9 }, 14).ball(0.2, G + 0.48, z, 0.09, 0.09, 0.085, 0xfafafa, { rough: 0.9 }, 12).tube([0.12, G + 0.32, z], [0.19, G + 0.46, z], 0.085, 0.07, 0xfafafa, { rough: 0.9 }, 10);
      for (const s of [-1, 1]) k.ball(-0.06, G + 0.31, z + s * 0.11, 0.26, 0.09, 0.035, 0xaab4bd, { rough: 0.9 }, 12).ball(0.255, G + 0.5, z + s * 0.055, 0.015, 0.015, 0.012, 0x15171a, { rough: 0.2 }, 7);
      k.tube([-0.2, G + 0.3, z], [-0.42, G + 0.27, z], 0.07, 0.02, 0x23272b, { rough: 0.9 }, 8).tube([0.27, G + 0.475, z], [0.4, G + 0.45, z], 0.03, 0.008, 0xe8a03a, { rough: 0.5 }, 8);
      k.at();
    },
  ],
  /** None is recorded: until there is one for each cause, only the drum, the whistles and the crowd are heard (rally.js). */
  tapes: [],
};
