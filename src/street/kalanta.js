// Two or three children with a triangle. While the cab stands still and nobody has anything important to say they run up to the driver's
// window: «Να τα πούμε;». Yes costs a coin. They belong to this cab alone, like the people who hail it; what they sing follows the city's date.
import { sink, walk } from '../actors/gait.js';
import { look } from '../actors/people.js';
import { beware, COIN, lasts, may, mouth, SAY, SONGS, sung } from '../game/carols.js';
import { carol } from '../game/season.js';

const STORE = 'tarifas-kalanta', RUN = 2.5, PATIENCE = 11; // m/s; seconds until they give up
const WINDOW = [[1.1, -1.45], [1.9, -1.5], [2.6, -1.85]]; // where they stand: metres ahead of the middle of the cab and to its right. The triangle is seen past the wing mirror without turning the head
const COATS = [0xb3261e, 0x1e5fa8, 0xd8a31f, 0x2f7d4f, 0x7a3f8c, 0xd9652b], CAPS = 0.92; // how tall the cap sits, of a child
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const VOWEL = { a: [1000, 1650, 3500], e: [690, 2450, 3500], i: [410, 2950, 3900], o: [620, 1180, 3300], u: [450, 1020, 3200] }; // of small mouths

export class Kalanta {
  constructor(street, xmas) {
    const { g } = street, { people } = g;
    Object.assign(this, { st: street, xmas, g, kids: [], step: null, still: 0, shift: 0, wait: 0, t: 0, tries: 0 });
    this.last = +localStorage.getItem(STORE) || 0;
    // whoever drives by stops for them as for anybody else on the road
    g.traffic.people = { get walkers() { return kids().length ? [...people.walkers, ...kids()] : people.walkers; } };
    const kids = () => this.kids;
  }
  get facts() {
    const { car, fares, hud, map, weather, clock, cabin, nav } = this.g, { first } = fares.g, R = fares.ride, T = fares.talk, at = (p) => Math.hypot(p.x - car.x, p.z - car.z);
    return {
      carol: carol(clock.now), hour: clock.hour, rain: weather.rain, still: this.still, since: Math.abs(clock.now - this.last) / 1000, shift: this.shift, done: fares.done, learning: !!first?.on,
      busy: hud.busy || map.open || T.busy || !!fares.asking || !!fares.queue.length || fares.hush > -0.5 || !!R?.waiting || fares.turning || !!cabin.smoker?.on || !!cabin.crosser?.on || !!this.st.police?.holds || !!(nav.shut.on.length && nav.shut.has(nav.nearest(car.x, car.z, 20)?.e)), // nor against the drum of a march
      state: fares.state, ride: R?.t ?? 0, left: R ? Math.min(at(R.dest), Math.hypot(R.dest.px - car.x, R.dest.pz - car.z)) : 1e9, hailer: Math.min(1e9, ...fares.hail.map(at)),
    };
  }

  update(dt, playing) {
    const { car } = this.g, v = Math.abs(car.v);
    this.still = playing && v < 0.35 ? this.still + dt : 0;
    if (playing) this.shift += dt;
    if (this.step) this.play(dt, v, playing);
    else if (playing && (this.wait -= dt) < 0 && !may(this.facts)) this.come();
    this.move(dt);
  }

