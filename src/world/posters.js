// What the lit panels of the bus shelters advertise, unless /admin says otherwise. None of it exists, except opencouncil.gr. Each is drawn 512 wide and 789 high, the shape of the panel.
export const W = 512, H = 789;
const SANS = '"Helvetica Neue", Roboto, Arial, sans-serif', COND = '"Helvetica Neue", "Roboto Condensed", "Arial Narrow", Arial, sans-serif';

/** One line, as large as asked or as fits. */
function put(g, text, x, y, size, color, { font = SANS, weight = 700, wide = W - 56, align = 'center' } = {}) {
  g.textAlign = align;
  do g.font = `${weight} ${size}px ${font}`;
  while (g.measureText(text).width > wide && size-- > 12);
  g.fillStyle = color;
  g.fillText(text, x, y);
}
const box = (g, x, y, w, h, color, r = 0) => {
  g.fillStyle = color;
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fill();
};
const disc = (g, x, y, r, color) => {
  g.fillStyle = color;
  g.beginPath();
  g.arc(x, y, r, 0, 7);
  g.fill();
};
const shade = (g, ...stops) => {
  const s = g.createLinearGradient(0, 0, 0, H);
  for (const [at, c] of stops) s.addColorStop(at, c);
  g.fillStyle = s;
  g.fillRect(0, 0, W, H);
};
const shape = (g, color, ...pts) => {
  g.fillStyle = color;
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.fill();
};

/** The benefit card everybody has been waiting for. */
function tzogo(g) {
  shade(g, [0, '#0a3b8f'], [1, '#1f74d4']);
  box(g, 0, 0, W, 74, '#ffffff');
  disc(g, 52, 37, 22, '#0a3b8f');
  for (const [x, y] of [[45, 30], [59, 30], [45, 44], [59, 44]]) disc(g, x, y, 4.5, '#ffffff');
  put(g, 'Υπουργείο Τύχης και Ευκαιριών', 88, 46, 25, '#0a3b8f', { weight: 600, align: 'left', wide: 400 });
  put(g, 'Το κράτος ποντάρει', 256, 142, 50, '#ffffff');
  put(g, 'πάνω σας', 256, 196, 50, '#ffffff');
  g.save();
  g.translate(256, 378);
  g.rotate(-0.07);
  box(g, -212, -128, 424, 264, 'rgba(0,20,60,.35)', 26);
  box(g, -216, -138, 432, 264, '#ffffff', 26);
  box(g, -216, 62, 432, 26, '#f4c21b');
  put(g, 'ΤΖΟΓΟ-PASS', 0, -58, 80, '#0a3b8f', { font: COND, weight: 800, wide: 396 });
  ['7', '7', 'ΦΠΑ'].forEach((t, i) => {
    box(g, -186 + i * 88, -34, 80, 82, '#10151f', 9);
    box(g, -181 + i * 88, -29, 70, 72, '#fdfbf2', 6);
    put(g, t, -146 + i * 88, i < 2 ? 32 : 18, i < 2 ? 66 : 32, i < 2 ? '#cf1f2b' : '#10151f', { font: COND, weight: 800, wide: 64 });
  });
  disc(g, 140, 7, 43, '#cf1f2b');
  g.strokeStyle = '#ffffff';
  g.lineWidth = 11;
  g.setLineDash([17, 17.2]);
  g.beginPath();
  g.arc(140, 7, 36, 0, 6.2832);
  g.stroke();
  g.setLineDash([]);
  disc(g, 140, 7, 25, '#ffffff');
  put(g, '150', 140, 17, 28, '#cf1f2b', { font: COND, weight: 800 });
  put(g, '0000 7777 0000 1313', -190, 114, 23, '#4a5670', { font: COND, weight: 600, align: 'left' });
  g.restore();
  put(g, '150 € σε κάθε νοικοκυριό.', 256, 586, 38, '#ffffff');
  put(g, 'Σε μάρκες.', 256, 646, 58, '#f4c21b', { weight: 800 });
  put(g, 'Αιτήσεις ανάλογα με το τελευταίο ψηφίο του ΑΦΜ.', 256, 712, 22, '#ffffff', { weight: 500 });
  put(g, 'Αν δεν κάτσει, υπάρχει και δεύτερη δόση.', 256, 744, 22, '#ffffff', { weight: 500 });
}

