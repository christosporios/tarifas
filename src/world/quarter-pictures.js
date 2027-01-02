// Pictures for the parts of town in quarters.js, painted at start-up like all the others (textures.js): what is written on the walls of Εξάρχεια,
// bougainvillea and the stands of the souvenir shops for Πλάκα, box trees for Κολωνάκι. N is 512; what is left clear is cut out.
import { CITY } from '#here';
import { LOOK } from '#look';
import { plates } from './numbers.js';

const N = 512, TAU = Math.PI * 2;
const RING = Array.from({ length: 13 }, (_, k) => [0.5 + 0.5 * Math.sin(0.3 + (k * TAU) / 12), 0.5 - 0.5 * Math.cos(0.3 + (k * TAU) / 12)]);
/** Letters as a hand draws them: strokes from corner to corner in a square, y down. */
const HAND = {
  Α: [[0, 1, 0.5, 0, 1, 1], [0.15, 0.68, 0.9, 0.62]], Β: [[0, 1, 0, 0, 0.7, 0.05, 0.72, 0.38, 0.05, 0.48, 0.85, 0.6, 0.8, 0.95, 0, 1]], Γ: [[0, 1, 0, 0, 0.85, 0.02]], Δ: [[0, 1, 0.5, 0, 1, 1, -0.05, 1]],
  Ε: [[0.85, 0, 0, 0, 0, 1, 0.9, 1], [0, 0.5, 0.7, 0.48]], Ζ: [[0, 0, 0.9, 0, 0, 1, 1, 1]], Η: [[0, 0, 0, 1], [0.85, 0, 0.85, 1], [0, 0.5, 0.85, 0.45]], Θ: [RING.flat(), [0.15, 0.5, 0.85, 0.5]], Ι: [[0.4, 0, 0.4, 1]],
  Κ: [[0, 0, 0, 1], [0.85, 0, 0, 0.55, 0.9, 1.05]], Λ: [[0, 1, 0.5, 0, 1, 1]], Μ: [[0, 1, 0.05, 0, 0.5, 0.6, 0.95, 0, 1, 1]], Ν: [[0, 1, 0, 0, 0.85, 1, 0.85, -0.05]], Ξ: [[0, 0, 0.9, 0], [0.1, 0.5, 0.8, 0.5], [0, 1, 0.95, 1]],
  Ο: [RING.flat()], Π: [[0, 1, 0, 0, 0.9, 0, 0.9, 1]], Ρ: [[0, 1.05, 0, 0, 0.75, 0.08, 0.75, 0.42, 0, 0.52]], Σ: [[0.9, 0, 0, 0, 0.5, 0.5, 0, 1, 1, 1]], Τ: [[0, 0, 1, 0], [0.5, 0, 0.5, 1.02]], Υ: [[0, 0, 0.5, 0.5, 1, 0], [0.5, 0.5, 0.5, 1]],
  Φ: [RING.map(([x, y]) => [x, 0.2 + 0.55 * y]).flat(), [0.5, 0, 0.5, 1.05]], Χ: [[0, 0, 0.9, 1], [0.95, 0, 0, 1]], Ψ: [[0, 0, 0.1, 0.5, 0.5, 0.62, 0.9, 0.5, 1, 0], [0.5, 0, 0.5, 1]], Ω: [[0, 1, 0.3, 1, 0.05, 0.55, 0.2, 0.05, 0.5, 0, 0.8, 0.05, 0.95, 0.55, 0.7, 1, 1, 1]], ' ': [],
};
// Latin ones: those that look alike are the same, and the rest
for (const [latin, greek] of ['AΑ', 'BΒ', 'EΕ', 'ZΖ', 'HΗ', 'IΙ', 'KΚ', 'MΜ', 'NΝ', 'OΟ', 'PΡ', 'TΤ', 'XΧ', 'YΥ']) HAND[latin] = HAND[greek];
Object.assign(HAND, {
  C: [RING.slice(2, 12).flat()], D: [[0, 1, 0, 0, 0.6, 0.04, 0.95, 0.4, 0.85, 0.8, 0.5, 1, 0, 1]], F: [[0.85, 0, 0, 0, 0, 1.02], [0, 0.5, 0.65, 0.47]], G: [[...RING.slice(2, 11).flat(), 1, 0.55, 0.55, 0.55]], J: [[0.7, 0, 0.7, 0.8, 0.4, 1, 0, 0.8]],
  L: [[0, 0, 0, 1, 0.85, 0.98]], Q: [RING.flat(), [0.6, 0.7, 1, 1.08]], R: [[0, 1.05, 0, 0, 0.75, 0.08, 0.75, 0.42, 0, 0.52, 0.85, 1.05]], S: [[0.9, 0.08, 0.5, 0, 0.08, 0.2, 0.2, 0.42, 0.8, 0.58, 0.9, 0.82, 0.5, 1, 0, 0.9]],
  U: [[0, 0, 0.02, 0.75, 0.4, 1, 0.82, 0.75, 0.85, -0.03]], V: [[0, 0, 0.5, 1, 1, 0]], W: [[0, 0, 0.25, 1, 0.5, 0.35, 0.75, 1, 1, 0]],
});

