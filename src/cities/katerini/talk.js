// What people say in Katerini, and where they want to go. Words only, no code: page, city server and web all read it. A line is [Greek, English], as in src/game/tales.js.
//
// A draft from public sources: somebody from the town has to read all of it before anything is recorded (`draft` below).
//
// Not to be joked about, whoever adds to this: Τέμπη, and with it the railway station, its people and the trains; the genocide of the Pontic Greeks and the refugees who built whole quarters here; what anybody believes, the Evangelical
// quarter included; people who lost their lives on the mountain or in the sea. No politicians and no parties, neither praised nor blamed.

/** Lines that all cities share, as they are said here. See ../thessaloniki/talk.js. There is no metro, and no ship to an island. */
const swap = {
  'Εδώ, στην Αθήνα;': 'Εδώ, στην Κατερίνη;',
  'Here, in Athens?': 'Here, in Katerini?',
  'Όλοι έτσι λένε, μέχρι να πάνε στο Περιστέρι.': 'Όλοι έτσι λένε, μέχρι να πάνε στην Παραλία Αύγουστο.',
  'They all say so, until they go to Peristeri.': 'They all say so, until they go to Paralia in August.',
  'Μάλιστα. Θα πάρω το μετρό.': 'Μάλιστα. Θα πάω με τα πόδια.',
  "Right. I'll take the metro.": "Right. I'll walk.",
  'Κι έλεγα να πάρω το μετρό...': 'Κι έλεγα να πάω με τα πόδια...',
  'And I nearly took the metro...': 'And I nearly walked...',
  'Κοιτάξτε φως! Γι’ αυτό το φως ερχόταν ο κόσμος με τα πλοία.': 'Κοιτάξτε φως! Με τέτοιο φως φαίνεται ως και ο Όλυμπος.',
  'Look at that light! People used to come by ship for this light.': 'Look at that light! In a light like this you can even see Olympus.',
};
const dialect = {};

/** For those who write what passengers say while they talk (lib/talk). */
const prompt = {
  name: 'Katerini', a: 'a Katerini',
  speech: 'You are from Katerini, and speak ordinary Greek. Do not write an accent, do not remark on how anybody speaks, and do not play the villager: this is a town with a university department, courts and a long street of cafés without cars. The city bus is «το αστικό», and Πλατεία Ελευθερίας is «η πλατεία».',
  away: 'You are not from here, and know only the big square, the beach and the way to where you are going.',
  known: `Katerini is the capital of Pieria. The town lies on flat land between Mount Olympus in the south-west and the Thermaic Gulf in the east, about seven kilometres from the beach. Paralia and Olympiaki Akti are its seaside: full in summer, also with visitors from the Balkans and central Europe, and quiet in winter. The middle is Eleftherias Square, and from there people walk to the Municipal Park, along Megalou Alexandrou, a street without cars. Olympus can be seen on clear days and is often in clouds. The country's motorway passes between the town and the sea. Kiwis and mussels come from Pieria.`,
  beliefs: 'What a cabbie here holds: that the cloud on Olympus is put there on purpose, on the day when the relatives from Athens visit. Somebody knows what the gods do in the low season, where the sunbeds go in October, and who takes the last parking space in Paralia every August.',
  grief: 'The railway accident at Tempi and everything about the railway, the genocide of the Pontic Greeks and the refugees, people who died on Mount Olympus or in the sea, and what anybody believes',
};

