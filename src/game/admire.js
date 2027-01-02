// What passengers say about what the driver has bought from the street seller (street/seller.js) and what stands and hangs in the cab since then. One remark in a ride, and not in every one,
// but always from the first who sees something new. They ask for nothing: whoever has something to say about the cab simply enjoys the ride a little more.
import { TALK } from '#talk';
import { bought } from './bought.js';
import { open } from './workshop.js';

const OFTEN = 0.4, SOONEST = 20, NEW = 10, END = 200; // how many passengers say something, seconds into the ride, and if there is something new, and metres before its end where they are busy with getting out
const MANY = 3; // so many of DRESS, and it is no longer a taxi
export const DRESS = ['doily', 'fringe', 'leopard', 'lights'];
/** Hours when the lights show. The seller has them only then. */
export const dark = (hour) => hour > 18.1 || hour < 6.3;

/** el, en: as everywhere. old: from somebody old. when: only if it fits. */
export const REMARKS = {
  tree: [{ el: 'Πεύκο γράφει. Μυρίζει ταξί.', en: 'It says pine. It smells of taxi.' }],
  magnet: [{ el: 'Το μαγνητάκι το λέει καλά. Εγώ απλώς το επαναλαμβάνω.', en: "I can't read what the magnet says. I hope it's about slowing down.", when: (g) => Math.abs(g.car.v) > 9 }],
  dog: [{ el: 'Το σκυλάκι συμφωνεί με ό,τι λέω. Πρώτη φορά μου συμβαίνει.', en: "Your little dog agrees with everything I say. That's a first." }],
  doily: [
    { el: 'Το ίδιο σεμεδάκι έχει η γιαγιά μου. Πάνω στην τηλεόραση.', en: 'My grandmother has the same doily. On top of the television.' },
    { el: 'Ωραίο σεμεδάκι. Μια τηλεόραση λείπει από πάνω.', en: 'Lovely doily. All it needs is a television on top.' },
    { el: 'Πλεκτό στο χέρι. Στην τρίτη σειρά λείπει ένας πόντος, αλλά δεν είπα τίποτα.', en: "Crocheted by hand. There's a stitch missing in the third row, but I said nothing.", old: true },
  ],
  fringe: [
    { el: 'Εισιτήριο κόβετε εσείς ή περνάει εισπράκτορας;', en: 'Do I buy a ticket from you, or does somebody come round?' },
    { el: 'Τα κρόσσια δείχνουν πότε έρχεται στροφή. Λίγο αργά, αλλά το δείχνουν.', en: "The fringe shows when there's a bend. A little late, but it does show.", when: (g) => Math.abs(g.car.v) > 4 },
    { el: 'Τέτοια κρόσσια είχε το ΚΤΕΛ για το χωριό μου. Ζαλίστηκα ήδη, από συνήθεια.', en: "The coach to my village had a fringe like that. I'm feeling sick already, out of habit." },
  ],
  leopard: [
    { el: 'Έχω παντόφλες στο ίδιο σχέδιο. Πηγαίνουν πιο σιγά.', en: 'I have slippers in the same pattern. They go slower.' },
    { el: 'Η θεία μου έχει παλτό από αυτό. Εκείνο δεν στρίβει.', en: "My aunt has a coat like that. Hers doesn't steer." },
    { el: 'Το τιμόνι το ταΐζετε;', en: 'Do you have to feed the steering wheel?' },
  ],
  lights: [
    { el: 'Έχει ορχήστρα απόψε ή μόνο μουσική από το ραδιόφωνο;', en: 'Is there a band tonight, or just the radio?' },
    { el: 'Έχω δει ενυδρεία με λιγότερο μπλε.', en: "I've seen aquariums with less blue." },
    { el: 'Ωραίο φως. Εδώ μέσα δεν θα με γνώριζε ούτε η μάνα μου.', en: "Nice light. My own mother wouldn't recognise me in here." },
  ],
  fan: [
    { el: 'Το ανεμιστηράκι με κοίταξε, φύσηξε και γύρισε αλλού. Σαν υπάλληλος σε γκισέ.', en: 'Your little fan looked at me, blew, and turned away. Like a clerk at a counter.' },
    { el: 'Σιδερένιο ανεμιστηράκι. Τέτοιο είχε ο παππούς μου στο καφενείο. Φυσούσε μόνο εκείνον.', en: 'An iron fan. My grandfather had one in his café. It only ever blew on him.' },
    { el: 'Αυτό το ανεμιστηράκι κάνει περισσότερες στροφές από εμάς.', en: 'That little fan makes more turns than we do.' },
  ],
  all: [
    { el: 'Εσείς εδώ μένετε;', en: 'Do you live in here?' },
    { el: 'Πιο ωραία από το σαλόνι μου. Κι εκεί δεν πληρώνω με το χιλιόμετρο.', en: "Nicer than my living room. And there I don't pay by the kilometre." },
    { el: 'Μόνο το τζάκι λείπει.', en: "All that's missing is a fireplace." },
  ],
};
export const LINES = Object.values(REMARKS).flat();
/** The same for those who talk with the driver: what they have before their eyes. */
const SEEN = { leopard: 'a leopard cover on the steering wheel', fringe: 'a gold fringe along the windscreen', doily: 'a large white crocheted doily over the dashboard, as a grandmother has on the television', lights: 'blue neon light', fan: 'a small old iron fan that turns to and fro, high up at the window of the front passenger' };

