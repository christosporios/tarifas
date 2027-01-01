// The bars of the barriers that src/game/barriers.js knows: they rise for other cars in time, and for our own cab once it has stopped for a ticket or paid. Only those near the cab are there.
import { ROADS } from '#here';
import { beside, comes, CREEPS, laneAt, REACH, SEES, STANDS, stay, THINKS } from '../game/barriers.js';
import { apart } from '../game/decks.js';
import { euro } from '../ui/bits.js';
import { Kit } from './kit.js';

const NEAR = 260, SWIFT = 2.1, UPRIGHT = 1.45, HIGH = 1.1; // metres from the cab, how much of its way a bar makes in a second, how far it turns, and how high it lies

/** A bar of 2.7 metres from its pivot, white with red fields. It lies along +x. */
export function bar() {
  const k = new Kit();
  // as on the airport's own photographs: white, with red fields that end before its edges, and a line of red light under it
  k.box(0.42, 0.2, 0.12, -0.1, -0.1, 0, 0x8b9196), k.box(2.6, 0.11, 0.05, 1.4, -0.055, 0, 0xf3f2ec, { rough: 0.5 }), k.box(0.03, 0.12, 0.06, 2.7, -0.06, 0, 0x23272a), k.box(2.56, 0.018, 0.04, 1.4, -0.075, 0, 0xff3b2e, { rough: 0.4, glow: 0.9 });
  for (let n = 0; n < 4; n++) k.box(0.34, 0.068, 0.056, 0.5 + n * 0.62, -0.034, 0, 0xc8231b, { rough: 0.5, glow: 0.12 });
  return k.done();
}
/** What hangs over each lane of a toll station: a green arrow, or a red cross where the booth is closed. It looks back at whoever comes along +x. */
export function light(open) {
  const k = new Kit(), c = open ? 0x35f06a : 0xff3524, o = { rough: 0.4, glow: 11.2 };
  k.box(0.14, 0.78, 0.78, 0.03, 0, 0, 0x15181a);
  if (open) k.box(0.05, 0.42, 0.11, -0.06, 0.16, 0, c, o), [-1, 1].forEach((s) => [0, 1, 2].forEach((n) => k.box(0.05, 0.13, 0.11, -0.06, -0.24 + n * 0.1, s * n * 0.1, c, o)));
  else for (let n = -3; n <= 3; n++) k.box(0.05, 0.12, 0.12, -0.06, n * 0.085, n * 0.085, c, o), n && k.box(0.05, 0.12, 0.12, -0.06, n * 0.085, -n * 0.085, c, o);
  return k.done();
}
export const barrierModels = () => ({ bar: bar(), tollgo: light(true), tollno: light(false) });

