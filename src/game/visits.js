// The places that only this city has. «Η καριέρα σας» in the menu (ui/career.js) gives a clue to each, and whoever has it before their eyes for a moment has found it, with a passenger or without one.
// Whoever has found all of a city gets something for the cab that nobody sells (GIFTS in bought.js). Which places there are: `visits` in src/cities/<id>/roads.js. A city without any has null there.
import { bought, called } from './bought.js';

const STORE = 'tarifas-visits'; // for all cities together. It goes where the rest of what they have goes (saved.js)
export const LOOKS = 1; // seconds that they have to see it
export const LAST = 7; // and from the card of the last place until that of the present
const PARTS = [0.25, 0.6, 0.95]; // how far up. One of them is enough: from right below a tower its top is out of the picture, and from afar there are houses before its foot

/** Whether the driver sees it now: near enough, in the picture, and with no house in between. stage: street/stage.js. */
export function sees(stage, { x, z, y, high, wide, far }) {
  const eye = stage.camera.position, dx = eye.x - x, dz = eye.z - z, off = Math.hypot(dx, dz);
  if (off > far) return false;
  const front = Math.min((wide * 1.2) / (off || 1), 0.9); // a little before it, or its own walls would be in the way
  return PARTS.some((part) => stage.visible(x + dx * front, y + high * part, z + dz * front, Infinity));
}

export class Visits {
  /** of: `visits` of this city, or null. */
  constructor(game, of) {
    this.g = game;
    this.gift = of?.gift;
    this.places = of?.places ?? [];
    this.found = [];
    this.at = null; // the place that they are looking at, and for how long they have been
    this.looked = 0;
    this.wait = 0; // seconds until they see what they have got for all of them
    try {
      const found = JSON.parse(localStorage.getItem(STORE));
      if (Array.isArray(found)) this.found = found.filter((id) => typeof id === 'string');
    } catch {}
  }
  update(dt) {
    if (this.wait > 0 && (this.wait -= dt) <= 0) this.g.hud.rewarded({ id: this.gift, name: called(this.gift) });
    const { stage } = this.g.street.places, place = this.places.find((p) => !this.found.includes(p.id) && sees(stage, p));
    if (!place) return void (this.looked = Math.max(0, this.looked - dt)); // a lamp post or a glance at the mirror is not the end of it
    if (place !== this.at) (this.at = place), (this.looked = 0);
    this.looked += dt;
    if (this.looked >= LOOKS) this.find(place);
  }
  find({ id, name }) {
    this.found.push(id);
    this.at = null;
    this.looked = 0;
    this.save();
    this.g.record.note('visit', { place: id });
    const of = this.places.length;
    this.g.hud.visited({ id, name, n: of - this.left, of });
    if (!this.left && this.gift && bought.given([this.gift]).length) this.wait = LAST; // it hangs there already
  }
  /** How many are still to be found in this city. */
  get left() {
    return this.places.filter((p) => !this.found.includes(p.id)).length;
  }
  /** For the menu: the name of each that they have found and a word about it, and only the clue to the others. */
  get list() {
    return this.places.map(({ id, name, clue, found }) => (this.found.includes(id) ? { id, name, says: found } : { id, says: clue }));
  }
  /** A new game. */
  forget() {
    this.found = [];
    this.wait = 0;
    this.at = null;
    try {
      localStorage.removeItem(STORE);
    } catch {}
  }
  save() {
    try {
      localStorage.setItem(STORE, JSON.stringify(this.found));
    } catch {}
  }
}
