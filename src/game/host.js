// The first passenger of somebody new, who says how things are done: that the arrow shows the way, that they are an AI and answer, that the others answer only with a pass, and that there is more to find. It is one passenger like any other, with a trade and a face, and between these lines there is only what the driver asks.
// Who has this passenger is drawn by the server (lib/tutorial.ts): a trial since 28 Dec 2026. What they know of the game, and what they only hint at, is in lib/talk/roles.ts.
import { keyFor } from '../ui/keys.js';
import { open } from './workshop.js';

/** Recorded in every voice that can be the first (LATER in lib/prompts.ts), so none of it says whether a man or a woman speaks. The words are the owner's. */
export const LINES = {
  hello: ['Πρώτη μέρα; Καλώς ήρθατε. Το βέλος δείχνει τον δρόμο.', 'First day? Welcome. The arrow shows the way.'],
  ai: ['Μην τρομάξετε, είμαι τεχνητή νοημοσύνη. Μιλήστε μου, απαντάω.', "Don't be alarmed, I'm an artificial intelligence. Talk to me, I answer."],
  earn: ['Εδώ πληρώνουν τις καλές ιστορίες. Όσο πιο απίστευτη, τόσο πιο μεγάλο το τιπ.', 'Good stories are paid for here. The harder to believe, the bigger the tip.'],
  pass: ['Σήμερα κερνάω εγώ την κουβέντα. Οι άλλοι πελάτες απαντούν μόνο με πάσο.', 'Today the talk is on me. The other passengers only answer with a pass.'],
  has: ['Έχετε και πάσο, βλέπω. Θα σας απαντούν όλοι.', 'And you have a pass, I see. They will all answer you.'],
  city: ['Η πόλη είναι όλη ανοιχτή. Χωρίς πελάτη, πάτε όπου θέλετε.', 'The whole city is open. Without a passenger you go wherever you like.'],
  others: ['Τα άλλα ταξί τα οδηγούν αληθινοί παίκτες.', 'The other taxis are driven by real players.'],
  radio: ['Με τον ασύρματο μιλάτε στους άλλους οδηγούς. Τον ανοίγετε, κρατάτε πατημένο το κουμπί του, και σας ακούνε όλοι. Γι\' αυτό ευγενικά.', 'On the wireless you talk to the other drivers. You switch it on, hold down its button, and they all hear you. So be kind.'],
  find: ['Πελάτες βρίσκετε όπου σας κάνουν νόημα, και στις πιάτσες.', 'You find passengers wherever somebody waves, and at the taxi ranks.'],
  more: ['Κυκλοφορούν και κάτι παράξενοι πελάτες. Δεν λέω ποιοι, θα τους γνωρίσετε.', "There are some strange passengers about. I won't say who, you will meet them."],
  bye: ['Κρατήστε τα ρέστα. Στον δρόμο πουλάνε διάφορα, θα σας χρειαστούν.', 'Keep the change. They sell all sorts of things on the road, you will need it.'],
};
/** How many of them there are, the most first: the number is rounded down, and with fewer than the last one there is none. Every step is recorded in every voice, so there are few. */
export const COUNTS = [[200, 'Πάνω από διακόσιοι παίζουν τώρα.', 'Over two hundred are playing now.'], [100, 'Πάνω από εκατό παίζουν τώρα.', 'Over a hundred are playing now.'], [50, 'Πάνω από πενήντα παίζουν τώρα.', 'Over fifty are playing now.']];
/** What the driver could ask, on the note beside the button to talk, and how: whoever has never done it does not know that the button is for this. how: what they talk with, null for the button on a phone. */
export const ask = (how) => [[how ? `Κρατήστε το ${how} και ρωτήστε ό,τι θέλετε.` : 'Πατήστε «Μιλήστε στον πελάτη» και ρωτήστε ό,τι θέλετε.'], ['Πώς βγάζω πιο πολλά λεφτά;']];
/** How far they go: metres as the crow flies, and by road. Their lines and the silence between them take about a hundred seconds. The first passenger of all others goes as near as possible, and whoever drove well was there after forty, with half of it unsaid and no moment to ask anything (the owner's first try, 28 Dec 2026). From then until the next evening it was 1100 to 1700 metres by road, and fewer got to the end of it than of any other first ride, above all on phones. */
export const FAR = { least: 480, span: [560, 1100], road: [750, 1200] };
const START = 2; // seconds into the ride
const PEACE = { ai: 2, earn: 14, pass: 8, city: 9, others: 9, radio: 4, find: 9, more: 9 }, AFTER = 3; // seconds of silence before each of them: the longest is the driver's, right after they were told that they can talk. And before the one about the pass once they have had an answer
const NEAR = 320, END = 90; // metres before the end where the last one is due, and where nothing new begins
const LAST = ['ai', 'pass', 'city', 'others', 'radio'], MOST = 4; // what somebody who arrives sooner still has to know, and how many of these at the most: nothing else holds them up
const KERB = 0.7, MIC = 12, MOVES = 3; // at the kerb: seconds between two lines, how long they wait for somebody whose browser is asking for the microphone, and the speed in m/s at which the driver is not only pulling in but has had enough of it

/** ?tutorial and ?tutorial=0 choose, to try it out. */
const wanted = (() => {
  const v = new URLSearchParams(globalThis.location?.search).get('tutorial');
  return v === null ? null : v !== '0';
})();

