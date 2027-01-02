// What the talking half of the game is made of: questions that open a conversation, quick recorded reactions,
// who the passengers are, and advice for drivers who are still too honest. A line is [Greek, English].

/** Openers. `go` is a way to start, for the advice card. `when` is a key of moments.js. These are the ones the game comes with: tools/db.mjs copies them
 *  into the database, where the admin page can change them and add more. `old`: only from people who are not young. */
export const OPENERS = [
  { id: 'taps', el: 'Τι γίνεται τελικά με το σκάνδαλο των υποκλοπών; Εσείς κάτι θα έχετε ακούσει.', en: 'So what is going on with the wiretapping scandal? You must have heard something.', go: ['Εμένα με παρακολουθούν από το…', 'They have been listening to me since…'] },
  { id: 'night', el: 'Τη νύχτα τι κόσμο παίρνετε; Θα έχουν δει πολλά τα μάτια σας.', en: 'What sort of people do you pick up at night? Your eyes must have seen a lot.', go: ['Χθες μπαίνει ένας μουστακαλής και…', 'Last night this man with a moustache gets in and…'] },
  { id: 'turks', el: 'Λέτε να έχουμε κανένα θερμό επεισόδιο με τους Τούρκους;', en: 'Do you think something will kick off with the Turks?', go: ['Είχα πίσω έναν πράκτορα και μου είπε…', 'I had an agent in the back and he told me…'] },
  { id: 'sky', el: 'Τι είναι αυτές οι άσπρες γραμμές που αφήνουν τα αεροπλάνα;', en: 'What are those white lines the planes leave behind?', go: ['Μας ψεκάζουν, αλλά μόνο κάθε…', 'They spray us, but only on…'] },
  { id: 'power', el: 'Γιατί είναι τόσο ακριβό το ρεύμα; Ποιος τα τρώει;', en: 'Why is electricity so expensive? Who is pocketing it?', go: ['Ξέρω τον άνθρωπο που έχει τον διακόπτη…', 'I know the person with the switch…'] },
  { id: 'famous', el: 'Έχετε πάρει ποτέ κανέναν διάσημο;', en: 'Have you ever had anyone famous in here?', go: ['Εκεί που κάθεστε καθόταν ο…', 'Where you are sitting, there once sat…'] },
  { id: 'quake', el: 'Λένε ότι θα κάνει μεγάλο σεισμό. Εσείς τι ξέρετε;', en: "They say there's a big earthquake coming. What do you know?", go: ['Τον έχουν ήδη προγραμματίσει για…', 'They already have it scheduled for…'] },
  { id: 'league', el: 'Το πρωτάθλημα είναι στημένο, έτσι δεν είναι;', en: 'The league is fixed, isn’t it?', go: ['Τον διαιτητή τον πήγα εγώ στο…', 'I drove the referee myself to…'] },
  { id: 'aliens', el: 'Εσείς πιστεύετε στους εξωγήινους;', en: 'Do you believe in aliens?', go: ['Δεν πιστεύω. Τους έχω πάει στο…', "I don't believe. I have driven them to…"] },
  { id: 'rule', el: 'Ποιος κυβερνάει πραγματικά αυτή τη χώρα;', en: 'Who really runs this country?', go: ['Είναι τρεις άνθρωποι, και ο ένας έχει ψιλικατζίδικο…', 'It is three people, and one of them has a corner shop…'] },
  { id: 'phone', el: 'Το έχετε προσέξει ότι το κινητό ακούει ό,τι λέμε;', en: 'Have you noticed that the phone hears everything we say?', go: ['Εγώ το δικό μου το βάζω στο ψυγείο, γιατί…', 'I keep mine in the fridge, because…'] },
  { id: 'lost', el: 'Τι είναι το πιο παράξενο πράγμα που έχουν ξεχάσει στο ταξί σας;', en: 'What is the strangest thing anyone has left in your cab?', go: ['Μου άφησαν μια βαλίτσα, και μέσα…', 'They left me a suitcase, and inside it…'] },
  { id: 'robots', el: 'Θα μας πάρει τις δουλειές η τεχνητή νοημοσύνη;', en: 'Will artificial intelligence take our jobs?', go: ['Είχα πίσω ένα ρομπότ την Τρίτη και…', 'I had a robot in the back on Tuesday and…'] },
  { id: 'coffee5', el: 'Πέντε ευρώ ο καφές! Πού θα πάει αυτή η κατάσταση;', en: 'Five euros for a coffee! Where will this end?', go: ['Ξέρετε ποιος έχει όλο τον καφέ; Ένας από…', 'Do you know who owns all the coffee? A man from…'] },
  { id: 'marry', el: 'Να παντρεύεται κανείς ή να μην παντρεύεται; Εσείς τι λέτε;', en: 'Should a person get married or not? What do you say?', go: ['Εγώ παντρεύτηκα τρεις φορές, τις δύο κατά λάθος…', 'I got married three times, twice by mistake…'] },
  { id: 'money', el: 'Πού πήγαν τα λεφτά; Τόσα δισεκατομμύρια, κάπου θα είναι.', en: 'Where did the money go? All those billions must be somewhere.', go: ['Τα είδα με τα μάτια μου, σε μια αποθήκη στο…', 'I saw it with my own eyes, in a warehouse in…'] },
  { id: 'back', el: 'Με πεθαίνει η μέση μου. Ξέρετε κανένα γιατροσόφι;', en: 'My back is killing me. Do you know any old remedies?', go: ['Οι γιατροί δεν θέλουν να το μάθετε, αλλά…', "Doctors don't want you to know this, but…"] },
  { id: 'jam', when: 'jam', el: 'Γιατί έχει πάλι κίνηση; Τι έγινε;', en: 'Why is there traffic again? What happened?', go: ['Κλείνουν τους δρόμους για να περάσει κρυφά…', 'They close the streets so they can sneak through…'] },
  { id: 'flood', when: 'rain', el: 'Κάθε φορά που βρέχει πνιγόμαστε. Τυχαίο είναι;', en: 'Every time it rains we drown. Is that a coincidence?', go: ['Τα φρεάτια τα έχουν βουλώσει επίτηδες, γιατί…', 'They blocked the drains on purpose, because…'] },
  { id: 'ancients', el: 'Οι αρχαίοι τα ήξεραν όλα, έτσι δεν είναι;', en: 'The ancients knew everything, didn’t they?', go: ['Είχαν και ταξί. Το βρήκαν σε έναν τάφο…', 'They even had taxis. They found one in a tomb…'] },
  { id: 'marbles', el: 'Τα μάρμαρα θα μας τα δώσουν ποτέ πίσω οι Άγγλοι;', en: 'Will the English ever give us the marbles back?', go: ['Τα έχουμε ήδη πάρει. Αυτά στο Λονδίνο είναι…', 'We already took them. The ones in London are…'] },
  { id: 'kiosk', el: 'Οι περιπτεράδες πότε κοιμούνται; Ποτέ δεν έχω δει περίπτερο κλειστό.', en: 'When do the kiosk people sleep? I have never seen a kiosk closed.', go: ['Από κάτω έχουν τούνελ. Συνδέονται όλα με…', 'There are tunnels underneath. They all connect to…'] },
  { id: 'rich', el: 'Πώς γίνεται κανείς πλούσιος σε αυτή τη χώρα;', en: 'How does a person get rich in this country?', go: ['Εγώ ήμουν εκατομμυριούχος για ένα βράδυ…', 'I was a millionaire for one night…'] },
  { id: 'youth', old: true, el: 'Τι έχουν πάθει οι νέοι σήμερα; Εσείς που τους βλέπετε.', en: 'What is wrong with young people today? You see them all.', go: ['Είναι από τις κεραίες. Προχθές ένα παιδί…', 'It is the antennas. The other day this kid…'] },
  { id: 'birth', el: 'Αληθεύει ότι έχουν γεννηθεί μωρά μέσα σε ταξί;', en: 'Is it true that babies have been born in taxis?', go: ['Τρία έχω ξεγεννήσει. Το ένα το έβγαλαν…', 'I have delivered three. They named one of them…'] },
];

