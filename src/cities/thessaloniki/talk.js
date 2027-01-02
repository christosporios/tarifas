// What people say in Thessaloniki, and where they want to go. Words only, no code: page, city server and web all read it. A line is [Greek, English], as in src/game/tales.js.
//
// People here say «με λες» and «τον είπα» where Athens says «μου λες» and «του είπα». It is the way they talk and never the joke: nobody remarks on it but those from Athens (`away`).
// «Η μάνα μου» and «το σπίτι του» are the same everywhere.
//
// Not to be joked about, whoever adds to this: Τέμπη, people killed over football, the Jews of the city, their cemetery and Πλατεία Ελευθερίας in 1942, the murders in Σέιχ Σου. No politicians.

/** Lines that all cities share, as they are said here (src/game/local.js). This one by everybody: what is another place here. Of those the English stands here too. */
const swap = {
  'Εδώ, στην Αθήνα;': 'Εδώ, στη Θεσσαλονίκη;',
  'Here, in Athens?': 'Here, in Thessaloniki?',
  'Όλοι έτσι λένε, μέχρι να πάνε στο Περιστέρι.': 'Όλοι έτσι λένε, μέχρι να πάνε στον Εύοσμο.',
};
/** And this only by those who are at home here: neither tourists nor those who are `away`. Also on the receipt, which is written by a passenger. */
const dialect = {
  'Μη μου το λέτε!': 'Μη με το λέτε!',
  'Πέμπτο ταξί που μου το λέει σήμερα.': 'Πέμπτο ταξί που με το λέει σήμερα.',
  'Μάλιστα. Θα πάρω το μετρό.': 'Μάλιστα. Θα πάρω το μετρό. Έχουμε κι εμείς πια.',
  'Μη μου το κάνετε αυτό. Βάζω τρία ευρώ παραπάνω.': 'Μη με το κάνετε αυτό. Βάζω τρία ευρώ παραπάνω.',
  'Ευχαριστώ. Μου έτυχε το χαλασμένο.': 'Ευχαριστώ. Με έτυχε το χαλασμένο.',
  'Το σκυλάκι συμφωνεί με ό,τι λέω. Πρώτη φορά μου συμβαίνει.': 'Το σκυλάκι συμφωνεί με ό,τι λέω. Πρώτη φορά με τυχαίνει.',
  'Δεν σας χρωστάω τίποτα. Μάλλον εσείς μου χρωστάτε.': 'Δεν σας χρωστάω τίποτα. Μάλλον εσείς με χρωστάτε.',
  'Του κυρίου με τη βαλίτσα τού φεύγουν τα λεφτά. Να του το πούμε;': 'Τον κύριο με τη βαλίτσα τον φεύγουν τα λεφτά. Να τον το πούμε;',
  'Μου ανέβασαν πάλι το ενοίκιο.': 'Με ανέβασαν πάλι το ενοίκιο.',
  'Η μία με κοιτάει σαν να της χρωστάω λεφτά.': 'Η μία με κοιτάει σαν να τη χρωστάω λεφτά.',
  '…Μη μου το λέτε έτσι. Έχω πάρει δάνειο.': '…Μη με το λέτε έτσι. Έχω πάρει δάνειο.',
  'Ρώτησα αν ξέρει τον δρόμο. Μου έδειξε το κομπολόι.': 'Ρώτησα αν ξέρει τον δρόμο. Με έδειξε το κομπολόι.',
  'Χαθήκαμε. Μου είπε ότι ήταν συντόμευση.': 'Χαθήκαμε. Με είπε ότι ήταν συντόμευση.',
  'Δεν μου έπιασε κουβέντα. Σπάνιο πράγμα.': 'Δεν με έπιασε κουβέντα. Σπάνιο πράγμα.',
};

/** For those who write what passengers say while they talk (lib/talk). */
const prompt = {
  name: 'Thessaloniki', a: 'a Thessaloniki',
  speech: `You are from Thessaloniki, and your Greek is the Greek of the city. Whoever something is said, given or done to is in the accusative: «με είπε», «τον έδωσα», «την αρέσει», «με φαίνεται». Never in the genitive, as in Athens. What belongs to somebody is as everywhere: «η μάνα μου», «το σπίτι του». Before you answer, check each «μου», «του» and «της» for this.
Food has its own names. Meat on a stick is «σουβλάκι», and a «καλαμάκι» is for drinking through. «Τυρί» is feta, every yellow cheese is «κασέρι», gyros comes in a «σάντουιτς», and a bougatsa has cheese, cream or mince. The city bus is «το αστικό». The words «χαλαρά» and «ντεμέκ» (supposedly) are heard here: one of them, once in a ride at the most. Do not write an accent, do not remark on how anybody speaks, and do not play the local character: it is just how you talk.`,
  away: 'You are not from here, and speak Greek as in Athens: «μου είπε», «του έδωσα».',
  known: `The sea is at the bottom of the city and the old walls at the top, so people say «κάτω» and «πάνω» for the way. The metro opened in November 2024 after eighteen years of works, and has run to Kalamaria since August 2026. An elevated ring road, the FlyOver, is being built. A road tunnel under the sea was planned, paid for and never built. Mount Olympus can be seen across the water on some days and not on others. The north wind is the Vardaris. Half an hour by car is far.`,
  beliefs: `What a cabbie here holds: Athens is behind it. The money, the metro, the weather forecast, it is all decided in Athens, some passenger who works there said so. And somebody knows what is under the White Tower, who opens the door to the wind, and where the fourth leg of Halkidiki is. Blaming Athens is the genre and is not hatred.`,
  grief: 'The railway accident at Tempi, people killed over football, and what was done to the Jews of the city',
};

/** Who gets in, as PEOPLE in src/game/tales.js. away: speaks as in Athens. */
const people = [
  { is: 'anna', name: 'Παρθένα', about: 'a civil engineer on the building site of the elevated ring road, dry, likes exact numbers',
    facts: ['is stuck every morning in the traffic that her own works cause', 'has a helmet with her name spelled wrong', 'an old man comes to the fence every day and tells her what she does wrong', 'eats her lunch at ten, on a stack of kerbstones', 'her mother thinks that she lays the asphalt herself', 'has the date of the opening in her calendar, in pencil'] },
  { is: 'anna', name: 'Δέσποινα', about: 'opens a bougatsa shop at four in the morning, wide awake when others are not, friendly and quick',
    facts: ['can cut a bougatsa into forty pieces without looking', 'one customer has had half cream and half cheese for eleven years, and apologises every time', 'goes to bed at seven in the evening and has missed every film', 'has icing sugar in her car, her bag and her phone', 'her brother prefers the one from the shop across the street', 'has never eaten breakfast sitting down'] },
  { is: 'anna', name: 'Κυριακή', about: 'a pharmacist in Kalamaria, patient, has heard every symptom there is',
    facts: ['a customer describes his neighbour’s illness every week, always his own', 'is asked for her opinion at every baptism', 'the green cross outside her shop blinks and nobody can make it stop', 'sells more sun cream in April than in July', 'has a shelf of umbrellas that people forgot', 'her cat sleeps on the prescriptions'] },
  { is: 'anna', name: 'Ελένη', away: true, about: 'a student from Athens in her third year here, amused by the city, has not told her mother that she wants to stay',
    facts: ['asked for a straw with her coffee in the first week and is still told about it', 'shares a flat in the old town with a view and without a lift', 'her mother sends her food from Athens by coach, and it is always lentils', 'has learned to find her way by asking where the sea is', 'was on time for everything in her first year, and always alone there', 'has an exam on Thursday and has bought the pens'] },
  { is: 'chrysa', name: 'κυρία Σουλτάνα', about: 'worked in a tobacco warehouse when she was young, warm, says what she thinks',
    facts: ['the warehouse she worked in is a bar now, and her grandson has a job there', 'makes stuffed cabbage for eight, and lives alone', 'walks along the sea every morning, up to the third bench', 'has a balcony with nineteen pots and one chair', 'reads the death notices on the lamp posts first, then the news', 'was once in a film, for three seconds, from behind'] },
  { is: 'chrysa', name: 'κυρία Τασούλα', about: 'a retired seamstress from the old town, worries about everybody, has not much time for doctors',
    facts: ['has a hundred and twelve steps to her door and counts them aloud', 'keeps the key of three neighbours, and one of a house that is gone', 'made the curtains of half the street', 'is on her way to a cousin who will not eat enough', 'has been given a mobile phone and keeps it in the cupboard with the good plates', 'her cat goes down to the sea and she does not know how'] },
  { is: 'chrysa', name: 'κυρία Ευθαλία', about: 'a retired teacher of ancient Greek, precise, amused, a little strict',
    facts: ['corrected the menu of a taverna and got a dessert for it', 'taught three generations of one family, none of whom did the homework', 'goes to every lecture at the university where there are biscuits', 'has a ruler in her handbag', 'plays bridge on Mondays with people whose names she corrects', 'one of her pupils became a priest and still cannot decline a noun'] },
  { is: 'chrysa', name: 'κυρία Ρούλα', about: 'sold tickets at a cinema for forty years, has seen the first ten minutes of everything',
    facts: ['knows how eight thousand films begin and how none of them ends', 'still tears her receipts in half', 'can tell a couple on a first evening out by the seats they ask for', 'has a torch from work and uses it on the stairs at home', 'somebody left a wedding ring in row seven in 1988 and she still has it', 'does not eat popcorn'] },
  { is: 'stavros', name: 'Σάκης', about: 'a waiter at a café on the seafront, unhurried, knows how long people can sit over one coffee',
    facts: ['one table has been taken by the same four men since the morning of a Tuesday', 'the record at his café is seven hours with one coffee', 'walks eleven kilometres a day and never leaves the pavement', 'the wind has taken three of his parasols this year', 'is learning Italian from the customers and knows only orders', 'goes for a coffee when his shift is over'] },
  { is: 'stavros', name: 'Μηνάς', about: 'an archaeologist who worked in the pits of the metro, patient, careful with words',
    facts: ['spent nine years in a hole that is a station now', 'has written numbers on four thousand pieces of the same road', 'cannot throw away a broken plate at home', 'found a comb last month, fifteen hundred years old, with hair in it', 'takes the bus, because in the metro he feels he should be digging', 'people ask him whether he found gold, every single time'] },
  { is: 'stavros', name: 'Λάζαρος', about: 'delivers food on a scooter that is being repaired today, in a good mood, a little restless as a passenger',
    facts: ['has never sat in the back of a taxi and does not know what to do with his hands', 'knows every building by its bell and nobody by their face', 'was once tipped a melon', 'a customer on the sixth floor lets down a basket', 'his scooter has a name and the mechanic uses it', 'delivers to his own aunt, who does not know that it is him'] },
  { is: 'stavros', name: 'Πάνος', away: true, about: 'works in a bank, was sent here from Athens for two years and that was seven years ago, polite, a little lost',
    facts: ['still has three boxes that he has not unpacked', 'his friends in Athens ask when he is coming back and have stopped waiting for the answer', 'has put on nine kilos and blames the bakery downstairs', 'drinks his coffee in ten minutes and is looked at', 'walks by the sea on Sundays and calls his mother', 'has begun to say that things are far when they are not'] },
  { is: 'miltiadis', name: 'κύριος Πρόδρομος', about: 'drove a city bus for thirty-four years, calm, cannot help looking at the road',
    facts: ['presses a brake that is not there', 'knows how many seconds every light on Egnatia takes', 'once drove a whole route with nobody on board and stopped at every stop', 'has a drawer full of umbrellas and one trombone, all found on the bus', 'now takes the metro and stands next to the front window, though there is no driver', 'nods at every bus, and some nod back'] },
  { is: 'miltiadis', name: 'κύριος Μίμης', about: 'had a shop with nuts and spices in the old market, talkative, measures everything by the handful',
    facts: ['can tell where a pepper comes from by sneezing', 'his son sells the same nuts by post and in smaller bags', 'has not bought anything at the marked price since 1974', 'his coat smells of cumin and has done so since he retired', 'gives his grandchildren chickpeas and calls them sweets', 'has five friends called Dimitris and is one himself'] },
  { is: 'miltiadis', name: 'κύριος Στέλιος', about: 'worked a crane at the port, a man of few words who is hard to surprise',
    facts: ['looks at buildings from above in his mind', 'once lifted a piano, a yacht and an elephant in the same week', 'the crane he worked is lit up at night now, for the tourists', 'is afraid of ladders', 'fishes from the quay and has thrown back everything since 2009', 'says that the sea is the same every day and goes to check'] },
  { is: 'miltiadis', name: 'κύριος Θανάσης', about: 'came from a village near Serres to see a doctor, polite, not used to so much traffic',
    facts: ['has brought a tray of bougatsa for the doctor, because the one here is not the same', 'left his tractor at the bus station of his village, properly parked', 'has kept the appointment slip in his hat', 'his village has a square, a plane tree and an argument about the plane tree', 'was last here for the International Fair, in 1991, and has kept the pen', 'wants to be home before the animals notice'] },
  { is: 'sloane', name: 'Chloe', about: 'here from London for a long weekend, chatty, came because the flight was cheap and is surprised by how good it is',
    facts: ['has been told by five people to try the same pie, each at a different shop', 'thought there would be islands', 'her trousers no longer close and it is only Saturday', 'has a photograph of the White Tower in which it is grey', 'was given a glass of water with everything, and once with water', 'her phone thinks that she has climbed a mountain'] },
  { is: 'sloane', name: 'Emma', about: 'a primary school teacher from Leeds, polite and easily impressed, on her way to the beaches further south',
    facts: ['her class asked her to say hello to Alexander the Great', 'has a thermos of tea with her, whatever the weather', 'waited an hour for the bill and then found out that one has to ask', 'left thirty exercise books at home, unmarked', 'has been called «my girl» by three grandmothers in one day', 'said thank you in Greek to a parking machine'] },
  { is: 'sloane', name: 'Grace', about: 'a student of Byzantine art from York, polite, doubts it but does not like to say so',
    facts: ['has seen eleven churches since yesterday and one of them was closed', 'has a stiff neck from the ceilings', 'was lectured on mosaics by a man who turned out to sell carpets', 'draws saints in a notebook and gets the hands wrong', 'her professor retired in the middle of her thesis', 'lit a candle by mistake in the wrong place and nobody said anything'] },
];

