// What people say in Patra, and where they want to go. Words only, no code: page, city server and web all read it. A line is [Greek, English], as in src/game/tales.js.
//
// People here speak as in Athens. What is theirs is a thick λ and ν, which nobody writes and nobody remarks on.
//
// Not to be joked about, whoever adds to this: Τέμπη, the teacher who was killed at his school in 1991, the deaths of children that were in the news for years (and no name from that case for anybody in here),
// Καλάβρυτα in 1943, the people who waited at the fences of the port for a ship, the fires on the hills. No politicians.

/** Lines that all cities share, as they are said here. See ../thessaloniki/talk.js. */
const swap = {
  'Εδώ, στην Αθήνα;': 'Εδώ, στην Πάτρα;',
  'Here, in Athens?': 'Here, in Patras?',
  'Όλοι έτσι λένε, μέχρι να πάνε στο Περιστέρι.': 'Όλοι έτσι λένε, μέχρι να πάνε στα Ζαρουχλέικα.',
};
const dialect = {
  'Μάλιστα. Θα πάρω το μετρό.': 'Μάλιστα. Θα περιμένω το τρένο.',
};

/** For those who write what passengers say while they talk (lib/talk). */
const prompt = {
  name: 'Patras', a: 'a Patras',
  speech: 'You are from Patras. Your Greek is the everyday Greek of the south: «μου είπε», «του έδωσα». Do not write an accent, do not remark on how anybody speaks, and do not play the local character.',
  away: 'You are not from here, and it shows only in what you do not know.',
  known: `The sea is at the bottom of the city and the castle at the top, and stairs lead from the one to the other. So people say «κάτω» and «πάνω» for the way. It rains here more than in Athens. The Rio–Antirrio bridge opened in 2004, and small ferries still cross beside it. Ships leave for Italy from the new port in the south; the old pier of Agiou Nikolaou is for walking. The modern railway from Athens has been on its way for years and has not arrived. A quarter of the city are students. The Carnival is the largest in Greece: crews with a costume each, a treasure hunt, chocolates thrown from floats, and at the end King Carnival burns on the pier. In 2027 the last Sunday is 14 March. People drink tentoura, which is cinnamon and cloves.`,
  beliefs: `What a cabbie here holds: everything is prepared for the Carnival, all year round. The rain, the roadworks, the train that does not come: somebody in a crew knows why. And somebody knows what the fourth pylon of the bridge is for, who wrote the clues of the treasure hunt, and where King Carnival really goes when only straw burns.`,
  grief: 'The railway accident at Tempi, the teacher killed at his school in 1991, crimes against children, the massacre of Kalavryta, refugees at the port, and wildfires',
};

