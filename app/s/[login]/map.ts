// A small map for whoever sits in the back: the streets between the cab and where it goes. Nothing of the game itself is needed for it, only a few of the pieces that the map is cut into (src/game/pieces.js), some twenty kilobytes each.
import { leftOf, mapOf } from '@/src/cities/signs.js';
import { SIZE, rows, square } from '@/src/game/cut.js';
import { type Street, type Word, lay } from './names';

type Point = { x: number; z: number };
type First = { index: Record<Kind, [string, string][]>; famous: (string | number)[][]; streets: object };
type Kind = 'wide' | 'side';
type View = Point & { s: number; W: number; H: number };
const EDGE = 60, MOST = 0.3, SMALL = 0.15, TINY = 0.05, BEYOND = 400; // pixels that stay free at the edges, pixels to a metre at most, and from how many on the through streets are there, and the side streets too; metres outside the picture whose streets are fetched, since each is in the square of its middle
const FONT = 'Commissioner, Arial, sans-serif';
const KINDS = [[2, 6.5, '#e9a04f'], [3, 5, '#f4cb74'], [4, 3.6, '#fffdf4'], [5, 1.6, '#d9cdaf']] as const; // up to which class of street, how wide at least, in which colour

/** What is between the two, with as many pixels to a metre as there is room for. */
const fit = (cab: Point, to: Point, W: number, H: number): View => ({ x: (cab.x + to.x) / 2, z: (cab.z + to.z) / 2, W, H, s: Math.max(0.01, Math.min(MOST, (W - 2 * EDGE) / Math.max(1, Math.abs(cab.x - to.x)), (H - 2 * EDGE) / Math.max(1, Math.abs(cab.z - to.z)))) });

