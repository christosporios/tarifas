// What a march in Athens carries, by its cause (CAUSES in closed.js). Shared code knows it as LOOK.march. No names of people, parties or firms.
import * as THREE from 'three';
import { disc, line, no } from '../../street/pen.js';

export default {
  /** For each cause the banner in front first. A slash is a new line. */
  banners: [
    ['ΟΧΙ ΣΤΗ ΔΕΥΤΕΡΑ', 'Η ΒΔΟΜΑΔΑ ΝΑ ΞΕΚΙΝΑΕΙ ΤΡΙΤΗ', 'ΠΕΝΤΕ ΣΑΒΒΑΤΑ ΤΗ ΒΔΟΜΑΔΑ'],
    ['ΚΑΤΩ ΟΙ ΑΝΗΦΟΡΕΣ', 'Ο ΛΥΚΑΒΗΤΤΟΣ ΝΑ ΚΑΤΕΒΕΙ', 'ΚΑΤΗΦΟΡΑ ΚΑΙ ΣΤΟΝ ΓΥΡΙΣΜΟ'],
    ['ΚΕΦΤΕΔΕΣ ΓΙΑ ΟΛΟΥΣ', 'ΚΙ ΑΛΛΟΝ ΕΝΑΝ', 'ΤΗΣ ΓΙΑΓΙΑΣ ΗΤΑΝ ΚΑΛΥΤΕΡΟΙ'],
    ['ΠΟΥ ΠΑΕΙ Η ΔΕΥΤΕΡΗ ΚΑΛΤΣΑ;', 'ΤΟ ΠΛΥΝΤΗΡΙΟ ΞΕΡΕΙ', 'ΚΑΜΙΑ ΚΑΛΤΣΑ ΜΟΝΗ'],
    ['ΤΕΤΑΡΤΟΣ ΟΡΟΦΟΣ, ΩΡΑ ΜΗΔΕΝ', 'ΕΡΧΕΤΑΙ Ο ΤΕΧΝΙΚΟΣ;', 'ΕΚΤΟΣ ΛΕΙΤΟΥΡΓΙΑΣ ΑΠΟ ΤΟ ΠΑΣΧΑ'],
    ['ΣΚΙΑ ΓΙΑ ΟΛΟΥΣ', 'Ο ΗΛΙΟΣ ΝΑ ΠΑΕΙ ΠΙΟ ΠΕΡΑ', 'ΚΙ ΑΛΛΗ ΤΕΝΤΑ'],
  ],
  /** Four small ones for each cause. */
  placards: [
    ['ΤΡΙΤΗ,/ΑΜΕΣΑ', 'ΠΑΛΙ/ΔΕΥΤΕΡΑ;', 'ΠΡΩΤΑ/ΚΑΦΕ', 'ΟΥΤΕ ΜΙΑ/ΔΕΥΤΕΡΑ'],
    ['ΙΣΙΩΣΤΕ/ΤΗΝ ΠΟΛΗ', 'ΤΑ/ΓΟΝΑΤΑ/ΜΑΣ!', 'ΛΑΧΑ-/ΝΙΑΣΑΜΕ', 'ΠΟΤΕ/ΞΑΝΑ/ΣΚΑΛΙΑ'],
    ['ΦΑΕ/ΚΑΤΙ', 'ΕΧΕΙ/ΚΙ ΑΛΛΟ', 'ΜΕ/ΔΥΟΣΜΟ', 'ΤΗΓΑΝΗΤΟΙ,/ΟΧΙ/ΦΟΥΡΝΟΥ'],
    ['ΗΤΑΝ/ΔΥΟ', 'ΦΕΡΤΕ/ΤΗΝ/ΠΙΣΩ', 'ΜΠΛΕ/ΜΕ ΡΙΓΕΣ./ΤΗΝ ΕΙΔΑΤΕ;', 'ΨΑΞΤΕ/ΚΑΤΩ ΑΠ’ ΤΟ/ΚΡΕΒΑΤΙ'],
    ['ΜΕ ΤΑ/ΨΩΝΙΑ/ΣΤΑ ΧΕΡΙΑ', 'ΑΥΡΙΟ,/ΛΕΕΙ', 'ΠΑΛΙ/ΑΠΟ ΤΙΣ/ΣΚΑΛΕΣ;', 'ΤΟ ΚΟΥΜΠΙ/ΑΝΑΒΕΙ/ΤΖΑΜΠΑ'],
    ['ΚΑΝΤΕ/ΑΚΡΗ', 'ΕΝΑ/ΔΕΝΤΡΟ,/ΑΠΛΩΣ', 'ΗΜΟΥΝ/ΕΔΩ/ΠΡΩΤΟΣ', 'ΤΟ ΚΑΠΕΛΟ/ΔΕΝ/ΑΡΚΕΙ'],
  ],
  /** A flag for each cause, and after the sixth two more pictures, for what is carried: [ground, how wide for a height of 1, what is on it], drawn 100 high around the middle. */
  flags: [
    ['#b3161b', 1.42, (g) => { disc(g, 0, 4, 30), disc(g, -24, -26, 10), disc(g, 24, -26, 10), (g.strokeStyle = '#b3161b'), line(g, 6, [0, -14], [0, 5], [-15, 12]), no(g); }],
    ['#1f6b3a', 1.42, (g) => { g.beginPath(), g.moveTo(-50, 34), g.lineTo(-6, -36), g.lineTo(12, -8), g.lineTo(22, -20), g.lineTo(52, 34), g.fill(), (g.strokeStyle = '#1f6b3a'), line(g, 7, [-4, -14], [-4, 24]), line(g, 7, [-16, 12], [-4, 25], [8, 12]); }],
    ['#7a1f2b', 1.42, (g) => { (g.strokeStyle = '#f4efe2'), line(g, 6, [0, 44], [0, -6]); for (const x of [-15, -5, 5, 15]) line(g, 4, [x, -6], [x, -40]); line(g, 6, [-17, -6], [17, -6]), (g.fillStyle = '#c98a4b'), disc(g, 0, -24, 17); }],
    ['#1d4f9c', 1.42, (g) => { g.beginPath(), g.moveTo(-14, -40), g.lineTo(12, -40), g.lineTo(12, 6), g.quadraticCurveTo(40, 12, 40, 26), g.quadraticCurveTo(38, 38, 20, 38), g.lineTo(-4, 38), g.quadraticCurveTo(-18, 34, -14, 12), g.fill(), (g.fillStyle = '#c1262c'), g.fillRect(-14, -34, 26, 8), g.fillRect(-14, -18, 26, 8); }],
    ['#24262b', 1.42, (g) => { g.beginPath(), g.moveTo(-34, -8), g.lineTo(-18, -34), g.lineTo(-2, -8), g.moveTo(2, 8), g.lineTo(18, 34), g.lineTo(34, 8), g.fill(), (g.strokeStyle = '#d0302b'), line(g, 9, [-42, 36], [42, -36]); }],
    ['#e0ae1c', 1.42, (g) => { (g.fillStyle = g.strokeStyle = '#1b1b1d'), g.beginPath(), g.arc(0, -4, 36, Math.PI, 0), g.fill(), line(g, 5, [0, -42], [0, 34], [9, 40], [16, 33]); }],
    ['#d6d9da', 1, (g) => { disc(g, 0, 0, 49), (g.strokeStyle = g.fillStyle = '#1b1b1d'), g.save(); for (let i = 0; i < 12; i++) g.rotate(Math.PI / 6), g.fillRect(-1.5 - (i % 3 === 2), -46, 3 + (i % 3 === 2) * 2, 10); g.restore(), line(g, 5, [0, -36], [0, 0]), line(g, 7, [0, 0], [-13, 23]), disc(g, 0, 0, 4); }], // seven in the morning
    ['#f4f1ea', 1, (g, F) => { (g.fillStyle = '#b3161b'), g.fillRect(-46, -46, 92, 8), g.fillRect(-46, 38, 92, 8), (g.textAlign = 'center'); [['ΕΚΤΟΣ', -10], ['ΛΕΙΤΟΥΡΓΙΑΣ', 8], ['από το Πάσχα', 26]].forEach(([t, y], i) => ((g.font = `900 ${i ? 14 : 20}px ${F}`), g.fillText(t, 0, y, 88))); }],
  ],
  /** For each cause something much too large, on two poles. It took them all night. k: a Kit, pic: where picture n of `flags` is on the sheet. */
  bigs: [
    // the alarm clock, at seven
    (k, pic) => {
      k.at(0, 2.5, 0, 0, Math.PI / 2).tube([0, -0.3, 0], [0, 0.3, 0], 0.95, 0.95, 0xb3161b, { rough: 0.35 }, 28).ring(0, 0.3, 0, 0.93, 0.06, 0xd9dcde, { rough: -0.3 }, 28).ring(0, -0.3, 0, 0.93, 0.06, 0xd9dcde, { rough: -0.3 }, 28).at();
      for (const s of [1, -1]) k.add(new THREE.CircleGeometry(0.88, 28).rotateY((s * Math.PI) / 2).translate(s * 0.312, 2.5, 0), 0xffffff, { pic: pic(6), rough: 0.6 });
      for (const s of [1, -1]) k.at(0, 3.42, s * 0.52, 0, 0, s * 0.5).add(new THREE.SphereGeometry(0.34, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2), 0xd9b13a, { rough: -0.25 }).at().tube([0, 1.42, s * 0.5], [0, 1.75, s * 0.42], 0.05, 0.05, 0xd9dcde, { rough: -0.3 }, 6);
      k.rod([[0, 3.4, 0], [0, 3.85, 0]], 0.03, 0xd9dcde, { rough: -0.3 }, 1).ball(0, 3.88, 0, 0.09, 0.09, 0.16, 0xd9dcde, { rough: -0.3 }, 8);
    },
    // the hill, with everything that is on top of it
    (k) => {
      const g = new THREE.LatheGeometry([[1.15, 0], [0.98, 0.32], [0.74, 0.7], [0.52, 1.15], [0.27, 1.6], [0.16, 1.68], [0, 1.7]].map(([r, y]) => new THREE.Vector2(r, y)), 14), P = g.attributes.position;
      for (let i = 0; i < P.count; i++) { const y = P.getY(i), q = 1 + 0.13 * Math.sin(Math.atan2(P.getZ(i), P.getX(i)) * 3 + y * 4) * (y < 1.5); P.setX(i, P.getX(i) * q), P.setZ(i, P.getZ(i) * q); }
      g.computeVertexNormals(), k.at(0, 1.4).add(g, 0x6d7a45, { rough: 1 });
      k.rod(Array.from({ length: 16 }, (_, i) => { const y = i * 0.1, r = 1.14 - y * 0.57, a = i * 0.85; return [Math.cos(a) * r, y + 0.05, Math.sin(a) * r]; }), 0.045, 0xd8cdb4, {}, 60, 4);
      k.box(0.3, 0.24, 0.2, 0, 1.66, 0, 0xf6f4ee).tube([0.02, 1.9, 0], [0.02, 1.97, 0], 0.08, 0.08, 0xf6f4ee, {}, 8).ball(0.02, 1.97, 0, 0.085, 0.08, 0.085, 0xb04a2e, {}, 8).box(0.1, 0.36, 0.08, -0.2, 1.66, 0.02, 0xf6f4ee);
      k.tube([0.24, 1.6, 0.2], [0.24, 2.35, 0.2], 0.012, 0.012, 0xdadada, {}, 4).sheet(0.3, 0.19, 0.24, 2.14, 0.36, 0x1d4f9c, { sway: 0.03 }).at();
    },
    // the meatball, on its fork
    (k) => {
      const g = new THREE.SphereGeometry(0.92, 22, 15), P = g.attributes.position, v = new THREE.Vector3();
      for (let i = 0; i < P.count; i++) v.fromBufferAttribute(P, i), v.multiplyScalar(1 + 0.045 * Math.sin(v.x * 9 + v.y * 4) * Math.cos(v.z * 8 - v.y * 5)), P.setXYZ(i, v.x, v.y * 0.92, v.z);
      g.computeVertexNormals(), k.at(0, 2.32).add(g, 0x6b3a1d, { rough: 0.45 });
      for (let i = 0; i < 26; i++) { const a = i * 2.4, y = 0.92 - ((i + 0.5) / 26) * 1.5, r = Math.sqrt(Math.max(0, 1 - y * y)); k.ball(Math.cos(a) * r * 0.93, y * 0.87, Math.sin(a) * r * 0.93, 0.05, 0.03, 0.07, i % 3 ? 0x3f7a2c : 0xd8c39a, {}, 4); }
      k.at(-0.1, 2.5, 0, 0, 0.35);
      for (const z of [-0.3, -0.1, 0.1, 0.3]) k.tube([0, 0.4, z], [0, 1.45, z], 0.03, 0.036, 0xc9ced2, { rough: -0.2 }, 6);
      k.slab(0.07, 0.34, 0.68, 0, 1.4, 0, 0.03, 0xc9ced2, { rough: -0.2 }).tube([0, 1.7, 0], [0, 2.9, 0], 0.05, 0.075, 0xc9ced2, { rough: -0.2 }, 8).at();
      k.at(0, 1.4).lathe([[0, 0.02], [0.8, 0.02], [1.12, 0.14], [1.14, 0.16], [0.8, 0.06], [0, 0.06]], 0xf3f1ea, { rough: 0.2 }, 22).at();
    },
    // the sock that is left
    (k) => {
      const [blue, white, red] = [0x1d4f9c, 0xf1efe6, 0xc1262c], leg = [[red, 0.24], [white, 0.2], [blue, 0.26], [white, 0.2], [blue, 0.26], [white, 0.2], [blue, 0.3]];
      let y = 4.0;
      for (const [c, h] of leg) k.tube([-0.35, y - h, 0], [-0.35, y, 0], 0.37, 0.37 + (c === red) * 0.03, c, { rough: 1 }, 14), (y -= h);
      k.ball(-0.35, y - 0.12, 0, 0.41, 0.42, 0.38, red, { rough: 1 }, 14);
      let x = -0.25;
      for (const c of [blue, white, blue, white, blue]) k.at(x + 0.13, y - 0.18, 0, 0, Math.PI / 2 - 0.06).tube([0, -0.14, 0], [0, 0.14, 0], 0.36, 0.36, c, { rough: 1 }, 14).at(), (x += 0.24);
      k.ball(x, y - 0.24, 0, 0.36, 0.36, 0.36, red, { rough: 1 }, 14);
    },
    // the lift. It has not moved since Easter
    (k, pic) => {
      k.box(1.25, 0.08, 1.4, 0, 1.4, 0, 0x55595e).box(1.25, 0.1, 1.4, 0, 3.62, 0, 0x55595e).tube([0, 3.7, 0], [0, 4.5, 0], 0.02, 0.02, 0x2a2c30, {}, 5);
      for (const s of [1, -1]) {
        k.box(1.25, 2.16, 0.05, 0, 1.47, s * 0.67, 0x9aa0a4, { rough: -0.45 }).box(0.04, 2.16, 0.52, s * 0.6, 1.47, 0.4, 0xb9bec2, { rough: -0.4 }).box(0.04, 2.16, 0.52, s * 0.6, 1.47, -0.42, 0xb9bec2, { rough: -0.4 });
        k.add(new THREE.PlaneGeometry(0.78, 0.78).rotateY((s * Math.PI) / 2).translate(s * 0.635, 2.6, 0), 0xffffff, { pic: pic(7), rough: 0.6 });
      }
      k.box(0.9, 1.9, 0.1, 0, 1.47, 0, 0xe9c46a, { glow: 10.35 });
    },
    // the parasol, and who was here first
    (k) => {
      k.at(0, 1.4, 0, 0, 0.1).tube([0, 0, 0], [0, 2.6, 0], 0.035, 0.035, 0xf1efe6, {}, 8);
      for (let i = 0; i < 10; i++) k.add(new THREE.ConeGeometry(1.75, 0.62, 2, 1, true, (i * Math.PI) / 5, Math.PI / 5).translate(0, 2.36, 0), i % 2 ? 0xf4efe2 : 0xe0ae1c, { rough: 0.9 });
      k.ball(0, 2.72, 0, 0.06, 0.06, 0.06, 0xe0ae1c, {}, 8).at();
      k.at(0.15, 1.42, 0.5, 0.4).add(new THREE.PlaneGeometry(0.62, 0.5).rotateX(-Math.PI / 2).translate(0, 0.32, 0), 0x1d4f9c, { rough: 1 }).add(new THREE.PlaneGeometry(0.72, 0.5).rotateX(-Math.PI / 2).rotateZ(-1.05).translate(-0.46, 0.62, 0), 0x1d4f9c, { rough: 1 });
      for (const z of [-0.25, 0.25]) k.tube([0.3, 0, z], [-0.62, 0.95, z], 0.016, 0.016, 0xb58a55, {}, 5).tube([-0.3, 0, z], [0.3, 0.34, z], 0.016, 0.016, 0xb58a55, {}, 5);
      k.at();
    },
  ],
  /** The tape with the slogans of each cause, in public/voices/street. */
  tapes: ['march-0', 'march-1', 'march-2', 'march-3', 'march-4', 'march-5'],
};