/** Who gets in, as PEOPLE in src/game/tales.js. */
const people = [
  { is: 'anna', name: 'Ανδριάνα', about: 'sews costumes for Carnival crews in a basement near the old port, brisk, counts everything in sequins',
    facts: ['has two hundred penguins to finish and one hundred and ninety beaks', 'finds glitter in her food until June', 'a crew once changed its mind from pirates to broccoli in a week', 'has never been in the parade, because she is always still sewing', 'measures people with her eyes and is usually right', 'her cat is dressed as a different thing every year and hates all of them'] },
  { is: 'anna', name: 'Διονυσία', about: 'sells tickets for the ferry between Rio and Antirrio, calm, slightly proud of being slower than the bridge',
    facts: ['has a perfect view of the bridge from her window and has crossed it twice', 'one man takes the ferry every day, there and back, and never gets off', 'knows by the gulls whether they will sail', 'her brother works at the toll of the bridge and they do not discuss it', 'eats a cheese pie at each end of the crossing', 'says that nobody ever proposed marriage on a bridge'] },
  { is: 'anna', name: 'Βασιλική', about: 'a doctor in training at the university hospital in Rio, tired, kind, funny when tired',
    facts: ['has been awake since yesterday and is not sure which yesterday', 'fell asleep standing in the lift and four people were too polite to wake her', 'a patient brings her lemons and she has forty-one', 'has a clean coat in the car and a car that does not start', 'her mother asks her for a second opinion on everything another doctor says', 'treated a penguin, a pirate and a pope on one Carnival night'] },
  { is: 'anna', name: 'Μυρτώ', away: true, about: 'a student of engineering from Ioannina in her fifth year, cheerful, will finish next year, as every year',
    facts: ['owns six umbrellas and none of them is hers', 'lives in the halls and knows the bus by the sound of its brakes', 'has studied the bridge for three years and still closes her eyes on it', 'has a costume for the Carnival and no notes for the exam', 'her father asks how many subjects are left and she says a few', 'cooks lentils for eleven people in one pot'] },
  { is: 'chrysa', name: 'κυρία Ανδρομάχη', about: 'worked in a currant warehouse by the old port when she was young, warm, remembers prices and not dates',
    facts: ['can smell currants through a closed door', 'the warehouse is a bar now and she says that the smell was better before', 'climbs the stairs of Agiou Nikolaou every morning and arrives with news', 'keeps loukoumia for visitors and hides them from herself', 'has danced at the Bourboulia in a black domino and will not say with whom', 'has a neighbour who sweeps the same step for an hour'] },
  { is: 'chrysa', name: 'κυρία Φιλιώ', about: 'a retired piano teacher from the upper town, exact, amused, hears everything',
    facts: ['says that the rain here is in three-four time', 'taught half the brass band, and the wrong half', 'her piano went up the stairs in 1971 and will not come down', 'has a view of the castle, and of the man who feeds its cats', 'covers one ear when a scooter passes and names the note', 'goes to the Apollo theatre and sits where her mother sat'] },
  { is: 'chrysa', name: 'κυρία Γιαννούλα', about: 'has run a kiosk on Korinthou for forty years, quick, discreet, knows who smokes in secret',
    facts: ['lends umbrellas and writes down the names', 'has watched three generations buy the same chewing gum', 'can give change in the dark', 'somebody pays her every month for a newspaper that he never collects', 'knows when an exam is on by how many pens she sells', 'was offered a holiday by her children and asked who would open'] },
  { is: 'chrysa', name: 'κυρία Αγγελικούλα', about: 'cooks for a crew of ninety people at every Carnival, generous, gives orders without raising her voice',
    facts: ['has a pot that needs two men', 'was dressed as a lighthouse last year and could not sit down', 'counts people by plates', 'does not know most of their names, only what they do not eat', 'her kitchen floor is still sticky from February', 'her husband goes to Athens for those three weeks, for quiet'] },
  { is: 'stavros', name: 'Ανδρέας', about: 'a waiter in Riga Feraiou street, one of eleven people called Andreas at his work, easy-going',
    facts: ['on 30 November nobody at work is left to serve', 'answers to his surname, his number and a whistle', 'has carried nine freddos in the rain and spilled one, on himself', 'can tell the first-year students by how long they read the menu', 'gave directions to the castle so often that he once went to see it', 'his grandfather, his cousin and his dog have the same name'] },
  { is: 'stavros', name: 'Γεράσιμος', away: true, about: 'a lorry driver from Kefalonia who waits for the ship, patient, has opinions on every harbour',
    facts: ['has slept in forty harbours and rates their showers', 'left his lorry in the queue and is afraid that it will move without him', 'carries honey to Italy and brings back tiles', 'his mother thinks that Patras is abroad', 'missed one ship in twenty years, because of a sandwich', 'does not get seasick, only on motorways'] },
  { is: 'stavros', name: 'Σπήλιος', about: 'looks after the cables of the bridge, not afraid of heights, afraid of pigeons',
    facts: ['counts the cables every spring and hopes for the same number', 'can see his own balcony from the top of the second pylon', 'his mother waves at him with a towel', 'takes the ferry on his day off', 'a gull stole his lunch at a hundred and forty metres', 'people ask him whether it moves, and he says that it had better'] },
  { is: 'stavros', name: 'Χαράλαμπος', about: 'builds floats for the Carnival out of paper and wire, dreamy, never finished on time',
    facts: ['made a nose that did not fit through the door of the workshop', 'has a head of last year’s king in his garage, for company', 'papier-mâché gets into his coffee', 'everybody asks him whom the king will look like and he says: my uncle', 'works all year for one afternoon and prays that it does not rain', 'his own costume is always a man with glue on his trousers'] },
  { is: 'miltiadis', name: 'κύριος Παναγής', about: 'was an engine driver on the old narrow railway to Pyrgos, unhurried, looks out of the window like a professional',
    facts: ['still slows down where the crossings were', 'says that the old train was so slow that one could pick figs, and somebody always did', 'has a whistle in his pocket and his wife knows', 'reads the timetable of a line that is closed', 'is waiting for the new train and has bought the sandwich', 'waves at children, for that is part of the job'] },
  { is: 'miltiadis', name: 'κύριος Αριστείδης', about: 'a notary who has been in the same crew for fifty years, very correct for eleven months',
    facts: ['has signed a will dressed as a bee', 'keeps his costumes by year, like his files', 'solved a clue of the treasure hunt in 1983 and still explains it', 'his clients say good evening to him twice, once with and once without the mask', 'wears a tie under every costume', 'has forbidden his grandchildren glitter in the office'] },
  { is: 'miltiadis', name: 'κύριος Νιόνιος', about: 'fishes from the pier of Agiou Nikolaou every evening, a man of few words and no fish',
    facts: ['has caught an umbrella, a wig and half a trombone, all in March', 'knows the ships by their sound', 'gives the small ones back and has never met a large one', 'his folding chair has been there longer than the café', 'says that the lighthouse used to stand elsewhere and looks at it with suspicion', 'goes home when the sun does'] },
  { is: 'miltiadis', name: 'κύριος Κώστας', about: 'came down from a village above Kalavryta to buy one spare part, polite, cold is no subject for him',
    facts: ['has the broken part wrapped in a page of a calendar', 'has been sent to five shops, each by the one before', 'finds it warm here and has his coat over his arm in January', 'took the rack railway as a boy and still leans in the bends', 'left his dog in charge of the café', 'must be back before the road freezes, and says so without hurry'] },
  { is: 'sloane', name: 'Holly', about: 'came from Bristol by ship from Italy with a rucksack, chatty, only meant to change buses here',
    facts: ['was going to stay for two hours and that was on Tuesday', 'has been adopted by a crew and is going to be a penguin', 'counted the steps to the castle and got two different numbers', 'was given a tiny glass of something with cinnamon and then four more', 'has sent her mother eleven photographs of one bridge', 'thought that Lent meant less food'] },
  { is: 'sloane', name: 'Margaret', about: 'a retired bridge engineer from Dundee, polite, precise, came to see one thing only',
    facts: ['has crossed the bridge four times today, twice on foot', 'has a tape measure in her handbag', 'cried a little at the second pylon and blamed the wind', 'her late husband preferred tunnels', 'was asked whether she would like to see the ruins and said not yet', 'has been offered a lift by three lorry drivers who wanted to know how it stands'] },
  { is: 'sloane', name: 'Poppy', about: 'an exchange student from Norwich, polite, always a little wet, loves it here',
    facts: ['brought sun cream and no umbrella', 'her Greek is good for ordering and for apologising', 'has eleven friends called Andreas in her phone', 'was told that the lecture starts at nine and was the only one who believed it', 'can sleep through a brass band now', 'has bought a costume and cannot explain it to her parents'] },
];

