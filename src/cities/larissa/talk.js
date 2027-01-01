// What people say in Larissa, and where they want to go. Words only, no code: page, city server and web all read it. A line is [Greek, English], as in src/game/tales.js.
//
// People here talk as they do in Athens, and nobody is made fun of for an accent: `dialect` stays empty.
//
// Not to be joked about, whoever adds to this: Τέμπη, and with it the railway station, its people and the trains; the floods of 2023 and 2026 and those who lost somebody or something in them; the earthquake of 1941; people killed over football;
// the Jews of the city. The river may be joked about when it lies in its bed, but nobody wishes for water or a sea on the plain, not even for fun. No politicians. The rivalry with Βόλος and Τρίκαλα is about coffee, bicycles and the sea, and never about anything worse.

/** Lines that all cities share, as everybody says them here (src/game/local.js): there is no metro, no trolleybus and no ship. */
const swap = {
  'Εδώ, στην Αθήνα;': 'Εδώ, στη Λάρισα;',
  'Here, in Athens?': 'Here, in Larissa?',
  'Όλοι έτσι λένε, μέχρι να πάνε στο Περιστέρι.': 'Όλοι έτσι λένε, μέχρι να πάνε στη Γιάννουλη.',
  'They all say so, until they go to Peristeri.': 'They all say so, until they go to Giannouli.',
  'Μάλιστα. Θα πάρω το μετρό.': 'Μάλιστα. Θα πάω με το ποδήλατο.',
  "Right. I'll take the metro.": "Right. I'll go by bicycle.",
  'Κι έλεγα να πάρω το μετρό...': 'Κι έλεγα να πάρω το ποδήλατο...',
  'And I nearly took the metro...': 'And I nearly took the bicycle...',
  'Κοιτάξτε φως! Γι’ αυτό το φως ερχόταν ο κόσμος με τα πλοία.': 'Κοιτάξτε φως! Με τέτοιο φως φαίνεται ως και ο Όλυμπος.',
  'Look at that light! People used to come by ship for this light.': 'Look at that light! In a light like this you can even see Olympus.',
  'Βλέπετε τις νεραντζιές; Μην τα φάτε τα νεράντζια, είναι πικρά.': 'Έχω κυδώνια στην τσάντα. Μην τα φάτε ωμά, στύφουν.',
  "See the bitter orange trees? Don't eat the fruit, it's bitter.": "I have quinces in my bag. Don't eat them raw, they pucker your mouth.",
};
const dialect = {};

/** For those who write what passengers say while they talk (lib/talk). */
const prompt = {
  name: 'Larissa', a: 'a Larissa',
  speech: `You are from Larissa, and speak ordinary Greek. Do not write an accent, do not drop vowels, do not remark on how anybody speaks, and do not play the villager: this is a city of a hundred and fifty thousand with a university, two big hospitals and very many cafés. The plain around it is «ο κάμπος», the city bus is «το αστικό», and Κεντρική Πλατεία is «η πλατεία».`,
  away: 'You are not from here, and know only the big square and the way to where you are going.',
  known: `The city is flat, so people cycle. The only hill is the Φρούριο, with the ancient theatre at its foot, among the blocks of flats. The river Pineios runs past the old town, with the Alkazar park beside it. Summers are very hot: 45 degrees were measured in 2017. The sea is an hour's drive away, at Agiokampos. Mount Olympus and Kissavos can be seen on clear days. The cafés round Tachydromeiou Square are full at any hour. Hippocrates died here, they say, and has a monument. The football club, AEL, plays in crimson and in 1988 was champion of Greece, the only club from outside Athens, Piraeus and Thessaloniki that ever was. A study for a tram was made, and there is no tram.`,
  beliefs: `What a cabbie here holds: that Volos has the sea and Larissa has the parking problem, and somebody arranged it so. Somebody knows what else lies under the ancient theatre, who carried the only hill here, and where the tram goes at night. The rivalry with Volos and Trikala is fond, and about coffee, tsipouro and bicycles.`,
  grief: 'The railway accident at Tempi and everything about the railway, the floods of September 2023 and those of 2026, people killed over football, and what was done to the Jews of the city',
};

/** Who gets in, as PEOPLE in src/game/tales.js. away: not from here. */
const people = [
  { is: 'anna', name: 'Βάσια', about: 'an agronomist who drives from field to field, practical, always a little dusty',
    facts: ['has three pairs of boots in her car and one pair of heels, for emergencies', 'an old farmer phones her every morning to tell her what the weather is, though she has an app', 'can tell a good year from the sound of the leaves', 'her own balcony has one basil, and it is dying', 'is asked about tomatoes at every wedding', 'has a soil sample in her handbag, labelled, in a jam jar'] },
  { is: 'anna', name: 'Ιωάννα', about: 'a nurse at the university hospital on her day off, calm, hard to shock',
    facts: ['falls asleep in every film after eleven minutes', 'her neighbours show her their moles in the lift', 'drinks her coffee cold, because she has never had time to drink one hot', 'has a drawer full of pens that belong to doctors', 'once took the pulse of a man who was only bored', 'cycles to work and is overtaken by the ambulance she is about to unload'] },
  { is: 'anna', name: 'Μαριάννα', about: 'makes puppets and plays them for children, quick, cheerful, does voices when she forgets herself',
    facts: ['has a wolf in her suitcase and apologises for it', 'the king lost his head on Sunday, in the middle of the second act', 'children tell her secrets, but only when she holds the fox', 'repairs costumes with dental floss', 'was once applauded for sneezing', 'her landlord thinks that she has eleven lodgers'] },
  { is: 'anna', name: 'Στέλλα', away: true, about: 'a medical student from Ioannina in her fourth year, tired, funny about it, came for six years and has begun to like it',
    facts: ['knows every bone and cannot find her keys', 'expected a village and found four hundred cafés', 'shares a flat with a skeleton called Aristeidis', 'her mother asks her on the phone about her own knee', 'bought a bicycle in her first week and has had it stolen and given back', 'has an exam on Friday, on the liver, and has been eating accordingly'] },
  { is: 'chrysa', name: 'κυρία Ευανθία', about: 'worked in a cotton gin when she was young, warm, says what she thinks',
    facts: ['still finds cotton in the pockets of a coat from 1974', 'makes pies for ten, and lives alone', 'has not sat on a bench in the shade since somebody took hers', 'closes the shutters at ten in the morning from May to September, and knows who does not', 'has a nephew in Volos and prays for him', 'reads the death notices first, then the weather'] },
  { is: 'chrysa', name: 'κυρία Αγλαΐα', about: 'a retired teacher of ancient Greek, precise, amused, a little strict',
    facts: ['sat in the ancient theatre when it was opened again and corrected the leaflet', 'has taught two judges and says which one did his homework only when asked', 'has a ruler in her handbag', 'cycles, at seventy-six, and rings her bell at grammar mistakes', 'one of her pupils is now her heart doctor and still gets the accents wrong', 'takes her coffee without sugar and without conversation'] },
  { is: 'chrysa', name: 'κυρία Τούλα', about: 'had a stall at the open markets for forty years, loud, generous, knows the price of everything',
    facts: ['has shouted «κοπέλα μου» at women of ninety', 'can tell a melon by knocking, and has tried it on people', 'has got up at four all her life, and does not know what to do there now', 'the market on Wednesdays is her holiday, and she goes with a list', 'gives a lemon with everything, also to the postman', 'her voice carries over two streets, her daughter lives in the third'] },
  { is: 'chrysa', name: 'κυρία Φρόσω', about: 'a retired dressmaker, worries about everybody, does not trust air conditioning',
    facts: ['made the wedding dress of half the street, and let out the other half', 'keeps the keys of four neighbours', 'has a cardigan with her in July, because of the banks', 'is on her way to a cousin who will not eat enough', 'has a fan from 1968 that has a name', 'measures people with her eyes and is never wrong by more than a finger'] },
  { is: 'stavros', name: 'Θωμάς', about: 'a waiter at a café near the big square, unhurried, knows how long people can sit over one coffee',
    facts: ['the record at his café is eight hours with one coffee, and the man left a tip', 'walks twelve kilometres a day without leaving the square', 'knows forty ways to order the same coffee', 'three couples have broken up at his table six, and he keeps it free now', 'has served a glass of water to a dog who was a regular', 'goes for a coffee when his shift is over'] },
  { is: 'stavros', name: 'Αχιλλέας', about: 'an archaeologist who digs under blocks of flats, patient, careful with words',
    facts: ['was called because somebody wanted a garage', 'has written numbers on three thousand pieces of the same jar', 'has been given coffee by every family above the hole', 'an old man comes every day and asks whether they found the horse', 'cannot throw away a broken plate at home', 'his heel is not his weak point, it is his back'] },
  { is: 'stavros', name: 'Βαγγέλης', about: 'repairs bicycles, sits in a taxi only because his own has a flat tyre, a little ashamed of it',
    facts: ['has asked that nobody be told he took a taxi', 'has nineteen bicycles, and not one that works', 'can hear a dry chain from across the street', 'his customers bring him prams as well', 'went to a town with hills once and was not impressed', 'his son wants a scooter, and they do not speak of it'] },
  { is: 'stavros', name: 'Σωτήρης', away: true, about: 'a warrant officer of the air force from Crete, posted here for two years and that was nine years ago, polite, homesick for the sea',
    facts: ['measures the distance to the sea on every map he sees', 'has put on seven kilos and blames the pies', 'his mother sends him oil by coach, as if there were none', 'has got used to the heat, and not to the lack of a breeze', 'cannot say what he does at work, and says that it is mostly forms', 'his children say that Crete is a nice place for a holiday'] },
  { is: 'miltiadis', name: 'κύριος Ηλίας', about: 'a cotton farmer from the plain, come to town for a paper with a stamp, polite, dry',
    facts: ['left his tractor at home and misses the view', 'the paper needs another paper, and that one is issued in his village', 'looks at the sky before he answers', 'has a cap for the field and a cap for the ministry', 'knows how much rain fell in every year since 1981, and in which week it should have', 'his tractor has a better chair than he has at home'] },
  { is: 'miltiadis', name: 'κύριος Βασίλης', about: 'drove a city bus for thirty-one years, calm, cannot help looking at the road',
    facts: ['presses a brake that is not there', 'knows how long every light in the city takes', 'once waited at a stop for a woman who was only standing in the shade', 'has a drawer full of umbrellas, all found on the bus, and all from the same week', 'nods at every bus, and some nod back', 'goes by bicycle now, and stops at the stops'] },
  { is: 'miltiadis', name: 'κύριος Αργύρης', about: 'has had a season ticket for the football since he was nine, hoarse, tender, superstitious',
    facts: ['has worn the same crimson scarf since 1988 and it may not be washed', 'remembers where he sat, what he ate and who kissed him when they won the championship', 'his wife left the room once in 1985 and they scored, and she has had to do it ever since', 'names his cats after full backs', 'says every August that this is the year', 'cannot look at penalties and has seen none since he was a boy'] },
  { is: 'miltiadis', name: 'κύριος Ζήσης', about: 'a retired surveyor, likes exact numbers, a man of few words',
    facts: ['has measured the whole city and found one hill', 'can feel a slope of one in a hundred with his eyes closed', 'keeps a spirit level in his coat', 'has a holiday house by the sea and does not trust it, because it moves', 'his billiard table is the only thing he owns that is flatter than his street', 'was lost once, in Volos, because of the bends'] },
  { is: 'sloane', name: 'Olivia', about: 'here from Bristol for a conference of young doctors, chatty, came for Hippocrates and stays for the coffee',
    facts: ['swore the oath and wanted to see where he stopped', 'has had five coffees and can hear colours', 'was told by three people that nobody comes here, and each of them bought her lunch', 'her slides are in Celsius, and so is she', 'has a sticker that says "speaker" and has not spoken yet', 'thought that the river was a street'] },
  { is: 'sloane', name: 'Megan', about: 'cycles across Greece from Wales, cheerful and sunburnt, takes a cab because it is too hot even for her',
    facts: ['the first flat road in nine days made her cry', 'her bicycle is at a hotel, in the lobby, with a glass of water', 'has a list of dogs she has met, with marks', 'carries one fork and three maps', 'was given a watermelon by a stranger and had to carry it for forty kilometres', 'has a tan with the shape of a helmet'] },
  { is: 'sloane', name: 'Harriet', about: 'a student of classics from Durham, polite, doubts it but does not like to say so',
    facts: ['came for the ancient theatre and expected it outside the town', 'sat in the stalls and somebody hung out their washing above her', 'draws capitals in a notebook and gets the leaves wrong', 'her professor retired in the middle of her thesis', 'looked for Achilles and found a hotel', 'said "thank you" in ancient Greek and was given a second dessert'] },
];

