// What passengers say in Heraklion and nowhere else, and who gets in. Words only: the page and the web both read it.
// A draft for now: the passengers, the places, the talks and the lines of the game in Greek and English, without a recorded
// voice pack; draft: true keeps the shared voice pack out of it. Its Cretan wording is text only: no recordings have been
// made for Heraklion yet, and its lines are read on the subtitle until a voice pack is recorded.

/** Lines that all cities share, as they are said here (src/game/local.js). Of those the English stands here too. */
const swap = {
  'Εδώ, στην Αθήνα;': 'Εδώ, στο Ηράκλειο;',
  'Here, in Athens?': 'Here, in Heraklion?',
  'Όλοι έτσι λένε, μέχρι να πάνε στο Περιστέρι.': 'Όλοι έτσι λένε, μέχρι να πάνε στη Θέρισσο.',
  'They all say so, until they go to Peristeri.': 'They all say so, until they go to Therissos.',
  // the shared tourist lines that every city has, with the words a visitor hears here
  'Γιατί κορνάρουν όλοι;': 'Γιατί κορνάρουν όλοι; Κι αυτό «όπα» είναι;',
  'Why is everybody honking?': 'Why is everybody honking? Is that “opa” too?',
  'Πώς λέγεται το «cheers» στα ελληνικά;': 'Πώς λέγεται το «γεια μας» στα ελληνικά; Ή μήπως λέτε «όπα»;',
  'How do you say "cheers" in Greek?': 'How do you say "cheers" in Greek? Or do you say “opa”?',
  'Μας είπαν ότι το μουσείο κλείνει στις τρεις. Ή στις οκτώ. Ή δεν ανοίγει.': 'Μας είπαν ότι το μουσείο κλείνει στις τρεις. Ή στις οκτώ. Ή δεν ανοίγει. «Εδά» σημαίνει τώρα, άρα ανοίγει τώρα;',
  "We were told the museum closes at three. Or at eight. Or it doesn't open.": "We were told the museum closes at three. Or at eight. Or it doesn't open. “Edha” means now, so does it open now?",
};
/** And this only by those who are at home here: neither tourists nor those who are `away`. Also on the receipt, which is written by a passenger.
 *  Cretan forms of lines that every city shares (all of them are lines of src/game, src/street or src/cab): «μανά», «όπα», «είντα», «εδά», «επαέ», «όξω», «θωρώ», «γροικώ», «παράδες», «γλήγορα», «πράμα», «πολλά», «κουζουλός», «με» where Athens has «μου» in «με λένε» and «με λες». Nobody remarks on how anybody speaks.
 *  Covers the shared small talk, greeting, arrival, paying, goodbye, reaction and receipt lines that occur in ordinary solo rides, so Cretan speech is read often, not once in a blue moon. */
const dialect = {
  // ---- shared small talk: every day words in the first lines of the shared talks
  'Συγγνώμη, παίρνει η μάνα μου. Ναι, μαμά. Ναι, έφαγα.': 'Συγγνώμη, παίρνει η μάνα μου. Ναι, μανά. Ναι, έφαγα.',
  'Όχι, μαμά, δεν οδηγώ εγώ, σε ταξί είμαι. Ναι, φοράω ζώνη.': 'Όχι, μανά, δεν οδηγώ εγώ, σε ταξί είμαι. Ναι, φοράω ζώνη.',
  'Είστε πολλά χρόνια στο ταξί;': 'Είστε πολλά χρόνια στο ταξί; Θα έχετε θωρήσει πολλά.',
  'Να σας πω, βάζετε λίγη μουσική;': 'Να σας πω, βάζετε λίγη μουσική; Να τη γροικούμε.',
  'Μου ανέβασαν πάλι το ενοίκιο.': 'Πάλι ανεβάσανε το ενοίκιο. Είντα να κάνουμε;',
  'Η μία με κοιτάει σαν να της χρωστάω λεφτά.': 'Η μία με κοιτάει λες και χρωστάω παράδες.',
  'Ο Σωκράτης, ξέρετε, όλη μέρα στους δρόμους ήταν και μιλούσε με αγνώστους.': 'Ο Σωκράτης, ξέρετε, όλη μέρα στους δρόμους ήταν και μιλούσε με αγνώστους. Όπα, τι άνθρωπος.',
  'Σήμερα ξεκινάω γυμναστήριο.': 'Σήμερα ξεκινάω γυμναστήριο. Εδά αρχίζω, να δεις.',
  'Τους τριακόσιους δεν τους έχει δει ποτέ της.': 'Τους τριακόσιους δεν τους έχει θωρήσει ποτέ της.',
  'Φτιάχνω μια εφαρμογή. Σαν ταξί, αλλά για σουβλάκια.': 'Φτιάχνω μια εφαρμογή. Σαν ταξί, αλλά για σουβλάκια. Όλοι λένε πως είμαι κουζουλός.',
  'Δίνω εξετάσεις σήμερα. Τρίτη φορά το ίδιο μάθημα.': 'Δίνω εξετάσεις σήμερα. Τρίτη φορά το ίδιο πράμα.',
  'Το είδατε το ματς χθες;': 'Το θωρήσατε το ματς χθες;',
  'Προσέχετε στις στροφές, κρατάω έναν βασιλικό.': 'Όπα, προσέχετε στις στροφές, κρατάω έναν βασιλικό.',
  'Απόδειξη θα κόψετε, έτσι;': 'Απόδειξη θα κόψετε, έτσι; Δεν είμαι από αυτούς που δίνουν παράδες χωρίς χαρτί.',
  'Αν δεν ήσασταν ταξιτζής, τι θα θέλατε να είστε;': 'Αν δεν ήσασταν ταξιτζής, είντα θα θέλατε να είστε;',
  'Μισό λεπτό… τα κλειδιά… Α, εδώ είναι.': 'Μισό λεπτό… τα κλειδιά… Α, επαέ είναι.',
  'Πάω σε πρώτο ραντεβού. Πώς σας φαίνομαι;': 'Πάω σε πρώτο ραντεβού. Πώς σας φαίνομαι; Είντα λέτε, καλά δεν είμαι;',
  'Χωρίς GPS οδηγείτε; Σεβασμός.': 'Χωρίς GPS οδηγείτε; Όπα, σεβασμός.',
  'Βλέπετε τις νεραντζιές; Μην τα φάτε τα νεράντζια, είναι πικρά.': 'Θωρείτε τις νεραντζιές; Μην τα φάτε τα νεράντζια, είναι πικρά.',
  'Τώρα θυμήθηκα ότι άφησα τη μπουγάδα έξω.': 'Τώρα θυμήθηκα ότι άφησα τη μπουγάδα όξω.',
  'Με δυο σταγόνες βροχή παραλύει η πόλη.': 'Όπα, με δυο σταγόνες βροχή παραλύει η πόλη.',
  'Πάλι καλά που σταματήσατε, έγινα μούσκεμα.': 'Πάλι καλά που σταματήσατε, έγινα μούσκεμα. Όπα, τι βροχή ήταν αυτή!',
  'Ζέστη! Τα παπούτσια μου κολλάνε στην άσφαλτο.': 'Ζέστη, όπα! Τα παπούτσια μου κολλάνε στην άσφαλτο.',
  'Πρωί πρωί, και ήδη άργησα.': 'Πρωί πρωί, και ήδη άργησα. Όπα, πάλι τα ίδια.',
  'Κοιτάξτε φως! Γι’ αυτό το φως ερχόταν ο κόσμος με τα πλοία.': 'Θωρείτε φως! Γι’ αυτό το φως ερχόταν ο κόσμος με τα πλοία.',
  'Μόλις σχόλασα. Νοσοκόμος, διπλοβάρδια.': 'Μόλις σχόλασα. Νοσοκόμος, διπλοβάρδια. Όπα, κουράστηκα.',
  'Δεν βιάζομαι ΤΟΣΟ πολύ, ξέρετε.': 'Δεν βιάζομαι ΤΟΣΟ πολλά, ξέρετε.',
  'Με τα πόδια θα είχα φτάσει… Πλάκα κάνω. Μάλλον.': 'Με τα πόδια θα είχα φτάσει, όπα… Λέω αστεία. Μάλλον.',
  // ---- arrival, paying, goodbye and guidance: said on every ride
  'Εδώ είμαστε! Ευθεία μπροστά σας. Σταματήστε όπου μπορείτε.': 'Εδά είμαστε! Ευθεία μπροστά σας. Σταματήστε όπου μπορείτε.',
  'Εδώ είμαστε! Πίσω σας. Σταματήστε όπου μπορείτε.': 'Εδά είμαστε! Πίσω σας. Σταματήστε όπου μπορείτε.',
  'Εδώ είμαστε! Στα δεξιά σας. Σταματήστε όπου μπορείτε.': 'Εδά είμαστε! Στα δεξιά σας. Σταματήστε όπου μπορείτε.',
  'Εδώ είμαστε! Στα αριστερά σας. Σταματήστε όπου μπορείτε.': 'Εδά είμαστε! Στα αριστερά σας. Σταματήστε όπου μπορείτε.',
  'Τι σας χρωστάω; Αφήστε, ξέρω.': 'Πόσους παράδες σας χρωστάω; Αφήστε, ξέρω.',
  'Ευχαριστώ πολύ, κρατήστε τα ρέστα!': 'Ευχαριστώ πολλά, κρατήστε τα ρέστα!',
  'Τέλεια, ούτε GPS δεν χρειαστήκατε!': 'Όπα, ούτε GPS δεν χρειαστήκατε!',
  'Ωραία, καλά πάμε.': 'Όπα, καλά πάμε.',
  'Πλησιάζουμε. Λίγο ακόμα.': 'Πλησιάζουμε. Λίγο ακόμα, όπα.',
  'Ναι, καλά πάμε.': 'Ναι, όπα, καλά πάμε.',
  // ---- reactions, bumps and other shared lines of the ride
  'Ωχ, μανούλα μου!': 'Ωχ, μανά μου!',
  'Πω πω, σοβαρά;': 'Όπα, σοβαρά;',
  'Τι λέτε τώρα;': 'Τι λέτε εδά;',
  'Τι εννοείτε;': 'Είντα εννοείτε;',
  'Τι είπατε;': 'Είντα είπατε;',
  'Πώς; Δεν σας άκουσα.': 'Πώς; Δεν σας γροίκησα.',
  'Ντροπή σας! Θα πάρω άλλο ταξί. Και λεφτά δεν έχει!': 'Ντροπή σας! Θα πάρω άλλο ταξί. Και παράδες δεν έχει!',
  'Το σκυλάκι συμφωνεί με ό,τι λέω. Πρώτη φορά μου συμβαίνει.': 'Το σκυλάκι συμφωνεί με ό,τι λέω. Πρώτη φορά μου τυχαίνει.',
  'Ευχαριστώ. Μου έτυχε το χαλασμένο.': 'Ευχαριστώ. Με έλαχε το χαλασμένο.',
  'Καλά. Με τα πόδια πιο γρήγορα θα πάω.': 'Καλά. Με τα πόδια πιο γλήγορα θα πάω.',
  'Σταματήστε! Κατεβαίνω εδώ, όπου κι αν είμαστε.': 'Σταματήστε! Κατεβαίνω επαέ, όπου κι αν είμαστε.',
  'Εδώ; Στη μέση του πουθενά; Ούτε ένα ευρώ δεν παίρνετε!': 'Επαέ; Στη μέση του πουθενά; Ούτε ένα ευρώ δεν παίρνετε!',
  'Καλά, δεν τον είδατε;': 'Καλά, δεν τον θωρείτε;',
  'Ωραία. Τώρα κρατήστε και το τιμόνι.': 'Ωραία. Εδά κρατήστε και το τιμόνι.',
  'Ωραίο φως. Εδώ μέσα δεν θα με γνώριζε ούτε η μάνα μου.': 'Ωραίο φως. Εδώ μέσα δεν θα με γνώριζε ούτε η μανά μου.',
  // ---- the receipt: text only, read after every ride
  'Δεν μου έπιασε κουβέντα. Σπάνιο πράγμα.': 'Δεν μου έπιασε κουβέντα. Σπάνιο πράμα.',
  'Δεν ρώτησε πουθενά τον δρόμο. Μάλλον το κάνει και στ’ αλήθεια.': 'Δεν ρώτησε πουθενά τον δρόμο. Όπα, μάλλον το κάνει και στ’ αλήθεια.',
  'Ούτε τρακάρισμα ούτε λάθος στροφή. Κάτι δεν πάει καλά.': 'Ούτε τρακάρισμα ούτε λάθος στροφή. Όπα, κάτι δεν πάει καλά.',
  'Φτάσαμε. Αυτό ζήτησα, αυτό πήρα.': 'Φτάσαμε, όπα. Αυτό ζήτησα, αυτό πήρα.',
  'Το βρήκε με βέλος. Στην εποχή μου το έβρισκαν με τη μύτη.': 'Το βρήκε με βέλος, όπα. Στην εποχή μου το έβρισκαν με τη μύτη.',
  'Τον δρόμο τον ήξερε το βέλος. Το τιμόνι, κάπως.': 'Τον δρόμο τον ήξερε το βέλος. Το τιμόνι, κάπως, όπα.',
  'Έβρεχε και βρήκα ταξί. Δεν θα με πιστέψει κανείς.': 'Έβρεχε και βρήκα ταξί. Όπα, δεν θα με πιστέψει κανείς.',
  'Έχω μπει και σε χειρότερα. Δεν θυμάμαι πότε.': 'Έχω μπει και σε χειρότερα, όπα. Δεν θυμάμαι πότε.',
  'Έφτασα. Το ραντεβού μου είχε ήδη παντρευτεί.': 'Έφτασα, όπα. Το ραντεβού μου είχε ήδη παντρευτεί.',
  'Με τα πόδια θα ήταν πιο γρήγορα. Και πιο ήσυχα.': 'Με τα πόδια θα ήταν πιο γλήγορα. Και πιο ήσυχα.',
  'Χαθήκαμε. Μου είπε ότι ήταν συντόμευση.': 'Χαθήκαμε. Είντα να πεις; Ήταν λέει συντόμευση.',
  'Μετά το πέμπτο τρακάρισμα σταμάτησα να φωνάζω.': 'Μετά το πέμπτο τρακάρισμα σταμάτησα να φωνάζω. Όπα, φτάνει.',
  'Χτυπήσαμε ό,τι είχε η διαδρομή. Δεν έμεινα με την απορία.': 'Χτυπήσαμε ό,τι είχε η διαδρομή. Όπα, δεν έμεινα με την απορία.',
  'Φτάσαμε. Το ταξί, όχι ολόκληρο.': 'Φτάσαμε, όπα. Το ταξί, όχι ολόκληρο.',
  'Τρακάραμε μερικές φορές. Έφταιγαν πάντα οι άλλοι.': 'Τρακάραμε μερικές φορές. Έφταιγαν πάντα οι άλλοι, όπα.',
  'Έψαχνα τη ζώνη σε όλη τη διαδρομή.': 'Έψαχνα τη ζώνη σε όλη τη διαδρομή, όπα.',
  'Ο προφυλακτήρας έφτασε λίγο μετά από εμάς.': 'Ο προφυλακτήρας έφτασε λίγο μετά από εμάς, όπα.',
};