/** What can be seen now of all that the driver has bought. */
const seen = (hour, has) => Object.keys(REMARKS).filter((id) => has.has(id) && (id !== 'lights' || (dark(hour) && !bought.dim)));
/** For <ride>: '' in a cab like any other. seats: which of FITS in cars.js they have. */
export function sight(hour, { seen: has } = bought, seats = 'stock') {
  const all = seen(hour, has).flatMap((id) => SEEN[id] || []);
  if (seats === 'beads') all.push('covers of wooden beads on the front seats, as old taxi drivers have them');
  return all.length ? ` In the cab the passenger sees ${all.join(', ')}.` : '';
}

/** Part of Fares. R.looked: this passenger has had a look round, R.admired: and has said something about what. */
export class Admire {
  constructor(fares) {
    this.f = fares;
    this.fresh = null; // bought a moment ago, and nobody has said anything about it yet
    this.told = [];
  }
  /** One of the lines that fit, not one of the last ones if there is another; null if none does. */
  pick(R, has = bought.seen, luck = Math.random) {
    const { g } = this.f, ids = seen(g.clock.hour, has), one = (l) => l[Math.floor(luck() * l.length)], many = DRESS.filter((id) => ids.includes(id)).length >= MANY;
    const from = this.fresh ? [this.fresh] : many && luck() < 0.3 ? ['all'] : ids, fits = from.flatMap((id) => (TALK.admired?.[id] ?? REMARKS[id]).filter((l) => (!l.old || R.p.old) && (!l.when || l.when(g))).map((l) => ({ id, l }))), news = fits.filter(({ l }) => !this.told.includes(l));
    return one(news.length ? news : fits) || null;
  }
  /** d: metres to the destination. */
  update(R, d) {
    const { f } = this, { clock } = f.g;
    if (this.fresh && (!bought.seen.has(this.fresh) || this.fresh === 'lights' && !dark(clock.hour))) this.fresh = null;
    if (R.t < (this.fresh ? NEW : SOONEST) || !this.fresh && (R.looked || R.smelled > 0) || d < END || f.workshop.waits(R, d) || !open(f, R)) return;
    if (!seen(clock.hour, bought.seen).length) return;
    if (!this.fresh && Math.random() > OFTEN) return void (R.looked = true);
    const it = this.pick(R);
    if (!it) return; // it may fit later
    this.fresh = null;
    this.told = [...this.told, it.l].slice(-9);
    R.looked = true, R.admired = it.id;
    R.mood++;
    R.openAt = Math.max(R.openAt || 0, R.t + 15); // no other subject right after it
    f.say(it.l.el, it.l.en);
    f.g.record.note('admired', { ware: it.id });
  }
}