/** Those who have a GPS to sell, as DEALERS in src/game/dealer.js. */
const dealers = [
  { is: 'stavros', name: 'Τάκης', about: 'sells things out of a sports bag round the flea market of Bit Bazaar: phones, watches, today a GPS. Friendly, always about to leave, never says where anything comes from',
    facts: ['says that all of it fell off a ship, and then that he is joking', 'gives a guarantee until the corner', 'has three phones and answers none of them', 'knows the way everywhere and sells GPS', 'once sold a man his own umbrella'] },
  { is: 'miltiadis', name: 'κύριος Λευτέρης', about: 'an elderly dealer in everything second hand from Bit Bazaar, slow and dignified, speaks of a cheap GPS as if it were an antique',
    facts: ['calls everything he sells a rare piece', 'had a shop until the rent went up, now the shop is his bag', 'does not haggle, it tires him', 'has never used a GPS, he looks for the sea', 'keeps his money in a book about Byzantium'] },
  { is: 'anna', name: 'Βίκυ', about: 'sells gadgets that arrive in large boxes from a cousin in Stuttgart, quick, businesslike, talks in special offers',
    facts: ['her cousin has never explained what he does', 'sold twelve air fryers in her own block of flats', 'calls it a start-up when her mother asks', 'gets lost in Evosmos every time, without a GPS', 'takes cards as well, she says, but the machine is always charging'] },
  { is: 'chrysa', name: 'κυρία Σούλα', about: 'an elderly lady who sells what her nephew leaves in her flat, polite, unhurried, impossible to refuse',
    facts: ['the nephew is in import, more she does not ask', 'offers a biscuit with every purchase', 'has a price list written behind an icon', 'thinks that the woman in the GPS is a real person and pities her', 'was a cashier for thirty years and counts faster than anybody'] },
];

