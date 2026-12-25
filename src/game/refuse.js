// «Κέντρο δεν πάω.» For a few seconds after somebody has said where to go the driver can refuse: with a key, a button, or in words, if the passenger hears them.
// Most get out. Now and then one stays and promises more, rather in the rain, at night and when it is far. Then the driver can refuse again. Saying nothing is a yes, both times.
import { bare } from '../ui/bits.js';

const THINK = 5, LATEST = 18; // seconds to make up one's mind, from when the passenger has said it, and until it is over, however long that takes to be heard
const PAUSE = 1.3; // seconds until they answer: as long as it takes to read what the driver says
const STAYS = 0.3, RAIN = 0.2, NIGHT = 0.1, FAR = 0.1, MOST = 0.6; // how many stay after the first no, and how many more when it is hard to find another cab
const RAISES = 0.25; // of those, how many go up once more
const HARD = 0.6; // for each passenger refused in a row: whoever refuses everybody finds fewer who beg
const LONG = 4000; // metres of a long ride

/** What they say as they get out: after the first no, and after one to more money. */
export const LEAVE = [
  ['Τότε γιατί σταματήσατε;', 'Then why did you stop?'],
  ['Πέμπτο ταξί που μου το λέει σήμερα.', "You're the fifth cab to tell me that today."],
  ['Καλά. Με τα πόδια πιο γρήγορα θα πάω.', "Fine. I'll be faster on foot."],
  ['Κατάλαβα. Εκεί δεν πάει ποτέ κανείς.', 'I see. Nobody ever goes there.'],
  ['Μάλιστα. Θα πάρω το μετρό.', "Right. I'll take the metro."],
];
export const STILL = [
  ['Ούτε με λεφτά; Τι να πω.', 'Not even for money? What can I say.'],
  ['Με τόσα θα αγόραζα ποδήλατο. Γεια σας.', 'For that much I could buy a bicycle. Goodbye.'],
  ['Εσείς χάνετε.', 'Your loss.'],
];
/** What they promise on top of everything else, in euros. when: only then. */
export const OFFERS = [
  { extra: 3, el: 'Ελάτε τώρα. Τρία ευρώ παραπάνω σας δίνω.', en: "Oh, come on. I'll give you three euros extra." },
  { extra: 3, el: 'Μη μου το κάνετε αυτό. Βάζω τρία ευρώ παραπάνω.', en: "Don't do this to me. I'll add three euros." },
  { extra: 5, el: 'Βιάζομαι πολύ. Με πέντε ευρώ παραπάνω;', en: "I'm in a real hurry. For five euros extra?" },
  { extra: 5, when: 'rain', el: 'Με τέτοια βροχή; Πέντε ευρώ παραπάνω σας δίνω.', en: "In this rain? I'll give you five euros extra." },
  { extra: 5, when: 'night', el: 'Τέτοια ώρα δεν περνάει άλλο ταξί. Πέντε ευρώ παραπάνω σας δίνω.', en: "There's no other cab at this hour. I'll give you five euros extra." },
  { extra: 10, when: 'far', el: 'Το ξέρω ότι είναι μακριά. Δέκα ευρώ παραπάνω σας δίνω.', en: "I know it's far. I'll give you ten euros extra." },
];
/** What it goes up to. */
export const MORE = {
  3: { extra: 5, el: 'Πέντε, και δεν το ξανασυζητάμε.', en: "Five, and that's final." },
  5: { extra: 10, el: 'Καλά, δέκα. Παραπάνω δεν πάω ούτε εγώ.', en: "All right, ten. That's as far as I go." },
  10: { extra: 15, el: 'Δεκαπέντε. Με τόσα πήγαινα αεροπορικώς.', en: 'Fifteen. I could have flown for that.' },
};
/** What they say when the driver takes them after all. */
export const DEAL = [
  ['Να είστε καλά.', 'Bless you.'],
  ['Επιτέλους, ένας άνθρωπος.', 'At last, a human being.'],
  ['Ωραία. Πάμε, πριν το μετανιώσω.', "Good. Let's go, before I change my mind."],
];
/** All of it, for whoever records it. */
export const LINES = [...LEAVE, ...STILL, ...[...OFFERS, ...Object.values(MORE)].map((o) => [o.el, o.en]), ...DEAL];

/** How likely they are to stay after the first no. hard: how many passengers before them were refused in a row. */
export const stays = ({ rain, night, far }, hard = 0) => Math.min(MOST, STAYS + (rain ? RAIN : 0) + (night ? NIGHT : 0) + (far ? FAR : 0)) * HARD ** hard;

