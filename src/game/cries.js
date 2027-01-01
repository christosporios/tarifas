// What a passenger says when the cab runs into something, and when they say nothing. How hard it was and what it does to the ride is in bumps.js.
// The server has the lines recorded (LATER in lib/prompts.ts); one that is not there yet is left out.
import { OLD, YOUNG } from './cast.js';

export const EASILY = ['Σιγά σιγά, δεν βιάζομαι.', "Easy, I'm in no hurry."]; // not from whoever wanted to be there as fast as possible
/** To a hard one, next to what is in `heavy`. The game came with recordings of these. */
export const OUCH = [
  ['Προσέχετε, άνθρωπέ μου!', 'Watch it, man!'],
  ['Παναγία μου!', 'Good Lord!'],
  ['Σιγά! Θα μας σκοτώσετε!', "Slow down! You'll get us killed!"],
];
/** Cries, without a remark: also from whoever shows somebody new around. */
export const CRIES = [
  ['Παναγία Παρθένα!', 'Holy Virgin!'], ['Ο Χριστός κι η μάνα του!', 'Christ and his mother!'], ['Ο Χριστός κι η Παναγία!', 'Christ and the Virgin Mary!'], ['Χριστέ μου!', 'Jesus!'],
  ['Κύριε ελέησον!', 'Lord have mercy!'], ['Ήμαρτον, Παναγία μου!', 'Forgive us, Holy Mother!'], ['Ωχ, μανούλα μου!', 'Oh, mama!'],
  ['Αμάν!', 'Oh no!'], ['Φρένο! Φρένο!', 'Brake! Brake!'], ['Θεέ μου, κάνε να φτάσω!', 'God, let me get there!'],
];
/** By how hard it was. any: whatever it was. car, parked, fixed: what the cab ran into, fixed being a wall, a tree or a post. again: not the first one of this ride. */
export const LINES = {
  light: {
    any: [
      EASILY, ['Κάτι ακουμπήσαμε.', 'We touched something.'], ['Αυτό ήταν δικό μας ή δικό τους;', 'Was that ours or theirs?'],
      ['Ώπα.', 'Oops.'], ['Τι ήταν αυτό;', 'What was that?'], ['Με το μαλακό.', 'Gently.'], ['Αυτό ακούστηκε ακριβό.', 'That sounded expensive.'], ['Εγώ δεν είδα τίποτα.', "I didn't see a thing."],
      ['Εντάξει, δεν έγινε τίποτα.', 'All right, no harm done.'], ['Μια γρατζουνιά είναι, δεν φαίνεται.', "It's a scratch, nobody will notice."], ['Το ακούσατε κι εσείς, έτσι;', 'You heard that too, right?'],
      ['Η ζώνη πιάνει. Μόλις το είδα.', 'The seat belt works. I just found out.'], ['Καλά που δεν κρατούσα καφέ.', "Good thing I wasn't holding a coffee."],
    ],
    car: [['Χάρηκε κι αυτός για τη γνωριμία.', "He's delighted to meet you too."], ['Κάτι λέει ο άλλος. Ευχές δεν είναι.', "He's saying something. Not best wishes."], ['Κρατάμε και μια απόσταση, λένε.', 'People say you should keep a distance.']],
    parked: [['Αυτό ήταν παρκαρισμένο.', 'That one was parked.'], ['Αφήστε του ένα χαρτάκι.', 'Leave him a note.'], ['Τον ήθελε τον καθρέφτη του;', 'Did he need that mirror?']],
    fixed: [['Αυτό ήταν εκεί από πριν.', 'That was already there.'], ['Ούτε που κουνήθηκε.', "It didn't even budge."], ['Ο δρόμος είναι δίπλα.', 'The road is right next to it.']],
    again: [
      ['Πάλι;', 'Again?'], ['Τα μετράτε ή να τα μετράω εγώ;', 'Are you counting, or shall I?'], ['Το κάνετε επίτηδες;', 'Are you doing it on purpose?'], ['Άρχισα να το συνηθίζω.', "I'm getting used to it."],
      ['Έχουμε πολλά ακόμα;', 'Many more to come?'], ['Και μετά φταίνε τα λεωφορεία.', 'And then people blame the buses.'],
    ],
  },
  heavy: {
    any: [
      ...OUCH, ...CRIES, ['Πάει, μας σκότωσε!', "That's it, we're dead!"], ['Κι έλεγα να πάρω το μετρό...', 'And I nearly took the metro...'], ['Νύχτα το πήρατε το δίπλωμα;', 'Did you win your licence in a raffle?'],
      ['Ζω; Ζω.', "Am I alive? I'm alive."], ['Μου κόπηκε η ανάσα!', 'That took my breath away!'], ['Εμένα με περιμένουν στο σπίτι!', 'I have people waiting for me at home!'], ['Η καρδιά μου πήγε στην Κούλουρη!', 'My heart is in my mouth!'],
      ['Είδα όλη μου τη ζωή. Είχε πολλή κίνηση.', 'My whole life flashed by. There was a lot of traffic.'], ['Κράνος για πίσω έχετε;', 'Do you have a helmet for the back seat?'], ['Αυτό θα το νιώθω μέχρι το Πάσχα.', "I'll be feeling that until Easter."],
    ],
    car: [['Καλά, δεν τον είδατε;', "Didn't you see him?"], ['Τον κάναμε ακορντεόν!', 'We turned him into an accordion!'], ['Είχε και φώτα και απ’ όλα!', 'He had lights and everything!']],
    parked: [['Σε παρκαρισμένο; Σοβαρά τώρα;', 'A parked one? Seriously?'], ['Κάποιος θα κατέβει το πρωί και θα κλάψει.', 'Somebody will come down in the morning and cry.']],
    fixed: [['Από εκεί δεν έχει δρόμο!', "There's no road through there!"], ['Αυτό ήταν εκεί από τότε που γεννήθηκα!', "That's been there since I was born!"], ['Δεν χωράγαμε, σας το λέω εγώ.', "We didn't fit, I can tell you that."]],
    again: [
      ['Όχι πάλι!', 'Not again!'], ['Παίζουμε συγκρουόμενα;', 'Are we playing bumper cars?'], ['Έχετε ποσοστά από το συνεργείο;', 'Do you get a cut from the garage?'], ['Ένα ένα τα παίρνετε;', 'Are you taking them one by one?'],
      ['Δώστε μου εμένα το τιμόνι!', 'Give me the wheel!'],
    ],
  },
};
/** What only the old or only the young say. Tourists have one voice and none of these. */
export const AGED = {
  light: { old: ['Σιγά, παιδί μου, έχω και μέση.', 'Στην ηλικία μου αυτά μετράνε διπλά.', 'Ξύπνησε το γόνατό μου τώρα.'], young: ['Μου έπεσε το κινητό.', 'Ευτυχώς δεν τραβούσα βίντεο.'] },
  heavy: { old: ['Έχω περάσει τρεις σεισμούς, τέτοιο κούνημα δεν είδα!', 'Τα χάπια μου! Πού είναι τα χάπια μου;', 'Παιδί μου, έχω εγγόνια!'], young: ['Η μάνα μου είχε δίκιο για τα ταξί!', 'Έχω μια ζωή μπροστά μου!'] },
};
/** With a child in the cab nobody cries out that they will die, however hard it was. */
export const CHILD = [['Όλα καλά, όλα καλά. Ένα μπαμ ήταν.', "All good, all good. It was only a bang."], ['Μπροστά στο παιδί, σας παρακαλώ.', 'Not in front of the child, please.'], ['Πιο σιγά, έχουμε και παιδί μέσα.', "Slower, there's a child in here."]];
/** Another driver has run into the cab. Whose fault it was the city says later, so nobody here says it. */
export const RAMMED = [['Αυτός έπεσε πάνω μας!', 'He ran into us!'], ['Πού πάει αυτός;', "Where does he think he's going?"], ['Ποιος μας έσπρωξε;', 'Who pushed us?'], ['Τι έπαθε αυτός;', "What's got into him?"], ['Αν θέλετε μάρτυρα, εδώ είμαι.', "If you need a witness, I'm here."]];
/** All that anybody may say, with the voices of those who do, for the recordings. */
export const SAID = [...new Map([...Object.values(LINES).flatMap((l) => Object.values(l).flat()), ...CHILD, ...RAMMED].map((l) => [l[0], l])).values()].filter((l) => !OUCH.includes(l));
export const SAID_BY = Object.values(AGED).flatMap(({ old, young }) => [...old.map((el) => [el, OLD]), ...young.map((el) => [el, YOUNG])]);