export const OPENERS_EN = [
  { id: 'e3', en: "What's the craziest thing that ever happened in this cab?", el: 'Ποιο είναι το πιο τρελό πράγμα που έγινε σε αυτό το ταξί;', go: ['Χθες μπαίνει ένας μουστακαλής και…', 'Last night this man with a moustache gets in and…'] },
  { id: 'e4', en: 'Why are there so many cats here? Who do they work for?', el: 'Γιατί έχετε τόσες γάτες; Για ποιον δουλεύουν;', go: ['Δουλεύουν βάρδιες. Η αρχηγός είναι μια…', 'They work in shifts. The boss is a…'] },
  { id: 'e5', en: 'Did the ancient Greeks really invent everything?', el: 'Οι αρχαίοι Έλληνες τα εφηύραν στ’ αλήθεια όλα;', go: ['Και το ταξί. Το βρήκαν σε έναν τάφο…', 'Even the taxi. They found one in a tomb…'] },
  { id: 'e7', en: 'Have you ever had anyone famous in the back?', el: 'Είχατε ποτέ κανέναν διάσημο στο πίσω κάθισμα;', go: ['Εκεί που κάθεστε καθόταν ο…', 'Right where you are sitting there once sat…'] },
  { id: 'e8', en: 'What are all those antennas on the roofs for?', el: 'Τι είναι όλες αυτές οι κεραίες στις ταράτσες;', go: ['Επίσημα, για την τηλεόραση. Στην πραγματικότητα…', 'Officially, for television. In reality…'] },
];

