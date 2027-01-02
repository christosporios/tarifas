// Somebody who comes to the driver's window while the cab stands still and nobody has anything important to say, and goes again: children with carols in kalanta.js,
// a street seller in seller.js, in washer.js the one who washes windscreens, in chestnuts.js and souvlaki.js those who leave their fire for a cab that has stopped beside it, in bougatsa.js whoever sells that, in coffee.js whoever makes the coffee, in kiosk.js whoever sits in the kiosk, and in petrol.js whoever works at a petrol station. They belong to this cab alone, like the people who hail it.
import { walk } from '../actors/gait.js';
import { means } from '../game/answers.js';
import { ALONE, beware } from '../game/carols.js';

const WINDOW = [[1.1, -1.45], [1.9, -1.5], [2.6, -1.85]]; // where they stand: metres ahead of the middle of the cab and to its right. They are seen past the wing mirror without turning the head
const KERB = [[2.2, 0.1], [2.95, 0.2], [3.6, 0.35]]; // or on the pavement: the second number is how far from its edge
const LEFT = [[1.1, -1.45], [1.9, -1.5], [0.3, -1.5]], RIGHT = [[1.9, 1.55], [2.5, 1.65], [0.9, 1.55]]; // and where somebody stands who comes from the pavement beside the cab, as in chestnuts.js
const OUT = [0.75, 1.1, 1.6]; // metres from the wall of a shop to where somebody turns who comes out of it, the first where there is room
const INSIDE = 0.45; // and how far behind that wall they begin, where nobody sees them
const CLOSE = 3.6, SILL = [0.12, 0, -0.15, -0.3]; // metres from the cab to a shop out of whose window they can reach it, and from its wall to where they stand then, the first that is not under the cab
const OVER = [2.4, 3.2, 0.8, 4.2, -0.4, -1.8, 5.4, -3.2, 6.8, -4.6, 8.2, -6]; // how far ahead of the middle of the cab such a one tries to get through between those who have parked

const SLIP = [0.9, 2.5, 1.5]; // m/s from which a cab moves and from which it leaves, and metres by which a foot may slip on the gas: nobody goes away for that
const MEANT = 3.5; // seconds that a cab with a passenger has to stand before it is taken for more than a stop on the way
const HEARD = 60; // seconds after a passenger has offered something in which they still get a yes for it, spoken or by a button
const STRIDE = 0.6, MOMENT = 1.2; // metres that they look ahead of their feet, and seconds in which whoever drives there would be upon them
const AGAIN = 40; // seconds until anybody may come to the window again when the last one did not get there; else as long as carols.js says (ALONE)

