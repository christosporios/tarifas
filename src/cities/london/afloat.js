// What moves in London and in no Greek city: the boats on the Thames, Tower Bridge when it opens, and the people in the parks. And what stands in Hammersmith and beside the Westway. Fetched once the city stands, in London only.
import { buildMaterial } from '../../world/build.js';
import { Boats } from './boats.js';
import { Bridge } from './bridge.js';
import { Hammersmith } from './hammersmith.js';
import { Trellick } from './trellick.js';
import { Walks } from './walks.js';

export class Afloat {
  constructor({ scene, city, nav, mats, people }) {
    const mat = buildMaterial(mats);
    this.boats = new Boats({ scene, mats }), this.bridge = new Bridge({ scene, city, nav, mat }), this.west = new Hammersmith({ scene, city, mat }), this.trellick = new Trellick({ scene, city, mat }), this.walks = new Walks({ scene, city, people, mats });
  }
  get solid() { return this.bridge.solid; }
  update(dt, car, t, says, hour) {
    this.boats.update(car, t), this.bridge.update(dt, car, t, says), this.walks.update(dt, car, t, hour), this.west.update(car), this.trellick.update(car);
  }
  /** For who tries it out: the lights go amber now, on this page alone. */
  open(t) { this.bridge.open(t); }
}