/** Who gets in, as PEOPLE in src/game/tales.js. */
const people = [
  { is: 'anna', name: 'Δήμητρα', about: 'runs a small hotel in Paralia with her sister, brisk in August, philosophical in February',
    facts: ['has forty-one keys and knows each one by its sound', 'says good morning in nine languages and good night in one', 'counts the towels before the guests', 'has not swum since 2016, because somebody has to be at the desk', 'paints the same balcony every April', 'her sister takes the bookings and she takes the complaints'] },
  { is: 'anna', name: 'Νεφέλη', about: 'works in a café on Megalou Alexandrou, quick, remembers every order and no name',
    facts: ['calls people by their coffee', 'walks eleven kilometres a day without leaving the street', 'has a customer who has been reading the same newspaper since Monday', 'can carry six glasses of water and a chessboard', 'wants to climb Olympus on her day off and sleeps instead', 'knows who is getting married before they do'] },
  { is: 'anna', name: 'Ιωάννα', away: true, about: 'a student from Patras in her third year, cheerful, came for the sea and stayed for the lessons, she says',
    facts: ['thought that the beach was at the end of the street', 'has seen Olympus four times in three years and photographed the cloud', 'owns one coat for two climates', 'her mother sends oranges by coach', 'cooks lentils for the whole floor', 'has a bicycle with one brake'] },
  { is: 'chrysa', name: 'κυρία Σοφούλα', about: 'a retired dressmaker who walks round the park every morning, warm, well informed',
    facts: ['knows every duck in the park and has opinions on two of them', 'can tell a hem from across the road', 'made half the wedding dresses of the town and remembers who breathed in', 'sits on the third bench, never on the second', 'carries bread for the ducks and sweets for herself', 'has a sewing machine that is older than her children'] },
  { is: 'chrysa', name: 'κυρία Μαρίκα', about: 'grows kiwis outside the town with her husband, practical, laughs easily',
    facts: ['gives a bag of kiwis to everybody who cannot refuse in time', 'has never bought a fruit in her life', 'her husband talks to the trees and she answers for them', 'thinks that a kiwi needs patience and a window sill', 'weighs things in her hand and is right to twenty grams', 'goes to the Saturday market to see what the others ask'] },
  { is: 'chrysa', name: 'κυρία Ευτέρπη', about: 'was a librarian for thirty years, exact, amused, returns everything on time',
    facts: ['is still waiting for a book from 1987 and knows who has it', 'whispers when she is angry', 'reads the last page first, to see if it is worth it', 'puts her spices in alphabetical order', 'was once locked in the library overnight and did not complain', 'corrects menus with a pencil'] },
  { is: 'stavros', name: 'Ολύμπιος', about: 'a mountain guide whose parents named him after the view, calm, always slightly sunburnt',
    facts: ['introduces himself and then waits for the joke to be over', 'has been to the top two hundred times and to the beach twice', 'carries a rope to weddings, just in case', 'can say what the weather will be, but only for tomorrow and only up there', 'takes the lift to the second floor', 'his socks dry on the dashboard'] },
  { is: 'stavros', name: 'Λευτέρης', about: 'rents out sunbeds in Olympiaki Akti, relaxed, counts in rows',
    facts: ['has two hundred sunbeds and never lies down', 'keeps them in his uncle’s barn all winter and visits them', 'can put up a parasol in wind with one hand', 'finds one flip-flop a day, always a left one', 'knows the sea by its colour and the guests by their towels', 'dreams in rows of eight'] },
  { is: 'stavros', name: 'Γκόραν', away: true, about: 'a bus driver from Niš who brings tourists to Paralia every week, friendly, tired, precise',
    facts: ['has slept in the same room for eleven summers and left his slippers there', 'counts his passengers three times and once had one too many', 'knows thirty words of Greek, all of them food', 'takes home olive oil for the whole street', 'has never seen the beach by day, because he sleeps then', 'sings at the border'] },
  { is: 'miltiadis', name: 'κύριος Αχιλλέας', about: 'fishes from the pier of Paralia every evening, a man of few words and fewer fish',
    facts: ['has caught sunglasses, a sandal and once a menu', 'gives the small ones back and has not met a large one', 'was asked for directions in five languages and points at the sea', 'his folding chair is older than the pier', 'does not eat fish', 'goes home when the lights of the hotels come on'] },
  { is: 'miltiadis', name: 'κύριος Θωμάς', about: 'plays backgammon in the same café since he retired from the land registry, polite, never in a hurry',
    facts: ['has been losing to the same man for fourteen years and is about to win', 'knows where every fence should really be', 'drinks one coffee in two hours and calls it lunch', 'keeps his own dice in a spectacle case', 'measured his balcony and found that it belongs to the neighbour', 'says that the cloud on Olympus is not entered anywhere'] },
  { is: 'miltiadis', name: 'κύριος Στέργιος', about: 'grows mussels in the gulf and brings them to the tavernas himself, up before everybody, cheerful for that reason',
    facts: ['has had lunch when others have breakfast', 'smells of the sea and has stopped noticing', 'knows a mussel by its door', 'his boat is called after his wife and does as it likes', 'goes to bed after the children’s programme', 'has never been late, and has nobody to tell it to at five in the morning'] },
  { is: 'sloane', name: 'Fiona', about: 'came from Aberdeen to climb Olympus, chatty, has been waiting for the cloud to lift',
    facts: ['has been waiting since Tuesday and has a tan', 'bought boots for the mountain and wears them on the beach', 'was told «αύριο» by six different people', 'has written eleven postcards of a mountain that she has not seen', 'can now order coffee in four ways', 'asked at the hotel which god is responsible'] },
  { is: 'sloane', name: 'Dorothy', about: 'a retired teacher of classics from Bath, polite, precise, on her way to every stone that has a name',
    facts: ['corrected a guide in Dion and was given the microphone', 'has a list of the twelve gods with ticks', 'carries a cushion for ancient seats', 'expected Olympus to be further from a car wash', 'speaks a Greek that nobody has spoken for two thousand years, and is understood at the bakery', 'has sand in her Homer'] },
];