export class Caller {
  abreast = 1; // how many of them stand at the window, side by side
  from = [-10, -7, -5]; // how far ahead of the middle of the cab they begin, so behind it: what is tried first
  came = 0; // when they were last there, by the street's own clock: whoever has not been for longest may come first
  /** pace: how fast they come, in m/s. */
  constructor(street, pace) {
    const { g } = street, { traffic, people } = g, before = traffic.people || people;
    Object.assign(this, { st: street, g, pace, who: [], step: null, still: 0, shift: 0, wait: 0, t: 0, tries: 0 });
    // whoever drives by stops for them as for anybody else on the road
    const all = () => (this.who.length ? [...before.walkers, ...this.who] : before.walkers);
    traffic.people = { get walkers() { return all(); }, get others() { return before.others; } };
  }
  /** What else the driver has to do, or '': a question to answer, something to read or in the hand, somebody else at the window. Not that the passenger talks, that a turn is near or that there is a hint in the corner. */
  get engaged() {
    const { fares, hud, map, cabin } = this.g;
    if (hud.full || map.open) return 'reads';
    if (fares.talk.busy) return 'talks';
    if (fares.asking || fares.ride?.waiting) return 'is asked';
    if (cabin.smoker?.on || cabin.crosser?.on || cabin.rightBusy) return 'hand';
    return this.held;
  }
  /** And what keeps them away whatever the driver does: it is not that they have no time. */
  get held() {
    const { car, nav } = this.g, { kalanta, seller, nuts, bougatsa, souvlaki, coffee, kiosk, washer, police, pumps } = this.st;
    if (police?.holds) return 'police';
    if ([kalanta, seller, nuts, bougatsa, souvlaki, coffee, kiosk, washer, pumps?.attendant, pumps?.rescue].some((c) => c && c !== this && c.step)) return 'somebody there';
    if (pumps?.attendant !== this && pumps?.attendant?.due) return 'at the pumps'; // whoever stops there wants petrol, not a bougatsa
    return nav.shut.on.length && nav.shut.has(nav.nearest(car.x, car.z, 20)?.e) ? 'march' : ''; // nor against its drum
  }
  /** Has the passenger something to sell, see workshop.js? They go first: nobody else comes until that has been said and answered, nor when the money for it is promised. */
  get trades() {
    const { ride: R } = this.g.fares, own = R?.repair;
    if (!own) return false;
    if (own.yes) return own.part !== 'gps'; // that one is paid at once, and the others when they get there
    return !(own.at && (own.soon || own.yes === false || R.t > own.at + HEARD));
  }
  /** What has to do with whether anybody may come now. */
  get facts() {
    const { car, fares, hud, weather, clock } = this.g, { first } = fares.g, R = fares.ride, at = (p) => Math.hypot(p.x - car.x, p.z - car.z);
    return {
      hour: clock.hour, rain: weather.rain, still: this.still, shift: this.shift, done: fares.done, learning: !!first?.on,
      busy: fares.hush > -0.5 || !!fares.queue.length || fares.turning || hud.busy || this.engaged,
      alone: this.st.t - (this.st.visited ?? -Infinity), state: fares.state, ride: R?.t ?? 0, left: R ? Math.min(at(R.dest), Math.hypot(R.dest.px - car.x, R.dest.pz - car.z)) : 1e9, hailer: Math.min(1e9, ...fares.hail.map(at)),
    };
  }
  /** The same for those before whose own door or fire it has stopped: whoever does that is in no hurry to take a turn, and what is being said will be over when they get there. */
  get here() { return { ...this.facts, busy: this.engaged }; }
  /** Does it stand before a garage or a nail salon that has not asked yet whether they come in? That goes first: with somebody else's question open it cannot ask. «Πήγα κάπου που υποτίθεται ότι είχε νύχια, αλλά τελικά μου 'δωσε ένα σουβλάκι», 2 January 2027. With a passenger nobody is asked in. */
  get invited() {
    const { fares, garages, salons } = this.g;
    return !fares.ride && [garages, salons].some((q) => q?.near && !q.told);
  }
  /** Is it the driver who wants to stand here? With a passenger in the back a cab stands at every light and in every queue as well, and then nobody comes out of a shop to it. */
  get meant() {
    const { fares } = this.g, { ride: R } = fares;
    if (this.invited) return false;
    return !R || (this.still > MEANT && !this.trades && !R.quits && !fares.stuck());
  }

  update(dt, playing) {
    const { car } = this.g, v = Math.abs(car.v);
    this.still = playing && v < 0.35 ? this.still + dt : 0;
    if (playing) this.shift += dt;
    if (this.step) this.play(dt, v, playing);
    else if (playing && (this.wait -= dt) < 0 && this.still > 1 && this.may()) this.come();
    this.move(dt);
  }
  go(step) {
    if (step !== 'go') this.reached = step !== 'come';
    if (step === 'ask' || step === 'wash') this.stood = { x: this.g.car.x, z: this.g.car.z };
    (this.step = step), (this.t = 0);
  }
  /** They ask the driver something, see game/answers.js. says: the two answers, first the yes. Then `answer(i, late)` gets the one that it is; late: there was none, which is a no. ask: they say it, and once more if they do not understand the driver. yes: words that are one, secs: how long they wait for it, if not as long as most. */
  asks(to, says, ask, yes, secs) {
    ask(), this.go('ask');
    this.asked = this.g.fares.answers.ask({ to, says, silent: 1, secs, window: true, hears: means(yes), again: ask, give: (i, by) => this.answer(i, by === 'silence') });
  }

