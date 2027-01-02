// The bars of the barriers that src/game/barriers.js knows: they rise for other cars in time, and for our own cab once it has stopped for a ticket or paid. Only those near the cab are there.
import { ROADS } from '#here';
import { beside, CREEPS, laneAt, lifts, REACH, SEES, STANDS, stay, THINKS } from '../game/barriers.js';
import { look } from '../actors/people.js';
import { castFor } from '../game/audio.js';
import { bought, PRICES } from '../game/bought.js';
import { says } from '../game/cashiers.js';
import { apart } from '../game/decks.js';
import { euro } from '../ui/bits.js';
import { Kit } from './kit.js';

const RINGS = 7; // seconds before the bar for those with a transponder until somebody answers a driver without one: nobody stands there for good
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
const BOOTH = 1.9, SEAT = 0.8, GREETS = 2.4; // metres from the middle of a booth to its bar, and how high they sit; seconds that they wave
/** What stands in an open booth, as seen from the cab on its right: a till, and what makes eight hours shorter. +x is where the cabs stop, and y 0 the road. n: which of them. */
export function desk(n) {
  const k = new Kit(), dark = { rough: 0.5 };
  k.box(0.34, 0.03, 1.9, 0.3, 1.12, 0, 0xd8d4c8).box(0.5, 0.02, 0.9, -0.02, 2.17, 0, 0xfff1d0, { rough: 0.5, glow: 6 }); // the counter, and the light in the ceiling
  k.at(0.24, 1.15, -0.62, 0, 0.5).box(0.05, 0.26, 0.34, 0, 0.05, 0, 0x22262a, dark).box(0.02, 0.2, 0.28, -0.032, 0.08, 0, 0x7fc7ff, { rough: 0.4, glow: 2 }).box(0.06, 0.06, 0.06, 0, 0, 0, 0x22262a, dark), (k.m = null);
  k.box(0.26, 0.09, 0.3, 0.28, 1.15, -0.22, 0x3a3f45, dark);
  if (n === 0) k.tube([0.34, 1.15, 0.42], [0.34, 1.33, 0.42], 0.033, 0.04, 0x8a5a34, { rough: 0.3 }, 10).tube([0.34, 1.31, 0.42], [0.34, 1.35, 0.42], 0.04, 0.041, 0xf2e6cf, {}, 10).tube([0.34, 1.33, 0.42], [0.36, 1.46, 0.43], 0.005, 0.005, 0xd02a2a, {}, 5); // a frappé
  if (n === 1) { k.tube([0.32, 1.15, 0.45], [0.32, 1.29, 0.45], 0.05, 0.07, 0xb5562f, {}, 8); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.05 + (i % 3) * 0.035; k.tube([0.32, 1.28, 0.45], [0.32 + Math.cos(a) * r, 1.44 + (i % 4) * 0.04, 0.45 + Math.sin(a) * r], 0.012, 0.022, i % 2 ? 0x3f8a3a : 0x2f6f33, {}, 4); } } // basil in a pot
  if (n === 2) { k.box(0.09, 0.03, 0.09, 0.32, 1.15, 0.45, 0xe9e6dc).tube([0.32, 1.17, 0.45], [0.32, 1.36, 0.45], 0.012, 0.012, 0xe9e6dc, {}, 6).tube([0.3, 1.42, 0.45], [0.33, 1.42, 0.45], 0.11, 0.11, 0x9fb7c4, { rough: 0.4 }, 14).tube([0.335, 1.42, 0.45], [0.345, 1.42, 0.45], 0.025, 0.025, 0xd02a2a, {}, 8); } // a fan
  if (n === 3) { k.box(0.1, 0.16, 0.26, 0.32, 1.15, 0.45, 0xa23b2a, dark).box(0.01, 0.1, 0.1, 0.374, 1.18, 0.39, 0x1b1d1f).box(0.01, 0.05, 0.09, 0.374, 1.22, 0.51, 0xf2e2a8, { glow: 1.5 }).tube([0.3, 1.31, 0.36], [0.28, 1.6, 0.3], 0.004, 0.004, 0xb9bec2, {}, 4); } // a wireless
  return k.done();
}
/** The blind of a booth that is closed. */
export function blind() {
  const k = new Kit();
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) k.box(0.02, 0.1, 2.3, s * 0.45, 1.16 + i * 0.112, 0, i % 2 ? 0xc9ccc8 : 0xb7bbb8);
  return k.done();
}
const VESTS = [0xe06a1b, 0x1d7a4c, 0x23406e, 0xc9d437];
export const barrierModels = () => ({ ...Object.fromEntries([0, 1, 2, 3].map((n) => ['till' + n, desk(n)])), blind: blind(), bar: bar(), tollgo: light(true), tollno: light(false) });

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
      if (far > NEAR) has && (has.forEach((b) => (this.st.things.drop(b.it), b.sign && this.st.things.drop(b.sign), this.empties(b))), this.on.delete(g));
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
  /** Who sits in the booth on the left of a lane where one pays, as long as it is open. */
  staffs(g, b, free) {
    if (b.staffed === free || g.pass.includes(b.k)) return;
    this.empties(b), (b.staffed = free);
    const { things, folk } = this.st, [c, s] = g.way, l = g.lanes[b.k] - g.wide / 2, x = g.at[0] - c * BOOTH - s * l, z = g.at[1] - s * BOOTH + c * l, y = this.g.city.H(...g.at), h = Math.atan2(c, -s);
    b.till = things.put(free ? 'till' + ((b.k * 7 + Math.round(Math.abs(g.at[0]))) % 4) : 'blind', x, y, z, h, { far: 120 });
    if (!free) return;
    const who = look();
    who.top.set(VESTS[(b.k + Math.round(Math.abs(g.at[1]))) % VESTS.length]), (who.kind[1] = 0);
    b.voice = castFor({ look: who });
    b.who = folk.add('sit', x + s * 0.16, y + SEAT, z - c * 0.16, h, { look: who, talk: 0.02 });
  }
  empties(b) {
    if (b.till) this.st.things.drop(b.till);
    if (b.who) this.st.folk.drop(b.who);
    b.till = b.who = null;
  }
  /** They have the money, wave, and say something. Not into the words of the passenger, and nobody hears it through a closed lane. */
  thanks(b) {
    const { fares, hud, clock, sound } = this.g;
    if (!b.who) return;
    b.waves = GREETS, (b.who.wave = 1);
    if (fares.talk.busy || fares.asking || fares.hush > 0.6) return;
    const line = says({ hour: clock.hour, passenger: fares.state === 'ride' });
    sound.say(line, b.voice, true), hud.subtitle(line, 'Στο ταμείο'), (fares.hush = Math.max(fares.hush, 1.1 + line.length * 0.066));
  }
  work(g, bars, dt, playing) {
    const { car, traffic, others } = this.g, [u, v] = beside(g, car.x, car.z), mine = Math.abs((car.deck || 0) - (g.deck || 0)) < 2.5 ? laneAt(g, v) : -1, along = Math.cos(car.h) * g.way[0] + Math.sin(car.h) * g.way[1] > 0.5, close = u > -80 && u < 30;
    const open = g.toll ? ((this.plaza ??= new Map(this.g.nav.tolls.all.map((t) => [`${t.at}`, t]))).get(`${g.at}`)?.open ?? 99) : 99; // how many of its booths are open
    for (const b of bars) {
      if (g.toll) this.sign(g, b, b.k < open), this.staffs(g, b, b.k < open);
      if (b.waves > 0 && (b.waves -= dt) <= 0 && b.who) b.who.wave = 0;
      const own = b.k === mine && along && playing;
      if (own && !b.paid) {
        const fast = g.pass?.includes(b.k), quick = fast && bought.has.has('epass'), lost = fast && !quick; // lost: in a lane for those with a transponder, and without one
        if (quick && u > -SEES && u < -1 && Math.abs(car.v) < CREEPS) this.lets(g, b);
        else if (!quick && u > -REACH && u < -1 && Math.abs(car.v) < STANDS) (b.stood = (b.stood || 0) + dt) > (lost ? RINGS : THINKS) && this.lets(g, b, lost);
        else b.stood = 0;
        if (!b.told && g.toll && b.k >= open && u > -60 && u < -REACH) (b.told = true), this.g.hud.toast('Κλειστή λωρίδα: πάρτε μία με πράσινο βέλος', 4);
        if (lost && !b.told && u > -75 && u < -REACH) (b.told = true), this.g.hud.toast(`Μόνο για e-PASS. Πάρτε λωρίδα με ταμείο δεξιά. e-PASS έχει το γκαράζ, ${PRICES.epass} €`, 5);
        if (!quick && !b.told && u > -45 && u < -REACH && !g.toll) (b.told = true), this.g.hud.toast(g.out ? 'Σταματήστε στην μπάρα για την έξοδο' : 'Σταματήστε στην μπάρα και πάρτε εισιτήριο: 10 λεπτά δωρεάν', 5);
        if (u > 1 && u < 6) this.lets(g, b); // behind somebody else through an open bar: the camera has read the plate all the same
      }
      if (b.paid && (u > 4.5 || u < -60 || b.k !== mine)) b.paid = b.told = false, (b.stood = 0);
      b.open = b.paid || (close || this.st.frame % 6 === 0 ? lifts(g, b.k, [...traffic.cars, ...others.near].filter((c) => c !== car), (c) => apart(c, g), g.toll && !g.pass.includes(b.k), own ? u : null) : b.open);
      const to = b.open ? 1 : 0;
      if (b.t !== to) (b.t = to > b.t ? Math.min(1, b.t + dt * SWIFT) : Math.max(0, b.t - dt * SWIFT * 0.7)), (b.it.p = b.t * b.t * (3 - 2 * b.t) * UPRIGHT), this.st.things.set(b.it);
      if (b.t < 0.45 && close && u < 1.4) { const [c, s] = g.way, l = g.lanes[b.k]; this.solid.push({ x: g.at[0] - s * l, z: g.at[1] + c * l, h: Math.atan2(c, -s), len: 2.7, hw: 0.05, v: 0, deck: g.deck || 0, is: 'wall', bar: own ? -u : -1 }); }
    }
  }
  /** The bar goes up: with a ticket, for what the stay has cost, or for the toll. */
  lets(g, b, rang) {
    const { fares, hud, clock, record } = this.g;
    b.paid = true;
    if (g.toll) return fares.toll(g.toll), rang ? hud.toast('Σας άνοιξαν από το θυροτηλέφωνο. Την άλλη φορά από ταμείο', 5) : this.thanks(b);
    if (g.taxi) return hud.toast('Λωρίδα ταξί: περάστε χωρίς εισιτήριο', 3);
    if (!g.out) return (this.since = clock.now), hud.toast('Εισιτήριο πάρθηκε. Έως 10 λεπτά δωρεάν', 4);
    const euros = this.since === null ? 0 : stay(clock.now - this.since);
    record.note('gate', { euros, ...(this.since !== null && { secs: Math.round((clock.now - this.since) / 1000) }) });
    this.since = null;
    euros ? fares.spend(euros, `Στάθμευση στο αεροδρόμιο: −${euro(euros)}`) : hud.toast('Κάτω από 10 λεπτά: δωρεάν. Καλό δρόμο', 4);
  }
}