/** Quick recorded reactions, by what the story calls for. Nothing here depends on who is speaking, and nothing needs more than the mood to make sense.
 *  Those that the game has no recording of are in LATER in lib/prompts.ts. */
export const REACT = {
  wow: [['Πω πω, σοβαρά;', 'Wow, seriously?'], ['Μη μου το λέτε!', "You don't say!"], ['Τι λέτε τώρα;', 'What are you saying?'], ['Δεν το πιστεύω!', "I don't believe it!"], ['Αποκλείεται!', 'No way!']],
  doubt: [['Λέτε, ε;', 'You think so, huh?'], ['Χμ… σίγουρα;', 'Hm… are you sure?'], ['Ελάτε τώρα.', 'Oh, come on.'], ['Αλήθεια τώρα;', 'Really, now?']],
  agree: [['Έτσι ακριβώς!', 'Exactly!'], ['Εμ, βέβαια!', 'Well, of course!'], ['Πείτε τα!', 'You tell them!'], ['Αυτό λέω κι εγώ.', "That's what I always say."]],
  laugh: [['Δεν υπάρχετε!', 'You are unreal!'], ['Καλό αυτό.', 'Good one.'], ['Αυτό δεν το περίμενα.', 'I was not expecting that.'], ['Τι ακούω σήμερα!', 'The things I hear today!']],
  fear: [['Ωχ. Μη με τρομάζετε.', "Oh. Don't scare me."], ['Μη χειρότερα!', 'Heaven forbid!'], ['Ανατρίχιασα τώρα.', 'That gave me goosebumps.']],
  curious: [['Για πείτε, για πείτε.', 'Go on, go on.'], ['Για συνεχίστε.', 'Do go on.'], ['Αυτό θέλω να το ακούσω.', 'This I want to hear.']],
  shame: [['Α πα πα πα.', 'Oh dear, oh dear.'], ['Πού φτάσαμε…', 'What have we come to…'], ['Ε, συμβαίνουν αυτά.', 'Well, these things happen.']],
  bored: [['Μάλιστα.', 'Right.'], ['Μμμ.', 'Mmm.'], ['Σωστά.', 'True.'], ['Έτσι είναι.', "That's how it is."]],
  cold: [['Ε, όχι κι έτσι.', "Hey, that's too much."], ['Αυτό δεν ήταν ωραίο.', "That wasn't nice."], ['Αυτό δεν χρειαζόταν.', 'There was no need for that.']],
  // these suit nearly anything: for when it is not certain what the story calls for
  plain: [['Α, μάλιστα.', 'Ah, right.'], ['Κατάλαβα.', 'I see.'], ['Για φαντάσου.', 'Fancy that.'], ['Λογικό.', 'Makes sense.'], ['Έτσι, ε;', 'Is that so?'], ['Τι μαθαίνει κανείς…', 'The things one learns…'], ['Δεν το ήξερα αυτό.', 'I did not know that.'], ['Για δες.', 'Well, look at that.'], ['Πού να το φανταστώ.', 'Who would have thought.'], ['Το κρατάω αυτό.', "I'll remember that."]],
};
/** For a driver who only nods along, see `nodding`. */
export const HEARD = [REACT.bored[0], REACT.plain[0], REACT.plain[1], REACT.bored[2]];
const LITTLE = new Set('ναι οχι ε α αχα χα χαχα χαχαχα μμμ χμ μπα οκ οκει ωραια ωραιο ετσι ακριβως αυτο μαλιστα ενταξει καλα παλι σωστα σωστος βεβαια βεβαιως φυσικα σιγουρα μπραβο ευχαριστω παρακαλω τιποτα λογικο δυστυχως ευτυχως ισως μπορει συμφωνω yes yeah yep no nope ok okay right exactly sure oh ah well nice great good thanks maybe indeed haha'.split(' '));
/** Whether the driver only nods along: «ναι, ναι», «ακριβώς», «πάλι καλά». */
export const nodding = (text) => {
  const words = text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').match(/\p{L}+/gu) || [];
  return words.length > 0 && words.length < 5 && words.every((w) => LITTLE.has(w.replace(/^([εαμ])\1+$/, (m, a) => (a === 'μ' ? 'μμμ' : a))));
};
/** Those that sound wrong if the story did not call for them. */
export const HEAVY = ['wow', 'doubt', 'agree', 'laugh', 'fear', 'shame'];
/** And those worth a word at once, before the answer to a good story. */
export const LOUD = ['wow', 'laugh', 'fear', 'shame'];
/** Follow-up questions, recorded too. They keep a story going when it does not need an answer of its own yet. */
export const ASK = {
  source: [['Κι εσείς πού τα ξέρετε αυτά;', 'And how do you know all this?'], ['Ποιος σας τα είπε αυτά;', 'Who told you this?']],
  then: [['Και μετά;', 'And then?'], ['Κι εσείς τι κάνατε;', 'And what did you do?'], ['Και πώς τελείωσε;', 'And how did it end?']],
  behind: [['Και ποιος είναι από πίσω;', 'And who is behind it?'], ['Ποιος κερδίζει από αυτό;', 'Who gains from it?']],
  hushed: [['Και γιατί δεν το λένε στις ειδήσεις;', "And why isn't it on the news?"], ['Και η αστυνομία τι λέει;', 'And what do the police say?']],
  where: [['Πού έγινε αυτό;', 'Where did this happen?'], ['Εδώ, στην Αθήνα;', 'Here, in Athens?']],
  when: [['Πότε έγινε αυτό;', 'When was this?'], ['Έχει καιρό αυτό;', 'Was this long ago?']],
  scared: [['Και δεν φοβηθήκατε;', "And weren't you scared?"], ['Και πώς κρατήσατε την ψυχραιμία σας;', 'And how did you keep calm?']],
  they: [['Κι εκείνος τι είπε;', 'And what did he say?'], ['Τι άνθρωπος ήταν αυτός;', 'What sort of person was that?']],
  do: [['Κι εμείς τι πρέπει να κάνουμε;', 'And what should we do about it?'], ['Να ανησυχώ;', 'Should I be worried?']],
};
/** Soft sounds that only say «σας ακούω». */
export const NODS = [['Ναι…', 'Yes…'], ['Μμμ.', 'Mmm.'], ['Αχά.', 'Uh-huh.'], ['Α…', 'Ah…']];
/** And those that come before an answer, while it is on its way: to something told, and to a question. No «ναι…» among them: until 1 Jan 2027 it stood before every second answer. */
export const HMM = [NODS[1], NODS[2], NODS[3], ['Χμ…', 'Hm…']];
export const WELL = [['Χμ…', 'Hm…'], ['Ε…', 'Er…'], ['Λοιπόν…', 'Well…'], ['Κοιτάξτε…', 'You see…']];
/** What a beginner hears when they are on the right way: half of it done, and nearly there. The first of each came with the game. */
export const CHEERS = {
  half: [['Ωραία, καλά πάμε.', 'Good, we are on the right track.'], ['Μια χαρά πάμε.', 'We are doing just fine.'], ['Ωραία τον πάτε τον δρόμο.', 'You know your way.'], ['Καλά το πάμε ως εδώ.', 'So far, so good.']],
  near: [['Πλησιάζουμε. Λίγο ακόμα.', "We're getting close. Just a bit more."], ['Κοντεύουμε.', 'Nearly there.'], ['Λίγο έμεινε.', 'Not far now.'], ['Όπου να ’ναι φτάνουμε.', "We'll be there any moment."]],
};
/** A tourist who has been spoken to in Greek, the first time. */
export const ABROAD = [['Συγγνώμη, δεν μιλάω ελληνικά.', "Sorry, I don't speak Greek."], ['Τα ελληνικά μου σταματούν στο «καλημέρα».', 'My Greek stops at kalimera.'], ['Δεν κατάλαβα λέξη, αλλά ωραία ακούστηκε.', "I didn't get a word of that, but it sounded lovely."]];
/** Whether most of it is Greek. A name or two in an English sentence do not make it so. */
export const isGreek = (text) => (text.match(/\p{Script=Greek}/gu) || []).length * 2 > (text.match(/\p{L}/gu) || []).length;
/** The recogniser caught nothing. */
export const PARDON = [['Πώς; Δεν σας άκουσα.', "Pardon? I didn't hear you."], ['Τι είπατε;', 'What did you say?']];
/** Paying: a line while the story is being weighed, and one for how it went. */
export const PAYING = [['Μισό λεπτό, να βρω το πορτοφόλι μου.', 'One moment, let me find my wallet.'], ['Τι σας χρωστάω; Αφήστε, ξέρω.', 'What do I owe you? Never mind, I know.']];
export const PARTING = {
  great: [['Τέτοια διαδρομή δεν έχω ξανακάνει. Κρατήστε τα, για τις γνώσεις σας!', 'I have never had a ride like this. Keep it all, for your wisdom!'], ['Αυτά δεν τα λένε στις ειδήσεις. Πάρτε κάτι παραπάνω, και προσέχετε.', "They don't say this on the news. Here's something extra, and be careful."]],
  good: [['Ωραία τα είπαμε. Για τον κόπο σας.', 'That was a good talk. For your trouble.'], ['Θα το πω και στο σπίτι αυτό. Να είστε καλά!', "I'll tell this one at home. Take care!"]],
};

