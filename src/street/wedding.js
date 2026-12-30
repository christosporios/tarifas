// What a page adds to a wedding on its way (game/wedding.js): the ribbons and the sign on the first car, the tins that it drags along, and the horns of all of them.
// Nobody is told when they hoot. Each page lets them, by the looks of the cars that it sees, and whoever drives behind them for long hears less and less of it.
import * as THREE from 'three';
import { SHAPES } from '../actors/vehicles.js';
import { BRIDE, weds } from '../game/wedding.js';
import { Kit } from './kit.js';

const FAR = 130, HEARD = 110; // metres
const TIRED = 25, OFTEN = 3.5, SELDOM = 24; // seconds of it after which there is less, and from one round of hooting to the next at first and later on
const SONG = [[0, 0.13], [0.24, 0.13], [0.62, 0.13], [0.86, 0.13], [1.1, 0.13], [1.5, 0.13], [1.72, 0.13], [1.94, 0.13], [2.16, 0.13], [2.58, 0.13], [2.82, 0.3]]; // when and for how long: everybody in Greece knows this one
const LONGS = [[0, 0.5], [0.7, 0.9]], SHORTS = [[0, 0.14], [0.26, 0.14], [0.52, 0.5]]; // what the others put in between

const WHITE = 0xfbf8f0, o = { rough: 0.55 }, X = new THREE.Vector3(1, 0, 0);
const deck = SHAPES.sedan.deck, high = (x) => { const i = Math.max(1, deck.findIndex(([u]) => u <= x)), [a, ya] = deck[i - 1], [b, yb] = deck[i]; return yb + ((ya - yb) * (x - b)) / (a - b); };
const ROUND = 0.042; // metres by which the finished body, with its rounded edges, is higher than that line
function ribbons() {
  const k = new Kit(), nose = 2.2, glass = 1.24, n = 6;
  for (const z of [-1, 1]) for (let i = 0; i < n; i++) {
    const at = (t) => { const x = nose + (glass - nose) * t; return [x, high(x) + ROUND + 0.014, z * 0.6 * t]; }, a = at(i / n), b = at((i + 1) / n);
    const d = new THREE.Vector3(...a).sub(new THREE.Vector3(...b)), long = d.length();
    k.add(new THREE.BoxGeometry(long + 0.01, 0.008, 0.085).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(X, d.normalize())).translate(...a.map((v, j) => (v + b[j]) / 2)), WHITE, o);
  }
  // the bow, and flowers round it
  const y = high(2.1) + ROUND + 0.01;
  for (const z of [-1, 1]) k.at(2.08, y + 0.05, z * 0.11, z * 0.35, 0.25).ball(0, 0, 0, 0.05, 0.055, 0.12, WHITE, o, 8).at();
  for (let i = 0; i < 7; i++) { const a = i * 0.9; k.ball(2.0 + Math.cos(a) * 0.09, y + 0.05 + (i % 2) * 0.03, Math.sin(a) * 0.12, 0.042, 0.036, 0.042, [0xf6e3e3, WHITE, 0xe9a9b4][i % 3], { rough: 0.9 }, 7); }
  k.ball(2.0, y + 0.01, 0, 0.16, 0.03, 0.18, 0x5f7f4a, { rough: 0.95 }, 8);
  k.add(new THREE.PlaneGeometry(1.24, 0.2).rotateY(-Math.PI / 2).translate(-2.375, 0.8, 0), WHITE, o).add(new THREE.PlaneGeometry(1.18, 0.1).rotateY(-Math.PI / 2).translate(-2.38, 0.8, 0), 0xffffff, { pic: 'married', ...o });
  return k.done();
}
/** On their strings from the bumper backwards, lying on the road. */
function tins() {
  const k = new Kit(), metal = { rough: -0.35 };
  [[0.32, 1.15, 0xc9cdd0], [-0.28, 1.5, 0xb8433a], [0.06, 1.95, 0xc9cdd0], [-0.5, 2.1, 0xd8b84a], [0.48, 2.35, 0x4f7f9a]].forEach(([z, x, c], i) => {
    k.tube([0, 0.33, z * 0.4], [-x + 0.07, 0.05, z], 0.004, 0.004, 0xe8e2d2, {}, 3);
    k.at(-x, 0.04, z, i * 1.3, 0, Math.PI / 2).tube([0, -0.055, 0], [0, 0.055, 0], 0.037, 0.037, c, metal, 9).at();
  });
  return k.done();
}
export const weddingModels = () => ({ ribbons: ribbons(), tins: tins() });