/** Who gets in. `is`: which voice they have. The description goes to whoever writes their answers, with two of the facts, so that the same person is not the same on every ride. */
const people = [
  { is: 'anna', name: 'Μαρία', about: 'a young architect from Heraklion, dry, likes precise directions and complains about the traffic on the ring road',
    facts: ['is drawing a house in Knossos that the client wants in Venetian style', 'her office is above a bakery and she can smell the fresh bread all morning', 'has a bicycle she only rides down the hill, never up', 'her grandmother still calls her by her childhood nickname', 'met a tourist at the port who asked if the palace was within walking distance', 'keeps a notebook of every street she has walked in the old town'] },
  { is: 'chrysa', name: 'Ελένη', about: 'a retired schoolteacher, warm, strict about grammar, knows every corner of the old town',
    facts: ['taught Greek for thirty years in Nea Alikarnassos', 'buys her vegetables at the Thursday market on Omalos square', 'has a lemon tree in a pot that gives fruit all year', 'is taking a pot of stuffed vine leaves to her sister in Therissos', 'corrects the spelling on shop signs as she walks past', 'keeps old photographs of the Venetian harbour in a biscuit tin'] },
  { is: 'stavros', name: 'Γιώργος', about: 'a young man who works at the port, tired after a night shift, easy-going and a bit sarcastic',
    facts: ['loads and unloads ferries that go to Santorini and Piraeus', 'his shift ends at six in the morning and he catches this cab to sleep', 'has a cousin in Athens who says Heraklion is a big village', 'keeps his work gloves on the dashboard when he drives his own car', 'plays football on Sundays in the stadium on the west side', 'knows which kiosk stays open all night near the harbour'] },
  { is: 'miltiadis', name: 'Νίκος', about: 'a retired seaman, a man of few words who has seen many ports and is not easily impressed',
    facts: ['sailed for thirty years on ships from Heraklion to Piraeus and the islands', 'has a house near the sea in Karteros and fixes its roof every summer', 'does not trust GPS and says a good sailor knows the stars', 'keeps a small wooden boat he takes out when the weather allows', 'buys his coffee at the same kiosk by the Venetian harbour every morning', 'has a brother in Rethymno whom he visits once a month by bus'] },
  { is: 'sloane', name: 'Sophie', about: 'on holiday from Bristol, curious, has read about Knossos and the Minotaur and wants to see everything',
    facts: ['has taken three hundred photographs of the same harbour wall', 'bought a bag of honey and olives at the market and cannot close her backpack', 'her hotel is in the old town with stairs and no lift', 'was told the palace is fifteen minutes away and is beginning to doubt it', 'has tried raki for the first time and liked it more than she expected', 'wrote a postcard to her mother with a picture of the fortress and forgot to post it'] },
  // more people for each voice, so a shift does not always bring the same five
  { is: 'anna', name: 'Κατερίνα', about: 'a junior archaeologist at the Archaeological Museum, careful with facts, tired of answering the same three questions about the Minotaur',
    facts: ['has explained the Phaistos Disc to forty visitors and still cannot read it', 'walks to work through the old town and counts the cats on the way', 'her trowel is older than she is and she trusts it more', 'keeps a notebook of Minoan words that nobody agrees how to pronounce', 'her mother asks when she will find a real job', 'has a favourite fresco in the museum and greets it every morning'] },
  { is: 'anna', name: 'Άννα', about: 'a marine biology student at the university, cheerful, spends her summers counting fish and turtles along the Cretan coast',
    facts: ['is writing her thesis on the sea life of the Cretan coast', 'keeps a pair of swimming goggles in her bag all year', 'drinks her coffee cold, even in December', 'her bike has a basket and a bell that rings by itself on cobbles', 'has a map of the island on her wall with pins for every beach she has swum at', 'her grandmother sends her olive oil in old water bottles'] },
  { is: 'anna', name: 'Ειρήνη', about: 'a graphic designer who works from a small studio in the old town, independent, likes strong coffee and quiet mornings',
    facts: ['finishes every poster at the last moment and then loves it', 'her studio is up a narrow staircase and nobody finds it the first time', 'has more plants than clients some months', 'prints her own cards and leaves them on café counters', 'walks to the Lions every morning before the city wakes', 'has a cat that sleeps on the keyboard and knows not to step on it'] },
  { is: 'chrysa', name: 'κυρία Ευαγγελία', about: 'a retired seamstress from the old town, warm, keeps an eye on the whole street and remembers every wedding dress she made',
    facts: ['has sewn wedding dresses for three generations of the same family', 'keeps her buttons in biscuit tins sorted by colour', 'sends her neighbours a plate of food every time she cooks', 'has a balcony full of basil and one very old lemon tree', 'knows which street cat belongs to which house', 'was once on television for two seconds during a parade'] },
  { is: 'chrysa', name: 'κυρία Μαργαρίτα', about: 'a retired nurse who worked for years at the hospitals of Heraklion, kind but direct, gives advice nobody asked for',
    facts: ['can tell if you have not slept just by looking at you', 'keeps a thermometer and a packet of biscuits in her bag', 'her daughter is a doctor and still gets scolded by her', 'has walked along the walls every morning since she retired', 'puts a sprig of oregano in her pocket', 'has a small icon of Agios Minas by the door'] },
  { is: 'chrysa', name: 'κυρία Πόπη', about: 'keeps a small grocery shop in a neighbourhood outside the walls, talks to everybody, remembers what each family buys',
    facts: ['knows before anyone else when somebody in the street is engaged', 'keeps the best tomatoes under the counter for her regulars', 'her shop smells of herbs, soap and fresh bread', 'has a stool by the door for whoever wants to sit and chat', 'has sold the same brand of olive oil for thirty years', 'writes orders on the back of old calendars'] },
  { is: 'stavros', name: 'Μανώλης', about: 'a young fisherman from the harbour, cheerful, smells of the sea and knows the weather by the wind',
    facts: ['mends nets on the quay before the sun is up', 'has a boat older than his father and trusts it anyway', 'says the best fish is the one you catch yourself', 'drinks his coffee in three minutes and his raki in ten', 'has a small scar on his thumb from a fish hook and a story for it', 'plays the lyra badly but with great enthusiasm'] },
  { is: 'stavros', name: 'Δημήτρης', about: 'a student at the Hellenic Mediterranean University, friendly, always carrying a laptop and a charger with no cable',
    facts: ['has a laptop with three stickers and one broken corner', 'is building a small robot for his final project', 'eats at the same grill after every exam', 'shares a flat with two friends and they all avoid the dishes', 'rides a scooter and swears he drives carefully', 'calls his grandmother every Sunday and lies about sleeping enough'] },
  { is: 'stavros', name: 'Πέτρος', about: 'works as a waiter at a café on Eleftherias Square, funny, knows half the city by their coffee order',
    facts: ['remembers every regular by their order, not their name', 'counts the cruise ships from the café terrace', 'has a trick with a lighter that nobody asked to see', 'wants to open his own small café one day', 'is always the one who takes the group photo at tavernas', 'keeps a spare shirt at work because of the coffee machine'] },
  { is: 'miltiadis', name: 'κύριος Σήφης', about: 'a retired olive grower from a village near Heraklion, quiet, proud of his trees and his raki',
    facts: ['has forty olive trees and knows each one by its shape', 'makes his own raki in the autumn and gives it to anyone who visits', 'comes to town once a week for the market and the doctor', 'thinks the best oil needs nothing but good olives and patience', 'wears the same faded cap for years and says it is lucky', 'passed his driving licence at sixty and has never had a scratch'] },
  { is: 'miltiadis', name: 'κύριος Αντώνης', about: 'a retired mechanic who had a garage near the port, practical, complains about new cars and misses old engines',
    facts: ['can tell what is wrong with a car by the sound it makes', 'kept a drawer of old bolts for forty years and still uses them', 'has a small boat he paints every spring but rarely sails', 'drinks his coffee with a spoon and half a packet of sugar', 'says they do not build engines like they used to', 'has a grandson who wants to teach him to use a tablet'] },
  { is: 'miltiadis', name: 'κύριος Γιάννης', about: 'a retired beekeeper from the hills near Heraklion, patient, speaks slowly and loves the smell of thyme',
    facts: ['has hives in the hills and says thyme makes the best honey', 'has been stung so many times that he hardly notices any more', 'carries a jar of honey to every house he visits', 'talks to his bees as if they were his neighbours', 'drinks warm milk with honey before bed every night', 'comes to Heraklion only for the market, the doctor and his grandchildren'] },
  { is: 'sloane', name: 'Megan', about: 'a graphic designer from Manchester on a week in Heraklion, cheerful and curious, came for the history and stayed for the food',
    facts: ['has taken two hundred photos of the same Venetian wall', 'tried raki on an empty stomach and has strong opinions about it', 'keeps a list of every beach she wants to see', 'her hotel has a rooftop and she has not been up yet', 'has learned three Greek words and uses them all on every waiter', 'bought a jar of honey at the market and wrapped it in three jumpers'] },
  { is: 'sloane', name: 'Hannah', about: 'an archaeology student from Cambridge on a dig near Knossos, polite, excited about everything and sunburned on her shoulders',
    facts: ['spent all morning brushing one square metre of soil with a small brush', 'has found three stones she is sure are ancient and one that is clearly a tile', 'writes postcards to her parents from a café near the Lions', 'has a water bottle, a straw hat and a notebook in her bag', 'has eaten more souvlaki in a week than in her whole life before', 'keeps a list of Minoan pottery shapes and draws them at breakfast'] },
  { is: 'sloane', name: 'Lucy', about: 'a nurse from Dublin visiting her sister who works on a cruise ship, chatty, always late and always cheerful',
    facts: ['is visiting her sister who works on a cruise ship docked at the port', 'bought a bottle of olive oil as a present and now it is all over her suitcase', 'asks every driver where the best souvlaki is and writes it down', 'has already bought a Cretan blanket and a bag of herbs', 'keeps a pair of sandals in her bag for when her feet give up', 'sends a voice message to her mother every time she eats something new'] },
];