/** Those who have a GPS to sell, as DEALERS in src/game/dealer.js. */
const dealers = [
  { is: 'stavros', name: 'Σάκης', about: 'sells things from the boot of a car behind the sunbeds: sunglasses, speakers, today a GPS. Friendly, always about to leave',
    facts: ['says that it all fell off a pedal boat', 'gives a guarantee until the end of the season', 'the season ended in September', 'knows the way everywhere and sells GPS', 'wears four watches and asks what time it is'] },
  { is: 'miltiadis', name: 'κύριος Ζήσης', about: 'an elderly dealer in second-hand things, slow and dignified, speaks of a cheap GPS as if Zeus had lost it',
    facts: ['calls everything he sells a rare piece', 'has his shop where he happens to stand', 'does not haggle, it tires him', 'finds his own way by the mountain, and on cloudy days stays at home', 'keeps his money in a tin for biscuits'] },
  { is: 'anna', name: 'Βίκυ', about: 'sells gadgets that visitors left behind in a hotel, she says, quick, businesslike, talks in special offers',
    facts: ['has eleven chargers for telephones that no longer exist', 'sold a snorkel in January', 'calls it recycling when her mother asks', 'gets lost behind the ring road every time, without a GPS', 'takes cards as well, she says, but the machine is always charging'] },
  { is: 'chrysa', name: 'κυρία Λίτσα', about: 'an elderly lady who sells what her nephew leaves in her flat, polite, unhurried, impossible to refuse',
    facts: ['the nephew is in tourism, more she does not ask', 'offers a kiwi with every purchase', 'has a price list on the back of a bus timetable', 'thinks that the woman in the GPS is a real person and wishes her a good winter', 'counts faster than anybody'] },
];