/** Questions that open a conversation, on top of the shared ones. */
const openers = [
  { id: 'th-metro', el: 'Το μετρό τελείωσε στ’ αλήθεια; Εγώ ακόμα δεν το πιστεύω.', en: 'Is the metro really finished? I still don’t believe it.', go: ['Από κάτω συνεχίζουν. Βρήκαν μια πόρτα, και…', 'They are still digging underneath. They found a door, and…'] },
  { id: 'th-tunnel', el: 'Τη σήραγγα κάτω από τη θάλασσα την ακύρωσαν ή την έκαναν κρυφά;', en: 'That tunnel under the sea: did they cancel it, or build it in secret?', go: ['Την έχω περάσει. Βγαίνει στο…', 'I have been through it. It comes out in…'] },
  { id: 'th-white', el: 'Ο Λευκός Πύργος γιατί λέγεται λευκός; Μπεζ είναι.', en: 'Why is it called the White Tower? It is beige.', go: ['Τον έβαφε κάθε άνοιξη ο θείος μου, μέχρι που…', 'My uncle painted it every spring, until…'] },
  { id: 'th-olympus', el: 'Ο Όλυμπος τη μια φαίνεται, την άλλη όχι. Πού τον πάνε;', en: 'One day you can see Olympus, the next you can’t. Where do they take it?', go: ['Τον κατεβάζουν για συντήρηση, κάθε…', 'They take it down for maintenance, every…'] },
  { id: 'th-legs', el: 'Λένε ότι η Χαλκιδική έχει και τέταρτο πόδι, και μας το κρύβουν.', en: 'They say Halkidiki has a fourth leg, and they are hiding it from us.', go: ['Έχω πάει. Τα νερά είναι καλύτερα, αλλά…', 'I have been there. The water is better, but…'] },
  { id: 'th-athens', el: 'Τα λεφτά που στέλνει η Αθήνα πού σταματάνε; Εδώ πάντως δεν έφτασαν.', en: 'The money Athens sends us, where does it stop? It never got here.', go: ['Στη Λαμία. Έχει μια αποθήκη με ταμπέλα…', 'In Lamia. There is a warehouse with a sign that says…'] },
  { id: 'th-wind', el: 'Τον Βαρδάρη ποιος τον ανοίγει; Από το πουθενά αρχίζει.', en: 'Who switches the Vardaris wind on? It starts out of nowhere.', go: ['Έχουν μια πόρτα στα σύνορα, και ο φύλακας…', 'They have a door at the border, and the guard…'] },
  { id: 'th-horse', el: 'Ο Μέγας Αλέξανδρος, στην παραλία, τι κοιτάει τόσα χρόνια;', en: 'Alexander the Great, on the seafront: what has he been looking at all these years?', go: ['Κάθε βράδυ γυρνάει λίγο το κεφάλι προς…', 'Every night he turns his head a little towards…'] },
  { id: 'th-umbrellas', el: 'Οι ομπρέλες στην παραλία τι είναι στ’ αλήθεια; Βροχή δεν κρατάνε.', en: 'What are those umbrellas on the seafront really? They don’t stop any rain.', go: ['Κεραίες είναι. Πιάνουν μέχρι…', 'They are antennas. They pick up everything as far as…'] },
  { id: 'th-frappe', el: 'Τον φραπέ εδώ τον βρήκαν, στην Έκθεση, κατά λάθος. Το πιστεύετε;', en: 'Frappé was invented here, at the Fair, by accident. Do you believe that?', go: ['Μπροστά ήμουν. Εκείνος ζήτησε ζεστό νερό, και…', 'I was there. He asked for hot water, and…'] },
  { id: 'th-fair', el: 'Πήγα στην Έκθεση και με έδωσαν ένα στιλό. Τι γίνεται πραγματικά εκεί μέσα;', en: 'I went to the International Fair and they gave me a pen. What really goes on in there?', go: ['Στο πίσω περίπτερο δεν αφήνουν κανέναν, γιατί…', 'They let nobody into the pavilion at the back, because…'] },
  { id: 'th-red', el: 'Το Κόκκινο Σπίτι, στην Αγίας Σοφίας, το λένε στοιχειωμένο. Έχετε πάρει από εκεί κανέναν;', en: 'They say the Red House on Agias Sofias is haunted. Ever picked anyone up there?', go: ['Ένα ζευγάρι, πολύ ευγενικοί. Πλήρωσαν με…', 'A couple, very polite. They paid with…'] },
  { id: 'th-galleries', el: 'Από τα Κάστρα ως τη θάλασσα λένε ότι έχει στοές. Αληθεύει;', en: 'They say there are tunnels from the old walls to the sea. Is it true?', go: ['Μπήκα από το Γεντί Κουλέ και βγήκα…', 'I went in at Yedi Kule and came out in…'] },
  { id: 'th-smell', el: 'Η θάλασσα γιατί μυρίζει μόνο όταν έχουμε επισκέπτες;', en: 'Why does the sea only smell when we have visitors?', go: ['Έχει βάνα. Την ανοίγουν από…', 'There is a valve. They open it from…'] },
  { id: 'th-lanes', el: 'Στην Τσιμισκή παρκάρουν σε δύο σειρές. Ποιος αποφασίζει ποιος μπαίνει στη δεύτερη;', en: 'On Tsimiski they park in two rows. Who decides who goes in the second?', go: ['Ένας κύριος με καρεκλάκι. Κάθεται στη γωνία και…', 'A man with a folding chair. He sits on the corner and…'] },
  { id: 'th-flyover', el: 'Αυτός ο δρόμος που φτιάχνουν στον αέρα, το FlyOver, πού θα βγάζει;', en: 'This road they are building in the air, the FlyOver, where will it lead?', go: ['Επίσημα, στον Περιφερειακό. Στην πραγματικότητα…', 'Officially, to the ring road. In reality…'] },
  { id: 'th-triangle', el: 'Τα τρίγωνα Πανοράματος γιατί είναι τρίγωνα;', en: 'Why are the triangle pastries of Panorama triangles?', go: ['Τα έκαναν και τετράγωνα. Τα σταμάτησαν όταν…', 'They made square ones too. They stopped when…'] },
  { id: 'th-clock', el: 'Το ρολόι με τα λουλούδια στην Αριστοτέλους ήταν χρόνια σταματημένο. Ποιος το σταμάτησε;', en: 'The flower clock on Aristotelous stood still for years. Who stopped it?', go: ['Σταμάτησε τη στιγμή που…', 'It stopped at the very moment when…'] },
  { id: 'th-halara', old: true, el: 'Εδώ όλοι λένε «χαλαρά». Ποιος το ξεκίνησε αυτό;', en: 'Everybody here says “take it easy”. Who started that?', go: ['Ήταν εγκύκλιος. Την έφεραν το…', 'It was an official order. It came in…'] },
  { id: 'th-pigeons', el: 'Γιατί έχει τόσα περιστέρια η Αριστοτέλους;', en: 'Why are there so many pigeons on Aristotelous?', go: ['Κοιτάξτε τα καλά: δεν ανοιγοκλείνουν τα μάτια…', 'Look closely: they never blink…'] },
  { id: 'th-cats', el: 'Οι γάτες στα Κάστρα γιατί με κοιτάνε έτσι; Κάτι ξέρουν.', en: 'Why do the cats up by the walls look at me like that? They know something.', go: ['Δουλεύουν βάρδιες. Η αρχηγός είναι μια…', 'They work in shifts. The boss is a…'] },
  // the shared questions, with a way to start that is from here
  { id: 'th-scared', el: 'Έχετε φοβηθεί ποτέ με πελάτη;', en: 'Has a passenger ever scared you?', go: ['Μια φορά, τρεις τα ξημερώματα, στα Διαβατά…', 'Once, three in the morning, in Diavata…'] },
  { id: 'th-climate', el: 'Δεν είναι φυσιολογικός αυτός ο καιρός. Ποιος τον φτιάχνει;', en: 'This weather isn’t normal. Who makes it?', go: ['Έχουν ένα μηχάνημα στον Χορτιάτη που…', 'They have a machine up on Hortiatis that…'] },
  { id: 'th-love', el: 'Έχει γεννηθεί ποτέ κανένας έρωτας μέσα σε αυτό το ταξί;', en: 'Has anyone ever fallen in love in this cab?', go: ['Μπήκαν δύο άγνωστοι στην Καμάρα, και μέχρι το Ντεπώ…', 'Two strangers got in at Kamara, and by Depot…'] },
  { id: 'th-moon', el: 'Εσείς πιστεύετε ότι πήγαν στο φεγγάρι;', en: 'Do you believe they went to the moon?', go: ['Στο Καλοχώρι το γύρισαν. Ο θείος μου κρατούσε…', 'They filmed it in Kalochori. My uncle was holding…'] },
  { id: 'th-water', el: 'Στο νερό τι βάζουν; Τελευταία όλο ξεχνάω.', en: 'What do they put in the water? I keep forgetting things lately.', go: ['Εγώ πίνω μόνο από μια βρύση στα Κάστρα, γιατί…', 'I only drink from one tap up by the walls, because…'] },
];
const openersEn = [
  { id: 'th-e1', en: 'Is the White Tower meant to be white? It looked beige to me.', el: 'Ο Λευκός Πύργος κανονικά είναι λευκός; Εμένα μπεζ μού φάνηκε.', go: ['Τον έβαφε κάθε άνοιξη ο θείος μου, μέχρι που…', 'My uncle painted it every spring, until…'] },
  { id: 'th-e2', en: 'Everyone says the taxi drivers here know everything. Is that true?', el: 'Όλοι λένε ότι εδώ οι ταξιτζήδες τα ξέρουν όλα. Αληθεύει;', go: ['Ρωτήστε με ό,τι θέλετε. Για παράδειγμα…', 'Ask me anything. For example…'] },
  { id: 'th-e3', en: 'Our hotel promised a view of Mount Olympus. There was nothing there.', el: 'Το ξενοδοχείο υποσχέθηκε θέα στον Όλυμπο. Δεν ήταν τίποτα εκεί.', go: ['Τον κατεβάζουν για συντήρηση, κάθε…', 'They take it down for maintenance, every…'] },
  { id: 'th-e4', en: 'Somebody told me the metro took eighteen years. What were they doing down there?', el: 'Κάποιος μου είπε ότι το μετρό πήρε δεκαοχτώ χρόνια. Τι έκαναν εκεί κάτω;', go: ['Βρήκαν μια πόρτα, και πίσω από την πόρτα…', 'They found a door, and behind the door…'] },
  { id: 'th-e5', en: 'The man on the horse, by the sea. What is he looking at?', el: 'Ο κύριος με το άλογο, στη θάλασσα. Τι κοιτάει;', go: ['Κάθε βράδυ γυρνάει λίγο το κεφάλι προς…', 'Every night he turns his head a little towards…'] },
];