export class Host {
  constructor(fares, chosen = wanted) {
    this.f = fares;
    this.chosen = chosen;
  }
  /** Whether somebody who gets in now will be that passenger. */
  greets(p = {}) {
    const { f } = this;
    return !f.done && !p.guest && !p.tourist && (this.chosen ?? f.g.record?.tutorial === 'on');
  }
  /** Somebody gets in. was: the same ride, before the page was closed: then it goes on as it was. */
  board(R, was) {
    R.host = was ? was.host || null : this.greets({ ...R.p, tourist: R.tourist }) ? { said: [], at: 0 } : null;
    if (R.host) this.f.g.sound.preload(Object.values(LINES).map((l) => l[0]), R.p.voice);
  }
  /** Whether the driver can be heard at all: not without a microphone, nor when there are no answers left. */
  get hears() {
    const { on, can } = this.f.talk;
    return on && !!can.hear;
  }
  /** What has not been said yet and is for this driver, in order. They invite the driver to talk once, and after that they explain (the owner's word of 28 Dec 2026). Whoever has talked to them wants to know at once whether it goes on like this. */
  left(R) {
    const { hears } = this, all = ['hello', 'ai', ...(R.turns ? ['pass', 'earn'] : ['earn', 'pass']), 'others', 'radio', 'city', 'find', 'more'];
    return all.filter((id) => !R.host.said.includes(id) && (hears || !['ai', 'earn', 'pass'].includes(id)) && (id !== 'radio' || this.radio));
  }
  update(R, d) {
    const { f } = this, H = R.host;
    this.meets(R);
    if (f.talk.busy || f.hush > 0 || this.reads) return void (H.at = R.t); // since when it has been quiet
    if (R.told || !open(f, R) || R.t < START || d < END) return;
    const [id] = this.left(R);
    if (!id || (id === 'more' && R.left > Math.max(NEAR, R.dist * 0.3))) return;
    if (H.said.length && R.t - H.at < (id === 'pass' && R.turns ? AFTER : PEACE[id])) return;
    this.say(R, id);
  }
  /** They have arrived, and it is quiet: what matters most and has not been said yet comes now, before the receipt. False once they can pay. */
  settles(R, dt) {
    const H = R.host;
    if (H.done || R.out || R.quits) return false;
    if (this.reads) return true;
    if (this.f.talk.asking && (H.mic = (H.mic || 0) + dt) < MIC) return true; // the browser is asking for the microphone: they want to say something
    H.rest = (H.rest || 0) + dt;
    const all = this.left(R), id = (H.kerb || 0) < MOST && LAST.find((l) => all.includes(l));
    if (!id) return !(H.done = true);
    if (H.rest > KERB) (H.rest = 0), (H.kerb = (H.kerb || 0) + 1), this.say(R, id);
    return true;
  }
  /** A driver who moves on after they have begun with that has heard enough, and is paid all the same: nobody is taken along for a line. Before that they have only stopped badly, and it goes on at the next stop. */
  enough(R, speed) {
    const H = R.host;
    return !!H.kerb && (H.done ||= speed > MOVES) && !R.out && !R.quits;
  }
  say(R, id) {
    const { hud, record, pad, touch } = this.f.g;
    R.host.said.push(id);
    record.note('tutorial', { line: id, ride: R.key, t: Math.round(R.t) });
    this.f.say(...(id === 'others' ? this.others : LINES[id === 'pass' && this.pass ? 'has' : id]));
    if (id === 'radio') this.radio.introduce();
    if (id !== 'ai') return;
    R.invited = true;
    if (!R.turns) hud.advice(...ask(pad?.on ? pad.names.lb : touch ? null : keyFor('Space')));
  }
  /** Whether they have a pass, or keys of their own: then there is nothing to explain about it. */
  get pass() {
    return !this.f.talk.can.tasting;
  }
  /** The wireless, if it is there for this driver and they may speak on it. It is for adults, and whoever has refused its rules does not hear of it again. */
  get radio() {
    const { extra, only } = this.f.g.licence || {};
    if (globalThis.trying) return { introduce: () => this.f.g.hud.toast('Εδώ μόνο δοκιμάζετε. Στο παιχνίδι ανάβει τώρα το κουμπί του ασυρμάτου.', 7) }; // who only tries the ride (src/trying.js) has no city and no wireless, and is to hear all of it
    return !only && extra?.introduce && !extra.refused ? extra : null;
  }
  /** The driver has asked about it before it was explained: what they are told of its button has to be true, so it is there from then on. */
  meets(R) {
    const H = R.host, n = R.talk?.length || 0;
    if (H.met || H.heard === n) return;
    H.heard = n;
    if (R.talk?.some((l) => /ασ[υύ]ρμ/i.test(l.text)) && this.radio) (H.met = true), this.radio.introduce();
  }
  /** A page with rules is over the street, or the sign of a strike: nobody talks over what has to be read. */
  get reads() {
    const { door, extra } = this.f.g.licence || {};
    return !!(door?.chosen || extra?.sign);
  }
  /** The other players, and how many as far as we know. */
  get others() {
    const { record } = this.f.g, some = COUNTS.find(([n]) => record.drivers > n), all = [LINES.others, ...(some ? [some.slice(1)] : [])];
    return [0, 1].map((k) => all.map((l) => l[k]).join(' '));
  }
  /** As they pay. */
  bye(R) {
    R.host.said.push('bye');
    this.f.g.record.note('tutorial', { line: 'bye', ride: R.key, t: Math.round(R.t) });
    return LINES.bye;
  }
}
