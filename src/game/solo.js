// Only loaded for a solo test drive with ?alone&patrol.
import { Patrol, FreeAccount, ShiftAccount } from './patrol.js';
import { Pursuit } from './pursuit.js';
import { PatrolDisplay } from '../ui/patrol.js';

class SoloPatrol extends Patrol {
  constructor(game, practice) {
    super(practice ? new FreeAccount() : new ShiftAccount(game.fares));
    this.game = game;
    this.practice = practice;
    this.pursuit = new Pursuit();
    game.hud.patrol = new PatrolDisplay(this, game.hud);
  }

  tick(dt, paused) {
    const { car, traffic, nav, fares, hud, sound } = this.game;
    if (paused) {
      if (this.holds) this.restrain(car, dt);
      this.clear();
    } else {
      const ticket = this.update(dt, car, nav, traffic.time);
      if (ticket && !this.practice) hud.stats(fares);
      traffic.patrol = this.pursuit.update(dt, car, this, nav);
    }
    hud.patrol.update(car, paused);
    this.siren(sound, car, !paused && traffic.patrol);
  }

  // The oscillator only lives for a pursuit. Route it through the street mix.
  siren(sound, car, unit) {
    const a = sound.ctx;
    if (!a) return;
    const t = a.currentTime;
    if (!unit?.siren) {
      if (this.tone) {
        this.level.gain.setTargetAtTime(0, t, .03);
        this.tone.stop(t + .2);
        this.tone = null;
      }
      return;
    }
    if (!this.tone) {
      this.tone = a.createOscillator();
      this.tone.type = 'triangle';
      this.level = a.createGain();
      this.level.gain.value = 0;
      this.pan = a.createStereoPanner();
      this.tone.connect(this.level).connect(this.pan).connect(sound.out);
      this.tone.start();
    }
    const x = unit.x - car.x, z = unit.z - car.z, d = Math.max(1, Math.hypot(x, z));
    const along = h => (x * Math.cos(h) + z * Math.sin(h)) / d;
    const closing = car.v * along(car.h) - unit.v * along(unit.h);
    const pitch = Math.sin(t * 9) > 0 ? 980 : 650;
    this.tone.frequency.setTargetAtTime(pitch * (1 + Math.max(-60, Math.min(60, closing)) / 343), t, .06);
    this.pan.pan.setTargetAtTime(.93 * (z * Math.cos(car.h) - x * Math.sin(car.h)) / d, t, .06);
    this.level.gain.setTargetAtTime(.075 / (1 + d / 32), t, .06);
  }
}

export function startPatrol(game, practice) {
  game.patrol = new SoloPatrol(game, practice);
  addEventListener('pagehide', () => game.patrol.keep());
}