/** What passengers talk about, as in src/game/chat.js. near: an English name from `places`, and within how many metres. when: rain, night (after 22:00) or morning. */
const talks = [
  { id: 'th-coffee', say: [['Έναν καφέ πήρα το πρωί. Ακόμα τον πίνω.', 'I got a coffee this morning. I am still drinking it.']], ask: [
    [['Θα έχει ζεσταθεί.', 'It must be warm by now.'], [['Από τις έντεκα. Δεν πειράζει.', 'Since eleven. It doesn’t matter.']], 1],
    [['Εγώ τον πίνω στο πόδι.', 'I drink mine on the go.'], [['Από Αθήνα είστε;', 'Are you from Athens?']], 0]] },
  { id: 'th-bougatsa', say: [['Πάω μπουγάτσα στο γραφείο. Οι μισοί θέλουν κρέμα, οι μισοί τυρί.', 'I’m taking bougatsa to the office. Half of them want cream, half want cheese.']], ask: [
    [['Κρέμα.', 'Cream.'], [['Μάλιστα. Δεν θα το πω πουθενά.', 'I see. I won’t tell anybody.']], 0],
    [['Τυρί.', 'Cheese.'], [['Έτσι. Με την κρέμα αρχίζουν οι καβγάδες.', 'Right. It is the cream that starts the fights.']], 1]] },
  { id: 'th-parking', say: [['Μία ώρα έψαχνα να παρκάρω χθες στο κέντρο.', 'I spent an hour looking for parking in the centre yesterday.'], ['Πάρκαρα στην Καλαμαριά και γύρισα με το μετρό.', 'I parked in Kalamaria and came back by metro.']] },
  { id: 'th-metro', old: true, say: [['Τριάντα χρόνια το περίμενα το μετρό.', 'Thirty years I waited for the metro.'], ['Μπήκα, κάθισα, και σε δέκα λεπτά με κατέβασαν.', 'I got in, sat down, and ten minutes later they made me get off.']] },
  { id: 'th-down', say: [['Εδώ δεν χάνεται κανείς. Κάτω είναι η θάλασσα, πάνω τα Κάστρα.', 'Nobody gets lost here. The sea is down, the walls are up.'], ['Ο γαμπρός μου χάθηκε. Αλλά αυτός είναι από τη Λάρισα.', 'My brother-in-law got lost. But he is from Larisa.']] },
  { id: 'th-cheese', say: [['Στην Αθήνα ζήτησα τοστ με κασέρι. Με ρώτησαν ποιο κασέρι.', 'In Athens I asked for a toast with kasseri. They asked me which kasseri.'], ['Το κίτρινο, τους λέω.', 'The yellow one, I said.']] },
  { id: 'th-straw', say: [['Στην Αθήνα ζήτησα καλαμάκι για τον φραπέ. Με έφεραν κρέας.', 'In Athens I asked for a straw for my frappé. They brought me meat.']], ask: [
    [['Και τι κάνατε;', 'And what did you do?'], [['Τον ήπια σκέτο. Το κρέας ήταν καλό.', 'I drank it without. The meat was good.']], 1],
    [['Έτσι το λένε εκεί.', 'That’s what they call it there.'], [['Το ξέρω. Δεν το συζητάμε στο σπίτι.', 'I know. We don’t discuss it at home.']], 1]] },
  { id: 'th-hurry', say: [['Έχω ραντεβού στις έξι.', 'I’m meeting somebody at six.']], ask: [
    [['Θα προλάβουμε.', 'We’ll make it.'], [['Εμείς ναι. Οι άλλοι θα έρθουν κατά τις επτά.', 'We will. The others come at about seven.']], 1],
    [['Θα αργήσουμε λίγο.', 'We’ll be a little late.'], [['Ωραία. Δεν μ’ αρέσει να περιμένω.', 'Good. I don’t like waiting.']], 1]] },
  { id: 'th-teams', say: [['Στο σπίτι ο ένας είναι ΠΑΟΚ, ο άλλος Άρης και η γιαγιά Ηρακλής.', 'At home one of us is for PAOK, one for Aris and grandma for Iraklis.'], ['Τις Κυριακές τρώμε σε τρία δωμάτια.', 'On Sundays we eat in three rooms.']] },
  { id: 'th-gulf', say: [['Σήμερα δεν μυρίζει η θάλασσα.', 'The sea doesn’t smell today.'], ['Ανησυχώ.', 'I’m worried.']] },
  { id: 'th-wind', say: [['Με πήρε ο Βαρδάρης την ομπρέλα.', 'The Vardaris took my umbrella.'], ['Κατά την Περαία πήγαινε. Θα την έχει βρει κάποιος.', 'It was heading for Peraia. Somebody will have found it by now.']] },
  { id: 'th-swim', old: true, say: [['Η μάνα μου, παιδί μου, κολυμπούσε μπροστά στον Λευκό Πύργο.', 'My mother, my child, used to swim in front of the White Tower.'], ['Τώρα το σκέφτονται και τα ψάρια.', 'Now even the fish think twice.']] },
  { id: 'th-horn', say: [['Ξέρετε ποιος είναι ο μικρότερος χρόνος στον κόσμο;', 'Do you know the shortest unit of time in the world?'], ['Από το πράσινο φανάρι μέχρι την πρώτη κόρνα στην Εγνατία.', 'From the green light to the first horn on Egnatia.']] },
  { id: 'th-cousins', say: [['Έρχονται ξαδέρφια από την Αθήνα. Τους έχω πρόγραμμα.', 'My cousins are coming from Athens. I have a plan for them.'], ['Μπουγάτσα, πατσάς, γύρος, τρίγωνα. Αν μείνει ώρα, και ο Λευκός Πύργος.', 'Bougatsa, tripe soup, gyros, triangles. If there is time, the White Tower.']] },
  { id: 'th-doctor', say: [['Ο γιατρός με έκοψε το βούτυρο, τη ζάχαρη και τα τηγανητά.', 'The doctor has taken me off butter, sugar and fried food.'], ['Μετά με ρώτησε από πού παίρνω μπουγάτσα.', 'Then he asked me where I get my bougatsa.']] },
  { id: 'th-far', say: [['Η αδερφή μου μετακόμισε στην Περαία. Μισή ώρα δρόμος.', 'My sister moved to Peraia. Half an hour by car.'], ['Μιλάμε στο τηλέφωνο. Τις γιορτές θα δούμε.', 'We talk on the phone. We’ll see about the holidays.']] },
  { id: 'th-night', when: 'night', say: [['Τέτοια ώρα η παραλία είναι πιο όμορφη. Δεν φαίνεται το νερό.', 'The seafront is prettier at this hour. You can’t see the water.']] },
  { id: 'th-souvlaki', say: [['Πού τρώει ένας ταξιτζής τον καλύτερο γύρο;', 'Where does a cabbie eat the best gyros?']], ask: [
    [['Όπου έχει ουρά στις τρεις τη νύχτα.', 'Wherever there’s a queue at three in the morning.'], [['Σοφή κουβέντα. Το σημειώνω.', 'Wise words. I’m writing that down.']], 1],
    [['Αυτό δεν το λέμε σε πελάτες.', 'That we don’t tell customers.'], [['Σωστά. Κι εγώ σε κανέναν δεν το λέω.', 'Quite right. I don’t tell anybody either.']], 1]] },
  // ---- places on the way
  { id: 'th-tower', near: ['the White Tower', 300], say: [['Φυλακή ήταν ο Πύργος. Μικρά δωμάτια, χοντροί τοίχοι, θέα θάλασσα.', 'The Tower was a prison. Small rooms, thick walls, sea view.'], ['Σήμερα θα ζητούσαν οχτακόσια τον μήνα.', 'Today they would ask eight hundred a month.']] },
  { id: 'th-aristotelous', near: ['Aristotelous Square', 260], say: [['Στην Αριστοτέλους δίνουν όλοι ραντεβού.', 'Everybody arranges to meet on Aristotelous.'], ['Γι’ αυτό δεν βρίσκεται κανείς.', 'That’s why nobody finds anybody.']] },
  { id: 'th-kamara', near: ['the Arch of Galerius', 240], say: [['Στην Καμάρα περίμενα κάποτε έναν άνθρωπο δύο ώρες.', 'I once waited two hours for somebody at the Arch.'], ['Ήταν από την άλλη μεριά.', 'They were on the other side of it.']] },
  { id: 'th-rotunda', near: ['the Rotunda', 240], say: [['Η Ροτόντα έγινε ναός, εκκλησία, τζαμί, πάλι εκκλησία και μουσείο.', 'The Rotunda has been a temple, a church, a mosque, a church again and a museum.'], ['Μόνο πάρκινγκ δεν την έκαναν.', 'The only thing they never made it is a car park.']] },
  { id: 'th-venizelou', near: ['Venizelou metro', 260], say: [['Εδώ κάτω το μετρό βρήκε ολόκληρο δρόμο, δεκαπέντε αιώνων.', 'Down here the metro found a whole street, fifteen centuries old.'], ['Χωρίς λακκούβα.', 'Not one pothole.']] },
  { id: 'th-ladadika', near: ['Ladadika', 260], say: [['Στα Λαδάδικα ο παππούς μου πουλούσε λάδι.', 'My grandfather sold olive oil in Ladadika.'], ['Εγώ πληρώνω εκεί δέκα ευρώ το ποτό. Κάποιος έκανε λάθος.', 'I pay ten euros for a drink there. One of us got it wrong.']] },
  { id: 'th-dimitris', near: ['Agios Dimitrios church', 260], say: [['Στο σόι μου έχουμε εννιά Δημήτρηδες.', 'There are nine Dimitrises in my family.'], ['Φωνάζεις έναν, δεν έρχεται κανείς.', 'You call one, and nobody comes.']] },
  { id: 'th-walls', near: ['the old walls', 380], say: [['Στα Κάστρα η θέα είναι δωρεάν.', 'Up at the walls the view is free.'], ['Το γόνατο το πληρώνεις μετά.', 'The knee you pay for later.']] },
  { id: 'th-festival', near: ['the port', 420], say: [['Στο λιμάνι κάνουν κάθε Νοέμβριο το φεστιβάλ κινηματογράφου.', 'They hold the film festival here at the port every November.'], ['Είδα μια ταινία τέσσερις ώρες. Στο τέλος ο άνθρωπος έκλεισε την πόρτα.', 'I saw a film four hours long. At the end the man closed the door.']] },
  { id: 'th-tsimiski', near: ['Tsimiski', 200], say: [['Εδώ μπήκα να πάρω ένα πουκάμισο. Πέντε λεπτά.', 'I went in here for a shirt. Five minutes.'], ['Εγώ πήρα το πουκάμισο. Ο γερανός πήρε το αυτοκίνητο.', 'I took the shirt. The tow truck took the car.']] },
  { id: 'th-giannis', near: ['Bougatsa Giannis', 320], when: 'night', say: [['Εδώ τελειώνουν όλα τα βράδια. Και τα καλά και τα άλλα.', 'Every night out ends here. The good ones and the others.']], ask: [
    [['Κρέμα ή κιμά;', 'Cream or mince?'], [['Κρέμα. Μετά κιμά. Μετά σπίτι.', 'Cream. Then mince. Then home.']], 1],
    [['Έχει ουρά ως έξω.', 'The queue is out the door.'], [['Δεν πειράζει. Κανείς δεν βιάζεται να πάει σπίτι.', 'Never mind. Nobody is in a hurry to go home.']], 1]] },
  { id: 'th-reggae', near: ['Bougatsa Giannis', 320], say: [['Τριάντα χρόνια παίζει ρέγκε ο Γιάννης.', 'Giannis has played reggae for thirty years.'], ['Μπαίνεις για μία με κρέμα και βγαίνεις πιο ήρεμος.', 'You go in for one with cream and come out calmer.']] },
  { id: 'th-hospital', near: ['Ippokrateio Hospital', 260], say: [['Στο Ιπποκράτειο γεννήθηκα εγώ. Τον γιατρό ακόμα τον ψάχνουν.', 'I was born at Ippokrateio. They are still looking for the doctor.']] },
  { id: 'th-toumba', near: ['Toumba Stadium', 420], say: [['Την Κυριακή στην Τούμπα δεν βρίσκεις πού να παρκάρεις.', 'On Sundays you can’t find parking in Toumba.'], ['Τη Δευτέρα βρίσκεις. Το δικό σου δεν βρίσκεις.', 'On Mondays you can. It’s your own car you can’t find.']] },
];
const tourist = [
  { id: 'th-t1', say: [['Εκείνο το βουνό, πάνω από το νερό, είναι ο Όλυμπος;', 'That mountain, across the water, is that Olympus?']], ask: [
    [['Ναι. Εκεί έμεναν οι θεοί.', 'Yes. The gods lived there.'], [['Με θέα θάλασσα. Λογικό.', 'With a sea view. Makes sense.']], 1],
    [['Σήμερα ναι.', 'Today it is.'], [['Αυτό μας είπαν και στο ξενοδοχείο.', 'That’s what the hotel said, too.']], 1]] },
  { id: 'th-t2', say: [['Παραγγείλαμε έναν καφέ. Πριν από τρεις ώρες.', 'We ordered a coffee. Three hours ago.'], ['Κανείς δεν μας διώχνει. Όλο νερό μάς φέρνουν.', 'Nobody asks us to leave. They keep bringing us water.']] },
  { id: 'th-t3', say: [['Έφαγα έξι φορές σήμερα. Είναι τέσσερις το απόγευμα.', 'I have eaten six times today. It’s four in the afternoon.'], ['Όλοι ξέρουν κάτι ακόμα που πρέπει να δοκιμάσω.', 'Everybody knows one more thing I have to try.']] },
  { id: 'th-t4', say: [['Η μπουγάτσα είναι γλυκό ή αλμυρό;', 'Is bougatsa sweet or savoury?']], ask: [
    [['Γλυκό.', 'Sweet.'], [['Ο άνθρωπος στο μαγαζί είπε το αντίθετο. Πολύ δυνατά.', 'The man in the shop said the opposite. Very loudly.']], 0],
    [['Και τα δύο.', 'Both.'], [['Επιτέλους. Πήρα τέσσερις.', 'At last. I bought four.']], 1]] },
];
/** The same lines when a woman says them: none of them needs it so far. */
const hers = {};

