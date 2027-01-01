// What hangs in the shelters of Volos in place of the three adverts that are about Athens and the one for its metro, for LOOK.posters (src/world/ads.js). The words are those of talk.js.
import { COND, H, W, box, disc, put, shade, shape } from '../../world/posters.js';

const line = (g, color, wide, ...pts) => { g.strokeStyle = color, g.lineWidth = wide, g.beginPath(), pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))), g.stroke(); };
const waves = (g, color, wide, y, high = 5, long = 26) => { g.strokeStyle = color, g.lineWidth = wide, g.beginPath(); for (let x = -8; x <= W + 8; x += 6) g.lineTo(x, y + Math.sin(x / long) * high); g.stroke(); };
const round = (g, color, wide, x, y, r, from, to) => { g.strokeStyle = color, g.lineWidth = wide, g.beginPath(), g.arc(x, y, r, from, to), g.stroke(); };

/** The Argo, with every seat free. */
function oars(g) {
  shade(g, [0, '#f6b04a'], [0.36, '#fbe3ad'], [0.52, '#fdf3d6'], [0.521, '#2b7f9e'], [1, '#0f4660']);
  disc(g, 390, 262, 44, '#fff6cf');
  shape(g, '#c99a68', [0, 411], [60, 372], [128, 344], [190, 330], [262, 352], [350, 392], [420, 411]);
  line(g, '#5d3a1e', 10, [256, 508], [256, 252]);
  g.fillStyle = '#f7f0dc', g.beginPath(), g.moveTo(152, 268), g.lineTo(360, 268), g.quadraticCurveTo(384, 350, 352, 420), g.lineTo(160, 420), g.quadraticCurveTo(128, 350, 152, 268), g.fill();
  line(g, '#5d3a1e', 9, [138, 266], [374, 266]);
  g.save(), g.translate(256, 346), g.fillStyle = '#c4622a', g.beginPath(), g.arc(0, 0, 40, 0, 7), g.fill(), put(g, '50', 0, 18, 50, '#f7f0dc', { font: COND, weight: 800 }), g.restore();
  // the hull, high at both ends, with an eye in front as ships had
  g.fillStyle = '#6b3f20', g.beginPath(), g.moveTo(40, 436), g.quadraticCurveTo(60, 486, 110, 488), g.lineTo(404, 488), g.quadraticCurveTo(452, 480, 470, 410), g.quadraticCurveTo(486, 494, 430, 540), g.lineTo(118, 540), g.quadraticCurveTo(48, 526, 40, 436), g.fill();
  line(g, '#d8a24a', 6, [106, 497], [414, 497]);
  g.fillStyle = '#f7f0dc', g.beginPath(), g.ellipse(424, 512, 17, 10, -0.3, 0, 7), g.fill(), disc(g, 427, 511, 6, '#1b1b1d');
  for (let i = 0; i < 13; i++) { const x = 124 + i * 22; line(g, '#e6c890', 5, [x, 512], [x - 34, 584]), g.save(), g.translate(x - 37, 591), g.rotate(0.44), box(g, -5, -10, 10, 26, '#e6c890', 4), g.restore(); }
  waves(g, '#4fa3bf', 5, 566), waves(g, '#7cc0d4', 4, 592, 4, 22);
  put(g, 'ΖΗΤΟΥΝΤΑΙ', 256, 104, 96, '#5a2411', { font: COND, weight: 800, wide: 456 }), put(g, 'ΚΩΠΗΛΑΤΕΣ', 256, 196, 96, '#5a2411', { font: COND, weight: 800, wide: 456 });
  box(g, 0, 620, W, H - 620, '#5a2411');
  put(g, 'Πενήντα θέσεις,', 256, 672, 44, '#ffffff', { weight: 800 }), put(g, 'όλες παράθυρο', 256, 718, 44, '#ffffff', { weight: 800 });
  put(g, 'Αργώ. Αναχώρηση μόλις μαζευτούμε.', 256, 760, 25, '#f7d9a6', { weight: 500 });
}