const plain = (s) => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/ς/g, 'σ').replace(/[^\p{L}'\s]/gu, ' ').replace(/\s+/g, ' ').trim();
const NO = /(?:^| )δεν? (?:(?:σασ|σε|θα|μπορω|να) )*(?:παω|πηγαινω|παμε|παιρνω|παρω|γινεται|μπορω)(?: (.+))?$/, NOT = /(?:don't|do not|can't|cannot|won't|not) (?:go|going|drive|driving|take|taking)(?: (.+))?$/;
const PLAIN = /^((οχι|μπα|αποκλειεται|με τιποτα|no|nope|no way|sorry|λυπαμαι|συγγνωμη|ευχαριστω|κυριε|κυρια μου|φιλε|thanks|thank you)( |$))+$/, WORD = /^(οχι|μπα|αποκλειεται|με τιποτα|no|nope)( |$)|( )(οχι|no)( |$)/, NEVER = /^ουτε (με|για) /;
const ELSE = /(^| )(γιατι|αν|μηπωσ|οταν|why|if)( |$)/, AFTER = /^(εκει|κει|προσ|κατα|τα|κεντρο|τοσο|μακρια|σημερα|τωρα|πια|λυπαμαι|συγγνωμη|φιλε|κυριε|κυρια|μου|στ[οηα]|στην|στον|στισ|στουσ|με|τιποτα|there|to|the|that|so|far|today|now|you|sorry|downtown|sir|madam)$/;
/** Whether that is a plain no to a passenger who has just said where to go, or what they would pay. place: where, in both languages. Anything else is for the server (lib/talk): it may be an excuse, or a word about the way. */
export function declines(text, place = '') {
  const t = plain(text), words = t.split(' ');
  if (!t || words.length > 8 || /[;?]\s*$/.test(text) || ELSE.test(t)) return false;
  if ((PLAIN.test(t) && WORD.test(t)) || NEVER.test(t)) return true;
  const m = NO.exec(t) || NOT.exec(t), names = plain(place).split(' ').filter((w) => w.length > 2).map((w) => w.slice(0, 4));
  return !!m && (m[1] || '').split(' ').every((w) => !w || AFTER.test(w) || names.includes(w.slice(0, 4)));
}

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const SAID = { 3: ['τρία', 'three'], 5: ['πέντε', 'five'], 10: ['δέκα', 'ten'], 15: ['δεκαπέντε', 'fifteen'] };

export class Refusal {
  step = null; // 'may': the driver can refuse. 'no': they have, and the passenger thinks about it
  hard = 0;
  constructor(fares) {
    this.f = fares;
  }
  /** Whether the driver can refuse now. */
  get on() {
    return this.step === 'may';
  }
  /** Somebody has got in. */
  begin() {
    this.nos = this.offer = 0;
    this.ask();
  }
  ask() {
    this.step = 'may';
    this.left = THINK;
    this.age = 0;
    this.f.g.hud.refuse(1);
  }
  end() {
    if (!this.step) return;
    this.step = null;
    this.f.g.hud.refuse(null);
  }
  update(dt) {
    const { f } = this, R = f.ride;
    if (!this.step) return;
    if (this.nos) R.expect += dt; // it does not make them late
    if (!this.on) return void ((this.wait -= dt) <= 0 && this.reply(R));
    if (f.talk.busy) return; // the driver may be saying it
    this.age += dt;
    if ((f.hush <= 0 && !f.queue.length) || this.age > LATEST) this.left -= dt;
    if (this.left <= 0) this.settle();
    else f.g.hud.refuse(this.left / THINK);
  }
  /** The driver refuses. by: key, button or voice. False if it is too late for that. */
  no(by) {
    const { f, offer } = this, R = f.ride;
    if (!this.on) return false;
    f.talk.stop();
    f.hold();
    f.g.sound.hushNow();
    f.queue.length = 0;
    this.end();
    this.step = 'no';
    this.wait = by === 'voice' ? 0.3 : PAUSE;
    this.by = by;
    this.nos++;
    R.mood--; // nobody likes to beg: that is felt in the tip, and seen in the mirror
    if (by !== 'voice') f.say(...(offer ? [`Ούτε με ${SAID[offer][0]}.`, `Not even for ${SAID[offer][1]}.`] : [`${bare(R.dest.el).split(',')[0]} δεν πάω.`, `I'm not going to ${R.dest.en}.`]), 'me');
    return true;
  }
  /** What the passenger makes of it. */
  reply(R) {
    const { f, offer } = this, { clock, weather, hud, record } = f.g, when = { rain: weather.rain > 0.12, night: clock.hour < 5, far: R.dist > LONG };
    const more = offer ? Math.random() < RAISES && MORE[offer] : Math.random() < stays(when, this.hard) && pick(this.fit(when));
    if (this.nos === 1) this.hard++;
    record.note('refuse', { by: this.by, no: this.nos, ...(more && { extra: more.extra }) });
    if (!more) return this.end(), f.quit(pick(offer ? STILL : LEAVE), 'refused');
    this.offer = more.extra;
    f.say(more.el, more.en);
    hud.promise(more.extra);
    this.ask();
  }
  /** What suits now, if anything does. */
  fit(when) {
    const now = OFFERS.filter((o) => when[o.when]);
    return now.length ? now : OFFERS.filter((o) => !o.when);
  }
  /** The driver takes them. heard: they have answered something, and the passenger answers that. */
  settle(heard) {
    const { f, offer } = this, R = f.ride;
    if (!this.on) return;
    this.end();
    if (!this.nos) return void (this.hard = 0);
    R.extra = offer;
    f.g.record.note('deal', { extra: offer });
    if (!heard) f.say(...pick(DEAL));
  }
}