/** Those who have a GPS to sell, as DEALERS in src/game/dealer.js. */
const dealers = [
  { is: 'stavros', name: 'Τάκης', about: 'sells things out of a sports bag round the big square: phones, watches, today a GPS. Friendly, always about to leave, never says where anything comes from',
    facts: ['says that all of it fell off a tractor, and then that he is joking', 'gives a guarantee until the corner', 'has three phones and answers none of them', 'knows the way everywhere and sells GPS', 'once sold a man his own bicycle pump'] },
  { is: 'miltiadis', name: 'κύριος Λευτέρης', about: 'an elderly dealer in everything second hand, has a stall at the autumn fair and a bag for the rest of the year, slow and dignified, speaks of a cheap GPS as if it were an antique',
    facts: ['calls everything he sells a rare piece', 'the fair lasts a week and he talks about it for the other fifty-one', 'does not haggle, it tires him', 'has never used a GPS, he looks for the hill', 'keeps his money in a book about horses'] },
  { is: 'anna', name: 'Βίκυ', about: 'sells gadgets that arrive in large boxes from a cousin in Stuttgart, quick, businesslike, talks in special offers',
    facts: ['her cousin has never explained what he does', 'sold twelve fans in her own block of flats, and all of them in one night', 'calls it a start-up when her mother asks', 'gets lost in Neapoli every time, without a GPS', 'takes cards as well, she says, but the machine is always charging'] },
  { is: 'chrysa', name: 'κυρία Σούλα', about: 'an elderly lady who sells what her nephew leaves in her flat, polite, unhurried, impossible to refuse',
    facts: ['the nephew is in import, more she does not ask', 'offers halva with every purchase', 'has a price list written behind an icon', 'thinks that the woman in the GPS is a real person and pities her', 'was a cashier for thirty years and counts faster than anybody'] },
];

