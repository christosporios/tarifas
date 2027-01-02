// Fictional prices in game euros. The map and the traffic lights supply the rules.
export const RULES = {
  speed: { label: 'Υπέρβαση ορίου', fine: 10 },
  red: { label: 'Κόκκινο φανάρι', fine: 15 },
  wrong: { label: 'Ανάποδα σε μονόδρομο', fine: 12 },
  crash: { label: 'Πρόκληση σύγκρουσης', fine: 20 },
  refusal: { label: 'Αγνόηση σήματος στάσης', fine: 20 },
};
export const TIMES = { order: 8, chase: 12, ticket: 6 };
const FREE_KEY = 'tarifas-free-patrol-v1';
const cents = cash => Math.round(cash * 100);
const speed = car => Math.hypot(car.v, car.side || 0);
const onStreet = e => e.cls <= 5;

// The rest of the game assumes cash is never negative (petrol, purchases,
// checkpoints). Keep any unpaid amount alongside the case in the same save.
export class ShiftAccount {
  constructor(fares) {
    this.fares = fares;
    this.road = fares.road ??= {};
  }
  get money() { return this.fares.money - (this.road.debt || 0); }
  set money(amount) {
    this.fares.money = Math.max(0, amount);
    this.road.debt = Math.max(0, -amount);
  }
  save() { this.fares.save(); }
  earn(amount) { return credit(this, amount); }
}

// Free drive never touches the shift. Only measured, lawful road travel earns credit.
export class FreeAccount {
  constructor(store = localStorage) {
    this.store = store;
    let saved;
    try { saved = JSON.parse(store.getItem(FREE_KEY)); } catch {}
    this.money = saved?.money || 0;
    this.road = saved?.road || {};
    this.metres = saved?.metres || 0;
  }
  save() {
    const { money, road, metres } = this;
    this.store.setItem(FREE_KEY, JSON.stringify({ money, road, metres }));
  }
  travel(m) {
    this.metres += m;
    if (this.metres < 500) return;
    this.metres -= 500;
    this.money = (cents(this.money) + 500) / 100;
    this.save();
  }
}

// Settle in cents. Returning the part used to pay down debt is for the receipt only.
export function credit(account, amount) {
  const before = cents(account.money), earned = cents(amount);
  account.money = (before + earned) / 100;
  return Math.max(0, Math.min(-before, earned)) / 100;
}

export class Patrol {
  constructor(account) {
    this.account = account;
    const { pending } = account.road;
    this.phase = pending?.phase || '';
    this.left = pending?.left ?? TIMES[this.phase] ?? 0;
    this.cool = this.still = this.limit = 0;
    this.clear();
  }
  get active() { return !!this.phase; }
  get holds() { return this.phase === 'brake' || this.phase === 'ticket'; }
  get pending() { return this.account.road.pending; }
  get last() { return this.account.road.tickets?.[0]; }

  keep() {
    if (this.pending) this.pending.left = this.left;
    if (this.pending || this.account.travel) this.account.save();
  }

  clear() {
    this.previous = null;
    this.over = this.wrong = 0;
  }

  // Called before the vehicle integrates. Also stops the brake key selecting
  // reverse while the driver is complying with the order.
  control(car, input) {
    if (!this.active) return;
    input.stay = true;
    if (!this.holds) return;
    Object.assign(input, { gas: 0, steer: 0, brake: 1, hand: false });
    this.before = speed(car);
  }

  // Runs after physics, including collision impulses. Reverse and
  // sliding sideways cannot prolong the stop or release the car early.
  restrain(car, dt) {
    const v = speed(car);
    const cap = this.phase === 'ticket' ? 0 : Math.max(0, (this.before ?? v) - 8.5 * dt);
    if (v > cap) {
      car.v *= cap / v;
      car.side *= cap / v;
    }
    car.braking = true;
    if (speed(car) < .25) car.v = car.side = car.yaw = car.drift = 0;
  }