/** Who has a GPS to sell (src/game/dealer.js): one for each voice. */
const dealers = [
  { is: 'stavros', name: 'Γιώργος', about: 'sells phones and small gadgets out of a sports bag near the harbour, friendly, always about to leave, never says where anything comes from',
    facts: ['says all of it fell off a ferry, then that he is joking', 'gives a guarantee until the end of the street', 'has three phones and answers none of them', 'knows every shortcut in the old town and sells GPS', 'once sold a tourist his own map'] },
  { is: 'miltiadis', name: 'Νίκος', about: 'an elderly dealer in everything second hand near the market, slow and dignified, describes a cheap GPS as if it were an antique',
    facts: ['calls everything he sells a rare piece from the old port', 'had a shop until the rent went up, now the shop is his bag', 'does not haggle, he says it tires him', 'has never used a GPS and asks at kiosks', 'keeps his money in a book about ancient Crete'] },
  { is: 'anna', name: 'Μαρία', about: 'sells gadgets that arrive in big boxes from a cousin in Athens, quick, businesslike, talks in special offers',
    facts: ['her cousin has never explained what he does', 'sold twelve air fryers in her own block of flats', 'calls it a start-up whenever her mother asks', 'still gets lost in the old town without a GPS', 'takes cards too, she says, though the machine is usually charging'] },
  { is: 'chrysa', name: 'Ελένη', about: 'an elderly lady who sells what her nephew leaves in her flat, polite, unhurried, impossible to refuse',
    facts: ['the nephew is in imports, more she does not ask', 'offers a spoon of honey with every purchase', 'has a price list written behind an icon', 'thinks the woman in the GPS is a real person and pities her', 'was a cashier for thirty years and counts faster than anybody'] },
];