/** A notice of the kind that is taped to a lamp post, with strips to tear off. */
function lost(g) {
  shade(g, [0, '#8fb7c4'], [1, '#5f8f9f']);
  g.save(), g.translate(256, 392), g.rotate(-0.018), g.translate(-256, -392);
  box(g, 34, 40, 444, 690, 'rgba(20,40,48,.35)', 3), box(g, 28, 32, 444, 690, '#fdfbf3', 3);
  for (const x of [92, 408]) g.save(), g.translate(x, 36), g.rotate(x > 200 ? 0.2 : -0.24), box(g, -44, -13, 88, 27, 'rgba(226,205,140,.85)'), g.restore();
  put(g, 'ΧΑΘΗΚΕ', 250, 142, 98, '#c4201a', { font: COND, weight: 800, wide: 400 }), put(g, 'ΣΑΝΔΑΛΙ', 250, 224, 88, '#1b1b1d', { font: COND, weight: 800, wide: 400 });
  g.save(), g.translate(250, 372), g.rotate(1.12), g.scale(1.42, 1.42);
  const sole = (s, c) => { g.save(), g.scale(s, s), g.fillStyle = c, g.beginPath(), g.moveTo(0, -84), g.bezierCurveTo(46, -84, 46, -24, 28, 12), g.bezierCurveTo(22, 38, 34, 84, 0, 84), g.bezierCurveTo(-34, 84, -22, 38, -32, 12), g.bezierCurveTo(-50, -26, -42, -84, 0, -84), g.fill(), g.restore(); };
  sole(1.06, '#4a2a14'), sole(1, '#c08a50');
  line(g, '#7a4622', 9, [0, -58], [-34, -8]), line(g, '#7a4622', 9, [0, -58], [33, -8]), line(g, '#7a4622', 9, [-36, -14], [34, -14]), line(g, '#7a4622', 9, [-26, 42], [26, 42]), disc(g, 0, -14, 7, '#e0b84e');
  g.restore();
  put(g, 'Ένα. Το άλλο το φοράω.', 250, 534, 36, '#1b1b1d', { weight: 800, wide: 410 });
  put(g, 'Άναυρος. Αμοιβή: μισό βασίλειο.', 250, 580, 26, '#3b3a36', { weight: 600, wide: 410 });
  // two of the strips are gone already
  for (let i = 0; i < 9; i++) {
    const x = 28 + i * 49.33;
    if (i === 2 || i === 6) { box(g, x, 612, 49.4, 112, '#6a99a8'); continue; }
    g.setLineDash([5, 5]), line(g, '#9a968a', 2, [x, 612], [x, 720]), g.setLineDash([]);
    g.save(), g.translate(x + 31, 666), g.rotate(-Math.PI / 2), put(g, 'ΙΑΣΟΝΑΣ', 0, 0, 22, '#1b1b1d', { font: COND, weight: 700, wide: 98 }), g.restore();
  }
  g.restore();
}

/** Half snow, half sea, and one man for both. */
function day(g) {
  shade(g, [0, '#2f8fd0'], [0.5, '#bfe3f4'], [1, '#bfe3f4']);
  disc(g, 92, 250, 36, '#fff3b8');
  shape(g, '#6d86a0', [120, 560], [330, 258], [540, 560]), shape(g, '#ffffff', [218, 420], [330, 258], [444, 420], [404, 398], [368, 432], [326, 396], [284, 430], [252, 400]);
  shape(g, '#3f6b4a', [60, 560], [176, 440], [300, 470], [420, 430], [512, 474], [512, 560]);
  for (let i = 0; i < 9; i++) { const x = 190 + i * 38, y = 474 + ((i * 29) % 34); shape(g, '#24482f', [x - 15, y + 34], [x, y - 14], [x + 15, y + 34]); }
  box(g, 0, 528, W, 80, '#1f7fa6'), waves(g, '#8fd0e4', 4, 548, 4, 20), waves(g, '#8fd0e4', 4, 578, 4, 24);
  // skis, poles, a rubber ring, and a hat for the one place with a snorkel for the other
  const x = 176, y = 520;
  line(g, '#d3141c', 9, [x - 78, y + 32], [x + 74, y + 10], [x + 92, y - 6]), line(g, '#d3141c', 9, [x - 62, y + 46], [x + 92, y + 24], [x + 110, y + 8]);
  line(g, '#e3b48c', 15, [x - 8, y - 48], [x + 16, y - 20], [x - 2, y + 18]), line(g, '#e3b48c', 15, [x + 10, y - 48], [x + 34, y - 18], [x + 18, y + 28]);
  line(g, '#e3b48c', 34, [x, y - 104], [x + 2, y - 52]), box(g, x - 20, y - 62, 44, 26, '#1c56a6', 6);
  line(g, '#e3b48c', 11, [x + 4, y - 100], [x + 40, y - 84], [x + 58, y - 100]), line(g, '#e3b48c', 11, [x - 8, y - 100], [x - 40, y - 80], [x - 26, y - 62]);
  line(g, '#3a3f46', 4, [x + 60, y - 106], [x + 26, y + 26]), line(g, '#3a3f46', 4, [x - 26, y - 68], [x - 72, y + 30]);
  g.strokeStyle = '#f2b23a', g.lineWidth = 19, g.beginPath(), g.ellipse(x + 2, y - 62, 42, 15, 0, 0, 7), g.stroke(), g.setLineDash([16, 22]), g.strokeStyle = '#ffffff', g.beginPath(), g.ellipse(x + 2, y - 62, 42, 15, 0, 0, 7), g.stroke(), g.setLineDash([]);
  disc(g, x + 2, y - 138, 21, '#e3b48c'), box(g, x - 4, y - 146, 32, 15, '#17324a', 6), box(g, x, y - 143, 24, 9, '#9fd8ee', 4), line(g, '#e98a2b', 6, [x - 14, y - 128], [x - 26, y - 146], [x - 26, y - 184]);
  g.fillStyle = '#d3141c', g.beginPath(), g.arc(x + 2, y - 148, 22, Math.PI, 0), g.fill(), box(g, x - 22, y - 153, 48, 9, '#ffffff', 4), disc(g, x + 2, y - 172, 8, '#ffffff');
  put(g, 'ΣΚΙ', 256, 112, 112, '#ffffff', { font: COND, weight: 800 }), put(g, 'ΚΑΙ ΜΠΑΝΙΟ', 256, 204, 92, '#ffffff', { font: COND, weight: 800, wide: 456 });
  box(g, 0, 608, W, H - 608, '#12384f');
  put(g, 'Την ίδια μέρα', 256, 684, 56, '#ffffff', { weight: 800 }), put(g, 'Μην μπερδέψετε τις τσάντες.', 256, 738, 29, '#bfe3f4', { weight: 500 });
}