/** On the receipt, instead of the shared ones of the same kind. */
const remarks = {
  tour: ['Είδα όλη τη Θεσσαλονίκη. Δεν την είχα ζητήσει.', 'Στη Χαλκιδική δεν πήγαμε. Παντού αλλού, ναι.'],
  bump: ['Μικροζημιές. Για Τσιμισκή το λες και προσοχή.', 'Κάτι χτυπήσαμε. Δεν κατεβήκαμε να δούμε.'],
  lost: ['Ρώτησα αν ξέρει τον δρόμο. Με έδειξε τη θάλασσα.', 'Χαθήκαμε. Σε πόλη που έχει μόνο πάνω και κάτω.'],
};
/** What the last rank knows. */
const ranks = { any: 'Όποια διεύθυνση θέλετε στη Θεσσαλονίκη' };

/** Whom one hears in the street, on top of the shared ones: nobody else so far. The rolls are never «Θεσσαλονίκης» here, and the shared «Κουλούρια! Ζεστά κουλούρια!» does not say so. */
const shouts = {};
/** What the seller at the red light says of what he has, where it differs from src/game/seller.js. The little tree smells of the sea here. */
const wares = {
  tree: ['Δεντράκι; Τρία ευρώ. Μυρίζει θάλασσα. Όχι τη δική μας.'],
};
/** What passengers say of the little tree (src/game/admire.js). */
const admired = { tree: [{ el: 'Θάλασσα γράφει. Μυρίζει ταξί.', en: 'It says sea. It smells of taxi.' }] };

/** What the marches are about. Each has a tape of its own, in this order (`tapes` in march.js). */
const causes = ['για το τέταρτο πόδι της Χαλκιδικής', 'υπέρ της μπουγάτσας με κιμά', 'για μία θέση πάρκινγκ', 'κατά της βιασύνης'];

/** The one at the grill, and what passengers say to the smell, where they differ from src/game/souvlaki.js. */
const snack = {
  bougatsa: true, // here there is one with cheese as well, and nobody calls that a cheese pie (src/game/bougatsa.js)
  say: {
    souvlaki: ['Σάντουιτς γύρο, απ’ όλα; Τέσσερα ευρώ.'],
    souvlaki_sold: ['Μουστάρδα, κέτσαπ, πατάτα. Τζατζίκι θα βρείτε στην Αθήνα.'],
  },
  remarks: [
    // only from those who are away
    { id: 'south', away: true, say: ['Είμαι από Αθήνα. Αυτό είχε μουστάρδα;', 'I’m from Athens. Did that have mustard in it?'], answers: [
      [['Και κέτσαπ.', 'And ketchup.'], ['Μάλιστα. Στη μάνα μου δεν θα το πω.', 'I see. I won’t tell my mother.'], 0],
      [['Εσείς το σουβλάκι το λέτε καλαμάκι.', 'You people call souvlaki a straw.'], ['Σωστό. Ας το αφήσουμε εκεί.', 'True. Let’s leave it at that.'], 1]] },
    { id: 'cheek', say: ['Μυρίζει γύρο. Τρώγατε εδώ μέσα;', 'It smells of gyros. Were you eating in here?'], answers: [
      [['Ναι, απ’ όλα.', 'Yes, with everything.'], ['Τουλάχιστον το παραδέχεστε.', 'At least you admit it.'], 0],
      [['Όχι, ο προηγούμενος.', 'No, the last passenger.'], ['Έχετε μουστάρδα στο μάγουλο.', 'You have mustard on your cheek.'], -1]] },
    { id: 'pine', say: ['Θάλασσα και γύρος. Σαν Χαλκιδική τον Αύγουστο.', 'The sea and gyros. Like Halkidiki in August.'], mood: 1 },
  ],
};
/** What the police say with the machine in their hand, on top of what they say everywhere (src/game/check.js). */
const police = { zero: ['Μηδέν. Μόνο φραπέ βγάζει, από το πρωί. Περάστε.'] };

/** Written on walls. The last two with a roller, large, for high up (src/world/quarters.js). */
const walls = ['Η ΑΘΗΝΑ ΕΙΝΑΙ ΜΑΚΡΙΑ', 'ΤΟ ΝΟΙΚΙ ΜΑΣ ΤΡΩΕΙ', 'ΚΑΤΩ Η ΔΕΥΤΕΡΑ', 'ΕΔΩ ΗΤΑΝ ΕΝΑ ΣΙΝΕΜΑ', 'ΤΟ ΚΑΛΑΜΑΚΙ ΕΙΝΑΙ ΓΙΑ ΤΟΝ ΚΑΦΕ', 'ΖΗΤΩ Ο ΥΠΝΟΣ', 'Η ΘΑΛΑΣΣΑ ΕΙΝΑΙ ΚΑΤΩ', 'ΔΕΝ ΒΙΑΖΟΜΑΣΤΕ'];

/** Shops that only some parts of the city have: [words, small line], as LOCAL in src/world/signs.js. */
const shops = {
  // Ροτόντα, Καμάρα, Ναυαρίνου: students
  students: [
    ['ΦΩΤΟΤΥΠΙΕΣ|ΣΗΜΕΙΩΣΕΙΣ|ΦΩΤΟΤΥΠΙΕΣ – ΠΤΥΧΙΑΚΕΣ', 'και για αιώνιους'], ['ΔΙΣΚΟΙ|ΒΙΝΥΛΙΑ|ΚΟΜΙΚΣ', 'ροκ · πανκ · ησυχία'], ['ΣΑΝΤΟΥΪΤΣ|ΚΡΕΠΕΣ|ΓΥΡΟΣ', 'ως τις 5 το πρωί'],
    ['ΚΑΦΕ|ΤΣΑΓΕΡΙ|ΜΠΑΡ', 'ένας καφές, όση ώρα θέλετε'], ['ΒΙΒΛΙΟΠΩΛΕΙΟ|ΜΕΤΑΧΕΙΡΙΣΜΕΝΑ ΒΙΒΛΙΑ', 'υπογραμμισμένα από άλλους'], ['ΕΝΟΙΚΙΑΖΕΤΑΙ|ΓΚΑΡΣΟΝΙΕΡΕΣ', 'με θέα στην απέναντι'],
  ],
  // Καπάνι, Μοδιάνο
  market: [
    ['ΜΠΑΧΑΡΙΚΑ|ΞΗΡΟΙ ΚΑΡΠΟΙ|ΒΟΤΑΝΑ', 'φταρνιστείτε ελεύθερα'], ['ΤΟΥΡΣΙΑ|ΕΛΙΕΣ|ΑΛΛΑΝΤΙΚΑ', 'από πάππου προς πάππον'], ['ΚΑΣΕΡΙΑ|ΤΥΡΙΑ|ΓΑΛΑΚΤΟΚΟΜΙΚΑ', 'το τυρί είναι φέτα'],
    ['ΙΧΘΥΟΠΩΛΕΙΟ|ΨΑΡΙΑ|ΘΑΛΑΣΣΙΝΑ', 'όχι από εδώ μπροστά'], ['ΟΥΖΕΡΙ|ΤΣΙΠΟΥΡΑΔΙΚΟ|ΜΕΖΕΔΕΣ', 'μία ώρα λέτε, πέντε κάθεστε'], ['ΠΑΤΣΑΣ|ΠΑΤΣΑΤΖΙΔΙΚΟ', 'ανοιχτά όλη νύχτα'],
  ],
  // Λαδάδικα
  ladadika: [['ΜΠΑΡ|ΟΙΝΟΠΝΕΥΜΑΤΟΠΩΛΕΙΟ', 'πρώην λάδια'], ['ΤΑΒΕΡΝΑ|ΜΕΖΕΔΟΠΩΛΕΙΟ|ΟΥΖΕΡΙ', 'με ζωντανή μουσική, δυστυχώς'], ['ΛΑΔΙΑ|ΕΛΑΙΑ|ΣΑΠΩΝΕΣ', 'το τελευταίο']],
  // Τσιμισκή, Μητροπόλεως, Προξένου Κορομηλά
  smart: [['BOUTIQUE|COLLECTION|ΝΥΦΙΚΑ', 'Θεσσαλονίκη · Θεσσαλονίκη'], ['ΓΟΥΝΕΣ|ΓΟΥΝΑΡΙΚΑ', 'Καστοριά · Θεσσαλονίκη'], ['ΖΑΧΑΡΟΠΛΑΣΤΕΙΟ|ΤΣΟΥΡΕΚΙΑ|ΣΟΚΟΛΑΤΕΣ', 'η δίαιτα από Δευτέρα'], ['ΚΟΣΜΗΜΑΤΑ|ΩΡΟΛΟΓΙΑ', 'χωρίς βιασύνη'], ['ΠΑΠΟΥΤΣΙΑ|ΤΣΑΝΤΕΣ|ΔΕΡΜΑΤΙΝΑ', '']],
  // Άνω Πόλη
  upper: [['ΚΑΦΕΝΕΙΟ|ΤΑΒΕΡΝΑ|ΟΥΖΕΡΙ', 'με θέα, αν ανεβήκατε'], ['ΠΑΝΤΟΠΩΛΕΙΟ|ΨΙΛΙΚΑ', 'φέρνουμε και σπίτι, αργά'], ['ΦΟΥΡΝΟΣ|ΑΡΤΟΠΟΙΕΙΟ', '']],
  // everywhere
  all: [['ΤΡΙΓΩΝΑ|ΣΙΡΟΠΙΑΣΤΑ|ΖΑΧΑΡΟΠΛΑΣΤΕΙΟ', 'και τετράγωνα, δεν τα ζητάει κανείς'], ['ΚΟΥΛΟΥΡΙΑ|ΚΟΥΛΟΥΡΟΠΩΛΕΙΟ', 'σκέτο κουλούρι'], ['ΣΑΝΤΟΥΪΤΣ|ΓΥΡΟΣ|ΣΟΥΒΛΑΚΙΑ', 'καλαμάκι δίνουμε με τον καφέ']],
};