/** Those who have a GPS to sell, as DEALERS in src/game/dealer.js. */
const dealers = [
  { is: 'stavros', name: 'Λάκης', about: 'sells things from the boot of a car near the old port: watches, speakers, today a GPS. Friendly, always about to leave, never says where anything comes from',
    facts: ['says that it all came with the ship from Italy, and that the ship knows nothing', 'gives a guarantee until the lighthouse', 'has worn three Carnival costumes this week, and it is not Carnival', 'knows the way everywhere and sells GPS', 'once sold a man an umbrella that was already open'] },
  { is: 'miltiadis', name: 'κύριος Τζίμης', about: 'an elderly dealer in second-hand things from the upper town, slow and dignified, speaks of a cheap GPS as if it had belonged to an admiral',
    facts: ['calls everything he sells a rare piece', 'has not used the stairs since 1998 and lives at the top of them', 'does not haggle, it tires him', 'finds his own way by the smell of the sea', 'keeps his money in a tin for loukoumia'] },
  { is: 'anna', name: 'Λίτσα', about: 'sells gadgets that a cousin in Bari sends over by ship, quick, businesslike, talks in special offers',
    facts: ['her cousin has never explained what he does', 'sold thirty raincoats on the day of the big parade', 'calls it a start-up when her mother asks', 'gets lost behind the bypass every time, without a GPS', 'takes cards as well, she says, but the machine is always charging'] },
  { is: 'chrysa', name: 'κυρία Ντίνα', about: 'an elderly lady who sells what her nephew leaves in her flat, polite, unhurried, impossible to refuse',
    facts: ['the nephew is in shipping, more she does not ask', 'offers a loukoumi with every purchase', 'has a price list written on the back of a crew’s song', 'thinks that the woman in the GPS is a real person and pities her in the rain', 'was a cashier for thirty years and counts faster than anybody'] },
];

