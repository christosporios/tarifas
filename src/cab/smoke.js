// The driver smokes: now and then by himself, unless the player has switched that off (game/habit.js), and whenever the player asks for it. His left hand does it all; it means nothing for the game. Cigarettes, or cigars for as long as there are any of those that have been bought (game/cigars.js).
import * as THREE from 'three';
import { bought } from '../game/bought.js';
import { HINT } from '../game/cigars.js';
import { habit } from '../game/habit.js';
import { U } from '../world/materials.js';
import { joints } from './fingers.js';
import { Fumes } from './fumes.js';
import { lerp, rbox, sm, stuff, V } from './kit.js';
import { CIGAR_LINES, SMOKE_LINES } from './lines.js';
import { frame, Loose } from './loose.js';

const AGAIN = [300, 540]; // seconds
const WISH = 30; // seconds in which a hand has to be free for the one that was asked for
/** Of a cigarette and of a cigar, in metres: how long, how much of it is the filter or the end that is cut, half of how thick; where the fingers and the lips have it; how long the ash gets, and what is left at the end.
 *  rest: seconds between two drags, draws: how many at least, again: seconds until the next one, eat: how fast it burns, up and out: how it points from the lips, long and short, for it should not stand before the dials, pose: of the fingers. */
const PAPER = { fat: 0, long: 0.084, tip: 0.026, thick: 0.0039, hold: 0.021, lips: 0.008, ash: 0.017, stub: 0.05, rest: [6, 9.5], draws: 4, again: AGAIN, eat: 1, up: [0.3, 0.6], out: 0.12, pose: 'smoke' };
const LEAF = { fat: 1, long: 0.128, tip: 0.012, thick: 0.0092, hold: 0.032, lips: 0.013, ash: 0.03, stub: 0.074, rest: [9, 14], draws: 5, again: [240, 360], eat: 1.2, up: [0.1, 0.3], out: 0.3, pose: 'cigar' };
const TREAT = [4, 7]; // seconds until the first one out of a new box
const ray = new THREE.Raycaster();
const pick = (a) => a[Math.floor(Math.random() * a.length)], between = ([a, b]) => a + Math.random() * (b - a);