/** What opens a conversation, on top of OPENERS and OPENERS_EN in src/game/tales.js. `go` is the way the advice card starts, in Greek and English. */
const openers = [
  { id: 'hr-o-knossos', el: 'Λένε πως ο λαβύρινθος της Κνωσού δεν βρέθηκε ποτέ. Εσείς είντα ξέρετε;', en: 'They say the labyrinth of Knossos was never found. What do you know?', go: ['Έχω μπει. Η είσοδος είναι πίσω από…', 'I have been in. The entrance is behind…'] },
  { id: 'hr-o-minotaur', el: 'Ο Μινώταυρος ήταν αλήθεια ή παραμύθι; Εσείς είντα λέτε;', en: 'Was the Minotaur real or a story? What do you say?', go: ['Αλήθεια. Τον είδε ο παππούς μου…', 'True. My grandfather saw him…'] },
  { id: 'hr-o-koules', el: 'Είντα φυλάνε οι Κούλες τα βράδια; Πάντα έχει ένα φως αναμμένο.', en: 'What do the Koules guard at night? There is always a light on.', go: ['Το φως το ανάβει κάποιος…', 'Somebody lights it…'] },
  { id: 'hr-o-lions', el: 'Γιατί τα Λιοντάρια κοιτάνε όλα κατά την ίδια μεριά; Εσείς πώς τα θωρείτε;', en: 'Why do the Lions all look the same way? How do you see it?', go: ['Κοιτάνε κατά το λιμάνι, γιατί…', 'They look towards the harbour, because…'] },
  { id: 'hr-o-mountain', el: 'Το βουνό πίσω από την πόλη γιατί άλλες μέρες το θωρείς και άλλες όχι;', en: 'Why do you see the mountain behind the city some days and not others?', go: ['Το κρύβουν πίσω από…', 'They hide it behind…'] },
  { id: 'hr-o-meltemi', el: 'Το μελτέμι φυσάει πολλά δυνατά από τα βόρεια. Γιατί, λέτε;', en: 'The meltemi blows very hard from the north. Why, do you think?', go: ['Κάποιος ανοίγει μια πόρτα…', 'Somebody opens a door…'] },
  { id: 'hr-o-raki', el: 'Η ρακή και η τσικουδιά είναι στ’ αλήθεια το ίδιο πράμα;', en: 'Are raki and tsikoudia really the same thing?', go: ['Το ίδιο. Το ένα όνομα…', 'The same. One name comes…'] },
  { id: 'hr-o-ofi', el: 'Πώς τα θωρείτε; Γιατί όλη η πόλη είναι πράσινη τις Κυριακές που παίζει ο ΟΦΗ;', en: 'How do you see it? Why is the whole city green on Sundays when OFI plays?', go: ['Είναι θέμα συνήθειας…', 'It is a matter of habit…'] },
  { id: 'hr-o-ferries', el: 'Τα πλοία για Πειραιά φεύγουν όλα μαζί. Ποιος αποφασίζει εδά;', en: 'Do the ships for Piraeus all leave together? Who decides here?', go: ['Ένας λιμενικός με μια λίστα…', 'A harbour man with a list…'] },
  { id: 'hr-o-airport', el: 'Το αεροδρόμιο μέσα στην πόλη! Ποιος το έβαλε εδά;', en: 'The airport inside the city! Who put it here?', go: ['Το έφτιαξαν εκεί που…', 'They built it there where…'] },
  { id: 'hr-o-voak', when: 'jam', el: 'Θωρείτε τον ΒΟΑΚ να τελειώνει ποτέ;', en: 'Do you ever see the VOAK getting finished?', go: ['Τον φτιάχνουν κάθε χρόνο…', 'They build it every year…'] },
  { id: 'hr-o-words', el: 'Γιατί εδώ λένε «εδά», «όπα» και «με λένε»;', en: 'Why do people here say “edha”, “opa” and “me lene”?', go: ['Είναι κρητικά. Σημαίνουν…', 'They are Cretan. They mean…'] },
];
const openersEn = [
  { id: 'hr-e1', en: 'Is Knossos really where the Minotaur lived? Everyone here says “opa”.', el: 'Η Κνωσός είναι στ’ αλήθεια εκεί που ζούσε ο Μινώταυρος; Όλοι εδώ λένε «όπα».', go: ['Ναι. Και ο λαβύρινθος είναι…', 'Yes. And the labyrinth is…'] },
  { id: 'hr-e2', en: 'Why does everyone here say “opa”, “edha” and “me lene”? Is that Greek?', el: 'Γιατί όλοι εδώ λένε «όπα», «εδά» και «με λένε»; Ελληνικά είναι αυτά;', go: ['Είναι κρητικές λέξεις. Θέλουν να πουν…', 'They are Cretan words. They mean…'] },
  { id: 'hr-e3', en: 'Our hotel said the port is five minutes from the old town. Is that true, or is that “edha” five minutes?', el: 'Το ξενοδοχείο μας είπε ότι το λιμάνι είναι πέντε λεπτά από την παλιά πόλη. Αληθεύει, ή αυτά τα πέντε λεπτά είναι «εδά»;', go: ['Πέντε λεπτά με τα πόδια, αν…', 'Five minutes on foot, if…'] },
  { id: 'hr-e4', en: 'We were told we could see the mountain from the hotel. It was not there. “Opa” — where did it go?', el: 'Μας είπαν ότι θα θωρούμε το βουνό από το ξενοδοχείο. Δεν ήταν εκεί. «Όπα», πού πήγε;', go: ['Το κρύβουν οι ομίχλες, πίσω από…', 'The haze hides it, behind…'] },
  { id: 'hr-e5', en: 'Which beach should we go to quickly — “gligora” — Ammoudara or Karteros?', el: 'Σε ποια παραλία να πάμε γλήγορα, Αμμουδάρα ή Καρτερό;', go: ['Στην Αμμουδάρα για…', 'To Ammoudara for…'] },
];

