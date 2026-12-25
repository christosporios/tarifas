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
  wow: [['Πω πω, σοβαρά;', 'Wow, seriously?'], ['Μη μου το λέτε!', "You don't say!"], ['Τι λέτε τώρα;', 'What are you saying?'], ['Δεν το πιστεύω!', "I don't believe it!"]],
  doubt: [['Λέτε, ε;', 'You think so, huh?'], ['Χμ… σίγουρα;', 'Hm… are you sure?'], ['Ελάτε τώρα.', 'Oh, come on.']],
  agree: [['Ναι, ναι, ναι.', 'Yes, yes, yes.'], ['Έτσι ακριβώς!', 'Exactly!'], ['Εμ, βέβαια!', 'Well, of course!']],
  laugh: [['Δεν υπάρχετε!', 'You are unreal!'], ['Καλό αυτό.', 'Good one.'], ['Αυτό δεν το περίμενα.', 'I was not expecting that.']],
  fear: [['Ωχ. Μη με τρομάζετε.', "Oh. Don't scare me."]],
  curious: [['Για πείτε, για πείτε.', 'Go on, go on.']],
  shame: [['Α πα πα πα.', 'Oh dear, oh dear.'], ['Πού φτάσαμε…', 'What have we come to…'], ['Ε, συμβαίνουν αυτά.', 'Well, these things happen.']],
  bored: [['Μάλιστα.', 'Right.'], ['Μμμ.', 'Mmm.']],
  cold: [['Ε, όχι κι έτσι.', "Hey, that's too much."], ['Αυτό δεν ήταν ωραίο.', "That wasn't nice."]],
  // these suit nearly anything: for when it is not certain what the story calls for
  plain: [['Α, μάλιστα.', 'Ah, right.'], ['Α, ναι;', 'Oh, yes?'], ['Κατάλαβα.', 'I see.'], ['Για φαντάσου.', 'Fancy that.'], ['Λογικό.', 'Makes sense.'], ['Έτσι, ε;', 'Is that so?'], ['Τι μαθαίνει κανείς…', 'The things one learns…'], ['Δεν το ήξερα αυτό.', 'I did not know that.']],
};
/** Those that sound wrong if the story did not call for them. */
export const HEAVY = ['wow', 'doubt', 'agree', 'laugh', 'fear', 'shame'];
/** Follow-up questions, recorded too. They keep a story going when it does not need an answer of its own yet. */
export const ASK = {
  source: [['Κι εσείς πού τα ξέρετε αυτά;', 'And how do you know all this?'], ['Ποιος σας τα είπε αυτά;', 'Who told you this?']],
  then: [['Και μετά;', 'And then?'], ['Κι εσείς τι κάνατε;', 'And what did you do?']],
  behind: [['Και ποιος είναι από πίσω;', 'And who is behind it?'], ['Ποιος κερδίζει από αυτό;', 'Who gains from it?']],
  hushed: [['Και γιατί δεν το λένε στις ειδήσεις;', "And why isn't it on the news?"], ['Και η αστυνομία τι λέει;', 'And what do the police say?']],
  where: [['Πού έγινε αυτό;', 'Where did this happen?'], ['Εδώ, στην Αθήνα;', 'Here, in Athens?']],
  when: [['Πότε έγινε αυτό;', 'When was this?']],
  scared: [['Και δεν φοβηθήκατε;', "And weren't you scared?"]],
  they: [['Κι εκείνος τι είπε;', 'And what did he say?'], ['Τι άνθρωπος ήταν αυτός;', 'What sort of person was that?']],
  do: [['Κι εμείς τι πρέπει να κάνουμε;', 'And what should we do about it?'], ['Να ανησυχώ;', 'Should I be worried?']],
};
/** Soft sounds that only say «σας ακούω». */
export const NODS = [['Ναι…', 'Yes…'], ['Μμμ.', 'Mmm.']];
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
  start: ['Για να πάρετε τιπ, πείτε κάτι πιο τρελό. Ο πελάτης διψάει για τη γνώση σας.', 'To get a tip, say something wilder. Your passenger is thirsty for your knowledge.'],
  absurd: [['Πολύ λογικό ακούστηκε. Βάλτε και κανέναν πράκτορα.', 'That sounded far too sensible. Put an agent in it.'], ['Αλήθειες λένε και στις ειδήσεις. Από εσάς περιμένουν κάτι παραπάνω.', 'They can get the truth on the news. From you they expect more.']],
  real: [['Θέλει λεπτομέρειες: ποιος, πού, τι ώρα. Έτσι γίνεται πιστευτό.', 'It needs details: who, where, what time. That is what makes it believable.'], ['Πείτε το σαν να έγινε σε εσάς, χθες το βράδυ.', 'Tell it as if it happened to you, last night.']],
  taxi: [['Ο καλός ταρίφας δεν «νομίζει». Ξέρει.', 'A real tarifas does not "think". A tarifas knows.'], ['Κάποιος πελάτης σάς τα είπε όλα. Πάντα κάποιος πελάτης.', 'Some passenger told you all about it. It is always some passenger.']],
  more: [['Διψάει ακόμα. Τι έγινε μετά;', 'Still thirsty. What happened next?'], ['Ωραία πάει. Τώρα πείτε ποιος είναι από πίσω.', 'Going well. Now say who is behind it.']],
};

/** How many times the fare a story is worth, 0 to 3. Marks are out of ten. */
export function worth({ absurd = 0, real = 0, taxi = 0, funny = (absurd + taxi) / 2, mean = false }) {
  if (mean) return 0;
  const q = (absurd * 0.3 + real * 0.2 + taxi * 0.25 + funny * 0.25) / 10;
  return Math.round(3 * Math.min(1, Math.max(0, (q - 0.28) / 0.42)) * 10) / 10;
}