const _m = new THREE.Matrix4(), _t = new THREE.Matrix4();

export class Weddings {
  constructor(street) {
    Object.assign(this, { st: street, g: street.g, dressed: new Map(), next: new Map(), heard: 0 });
  }
  update(dt) {
    const { traffic, car } = this.g, { t } = this.st, near = traffic.cars.filter((c) => weds(c.look) && Math.hypot(c.x - car.x, c.z - car.z) < FAR);
    for (const [c, d] of this.dressed) if (!near.includes(c)) this.strip(c, d);
    if (!near.length) return void (this.heard = Math.max(0, this.heard - dt * 0.2)), this.next.size && this.next.clear();
    if (!dt) return;
    this.heard += dt;
    for (const c of near) {
      if (c.look === BRIDE) this.dress(c, dt);
      if (!this.next.has(c)) this.next.set(c, t + 0.3 + (c.look - BRIDE) * 1.1);
      if (t < this.next.get(c)) continue;
      const rest = this.heard < TIRED ? OFTEN : SELDOM;
      this.next.set(c, t + rest * (0.8 + Math.random() * 0.7) + (c.look === BRIDE ? 3 : 0)), this.hoot(c, Math.hypot(c.x - car.x, c.z - car.z));
    }
  }
  hoot(c, far) {
    const { sound } = this.g;
    if (far > HEARD || sound.listening) return;
    const loud = 0.085 / (1 + far * 0.09), f = 345 + ((c.look * 37) % 11) * 13;
    for (const [at, secs] of c.look === BRIDE ? SONG : c.look % 2 ? LONGS : SHORTS) for (const [k, v] of [[1, 1], [1.25, 0.8]]) sound.tone(f * k, secs, loud * v, 'sawtooth', at, sound.exterior);
  }
  dress(c, dt) {
    const { things, t } = this.st;
    let d = this.dressed.get(c);
    if (!d) this.dressed.set(c, (d = { ribbons: things.put('ribbons', c.x, -50, c.z, 0, { far: FAR }), tins: things.put('tins', c.x, -50, c.z, 0, { far: 60 }), swing: 0 })), (c.stands = new THREE.Matrix4().setPosition(c.x, -50, c.z)), Object.values(d).forEach((it) => it && it.id !== undefined && things.follow(it));
    for (const it of [d.ribbons, d.tins]) (it.x = c.x), (it.z = c.z);
    things.matrix(d.ribbons, c.stands); // traffic.js says there how it stands
    // they jump about as fast as it drives, and swing out behind it in a bend
    const v = Math.min(1, c.v / 6), turn = Math.atan2(Math.sin(c.h - (d.h ?? c.h)), Math.cos(c.h - (d.h ?? c.h)));
    (d.h = c.h), (d.swing += (Math.max(-0.6, Math.min(0.6, turn / dt * 0.6)) - d.swing) * Math.min(1, dt * 3));
    things.matrix(d.tins, _m.multiplyMatrices(c.stands, _t.makeTranslation(-2.3, 0.03 * v * Math.abs(Math.sin(t * 23)), 0)).multiply(_t.makeRotationY(d.swing + 0.05 * v * Math.sin(t * 19))));
  }
  strip(c, d) {
    this.st.things.drop(d.ribbons), this.st.things.drop(d.tins), (c.stands = null), this.dressed.delete(c);
  }
}