/** Questions that open a conversation, on top of the shared ones. */
const openers = [
  { id: 'pa-bridge', el: 'Η γέφυρα στο Ρίο γιατί έχει τέσσερις πυλώνες; Με τρεις δεν στεκόταν;', en: 'Why does the bridge at Rio have four pylons? Wouldn’t it stand on three?', go: ['Στεκόταν. Ο τέταρτος είναι για…', 'It would. The fourth one is for…'] },
  { id: 'pa-train', el: 'Το τρένο από την Αθήνα πού έχει φτάσει; Κάθε χρόνο έρχεται.', en: 'The train from Athens, how far has it got? It comes every year.', go: ['Το είδα στο Ρίο, νύχτα. Έσβησε τα φώτα και…', 'I saw it in Rio, at night. It put out its lights and…'] },
  { id: 'pa-king', el: 'Τον Βασιλιά Καρνάβαλο τον καίνε στ’ αλήθεια, ή τον φυγαδεύουν;', en: 'Do they really burn King Carnival, or do they smuggle him out?', go: ['Τον έχω πάρει κούρσα. Φορούσε καπέλο, και…', 'I have had him as a fare. He wore a hat, and…'] },
  { id: 'pa-treasure', el: 'Στον Κρυμμένο Θησαυρό, τον θησαυρό τον βρήκε ποτέ κανείς;', en: 'In the Treasure Hunt, did anybody ever find the treasure?', go: ['Ένα πλήρωμα, το ογδόντα τρία. Δεν το είπαν, γιατί…', 'One crew, in eighty-three. They kept quiet, because…'] },
  { id: 'pa-rain', el: 'Γιατί βρέχει πάντα από εδώ, και απέναντι έχει ήλιο;', en: 'Why does it always rain on this side, when it is sunny across the water?', go: ['Υπάρχει συμφωνία. Την υπέγραψαν στο…', 'There is an agreement. They signed it in…'] },
  { id: 'pa-steps', el: 'Πόσα σκαλιά έχει η Αγίου Νικολάου; Κάθε φορά βγάζω άλλο νούμερο.', en: 'How many steps are there on Agiou Nikolaou? I get another number every time.', go: ['Προσθέτουν ένα κάθε χρόνο, το βράδυ που…', 'They add one every year, on the night when…'] },
  { id: 'pa-light', el: 'Ο Φάρος σε ποιον κάνει σήμα; Τα καράβια πάνε από αλλού.', en: 'Who is the lighthouse signalling to? The ships go another way.', go: ['Τρεις αναλαμπές είναι για το Αντίρριο. Τέσσερις…', 'Three flashes are for Antirrio. Four are…'] },
  { id: 'pa-ferry', el: 'Αφού έγινε η γέφυρα, τα φέρι τι κουβαλάνε ακόμα;', en: 'Now that there is a bridge, what are the ferries still carrying?', go: ['Κοιτάξτε τι μπαίνει και τι βγαίνει. Μπαίνουν δέκα…', 'Watch what goes on and what comes off. Ten go on…'] },
  { id: 'pa-statue', el: 'Στο τείχος του Κάστρου έχει ένα άγαλμα που φυλάει την πόλη. Από ποιον;', en: 'There is a statue in the castle wall that guards the city. Against whom?', go: ['Τη νύχτα κατεβαίνει τις σκάλες και…', 'At night it comes down the stairs and…'] },
  { id: 'pa-domino', el: 'Στα Μπουρμπούλια χόρεψα με ένα μαύρο ντόμινο. Ποιος ήταν από κάτω;', en: 'At the Bourboulia I danced with a black domino. Who was underneath?', go: ['Το ίδιο ντόμινο κατέβασα κι εγώ, στη…', 'I dropped off that same domino, at…'] },
  { id: 'pa-chocolate', el: 'Τις σοκολάτες που πετάνε στο Καρναβάλι ποιος τις πληρώνει;', en: 'The chocolates they throw at the Carnival, who pays for them?', go: ['Οι οδοντίατροι. Έχουν ένα ταμείο που…', 'The dentists. They have a fund that…'] },
  { id: 'pa-tentoura', el: 'Η τεντούρα τι είναι στ’ αλήθεια, ποτό ή φάρμακο;', en: 'What is tentoura really, a drink or a medicine?', go: ['Καύσιμο ήταν. Το δοκίμασε κατά λάθος ένας…', 'It was a fuel. Somebody tried it by accident, a…'] },
  { id: 'pa-andreas', el: 'Γιατί τους λένε όλους Ανδρέα εδώ; Χάνομαι.', en: 'Why is everybody here called Andreas? I lose track.', go: ['Ήταν για ευκολία. Ο ληξίαρχος, το…', 'It was to keep things simple. The registrar, in…'] },
  { id: 'pa-italy', el: 'Στο καράβι για την Ιταλία μπαίνει ποτέ κανείς κατά λάθος;', en: 'Does anybody ever get on the ship to Italy by mistake?', go: ['Ο γαμπρός μου πήγε για τσιγάρα, και από το Μπάρι…', 'My brother-in-law went for cigarettes, and from Bari…'] },
  { id: 'pa-moved', el: 'Λένε ότι η γέφυρα απομακρύνεται, λίγο κάθε χρόνο. Πού πάει;', en: 'They say the bridge moves a little further every year. Where is it going?', go: ['Προς την Ιταλία. Το έχουν υπολογίσει, και το…', 'Towards Italy. They have worked it out, and in…'] },
  { id: 'pa-crew', el: 'Το πλήρωμά μας δεν έχει στολή ακόμα. Εσείς τι θα ντυνόσασταν;', en: 'Our crew has no costume yet. What would you go as?', go: ['Ταρίφας. Αλλά όχι σκέτο. Με ένα…', 'As a cabbie. But not just that. With a…'] },
  { id: 'pa-stairs', el: 'Στις σκάλες των Τριών Ναυάρχων ποιος ανεβαίνει και ποιος κατεβαίνει; Μόνο να κατεβαίνουν βλέπω.', en: 'On the stairs of Trion Navarchon I only ever see people going down. Where do they come from?', go: ['Τους ανεβάζουμε εμείς. Κάθε πρωί, στις…', 'We drive them up. Every morning, at…'] },
  { id: 'pa-wind', el: 'Στη γέφυρα φυσάει ακόμα κι όταν πουθενά αλλού δεν φυσάει. Από πού έρχεται;', en: 'There is wind on the bridge even when there is none anywhere else. Where does it come from?', go: ['Από τα διόδια. Κάθε φορά που ανοίγει η μπάρα…', 'From the toll. Every time the barrier goes up…'] },
  // the shared questions, with a way to start that is from here
  { id: 'pa-scared', el: 'Έχετε φοβηθεί ποτέ με πελάτη;', en: 'Has a passenger ever scared you?', go: ['Μια φορά, Καθαρά Δευτέρα, στο Ρίο. Ήταν ακόμα ντυμένος…', 'Once, on Clean Monday, in Rio. He was still dressed as…'] },
  { id: 'pa-climate', el: 'Δεν είναι φυσιολογικός αυτός ο καιρός. Ποιος τον φτιάχνει;', en: 'This weather isn’t normal. Who makes it?', go: ['Έχουν ένα μηχάνημα στο Παναχαϊκό που…', 'They have a machine up on Panachaiko that…'] },
  { id: 'pa-love', el: 'Έχει γεννηθεί ποτέ κανένας έρωτας μέσα σε αυτό το ταξί;', en: 'Has anyone ever fallen in love in this cab?', go: ['Μπήκαν μια μέλισσα κι ένας πάπας, στα Ψηλαλώνια…', 'A bee and a pope got in, at Psila Alonia…'] },
  { id: 'pa-moon', el: 'Εσείς πιστεύετε ότι πήγαν στο φεγγάρι;', en: 'Do you believe they went to the moon?', go: ['Στον Άραξο το γύρισαν. Τις στολές τις έραψε μια…', 'They filmed it at Araxos. The suits were sewn by a…'] },
];
const openersEn = [
  { id: 'pa-e1', en: 'Is it true that everybody here has a costume? Everybody?', el: 'Είναι αλήθεια ότι όλοι εδώ έχουν στολή; Όλοι;', go: ['Κι εγώ. Τη φοράω από κάτω. Φέτος είμαι…', 'So do I. I wear it underneath. This year I am…'] },
  { id: 'pa-e2', en: 'That bridge has four towers. What is the last one for?', el: 'Αυτή η γέφυρα έχει τέσσερις πύργους. Ο τελευταίος τι κάνει;', go: ['Δεν τον χρειάζεται. Τον έβαλαν για…', 'It doesn’t need it. They put it up for…'] },
  { id: 'pa-e3', en: 'My guidebook says it hardly ever rains in Greece. I would like a word with the author.', el: 'Ο οδηγός μου γράφει ότι στην Ελλάδα δεν βρέχει σχεδόν ποτέ. Θέλω να μιλήσω με τον συγγραφέα.', go: ['Τον είχα πελάτη. Ήρθε Αύγουστο, και…', 'I had him in this cab. He came in August, and…'] },
  { id: 'pa-e4', en: 'Everybody tells me the train is coming. When?', el: 'Όλοι μου λένε ότι έρχεται το τρένο. Πότε;', go: ['Ξεκίνησε το δύο χιλιάδες επτά. Στον δρόμο βρήκε…', 'It set off in two thousand and seven. On the way it met…'] },
  { id: 'pa-e5', en: 'Somebody gave me a red drink that tastes of Christmas. Should I be worried?', el: 'Κάποιος μου έδωσε ένα κόκκινο ποτό που έχει γεύση Χριστούγεννα. Να ανησυχώ;', go: ['Πόσα ήπιατε; Γιατί μετά το τρίτο…', 'How many did you have? Because after the third…'] },
];