function perama(g) {
  shade(g, [0, '#fb7b4e'], [0.36, '#ffc46b'], [0.56, '#ffe3a1'], [0.561, '#1d8fa5'], [0.8, '#4cc0bd'], [0.801, '#f0d9a2'], [1, '#e2bf80']);
  disc(g, 330, 420, 66, '#fff3c9');
  box(g, 0, 442, W, 40, '#1d8fa5');
  // the shipyard, at its best in this light
  for (const [x, k] of [[60, 1], [170, 0.8]]) {
    box(g, x, 442 - 150 * k, 9 * k, 150 * k, '#5b2b3f'), box(g, x + 34 * k, 442 - 150 * k, 9 * k, 150 * k, '#5b2b3f');
    box(g, x - 34 * k, 442 - 160 * k, 150 * k, 11 * k, '#5b2b3f');
    shape(g, '#5b2b3f', [x + 20 * k, 442 - 160 * k], [x + 26 * k, 442 - 206 * k], [x + 32 * k, 442 - 160 * k]);
    box(g, x + 96 * k, 442 - 150 * k, 2, 62 * k, '#5b2b3f');
  }
  shape(g, '#7c2f36', [262, 424], [474, 424], [452, 456], [286, 456]);
  box(g, 392, 384, 52, 40, '#f7efe0'), box(g, 408, 362, 17, 24, '#7c2f36');
  // palm and deckchair
  g.strokeStyle = '#6b4527';
  g.lineWidth = 15;
  g.beginPath();
  g.moveTo(444, 716), g.quadraticCurveTo(470, 610, 430, 512);
  g.stroke();
  for (let i = 0; i < 7; i++) {
    const a = -2.95 + i * 0.47, x = 430 + Math.cos(a) * 104, y = 512 + Math.sin(a) * 62 + 40;
    g.fillStyle = i % 2 ? '#1f7a4a' : '#2b9559';
    g.beginPath();
    g.moveTo(430, 508), g.quadraticCurveTo(430 + Math.cos(a) * 62, 468 + Math.sin(a) * 40, x, y), g.quadraticCurveTo(430 + Math.cos(a) * 48, 500 + Math.sin(a) * 26, 430, 520);
    g.fill();
  }
  shape(g, '#d8392f', [120, 640], [150, 634], [236, 706], [212, 712]);
  g.strokeStyle = '#7a5130';
  g.lineWidth = 7;
  g.beginPath();
  g.moveTo(122, 640), g.lineTo(226, 724), g.moveTo(206, 660), g.lineTo(136, 724);
  g.stroke();
  put(g, 'ΠΕΡΑΜΑ', 256, 128, 124, '#ffffff', { font: COND, weight: 800, wide: 440 });
  put(g, 'Ένας παράδεισος, 25 λεπτά', 256, 184, 33, '#ffffff');
  put(g, 'από το κέντρο της πόλης', 256, 224, 33, '#ffffff');
  put(g, 'Δεύτερη θάλασσα δωρεάν', 256, 766, 24, '#7a4a1e', { weight: 600 });
}

function listen(g) {
  shade(g, [0, '#101722'], [1, '#23344a']);
  g.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    g.strokeStyle = `rgba(120,200,255,${0.75 - i * 0.14})`;
    g.lineWidth = 9;
    for (const s of [0, Math.PI]) {
      g.beginPath();
      g.arc(256, 330, 116 + i * 29, s - 0.5, s + 0.5);
      g.stroke();
    }
  }
  // headphones on nobody in particular
  g.strokeStyle = '#f2f4f7';
  g.lineWidth = 21;
  g.beginPath();
  g.arc(256, 322, 82, Math.PI, 0);
  g.stroke();
  box(g, 152, 312, 42, 88, '#f2f4f7', 17), box(g, 318, 312, 42, 88, '#f2f4f7', 17);
  put(g, 'ΓΡΑΜΜΗ ΤΟΥ ΠΟΛΙΤΗ', 256, 116, 50, '#78c8ff', { font: COND, weight: 700 });
  put(g, 'Μη μας καλέσετε.', 256, 562, 50, '#ffffff');
  put(g, 'Σας ακούμε ήδη.', 256, 624, 54, '#ffffff', { weight: 800 });
  put(g, 'Χρόνια πολλά και για την κόρη σας.', 256, 716, 25, '#9db4cc', { weight: 500 });
}