/** For the shelters: what they say. All but the tunnel are drawn, in posters.js. */
const posters = [
  { id: 'th-olympus', big: 'ΟΛΥΜΠΟΣ', text: 'Σήμερα: φαίνεται', small: 'Δελτίο ορατότητας. Για τους θεούς δεν δεσμευόμαστε.' },
  { id: 'th-leg', big: 'ΤΟ ΤΕΤΑΡΤΟ ΠΟΔΙ', text: 'Οικόπεδα στη Χαλκιδική, εκεί που δεν ψάξατε', small: 'Το ακριβές σημείο μετά την προκαταβολή.' },
  { id: 'th-tunnel', big: 'ΥΠΟΘΑΛΑΣΣΙΑ', text: 'Δρομολόγια κάθε ώρα', small: 'Φέρτε μάσκα.' },
  { id: 'th-school', big: 'ΣΧΟΛΗ ΔΙΠΛΟΠΑΡΚΑΡΙΣΜΑΤΟΣ', text: 'Μάθημα πρώτο: τα αλάρμ', small: 'Οι πτυχιούχοι μας βρίσκονται στην Τσιμισκή.' },
];

/** The car radio: name, frequency, stream. When one of them moves to another address nobody hears it any more: `fault` in the log, with where radio, says for how many (lib/log.ts). The names alone are those that every city has (STATE in src/game/audio.js): fm there, if it is another one here. */
const radio = [
  { name: 'ΕΡΤ3 95.8', fm: '95.8', url: 'https://radiostreaming.ert.gr/ert-958fm' },
  { name: 'ΕΡΤ3 102', fm: '102', url: 'https://radiostreaming.ert.gr/ert-102fm' },
  { name: 'FM 100', fm: '100', url: 'https://panel.gwebstream.com:2020/stream/fm100skg' },
  { name: 'COSMORADIO', fm: '95.1', url: 'https://eco.onestreaming.com:18812/stream' },
  { name: 'PLUS RADIO', fm: '102.6', url: 'https://eco.onestreaming.com/proxy/plusradio/stream' },
  { name: 'ROCK RADIO', fm: '104.7', url: 'https://solid1.streamupsolutions.com/proxy/yhxdauqu/stream' },
  { name: 'IMAGINE', fm: '89.7', url: 'https://imagine897.radioca.st/stream' },
  { name: 'LIBERO', fm: '107.4', url: 'https://radio.libero.fm:10750/live' },
  { name: 'ZOO', fm: '90.8', url: 'https://netradio.live24.gr/zoo908thess' },
  { name: 'ΤΡΑΝΖΙΣΤΟΡ', fm: '100.3', url: 'https://netradio.live24.gr/tranzistor1003thess' },
  { name: 'ΜΙΝΟΡΕ', fm: '96.1', url: 'https://eu3.fastcast4u.com/proxy/nmarog00?mp=/1' },
  { name: 'REPUBLIC', by: 'republicradio.gr', url: 'https://netradio.live24.gr/republicthess' }, // still there on the internet. Its frequency has been that of Τρανζίστορ since October 2019
  { name: 'RAINBOW', fm: '89', url: 'https://stream.radiojar.com/akf7zea5kzuvv' },
  { name: '1055 ROCK', fm: '105.5', url: 'https://radio.1055rock.gr:31056/live' },
  { name: 'ΧΡΩΜΑ', fm: '105.8', url: 'https://hroma1058thess.live24.gr/hroma1058thess' },
  { name: 'WE RADIO', fm: '89.4', url: 'https://radio.1055rock.gr:32667/live' },
  'ΔΕΥΤΕΡΟ', 'KOSMOS', 'ΤΡΙΤΟ', 'ZEPPELIN', 'ΕΡΑ ΣΠΟΡ', 'ME GUSTA', 'LAKKA SOULI', 'MUST X', 'ΕΛΕΥΘΕΡΟ', 'ΚΑΣΕΤΑ',
];

/** Where passengers want to go: [as they say it, in English, the street where a cab stops, how it is found on the map if not by its name]. Where that is in metres, the map says (tools/known.mjs does it for Athens).
 *  far: outside the first drives of a beginner. Nobody is sent to the cemetery, to a school or to a place that is closed for good. */
