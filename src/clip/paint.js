// What lies over the pictures of a film: the words, the address of the game, the map with the way, the receipt and the yellow card at the end. Everything is painted once and then only laid on top.
// Sizes are those of a picture 1080 across. What must be read stays clear of what TikTok puts there: 130 at the top, 370 at the bottom, 140 on the right.
import { SWAP } from '../game/remarks.js';
import { GAME, euro } from '../ui/bits.js';
import { PAPER, Route } from './route.js';
import { flat } from '../side.js';

const TEXT = 'Commissioner, "Helvetica Neue", Arial, sans-serif', PRINT = GAME + 'ui-monospace, "SF Mono", Menlo, "DejaVu Sans Mono", monospace';
const INK = '#1b1a17', CAB = '#f2b008', BLUE = '#123f94', SHADE = 'rgba(18,18,22,.78)';

/** The letters of the game have to be there before anything is written with them. */
export const letters = () => Promise.all([['400 126px Oi', 'Ταρίφας'], ['900 62px Commissioner', 'Ωa'], ['700 42px Commissioner', 'Ωa'], ['500 32px Commissioner', 'Ωa'], ['400 31px "Game euro"', '€']].map(([font, of]) => document.fonts.load(font, of).catch(() => {})));

/** Words in lines of about the same length, no wider than `most`. */
function wrap(g, text, most) {
  const words = text.split(/\s+/), wide = (s) => g.measureText(s).width, fill = (room) => words.reduce((out, w) => ((out.length && wide(out.at(-1) + ' ' + w) <= room ? (out[out.length - 1] += ' ' + w) : out.push(w)), out), []);
  const n = fill(most).length;
  let room = most;
  while (n > 1 && room > most * 0.4 && fill(room - 24).length === n && fill(room - 24).every((l) => wide(l) <= room - 24)) room -= 24;
  return fill(room);
}