  change(phase) {
    this.phase = phase;
    this.left = TIMES[phase] || 0;
    if (this.pending) Object.assign(this.pending, { phase, left: this.left });
    this.account.save();
  }

  stop(car) {
    car.v = car.side = car.yaw = car.drift = 0;
    const { account, pending } = this;
    const fine = RULES[pending.rule].fine + (pending.refusal ? RULES.refusal.fine : 0);
    const paid = Math.min(fine * 100, Math.max(0, cents(account.money))) / 100;
    credit(account, -fine);
    const ticket = { ...pending, forced: this.phase === 'brake', fine, paid, balance: account.money };
    delete ticket.phase;
    delete ticket.left;
    // Keep the receipt and drop the pending case in the same storage write.
    account.road.tickets = [ticket, ...(account.road.tickets || [])].slice(0, 5);
    delete account.road.pending;
    this.change('ticket');
    return ticket;
  }

  update(dt, car, nav, time) {
    if (this.holds) this.restrain(car, dt);
    if (this.phase === 'ticket') {
      if ((this.left -= dt) <= 0) {
        this.phase = '';
        this.cool = 5;
        this.clear();
      }
      return;
    }
    if (this.phase === 'brake') {
      if (!speed(car)) return this.stop(car);
      return;
    }
    if (this.active) {
      this.left = Math.max(0, this.left - dt);
      this.still = speed(car) < .45 ? this.still + dt : 0;
      if (this.still >= 1) return this.stop(car);
      if (!this.left && !this.still) {
        if (this.phase === 'order') {
          this.pending.refusal = true;
          this.change('chase');
        } else this.change('brake');
      }
      return;
    }
    const here = nav.under(car, 15, onStreet);
    const e = here && here.d <= here.e.hw + .35 ? here.e : null;
    this.limit = e?.speed || 0;
    const prev = this.previous;
    const moved = prev ? Math.hypot(car.x - prev.x, car.z - prev.z) : 0;
    if (moved > dt * 100 + 1) this.clear(); // map transfer or road recovery
    this.cool = Math.max(0, this.cool - dt);
    const kmh = Math.abs(car.v) * 3.6;
    let rule;
    if (e) {
      const [, , dx, dz] = nav.at(e, here.s, 1);
      const along = dx * Math.cos(car.h) + dz * Math.sin(car.h);
      const dir = along >= 0 ? 1 : -1;
      const line = e.stop?.[dir];
      const front = (dir > 0 ? here.s : e.len - here.s) + (car.len || 4.6) / 2;
      if (line && this.previous?.line === line && prev.front < line.s && front >= line.s &&
          car.v > 0 && Math.abs(along) > .65 && nav.signal(e, dir, time) === 2) rule = 'red';
      if (this.limit !== prev?.limit) this.over = 0;
      this.over = this.limit && kmh > this.limit + 6 ? this.over + dt : 0;
      this.wrong = e.one && along < -.78 && car.v > 3 ? this.wrong + dt : 0;
      if (this.wrong >= 1.4) rule ||= 'wrong';
      if (this.over >= 1) rule ||= 'speed';
      if (this.previous && !rule && !this.cool && !this.wrong && car.v > 0 && this.limit && kmh <= this.limit)
        this.account.travel?.(Math.min(moved, car.v * dt));
      this.previous = { x: car.x, z: car.z, line, front, limit: this.limit };
    } else this.clear();
    if (car.hits?.some(hit => !hit.shoved && !hit.by && (hit.kind === 'car' || hit.kind === 'parked') && hit.own > 5 && hit.force > 5))
      rule ||= 'crash';
    if (rule && !this.cool) {
      this.account.road.pending = { rule, kmh: Math.round(kmh), limit: this.limit, street: nav.names?.[e?.name]?.[0] || '' };
      this.still = 0;
      this.clear();
      this.change('order');
    }
  }
}