function rent(g) {
  shade(g, [0, '#ffd90f'], [1, '#ffcf00']);
  box(g, 26, 26, 460, 142, '#d3141c');
  put(g, 'ΕΝΟΙΚΙΑΖΕΤΑΙ', 256, 124, 84, '#ffffff', { font: COND, weight: 800, wide: 430 });
  put(g, 'Υπόγειο, 14 τ.μ.', 256, 246, 56, '#191612', { weight: 800 });
  put(g, '850 €', 256, 366, 128, '#d3141c', { font: COND, weight: 800 });
  put(g, 'Ανακαινισμένο το 1974', 256, 432, 34, '#191612', { weight: 600 });
  put(g, 'Φως: κατόπιν συνεννόησης', 256, 482, 34, '#191612', { weight: 600 });
  put(g, 'Θέα: παπούτσια', 256, 532, 34, '#191612', { weight: 600 });
  box(g, 0, 588, W, 201, '#fffdf2');
  g.strokeStyle = '#8f8a78';
  g.lineWidth = 2.5;
  for (let i = 0; i < 8; i++) {
    g.strokeRect(i * 64, 588, 64, 201);
    if (i === 2 || i === 5) { box(g, i * 64, 612, 64, 177, '#8d7a3a'); continue; } // somebody has already called
    g.save();
    g.translate(i * 64 + 42, 690);
    g.rotate(-Math.PI / 2);
    put(g, 'Πρόλαβε άλλος', 0, 0, 25, '#191612', { weight: 600, wide: 180 });
    g.restore();
  }
}

function sheep(g) {
  shade(g, [0, '#8ecbf0'], [0.62, '#d9f0fb'], [0.621, '#69a83f'], [1, '#3f7d28']);
  // a third-floor pasture
  box(g, 76, 252, 360, 330, '#efe7d6'), box(g, 60, 240, 392, 18, '#cfc3ab');
  for (const x of [108, 222, 336]) box(g, x, 288, 68, 92, '#5c7f93'), box(g, x, 446, 68, 100, '#5c7f93');
  box(g, 60, 396, 392, 13, '#b8ab92'), box(g, 60, 552, 392, 13, '#b8ab92');
  const one = (x, y, k) => {
    for (const [a, b, r] of [[-20, 0, 19], [0, -9, 22], [20, 0, 19], [-8, 9, 18], [11, 9, 18]]) disc(g, x + a * k, y + b * k, r * k, '#ffffff');
    box(g, x + 27 * k, y - 15 * k, 25 * k, 21 * k, '#2c2a28', 9 * k);
    for (const a of [-15, 13]) box(g, x + a * k, y + 20 * k, 6 * k, 19 * k, '#2c2a28');
  };
  one(130, 362, 0.92), one(242, 366, 0.8), one(364, 360, 0.95), one(180, 516, 0.95), one(330, 518, 0.9), one(100, 640, 1.2), one(404, 648, 1.15);
  put(g, 'ΒΟΣΚΟΤΟΠΙ', 256, 104, 92, '#1f4f14', { font: COND, weight: 800 });
  put(g, 'ΣΤΟ ΚΟΛΩΝΑΚΙ', 256, 178, 70, '#1f4f14', { font: COND, weight: 800 });
  put(g, 'Τρίτος όροφος, 400 πρόβατα, διαμπερές.', 256, 222, 26, '#1f4f14', { weight: 600 });
  put(g, 'Η επιδότηση έχει ήδη εγκριθεί.', 256, 738, 32, '#ffffff');
}