/** Paper, ember and ash on one stick, which gets shorter; or leaves, rolled, with a band round them. burn: length, ash, glow. make: tip, thick, fat, as above. */
function stick(burn, make) {
  const g = new THREE.CylinderGeometry(1, 1, 1, 18, 12), p = g.attributes.position;
  // rows from the ash down: six for the ash, two for the paper, five for the filter, because a cigar is round there; then the two ends
  const row = [3, 2.92, 2.75, 2.5, 2.25, 2.001, 2, 1.001, 1, 0.55, 0.25, 0.07, 0], side = 19 * 13, ends = (p.count - side) / 2;
  for (let i = 0; i < p.count; i++) p.setY(i, i < side ? row[Math.floor(i / 19)] : i < side + ends ? 3 : 0);
  const m = new THREE.MeshStandardMaterial({ roughness: 0.92, emissive: 0xffffff });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { burn, make, tNoise: U.noise });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform vec3 burn, make; varying vec3 vS;')
      .replace('#include <begin_vertex>', `float q = position.y, ash = clamp(q - 2., 0., 1.);
        float along = q < 1.0005 ? q * make.x : q < 2.0005 ? mix(make.x, burn.x, q - 1.) : burn.x + ash * burn.y;
        float end = 1. - min(along / make.x, 1.), round_ = mix(1., sqrt(max(1. - end * end, 0.)), make.z);
        float lump = sin(position.x * 3. + along * 900.) * sin(position.z * 4. - along * 1300.);
        vec3 transformed = vec3(position.x, 0., position.z) * make.y * round_ * (1. - ash * (.05 + .07 * lump) - .3 * ash * ash * ash) + vec3(sin(along * 260.) * .0006 * ash, along, 0.);
        vS = vec3(atan(position.z, position.x + 1e-4), along, length(position.xz));`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 burn, make; uniform sampler2D tNoise; varying vec3 vS;')
      .replace('#include <color_fragment>', `
        float n = texture2D(tNoise, vec2(vS.x * .11, vS.y * 21.)).r, f = texture2D(tNoise, vec2(vS.x * .4, vS.y * 60.)).g, y = vS.y - burn.x + (n - .5) * .0022;
        vec3 col = vS.y < make.x ? mix(vec3(.60, .33, .12), vec3(.75, .47, .2), step(.56, f)) : vec3(.86, .85, .82) * (.985 + .015 * sin(vS.y * 9000.));
        if (vS.y < .0006 && vS.z < .9) col = vec3(.8, .74, .62);
        if (make.z > .5) {
          // the outermost leaf goes round and round; its veins, its seam, and the band above the fingers
          float turn_ = fract(vS.x * .15915 + vS.y * 21.), b = vS.y - .043, v = texture2D(tNoise, vec2(vS.x * .8 + vS.y * 90., vS.y * 7. - vS.x * .05)).g;
          col = mix(vec3(.12, .054, .026), vec3(.2, .1, .048), .6 * n + .4 * f) * (.9 + .22 * smoothstep(.5, .8, v)) * (1. - .45 * smoothstep(.05, 0., turn_));
          if (b > 0. && b < .015) {
            float m = length(vec2((fract(vS.x * .4775 + .25) - .5) * 2.0944 * make.y, b - .0075)), gold = max(step(b, .0017) + step(.0133, b), step(m, .0052) - step(m, .0042) + step(m, .0026));
            col = mix(vec3(.36, .012, .02), vec3(.83, .58, .17), min(gold, 1.));
          }
        }
        if (vS.y > burn.x - .0006 && vS.z < .86) col = mix(vec3(.2, .11, .05), vec3(.42, .26, .12), f);
        if (burn.z > 0.) {
          col = mix(col, vec3(.09, .055, .035), smoothstep(-.0032, -.0006, y));
          col = mix(col, mix(vec3(.2 + .16 * make.z), vec3(.62, .61, .6), smoothstep(.3, .7, f)) * (1. - .22 * make.z * smoothstep(.5, 1., sin(vS.y * 2100. + n * 5.))), smoothstep(.0002, .0011, y));
        }
        float lit = exp(-abs(y - .0004) * 1100.) + .55 * (1. - smoothstep(.4, .55, f)) * exp(-max(y, 0.) * 420.) * step(0., y);
        diffuseColor.rgb = col;`)
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance = vec3(1., .2, .03) * lit * burn.z;');
  };
  return new THREE.Mesh(g, m);
}