/** Questions that open a conversation, on top of the shared ones. */
const openers = [
  { id: 'ka-cloud', el: 'Το σύννεφο στον Όλυμπο ποιος το βάζει; Κάθε φορά που έχω επισκέψεις, εκεί είναι.', en: 'Who puts that cloud on Olympus? Whenever I have visitors, there it is.', go: ['Έχει έναν υπάλληλο εκεί πάνω. Πιάνει δουλειά στις…', 'There is a clerk up there. He starts work at…'] },
  { id: 'ka-gods', el: 'Τον χειμώνα οι θεοί πού πάνε; Εκεί πάνω έχει δύο μέτρα χιόνι.', en: 'Where do the gods go in winter? There are two metres of snow up there.', go: ['Κατεβαίνουν στην Παραλία. Νοικιάζουν ένα…', 'They come down to Paralia. They rent a…'] },
  { id: 'ka-sunbeds', el: 'Τον Οκτώβριο οι ξαπλώστρες πού πάνε; Μια νύχτα εξαφανίζονται όλες.', en: 'Where do the sunbeds go in October? They all vanish in one night.', go: ['Τις είδα στον δρόμο. Στη σειρά, προς τα…', 'I saw them on the road. In a row, heading for…'] },
  { id: 'ka-spot', el: 'Στην Παραλία, τον Αύγουστο, βρήκε ποτέ κανείς να παρκάρει;', en: 'In Paralia, in August, has anybody ever found a parking space?', go: ['Ένας, το ενενήντα οκτώ. Δεν έφυγε ποτέ, γιατί…', 'One man, in ninety-eight. He never left, because…'] },
  { id: 'ka-ducks', el: 'Οι πάπιες στο πάρκο τι ξέρουν και μας κοιτάνε έτσι;', en: 'What do the ducks in the park know, that they look at us like that?', go: ['Ακούνε. Κάθε μεσημέρι κάθεται στο παγκάκι ένας…', 'They listen. Every noon somebody sits on the bench, a…'] },
  { id: 'ka-name', el: 'Η Κατερίνη ποιας Κατερίνας είναι; Στο σόι μου έχουμε τέσσερις και τη διεκδικούν όλες.', en: 'Which Katerina does Katerini belong to? There are four in my family and they all claim it.', go: ['Ήρθε μια κυρία με τα χαρτιά, και έγραφαν…', 'A lady came with the papers, and they said…'] },
  { id: 'ka-kiwi', el: 'Το ακτινίδιο πώς βρέθηκε εδώ; Από την άλλη άκρη του κόσμου είναι.', en: 'How did the kiwi get here? It is from the other end of the world.', go: ['Με ταξί. Ο θείος μου έφερε το πρώτο, από…', 'By taxi. My uncle brought the first one, from…'] },
  { id: 'ka-sea', el: 'Γιατί δεν έφτιαξαν την πόλη στη θάλασσα; Επτά χιλιόμετρα πιο πέρα ήταν.', en: 'Why did they not build the town by the sea? It was seven kilometres further on.', go: ['Εκεί πήγαιναν. Αλλά στα μισά του δρόμου…', 'That is where they were going. But halfway there…'] },
  { id: 'ka-summit', el: 'Στην κορυφή του Ολύμπου έχει ένα βιβλίο που γράφουν όσοι ανεβαίνουν. Ποιος το διαβάζει;', en: 'There is a book on top of Olympus where the climbers write. Who reads it?', go: ['Μια φορά τον χρόνο κατεβαίνει κάποιος και…', 'Once a year somebody comes down and…'] },
  { id: 'ka-coffee', el: 'Στη Μεγάλου Αλεξάνδρου όλη μέρα πίνουν καφέ. Ποιος δουλεύει;', en: 'On Megalou Alexandrou they drink coffee all day. Who does the work?', go: ['Πάνε με βάρδιες. Η πρωινή κάθεται ως τις…', 'They do it in shifts. The morning one sits until…'] },
  { id: 'ka-flipflop', el: 'Στη θάλασσα χάνεται πάντα η μία παντόφλα. Η άλλη πού πάει;', en: 'The sea always takes one flip-flop. Where does it go?', go: ['Απέναντι, στη Χαλκιδική. Εκεί έχει έναν που…', 'Across the water, to Chalkidiki. There is a man there who…'] },
  { id: 'ka-scared', el: 'Έχετε φοβηθεί ποτέ με πελάτη;', en: 'Has a passenger ever scared you?', go: ['Μια φορά, νύχτα. Φορούσε σεντόνι και ζήτησε Όλυμπο…', 'Once, at night. He wore a sheet and asked for Olympus…'] },
];
const openersEn = [
  { id: 'ka-e1', en: 'I have been here for five days. Is there really a mountain?', el: 'Είμαι εδώ πέντε μέρες. Υπάρχει στ’ αλήθεια βουνό;', go: ['Υπάρχει. Το βγάζουν μόνο όταν…', 'There is. They only bring it out when…'] },
  { id: 'ka-e2', en: 'If I climb up there, who do I ask for?', el: 'Αν ανέβω εκεί πάνω, ποιον να ζητήσω;', go: ['Όχι τον μεγάλο. Χτυπήστε στον δεύτερο όροφο και…', 'Not the big one. Ring at the second floor and…'] },
  { id: 'ka-e3', en: 'Everybody on this beach got up at six to put down a towel. Why?', el: 'Όλοι σε αυτή την παραλία ξύπνησαν στις έξι για να βάλουν μια πετσέτα. Γιατί;', go: ['Μια φορά ένας άργησε. Τον βρήκαν στη…', 'Once a man was late. They found him in…'] },
  { id: 'ka-e4', en: 'An old lady gave me eleven kiwis. What do I owe her?', el: 'Μια κυρία μου έδωσε έντεκα ακτινίδια. Τι της χρωστάω;', go: ['Τίποτα. Αλλά από τώρα ανήκετε στην…', 'Nothing. But from now on you belong to…'] },
];

