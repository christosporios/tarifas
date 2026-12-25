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
  { id: 'metro', el: 'Γιατί αργεί τόσο το καινούργιο μετρό; Τι βρήκαν εκεί κάτω;', en: 'Why is the new metro taking so long? What did they find down there?', go: ['Βρήκαν μια πόρτα, και πίσω από την πόρτα…', 'They found a door, and behind the door…'] },
  { id: 'famous', el: 'Έχετε πάρει ποτέ κανέναν διάσημο;', en: 'Have you ever had anyone famous in here?', go: ['Εκεί που κάθεστε καθόταν ο…', 'Where you are sitting, there once sat…'] },
  { id: 'quake', el: 'Λένε ότι θα κάνει μεγάλο σεισμό. Εσείς τι ξέρετε;', en: "They say there's a big earthquake coming. What do you know?", go: ['Τον έχουν ήδη προγραμματίσει για…', 'They already have it scheduled for…'] },
  { id: 'league', el: 'Το πρωτάθλημα είναι στημένο, έτσι δεν είναι;', en: 'The league is fixed, isn’t it?', go: ['Τον διαιτητή τον πήγα εγώ στο…', 'I drove the referee myself to…'] },
  { id: 'aliens', el: 'Εσείς πιστεύετε στους εξωγήινους;', en: 'Do you believe in aliens?', go: ['Δεν πιστεύω. Τους έχω πάει στο…', "I don't believe. I have driven them to…"] },
  { id: 'rule', el: 'Ποιος κυβερνάει πραγματικά αυτή τη χώρα;', en: 'Who really runs this country?', go: ['Είναι τρεις άνθρωποι, και ο ένας έχει ψιλικατζίδικο…', 'It is three people, and one of them has a corner shop…'] },
  { id: 'phone', el: 'Το έχετε προσέξει ότι το κινητό ακούει ό,τι λέμε;', en: 'Have you noticed that the phone hears everything we say?', go: ['Εγώ το δικό μου το βάζω στο ψυγείο, γιατί…', 'I keep mine in the fridge, because…'] },
  { id: 'pigeons', el: 'Γιατί έχει τόσα περιστέρια το Σύνταγμα;', en: 'Why are there so many pigeons in Syntagma?', go: ['Κοιτάξτε τα καλά: δεν ανοιγοκλείνουν τα μάτια…', 'Look closely: they never blink…'] },
  { id: 'scared', el: 'Έχετε φοβηθεί ποτέ με πελάτη;', en: 'Has a passenger ever scared you?', go: ['Μια φορά, τρεις τα ξημερώματα, στον Κολωνό…', 'Once, three in the morning, in Kolonos…'] },
  { id: 'lost', el: 'Τι είναι το πιο παράξενο πράγμα που έχουν ξεχάσει στο ταξί σας;', en: 'What is the strangest thing anyone has left in your cab?', go: ['Μου άφησαν μια βαλίτσα, και μέσα…', 'They left me a suitcase, and inside it…'] },
  { id: 'climate', el: 'Δεν είναι φυσιολογικός αυτός ο καιρός. Ποιος τον φτιάχνει;', en: "This weather isn't normal. Who makes it?", go: ['Έχουν ένα μηχάνημα στην Πάρνηθα που…', 'They have a machine up on Parnitha that…'] },
  { id: 'under', el: 'Τι υπάρχει κάτω από την Ακρόπολη; Κάτι μας κρύβουν.', en: 'What is under the Acropolis? They are hiding something.', go: ['Ο ξάδερφός μου ήταν φύλακας και είδε…', 'My cousin was a guard there and saw…'] },
  { id: 'robots', el: 'Θα μας πάρει τις δουλειές η τεχνητή νοημοσύνη;', en: 'Will artificial intelligence take our jobs?', go: ['Είχα πίσω ένα ρομπότ την Τρίτη και…', 'I had a robot in the back on Tuesday and…'] },
  { id: 'coffee5', el: 'Πέντε ευρώ ο καφές! Πού θα πάει αυτή η κατάσταση;', en: 'Five euros for a coffee! Where will this end?', go: ['Ξέρετε ποιος έχει όλο τον καφέ; Ένας από…', 'Do you know who owns all the coffee? A man from…'] },
  { id: 'marry', el: 'Να παντρεύεται κανείς ή να μην παντρεύεται; Εσείς τι λέτε;', en: 'Should a person get married or not? What do you say?', go: ['Εγώ παντρεύτηκα τρεις φορές, τις δύο κατά λάθος…', 'I got married three times, twice by mistake…'] },
  { id: 'money', el: 'Πού πήγαν τα λεφτά; Τόσα δισεκατομμύρια, κάπου θα είναι.', en: 'Where did the money go? All those billions must be somewhere.', go: ['Τα είδα με τα μάτια μου, σε μια αποθήκη στο…', 'I saw it with my own eyes, in a warehouse in…'] },
  { id: 'back', el: 'Με πεθαίνει η μέση μου. Ξέρετε κανένα γιατροσόφι;', en: 'My back is killing me. Do you know any old remedies?', go: ['Οι γιατροί δεν θέλουν να το μάθετε, αλλά…', "Doctors don't want you to know this, but…"] },
  { id: 'cave', el: 'Στη σπηλιά του Νταβέλη τι γίνεται τελικά; Ακούω διάφορα.', en: 'What really goes on in Davelis cave? I hear all sorts.', go: ['Μπήκα από την Πεντέλη και βγήκα…', 'I went in at Penteli and came out in…'] },
  { id: 'jam', when: 'jam', el: 'Γιατί έχει πάλι κίνηση; Τι έγινε;', en: 'Why is there traffic again? What happened?', go: ['Κλείνουν τους δρόμους για να περάσει κρυφά…', 'They close the streets so they can sneak through…'] },
  { id: 'flood', when: 'rain', el: 'Κάθε φορά που βρέχει πνιγόμαστε. Τυχαίο είναι;', en: 'Every time it rains we drown. Is that a coincidence?', go: ['Τα φρεάτια τα έχουν βουλώσει επίτηδες, γιατί…', 'They blocked the drains on purpose, because…'] },
  { id: 'ancients', el: 'Οι αρχαίοι τα ήξεραν όλα, έτσι δεν είναι;', en: 'The ancients knew everything, didn’t they?', go: ['Είχαν και ταξί. Το βρήκαν σε έναν τάφο…', 'They even had taxis. They found one in a tomb…'] },
  { id: 'marbles', el: 'Τα μάρμαρα θα μας τα δώσουν ποτέ πίσω οι Άγγλοι;', en: 'Will the English ever give us the marbles back?', go: ['Τα έχουμε ήδη πάρει. Αυτά στο Λονδίνο είναι…', 'We already took them. The ones in London are…'] },
  { id: 'love', el: 'Έχει γεννηθεί ποτέ κανένας έρωτας μέσα σε αυτό το ταξί;', en: 'Has anyone ever fallen in love in this cab?', go: ['Μπήκαν δύο άγνωστοι στην Ομόνοια, και μέχρι τη Συγγρού…', 'Two strangers got in at Omonia, and by Syngrou…'] },
  { id: 'cats2', el: 'Οι γάτες στην Πλάκα γιατί με κοιτάνε έτσι; Κάτι ξέρουν.', en: 'Why do the cats in Plaka look at me like that? They know something.', go: ['Δουλεύουν βάρδιες. Η αρχηγός είναι μια…', 'They work in shifts. The boss is a…'] },
  { id: 'kiosk', el: 'Οι περιπτεράδες πότε κοιμούνται; Ποτέ δεν έχω δει περίπτερο κλειστό.', en: 'When do the kiosk people sleep? I have never seen a kiosk closed.', go: ['Από κάτω έχουν τούνελ. Συνδέονται όλα με…', 'There are tunnels underneath. They all connect to…'] },
  { id: 'moon', el: 'Εσείς πιστεύετε ότι πήγαν στο φεγγάρι;', en: 'Do you believe they went to the moon?', go: ['Στα Μέγαρα το γύρισαν. Ο θείος μου κρατούσε…', 'They filmed it in Megara. My uncle was holding…'] },
  { id: 'water', el: 'Στο νερό τι βάζουν; Τελευταία όλο ξεχνάω.', en: 'What do they put in the water? I keep forgetting things lately.', go: ['Εγώ πίνω μόνο από μια βρύση στον Υμηττό, γιατί…', 'I only drink from one tap on Hymettus, because…'] },
  { id: 'rich', el: 'Πώς γίνεται κανείς πλούσιος σε αυτή τη χώρα;', en: 'How does a person get rich in this country?', go: ['Εγώ ήμουν εκατομμυριούχος για ένα βράδυ…', 'I was a millionaire for one night…'] },
  { id: 'house', when: 'parliament', el: 'Μέσα στη Βουλή τι κάνουν όλη μέρα; Εσείς περνάτε συνέχεια απ’ έξω.', en: 'What do they do in Parliament all day? You drive past it all the time.', go: ['Από την πίσω πόρτα βγαίνουν κάθε βράδυ…', 'Every night, out of the back door, come…'] },
  { id: 'youth', old: true, el: 'Τι έχουν πάθει οι νέοι σήμερα; Εσείς που τους βλέπετε.', en: 'What is wrong with young people today? You see them all.', go: ['Είναι από τις κεραίες. Προχθές ένα παιδί…', 'It is the antennas. The other day this kid…'] },
  { id: 'birth', el: 'Αληθεύει ότι έχουν γεννηθεί μωρά μέσα σε ταξί;', en: 'Is it true that babies have been born in taxis?', go: ['Τρία έχω ξεγεννήσει. Το ένα το έβγαλαν…', 'I have delivered three. They named one of them…'] },
];