export class Paint {
  constructor([w, h], paper) {
    Object.assign(this, { w, h, k: w / 1080, words: new Map() });
    this.plate = this.sheet(500, 110, (g) => this.sign(g, 'tarifas.cab', 250, 0, 42, [28, 34], 7));
    this.paper = this.receipt(paper);
    this.card = this.sheet(1080, 1920, (g) => this.last(g));
  }
  /** A page of its own, drawn in the sizes of a wide picture. how: for its canvas. */
  sheet(w, h, draw, how) {
    const { k } = this, c = Object.assign(document.createElement('canvas'), { width: Math.ceil(w * k), height: Math.ceil(h * k) }), g = flat(c.getContext('2d', how));
    g.scale(k, k);
    g.textBaseline = 'alphabetic';
    draw(g);
    return c;
  }
  /** The map: only once its streets are here. route: see route.js. It is drawn without the graphics card, as the game's own is on computers (WITHOUT in hud.js): a card under Linux gave back an empty sheet, and
      the pen ran over the passenger's face (27 Dec 2026). bare: nothing is on it all the same. */
  unfold(route, nav, sea) {
    this.route = route;
    this.map = this.sheet(1080, 1920, (g) => route.map(g, nav, sea), { willReadFrequently: true });
    this.bare = !this.map.getContext('2d').getImageData(0, 0, 1, 1).data[3];
  }
  put(g, sheet, x, y) {
    g.drawImage(sheet, Math.round(x * this.k), Math.round(y * this.k));
  }
  /** A blue street sign, its middle at x. */
  sign(g, text, x, y, size, [px, py], rim) {
    g.font = `700 ${size}px ${TEXT}`;
    const w = g.measureText(text).width + 2 * px, h = size * 0.74 + 2 * py - size * 0.3;
    g.fillStyle = BLUE;
    g.beginPath(), g.roundRect(x - w / 2, y, w, h, 6), g.fill();
    g.strokeStyle = '#fff', (g.lineWidth = rim * 0.3), g.strokeRect(x - w / 2 + rim, y + rim, w - 2 * rim, h - 2 * rim);
    g.fillStyle = '#fff', (g.textAlign = 'center');
    g.fillText(text, x, y + h / 2 + size * 0.27);
  }
  /** Who speaks, and what they say. */
  line({ who, text }) {
    const me = who === 'd';
    return this.sheet(1080, 460, (g) => {
      const name = me ? 'Ο οδηγός, στο μικρόφωνο' : 'Ο επιβάτης';
      g.font = `700 29px ${TEXT}`;
      const icon = me ? 34 : 0, w = g.measureText(name).width + 32 + icon, x = 540 - w / 2;
      g.fillStyle = me ? CAB : SHADE;
      g.fillRect(x, 0, w, 48);
      g.fillStyle = me ? INK : '#fff';
      g.fillText(name, x + 16 + icon, 34);
      if (me) {
        g.strokeStyle = INK, (g.lineWidth = 3);
        g.beginPath(), g.roundRect(x + 22, 9, 11, 18, 5.5), g.fill();
        g.beginPath(), g.arc(x + 27.5, 20, 10, 0, Math.PI), g.moveTo(x + 27.5, 30), g.lineTo(x + 27.5, 38), g.stroke();
      }
      g.font = `900 60px ${TEXT}`;
      g.textAlign = 'center';
      const lines = wrap(g, text, 744), wide = lines.map((l) => g.measureText(l).width + 36);
      g.fillStyle = SHADE;
      lines.forEach((l, i) => g.fillRect(540 - wide[i] / 2, 56 + i * 80, wide[i], 80));
      g.fillStyle = me ? CAB : '#fff';
      lines.forEach((l, i) => g.fillText(l, 540, 56 + i * 80 + 59));
    });
  }
  receipt(r) {
    const rows = [[r.air === 'flat' ? 'Ενιαία τιμή αεροδρομίου' : r.air ? 'Κούρσα, με αεροδρόμιο' : 'Κούρσα', euro(r.fare)], r.tip && ['Τιπ', euro(r.tip)], r.proper && ['Χωρίς πεζοδρόμια', euro(r.proper)], r.extra && ['Παζάρι', euro(r.extra)], r.story?.sum && [`Κουβέντα ×${r.story.times.toFixed(1).replace('.', ',')}`, euro(r.story.sum)], r.short && [r.lied ? '«Χάλασε το μηχάνημα»' : 'Χωρίς POS', '−' + euro(r.short)], r.fee && ['Προμήθεια POS', '−' + euro(r.fee)], r.worn && ['Χτυπημένο ταξί', '−' + euro(r.worn)], r.cut && ['Ρωτήσατε', '−' + euro(r.cut)], r.bumps && ['Τρακαρίσματα', '−' + euro(r.bumps)], r.half && ['Οι οδηγίες', '−' + euro(r.half)], r.swap && [SWAP.what, '−' + euro(r.swap)]].filter(Boolean);
    const says = r.story?.el ? [r.story.el, r.story.remark] : [r.remark], W = 640, L = 44;
    let high = 0;
    const draw = (g) => {
      const middle = (text, y) => ((g.textAlign = 'center'), g.fillText(text, W / 2, y, W - 2 * L)), row = ([a, b], y) => ((g.textAlign = 'right'), g.fillText(b, W - L, y), (g.textAlign = 'left'), g.fillText(a, L, y, W - 2 * L - g.measureText(b).width - 14));
      const rule = (y) => ((g.strokeStyle = '#8b8879'), (g.lineWidth = 3), g.setLineDash([10, 7]), g.beginPath(), g.moveTo(L, y), g.lineTo(W - L, y), g.stroke());
      if (high) (g.fillStyle = '#fbfaf5'), g.fillRect(0, 0, W, high);
      g.fillStyle = INK;
      let y = 78;
      g.font = `700 36px ${PRINT}`, middle('ΑΠΟΔΕΙΞΗ', y);
      g.font = `400 31px ${PRINT}`, middle(r.to, (y += 52));
      rule((y += 30));
      y += 4;
      for (const r of rows) row(r, (y += 48));
      g.font = `700 38px ${PRINT}`, row(['ΣΥΝΟΛΟ', euro(r.fare + r.tip + (r.proper || 0) + (r.extra || 0) + (r.story?.sum || 0) - (r.worn || 0) - r.cut - (r.bumps || 0) - r.half - (r.swap || 0) - (r.fee || 0) - (r.short || 0))], (y += 58));
      g.font = `400 31px ${PRINT}`;
      if (r.swap) for (const seen of SWAP.seen) row(seen, (y += 44));
      g.fillStyle = '#a87400', (g.font = `400 46px ${TEXT}`), middle('★'.repeat(Math.floor(r.stars)) + (r.stars % 1 ? '½' : ''), (y += 68));
      rule((y += 32));
      g.fillStyle = INK, (g.textAlign = 'left');
      y += 12;
      says.filter(Boolean).forEach((text, i) => {
        g.font = i ? `italic 500 32px ${TEXT}` : `800 38px ${TEXT}`;
        if (i) y += 12;
        for (const l of wrap(g, i ? text : `«${text}»`, W - 2 * L)) g.fillText(l, L, (y += i ? 43 : 49));
      });
      return y + 42;
    };
    high = draw(flat(document.createElement('canvas').getContext('2d'))); // how long it gets
    this.high = high;
    return this.sheet(W, high, draw);
  }
  last(g) {
    g.fillStyle = CAB;
    g.fillRect(0, 0, 1080, 1920);
    g.fillStyle = INK, (g.textAlign = 'center'), (g.font = '400 126px Oi');
    g.fillText('Ταρίφας', 540, 845);
    this.sign(g, 'tarifas.cab', 540, 945, 74, [64, 58], 12);
    g.fillStyle = INK, (g.font = `600 44px ${TEXT}`);
    g.fillText('Παίζεται στον browser.', 540, 1225), g.fillText('Μιλάτε με το μικρόφωνό σας.', 540, 1284);
  }

  /** Lays it all over the picture that is there. t: seconds; film: see plan.js. */
  over(g, t, film) {
    if (t >= film.end) return g.drawImage(this.card, 0, 0, this.w, this.h);
    if (film.map !== null && t >= film.map) {
      (g.fillStyle = PAPER), g.fillRect(0, 0, this.w, this.h); // whatever becomes of the map, the way is never drawn over the street
      g.drawImage(this.map, 0, 0, this.w, this.h);
      g.save(), g.scale(this.k, this.k);
      this.route.line(g, Route.at(t, film));
      g.restore();
    }
    this.put(g, this.plate, 290, 158);
    if (t >= film.paper) {
      const u = 1 - Math.min(1, (t - film.paper) / 0.45);
      return this.put(g, this.paper, 180, Math.max(330, 900 - this.high / 2) + 1500 * u ** 3);
    }
    const now = film.subs.find((s) => t >= s.from && t < s.to);
    if (!now) return;
    if (!this.words.has(now)) this.words.set(now, this.line(now));
    this.put(g, this.words.get(now), 0, 1100);
  }
}
