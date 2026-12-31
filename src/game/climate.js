// The air of the cab: on and off with 3, or in the menu. Its key in the dashboard has a light (cab/vents.js), but whoever drives does not see that far down, so it is said as well. From November to March it warms, and all the rest of the year it cools.
// It costs nothing: petrol goes by the kilometre (petrol.js). But whoever sits in the back feels it: some ask for it, and some have something to say about it.
import { dayAt, hot } from './season.js';
import { choose, lines } from './souvlaki.js';
import { open, yesNo } from './workshop.js';

const RISE = 0.8; // seconds until the fan blows as hard as it can
const OFTEN = 0.25, SOONEST = 25, END = 220; // how many passengers say something about it, seconds into the ride, and metres before its end where nobody begins
const DAY = [10, 22]; // the hours when a cab without it is too hot in summer
const KEEPS = 9; // so many remarks are remembered, so that the same one does not come again soon

/** When a cab has to be warmed. */
export const cold = (ms) => dayAt(ms).m < 4 || dayAt(ms).m > 10;

export const SAY = { warm: 'Ανοίξατε τη ζέστη', cool: 'Ανοίξατε τον κλιματισμό', off: 'Κλείσατε τον αέρα' };
const ON = ['Το ανάβω.', "I'll turn it on."];
/** What they say, [Greek, English], and the two answers with what they say to those, what it does to their mood, and whether the air is on after it.
 *  if: { on, need: 'cool', 'warm' or null, gap: the driver's window is open, old }. Whoever finds it pleasant enjoys the ride a little more. */
export const REMARKS = [
  { id: 'show', if: (is) => !is.on && is.need === 'cool', say: ['Το κλιματιστικό δουλεύει ή το έχετε για ντεκόρ;', 'Does the air conditioning work, or is it for show?'], answers: [
    [ON, ['Επιτέλους. Είχα αρχίσει να γίνομαι σούπα.', 'At last. I was turning into soup.'], 1, true],
    [['Ανοίξτε παράθυρο.', 'Open a window.'], ['Το άνοιξα. Μπήκε κι άλλο καλοκαίρι.', 'I did. More summer came in.'], 0]] },
  { id: 'egg', if: (is) => !is.on && is.need === 'cool', say: ['Στο κάθισμα εδώ ψήνεται αβγό. Λίγο αέρα έχουμε;', 'You could fry an egg on this seat. Is there any air?'], answers: [
    [ON, ['Κρίμα το αβγό.', 'Pity about the egg.'], 1, true],
    [['Σε λίγο φτάνουμε.', 'We are nearly there.'], ['Κι εγώ σε λίγο λιώνω.', 'And I have nearly melted.'], 0]] },
  { id: 'fridge', if: (is) => !is.on && is.need === 'warm', say: ['Ταξί σταμάτησα ή ψυγείο;', 'Did I stop a taxi or a fridge?'], answers: [
    [ON, ['Α, ταξί.', 'Ah, a taxi.'], 1, true],
    [['Το κρύο κάνει καλό.', 'The cold is good for you.'], ['Στα ψάρια.', 'If you are a fish.'], 0]] },
  { id: 'breath', if: (is) => !is.on && is.need === 'warm', say: ['Βλέπω την ανάσα μου. Ζέστη έχει το ταξί;', 'I can see my breath. Does this cab have any heating?'], answers: [
    [ON, ['Ευχαριστώ. Νιώθω πάλι τα δάχτυλά μου. Είναι όλα εδώ.', 'Thank you. I can feel my fingers again. They are all here.'], 1, true],
    [['Κουμπωθείτε.', 'Button up.'], ['Έτσι έλεγε κι ο πατέρας μου. Εκείνος πλήρωνε το πετρέλαιο.', 'My father used to say that. He was the one who paid for the oil.'], 0]] },
  { id: 'street', if: (is) => is.on && is.gap && is.need === 'cool', say: ['Με ανοιχτό παράθυρο; Δροσίζουμε και τον δρόμο, δηλαδή.', 'With the window open? So we are cooling the street as well.'] },
  { id: 'stove', if: (is) => is.on && is.gap && is.need === 'warm', say: ['Με ανοιχτό παράθυρο; Ζεσταίνουμε και τον δρόμο, δηλαδή.', 'With the window open? So we are heating the street as well.'] },
  { id: 'neck', if: (is) => is.on && !is.gap && is.need === 'cool' && is.old, old: true, say: ['Με χτυπάει στον σβέρκο. Ως την Πέμπτη δεν θα γυρίζω κεφάλι.', 'It blows on my neck. I will not turn my head until Thursday.'], answers: [
    [['Το κλείνω.', "I'll turn it off."], ['Να είστε καλά. Τώρα βέβαια σκάμε.', 'Bless you. Now of course we are boiling.'], 1, false],
    [['Αλλάξτε θέση.', 'Change seats.'], ['Άλλαξα. Με ακολουθεί.', 'I did. It follows me.'], 0]] },
  { id: 'cool', if: (is) => is.on && !is.gap && is.need === 'cool', say: ['Τι δροσιά. Αν έχει κίνηση, εμένα δεν με πειράζει.', 'So cool in here. If there is traffic, I do not mind.'], mood: 1 },
  { id: 'square', if: (is) => is.on && !is.gap && is.need === 'cool', say: ['Τέτοια δροσιά έχει μόνο η τράπεζα. Εκεί όμως δεν με πάνε πουθενά.', 'Only the bank is as cool as this. But the bank takes me nowhere.'], mood: 1 },
  { id: 'vote', if: (is) => is.on && !is.gap && is.need === 'warm', say: ['Πιο ζεστά από το σπίτι μου. Εκεί το ψηφίζουμε πρώτα.', 'Warmer than my flat. There the whole building votes on it first.'], mood: 1 },
  { id: 'socks', if: (is) => is.on && !is.gap && is.need === 'warm', say: ['Βγάζω το παλτό. Αν βγάλω και τις κάλτσες, χαμηλώστε το.', 'I am taking my coat off. If the socks go too, turn it down.'], mood: 1 },
];
/** All that is said aloud, for whoever records it. */
export const LINES = lines(REMARKS);
const AGREE = /(^| )(αναβω|αναψτε|αναψω|βαζω|ανοιγω|αμεσως|βεβαια|φυσικα|κλεινω|κλεισω|yes|sure|right away|of course)( |$)/; // that is a yes as well