/** Questions that open a conversation, on top of the shared ones. */
const openers = [
  { id: 'la-tram', el: 'Για το τραμ έκαναν μελέτη, το θυμάμαι. Το τραμ πού είναι;', en: 'They made a study for the tram, I remember that. Where is the tram?', go: ['Περνάει κάθε βράδυ στις τρεις, άδειο, και…', 'It passes every night at three, empty, and…'] },
  { id: 'la-nymph', el: 'Η Λάρισα, λέει, ήταν νύμφη και έπαιζε μπάλα δίπλα στον Πηνειό. Τι θέση έπαιζε;', en: 'They say Larissa was a nymph who played ball by the river. What position did she play?', go: ['Αριστερό εξτρέμ. Την ήθελε και μια ομάδα από…', 'Left wing. There was even a club from…'] },
  { id: 'la-hill', el: 'Όλος ο κάμπος ίσιος, και εδώ στη μέση ένας λόφος. Ποιος τον έφερε;', en: 'The whole plain is flat, and here in the middle there is one hill. Who brought it?', go: ['Με κάρα τον έφεραν, από το…', 'They brought it on carts, from…'] },
  { id: 'la-fortyfive', el: 'Σαράντα πέντε βαθμούς έγραψε εδώ κάποτε. Τόση ζέστη, τον χειμώνα πού πάει;', en: 'It was forty-five degrees here once. All that heat, where does it go in winter?', go: ['Την κατεβάζουν σε ένα υπόγειο, κάτω από…', 'They take it down to a cellar, under…'] },
  { id: 'la-wall', el: 'Στην πλατεία Μπλάνα έσκαψαν για πάρκινγκ και βρήκαν αρχαίο τείχος. Παράνομα ήταν παρκαρισμένο;', en: 'In Blana Square they dug for a car park and found an ancient wall. Was it parked illegally?', go: ['Είχε κλήση από το…', 'It had a ticket, dated…'] },
  { id: 'la-theatre', el: 'Το Αρχαίο Θέατρο ήταν θαμμένο τόσα χρόνια. Κανείς δεν άκουγε χειροκροτήματα;', en: 'The ancient theatre was buried all those years. Did nobody hear any clapping?', go: ['Η θεία μου έμενε από πάνω. Κάθε βράδυ στις εννιά…', 'My aunt lived on top of it. Every night at nine…'] },
  { id: 'la-second', el: 'Έχουμε και δεύτερο αρχαίο θέατρο, δίπλα στο πρώτο. Τι έγινε, μάλωσαν οι ηθοποιοί;', en: 'We have a second ancient theatre, next to the first. What happened, did the actors fall out?', go: ['Για το ποιος θα έκανε τον βασιλιά. Ο ένας πήρε…', 'Over who would play the king. One of them took…'] },
  { id: 'la-hippocrates', el: 'Ο Ιπποκράτης εδώ πέθανε, λένε. Καλά, σε γιατρό δεν πήγε;', en: 'They say Hippocrates died here. Didn’t he see a doctor?', go: ['Πήγε. Του έκλεισαν ραντεβού για…', 'He did. They gave him an appointment for…'] },
  { id: 'la-fountain', el: 'Το σιντριβάνι στην πλατεία λένε ότι δείχνει τον Πηνειό. Ψάρια έχει;', en: 'They say the fountain in the square stands for the river. Are there any fish in it?', go: ['Ένα. Το βγάζουν βόλτα κάθε…', 'One. They take it for a walk every…'] },
  { id: 'la-bikes', el: 'Τόσα ποδήλατα, και δεν έχω δει κανέναν να ιδρώνει. Πώς γίνεται;', en: 'All these bicycles, and I have never seen anyone sweat. How is that possible?', go: ['Ο δρόμος έχει κατηφόρα και στο πήγαινε και στο έλα. Το κατάφερε ένας…', 'The road goes downhill both ways. It was the work of a man who…'] },
  { id: 'la-coffee', el: 'Τρίτη, έντεκα το πρωί, και στην Ταχυδρομείου δεν βρίσκεις καρέκλα. Ποιος δουλεύει σε αυτή την πόλη;', en: 'Tuesday, eleven in the morning, and there is not a chair free on Tachydromeiou Square. Who works in this town?', go: ['Εκείνοι δουλεύουν. Τους πληρώνει…', 'They are working. They are paid by…'] },
  { id: 'la-champions', old: true, el: 'Το ογδόντα οκτώ πήραμε το πρωτάθλημα. Εσείς πού ήσασταν εκείνο το βράδυ;', en: 'In eighty-eight we won the championship. Where were you that night?', go: ['Στους ώμους ενός αγνώστου. Με κατέβασε…', 'On the shoulders of a stranger. He put me down in…'] },
  { id: 'la-volos', el: 'Οι Βολιώτες έχουν θάλασσα, βουνό και τσιπουράδικα, και τα Σάββατα τους βλέπω εδώ. Τι ψάχνουν;', en: 'People from Volos have the sea, a mountain and tsipouro bars, and on Saturdays I see them here. What are they looking for?', go: ['Μια ευθεία. Εκεί, μόλις πας να βάλεις τρίτη…', 'A straight road. Over there, as soon as you get into third gear…'] },
  { id: 'la-trikala', el: 'Οι Τρικαλινοί λένε ότι το ποδήλατο είναι δικό τους. Ποιος το είχε πρώτος;', en: 'People in Trikala say the bicycle is theirs. Who had it first?', go: ['Εμείς είχαμε τη μία ρόδα κι εκείνοι την άλλη, ώσπου…', 'We had one wheel and they had the other, until…'] },
  { id: 'la-mountains', el: 'Στο τραγούδι ο Όλυμπος κι ο Κίσσαβος μαλώνουν. Τα βρήκαν τελικά;', en: 'In the song, Olympus and Kissavos are quarrelling. Did they ever make up?', go: ['Μιλάνε μόνο μέσω δικηγόρου. Το θέμα είναι…', 'They only talk through a lawyer. The trouble is…'] },
  { id: 'la-horse', el: 'Το άλογο το έχει σήμα και ο δήμος και η ομάδα. Το ρώτησε κανείς;', en: 'The horse is the emblem of the city and of the club. Did anybody ask it?', go: ['Έχει μάνατζερ. Ζητάει…', 'It has an agent. He is asking for…'] },
  { id: 'la-mill', el: 'Στον Μύλο του Παππά δεν βγάζουν πια αλεύρι. Τι αλέθουν εκεί μέσα;', en: 'They make no flour any more at Pappas Mill. What do they grind in there?', go: ['Παραστάσεις. Τις ρίχνουν από πάνω, και κάτω βγαίνει…', 'Plays. They pour them in at the top, and at the bottom out comes…'] },
  { id: 'la-bezesten', el: 'Το Μπεζεστένι ήταν αγορά για υφάσματα, και μετά το γέμισαν μπαρούτι. Ποιος είχε την ιδέα;', en: 'The Bezesten was a cloth market, and then they filled it with gunpowder. Whose idea was that?', go: ['Ενός που δεν του έκαναν έκπτωση στο…', 'A man who was refused a discount on…'] },
  { id: 'la-aniseed', el: 'Το τσίπουρο, με γλυκάνισο ή χωρίς; Έχω δει οικογένειες να χωρίζουν.', en: 'Tsipouro, with aniseed or without? I have seen families split over it.', go: ['Στο χωριό μου έβαλαν δύο καφενεία. Στη μέση…', 'In my village they opened two cafés. In between…'] },
  { id: 'la-halva', el: 'Ο χαλβάς Φαρσάλων κολλάει στα δόντια. Επίτηδες το κάνουν;', en: 'Halva from Farsala sticks to your teeth. Do they do that on purpose?', go: ['Για να μη μιλάνε στο τραπέζι. Το σκέφτηκε μια νύφη που…', 'So that nobody talks at dinner. It was the idea of a bride who…'] },
  { id: 'la-august', el: 'Τον Αύγουστο είναι όλη η Λάρισα στον Αγιόκαμπο. Εδώ ποιος μένει;', en: 'In August all of Larissa is at the beach in Agiokampos. Who stays here?', go: ['Ένας. Έχει τα κλειδιά και ποτίζει…', 'One man. He has the keys, and waters…'] },
  // the shared questions, with a way to start that is from here
  { id: 'la-scared', el: 'Έχετε φοβηθεί ποτέ με πελάτη;', en: 'Has a passenger ever scared you?', go: ['Μια φορά, τρεις τα ξημερώματα, έξω από τη Νίκαια…', 'Once, three in the morning, outside Nikaia…'] },
  { id: 'la-climate', el: 'Δεν είναι φυσιολογικός αυτός ο καιρός. Ποιος τον φτιάχνει;', en: 'This weather isn’t normal. Who makes it?', go: ['Έχουν ένα μηχάνημα στον Κίσσαβο που…', 'They have a machine up on Kissavos that…'] },
  { id: 'la-love', el: 'Έχει γεννηθεί ποτέ κανένας έρωτας μέσα σε αυτό το ταξί;', en: 'Has anyone ever fallen in love in this cab?', go: ['Μπήκαν δύο άγνωστοι στην Ταχυδρομείου, και μέχρι τη Νεάπολη…', 'Two strangers got in at Tachydromeiou, and by Neapoli…'] },
  { id: 'la-moon', el: 'Εσείς πιστεύετε ότι πήγαν στο φεγγάρι;', en: 'Do you believe they went to the moon?', go: ['Σε ένα χωράφι στη Γιάννουλη το γύρισαν. Ο θείος μου κρατούσε…', 'They filmed it in a field in Giannouli. My uncle was holding…'] },
  { id: 'la-water', el: 'Στο νερό τι βάζουν; Τελευταία όλο ξεχνάω.', en: 'What do they put in the water? I keep forgetting things lately.', go: ['Εγώ πίνω μόνο από μια βρύση στον Κίσσαβο, γιατί…', 'I only drink from one spring up on Kissavos, because…'] },
];
const openersEn = [
  { id: 'la-e1', en: 'They say Hippocrates spent his last years here. Was the coffee that good?', el: 'Λένε ότι ο Ιπποκράτης έζησε εδώ τα τελευταία του χρόνια. Τόσο καλός ήταν ο καφές;', go: ['Τον έγραφε και σε συνταγές. Έναν το πρωί και…', 'He used to prescribe it. One in the morning and…'] },
  { id: 'la-e2', en: 'Everyone says the taxi drivers here know everything. Is that true?', el: 'Όλοι λένε ότι εδώ οι ταξιτζήδες τα ξέρουν όλα. Αληθεύει;', go: ['Ρωτήστε με ό,τι θέλετε. Για παράδειγμα…', 'Ask me anything. For example…'] },
  { id: 'la-e3', en: 'There is a whole ancient theatre between the blocks of flats. Which came first?', el: 'Έχει ολόκληρο αρχαίο θέατρο ανάμεσα στις πολυκατοικίες. Ποιο ήρθε πρώτο;', go: ['Οι πολυκατοικίες. Το θέατρο ήρθε ένα βράδυ με…', 'The flats. The theatre arrived one night on…'] },
  { id: 'la-e4', en: 'The guide says the city is named after a girl who was playing ball. Who won?', el: 'Ο οδηγός λέει ότι η πόλη πήρε το όνομα μιας κοπέλας που έπαιζε μπάλα. Ποιος κέρδισε;', go: ['Διακόπηκε. Ο διαιτητής ήταν από τον Βόλο, και…', 'It was abandoned. The referee was from Volos, and…'] },
  { id: 'la-e5', en: 'I have not seen a single hill since I arrived. What did you do with them?', el: 'Δεν έχω δει ούτε έναν λόφο από τότε που ήρθα. Τι τους κάνατε;', go: ['Τους δανείσαμε στον Βόλο. Μας χρωστάνε ακόμα…', 'We lent them to Volos. They still owe us…'] },
];

