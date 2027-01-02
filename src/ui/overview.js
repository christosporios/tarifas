// The map in /admin: the paper one of the game (hud.js), with all that goes on in the city at the moment. Which streets are closed, where a march
// is and where the trams are follows from the city's clock, as everywhere: only the cabs have to be asked for.
import { inSteps } from '../breathe.js';
import { load } from '../files.js';
import { dayAt, hourAt, momentOf, skyAt } from '../game/clock.js';
import { Nav } from '../game/nav.js';
import { stand } from '../game/sent.js';
import { both, SHEETS } from '../game/sheets.js';
import { Shut } from '../game/shut.js';
import { STANDS } from '../game/stands.js';
import { LONG } from '../game/tram.js';
import { FONT, LEAST, PaperMap } from './hud.js';
import { flat, turn, way } from '../side.js';

const FRAME = 100, STEP = 0.25; // milliseconds from one picture to the next, and how much nearer to where it should be a cab is in each
const TRAIL = 90, FAR = 150; // places that we remember of a cab, two seconds apart, and metres that nobody drives in that time
const RIM = 64; // pixels between what has to be in sight and the edge of the map: the ends of a ride have a word above them
const CLICK = 5, NEAR = 17, BESIDE = 12, THUMB = 9; // pixels: a hand may shake that much, how close to a cab and to a closed street it has to be, and how much more of each a finger gets
const GLIDE = 280; // milliseconds from one part of the map to another
const PULSE = 1800; // and from one ring round the cab that is picked to the next
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const RED = '#b3261e', INK = '#16150f', TRAM = '#0f6f5c', PEOPLE = '#6a2c91', BLUE = '#1d3fae', POLICE = '#0b5a8f', RANK = '#1b4f9c', TOUGH = '#e07b00', STUCK = '#c4161c';
const NEARBY = 0.12; // pixels to a metre: from further away only the taxi ranks where a cab waits say so, not those with nothing but passengers
const BY = 2.5, HELD = 60; // pixels to the right of the middle of a street, where those drive who are slow, and seconds from which a tram that somebody holds up says so
const ACROSS = 8; // metres to each side of the middle of a street: the line where the police stop the cars

let read = null; // it takes a second or two: whoever comes back to the page finds it as it was
/** The whole map at once. The game only has what is near, piece by piece: ../game/pieces.js. */
export const streets = () => (read ??= all().catch((e) => { read = null; throw e; }));
async function all() {
  const sheet = async (name) => { const [graph, places] = await Promise.all(['graph', 'places'].map((f) => load(`${name}/${f}.json`, 'json'))); return { graph, places, stops: [] }; };
  const { graph, places } = both(...(await Promise.all(SHEETS.map(sheet))));
  return inSteps(new Nav().reading(graph, places));
}

export class Overview extends PaperMap {
  taxis = new Map(); // by who drives them: what the city says, x and z where they are drawn, and where they have been
  known = { on: new Set() }; // nobody's own streets
  ranks = () => STANDS;
  /** @type {{ key: string, cabs: number[], folk: number }[]} the taxi ranks where a cab or a passenger waits now, as the city says */
  queues = [];
  /** @type {import('../../server/jam').Traffic | null} where the other cars are slow or stand still, and which trams are late, as the city says */
  traffic = null;
  /** @type {{ taxi?: string, event?: number, jam?: number, x?: number, z?: number, spot?: { x: number, z: number, h: number, street: string } | null } | null} what somebody has picked */
  picked = null;
  /** @type {string | null} the cab that the mouse is on, here or in the list */
  mouse = null;
  trip = ''; // the ride whose ends are on the map, and whose it is
  ahead = 0; // how far the city's clock is ahead of this computer's
  gliding = 0; // on the way to another part of the map
  held = true; // the cab that is picked stays in sight, until somebody drags the map away from it

