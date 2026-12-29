// The badges of the cars and motorbikes: our own, drawn here. No maker's mark is copied. Each says something else that its make, or the mark of it, brings to mind, and has another outline, so that nobody takes one for the other.
// They are seen as large as a thumbnail and mostly in chrome, so they are few and thick shapes. Every one draws in a circle of radius 1 round the middle, y down, in white unless it has colours of its own.
// Black is nothing at all: what lies under it shows through (makes.js, `stuck`).

const TAU = Math.PI * 2;
const disc = (x, u, v, r, c) => { if (c) x.fillStyle = c; x.beginPath(), x.arc(u, v, r, 0, TAU), x.fill(); };
const oval = (x, u, v, a, b, turn = 0, c) => { if (c) x.fillStyle = c; x.beginPath(), x.ellipse(u, v, a, b, turn, 0, TAU), x.fill(); };
const ring = (x, u, v, r, w) => { x.lineWidth = w, x.beginPath(), x.arc(u, v, r, 0, TAU), x.stroke(); };
/** Through all of these points, as a line of this width or, without one, filled. */
const path = (x, points, w) => { x.beginPath(), points.forEach(([u, v]) => x.lineTo(u, v)), w ? ((x.lineWidth = w), x.stroke()) : (x.closePath(), x.fill()); };
const box = (x, u, v, w, h, r, c) => { if (c) x.fillStyle = c; x.beginPath(), x.roundRect(u - w / 2, v - h / 2, w, h, r), x.fill(); };
const NONE = '#000';

/** How far out the points of the five-pointed star are, and the corners between them: the one on the bonnet (cab/fine.js) is the same. */
export const STAR = { points: 5, out: 1, in: 0.52 };

