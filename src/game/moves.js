// What a driver has goes to another device, or comes here from one: between the pages about it (ui/move.js) and our server (lib/moves.ts), and what this browser keeps (save.js).
const post = async (data) => {
  const r = await fetch('play/move', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) });
  return r.status === 429 ? { is: 'enough' } : r.json();
};
/** Six letters and digits: a code for this. Those of a friend and of a pass are shorter and longer. */
export const moving = (text) => text.replace(/[^\p{L}\d]/gu, '').length === 6;

const SPARE = 60e3; // milliseconds of the life of a code that are left for the other browser to open and for somebody to press there

/** Each answer says how it went in `is`: ok, or why not (WHY in ui/move.js). */
export class Moves {
  constructor(save, send = post) {
    this.save = save;
    this.send = async (data) => {
      const is = await send(data).catch(() => null);
      return is?.is ? is : { is: 'failed' };
    };
  }
  /** A code for all that they have: { code, left: milliseconds that it is good for }. Only once all of it is with us. */
  async ask() {
    return (await this.save.safe()) ? this.send({}) : { is: 'failed' };
  }
  /** The same ahead of time, for a button that leads to another browser of this phone: a page may only open that one at the press itself, and not once somebody has answered. tell(on): there is one, and later that it is over. */
  async early(tell) {
    if (!this.code) await (this.asking ??= this.ask().then(({ code, left }) => {
      this.asking = null;
      if (code) this.kept = { code: code.replace('-', ''), until: performance.now() + left - SPARE };
    }));
    if (!this.code) return;
    tell(true);
    setTimeout(() => tell(false), this.kept.until - performance.now());
  }
  /** That one, for as long as it is good. */
  get code() {
    return this.kept?.until > performance.now() ? this.kept.code : '';
  }
  /** Asks at once whether it has gone. Then the page starts over. */
  look() {
    return this.save.bring({ ask: true });
  }
  /** What a code would bring, and what is here: { has, mine }. */
  see(code) {
    return this.send({ code });
  }
  /** The code of a pass, typed in here: whether all that its holder has, or had who held it before, could come along: { code, has, mine }. Otherwise it brings only the pass. Our server decides, by what is here as well, so it has to have all of that. */
  async behind(pass) {
    return this.save.empty() || (await this.save.safe()) ? this.send({ pass }) : { is: 'none' };
  }
  /** It comes here, and the page starts over with it. What was here goes nowhere any more. */
  async take(code) {
    const { save } = this, { off } = save;
    await save.busy;
    save.off = true;
    const is = await this.send({ code, take: true });
    if (is.is === 'ok') save.arrive(is);
    else (save.off = off), is.is === 'failed' && (save.asked = false); // it may have come all the same, and only the answer is lost: then the page asks anew what is theirs, and gets it
    return is;
  }
}