function metro(g) {
  shade(g, [0, '#f5f2ea'], [1, '#e8e2d4']);
  put(g, 'ΝΕΑ ΓΡΑΜΜΗ', 256, 112, 84, '#1c1c1c', { font: COND, weight: 800 });
  put(g, 'ΜΕΤΡΟ', 256, 200, 100, '#e0701a', { font: COND, weight: 800 });
  box(g, 132, 252, 20, 352, '#e0701a', 10);
  [['Θεμελίωση', 'με κορδέλα'], ['Δεύτερη θεμελίωση', 'με αρχιερέα'], ['Βρέθηκε αμφορέας', 'σταματάμε'], ['Βρέθηκε και το καπάκι', 'σταματάμε ξανά'], ['Εγκαίνια', 'καλώς εχόντων']].forEach(([a, b], i) => {
    const y = 270 + i * 79;
    disc(g, 142, y, 21, '#e0701a'), disc(g, 142, y, 12, i < 4 ? '#e0701a' : '#ffffff');
    if (i < 4) disc(g, 142, y, 12, '#ffd9b8');
    put(g, a, 186, y + 1, 31, '#1c1c1c', { align: 'left', wide: 300 });
    put(g, b, 186, y + 29, 23, '#6b655a', { align: 'left', weight: 500, wide: 300 });
  });
  put(g, 'Τα εγγόνια σας', 256, 688, 42, '#1c1c1c');
  put(g, 'θα τη λατρέψουν.', 256, 738, 42, '#1c1c1c');
}

function locals(g) {
  shade(g, [0, '#f4d3c4'], [1, '#e9a98f']);
  box(g, 128, 196, 256, 396, '#26566b', 5), box(g, 150, 220, 98, 162, '#1d4557'), box(g, 264, 220, 98, 162, '#1d4557'), box(g, 150, 402, 98, 168, '#1d4557'), box(g, 264, 402, 98, 168, '#1d4557');
  // one key box for every flat
  for (let i = 0; i < 12; i++) {
    const x = 34 + (i % 2) * 42 + (i > 5 ? 366 : 0), y = 262 + Math.floor((i % 6) / 2) * 88;
    g.strokeStyle = '#50545a';
    g.lineWidth = 7;
    g.beginPath();
    g.arc(x + 17, y, 11, Math.PI, 0);
    g.stroke();
    box(g, x, y, 35, 54, '#2b2e33', 5);
    for (let k = 0; k < 6; k++) disc(g, x + 11 + (k % 2) * 13, y + 13 + Math.floor(k / 2) * 14, 4, '#c9ced6');
  }
  put(g, 'ΖΗΣΤΕ ΣΑΝ ΝΤΟΠΙΟΙ', 256, 98, 62, '#4a1d12', { font: COND, weight: 800 });
  put(g, 'από 140 € τη βραδιά', 256, 150, 33, '#4a1d12', { weight: 600 });
  put(g, 'Οι ντόπιοι', 256, 670, 52, '#4a1d12', { weight: 800 });
  put(g, 'μετακόμισαν.', 256, 730, 52, '#4a1d12', { weight: 800 });
}

function queue(g) {
  shade(g, [0, '#2f1d74'], [1, '#6a3fd0']);
  put(g, 'Ψηφιακό κράτος', 256, 84, 38, '#c9b8ff', { weight: 600 });
  put(g, 'Τώρα περιμένετε', 256, 150, 47, '#ffffff', { weight: 800 });
  put(g, 'και από το σπίτι', 256, 204, 47, '#ffffff', { weight: 800 });
  box(g, 148, 246, 216, 400, '#0e0b1c', 32), box(g, 160, 260, 192, 372, '#f6f4ff', 22);
  put(g, 'Ο αριθμός σας', 256, 316, 23, '#50466f', { weight: 600 });
  put(g, '847', 256, 400, 92, '#2f1d74', { font: COND, weight: 800 });
  box(g, 180, 430, 152, 3, '#cfc6ee');
  put(g, 'Εξυπηρετείται', 256, 474, 23, '#50466f', { weight: 600 });
  put(g, '3', 256, 556, 92, '#d23b6a', { font: COND, weight: 800 });
  put(g, 'Διάλειμμα έως 11:30', 256, 602, 18, '#50466f', { weight: 600 });
  put(g, 'Φέρτε και μία φωτοτυπία της οθόνης.', 256, 724, 26, '#ffffff', { weight: 500 });
}

