// The way to a place, worked out from the map and put the way a passenger would put it:
// at which light, into which street, on which side, and what comes right after. Nothing in here is guessed.
import { liftAt, onLevel, ROOM } from './decks.js';
import { ROUND } from './agenda.js';

const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const cap = (s) => s[0].toUpperCase() + s.slice(1);

// ---------------------------------------------------------------- street names
export const bare = (n) => n.replace(/^(Λεωφόρος|Οδός) /, '');
// Greek street names without a Latin form in the map data
const PAIRS = { ου: 'ou', αι: 'ai', ει: 'ei', οι: 'oi', μπ: 'b', ντ: 'nt', γγ: 'ng', γκ: 'gk', τσ: 'ts', τζ: 'tz', αυ: 'av', ευ: 'ev' };
const ONE = Object.fromEntries([...'αβγδεζηθικλμνξοπρσςτυφχψω'].map((c, i) => [c, 'a v g d e z i th i k l m n x o p r s s t y f ch ps o'.split(' ')[i]]));
const latin = (t) => (/[α-ω]/i.test(t) ? t.normalize('NFD').replace(/\u0301/g, '').normalize('NFC').split(' ').map((w) => cap(w.toLowerCase().replace(/ου|αι|ει|οι|μπ|ντ|γγ|γκ|τσ|τζ|αυ|ευ/g, (m) => PAIRS[m]).replace(/[α-ω]/g, (c) => ONE[c] ?? c) || ' ')).join(' ') : t);
// where the map has a translation, a misspelling, or the parts of a name the wrong way round
const ALIAS = {
  'September 3': '3rd of September', '25is Martiou': '25th of March', 'King Heraklion': 'Vasileos Irakleiou', 'Gennadios John': 'Gennadiou Ioanni', "Vasileos Georgiou A'": 'Vasileos Georgiou I', "Vasileos Georgiou B'": 'Vasileos Georgiou II',
  Lasonos: 'Iasonos', 'Skouzé': 'Skouze', 'Iktίnoy': 'Iktinou',
};
export const bareEn = (n) => ((t) => ALIAS[t] ?? t)(latin(n).replace(/\u200b/g, '').replace(/ϊ/g, 'i').trim().replace(/^(Leoforos|Odos) /, '').replace(/ (Avenue|Street|str\.|st)$/i, ''));
/** As people say it: Αγίου for Αγ., and without initials. */
const full = (n) => n.replace(/(^| )Αγ\. /, '$1Αγίου ').replace(/(^| )Ag\. /, '$1Agiou ').replace(/(^| )\p{Lu}\p{L}{0,2}\.(?= |$)/gu, '').trim();
/** A street of the map in the passenger's mouth, as [Greek, English]. */
export const called = (st) => [full(bare(st[0])), full(bareEn(st[1] || st[0]))];
// στη Βουλής, but στην Πανεπιστημίου. Most names are in the genitive already; a few are roads themselves: στην Ιερά Οδό, στον Περιφερειακό
const MAN = /^(Περιφερειακό|Πεζόδρομο|Παράδρομο)ς(?= |$)/, to = (n) => n.replace(MAN, '$1').replace(/(^| )(Οδό|Πάροδο)ς(?= |$)/, '$1$2');
export const an = (n) => (MAN.test(n) ? 'τον ' : /^([αεηιουωάέήίόύώκπτξψ]|γκ|μπ|ντ|τσ|τζ|(?!2ας|1[02-9])\d)/i.test(n) ? 'την ' : 'τη ') + to(n);
const the = (n) => (MAN.test(n) ? 'ο ' : 'η ') + n;