/** Eight lines, white: the wall gives them their colour. The last two with a roller, the others with a can. */
function words(g, r) {
  g.strokeStyle = g.fillStyle = '#fff';
  if (CITY.left) g.save(), g.translate(N, 0), g.scale(-1, 1);
  LOOK.slogans.forEach((text, k) => {
    const can = k < 6, y0 = N - (k + 1) * 64, all = [...text], step = (N - 20) / all.reduce((s, c) => s + (c === ' ' ? 0.55 : /[ΙI]/.test(c) ? 0.6 : 1), 0), high = can ? 38 : 48;
    (g.lineWidth = can ? Math.min(6.5, step * 0.2) : Math.min(11, step * 0.3)), (g.lineCap = g.lineJoin = can ? 'round' : 'square');
    if (!can) g.lineJoin = 'miter';
    let x = 10;
    for (const c of all) {
      const wide = step * (c === ' ' ? 0.55 : /[ΙI]/.test(c) ? 0.6 : 1), dy = can ? (r() - 0.5) * 7 : 0, size = can ? high * (0.92 + 0.16 * r()) : high, lean = can ? 5 : 0;
      for (const s of HAND[c]) {
        g.beginPath();
        for (let i = 0; i < s.length; i += 2) g.lineTo(x + wide * (0.1 + 0.74 * s[i]) + (1 - s[i + 1]) * lean + (can ? (r() - 0.5) * 2 : 0), y0 + (64 - high) / 2 + dy + s[i + 1] * size);
        g.stroke();
        // paint runs where the can stood still
        if (can && r() < 0.16) g.fillRect(x + wide * (0.1 + 0.74 * s[0]), y0 + 32 + s[1] * 16, 2.4, 14 + 12 * r());
      }
      x += wide;
    }
  });
  if (CITY.left) g.restore();
}

/** Works in one quarter of the picture: columns from the left, rows from the bottom. */
const cell = (g, k, draw) => (g.save(), g.translate((k % 2) * 256, N - ((k >> 1) + 1) * 256), g.beginPath(), g.rect(0, 0, 256, 256), g.clip(), draw(), g.restore());
const oval = (g, x, y, a, b, t, col) => ((g.fillStyle = col), g.beginPath(), g.ellipse(x, y, a, b, t, 0, TAU), g.fill());

/** Paper flowers in heaps over a few leaves; long: hanging down in strings. */
function bougainvillea(g, r, long) {
  const heaps = Array.from({ length: long ? 9 : 11 }, (_, k) => (long ? [40 + (k % 3) * 84 + 30 * r(), 44 + 74 * Math.floor(k / 3) + 20 * r(), 40 - 7 * Math.floor(k / 3)] : [128 + Math.cos(k * 2.4) * Math.sqrt(k) * 25, 128 + Math.sin(k * 2.4) * Math.sqrt(k) * 25, 46]));
  const at = () => { const [x, y, s] = heaps[Math.floor(r() * heaps.length)], a = r() * TAU, d = Math.sqrt(r()) * s; return [x + Math.cos(a) * d, y + Math.sin(a) * d]; };
  for (let k = 0; k < 420; k++) { const [x, y] = at(); oval(g, x, y, 9, 5, r() * TAU, `hsl(${92 + r() * 26},${36 + r() * 16}%,${17 + r() * 17}%)`); }
  for (let k = 0; k < 620; k++) {
    const [x, y] = at(), t = r() * TAU, up = k / 620, l = 27 + 24 * up * r() + 8 * r(), hue = 316 + 18 * r();
    for (let i = 0; i < 3; i++) oval(g, x + Math.cos(t + i * 2.09) * 4.4, y + Math.sin(t + i * 2.09) * 4.4, 5.6, 4, t + i * 2.09, `hsl(${hue},${46 + 18 * r()}%,${l}%)`);
    if (k % 3 === 0) oval(g, x, y, 1.4, 1.4, 0, '#f7ecc8');
  }
}