/** Advice for the driver. The first one always comes first. */
export const ADVICE = {
  start: ['Για να πάρετε τιπ, πιάστε κουβέντα. Και όσο πιο τρελή η ιστορία σας, τόσο το καλύτερο.', 'To get a tip, have a chat. And the wilder your story, the better.'],
  absurd: [['Πολύ λογικό ακούστηκε. Βάλτε και κανέναν πράκτορα.', 'That sounded far too sensible. Put an agent in it.'], ['Αλήθειες λένε και στις ειδήσεις. Από εσάς περιμένουν κάτι παραπάνω.', 'They can get the truth on the news. From you they expect more.']],
  real: [['Θέλει λεπτομέρειες: ποιος, πού, τι ώρα. Έτσι γίνεται πιστευτό.', 'It needs details: who, where, what time. That is what makes it believable.'], ['Πείτε το σαν να έγινε σε εσάς, χθες το βράδυ.', 'Tell it as if it happened to you, last night.']],
  taxi: [['Ο καλός ταρίφας δεν «νομίζει». Ξέρει.', 'A real tarifas does not "think". A tarifas knows.'], ['Κάποιος πελάτης σάς τα είπε όλα. Πάντα κάποιος πελάτης.', 'Some passenger told you all about it. It is always some passenger.']],
  more: [['Διψάει ακόμα. Τι έγινε μετά;', 'Still thirsty. What happened next?'], ['Ωραία πάει. Τώρα πείτε ποιος είναι από πίσω.', 'Going well. Now say who is behind it.']],
};