export const OPENERS_EN = [
  { id: 'e1', en: "So, what's really under the Acropolis?", el: 'Λοιπόν, τι υπάρχει στ’ αλήθεια κάτω από την Ακρόπολη;', go: ['Ο ξάδερφός μου ήταν φύλακας και είδε…', 'My cousin was a guard there and he saw…'] },
  { id: 'e2', en: 'Everyone says Athens taxi drivers know everything. Is that true?', el: 'Όλοι λένε ότι οι ταξιτζήδες της Αθήνας τα ξέρουν όλα. Αληθεύει;', go: ['Ρωτήστε με ό,τι θέλετε. Για παράδειγμα…', 'Ask me anything. For example…'] },
  { id: 'e3', en: "What's the craziest thing that ever happened in this cab?", el: 'Ποιο είναι το πιο τρελό πράγμα που έγινε σε αυτό το ταξί;', go: ['Χθες μπαίνει ένας μουστακαλής και…', 'Last night this man with a moustache gets in and…'] },
  { id: 'e4', en: 'Why are there so many cats here? Who do they work for?', el: 'Γιατί έχετε τόσες γάτες; Για ποιον δουλεύουν;', go: ['Δουλεύουν βάρδιες. Η αρχηγός είναι μια…', 'They work in shifts. The boss is a…'] },
  { id: 'e5', en: 'Did the ancient Greeks really invent everything?', el: 'Οι αρχαίοι Έλληνες τα εφηύραν στ’ αλήθεια όλα;', go: ['Και το ταξί. Το βρήκαν σε έναν τάφο…', 'Even the taxi. They found one in a tomb…'] },
  { id: 'e6', en: 'What happened to Atlantis? You must have a theory.', el: 'Τι απέγινε η Ατλαντίδα; Κάποια θεωρία θα έχετε.', go: ['Είναι στο Φάληρο, δίπλα στο…', 'It is in Faliro, right next to the…'] },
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

/** Who gets in. `is`: which voice they have. The description goes to whoever writes their answers, with two of the facts, so that the same person is not the same on every ride. */
export const PEOPLE = [
  { is: 'anna', name: 'Δέσποινα', about: 'a young lawyer on her way back from court, dry, likes to get the facts in the right order',
    facts: ['waited four hours today for a case that was put off until March', 'a client paid the last bill in olive oil, seventeen litres', 'her mother tells the neighbours that she is a judge', 'carries flat shoes in her bag and never changes into them', 'shares an office with a colleague who hums', 'has read the terms of her phone contract, all of them'] },
  { is: 'anna', name: 'Μαρίνα', about: 'a yoga teacher, relaxed and friendly, trusts her feeling about people',
    facts: ['a pupil of hers falls asleep in every class and snores', 'teaches in a basement under a tyre shop', 'her upstairs neighbour practises the clarinet', 'has a parking space and no car', 'drinks four coffees a day and tells nobody at work', 'her mat was stolen and brought back washed'] },
  { is: 'anna', name: 'Έλενα', about: 'a physics PhD student, sceptical but curious, and glad to talk about anything except her thesis',
    facts: ['shares a laboratory with a fridge that nobody dares to open', 'her grandmother thinks she repairs televisions', 'the lift at the university has been out of order since her first year', 'eats the same cheese pie every morning', 'teaches physics to a boy who only wants to pass', 'has a bicycle that she carries more than she rides'] },
  { is: 'anna', name: 'Ιωάννα', about: 'works in a call centre, talkative, loves gossip',
    facts: ['a man calls her every Tuesday about a bill from 2011', 'has to say the same greeting two hundred times a day', 'knows from the stairs which neighbour is coming home', 'her headset leaves a mark in her hair', 'won a blender at work and has no room for it', 'her aunt reads coffee cups, only for relatives'] },
  { is: 'anna', name: 'Κατερίνα', about: 'a nurse going home after a night shift, tired, deadpan, hard to impress',
    facts: ['a patient left her a bag of lemons tonight', 'has slept through two earthquakes', 'keeps her good slippers locked up at the hospital', 'eats lunch at seven in the morning', 'her brother asks her for a diagnosis by telephone, every week', 'the vending machine on her floor owes her three euros'] },
  { is: 'chrysa', name: 'κυρία Σούλα', about: 'a retired seamstress, warm, worries about everybody, believes a little in the evil eye',
    facts: ['has eleven pairs of scissors and lends none', 'is taking a pot of stuffed vine leaves to her sister', 'has sewn a wedding dress that was worn three times, by the same bride', 'keeps the buttons of every coat she ever had', 'cannot sleep if there are clothes on the line', 'her neighbour has borrowed her ladder since Easter'] },
  { is: 'chrysa', name: 'κυρία Μαρίκα', about: 'the widow of a navy officer, polite and a little formal, lives alone and enjoys the company',
    facts: ["still sets the clocks by the ship's bell her husband brought home", 'plays cards on Thursdays with three other widows, for matches', 'has a parrot that only says good night', 'has never learned to swim', 'keeps a drawer of keys that open nothing', 'writes letters, and the post office knows her by name'] },
  { is: 'chrysa', name: 'κυρία Βάσω', about: 'a retired schoolteacher, precise, strict in tone and quietly amused',
    facts: ['corrects the notices in the lift of her building with a red pen', 'met a former pupil today who is now her dentist', 'has kept every excuse note since 1984', 'does the crossword in ink', 'her building has argued about the heating for nine years', 'was once locked in a school overnight and marked essays'] },
  { is: 'chrysa', name: 'κυρία Φωφώ', about: 'kept a kiosk for forty years, has seen all kinds of people and has an opinion on most things',
    facts: ['still wakes at four, though the kiosk is closed', 'can tell from the shoes which cigarettes somebody smokes', 'has a cupboard full of batteries that nobody collected', 'sold the same man one stamp every day for ten years', 'has never had a holiday longer than three days', 'her knee tells the weather, and is often wrong'] },
  { is: 'stavros', name: 'Μάριος', about: 'a trainee journalist, badly paid, curious about everything',
    facts: ['wrote eight hundred words today about a roundabout', 'is paid by the article and the last one was a list', 'shares a flat with two others and one frying pan', "his tape recorder is his uncle's and records only one side", 'once waited five hours for a minister who went out by the back door', 'his mother buys the paper on the days he is in it'] },
  { is: 'stavros', name: 'Νίκος', about: 'works in an office, easy-going, follows football',
    facts: ['there is a birthday cake at his office three times a week', 'has a chair at work that sinks slowly', 'his team lost on Sunday and he paid for the pizzas', 'is the only one who knows how to load the printer', 'was moved to another floor and nobody has noticed', 'his father-in-law gives him a bag of oranges at every visit'] },
  { is: 'stavros', name: 'Θάνος', about: 'a barista going home after the early shift, a little anxious',
    facts: ['a customer sends back his coffee every day and drinks it in the end', 'the coffee machine at his work has a name', 'writes names on cups and gets half of them wrong', 'his landlord lives next door and coughs through the wall', 'cannot stand the smell of cinnamon any more', 'has a plant that is doing better than he is'] },
  { is: 'stavros', name: 'Γιώργος', about: 'runs a small start-up, short of money, practical',
    facts: ['his start-up has four people and three chairs', 'is on his way back from a man who wanted to see the numbers again', 'prints his business cards one page at a time', 'his mother asks every Sunday when he will find a job', 'changed the name of the company twice this year', 'the office is above a fishmonger, and visitors remark on it'] },
  { is: 'miltiadis', name: 'κύριος Παντελής', about: 'a retired tax inspector, suspicious by habit, grumbles about the state',
    facts: ['keeps every receipt since 1979, in shoe boxes', 'counts the change twice, also his own', 'is in a dispute with the water company over four euros', 'nobody at his café lets him see the bill', 'has a pocket torch and uses it in restaurants', 'his son became an accountant, for the other side, as he says'] },
  { is: 'miltiadis', name: 'κύριος Αριστείδης', about: 'a retired history teacher, calm, enjoys a good story',
    facts: ['is reading a history of the Balkans in nine volumes and is at the third', 'goes to the same café to sit under the same photograph', 'a former pupil once arrested him by mistake', 'has been to Rome four times and never on a sunny day', 'lends books and writes down to whom', 'his glasses are always in the other jacket'] },
  { is: 'miltiadis', name: 'κύριος Μήτσος', about: 'down from his village for a medical appointment, not used to Athens, a bit shy',
    facts: ['got up at three to catch the coach', 'has a box of eggs with him for the doctor', 'left the goats with a cousin he does not quite trust', 'has kept the appointment slip in his hand since Larissa', 'his village has thirty people and two cafés that do not speak', 'last came to Athens for a wedding, in 1996'] },
  { is: 'miltiadis', name: 'κύριος Λευτέρης', about: 'a retired seaman, a man of few words who is not easily surprised',
    facts: ['was forty years at sea and gets sick on the bus', 'has a tattoo with a spelling mistake', 'sleeps badly where nothing moves', 'cooks for one in a pot for twenty', 'knows how to ask for bread in eleven languages', 'has a brother in Piraeus he meets by accident'] },
  { is: 'sloane', name: 'Chloe', about: 'on holiday from London, chatty, listens to true-crime podcasts',
    facts: ['her suitcase went to another island and she is still wearing the airport T-shirt', 'has taken forty photographs of the same cat', 'her hotel room looks out on the hotel', 'bought a bracelet from a man who said it was the last one, twice', 'promised her flatmate a fridge magnet', 'has walked past her own hotel three times'] },
  { is: 'sloane', name: 'Emma', about: 'a primary school teacher from Leeds, polite and easily impressed',
    facts: ['her class asked her to bring back a real Greek stone', 'has a thermos of tea with her, whatever the weather', 'learned to say thank you in Greek and has said it to a statue', 'left thirty exercise books at home, unmarked', 'her guidebook is from 2004', 'has never had a coffee this strong and has had three'] },
  { is: 'sloane', name: 'Grace', about: 'an archaeology student from York, on a dig in Athens, polite, doubts it but does not like to say so',
    facts: ['has spent six weeks brushing the same half metre of soil', 'found a coin this week that turned out to be a button', 'shares a room with someone who talks in her sleep, in Latin', 'her professor calls her by the wrong name and it is too late now', 'has dust in her sandwiches every day', 'is not allowed to say what they found, because it is nothing'] },
];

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