/** What passengers talk about, on top of TALKS and TOURIST in src/game/chat.js. near: an English name from the map's places or doors.js, and within how many metres. when: rain, night, morning or a test of the scene. */
const talks = [
  // ---- talk of the city, whatever the route
  { id: 'hr-voak', say: [['Είντα να κάνεις στον ΒΟΑΚ; Πάλι μποτιλιάρισμα. Τα καλοκαίρια ο δρόμος γίνεται πάρκινγκ.', 'What can you do on the VOAK? Jammed again. In summer the road turns into a car park.'], ['Αν έχεις να προλάβεις πλοίο, φύγε νωρίτερα.', 'If you have a ferry to catch, leave earlier.']] },
  { id: 'hr-port', say: [['Το λιμάνι επαέ είναι δίπλα στην πόλη. Βγαίνεις από το πλοίο και είσαι στο κέντρο.', 'The port here is right next to the city. You step off the ship and you are in the centre.'], ['Τα βράδια φεύγουν τα μεγάλα πλοία για Πειραιά. Το καλοκαίρι έχει και για τις Κυκλάδες.', 'In the evening the big ships leave for Piraeus. In summer there are ferries to the Cyclades too.']] },
  { id: 'hr-airport', say: [['Το αεροδρόμιο είναι σχεδόν μέσα στην πόλη. Τα αεροπλάνα τα θωρείς να κατεβαίνουν πάνω από τις στέγες.', 'The airport is almost inside the city. You see the planes coming down over the roofs.'], ['Λένε πως το καινούργιο θα γίνει στο Καστέλι.', 'They say the new one will be built at Kastelli.']] },
  { id: 'hr-cruise', say: [['Όταν πιάνει κρουαζιερόπλοιο, το λιμάνι και τα Λιοντάρια γεμίζουν κόσμο.', 'When a cruise ship docks, the port and the Lions fill up with people.'], ['Οι περισσότεροι γυρεύουν Κνωσό και μουσείο, και μετά ένα σουβλάκι.', 'Most of them want Knossos and the museum, and then a souvlaki.']] },
  { id: 'hr-knossos', say: [['Η Κνωσός είναι λίγα χιλιόμετρα νότια. Ο Μινώταυρος, ο λαβύρινθος, όλα εκεί.', 'Knossos is a few kilometres south. The Minotaur, the labyrinth, all of it is there.'], ['Κάθε φορά που περνώ, αναρωτιέμαι πώς έχτισαν τέτοιο πράμα τόσα χρόνια πριν.', 'Every time I pass, I wonder how they built such a thing so many years ago.']] },
  { id: 'hr-raki', say: [['Άλλοι λένε ρακή, άλλοι τσικουδιά. Το ίδιο πράμα είναι, από στέμφυλα.', 'Some say raki, some say tsikoudia. It is the same thing, made from grape pomace.'], ['Ένα ποτηράκι μετά το φαΐ, και όλα φαίνονται καλύτερα.', 'One little glass after the meal, and everything looks better.']] },
  { id: 'hr-diet', say: [['Επαέ το λάδι δεν είναι καρύκευμα, είναι τρόπος ζωής.', 'Here olive oil is not a condiment, it is a way of life.'], ['Χόρτα, όσπρια, ψωμί, τυρί και λίγο κρασί. Αυτή είναι η κρητική διατροφή.', 'Greens, legumes, bread, cheese and a little wine. That is the Cretan diet.']] },
  { id: 'hr-bougatsa', when: 'morning', say: [['Πρωί στο Ηράκλειο σημαίνει μπουγάτσα. Κρέμα ή τυρί;', 'Morning in Heraklion means bougatsa. Cream or cheese?']], ask: [
    [['Κρέμα.', 'Cream.'], [['Κι εγώ κρέμα. Μη το πείτε σε κανέναν.', 'Cream for me too. Do not tell anyone.']], 1],
    [['Τυρί.', 'Cheese.'], [['Με μυζήθρα; Καλή επιλογή.', 'With myzithra? Good choice.']], 1]] },
  { id: 'hr-ofi', say: [['Ο ΟΦΗ είναι η ομάδα της πόλης. Παίζει στο γήπεδο «Γεντί Κουλέ», μέσα στη γειτονιά.', 'OFI is the city’s team. They play at Genti Koule stadium, right in the neighbourhood.'], ['Τις Κυριακές που παίζει, το κέντρο γεμίζει φανέλες. Όποιος δεν είναι ΟΦΗ, δεν ξέρει είντα χάνει.', 'On Sundays when they play, the centre fills with shirts. Anyone who is not OFI does not know what he is missing.']] },
  { id: 'hr-university', say: [['Το Πανεπιστήμιο Κρήτης και το FORTH είναι στις Βούτες, δίπλα στο ΠΑΓΝΗ.', 'The University of Crete and FORTH are at Voutes, next to PAGNI hospital.'], ['Φοιτητές από όλη την Ελλάδα, και πολλοί μένουν επαέ και μετά το πτυχίο.', 'Students from all over Greece, and many stay here even after graduating.']] },
  { id: 'hr-meltemi', say: [['Το καλοκαίρι το μελτέμι φυσάει πολλά δυνατά από βόρεια και η θάλασσα αγριεύει.', 'In summer the meltemi blows very hard from the north and the sea gets rough.'], ['Με νοτιά πάλι φέρνει ζέστη και σκόνη από την Αφρική.', 'With a southerly wind it brings heat and dust from Africa again.']] },
  { id: 'hr-parking', say: [['Μέσα στα τείχη οι δρόμοι είναι στενοί. Ή παρκάρεις όπου βρεις ή τ’ αφήνεις λίγο πιο όξω και περπατάς.', 'Inside the walls the streets are narrow. Either you park wherever you find a spot, or you leave it a bit further outside and walk.'], ['Έτσι κι αλλιώς, στο κέντρο με τα πόδια φτάνεις πιο γλήγορα.', 'In any case, you get around the centre faster on foot.']] },
  { id: 'hr-souvlaki', say: [['Στο Ηράκλειο το σουβλάκι μετά τα μεσάνυχτα είναι άλλο πράμα. Τότε έχει την καλύτερη γεύση.', 'In Heraklion, souvlaki after midnight is another thing altogether. That is when it tastes best.']] },
  { id: 'hr-old-town', say: [['Το κέντρο του Ηρακλείου περπατιέται. Από τα Λιοντάρια ως τις Κούλες κάνεις δέκα λεπτά με τα πόδια.', 'Heraklion’s centre is made for walking. From the Lions to Koules it takes ten minutes on foot.'], ['Όσο για το αυτοκίνητο, καλύτερα να τ’ αφήσετε κάπου όξω από τα τείχη.', 'As for the car, better to leave it somewhere outside the walls.']] },
  { id: 'hr-hospitality', say: [['Ο Κρητικός επαέ θα σου βάλει να φας ακόμα κι αν δεν πεινάς. Μη λες όχι, θα στεναχωρηθεί.', 'A Cretan here will feed you even if you are not hungry. Do not say no, it will upset him.'], ['Και στο τέλος θα σου φέρει και ένα ποτηράκι ρακή.', 'And at the end he will bring you a little glass of raki too.']] },
  // ---- by time and weather
  { id: 'hr-rain', when: 'rain', say: [['Στην Κρήτη τη βροχή την έχουμε ανάγκη. Όταν όμως πέφτει όλη μαζί, θωρείς τους δρόμους να γεμίζουν νερά.', 'In Crete we need the rain. But when it falls all at once, you see the streets fill with water.'], ['Σήμερα δρόμοι με προσοχή και λίγη υπομονή.', 'Today, careful driving and a little patience.']] },
  { id: 'hr-night', when: 'night', say: [['Τέτοια ώρα, εδά, το ενετικό λιμάνι είναι όμορφο. Οι Κούλες φωτισμένες, η θάλασσα ήσυχη.', 'At this hour, now, the Venetian Harbour is beautiful. Koules lit up, the sea calm.']] },
  { id: 'hr-heat', when: (c) => c.hot && c.rain < 0.05, say: [['Κρητικό καλοκαίρι: λιακάδα, αεράκι και ζέστη που σε κάνει να γυρεύεις σκιά.', 'Cretan summer: sunshine, a little breeze and heat that makes you look for shade.'], ['Καλά που έχει δροσιά εδώ μέσα.', 'Good thing it is cool in here.']] },
  // ---- when passing a place everybody knows
  { id: 'hr-n-knossos', near: ['Knossos', 550], say: [['Αυτός είναι ο δρόμος για την Κνωσό. Κάθε τουρίστας θέλει να θωρήσει τον λαβύρινθο του Μινώταυρου.', 'This is the road to Knossos. Every visitor wants to see the Minotaur’s labyrinth.'], ['Οι Μινωίτες είχαν αποχετεύσεις αιώνες πριν από εμάς. Εμείς ακόμα διορθώνουμε τα φρεάτια.', 'The Minoans had drains centuries before us. We are still fixing our manholes.']] },
  { id: 'hr-n-lions', near: ['the Morosini Fountain', 240], say: [['Στα Λιοντάρια δίνει ραντεβού όλη η πόλη. Το σιντριβάνι επαέ είναι από τα χρόνια των Ενετών.', 'The whole city meets at the Lions. The fountain here is from Venetian times.'], ['Άμα δεν βρεις τον άλλο εκεί, φταίει η τύχη.', 'If you cannot find the other person there, blame luck.']] },
  { id: 'hr-n-museum', near: ['the Archaeological Museum', 240], say: [['Στο Αρχαιολογικό Μουσείο φυλάνε τον μινωικό πολιτισμό. Τον Δίσκο της Φαιστού τον θωρείς μέσα.', 'The Archaeological Museum keeps the Minoan civilisation. You can see the Phaistos Disc inside.'], ['Βγαίνεις από εκεί και σε πιάνει δέος, και λίγη τύψη που δεν θυμάσαι ιστορία.', 'You come out in awe, and a little guilty that you do not remember any history.']] },
  { id: 'hr-n-market', near: ['the Central Market', 220], say: [['Η Κεντρική Αγορά είναι στην οδό 1866. Ψάρια, τυριά, μέλι, ρακή, απ’ όλα έχει ο μπαξές.', 'The Central Market is on 1866 Street. Fish, cheese, honey, raki, it has the lot.'], ['Πάρε ένα κομμάτι τυρί και λίγο μέλι, δεν θα το μετανιώσεις.', 'Buy a piece of cheese and a little honey, you will not regret it.']] },
  { id: 'hr-n-walls', near: ['the Venetian Walls', 300], say: [['Τα Ενετικά Τείχη ζώνουν όλη την παλιά πόλη. Τα έχτισαν οι Ενετοί και στέκουν ακόμα.', 'The Venetian Walls ring the whole old town. The Venetians built them and they still stand.'], ['Το βράδυ τα θωρείς φωτισμένα και γίνονται το πιο ωραίο σημείο για βόλτα.', 'In the evening you see them lit up and they become the nicest place for a walk.']] },
  { id: 'hr-n-loggia', near: ['the Venetian Loggia', 180], say: [['Η Λότζια είναι από τα πιο όμορφα ενετικά κτίρια της πόλης. Στα χρόνια των Ενετών ήταν το αρχονταρίκι τους.', 'The Loggia is one of the most beautiful Venetian buildings in the city. In Venetian times it was their meeting hall.'], ['Σήμερα τη θωρείς περνώντας για την αγορά.', 'Today you see it as you walk through to the market.']] },
  { id: 'hr-n-harbour', near: ['the Venetian Harbour', 200], say: [['Το ενετικό λιμάνι είναι η καρδιά της πόλης. Τα βράδια το θωρείς γεμάτο τραπέζια και φώτα.', 'The Venetian Harbour is the heart of the city. In the evenings you see it full of tables and lights.'], ['Στην είσοδο δεσπόζουν οι Κούλες, και δίπλα είναι τα Ενετικά Νεώρια.', 'At the entrance stands Koules Fortress, and next to it are the Venetian Shipyards.']] },
  { id: 'hr-n-koules', near: ['Koules Fortress', 200], say: [['Οι Κούλες φυλάνε το λιμάνι από τα χρόνια των Ενετών. Τις θωρείς από όλη την πόλη.', 'Koules has guarded the harbour since Venetian times. You can see it from all over the city.'], ['Το βράδυ, με τα φώτα, είναι η πιο ωραία φωτογραφία της πόλης.', 'At night, lit up, it is the best photograph in the city.']] },
  { id: 'hr-n-minas', near: ['Agios Minas Cathedral', 200], say: [['Ο Άγιος Μηνάς είναι ο πολιούχος του Ηρακλείου. Η μεγάλη εκκλησία δεσπόζει στο κέντρο, τη θωρείς από παντού.', 'Agios Minas is the patron saint of Heraklion. The great cathedral stands over the centre, you can see it from everywhere.'], ['Στις 11 Νοεμβρίου γιορτάζει όλη η πόλη.', 'On 11 November the whole city celebrates.']] },
  { id: 'hr-n-eleftherias', near: ['Eleftherias Square', 200], say: [['Η Πλατεία Ελευθερίας είναι το πέρασμα από το λιμάνι στην πόλη.', 'Eleftherias Square is the gateway from the port into the city.'], ['Επαέ βγαίνει ο κόσμος για καφέ και βόλτα, ειδικά τα βράδια.', 'This is where people come for coffee and a walk, especially in the evening.']] },
  { id: 'hr-n-neoria', near: ['the Venetian Shipyards', 220], say: [['Τα Ενετικά Νεώρια ήταν τα καρνάγια της πόλης στα χρόνια των Ενετών. Επαέ επισκεύαζαν τα καράβια τους.', 'The Venetian Shipyards were the city’s boatyards in Venetian times. Here they repaired their ships.'], ['Στέκουν ακόμα δίπλα στο νερό, και θυμίζουν άλλες εποχές.', 'They still stand by the water, recalling other times.']] },
  { id: 'hr-n-kazantzakis', near: ['the grave of Nikos Kazantzakis', 260], say: [['Ο Νίκος Καζαντζάκης είναι θαμμένος επαέ πάνω στα τείχη, στον Μαρτινέγκο.', 'Nikos Kazantzakis is buried here on the walls, at Martinengo.'], ['Στην πλάκα γράφει: «Δεν ελπίζω τίποτα, δεν φοβούμαι τίποτα, είμαι λεύτερος».', 'On the stone it says: “I hope for nothing, I fear nothing, I am free.”']] },
  // ---- more of the city and its words
  { id: 'hr-village', say: [['Πολλοί από εμάς έχουμε χωριό. Τα καλοκαίρια γυρνάμε στους παππούδες και στις γιαγιάδες.', 'Many of us have a village. In summer we go back to the grandparents.'], ['Στο χωριό θα σου πούνε «εδά έρχομαι» και θα περιμένεις μισή ώρα.', 'In the village they will tell you “I am coming now” and you will wait half an hour.']] },
  { id: 'hr-cretan-words', say: [['Εδώ λέμε «όπα» όταν μας ξαφνιάζει κάτι, και «εντάξει» όταν συμφωνούμε. Είναι κρητικά και δεν τα αλλάζουμε.', 'Here we say “opa” when something surprises us, and “endaxi” when we agree. They are Cretan and we do not change them.'], ['Όταν σε ρωτάνε πώς σε λένε, λες «με λένε…». Όταν σε βιάζουν, λες «όπα, με λες…».', 'When somebody asks your name, you say “me lene…” — they call me. When they hurry you, you say “opa, me les…” — you tell me.']] },
  { id: 'hr-n-titos', near: ['Agios Titos church', 220], say: [['Ο Άγιος Τίτος είναι ο πολιούχος της Κρήτης. Η εκκλησία είναι επαέ στην οδό 25ης Αυγούστου, και μέσα φυλάγεται η τιμία κεφαλή του.', 'Agios Titos is the patron saint of Crete. The church is here on 25is Avgoustou street, and his relic is kept inside.'], ['Η πόλη τον γιορτάζει κάθε χρόνο, και η εκκλησία γεμίζει κόσμο.', 'The city celebrates him every year, and the church fills with people.']] },
  { id: 'hr-n-bembo', near: ['the Bembo Fountain', 180], say: [['Η Κρήνη Μπέμπο είναι η παλιότερη βρύση της πόλης. Τη θωρείς ακόμα στην πλατεία. Την έφτιαξε ο Ενετός διοικητής Μπέμπο τον 16ο αιώνα.', 'The Bembo Fountain is the oldest fountain in the city. You can still see it in the square. The Venetian governor Bembo built it in the 16th century.'], ['Στη μέση έχει ένα άγαλμα χωρίς κεφάλι. Κανείς δεν θυμάται ποιανού ήταν.', 'In the middle there is a headless statue. Nobody remembers whose it was.']] },
];
const tourist = [
  { id: 'hr-t1', say: [['Πάμε αύριο στην Κνωσό. Εκεί ήταν στ’ αλήθεια ο Μινώταυρος; Όλοι εδά λένε «όπα», ακόμα κι ο ταξιτζής.', 'We are going to Knossos tomorrow. Was the Minotaur really there? Everyone here says “opa”, even the taxi driver.']], ask: [
    [['Λένε πως ναι. Στον λαβύρινθο.', 'They say so. In the labyrinth.'], [['Ελπίζω να βρούμε την έξοδο.', 'I hope we find the way out.']], 1],
    [['Όχι, εκεί ήταν το γραφείο του.', 'No, that was his office.'], [['Χα! Τότε μάλλον τον ξέρετε.', 'Ha! Then you must have known him.']], 1]] },
  { id: 'hr-t2', say: [['Είδα τον Δίσκο της Φαιστού στο μουσείο. Κανείς δεν τον έχει διαβάσει ακόμα; Ένας κύριος εκεί είπε «όπα» όταν ακούμπησα το τζάμι.', 'I saw the Phaistos Disc in the museum. Nobody has read it yet? A man there said “opa” when I touched the glass.']], ask: [
    [['Όχι ακόμα. Είναι ακόμα μυστήριο.', 'Not yet. It is still a mystery.'], [['Κι όμως, είναι τόσο διάσημος.', 'And yet it is so famous.']], 1],
    [['Εγώ τον διαβάζω κάθε βράδυ.', 'I read it every night.'], [['Χα! Να σας φέρω κι άλλους να μεταφράσετε.', 'Ha! I will bring you more to translate.']], 1]] },
  { id: 'hr-t3', say: [['Χθες το βράδυ φάγαμε στο ενετικό λιμάνι. Όλα ήταν υπέροχα. Ο σερβιτόρος έλεγε «όπα» κάθε φορά που έφερνε πιάτο.', 'Last night we ate at the Venetian Harbour. Everything was wonderful. The waiter kept saying “opa” every time he brought a plate.'], ['Και στο τέλος μας κέρασαν ένα ποτηράκι τσικουδιά.', 'And at the end they treated us to a little glass of tsikoudia.']] },
  { id: 'hr-t4', say: [['Αύριο λέμε για παραλία. Αμμουδάρα ή Καρτερός; Θέλουμε να πάμε γλήγορα!', 'Tomorrow we are thinking of the beach. Ammoudara or Karteros? We want to go quickly — “gligora”!']], ask: [
    [['Αμμουδάρα. Μεγάλη αμμουδιά, και δίπλα στην πόλη.', 'Ammoudara. Long sandy beach, and close to the city.'], [['Τέλεια. Και μετά πάμε για ψάρι;', 'Perfect. And afterwards we go for fish?']], 1],
    [['Καρτερός. Και μετά μπορείτε να συνεχίσετε προς Μάλια.', 'Karteros. And afterwards you can go on towards Malia.'], [['Ωραία. Φαίνεται να ξέρετε τα κατατόπια.', 'Nice. You seem to know the place.']], 0]] },
  { id: 'hr-t5', say: [['Φτάσαμε με το κρουαζιερόπλοιο και έχουμε λίγες ώρες. Τι προλαβαίνουμε; Και γιατί όλοι λένε «εδά»;', 'We arrived on a cruise ship and only have a few hours. What can we fit in? And why does everyone say “edha”?']], ask: [
    [['Μουσείο και βόλτα στο ενετικό λιμάνι. Προλαβαίνετε άνετα.', 'The museum and a walk around the Venetian Harbour. You can easily fit those in.'], [['Τέλεια, ξεκινάμε από το μουσείο.', 'Great, we start with the museum.']], 1],
    [['Κνωσό και μετά σουβλάκι. Τα υπόλοιπα στην επόμενη επίσκεψη.', 'Knossos and then a souvlaki. The rest on your next visit.'], [['Χαχα, καλή ιδέα. Πάμε Κνωσό.', 'Haha, good idea. Let us go to Knossos.']], 1]] },
];
/** The same lines when a woman says them. */
const hers = {};