/** What the key does. on: it blows, blow: how hard, from 0 to 1. */
export class Climate {
  on = false;
  blow = 0;
  constructor(g) {
    this.g = g;
  }
  get warms() { return cold(this.g.clock.now); }
  /** What somebody without it would miss right now. */
  get need() {
    const { now, hour } = this.g.clock;
    return this.warms ? 'warm' : hot(now) && hour >= DAY[0] && hour < DAY[1] ? 'cool' : null;
  }
  /** The key. Whoever has just been asked for it has answered with that. */
  press() {
    const { fares, record, hud } = this.g, asked = (q) => q?.to === 'climate' && q.turns === !this.on;
    record.use('climate');
    if (asked(fares.ride?.ask)) fares.hold(true); // they are still saying it
    if (asked(fares.answers.now)) return void fares.answers.give(0, 'key');
    this.set(!this.on);
    hud.toast(SAY[!this.on ? 'off' : this.warms ? 'warm' : 'cool'], 2.5);
  }
  set(on) {
    if (on === this.on) return;
    this.on = on;
    this.g.sound.click();
  }
  update(dt) {
    const to = this.on ? 1 : 0, d = to - this.blow;
    if (d) this.blow = Math.abs(d) <= dt / RISE ? to : this.blow + (Math.sign(d) * dt) / RISE;
    this.g.sound.breeze = this.blow;
  }
}

/** Part of Fares. R.aired: when they said something about it, or -1 if they will not. */
export class Comfort {
  told = [];
  constructor(fares) {
    this.f = fares;
  }
  /** d: metres to the destination. */
  update(R, d) {
    const { f } = this, { climate, sound, record } = f.g;
    if (R.aired || !climate?.need || !f.done || R.t < SOONEST || d < END || f.workshop.waits(R, d) || !open(f, R)) return;
    if (R.smelled > 0 || R.admired || Math.random() > OFTEN) return void (R.aired = -1); // one thing in the cab is enough for a ride
    const r = choose(REMARKS, { on: climate.on, need: climate.need, gap: sound.open > 0, old: R.p.old, luck: Math.random() }, this.told);
    if (!r) return void (R.aired = -1);
    R.aired = R.t;
    R.openAt = Math.max(R.openAt || 0, R.t + 15); // no other subject right after it
    this.told = [...this.told, r.id].slice(-KEEPS);
    const note = (yes) => record.note('aired', { of: r.id, ...(yes !== undefined && { yes }) });
    f.say(...r.say);
    if (!r.answers) return (R.mood += r.mood || 0), note();
    R.ask = yesNo('climate', r.answers.map(([mine, reply, mood, on], i) => [mine, [reply], mood, () => (on !== undefined && climate.set(on), note(!i))]), AGREE);
    R.ask.turns = r.answers[0][3];
  }
}
