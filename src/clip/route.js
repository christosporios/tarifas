// The way that a ride took, drawn with a pen on the paper map of the game: the last thing in its film before the receipt.
import { CITY } from '#here';
import { FONT, PLATE, SMALL, chart, folds } from '../ui/hud.js';
import { around, metres } from './plan.js';
import { turn } from '../side.js';

const LARGE = 2.6, W = 1080 / LARGE, H = 1920 / LARGE; // so much larger than on the game's own map is everything: nobody can take this one nearer
const EDGES = [146, 76, 225, 58], MOST = 0.6; // free of the way: top, right, bottom and left (see paint.js), and how many pixels a metre gets at most
const LATE = 0.3, EARLY = 0.5; // seconds that the map lies there before the pen begins, and after it is done
const PEN = '#c8261b', MARK = '#1d3fae', INK = '#16150f';
export const PAPER = '#f7f1e1';

export class Route {
  /** clip: { way, mark: where they wanted to go, paper }. */
  constructor(clip) {
    Object.assign(this, { clip, way: clip.way, far: metres(clip.way) });
    this.view = around([...clip.way, [clip.mark.x, clip.mark.z]], [W, H], EDGES, MOST);
    this.side = clip.way[0][1] < clip.mark.z ? 42 : -42; // its name stands where the pen does not come from
  }
  /** What the map needs of the streets, for Pieces.hold. */
  get streets() {
    const { x, z, k } = this.view;
    return [{ x, z, w: W / 2 / k, h: H / 2 / k, wide: 60, ...(k > SMALL && { side: 60 }) }];
  }
  /** The map. g: 1080 across. */
  map(g, nav, sea) {
    const { mark } = this.clip, low = H - 154;
    g.scale(LARGE, LARGE);
    // names stay clear of the address of the game, of the line at the bottom, and of where they wanted to go
    Object.assign(this, chart(g, nav, this.view, [W, H], { sea, taken: ({ X, Z }) => [...[-46, 0, 46].flatMap((x) => [[W / 2 + x, 81, 22], [98 + x, low - 4, 14]]), [X(mark.x), Z(mark.z) + this.side, 40], [X(mark.x), Z(mark.z), 26]] }));
    folds(g, W, H);
    g.font = `500 11px ${FONT}`, (g.textAlign = 'left'), (g.fillStyle = 'rgba(61,52,35,.75)');
    g.fillText('© OpenStreetMap contributors', 24, low);
  }
  /** As far as the pen has got. u: 0 to 1. g: 1080 across. */
  line(g, u) {
    const { way, far, X, Z } = this, at = far.at(-1) * u, n = Math.max(1, far.findIndex((m) => m >= at)), part = Math.min(1, (at - far[n - 1]) / (far[n] - far[n - 1] || 1)), [p, q] = [way[n - 1], way[n]];
    const x = X(p[0] + (q[0] - p[0]) * part), z = Z(p[1] + (q[1] - p[1]) * part), from = way[Math.max(0, n - 2)];
    g.scale(LARGE, LARGE);
    g.lineJoin = g.lineCap = 'round';
    this.goal(g);
    g.beginPath();
    for (let i = 0; i < n; i++) g.lineTo(X(way[i][0]), Z(way[i][1]));
    g.lineTo(x, z);
    for (const [ink, wide] of [[PAPER, 8], [PEN, 4.6]]) (g.strokeStyle = ink), (g.lineWidth = wide), g.stroke();
    g.fillStyle = '#fff', (g.strokeStyle = INK), (g.lineWidth = 4);
    g.beginPath(), g.arc(X(way[0][0]), Z(way[0][1]), 6, 0, 7), g.fill(), g.stroke();
    g.save();
    // the cab, larger than life
    g.translate(x, z);
    g.rotate(Math.atan2(q[1] - from[1], turn() * (q[0] - from[0])));
    g.fillStyle = PLATE.cab, (g.lineWidth = 2);
    g.beginPath(), g.roundRect(-14, -7.5, 28, 15, 4.5), g.fill(), g.stroke();
    g.fillStyle = INK;
    g.fillRect(3.5, -5, 3.5, 10), g.fillRect(-9.5, -4.5, 2.5, 9);
    if (CITY.cab.roof) (g.fillStyle = '#f4f3ee'), g.fillRect(-7, -5, 10.5, 10);
    g.restore();
    this.name(g);
  }
  /** Where they wanted to go: a circle in pen, as the passenger makes it in the game ... */
  goal(g) {
    const { X, Z, clip: { mark } } = this;
    g.strokeStyle = MARK, (g.lineWidth = 3);
    g.beginPath();
    for (let i = 0; i <= 44; i++) {
      const t = (i / 44) * 7.1, q = 20 + Math.sin(t * 1.7) * 1.6 + i * 0.09;
      g.lineTo(X(mark.x) + Math.cos(t) * q * 1.12, Z(mark.z) + Math.sin(t) * q);
    }
    g.stroke();
  }
  /** ... and its name, over everything else. */
  name(g) {
    const { X, Z, clip: { mark, paper: { to } } } = this, y = Z(mark.z) + this.side;
    g.font = `800 15px ${FONT}`, (g.textAlign = 'center'), (g.textBaseline = 'middle');
    const w = Math.min(W - 48, g.measureText(to).width + 18), x = Math.min(W - 24 - w / 2, Math.max(24 + w / 2, X(mark.x)));
    g.fillStyle = MARK;
    g.beginPath(), g.roundRect(x - w / 2, y - 14, w, 28, 4), g.fill();
    g.fillStyle = '#fff', g.fillText(to, x, y + 1, w - 18);
  }
  /** How far the pen is at a moment of the film. */
  static at(t, { map, paper }) {
    const u = Math.min(1, Math.max(0, (t - map - LATE) / (paper - map - LATE - EARLY)));
    return u * u * (3 - 2 * u);
  }
}