export class Small {
  private first?: Promise<First>;
  private has = new Map<string, Street[]>();
  private asked = new Map<string, Promise<void>>();
  private famous: First['famous'] = [];
  private folder: string;
  private turn: number;
  private view?: View;
  private paper = document.createElement('canvas'); // the streets and the names: they are drawn again only when the view is another, and the cab goes over them
  private stale = true;
  private last?: [Point & { h: number }, Point?];
  constructor(private c: HTMLCanvasElement, city: string) {
    const town = mapOf(city);
    this.folder = `/${town === 'athens' ? '' : `${town}/`}pieces`;
    this.turn = leftOf(city) ? -1 : 1; // src/side.js
  }
  private get = async (path: string) => { const r = await fetch(`${this.folder}/${path}.json`); if (!r.ok) throw new Error(`${path} ${r.status}`); return r.json(); };
  private put(key: string, t: object) {
    const names: [string, string][] = [], all: Street[] = [];
    for (const [, row] of rows({ names }, t)) all.push({ cls: row[2] as number, name: names[row[3] as number]?.[0] || '', hw: (row[5] as number) / 10, flat: (row[9] as number[]).map((v) => v / 10) });
    this.has.set(key, all), (this.stale = true);
  }
  /** The streets of this view that are not here yet. */
  private async fetch({ x, z, s, W, H }: View) {
    this.first ??= this.get('first').then((f: First) => ((this.famous = f.famous), this.put('first', f.streets), f)); // those that are closed at times are in no other file: most of the centre
    this.first.catch(() => (this.first = undefined));
    const { index } = await this.first, w = W / 2 / s + BEYOND, h = H / 2 / s + BEYOND;
    await Promise.all((s >= SMALL ? ['wide', 'side'] as const : ['wide'] as const).flatMap((kind) => {
      const [i0, j0] = square(kind, x - w, z - h).split('_').map(Number), [i1, j1] = square(kind, x + w, z + h).split('_').map(Number);
      return index[kind].filter(([k]) => { const [i, j] = k.split('_').map(Number); return i >= i0 && i <= i1 && j >= j0 && j <= j1; }).map(([k, mark]) => {
        const key = `${kind}/${k}`, asked = this.asked.get(key) ?? this.get(`${key}.${mark}`).then((t) => this.put(key, t));
        this.asked.set(key, asked), asked.catch(() => this.asked.delete(key));
        return asked;
      });
    }));
  }
  show(cab: Point & { h: number }, to?: Point) {
    const { c } = this, W = c.clientWidth, H = c.clientHeight;
    if (!W || !H) return;
    this.last = [cab, to];
    const v = this.view, best = fit(cab, to ?? cab, W, H), out = v && [cab, to ?? cab].some((p) => Math.abs(p.x - v.x) * v.s > W / 2 - EDGE / 2 || Math.abs(p.z - v.z) * v.s > H / 2 - EDGE / 2);
    if (!v || out || v.W !== W || v.H !== H || best.s > v.s * 1.3) (this.view = best), (this.stale = true);
    void this.fetch(this.view!).then(() => this.stale && this.last && this.draw(...this.last), (e) => console.warn('[s] map:', e)); // once more a second later
    this.draw(cab, to);
  }
  private draw(cab: Point & { h: number }, to?: Point) {
    const { c, paper, turn } = this, v = this.view!, g = c.getContext('2d'), k = Math.min(3, devicePixelRatio || 1), X = (x: number) => v.W / 2 + turn * (x - v.x) * v.s, Y = (z: number) => v.H / 2 + (z - v.z) * v.s;
    if (!g) return;
    if (this.stale) (this.stale = false), this.streets(k, X, Y, cab, to);
    if (c.width !== paper.width || c.height !== paper.height) (c.width = paper.width), (c.height = paper.height);
    g.setTransform(1, 0, 0, 1, 0, 0), g.drawImage(paper, 0, 0), g.setTransform(k, 0, 0, k, 0, 0);
    if (to) g.beginPath(), g.arc(X(to.x), Y(to.z), 9, 0, 7), (g.fillStyle = '#d8301a'), g.fill(), (g.lineWidth = 3), (g.strokeStyle = '#fff'), g.stroke();
    g.save(), g.translate(X(cab.x), Y(cab.z)), g.rotate(turn < 0 ? Math.PI - cab.h : cab.h), (g.lineJoin = 'round');
    g.beginPath(), g.moveTo(17, 0), g.lineTo(-11, 11), g.lineTo(-6, 0), g.lineTo(-11, -11), g.closePath();
    (g.fillStyle = '#ffc400'), (g.strokeStyle = '#16150f'), (g.lineWidth = 2.5), g.stroke(), g.fill(), g.restore();
  }
  private streets(k: number, X: (x: number) => number, Y: (z: number) => number, cab: Point, to?: Point) {
    const { paper } = this, { s, W, H } = this.view!, g = paper.getContext('2d')!, most = s >= SMALL ? 5 : s >= TINY ? 4 : 3;
    (paper.width = Math.round(W * k)), (paper.height = Math.round(H * k));
    g.setTransform(k, 0, 0, k, 0, 0);
    g.fillStyle = '#f2ebd6', g.fillRect(0, 0, W, H);
    g.lineJoin = g.lineCap = 'round';
    const all: Street[] = [];
    for (const list of this.has.values()) for (const e of list) {
      if (e.cls >= most) continue;
      const flat = e.flat.map((n, i) => (i % 2 ? Y(n) : X(n)));
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      for (let i = 0; i < flat.length; i += 2) (x0 = Math.min(x0, flat[i])), (x1 = Math.max(x1, flat[i])), (y0 = Math.min(y0, flat[i + 1])), (y1 = Math.max(y1, flat[i + 1]));
      if (x1 > -20 && x0 < W + 20 && y1 > -20 && y0 < H + 20) all.push({ ...e, flat });
    }
    const kind = (e: Street) => KINDS.findIndex(([up]) => e.cls < up), thin = Math.min(1, 0.55 + s * 3);
    for (const edge of [true, false]) for (let i = KINDS.length - 1; i >= 0; i--) for (const e of all) if (kind(e) === i && !(edge && i === 3)) {
      g.beginPath(); // for each street: a line with thousands of corners has stopped Safari (WebKit bug 231157)
      for (let n = 0; n < e.flat.length; n += 2) g.lineTo(e.flat[n], e.flat[n + 1]);
      (g.lineWidth = Math.max(KINDS[i][1] * thin, e.hw * 1.6 * s) + (edge ? 1.6 : 0)), (g.strokeStyle = edge ? '#b9a877' : KINDS[i][2]), g.stroke();
    }
    const places = this.famous.map((f) => ({ text: String(f[0]).replace(/^(στ[ηο]ν?|στους|στις|στα) /, ''), x: X(+f[5] / 10), y: Y(+f[6] / 10) }));
    const taken = [{ x: X(cab.x), y: Y(cab.z), r: 22 }, ...(to ? [{ x: X(to.x), y: Y(to.z), r: 16 }] : [])];
    const font = (w: Pick<Word, 'place'>) => (g.font = w.place ? `700 13px ${FONT}` : `600 12px ${FONT}`);
    g.textBaseline = 'middle', g.textAlign = 'center';
    for (const w of lay(all, places, { W, H, taken, wide: (text, place) => (font({ place }), g.measureText(text).width) })) {
      font(w);
      if (w.place) g.beginPath(), g.arc(w.place[0], w.place[1], 3.2, 0, 7), (g.fillStyle = '#a02c22'), g.fill();
      g.save(), g.translate(w.x, w.y), g.rotate(w.turn), (g.lineWidth = 3.5), (g.strokeStyle = '#f7f1e1'), g.strokeText(w.text, 0, 0), (g.fillStyle = w.place ? '#a02c22' : '#3b3629'), g.fillText(w.text, 0, 0), g.restore();
    }
  }
}