function university(g, of = 'ΑΘΗΝΩΝ') {
  shade(g, [0, '#5e1220'], [1, '#3d0a14']);
  g.strokeStyle = '#e7b93c';
  g.lineWidth = 5;
  g.strokeRect(22, 22, W - 44, H - 44);
  // the crest: laurels and a roof light
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) {
    const a = Math.PI / 2 + s * (0.25 + i * 0.27);
    g.fillStyle = '#e7b93c';
    g.beginPath();
    g.ellipse(256 + Math.cos(a) * 122, 236 + Math.sin(a) * 122, 23, 9, a + s * 1.1, 0, 7);
    g.fill();
  }
  box(g, 184, 204, 144, 62, '#f2b008', 13);
  put(g, 'ΤΑΞΙ', 256, 253, 52, '#1b1a17', { font: COND, weight: 800 });
  put(g, 'ΠΑΝΕΠΙΣΤΗΜΙΟ', 256, 440, 72, '#ffffff', { font: COND, weight: 800 });
  put(g, `ΤΑΡΙΦΩΝ ${of}`, 256, 502, 57, '#e7b93c', { font: COND, weight: 800 });
  put(g, 'Γεωπολιτική. Σεισμοί. Διαιτησία.', 256, 566, 29, '#ffffff', { weight: 600 });
  put(g, 'Πτυχίο σε δύο κούρσες', 256, 656, 38, '#ffffff');
  put(g, 'Χωρίς πανελλήνιες. Με απόδειξη, αν επιμένετε.', 256, 714, 22, '#e3c9a0', { weight: 500 });
}

function planter(g) {
  shade(g, [0, '#dfe6ea'], [0.68, '#f7f9fa'], [0.681, '#b9bdbd'], [1, '#9ca1a1']);
  for (let i = 0; i < 26; i++) shape(g, 'rgba(255,255,255,.6)', [256, 470], [256 + Math.cos(i * 0.2417) * 700, 470 + Math.sin(i * 0.2417) * 700], [256 + Math.cos(i * 0.2417 + 0.11) * 700, 470 + Math.sin(i * 0.2417 + 0.11) * 700]);
  box(g, 0, 600, W, 189, '#a7acac');
  shape(g, '#8d9292', [130, 468], [382, 468], [360, 630], [152, 630]);
  box(g, 118, 448, 276, 28, '#a3a8a8');
  g.strokeStyle = '#5d6b33';
  g.lineWidth = 7;
  g.beginPath();
  g.moveTo(256, 448), g.quadraticCurveTo(250, 400, 270, 352);
  g.stroke();
  g.fillStyle = '#8a9a45';
  for (const [x, y, a] of [[284, 372, 0.7], [240, 398, 2.6], [276, 346, -0.9]]) g.beginPath(), g.ellipse(x, y, 21, 8, a, 0, 7), g.fill();
  put(g, 'ΜΕΓΑΛΗ ΑΝΑΠΛΑΣΗ', 256, 116, 66, '#2a3338', { font: COND, weight: 800 });
  put(g, 'Μία ζαρντινιέρα.', 256, 184, 40, '#2a3338');
  put(g, 'Τρία υπουργεία.', 256, 236, 40, '#2a3338');
  put(g, 'Πέντε χρόνια.', 256, 288, 40, '#2a3338');
  put(g, 'Συγγνώμη για την όχληση, συνεχίζεται.', 256, 734, 25, '#2a3338', { weight: 600 });
}

function bus(g) {
  shade(g, [0, '#15181a'], [1, '#0c0e0f']);
  put(g, 'Έξυπνη στάση', 256, 98, 48, '#ffffff', { weight: 600 });
  box(g, 36, 142, 440, 372, '#050606', 12);
  const led = '#ff9d1c';
  put(g, '608  ΓΑΛΑΤΣΙ', 60, 216, 48, led, { font: COND, align: 'left', wide: 392 });
  put(g, '2 λεπτά', 256, 362, 116, led, { font: COND, weight: 800, wide: 392 });
  put(g, 'εδώ και 40 λεπτά', 256, 462, 48, led, { font: COND, wide: 392 });
  g.fillStyle = 'rgba(0,0,0,.42)';
  for (let y = 142; y < 514; y += 6) g.fillRect(36, y, 440, 2);
  for (let x = 36; x < 476; x += 6) g.fillRect(x, 142, 2, 372);
  put(g, 'Πιο γρήγορα', 256, 616, 50, '#ffffff', { weight: 800 });
  put(g, 'πάτε με ταξί.', 256, 678, 50, '#f2b008', { weight: 800 });
}