const places = [
  // what everybody knows
  ['στον Λευκό Πύργο', 'the White Tower', 'Λεωφόρος Νίκης'],
  ['στην Αριστοτέλους', 'Aristotelous Square', 'Μητροπόλεως', 'Πλατεία Αριστοτέλους'],
  ['στην Καμάρα', 'the Arch of Galerius', 'Εγνατία', 'Αψίδα του Γαλερίου'],
  ['στη Ροτόντα', 'the Rotunda', 'Φιλίππου'],
  ['στον Άγιο Δημήτριο', 'Agios Dimitrios church', 'Αγίου Δημητρίου'],
  ['στην Αγία Σοφία', 'Agia Sofia church', 'Αγίας Σοφίας'],
  ['στα Λαδάδικα', 'Ladadika', 'Τσιμισκή', 'Πλατεία Μοριχόβου'],
  ['στο λιμάνι', 'the port', 'Ναυάρχου Κουντουριώτου', 'Α΄ Προβλήτα'],
  ['στον Σταθμό, στα τρένα', 'the railway station', 'Μοναστηρίου', 'Νέος Σιδηροδρομικός Σταθμός'],
  ['στα ΚΤΕΛ Μακεδονία', 'the Macedonia bus station', 'Γιαννιτσών'],
  ['στη ΔΕΘ', 'the International Fair', 'Εγνατία', 'Διεθνής Έκθεση Θεσσαλονίκης'],
  ['στο Αριστοτέλειο', 'the Aristotle University', 'Εθνικής Αμύνης', 'Αριστοτέλειο Πανεπιστήμιο'],
  ['στα Κάστρα', 'the old walls', 'Επταπυργίου', 'Πύργος Τριγωνίου'],
  ['στις Ομπρέλες, στην παραλία', 'the Umbrellas', 'Μεγάλου Αλεξάνδρου', 'Ομπρέλες του Ζογγολόπουλου'],
  // markets, squares and streets
  ['στο Μοδιάνο', 'Modiano Market', 'Βασιλέως Ηρακλείου', 'Αγορά Μοδιάνο'],
  ['στο Καπάνι', 'Kapani Market', 'Εγνατία', 'Αγορά Βλάλη'],
  ['στο Μπιτ Παζάρ', 'Bit Bazaar', 'Ολύμπου'],
  ['στη Ναυαρίνου', 'Navarinou Square', 'Αλεξάνδρου Σβώλου', 'Πλατεία Ναυαρίνου'],
  ['στον Βαρδάρη', 'Vardaris Square', 'Εγνατία', 'Πλατεία Δημοκρατίας'],
  ['στην Τσιμισκή', 'Tsimiski', 'Τσιμισκή', 'Τσιμισκή με Αγίας Σοφίας'],
  ['στη ΧΑΝΘ', 'the YMCA', 'Τσιμισκή', 'ΧΑΝΘ'],
  ['στο Συντριβάνι', 'Syntrivani Square', 'Εγνατία', 'Πλατεία Συντριβανίου'],
  ['στο Κόκκινο Σπίτι', 'the Red House', 'Αγίας Σοφίας', 'Μέγαρο Λόγγου'],
  ['στα λουτρά Παράδεισος, στην Εγνατία', 'the Bey Hamam', 'Εγνατία', 'Μπέη Χαμάμ'],
  ['στην Αρχαία Αγορά', 'the Roman Forum', 'Φιλίππου', 'Ρωμαϊκή Αγορά'],
  ['στη Μητρόπολη', 'the Cathedral', 'Μητροπόλεως', 'Ιερός Ναός Αγίου Γρηγορίου Παλαμά'],
  ['στην Αχειροποίητο', 'Acheiropoietos church', 'Αγίας Σοφίας'],
  ['στην Παναγία Χαλκέων', 'Panagia Chalkeon church', 'Εγνατία'],
  // culture
  ['στο Αρχαιολογικό Μουσείο', 'the Archaeological Museum', 'Μανόλη Ανδρόνικου'],
  ['στο Βυζαντινό Μουσείο', 'the Museum of Byzantine Culture', 'Λεωφόρος Στρατού', 'Μουσείο Βυζαντινού Πολιτισμού'],
  ['στο Μέγαρο Μουσικής', 'the Concert Hall', '25ης Μαρτίου', 'Μέγαρο Μουσικής Θεσσαλονίκης'],
  ['στο Κρατικό Θέατρο', 'the National Theatre of Northern Greece', 'Εθνικής Αμύνης', 'Θέατρο Εταιρείας Μακεδονικών Σπουδών'],
  ['στο Βασιλικό Θέατρο', 'the Royal Theatre', 'Εθνικής Αμύνης'],
  ['στο Ολύμπιον', 'the Olympion cinema', 'Μητροπόλεως'],
  ['στον Μύλο', 'Mylos', 'Ανδρέου Γεωργίου'],
  ['στη Βίλκα', 'Vilka', 'Ανδρέου Γεωργίου'],
  ['στο ΦΙΞ', 'the old FIX brewery', '26ης Οκτωβρίου'],
  ['στη Βίλα Αλλατίνι', 'Villa Allatini', 'Βασιλίσσης Όλγας'],
  ['στην Κάζα Μπιάνκα', 'Casa Bianca', 'Βασιλίσσης Όλγας'],
  ['στο Θέατρο Δάσους', 'the Forest Theatre', 'Περιφερειακή Οδός'],
  // hospitals, offices, courts
  ['στο ΑΧΕΠΑ', 'AHEPA Hospital', 'Στίλπωνος Κυριακίδη'],
  ['στο Ιπποκράτειο', 'Ippokrateio Hospital', 'Κωνσταντινουπόλεως'],
  ['στο Θεαγένειο', 'Theageneio Hospital', 'Αλεξάνδρου Συμεωνίδη'],
  ['στο Γεννηματάς', 'Gennimatas Hospital', 'Εθνικής Αμύνης', 'Γενικό Νοσοκομείο Θεσσαλονίκης Γ. Γεννηματάς'],
  ['στο Παπαγεωργίου', 'Papageorgiou Hospital', 'Περιφερειακή Οδός'],
  ['στο 424', 'the 424 Military Hospital', 'Περιφερειακή Οδός', '424 Γενικό Στρατιωτικό Νοσοκομείο'],
  ['στα Δικαστήρια', 'the Courthouse', '26ης Οκτωβρίου', 'Δικαστικό Μέγαρο Θεσσαλονίκης'],
  ['στο Δημαρχείο', 'the City Hall', 'Βασιλέως Γεωργίου Α΄', 'Δημαρχείο Θεσσαλονίκης'],
  ['στο Διοικητήριο', 'the Government House', 'Αγίου Δημητρίου', 'Υπουργείο Μακεδονίας Θράκης'],
  ['στο Πανεπιστήμιο Μακεδονίας', 'the University of Macedonia', 'Εγνατία'],
  // stadiums
  ['στην Τούμπα, στο γήπεδο', 'Toumba Stadium', 'Μικράς Ασίας', 'Στάδιο Τούμπας'],
  ['στο γήπεδο του Άρη', 'the Aris stadium', 'Αλκμήνης', 'Στάδιο Κλεάνθης Βικελίδης'],
  ['στο Καυτανζόγλειο', 'Kaftanzoglio Stadium', 'Αγίου Δημητρίου', 'Καυτανζόγλειο Στάδιο'],
  ['στο Παλέ ντε Σπορ', 'the Palais des Sports', 'Μανόλη Ανδρόνικου', 'Αλεξάνδρειο Μέλαθρον'],
  // the old town
  ['στο Γεντί Κουλέ', 'Yedi Kule', 'Επταπυργίου', 'Επταπύργιο'],
  ['στη Μονή Βλατάδων', 'Vlatadon Monastery', 'Επταπυργίου'],
  ['στην πλατεία Τερψιθέας', 'Terpsithea Square', 'Τερψιθέας'],
  ['στον Κήπο του Πασά', "the Pasha's Garden", 'Ελένης Ζωγράφου', 'Κήποι του Πασά'],
  // towards the east
  ['στου Χαριλάου', 'Charilaou', 'Νικολάου Πλαστήρα', 'Πλατεία Χαριλάου'],
  ['στο Ντεπώ', 'Depot', 'Βασιλίσσης Όλγας'],
  ['στο Ποσειδώνιο', 'the Poseidonio sports centre', 'Μεγάλου Αλεξάνδρου', 'Ποσειδώνιο Αθλητικό Κέντρο'],
  ['στην πλατεία Σκρα, στην Καλαμαριά', 'Skra Square', 'Κομνηνών', 'Πλατεία Σκρα'],
  ['στην Αρετσού', 'Aretsou', 'Νικολάου Πλαστήρα', 'Μαρίνα Αρετσούς'],
  ['στη Νέα Κρήνη', 'Nea Krini', 'Πλαστήρα'],
  ['στο Παλατάκι, στο Καραμπουρνάκι', 'the Palataki', 'Κυβέλης', 'Κυβερνείο'],
  ['στο αεροδρόμιο', 'the airport', 'Εθνική Οδός Θεσσαλονίκης – Νέων Μουδανιών', 'Αερολιμένας Μακεδονία'],
];
/** Good for directions, but no cars go there and nobody asks for them: the statue of Alexander, the pier. */
const sights = ['Alexander the Great'];
/** The towns around, by the municipal unit as the map writes it: as they stand in an address, as a passenger says it, in English. As TOWNS in src/game/doors.js. */
const towns = {
  'Καλαμαριάς': ['Καλαμαριά', 'στην Καλαμαριά', 'Kalamaria'], 'Πυλαίας': ['Πυλαία', 'στην Πυλαία', 'Pylaia'], 'Πανοράματος': ['Πανόραμα', 'στο Πανόραμα', 'Panorama'], 'Τριανδρίας': ['Τριανδρία', 'στην Τριανδρία', 'Triandria'],
  'Νεάπολης': ['Νεάπολη', 'στη Νεάπολη', 'Neapoli'], 'Συκεών': ['Συκιές', 'στις Συκιές', 'Sykies'], 'Αγίου Παύλου': ['Άγιος Παύλος', 'στον Άγιο Παύλο', 'Agios Pavlos'], 'Πεύκων': ['Πεύκα', 'στα Πεύκα', 'Pefka'],
  'Πολίχνης': ['Πολίχνη', 'στην Πολίχνη', 'Polichni'], 'Σταυρούπολης': ['Σταυρούπολη', 'στη Σταυρούπολη', 'Stavroupoli'], 'Ευκαρπίας': ['Ευκαρπία', 'στην Ευκαρπία', 'Efkarpia'], 'Αμπελοκήπων': ['Αμπελόκηποι', 'στους Αμπελόκηπους', 'Ampelokipoi'],
  'Μενεμένης': ['Μενεμένη', 'στη Μενεμένη', 'Menemeni'], 'Ευόσμου': ['Εύοσμος', 'στον Εύοσμο', 'Evosmos'], 'Ελευθερίου - Κορδελιού': ['Κορδελιό', 'στο Κορδελιό', 'Kordelio'],
};