// ---------------------------------------------------------------- numbers, spelled out because they are spoken
const NTH = [null, ['πρώτο', 'first'], ['δεύτερο', 'second'], ['τρίτο', 'third'], ['τέταρτο', 'fourth']];
const M = { 50: 'πενήντα', 100: 'εκατό', 150: 'εκατόν πενήντα', 200: 'διακόσια', 250: 'διακόσια πενήντα', 300: 'τριακόσια', 400: 'τετρακόσια', 500: 'πεντακόσια', 600: 'εξακόσια', 700: 'εφτακόσια', 800: 'οχτακόσια', 900: 'εννιακόσια' };
const KM = ['', 'ένα χιλιόμετρο', 'δύο χιλιόμετρα', 'τρία χιλιόμετρα', 'τέσσερα χιλιόμετρα', 'πέντε χιλιόμετρα', 'έξι χιλιόμετρα', 'εφτά χιλιόμετρα', 'οχτώ χιλιόμετρα', 'εννιά χιλιόμετρα', 'δέκα χιλιόμετρα'];
export function metres(d) {
  if (d < 950) {
    const n = +Object.keys(M).sort((a, b) => Math.abs(a - d) - Math.abs(b - d))[0];
    return [M[n] + ' μέτρα', n + ' metres'];
  }
  if (d > 1300 && d < 1750) return ['ενάμισι χιλιόμετρο', 'a kilometre and a half'];
  const k = Math.min(10, Math.round(d / 1000));
  return [KM[k], k === 1 ? 'one kilometre' : k + ' kilometres'];
}
const about = ([el, en]) => [`γύρω στα ${{ 'ένα χιλιόμετρο': 'χίλια μέτρα', 'ενάμισι χιλιόμετρο': 'χίλια πεντακόσια μέτρα' }[el] ?? el}`, `about ${en}`];

// ---------------------------------------------------------------- phrases
const SIDES = [['δεξιά', 'right'], ['αριστερά', 'left']];
/** What to do, by kind of turn: to the right, to the left. */
export const ACTS = {
  turn: SIDES.map(([el, en]) => [el, 'turn ' + en]), slant: SIDES.map(([el, en]) => ['λοξά ' + el, 'slightly ' + en]), sharp: SIDES.map(([el, en]) => ['κλειστή στροφή ' + el, 'sharp ' + en]), keep: SIDES.map(([el, en]) => ['κρατήστε ' + el, 'keep ' + en]),
  over: Array(2).fill(['απέναντι', 'straight across']), under: Array(2).fill(['πάρτε την υπόγεια διάβαση', 'take the underpass']), bridge: Array(2).fill(['ανεβείτε στη γέφυρα', 'go up the bridge']), back: Array(2).fill(['κάντε αναστροφή', 'make a U-turn']),
};
const SOON = 220; // metres in which a ramp gets to where it goes
const HERE = ['Εδώ', 'Here'], LIGHT = ['Εδώ στο φανάρι', 'Here at the lights'];
const nth = { light: (n) => [`Στο ${NTH[n][0]} φανάρι`, `At the ${NTH[n][1]} set of lights`], lane: (n) => [`Στο ${NTH[n][0]} στενό`, `At the ${NTH[n][1]} side street`], street: (n) => [`Στον ${NTH[n][0]} δρόμο`, `At the ${NTH[n][1]} street`] };
const RIGHT = ['Θα το δείτε στα δεξιά σας.', 'You will see it on your right.'], LEFT = ['Θα το δείτε στα αριστερά σας.', 'You will see it on your left.'];
const ON = ['Μετά όλο ευθεία.', 'Then straight on.'], END = ['Μετά όλο ευθεία, και φτάσαμε.', 'Then straight on, and we are there.'];
export const PASSED = ['Δεν πειράζει, την περάσαμε.', 'Never mind, we missed it.'], WRONG = ['Όχι, από αλλού πάμε.', 'No, it is another way.'], FINE = ['Ναι, καλά πάμε.', 'Yes, this is right.'];
/** The pieces that directions are put together from. The server has each of them recorded, once (lib/prompts.ts), and Sound.clips finds them in a sentence. Not the streets: there are too many, so their names are only read.
    With a comma the voice stays up, as it should where the sentence goes on. */
export const PIECES = (() => {
  const near = Object.keys(M).map(Number), far = [1000, 1500, ...KM.slice(2).map((_, i) => (i + 2) * 1000)], count = [1, 2, 3, 4], acts = Object.values(ACTS).flat();
  const on = (l) => l.map(([el, en]) => [el + ',', en + ',']), full = (l) => l.map(([el, en]) => [cap(el) + '.', cap(en) + '.']);
  const all = [
    ...on([HERE, LIGHT, ...count.map(nth.light), ...count.slice(0, 3).flatMap((n) => [nth.lane(n), nth.street(n)]), ...near.map(metres).map(([el, en]) => ['Σε ' + el, 'In ' + en])]),
    ...on([['Μετά', 'Then'], ['Μετά στο φανάρι', 'Then at the lights'], ['Και αμέσως μετά', 'And right after that'], ['Και αμέσως', 'Then at once'], ['Όλο ευθεία', 'Straight on'], ['Έχουμε ακόμα', 'We still have']]),
    ...full([...acts, ...[...near, ...far].map(metres), ...[...near.filter((n) => n > 500), ...far].map(metres).map(about), ['από εδώ', 'from here']]), RIGHT, LEFT, ON, END, PASSED, WRONG, FINE,
  ];
  return [...new Map(all.map((l) => [l[0], l])).values()];
})();