  /**
   * @param {HTMLElement} root
   * @param {Nav} nav
   * @param {{ pick(what: Overview['picked']): void, point(taxi: string | null): void, hold(held: boolean): void }} tell somebody has picked something, or only has the mouse on a cab, or has dragged the map away from the one that is picked
   */
  constructor(root, nav, tell) {
    super(root, nav);
    this.tell = tell;
    this.view = { x: 0, z: -150, k: Math.min(this.c.clientWidth, this.c.clientHeight) / 4600 };
    let from = null;
    const here = (e) => { const box = this.c.getBoundingClientRect(); return [e.clientX - box.x, e.clientY - box.y, e.pointerType === 'mouse' ? 0 : THUMB]; };
    this.c.addEventListener('pointerdown', (e) => (this.halt(), (from = this.fingers.size > 1 ? null : [e.clientX, e.clientY])));
    this.c.addEventListener('pointerup', (e) => {
      if (!from || Math.hypot(e.clientX - from[0], e.clientY - from[1]) > CLICK + here(e)[2]) return;
      tell.pick(this.find(...here(e)));
    });
    this.c.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || e.buttons) return;
      const [on] = this.near(...here(e));
      this.c.classList.toggle('at', !!on);
      if (this.mouse !== (on?.taxi || null)) tell.point(on?.taxi || null);
    });
    this.c.addEventListener('pointerleave', () => this.mouse && tell.point(null));
    const size = new ResizeObserver(() => this.paper && this.draw()), beat = setInterval(() => document.hidden || this.tick(), FRAME);
    size.observe(this.c);
    this.stop = () => (size.disconnect(), clearInterval(beat), this.halt());
    nav.tell(this.now);
    this.toggle(true);
  }
  get now() {
    return Date.now() + this.ahead;
  }
  get hour() {
    return hourAt(this.now);
  }
  get rains() {
    return skyAt(this.now).rain > 0;
  }
  /** Markets and marches that are on or still to come, today and tomorrow, the first ones first. */
  get events() {
    const { nav, now } = this, day = dayAt(now);
    if (day !== this.day) {
      const next = new Shut(nav);
      nav.shut.set(now), next.set(momentOf(day + 1, 1));
      this.day = day;
      this.all = [...nav.shut.today, ...next.today].sort((a, b) => a.shut - b.shut);
    }
    return this.all.filter((o) => o.open > now);
  }
  /** Where the police stop everybody for an alcohol test at this moment. Only this map shows them: whoever drives finds out at the queue. */
  get checks() {
    const { now } = this;
    return this.nav.checks.on.filter((c) => now >= c.from && now < c.to);
  }
  /** What the city says.
      @param {{ now: number, taxis: any, ranks?: Overview['queues'], traffic?: Overview['traffic'] }} said ranks: not from a city server of before 26 Dec 2026, 18:00. traffic: not from one of before 30 Dec 2026 */
  hear({ now, taxis, ranks = [], traffic = null }) {
    this.ahead = now - Date.now();
    this.traffic = traffic;
    this.nav.trams?.told(traffic?.told, now / 1000); // until 30 Dec 2026 this map showed all of them where the timetable has them, also one that had stood at Amalias for an hour
    this.queues = ranks;
    const here = new Set(taxis.map((t) => t.id));
    for (const n of this.taxis.keys()) if (!here.has(n)) this.taxis.delete(n);
    for (const t of taxis) {
      if (!t.at) continue; // has only just sat down in it
      const [x, z] = t.at, was = this.taxis.get(t.id), same = was?.since === t.since && Math.hypot(x - was.at[0], z - was.at[1]) < FAR, trail = same ? was.trail : [];
      if (!same || Math.hypot(x - trail.at(-1)[0], z - trail.at(-1)[1]) > 4) trail.push([x, z]);
      if (trail.length > TRAIL) trail.shift();
      this.taxis.set(t.id, { ...t, x: same ? was.x : x, z: same ? was.z : z, trail, told: Date.now(), v: t.idle || t.away ? 0 : t.v });
    }
  }
  /** The street that a place is in. */
  street(x, z) {
    return this.nav.called(x, z);
  }
  /** Where a place is on the canvas, in pixels. */
  put([a, b]) {
    const { x, z, k } = this.view;
    return [turn() * (a - x) * k + this.c.clientWidth / 2, (b - z) * k + this.c.clientHeight / 2];
  }
  /** Whether all these places are in sight, and not at the very edge. */
  sees(all, rim = RIM) {
    const { clientWidth: W, clientHeight: H } = this.c;
    return all.map((p) => this.put(p)).every(([a, b]) => a > rim && a < W - rim && b > rim && b < H - rim);
  }
  /** To another part of the map. If it is near one sees the way there, so that one still knows where one is. */
  go(to) {
    const from = this.view, { clientWidth: W, clientHeight: H } = this.c, began = performance.now();
    this.halt();
    if (calm.matches || Math.abs(to.x - from.x) * from.k > W || Math.abs(to.z - from.z) * from.k > H) return (this.view = to), this.draw();
    const step = () => {
      const t = Math.min(1, (performance.now() - began) / GLIDE), on = 1 - (1 - t) ** 3, k = from.k * (to.k / from.k) ** on, by = to.k === from.k ? on : (1 / from.k - 1 / k) / (1 / from.k - 1 / to.k); // so that it goes there in a straight line
      this.view = { x: from.x + (to.x - from.x) * by, z: from.z + (to.z - from.z) * by, k };
      if (t < 1) this.over(), (this.gliding = requestAnimationFrame(step));
      else (this.gliding = 0), this.draw();
    };
    step();
  }
  halt() {
    cancelAnimationFrame(this.gliding);
    this.gliding = 0;
  }
  /** Goes there, no further away than one can see the streets. */
  show(x, z) {
    this.go({ x, z, k: Math.max(this.view.k, 0.4) });
  }
  /** As far away as it takes to see all these places, and no nearer than that. */
  fit(all, most = this.view.k) {
    const { clientWidth: W, clientHeight: H } = this.c, [[x0, x1], [z0, z1]] = [0, 1].map((i) => all.map((p) => p[i])).map((l) => [Math.min(...l), Math.max(...l)]);
    this.go({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, k: Math.max(LEAST, Math.min(most, (W - 2 * RIM) / (x1 - x0 || 1), (H - 2 * RIM) / (z1 - z0 || 1))) });
  }
  /** Everybody who drives. */
  everybody() {
    const at = [...this.taxis.values()].map((t) => t.at);
    if (at.length) this.fit(at, 0.4);
  }
  /** The buttons: nearer or further away, from the cab that is picked if it is in sight. */
  step(by) {
    const t = this.taxis.get(this.picked?.taxi), from = this.view, k = Math.min(1.6, Math.max(LEAST, from.k * by)), [x, z] = t && this.sees([[t.x, t.z]], 0) ? [t.x, t.z] : [from.x, from.z];
    this.go({ x: x + ((from.x - x) * from.k) / k, z: z + ((from.z - z) * from.k) / k, k });
  }
  /** With the wheel: what is under the mouse stays under it. */
  zoom(by, e) {
    const box = this.c.getBoundingClientRect(), { x, z, k } = this.view, a = e.clientX - box.x - box.width / 2, b = e.clientY - box.y - box.height / 2;
    this.halt();
    super.zoom(e.ctrlKey ? by ** 6 : by); // two fingers on the pad of a laptop say much less than a wheel
    Object.assign(this.view, { x: x + turn() * (a / k - a / this.view.k), z: z + b / k - b / this.view.k });
  }
  /** Somebody has dragged it, or turned the wheel: whether the cab that is picked still is in sight says whether they want to go on seeing it. */
  moved() {
    super.moved();
    const t = this.taxis.get(this.picked?.taxi);
    if (t) this.hold(this.sees([[t.x, t.z]], 0));
  }
  hold(on) {
    if (this.held !== on) this.tell.hold((this.held = on));
  }
  /** Back to the cab that is picked. */
  back() {
    const t = this.taxis.get(this.picked?.taxi);
    this.hold(true);
    if (t) this.show(t.x, t.z);
  }
  /** The cab that is picked stays in sight. If it has a passenger, where they got in and where they want to go is on the map for as long as they are in it. */
  follow() {
    const t = this.taxis.get(this.picked?.taxi), { trip } = t || {}, key = trip ? [t.id, trip.from, trip.to].join() : '', fresh = t?.id !== this.whose;
    this.whose = t?.id;
    if (fresh) this.hold(true);
    if (key !== this.trip) {
      const end = ([x, z], el) => ({ x, z, el });
      this.trip = key;
      this.from = trip && end(trip.from, 'Αφετηρία');
      this.mark = trip && end(trip.to, 'Προορισμός');
      this.draw();
    }
    if (!t || this.fingers.size || this.gliding) return;
    const all = trip ? [trip.from, trip.to, t.at] : [t.at];
    if (fresh && !this.sees(all)) trip ? this.fit(all) : this.show(...t.at);
    else if (this.held && !this.sees([[t.x, t.z]], RIM / 2)) this.go({ ...this.view, x: t.x, z: t.z });
  }
  /** What is at this place of the canvas, the nearest first. more: pixels. */
  near(a, b, more = 0) {
    const { x, z, k } = this.view, px = (turn() * (a - this.c.clientWidth / 2)) / k + x, pz = (b - this.c.clientHeight / 2) / k + z;
    const within = (list, most) => list.filter(([, d]) => d * k < most + more).sort((p, q) => p[1] - q[1]).map(([what]) => what);
    const taxis = within([...this.taxis.values()].map((t) => [{ taxi: t.id }, Math.hypot(t.x - px, t.z - pz)]), NEAR);
    const jams = within((this.traffic?.jams || []).map((j) => [{ jam: j.id }, Math.hypot(j.x - px, j.z - pz)]), NEAR);
    return taxis.length ? taxis : jams.length ? jams : within(this.events.map((o) => [{ event: o.id }, Math.min(...this.line(o).map(([ex, ez]) => Math.hypot(ex - px, ez - pz)))]), BESIDE);
  }
  /** What somebody picks there. Of cabs that stand on top of each other the next one, each time. Where there is nothing, they let go of what they had, and only then pick the place. */
  find(a, b, more) {
    const { x, z, k } = this.view, on = this.near(a, b, more), { picked } = this;
    if (on.length) return on[(on.findIndex((o) => o.taxi === picked?.taxi && o.event === picked?.event && o.jam === picked?.jam) + 1) % on.length];
    if (picked && picked.x === undefined) return null;
    const px = (turn() * (a - this.c.clientWidth / 2)) / k + x, pz = (b - this.c.clientHeight / 2) / k + z;
    return { x: px, z: pz, spot: stand(this.nav, px, pz) };
  }
  /** A word on the map, smaller than a label: at night there are several. */
  tag(g, t, a, b, ink) {
    (g.font = `800 11px ${FONT}`), (g.textAlign = 'center'), (g.textBaseline = 'middle');
    const w = g.measureText(t).width + 12;
    (g.fillStyle = ink), g.beginPath(), g.roundRect(a - w / 2, b - 9, w, 18, 3), g.fill();
    (g.fillStyle = '#fff'), g.fillText(t, a, b + 0.5);
  }
  /** Points along a closed street, from so many metres to so many. */
  line(o, from = 0, to = o.len) {
    const out = [], n = Math.max(1, Math.ceil((to - from) / 6));
    for (let i = 0; i <= n; i++) { const p = o.at(from + ((to - from) * i) / n); out.push([p.x, p.z]); }
    return out;
  }
  tick() {
    const { shut } = this.nav;
    this.nav.tell(this.now);
    for (const t of this.taxis.values()) {
      const on = t.v * Math.min(2.5, (Date.now() - t.told) / 1000), x = t.at[0] + Math.cos(t.h) * on, z = t.at[1] + Math.sin(t.h) * on; // where it must be by now
      (t.x += (x - t.x) * STEP), (t.z += (z - t.z) * STEP);
    }
    this.follow();
    if (!this.asked) this.turned === shut.turn ? this.over() : this.draw(); // a street has closed or opened
  }
  over() {
    super.over();
    const g = flat(this.c.getContext('2d')), { x, z, k } = this.view, W = this.c.width / this.pr, H = this.c.height / this.pr, { picked, now } = this;
    const X = (a) => turn() * (a - x) * k + W / 2, Z = (b) => (b - z) * k + H / 2, path = (pts, ink, wide, dash = []) => {
      g.beginPath();
      for (const [a, b] of pts) g.lineTo(X(a), Z(b));
      (g.strokeStyle = ink), (g.lineWidth = wide), g.setLineDash(dash), g.stroke(), g.setLineDash([]);
    };
    g.lineJoin = g.lineCap = 'round';
    const chosen = this.taxis.get(picked?.taxi), small = Math.min(1, 0.72 + k * 1.6); // from far away they would hide each other
    const { slow = [], jams = [], trams = [] } = this.traffic || {};
    for (const level of [1, 2]) for (const o of slow) if (o.level === level) { // under everything else, and those that stand still over those that are only slow
      const way = aside(o.way, BY / k), wide = Math.max(3.5, 5 * k);
      if (level > 1) path(way, '#fff', wide + 3);
      path(way, level > 1 ? STUCK : TOUGH, wide);
    }
    for (const o of this.events) {
      const on = picked?.event === o.id;
      g.globalAlpha = chosen ? 0.55 : 1;
      if (on) path(this.line(o), 'rgba(29,63,174,.45)', Math.max(22, 30 * k));
      if (now < o.shut) path(this.line(o), RED, 3, [2, 7]), this.label(g, `${o.kind === 'march' ? 'Πορεία' : 'Λαϊκή'} σε ${minutes(o.shut - now)}΄`, X(o.mid.x), Z(o.mid.z) - 24, on ? BLUE : '#8d6a60');
      else if (on) this.label(g, o.title, X(o.mid.x), Z(o.mid.z) - 24, BLUE);
      const crowd = o.span(now);
      if (crowd) path(this.line(o, ...crowd.map((s) => Math.min(Math.max(s, 0), o.len))), PEOPLE, Math.max(7, 9 * k));
    }
    g.globalAlpha = 1;
    for (const q of this.queues) {
      const s = STANDS.find((o) => o.key === q.key);
      if (s && (q.cabs.length || k > NEARBY)) this.tag(g, waiting(q), X(s.x), Z(s.z) + 19, RANK);
    }
    for (const c of this.checks) path([[c.x - c.dz * ACROSS, c.z + c.dx * ACROSS], [c.x + c.dz * ACROSS, c.z - c.dx * ACROSS]], POLICE, 4), this.tag(g, 'Αλκοτέστ', X(c.x), Z(c.z) - 15, POLICE);
    for (const { line, s } of this.nav.trams?.at(now / 1000) || []) {
      const { rail } = this.nav.trams.lines[line], pts = [];
      for (let u = 0; u <= LONG; u += 5) pts.push(rail.at(Math.max(0, s - u)));
      path(pts, '#fff', Math.max(8, 4.4 * k)), path(pts, TRAM, Math.max(5, 2.6 * k));
    }
    for (const o of trams) if (o.held >= HELD) this.tag(g, `Τραμ, στέκεται ${minutes(o.held * 1000)}΄`, X(o.x), Z(o.z) - 16, TRAM);
    if (chosen?.trip && this.mark) {
      const { x, z, el } = this.mark;
      path([[chosen.x, chosen.z], [x, z]], BLUE, 2.5, [1, 8]), this.label(g, el, X(x), Z(z) - 42, BLUE); // the word once more, over the line
    }
    if (chosen) path([...chosen.trail, [chosen.x, chosen.z]], '#fff', 9), path([...chosen.trail, [chosen.x, chosen.z]], BLUE, 5);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const top = (t) => (t === chosen ? 2 : t.id === this.mouse ? 1 : 0);
    for (const t of [...this.taxis.values()].sort((a, b) => top(a) - top(b) || (b.idle || b.away) - (a.idle || a.away))) {
      const gone = t.idle || t.away, how = top(t);
      g.save();
      g.translate(X(t.x), Z(t.z));
      if (how === 2) { // nobody has to look for the one that is picked: a ring goes out from it, over and over
        const on = calm.matches ? 0.5 : (performance.now() % PULSE) / PULSE, disc = (r, ink) => (g.beginPath(), g.arc(0, 0, r, 0, 7), (g.fillStyle = ink), g.fill());
        disc(34, 'rgba(29,63,174,.28)'), disc(34 + 26 * on, `rgba(29,63,174,${0.3 * (1 - on)})`);
      } else if (chosen && !how) g.globalAlpha = 0.45;
      const by = [small, 1.2, 1.45][how];
      g.scale(by, by);
      const rim = how ? BLUE : '#fff', wide = how === 2 ? 9 : how ? 7 : 5;
      if (!gone) { // which way it looks
        g.save(), g.rotate(way(t.h)), g.beginPath(), g.moveTo(27, 0), g.lineTo(13, 9), g.lineTo(13, -9), g.closePath(), (g.strokeStyle = rim), (g.lineWidth = wide - 2), g.stroke(), (g.fillStyle = INK), g.fill(), g.restore();
      }
      const side = t.licence > 999 ? 18 : 14; g.beginPath(), g.roundRect(-side, -10, side * 2, 20, 5);
      (g.strokeStyle = rim), (g.lineWidth = wide), g.stroke();
      (g.strokeStyle = INK), (g.lineWidth = 2), g.stroke();
      (g.fillStyle = gone ? '#c9c5ba' : t.ride ? INK : '#ffc400'), g.fill();
      g.font = `800 13px ${FONT}`;
      (g.fillStyle = !gone && t.ride ? '#ffc400' : INK), g.fillText(t.licence, 0, 1);
      g.restore();
    }
    for (const j of jams) { // over the cabs: they gather just where it is
      const on = picked?.jam === j.id;
      if (on) g.beginPath(), g.arc(X(j.x), Z(j.z), 24, 0, 7), (g.fillStyle = 'rgba(29,63,174,.28)'), g.fill();
      g.beginPath(), g.arc(X(j.x), Z(j.z), 8, 0, 7), (g.fillStyle = STUCK), (g.strokeStyle = '#fff'), (g.lineWidth = 3), g.fill(), g.stroke();
      this.label(g, `Κολλημένα ${j.cars}, ${minutes(now - j.since)}΄`, X(j.x), Z(j.z) - 27, on ? BLUE : STUCK);
    }
    if (picked?.spot) { // a cab would stand here, and look that way
      const { spot } = picked;
      g.beginPath(), g.arc(X(spot.x), Z(spot.z), 26, 0, 7), (g.fillStyle = 'rgba(29,63,174,.28)'), g.fill();
      g.save(), g.translate(X(spot.x), Z(spot.z)), g.rotate(way(spot.h));
      g.beginPath(), g.moveTo(17, 0), g.lineTo(-11, 11), g.lineTo(-6, 0), g.lineTo(-11, -11), g.closePath();
      (g.strokeStyle = '#fff'), (g.lineWidth = 5), g.stroke(), (g.fillStyle = BLUE), g.fill(), g.restore();
    }
  }
}
/** The same line, so many metres further to the right as one drives along it. */
export const aside = (way, by) => way.map(([x, z], i) => { const [a, b] = i ? [way[i - 1], [x, z]] : [[x, z], way[1]], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; return [x - (dz / l) * by, z + (dx / l) * by]; });
/** Who waits at a taxi rank, in words. */
export const waiting = ({ cabs, folk }) => [cabs.length && `${cabs.length} ταξί`, folk && (folk === 1 ? '1 πελάτης' : `${folk} πελάτες`)].filter(Boolean).join(' · ');
/** Of the real ones, of which a day in the city has twenty. */
export const minutes = (ms) => Math.max(1, Math.round(ms / 60_000));
