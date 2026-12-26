// Our Instagram, said twice: under the start button for as long as the game loads, and once in a player's life while driving, after twenty minutes of it.
// Whoever has opened it does not hear of it again. How many see and open it: `insta:` in the counts by day (lib/log.ts).
export const INSTAGRAM = 'tarifas.cab', PAGE = `https://instagram.com/${INSTAGRAM}`;
export const AFTER = 20 * 60, CALM = 4, SHOWN = 15; // seconds: of driving, over all shifts; with nothing else going on; and how long it stays
const EVERY = 10, STORE = 'tarifas-instagram'; // how often the driving is written down

/** Whether there is a moment for a line that has nothing to do with the driving: the cab is empty and nobody says anything, and it never comes on top of an advert. */
const lull = ({ fares, first, hud, map, onair }) => fares.state === 'free' && fares.hush <= 0 && !fares.queue.length && !fares.talk.busy && !first.on && !hud.busy && !map.open && !onair.soon;

export class Follow {
  /** show(on): the line over the street. */
  constructor(record, show) {
    Object.assign(this, { record, show, secs: 0, told: false, opened: false, on: false, calm: 0, left: 0, unsaved: 0 });
    try {
      const { secs, told, opened } = JSON.parse(localStorage.getItem(STORE)) || {};
      Object.assign(this, { secs: +secs || 0, told: !!told, opened: !!opened });
    } catch {}
  }
  /** It stands somewhere: `load`, `drive`. */
  seen(at) {
    this.record.note('insta', { at });
  }
  /** They have opened it, from there or from the foot of the menu: `foot`. */
  open(at) {
    this.record.note('insta', { at, opened: true });
    this.opened = true;
    this.save();
    this.hide();
  }
  /** Every frame of a shift. taken: what is new in the game stands in its place, and does not wait for it (updates.js). */
  update(dt, game, taken) {
    if (this.on) return void (((this.left -= dt) <= 0 || game.onair.soon || taken) && this.hide());
    if (this.told || this.opened) return;
    if (this.record.there) (this.secs += dt), (this.unsaved += dt);
    if (this.unsaved > EVERY) this.save();
    this.calm = this.secs >= AFTER && lull(game) && !taken ? this.calm + dt : 0;
    if (this.calm < CALM) return;
    this.told = true;
    this.save();
    this.left = SHOWN;
    this.show((this.on = true));
    this.seen('drive');
  }
  hide() {
    if (this.on) this.show((this.on = false));
  }
  save() {
    this.unsaved = 0;
    try {
      localStorage.setItem(STORE, JSON.stringify({ secs: Math.round(this.secs), told: this.told, opened: this.opened }));
    } catch {}
  }
}