// ---------------------------------------------------------------- the way
export class Way {
  /** city: knows where the rails of the avenues are, if there is one. */
  constructor(nav, known, city) {
    this.nav = nav;
    this.known = known;
    this.city = city;
    this.bans = null;
  }
  /** Signs that forbid a turn, for who knows them all: BANS of bans.js. A passenger does not. */
  heed(list) {
    this.bans = new Map();
    for (const b of list) (this.bans.get(b.at(-1)) ?? this.bans.set(b.at(-1), []).get(b.at(-1))).push(b);
  }
  /** Every street that meets at a node, also those that may not be entered. */
  arms(n) {
    const N = this.nav.nodes[n];
    return (N.arms ??= N.all.flatMap((e) => [...(e.a === n ? [{ e, dir: 1, open: true }] : []), ...(e.b === n ? [{ e, dir: -1, open: !e.one }] : [])]));
  }
  /** The street the cab is really on: near, and running the way the cab points, so that a side street never wins, and neither does the other side of an avenue with a rail. */
  here({ x, z, h, deck }) {
    const { nav } = this, c = Math.cos(h), s = Math.sin(h), levels = nav.decks?.near(x, z);
    let hit = null, best = 34;
    for (const { e, k } of nav.hash.query(x - 28, z - 28, x + 28, z + 28)) {
      if (!e.main || e.cls > 5 || (levels && !onLevel(e, x, z, deck))) continue;
      const a = e.pts[k - 1], b = e.pts[k], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1;
      const t = Math.min(Math.max(((x - a[0]) * dx + (z - a[1]) * dz) / (l * l), 0), 1), px = a[0] + dx * t, pz = a[1] + dz * t, d = Math.hypot(px - x, pz - z);
      const along = (dx * c + dz * s) / l, off = e.one ? 1 - along : 1 - Math.abs(along), score = Math.max(0, d - e.hw) * 1.5 + d * 0.2 + off * 9;
      if (score < best && !this.city?.barred(x, z, px, pz)) (best = score), (hit = { e, s: e.cum[k - 1] + (e.cum[k] - e.cum[k - 1]) * t, x: px, z: pz });
    }
    return hit || nav.nearest(x, z, 160, (e) => e.main && e.cls < 6);
  }

