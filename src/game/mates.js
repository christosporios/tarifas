// Friends in the game (lib/mates.ts), for whoever drives: which of them drive here now, says the city, and whether somebody waits for an answer. The page about them is ui/mates.js.
// Nobody has to answer while they drive: what there is to say is one line in a quiet moment, and requests are told together and seldom, however many come.
import { lull } from './follow.js';

const MIN = 60;
export const T = {
  calm: 2, // seconds with nothing else going on
  shown: 6,
  apart: 25, // from one line to the next
  asks: 10 * MIN, // and from one about requests to the next
};
const LATELY = 30 * MIN * 1000, BESIDE = 80; // milliseconds since somebody was heard on the wireless, and metres to a taxi: these the page offers by itself
const HEARD = 5, NEAR = 3; // so many of each
const all = (l) => { const s = l.map(({ licence, says }) => (says ? `${says} (ταξί ${licence})` : `ταξί ${licence}`)); return s.length === 1 ? s[0] : `${s.slice(0, -1).join(', ')} και ${s.at(-1)}`; }; // by what they call them, where they do

export class Mates {
  constructor(record, say) {
    Object.assign(this, { record, say, pals: new Set(), names: new Map(), here: new Map(), seen: new Set(), came: new Map(), news: new Map(), asks: 0, last: null, told: 0, calm: 0, wait: 0, quiet: 0, heard: new Map() }); // pals: the numbers of friends who drive here. names: what we call those of them who have a name from us, by number. seen: friends of whom they know that they do. told: of how many requests they know
  }
  /** We are at the wheel, or back: the city says anew who is here. anew: a new shift, and what was told in the last one may be told again. */
  begin(anew) {
    this.pals.clear(), this.names.clear(), this.here.clear(), this.came.clear(), this.news.clear();
    this.asks = 0;
    if (anew) this.seen.clear(), (this.told = this.quiet = 0);
  }
  hear({ here, asks, last }) {
    this.here = new Map(here.map(([id, licence]) => [id, licence]));
    this.pals.clear();
    for (const licence of this.here.values()) this.pals.add(licence);
    this.names.clear();
    for (const [, licence, , says] of here) if (says) this.names.set(licence, says);
    for (const list of [this.came, this.news]) for (const id of list.keys()) if (!this.here.has(id)) list.delete(id);
    for (const [id, licence, fresh, says] of here) {
      if (!this.seen.has(id)) this.seen.add(id), (fresh ? this.news : this.came).set(id, { licence, says });
      else for (const list of [this.news, this.came]) if (list.has(id)) list.set(id, { licence, says }); // has got a name meanwhile
    }
    for (const id of this.seen) if (!this.here.has(id)) this.seen.delete(id); // when they come back that is news
    this.asks = asks, this.last = last ?? null;
    if (asks < this.told) this.told = asks;
  }
  /** Somebody speaks on the wireless. */
  met(licence) {
    if (!Number.isInteger(licence)) return; // an admin, or nobody
    this.heard.delete(licence), this.heard.set(licence, performance.now()); // the last one last
  }
  /** Whom they may want to ask: who has spoken lately, the last one first, and the taxis beside them. may(n): not themselves, and nobody whom they do not want to hear. */
  around(near, { x, z }, may) {
    const now = performance.now(), ok = (n) => may(n) && !this.pals.has(n);
    const spoke = [...this.heard].reverse().filter(([n, at]) => now - at < LATELY && ok(n)).slice(0, HEARD).map(([licence, at]) => ({ licence, ago: Math.round(now - at) }));
    const beside = near.map((c) => ({ licence: c.licence, d: Math.hypot(c.x - x, c.z - z) })).filter((c) => c.d < BESIDE && ok(c.licence) && !spoke.some((s) => s.licence === c.licence)).sort((a, b) => a.d - b.d).slice(0, NEAR).map(({ licence }) => ({ licence, ago: 0 }));
    return [...spoke, ...beside];
  }
  /** They have the page open. */
  read() {
    this.told = this.asks;
    this.came.clear(), this.news.clear();
  }
  /** What there is to say now, or nothing. */
  get line() {
    if (this.news.size) return () => { const l = [...this.news.values()]; this.news.clear(); return `Γίνατε φίλοι: ${all(l)}.`; };
    if (this.asks > this.told && this.quiet <= 0) return () => {
      (this.told = this.asks), (this.quiet = T.asks);
      return this.asks === 1 ? `Το ταξί ${this.last} θέλει να γίνετε φίλοι. Απαντάτε από το μενού.` : `${this.asks} ταξί θέλουν να γίνετε φίλοι. Απαντάτε από το μενού.`;
    };
    if (this.came.size) return () => { const l = [...this.came.values()].sort((a, b) => a.licence - b.licence); this.came.clear(); return l.length === 1 ? `Οδηγεί τώρα ένας φίλος σας: ${all(l)}.` : `Οδηγούν τώρα ${l.length} φίλοι σας: ${all(l)}.`; };
    return null;
  }
  /** Every frame in which the street is there to be seen. taken: another line stands over it. */
  update(dt, game, taken) {
    (this.wait -= dt), (this.quiet -= dt);
    const { line } = this;
    this.calm = line && this.wait <= 0 && !taken && this.record.there && lull(game) ? this.calm + dt : 0;
    if (this.calm < T.calm) return;
    this.calm = 0, this.wait = T.apart;
    this.say(line(), T.shown);
    if (game.tips) game.tips.wait = Math.max(game.tips.wait, T.shown + 4); // one thing at a time
  }
}