/** What passengers talk about, as in src/game/chat.js. */
const talks = [
  { id: 'pa-umbrella', say: [['Πήρα ομπρέλα και δεν έβρεξε.', 'I took an umbrella and it didn’t rain.']], ask: [
    [['Τώρα θα βρέξει.', 'It will now.'], [['Γι’ αυτό την ξέχασα στο λεωφορείο.', 'That’s why I left it on the bus.']], 1],
    [['Μια χαρά.', 'That’s fine.'], [['Καθόλου. Τώρα το κρατάει για αύριο.', 'Not at all. Now it’s saving it for tomorrow.']], 0]] },
  { id: 'pa-costume', say: [['Φέτος ντυνόμαστε καρέκλες.', 'We are going as chairs this year.']], ask: [
    [['Όλοι;', 'All of you?'], [['Ογδόντα δύο. Και ένα τραπέζι.', 'Eighty-two. And one table.']], 1],
    [['Και πώς κάθεστε;', 'And how do you sit down?'], [['Αυτό δεν το σκεφτήκαμε.', 'We didn’t think of that.']], 1]] },
  { id: 'pa-steps', say: [['Μένω πάνω από τις σκάλες. Διακόσια σκαλιά, παρά κάτι.', 'I live above the stairs. Two hundred steps, more or less.'], ['Αν ξεχάσω κάτι, αγοράζω καινούργιο.', 'If I forget something, I buy a new one.']] },
  { id: 'pa-train', say: [['Έμαθα ότι έρχεται το τρένο.', 'I heard the train is coming.']], ask: [
    [['Πότε;', 'When?'], [['Το έμαθα το δύο χιλιάδες εννέα.', 'I heard it in two thousand and nine.']], 1],
    [['Θα μας φάει τη δουλειά.', 'It will take our work.'], [['Τα εγγόνια σας να ανησυχούν.', 'Let your grandchildren worry.']], 0]] },
  { id: 'pa-saint', say: [['Τριάντα Νοεμβρίου πήρα είκοσι έξι τηλέφωνα.', 'On the thirtieth of November I made twenty-six calls.'], ['Όλοι Ανδρέας. Στο τέλος ευχήθηκα και στον εαυτό μου.', 'All of them Andreas. In the end I congratulated myself.']] },
  { id: 'pa-glitter', say: [['Βρήκα χρυσόσκονη στο αυτί μου. Από πέρσι.', 'I found glitter in my ear. From last year.']] },
  { id: 'pa-across', say: [['Κάθε πρωί βλέπω απέναντι και λέω: μια μέρα θα πάω.', 'Every morning I look across the water and say: one day I’ll go.']], ask: [
    [['Δέκα λεπτά είναι.', 'It’s ten minutes.'], [['Ξέρω. Γι’ αυτό δεν βιάζομαι.', 'I know. That’s why there’s no hurry.']], 1],
    [['Έχει διόδια.', 'There’s a toll.'], [['Ορίστε. Κάτι ήξερα.', 'You see. I knew there was something.']], 1]] },
  { id: 'pa-student', say: [['Νοικιάζω σε φοιτητές. Τους ακούω και από την Αθήνα.', 'I rent to students. I can hear them from Athens.'], ['Τώρα έμαθαν και τρομπέτα.', 'Now they have taken up the trumpet.']] },
  { id: 'pa-parking', say: [['Βρήκα θέση στη Μαιζώνος. Την Τρίτη.', 'I found a parking space on Maizonos. On Tuesday.'], ['Από τότε πάω παντού με ταξί.', 'Since then I go everywhere by taxi.']] },
  { id: 'pa-oranges', say: [['Τα νεράντζια στους δρόμους δεν τρώγονται. Το έχω επιβεβαιώσει.', 'You can’t eat the oranges in the streets. I have confirmed it.']] },
  { id: 'pa-castle', near: ['the Castle', 700], say: [['Στο Κάστρο έχει καλύτερη θέα από το σπίτι μου.', 'The castle has a better view than my flat.'], ['Βλέπει το σπίτι μου.', 'It looks at my flat.']] },
  { id: 'pa-bridge', near: ['Rio Castle', 1800], say: [['Εδώ και είκοσι χρόνια τη φωτογραφίζω τη γέφυρα. Πάντα ίδια βγαίνει.', 'I’ve been taking pictures of the bridge for twenty years. It always comes out the same.']] },
  { id: 'pa-wet', when: 'rain', say: [['Λίγη βροχή. Για εδώ αυτό λέγεται λιακάδα.', 'A little rain. Around here that counts as sunshine.']] },
  { id: 'pa-band', when: 'night', say: [['Από κάτω μου κάνει πρόβα μια μπάντα. Χάλκινα.', 'A band rehearses under my flat. Brass.']], ask: [
    [['Παίζουν καλά;', 'Are they any good?'], [['Παίζουν πολλοί.', 'There are a lot of them.']], 1],
    [['Να τους μιλήσετε.', 'You should talk to them.'], [['Τους μίλησα. Τώρα παίζω τύμπανο.', 'I did. I play the drum now.']], 1]] },
];
const tourist = [
  { id: 'pa-t1', say: [['Θέλαμε να μείνουμε δύο ώρες, μέχρι το λεωφορείο.', 'We were only going to stay two hours, until the bus.']], ask: [
    [['Και τι έγινε;', 'What happened?'], [['Μας έδωσαν κάτι με κανέλα. Αυτό ήταν προχθές.', 'Somebody gave us something with cinnamon. That was two days ago.']], 1],
    [['Έχει κι άλλο λεωφορείο.', 'There is another bus.'], [['Σταματήσαμε να ρωτάμε.', 'We have stopped asking.']], 0]] },
  { id: 'pa-t2', say: [['Ανεβήκαμε τις σκάλες ως το κάστρο.', 'We climbed the stairs to the castle.'], ['Ήταν Δευτέρα. Ήταν κλειστό.', 'It was a Monday. It was closed.']] },
  { id: 'pa-t3', say: [['Αυτή η γέφυρα δεν ήταν καν στον οδηγό μας.', 'That bridge wasn’t even in our guidebook.']], ask: [
    [['Τι χρονιά είναι ο οδηγός;', 'How old is the guidebook?'], [['Του πατέρα μου. Λέει να πάρουμε το φέρι.', 'It was my father’s. It says to take the ferry.']], 1],
    [['Πολλά δεν λένε οι οδηγοί.', 'There is a lot guidebooks don’t say.'], [['Για τη βροχή, ας πούμε.', 'About the rain, for example.']], 1]] },
  { id: 'pa-t4', say: [['Με ρώτησαν σε ποιο πλήρωμα είμαι. Είπα, στης αεροπορικής.', 'They asked me which crew I was in. I said I came by plane.']] },
  { id: 'pa-t5', say: [['Γνωρίσαμε τέσσερις ανθρώπους σήμερα. Τους λένε όλους Ανδρέα.', 'We met four people today. They are all called Andreas.']] },
];
const hers = {};
/** On the receipt, instead of the shared ones of the same kind. */
const remarks = {
  tour: ['Είδα όλη την Πάτρα. Δεν την είχα ζητήσει.', 'Στην Ιταλία δεν πήγαμε. Παντού αλλού, ναι.'],
  bump: ['Μικροζημιές. Σαν να πέρασε η παρέλαση.', 'Κάτι χτυπήσαμε. Δεν κατεβήκαμε να δούμε.'],
  lost: ['Ρώτησα αν ξέρει τον δρόμο. Μου έδειξε τη γέφυρα.', 'Χαθήκαμε. Σε πόλη που έχει μόνο πάνω και κάτω.'],
};
const ranks = { any: 'Όποια διεύθυνση θέλετε στην Πάτρα' };
const shouts = {};
/** What the seller at the red light says of what he has, where it differs from src/game/seller.js. */
const wares = {};
const admired = {};
/** What the marches are about; what they carry for it is in march.js. */
const causes = ['για να έρθει το τρένο', 'για κυλιόμενες στις σκάλες', 'για δεύτερο Καρναβάλι τον χρόνο', 'για μια σκεπή πάνω από την πόλη'];
const snack = { say: {}, remarks: [] };
/** What the police say with the machine in their hand, on top of what they say everywhere. */
const police = { zero: ['Μηδέν. Μόνο κανέλα βγάζει. Περάστε.'] };