/** A table from above. One thing on it was ordered. */
function diet(g) {
  shade(g, [0, '#f7f4ea'], [1, '#f7f4ea']);
  g.fillStyle = 'rgba(47,111,160,.42)'; for (let i = 0; i < 9; i++) g.fillRect(i * 64, 0, 30, H), g.fillRect(0, 12 + i * 64, W, 30);
  const plate = (x, y, r) => (disc(g, x + 4, y + 6, r, 'rgba(30,40,50,.22)'), disc(g, x, y, r, '#ffffff'), round(g, '#d5dde2', 3, x, y, r * 0.72, 0, 7));
  const P = [[94, 300, 62], [226, 278, 56], [362, 292, 62], [450, 400, 52], [78, 440, 56], [94, 566, 54], [226, 560, 60], [366, 556, 62]];
  P.forEach(([x, y, r], i) => {
    plate(x, y, r);
    if (i % 4 === 0) for (const s of [-1, 1]) round(g, '#e8763a', 13, x + s * 17, y + s * 5, 15, s > 0 ? 0.4 : 3.4, s > 0 ? 4.6 : 7.6), round(g, '#f7b08a', 3, x + s * 17, y + s * 5, 15, s > 0 ? 0.8 : 3.8, s > 0 ? 4.2 : 7.2); // prawns
    if (i % 4 === 1) for (let n = 0; n < 5; n++) { const v = y - 24 + n * 12; g.fillStyle = n % 2 ? '#9fb0ba' : '#8597a2', g.beginPath(), g.ellipse(x, v, 27, 5.5, 0.06, 0, 7), g.fill(), shape(g, '#8597a2', [x - 25, v], [x - 37, v - 6], [x - 37, v + 6]), disc(g, x + 20, v - 1, 1.6, '#1b1b1d'); } // small fish
    if (i % 4 === 2) for (let n = 0; n < 8; n++) disc(g, x + Math.cos(n * 2.4) * 10 * Math.sqrt(n), y + Math.sin(n * 2.4) * 10 * Math.sqrt(n), 8, n % 3 ? '#5c6b2a' : '#3b2a3a'); // olives
    if (i % 4 === 3) round(g, '#a8485a', 12, x, y, 22, 0.3, 4.9), round(g, '#a8485a', 8, x + 1, y, 8, 2, 6.6), [0.6, 1.4, 2.2, 3, 3.8, 4.6].forEach((a) => disc(g, x + Math.cos(a) * 26, y + Math.sin(a) * 26, 3, '#f3d3d8')); // an arm of octopus
  });
  // what was ordered: a bottle and a glass, in the middle
  disc(g, 232, 424, 40, 'rgba(30,40,50,.2)'), disc(g, 228, 418, 40, '#a9d0de'), disc(g, 228, 418, 27, '#d3eaf1'), disc(g, 228, 418, 15, '#b58a55');
  disc(g, 325, 430, 26, 'rgba(30,40,50,.2)'), disc(g, 322, 426, 26, '#cfe6ee'), disc(g, 322, 426, 19, '#f3fafc');
  box(g, 0, 0, W, 206, '#1c5d8c'), put(g, 'Η ΔΙΑΙΤΑ', 256, 100, 98, '#ffffff', { font: COND, weight: 800, wide: 456 }), put(g, 'ΤΟΥ ΒΟΛΟΥ', 256, 184, 88, '#ffe27a', { font: COND, weight: 800, wide: 456 });
  box(g, 0, 640, W, H - 640, '#1c5d8c');
  put(g, 'Παραγγέλνετε μόνο το ποτό', 256, 698, 40, '#ffffff', { weight: 800 }), put(g, 'Από το φαγητό δεν παραγγείλατε τίποτα.', 256, 748, 27, '#cfe3ef', { weight: 500 });
}

export const posters = { exarchiada: oars, perama: lost, sheep: day, metro: diet };