/** How many times the fare the best story pays. It was 3 until 1 January 2027. */
export const TOP = 2;
/** What a good one brings more, up to that, if it is made for this very passenger: a doctor hears about a hospital. */
export const FITS = 0.3;
/** What a line is about: its longer words, without accents and endings, so that «φάντασμα» and «φαντάσματα» are one. */
const gist = (text) => {
  const all = text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().match(/[\p{L}\d]+/gu) || [], long = all.filter((w) => w.length > 3);
  return [...new Set((long.length ? long : all).map((w) => w.slice(0, 5)))];
};
/** Whether the driver has as good as said this before on this ride. Measured against one line at a time: a long story may well use its own words again. */
export function twice(text, before) {
  const now = gist(text);
  return now.length > 0 && before.some((b) => { const was = gist(b); return now.filter((w) => was.includes(w)).length >= now.length * 0.75; });
}

/** How good a story is, 0 to 3. Marks are out of ten. What it pays follows from it: `shown` in fares.js. */
export function worth({ absurd = 0, real = 0, taxi = 0, funny = (absurd + taxi) / 2, mean = false }) {
  if (mean) return 0;
  const q = (absurd * 0.3 + real * 0.2 + taxi * 0.25 + funny * 0.25) / 10;
  return Math.round(3 * Math.min(1, Math.max(0, (q - 0.28) / 0.42)) * 10) / 10;
}
/** What good company is worth without any story, on the same scale: three quarters of the best story at most. */
const COMPANY = 2.25, GOOD = 6; // GOOD: so many good lines make a good conversation
const nice = (company = 0) => Math.min(1, Math.max(0, (company - 4) / 4));
/** What the whole conversation is worth, 0 to 3: the stories or the company, whichever is more. */
export const earns = (v) => (v.mean ? 0 : Math.max(worth(v), Math.round(COMPANY * nice(v.company) * 10) / 10));
/**
 * What it is worth so far, from the quick marks of each line. This is what the driver sees, and never less is paid, so it promises no more than the whole is likely to bring:
 * the two best stories count, half each, or else the company, of which it only knows line by line and so goes no further than two thirds.
 * Until 1 January 2027 the best one counted in full and each one after it 0.2 more, and where the judge thought less of it the half of the difference was gone: every second receipt showed less than the screen had.
 */
export function sofar(lines) {
  const [a = 0, b = 0] = lines.map(worth).sort((x, y) => y - x), all = lines.reduce((n, l) => n + nice(l.company), 0);
  return Math.round(Math.max((a + b) / 2, ((COMPANY * 2) / 3) * Math.min(1, all / GOOD)) * 10) / 10;
}