/** Written on walls. The last two with a roller, large, for high up. */
const walls = ['ΤΟ ΤΡΕΝΟ ΕΡΧΕΤΑΙ', 'ΤΟ ΝΟΙΚΙ ΜΑΣ ΤΡΩΕΙ', 'ΚΑΤΩ Η ΔΕΥΤΕΡΑ', 'ΕΔΩ ΗΤΑΝ ΕΝΑ ΣΙΝΕΜΑ', 'ΟΛΟΙ ΝΤΥΜΕΝΟΙ ΕΙΜΑΣΤΕ', 'ΖΗΤΩ Ο ΥΠΝΟΣ', 'ΘΑ ΒΡΕΞΕΙ', 'ΚΑΡΝΑΒΑΛΙ ΟΛΟ ΤΟΝ ΧΡΟΝΟ'];

/** Shops that only some parts of the city have: [words, small line], as LOCAL in src/world/signs.js. */
const shops = {
  carnival: [
    ['ΣΤΟΛΕΣ|ΑΠΟΚΡΙΑΤΙΚΑ|ΣΤΟΛΕΣ – ΜΑΣΚΕΣ', 'για πληρώματα άνω των διακοσίων'], ['ΜΑΣΚΕΣ|ΠΕΡΟΥΚΕΣ', 'και για σοβαρές περιπτώσεις'], ['ΥΦΑΣΜΑΤΑ|ΚΛΩΣΤΕΣ – ΚΟΥΜΠΙΑ', 'χρυσόσκονη με το κιλό'], ['ΜΟΔΙΣΤΡΑ|ΕΠΙΔΙΟΡΘΩΣΕΙΣ', 'πιγκουίνοι ως την Παρασκευή'],
  ],
  students: [
    ['ΦΩΤΟΤΥΠΙΕΣ|ΣΗΜΕΙΩΣΕΙΣ', 'και για αιώνιους'], ['ΓΥΡΟΣ|ΚΡΕΠΕΣ|ΣΑΝΤΟΥΪΤΣ', 'ανοιχτά όσο αντέχετε'], ['ΚΑΦΕ|ΜΠΑΡ', 'με πρίζες'], ['ΕΝΟΙΚΙΑΖΕΤΑΙ|ΓΚΑΡΣΟΝΙΕΡΑ', 'με θέα γέφυρα, αν σκύψετε'],
  ],
  all: [
    ['ΤΕΝΤΟΥΡΑ|ΠΟΤΟΠΟΙΕΙΟ|ΚΑΒΑ', 'κανέλα, γαρίφαλο, υπομονή'], ['ΛΟΥΚΟΥΜΙΑ|ΖΑΧΑΡΟΠΛΑΣΤΕΙΟ', 'για επισκέψεις'], ['ΟΜΠΡΕΛΕΣ|ΟΜΠΡΕΛΕΣ – ΤΣΑΝΤΕΣ', 'ανοιχτά όταν βρέχει. Δηλαδή ανοιχτά'], ['ΣΤΑΦΙΔΕΣ|ΞΗΡΟΙ ΚΑΡΠΟΙ', 'μαύρη, κορινθιακή'], ['ΠΡΑΚΤΟΡΕΙΟ|ΑΚΤΟΠΛΟΪΚΑ', 'Ιταλία, και επιστροφή αν χρειαστεί'],
  ],
};
/** For the shelters. */
const posters = [
  { id: 'pa-train', big: 'ΤΟ ΤΡΕΝΟ', text: 'Έρχεται', small: 'Η παρούσα αφίσα ανανεώνεται κάθε πέντε χρόνια.' },
  { id: 'pa-stairs', big: 'ΣΧΟΛΗ ΣΚΑΛΑΣ', text: 'Από την Αγίου Νικολάου στο Έβερεστ', small: 'Το πρώτο σκαλί δωρεάν.' },
  { id: 'pa-costume', big: 'ΝΤΥΘΗΚΑΤΕ;', text: 'Στολές για όσους το θυμήθηκαν το Σάββατο', small: 'Έχουν μείνει μόνο αγγούρια.' },
  { id: 'pa-umbrella', big: 'ΟΜΠΡΕΛΑ 2 €', text: 'Αντέχει μέχρι τη γέφυρα', small: 'Στη γέφυρα όχι.' },
];

