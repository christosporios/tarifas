// A small map for whoever sits in the back: the avenues and through streets between the cab and where it goes. Nothing of the game itself is needed for it, only a few of the pieces that the map is cut into (src/game/pieces.js), some twenty kilobytes each.
import { mapOf } from '@/src/cities/signs.js';
import { SIZE, rows, square } from '@/src/game/cut.js';

type Point = { x: number; z: number };
type Street = { cls: number; name: string; flat: number[] };
const AROUND = 900, EDGE = 60, MOST = 0.24; // metres round the two that are fetched, pixels that stay free at the edges, and pixels to a metre at most
const FONT = 'Commissioner, Arial, sans-serif';
const KINDS = [[3, 11, '#eeb05a'], [4, 7, '#f6d27c'], [9, 4, '#fffdf4']] as const; // up to which class of street, how wide, in which colour

export class Small {
  private first?: Promise<{ index: { wide: [string, string][] }; famous: (string | number)[][] }>;
  private has = new Map<string, Street[]>();
  private famous: (string | number)[][] = [];
  private folder: string;
  private seen = '';
  constructor(private c: HTMLCanvasElement, city: string) {
    const town = mapOf(city);
    this.folder = `/${town === 'athens' ? '' : `${town}/`}pieces`;
  }
  private get = async (path: string) => { const r = await fetch(`${this.folder}/${path}.json`); if (!r.ok) throw new Error(`${path} ${r.status}`); return r.json(); };
  /** What has to be here to draw these two. */
  private async fetch(all: Point[]) {
    this.first ??= this.get('first');
    this.first.catch(() => (this.first = undefined));
    const { index, famous } = await this.first, [x0, x1] = [Math.min, Math.max].map((f, i) => f(...all.map((p) => p.x)) + (i ? AROUND : -AROUND)), [z0, z1] = [Math.min, Math.max].map((f, i) => f(...all.map((p) => p.z)) + (i ? AROUND : -AROUND));
    this.famous = famous;
    const want = new Set<string>();
    for (let x = x0; ; x = Math.min(x + SIZE.wide, x1)) {
      for (let z = z0; ; z = Math.min(z + SIZE.wide, z1)) { want.add(square('wide', x, z)); if (z >= z1) break; }
      if (x >= x1) break;
    }
    await Promise.all(index.wide.filter(([k]) => want.has(k) && !this.has.has(k)).map(async ([k, mark]) => {
      const names: [string, string][] = [], all: Street[] = [], t = await this.get(`wide/${k}.${mark}`);
      for (const [, row] of rows({ names }, t)) all.push({ cls: row[2] as number, name: names[row[3] as number]?.[0] || '', flat: (row[9] as number[]).map((v) => v / 10) });
      this.has.set(k, all);
    }));
  }
  async show(cab: Point & { h: number }, to?: Point) {
    const key = [cab.x, cab.z, to?.x, to?.z].map((v) => Math.round((v ?? 0) / 300)).join();
    if (key !== this.seen) (this.seen = key), void this.fetch([cab, to ?? cab]).then(() => this.draw(cab, to), () => (this.seen = ''));
    this.draw(cab, to);
  }
  private draw(cab: Point & { h: number }, to?: Point) {
    const { c } = this, g = c.getContext('2d'), k = Math.min(3, devicePixelRatio || 1), W = c.clientWidth, H = c.clientHeight;
    if (!g || !W) return;
    if (c.width !== Math.round(W * k) || c.height !== Math.round(H * k)) (c.width = Math.round(W * k)), (c.height = Math.round(H * k));
    const t = to ?? cab, mid = { x: (cab.x + t.x) / 2, z: (cab.z + t.z) / 2 }, s = Math.min(MOST, (W - 2 * EDGE) / Math.max(1, Math.abs(cab.x - t.x)), (H - 2 * EDGE) / Math.max(1, Math.abs(cab.z - t.z)));
    const X = (x: number) => W / 2 + (x - mid.x) * s, Y = (z: number) => H / 2 + (z - mid.z) * s;
    g.setTransform(k, 0, 0, k, 0, 0);
    g.fillStyle = '#f2ebd6', g.fillRect(0, 0, W, H);
    g.lineJoin = g.lineCap = 'round';
    const all = [...this.has.values()].flat(), thin = Math.min(1, 0.45 + s * 3);
    for (const edge of [true, false]) for (let i = KINDS.length - 1; i >= 0; i--) {
      const [most, wide, colour] = KINDS[i], least = i ? KINDS[i - 1][0] : 0;
      g.beginPath();
      for (const { cls, flat } of all) if (cls < most && cls >= least) for (let n = 0; n < flat.length; n += 2) n ? g.lineTo(X(flat[n]), Y(flat[n + 1])) : g.moveTo(X(flat[n]), Y(flat[n + 1]));
      g.lineWidth = wide * thin + (edge ? 1.6 : 0), g.strokeStyle = edge ? '#c9bd97' : colour, g.stroke();
    }
    const taken: [number, number, number][] = [[X(cab.x), Y(cab.z), 60]];
    if (to) taken.push([X(to.x), Y(to.z), 46]);
    const word = (text: string, x: number, y: number, colour: string, turn = 0) => {
      const half = g.measureText(text).width / 2 + 6;
      if (x < half || x > W - half || y < 14 || y > H - 14 || taken.some(([a, b, r]) => Math.abs(a - x) < r + half && Math.abs(b - y) < 24)) return;
      taken.push([x, y, half]);
      g.save(), g.translate(x, y), g.rotate(turn), (g.lineWidth = 3.5), (g.strokeStyle = '#f7f1e1'), g.strokeText(text, 0, 0), (g.fillStyle = colour), g.fillText(text, 0, 0), g.restore();
    };
    g.textAlign = 'center', g.textBaseline = 'middle';
    g.font = `700 13px ${FONT}`;
    for (const f of this.famous) word(String(f[0]).replace(/^(στ[ηο]ν?|στους|στις|στα) /, ''), X(+f[2] / 10), Y(+f[3] / 10), '#a02c22');
    g.font = `600 12px ${FONT}`;
    for (const { cls, name, flat } of all) {
      const n = Math.floor(flat.length / 4) * 2, [a, b, c, d] = [flat[n - 2] ?? flat[0], flat[n - 1] ?? flat[1], flat[n], flat[n + 1]];
      if (!name || cls > 4) continue;
      let turn = Math.atan2(d - b, c - a);
      if (Math.abs(turn) > Math.PI / 2) turn += Math.PI;
      word(name, X((a + c) / 2), Y((b + d) / 2), '#3b3629', turn);
    }
    if (to) {
      const x = X(to.x), y = Y(to.z);
      g.beginPath(), g.arc(x, y, 9, 0, 7), (g.fillStyle = '#d8301a'), g.fill(), (g.lineWidth = 3), (g.strokeStyle = '#fff'), g.stroke();
    }
    g.save(), g.translate(X(cab.x), Y(cab.z)), g.rotate(cab.h);
    g.beginPath(), g.moveTo(17, 0), g.lineTo(-11, 11), g.lineTo(-6, 0), g.lineTo(-11, -11), g.closePath();
    (g.fillStyle = '#ffc400'), (g.strokeStyle = '#16150f'), (g.lineWidth = 2.5), g.stroke(), g.fill(), g.restore();
  }
}