  /** Which way a street sets off and arrives. */
  heading(e, dir) {
    const { nav } = this, known = (e.headings ??= {});
    if (known[dir]) return known[dir];
    const a = nav.at(e, 0, dir), b = nav.at(e, Math.min(12, e.len), dir), c = nav.at(e, Math.max(0, e.len - 12), dir), d = nav.at(e, e.len, dir);
    return (known[dir] = [Math.atan2(b[1] - a[1], b[0] - a[0]), Math.atan2(d[1] - c[1], d[0] - c[0])]);
  }
  /** The way a cab would go: legal (unless a policeman sends it back from a closed street), along the avenues where possible, and without needless turns. As [{ e, dir }]. */
  route(from, h, dest, bans = this.bans) {
    const { nav } = this, { shut } = nav, sent = shut.cut(from.e), E = nav.edges, goal = dest.e, id = (e, dir) => e.i * 2 + (dir < 0 ? 1 : 0), W = [1, 1, 1, 1.06, 1.25, 1.5];
    const best = new Float64Array(E.length * 2).fill(Infinity), came = new Int32Array(E.length * 2).fill(-1), heap = [];
    const push = (e, dir, g, prev) => {
      const s = id(e, dir);
      if (g >= best[s]) return;
      best[s] = g;
      came[s] = prev;
      const N = nav.nodes[dir > 0 ? e.b : e.a], row = [g + Math.hypot(N.x - dest.x, N.z - dest.z), s, g];
      let i = heap.push(row) - 1;
      for (let p; i > 0 && heap[(p = (i - 1) >> 1)][0] > row[0]; i = p) heap[i] = heap[p];
      heap[i] = row;
    };
    const pop = () => {
      const top = heap[0], last = heap.pop(), n = heap.length;
      if (n) {
        let i = 0;
        for (let c; (c = i * 2 + 1) < n; i = c) {
          if (c + 1 < n && heap[c + 1][0] < heap[c][0]) c++;
          if (heap[c][0] >= last[0]) break;
          heap[i] = heap[c];
        }
        heap[i] = last;
      }
      return top;
    };
    /** Whether a sign says no to going on into `to` after everything up to state st. */
    const banned = (st, to) => bans?.get(to)?.some((b) => { for (let k = b.length - 2, s = st; k >= 0; k--, s = came[s]) if (s !== b[k]) return false; return true; });
    let bound = Infinity, found = null; // found: [state before the last street, direction in it]
    const finish = (g, prev, dir) => g < bound && ((bound = g), (found = [prev, dir]));
    const { e, s } = from, [, , dx, dz] = nav.at(e, s, 1), ahead = e.one || Math.cos(h) * dx + Math.sin(h) * dz >= 0 ? 1 : -1;
    for (const [dir, extra] of sent ? [[-1, 0]] : e.one ? [[1, 0]] : [[ahead, 0], [-ahead, e.cls < 3 ? 500 : 220]]) {
      const past = dir > 0 ? s : e.len - s, to = dir > 0 ? dest.s : e.len - dest.s;
      if (e === goal && to >= past) finish(to - past + extra, -1, dir);
      push(e, dir, (e.len - past) * W[e.cls] + extra, -1);
    }
    while (heap.length) {
      const [f, st, g] = pop();
      if (f >= bound) break;
      if (g > best[st]) continue;
      const q = E[st >> 1], course = this.heading(q, st & 1 ? -1 : 1)[1];
      for (const o of this.arms(st & 1 ? q.a : q.b)) {
        if ((!o.open && !(sent && shut.cut(o.e))) || o.e === q || ((o.e.cls > 5 || !o.e.main) && o.e !== goal) || banned(st, id(o.e, o.dir))) continue;
        const a = Math.abs(wrap(this.heading(o.e, o.dir)[0] - course)), turn = g + (a < 0.35 ? 0 : a * 38 + (a > 2.2 ? 60 : 0));
        if (o.e === goal) finish(turn + (o.dir > 0 ? dest.s : o.e.len - dest.s), st, o.dir);
        push(o.e, o.dir, turn + o.e.len * (shut.has(o.e) ? ROUND : (W[o.e.cls] ?? 1.6) * (o.e.quiet || 1)), st);
      }
    }
    if (!found) return bans && this.route(from, h, dest, null); // a mistake in the map must not leave anybody without a way
    const legs = [{ e: goal, dir: found[1] }];
    for (let st = found[0]; st >= 0; st = came[st]) legs.push({ e: E[st >> 1], dir: st & 1 ? -1 : 1 });
    return legs.reverse();
  }

  /** How far the cab points along a street in direction dir, where it is in it: from 1 to -1, against it. from.s counts from the end where the street is drawn from, in either direction. */
  along({ e, s }, dir, h) {
    const [, , dx, dz] = this.nav.at(e, s, 1);
    return (dx * Math.cos(h) + dz * Math.sin(h)) * dir;
  }
  /** What is left of a way that was given before, for a cab that is on it still, or null. from: where it is, see `here`. */
  keeps(old, from, car, dest) {
    const { nav } = this, k = old?.dest === dest ? old.legs.findIndex((l) => l.e === from.e) : -1;
    if (k < 0 || old.legs.some((l, i) => i > k && nav.edges[l.e.i] !== l.e)) return null; // a page lets go of streets that are far away (pieces.js), and their junctions with them
    const { dir } = old.legs[k], left = (dir > 0 ? dest.s - from.s : from.s - dest.s);
    return this.along(from, dir, car.h) > -0.2 && (k < old.legs.length - 1 || left > -6) ? old.legs.slice(k) : null;
  }