/** The car radio. The names alone are those that every city has (STATE in src/game/audio.js). */
const radio = [
  { name: 'ΕΡΤ ΠΑΤΡΑΣ', fm: '92.5', url: 'https://radiostreaming.ert.gr/ert-patra' },
  { name: 'ΔΕΡΤΙ', fm: '105.7', url: 'https://stream.radiojar.com/tzcb5k453quvv' },
  { name: 'ΛΑΜΨΗ', fm: '103.3', url: 'https://tls-chrome.live24.gr/775' },
  { name: 'KIIS EXTRA', fm: '92.2', url: 'https://streams.enjoyfm.gr:48502/kiis.mp3' },
  'ΔΕΥΤΕΡΟ', 'KOSMOS', 'ΤΡΙΤΟ', 'ZEPPELIN', 'ΕΡΑ ΣΠΟΡ', 'ME GUSTA', 'LAKKA SOULI', 'MUST X', 'ΕΛΕΥΘΕΡΟ', 'ΚΑΣΕΤΑ',
];

/** Where passengers want to go: [as they say it, in English, the street where a cab stops, how it is found on the map if not by its name]. See ../thessaloniki/talk.js. */
const places = [
  ['στην πλατεία Γεωργίου', 'Georgiou Square', 'Κορίνθου'],
  ['στα Ψηλαλώνια', 'Psila Alonia', 'Αθανασίου Διάκου'],
  ['στην πλατεία Όλγας', 'Olgas Square', 'Ρήγα Φεραίου'],
  ['στο Κάστρο', 'the Castle', 'Παπαδιαμαντοπούλου'],
  ['στο Ρωμαϊκό Ωδείο', 'the Roman Odeon', 'Παλαιών Πατρών Γερμανού'],
  ['στον Άγιο Ανδρέα, στην εκκλησία', 'Agios Andreas church', 'Μαιζώνος'],
  ['στον Φάρο', 'the Lighthouse', 'Ακτή Δυμαίων'],
  ['στις σκάλες των Τριών Ναυάρχων', 'the Trion Navarchon steps', 'Αθανασίου Διάκου'],
  ['στις σκάλες του Αγίου Νικολάου', 'the Agiou Nikolaou steps', 'Δασυλλίου'],
  ['στον σταθμό του τρένου', 'the railway station', 'Όθωνος-Αμαλίας'],
  ['στον μώλο της Αγίου Νικολάου', 'Agiou Nikolaou pier', 'Όθωνος-Αμαλίας'],
  ['στο νέο λιμάνι', 'the new port', 'Ακτή Δυμαίων'],
  ['στη Μαρίνα', 'the Marina', 'Ηρώων Πολυτεχνείου'],
  ['στα ΚΤΕΛ', 'the bus station', 'Ηρώων Πολυτεχνείου'],
  ['στα Δικαστήρια', 'the Courthouse', 'Γούναρη'],
  ['στο Δημαρχείο', 'the City Hall', 'Κορίνθου'],
  ['στην Παντάνασσα', 'Pantanassa church', 'Δημητρίου Βότση'],
  ['στην Ευαγγελίστρια, στη Μητρόπολη', 'the Cathedral', 'Ερμού'],
  ['στον Παντοκράτορα', 'Pantokrator church', 'Ηλείας'],
  ['στο Παλιό Νοσοκομείο', 'the Old Hospital', 'Κορύλλου'],
  ['στον Άγιο Διονύσιο', 'Agios Dionysios church', 'Ηπείρου'],
  ['στην Αγγλικανική εκκλησία', 'the Anglican church', 'Αγίου Ανδρέα'],
  ['στο Αρχαιολογικό Μουσείο', 'the Archaeological Museum', 'Κορίνθου - Πατρών'],
  ['στο Σκαγιοπούλειο', 'Skagiopouleio', 'Κορυτσάς'],
  ['στο Νότιο Πάρκο', 'the South Park', 'Δημητρίου Υψηλάντου'],
  ['στο Παμπελοποννησιακό', 'the Pampeloponnisiako Stadium', 'Γιάννη Ρίτσου'],
  ['στο γήπεδο της Παναχαϊκής', 'the Panachaiki ground', 'Πάροδος Λεμεσού'],
  ['στα Προσφυγικά', 'Prosfygika', 'Προύσης'],
  ['στο Κουκούλι, στο ΤΕΙ', 'the Koukouli campus', 'Νικολάου Γύζη'],
  ['στο Καραμανδάνειο', 'Karamandaneio Hospital', 'Ερυθρού Σταυρού'],
  ['στο 409, στο στρατιωτικό', 'the 409 Military Hospital', 'Γηροκομείου'],
  ['στον Άγιο Ανδρέα, στο νοσοκομείο', 'Agios Andreas Hospital', 'Κωνσταντίνου Γαληνού'],
  ['στο Γηροκομειό', 'Girokomeio Monastery', 'Ρηγοπούλου'],
  ['στο Δασύλλιο', 'Dasyllio', 'Αριστάρχου'],
  ['στην πλατεία Ελευθερίας', 'Eleftherias Square', 'Πόντου'],
  ['στο Πανεπιστημιακό Νοσοκομείο, στο Ρίο', 'the University Hospital', 'Ιπποκράτους'],
  ['στο Πανεπιστήμιο, στην Πρυτανεία', 'the University', 'Οδυσσέα Ελύτη'],
  ['στις Εστίες, στην Προαστίου', 'the student halls', 'Αχιλλέως'],
  ['στο Ρίο, στον σταθμό', 'Rio station', 'Αχιλλέως'],
  ['στα φέρι του Ρίου', 'the Rio ferries', 'Ποσειδώνος'],
  ['στο κάστρο του Ρίου', 'Rio Castle', 'Ποσειδώνος'],
  ['στο Καζίνο', 'the Casino', 'Ποσειδώνος'],
  ['στο Αντίρριο, στο κάστρο', 'Antirrio Castle', 'Ανδρέα Παπανδρέου'],
  ['στην Τερψιθέα, στην πλαζ', 'Terpsithea', 'Γεωργίου Τερτσέτη'],
  ['στην Αγυιά', 'Agyia', 'Αλιάκμονος'],
  ['στα σινεμά, στην Ακτή Δυμαίων', 'the cinemas on Akti Dymaion', 'Σουνίου'],
  ['στο Τόφαλος', 'Tofalos Arena', 'Πανεπιστημίου'],
  ['στα Ζαρουχλέικα', 'Zarouchleika', 'Σαχίνη'],
  ['στη Λεύκα', 'Lefka', 'Πάροδος Αγίου Νικολάου'],
  ['στην Παραλία Πατρών', 'Paralia', 'Καλαβρύτων'],
  ['στην Εγλυκάδα', 'Eglykada', 'Κυναιγείρου'],
];
const sights = [];
const towns = { 'Ναυπακτίας': ['Αντίρριο', 'στο Αντίρριο', 'Antirrio'] };
const more = { dialect: {}, openers: [], openersEn: [], talks: [], tourist: [] };

export default { swap, dialect, prompt, people, dealers, openers, openersEn, talks, tourist, more, hers, remarks, ranks, shouts, wares, admired, causes, snack, police, walls, shops, posters, radio, places, sights, towns };