  /** Whether the driver goes off and leaves them standing. Until they are at the window it takes less: their way goes close round the cab. v: how fast it is, in m/s. */
  drives(v) {
    const [moves, leaves, by] = SLIP, { car } = this.g, { stood, step } = this;
    return v > moves && (step === 'come' || v > leaves || Math.hypot(car.x - stood.x, car.z - stood.z) > by);
  }

  /** A place beside the cab, u metres ahead and v to the right. */
  at(u, v) {
    const { car } = this.g, c = Math.cos(car.h), s = Math.sin(car.h);
    return [car.x + c * u - s * v, car.z + s * u + c * v];
  }
  /** Can somebody stand there? */
  free(x, z) {
    const { traffic, others } = this.g;
    for (const o of [...traffic.cars, ...others.solid]) {
      const dx = x - o.x, dz = z - o.z, c = Math.cos(o.h), s = Math.sin(o.h);
      if (Math.abs(dx * c + dz * s) < (o.len ?? 4.6) / 2 + 0.35 && Math.abs(dz * c - dx * s) < (o.hw ?? 0.95) + 0.35) return false;
    }
    return this.st.places.clear(x, z, 0.22, 0.3);
  }
  /** How far it is to the pavement on the left (-1) or on the right (1); 13 metres and more: there is none. */
  kerb(k) {
    const { nav } = this.g;
    let d = 1.6;
    while (d < 13 && !(nav.offRoad(...this.at(1.7, k * d)) && nav.offRoad(...this.at(-6, k * d)))) d += 0.45;
    return d;
  }
  /** From behind the driver's back along the nearest pavement and over to the window: on the left, or else round the bonnet or the boot. If the
   *  traffic leaves no room there and the kerb is close, they stay on it and talk through the other window. */
  way(n = this.tries++) {
    // trees, signs and railings stand about: each time another line along the pavement is tried
    const left = this.kerb(-1), right = this.kerb(1), v = [0.5, 1.3, 2.1][n % 3], from = this.from[Math.floor(n / 3) % 3], ways = [], add = (slots, ...way) => ways.push([slots.slice(0, this.abreast), way]);
    if (left < 13) add(WINDOW, [from, -Math.max(2.1, left + v)], [1.7, -Math.max(2.1, left + v)]);
    if (right < 13) for (const u of [3.9, 3.3, -3.4, -4.4]) if (u > from) add(WINDOW, [from, right + v], [u, right + v], [u, -1.7]);
    if (right < 3.4) add(KERB.map(([u, d]) => [u, right + d]), [from, right + v + 0.2], [1.6, right + v + 0.2]);
    return this.clearest(ways);
  }
  /** From a place on the pavement beside the cab along it, through between two parked cars and up to the window on that side: [places], or null if there is no way. If something stands on the pavement they go straight over to the cars and along those. */
  across({ x, z }) {
    const { car } = this.g, c = Math.cos(car.h), s = Math.sin(car.h), dx = x - car.x, dz = z - car.z, u = dx * c + dz * s, v = dz * c - dx * s, side = Math.sign(v) || 1;
    const over = [...OVER].sort((a, b) => Math.abs(a - 1.9) + Math.abs(a - u) * 0.6 - Math.abs(b - 1.9) - Math.abs(b - u) * 0.6), ways = [];
    const slots = side > 0 ? RIGHT : LEFT, to = [slots.find((p) => this.free(...this.at(...p))) || slots[0]];
    for (const in_ of [0.35, 0.9]) for (const o of over) ways.push([to, [[o, v - side * in_], [o, side * 1.75]]]);
    for (const o of over) ways.push([to, [[o, side * 1.75]]]);
    const found = this.clearest(ways, [x, z]);
    return found && [...found.way, found.to[0]];
  }
  /** The doors of a kind (cafes, hatches, pies, and the middle of the kiosks: chunk.worker.js) within so many metres, the nearest first: [{ x, z, and which way the wall looks: nx, nz }]. */
  doors(kind, near) {
    const { city, car } = this.g, out = [];
    for (const { detail, d } of city.around(car.x, car.z, near)) {
      const S = detail === 'on' && d[kind];
      for (let i = 0; i < (S?.length || 0); i += 4) {
        const far = Math.hypot(S[i] - car.x, S[i + 1] - car.z);
        if (far < near) out.push({ far, x: S[i], z: S[i + 1], nx: S[i + 2], nz: S[i + 3] });
      }
    }
    return out.sort((a, b) => a.far - b.far);
  }
  /** Out of the nearest of these from which there is a way to the cab, and back in: { shop, from, way, home }, or null. */
  through(shops) {
    for (const shop of shops) {
      const found = this.outOf(shop) || this.window(shop);
      if (found) return { shop, ...found };
    }
    return null;
  }
  outOf({ x, z, nx, nz }) {
    const { nav } = this.g, at = (o) => [x + nx * o, z + nz * o], from = at(-INSIDE), outs = OUT.map(at), paved = outs.some((p) => nav.offRoad(...p)); // in a narrow street there may be no pavement at all: then they look before they step out
    for (const out of outs) {
      const path = !this.under(...out) && (paved ? nav.offRoad(...out) : this.calm([out])) && this.free(...out) && this.across({ x: out[0], z: out[1] });
      if (path) return { from, way: [out, ...path], home: [...path.slice(0, -1).reverse(), out, from] };
    }
    return null;
  }
  /** The cab stands right at the glass. */
  window({ far, x, z, nx, nz }) {
    const at = (o) => [x + nx * o, z + nz * o], from = at(-INSIDE), o = far < CLOSE && SILL.find((o) => !this.under(...at(o)));
    return typeof o === 'number' ? { from, way: [at(o)], home: [from] } : null;
  }
  /** Whether the cab is there, or too near for anybody to stand. */
  under(x, z) {
    const { car } = this.g, c = Math.cos(car.h), s = Math.sin(car.h), dx = x - car.x, dz = z - car.z;
    return Math.abs(dx * c + dz * s) < 2.75 && Math.abs(dz * c - dx * s) < 1.3; // as in beware()
  }
  /** The first of these ways that nobody and nothing blocks. Each: [where they stand in the end, the places on the way there], seen from the cab. start: where they are now, if that has to be reachable from there. */
  clearest(ways, start) {
    for (const [slots, way] of ways) {
      const at = [...way, slots[0]].map((p) => this.at(...p)), to = slots.map((p) => this.at(...p));
      if (to.every((p) => this.free(...p)) && at.every((p, i) => (i ? this.along(at[i - 1], p) : !start || this.along(start, p))) && this.calm(at.slice(Math.min(1, way.length - 1)))) return { way: at.slice(0, -1), to };
    }
    return null;
  }
  /** Nobody drives up to these places within three seconds. */
  calm(places) {
    const { traffic, others } = this.g;
    for (const o of [...traffic.cars, ...others.solid]) {
      if (Math.abs(o.v || 0) < 1.5) continue;
      const c = Math.cos(o.h), s = Math.sin(o.h);
      for (const [x, z] of places) { const u = (x - o.x) * c + (z - o.z) * s; if (u > 0 && u < Math.abs(o.v) * 3 + 5 && Math.abs((z - o.z) * c - (x - o.x) * s) < 2.4) return false; }
    }
    return true;
  }
  /** Is somebody driving over this place right now, or will be in a moment? `calm` was asked when they set out, and until they are there the light may have changed: they walked into the side of a bus that had just started, too late for it to stop. */
  comes(x, z) {
    const { traffic, others } = this.g;
    return [...traffic.cars, ...others.solid].some((o) => {
      const v = Math.abs(o.v || 0), c = Math.cos(o.h), s = Math.sin(o.h), dx = x - o.x, dz = z - o.z, u = dx * c + dz * s, half = (o.len ?? 4.6) / 2 + 0.35;
      return v > 0.5 && u > -half && u < half + v * MOMENT && Math.abs(dz * c - dx * s) < (o.hw ?? 0.95) + 0.35;
    });
  }
  along([x0, z0], [x1, z1]) {
    const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.7);
    for (let j = 0; j <= n; j++) if (!this.free(x0 + ((x1 - x0) * j) / n, z0 + ((z1 - z0) * j) / n)) return false;
    return true;
  }
  back([[x0, z0], [x1, z1]], d) { const l = Math.hypot(x1 - x0, z1 - z0) || 1; return [x0 - ((x1 - x0) / l) * d, z0 - ((z1 - z0) / l) * d]; }
  /** Back the way they came, and on along the pavement for as long as there is room: nobody should vanish next to the cab. */
  leave() {
    this.g.fares.answers.drop(this.asked);
    const [near, far] = this.who[0].home.slice(-2);
    let d = 9;
    while (d > 0 && !this.along(far, this.back([far, near], d))) d -= 1.5;
    for (const k of this.who) this.off(k), (k.way = [...k.home, this.back([far, near], d)]), (k.off = true);
    this.go('go');
  }
  /** What somebody does who has arrived at the window, how they stand there, what becomes of what they carry, and what they do when they go. */
  there() {}
  stand() {}
  dress() {}
  off() {}

  // ---------------------------------------------------------------- on their feet
  move(dt) {
    if (!this.who.length) return;
    const { car, nav, city } = this.g, c = Math.cos(car.h), s = Math.sin(car.h);
    for (const k of this.who) {
      const { wait, push } = beware((k.x - car.x) * c + (k.z - car.z) * s, (k.z - car.z) * c - (k.x - car.x) * s, car.v, dt);
      (k.x -= s * push), (k.z += c * push);
      const to = wait && k.off ? null : k.way[0], dx = to ? to[0] - k.x : car.x + c * -0.2 + s * 0.4 - k.x, dz = to ? to[1] - k.z : car.z + s * -0.2 - c * 0.4 - k.z, d = Math.hypot(dx, dz), on = Math.min(d, STRIDE) / (d || 1), holds = !!to && this.comes(k.x + dx * on, k.z + dz * on) && !this.comes(k.x, k.z), want = to && !holds ? this.pace : 0;
      k.v += (want - k.v) * Math.min(1, dt * 7);
      const th = Math.atan2(dz, dx) - k.h, turn = Math.atan2(Math.sin(th), Math.cos(th));
      if (d > 0.05) k.h += turn * Math.min(1, dt * 9);
      if (to) {
        const go = push || holds ? 0 : Math.min(d, k.v * dt);
        (k.x += (dx / (d || 1)) * go), (k.z += (dz / (d || 1)) * go);
        if (d < 0.12 + go) k.way.shift();
        if (!k.way.length && !k.off) this.there(k);
      }
      walk(k, dt);
      if (!to) this.stand(k, dt);
      k.on = !nav.offRoad(k.x, k.z);
      k.y = city.H(k.x, k.z) + (k.on ? 0 : 0.14);
      this.dress(k);
    }
    if (this.step === 'go' && this.who.every((k) => !k.way.length || Math.hypot(k.x - car.x, k.z - car.z) > 60)) this.clear();
  }
  /** With both hands up in front, holding something, or as anybody walks. */
  hold(k, on) {
    const { folk, g: { people } } = this.st;
    if (!!k.held === on) return;
    k.held = on;
    if (on) people.actors = people.actors.filter((q) => q !== k), folk.hold.who.add(k);
    else folk.hold.who.delete(k), people.actors.push(k);
  }
  clear() {
    const { people } = this.g;
    if (this.who.length) (this.came = this.st.t), (this.st.visited = this.st.t - (this.reached ? 0 : ALONE - AGAIN)); // now it is somebody else's turn
    for (const k of this.who) this.st.folk.hold.who.delete(k);
    people.actors = people.actors.filter((q) => !this.who.includes(q));
    (this.who = []), (this.step = null), (this.wait = 5);
  }
}
