// What moves in London and in no Greek city: the boats on the Thames, Tower Bridge when it opens, and the people in the parks. Fetched once the city stands, in London only.
import { buildMaterial } from '../../world/build.js';
import { Boats } from './boats.js';
import { Bridge } from './bridge.js';
import { Walks } from './walks.js';

export class Afloat {
  constructor({ scene, city, nav, mats, people }) {
    this.boats = new Boats({ scene, mats }), this.bridge = new Bridge({ scene, city, nav, mat: buildMaterial(mats) }), this.walks = new Walks({ scene, city, people, mats });
  }
  get solid() { return this.bridge.solid; }
  update(dt, car, t, says, hour) {
    this.boats.update(car, t), this.bridge.update(dt, car, t, says), this.walks.update(dt, car, t, hour);
  }
  /** For who tries it out: the lights go amber now, on this page alone. */
  open(t) { this.bridge.open(t); }
}