export class Barriers {
  constructor(street) {
    Object.assign(this, { st: street, g: street.g, solid: [], on: new Map(), still: 0, since: null });
    this.all = [...(ROADS.gates || []), ...(ROADS.tolls || [])];
    this.decks = false;
  }
  update(dt, playing) {
    const { car } = this.g;
    this.solid.length = 0;
    for (const g of this.all) {
      const far = Math.hypot(g.at[0] - car.x, g.at[1] - car.z), has = this.on.get(g);
      if (far > NEAR) has && (has.forEach((b) => (this.st.things.drop(b.it), b.sign && this.st.things.drop(b.sign))), this.on.delete(g));
      else this.work(g, has || this.raise(g), dt, playing);
    }
  }
  raise(g) {
    const { things } = this.st, { city } = this.g, a = Math.atan2(g.way[1], g.way[0]), m = (g.lanes[0] + g.lanes.at(-1)) / 2, y = city.H(...g.at) + (g.deck || 0) + HIGH;
    if (g.deck && !g.stands) (g.stands = true), g.walls?.forEach((w) => city.wall([...w, y + 1, y - HIGH - 1])); // those on a bridge: from how low to how high
    const bars = g.lanes.map((l, k) => {
      // two lanes have their bars on the island between them, many have each on the island to the left
      const left = g.toll || l > m, from = g.toll ? l - (g.wide || 3) / 2 + 0.1 : m + (left ? 0.2 : -0.2), h = a + (left ? 1 : -1) * (Math.PI / 2), [c, s] = g.way;
      return { k, t: 0, open: false, paid: false, it: things.put('bar', g.at[0] - s * from, y, g.at[1] + c * from, h, { far: NEAR }) };
    });
    return this.on.set(g, bars), bars;
  }
  /** The sign over a lane says whether its booth is open. */
  sign(g, b, free) {
    if (b.free === free) return;
    const { things } = this.st, [c, s] = g.way, l = g.lanes[b.k];
    if (b.sign) things.drop(b.sign);
    (b.free = free), (b.sign = things.put(free ? 'tollgo' : 'tollno', g.at[0] - c * 7.75 - s * l, this.g.city.H(...g.at) + 6.05, g.at[1] - s * 7.75 + c * l, Math.atan2(s, c), { far: NEAR }));
  }
  work(g, bars, dt, playing) {
    const { car, traffic, others } = this.g, [u, v] = beside(g, car.x, car.z), mine = Math.abs((car.deck || 0) - (g.deck || 0)) < 2.5 ? laneAt(g, v) : -1, along = Math.cos(car.h) * g.way[0] + Math.sin(car.h) * g.way[1] > 0.5, close = u > -80 && u < 30;
    const open = g.toll ? ((this.plaza ??= new Map(this.g.nav.tolls.all.map((t) => [`${t.at}`, t]))).get(`${g.at}`)?.open ?? 99) : 99; // how many of its booths are open
    for (const b of bars) {
      if (g.toll) this.sign(g, b, b.k < open);
      const own = b.k === mine && along && playing;
      if (own && !b.paid) {
        const quick = g.pass?.includes(b.k);
        if (quick && u > -SEES && u < -1 && Math.abs(car.v) < CREEPS) this.lets(g, b);
        else if (!quick && u > -REACH && u < -1 && Math.abs(car.v) < STANDS) (b.stood = (b.stood || 0) + dt) > THINKS && this.lets(g, b);
        else b.stood = 0;
        if (!b.told && g.toll && b.k >= open && u > -60 && u < -REACH) (b.told = true), this.g.hud.toast('Κλειστή λωρίδα: πάρτε μία με πράσινο βέλος', 4);
        if (!quick && !b.told && u > -45 && u < -REACH && !g.toll) (b.told = true), this.g.hud.toast(g.out ? 'Σταματήστε στην μπάρα για την έξοδο' : 'Σταματήστε στην μπάρα και πάρτε εισιτήριο: 10 λεπτά δωρεάν', 5);
        if (u > 1 && u < 6) this.lets(g, b); // behind somebody else through an open bar: the camera has read the plate all the same
      }
      if (b.paid && (u > 4.5 || u < -60 || b.k !== mine)) b.paid = b.told = false, (b.stood = 0);
      b.open = b.paid || (close || this.st.frame % 6 === 0 ? [...traffic.cars, ...others.near].some((c) => c !== car && comes(g, b.k, c, apart(c, g), g.toll && !g.pass.includes(b.k))) : b.open);
      const to = b.open ? 1 : 0;
      if (b.t !== to) (b.t = to > b.t ? Math.min(1, b.t + dt * SWIFT) : Math.max(0, b.t - dt * SWIFT * 0.7)), (b.it.p = b.t * b.t * (3 - 2 * b.t) * UPRIGHT), this.st.things.set(b.it);
      if (b.t < 0.45 && close && u < 1.4) { const [c, s] = g.way, l = g.lanes[b.k]; this.solid.push({ x: g.at[0] - s * l, z: g.at[1] + c * l, h: Math.atan2(c, -s), len: 2.7, hw: 0.05, v: 0, deck: g.deck || 0, is: 'wall', bar: own ? -u : -1 }); }
    }
  }
  /** The bar goes up: with a ticket, for what the stay has cost, or for the toll. */
  lets(g, b) {
    const { fares, hud, clock, record } = this.g;
    b.paid = true;
    if (g.toll) return fares.toll(g.toll);
    if (g.taxi) return hud.toast('Λωρίδα ταξί: περάστε χωρίς εισιτήριο', 3);
    if (!g.out) return (this.since = clock.now), hud.toast('Εισιτήριο πάρθηκε. Έως 10 λεπτά δωρεάν', 4);
    const euros = this.since === null ? 0 : stay(clock.now - this.since);
    record.note('gate', { euros, ...(this.since !== null && { secs: Math.round((clock.now - this.since) / 1000) }) });
    this.since = null;
    euros ? fares.spend(euros, `Στάθμευση στο αεροδρόμιο: −${euro(euros)}`) : hud.toast('Κάτω από 10 λεπτά: δωρεάν. Καλό δρόμο', 4);
  }
}
