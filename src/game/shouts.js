// What somebody on foot shouts when the cab comes at them and they have to jump. Until 2 January 2027 everybody in every city said «Έι! Πρόσεχε!», and a whole group of them at once.
// The server has the lines recorded (LATER in lib/prompts.ts); one that is not there yet is left out. Nobody knows who drives, so no line says whether that is a man or a woman.
import { OLD, YOUNG } from './cast.js';
import { other } from './cries.js';

/** The game came with a recording of this one. */
export const FIRST = 'Έι! Πρόσεχε!';
/** any: wherever they are. walk: on the pavement. cross: on the road. again: others had to jump just before. old, young: only they say it. */
export const GREEK = {
  any: [
    FIRST, 'Σιγά, βρε παιδί μου!', 'Φρένο έχει αυτό;', 'Ώπα, ώπα, ώπα!', 'Τα μάτια σου μπροστά!', 'Κόψε λίγο!', 'Παρά τρίχα!', 'Κόρνα δεν έχεις;', 'Τόσο βιάζεσαι;', 'Παναγίτσα μου!', 'Τον αριθμό σου τον κράτησα!',
    'Χαιρετίσματα στη σχολή οδηγών!', 'Ταξί φώναξα, όχι ασθενοφόρο!', 'Πού το πας αυτό το πράγμα;', 'Μου κόπηκαν τα πόδια!', 'Ευχαριστώ, θα πάω με τα πόδια!', 'Έχω και οικογένεια!', 'Καλά, δεν με είδες;',
  ],
  walk: ['Πεζοδρόμιο είναι εδώ!', 'Ούτε στο πεζοδρόμιο δεν γλιτώνουμε!', 'Από εδώ περνάνε άνθρωποι!', 'Ο δρόμος είναι δίπλα!', 'Να σου κάνω και χώρο;', 'Λάθος λωρίδα πήρες!'],
  cross: ['Περνάω, δεν με βλέπεις;', 'Πεζός είμαι, όχι κώνος!', 'Άσε με να περάσω πρώτα!', 'Ένα λεπτό, να φτάσω απέναντι!'],
  again: ['Όλους θα μας πάρεις;', 'Έναν έναν μας κυνηγάς;', 'Φυλαχτείτε, έρχεται!', 'Πόντους παίρνεις για τον καθένα;'],
  old: [
    'Σιγά, παιδί μου, θα με στείλεις πριν την ώρα μου!', 'Δεν έχω πια πόδια για τέτοια!', 'Τέτοιο πήδημα είχα να κάνω από τον στρατό!', 'Ποιος σου έδωσε δίπλωμα, παιδί μου;', 'Αχ, η καρδιά μου!', 'Στα χρόνια μου φρενάρανε!',
    'Θα το πω στον γιο μου!', 'Το γόνατό μου!',
  ],
  young: ['Ρε, τι φάση;', 'Έλεος!', 'Πας καλά;', 'Το τράβηξε κανείς αυτό;', 'Μιλούσα στο τηλέφωνο!', 'Παραλίγο να μου πέσει ο καφές!', 'Αυτό θα το ανεβάσω!', 'Τα καινούρια μου παπούτσια!'],
};
/** In a city where most people speak English (`english` in its talk.js). Few, because each is recorded in every English voice. */
export const ENGLISH = {
  any: ['Oi! Watch it!', 'Steady on!', 'Brakes, mate! Brakes!', "Where's the fire?", 'Blimey, that was close!', 'I nearly dropped my tea!', "I'll take the bus, thanks!"],
  walk: ["It's a pavement, not a bus lane!", 'Shall I move the lamp post as well?'],
  cross: ["I'm a pedestrian, not a cone!"],
  again: [],
};

const GAP = 7, LONG = 30, OFTEN = 0.6; // seconds after one shout in which nobody else shouts; after so many somebody always does, and in between this share of them
const LATELY = 20, MINUTE = 60; // lines that are not heard again so soon; seconds
const LOCALS = 0.95; // of those on foot in a city that speaks English: more than of the passengers, whom a Greek driver attracts

/** What fits who they are and where they stand. What fits only them is in it twice. */
export function fitting({ old, mode, english, again }) {
  const all = english ? ENGLISH : GREEK, own = [...(mode === 'cross' ? all.cross : mode === 'walk' ? all.walk : []), ...(again ? all.again : []), ...((old ? all.old : all.young) || [])];
  return [...all.any, ...own, ...own];
}
export class Shouts {
  /** english: that of the city's talk.js, if most people speak it there. */
  constructor(english) {
    Object.assign(this, { english, lately: [], at: -1e9, jumps: [] });
  }
  /** Somebody has to jump. voice: theirs, going by their looks. now: seconds. can: whether a line can be heard in a voice. Returns what they say and with which voice, or null if they say nothing. */
  next({ voice, old, mode }, now, can = () => true, dice = Math.random) {
    this.jumps = [...this.jumps.filter((t) => now - t < MINUTE), now];
    const since = now - this.at;
    if (since < GAP || (since < LONG && dice() >= OFTEN)) return null;
    const english = !!this.english && dice() < LOCALS, who = english ? this.english.cast[voice] : voice;
    const lines = fitting({ old, mode, english, again: this.jumps.length > 3 }).map((l) => [l]), last = this.lately.at(-1);
    const [line] = other(lines.filter(([l]) => l !== last), { can: ([l]) => can(l, who), lately: this.lately, dice }) || [];
    if (!line || !can(line, who)) return null;
    (this.at = now), (this.lately = [...this.lately, line].slice(-LATELY));
    return [line, who];
  }
}
/** For the recordings: every line but the one the game has, with the voices that say it, and the English ones. */
export const SAID_BY = Object.entries(GREEK).flatMap(([k, l]) => l.filter((el) => el !== FIRST).map((el) => [el, k === 'old' ? OLD : k === 'young' ? YOUNG : [...YOUNG, ...OLD]]));
export const SAID_IN_ENGLISH = Object.values(ENGLISH).flat();