/** How often they only hold on and say nothing. */
export const QUIET = { light: 0.3, heavy: 0.15, rammed: 0.3 };
export const LATELY = 30; // lines that are not said again so soon, in whatever ride

/** What may be said to this one. how: light, heavy or rammed. what: what the cab ran into. What fits just this crash or this passenger is in it twice. */
export function fitting(how, { what, again, old, tourist, host, child, hurry }) {
  if (how === 'rammed') return RAMMED;
  if (host) return [...OUCH, ...CRIES];
  const calm = (l) => l !== EASILY;
  if (child) return [...CHILD, ...CHILD, ...LINES.light.any.filter(calm)];
  const all = LINES[how], own = [...(all[what] || []), ...(again ? all.again : []), ...(tourist ? [] : AGED[how][old ? 'old' : 'young'].map((el) => [el, '']))];
  return [...(hurry ? all.any.filter(calm) : all.any), ...own, ...own];
}
/** One of them, or null for silence. can: whether it can be heard. ride: what this passenger has said already. lately: what was said last in any ride, the newest at the end. */
export function cry(how, who, { can = () => true, ride = [], lately = [], dice = Math.random } = {}) {
  if (dice() < QUIET[how]) return null;
  return other(fitting(how, who), { can, ride, lately, dice });
}
/** One of these lines that this passenger has not said, and that was not heard lately. Null if there is none left: rather nothing than the same again. */
export function other(lines, { can = () => true, ride = [], lately = [], dice = Math.random } = {}) {
  const heard = lines.filter(can), fresh = (heard.length ? heard : lines).filter((l) => !ride.includes(l[0]));
  if (!fresh.length) return null;
  const newest = fresh.filter((l) => !lately.includes(l[0])), last = Math.min(...fresh.map((l) => lately.lastIndexOf(l[0]))), pool = newest.length ? newest : fresh.filter((l) => lately.lastIndexOf(l[0]) === last);
  return pool[Math.floor(dice() * pool.length)];
}