  /** The whole way from a cab to a place: { dist, turns, side, back, on, ahead }. old: the last answer, still good while the cab keeps to it. */
  plan(car, dest, old) {
    const { nav } = this, { turn } = nav.shut, from = this.here(car);
    if (!from) return null;
    let legs = this.keeps(old, from, car, dest);
    if (legs && old.turn !== turn && legs.some((l) => nav.shut.has(l.e))) legs = null; // one of them has just closed
    const kept = !!legs; // still on the way that was given
    legs ??= this.route(from, car.h, dest);
    if (!legs) return null;
    const L = legs[0], start = [L.dir > 0 ? -from.s : from.s - from.e.len];
    for (let k = 1; k < legs.length; k++) start[k] = start[k - 1] + legs[k - 1].e.len;
    const end = legs.length - 1, dist = Math.max(0, start[end] + (legs[end].dir > 0 ? dest.s : legs[end].e.len - dest.s));
    const spot = (d) => {
      let k = 0;
      while (k < end && start[k + 1] <= d) k++;
      return nav.at(legs[k].e, d - start[k], legs[k].dir);
    };
    const course = (a, b) => {
      const p = spot(a), q = spot(Math.max(b, a + 1));
      return Math.hypot(q[0] - p[0], q[1] - p[1]) < 0.5 ? Math.atan2(q[3], q[2]) : Math.atan2(q[1] - p[1], q[0] - p[0]);
    };
    const nameAt = (k, step, far) => {
      // the name that counts there: the first few metres of a crossing often have none
      for (let d = 0; legs[k] && d < far; d += legs[k].e.len, k += step) if (nav.names[legs[k].e.name]?.[0] && (legs[k].e.len > 14 || k === end || !k)) return nav.names[legs[k].e.name];
      return null;
    };

    // a wide crossing is several nodes in a row: take them together, or one turn sounds like three
    const joints = [];
    for (let k = 1; k <= end; k++) joints.push({ k, at: start[k], n: legs[k].dir > 0 ? legs[k].e.a : legs[k].e.b });
    const groups = [];
    for (const j of joints) {
      const g = groups.at(-1), p = g?.at(-1), light = p && nav.nodes[p.n].cl;
      if (p && j.at - p.at < (light && light === nav.nodes[j.n].cl ? 42 : 24) && j.at - g[0].at < 75) g.push(j);
      else groups.push([j]);
    }
    const local = (j) => wrap(course(j.at + 0.5, j.at + Math.min(9, legs[j.k].e.len)) - course(j.at - Math.min(9, legs[j.k - 1].e.len), j.at - 0.5));
    for (let i = 0; i < groups.length; i++) {
      // right and at once left again: two turns after all
      const g = groups[i];
      if (g.length < 2 || Math.abs(wrap(course(g.at(-1).at + 1, g.at(-1).at + 14) - course(g[0].at - 14, g[0].at - 1))) > 0.6) continue;
      const a = g.map(local), cut = a.findIndex((v, k) => Math.abs(v) > 0.55 && a.some((u, m) => m > k && u * v < 0 && Math.abs(u) > 0.55));
      if (cut >= 0 && cut < g.length - 1 && g[cut + 1].at - g[cut].at > 7) groups.splice(i, 1, g.slice(0, cut + 1), g.slice(cut + 1));
    }

    const turns = [], ahead = [], lights = new Set(), count = { 1: 0, [-1]: 0 }, unsure = { 1: false, [-1]: false };
    let last = 0;
    for (const [i, g] of groups.entries()) {
      if (turns.length > 3) break; // nobody remembers more
      const a = g[0], b = g.at(-1), next = groups[i + 1]?.[0].at ?? dist;
      if (b.at < -2) continue;
      const into = course(Math.max(a.at - 18, i ? groups[i - 1].at(-1).at + 1 : start[0]), a.at - 0.5), out = course(b.at + 2, Math.min(b.at + 18, Math.max(next - 0.5, b.at + 5)));
      const ang = wrap(out - into), abs = Math.abs(ang), side = Math.sign(ang) || 1, mine = new Set([a.k - 1, ...g.map((j) => j.k)].map((k) => legs[k].e.i));
      const cl = g.map((j) => nav.nodes[j.n].cl).find(Boolean);
      if (cl && b.at > 3) lights.add(cl);
      // the other streets that start here, as seen from the driving seat
      const others = [];
      for (const j of g)
        for (const o of this.arms(j.n)) {
          if (mine.has(o.e.i)) continue;
          const [mx, mz] = nav.at(legs[j.k].e, 0, legs[j.k].dir), [bx, bz] = nav.at(o.e, 0, o.dir), [x0, z0] = nav.at(o.e, 0.5, o.dir), [x1, z1] = nav.at(o.e, Math.min(14, o.e.len), o.dir), w = wrap(Math.atan2(z1 - z0, x1 - x0) - into);
          if (o.e.cls > 5) unsure[Math.sign(w) || 1] ||= Math.abs(w) > 0.5 && Math.abs(w) < 2.6; // a footpath looks like a side street
          else others.push({ w, open: o.open, e: o.e, aside: (bz - mz) * Math.cos(into) - (bx - mx) * Math.sin(into) }); // aside: how many metres to the right of ours it begins, where a wide road parts lane by lane
        }
      const was = nameAt(a.k - 1, -1, 90), will = nameAt(b.k, 1, 80), same = was && will && was[0] === will[0];
      const free = others.filter((o) => o.open), tempting = () => g.some((j) => this.tempts(legs[j.k - 1], legs[j.k], j.n));
      let kind = null, way = side;
      if (abs > 2.55) kind = 'back';
      else if (abs > 0.62) {
        // a bend is not a turn, unless one could also have gone on
        if (others.length && !(same && !free.some((o) => Math.abs(o.w) < abs - 0.25) && !tempting())) kind = abs > 2.05 ? 'sharp' : abs < 0.85 ? 'slant' : 'turn';
      } else {
        const off = (o) => o.w - ang + (Math.abs(o.aside) > 0.4 ? Math.sign(o.aside) * 0.2 : 0);
        const rival = free.filter((o) => Math.abs(o.w) < 0.75 && o.e.cls <= legs[b.k].e.cls + 1).sort((p, q) => Math.abs(off(p)) - Math.abs(off(q)))[0];
        if (rival && Math.abs(off(rival)) > 0.12 && Math.abs(rival.w) < abs + 0.3 && !(same && abs < 0.2 && nav.names[rival.e.name]?.[0] !== was[0])) (kind = 'keep'), (way = -Math.sign(off(rival)));
        // over a crossing where the street does not quite line up, with something straighter to be tempted by
        else if (tempting()) kind = abs < 0.4 ? 'over' : 'slant';
      }
      // down into an underpass or up a bridge, where the street next to it stays on the ground
      const to = abs < 0.85 && this.climbs(legs.slice(b.k));
      if (to && free.some((o) => Math.abs(o.w - ang) < 0.9 && o.e.main && this.climbs([o]) !== to)) kind = to < 0 ? 'under' : 'bridge';
      const sides = new Map();
      for (const o of others) {
        const s = Math.sign(o.w), w = Math.abs(o.w);
        if (w > 0.5 && w < 2.6 && !sides.has(s)) sides.set(s, o);
      }
      if (kind) {
        const j = g.reduce((p, q) => (Math.abs(local(q)) > Math.abs(local(p)) ? q : p)), node = nav.nodes[j.n];
        const [k, d] = this.known.map((q) => [q, Math.hypot(q[2] - node.x, q[3] - node.z)]).sort((p, q) => p[1] - q[1])[0];
        turns.push({
          at: Math.max(0, j.at), kind, side: way, cls: legs[b.k].e.cls, street: will && !same ? called(will) : null, stay: same && kind !== 'keep' ? called(will) : null,
          light: !!cl, lights: lights.size, nth: unsure[way] ? 0 : count[way] + 1, near: d < 55 && k[1] !== dest.en ? k : null, gap: a.at - last, exit: legs.slice(b.k, b.k + 4).map((l) => l.e.i), span: [a.k - 1, b.k], x: node.x, z: node.z,
        });
        last = b.at;
        lights.clear();
        count[1] = count[-1] = 0;
        unsure[1] = unsure[-1] = false;
      } else for (const s of sides.keys()) count[s]++;
      if (a.at < 450 && turns.length < 2) for (const [s, o] of sides) if (nav.names[o.e.name]?.[0]) ahead.push({ at: Math.round(Math.max(0, a.at)), side: s, name: nav.names[o.e.name][0], open: free.includes(o) });
    }
    const [ex, ez, dx, dz] = spot(dist), side = dx * (dest.pz - ez) - dz * (dest.px - ex) > 0 ? 1 : -1;
    return { from, dest, legs, kept, turn, dist, turns, side, ahead, on: nameAt(0, 1, 30), back: this.along(from, L.dir, car.h) < -0.3 };
  }