/** What passengers talk about, as in src/game/chat.js. near: an English name from `places`, and within how many metres. when: rain, night (after 22:00) or morning. */
const talks = [
  { id: 'la-coffee', say: [['Κατέβηκα στις έντεκα για έναν καφέ.', 'I came out at eleven for one coffee.']], ask: [
    [['Και τον ήπιατε;', 'And did you drink it?'], [['Τον πρώτο, ναι. Στον τρίτο με φώναξαν για φαγητό.', 'The first one, yes. At the third they called me in for lunch.']], 1],
    [['Εγώ τον πίνω στο τιμόνι.', 'I drink mine at the wheel.'], [['Μόνος; Λυπάμαι.', 'On your own? I’m sorry.']], 0]] },
  { id: 'la-chair', say: [['Στην Ταχυδρομείου βρήκα άδεια καρέκλα.', 'I found an empty chair on Tachydromeiou Square.'], ['Κάθισα, και φοβάμαι να πάω στην τουαλέτα.', 'I sat down, and now I’m afraid to go to the toilet.']] },
  { id: 'la-heat', say: [['Τον Ιούλιο βγαίνω δύο φορές τη μέρα. Στις έξι το πρωί και στις δέκα το βράδυ.', 'In July I go out twice a day. At six in the morning and at ten at night.'], ['Στο ενδιάμεσο είμαι πίσω από το παντζούρι.', 'In between I’m behind the shutters.']] },
  { id: 'la-shade', say: [['Ξέρω όλη τη σκιά της πόλης απ’ έξω. Έντεκα δέντρα και μια τέντα.', 'I know all the shade in this city by heart. Eleven trees and an awning.'], ['Την τέντα δεν τη λέω πουθενά.', 'I don’t tell anyone about the awning.']] },
  { id: 'la-bicycle', say: [['Είχα έρθει με το ποδήλατο.', 'I came by bicycle.']], ask: [
    [['Και πού είναι;', 'And where is it?'], [['Κλειδωμένο. Το κλειδί είναι σπίτι.', 'Locked. The key is at home.']], 1],
    [['Χωράει στο πορτμπαγκάζ.', 'It would fit in the boot.'], [['Όχι, όχι. Να μη μάθει ότι πήρα ταξί.', 'No, no. It mustn’t find out that I took a cab.']], 1]] },
  { id: 'la-flat', say: [['Τον γιο μου τον μάθαμε ποδήλατο σε μία μέρα.', 'We taught my son to cycle in one day.'], ['Πήγαμε στα Μετέωρα εκδρομή, είδε κατηφόρα, και το ξέμαθε.', 'We took him on a trip to Meteora, he saw a slope, and unlearned it.']] },
  { id: 'la-bride', old: true, say: [['Η νύφη μου είναι Βολιώτισσα.', 'My daughter-in-law is from Volos.']], ask: [
    [['Και πώς τα πάτε;', 'And how do you get on?'], [['Μια χαρά. Εκείνη φέρνει ψάρια κι εμείς δεν λέμε τίποτα.', 'Just fine. She brings fish, and we say nothing.']], 1],
    [['Έτσι είναι, συμβαίνουν αυτά.', 'Well, these things happen.'], [['Κι οι δικοί της το ίδιο είπαν.', 'That’s what her family said, too.']], 1]] },
  { id: 'la-tsipouro', say: [['Στον Βόλο με το τσίπουρο φέρνουν και μεζέ.', 'In Volos the tsipouro comes with something to eat.'], ['Πήγα για ένα ποτηράκι και γύρισα χορτάτος. Ακόμα δεν ξέρω αν ήπια.', 'I went for one glass and came home full. I still don’t know whether I drank anything.']] },
  { id: 'la-trikala', say: [['Ο αδερφός μου μετακόμισε στα Τρίκαλα.', 'My brother has moved to Trikala.'], ['Λέει ότι εκεί έχει γέφυρα. Και τι έχει από την άλλη μεριά; Τρίκαλα.', 'He says they have a bridge there. And what is on the other side? Trikala.']] },
  { id: 'la-sea', say: [['Όταν φτιάχναμε το σπίτι, ο εργολάβος είπε «θέα θάλασσα».', 'When we built the house, the builder said "sea view".'], ['Το βαμβάκι εννοούσε. Όταν ανοίγει, είναι σαν κύμα.', 'He meant the cotton. When it opens, it looks like waves.']] },
  { id: 'la-beach', say: [['Στον Αγιόκαμπο έχουμε στην ίδια ομπρέλα δικηγόρο, οδοντίατρο και υδραυλικό.', 'On the beach in Agiokampos we have a lawyer, a dentist and a plumber under the same parasol.'], ['Ό,τι χαλάσει, περιμένει τον Αύγουστο.', 'Whatever breaks has to wait for August.']] },
  { id: 'la-farmer', say: [['Ο πατέρας μου κοιτάει τον ουρανό πριν πει καλημέρα.', 'My father looks at the sky before he says good morning.'], ['Αν έχει σύννεφο, δεν τη λέει.', 'If there’s a cloud, he doesn’t say it.']] },
  { id: 'la-champion', old: true, say: [['Το ογδόντα οκτώ έκλαψα δύο φορές. Στο πρωτάθλημα, και όταν γεννήθηκε ο γιος μου.', 'I cried twice in eighty-eight. When we won the championship, and when my son was born.'], ['Με αυτή τη σειρά. Μην του το πείτε.', 'In that order. Don’t tell him.']] },
  { id: 'la-crimson', say: [['Βάψαμε το σαλόνι βυσσινί. Η γυναίκα στο χρωματοπωλείο δεν ρώτησε τίποτα.', 'We painted the living room crimson. The woman in the paint shop asked no questions.'], ['Μόνο «ματ ή σατινέ, πρόεδρε;».', 'Only "matt or satin, Mr President?".']] },
  { id: 'la-tourists', say: [['Χθες με ρώτησαν τουρίστες πού είναι το θέατρο.', 'Yesterday some tourists asked me where the theatre is.']], ask: [
    [['Τουρίστες; Στη Λάρισα;', 'Tourists? In Larissa?'], [['Κι εγώ έτσι είπα. Τους έβγαλα φωτογραφία.', 'That’s what I said. I took a picture of them.']], 1],
    [['Και το βρήκαν;', 'And did they find it?'], [['Ναι. Τους πήγα εγώ, κι ύστερα πήγαμε για καφέ.', 'Yes. I took them there myself, and then we went for a coffee.']], 1]] },
  { id: 'la-pie', say: [['Έχω δύο πίτες στα πόδια μου. Τη μία τη δίνω στη θεία, την άλλη στον γιατρό.', 'I have two pies on my lap. One is for my aunt, the other for the doctor.']], ask: [
    [['Κι εμένα τι μου μένει;', 'And what’s left for me?'], [['Η μυρωδιά. Χαλάλι σας.', 'The smell. You’re welcome to it.']], 1],
    [['Ποια είναι η καλή;', 'Which is the good one?'], [['Του γιατρού. Η θεία θα με δει ό,τι και να γίνει.', 'The doctor’s. My aunt will see me whatever happens.']], 1]] },
  { id: 'la-near', say: [['Μέσα στην πόλη όλα είναι δέκα λεπτά δρόμος.', 'Everything in this city is ten minutes away.'], ['Τα άλλα είκοσι είναι για να παρκάρεις.', 'The other twenty are for parking.']] },
  { id: 'la-mountain', say: [['Σήμερα φαίνεται ο Όλυμπος. Και ο Κίσσαβος, από την άλλη.', 'You can see Olympus today. And Kissavos on the other side.'], ['Έτσι δεν νιώθεις ότι είσαι στα ίσια. Νιώθεις ότι είσαι στο πιάτο.', 'You don’t feel you’re on the flat. You feel you’re on a plate.']] },
  { id: 'la-morning', when: 'morning', say: [['Πάω να βγάλω ένα χαρτί. Έχω μαζί μου νερό, σάντουιτς και βιβλίο.', 'I’m going to get a form stamped. I have water, a sandwich and a book with me.']] },
  { id: 'la-night', when: 'night', say: [['Τέτοια ώρα βγαίνουμε εδώ. Στους σαράντα βαθμούς δεν γνωρίζεις άνθρωπο.', 'This is when we go out here. You don’t meet anyone at forty degrees.']] },
  // ---- places on the way
  { id: 'la-theatre', near: ['the Ancient Theatre', 260], say: [['Εδώ χωρούσαν δέκα χιλιάδες άνθρωποι.', 'Ten thousand people used to fit in here.'], ['Εγώ χθες δεν χώρεσα ένα Φίατ.', 'Yesterday I couldn’t fit in one Fiat.']] },
  { id: 'la-square', near: ['Central Square', 240], say: [['Στην πλατεία δίνω ραντεβού τριάντα χρόνια, στο σιντριβάνι.', 'I’ve been meeting people in the square for thirty years, by the fountain.'], ['Τον χειμώνα πάω πιο νωρίς. Για να βρω θέση στον ήλιο.', 'In winter I go earlier. To get a place in the sun.']] },
  { id: 'la-post', near: ['Tachydromeiou Square', 240], say: [['Μόνο εδώ, αν πεις «πάω μέχρι το Ταχυδρομείο», γυρνάς στις τρεις τη νύχτα.', 'Only here can you say "I’m just going to the post office" and be back at three in the morning.']] },
  { id: 'la-hill', near: ['the Fortress hill', 260], say: [['Αυτός ο λόφος είναι το βουνό μας.', 'This hill is our mountain.'], ['Τα παιδιά το ανεβαίνουν με σακίδιο.', 'The children climb it with a rucksack.']] },
  { id: 'la-blana', near: ['Blana Square', 200], say: [['Εδώ έσκαψαν για πάρκινγκ και βρήκαν τείχος και λουτρό.', 'They dug for a car park here and found a wall and a bath.'], ['Το αυτοκίνητο ακόμα γυρίζει.', 'The car is still going round.']] },
  { id: 'la-mill', near: ['Pappas Mill', 260], say: [['Εδώ άλεθαν στάρι. Τώρα έχει κουκλοθέατρο, μουσεία και σινεμά το καλοκαίρι.', 'They used to grind wheat here. Now it has puppets, museums and films in summer.'], ['Είναι το μόνο εργοστάσιο που ξέρω που πήρε σύνταξη και το χαίρεται.', 'It’s the only factory I know that has retired and enjoys it.']] },
  { id: 'la-monument', near: ['the Hippocrates monument', 260], say: [['Μπροστά στον Ιπποκράτη περνάω πάντα με ίσια πλάτη.', 'I always pass Hippocrates with a straight back.'], ['Δεν θέλω παρατηρήσεις.', 'I don’t want any remarks.']] },
  { id: 'la-alkazar', old: true, near: ['the Alkazar', 300], say: [['Στο Αλκαζάρ με πήγαινε ο παππούς βόλτα δίπλα στο ποτάμι.', 'My grandfather used to take me to the Alkazar, for a walk by the river.'], ['Τώρα πάω εγώ τον εγγονό, και με περιμένει στα παγκάκια.', 'Now I take my grandson, and he waits for me at the benches.']] },
  { id: 'la-hospital', near: ['the General Hospital', 260], say: [['Στο Γενικό γεννήθηκα εγώ. Τον γιατρό ακόμα τον ψάχνουν.', 'I was born at the General. They are still looking for the doctor.']] },
  { id: 'la-market', near: ['the Wednesday market', 240], say: [['Τις Τετάρτες έρχομαι εδώ για δύο ντομάτες.', 'On Wednesdays I come here for two tomatoes.'], ['Γι’ αυτό έχω και το καρότσι.', 'That’s why I have the trolley.']] },
  { id: 'la-stadium', near: ['the AEL stadium', 420], say: [['Εδώ αφήνω τη φωνή μου κάθε δεύτερη Κυριακή.', 'This is where I leave my voice every other Sunday.'], ['Στο σπίτι τη Δευτέρα χαίρονται. Έχει ησυχία.', 'At home they look forward to Mondays. It’s so quiet.']] },
];
const tourist = [
  { id: 'la-t1', say: [['Ήρθα για μία ώρα, ανάμεσα σε δύο λεωφορεία. Αυτό ήταν το Σάββατο.', 'I came for an hour, between two coaches. That was on Saturday.']], ask: [
    [['Και τι έγινε;', 'And what happened?'], [['Κάποιος είπε «έναν καφέ».', 'Somebody said "just one coffee".']], 1],
    [['Σας αρέσει;', 'Do you like it?'], [['Πολύ. Δεν έχω ανέβει ούτε ένα σκαλί.', 'Very much. I haven’t climbed a single step.']], 1]] },
  { id: 'la-t2', say: [['Εκείνο το βουνό είναι ο Όλυμπος;', 'Is that mountain Olympus?']], ask: [
    [['Ναι. Εκεί έμεναν οι θεοί.', 'Yes. The gods lived there.'], [['Και κοιτούσαν όλη μέρα εδώ; Τι υπομονή.', 'And looked down here all day? How patient of them.']], 1],
    [['Εξαρτάται πού δείχνετε.', 'It depends where you are pointing.'], [['Λογικό. Έδειχνα μια πολυκατοικία.', 'Fair enough. I was pointing at a block of flats.']], 1]] },
  { id: 'la-t3', say: [['Όλοι με ρωτάνε γιατί ήρθα στη Λάρισα.', 'Everybody asks me why I came to Larissa.'], ['Και μετά κανείς δεν με αφήνει να φύγω.', 'And then nobody lets me leave.']] },
  { id: 'la-t4', say: [['Στο αρχαίο θέατρο κάθισα στην πρώτη σειρά.', 'I sat in the front row of the ancient theatre.'], ['Απέναντι μια κυρία πότιζε τα λουλούδια της. Πολύ καλή ερμηνεία.', 'Across the road a lady was watering her flowers. A very fine performance.']] },
];
/** The same lines when a woman says them. */
const hers = {
  'Πήγα για ένα ποτηράκι και γύρισα χορτάτος. Ακόμα δεν ξέρω αν ήπια.': 'Πήγα για ένα ποτηράκι και γύρισα χορτάτη. Ακόμα δεν ξέρω αν ήπια.',
};

