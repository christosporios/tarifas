// What a march in Katerini carries, by its cause (CAUSES in closed.js). Shared code knows it as LOOK.march. No names of people, parties or firms.
import { disc, line } from '../../street/pen.js';

export default {
  banners: [
    ['ΔΕΥΤΕΡΟ ΚΑΛΟΚΑΙΡΙ ΤΩΡΑ', 'ΤΟ ΠΡΩΤΟ ΤΟ ΔΟΥΛΕΥΑΜΕ', 'ΚΑΙ ΤΟΝ ΝΟΕΜΒΡΙΟ ΣΤΗΝ ΠΑΡΑΛΙΑ'],
    ['ΟΛΥΜΠΟΣ ΧΩΡΙΣ ΣΥΝΝΕΦΑ', 'ΘΕΛΟΥΜΕ ΝΑ ΤΟΝ ΒΛΕΠΟΥΜΕ', 'ΠΛΗΡΩΣΑΜΕ ΓΙΑ ΘΕΑ'],
    ['ΜΙΑ ΘΕΣΗ ΣΤΑΘΜΕΥΣΗΣ', 'ΓΥΡΙΖΟΥΜΕ ΑΠΟ ΤΟΝ ΙΟΥΝΙΟ', 'ΟΧΙ ΑΛΛΗ ΓΥΡΑ'],
    ['ΗΣΥΧΙΑ ΤΟ ΜΕΣΗΜΕΡΙ', 'ΤΡΕΙΣ ΜΕ ΠΕΝΤΕ ΚΟΙΜΟΜΑΣΤΕ', 'ΤΟ ΚΟΜΠΡΕΣΕΡ ΝΑ ΠΕΡΙΜΕΝΕΙ'],
  ],
  placards: [
    ['ΚΙ ΑΛΛΟ/ΚΥΜΑ', 'ΟΚΤΩΒΡΙΟΣ/ΜΕ ΜΑΓΙΟ', 'ΛΙΓΗ/ΑΜΜΟΣ', 'ΠΑΓΩΤΟ/ΓΙΑ ΟΛΟΥΣ'],
    ['ΣΗΜΕΡΑ/ΔΕΝ/ΦΑΙΝΕΤΑΙ', 'ΕΚΕΙ/ΕΙΝΑΙ', 'ΦΥΓΕ/ΣΥΝΝΕΦΟ', '2917'],
    ['ΑΛΑΡΜ', 'ΔΥΟ/ΛΕΠΤΑ/ΘΑ ΚΑΝΩ', 'ΕΦΥΓΕ/ΚΑΝΕΙΣ;', 'ΠΙΑΣΜΕΝΗ'],
    ['ΣΣΣ', 'ΑΣ ΚΟΙΜΗΘΩ', 'ΟΧΙ/ΤΡΥΠΑΝΙ', 'ΣΙΓΑ/ΤΗΝ ΠΟΡΤΑ'],
  ],
  flags: [
    // a parasol over two waves
    ['#1f6f8f', 1.42, (g) => { (g.fillStyle = '#f2c12e'), g.beginPath(), g.arc(0, 0, 40, Math.PI, 0), g.fill(), (g.fillStyle = '#f4efe2'), g.fillRect(-2, 0, 4, 26), (g.strokeStyle = '#f4efe2'), line(g, 4, [-56, 32], [-28, 26], [0, 32], [28, 26], [56, 32]), line(g, 4, [-56, 42], [-28, 36], [0, 42], [28, 36], [56, 42]); }],
    // the mountain, with snow on it
    ['#24405e', 1.42, (g) => { (g.fillStyle = '#7f8f9a'), g.beginPath(), g.moveTo(-58, 36), g.lineTo(-24, -16), g.lineTo(-8, 0), g.lineTo(12, -34), g.lineTo(56, 36), g.fill(), (g.fillStyle = '#f4f6f7'), g.beginPath(), g.moveTo(-2, -10), g.lineTo(12, -34), g.lineTo(28, -8), g.lineTo(14, -14), g.fill(); }],
    // a P that somebody has found at last
    ['#2f5fb0', 1.42, (g, F) => { (g.fillStyle = '#ffffff'), (g.textAlign = 'center'), (g.font = `900 78px ${F}`), g.fillText('P', 0, 28, 80), (g.strokeStyle = '#f2c12e'), line(g, 5, [-52, 40], [52, 40]); }],
    // a moon, asleep
    ['#3a2f5e', 1.42, (g) => { (g.fillStyle = '#f2dc8a'), disc(g, 0, 0, 32), (g.fillStyle = '#3a2f5e'), disc(g, 14, -8, 28); }],
    ['#f6f3ea', 1.4, (g, F) => { (g.fillStyle = '#1f4f7a'), (g.textAlign = 'center'); for (const [t, y] of [['ΤΟ ΒΟΥΝΟ', -8], ['ΕΙΝΑΙ ΕΚΕΙ', 32]]) (g.font = `900 34px ${F}`), g.fillText(t, 0, y, 126); }],
  ],
  bigs: [
    // a parasol for all
    (k) => {
      k.at(0, 1.4, 0).tube([0, 0, 0], [0, 2.2, 0], 0.045, 0.045, 0xeeeeea, {}, 8);
      for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, b = ((i + 0.5) / 12) * Math.PI * 2; k.tube([0, 2.35, 0], [Math.cos(b) * 1.4, 1.75, Math.sin(b) * 1.4], 0.12, 0.38, i % 2 ? 0xf2c12e : 0xf4efe2, { rough: 0.9 }, 5).ball(Math.cos(a) * 1.4, 1.72, Math.sin(a) * 1.4, 0.05, 0.05, 0.05, 0x1f6f8f, {}, 6); }
      k.slab(1.4, 0.12, 0.6, 0, 0.35, 0.5, 0.05, 0x2f8fb0, { rough: 0.8 }).at();
    },
    // the mountain, of cardboard, with a cloud that does not go away
    (k) => {
      k.at(0, 1.4, 0);
      for (const [x, z, h, r] of [[-0.6, 0.1, 1.2, 0.75], [0.5, -0.1, 1.5, 0.8], [0, 0, 1.9, 0.85]]) k.tube([x, 0, z], [x, h, z], r, 0.06, 0x7f8f9a, { rough: 0.95 }, 7).tube([x, h * 0.72, z], [x, h + 0.02, z], r * 0.33, 0.07, 0xf4f6f7, { rough: 1 }, 7);
      for (const [x, y, r] of [[-0.35, 2.15, 0.28], [0, 2.3, 0.34], [0.38, 2.15, 0.28]]) k.ball(x, y, 0.1, r, r * 0.7, r, 0xf4f1ea, { rough: 1 }, 10);
      k.at();
    },
    // a place to park, taken along
    (k) => {
      k.at(0, 1.4, 0).slab(2, 0.06, 1.3, 0, 0, 0, 0.03, 0x4a4d50, { rough: 0.95 });
      for (const s of [-1, 1]) k.box(2, 0.02, 0.06, 0, 0.07, s * 0.6, 0xf4f4f0, { rough: 0.8 });
      k.tube([-0.85, 0, -0.5], [-0.85, 2.2, -0.5], 0.035, 0.035, 0xb9bec2, {}, 8).box(0.7, 0.7, 0.05, -0.85, 1.6, -0.5, 0x2f5fb0, { rough: 0.5 }).box(0.09, 0.44, 0.06, -0.97, 1.73, -0.5, 0xffffff).box(0.26, 0.09, 0.06, -0.86, 2.08, -0.5, 0xffffff).box(0.26, 0.09, 0.06, -0.86, 1.91, -0.5, 0xffffff).box(0.09, 0.2, 0.06, -0.72, 1.96, -0.5, 0xffffff);
      k.at();
    },
    // a pillow, and an alarm clock that nobody has set
    (k) => {
      k.at(0, 1.4, 0).slab(2, 0.35, 1.3, 0, 0.1, 0, 0.16, 0xf4efe2, { rough: 1 }).slab(1.2, 0.3, 0.9, -0.2, 0.42, 0, 0.14, 0xbfd4e6, { rough: 1 });
      k.tube([0.75, 1, -0.12], [0.75, 1, 0.12], 0.32, 0.32, 0xc4351f, { rough: 0.4 }, 20).tube([0.75, 1, 0.12], [0.75, 1, 0.14], 0.27, 0.27, 0xf4efe2, {}, 20).box(0.03, 0.2, 0.02, 0.75, 1, 0.15, 0x17181a).box(0.13, 0.03, 0.02, 0.81, 1, 0.15, 0x17181a);
      for (const s of [-1, 1]) k.ball(0.75 + s * 0.18, 1.36, 0, 0.12, 0.09, 0.12, 0xf2c12e, { rough: -0.3 }, 10);
      k.at();
    },
  ],
  tapes: [],
};