/** What passengers talk about, as in src/game/chat.js. */
const talks = [
  { id: 'ka-view', say: [['Πήρα σπίτι με θέα Όλυμπο.', 'I bought a flat with a view of Olympus.']], ask: [
    [['Και; Φαίνεται;', 'And? Can you see it?'], [['Το γράφει το συμβόλαιο. Εγώ δεν τον έχω δει ακόμα.', 'It says so in the contract. I haven’t seen it yet.']], 1],
    [['Καλορίζικο.', 'Congratulations.'], [['Ευχαριστώ. Το σύννεφο ήταν μέσα στην τιμή.', 'Thank you. The cloud was included in the price.']], 1]] },
  { id: 'ka-relatives', say: [['Τον χειμώνα έχω δύο ξαδέρφια.', 'In winter I have two cousins.'], ['Τον Αύγουστο έχω δεκαεπτά.', 'In August I have seventeen.']] },
  { id: 'ka-kiwis', say: [['Ο γείτονας έφερε ακτινίδια. Μια τσάντα.', 'My neighbour brought kiwis. A bagful.']], ask: [
    [['Ωραία.', 'How nice.'], [['Κι ο άλλος γείτονας. Κι ο κουμπάρος.', 'So did the other neighbour. And my best man.']], 1],
    [['Θέλετε να μου δώσετε;', 'Would you like to give me some?'], [['Κοιτάξτε στο πορτμπαγκάζ. Τα έχω βάλει ήδη.', 'Look in the boot. I have already put them in.']], 1]] },
  { id: 'ka-sand', say: [['Έκανα ένα μπάνιο τον Αύγουστο.', 'I went for one swim in August.'], ['Ακόμα βρίσκω άμμο στην τσέπη. Στο παλτό.', 'I still find sand in my pocket. In my winter coat.']] },
  { id: 'ka-coffee', say: [['Βγήκα για έναν γρήγορο καφέ στις δέκα.', 'I went out for a quick coffee at ten.']], ask: [
    [['Και;', 'And?'], [['Τώρα γυρίζω. Ήταν γρήγορος.', 'I’m on my way home now. It was a quick one.']], 1],
    [['Έχει δουλειά η μέρα.', 'There’s work to do.'], [['Γι’ αυτό το λέω γρήγορο.', 'That’s why I call it quick.']], 0]] },
  { id: 'ka-climb', say: [['Ο γιος μου ανέβηκε στον Όλυμπο. Δύο χιλιάδες εννιακόσια μέτρα.', 'My son climbed Olympus. Two thousand nine hundred metres.'], ['Τα σκουπίδια, από τον δεύτερο όροφο, δεν τα κατεβάζει.', 'He won’t take the rubbish down from the second floor.']] },
  { id: 'ka-languages', say: [['Στην Παραλία μιλάω πέντε γλώσσες.', 'In Paralia I speak five languages.']], ask: [
    [['Πέντε; Μπράβο.', 'Five? Well done.'], [['Ξέρω να λέω «δεν έχει θέση» και στις πέντε.', 'I can say "no parking" in all five.']], 1],
    [['Πού τις μάθατε;', 'Where did you learn them?'], [['Στην ουρά για παγωτό.', 'In the queue for ice cream.']], 1]] },
  { id: 'ka-market', say: [['Πήγα στη λαϊκή για μαϊντανό.', 'I went to the market for parsley.'], ['Πήρα έξι σακούλες. Μαϊντανό ξέχασα.', 'I came back with six bags. I forgot the parsley.']] },
  { id: 'ka-duck', near: ['the Municipal Park', 400], say: [['Μια πάπια στο πάρκο με γνωρίζει.', 'One of the ducks in the park knows me.'], ['Χθες πήγα χωρίς ψωμί. Γύρισε την πλάτη.', 'Yesterday I came without bread. She turned her back.']] },
  { id: 'ka-square', near: ['Eleftherias Square', 300], say: [['Είπαμε να βρεθούμε στην πλατεία, στο άγαλμα.', 'We said we’d meet in the square, by the statue.'], ['Βρήκα όλους τους άλλους. Αυτόν όχι.', 'I met everybody else. Not him.']] },
  { id: 'ka-wet', when: 'rain', say: [['Βρέχει. Οι ξαπλώστρες θα χάρηκαν.', 'It’s raining. The sunbeds will be glad.']] },
  { id: 'ka-night', when: 'night', say: [['Στην Παραλία η μουσική σταματάει στις τρεις.', 'In Paralia the music stops at three.'], ['Στα αυτιά μου κατά τις πέντε.', 'In my ears it stops at about five.']] },
];
const tourist = [
  { id: 'ka-t1', say: [['Ήρθαμε για το βουνό. Μείναμε στην παραλία.', 'We came for the mountain. We stayed on the beach.']], ask: [
    [['Και το βουνό;', 'And the mountain?'], [['Μας βλέπει. Εμείς όχι.', 'It can see us. We can’t see it.']], 1],
    [['Καλά κάνατε.', 'Quite right.'], [['Έτσι είπε και ο άνθρωπος με τις ομπρέλες.', 'That’s what the man with the parasols said.']], 0]] },
  { id: 'ka-t2', say: [['Ρώτησα πότε θα φύγει το σύννεφο. Μου είπαν «αύριο».', 'I asked when the cloud would go. They said "tomorrow".'], ['Αυτό ήταν την Τρίτη.', 'That was on Tuesday.']] },
  { id: 'ka-t3', say: [['Το ξενοδοχείο λέγεται Όλυμπος. Το εστιατόριο λέγεται Όλυμπος.', 'The hotel is called Olympus. The restaurant is called Olympus.'], ['Μόνο το βουνό δεν έχει ταμπέλα.', 'Only the mountain has no sign.']] },
  { id: 'ka-t4', say: [['Έμαθα τρεις λέξεις ελληνικά: καλημέρα, παγωτό, αύριο.', 'I have learned three words of Greek: good morning, ice cream, tomorrow.']] },
];
const hers = {};
/** On the receipt, instead of the shared ones of the same kind. */
const remarks = {
  tour: ['Είδα όλη την Κατερίνη. Δεν την είχα ζητήσει.', 'Στον Όλυμπο δεν ανεβήκαμε. Παντού αλλού, ναι.'],
  bump: ['Μικροζημιές. Για Αύγουστο στην Παραλία το λες και προσοχή.', 'Κάτι χτυπήσαμε. Δεν κατεβήκαμε να δούμε.'],
  lost: ['Ρώτησα αν ξέρει τον δρόμο. Μου έδειξε το βουνό.', 'Χαθήκαμε. Από τη μια βουνό, από την άλλη θάλασσα, και χαθήκαμε.'],
};
const ranks = { any: 'Όποια διεύθυνση θέλετε στην Κατερίνη' };
const shouts = {};
const wares = {};
const admired = {};
/** What the marches are about; what they carry for it is in march.js. */
const causes = ['για δεύτερο καλοκαίρι τον χρόνο', 'για τον Όλυμπο χωρίς σύννεφα', 'για μια θέση στάθμευσης τον Αύγουστο', 'για λίγη ησυχία το μεσημέρι'];
const snack = { say: {}, remarks: [] };
const police = {};