/** On the receipt, instead of the shared ones of the same kind. */
const remarks = {
  tour: ['Θώρησα όλο το Ηράκλειο. Δεν το είχα ζητήσει.', 'Στην Κνωσό δεν πήγαμε. Παντού αλλού, ναι.'],
  bump: ['Μικροζημιές, όπα. Για την Καλοκαιρινού το λες και προσοχή.', 'Κάτι χτυπήσαμε. Δεν κατεβήκαμε να θωρήσουμε.'],
};

/** What the last rank knows. */
const ranks = { any: 'Όποια διεύθυνση θέλετε στο Ηράκλειο' };
/** What passengers say to the smell of a souvlaki, as REMARKS in src/game/souvlaki.js (merged with the shared ones by id), and what the one at the grill says of his own. */
const snack = {
  say: {
    souvlaki_sold: ['Ρίγανη και λεμόνι. Καλή όρεξη.'],
  },
  remarks: [
    { id: 'pine', if: (is) => is.tree, mood: 1, say: ['Πεύκο και σουβλάκι. Σαν εκδρομή στον Καρτερό.', 'Pine and souvlaki. Like an outing to Karteros.'] },
    { id: 'kritiko', say: ['Μυρίζει σουβλάκι. Κρητικό, με ρίγανη πάνω.', 'It smells of souvlaki. Cretan, with oregano on top.'] },
    { id: 'raki', say: ['Σουβλάκι και μετά ένα ποτηράκι τσικουδιά. Έτσι κλείνει η βραδιά.', 'Souvlaki and then a little glass of tsikoudia. That is how the evening ends.'] },
  ],
};