/** On the receipt, instead of the shared ones of the same kind. */
const remarks = {
  tour: ['Είδα όλη τη Λάρισα. Δεν την είχα ζητήσει.', 'Στη θάλασσα δεν πήγαμε. Παντού αλλού, ναι.'],
  bump: ['Μικροζημιές. Για το κέντρο το λες και προσοχή.', 'Κάτι χτυπήσαμε. Δεν κατεβήκαμε να δούμε.'],
  lost: ['Ρώτησα αν ξέρει τον δρόμο. Μου έδειξε τον κάμπο.', 'Χαθήκαμε. Σε πόλη που τη βλέπεις όλη από έναν λόφο.'],
};
/** What the last rank knows. */
const ranks = { any: 'Όποια διεύθυνση θέλετε στη Λάρισα' };

/** Whom one hears in the street, on top of the shared ones: nobody else so far. */
const shouts = {};
/** What the seller at the red light says of what he has, where it differs from src/game/seller.js. The little tree smells of the plain here. */
const wares = {
  tree: ['Δεντράκι; Τρία ευρώ. Μυρίζει βουνό. Εδώ είναι σπάνιο.'],
};
/** What passengers say of the little tree (src/game/admire.js). */
const admired = { tree: [{ el: 'Βουνό γράφει. Μυρίζει ταξί.', en: 'It says mountain. It smells of taxi.' }] };

/** What the marches are about, in the order of march.js. The second and the third are in earnest, and take no party's side. */
const causes = ['για έναν λόφο ακόμα', 'για έργα στον Πηνειό πριν από τις βροχές', 'για δίκαιες τιμές στον κάμπο', 'για λίγη σκιά τον Ιούλιο'];

/** The one at the grill, and what passengers say to the smell, where they differ from src/game/souvlaki.js. */
const snack = {
  say: {
    souvlaki: ['Πίτα γύρο, απ’ όλα; Τέσσερα ευρώ. Ο κάμπος θέλει δύναμη.'],
    souvlaki_sold: ['Διπλό κρεμμύδι, από τον κάμπο. Ανοίξτε και κανένα παράθυρο.'],
  },
  remarks: [
    { id: 'volos', away: true, say: ['Είμαι από τον Βόλο. Σουβλάκι τρώτε με τέτοια ζέστη;', 'I’m from Volos. You eat souvlaki in this heat?'], answers: [
      [['Ψάρια δεν έχουμε.', 'We have no fish.'], ['Ούτε εμείς πια. Τα τρώτε εσείς τα Σάββατα.', 'Neither do we any more. You lot eat them on Saturdays.'], 1],
      [['Ζέστη; Ποια ζέστη;', 'Heat? What heat?'], ['Έτσι μιλάει η Λάρισα. Σεβασμός.', 'Spoken like Larissa. Respect.'], 1]] },
    { id: 'pine', say: ['Βουνό και σουβλάκι. Σαν εκδρομή στον Κίσσαβο.', 'Mountain air and souvlaki. Like an outing to Kissavos.'], mood: 1 },
  ],
};
/** What the police say with the machine in their hand, on top of what they say everywhere (src/game/breath.js). */
const police = { zero: ['Μηδέν. Σε πόλη με τόσο τσίπουρο γύρω, μπράβο σας. Περάστε.'] };

/** Written on walls. The last two with a roller, large, for high up (src/world/quarters.js). */
const walls = ['ΘΕΛΟΥΜΕ ΑΝΗΦΟΡΑ', 'ΤΟ ΝΟΙΚΙ ΜΑΣ ΤΡΩΕΙ', 'ΚΑΤΩ Η ΔΕΥΤΕΡΑ', 'ΕΔΩ ΗΤΑΝ ΕΝΑ ΣΙΝΕΜΑ', 'ΤΟ ΤΡΑΜ ΕΡΧΕΤΑΙ', 'Η ΠΛΑΤΕΙΑ ΕΙΝΑΙ ΔΙΚΗ ΜΑΣ', 'ΖΗΤΩ Η ΣΚΙΑ', 'ΟΛΑ ΙΣΙΑ'];

