// How long somebody in the queue will probably wait. We know how long everybody at the wheel has been driving, and how long past shifts were:
// the rest is played out a few hundred times. Those who get in from the queue stop again as well, so also the thirtieth in line gets an answer.
export type Eta = [from: number, to: number]; // minutes, in steps of 5. from is 0: in less than `to`

export const ENOUGH = 200; // past shifts, or we say nothing
const TRIES = 400, WORK = 80_000, STEP = 5; // with more than 200 in the queue there are fewer tries, so that it never takes longer
const SURE = 0.2; // this many of the tries end before the first number, and as many after the second
const WIDE = 2.5; // the second number is at most this many times the first, or it says nothing
const FEW = 20; // shifts longer than this one, to go by them

/** driving: minutes each one has been at it, those with an offer included. places: length of the queue. shifts: minutes, in any order. */
export function etas(driving: number[], places: number, licences: number, shifts: number[], chance = Math.random): (Eta | null)[] {
  if (shifts.length < ENOUGH || !driving.length) return Array(places).fill(null);
  const l = [...shifts].sort((a, b) => a - b), n = l.length, long = l.slice(Math.floor(n * 0.9)), tail = Math.max(1, long.reduce((s, m) => s + m - long[0], 0) / long.length);
  const after = (m: number) => {
    let a = 0, b = n;
    while (a < b) l[(a + b) >> 1] > m ? (b = (a + b) >> 1) : (a = ((a + b) >> 1) + 1);
    return a;
  };
  const from = driving.map(after), over = Math.max(0, driving.length - licences); // these stop without leaving a licence behind
  const tries = Math.min(TRIES, Math.ceil(WORK / places)), times = Array.from({ length: places }, () => new Float64Array(tries));
  for (let k = 0; k < tries; k++) {
    const ends = driving.map((m, i) => (n - from[i] >= FEW ? l[from[i] + Math.floor(chance() * (n - from[i]))] - m : -Math.log(1 - chance()) * tail));
    ends.sort((a, b) => a - b).splice(0, over);
    for (let p = 0; p < places; p++) {
      let first = 0;
      for (let i = 1; i < ends.length; i++) if (ends[i] < ends[first]) first = i;
      times[p][k] = ends[first];
      ends[first] += l[Math.floor(chance() * n)];
    }
  }
  return times.map((t) => (t.sort(), range(t[Math.floor(tries * SURE)], t[Math.floor(tries * (1 - SURE))])));
}
function range(a: number, b: number): Eta | null {
  const to = Math.max(STEP, Math.ceil(b / STEP) * STEP), from = Math.floor(a / STEP) * STEP;
  if (to <= 2 * STEP && from === 0) return [0, to];
  return from === 0 || b > WIDE * a ? null : [from, to];
}

// Where many drive with a pass that is not how it goes: they get in past the queue, and the next licence that comes free is one that they have taken. On 29 Dec 2026 the first Athens, where six in ten had one, kept 30 % of what it promised, and half of its queue waited for over 28 minutes.
// So once a queue has moved for a while we go by how it moves, whatever the reason, and by the rest above only until then.
const SPAN = 40; // minutes that we look back
const SEEN = 10, TAKEN = 8; // minutes with a queue, and how many of it have got in: with less we do not know how it moves
const DRIFT = 0.15; // the next hour is not like the last one: so much more may go wrong, and twice that for whoever still has an hour to go
const Z = 0.84; // a fifth of a bell curve is further out than this on either side, as with SURE
/** Minutes after which somebody has made up their mind to wait. On 30 Dec 2026 three in four of those who gave up did so in their first minute, and one in twenty after ten. Until that day all of them counted alike, as if those who had long been standing
    went away as fast: in the first Athens, where about fifty waited, it said 10 to 20 minutes and it took 25. The city sees somebody go a minute later than they do (T.lost in city.ts). */
export const FRESH = 3;
/** What happened in one minute: for how much of it there was a queue, how many of it got in, how many went away without (less those who came back to a place ahead of others), and how long all of it waited together, in minutes. These two only of those who had stood there for FRESH minutes.
    came: how many are new, and gone: how many went away sooner than that. */
export type Minute = { at: number; open: number; in: number; left: number; waited: number; came: number; gone: number };

/** How the queue moves. */
export class Pace {
  private list: Minute[] = [];
  add(now: number, what: Omit<Minute, 'at'>) {
    const at = Math.floor(now / 60_000), last = this.list.at(-1);
    if (last?.at === at) (last.open += what.open), (last.in += what.in), (last.left += what.left), (last.waited += what.waited), (last.came += what.came), (last.gone += what.gone);
    else this.list = [...this.list.filter((m) => m.at > at - SPAN), { at, ...what }];
  }
  /** From here on it moves differently: an admin has changed the number of licences. */
  clear() {
    this.list = [];
  }
  save = () => this.list;
  load(list: Minute[] = []) {
    this.list = list.filter((m) => m.came !== undefined); // the version before this one counted all who left alike
  }
  /** For each place in the queue, or null as long as we do not know enough. stood: how many minutes each of them has been there, the first in line first. */
  etas(now: number, stood: number[]): (Eta | null)[] | null {
    const sum = { open: 0, in: 0, left: 0, waited: 0, came: 0, gone: 0 };
    for (const m of this.list) if (m.at > now / 60_000 - SPAN) for (const k in sum) sum[k as keyof typeof sum] += m[k as keyof typeof sum];
    if (sum.open < SEEN || sum.in < TAKEN) return null;
    const rate = sum.in / sum.open, tired = Math.max(0, sum.left) / Math.max(1, sum.waited), stay = 1 - Math.min(1, sum.gone / Math.max(1, sum.came)), all: (Eta | null)[] = [];
    // whoever stands behind `ahead` others has one step more to go than those are, and the more there are ahead the more of them give up. Of those who are new only some will stay
    let ahead = 0, mean = 0, spread = 0;
    for (const m of stood) {
      const step = 1 / (rate + tired * ahead), to = mean + step, off = Math.exp(Z * Math.sqrt(Math.log(1 + (spread + step ** 2) / to ** 2 + 1 / sum.in + (DRIFT * (1 + to / 60)) ** 2)));
      all.push(range(to / off, to * off));
      const counts = m < FRESH ? stay : 1;
      (ahead += counts), (mean += step * counts), (spread += step ** 2 * counts);
    }
    return all;
  }
}
/** Was it right? */
export const kept = ([from, to]: Eta, minutes: number) => minutes >= from && minutes <= to;
