// What a march in Patra carries, by its cause (CAUSES in closed.js). Shared code knows it as LOOK.march. No names of people, parties or firms.
import * as THREE from 'three';
import { disc, line } from '../../street/pen.js';

/** A second floor on four posts, so many metres above the board: what stands there is seen over the flags. */
const raised = (k, y) => {
  for (const x of [-0.8, 0.8]) for (const z of [-0.62, 0.62]) k.tube([x, 1.4, z], [x * 0.94, 1.4 + y, z * 0.94], 0.035, 0.035, 0xb58a55, {}, 6);
  k.slab(1.9, 0.05, 1.6, 0, 1.35 + y, 0, 0.03, 0x8a6a42, { rough: 0.9 });
};

export default {
  banners: [
    ['ΤΟ ΤΡΕΝΟ ΕΔΩ ΚΑΙ ΤΩΡΑ', 'ΠΕΡΙΜΕΝΟΥΜΕ ΑΠΟ ΤΟ ΠΡΩΙ', 'ΕΧΟΥΜΕ ΒΓΑΛΕΙ ΕΙΣΙΤΗΡΙΟ'],
    ['ΚΥΛΙΟΜΕΝΕΣ ΣΤΙΣ ΣΚΑΛΕΣ', 'Ο ΚΑΦΕΣ ΕΙΝΑΙ ΠΑΝΩ', 'ΚΑΤΩ ΠΑΜΕ ΚΑΙ ΜΟΝΟΙ ΜΑΣ'],
    ['ΔΕΥΤΕΡΟ ΚΑΡΝΑΒΑΛΙ ΤΩΡΑ', 'Η ΣΤΟΛΗ ΔΕΝ ΧΩΡΑΕΙ ΣΤΗΝ ΝΤΟΥΛΑΠΑ', 'ΚΑΙ ΤΟΝ ΟΚΤΩΒΡΙΟ'],
    ['ΣΚΕΠΗ ΠΑΝΩ ΑΠΟ ΤΗΝ ΠΟΛΗ', 'ΣΤΕΓΝΟΙ ΘΑ ΝΙΚΗΣΟΥΜΕ', 'ΑΠΕΝΑΝΤΙ ΕΧΕΙ ΗΛΙΟ'],
  ],
  placards: [
    ['ΤΣΑΦ/ΤΣΟΥΦ', 'ΕΣΤΩ/ΕΝΑ/ΒΑΓΟΝΙ', 'ΠΟΥ/ΕΙΝΑΙ;', 'ΘΕΣΗ/ΠΑΡΑΘΥΡΟ'],
    ['ΤΑ/ΓΟΝΑΤΑ/ΜΑΣ', '193', 'ΟΥΤΕ/ΑΣΑΝΣΕΡ', 'ΑΣ ΕΡΘΕΙ/ΤΟ ΚΑΣΤΡΟ/ΚΑΤΩ'],
    ['ΕΙΜΑΙ/ΝΤΥΜΕΝΟΣ', 'ΛΙΓΟ/ΑΚΟΜΑ', 'ΠΟΤΕ/ΣΑΡΑΚΟΣΤΗ', 'ΣΟΚΟΛΑΤΕΣ/ΓΙΑ ΟΛΟΥΣ'],
    ['ΒΡΕΧΕΙ', 'ΚΑΙ ΤΩΡΑ/ΒΡΕΧΕΙ', 'ΟΜΠΡΕΛΑ/ΔΕΝ/ΦΤΑΝΕΙ', 'ΤΑ/ΡΟΥΧΑ/ΜΟΥ'],
  ],
  flags: [
    // a clock without hands over a rail
    ['#1f4f86', 1.42, (g) => { (g.fillStyle = '#f4efe2'), disc(g, 0, -10, 30), (g.fillStyle = '#1f4f86'), disc(g, 0, -10, 3); for (let i = 0; i < 12; i++) disc(g, Math.sin((i * Math.PI) / 6) * 24, -10 + Math.cos((i * Math.PI) / 6) * 24, 2); (g.strokeStyle = '#f2c12e'), line(g, 4, [-60, 32], [60, 32]), line(g, 4, [-60, 40], [60, 40]); for (let x = -54; x < 60; x += 12) line(g, 4, [x, 28], [x, 44]); }],
    // stairs, and an arrow that goes up by itself
    ['#8f1420', 1.42, (g) => { g.strokeStyle = '#f4efe2', line(g, 7, [-52, 36], [-52, 22], [-28, 22], [-28, 6], [-4, 6], [-4, -10], [20, -10], [20, -26], [48, -26]); g.strokeStyle = '#f2c12e', line(g, 6, [-46, -4], [-6, -34]), line(g, 6, [-22, -36], [-6, -34], [-10, -18]); }],
    // a mask
    ['#5a2a7a', 1.42, (g) => { (g.fillStyle = '#f2c12e'), g.beginPath(), g.moveTo(-54, -18), g.quadraticCurveTo(-26, -34, 0, -14), g.quadraticCurveTo(26, -34, 54, -18), g.quadraticCurveTo(52, 26, 20, 22), g.quadraticCurveTo(6, 20, 0, 6), g.quadraticCurveTo(-6, 20, -20, 22), g.quadraticCurveTo(-52, 26, -54, -18), g.fill(), (g.fillStyle = '#5a2a7a'); for (const s of [-1, 1]) g.beginPath(), g.ellipse(s * 26, -4, 13, 8, s * 0.2, 0, Math.PI * 2), g.fill(); }],
    // an umbrella over the castle
    ['#2f6f7a', 1.42, (g) => { (g.fillStyle = '#f4efe2'), g.beginPath(), g.arc(0, 0, 46, Math.PI, 0), g.quadraticCurveTo(34, -12, 23, 0), g.quadraticCurveTo(12, -12, 0, 0), g.quadraticCurveTo(-12, -12, -23, 0), g.quadraticCurveTo(-34, -12, -46, 0), g.fill(), g.fillRect(-1.5, 0, 3, 14); for (const x of [-26, -10, 6, 22]) g.fillRect(x - 4, 14, 10, 8); g.fillRect(-30, 20, 60, 20); }],
    ['#f6f3ea', 1.4, (g, F) => { (g.fillStyle = '#14306e'), (g.textAlign = 'center'); for (const [t, y] of [['ΕΡΧΟΜΑΙ', -8], ['ΣΕ ΔΥΟ ΧΡΟΝΙΑ', 32]]) (g.font = `900 34px ${F}`), g.fillText(t, 0, y, 126); }],
  ],
  bigs: [
    // the train, as they imagine it: an engine of cardboard boxes
    (k, pic) => {
      raised(k, 0.5);
      k.at(0, 1.95, 0).slab(2.2, 0.14, 1, 0, 0.18, 0, 0.05, 0x2a2c2e).tube([-0.2, 0.75, 0], [1.05, 0.75, 0], 0.4, 0.4, 0x8f1420, { rough: 0.5 }, 20).tube([1.05, 0.75, 0], [1.12, 0.75, 0], 0.42, 0.38, 0x2a2c2e, {}, 20).slab(0.85, 1.1, 1, -0.65, 0.32, 0, 0.04, 0xc7a06a, { rough: 0.95 }).slab(1.05, 0.08, 1.16, -0.65, 1.42, 0, 0.04, 0x2a2c2e);
      k.tube([0.75, 1.1, 0], [0.75, 1.6, 0], 0.09, 0.15, 0x2a2c2e, {}, 12).ball(0.3, 1.15, 0, 0.16, 0.18, 0.16, 0xf2c12e, { rough: -0.3 }).ball(1.12, 0.95, 0, 0.05, 0.1, 0.1, 0xfff3c4, { glow: 11.5 });
      for (const s of [1, -1]) { for (const x of [-0.7, 0, 0.65]) k.tube([x, 0.2, s * 0.46], [x, 0.2, s * 0.56], 0.24, 0.24, 0x8f1420, { rough: 0.6 }, 18).tube([x, 0.2, s * 0.56], [x, 0.2, s * 0.58], 0.07, 0.07, 0xf2c12e, {}, 10); k.tube([-0.7, 0.14, s * 0.6], [0.65, 0.14, s * 0.6], 0.03, 0.03, 0xb9bec2, { rough: -0.3 }, 6).box(0.4, 0.4, 0.02, -0.65, 0.85, s * 0.5, 0xbfe0ea, { rough: 0.1 }); }
      for (const [x, y, r] of [[0.7, 1.85, 0.17], [0.5, 2.08, 0.22], [0.2, 2.25, 0.27]]) k.ball(x, y, 0, r, r * 0.8, r, 0xf4f1ea, { rough: 1 }, 10); // cotton wool
      k.at(-1.09, 2.95, 0).sheet(0.8, 0.5, 0, 0, 0, 0xffffff, { pic: pic(4), rough: 0.8 }).at();
    },
    // stairs that would move, if somebody pushed: an armchair stands on them already
    (k) => {
      const N = 7;
      k.at(0, 1.4, 0);
      for (let i = 0; i < N; i++) k.box(0.28, 0.2 * (i + 1), 1, -0.85 + i * 0.28, 0, 0, i % 2 ? 0x9aa0a4 : 0xb4babd, { rough: 0.5 }).box(0.04, 0.02, 1, -0.97 + i * 0.28, 0.2 * (i + 1), 0, 0xf2c12e);
      for (const s of [1, -1]) k.rod([[-1.1, 0.3, s * 0.56], [-0.95, 0.75, s * 0.56], [0.85, 2.1, s * 0.56], [1.1, 1.95, s * 0.56]], 0.05, 0x17181a, { rough: 0.6 }, 24, 8).tube([-0.9, 0, s * 0.56], [-0.9, 0.78, s * 0.56], 0.03, 0.03, 0xb58a55, {}, 6).tube([0.85, 0, s * 0.56], [0.85, 2.05, s * 0.56], 0.03, 0.03, 0xb58a55, {}, 6);
      k.at(0.3, 2.62, 0, Math.PI).slab(0.6, 0.2, 0.7, 0, 0.12, 0, 0.06, 0x8f1420, { rough: 0.95 }).slab(0.16, 0.65, 0.7, -0.28, 0.25, 0, 0.06, 0x8f1420, { rough: 0.95 });
      for (const s of [1, -1]) k.slab(0.55, 0.3, 0.14, 0, 0.25, s * 0.34, 0.05, 0x7c1019, { rough: 0.95 });
      k.at();
    },
    // last year's king. They could not burn all of him
    (k) => {
      raised(k, 0.45);
      const skin = 0xe8a882;
      k.at(0, 2.75, 0).ball(0, 0.35, 0, 0.72, 0.82, 0.7, skin, { rough: 0.7 }, 22).ball(0.72, 0.3, 0, 0.26, 0.22, 0.2, 0xd96a52, { rough: 0.6 }, 14);
      for (const s of [1, -1]) k.ball(0.58, 0.58, s * 0.26, 0.13, 0.15, 0.13, 0xffffff, { rough: 0.2 }).ball(0.69, 0.57, s * 0.25, 0.045, 0.065, 0.06, 0x17181a, { rough: 0.1 }, 8).ball(0.42, 0.15, s * 0.42, 0.22, 0.2, 0.2, 0xe08468, { rough: 0.7 }).ball(0, 0.35, s * 0.72, 0.16, 0.22, 0.08, skin, { rough: 0.7 }).rod([[0.74, 0.1, s * 0.03], [0.76, 0.03, s * 0.25], [0.6, 0.2, s * 0.5]], 0.06, 0x4a2a1a, { rough: 0.9 }, 12, 7).rod([[0.62, 0.78, s * 0.12], [0.62, 0.84, s * 0.28], [0.5, 0.78, s * 0.42]], 0.04, 0x4a2a1a, { rough: 0.9 }, 10, 6);
      k.rod([[0.66, -0.06, -0.3], [0.74, -0.16, 0], [0.66, -0.06, 0.3]], 0.045, 0x8f1420, { rough: 0.5 }, 14, 6);
      k.lathe([[0.62, 0.92], [0.66, 1.0], [0.62, 1.12]], 0xf2c12e, { rough: -0.3 }, 24);
      for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; k.tube([Math.cos(a) * 0.62, 1.05, Math.sin(a) * 0.62], [Math.cos(a) * 0.72, 1.5, Math.sin(a) * 0.72], 0.13, 0.01, 0xf2c12e, { rough: -0.3 }, 5).ball(Math.cos(a) * 0.73, 1.52, Math.sin(a) * 0.73, 0.06, 0.06, 0.06, i % 2 ? 0xc4351f : 0x2f6fb0, { rough: 0.2 }, 8); }
      k.lathe([[0.4, -0.5], [0.95, -0.42], [0.95, -0.36], [0.4, -0.3]], 0xf4efe2, { rough: 0.9 }, 26);
      k.ball(-0.5, 0.0, -0.42, 0.3, 0.34, 0.3, 0x2a211c, { rough: 1 }, 10).at(); // where he was singed
    },
    // an umbrella for all, and what it is worth
    (k) => {
      k.at(0, 1.4, 0).tube([0, 0, 0], [0, 2.6, 0], 0.045, 0.045, 0x8a6a42, {}, 8);
      const N = 10, edge = (a, r, y) => [Math.cos(a) * r, y, Math.sin(a) * r];
      for (let i = 0; i < N; i++) {
        const from = (i / N) * Math.PI * 2, wide = (Math.PI * 2) / N;
        // one piece of the cloth is missing, or it would have been too good
        if (i !== 3) k.add(new THREE.SphereGeometry(1.5, 3, 5, from, wide, 0, 1.15).scale(1, 0.62, 1).translate(0, 1.68, 0), i % 2 ? 0x8f1420 : 0xf4efe2, { rough: 0.8 });
        const a = Math.PI - from;
        k.rod([edge(a, 0.02, 2.6), edge(a, 0.75, 2.46), edge(a, 1.38, 2.04)], 0.014, 0xb9bec2, { rough: -0.3 }, 8, 4).tube([0, 1.9, 0], edge(a, 0.75, 2.45), 0.01, 0.01, 0xb9bec2, { rough: -0.3 }, 4);
      }
      // who is under it: the castle, dry for once
      for (const [x, z, h] of [[-0.42, -0.42, 0.62], [0.42, -0.42, 0.5], [-0.42, 0.42, 0.5], [0.42, 0.42, 0.74]]) { k.tube([x, 0, z], [x, h, z], 0.17, 0.16, 0xc9b48a, { rough: 0.95 }, 10); for (let q = 0; q < 5; q++) k.box(0.07, 0.07, 0.07, x + Math.cos(q * 1.257) * 0.13, h, z + Math.sin(q * 1.257) * 0.13, 0xc9b48a, { rough: 0.95 }); }
      for (const s of [1, -1]) k.box(0.7, 0.36, 0.08, 0, 0, s * 0.42, 0xbda57a, { rough: 0.95 }).box(0.08, 0.36, 0.7, s * 0.42, 0, 0, 0xbda57a, { rough: 0.95 });
      k.at();
    },
  ],
  tapes: [],
};
