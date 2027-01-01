// The voice of the GPS (gps.js): before a turn, at the turn, and what it thinks of a driver who goes elsewhere. One recording, cut into pieces by tools/gps-voice.py.
// It never talks over anybody. What it could not say in time it leaves out: the turn is on its screen as well.
import { whole } from '../files.js';
import { right, turn } from '../side.js';

const FILE = new URL('./gps.mp3', import.meta.url);
/** Where each piece is in the file: [start, seconds]. */
export const PIECES = {
  500: [0, 1.4], 300: [2.678, 1.322], 200: [5.358, 1.262], 100: [7.943, 1.163], 50: [10.473, 1.158],
  'turn:r': [1.55, 0.978], 'turn:l': [4.15, 1.058], 'keep:r': [6.77, 1.023], 'keep:l': [9.256, 1.068], 'sharp:r': [11.781, 1.357], 'sharp:l': [13.288, 1.387], 'slant:r': [14.825, 1.507], 'slant:l': [16.482, 1.537],
  over: [18.168, 1.008], under: [19.326, 1.507], bridge: [20.983, 1.197], back: [22.331, 0.928], anywhere: [23.409, 1.776],
  'again:0': [25.335, 1.163], 'again:1': [26.647, 2.43], 'again:2': [29.227, 0.738], 'again:3': [30.115, 0.868], there: [31.134, 0.684], parking: [31.967, 1.387],
};
const LOUD = 2.2, LEFT = -0.2; // a little less than a passenger, and it stands to the left of the wheel
const COMMA = 0.09, STOP = 0.45; // seconds between two pieces
const FAR = [500, 300, 200, 100, 50]; // metres it can say
const AHEAD = 16, LEAST = 120; // seconds before a turn, and metres, from which it speaks of it
const NOW = 3.2, HERE = 30, PAST = 8; // the same for the second time, and metres from which it is too late for that
const APART = 2.5; // seconds from the first time to the second
const TWICE = 25; // seconds until it says once more that one has to turn back
const JOKE = 0.3; // how often it speaks of parking, after the first time
const LATER = 20e3; // milliseconds until it asks once more for a file that did not arrive

export const piece = ({ kind, side }) => (kind in PIECES ? kind : `${kind}:${right(side) ? 'r' : 'l'}`);

export class Voice {
  constructor(game, way) {
    Object.assign(this, { g: game, way, t: 0, end: -APART, turn: null, said: 0, strays: 0, dest: null, home: false, turned: -TWICE, joked: false, left: false, on: null, later: 0 });
  }
  /** Somebody speaks, is about to, or shows the way in person. */
  get taken() {
    const { sound, fares, street } = this.g;
    return !!(sound.mute || sound.speaking || sound.listening || sound.aired || sound.left > 0 || fares.hush > 0 || fares.queue.length || fares.talk.busy || fares.ride?.lead > 0 || street?.shows);
  }
  /** guides: it is switched on. */
  update(dt, guides = true) {
    this.t += dt;
    if (guides) this.load();
    if (this.on && this.taken) return this.cut();
    if (!guides) return;
    const { way } = this, { shows, dest } = way;
    if (dest && dest !== this.dest) Object.assign(this, { dest, home: false, turned: -TWICE });
    if (way.strays < this.strays) this.strays = 0; // another way
    if (this.t < this.end || this.taken) return;
    if (shows === 'calc') return void (way.again && way.strays > this.strays && this.say(`again:${(way.strays - 1) % 4}`) && (this.strays = way.strays));
    if (shows === 'there') return this.arrive();
    if (shows === 'way') this.guide(way.turn, Math.abs(this.g.car.v));
  }
  guide(turn, v) {
    if (!turn) return;
    if (turn.at === undefined) return void (this.t > this.turned + TWICE && this.say('anywhere') && (this.turned = this.t));
    const key = [turn.kind, turn.side, turn.x, turn.z].join();
    if (key !== this.turn) (this.turn = key), (this.said = 0);
    const { at } = turn, what = piece(turn), far = !this.said && FAR.find((m) => m <= Math.max(LEAST, v * AHEAD) && at <= m + v && at > m * 0.8);
    if (far) this.say(far, what) && (this.said = 1);
    else if (this.said < 2 && at <= Math.max(HERE, v * NOW) && at > PAST && (!this.said || this.t > this.end + APART)) this.say(what) && (this.said = 2);
  }
  arrive() {
    if (this.home) return;
    const joke = !this.joked || Math.random() < JOKE;
    if (joke ? this.say('there', 'parking') : this.say('there')) (this.home = true), (this.joked ||= joke);
  }
  /** Switched off: not a word more. The first time it takes leave. */
  bye() {
    if (this.on) this.cut();
    if (!this.left && !this.taken) this.left = this.say('again:3');
  }
  /** Whether it can. */
  say(...names) {
    const secs = this.play(names);
    if (secs) this.end = this.t + secs;
    return secs > 0;
  }
  /** Fetched once there is somebody to hear it. */
  load() {
    const { ctx } = this.g.sound;
    if (!ctx || this.file || performance.now() < this.later) return;
    this.file = whole(FILE).then((b) => b.arrayBuffer()).then((b) => ctx.decodeAudioData(b)).then((b) => (this.clip = b)).catch(() => ((this.file = null), (this.later = performance.now() + LATER)));
  }
  play(names) {
    const { sound } = this.g, A = sound.ctx;
    if (!this.clip || A.state !== 'running') return 0;
    const out = new GainNode(A, { gain: LOUD }), list = [], from = A.currentTime + 0.02;
    out.connect(new StereoPannerNode(A, { pan: turn() * LEFT })).connect(sound.master);
    let at = from;
    for (const name of names) {
      const s = Object.assign(A.createBufferSource(), { buffer: this.clip }), [start, secs] = PIECES[name];
      s.connect(out);
      s.start(at, start, secs);
      at += secs + (name === 'there' ? STOP : COMMA);
      list.push(s);
    }
    const on = (this.on = { out, list });
    sound.guide(true);
    list.at(-1).onended = () => this.on === on && this.over();
    return at - from;
  }
  over() {
    this.on = null;
    this.g.sound.guide(false);
  }
  /** Somebody begins to speak. */
  cut() {
    const { out, list } = this.on, t = this.g.sound.ctx.currentTime;
    out.gain.setTargetAtTime(0, t, 0.03);
    for (const s of list) s.stop(t + 0.15);
    this.end = this.t;
    this.over();
  }
}
