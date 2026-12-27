// Cameras at red lights: whoever drives over the line at red pays a fine, as at an alcohol test (check.js). Where they stand is `cameras` in src/cities/<id>/roads.js.
// No picture in here: the post, the sign before it and the flash are in src/street/redlight.js. Only a page that is opened with ?cameras has any.
import { ROADS } from '#here';
import { lightState } from './nav.js';

export const { cameras: CAMERAS = [] } = ROADS; // [name of the street in the map, x, z, which way they drive in degrees], in metres: the line where they wait
export const SIGN = 60; // metres before the line, where a sign says that there is one
const LATE = 0.5; // seconds: so shortly after it has turned red nobody is fined. At amber nobody is either
const PAST = 4; // metres past the line from which on somebody has not stopped at it
const REST = 120; // seconds: the same camera takes no second picture of a cab before that
const SHOVED = 2; // seconds that whoever was run into is not to blame for where that sends them
const NOSE = 2.3, BESIDE = 1; // metres from the middle of the cab to its front, and past the kerb where it still drives in this street
const ALONG = 0.7; // cosine: any less and they do not drive towards this light
const JUMP = 5; // metres from one look to the next: nobody drives like that, they were put somewhere else

/** What a passenger says to it: [Greek, English]. */
export const CAUGHT = [
  ['Μας έβγαλε φωτογραφία. Βγήκα καλός;', 'It took our picture. Did I look all right?'],
  ['Κόκκινο ήταν αυτό. Το είδε και η κάμερα.', 'That was red. The camera thought so too.'],
  ['Χαμογελάστε, μας τραβάνε.', 'Smile, we are on camera.'],
  ['Αυτό θα σας έρθει στο gov.gr.', 'That one will reach you on gov.gr.'],
];

/** Where a camera is: { e, dir, s: how far along the street for whoever drives there, x, z, dx, dz, cl, ph: its light }. Null if this street is not here (src/game/pieces.js), or the map has changed. */
export function place(nav, [name, x, z, deg]) {
  const a = (deg * Math.PI) / 180, to = (e, s) => { const [, , dx, dz] = nav.at(e, s); return dx * Math.cos(a) + dz * Math.sin(a) > 0 ? 1 : -1; };
  const hit = nav.nearest(x, z, 12, (e) => e.main && e.stop && nav.names[e.name]?.[0] === name);
  if (!hit) return null;
  const { e } = hit, dir = to(e, hit.s), stop = e.stop[dir];
  if (!stop) return null;
  const [px, pz, dx, dz] = nav.at(e, stop.s, dir);
  return Math.hypot(px - x, pz - z) < 8 ? { e, dir, s: stop.s, x: px, z: pz, dx, dz, cl: stop.cl, ph: stop.ph } : null;
}
const red = ({ cl, ph }, t) => lightState(cl, ph, t) === 2;

/** One camera, and what it has seen of our own cab. */
export class Camera {
  u = null; // metres that its front was past the line at the last look, or null: it was not in this street
  over = false; // it has crossed the line at red, and may still stop
  rests = -Infinity; // until when, in seconds of `time`
  shoved = -Infinity;
  constructor(at) { this.at = at; }
  /** True once for everybody who drives through. car: { x, z, h, v, hits }, time: the clock of the lights, in seconds. */
  look(car, time) {
    const { at } = this, a = car.x - at.x, b = car.z - at.z, u = a * at.dx + b * at.dz + NOSE, v = b * at.dx - a * at.dz, was = this.u;
    if (car.hits?.some((h) => !h.own)) this.shoved = time + SHOVED;
    if (Math.abs(v) > at.e.hw + BESIDE || Math.abs(u) > 40) return (this.u = null), (this.over = false);
    this.u = u;
    if (was === null || Math.abs(u - was) > JUMP) return (this.over = false);
    if (was < 0 && u >= 0) this.over = car.v > 0 && Math.cos(car.h) * at.dx + Math.sin(car.h) * at.dz > ALONG && red(at, time) && red(at, time - LATE) && time >= this.rests && time >= this.shoved;
    if (u < 0 || !red(at, time)) this.over = false; // back behind the line, or they have waited for green after all
    if (!this.over || u < PAST) return false;
    (this.over = false), (this.rests = time + REST);
    return true;
  }
}