/** The soft drink made from the oranges nobody eats. */
function exarchiada(g) {
  shade(g, [0, '#ff9a1f'], [1, '#f2600c']);
  for (let i = 0; i < 20; i += 2) {
    const a = (i * Math.PI) / 10, b = a + Math.PI / 10;
    shape(g, 'rgba(255,214,90,.38)', [256, 408], [256 + Math.cos(a) * 760, 408 + Math.sin(a) * 760], [256 + Math.cos(b) * 760, 408 + Math.sin(b) * 760]);
  }
  // the headline, on a strip somebody pasted by hand
  g.save();
  g.translate(256, 84);
  g.rotate(-0.035);
  shape(g, '#17140f', [-240, -58], [238, -62], [243, 48], [-236, 54]);
  put(g, 'ΕΞΑΡΧΕΙΑΔΑ', 0, 26, 102, '#fff3dc', { font: COND, weight: 800, wide: 452 });
  g.restore();
  put(g, 'Το εναλλακτικό αναψυκτικό', 256, 192, 35, '#17140f', { weight: 800 });
  // half a bitter orange behind the bottle
  disc(g, 372, 478, 98, '#d94a06'), disc(g, 372, 478, 89, '#fff0c9'), disc(g, 372, 478, 80, '#ff8c12');
  g.strokeStyle = '#fff0c9';
  g.lineWidth = 6;
  for (let i = 0; i < 5; i++) {
    const a = 0.3 + (i * Math.PI) / 5;
    g.beginPath();
    g.moveTo(372 + Math.cos(a) * 80, 478 + Math.sin(a) * 80), g.lineTo(372 - Math.cos(a) * 80, 478 - Math.sin(a) * 80);
    g.stroke();
  }
  // glass bottle, crown cap, two leaves
  const bottle = (k, color) => {
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(226 + k, 262), g.lineTo(226 + k, 326), g.quadraticCurveTo(222 + k, 366, 184 + k, 398), g.quadraticCurveTo(172 + k, 412, 172 + k, 434);
    g.lineTo(172 + k, 602 - k), g.quadraticCurveTo(172 + k, 616 - k, 188 + k, 616 - k), g.lineTo(324 - k, 616 - k), g.quadraticCurveTo(340 - k, 616 - k, 340 - k, 602 - k);
    g.lineTo(340 - k, 434), g.quadraticCurveTo(340 - k, 412, 328 - k, 398), g.quadraticCurveTo(290 - k, 366, 286 - k, 326), g.lineTo(286 - k, 262);
    g.fill();
  };
  bottle(0, '#7c3a08'), bottle(7, '#f98712');
  box(g, 190, 420, 10, 176, 'rgba(255,255,255,.55)', 5), box(g, 237, 276, 7, 54, 'rgba(255,255,255,.55)', 3);
  for (const [x, y, r] of [[300, 402, 5], [316, 432, 4], [282, 384, 4], [306, 594, 5], [268, 352, 3]]) disc(g, x, y, r, 'rgba(255,240,200,.8)');
  box(g, 218, 238, 76, 27, '#17140f', 5);
  for (let i = 0; i < 7; i++) box(g, 220 + i * 11, 259, 6, 9, '#17140f', 2);
  g.fillStyle = '#2f7d3a';
  for (const [x, y, a] of [[330, 384, -0.5], [404, 372, 0.5]]) g.beginPath(), g.ellipse(x, y, 44, 16, a, 0, 7), g.fill();
  box(g, 172, 446, 168, 116, '#17140f');
  put(g, 'ΠΙΚΡΗ', 256, 502, 54, '#ff9a1f', { font: COND, weight: 800, wide: 148 });
  put(g, 'όπως η αλήθεια', 256, 538, 24, '#fff3dc', { weight: 600, wide: 148 });
  put(g, 'Από νεραντζιές των Εξαρχείων.', 256, 668, 32, '#17140f');
  put(g, 'Χωρίς ζάχαρη. Χωρίς συντηρητικά.', 256, 708, 26, '#17140f', { weight: 600 });
  put(g, 'Χωρίς συντηρητικούς.', 256, 750, 34, '#fff3dc');
}