export const LOGOS = {
  /** A souvlaki. */
  SKODA(x) {
    x.rotate(-0.62), path(x, [[-1, 0], [0.98, 0]], 0.09);
    for (const [u, w, h] of [[-0.5, 0.3, 0.6], [-0.1, 0.34, 0.72], [0.31, 0.3, 0.62]]) box(x, u, 0, w, h, 0.09);
    path(x, [[0.74, -0.13], [1, 0], [0.74, 0.13]]);
  },
  /** Five points, like the five stars that a driver is after. */
  MERCEDES(x) {
    path(x, Array.from({ length: STAR.points * 2 }, (_, k) => { const a = (k * Math.PI) / STAR.points, r = k % 2 ? STAR.in : STAR.out; return [Math.sin(a) * r, 0.06 - Math.cos(a) * r]; }));
  },
  /** A koulouri with sesame. */
  TOYOTA(x) {
    ring(x, 0, 0, 0.66, 0.5);
    for (let k = 0; k < 11; k++) { const a = (k * TAU) / 11, r = k % 2 ? 0.56 : 0.77; oval(x, Math.cos(a) * r, Math.sin(a) * r, 0.1, 0.055, a * 2.3, NONE); }
  },
  /** A moustache under a pair of glasses. */
  VOLKSWAGEN(x) {
    ring(x, -0.45, -0.32, 0.33, 0.13), ring(x, 0.45, -0.32, 0.33, 0.13), path(x, [[-0.14, -0.38], [0.14, -0.38]], 0.12);
    for (const s of [-1, 1]) x.beginPath(), x.moveTo(0, 0.24), x.quadraticCurveTo(s * 0.4, 0.06, s * 0.6, 0.4), x.quadraticCurveTo(s * 0.76, 0.5, s * 0.95, 0.28), x.quadraticCurveTo(s * 0.92, 0.82, s * 0.5, 0.78), x.quadraticCurveTo(s * 0.14, 0.76, 0, 0.5), x.fill();
  },
  /** A cat of the street. */
  PEUGEOT(x) {
    oval(x, 0, 0.16, 0.78, 0.68), path(x, [[-0.77, 0.1], [-0.76, -0.86], [-0.12, -0.42]]), path(x, [[0.77, 0.1], [0.76, -0.86], [0.12, -0.42]]);
    oval(x, -0.31, 0.05, 0.13, 0.17, 0, NONE), oval(x, 0.31, 0.05, 0.13, 0.17, 0, NONE), path(x, [[-0.11, 0.34], [0.11, 0.34], [0, 0.47]]);
    x.strokeStyle = NONE;
    for (const s of [-1, 1]) path(x, [[s * 0.3, 0.45], [s * 0.72, 0.38]], 0.05), path(x, [[s * 0.3, 0.55], [s * 0.68, 0.6]], 0.05);
  },
  /** A light bulb. */
  OPEL(x) {
    disc(x, 0, -0.3, 0.62), path(x, [[-0.46, 0], [0.46, 0], [0.27, 0.42], [-0.27, 0.42]]);
    box(x, 0, 0.57, 0.5, 0.13, 0.05), box(x, 0, 0.75, 0.42, 0.13, 0.05), box(x, 0, 0.92, 0.22, 0.1, 0.04);
    x.strokeStyle = NONE, path(x, [[-0.2, 0.36], [-0.27, -0.28], [-0.09, -0.12], [0, -0.32], [0.09, -0.12], [0.27, -0.28], [0.2, 0.36]], 0.075);
  },
  /** A tomato. */
  FIAT(x) {
    oval(x, 0, 0.14, 0.92, 0.8, 0, '#d8281c');
    x.fillStyle = '#48b03a';
    for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + (k - 2) * 1.02 + Math.PI; path(x, [[0.13, -0.6], [Math.cos(a) * 0.62, -0.5 + Math.sin(a) * 0.4], [-0.13, -0.6]]); }
    path(x, [[-0.08, -0.52], [0.02, -0.98], [0.17, -0.94], [0.09, -0.5]]), oval(x, 0.45, 0.1, 0.09, 0.2, -0.5, '#fff');
  },
  /** Half a lemon. */
  CITROEN(x) {
    x.translate(0, -0.42);
    x.fillStyle = '#f2c811', x.beginPath(), x.arc(0, 0, 0.98, 0, Math.PI), x.fill();
    x.fillStyle = '#fff', x.beginPath(), x.arc(0, 0.04, 0.83, 0, Math.PI), x.fill();
    for (let k = 0; k < 4; k++) { const a = (k * Math.PI) / 4 + 0.07, b = a + Math.PI / 4 - 0.14, m = (a + b) / 2, o = [Math.cos(m) * 0.12, 0.05 + Math.sin(m) * 0.12]; x.fillStyle = '#f2c811', x.beginPath(), x.moveTo(...o), x.arc(0, 0.05, 0.71, a, b), x.fill(); }
  },
  /** The chair of a kafeneio. */
  HYUNDAI(x) {
    for (const s of [-1, 1]) path(x, [[s * 0.44, -0.95], [s * 0.48, 0.1], [s * 0.6, 0.97]], 0.16);
    for (const v of [-0.78, -0.44]) box(x, 0, v, 0.86, 0.17, 0.05);
    box(x, 0, 0.12, 1.24, 0.24, 0.08), path(x, [[-0.5, 0.62], [0.5, 0.62]], 0.1);
  },
  /** A snail. */
  SUZUKI(x) {
    x.lineCap = 'round', disc(x, -0.18, -0.14, 0.62);
    x.beginPath(), x.moveTo(-0.98, 0.72), x.lineTo(0.5, 0.72), x.quadraticCurveTo(0.96, 0.7, 0.92, -0.06), x.lineTo(0.62, -0.06), x.quadraticCurveTo(0.6, 0.4, 0.2, 0.42), x.lineTo(-0.6, 0.44), x.fill();
    path(x, [[0.7, -0.04], [0.56, -0.5]], 0.08), path(x, [[0.86, -0.04], [0.92, -0.52]], 0.08);
    x.strokeStyle = NONE, x.lineWidth = 0.1, x.beginPath();
    for (let k = 0; k <= 60; k++) { const a = (k / 60) * TAU * 1.75, r = 0.05 + (k / 60) * 0.42; x.lineTo(-0.18 + Math.cos(a) * r, -0.14 + Math.sin(a) * r); }
    x.stroke();
  },
  /** A kite, as on the first Monday of Lent. */
  RENAULT(x) {
    x.rotate(0.5), path(x, [[0, -1], [0.56, -0.38], [0, 0.42], [-0.56, -0.38]]);
    x.lineWidth = 0.08, x.beginPath(), x.moveTo(0, 0.4), x.bezierCurveTo(0.34, 0.56, -0.3, 0.72, 0.06, 0.98), x.stroke();
    path(x, [[-0.1, 0.52], [0.3, 0.72], [0.3, 0.48], [-0.02, 0.7]]), path(x, [[-0.34, 0.72], [0.06, 0.94], [0.04, 0.7], [-0.3, 0.94]]);
    x.strokeStyle = NONE, path(x, [[0, -0.9], [0, 0.3]], 0.06), path(x, [[-0.47, -0.38], [0.47, -0.38]], 0.06);
  },
  /** The sun going down into the sea. */
  NISSAN(x) {
    x.beginPath(), x.arc(0, 0.2, 0.5, Math.PI, 0), x.fill();
    for (let k = 0; k < 7; k++) { const a = Math.PI + ((k + 0.5) * Math.PI) / 7; path(x, [[Math.cos(a) * 0.62, 0.2 + Math.sin(a) * 0.62], [Math.cos(a) * 0.97, 0.2 + Math.sin(a) * 0.97]], 0.12); }
    for (const v of [0.42, 0.72]) { x.lineWidth = 0.12, x.beginPath(); for (let u = -0.86 + (v - 0.42) / 2; u <= 0.87 - (v - 0.42) / 2; u += 0.04) x.lineTo(u, v + Math.sin(u * 11) * 0.06); x.stroke(); }
  },
  /** A fish. */
  FORD(x) {
    x.fillStyle = '#2f6fd8', oval(x, -0.2, 0, 0.78, 0.44), path(x, [[0.36, 0], [0.98, -0.5], [0.84, 0], [0.98, 0.5]]), path(x, [[-0.36, -0.38], [0.1, -0.68], [0.22, -0.32]]);
    disc(x, -0.62, -0.1, 0.12, '#fff'), (x.strokeStyle = '#fff'), (x.lineWidth = 0.07);
    for (const u of [-0.42, -0.1, 0.2]) x.beginPath(), x.arc(u - 0.14, 0, 0.27, -0.85, 0.85), x.stroke();
  },
  /** The blue eye that keeps the evil one away. */
  BMW(x) {
    x.beginPath(), x.moveTo(0, -1), x.bezierCurveTo(0.42, -0.6, 0.86, -0.3, 0.86, 0.16), x.bezierCurveTo(0.86, 1.24, -0.86, 1.24, -0.86, 0.16), x.bezierCurveTo(-0.86, -0.3, -0.42, -0.6, 0, -1), (x.fillStyle = '#1d49c8'), x.fill();
    disc(x, 0, 0.16, 0.56, '#fff'), disc(x, 0, 0.16, 0.36, '#58b4ee'), disc(x, 0, 0.16, 0.18, NONE), disc(x, 0, -0.68, 0.08, NONE);
  },
  /** A bicycle. */
  AUDI(x) {
    ring(x, -0.58, 0.28, 0.36, 0.1), ring(x, 0.58, 0.28, 0.36, 0.1), (x.lineJoin = 'round');
    path(x, [[-0.58, 0.28], [-0.26, -0.3], [0.36, -0.3], [-0.04, 0.28], [-0.58, 0.28]], 0.1), path(x, [[-0.04, 0.28], [-0.32, -0.5]], 0.1), path(x, [[0.58, 0.28], [0.3, -0.6], [0.58, -0.66]], 0.1), box(x, -0.34, -0.54, 0.4, 0.13, 0.06);
  },
  /** An armchair. */
  SEAT(x) {
    box(x, 0, -0.3, 1.24, 1.1, 0.3), box(x, -0.74, 0.22, 0.42, 0.92, 0.19, NONE), box(x, 0.74, 0.22, 0.42, 0.92, 0.19, NONE), (x.fillStyle = '#fff');
    box(x, -0.76, 0.24, 0.34, 0.86, 0.16), box(x, 0.76, 0.24, 0.34, 0.86, 0.16), box(x, 0, 0.12, 1.12, 0.09, 0, NONE), box(x, 0, 0.42, 1.06, 0.48, 0.1, '#fff'), box(x, -0.66, 0.8, 0.14, 0.24, 0.04), box(x, 0.66, 0.8, 0.14, 0.24, 0.04);
  },
  /** A plug with its lead. */
  TESLA(x) {
    box(x, -0.24, -0.76, 0.16, 0.46, 0.06), box(x, 0.24, -0.76, 0.16, 0.46, 0.06), box(x, 0, -0.44, 1.1, 0.2, 0.06);
    x.beginPath(), x.moveTo(-0.46, -0.3), x.lineTo(0.46, -0.3), x.lineTo(0.46, -0.02), x.quadraticCurveTo(0.44, 0.34, 0, 0.36), x.quadraticCurveTo(-0.44, 0.34, -0.46, -0.02), x.fill();
    x.lineWidth = 0.14, x.beginPath(), x.moveTo(0, 0.3), x.bezierCurveTo(0, 0.86, 0.62, 0.42, 0.62, 0.94), x.stroke();
  },
  // ---- of the motorbikes
  /** A paper aeroplane. */
  HONDA(x) { path(x, [[-0.98, -0.04], [0.98, -0.72], [-0.36, 0.2]]), path(x, [[-0.24, 0.28], [0.98, -0.66], [0.38, 0.72]]), path(x, [[-0.36, 0.3], [-0.3, 0.86], [-0.02, 0.5]]); },
  /** A slice of pizza. */
  PIAGGIO(x) {
    x.beginPath(), x.moveTo(-0.86, -0.56), x.quadraticCurveTo(0, -1.12, 0.86, -0.56), x.lineTo(0.76, -0.34), x.quadraticCurveTo(0, -0.82, -0.76, -0.34), x.fill();
    x.beginPath(), x.moveTo(-0.7, -0.24), x.quadraticCurveTo(0, -0.68, 0.7, -0.24), x.lineTo(0, 0.98), x.fill();
    disc(x, -0.24, -0.12, 0.15, NONE), disc(x, 0.27, -0.06, 0.15, NONE), disc(x, 0, 0.36, 0.14, NONE);
  },
  /** The card of a telephone. */
  SYM(x) {
    path(x, [[-0.66, -0.94], [0.26, -0.94], [0.66, -0.54], [0.66, 0.94], [-0.66, 0.94]]), box(x, 0, 0.26, 0.86, 0.82, 0.12, NONE), box(x, 0, 0.26, 0.7, 0.66, 0.08, '#fff');
    x.strokeStyle = NONE, path(x, [[-0.4, 0.14], [0.4, 0.14]], 0.07), path(x, [[-0.4, 0.38], [0.4, 0.38]], 0.07), path(x, [[0, -0.1], [0, 0.62]], 0.07);
  },
  /** A fork and a knife. */
  YAMAHA(x) {
    for (const s of [-1, 1]) {
      x.save(), x.rotate(s * 0.62);
      box(x, 0, 0.42, 0.17, 1.12, 0.08);
      if (s < 0) { box(x, 0, -0.34, 0.5, 0.36, 0.14); for (const u of [-0.19, 0, 0.19]) box(x, u, -0.68, 0.11, 0.6, 0.05); } else x.beginPath(), x.moveTo(-0.1, 0.02), x.lineTo(-0.1, -0.98), x.quadraticCurveTo(0.26, -0.8, 0.2, 0.02), x.fill();
      x.restore();
    }
  },
};
