// Which names stand on the small map, and where: each once, a street's along the street itself, and none on top of another.
/** hw: half as wide, in metres. flat: its corners, x and y in turn. */
export type Street = { cls: number; name: string; hw: number; flat: number[] };
/** place: where its dot is, if it is no street. */
export type Word = { text: string; x: number; y: number; turn: number; half: number; place?: [number, number] };
type Spot = { x: number; y: number; r: number };
const HIGH = 8, NEXT = 5, OFF = 4, TRIED = 24, PLACES = 9; // half the height of a word and the room round it, pixels from one test to the next, how far a word may leave its street, how many pieces of one street are tried, and how many places are named

/** All along a word, as round spots: what is turned needs no room at its corners. */
const along = ({ x, y, turn, half }: Word): Spot[] => { const n = Math.ceil(half / HIGH); return Array.from({ length: 2 * n + 1 }, (_, i) => { const d = (i / n - 1) * half; return { x: x + Math.cos(turn) * d, y: y + Math.sin(turn) * d, r: HIGH }; }); };
/** How far a point is from a line with corners, if it is near. */
const off = (x: number, y: number, flat: number[]) => {
  let best = Infinity;
  for (let i = 0; i + 3 < flat.length; i += 2) {
    const a = flat[i], b = flat[i + 1], c = flat[i + 2], d = flat[i + 3];
    if (x < Math.min(a, c) - HIGH || x > Math.max(a, c) + HIGH || y < Math.min(b, d) - HIGH || y > Math.max(b, d) + HIGH) continue; // most of them: nobody asks for more than that
    const u = c - a, v = d - b, t = Math.max(0, Math.min(1, ((x - a) * u + (y - b) * v) / (u * u + v * v || 1)));
    best = Math.min(best, Math.hypot(a + u * t - x, b + v * t - y));
  }
  return best;
};

/** All in pixels. taken: where no word may stand. wide: how wide one is. */
export function lay(streets: Street[], places: { text: string; x: number; y: number }[], { W, H, taken, wide }: { W: number; H: number; taken: Spot[]; wide: (text: string, place?: [number, number]) => number }): Word[] {
  const spots = [...taken], words: Word[] = [], called = new Map<string, Street[]>(), large = streets.filter((e) => e.cls < 3);
  const free = (w: Word) => along(w).every((p) => p.x > HIGH && p.x < W - HIGH && p.y > HIGH && p.y < H - HIGH && spots.every((o) => Math.hypot(o.x - p.x, o.y - p.y) > o.r + p.r));
  const put = (w: Word) => { words.push(w), spots.push(...along(w)); if (w.place) spots.push({ x: w.place[0], y: w.place[1], r: 5 }); };
  for (const e of streets) if (e.name) called.set(e.name, [...(called.get(e.name) ?? []), e]);
  const long = (l: Street[]) => l.reduce((n, { flat }) => n + Math.hypot(flat[0] - flat.at(-2)!, flat[1] - flat.at(-1)!), 0);
  const order = [...called].map(([text, l]) => ({ text, l, cls: Math.min(...l.map((e) => e.cls)), long: long(l) })).sort((a, b) => a.cls - b.cls || b.long - a.long);
  const name = ({ text, l, long }: (typeof order)[number]) => {
    const half = wide(text) / 2;
    if (long < half * 2) return;
    const tried = l.flatMap(({ flat }) => Array.from({ length: flat.length / 2 - 1 }, (_, i) => flat.slice(i * 2, i * 2 + 4))).sort(([a, b, c, d], [e, f, g, h]) => Math.hypot(g - e, h - f) - Math.hypot(c - a, d - b)).slice(0, TRIED);
    for (const [a, b, c, d] of tried) {
      let turn = Math.atan2(d - b, c - a);
      if (Math.abs(turn) > Math.PI / 2) turn -= Math.sign(turn) * Math.PI;
      const w = { text, x: (a + c) / 2, y: (b + d) / 2, turn, half };
      if (!free(w)) continue;
      let on = true;
      for (let at = -half; on && at <= half; at += NEXT) on = l.some(({ flat }) => off(w.x + Math.cos(turn) * at, w.y + Math.sin(turn) * at, flat) < OFF);
      if (on) return put(w);
    }
  };
  const near = (p: { x: number; y: number }) => Math.min(...taken.map((t) => Math.hypot(t.x - p.x, t.y - p.y)), Infinity);
  for (const o of order) if (o.cls < 2) name(o);
  let left = PLACES;
  for (const { text, x, y } of places.filter((p) => p.x > 0 && p.x < W && p.y > 0 && p.y < H).sort((a, b) => near(a) - near(b))) {
    const half = wide(text, [x, y]) / 2, all = [[0, -14], [0, 14], [half + 9, 0], [-half - 9, 0]].map(([a, b]) => ({ text, x: x + a, y: y + b, turn: 0, half, place: [x, y] as [number, number] })).filter(free);
    if (!all.length) continue;
    const over = (w: Word) => along(w).filter((p) => large.some((e) => off(p.x, p.y, e.flat) < HIGH)).length; // the fewer of the large streets it covers, the better
    put(all.map((w) => ({ w, n: over(w) })).sort((a, b) => a.n - b.n)[0].w);
    if (!--left) break;
  }
  for (const o of order) if (o.cls >= 2 && o.cls < 4) name(o);
  return words;
}