/** Written on walls. The last two with a roller, large, for high up. */
const walls = ['ΤΟ ΒΟΥΝΟ ΕΙΝΑΙ ΕΚΕΙ', 'ΤΟ ΝΟΙΚΙ ΜΑΣ ΤΡΩΕΙ', 'ΚΑΤΩ Η ΔΕΥΤΕΡΑ', 'ΕΔΩ ΗΤΑΝ ΕΝΑ ΣΙΝΕΜΑ', 'ΚΙ ΑΛΛΟ ΚΑΛΟΚΑΙΡΙ', 'ΖΗΤΩ Ο ΥΠΝΟΣ', 'ΑΥΡΙΟ ΘΑ ΦΑΝΕΙ', 'ΘΑΛΑΣΣΑ'];

/** Shops that only some parts of the city have: [words, small line], as LOCAL in src/world/signs.js. */
const shops = {
  beach: [['ΕΙΔΗ ΘΑΛΑΣΣΗΣ|ΣΩΣΙΒΙΑ – ΨΑΘΕΣ', 'και μία παντόφλα'], ['ΕΝΟΙΚΙΑΖΟΜΕΝΑ ΔΩΜΑΤΙΑ|ΔΩΜΑΤΙΑ|ROOMS', 'θέα θάλασσα, αν σκύψετε'], ['ΨΑΡΟΤΑΒΕΡΝΑ|ΜΥΔΙΑ – ΨΑΡΙΑ', 'ό,τι έβγαλε το πρωί'], ['ΓΟΥΝΕΣ|ΔΕΡΜΑΤΙΝΑ', 'και τον Αύγουστο']],
  all: [['ΜΠΟΥΓΑΤΣΑ|ΜΠΟΥΓΑΤΣΑ – ΠΙΤΕΣ', 'κρέμα ή τυρί, τίποτε άλλο'], ['ΟΡΕΙΒΑΤΙΚΑ|ΕΙΔΗ ΒΟΥΝΟΥ', 'για το βουνό που δεν φαίνεται'], ['ΑΚΤΙΝΙΔΙΑ|ΟΠΩΡΟΠΩΛΕΙΟ', 'σας χαρίζουμε και μια τσάντα']],
};
/** For the shelters. */
const posters = [
  { id: 'ka-olympus', big: 'ΟΛΥΜΠΟΣ', text: 'Φαίνεται από εδώ', small: 'Η παρούσα αφίσα δεν ισχύει με συννεφιά.' },
  { id: 'ka-sunbed', big: 'ΞΑΠΛΩΣΤΡΑ', text: 'Μεταχειρισμένη, από κύριο που δεν ξάπλωσε ποτέ', small: 'Παραδίδεται με άμμο.' },
  { id: 'ka-kiwi', big: 'ΠΑΡΤΕ ΑΚΤΙΝΙΔΙΑ', text: 'Σας παρακαλούμε', small: 'Έχουμε κι άλλα.' },
  { id: 'ka-parking', big: 'ΘΕΣΗ', text: 'Χάθηκε στην Παραλία, Αύγουστο', small: 'Αμείβεται όποιος τη βρει. Όχι με χρήματα.' },
];