  // ---------------------------------------------------------------- the visit
  /** A place beside the cab, u metres ahead and v to the right. */
  at(u, v) {
    const { car } = this.g, c = Math.cos(car.h), s = Math.sin(car.h);
    return [car.x + c * u - s * v, car.z + s * u + c * v];
  }
  /** Can a child stand there? */
  free(x, z) {
    const { traffic, others } = this.g;
    for (const o of [...traffic.cars, ...others.solid]) {
      const dx = x - o.x, dz = z - o.z, c = Math.cos(o.h), s = Math.sin(o.h);
      if (Math.abs(dx * c + dz * s) < (o.len ?? 4.6) / 2 + 0.35 && Math.abs(dz * c - dx * s) < (o.hw ?? 0.95) + 0.35) return false;
    }
    return this.st.places.clear(x, z, 0.22, 0.3);
  }
  /** From behind the driver's back along the nearest pavement and over to the window: on the left, or else round the bonnet or the boot. If the
   *  traffic leaves no room there and the kerb is close, they stay on it and sing through the other window. */
  way(n = this.tries++) {
    const { nav } = this.g, kerb = (k) => { let d = 1.6; while (d < 13 && !(nav.offRoad(...this.at(1.7, k * d)) && nav.offRoad(...this.at(-6, k * d)))) d += 0.45; return d; };
    // trees, signs and railings stand about: each time another line along the pavement is tried
    const left = kerb(-1), right = kerb(1), v = [0.5, 1.3, 2.1][n % 3], from = [-10, -7, -5][Math.floor(n / 3) % 3], ways = [], add = (slots, ...way) => ways.push([slots, way]);
    if (left < 13) add(WINDOW, [from, -Math.max(2.1, left + v)], [1.7, -Math.max(2.1, left + v)]);
    if (right < 13) for (const u of [3.9, 3.3, -3.4, -4.4]) if (u > from) add(WINDOW, [from, right + v], [u, right + v], [u, -1.7]);
    if (right < 3.4) add([[2.2, right + 0.1], [2.95, right + 0.2], [3.6, right + 0.35]], [from, right + v + 0.2], [1.6, right + v + 0.2]);
    for (const [slots, way] of ways) {
      const at = [...way, slots[0]].map((p) => this.at(...p)), to = slots.map((p) => this.at(...p));
      if (to.every((p) => this.free(...p)) && at.every((p, i) => !i || this.along(at[i - 1], p)) && this.calm(at.slice(1))) return { way: at.slice(0, -1), to };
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
  along([x0, z0], [x1, z1]) {
    const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.7);
    for (let j = 0; j <= n; j++) if (!this.free(x0 + ((x1 - x0) * j) / n, z0 + ((z1 - z0) * j) / n)) return false;
    return true;
  }
  come() {
    const found = this.way();
    this.wait = found ? 0 : 0.25; // no room now
    if (!found) return;
    const { way, to } = found, n = this.xmas.few ? 2 : 3, { things } = this.xmas;
    this.remember();
    for (let i = 0; i < n; i++) {
      const slot = to[i], [x, z] = this.back(way, i * 1.1), l = look();
      l.size = 0.64 + 0.09 * Math.random() + (i === 1 ? 0.06 : 0), l.kind[3] = i === 2 ? 1 : pick([0, 0, 4]), l.kind[2] = 0, l.top.set(COATS[(i * 2 + Math.floor(Math.random() * 6)) % 6]);
      const kid = { x, z, h: 0, look: l, phase: i * 2, stride: 0, wave: 0, umbrella: false, v: 0, on: false, way: [...way.slice(1), slot], home: [...way].reverse(), first: i === 0 };
      kid.cap = things.put('cap', x, -50, z, 0, { s: l.size, far: 60 });
      if (kid.first) kid.iron = things.put('triangle', x, -50, z, 0, { s: 1, far: 40 });
      this.kids.push(kid), this.g.people.actors.push(kid);
    }
    this.go('come');
  }
  back([[x0, z0], [x1, z1]], d) { const l = Math.hypot(x1 - x0, z1 - z0) || 1; return [x0 - ((x1 - x0) / l) * d, z0 - ((z1 - z0) / l) * d]; }
  remember() { localStorage.setItem(STORE, String(Math.round((this.last = this.g.clock.now)))); }
  go(step) { (this.step = step), (this.t = 0); }

  play(dt, v, playing) {
    const { fares, hud } = this.g, S = this.step;
    this.t += dt;
    if (S === 'come' || S === 'ask' || S === 'sing') {
      const drove = v > 0.9, stop = drove || !playing || fares.state === 'boarding' || fares.state === 'paying' || fares.state === 'leaving';
      if (stop) return this.hush(), S !== 'come' && drove && this.say('left'), S === 'sing' ? this.note({ yes: true, left: true }) : S === 'ask' && drove && this.note({ yes: false, left: true }), this.leave();
      if (S !== 'come') fares.hush = Math.max(fares.hush, 0.6); // the passenger listens as well
    }
    if (S === 'come' && (this.kids.every((k) => !k.way.length) || this.t > 16)) {
      if (this.t > 16 || this.g.fares.talk.busy) return this.leave();
      this.say('ask'), this.go('ask');
      hud.choices([['Πείτε τα!'], ['Όχι τώρα']]);
    } else if (S === 'ask' && this.t > PATIENCE) this.answer(1, true);
    else if (S === 'sing') {
      // by the same time as the sound, which does not wait for a slow machine
      const { words, quaver } = this.song, t = (performance.now() - this.began) / 1000, line = words.findLastIndex(([at]) => at * quaver <= t);
      if (line > this.line) this.line = line, hud.subtitle(`♪ ${words[line][1].replace(/,$/, '')} ♪`, 'Τα παιδιά', (line + 1 < words.length ? words[line + 1][0] * quaver : lasts(this.song)) - words[line][0] * quaver + 0.5);
      if (t > lasts(this.song) + 0.7) this.paid();
    } else if (S === 'bye' && this.t > 2.6 && (this.t > 10 || v > 0.9 || this.calm(this.kids[0].home))) this.leave();
  }
  /** The driver's answer; true if it was for them. late: there was none. */
  answer(i, late) {
    if (this.step !== 'ask') return false;
    this.g.hud.choices(null);
    if (i) return this.say('no'), this.note({ yes: false, ...(late && { late }) }), this.go('bye'), true;
    this.song = SONGS[carol(this.g.clock.now)] || SONGS.birth;
    (this.line = -1), (this.began = performance.now());
    this.sing();
    return this.go('sing'), true;
  }
  /** Coins come out of what this driver has earned; the city's books hold rides only, so nothing there has to be put right. */
  paid() {
    const { fares, hud } = this.g, coin = fares.money >= COIN ? COIN : 0;
    if (coin) (fares.money -= coin), fares.save(), hud.stats(fares), hud.toast(`Κάλαντα: −${coin} €`), this.clink();
    this.say(coin ? 'thanks' : 'free');
    this.note({ yes: true, coin });
    this.go('bye');
  }
  note(what) { this.g.record.note('kalanta', what); }
  say(what) {
    const line = pick(SAY[what]), { sound, hud } = this.g;
    hud.subtitle(line, 'Τα παιδιά');
    if (!sound.listening) sound.say(line, 'kids', 'soft');
  }
  /** Back the way they came, and on along the pavement for as long as there is room: nobody should vanish next to the cab. */
  leave() {
    if (this.step === 'ask') this.g.hud.choices(null);
    const [near, far] = this.kids[0].home.slice(-2);
    let d = 9;
    while (d > 0 && !this.along(far, this.back([far, near], d))) d -= 1.5;
    for (const k of this.kids) this.hold(k, false), (k.way = [...k.home, this.back([far, near], d)]), (k.off = true);
    this.go('go');
  }

  // ---------------------------------------------------------------- on their feet
  move(dt) {
    if (!this.kids.length) return;
    const { car, nav, city } = this.g, c = Math.cos(car.h), s = Math.sin(car.h);
    for (const k of this.kids) {
      const { wait, push } = beware((k.x - car.x) * c + (k.z - car.z) * s, (k.z - car.z) * c - (k.x - car.x) * s, car.v, dt);
      (k.x -= s * push), (k.z += c * push);
      const to = wait && k.off ? null : k.way[0], dx = to ? to[0] - k.x : car.x + c * -0.2 + s * 0.4 - k.x, dz = to ? to[1] - k.z : car.z + s * -0.2 - c * 0.4 - k.z, d = Math.hypot(dx, dz), want = to ? RUN : 0;
      k.v += (want - k.v) * Math.min(1, dt * 7);
      const th = Math.atan2(dz, dx) - k.h, turn = Math.atan2(Math.sin(th), Math.cos(th));
      if (d > 0.05) k.h += turn * Math.min(1, dt * 9);
      if (to) {
        const go = push ? 0 : Math.min(d, k.v * dt);
        (k.x += (dx / (d || 1)) * go), (k.z += (dz / (d || 1)) * go);
        if (d < 0.12 + go) k.way.shift();
        if (!k.way.length && !k.off && k.first) this.hold(k, true);
      }
      walk(k, dt);
      if (this.step === 'sing' && !to) (k.reach = 0), (k.phase += dt * 7.4), (k.stride += (0.3 - k.stride) * Math.min(1, dt * 8)); // from one foot to the other, it is cold
      k.on = !nav.offRoad(k.x, k.z);
      k.y = city.H(k.x, k.z) + (k.on ? 0 : 0.14);
      this.dress(k);
    }
    if (this.step === 'go' && this.kids.every((k) => !k.way.length || Math.hypot(k.x - car.x, k.z - car.z) > 60)) this.clear();
  }
  /** The first one stands with both hands up: the triangle, and what one beats it with. */
  hold(k, on) {
    const { folk, g: { people } } = this.st;
    if (!!k.held === on) return;
    k.held = on;
    if (on) people.actors = people.actors.filter((q) => q !== k), folk.hold.who.add(k);
    else folk.hold.who.delete(k), people.actors.push(k);
  }
  dress(k) {
    const { things } = this.xmas, c = Math.cos(k.h), s = Math.sin(k.h), z = k.look.size;
    if (k.cap) Object.assign(k.cap, { x: k.x, y: k.y + (1.705 + sink(k)) * z, z: k.z, h: k.h }), things.set(k.cap);
    if (!k.iron) return;
    const [u, v, y] = k.held ? [0.45, -0.1, 1.24] : [0.06, -0.25, 0.8];
    Object.assign(k.iron, { x: k.x + (c * u - s * v) * z, y: k.y + (y + sink(k)) * z, z: k.z + (s * u + c * v) * z, h: k.h + 0.5, r: this.step === 'sing' ? 0.22 * Math.sin(this.t * 14) : 0 }), things.set(k.iron);
  }
  clear() {
    const { people } = this.g;
    for (const k of this.kids) this.st.folk.hold.who.delete(k), this.xmas.things.drop(k.cap), this.xmas.things.drop(k.iron);
    people.actors = people.actors.filter((q) => !this.kids.includes(q));
    (this.kids = []), (this.step = null), (this.wait = 5);
  }

  // ---------------------------------------------------------------- what is heard
  /** Three small voices, never quite together, and the triangle on every crotchet. */
  sing() {
    const { x, z } = this.kids[0], { sounds } = this.st, { song } = this;
    sounds.once(x, z, 0.5, (A, t, out) => {
      this.out = out;
      carolInto(A, t + 0.15, out, song, sounds, this.kids.length);
    }, 7);
  }
  hush() {
    const { out } = this;
    if (out) out.gain.setTargetAtTime(0, out.context.currentTime, 0.09), (this.out = null);
  }
  clink() { const { x, z } = this.kids[0]; this.st.sounds.once(x, z, 0.12, (A, t, o) => { for (const [k, f] of [[0, 3900], [0.09, 5200], [0.21, 4400]]) this.st.sounds.note(A, t + k, o, f, 0.3, 0.5), this.st.sounds.note(A, t + k, o, f * 1.51, 0.18, 0.3); }, 6); }
}

/** The song on an audio context: S lends its two instruments, a note and a puff of air. */
export function carolInto(A, t0, out, song, S, voices = 3) {
  const list = sung(song), end = t0 + lasts(song);
  for (let j = 0; j < voices; j++) {
    const o = A.createOscillator(), e = A.createGain(), late = [0, 0.022, 0.041][j], off = [1, 1.006, 0.993][j], sway = A.createOscillator(), depth = A.createGain();
    o.type = 'sawtooth', e.gain.value = 0;
    (sway.frequency.value = 5.1 + j * 0.45), (depth.gain.value = 3.2), sway.connect(depth).connect(o.frequency);
    const form = [0, 1, 2].map((i) => {
      const f = A.createBiquadFilter(), g = A.createGain();
      (f.type = 'bandpass'), (f.Q.value = [6, 11, 12][i]), (g.gain.value = [1.5, 1.1, 0.5][i] * (0.42 - j * 0.04));
      o.connect(f).connect(g).connect(e);
      return f;
    });
    e.connect(out);
    list.forEach(({ s, t, d, f }, n) => {
      const T = t0 + t + late, { vowel, hiss } = mouth(s), next = list[n + 1], gap = next ? next.t - t - d : 1;
      form.forEach((b, i) => b.frequency.setTargetAtTime(VOWEL[vowel][i] * (1 + 0.03 * (j - 1)), T - 0.02, 0.022));
      e.gain.setTargetAtTime(0.12, T - 0.045, 0.011), e.gain.setTargetAtTime(d > 0.35 ? 1 : 0.82, T + hiss * 0.045, 0.02);
      if (gap > 0.05) e.gain.setTargetAtTime(0, T + d - 0.06, 0.03);
      for (const [q, hz] of f) o.frequency.setTargetAtTime(hz * off, t0 + q + late, 0.014);
      if (hiss && !j) S.puff(A, T - 0.05, out, hiss > 0.6 ? 5200 : 2600, 0.9, hiss > 0.6 ? 0.1 : 0.035, 0.05 * hiss);
    });
    for (const w of [o, sway]) w.start(t0), w.stop(end + 0.4);
  }
  const beat = song.quaver * 2, from = song.notes.trim().startsWith('Σή') ? 0 : 3; // the songs that begin with an upbeat
  for (let t = from * song.quaver, i = 0; t < end - t0 + 0.1; t += beat, i++) for (const [f, v] of [[2790, 1], [4520, 0.7], [6230, 0.45], [8640, 0.25]]) S.note(A, t0 + t, out, f, i % 2 ? 0.16 : 0.75, v * (i % 2 ? 0.1 : 0.16), 'sine', f, 0.002);
}