/** opencouncil.gr, in its own words, colours and mark. The band is the one of its pages: a line for every speaker, in the colour of the subject. */
function council(g) {
  const ink = '#0c0a09', orange = '#ff6600';
  box(g, 0, 0, W, H, '#ffffff');
  g.save();
  g.translate(66, 64);
  g.scale(0.078, 0.078);
  g.strokeStyle = ink;
  g.lineWidth = 46;
  for (const half of [1, -1]) {
    g.scale(half, half);
    g.beginPath();
    g.moveTo(-277, 43), g.bezierCurveTo(-333, 102, -365, 165, -365, 211), g.bezierCurveTo(-365, 262, -333, 301, -271, 301), g.bezierCurveTo(-194, 301, 0, 204, 0, 0);
    g.bezierCurveTo(0, -204, -194, -301, -271, -301), g.bezierCurveTo(-333, -301, -367, -261, -367, -210), g.bezierCurveTo(-367, -130, -230, 74, 0, 74), g.bezierCurveTo(80, 74, 150, 46, 210, 2);
    g.stroke();
  }
  g.restore();
  put(g, 'OpenCouncil', 112, 76, 35, ink, { weight: 500, align: 'left' });
  put(g, 'Τι συζητά', 34, 192, 82, ink, { align: 'left', wide: 444 });
  put(g, 'το δημοτικό', 34, 276, 82, ink, { align: 'left', wide: 444 });
  put(g, 'συμβούλιο;', 34, 360, 82, orange, { align: 'left', wide: 444 });
  let x = 0;
  for (const [hue, ...lines] of [['#938bee', 20, 34, 8], ['#5f58e8', 30], ['#ffc061', 44, 6], ['#c4c4c4', 14, 5], ['#ffa41b', 62, 7, 12], ['#79bff9', 70, 10, 38], ['#3aa0f8', 22], ['#b3b3b3', 30, 9], ['#ee3a72', 10], ['#b9db8e', 18], ['#5cb565', 40, 6, 17]])
    for (const wide of lines) box(g, x, 412, wide - 2, 158, hue), (x += wide);
  put(g, 'Πολύωρες συνεδριάσεις,', 34, 616, 34, ink, { weight: 500, align: 'left', wide: 444 });
  put(g, 'κατανοητές σε λίγα λεπτά.', 34, 656, 34, ink, { weight: 500, align: 'left', wide: 444 });
  box(g, 0, 686, W, 103, orange);
  put(g, 'opencouncil.gr', 256, 757, 66, ink, { wide: 444 });
}

/** What the panels say when no advert is on, or its picture does not come. */
export function vacant(g) {
  shade(g, [0, '#f4f2ec'], [1, '#e2dfd6']);
  g.strokeStyle = '#b9b5a9';
  g.lineWidth = 5;
  g.strokeRect(30, 30, W - 60, H - 60);
  put(g, 'Διαθέσιμος', 256, 382, 66, '#4a4840', { weight: 800 });
  put(g, 'χώρος', 256, 452, 66, '#4a4840', { weight: 800 });
}

/** The game's own, by the name they have in the database and the one that /admin shows. of: whose they are, `of` in src/cities/<id>/city.js, or else those of Athens. share: the percentage of the shelters it has until somebody sets another in /admin, for one that is to be seen only here and there.
    @type {{ id: string, name: string, draw: (g: any, of?: string) => void, share?: number }[]} */
export const POSTERS = [
  ['tzogo', 'Τζόγο-Pass', tzogo], ['exarchiada', 'Εξαρχειάδα', exarchiada], ['perama', 'Πέραμα', perama], ['listen', 'Γραμμή του πολίτη', listen], ['rent', 'Ενοικιάζεται', rent], ['sheep', 'Βοσκοτόπι', sheep],
  ['metro', 'Νέα γραμμή', metro], ['locals', 'Σαν ντόπιοι', locals], ['queue', 'Ψηφιακό κράτος', queue], ['university', 'Πανεπιστήμιο ταριφών', university], ['planter', 'Η ζαρντινιέρα', planter], ['bus', 'Έξυπνη στάση', bus],
  ['opencouncil', 'OpenCouncil', council, 3],
].map(([id, name, draw, share]) => ({ id, name, draw, ...(share && { share }) }));
/** Those percentages, for as long as nobody has said otherwise. */
export const PARTS = Object.fromEntries(POSTERS.flatMap((p) => (p.share ? [[p.id, p.share]] : [])));

/** As many hang at once, one layer of the texture each: 52 MB of the card's memory on a computer, 13 on a phone, where they are half as large. */
export const MOST = 24;
/** What an uploaded picture may weigh once it has the size of the panel. A server action takes 1 MB at most. */
export const LIMIT = 400_000;

