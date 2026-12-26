// For the log: how often the cab waited at a red light by day, and what kept the street seller from it. He should come about every twenty minutes, and nobody can see from outside why he does not.
const MANY = 6; // red lights in one note

export class Waits {
  constructor(street) {
    Object.assign(this, { st: street, tally: {}, now: null });
  }
  /** One light is one wait, however often the cab rolls on a little before it. */
  update(playing) {
    const { seller, g: { fares, record } } = this.st, { still, step, why } = seller;
    if (playing && fares.done > 0 && fares.red()) {
      if (still <= 2.2) return;
      this.now ||= why; // the first reason, for it is then that he would have to set out
      if (step && step !== 'go') this.now = 'came';
      else if (why === 'no room' && this.now !== 'came') this.now = why;
      return;
    }
    const what = this.now;
    this.now = null;
    if (!what || what === 'asleep') return;
    this.tally[what] = (this.tally[what] || 0) + 1;
    if (Object.values(this.tally).reduce((a, b) => a + b) < MANY) return;
    record.note('waits', this.tally);
    this.tally = {};
  }
}
