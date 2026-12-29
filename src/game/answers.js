// How the driver answers without talking: two buttons over the road, on the keys 1 and 2. They are the same two whoever has asked, a passenger or somebody at the window, and wherever it can be
// said that way the first is a yes and the second a no. Whoever has a pass can say it as well, and the buttons stay. A plain yes or no is understood here, in the page.
import { plain } from './out.js';

const YES = /^(ναι|αμε|(ε)?νταξει|οκ|οκει|ok|okay|yes|yeah|sure|of course|φυσικα|βεβαι\S*|αντε|καλα|ωραια|τελεια|συμφων\S*|καν\S*|φτιαξ\S*|φτιαχ\S*|βαλ\S*|αλλαξ\S*|παμε(?! (απο|προσ|στ\S*|δεξια|αριστερα|ευθεια))|φυγαμε|ελα|γιατι οχι|(το|τα|τισ) θελω)( |$)/;
const NO = /(^| )(οχι|μπα|δεν|δε|μη|μην|αλλη φορα|αστ[οα]|ασ[ετ]\S*|αφησ\S*|ακριβ\S*|φυγε(τε)?|τιποτα|παρ\S* δρομο|διαιτ\S*|no|nope|not)( |$)|^ευχαριστω/;
/** Without what people say before they say something: «εεε, ναι» is a yes. */
export const bare = (text) => plain(text).replace(/^((ε+μ*|α+|μ+|χμ+|ω+|λοιπον|κοιτα|ρε|φιλε) )+/, '');
/** What the driver makes of a question, in their own words: true, false, or undefined if it is neither. more: other words that are a yes to this one. */
export function agrees(text, more) {
  const t = bare(text);
  if (!t || t.split(' ').length > 8 || /[;?]\s*$/.test(text) || /(^| )(αν|αλλα|if|but)( |$)/.test(t)) return undefined;
  return (YES.test(t) || more?.test(t)) && !NO.test(t.replace(/^γιατι οχι/, '')) ? true : NO.test(t) ? false : undefined;
}
/** For `hears` below: the same, and whoever reads out what stands on one of the two buttons means that one. */
export const means = (more) => (text, says) => {
  const t = plain(text), i = says.findIndex((s) => t && [s, s.split(',')[0]].some((w) => plain(w) === t));
  return i < 0 ? agrees(text, more) : !i;
};

const PATIENCE = 11; // seconds

export class Answers {
  open = []; // what the driver has been asked. Only the last one is on the screen: that is the latest, but a passenger waits while somebody at the window is served
  gone = null; // a question whose buttons have gone, to which a spoken answer still counts for a while
  sorry = null; // one that got a no or no answer, and that they may still say yes to: see `minds`
  constructor(fares) {
    this.f = fares;
  }
  get now() {
    return this.open.at(-1);
  }
  /**
   * to: who asks, for the log. says: what stands on the two buttons. secs: how long they wait for it once the driver has heard the question, if not as long as most people do.
   * give(i, by): what becomes of the answer, 0 or 1. by: 'key', 'button', 'voice', or 'silence' if there was none. silent: which of the two that is, null if neither. A line runs along the foot of that one.
   * most: seconds after which it is over, however long the question took to be heard.
   * hears(text, says): what spoken words are, true for the first and false for the second, or a number that `give` gets as it is. Without it they are no answer, and the question is over once the driver talks.
   * late: seconds after the end for which that still counts.
   * minds(text): whether these words are a yes to this and to nothing else. They count until the passenger has got out, also after a no.
   * own: the driver has brought it up. There is nothing to hear first, and a no does not interrupt what the passenger is saying.
   * big: the first of the two is large and yellow, for what most who are asked have come for.
   * window: they stand outside, so nobody else has to be there to be talked to. again(): they ask once more, because that was no answer.
   */
  ask(q) {
    q.left = q.secs ??= PATIENCE;
    q.silent ??= null;
    q.age = 0;
    this.gone = null;
    const served = q.window ? -1 : this.open.findIndex((o) => o.window);
    this.open.splice(served < 0 ? this.open.length : served, 0, q);
    this.show();
    return q;
  }
  /** It is no longer asked. */
  drop(q) {
    if (!this.open.includes(q)) return;
    this.open = this.open.filter((o) => o !== q);
    this.show();
  }
  /** Nobody has answered it. */
  lapse(q) {
    if (!this.open.includes(q)) return;
    this.drop(q);
    if (q.late) this.gone = q;
    if (q.minds) this.sorry = q;
    q.give(q.silent, 'silence');
  }
  show() {
    const { now, f: { g: { hud }, talk } } = this, window = !!now?.window;
    hud.choices(now?.says ?? null, now?.silent, now?.big);
    if (window !== !!this.window) (this.window = window), talk.window?.(window);
  }
  /** The driver answers, with 0 or 1. False if nobody has asked anything. */
  give(i, by) {
    const { now, f } = this;
    if (!now) return false;
    f.g.record.note('reply', { to: now.to, first: !i, by });
    if (by !== 'voice' && !(now.own && i)) f.talk.stop?.();
    this.drop(now);
    this.sorry = i && now.minds ? now : this.sorry === now ? null : this.sorry;
    now.give(i, by);
    return true;
  }
  /** The driver has said something: was that the answer? */
  hears(text) {
    const { sorry } = this;
    let q = this.now || this.gone, says = q?.hears?.(text, q.says);
    if (says === undefined && sorry?.minds(text)) (q = sorry), (says = true);
    if (says === undefined) return false;
    if (q !== this.now) (this.gone = null), this.open.push(q);
    return this.give(typeof says === 'number' ? says : says ? 0 : 1, 'voice');
  }
  /** What this one has asked, if a yes to it still counts. */
  waits(to) {
    return [this.now, this.sorry].find((q) => q?.to === to);
  }
  /** The driver has said yes to this one in words that only the server understands (`way` in lib/talk/ask.ts). False if nobody has asked it. */
  takes(to) {
    const q = this.waits(to);
    if (!q) return false;
    if (q !== this.now) this.open.push(q);
    return this.give(0, 'voice');
  }
  update(dt) {
    const { now: q, gone, f } = this;
    if (gone && (gone.late -= dt) <= 0) this.gone = null;
    if (!q || (f.talk.busy && !(q.own && f.talk.state === 'answering')) || f.g.map?.open) return; // the driver may be saying it, or is looking up where that is: the map lies over the buttons
    q.age += dt;
    if (q.window || q.own || (f.hush <= 0 && !f.queue.length) || q.age > q.most) q.left -= dt;
    if (q.left <= 0) return this.lapse(q);
    if (q.silent !== null) f.g.hud.runs(1 - q.left / q.secs);
  }
}