/** The bus stops with a shelter, which is where the panels are. They are numbered street by street, from 0 (tools/stops.mjs). */
export const SHELTERS = 913;
/** Those of the southern suburbs have numbers of their own (tools/build-map.mjs): the first one, and how many. They take their places among those of the centre, so what follows holds for them too. */
export const SOUTHERN = [4000, 788];
export const ALL = SHELTERS + SOUTHERN[1];
/** Every shelter has a place among all of them, n * STEP % SHELTERS, far from those of its neighbours, so that a percentage is spread over the whole city. No common divisor, or two would have the same place. */
export const STEP = 565;
/** Those of them in a quarter with an advert of its own, as `quarter` has it: at Syntagma, round Exarchia, and round Exarchia with one side only. The test compares all this with the map. */
const SYNTAGMA = [494, 516, 517, 518, 519, 520, 521, 522, 546, 547, 565, 566, 567, 572, 573], EXARCHIA = [385, 430, 431];
const FRONT = [101, 299, 300, 301, 383, 384, 391, 394, 395, 396, 397, 398, 399, 400, 401, 432, 444, 445, 568, 569, 570, 578, 626, 627, 628, 631, 632, 633, 634, 636, 637];
export const QUARTERS = new Map([...SYNTAGMA.map((n) => [n, [1, 1]]), ...EXARCHIA.map((n) => [n, [2, 2]]), ...FRONT.map((n) => [n, [2, 0]])]);

/** Which layer holds which of the adverts that are on, how many of them take turns, and who has a quarter to themselves: Syntagma the government,
    and only Syntagma, the streets round Exarchia their own soft drink.
    parts: the percentage of the shelters that some of them have, by name. Those hang on both sides of theirs, and nowhere else. The others take turns at what is left; if there are no others, those with a percentage share it.
    cut: up to which place each layer reaches (see `shown`). */
export function hang(on, parts = {}) {
  const list = on.slice(0, MOST), some = list.filter((id) => parts[id] > 0), free = list.filter((id) => !some.includes(id)), rest = free.filter((id) => id !== 'tzogo');
  const layers = [...(rest.length ? rest : free), ...some, ...(rest.length < free.length && rest.length ? ['tzogo'] : [])], sum = some.reduce((n, id) => n + parts[id], 0), full = free.length ? 100 : sum;
  let n = 0;
  const cut = layers.map((id) => (some.includes(id) ? Math.round(((n += parts[id]) * SHELTERS) / full) : 0));
  return { layers: layers.length ? layers : [''], turns: rest.length || free.length || 1, cut, syntagma: free.includes('tzogo') ? layers.indexOf('tzogo') : -1, exarchia: free.includes('exarchiada') ? layers.indexOf('exarchiada') : -1 };
}
/** The quarter of a panel: 1 Syntagma, 2 round Exarchia, 0 anywhere else. Every shelter has two panels, sides 0 and 1. */
export const quarter = (x, z, side) => (Math.hypot(x - 76, z) < 300 ? 1 : Math.hypot(x - 60, z + 1160) < (side ? 350 : 650) ? 2 : 0);
/** The layer that side `side` of shelter number `n` shows. The percentages are cut from the places. For the rest: drivers see little but side 0, so each side has all of them in turn. The shader in materials.js does the same. */
export function shown(n, side, where, h) {
  const place = (n * STEP) % SHELTERS, some = h.cut.findIndex((c) => place < c), own = [-1, h.syntagma, h.exarchia][where];
  return some >= 0 ? some : own < 0 ? (n + side * ((h.turns + 1) >> 1)) % h.turns : own;
}
/** How many shelters each of them fills. One side is half of one: whoever takes turns with the others hangs on one side only, and like this all of them together are as many as there are. */
export function spread(on, parts) {
  const h = hang(on, parts), n = Object.fromEntries(on.map((id) => [id, 0]));
  for (let i = 0; i < ALL; i++) for (const side of [0, 1]) {
    const s = i < SHELTERS ? i : SOUTHERN[0] + i - SHELTERS, id = h.layers[shown(s, side, QUARTERS.get(s)?.[side] || 0, h)];
    if (id) n[id] += 0.5;
  }
  return n;
}
