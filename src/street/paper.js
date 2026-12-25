// Everything that is written in a closed street: the banners of the marches, the prices of the market, and one sheet that holds them all.
import * as THREE from 'three';
import { LOOK } from '#look';
import { SMALL } from '../level.js';
import { spent } from '../world/photo.js';

const here = (text) => LOOK.says[text] ?? text; // what is said another way in this city

// For each cause of a march (CAUSES in src/game/shut.js), the banner in front first. A slash is a new line.
const BANNERS = [
  ['ΟΧΙ ΣΤΗ ΔΕΥΤΕΡΑ', 'Η ΒΔΟΜΑΔΑ ΝΑ ΞΕΚΙΝΑΕΙ ΤΡΙΤΗ', 'ΠΕΝΤΕ ΣΑΒΒΑΤΑ ΤΗ ΒΔΟΜΑΔΑ'],
  ['ΚΑΤΩ ΟΙ ΑΝΗΦΟΡΕΣ', 'Ο ΛΥΚΑΒΗΤΤΟΣ ΝΑ ΚΑΤΕΒΕΙ', 'ΚΑΤΗΦΟΡΑ ΚΑΙ ΣΤΟΝ ΓΥΡΙΣΜΟ'],
  ['ΚΕΦΤΕΔΕΣ ΓΙΑ ΟΛΟΥΣ', 'ΚΙ ΑΛΛΟΝ ΕΝΑΝ', 'ΤΗΣ ΓΙΑΓΙΑΣ ΗΤΑΝ ΚΑΛΥΤΕΡΟΙ'],
  ['ΠΟΥ ΠΑΕΙ Η ΔΕΥΤΕΡΗ ΚΑΛΤΣΑ;', 'ΤΟ ΠΛΥΝΤΗΡΙΟ ΞΕΡΕΙ', 'ΚΑΜΙΑ ΚΑΛΤΣΑ ΜΟΝΗ'],
  ['ΤΕΤΑΡΤΟΣ ΟΡΟΦΟΣ, ΩΡΑ ΜΗΔΕΝ', 'ΕΡΧΕΤΑΙ Ο ΤΕΧΝΙΚΟΣ;', 'ΕΚΤΟΣ ΛΕΙΤΟΥΡΓΙΑΣ ΑΠΟ ΤΟ ΠΑΣΧΑ'],
  ['ΣΚΙΑ ΓΙΑ ΟΛΟΥΣ', 'Ο ΗΛΙΟΣ ΝΑ ΠΑΕΙ ΠΙΟ ΠΕΡΑ', 'ΚΙ ΑΛΛΗ ΤΕΝΤΑ'],
  // further back, whatever it is about: the first two walk one behind the other, and of the rest one comes along
  ['ΕΝΙΑΙΟ ΜΕΤΩΠΟ', 'ΕΝΙΑΙΟ ΜΕΤΩΠΟ/(ΔΙΑΣΠΑΣΗ)', 'ΦΟΙΤΗΤΕΣ/14ου ΕΤΟΥΣ'],
  ['ΗΡΘΑΜΕ ΓΙΑ ΤΗΝ/ΠΟΡΕΙΑ ΤΗΣ ΠΕΜΠΤΗΣ', 'ΤΑΡΙΦΕΣ: ΕΜΕΙΣ ΑΠ’ ΑΛΛΟΥ/ΘΑ ΠΗΓΑΙΝΑΜΕ', 'ΑΥΤΟ ΤΟ ΠΑΝΟ/ΕΙΝΑΙ ΑΠΟ ΠΕΡΣΙ'],
].map((l) => l.map(here));
const PLACARDS = [
  ['ΤΡΙΤΗ,/ΑΜΕΣΑ', 'ΠΑΛΙ/ΔΕΥΤΕΡΑ;', 'ΠΡΩΤΑ/ΚΑΦΕ', 'ΟΥΤΕ ΜΙΑ/ΔΕΥΤΕΡΑ'],
  ['ΙΣΙΩΣΤΕ/ΤΗΝ ΠΟΛΗ', 'ΤΑ/ΓΟΝΑΤΑ/ΜΑΣ!', 'ΛΑΧΑ-/ΝΙΑΣΑΜΕ', 'ΠΟΤΕ/ΞΑΝΑ/ΣΚΑΛΙΑ'],
  ['ΦΑΕ/ΚΑΤΙ', 'ΕΧΕΙ/ΚΙ ΑΛΛΟ', 'ΜΕ/ΔΥΟΣΜΟ', 'ΤΗΓΑΝΗΤΟΙ,/ΟΧΙ/ΦΟΥΡΝΟΥ'],
  ['ΗΤΑΝ/ΔΥΟ', 'ΦΕΡΤΕ/ΤΗΝ/ΠΙΣΩ', 'ΜΠΛΕ/ΜΕ ΡΙΓΕΣ./ΤΗΝ ΕΙΔΑΤΕ;', 'ΨΑΞΤΕ/ΚΑΤΩ ΑΠ’ ΤΟ/ΚΡΕΒΑΤΙ'],
  ['ΜΕ ΤΑ/ΨΩΝΙΑ/ΣΤΑ ΧΕΡΙΑ', 'ΑΥΡΙΟ,/ΛΕΕΙ', 'ΠΑΛΙ/ΑΠΟ ΤΙΣ/ΣΚΑΛΕΣ;', 'ΤΟ ΚΟΥΜΠΙ/ΑΝΑΒΕΙ/ΤΖΑΜΠΑ'],
  ['ΚΑΝΤΕ/ΑΚΡΗ', 'ΕΝΑ/ΔΕΝΤΡΟ,/ΑΠΛΩΣ', 'ΗΜΟΥΝ/ΕΔΩ/ΠΡΩΤΟΣ', 'ΤΟ ΚΑΠΕΛΟ/ΔΕΝ/ΑΡΚΕΙ'],
];
// Prices by stall, in the order of `STALLS` in market.js: three for each of the two stalls of a kind. Last, what is on the barriers.
const PRICES = [
  'ΠΟΡΤΟΚΑΛΙΑ 0,90/ΜΕΛΙ!', 'ΛΕΜΟΝΙΑ 1,20/ΞΙΝΑ. ΤΙ ΑΛΛΟ;', 'ΜΗΛΑ 1,30/ΤΡΑΓΑΝΑ', 'ΔΟΚΙΜΑΣΤΕ/ΟΧΙ ΟΛΑ', 'ΜΑΝΤΑΡΙΝΙΑ 1,00/ΧΩΡΙΣ ΚΟΥΚΟΥΤΣΙ*', '*ΣΧΕΔΟΝ',
  'ΝΤΟΜΑΤΕΣ 1,80/ΣΑΝ ΤΙΣ ΠΑΛΙΕΣ', 'ΑΓΓΟΥΡΙΑ 0,50/ΤΟ ΕΝΑ', 'ΜΗ ΖΟΥΛΑΤΕ/ΤΙΣ ΖΟΥΛΗΞΑΜΕ', 'ΠΑΤΑΤΕΣ 1,00/ΗΡΘΑΝ ΜΕ ΠΛΟΙΟ', 'ΚΡΕΜΜΥΔΙΑ 0,80/ΚΛΑΨΤΕ ΦΘΗΝΑ', 'ΚΑΡΟΤΑ 0,70',
  'ΧΟΡΤΑ ΒΟΥΝΟΥ/ΠΟΙΟΥ, ΔΕΝ ΛΕΜΕ', 'ΜΑΡΟΥΛΙΑ 0,60', 'ΠΡΑΣΑ 1,10/ΔΕΝ ΧΩΡΑΝΕ/ΠΟΥΘΕΝΑ', 'ΣΠΑΝΑΚΙ 1,50/ΔΥΝΑΜΗ', 'ΛΑΧΑΝΑ 0,60/ΣΑΝ ΚΕΦΑΛΙΑ', 'ΑΝΗΘΟΣ/ΔΩΡΟ',
  'ΓΑΥΡΟΣ 3,00/ΞΕΡΕΙ ΚΟΛΥΜΠΙ', 'ΣΗΜΕΡΙΝΑ/ΡΩΤΗΣΤΕ ΤΑ', 'ΜΠΑΡΜΠΟΥΝΙΑ/ΚΑΘΙΣΤΕ ΠΡΩΤΑ', 'ΟΛΑ 3€/ΚΑΙ Ο ΓΑΜΠΡΟΣ', 'ΚΑΛΤΣΕΣ 1€/ΚΑΙ ΟΙ ΔΥΟ', 'ΠΑΡΙΖΙΑΝΙΚΑ/ΑΠΟ ΠΕΡΙΣΤΕΡΙ',
  'ΛΟΥΛΟΥΔΙΑ 2€/ΓΙΑ ΣΥΓΓΝΩΜΗ 4€', 'ΒΑΣΙΛΙΚΟΣ/ΧΑΪΔΕΨΤΕ ΤΟΝ',
  'ΛΑΪΚΗ ΑΓΟΡΑ/ΩΣ ΤΙΣ 15:00', 'ΚΛΕΙΣΤΟ/ΠΕΡΝΑΕΙ ΠΟΡΕΙΑ',
].map(here);