/** Where winters are too cold for that: the same heaps of ivy and of vine leaves, which are red and brown from October on and few by Christmas. */
function vine(g, r, long) {
  const month = new Date().getMonth(), dry = month > 8 || month < 3, heaps = Array.from({ length: long ? 9 : 11 }, (_, k) => (long ? [40 + (k % 3) * 84 + 30 * r(), 44 + 74 * Math.floor(k / 3) + 20 * r(), 40 - 7 * Math.floor(k / 3)] : [128 + Math.cos(k * 2.4) * Math.sqrt(k) * 25, 128 + Math.sin(k * 2.4) * Math.sqrt(k) * 25, 40 + 12 * r()]));
  const at = () => { const [x, y, s] = heaps[Math.floor(r() * heaps.length)], a = r() * TAU, d = Math.sqrt(r()) * s; return [x + Math.cos(a) * d, y + Math.sin(a) * d]; };
  (g.strokeStyle = '#4a3a2c'), (g.lineWidth = 2);
  for (let k = 0; k < 46; k++) { const [x, y] = at(), [u, v] = at(); if (Math.hypot(u - x, v - y) < 80) g.beginPath(), g.moveTo(x, y), g.quadraticCurveTo((x + u) / 2 + 9, (y + v) / 2 + 9, u, v), g.stroke(); }
  for (let k = 0; k < 760; k++) {
    const [x, y] = at(), t = r() * TAU, up = k / 760, red = dry && r() < 0.24, s = 4.2 + 3.4 * r();
    for (let i = -1; i < 2; i++) oval(g, x + Math.cos(t + i) * s * 0.7, y + Math.sin(t + i) * s * 0.7, s, s * 0.62, t + i, red ? `hsl(${12 + 26 * r()},${44 + 18 * r()}%,${19 + 13 * up}%)` : `hsl(${88 + 30 * r()},${30 + 16 * r()}%,${12 + 17 * up * r() + 7 * up}%)`);
  }
}

/** Straw hats, postcards, bags, and the eye against all the other eyes. */
function stand(g, r) {
  (g.fillStyle = '#3a3d40'), g.fillRect(20, 14, 6, 242), g.fillRect(230, 14, 6, 242), g.fillRect(16, 14, 224, 6), g.fillRect(16, 96, 224, 5), g.fillRect(16, 170, 224, 5);
  for (let k = 0; k < 4; k++) { const x = 50 + k * 52; oval(g, x, 46, 27, 25, 0, '#c9a766'), oval(g, x, 44, 24, 21, 0, '#e3c78c'), oval(g, x, 42, 12, 12, 0, '#d2b174'), (g.strokeStyle = ['#1c3f8f', '#8f2a2a', '#20242a', '#2f6b4a'][k]), (g.lineWidth = 3.5), g.beginPath(), g.arc(x, 42, 13, 0, TAU), g.stroke(); }
  for (let j = 0; j < 2; j++) for (let k = 0; k < 9; k++) {
    // a white house, a blue sea, a red sun, again and again
    const x = 30 + k * 22.4, y = 104 + j * 33, s = Math.floor(r() * 4);
    (g.fillStyle = '#f5f3ec'), g.fillRect(x, y, 19, 29), (g.fillStyle = ['#4f9fd0', '#e9a45c', '#6fb7dd', '#2f6fae'][s]), g.fillRect(x + 1.5, y + 1.5, 16, 16), (g.fillStyle = ['#f5f3ec', '#b9482f', '#d9c79a', '#f5f3ec'][s]), g.fillRect(x + 4 + s, y + 9, 8, 9), (g.fillStyle = '#1c4f8a'), g.fillRect(x + 1.5, y + 18, 16, 9);
  }
  for (let k = 0; k < 6; k++) {
    const x = 32 + k * 34, c = ['#f1ece0', '#2f6fae', '#c9a766', '#d9604a', '#f1ece0', '#3f7f6c'][k];
    (g.strokeStyle = c), (g.lineWidth = 3), g.beginPath(), g.arc(x + 14, 186, 9, Math.PI, 0), g.stroke(), (g.fillStyle = c), g.fillRect(x, 188, 29, 42);
    if (k % 2) (g.fillStyle = '#f5f3ec'), g.fillRect(x, 200, 29, 4), g.fillRect(x, 214, 29, 4);
    else oval(g, x + 14, 208, 9, 9, 0, '#1f56a8'), oval(g, x + 14, 208, 5.5, 5.5, 0, '#f5f3ec'), oval(g, x + 14, 208, 2.6, 2.6, 0, '#10161c');
  }
}

/** A ball of box on a stem, and a small one under it. */
function box(g, r) {
  (g.fillStyle = '#4d3a2a'), g.fillRect(122, 120, 12, 136);
  for (const [y, s, n] of [[82, 78, 900], [226, 44, 380]]) {
    oval(g, 128, y, s * 0.94, s * 0.94, 0, '#16240f');
    for (let k = 0; k < n; k++) {
      const a = r() * TAU, d = Math.sqrt(r()) * s, x = Math.cos(a) * d, z = Math.sin(a) * d, light = 13 + 17 * (0.5 - (z * 0.8 + x * 0.35) / s / 2) + 9 * r();
      oval(g, 128 + x, y + z, 5.5, 3.4, r() * TAU, `hsl(${96 + r() * 20},${34 + r() * 14}%,${light}%)`);
    }
  }
}

/** In the order of PIC in quarters.js; the small things in the order of `bit` there. */
const climber = (...a) => (LOOK.climber === 'vine' ? vine : bougainvillea)(...a); // asked when it is painted: this file may run before there is a city
export const quarterPictures = (r) => [(g) => words(g, r), (g) => (cell(g, 0, () => climber(g, r, false)), cell(g, 1, () => climber(g, r, true)), cell(g, 2, () => stand(g, r)), cell(g, 3, () => box(g, r))), (g) => plates(g, LOOK.numbers)];
