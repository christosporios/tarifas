// The key of the engine: off and on again with I, for whoever waits at the kerb or in a queue and wants it quiet. Only a cab that stands can be switched off, and it stays where it is until the engine runs again.
// It saves nothing: petrol goes by the kilometre (petrol.js). The lamps, the taximeter and the radio go on, they have the battery.
import { loose } from '../cab/gears.js';

const STILL = 0.5; // m/s
const TURNS = 0.75; // seconds that the starter takes
const PATIENCE = 1, AGAIN = 12; // seconds on a pedal of a cab that is off until the driver is told why nothing happens, and until they are told once more
export const SAY = { off: 'Σβήσατε τη μηχανή. Ανάβει πάλι με το I', moves: 'Η μηχανή σβήνει μόνο όταν στέκεστε', dead: 'Η μηχανή είναι σβηστή. Ανάβει με το I' };

export class Ignition {
  starts = 0; // seconds that the starter still turns
  pressed = 0; // and for how long somebody has stood on a pedal in vain
  constructor(g) {
    this.g = g;
  }
  /** The key is turned. */
  press() {
    const { car, hud, sound, record } = this.g;
    if (this.starts > 0) return;
    if (car.off || car.stalled) return (car.off = true), (this.starts = TURNS), sound.starter(TURNS); // also after it has died under somebody with a clutch
    if (Math.abs(car.v) > STILL) return hud.toast(SAY.moves, 3);
    (car.off = true), (this.pressed = 0);
    sound.stall(true), record.use('engine');
    hud.toast(SAY.off, 4);
  }
  /** Every frame. pedal: how far the gas or the brake is down, from 0 to 1. */
  update(dt, pedal) {
    const { car, hud } = this.g;
    if (!car.off) return;
    if (this.starts > 0) return (this.starts -= dt) > 0 ? undefined : this.runs();
    this.pressed = pedal > 0.5 ? this.pressed + dt : Math.min(0, this.pressed);
    if (this.pressed > PATIENCE) (this.pressed = -AGAIN), hud.toast(SAY.dead, 4);
  }
  /** It runs. Also for whoever begins another shift: nobody finds a dead cab. */
  runs() {
    const { car } = this.g, was = car.off;
    (this.starts = this.pressed = 0), (car.off = false);
    if (was && car.clutch !== null) loose(car);
  }
}