/** Shops that only some parts of the city have: [words, small line], as LOCAL in src/world/signs.js. */
const shops = {
  // round Ταχυδρομείου and the big square: cafés
  cafes: [
    ['ΚΑΦΕ|ΚΑΦΕΤΕΡΙΑ|ΕΣΠΡΕΣΟ ΜΠΑΡ', 'ο πρώτος από τους τρεις'], ['ΚΑΦΕ|ΜΠΑΡ|ΚΑΦΕ ΜΠΑΡ', 'καρέκλες υπάρχουν, άδειες όχι'], ['ΖΑΧΑΡΟΠΛΑΣΤΕΙΟ|ΓΛΥΚΑ|ΠΑΓΩΤΑ', 'η δίαιτα από Δευτέρα'],
    ['ΚΡΕΠΕΣ|ΣΑΝΤΟΥΙΤΣ|ΒΑΦΛΕΣ', 'ως τις 5 το πρωί'], ['ΣΟΥΠΕΣ|ΜΑΓΕΙΡΕΙΟ|ΠΑΤΣΑΣ', 'ανοιχτά όταν κλείνουν οι άλλοι'],
  ],
  // under the hill, round the theatre: tavernas
  hill: [['ΤΑΒΕΡΝΑ|ΜΕΖΕΔΟΠΩΛΕΙΟ|ΟΥΖΕΡΙ', 'πλατεία, δεύτερη σειρά'], ['ΤΣΙΠΟΥΡΑΔΙΚΟ|ΤΣΙΠΟΥΡΟ – ΜΕΖΕΣ|ΟΥΖΕΡΙ', 'με ή χωρίς, δεν κρίνουμε'], ['ΚΑΦΕΝΕΙΟ|ΜΕΖΕΔΕΣ', 'με ζωντανή μουσική, δυστυχώς']],
  // round the hospitals and the medical school
  doctors: [['ΦΑΡΜΑΚΕΙΟ|ΟΡΘΟΠΕΔΙΚΑ ΕΙΔΗ|ΙΑΤΡΙΚΑ ΕΙΔΗ', 'περαστικά'], ['ΦΩΤΟΤΥΠΙΕΣ|ΣΗΜΕΙΩΣΕΙΣ|ΙΑΤΡΙΚΑ ΒΙΒΛΙΑ', 'και για αιώνιους'], ['ΚΑΦΕ|ΚΥΛΙΚΕΙΟ', 'για εφημερίες'], ['ΑΝΘΟΠΩΛΕΙΟ|ΑΝΘΗ', 'δεν κάνουν για φαγητό']],
  // on the ways out to the plain
  plain: [
    ['ΓΕΩΡΓΙΚΑ ΜΗΧΑΝΗΜΑΤΑ|ΤΡΑΚΤΕΡ – ΑΝΤΑΛΛΑΚΤΙΚΑ|ΕΛΚΥΣΤΗΡΕΣ', 'δοκιμή στο χωράφι σας'], ['ΣΠΟΡΟΙ|ΛΙΠΑΣΜΑΤΑ|ΦΥΤΩΡΙΟ', 'τα υπόλοιπα ο καιρός'], ['ΑΡΔΕΥΤΙΚΑ|ΑΝΤΛΙΕΣ|ΠΟΤΙΣΤΙΚΑ', 'ρωτήστε και για βροχή'],
    ['ΖΥΓΙΣΤΗΡΙΟ|ΓΕΦΥΡΟΠΛΑΣΤΙΓΓΑ', 'οι οδηγοί κατεβαίνουν'], ['ΕΛΑΣΤΙΚΑ|ΒΟΥΛΚΑΝΙΖΑΤΕΡ', 'και μεγάλα, και πολύ μεγάλα'],
  ],
  // everywhere
  all: [['ΠΟΔΗΛΑΤΑ|ΕΠΙΣΚΕΥΗ ΠΟΔΗΛΑΤΩΝ|ΠΟΔΗΛΑΤΑ – ΑΝΤΑΛΛΑΚΤΙΚΑ', 'οι ταχύτητες είναι για ταξίδια'], ['ΧΑΛΒΑΣ ΦΑΡΣΑΛΩΝ|ΧΑΛΒΑΔΕΣ|ΧΑΛΒΑΣ – ΠΑΣΤΕΛΙ', 'κολλάει, το ξέρουμε'], ['ΚΛΙΜΑΤΙΣΤΙΚΑ|ΨΥΞΗ – ΚΛΙΜΑΤΙΣΜΟΣ|ΑΝΕΜΙΣΤΗΡΕΣ', 'τον Ιούλιο μην τηλεφωνείτε'], ['ΤΕΝΤΕΣ|ΤΕΝΤΕΣ – ΟΜΠΡΕΛΕΣ', 'πουλάμε σκιά'], ['ΠΙΤΕΣ|ΦΟΥΡΝΟΣ|ΑΡΤΟΠΟΙΕΙΟ', 'με φύλλο που ανοίξαμε εμείς']],
};

/** For the shelters: what they say. All are drawn, in posters.js. */
const posters = [
  { id: 'la-holiday', big: 'ΔΙΑΚΟΠΕΣ ΣΤΟ ΒΑΜΒΑΚΙ', text: 'Ομπρέλα, ξαπλώστρα, ησυχία', small: 'Για μπάνιο, μία ώρα δρόμος.' },
  { id: 'la-climb', big: 'ΟΡΕΙΒΑΤΙΚΟΣ ΣΥΛΛΟΓΟΣ', text: 'Κυριακή: κατάκτηση του Φρουρίου', small: 'Ένας λόφος, κάθε εβδομάδα ο ίδιος.' },
  { id: 'la-shade', big: 'ΕΝΟΙΚΙΑΖΕΤΑΙ ΣΚΙΑ', text: 'Με την ώρα ή για όλο τον Ιούλιο', small: 'Τα δέντρα κλείνουν από τον Μάρτιο.' },
  { id: 'la-tram', big: 'ΤΡΑΜ', text: 'Επόμενο: σε 10 με 15 χρόνια', small: 'Φέρτε βιβλίο.' },
];

/** The car radio: name, frequency, stream. Each of these answered on 29 Dec 2026, but none has been heard in the game yet. What ERT sends to the whole country has no frequency here, because none could be confirmed for Larissa, and that of KOSMOS in Athens is the municipal station here. */
const radio = [
  { name: 'ΕΡΤ ΛΑΡΙΣΑΣ', fm: '98.3', url: 'https://radiostreaming.ert.gr/ert-larisa' },
  { name: 'ΔΗΜΟΤΙΚΟ', fm: '93.6', url: 'https://sh.onweb.gr/8464/;' },
  { name: 'NRG', fm: '91.0', url: 'https://sh.onweb.gr/9100/stream/;' },
  { name: 'ΔΕΥΤΕΡΟ', by: 'ert.gr', url: 'https://radiostreaming.ert.gr/ert-deftero' },
  { name: 'KOSMOS', by: 'ert.gr', url: 'https://radiostreaming.ert.gr/ert-kosmos' },
  { name: 'ΤΡΙΤΟ', by: 'ert.gr', url: 'https://radiostreaming.ert.gr/ert-trito' },
  { name: 'ZEPPELIN', by: 'ert.gr', url: 'https://radiostreaming.ert.gr/ert-zeppelin' },
  { name: 'ΕΡΑ ΣΠΟΡ', by: 'ert.gr', url: 'https://radiostreaming.ert.gr/ert-erasport' },
  'ME GUSTA', 'LAKKA SOULI', 'MUST X', 'ΕΛΕΥΘΕΡΟ', 'ΚΑΣΕΤΑ',
];

