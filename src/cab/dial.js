// The driver reaches for the radio: the left knob is the volume, the right one the stations. What was asked for happens when the fingers are there.
// It is the hand that drinks, so the freddo is put down first. When the hand is needed for anything else it happens at once, as if by a button on the wheel.
import { TOUCH } from '../ui/touch.js';
import { PIVOT } from './fingers.js';
import { V } from './kit.js';
import { frame, Loose } from './loose.js';

const AT_ONCE = TOUCH || /^Apple/.test(globalThis.navigator?.vendor); // phones and Safari let a page play a new station only while it answers a finger, so there the hand comes after
const REACH = 0.55, STAY = 0.7, HOME = 0.65; // seconds
const RUSH = 9; // milliseconds of every picture, while somebody waits for a hand that is not made yet
const NOTCH = 0.48; // radians a knob turns for one step
const WRIST = 0.6; // and how far a hand can turn with it, before it has to take a new hold
const AXIS = V(0.0287, 0.0371, 0.0185), ACROSS = V(0.0136, -0.0107, 0.0018); // of the pose «dial»: the middle of what it holds, and from there to the two fingers

export class Dial extends Loose {
  /** right: the fingers of the right hand. */
  constructor(game, right) {
    super(game, 1, null, right);
    this.has = frame(AXIS, AXIS.clone().sub(PIVOT), ACROSS);
    this.todo = [];
    this.twist = this.along = 0;
  }
  can() {
    return this.fingers.twin.ready && !this.g.cabin.rightBusy && this.steady(1.2) && this.free();
  }
  /** Only the wheel comes before the radio: people get in, pay and talk without this hand. */
  free() {
    const { car } = this.g;
    return Math.abs(car.steer) < 0.2 && Math.abs(car.lateral) < 2.6;
  }
  /** knob: 'volume' or 'tuner'. way: 1 clockwise, -1 back. does: what it is for. */
  ask(knob, way, does) {
    const job = { knob, way, does };
    if (!this.on) {
      const { drinker } = this.g.cabin;
      if (drinker?.on && !AT_ONCE) {
        if (!this.todo.length) this.g.hud.toast('Μισό, να αφήσω τον φρέντο');
        drinker.hurry();
        return void this.todo.push(job);
      }
      this.fingers.make();
      if (!this.fingers.twin.ready && !AT_ONCE) return void this.todo.push(job);
      if (!this.can()) return this.turn(job, false);
      this.reach(knob);
    } else if (this.steps[this.step].back) return this.turn(job, false);
    if (AT_ONCE) this.turn(job), (job.does = null);
    this.todo.push(job);
  }
  reach(knob) {
    this.goal = this.along = +(knob === 'tuner');
    this.twist = this.now.turned = 0;
    this.begin();
  }
  /** All that is still to be done, without the hand. */
  rest() {
    for (const job of this.todo.splice(0)) if (job.does) this.turn(job, false);
  }
  turn({ knob, way, does }, hand = true) {
    if (knob === 'tuner') this.g.cabin.tuner.rotation.z -= way * NOTCH;
    if (hand) this.twist = Math.max(-WRIST, Math.min(WRIST, this.twist - way * NOTCH));
    does?.();
  }
  plan() {
    this.steps = [{ secs: 0, to: 'rim', bend: 'grip' }, { secs: REACH, to: 'knob', bend: 'dial', leave: true }, { secs: STAY, to: 'knob', bend: 'dial' }, { secs: HOME, to: 'rim', bend: 'grip', back: true }];
  }
  places() {
    const { volume, tuner } = this.g.cabin, at = V(), out = V(0, 0, 1).transformDirection(volume.matrixWorld);
    at.setFromMatrixPosition(volume.matrixWorld).lerp(V().setFromMatrixPosition(tuner.matrixWorld), this.along);
    at.addScaledVector(out, 0.008 + 0.03 * Math.sin(Math.PI * this.along)); // from one knob to the other in front of the buttons
    return { knob: this.aim(this.has, at, out.clone().negate(), V(0, -0.5, 0.85).applyAxisAngle(out, this.now.turned)), rim: this.rim() };
  }
  /** After the cabin has set itself up for this picture. */
  update(dt, playing) {
    if (!playing) return;
    if (!this.on) {
      if (!this.todo.length || this.g.cabin.drinker?.on) return;
      if (!this.fingers.twin.ready) return this.fingers.hurry(RUSH);
      if (!this.can()) return this.rest();
      this.reach(this.todo[0].knob);
    }
    const near = Math.min(1, dt * 14);
    this.now.turned = this.now.turned + (this.twist - this.now.turned) * near;
    this.twist -= this.twist * Math.min(1, dt * 1.6);
    if (this.step === 2) {
      const job = this.todo[0];
      if (job) this.goal = +(job.knob === 'tuner');
      this.along += Math.sign(this.goal - this.along) * Math.min(Math.abs(this.goal - this.along), dt * 4);
      if (job && this.along === this.goal) {
        this.todo.shift();
        if (job.does) this.turn(job);
      }
      const S = this.steps[2], more = job ? this.t + STAY - (S.at + S.secs) : 0;
      if (more > 0) (S.secs += more), (this.steps[3].at += more), (this.end += more);
      if (!job && !this.free()) this.skip('rim'); // the wheel needs it
    }
    this.go(dt);
    if (this.t < this.end) return;
    this.back();
    this.rest();
  }
}
