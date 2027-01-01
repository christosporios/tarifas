// Now and then somebody gets in with a small dog or a cat in their arms. They are passengers like all others, and say nothing of it unless the driver asks. Here: who gets one, what it makes of the ride,
// and what a calm one is worth. How it looks is in src/actors/pets.js, how it sounds in purrs.js. The dog that is asked about at the door is another story (brought.js).
import { MOTO } from './flow.js';
import { SECOND } from './purrs.js';

export const OFTEN = 1 / 35; // of those who wait by themselves and with empty hands. They are about seven in eight of all, so that of all who get in it is one in forty
/** Made up, as people here call them. */
export const NAMES = {
  dog: [['Φιφή', 1], ['Λουλού', 1], ['Μπουμπού', 1], ['Κοκό', 1], ['Μαντάμ', 1], ['Νταντέλα', 1], ['Πομπόν', 0], ['Ζαχαρίας', 0], ['Κουραμπιές', 0], ['Λουκούμης', 0], ['Αστραπόγιαννος', 0], ['Ναπολέων', 0]],
  cat: [['Σουλτάνα', 1], ['Αρχόντισσα', 1], ['Μαρμελάδα', 1], ['Καρότα', 1], ['Κλεοπάτρα', 1], ['Τεμπέλα', 1], ['Μουστάκιας', 0], ['Κεφτές', 0], ['Μανταρίνης', 0], ['Τίγρης', 0], ['Πασάς', 0], ['Ξενύχτης', 0]],
};
const GREETS = 14, NOTICES = 5; // metres from a cab that comes to them, where the dog yaps once, and m/s that it may still do then
const YAPS = [40, 90], RIDERS = 15; // seconds from one yap for no reason to the next, and from one motorbike to the next that it minds
const BIKE = 7; // metres
const HARD = -6, SORRY = 4; // m/s² of braking that counts, as for the other passengers (rare.js), and seconds in which it is still the same fright
const SETTLES = [9, 15]; // seconds on the lap until the cat is asleep
const FAST = [15, 23]; // m/s from where the dog trembles, and where it does so most
const QUIET = 0.4; // seconds after the last word that somebody has said
const WORTH = 0.2, BRAKES = 4; // of the tip, for a ride without any fright, and how many hard brakes it takes until nothing of that is left. A crash takes all of it
const KEEPS = 20; // seconds after the last of them that their sounds are kept
// from the lap, [to the right, up] in radians: the mirror, where the driver's eyes are, and the window on their side
const MIRROR = [-0.1, 0.12], WINDOW = [1.15, 0.1];

const between = ([a, b]) => a + Math.random() * (b - a);

export class Lap {
  always = null; // 'dog', 'cat' or 'any': all who can have one do (?pet in a debug build)
  last = Infinity; // seconds since there was one
  constructor(fares) {
    this.f = fares;
  }
  /** Whether this one may have any: alone, grown up, with no story of their own and nothing in the boot. */
  may(p) {
    return !(p.guest || p.pair || p.mate || p.dog || p.bag || p.look.young || this.f.stranger || !this.f.done);
  }
  /** What somebody has in their arms, or null. */
  next(p, luck = Math.random()) {
    if (!this.may(p) || !(this.always || luck < OFTEN)) return null;
    const share = luck / OFTEN, kind = NAMES[this.always] ? this.always : (this.always ? luck : share) < 0.5 ? 'dog' : 'cat', all = NAMES[kind], [name, she] = all[Math.floor(Math.random() * all.length)];
    return { kind, name, she: !!she, said: 99, brakes: 0, frights: 0 };
  }
  gives(p) {
    p.pet = this.next(p);
    if (p.pet) p.look.pet = true; // whoever is drawn on the back seat is made from the look alone
  }

  /** Once in every picture. Whoever waits gets one, or none, when they are first seen here: so it does not matter who has put them there, and none of the draws that made them comes out otherwise. */
  update(dt) {
    const { f } = this, { car, sound, street } = f.g, wait = [...f.hail, ...(street?.piatsa?.folk?.values() ?? [])];
    for (const p of wait) if (p.pet === undefined) this.gives(p);
    const all = [...new Set([...wait, f.p, f.ride?.p])].filter((p) => p?.pet);
    for (const p of all) {
      const pet = p.pet, dx = p.x - car.x, dz = p.z - car.z, far = Math.hypot(dx, dz);
      pet.said += dt;
      if (p === f.ride?.p || pet.greeted || far > GREETS || Math.abs(car.v) > NOTICES) continue;
      pet.greeted = true;
      if (pet.kind === 'dog') this.says(pet, 'yaps', far, Math.sin(Math.atan2(dz, dx) - (car.gaze ?? car.h)) * Math.min(0.8, far / 6));
    }
    sound.purr?.(!!f.ride?.p.pet?.asleep && !sound.listening);
    if (all.length) (this.last = 0), sound.pet?.();
    else if (this.last < KEEPS && (this.last += dt) >= KEEPS) sound.petless?.();
  }
  says(pet, what, ...where) {
    pet.said = 0, pet.twice = what === 'yaps' ? SECOND : 0;
    this.f.g.sound.pet?.(what, ...where);
  }