const W = 2048, H = 1152;
/** Where the n-th banner, placard or price is on the sheet, as Kit takes it. After the 24 placards: a flag for each cause, the face of a clock and what hangs on a lift. */
export const PIC = {
  banner: (n) => [((n % 4) * 512 + 4) / W, (28 + Math.floor(n / 4) * 104) / H, 504 / W, 96 / H],
  placard: (n) => [((n % 16) * 128 + 3) / W, (658 + Math.floor(n / 16) * 156) / H, 122 / W, 150 / H],
  price: (n) => [((n % 14) * 146 + 3) / W, (974 + Math.floor(n / 14) * 76) / H, 140 / W, 70 / H],
};
export const NOTICE = [PIC.price(26), PIC.price(27)]; // on the barriers: a market, a march

/** The same number between 0 and 1 for the same two, on every page. */
export function chance(a, b = 0) {
  let t = Math.imul((a | 0) ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul((b | 0) + 0x6d2b79f5, 0xc2b2ae35);
  t = Math.imul(t ^ (t >>> 15), 1 | t);
  t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
/** The same, one number after the other: for what otherwise takes Math.random. */
export const dice = (seed) => { let n = 1000; return () => chance(seed, n++); };
export const smooth = (a, b, v) => { const t = Math.min(Math.max((v - a) / (b - a), 0), 1); return t * t * (3 - 2 * t); };

// The flags, and after them the two others: [ground, how wide for a height of 1, what is on it], drawn 100 high around the middle.
const line = (g, w, ...at) => { g.lineWidth = w, g.beginPath(); for (const p of at) g.lineTo(...p); g.stroke(); }, disc = (g, x, y, r) => (g.beginPath(), g.arc(x, y, r, 0, 7), g.fill()), no = (g) => (g.strokeStyle = '#f4efe2', line(g, 9, [-42, 36], [42, -36]));
const FLAGS = [
  ['#b3161b', 1.42, (g) => { disc(g, 0, 4, 30), disc(g, -24, -26, 10), disc(g, 24, -26, 10), (g.strokeStyle = '#b3161b'), line(g, 6, [0, -14], [0, 5], [-15, 12]), no(g); }],
  ['#1f6b3a', 1.42, (g) => { g.beginPath(), g.moveTo(-50, 34), g.lineTo(-6, -36), g.lineTo(12, -8), g.lineTo(22, -20), g.lineTo(52, 34), g.fill(), (g.strokeStyle = '#1f6b3a'), line(g, 7, [-4, -14], [-4, 24]), line(g, 7, [-16, 12], [-4, 25], [8, 12]); }],
  ['#7a1f2b', 1.42, (g) => { (g.strokeStyle = '#f4efe2'), line(g, 6, [0, 44], [0, -6]); for (const x of [-15, -5, 5, 15]) line(g, 4, [x, -6], [x, -40]); line(g, 6, [-17, -6], [17, -6]), (g.fillStyle = '#c98a4b'), disc(g, 0, -24, 17); }],
  ['#1d4f9c', 1.42, (g) => { g.beginPath(), g.moveTo(-14, -40), g.lineTo(12, -40), g.lineTo(12, 6), g.quadraticCurveTo(40, 12, 40, 26), g.quadraticCurveTo(38, 38, 20, 38), g.lineTo(-4, 38), g.quadraticCurveTo(-18, 34, -14, 12), g.fill(), (g.fillStyle = '#c1262c'), g.fillRect(-14, -34, 26, 8), g.fillRect(-14, -18, 26, 8); }],
  ['#24262b', 1.42, (g) => { g.beginPath(), g.moveTo(-34, -8), g.lineTo(-18, -34), g.lineTo(-2, -8), g.moveTo(2, 8), g.lineTo(18, 34), g.lineTo(34, 8), g.fill(), (g.strokeStyle = '#d0302b'), line(g, 9, [-42, 36], [42, -36]); }],
  ['#e0ae1c', 1.42, (g) => { (g.fillStyle = g.strokeStyle = '#1b1b1d'), g.beginPath(), g.arc(0, -4, 36, Math.PI, 0), g.fill(), line(g, 5, [0, -42], [0, 34], [9, 40], [16, 33]); }],
  ['#d6d9da', 1, (g) => { disc(g, 0, 0, 49), (g.strokeStyle = g.fillStyle = '#1b1b1d'), g.save(); for (let i = 0; i < 12; i++) g.rotate(Math.PI / 6), g.fillRect(-1.5 - (i % 3 === 2), -46, 3 + (i % 3 === 2) * 2, 10); g.restore(), line(g, 5, [0, -36], [0, 0]), line(g, 7, [0, 0], [-13, 23]), disc(g, 0, 0, 4); }], // seven in the morning
  ['#f4f1ea', 1, (g, F) => { (g.fillStyle = '#b3161b'), g.fillRect(-46, -46, 92, 8), g.fillRect(-46, 38, 92, 8), (g.textAlign = 'center'); [['ΕΚΤΟΣ', -10], ['ΛΕΙΤΟΥΡΓΙΑΣ', 8], ['από το Πάσχα', 26]].forEach(([t, y], i) => ((g.font = `900 ${i ? 14 : 20}px ${F}`), g.fillText(t, 0, y, 88))); }],
];

const PAPER = ['#efe9d9', '#e3b51f', '#f4f1ea', '#cfe0ea'], INKS = ['#1b1b1d', '#a3161a', '#14508f', '#1b1b1d'];

export function sheet() {
  const c = document.createElement('canvas'), k = SMALL ? 0.5 : 1, F = '"Arial Narrow", Arial, sans-serif', HAND = '"Marker Felt", "Comic Sans MS", "Segoe Print", "Bradley Hand", cursive';
  (c.width = W * k), (c.height = H * k);
  const g = c.getContext('2d');
  g.fillStyle = '#fff', g.fillRect(0, 0, W, 24 * k);
  const at = ([x, y, w, h], back) => (g.setTransform(k, 0, 0, k, x * W * k, y * H * k), (g.fillStyle = back), g.fillRect(-2, -2, w * W + 4, h * H + 4), (g.textAlign = 'center'), [w * W, h * H]);
  BANNERS.flat().forEach((t, n) => {
    const red = n % 3 === 1, [w, h] = at(PIC.banner(n), red ? '#a3161a' : n % 3 ? '#e9e4d6' : '#f2eee2');
    const lines = t.split('/');
    let size = lines.length > 1 ? 48 : 78;
    do g.font = `900 ${size}px ${F}`; while (lines.some((l) => g.measureText(l).width > w - 24) && (size -= 3) > 30);
    g.fillStyle = red ? '#f3eee0' : n % 3 ? '#14508f' : '#a3161a';
    lines.forEach((l, i) => g.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * 42 + size * 0.35, w - 20));
  });
  PLACARDS.flat().forEach((t, n) => {
    const lines = t.split('/'), [w, h] = at(PIC.placard(n), PAPER[n % 4]);
    g.fillStyle = INKS[(n + (n >> 2)) % 4];
    lines.forEach((l, i) => {
      let size = 40;
      do g.font = `900 ${size}px ${F}`; while (g.measureText(l).width > w - 10 && --size > 14);
      g.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * 44 + size * 0.36);
    });
  });
  FLAGS.forEach(([back, wide, draw], n) => {
    const [w, h] = at(PIC.placard(24 + n), back);
    g.translate(w / 2, h / 2), g.scale(w / wide / 100, h / 100), (g.fillStyle = '#f4efe2'), (g.lineJoin = g.lineCap = 'round');
    draw(g, F);
  });
  PRICES.forEach((t, n) => {
    // by hand, with a fat pen, on whatever cardboard there was
    const notice = n > 25, lines = t.split('/'), [w, h] = at(PIC.price(n), notice ? '#f4f1ea' : ['#f1ead6', '#fff7c9', '#e8dcc0'][n % 3]);
    if (notice) (g.strokeStyle = '#b3261e'), (g.lineWidth = 7), g.strokeRect(4, 4, w - 8, h - 8);
    g.fillStyle = notice ? '#1b1b1d' : n % 4 === 1 ? '#a3161a' : '#1a2a55';
    if (!notice) g.translate(w / 2, h / 2), g.rotate((chance(n, 5) - 0.5) * 0.12), g.translate(-w / 2, -h / 2);
    lines.forEach((l, i) => {
      let size = lines.length > 1 ? (i ? 21 : 26) : 38;
      do g.font = `${notice ? 900 : 700} ${size}px ${notice ? F : HAND}`; while (g.measureText(l).width > w - 14 && --size > 8);
      g.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * (lines.length > 2 ? 21 : 29) + size * 0.34);
    });
  });
  const t = spent(new THREE.CanvasTexture(c));
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