/** Where passengers want to go: [as they say it, in English, the street where a cab stops, how it is found on the map if not by its name]. Nobody is sent to the cemetery, to a school or to a place that is closed. */
const places = [
  // what everybody knows
  ['στην Κεντρική Πλατεία', 'Central Square', 'Κύπρου', 'Κεντρική Πλατεία'],
  ['στην Ταχυδρομείου', 'Tachydromeiou Square', 'Αλεξάνδρου Παναγούλη', 'Πλατεία Ταχυδρομείου'],
  ['στο Αρχαίο Θέατρο', 'the Ancient Theatre', 'Μανωλάκη', "Α' Αρχαίο Θέατρο Λάρισας"],
  ['στο Φρούριο', 'the Fortress hill', 'Γεωργιάδου', 'Μνημείο Νίκης'],
  ['στο Μπεζεστένι', 'the Bezesten', 'Γεωργιάδου', 'Μπεζεστένι Λάρισας'],
  ['στον Άγιο Αχίλλιο', 'Agios Achillios cathedral', 'Γεωργιάδου', 'Ιερός Μητροπολιτικός Ναός Αγίου Αχιλλίου'],
  ['στο Αλκαζάρ', 'the Alkazar', 'Γρηγορίου Λαμπράκη', 'Πιάτσα ταξί Αλκαζάρ'],
  ['στον Μύλο του Παππά', 'Pappas Mill', 'Γεωργιάδου', 'Μύλος του Παππά'],
  ['στον Σταθμό, στα τρένα', 'the railway station', 'Παλαιολόγου', 'Λάρισα'],
  ['στα ΚΤΕΛ', 'the bus station', 'Γεωργιάδου', 'Υπεραστικό ΚΤΕΛ Λάρισας'],
  ['στα ΚΤΕΛ για Τρίκαλα', 'the Trikala bus station', 'Ηρώων Πολυτεχνείου', 'ΚΤΕΛ - Σταθμός Υπεραστικών Λεωφορείω Καρδίτσας-Τρικάλων'],
  ['στο μνημείο του Ιπποκράτη', 'the Hippocrates monument', 'Γρηγορίου Λαμπράκη', 'Μνημείο Ιπποκράτη'],
  // squares and markets
  ['στην πλατεία Μπλάνα', 'Blana Square', 'Κύπρου', 'Πλατεία Μπλάνα'],
  ['στη Νομαρχία, στην πλατεία', 'Riga Feraiou Square', 'Αλεξάνδρου Παπαναστασίου', 'Μνημείο Ρήγα Φεραίου'],
  ['στην Τρίγωνη Πλατεία', 'Trigoni Square', 'Ηπείρου', 'Τρίγωνη Πλατεία'],
  ['στους Έξι Δρόμους', 'Six Roads Square', 'Τζαβέλα', 'Πλατεία Έξι Δρόμων'],
  ['στη λαϊκή της Τετάρτης', 'the Wednesday market', 'Καραθάνου', 'Λαϊκή Αγορά Τετάρτης'],
  ['στη λαϊκή του Σαββάτου', 'the Saturday market', 'Καραολή και Δημητρίου', 'Λαϊκή αγορά Σαββάτου'],
  ['στη σκεπαστή αγορά, στη Νεάπολη', 'the covered market', 'Αργυρίου Διδίκα', 'Λαϊκή αγορά Νεάπολης'],
  ['στην πλατεία Εθνικής Αντιστάσεως', 'Ethnikis Antistaseos Square', '23ης Οκτωβρίου', 'Πλατεία Εθνικής Αντιστάσεως'],
  ['στην πλατεία Μπουκουβάλα', 'Boukouvala Square', 'Ηρώων Πολυτεχνείου', 'Πλατεία Μπουκουβάλα'],
  // what is old, and what is shown and played
  ['στο Δεύτερο Αρχαίο Θέατρο', 'the Second Ancient Theatre', 'Ταγματάρχου Βελισσαρίου', "Β' Αρχαίο Θέατρο Λάρισας"],
  ['στο Γενί Τζαμί', 'the Yeni Mosque', '31ης Αυγούστου', 'Γενί Τζαμί'],
  ['στο Διαχρονικό Μουσείο', 'the Diachronic Museum', 'Περιφερειακή Οδός Λάρισας', 'Διαχρονικό Μουσείο Λάρισας'],
  ['στην Πινακοθήκη', 'the Art Gallery', 'Κλεάρχου Πατέρα', 'Δημοτική Πινακοθήκη Λάρισας – Μουσείο Γ. Ι. Κατσίγρα'],
  ['στο Λαογραφικό Μουσείο', 'the Folklore Museum', 'Αντώνη Μαρτάλη', 'Λαογραφικό Ιστορικό Μουσείο Λάρισας'],
  ['στο Μουσείο Εθνικής Αντίστασης', 'the Museum of the Resistance', 'Ανδρέα Μιαούλη', 'Μουσείο Εθνικής Αντίστασης'],
  ['στο Μουσείο Σιτηρών και Αλεύρων', 'the Museum of Grain and Flour', 'Διονύσου', 'Μουσείο Σιτηρών και Αλεύρων'],
  ['στο Κηποθέατρο', 'the Garden Theatre', 'Γρηγορίου Λαμπράκη', 'Κηποθέατρο Αλκαζάρ'],
  ['στο Δημοτικό Ωδείο', 'the Municipal Conservatory', 'Ολύμπου', 'Δημοτικό Ωδείο Λάρισας'],
  ['στη Δημόσια Βιβλιοθήκη', 'the Public Library', '28ης Οκτωβρίου', 'Δημόσια Κεντρική Βιβλιοθήκη Κωνσταντίνος Κούμας'],
  ['στη Δημοτική Βιβλιοθήκη', 'the Municipal Library', 'Ηπείρου', 'Δημοτική Βιβλιοθήκη Λάρισας'],
  ['στον Πύργο του Χαροκόπου', 'the Harokopos Tower', 'Πλάτωνος Στωικίδη', 'Πύργος Χαροκόπου'],
  // hospitals, offices, the university
  ['στο Γενικό Νοσοκομείο', 'the General Hospital', 'Γεωργιάδου', 'Γενικό Νοσοκομείο Λάρισας'],
  ['στο Πανεπιστημιακό Νοσοκομείο', 'the University Hospital', 'Ανδρέα Παπανδρέου', 'Πανεπιστημιακό Γενικό Νοσοκομείο Λάρισας'],
  ['στο 404', 'the 404 Military Hospital', 'Αθανασίου Λαγού', '404 Γενικό Στρατιωτικό Νοσοκομείο Λάρισας'],
  ['στα Δικαστήρια', 'the Courthouse', 'Αλεξάνδρου Παπαναστασίου', 'Δικαστικό Μέγαρο'],
  ['στο Δημαρχείο', 'the City Hall', 'Ίωνος Δραγούμη', 'Δημαρχείο Λάρισας'],
  ['στην Αστυνομία, στη Νεάπολη', 'the police headquarters', 'Παπανδρέου', 'Αστυνομικό Τμήμα Λάρισας'],
  ['στην Ιατρική, στη Βιόπολη', 'the Medical School', 'Ανδρέα Παπανδρέου', 'Βιόπολις'],
  ['στη Γαιόπολη, στο Πανεπιστήμιο', 'the Gaiopolis campus', 'Περιφερειακή Οδός Λάρισας', 'Κεντρική Βιβλιοθήκη Γαιόπολις Πανεπιστήμιο Θεσσαλίας'],
  // stadiums, and where one runs
  ['στο γήπεδο της ΑΕΛ', 'the AEL stadium', 'Λάρισας - Καρδίτσας', 'AEL FC Arena'],
  ['στο στάδιο Αλκαζάρ', 'the Alkazar Stadium', 'Σπύρου Καλοδίκη', 'Στάδιο Αλκαζάρ'],
  ['στο κλειστό, στο Αλκαζάρ', 'the Alkazar sports hall', 'Σπύρου Καλοδίκη', 'Κλειστό Εθνικό Αθλητικό Κέντρο Λάρισας'],
  ['στο κλειστό της Νεάπολης', 'the Neapoli sports hall', 'Λάρισας - Καρδίτσας', 'Κλειστό Γυμναστήριο Νεάπολης'],
  ['στο κολυμβητήριο', 'the swimming pool', 'Σπύρου Καλοδίκη', 'Δημοτικό Κολυμβητήριο'],
  ['στο Αισθητικό Άλσος', 'the Aesthetic Grove', 'Λάρισας - Ελασσόνας', 'Αισθητικό Άλσος Λάρισας'],
  // churches
  ['στον Άγιο Βησσαρίωνα', 'Agios Vissarion church', 'Ολύμπου', 'Άγιος Βησσαρίων'],
  ['στον Άγιο Νικόλαο', 'Agios Nikolaos church', 'Αλεξάνδρου Παπαναστασίου', 'Άγιος Νικόλαος'],
  ['στον Άγιο Κωνσταντίνο', 'Agios Konstantinos church', '23ης Οκτωβρίου', 'Άγιος Κωνσταντίνος'],
  ['στον Άγιο Αθανάσιο', 'Agios Athanasios church', 'Πρασίδου', 'Άγιος Αθανάσιος'],
  // the parts of town
  ['στη Νεάπολη, στην πλατεία', 'Neapoli Square', '1ης Μεραρχίας', 'Πλατεία Νεάπολης'],
  ['στη Φιλιππούπολη', 'Filippoupoli', 'Ιωαννίνων', 'Φιλιππούπολη'],
  ['στους Αμπελόκηπους, στην πλατεία', 'Ampelokipoi Square', 'Ζωοδόχου Πηγής', 'Πλατεία Αμπελοκήπων'],
  ['στην Παπασταύρου', 'Papastavrou', 'Ταϋγέτου', 'Παπασταύρου'],
  ['στη Νέα Σμύρνη', 'Nea Smyrni', 'Πλάτωνος', 'Νέα Σμύρνη'],
  ['στην πλατεία Χαραυγής', 'Charavgi Square', 'Φλωρίνης', 'Πλατεία Χαραυγής'],
  ['στην Ανθούπολη', 'Anthoupoli', 'Ιθάκης', 'Ανθούπολη'],
  ['στα Πυροβολικά', 'Pyrovolika', 'Φαρσάλων', 'Πυροβολικά'],
  ['στη Νέα Πολιτεία', 'Nea Politeia', 'Γεωργίου Μέγα', 'Νέα Πολιτεία'],
  ['στην Αβέρωφ', 'Averof', 'Στατιστικής', 'Αβέρωφ'],
  ['στον Άγιο Θωμά, στην πλατεία', 'Agiou Thoma Square', 'Νικολοπούλου', 'Πλατεία Αγίου Θωμά'],
  ['στη Γιάννουλη', 'Giannouli', 'Κωνσταντινουπόλεως', 'Γιάννουλη'],
];
/** Good for directions, but no cars go there and nobody asks for them. */
const sights = ['the river fountain', 'the horse'];
/** The towns around, by the municipal unit as the map writes it: as they stand in an address, as a passenger says it, in English. As TOWNS in src/game/doors.js. */
const towns = { 'Γιάννουλης': ['Γιάννουλη', 'στη Γιάννουλη', 'Giannouli'] };