/** The car's radio: stations of Heraklion, with their FM frequency and an HTTPS MP3 stream (all checked live on 26 Dec 2026: HTTP 200, audio/mpeg, plain HTMLAudioElement with no CORS need). ΚΑΣΕΤΑ is the cassette every city has (STATE in src/game/audio.js). */
const radio = [
  { name: 'FLASH ΚΡΗΤΗΣ', fm: '95.8', url: 'https://play.streams.gr/ic/flashkritis/stream' }, // flash958.gr
  { name: 'DERTI', fm: '107.7', url: 'https://i5.streams.ovh:2200/sc/web101/stream' }, // derti1077.gr
  { name: 'SFERA', fm: '98.7', url: 'https://i5.streams.ovh:2200/ssl/web100?mp=/stream' },
  { name: 'ΚΡΗΤΗ FM', fm: '101', url: 'https://i9.streams.ovh:2200/sc/kritifm1003/stream' }, // kritifm.gr, «ΚΡΗΤΗ FM 101 & 98,9»
  { name: 'ΜΟΥΣΙΚΟ ΚΑΝΑΛΙ', fm: '105.1', url: 'https://stream1.mousikokanali.gr/mc' }, // mousikokanali.gr
  { name: 'LOVE RADIO', fm: '102.8', url: 'https://netradio.live24.gr/loveradio-her2' }, // love1028.gr
  { name: 'ΡΑΔΙΟ ΑΝΑΜΝΗΣΗ', fm: '91', url: 'https://netradio.live24.gr/radioanamnisi910' }, // radioanamnisi.com
  { name: 'ATHLETIC RADIO', fm: '104.2', url: 'https://i5.streams.ovh:2200/ssl/web300?mp=/stream' }, // ΣΠΟΡ FM Ηρακλείου
  { name: 'KISS FM ΚΡΗΤΗΣ', fm: '96.1', url: 'https://antares.dribbcast.com/proxy/kiss961?mp=/stream' },
  { name: 'CRETAONE', fm: '102.3', url: 'https://netradio.live24.gr/radio1023crete?1600.mp3' }, // cretaone.gr
  { name: 'ALPHA NEWS', fm: '106.2', url: 'https://antares.dribbcast.com/proxy/alpha1062?mp=/stream' }, // alpha1062.gr
  { name: 'ΕΡΤ ΗΡΑΚΛΕΙΟ', fm: '97.5', url: 'https://radiostreaming.ert.gr/ert-heraklio' }, // official ERT stream, also 105.6
  'ΚΑΣΕΤΑ',
];

/** For those who write what passengers say while they talk (lib/talk/ask.ts). */
const prompt = {
  name: 'Heraklion', a: 'a Heraklion',
  speech: `You are from Heraklion, and your Greek is the Greek of Crete. You say «είντα» for «τι», «θωρώ» for «βλέπω», «εδά» for «τώρα», «επαέ» for «εδώ», «όξω» for «έξω», «μανά» for «μαμά», «γροικώ» for «ακούω», «πολλά» for «πολύ», «γλήγορα» for «γρήγορα», «κουζουλός» for «τρελός» and «παράδες» for «λεφτά». You say «με λένε» for your name and «με λες» where Athens says «μου λες», never the genitive with a verb. «Όπα» is what you say when something surprises you, and «εντάξει» when you agree. A weak pronoun may follow the verb: «λέει μου», «λες μου». Do not write an accent of your own, do not remark on how anybody speaks, and do not play the local character: it is just how you talk.`,
  away: 'You are not from here, and speak Greek as in Athens: «μου είπε», «μου λες», «τι κάνεις».',
  known: `The sea is to the north, at the bottom of the old town, and Knossos is a few kilometres south. The Venetian walls ring the centre; Koules guards the Venetian harbour and the Lions are where everybody meets. The airport is almost inside the city, the VOAK ring road jams in summer, and the port has ferries to Piraeus and the Cyclades. Heraklion has no metro and no tram; the city buses are «τα αστικά». Psiloritis is the mountain to the south and is only seen clearly on some days; the meltemi blows from the north in summer. A Cretan will always offer you food and raki, and «τσικουδιά» is the same drink as «ρακή».`,
  beliefs: `What a cabbie here holds: everything worth knowing was invented in Knossos and the Minoans had drains before anyone else. The good olive oil comes from a village, the best raki is homemade, and the Cretans keep their own ways. Whoever says otherwise has probably never been to the island. The food is a matter of pride and the hospitality is not to be refused.`,
  grief: 'The dead of the Battle of Crete and the villages razed under occupation',
};