export class Smoke extends Loose {
  constructor(game) {
    super(game, 0);
    const { cabin } = game, S = cabin.scene;
    this.fumes = new Fumes(this.few);
    S.add(this.fumes.group);
    cabin.view.scene.add(this.fumes.outside);
    cabin.hideRear.push(this.fumes.group); // the mirror does without

    this.burn = { value: new THREE.Vector3(PAPER.long, 0, 0) };
    this.make = { value: new THREE.Vector3() };
    this.cig = stick(this.burn, this.make);
    this.lighter = new THREE.Mesh(rbox(0.0225, 0.058, 0.0115, 0.005, 4), stuff({ color: 0x0c7f93, roughness: 0.22, clearcoat: 0.8 }));
    this.cap = new THREE.Mesh(rbox(0.0205, 0.015, 0.0108, 0.0035, 3), cabin.mat.satin);
    this.wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.0043, 0.0043, 0.006, 18).rotateX(Math.PI / 2), cabin.mat.plastic);
    for (const m of [this.cig, this.lighter, this.cap, this.wheel]) (m.visible = m.frustumCulled = false), (m.receiveShadow = m.userData.loose = true), S.add(m);

    // ---- how things lie in the hand
    this.lies = Object.fromEntries([PAPER, LEAF].map(({ pose }) => {
      const a = joints(pose, 0), b = joints(pose, 1), mid = (j) => j.at[1].clone().lerp(j.at[2], 0.62), back = V(-1, 0, 0);
      const out = back.clone().applyQuaternion(a.turns[1]).add(back.clone().applyQuaternion(b.turns[1])).normalize();
      return [pose, frame(mid(a).add(mid(b)).multiplyScalar(0.5), out, a.at[2].clone().sub(a.at[1]).add(b.at[2]).sub(b.at[1]))];
    }));
    this.take(PAPER);
    this.hasLighter = frame(V(0.006, 0.004, 0.002), V(0.06, 1, 0.12), V(0.35, 0, -1));
    this.first = true; // the first one of the shift goes with the first passenger
    this.wait = this.shift = this.wish = 0;
    this.open = this.glow = this.still = this.lent = 0;
  }

  /** Which of the two it is now. */
  take(kind) {
    this.is = kind;
    this.has = this.lies[kind.pose];
    this.make.value.set(kind.tip, kind.thick, kind.fat);
    this.fumes.fat = kind.fat;
  }
  /** A box has just been bought: nobody waits long for the first one. */
  treat() {
    this.first = false;
    this.wait = between(TREAT);
  }
  /** For who sits in the back and looks. */
  get cigar() { return this.on && !!this.is.fat; }

  // ---------------------------------------------------------------- when
  /** Nothing else going on: no talk, no turn, no money, nobody about to get in or out. */
  calm() {
    const { car, fares, hud } = this.g, R = fares.ride;
    if (this.g.cabin.rightBusy || this.g.cabin.crosser?.on || Math.abs(car.steer) > 0.12 || Math.abs(car.lateral) > 1.3 || Math.abs(car.accel) > 3.5 || hud.wr || fares.talk.busy || fares.asking) return false;
    if (fares.state === 'free') return true;
    return fares.state === 'ride' && R.t > 20 && !fares.turning && this.left(R) > 350;
  }
  /** The first passenger has said where to, and there is road ahead. The talk need not wait: one lights up while listening. */
  greeted() {
    const { fares, hud } = this.g, R = fares.ride;
    return fares.state === 'ride' && R.t > 6 && fares.hush < 0 && !fares.queue.length && !fares.asking && !fares.turning && !hud.wr && this.free() && this.left(R) > 250;
  }
  /** By key: lights one as soon as there is a hand for it, and throws away the one that he has. False: it has to wait a moment. */
  ask() {
    if (this.on) return (this.enough ||= this.lit > 0 && this.where === 'hand'), true; // not before the first drag: that was a key pressed twice
    this.wish = WISH;
    this.fingers.make();
    return this.can();
  }
  /** There is a hand for it. */
  can() {
    return this.fingers.ready && !this.g.cabin.rightBusy && !this.g.cabin.crosser?.on && this.free();
  }
  start() {
    if (this.on || this.g.cabin.leftBusy) return;
    this.first = this.enough = false;
    this.wish = 0;
    this.take(bought.light() ? LEAF : PAPER);
    this.begin();
    this.lit = this.ash = 0;
    this.length = this.is.long;
    this.where = this.struck = null;
    this.said = false;
    this.sayAt = 14 + Math.random() * 16;
  }

  // ---------------------------------------------------------------- the story, step by step
  /** Each step: seconds, where to, fingers there, and what happens at its start. */
  plan() {
    const S = (this.steps = []), { is } = this, add = (secs, to, bend, does, more) => S.push({ secs, to, bend: bend === 'smoke' ? is.pose : bend, does, ...more });
    add(0, 'rim', 'grip');
    add(1.3, 'chest', 'smoke', null, { leave: true });
    add(0.35, 'chest', 'smoke', () => (this.where = 'hand'));
    add(0.85, 'lips', 'smoke');
    add(0.2, 'lips', 'open', () => ((this.where = 'lips'), this.sound('lips')));
    add(0.65, 'chest', 'open');
    add(0.3, 'chest', 'lighter', () => (this.has2 = true));
    add(0.8, 'strike', 'lighter');
    // it never works the first time
    add(0.4, 'strike', 'lighter', null, { flick: true });
    add(0.45, 'strike', 'lighter', () => this.spark(false), { flick: true });
    add(0.3, 'strike', 'lighter', () => this.spark(true));
    add(0.5, 'light', 'lighter');
    add(1.5, 'light', 'lighter', () => (this.lighting = true));
    if (is.fat) for (let i = 0; i < 2; i++) add(1, 'light', 'lighter', () => this.breathe(0.45)); // that takes a while, and some puffing
    add(0.15, 'light', 'lighter', () => ((this.lighting = this.struck = false), this.sound('shut')));
    add(0.65, 'chest', 'lighter', () => this.slide(true));
    add(0.25, 'chest', 'open', () => (this.has2 = false));
    add(0.7, 'lips', 'open', () => this.breathe(0.5));
    add(0.25, 'lips', 'smoke');
    add(1.1, 'rest', 'smoke', () => ((this.where = 'hand'), this.breathe(1.1, 0.35)));
    const draws = is.draws + Math.floor(Math.random() * 2);
    for (let i = 0; i < draws; i++) {
      add(between(is.rest), 'rest', 'smoke');
      if (i % (2 + is.fat) === 1) {
        add(0.65, 'tap', 'smoke', null, { calm: true });
        add(0.5, 'tap', 'smoke', () => this.tap(), { knock: true });
        add(0.7, 'rest', 'smoke');
        add(1 + Math.random() * 2, 'rest', 'smoke');
      }
      add(0.9, 'lips', 'smoke', null, { calm: true });
      add(1.5 + Math.random() * 0.4, 'lips', 'smoke', () => this.sound('draw'), { draw: true });
      add(1.05, 'rest', 'smoke', () => this.breathe(is.fat ? 1.9 : 1.2, 0.5));
    }
    add(3 + Math.random() * 2, 'rest', 'smoke');
    add(0.8, 'out', 'smoke', null, { calm: true });
    add(0.3, 'out', 'cocked');
    add(0.07, 'out', 'flicked', () => this.throwAway());
    add(0.35, 'out', 'open');
    add(1.15, 'rim', 'grip', () => this.slide(false), { back: true });
  }

  // ---------------------------------------------------------------- where the hand goes, in the car's space
  places() {
    const { at, way } = this.face(), P = {};
    // a short one points up, or the nose would hide it
    const { up, out } = this.is, rise = lerp(...up, sm(this.is.long, this.is.stub + 0.005, this.length));
    this.stuck = { p: at(-0.008, -0.066, -0.012), d: way(-out, rise, -1) };
    const mouth = this.stuck.p.clone().addScaledVector(this.stuck.d, this.is.hold - this.is.lips);
    P.lips = this.aim(this.has, mouth, this.stuck.d, way(0.5, 0.82, -0.12));
    const tip = this.stuck.p.clone().addScaledVector(this.stuck.d, this.length - this.is.lips);
    P.light = this.aim(this.hasLighter, tip.clone().addScaledVector(way(0.06, -1, -0.02), 0.058), way(0.05, 1, 0.12), way(0.95, 0.1, -0.5));
    P.strike = this.aim(this.hasLighter, V(0.0, 1.075, -0.4), V(-0.1, 1, 0.05), V(0.8, 0.1, 0.65));
    P.chest = this.aim(this.has, V(-0.31, 0.97, -0.45), V(0.55, 0.75, -0.2), V(-0.5, 0.3, 0.8));
    P.rest = this.aim(this.has, V(0.335, 1.0, -0.6), V(0.22, 0.95, -0.2), V(0.93, -0.18, 0.3));
    const v = 1 - 0.5 * Math.max(this.open, 0.1), gap = this.fumes.gap.set(0.2, lerp(0.925, 1.405, v), -lerp(0.79, 0.61, v));
    P.tap = this.aim(this.has, V(0.25, 1.13, -0.6), V(0.25, 0.5, -0.8), V(0.75, 0.5, 0.5));
    P.out = this.aim(this.has, V(0.2, Math.min(gap.y - 0.075, 1.25), gap.z + 0.085), V(0.15, 0.35, -0.9), V(0.6, 0.8, 0.25));
    P.rim = this.rim();
    return P;
  }
  /** How far the window opens: a crack when it rains. */
  wide() {
    return this.g.weather.rain < 0.1 ? 0.5 : 0.1;
  }

  // ---------------------------------------------------------------- what happens
  spark(works) {
    this.sound('flint');
    this.flash = 0.09;
    if (works) (this.struck = true), (this.since = 0), this.sound('flame');
  }
  tap() {
    this.ash = Math.min(this.ash, 0.0015);
    this.sound('tap');
  }
  breathe(secs, after = 0) {
    this.breath = { secs, after, of: secs, n: 0 };
  }
  slide(open) {
    if (!this.manualWindow) this.want = open ? this.wide() : 0;
  }
  /** Whether the driver's window is at that place of the picture, from -1 to 1 across and up. */
  at(x, y) {
    const { camera, pane } = this.g.cabin;
    ray.setFromCamera(new THREE.Vector2(x, y), camera);
    return !!pane && ray.intersectObject(pane, false).length > 0;
  }
  /** The player wants it down, or up again. */
  toggleWindow() {
    // A window lowered by the player stays down after the cigarette.
    this.manualWindow = !this.want;
    this.want = this.manualWindow ? 1 : 0;
    return this.manualWindow;
  }
  throwAway() {
    const F = this.fumes, tip = this.tipOf(this.cig.matrixWorld);
    const out = F.gap.clone().sub(tip); // always outwards, also when the hand is already at the crack
    out.set(out.x * 0.5, THREE.MathUtils.clamp(out.y, -0.04, 0.07), Math.min(out.z, -0.14));
    this.where = 'air';
    this.fly = { p: V().setFromMatrixPosition(this.cig.matrixWorld), q: new THREE.Quaternion().setFromRotationMatrix(this.cig.matrixWorld), v: out.normalize().multiplyScalar(4.6), t: 0 };
    this.sound('flick');
  }
  /** Out of the window: from here on it belongs to the street. */
  gone() {
    const { car } = this.g, { p, v } = this.fly, c = Math.cos(car.h), s = Math.sin(car.h);
    this.where = null;
    const at = p.clone().applyQuaternion(car.quat).add(car.pos), out = v.clone().multiplyScalar(0.62).applyQuaternion(car.quat);
    this.fumes.spill(at, V(out.x + c * car.v * 0.45, 0.3, out.z + s * car.v * 0.45), car.y - (car.lift || 0));
  }
  // ---------------------------------------------------------------- noises
  sound(what) {
    const s = this.g.sound;
    if (!s.ctx || s.listening) return;
    const air = (type, f, to, q, secs, vol, rise, when = 0) => {
      const A = s.ctx, t = A.currentTime + when, n = A.createBufferSource(), b = A.createBiquadFilter(), g = A.createGain();
      n.buffer = s.noise, b.type = type, b.Q.value = q;
      b.frequency.setValueAtTime(f, t), b.frequency.exponentialRampToValueAtTime(to, t + secs);
      g.gain.setValueAtTime(0.0004, t), g.gain.exponentialRampToValueAtTime(vol, t + rise), g.gain.exponentialRampToValueAtTime(0.0004, t + secs);
      n.connect(b).connect(g).connect(s.out);
      n.start(t, Math.random() * 1.5, secs + 0.05);
    };
    if (what === 'flint') air('bandpass', 5200, 3000, 0.9, 0.075, 0.3, 0.006), air('highpass', 2600, 2600, 0.7, 0.02, 0.22, 0.002, 0.07);
    if (what === 'flame') air('lowpass', 900, 240, 0.7, 0.4, 0.13, 0.05, 0.06);
    if (what === 'shut') air('bandpass', 2900, 2200, 3, 0.03, 0.25, 0.002);
    if (what === 'lips') air('bandpass', 1400, 900, 2, 0.05, 0.03, 0.01);
    if (what === 'tap') for (const w of [0.02, 0.27]) air('bandpass', 900, 500, 2, 0.045, 0.09, 0.003, w);
    if (what === 'flick') air('bandpass', 2100, 1200, 1.5, 0.05, 0.12, 0.003);
    if (what === 'draw') {
      air('bandpass', 1500, 2500, 1.3, 1.5, 0.02, 0.5);
      for (let i = 0; i < 24; i++) air('highpass', 2500 + Math.random() * 4500, 5200, 0.8, 0.006 + Math.random() * 0.012, 0.015 + 0.045 * Math.random() ** 2, 0.001, 0.15 + Math.random() * 1.25);
    }
    if (what === 'breath') air('bandpass', 1150, 520, 0.7, this.breath.of + 0.25, 0.08, 0.14), air('bandpass', 3400, 1900, 0.6, this.breath.of, 0.014, 0.12);
  }
  /** The window: glass, motor, and the street that comes in through the gap. */
  pane(dt) {
    const { cabin, sound } = this.g, want = this.want ?? 0, d = want - this.open;
    if (d) {
      this.open = Math.abs(d) <= dt * 0.24 + 1e-4 ? want : this.open + Math.sign(d) * dt * 0.24;
      cabin.window.value = this.open;
      sound.open = this.open;
    }
    const moving = Math.abs(want - this.open) > 1e-4;
    if (!want && !moving && !this.motor) this.want = undefined; // shut: nothing more to do until the next one
    if (!sound.ctx || sound.ctx.state !== 'running') return;
    if (moving && !this.motor) {
      const A = sound.ctx, o = A.createOscillator(), f = A.createBiquadFilter(), g = A.createGain();
      o.type = 'sawtooth', o.frequency.value = d > 0 ? 104 : 88, f.type = 'bandpass', f.frequency.value = 420, f.Q.value = 0.9, g.gain.value = 0;
      o.connect(f).connect(g).connect(sound.out), o.start();
      this.motor = { o, g };
    }
    if (this.motor) {
      const { o, g } = this.motor, t = sound.ctx.currentTime;
      if (moving) o.frequency.setTargetAtTime(d > 0 ? 104 : 88, t, .03);
      g.gain.setTargetAtTime(moving && !sound.listening ? 0.05 : 0, t, 0.03);
      if (!moving) o.stop(t + 0.2), (this.motor = null), sound.listening || sound.burst(170, 0.8, 0.09, 0.16, 'lowpass', 70);
    }
  }

  // ---------------------------------------------------------------- one tick
  /** After the cabin has set itself up for this picture. */
  update(dt, playing) {
    const { fares } = this.g;
    if (!playing) return;
    this.shift += dt;
    if (!this.fingers.ready && (this.shift > 15 || fares.state === 'boarding')) this.fingers.make(); // in good time, but not while the shift is still settling
    if (this.want !== undefined) this.pane(dt);
    if (!this.on) {
      if (this.fumes.places.length || this.fumes.puffs.length || this.fumes.sparks.length) this.smoulder(dt);
      if ((this.wish -= dt) > 0) return this.can() ? this.start() : undefined;
      if (!habit.on) return void (this.still = 0);
      if ((this.wait -= dt) > 0 || !this.fingers.ready) return;
      this.still = (this.first ? this.greeted() : this.calm()) ? this.still + dt : 0;
      if (this.still < (this.first ? 1 : 2.5)) return;
      this.still = 0;
      return this.start();
    }
    if (this.want && !this.manualWindow) this.want = this.wide(); // it may have begun to rain
    if (this.enough && this.steps[this.step].to === 'rest' && !this.g.cabin.rightBusy && !this.g.cabin.crosser?.on) this.skip('out');
    const S = this.steps, next = S[this.step + 1];
    // no hands off the wheel for a drag while the driver is busy: the cigarette can wait
    if (next?.calm && this.t + dt >= next.at && (!this.free() || this.g.cabin.rightBusy || this.g.cabin.crosser?.on)) for (const s of S.slice(this.step + 1)) s.at += dt, this.held = true;
    if (this.held) (S[this.step].secs += dt), (this.end += dt), (this.held = false);
    this.go(dt);
    this.fire(dt, S[this.step]);
    this.smoulder(dt);
    if (!this.said && this.t > this.sayAt && this.lit) this.said = this.remark(this.g.fares.pair?.smoke(this.g.fares.ride) ?? (this.is.fat ? CIGAR_LINES : SMOKE_LINES));
    if (this.t >= this.end) this.stop();
  }
  stop() {
    this.back();
    this.where = null;
    this.wait = between(bought.cigars ? LEAF.again : PAPER.again);
    if (this.is.fat && !bought.cigars) this.g.hud.toast(HINT, 5);
    for (const m of [this.cig, this.lighter, this.cap, this.wheel]) m.visible = false;
  }
  tipOf(m, l = this.length) {
    return V(0, l, 0).applyMatrix4(m);
  }
  /** Cigarette, lighter, flame and ember. */
  fire(dt, s) {
    const { cig, lighter, cap, wheel, fumes: F } = this, put = (m, q) => (m.matrixAutoUpdate = false, m.matrix.copy(q), m.matrixWorld.copy(q), (m.visible = true));
    // it burns by itself, and faster on a drag
    if (this.lit) {
      const pull = s.draw ? 1 : 0, eat = Math.min(dt * (0.00011 + pull * 0.0026) * this.is.eat, Math.max(0, this.length - this.is.stub));
      this.length -= eat;
      this.ash = Math.min(this.ash + eat * 1.25, this.is.ash);
      const k = s.draw ? Math.min(1, (this.t - s.at) * 2.5) * (0.88 + 0.12 * Math.sin(this.t * 23)) : 0;
      this.glow += ((this.lighting ? 0.9 : 0.16) + k - this.glow) * Math.min(1, dt * 5);
    }
    cig.visible = !!this.where;
    if (this.where === 'hand') put(cig, this.palm.clone().multiply(this.has).multiply(MOVE.makeTranslation(0, -this.is.hold, 0)));
    if (this.where === 'lips') put(cig, frame(this.stuck.p, this.stuck.d, V(0, 1, 0)).multiply(MOVE.makeTranslation(0, -this.is.lips, 0)));
    if (this.where === 'air') {
      const f = this.fly;
      f.t += dt;
      f.v.y -= 9.8 * dt;
      f.p.addScaledVector(f.v, dt);
      f.q.premultiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), -dt * 26));
      put(cig, new THREE.Matrix4().makeRotationFromQuaternion(f.q).setPosition(f.p));
      if (f.p.z < -0.95 || f.t > 0.5) (cig.visible = false), this.gone();
    }
    this.tip = cig.visible ? this.tipOf(cig.matrixWorld, this.length + this.ash * 0.35) : null;
    lighter.visible = cap.visible = wheel.visible = false;
    const lamp = this.g.cabin.dashGlow;
    let flame = null;
    if (this.has2) {
      const m = this.palm.clone().multiply(this.hasLighter);
      put(lighter, m);
      put(cap, m.clone().multiply(MOVE.makeTranslation(0, 0.0345, 0)));
      put(wheel, m.clone().multiply(MOVE.makeTranslation(-0.0035, 0.043, 0)));
      const at = V(0.0055, 0.043, 0).applyMatrix4(m);
      if ((this.flash = (this.flash || 0) - dt) > 0) for (let i = 0; i < 3; i++) F.burn(at.clone().add(V((Math.random() - 0.5) * 0.012, 0.004 + Math.random() * 0.012, (Math.random() - 0.5) * 0.012)), 0.004 + Math.random() * 0.004, 16);
      if (this.struck) {
        this.since += dt;
        const up = sm(0, 0.14, this.since), flick = 1 + 0.1 * Math.sin(this.t * 31) + 0.07 * Math.sin(this.t * 47);
        flame = { at, k: up * flick };
        F.burn(at, (this.lighting ? 0.0125 : 0.0165) * up * flick, this.lighting ? 3.6 : 5, 1, this.lighting ? 0.12 : -0.1 * this.sway.x);
        F.burn(at.clone().add(V(0, 0.016, 0)), 0.03, 0.07 * up);
        if (this.lighting && !this.lit && this.t - s.at > 0.45) this.lit = 1;
      }
    }
    if (this.tip && this.lit) {
      const strong = this.glow, at = this.tipOf(cig.matrixWorld);
      F.burn(at, this.is.fat ? 0.021 : 0.011, 0.3 * strong), F.burn(at, this.is.fat ? 0.045 : 0.03, 0.05 * strong);
    }
    this.burn.value.set(this.length, this.lit ? this.ash + 0.0007 : 0.00002, this.lit ? (2.8 + 5 * U.night.value) * this.glow : 0);
    // the lamp of the dashboard is lent to whatever burns: another light would mean other shaders everywhere
    const src = flame?.at || (this.tip && this.lit ? this.tip : null), warm = F.warm.value;
    warm.w = 0;
    if (src) warm.set(src.x, src.y + 0.015, src.z, flame ? 0.0011 * flame.k : 0.00005 * this.glow);
    // it goes out in one place before it lights up in the other
    const bright = src && (flame || s.draw);
    this.lent = Math.min(1, Math.max(0, this.lent + (bright ? dt : -dt) / 0.3));
    if (bright) this.beam = { p: src.clone().add(V(0, flame ? 0.022 : 0.012, 0)), g: flame ? 0.52 : 0.2, b: flame ? 0.17 : 0.03, k: (0.2 + 0.8 * U.night.value) * (flame ? 0.055 * flame.k : 0.0035 * this.glow) }; // daylight drowns it
    if (this.lent > 0.5) {
      const { p, g, b, k } = this.beam;
      lamp.position.copy(p), lamp.color.setRGB(1, g, b), (lamp.distance = 2.2), (lamp.intensity = k * (this.lent * 2 - 1));
    } else lamp.intensity *= 1 - this.lent * 2; // cabin.js has just put it back
  }
  /** Smoke, for as long as there is any. */
  smoulder(dt) {
    const { cabin } = this.g, F = this.fumes, E = cabin.envU, k = cabin.scene.environmentIntensity, b = this.breath, n = U.night.value;
    F.pull = this.open * (1 + Math.min(1.4, Math.abs(this.g.car.v) * 0.09));
    // lit like the air around it: windows, sun, and at night the street and the instruments
    F.light.value.copy(E.low.value).multiplyScalar(0.48).add(TINT.copy(E.sky.value).multiplyScalar(0.38)).multiplyScalar(k * (1 - 0.55 * this.g.weather.rain)).add(TINT.copy(cabin.sun.color).multiplyScalar(cabin.sun.intensity * 0.055)).add(TINT.setRGB(0.05, 0.036, 0.024).multiplyScalar(n * (0.6 + 0.35 * cabin.street.intensity)));
    if (b) {
      if (b.after > 0) b.after -= dt;
      else {
        if (!b.n) this.sound('breath');
        const every = b.of / Math.max(3, Math.round(F.most * 0.8 * Math.min(1, b.of / 1.2)));
        b.secs -= dt;
        for (; b.n * every < b.of - b.secs && b.n * every < b.of; b.n++) {
          const u = (b.n * every) / b.of, v = V((Math.random() - 0.5) * 0.14 - 0.42, -0.1 + (Math.random() - 0.5) * 0.12 + 0.12 * u, -1.1 + 0.3 * u).transformDirection(this.head).multiplyScalar(1.15 - 0.3 * u);
          F.puff(V(0, -0.066, -0.03).applyMatrix4(this.head), v, ...(this.is.fat ? [0.021, 0.46 * (1 - 0.3 * u)] : [0.012, 0.25 * (1 - 0.35 * u)])); // towards his window, not over the road
        }
        if (b.secs <= 0) this.breath = null;
      }
    }
    const busy = this.steps?.[this.step];
    F.update(dt, this.on && this.lit ? this.tip : null, (busy?.draw ? 0.25 : 0.62) * (this.is.fat ? 1.5 : 1));
  }
}
const MOVE = new THREE.Matrix4(), TINT = new THREE.Color();