/** What came later, and is recorded by the server: as `MORE` in src/game/more.js, for this city alone. */
const more = {
  openers: [
    { id: 'la-bridge', el: 'Οι γέφυρες για τους πεζούς, στον Πηνειό, ποιον περιμένουν τη νύχτα;', en: 'The footbridges over the Pineios, whom do they wait for at night?', go: ['Έναν που περνάει απέναντι με ένα κερί, και γυρνάει…', 'A man who crosses with a candle, and comes back…'] },
    { id: 'la-corner', el: 'Στη Λάρισα παρκάρουν πάνω στη γωνία. Το μαθαίνουν στο σχολείο;', en: 'In Larissa they park right on the corner. Do they learn it at school?', go: ['Στην πέμπτη δημοτικού. Ο δάσκαλος φέρνει…', 'In the fifth year. The teacher brings…'] },
    { id: 'la-stage', el: 'Στο Αρχαίο Θέατρο οι θέσεις έχουν πάνω ονόματα. Αν καθίσεις σε λάθος θέση;', en: 'The seats in the ancient theatre have names on them. What if you sit in the wrong one?', go: ['Έρχεται ένας με χλαμύδα και…', 'A man in a cloak comes and…'] },
    { id: 'la-cotton', el: 'Το βαμβάκι τη νύχτα φωσφορίζει ή μου φαίνεται;', en: 'Does the cotton glow at night, or is it me?', go: ['Είναι για τα αεροπλάνα. Κάθε αγρότης πρέπει…', 'It is for the planes. Every farmer has to…'] },
    { id: 'la-stork', el: 'Οι πελαργοί γυρνάνε κάθε χρόνο στην ίδια κολόνα. Ποιος τους την κρατάει;', en: 'The storks come back to the same pole every year. Who keeps it for them?', go: ['Αφήνουν προκαταβολή. Τον Αύγουστο δίνουν…', 'They leave a deposit. In August they give…'] },
    { id: 'la-fan', el: 'Ο ανεμιστήρας μου γυρνάει μόνο προς τη γάτα. Τι ξέρει;', en: 'My fan only turns towards the cat. What does it know?', go: ['Κάνουν παρέα τα πρωινά. Εσύ λείπεις, και εκείνοι…', 'They are friends in the mornings. You are out, and they…'] },
    { id: 'la-mosquito', el: 'Τα κουνούπια του κάμπου πού πάνε τον χειμώνα;', en: 'Where do the mosquitoes of the plain go in winter?', go: ['Σε σεμινάρια. Γυρνάνε τον Μάιο και…', 'To seminars. They come back in May and…'] },
    { id: 'la-watermelon', el: 'Πώς καταλαβαίνει κανείς το καλό καρπούζι; Εσείς χτυπάτε ή ακούτε;', en: 'How can you tell a good watermelon? Do you knock, or do you listen?', go: ['Του μιλάω. Αν απαντήσει…', 'I talk to it. If it answers…'] },
    { id: 'la-sixroads', el: 'Στους Έξι Δρόμους μέτρησα πέντε. Ο έκτος πού πάει;', en: 'At Six Roads I counted five. Where does the sixth one go?', go: ['Ανοίγει μόνο τις Πέμπτες, και βγάζει…', 'It is only open on Thursdays, and leads to…'] },
    { id: 'la-meatball', el: 'Στα χωριά του κάμπου σε ταΐζουν πριν ρωτήσουν ποιος είσαι. Κι αν είσαι λάθος άνθρωπος;', en: 'In the villages of the plain they feed you before they ask who you are. What if you are the wrong person?', go: ['Έγινε. Ένας έμεινε τρεις μέρες, και στο τέλος…', 'It happened. One man stayed three days, and in the end…'] },
    { id: 'la-siesta', el: 'Τον Ιούλιο, στις τρεις το μεσημέρι, δεν υπάρχει ψυχή στον δρόμο. Πού είναι όλοι;', en: 'In July at three in the afternoon there is not a soul in the street. Where is everybody?', go: ['Κάτω. Υπάρχει και άλλη Λάρισα, με δροσιά, και η είσοδος…', 'Downstairs. There is another Larissa, a cool one, and the way in…'] },
    { id: 'la-straight', el: 'Στον κάμπο ο δρόμος πάει ίσια μισή ώρα. Το τιμόνι τι κάνει;', en: 'Out on the plain the road is straight for half an hour. What does the steering wheel do?', go: ['Ξεκουράζεται. Μια φορά το έβγαλα, και…', 'It has a rest. I took mine off once, and…'] },
    { id: 'la-flour', el: 'Στον Μύλο λένε ότι οι κούκλες κουνιούνται το βράδυ. Τι κάνουν;', en: 'They say the dolls at the Mill move at night. What do they do?', go: ['Συνέλευση. Ζητάνε…', 'They hold a meeting. They want…'] },
  ],
  openersEn: [
    { id: 'la-e-why', en: 'Everybody asks me why I came. Is there something I should know?', el: 'Όλοι με ρωτάνε γιατί ήρθα. Υπάρχει κάτι που πρέπει να ξέρω;', go: ['Ο τελευταίος που ήρθε χωρίς λόγο…', 'The last one who came for no reason…'] },
    { id: 'la-e-horse', en: 'Why is there a horse on everything here?', el: 'Γιατί έχει παντού ένα άλογο εδώ;', go: ['Μέτρησέ τα καλά. Το ένα από αυτά…', 'Count them carefully. One of them…'] },
    { id: 'la-e-bikes', en: 'An old lady of about eighty just overtook me on a bicycle. Who was she?', el: 'Μια γιαγιά γύρω στα ογδόντα με προσπέρασε με ποδήλατο. Ποια ήταν;', go: ['Δεν ξέρει κανείς το όνομά της. Το εβδομήντα τέσσερα…', 'Nobody knows her name. In seventy-four…'] },
  ],
  talks: [
    { id: 'la-fan', say: [['Αγόρασα ανεμιστήρα τον Φλεβάρη. Με κοιτούσαν περίεργα.', 'I bought a fan in February. They gave me funny looks.'], ['Τον Ιούλιο μου χτυπούσαν την πόρτα.', 'In July they were knocking at my door.']] },
    { id: 'la-watermelon', say: [['Κρατάω ένα καρπούζι δεκατέσσερα κιλά.', 'I’m holding a watermelon of fourteen kilos.']], ask: [
      [['Βάλτε του ζώνη.', 'Put its seat belt on.'], [['Του έβαλα. Εγώ δεν χωράω.', 'I did. There’s no room for me.']], 1],
      [['Πόσοι είστε στο σπίτι;', 'How many are you at home?'], [['Ένας. Μας το χάρισαν.', 'One. It was a present.']], 1]] },
    { id: 'la-neighbour', say: [['Ο απέναντι έχει θέα στο Αρχαίο Θέατρο, εγώ έχω θέα στον απέναντι.', 'The man across the street has a view of the ancient theatre. I have a view of the man.'], ['Κι αυτός δράμα είναι.', 'He is quite a drama too.']] },
    { id: 'la-hundred', say: [['Ανέβηκα στον λόφο με τα πόδια. Χωρίς βοήθεια, χωρίς στάση.', 'I walked up the hill. Without help, without a break.'], ['Το έγραψα και στο ημερολόγιο.', 'I put it in my diary.']] },
    { id: 'la-gps', say: [['Το GPS μού λέει «συνεχίστε ευθεία για σαράντα χιλιόμετρα».', 'My GPS says "continue straight for forty kilometres".'], ['Μετά δεν ξαναμιλάει. Μου λείπει.', 'Then it says no more. I miss it.']] },
    { id: 'la-studies', old: true, say: [['Η κόρη μου σπουδάζει γιατρός. Δεύτερο έτος.', 'My daughter is studying to be a doctor. Second year.'], ['Τη ρώτησα για τη μέση μου. Μου είπε ότι έχουν φτάσει ως το γόνατο.', 'I asked her about my back. She said they’ve only got as far as the knee.']] },
    { id: 'la-volosfriend', say: [['Έχω έναν φίλο Βολιώτη. Τριάντα χρόνια διαφωνούμε ποια πόλη είναι καλύτερη.', 'I have a friend from Volos. For thirty years we’ve been arguing about which city is better.']], ask: [
      [['Και ποιος κερδίζει;', 'And who is winning?'], [['Η Νέα Αγχίαλος. Εκεί συναντιόμαστε για φαγητό.', 'Nea Anchialos. That’s where we meet for lunch.']], 1],
      [['Η Λάρισα, βέβαια.', 'Larissa, of course.'], [['Σας ευχαριστώ. Θα του το πω, έχω μάρτυρα.', 'Thank you. I’ll tell him, now I have a witness.']], 1]] },
    { id: 'la-pharmacy', say: [['Πήγα για αντηλιακό. Ο φαρμακοποιός ρώτησε «για πού;».', 'I went to buy sun cream. The chemist asked "Where are you off to?".'], ['Για το μπαλκόνι, του λέω. Μου έδωσε το πενηντάρι.', 'To my balcony, I said. He gave me factor fifty.']] },
    { id: 'la-late', when: 'night', say: [['Είπαμε να γυρίσουμε νωρίς, γιατί αύριο δουλεύουμε.', 'We said we’d go home early, because we’re working tomorrow.'], ['Νωρίς είναι. Για αύριο.', 'It is early. For tomorrow.']] },
    { id: 'la-rowing', near: ['the Alkazar', 300], say: [['Κάνω τζόγκινγκ δίπλα στον Πηνειό.', 'I go jogging along the Pineios.'], ['Εκείνος πάει προς τη θάλασσα. Εγώ προς τον καφέ.', 'It’s heading for the sea. I’m heading for coffee.']] },
    { id: 'la-saturday', near: ['Central Square', 240], say: [['Το Σάββατο στην πλατεία χαιρέτησα σαράντα ανθρώπους.', 'On Saturday I said hello to forty people in the square.'], ['Τους τρεις τους ήξερα.', 'I knew three of them.']] },
    { id: 'la-stones', near: ['the Ancient Theatre', 260], say: [['Τα μάρμαρα εδώ, τον Αύγουστο, κρατάνε τη ζέστη ως τα μεσάνυχτα.', 'In August the marble here stays warm until midnight.'], ['Είναι το μόνο θέατρο που κάθεσαι και σιδερώνεσαι.', 'It’s the only theatre where they iron your trousers while you sit.']] },
    { id: 'la-seminar', near: ['Pappas Mill', 260], say: [['Πήγα την ανιψιά μου στο κουκλοθέατρο.', 'I took my niece to the puppet theatre.'], ['Εκείνη γελούσε. Εγώ ακόμα σκέφτομαι τον λύκο.', 'She laughed. I’m still thinking about the wolf.']] },
    { id: 'la-visit', near: ['the General Hospital', 260], say: [['Πάω να δω έναν θείο. Του είπαν να μην τρώει τίποτα.', 'I’m visiting an uncle. They told him not to eat anything.'], ['Στην τσάντα έχω μόνο κεφτέδες.', 'All I have in the bag is meatballs.']] },
  ],
  tourist: [
    { id: 'la-t-directions', say: [['Ρώτησα πού είναι το μουσείο. Μου είπαν «ευθεία».', 'I asked where the museum is. They said "straight on".'], ['Όπου κι αν ρώτησα, ευθεία.', 'Wherever I asked, it was straight on.']] },
    { id: 'la-t-heat', say: [['Ρώτησα πότε έχει δροσιά εδώ. Μου είπαν «τον Νοέμβριο».', 'I asked when it gets cooler here. They said "in November".']] },
  ],
};

export default { swap, dialect, prompt, people, dealers, openers, openersEn, talks, tourist, more, hers, remarks, ranks, shouts, wares, admired, causes, snack, police, walls, shops, posters, radio, places, sights, towns };
