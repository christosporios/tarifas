// Two or three children with a triangle. While the cab stands still and nobody has anything important to say they run up to the driver's
// window: «Να τα πούμε;». Yes costs a coin. What they sing follows the city's date.
import { skull } from '../actors/body.js';
import { sink } from '../actors/gait.js';
import { look } from '../actors/people.js';
import { COIN, lasts, may, mouth, SAY, SONGS, sung } from '../game/carols.js';
import { carol } from '../game/season.js';
import { Caller } from './caller.js';

const STORE = 'tarifas-kalanta', RUN = 2.5; // m/s
const COATS = [0xb3261e, 0x1e5fa8, 0xd8a31f, 0x2f7d4f, 0x7a3f8c, 0xd9652b];
export const BROW = 1.688; // how high the middle of a hat's band is, for somebody of size 1
const SING = /(^| )(πειτε|πεστε|πεσ|λεγετε|ακουω|ακουμε)( |$)/; // said to them that is a yes
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const VOWEL = { a: [1000, 1650, 3500], e: [690, 2450, 3500], i: [410, 2950, 3900], o: [620, 1180, 3300], u: [450, 1020, 3200] }; // of small mouths

export class Kalanta extends Caller {
  constructor(street, xmas) {
    super(street, RUN);
    this.xmas = xmas;
    this.last = +localStorage.getItem(STORE) || 0;
  }
  may() {
    const { clock: { now }, fares } = this.g;
    return !fares.ride?.repair && !may({ ...this.facts, carol: carol(now), since: Math.abs(now - this.last) / 1000 });
  }

  // ---------------------------------------------------------------- the visit
  come() {
    const found = this.way();
    this.wait = found ? 0 : 0.25; // no room now
    if (!found) return;
    const { way, to } = found, n = this.xmas.few ? 2 : 3, { things } = this.xmas;
    for (let i = 0; i < n; i++) {
      const slot = to[i], [x, z] = this.back(way, i * 1.1), l = look();
      l.size = 0.64 + 0.09 * Math.random() + (i === 1 ? 0.06 : 0), l.kind[3] = i === 2 ? 1 : pick([0, 0, 4]), l.kind[2] = 0, l.top.set(COATS[(i * 2 + Math.floor(Math.random() * 6)) % 6]);
      const kid = { x, z, h: 0, look: l, phase: i * 2, stride: 0, wave: 0, umbrella: false, v: 0, on: false, way: [...way.slice(1), slot], home: [...way].reverse(), first: i === 0, brow: skull(l.kind[0]) * l.size };
      kid.cap = things.put(i % 2 ? 'cap1' : 'cap', x, -50, z, 0, { s: l.size, far: 60 });
      if (kid.first) kid.iron = things.put('triangle', x, -50, z, 0, { s: 1, far: 40 });
      this.who.push(kid), this.g.people.actors.push(kid);
    }
    this.go('come');
  }
  remember() { localStorage.setItem(STORE, String(Math.round((this.last = this.g.clock.now)))); }
  play(dt, v, playing) {
    const { fares, hud } = this.g, S = this.step;
    this.t += dt;
    if (S === 'come' || S === 'ask' || S === 'sing') {
      const drove = v > 0.9, stop = drove || !playing || fares.state === 'boarding' || fares.state === 'paying' || fares.state === 'leaving';
      if (stop) return this.hush(), S !== 'come' && drove && this.say('left'), S === 'sing' ? this.note({ yes: true, left: true }) : S === 'ask' && drove && this.note({ yes: false, left: true }), this.leave();
      if (S !== 'come') fares.hush = Math.max(fares.hush, 0.6); // the passenger listens as well
    }
    if (S === 'come' && (this.who.every((k) => !k.way.length) || this.t > 16)) {
      if (this.t > 16 || fares.talk.busy) return this.leave();
      if (fares.hush > 0.6 || fares.asking) return; // not into the words of the passenger
      this.remember();
      this.asks('kalanta', ['Πείτε τα!', 'Όχι τώρα'], () => this.say('ask'), SING);
    } else if (S === 'sing') {
      // by the same time as the sound, which does not wait for a slow machine
      const { words, quaver } = this.song, t = (performance.now() - this.began) / 1000, line = words.findLastIndex(([at]) => at * quaver <= t);
      if (line > this.line) this.line = line, hud.subtitle(`♪ ${words[line][1].replace(/,$/, '')} ♪`, 'Τα παιδιά', (line + 1 < words.length ? words[line + 1][0] * quaver : lasts(this.song)) - words[line][0] * quaver + 0.5);
      if (t > lasts(this.song) + 0.7) this.paid();
    } else if (S === 'bye' && this.t > 2.6 && (this.t > 10 || v > 0.9 || this.calm(this.who[0].home))) this.leave();
  }
  /** The driver's answer. late: there was none. */
  answer(i, late) {
    if (i) return this.say('no'), this.note({ yes: false, ...(late && { late }) }), this.go('bye');
    this.song = SONGS[carol(this.g.clock.now)] || SONGS.birth;
    (this.line = -1), (this.began = performance.now());
    this.sing();
    this.go('sing');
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
  /** The first one stands with both hands up: the triangle, and what one beats it with. */
  there(k) { if (k.first) this.hold(k, true); }
  off(k) { this.hold(k, false); }
  stand(k, dt) {
    if (this.step === 'sing') (k.reach = 0), (k.phase += dt * 7.4), (k.stride += (0.3 - k.stride) * Math.min(1, dt * 8)); // from one foot to the other, it is cold
  }
  dress(k) {
    const { things } = this.xmas, c = Math.cos(k.h), s = Math.sin(k.h), z = k.look.size;
    if (k.cap) Object.assign(k.cap, { x: k.x + c * k.brow, y: k.y + (BROW + sink(k)) * z, z: k.z + s * k.brow, h: k.h }), things.set(k.cap);
    if (!k.iron) return;
    const [u, v, y] = k.held ? [0.45, -0.1, 1.24] : [0.06, -0.25, 0.8];
    Object.assign(k.iron, { x: k.x + (c * u - s * v) * z, y: k.y + (y + sink(k)) * z, z: k.z + (s * u + c * v) * z, h: k.h + 0.5, r: this.step === 'sing' ? 0.22 * Math.sin(this.t * 14) : 0 }), things.set(k.iron);
  }
  clear() {
    for (const k of this.who) this.xmas.things.drop(k.cap), this.xmas.things.drop(k.iron);
    super.clear();
  }

  // ---------------------------------------------------------------- what is heard
  /** Three small voices, never quite together, and the triangle on every crotchet. */
  sing() {
    const { x, z } = this.who[0], { sounds } = this.st, { song } = this;
    sounds.once(x, z, 0.5, (A, t, out) => {
      this.out = out;
      carolInto(A, t + 0.15, out, song, sounds, this.who.length);
    }, 7);
  }
  hush() {
    const { out } = this;
    if (out) out.gain.setTargetAtTime(0, out.context.currentTime, 0.09), (this.out = null);
  }
  clink() { const { x, z } = this.who[0]; this.st.sounds.once(x, z, 0.12, (A, t, o) => { for (const [k, f] of [[0, 3900], [0.09, 5200], [0.21, 4400]]) this.st.sounds.note(A, t + k, o, f, 0.3, 0.5), this.st.sounds.note(A, t + k, o, f * 1.51, 0.18, 0.3); }, 6); }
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