  /** Does this way soon go down (-1) or up (1), to another level than the ground? */
  climbs(legs) {
    let from = 0;
    for (const { e, dir } of legs) {
      for (let s = 5; e.up && s < e.len && from + s < SOON; s += 5) { const up = liftAt(e, dir > 0 ? s : e.len - s); if (Math.abs(up) > ROOM) return Math.sign(up); }
      if ((from += e.len) > SOON) break;
    }
    return 0;
  }
  /** Would somebody who just drives on end up in another street here? */
  tempts(A, B, n) {
    const course = this.heading(A.e, A.dir)[1], ang = (o) => Math.abs(wrap(this.heading(o.e, o.dir)[0] - course)), mine = ang(B);
    return mine > 0.4 && this.arms(n).some((o) => o.open && o.e.cls < 6 && o.e !== A.e && o.e !== B.e && ang(o) < mine - 0.22);
  }

  // ---- in words, as [Greek, English]
  /** «δεξιά στη Σταδίου» */
  act(t) {
    const [a, b] = ACTS[t.kind][t.side > 0 ? 0 : 1];
    if (t.kind === 'under' || t.kind === 'bridge' || (t.kind === 'back' && !t.street)) return [a, b]; // whoever turns round stays in their street
    if (t.street) return [`${a} σ${an(t.street[0])}`, `${b} onto ${t.street[1]}`];
    if (t.stay) return [`${a}, συνεχίζει ${the(t.stay[0])}`, `${b}, staying on ${t.stay[1]}`];
    return [a, b];
  }
  /** «Στο δεύτερο φανάρι, σε διακόσια μέτρα,» at: metres from here. short: no metres where there is something to count. */
  place(t, at, short) {
    const far = metres(at), add = at > 140 && !short ? [`, σε ${far[0]},`, `, in ${far[1]},`] : ['', ''], and = ([el, en]) => [el + add[0], en + add[1]];
    if (at < 32) return t.light ? LIGHT : HERE;
    if (t.light && t.lights < 5) return and(nth.light(t.lights));
    if (t.nth && t.nth < 4 && at < 320 && (t.kind === 'turn' || t.kind === 'sharp')) return and((t.cls > 3 ? nth.lane : nth.street)(t.nth));
    return [`Σε ${far[0]}`, `In ${far[1]}`];
  }
  by(t) {
    const on = (t.street ?? t.stay)?.[0].toLowerCase(); // a square is not next to itself
    return t.near && t.kind !== 'back' && !(on && t.near[0].toLowerCase().endsWith(on)) ? [`, δίπλα ${t.near[0]}`, `, next to ${t.near[1]}`] : ['', ''];
  }
  line(t, at) {
    const p = this.place(t, at), a = this.act(t), n = this.by(t);
    return [`${p[0]} ${a[0]}${n[0]}.`, `${p[1]} ${a[1]}${n[1]}.`];
  }
  there(w) {
    return w.side > 0 ? RIGHT : LEFT;
  }
  /** What to do from here on: the next turn with care, the one after it in short. */
  now(w) {
    const [t, u] = w.turns, out = [];
    if (w.back) out.push(['Πρέπει να γυρίσουμε. Κάντε αναστροφή όπου μπορείτε.', 'We have to go back. Turn around when you can.']);
    if (!t) return w.dist < 140 && !w.back ? [['Κοντά είμαστε, σιγά σιγά.', "We're close, go slowly."], this.there(w)] : [...out, [`Όλο ευθεία, ${metres(w.dist)[0]}.`, `Straight on, ${metres(w.dist)[1]}.`], this.there(w)];
    if (t.at > 550) {
      const f = about(metres(t.at)), on = w.on && called(w.on), a = this.act(t), n = this.by(t), l = t.light ? [' στο φανάρι', ' at the lights'] : ['', ''];
      out.push([`Όλο ευθεία${on ? ` σ${an(on[0])}` : ''}, ${f[0]}.`, `Straight on${on ? ` along ${on[1]}` : ''}, ${f[1]}.`]);
      out.push([`Μετά${l[0]} ${a[0]}${n[0]}.`, `Then${l[1]} ${a[1]}${n[1]}.`]);
    } else if (w.back) out.push([`Μετά ${this.act(t)[0]}.`, `Then ${this.act(t)[1]}.`]);
    else out.push(this.line(t, t.at));
    if (u) out.push(u.gap < 90 ? [`Και αμέσως μετά ${this.act(u)[0]}.`, `And right after that ${this.act(u)[1]}.`] : u.gap < 950 ? this.after(u) : ON);
    else out.push(w.dist - t.at < 260 ? this.there(w) : END);
    return out;
  }
  /** For somebody who asks again at once: names of streets were no help, so only straight on or turn, and where. */
  plain(w) {
    const [t] = w.turns;
    if (w.back || !t) return this.now(w).slice(0, w.back ? 1 : 2);
    const act = this.act({ ...t, street: null, stay: null }), on = ['Όλο ευθεία.', 'Straight on.'];
    if (t.at > 550) return [[`Όλο ευθεία, ${about(metres(t.at))[0]}.`, `Straight on, ${about(metres(t.at))[1]}.`], [`Μετά ${act[0]}.`, `Then ${act[1]}.`]];
    const p = this.place(t, t.at, true), turn = [`${p[0]} ${act[0]}.`, `${p[1]} ${act[1]}.`];
    return t.at < 80 ? [turn] : [on, turn];
  }
  after(u) {
    const p = this.place(u, u.gap), a = this.act(u);
    return [`Μετά, ${p[0][0].toLowerCase()}${p[0].slice(1)} ${a[0]}.`, `Then ${p[1][0].toLowerCase()}${p[1].slice(1)} ${a[1]}.`];
  }
  /** Said just before the turn. */
  remind(w) {
    const [t, u] = w.turns, a = this.act(t), quick = u && u.gap < 60 ? this.act({ ...u, street: null, stay: null }) : null;
    return [`Εδώ ${a[0]}${quick ? `, και αμέσως ${quick[0]}` : ''}.`, `${t.street || t.stay ? `Here ${a[1]}` : `${cap(a[1])} here`}${quick ? `, then at once ${quick[1]}` : ''}.`];
  }
  /** The streets that do most of the work. */
  roads(w) {
    const runs = [];
    for (const l of w.legs) {
      const last = runs.at(-1);
      if (last?.n === l.e.name) last.len += l.e.len;
      else runs.push({ n: l.e.name, len: l.e.len });
    }
    const big = runs.filter((q) => this.nav.names[q.n]?.[0] && q.len > 160).sort((a, b) => b.len - a.len).slice(0, 3);
    const road = [...new Map(runs.filter((q) => big.includes(q)).map((q) => [q.n, called(this.nav.names[q.n])])).values()];
    return road.length ? [`Πάρτε ${road.map((q) => to(q[0])).join(', μετά ')}.`, `Take ${road.map((q) => q[1]).join(', then ')}.`] : null;
  }
  /** The same facts for the passenger who answers in their own words. */
  facts(w, dest) {
    const s = (v) => (v > 0 ? 'right' : 'left');
    let at = 0;
    return [
      `Now on: ${w.on ? bare(w.on[0]) : 'an unnamed street'}${w.back ? ', pointing the WRONG way: the cab has to turn around first' : ', pointing the right way'}.`,
      `Destination: ${dest.el}, ${Math.round(w.dist / 10) * 10} m to go by road, on the ${s(w.side)} at the end.`,
      `Next turns: ${w.turns.slice(0, 4).map((t, i) => `${i + 1}) ${i ? 'then after' : 'in'} ${Math.round(((i ? t.at - at : t.at), (at = t.at), i ? t.gap : t.at) / 10) * 10} m${t.light ? `, at traffic light number ${t.lights}` : ''}: ${t.kind === 'back' ? 'U-turn' : t.kind === 'over' ? 'straight across' : (t.kind === 'keep' ? 'keep ' : '') + s(t.side)}${t.street ? ` into ${t.street[0]}` : ''}`).join('; ') || 'none, straight on'}.`,
      w.ahead.length ? `Side streets ahead before that: ${w.ahead.slice(0, 7).map((a) => `${a.at} m ${s(a.side)} ${bare(a.name)}${a.open ? '' : ' (one-way, no entry)'}`).join('; ')}. None of these is the way unless it is a turn above.` : '',
      this.nav.shut.on.length ? `Closed to all traffic right now, and the way above avoids it: ${this.nav.shut.on.map((o) => `${o.name} (${o.title})`).join(', ')}.` : '',
    ].filter(Boolean).join('\n');
  }
}