  // ---- in the cab
  /** They have got in. Of a ride that goes on after the page was closed, `pet` is what ride() of last.js has kept. */
  board(R) {
    const { pet } = R.p;
    if (!pet) return;
    R.p.look.pet = true;
    Object.assign(pet, { said: 99, asleep: false, trembles: 0, looks: WINDOW, stares: pet.kind === 'cat' && pet.frights ? MIRROR : null });
    this.settle = between(SETTLES), (this.yap = between(YAPS)), (this.rider = this.calls = 2), (this.fright = 0);
  }
  ride(R, dt) {
    const { pet } = R.p, { f } = this;
    if (!pet) return;
    const { car } = f.g, hit = !!car.hits?.length, v = Math.abs(car.v);
    this.fright -= dt;
    if (hit || car.accel < HARD) {
      if (this.fright <= 0 || (hit && !this.hit)) this.frightens(pet, hit);
      this.fright = SORRY, (this.hit ||= hit);
    } else if (this.fright <= 0) this.hit = false;
    const quiet = f.hush < -QUIET && !f.talk.busy && !f.asking && !f.queue.length && !f.g.sound.listening;
    if (pet.kind === 'cat') {
      if (pet.frights || pet.asleep) return;
      if (this.calls && (this.calls = Math.max(0, this.calls - dt)) === 0) quiet ? this.says(pet, 'meow') : (this.calls = 1);
      if ((this.settle -= dt) < 0) pet.asleep = true;
      return;
    }
    pet.trembles += (Math.min(1, Math.max(0, (v - FAST[0]) / (FAST[1] - FAST[0]))) - pet.trembles) * Math.min(1, dt * 2);
    this.yap -= dt, (this.rider -= dt);
    if (!quiet) return;
    if (this.yap < 0) (this.yap = between(YAPS)), this.says(pet, Math.random() < 0.5 ? 'yap' : 'yaps');
    else if (this.rider < 0) (this.rider = this.bike() ? (this.says(pet, 'yaps'), RIDERS) : 0.3); // a look at all cars there are is cheap, but not in every picture
  }
  /** Whether a motorbike goes past. */
  bike() {
    const { car, traffic } = this.f.g;
    return !!traffic?.cars?.some((c) => c.kind === MOTO && Math.abs(c.x - car.x) < BIKE && Math.abs(c.z - car.z) < BIKE && Math.abs((c.v || 0) - Math.abs(car.v)) > 1.5);
  }
  frightens(pet, hit) {
    pet.frights++;
    if (!hit) pet.brakes++;
    if (pet.kind === 'dog') return this.says(pet, 'yaps');
    pet.asleep = false, pet.stares = MIRROR;
    this.says(pet, hit ? 'hiss' : 'wail');
  }
  /** By how much the tip is multiplied. */
  tip(R) {
    const { pet } = R.p;
    return pet ? 1 + WORTH * (R.hits ? 0 : Math.max(0, 1 - pet.brakes / BRAKES)) : 1;
  }
  /** For whoever plays the passenger (talk.js): what they hold, and how it is taking the ride. In English, as all of it. */
  scene(R) {
    const { pet } = R.p;
    if (!pet) return '';
    const { kind, name, she, frights, brakes, asleep, trembles } = pet, it = she ? 'she' : 'he';
    const how = R.hits ? (kind === 'cat' ? `woken by the crash, ${it} sits up and glares at the driver in the mirror` : `${it} is frightened after the crash`) : brakes ? (kind === 'cat' ? `hard braking woke ${she ? 'her' : 'him'}, and ${it} glares at the driver in the mirror` : `${it} did not like the hard braking`)
      : frights ? `${it} is upset` : kind === 'cat' ? (asleep ? `${it} is asleep and purring` : `${it} is settling down`) : trembles > 0.4 ? `${it} trembles because the cab is going fast` : `${it} looks out of the window and is content`;
    return ` They hold their own ${kind === 'cat' ? 'ginger cat' : 'small white dog with a red bow'} in their arms, called ${name} (${she ? 'female' : 'male'}): ${how}. They speak of ${she ? 'her' : 'him'} if the driver asks.`;
  }
}