/** Where passengers want to go, as in ../thessaloniki/talk.js: the map's famous places (without the two that doors.js replaces) and the PLACES of doors.js, with the street where a cab stops. EXTRA is roads.extra, which prompts adds on its own. */
const places = [
  ["στα Λιοντάρια", "the Morosini Fountain", "Ψαρομηλίγκων"],
  ["στο Αρχαιολογικό Μουσείο", "the Archaeological Museum", "Χατζιδάκη"],
  ["στην Πλατεία Ελευθερίου Βενιζέλου", "Eleftheriou Venizelou Square", "Ψαρομηλίγκων"],
  ["στο Στάδιο Ελευθερίας", "Eleftherias Stadium", "Πυράνθου"],
  ["στην Κνωσό", "Knossos", "Κνωσσού - Πεζών"],
  ["στο Δημαρχείο", "the City Hall", "Παπαγιαμαλή"],
  ["στην Κεντρική Αγορά", "the Central Market", "Σμύρνης"],
  ["στα ΚΤΕΛ", "the KTEL bus station", "Μάχης Κρήτης"],
  ["στην Πλατεία Κορνάρου", "Kornarou Square", "Πλατεία Κορνάρου"],
  ["στην Πλατεία Καλλεργών", "Kallergon Square", "Παπαγιαμαλή"],
  ["στην Πλατεία Αγίου Δημητρίου", "Agios Dimitrios Square", "Μονής Αγκαράθου"],
  ["στην Πλατεία Δασκαλογιάννη", "Daskalogianni Square", "Ζωγράφου"],
  ["στην Πλατεία Κύπρου", "Cyprus Square", "Πλατεία Κύπρου"],
  ["στην Πλατεία Σινάνη", "Sinan Square", "Ιερολοχιτών"],
  ["στην Πλατεία Ρήγα Φεραίου", "Riga Feraiou Square", "Θεσσαλονίκης"],
  ["στην Πλατεία Κουντουριώτη", "Kountourioti Square", "Νεάρχου"],
  ["στην Πλατεία Αναλήψεως", "Analipseos Square", "Ουράνη Κ."],
  ["στον Άγιο Τίτο", "Agios Titos church", "Παπαγιαμαλή"],
  ["στα Ενετικά Τείχη", "the Venetian Walls", "Εφόδου"],
  ["στα Ενετικά Νεώρια", "the Venetian Shipyards", "Νεάρχου"],
  ["στον Επιβατικό Σταθμό", "the port passenger terminal", "Νεάρχου"],
  ["στη Λότζια", "the Venetian Loggia", "Παπαγιαμαλή"],
  ["στην Κρήνη Μπέμπο", "the Bembo Fountain", "Πλατεία Κορνάρου"],
  ["στον Τάφο του Καζαντζάκη", "the grave of Nikos Kazantzakis", "Χρυσούλας Τζομπανάκη"],
  ["στη Βασιλική του Αγίου Μάρκου", "the Basilica of Saint Mark", "Σμύρνης"],
  ["στο Κηποθέατρο Νίκου Καζαντζάκη", "the Nikos Kazantzakis open-air theatre", "Γεωργιάδου Γεωρ."],
  ["στην Πλατεία Ελευθερίας", "Eleftherias Square", "Αβέρωφ"],
  ["στην Πλατεία Καλοκαιρινού", "Kalokairinou Square", "Πλατεία Ανδρέα Καλοκαιρινού"],
  ["στην Πλατεία Αγίου Νικολάου, στη Νέα Αλικαρνασσό", "Agios Nikolaos Square, Nea Alikarnassos", "Ζεφυρίας"],
  ["στον Άγιο Πέτρο", "Agios Petros church (Dominican monastery)", "Ιωάννη Μητσοτάκη"],
  ["στην Αγία Σοφία", "Agia Sofia church", "Σμπώκου Βασ."],
  ["στην Παναγίτσα", "Panagitsa church", "Ραυτοπούλου Αλεξ."],
  ["στον Άγιο Ματθαίο", "Agios Matthaios church", "Ταξίαρχου Μαρκόπουλου"],
  ["στον Άγιο Ελευθέριο", "Agios Eleftherios church", "Φιλιππουπόλεως"],
  ["στην Αγία Βαρβάρα", "Agia Varvara church", "Γορτύνης"],
  ["στον Άγιο Παντελεήμονα", "Agios Panteleimonas church", "Κουρμούληδων"],
  ["στον Άγιο Δημήτριο", "Agios Dimitrios church", "Μονής Αγκαράθου"],
  ["στην Αρμένικη Εκκλησία", "the Armenian church", "Μαυρογένους"],
  ["στην Καθολική Εκκλησία", "the Catholic church", "Πατρός Αντ."],
  ["στον Άγιο Ιωάννη Χωστό", "Agios Ioannis Chostos church", "Αγίου Ιωάννη Χωστού"],
  ["στον Άγιο Στυλιανό", "Agios Stylianos church", "Μελά Παύλου"],
  ["στον Άγιο Νικόλαο, στη Νέα Αλικαρνασσό", "Agios Nikolaos church, Nea Alikarnassos", "Δημοκρατίας"],
  ["στον Άγιο Γιάννη, στον Καρτερό", "Agios Ioannis Karteros church", "Νέας Αλικαρνασσού - Χερσονήσου"],
  ["στο Κέντρο Υγείας", "the Heraklion Health Centre", "Παρασύρη Φ. Πετρ."],
  ["στο FORTH", "FORTH", "Πλαστήρα Νικ."],
  ["στο Επιστημονικό και Τεχνολογικό Πάρκο", "the Science and Technology Park of Crete", "Πλαστήρα Νικ."],
  ["στο Λιμεναρχείο", "the Port Authority", "Νεάρχου"],
  ["στο Δημαρχείο της Νέας Αλικαρνασσού", "Nea Alikarnassos Town Hall", "Διονυσίου"],
  ["στα Δικαστήρια", "the Courthouse", "Χατζημιχάλη Γιάνναρη"],
  ["στην Περιφέρεια Κρήτης", "the Region of Crete", "Ιδομενέως"],
  ["στη ΔΟΥ Ηρακλείου", "the Heraklion tax office", "Νάθενα Ανδρ."],
  ["στο ΚΕΠ, στην Ανδρογέω", "the KEP Citizen Service Centre on Androgeo Street", "Παπαγιαμαλή"],
  ["στην Αστυνομική Διεύθυνση", "the Heraklion Police Headquarters", "Καρτερού"],
  ["στην Πυροσβεστική", "the Fire Service", "Πλατεία Κύπρου"],
  ["στη Βικελαία Βιβλιοθήκη", "the Vikelaia Municipal Library", "Ψαρομηλίγκων"],
  ["στο Παγκρήτιο Στάδιο", "Pankritio Stadium", "Μητσοτάκη Κωνσταντίνου"],
  ["στο Γήπεδο Ηροδότου", "Irodotou Stadium", "Πυθέως"],
  ["στο Κλειστό του Λίντο", "the Lido Indoor Hall", "Μητσοτάκη Κωνσταντίνου"],
  ["στο Μεγάλο Κλειστό", "the Heraklion Indoor Sports Arena", "Ερμή"],
  ["στο Δημοτικό Κολυμβητήριο", "the municipal swimming pool", "Μητσοτάκη Κωνσταντίνου"],
  ["στο Πάρκο Μάνου Χατζηδάκι", "Manos Hatzidakis Park", "Νικολάου Πλαστήρα"],
  ["στο Πάρκο του Κατσαμπά", "Katsampas Park", "Στέλιου Καζαντζίδη"],
  ["στο Talos Plaza", "Talos Plaza", "Σοφοκλή Βενιζέλου"],
  ["στο Bravo Water Park", "Bravo Water Park", "Ελ Γκρέκο"],
  ["στα ΚΤΕΛ, στον Σταθμό Λιμένος", "the KTEL port bus station", "Ικάρου"],
  ["στη Δαιδάλου", "Daidalou street", "Χατζημιχάλη Γιάνναρη"],
  ["στη Χάνδακα", "Chandakos street", "Καλημεράκη"],
  ["στην Έβανς", "Evans street", "Σμύρνης"],
  ["στην 25ης Αυγούστου", "25is Avgoustou street", "Παπαγιαμαλή"],
  ["στον Κατσαμπά", "Katsampas", "Στροβιλαίας Μονής"],
  ["στο Ατσαλένιο", "Atsalenio", "Γεωργιάδου Μηνά"],
  ["στα Δειλινά", "Deilina", "62 Μαρτύρων"],
  ["στο Γιόφυρο", "Giofyros", "Παναγιωτάκη"],
  ["στην Ανάληψη", "Analipsi", "Δημοκρατίας"],
  ["στα Τρία Πεύκα", "Tria Pefka", "Κνωσσού Λ."],
  ["στον Εσταυρωμένο", "Estavromenos", "Κορνάρου Γιάννη"],
  ["στο Λίντο", "Lido", "Μητσοτάκη Κωνσταντίνου"],
  ["στην Καλλιθέα", "Kallithea", "Ακάλης"],
  ["στο Πανεπιστήμιο Κρήτης", "the University of Crete", "Καλοκαιρινού Ανδρ."],
  ["στο Ελληνικό Μεσογειακό Πανεπιστήμιο", "the Hellenic Mediterranean University", "Κορνάρου Γιάννη"],
  ["στο ΠΑΓΝΗ", "the University Hospital of Heraklion", "Βουτών"],
  ["στο Βενιζέλειο Νοσοκομείο", "Venizeleio Hospital", "Φοινίκων"],
  ["στην Κλινική Creta InterClinic", "Creta InterClinic", "Μίνωος"],
  ["στο Μουσείο Φυσικής Ιστορίας", "the Natural History Museum of Crete", "Σοφοκλή Βενιζέλου"],
  ["στο Ιστορικό Μουσείο Κρήτης", "the Historical Museum of Crete", "Σοφοκλή Βενιζέλου"],
  ["στην Αγία Αικατερίνη", "Agia Aikaterini church", "Μονής Οδηγήτριας"],
  ["στο Πολιτιστικό Κέντρο", "the Cultural Centre of Heraklion", "Ρωμανού Γεωρ."],
  ["στο Γήπεδο Βαρδινογιάννη", "Theodoros Vardinogiannis Stadium", "Παρνασσού"],
  ["στο Μουσείο Αρχαίας Ελληνικής Τεχνολογίας", "the Museum of Ancient Greek Technology", "Επιμενίδου"],
  ["στο Κηποθέατρο Μάνου Χατζηδάκι", "the Manos Hadjidakis Garden Theatre", "Νικολάου Πλαστήρα"],
  ["στο Θεατρικό Σταθμό", "the Theatre Station", "Νεάρχου"],
  ["στον Άγιο Μηνά", "Agios Minas Cathedral", "Αγίου Μηνά"],
  ["στις Κούλες", "Koules Fortress", "Νεάρχου"],
  ["στο Ενετικό Λιμάνι", "the Venetian Harbour", "Νεάρχου"],
  ["στο Λιμάνι", "the port of Heraklion", "Νεάρχου"],
  ["στο Αεροδρόμιο", "Heraklion Airport", "Ικάρου"],
  ["στη Χανιόπορτα", "Chanioporta", "Αρχιεπισκόπου Μακαρίου"],
  ["στο Κομμένο Μπεντένι", "Kommeno Benteni", "Νικολάου Πλαστήρα"],
  ["στην Πύλη του Ιησού", "the Gate of Jesus", "Πύλης Ιησού"],
  ["στην Πύλη Δερματά", "Porta Dermatas", "Αρχιεπισκόπου Μακαρίου"],
  ["στην Πλατεία Ρωμάνου", "Romanos Square", "Βιάννου"],
  ["στην Πλατεία Ατσαλένιου", "Atsalenio Square", "Αναξαγόρα"],
  ["στην Πλατεία Παναγούλη", "Panagouli Square", "Ανακρέοντος"],
  ["στην Πλατεία Νικαίας", "Nikaia Square", "Παπανδρέου Ανδρ."],
  ["στην Πλατεία Αϊβαλιώτη", "Aivalioti Square", "Σακουλιέρηδων"],
  ["στο Πάρκο Γεωργιάδη", "Georgiadis Park", "Δημοκρατίας"],
  ["στο Πάρκο Θεοτοκόπουλου", "El Greco Park", "Κορωναίου"],
  ["στο Πάρκο Ξενία", "Xenia Park", "Σοφοκλή Βενιζέλου"],
  ["στο Πάρκο Μπαντουβά", "Mantouva Park", "Πυράνθου"],
  ["στο Πάρκο Ικάρου", "Ikaros Park", "Ικάρου"],
  ["στο Πάρκο Εθνικής Αντιστάσεως", "Ethnikis Antistaseos Park", "Εθνικής Αντιστάσεως"],
  ["στο Πάρκο Κεράμου", "Keramos Park", "Κεράμου"],
  ["στο Πάρκο Κυκλοφοριακής Αγωγής", "the Traffic Education Park", "Μικράς Ασίας"],
  ["στην Αγία Μαρίνα", "Agia Marina", "Γεννηματά Γεωργ."],
  ["στο Γάζι", "Gazi", "Ελευθερίου Βενιζέλου"],
  ["στην Αμμουδάρα", "Ammoudara", "Ανδρέα Παπανδρέου"],
  ["στην παραλία Αμμουδάρας", "Ammoudara beach", "Ανδρέα Παπανδρέου"],
  ["στο Τεχνόπολις", "Technopolis", "Πάρου"],
  ["στα Καμίνια", "Kaminia", "Εφόδου"],
  ["στους Πατέλες", "Pateles", "Γερονυμάκη"],
  ["στον Πόρο", "Poros", "Ικάρου"],
  ["στον Μασταμπά", "Mastabas", "Ιερολοχιτών"],
  ["στη Θέρισσο", "Therissos", "Στρυμώνος"],
  ["στη Νέα Αλικαρνασσό", "Nea Alikarnassos", "Ικάρου"],
  ["στον Καρτερό", "Karteros", "Καρτερού"],
  ["στη Φιλοθέη", "Filothei", "Τεμπονέρα Νικ."],
  ["στον Άγιο Ιωάννη", "Agios Ioannis", "Ερμή"],
  ["στις Μεσαμπελιές", "Mesampelia", "Αλεξάνδρου Παπαναστασίου"],
  ["στα Νέα Αλάτσατα", "Nea Alatsata", "Κνωσσού"],
  ["στη Νέα Φορτέτσα", "Nea Fortetsa", "Σόλωνος"],
  ["στη Φορτέτσα", "Fortetsa", "Σόλωνος"],
  ["στην Παλαιά Φορτέτσα", "Palea Fortetsa", "Ναυαρίνου"],
  ["στον Άγιο Σύλλα", "Agios Syllas", "Ηράκλειο - Άγιος Σύλλας"],
];

export default { draft: true, swap, dialect, prompt, people, dealers, openers, openersEn, talks, tourist, hers, remarks, ranks, snack, radio, places };