/** What came later, and is recorded by the server: as `MORE` in src/game/more.js, for this city alone. dialect: as above, of the lines there. */
const more = {
  dialect: {
    'Μου ζήτησαν βεβαίωση ότι ζω. Εμένα, αυτοπροσώπως. Πού τη βγάζουν;': 'Με ζήτησαν βεβαίωση ότι ζω. Εμένα, αυτοπροσώπως. Πού τη βγάζουν;',
    'Πώς καταλαβαίνει κανείς ότι του λένε ψέματα; Εσείς θα το ’χετε σπουδάσει.': 'Πώς καταλαβαίνει κανείς ότι τον λένε ψέματα; Εσείς θα το ’χετε σπουδάσει.',
    'Μου έστειλε «οκ», με τελεία. Τι εννοεί;': 'Με έστειλε «οκ», με τελεία. Τι εννοεί;',
    'Ευχαριστώ. Μέχρι τώρα μου ευχήθηκε μόνο η τράπεζα.': 'Ευχαριστώ. Μέχρι τώρα με ευχήθηκε μόνο η τράπεζα.',
    'Πάω για κούρεμα. Πείτε μου αλήθεια, να τα κόψω;': 'Πάω για κούρεμα. Πείτε με αλήθεια, να τα κόψω;',
    'Τότε κλείνω τα μάτια. Πείτε μου όταν φτάσουμε.': 'Τότε κλείνω τα μάτια. Πείτε με όταν φτάσουμε.',
    'Χθες μου διόρθωσε την ορθογραφία.': 'Χθες με διόρθωσε την ορθογραφία.',
    'Ο κλειδαράς μού έστειλε κάρτα για τη γιορτή μου.': 'Ο κλειδαράς με έστειλε κάρτα για τη γιορτή μου.',
    'Η γιαγιά τού έβαλε κοτόπουλο, να μην πεινάσει.': 'Η γιαγιά τον έβαλε κοτόπουλο, να μην πεινάσει.',
    'Ένας καθηγητής μου έλεγε ότι θα καταλήξω σε ταξί.': 'Ένας καθηγητής με έλεγε ότι θα καταλήξω σε ταξί.',
    'Μη μου μιλήσετε ακόμα, δεν ήπια καφέ.': 'Μη με μιλήσετε ακόμα, δεν ήπια καφέ.',
    'Τα εγγόνια μού έβαλαν ίντερνετ. Από τότε δεν έρχονται.': 'Τα εγγόνια με έβαλαν ίντερνετ. Από τότε δεν έρχονται.',
    'Μου στέλνουν καρδούλες.': 'Με στέλνουν καρδούλες.',
  },
  openers: [
    { id: 'th-modiano', el: 'Μπήκα στο Μοδιάνο για ελιές και βγήκα με κρασί. Πώς το κάνουν;', en: 'I went into the Modiano market for olives and came out with wine. How do they do it?', go: ['Έχει ρεύμα εκεί μέσα. Σε τραβάει προς…', 'There is a current in there. It pulls you towards…'] },
    { id: 'th-otetower', el: 'Ο Πύργος του ΟΤΕ γυρνάει ή γυρνάμε εμείς;', en: 'Does the OTE Tower turn, or is it us?', go: ['Εμείς. Το κατάλαβε ένας σερβιτόρος, όταν…', 'It is us. A waiter worked it out, when…'] },
    { id: 'th-cousin', el: 'Όπου και να πάω εδώ, όλοι ξέρουν τον ξάδερφό μου. Πώς γίνεται;', en: 'Wherever I go here, everybody knows my cousin. How can that be?', go: ['Τον ψηλό; Τον είχα χθες μέσα και…', 'The tall one? I drove him yesterday and…'] },
    { id: 'th-tomorrow', el: '«Αύριο», με είπε ο υδραυλικός. Τον Οκτώβριο. Το «αύριο» εδώ πότε είναι;', en: '"Tomorrow", the plumber told me. In October. When is "tomorrow" here?', go: ['Υπάρχει επίσημος ορισμός. Τον έχουν στο Δημαρχείο και λέει…', 'There is an official definition. They keep it at the town hall, and it says…'] },
    { id: 'th-boats', el: 'Τα καραβάκια για την Περαία τον χειμώνα πού πάνε;', en: 'Where do the little boats to Peraia go in winter?', go: ['Μέχρι τη μέση. Εκεί δένουν και παίζουν…', 'Halfway. They tie up there and play…'] },
    { id: 'th-sykies', el: 'Στις Συκιές όλοι οι δρόμοι ανεβαίνουν. Πώς γυρνάει ο κόσμος;', en: 'In Sykies every street goes up. How do people get back?', go: ['Δεν γυρνάει. Γι’ αυτό είναι τόσοι εκεί πάνω. Μόνο ένας…', 'They do not. That is why there are so many up there. Only one man…'] },
    { id: 'th-degrees', el: 'Στο Πανόραμα έχει πάντα τρεις βαθμούς λιγότερο. Πού πάνε οι τρεις βαθμοί;', en: 'It is always three degrees colder in Panorama. Where do the three degrees go?', go: ['Τους κατεβάζουν το βράδυ, με ένα φορτηγάκι, στο…', 'They bring them down at night, in a van, to…'] },
    { id: 'th-loststreet', el: 'Στην Άνω Πόλη βρήκα έναν δρόμο, και την άλλη μέρα δεν ήταν εκεί.', en: 'I found a street in the Upper Town, and the next day it was not there.', go: ['Τον έχω ψάξει κι εγώ. Βγαίνει μόνο όταν…', 'I have looked for it too. It only comes out when…'] },
    { id: 'th-koulouri', el: 'Το κουλούρι Θεσσαλονίκης εδώ πώς το λένε;', en: 'What do they call a Thessaloniki koulouri here?', go: ['Κουλούρι. Αλλά στα χαρτιά, στο Δημαρχείο, γράφει…', 'A koulouri. But on paper, at the town hall, it says…'] },
    { id: 'th-kamara', el: 'Αυτοί στην Καμάρα περιμένουν κάποιον ή μένουν εκεί;', en: 'Those people at Kamara, are they waiting for somebody or do they live there?', go: ['Ο ένας είναι από το ’98. Έδωσε ραντεβού με…', 'One of them has been there since ’98. He had a date with…'] },
    { id: 'th-ships', el: 'Τα πλοία στον Θερμαϊκό στέκονται μέρες ακίνητα. Τι περιμένουν;', en: 'The ships in the gulf lie still for days. What are they waiting for?', go: ['Μπουγάτσα. Στέλνουν μια βάρκα κάθε…', 'Bougatsa. They send a boat every…'] },
    { id: 'th-flowers', el: 'Στα Λουλουδάδικα τι έχουν πίσω από τα λουλούδια;', en: 'What do they keep behind the flowers at the flower market?', go: ['Τα καλά λουλούδια. Τα μπροστά είναι…', 'The good flowers. The ones in front are…'] },
    { id: 'th-tuesday', el: 'Τρίτη πρωί, και οι καφετέριες στην παραλία γεμάτες. Δεν δουλεύει κανείς;', en: 'Tuesday morning, and the cafés on the seafront are full. Does nobody work?', go: ['Δουλεύουν. Αυτή είναι η δουλειά, και πληρώνει…', 'They do. This is the work, and it is paid by…'] },
    { id: 'th-terkenlis', el: 'Ο Τερκενλής βάζει ψεύτικο άρωμα από τσουρέκι απ’ έξω, για να τραβάει κόσμο; Εσείς τι λέτε;', en: 'Does Terkenlis spray a fake smell of sweet bread outside, to draw people in? What do you think?', go: ['Αληθινό είναι. Κάθε πρωί βγαίνει ένας κύριος με σεσουάρ και…', 'It is real. Every morning a man comes out with a hairdryer and…'] },
  ],
  openersEn: [
    { id: 'th-e-sea', en: 'Why does every street here end in the sea?', el: 'Γιατί κάθε δρόμος εδώ καταλήγει στη θάλασσα;', go: ['Παλιά συνέχιζαν. Και μια νύχτα…', 'They used to go on. Then one night…'] },
    { id: 'th-e-second', en: 'They told me this is the second city. Second to what?', el: 'Μου είπαν ότι αυτή είναι η δεύτερη πόλη. Δεύτερη μετά από ποια;', go: ['Προσοχή. Ο τελευταίος που το ρώτησε…', 'Careful. The last one who asked that…'] },
    { id: 'th-e-coffee', en: 'I ordered a coffee. It came with cake, water and questions about my parents.', el: 'Παρήγγειλα έναν καφέ. Ήρθε με κέικ, νερό και ερωτήσεις για τους γονείς μου.', go: ['Αυτός είναι ο μικρός. Ο μεγάλος έρχεται με…', 'That is the small one. The large one comes with…'] },
  ],
  talks: [
    { id: 'th-fiveminutes', say: [['«Έλα για έναν καφέ», με είπαν, «πέντε λεπτά».', '"Come for a coffee", they told me, "five minutes".'], ['Ήταν Τρίτη.', 'That was on Tuesday.']] },
    { id: 'th-seaview', say: [['Πήρα διαμέρισμα με θέα θάλασσα.', 'I bought a flat with a view of the sea.'], ['Την είδα μία φορά, όταν μάζεψε ο απέναντι την τέντα.', 'I saw it once, when they rolled up the awning across the street.']] },
    { id: 'th-tsoureki', say: [['Η γιαγιά με έδωσε τσουρέκι για τον δρόμο.', 'Grandma gave me a sweet loaf for the journey.']], ask: [
      [['Μακριά πάτε;', 'Are you going far?'], [['Τούμπα. Αλλά δεν ξέρεις ποτέ.', 'Toumba. But you never know.']], 1],
      [['Μυρίζει ωραία.', 'It smells good.'], [['Πάρτε. Έχει άλλα τέσσερα στην τσάντα.', 'Have some. There are four more in the bag.']], 1]] },
    { id: 'th-hundredsteps', say: [['Μένω στην Άνω Πόλη. Εκατό σκαλιά.', 'I live in the Upper Town. A hundred steps.'], ['Ό,τι ξεχάσω από τα ψώνια, το ξεχνάω.', 'Whatever I forget at the shops stays forgotten.']] },
    { id: 'th-germany', say: [['Δύο χρόνια έλειψα στη Γερμανία.', 'I was away in Germany for two years.']], ask: [
      [['Τι σας έλειψε;', 'What did you miss?'], [['Η φασαρία. Εκεί ακούς τη σκέψη σου, και δεν λέει τίποτα.', 'The noise. Over there you can hear yourself think, and there is nothing to hear.']], 1],
      [['Καλώς ήρθατε!', 'Welcome back!'], [['Ευχαριστώ. Με κέρασαν ήδη τρεις καφέδες. Τρέμω.', 'Thank you. I have been treated to three coffees already. I am shaking.']], 1]] },
    { id: 'th-slowly', say: [['Οι Αθηναίοι λένε ότι μιλάμε αργά.', 'Athenians say that we talk slowly.'], ['…Το σκέφτομαι από το πρωί.', "…I've been thinking about it since this morning."]] },
    { id: 'th-shifts', say: [['Έχουμε εξοχικό στη Χαλκιδική. Τον Αύγουστο είμαστε δεκαεννιά.', 'We have a summer house in Halkidiki. In August there are nineteen of us.'], ['Κοιμόμαστε με βάρδιες.', 'We sleep in shifts.']] },
    { id: 'th-walking', say: [['Ο γιατρός με είπε να περπατάω. Κάνω όλη την παραλία, Πύργο με Μέγαρο.', 'The doctor told me to walk. I do the whole seafront, from the Tower to the Concert Hall.'], ['Με τρεις στάσεις για καφέ.', 'With three stops for coffee.']] },
    { id: 'th-oncall', when: 'night', say: [['Το πατσατζίδικο στο σπίτι μας το λέμε «εφημερία».', 'In our family we call the tripe soup place "the emergency ward".'], ['Στις πέντε το πρωί όλο και κάποιον θα βρεις.', 'At five in the morning there is always somebody in.']] },
    { id: 'th-trousers', near: ['the White Tower', 300], say: [['Φωτογραφία με τον Πύργο έχει όλο το σόι. Στην ίδια θέση, εκατό χρόνια.', 'The whole family has a picture with the Tower. In the same spot, for a hundred years.'], ['Μόνο τα παντελόνια αλλάζουν.', 'Only the trousers change.']] },
    { id: 'th-pigeons', near: ['Aristotelous Square', 260], say: [['Στην Αριστοτέλους τα περιστέρια με γνωρίζουν.', 'The pigeons in Aristotelous Square know me.'], ['Μία φορά έφαγα κουλούρι. Το 2014.', 'I ate a koulouri there once. In 2014.']] },
    { id: 'th-table', near: ['Ladadika', 260], say: [['Εδώ χόρεψα κάποτε πάνω σε τραπέζι.', 'I once danced on a table here.'], ['Το τραπέζι το έχουν βγάλει. Για το καλό του.', 'They have retired the table. For its own good.']] },
    { id: 'th-peraia', near: ['the port', 420], say: [['Από μικρή ηλικία έβλεπα εδώ τα καράβια και ήθελα να φύγω.', 'Ever since I was little I watched the ships here and wanted to leave.'], ['Έφτασα μέχρι την Περαία. Ωραία ήταν.', 'I got as far as Peraia. It was nice.']] },
    { id: 'th-card', near: ['Tsimiski', 200], say: [['Κατέβηκα στην Τσιμισκή μόνο για μια βόλτα.', 'I went down to Tsimiski just for a walk.'], ['Η κάρτα μου ακόμα αναρρώνει.', 'My card is still recovering.']] },
  ],
  tourist: [
    { id: 'th-t-directions', say: [['Ρώτησα για τον δρόμο και μου έδωσαν μια βόλτα, έναν καφέ και ένα τηλέφωνο.', 'I asked for directions and got a walk, a coffee and a phone number.'], ['Ακόμα δεν ξέρω πού είναι το μουσείο.', "I still don't know where the museum is."]] },
    { id: 'th-t-bougatsa', say: [['Έφαγα μπουγάτσα για πρωινό. Κάποιος μου είπε ότι την παρήγγειλα λάθος και μου πήρε άλλη μία.', "I had bougatsa for breakfast. A man told me I'd ordered it wrong and bought me another one."]] },
  ],
};

export default { swap, dialect, prompt, people, dealers, openers, openersEn, talks, tourist, more, hers, remarks, ranks, shouts, wares, admired, causes, snack, police, walls, shops, posters, radio, places, sights, towns };
