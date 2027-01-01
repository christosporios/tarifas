// What there is to see in the southern suburbs, Piraeus to Glyfada: the hills, the houses far away, the sea, the boats and the tracks of the tram. It comes when a taxi drives near them
// or has a passenger for them, a little at a time so that nobody notices, and goes again once it is far away: whoever stays in the centre never pays for it. The streets come and go like
// all others, see game/pieces.js.
import { load } from './files.js';
import { inSteps } from './breathe.js';
import { away, westward } from './game/south.js';
import { letter } from './actors/heavy.js';
import { ambient } from './world/ambient.js';
import { Hash, offSheet } from '../tools/geo.mjs';

const AHEAD = 800, LEAVE = 2200; // metres further than one can see: they come at the one distance and go at the other
const AGAIN = 20; // seconds until the next try, if they did not come

/** Is a shift there, or its passenger on the way there? */
export const heads = (spot, far = away) => [spot, spot?.ride?.dest].some((p) => p && !far(p));

export class South {
  /** sight: how far one sees houses, in metres. */
  constructor(game, sight, far = away) {
    Object.assign(this, { g: game, sight, far, called: 'south', wait: 0, here: false, coming: null });
  }
  /** Brings them, whoever asks and however often. Never fails: without them there are only the streets. */
  want() {
    return (this.coming ??= this.bring().catch((e) => {
      this.g.record.fault('loading', `${this.called}: ${e.message}`);
      this.leave(); // half of it is no use to anybody
      this.wait = AGAIN;
    }));
  }
  /** The same for a cab that stands there itself: without the ground there is no way on. gone: whether nobody waits for it any more. */
  async stand(gone = () => false) {
    for (await this.want(); !this.here && !gone(); await this.want()) await new Promise((ok) => setTimeout(ok, 2000));
  }
  async bring() {
    const { city, metro, record, people } = this.g, from = performance.now(), get = (f, as) => load(`south/${f}`, as), far = (f, as) => load(`pieces/notia/far.${f}`, as);
    const [height, index, cover, boats, rail, squares, houses] = await Promise.all([get('height.bin'), get('index.json', 'json'), get('cover.bin'), get('boats.json', 'json'), get('rail.json', 'json'), far('json', 'json'), far('bin')]);
    const came = performance.now();
    await city.join({ height, index, cover, boats, houses: [squares, houses] });
    await ambient.join(city.south.grid);
    await people.trams.join();
    metro.join(rail);
    letter(true);
    this.here = true;
    record.note('south', { came: Math.round(came - from), stood: Math.round(performance.now() - came) });
  }
  leave() {
    const { city, metro, people } = this.g;
    this.here = false;
    this.coming = null;
    ambient.part();
    people.trams.part();
    metro.part();
    letter(false);
    city.part();
  }
  /** Every frame. fares: is somebody on the way there, or going to be? */
  update(dt, car, { ride, bound }) {
    if ((this.wait -= dt) > 0) return;
    const d = Math.min(...[car, ride?.dest, bound?.to].map((p) => (p ? this.far(p) : Infinity))) - this.sight;
    if (d < AHEAD) void this.want();
    else if (this.here && d > LEAVE) this.leave();
    else this.wait = 1;
  }
}
/** The same for the western suburbs, public/dytika: Αιγάλεω, Κορυδαλλός and what lies round them. There is no sea and no tram. */
export class Dytika extends South {
  constructor(game, sight) {
    super(game, sight, westward);
    this.called = 'dytika';
  }
  async bring() {
    const { city, metro, record } = this.g, from = performance.now(), get = (f, as) => load(`dytika/${f}`, as), far = (f, as) => load(`pieces/dytika/far.${f}`, as);
    const [height, index, cover, rail, squares, houses] = await Promise.all([get('height.bin'), get('index.json', 'json'), get('cover.bin'), get('rail.json', 'json'), far('json', 'json'), far('bin')]);
    const came = performance.now();
    await city.joinWest({ height, index, cover, houses: [squares, houses] });
    await ambient.joinWest(city.dytika.grid);
    Object.assign(city.dytika, { rocks: new Hash(12), glows: [] });
    metro.join(rail, 'dytika');
    this.here = true;
    record.note('dytika', { came: Math.round(came - from), stood: Math.round(performance.now() - came) });
  }
  leave() {
    const { city, metro } = this.g;
    this.here = false;
    this.coming = null;
    ambient.partWest();
    metro.part('dytika');
    city.partWest();
  }
}
/** And for each part of what lies round all of them, public/attica/<id>: Χαλάνδρι, Μαρούσι, Κηφισιά, Αχαρνές, the airport. sheet: of ATTICA in tools/geo.mjs. */
export class Attica extends South {
  constructor(game, sight, sheet) {
    super(game, sight, ({ x, z }) => offSheet(sheet, x, z));
    Object.assign(this, { sheet, called: `attica ${sheet.id}` });
  }
  async bring() {
    const { city, metro, record } = this.g, { sheet } = this, from = performance.now(), get = (f, as) => load(`attica/${sheet.id}/${f}`, as), far = (f, as) => load(`pieces/attica/${sheet.id}/far.${f}`, as), ground = (f) => (sheet.bare ? null : get(f));
    const [height, index, cover, rail, squares, houses] = await Promise.all([ground('height.bin'), get('index.json', 'json'), ground('cover.bin'), get('rail.json', 'json'), far('json', 'json'), far('bin')]);
    const came = performance.now(), part = await city.joinPart(sheet, { height, index, cover, houses: [squares, houses] });
    if (part.grid) await ambient.joinPart(sheet, part.grid);
    Object.assign(part, (this.own ??= { rocks: part.rocks, glows: part.glows })); // the metro puts its stairs into these once, and the part may come back
    if (rail.stations.length || rail.open.length || rail.tracks?.length) metro.join(rail, this.called, part);
    this.here = true;
    record.note('attica', { part: sheet.id, came: Math.round(came - from), stood: Math.round(performance.now() - came) });
  }
  leave() {
    const { city, metro } = this.g;
    this.here = false;
    this.coming = null;
    ambient.partPart(this.sheet);
    metro.part(this.called);
    city.partPart(this.sheet);
  }
}
