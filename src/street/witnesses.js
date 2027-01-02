// Two people, dressed for Sunday, beside a small stand with magazines near the stairs of the metro. They call out to nobody and never come to a cab: they stand there, and turn a little after whoever drives by.
import * as THREE from 'three';
import { look } from '../actors/people.js';
import { Kit } from './kit.js';
import { dice } from './paper.js';
import { Scene } from './seldom.js';

const HOURS = [8, 19.5], WET = 0.12;
const NEAR = 24, TURN = 0.4; // metres: whom they look at, and how far they turn for that
const HANDS = [0.455, 1.31]; // metres before somebody who holds something and above the ground
const SUIT = [0x23262e, 0x2b3040, 0x33302c], DRESS = [0x5a2f3c, 0x2f4a5c, 0x4c5a45], GREY = [0x8f8a83, 0x5b4a3c, 0x2a1d14];

/** A cover that nobody has printed: sky, a hill and a sun. It looks towards +x and leans back. */
function cover(k, x, y, z, [sky, hill, sun], w = 0.15, h = 0.21, lean = 0.3) {
  k.at(x, y, z, 0, lean).box(0.006, h, w, 0, 0, 0, sky, { rough: 0.4 }).box(0.0075, h * 0.36, w, 0, 0, 0, hill, { rough: 0.4 }).ball(0.003, h * 0.66, w * 0.16, 0.001, w * 0.13, w * 0.13, sun, { rough: 0.4 }, 8);
  k.m = null;
}
const PRINTS = [[0x9cc4dc, 0x55784a, 0xfbe9a8], [0xe9c78f, 0x8c5a3c, 0xfff4d8], [0xb9d8c6, 0x3f6f73, 0xffffff], [0xd9c4d8, 0x6a5a86, 0xffe6b8]];

/** The stand, on two small wheels: three slanting shelves with two magazines on each, and a plain board on top. */
export function stand() {
  const k = new Kit(), pole = 0x8d9296, grey = 0x3a3f46, m = { rough: -0.4 };
  for (const s of [-1, 1]) {
    k.tube([-0.05, 0.07, s * 0.21], [-0.12, 1.3, s * 0.21], 0.011, 0.011, pole, m, 6);
    k.at(-0.06, 0.07, s * 0.235, 0, 0, Math.PI / 2).lathe([[0, -0.012], [0.07, -0.012], [0.07, 0.012], [0, 0.012]], 0x1c1d20, { rough: 0.8 }, 12);
    k.m = null;
  }
  k.tube([-0.12, 1.3, -0.21], [-0.12, 1.3, 0.21], 0.011, 0.011, pole, m, 6).box(0.24, 0.02, 0.44, 0.03, 0.04, 0, grey);
  [0.2, 0.52, 0.84].forEach((y, i) => {
    k.at(0, y, 0, 0, 0.3).box(0.012, 0.25, 0.42, -0.012, 0, 0, grey, { rough: 0.6 }).box(0.05, 0.012, 0.42, 0.015, -0.006, 0, grey, { rough: 0.6 }), (k.m = null);
    for (const s of [-1, 1]) cover(k, 0.006, y + 0.012, s * 0.1, PRINTS[(i * 2 + (s + 1) / 2) % 4]);
  });
  k.at(-0.1, 1.14, 0, 0, 0.12).box(0.012, 0.2, 0.42, 0, 0, 0, 0x2f6f8f, { rough: 0.5 }).box(0.014, 0.035, 0.42, 0, 0.03, 0, 0xe9eef0, { rough: 0.5 });
  k.m = null;
  return k.done();
}
/** One of them, open in both hands. */
export function magazine() {
  const k = new Kit();
  for (const s of [-1, 1]) k.at(0, 0, 0, s * 0.35, 0.5).box(0.004, 0.2, 0.145, 0, -0.1, s * 0.073, s > 0 ? PRINTS[0][0] : 0x55784a, { rough: 0.4 }).box(0.003, 0.18, 0.13, -0.004, -0.09, s * 0.073, 0xf3f0e6, { rough: 0.7 });
  k.m = null;
  return k.done();
}
export const witnessModels = () => ({ magstand: stand(), magazine: magazine() });

/** A man in a suit or a woman in a dress and a coat. */
export function neat(woman, r) {
  let l;
  do l = look(r); while (l.kind[0] < 0.94 !== woman);
  const pick = (a) => a[Math.floor(r() * a.length)];
  l.top.set(pick(woman ? DRESS : SUIT)), l.legs.set(woman ? 0x2a2624 : l.top.getHex()), l.hair.set(pick(GREY));
  l.kind = [woman ? 0.875 : 1.02, 0, woman ? 1 : 0, 2]; // the shoulder bag, over an open jacket
  return l;
}

export class Witnesses extends Scene {
  constructor(street, where) { super(street, 'witnesses', where, { hours: HOURS, wet: WET }); }
  build([x, z, h], k, c) {
    const { things, places } = this.st, r = dice(k * 977 + 13), cs = Math.cos(h), sn = Math.sin(h), folk = [], y = places.y(x, z);
    const put = [things.put('magstand', x, y, z, h, { blob: [0.7, 0.8], far: 120 })];
    for (const [i, [u, v]] of [[-0.05, -0.72], [-0.12, 0.74]].entries()) {
      const px = x + cs * u - sn * v, pz = z + sn * u + cs * v, w = this.person(folk, neat(!!i, r), px, places.y(px, pz), pz, h - v * 0.25, i && 'hold');
      w.home = w.h;
      if (i) put.push((w.it = things.put('magazine', px, -50, pz, h, { far: 45 })));
    }
    places.spot(c, x, z, 0.4, folk[0].x, folk[0].z, 0.3, folk[1].x, folk[1].z, 0.3);
    return { folk, things: put };
  }
  play({ folk }, dt) {
    const { car } = this.g;
    for (const w of folk) {
      const dx = car.x - w.x, dz = car.z - w.z, a = Math.atan2(dz, dx) - w.home, to = Math.hypot(dx, dz) < NEAR ? Math.max(-TURN, Math.min(TURN, Math.atan2(Math.sin(a), Math.cos(a)))) : 0;
      w.h += (w.home + to - w.h) * Math.min(1, dt * 1.5);
      if (!w.it) continue;
      const s = w.look.size;
      this.st.things.set(Object.assign(w.it, { x: w.x + Math.cos(w.h) * HANDS[0] * s, y: w.y + HANDS[1] * s, z: w.z + Math.sin(w.h) * HANDS[0] * s, h: w.h + Math.PI })); // its cover towards the street
    }
  }
}