/** The car radio. The names alone are those that every city has (STATE in src/game/audio.js). */
const radio = ['ΔΕΥΤΕΡΟ', 'KOSMOS', 'ΤΡΙΤΟ', 'ZEPPELIN', 'ΕΡΑ ΣΠΟΡ', 'ME GUSTA', 'LAKKA SOULI', 'MUST X', 'ΚΑΣΕΤΑ'];

/** Where passengers want to go: [as they say it, in English, the street where a cab stops, how it is found on the map if not by its name]. See ../thessaloniki/talk.js. */
const places = [
  ['στην πλατεία Ελευθερίας', 'Eleftherias Square', 'Ειρήνης'],
  ['στο Δημοτικό Πάρκο', 'the Municipal Park', '7ης Μεραρχίας'],
  ['στο θέατρο του Πάρκου', 'the Park Theatre', 'Μητροπολίτου Τραπεζούντος Χρυσάνθου'],
  ['στο Ηρώο, στο πάρκο', 'the War Memorial', 'Μητροπόλεως'],
  ['στην πλατεία Μακεδονίας', 'Makedonias Square', '25ης Μαρτίου'],
  ['στην πλατεία Ηρώων', 'Iroon Square', 'Πλατεία Ηρώων'],
  ['στην πλατεία Πολιτισμού', 'Politismou Square', 'Ειρήνης'],
  ['στην πλατεία Βενιζέλου', 'Venizelou Square', 'Πλατεία Βενιζέλου'],
  ['στη Θεία Ανάληψη, στη Μητρόπολη', 'the Cathedral', 'Ειρήνης'],
  ['στην Αγία Αικατερίνη', 'Agia Aikaterini church', '19ης Μαΐου'],
  ['στην Αγία Άννα', 'Agia Anna church', 'Γ΄ Πάροδος Οδυσσέα Ελύτη'],
  ['στην Αγία Παρασκευή', 'Agia Paraskevi church', 'Αμύντα'],
  ['στον Τίμιο Σταυρό', 'Timios Stavros church', 'Δάφνης'],
  ['στον Άγιο Χαράλαμπο', 'Agios Charalambos church', 'Στρατηγού Ρόκα'],
  ['στην Αγία Τριάδα', 'Agia Triada church', 'Αντωνιάδου'],
  ['στον Άγιο Γεώργιο', 'Agios Georgios church', 'Πυθαγόρα'],
  ['στο Δημαρχείο', 'the Town Hall', 'Δημητρίου Δημάδη'],
  ['στην Εκάβη', 'the Ekavi centre', '7ης Μεραρχίας'],
  ['στη Δημοτική Βιβλιοθήκη', 'the Municipal Library', '7ης Μεραρχίας'],
  ['στην Αστική Σχολή', 'the Astiki School gallery', 'Ειρήνης'],
  ['στη Νομαρχία', 'the Prefecture', 'Μακεδονίας'],
  ['στα Δικαστήρια', 'the Courthouse', 'Καλλικράτους'],
  ['στην Αστυνομία', 'the police station', 'Κατερίνης - Θεσσαλονίκης'],
  ['στα ΚΤΕΛ', 'the bus station', 'Σαπφούς'],
  ['στον Σταθμό', 'the railway station', 'Σιδηροδρομικού Σταθμού'],
  ['στο Πανεπιστήμιο', 'the University', 'Κανελλοπούλου'],
  ['στο Δημοτικό Στάδιο', 'the Municipal Stadium', 'Λυκούργου'],
  ['στο κολυμβητήριο', 'the swimming pool', 'Σπυρομήλιου'],
  ['στο κλειστό γυμναστήριο, στον Σταθμό', 'the sports hall', 'Ανδρομέδας'],
  ['στα Καταφυγιώτικα', 'Katafygiotika', 'Λάππα'],
  ['στον Μυλαύλακο', 'Mylavlakos', 'Ενιπέως'],
  ['στη Νέα Ζωή', 'Nea Zoi', 'Πλάτωνος'],
  ['στα Ευαγγελικά', 'Evangelika', 'Δεληγιάννη'],
  ['στο Βατάν', 'Vatan', 'Πυθαγόρα'],
  ['στα Χηράδικα', 'Chiradika', 'Βαλαωρίτου'],
  ['στην Περίσταση, στην εκκλησία', 'Peristasi', 'Παπαθεοδώρου Καρρά'],
  ['στην Καλλιθέα, στον Άγιο Νικόλαο', 'Kallithea', 'Αριστοτέλους'],
  ['στην Παραλία, στην Αγία Φωτεινή', 'Agia Fotini church, in Paralia', 'Αγίου Νικολάου'],
  ['στον Ναυτικό Όμιλο, στην Παραλία', 'the Nautical Club', 'Αγίου Νικολάου'],
  ['στην Ολυμπιακή Ακτή', 'Olympiaki Akti', 'Ερμού'],
  ['στην παραλία, στην Ολυμπιακή Ακτή', 'the beach of Olympiaki Akti', 'Ήρας'],
];
const sights = [];
const towns = {};
const more = { dialect: {}, openers: [], openersEn: [], talks: [], tourist: [] };

/** draft: nothing of this is recorded yet. */
export default { draft: true, swap, dialect, prompt, people, dealers, openers, openersEn, talks, tourist, more, hers, remarks, ranks, shouts, wares, admired, causes, snack, police, walls, shops, posters, radio, places, sights, towns };
