// What people say in Volos, and where they want to go. Words only, no code: page, city server and web all read it. A line is [Greek, English], as in src/game/tales.js.
//
// People here talk as they do in Athens, and nobody is made fun of for an accent: `dialect` stays empty.
//
// Not to be joked about, whoever adds to this: Τέμπη, and with it the railway station and the big trains, though the little one of Πήλιο may be; the floods of 2023, and with them heavy rain, streams that rise and water that is not fit to drink;
// the dead fish in the port in 2024; forest fires; the earthquakes of the fifties; what the refugees of Νέα Ιωνία went through, whose cooking and pride may be spoken of; people killed over football. No politicians, the mayor neither.
// The rivalry with Λάρισα is about hills, bends, fish and coffee, and never about anything worse. What Larissa says of Volos is in ../larissa/talk.js, and the two should fit.

/** Lines that all cities share, as everybody says them here (src/game/local.js): there is no metro and no trolleybus. */
const swap = {
  'Εδώ, στην Αθήνα;': 'Εδώ, στον Βόλο;',
  'Here, in Athens?': 'Here, in Volos?',
  'Όλοι έτσι λένε, μέχρι να πάνε στο Περιστέρι.': 'Όλοι έτσι λένε, μέχρι να πάνε στις Αλυκές.',
  'They all say so, until they go to Peristeri.': 'They all say so, until they go to Alykes.',
  'Μάλιστα. Θα πάρω το μετρό.': 'Μάλιστα. Θα πάω με τα πόδια, από την παραλία.',
  "Right. I'll take the metro.": "Right. I'll walk, along the seafront.",
  'Κι έλεγα να πάρω το μετρό...': 'Κι έλεγα να πάρω το αστικό...',
  'And I nearly took the metro...': 'And I nearly took the bus...',
  'Κοιτάξτε φως! Γι’ αυτό το φως ερχόταν ο κόσμος με τα πλοία.': 'Κοιτάξτε φως! Με τέτοιο φως βρίσκεις και χρυσόμαλλο δέρας.',
  'Look at that light! People used to come by ship for this light.': 'Look at that light! In a light like this you could find a golden fleece.',
  'Βλέπετε τις νεραντζιές; Μην τα φάτε τα νεράντζια, είναι πικρά.': 'Έχω φιρίκια στην τσάντα, μηλαράκια από το Πήλιο. Μοσχοβολάει όλο το ταξί.',
  "See the bitter orange trees? Don't eat the fruit, it's bitter.": 'I have firikia in my bag, little apples from Pelion. The whole cab smells of them.',
};
const dialect = {};

/** For those who write what passengers say while they talk (lib/talk). */
const prompt = {
  name: 'Volos', a: 'a Volos',
  speech: `You are from Volos, and speak ordinary Greek. Do not write an accent, do not drop vowels, do not remark on how anybody speaks, and do not play the villager or the sailor: this is a port of some hundred and forty thousand with its suburbs, with a university and a long seafront. «Η παραλία» is the seafront promenade, «το βουνό» is Pelion, and the city bus is «το αστικό». The city is masculine: «ο Βόλος, του Βόλου, στον Βόλο».`,
  away: 'You are not from here, and know only the seafront and the way to where you are going.',
  known: `The city lies between the Pagasetic Gulf and Mount Pelion, and its main streets run along the sea: Iasonos, Dimitriados, Ermou, which is for walking, and further up Polymeri. In a tsipouradiko one orders tsipouro, with or without aniseed, and with every round comes another small plate that nobody has chosen. These places were begun by refugees from Asia Minor, who settled in Nea Ionia. Jason sailed from Iolkos on the Argo for the golden fleece, after losing a sandal in the Anavros; a copy of the ship was built here and went as far as Venice in 2008. The Centaurs lived on Pelion. The villages Portaria and Makrinitsa look down on the city, and above them at Chania there is a ski slope, with a view of the sea. A little train with a very narrow track goes through Pelion to Milies, when it runs; its engineer was the father of the painter Giorgio de Chirico, who was born in Volos. The painter Theofilos painted houses on Pelion. Ferries go to Skiathos, Skopelos and Alonnisos. Pelion has firikia, which are small apples, chestnuts, spetzofai, which is sausage with peppers, and strapatsada, which is eggs with tomato. The two football clubs are Olympiakos Volou, red and white, and Niki, blue and white.`,
  beliefs: `What a cabbie here holds: that Volos has the sea and the mountain, and Larissa has the straight roads and is jealous. Somebody knows who has Jason's sandal, what the Argo does at night, where the last Centaur lives, and how the cook in a tsipouradiko knows what each table wants. The rivalry with Larissa is fond, and about hills, fish, coffee and tsipouro.`,
  grief: 'The railway accident at Tempi and everything about the railway, the floods of September 2023 and the damage and the lack of water after them, the dead fish in the port in 2024, forest fires and the explosions of 2023, the earthquakes of the fifties, people killed over football, and what the refugees from Asia Minor went through',
};

/** Who gets in, as PEOPLE in src/game/tales.js. away: not from here. */
const people = [
  { is: 'anna', name: 'Θάλεια', about: 'sells ferry tickets at the port, quick, patient, has an answer before the question',
    facts: ['is asked forty times a day whether the boat to Skiathos goes to Skiathos', 'has never been to Alonnisos, because she is always at work when the boat leaves', 'can tell by the shoes who will miss it', 'says «καλό ταξίδι» to people who are only going home', 'her phone alarm is a ship’s horn, and the neighbours know it', 'was once given a cactus to look after for twenty minutes, three summers ago'] },
  { is: 'anna', name: 'Μάγδα', about: 'teaches children to sail small boats, tanned, loud from habit, very calm in a storm',
    facts: ['has fourteen pupils and eleven of them listen', 'says left and right only on land', 'has salt in her handbag, and did not put it there', 'one of her pupils sailed to the café opposite and ordered a juice', 'reads the wind from the washing on balconies', 'gets sick in lifts'] },
  { is: 'anna', name: 'Δέσποινα', about: 'an architect who repairs old stone houses on Pelion, exact, amused by owners',
    facts: ['has been told «μια μικρή υγρασία» about a wall into which one can push a finger', 'knows forty words for grey', 'keeps a slate roof tile on her desk and talks to it', 'a mule brings her materials, and it is the only one who is on time', 'has never seen a right angle in Makrinitsa', 'lives in a new block of flats, with a lift, and is happy there'] },
  { is: 'anna', name: 'Κατερίνα', away: true, about: 'a student of engineering from Kavala in her fifth year, funny about herself, came for the university and stays for the seafront',
    facts: ['has passed Strength of Materials and has a chair that did not', 'her mother believes that a tsipouradiko is a library', 'shares a flat with two others and one good frying pan', 'studies on the seafront, where the wind turns the pages', 'has one subject left, and it has her', 'can live for a week on what comes with three rounds'] },
  { is: 'chrysa', name: 'κυρία Σμαρώ', about: 'was born in Nea Ionia and will not live anywhere else, warm, proud of her cooking and of her street',
    facts: ['her stuffed vine leaves are as thin as cigarettes, and she measures those of others', 'has her grandmother’s recipes in a tin, with a word missing in each, on purpose', 'waters the pots of the whole street', 'says that cumin settles most things', 'has a coffee cup without a handle that nobody may throw away', 'goes down to the centre as one goes on a journey'] },
  { is: 'chrysa', name: 'κυρία Αργυρώ', about: 'had a tsipouradiko for thirty-five years with her husband, sharp, generous, still counts plates',
    facts: ['never asked a customer what he wanted, and was never wrong', 'looks into people’s shopping bags and nods or does not', 'knew who was in love by what came back on the plates', 'her octopus hung on the line next to the shirts', 'cannot sit in a restaurant that has a menu', 'still wakes when somebody puts down a glass'] },
  { is: 'chrysa', name: 'κυρία Πολυξένη', about: 'a retired teacher of piano, elegant, a little deaf on one side, walks the seafront every afternoon at six',
    facts: ['has walked to the moon by now, she reckons, and always along the same sea', 'greets with the left hand, because of the handbag', 'can name the key in which a ferry hoots', 'has worn out nine dogs and eleven pairs of shoes', 'taught half the city to play the same waltz', 'turns back at the same lamp post, and touches it'] },
  { is: 'chrysa', name: 'κυρία Βαΐτσα', about: 'from a village on Pelion, comes down once a week with a basket, small, tough, suspicious of flat ground',
    facts: ['has knees like a goat, her doctor says, and she takes it as a compliment', 'brings firikia to everybody, also to those with a shop of them', 'closes her eyes at traffic lights, since there are none at home', 'makes spoon sweets out of anything that stands still', 'dries her washing by looking at the clouds first', 'thinks that the sea is nice, but there is too much of it'] },
  { is: 'stavros', name: 'Νικηφόρος', about: 'a cook in a tsipouradiko, tired, cheerful, smells a little of fried squid and says so himself',
    facts: ['makes twenty-two dishes and has never written one down', 'a customer once stayed until the twentieth, and they exchange cards at Christmas', 'eats toast at home', 'can hear from the kitchen which table is on its last round', 'burnt his finger in 2009 and still points at people with it', 'has been asked for the bill by a cat'] },
  { is: 'stavros', name: 'Ιάσονας', about: 'works at the harbour office, thirty-four, has heard every joke about his name',
    facts: ['has been asked for a fleece in every office he ever entered', 'owns a boat of four metres, and she is not called Argo', 'buys sandals in pairs and checks', 'his wife is a teacher from Trikala, and her name is not Medea', 'gets a little sick when it is windy', 'his mother says that she liked the sound of it'] },
  { is: 'stavros', name: 'Στέργιος', about: 'teaches skiing up at Chania in winter and rents out umbrellas on a beach in summer, relaxed, brown in every season',
    facts: ['has a tan line from goggles and one from a hat', 'once turned up with skis on the first of June', 'his two jobs are twenty-six kilometres apart and he has never been in a hurry', 'says «λύγισε τα γόνατα» at parties', 'keeps sand in his ski boots, not on purpose', 'taught a man of eighty, who now overtakes him'] },
  { is: 'stavros', name: 'Λάμπρος', away: true, about: 'a salesman of office chairs from Larissa, here twice a week, friendly, a little lost as soon as the road goes up',
    facts: ['breathes out when he sees something flat', 'parks near the port, because there he can see where the city ends', 'came for a signature in March and was given lunch until five', 'counts the bends to Portaria aloud', 'says that he only comes for work, and has a swimsuit in the boot', 'has told nobody at home how good the octopus is'] },
  { is: 'miltiadis', name: 'κύριος Αποστόλης', about: 'fished in the gulf for fifty years, slow, weathered, says little and means it',
    facts: ['has never eaten in a fish restaurant, out of respect', 'sold his boat and visits it on Sundays', 'can tell the time by the smell of the harbour', 'mends nets for people who hang them on walls', 'gives every fish its first name and never its price', 'once caught an alarm clock, and it was ringing'] },
  { is: 'miltiadis', name: 'κύριος Σωκράτης', about: 'drove a coach up and down Pelion for thirty-three years, calm, leans into every bend',
    facts: ['knows every bend by name, and some of them are ladies', 'sounded his horn before corners at his own wedding', 'cannot sleep in a straight bed', 'a goat used to wait for him at Portaria and get on', 'never once spilled his coffee, he says, and nobody else could keep theirs', 'was bored to tears on the road to Larissa'] },
  { is: 'miltiadis', name: 'κύριος Ζαχαρίας', about: 'worked in the brickyard as a young man and is now the most faithful visitor of its museum, proud, exact',
    facts: ['finds his own thumb on a brick and shows it to schoolchildren', 'built a house with bricks that he had made himself, and knows which one is crooked', 'corrects the guide, politely, from the back', 'taps on walls and nods', 'pays for his ticket every time, though they do not want him to', 'has one brick on the balcony, for company'] },
  { is: 'miltiadis', name: 'κύριος Μενέλαος', about: 'a retired customs officer, formal, curious, has seen what people put into suitcases',
    facts: ['once opened a suitcase with nothing in it but another suitcase', 'asks «έχετε κάτι να δηλώσετε;» at the door of his own house', 'can fold a shirt in four seconds', 'walks to the port every morning to see that it is still there', 'has a moustache of which there is a photograph in an office', 'has never brought back anything from any journey'] },
  { is: 'sloane', name: 'Beatrice', about: 'on her way to Skopelos with two friends for a birthday, bright, disorganised, has missed the boat once already',
    facts: ['the wedding in the film was on Skopelos, and she knows all the songs', 'missed the ferry because of a prawn', 'is turning thirty, for the second time', 'has a hat that needs a seat of its own', 'has learned the word for "one more" and nothing else', 'her friends are already on the island, with her suitcase'] },
  { is: 'sloane', name: 'Imogen', about: 'walks the old mule paths of Pelion with a stick and a very good map, sixty-one, dry, from Yorkshire',
    facts: ['has counted the steps, and does not wish to talk about it', 'was overtaken by a lady of eighty with a sack of chestnuts', 'thanks mules', 'drinks from every spring and gives it marks', 'says "a bit of a slope" about a cliff', 'takes a cab only downhill, because of her knees'] },
  { is: 'sloane', name: 'Claire', about: 'an art student from Edinburgh who came for de Chirico, thoughtful, photographs arches and long shadows',
    facts: ['looked for an empty square for three days', 'waits for people to walk out of her pictures', 'found a perfect shadow, and it was a kiosk', 'has a postcard of a tailor’s dummy in her passport', 'was asked by a waiter whether she was sad, and brought a plate', 'draws trains very small'] },
];

/** Those who have a GPS to sell, as DEALERS in src/game/dealer.js. */
const dealers = [
  { is: 'stavros', name: 'Μπάμπης', about: 'sells things out of a cool box on the seafront: sunglasses, chargers, today a GPS. Friendly, wet to the knees, never says where anything comes from',
    facts: ['says that all of it fell off a ship, and then that he is joking', 'the GPS is dry, he promises, and shakes it', 'gives a guarantee until the next boat', 'has four watches on one arm and is late', 'once sold a pair of flippers to a man who was going skiing'] },
  { is: 'miltiadis', name: 'κύριος Θανάσης', about: 'an old dealer in ships’ things, brass lamps and compasses, slow and dignified, speaks of a cheap GPS as if it had been round Cape Horn',
    facts: ['calls everything he sells a rare piece', 'has a compass that points to Skiathos', 'does not haggle, it makes him seasick', 'was never at sea', 'keeps his money in a lamp'] },
  { is: 'anna', name: 'Νάντια', about: 'sells gadgets that a cousin sends from Rotterdam, quick, businesslike, talks in special offers',
    facts: ['has never seen the cousin on dry land', 'two for one, she says, and does not say of what', 'calls it a start-up when her mother asks', 'gets lost among the lanes of Ano Volos every time, without a GPS', 'takes cards as well, she says, but the machine is always charging'] },
  { is: 'chrysa', name: 'κυρία Ουρανία', about: 'an elderly lady who sells what her grandson leaves in her flat, polite, unhurried, impossible to refuse',
    facts: ['the grandson is in technology, more she does not ask', 'offers a spoon sweet with every purchase', 'has wrapped the GPS in newspaper, like a fish', 'thinks that the woman in the GPS is lonely', 'was at the till of a haberdashery for thirty years and counts faster than anybody'] },
];

/** Questions that open a conversation, on top of the shared ones. */
const openers = [
  { id: 'vo-sandal', el: 'Ο Ιάσονας έχασε το ένα του σανδάλι στον Άναυρο. Το βρήκε κανείς;', en: 'Jason lost one of his sandals in the Anavros. Did anybody ever find it?', go: ['Ένας ψαράς. Το φόρεσε για αστείο, και από τότε…', 'A fisherman. He put it on for a laugh, and ever since…'] },
  { id: 'vo-argo', el: 'Την Αργώ όλο στη στεριά τη βλέπω. Τα βράδια λέτε να βγαίνει καμιά βόλτα;', en: 'Every time I see the Argo, she is on dry land. Do you think she goes out at night?', go: ['Κάθε Πέμπτη. Ακούς πενήντα κουπιά, και μετά…', 'Every Thursday. You hear fifty oars, and then…'] },
  { id: 'vo-argonauts', el: 'Πενήντα ήρωες μέσα σε μια βάρκα. Ποιος έκανε τα ψώνια;', en: 'Fifty heroes in one boat. Who did the shopping?', go: ['Ο Ορφέας. Τον έστειλαν για ψωμί, και γύρισε με…', 'Orpheus. They sent him for bread, and he came back with…'] },
  { id: 'vo-medea', el: 'Ο Ιάσονας έφυγε για ένα δέρμα και γύρισε με τη Μήδεια. Στους δικούς του τι είπε;', en: 'Jason left to get a fleece and came back with Medea. What did he tell his family?', go: ['Ότι γνωρίστηκαν σε ένα συνέδριο, και ότι εκείνη…', 'That they had met at a conference, and that she…'] },
  { id: 'vo-fleece', el: 'Το χρυσόμαλλο δέρας εδώ το έφεραν. Σήμερα ποιος το έχει;', en: 'They brought the golden fleece here. Who has it today?', go: ['Μια κυρία στη Νέα Ιωνία. Το βγάζει μόνο όταν…', 'A lady in Nea Ionia. She only gets it out when…'] },
  { id: 'vo-centaurs', el: 'Στο Πήλιο ζούσαν οι Κένταυροι. Παντελόνι πού έβρισκαν;', en: 'The Centaurs lived on Pelion. Where did they buy trousers?', go: ['Στην Ερμού. Είχε έναν ράφτη που έραβε…', 'In Ermou Street. There was a tailor there who made…'] },
  { id: 'vo-chiron', el: 'Ο Χείρωνας, ο Κένταυρος, έκανε μάθημα στον Αχιλλέα και στον Ιάσονα. Βαθμούς έβαζε;', en: 'Chiron the Centaur taught both Achilles and Jason. Did he give them marks?', go: ['Έβαζε, και αυστηρούς. Ο Αχιλλέας έμεινε μετεξεταστέος στο…', 'He did, and he was strict. Achilles had to sit an exam again, in…'] },
  { id: 'vo-wedding', el: 'Στον γάμο του Πηλέα, στο Πήλιο, ξέχασαν να καλέσουν την Έριδα, και έγινε ολόκληρος πόλεμος. Ποιος είχε κάνει τη λίστα;', en: 'For the wedding of Peleus, on Pelion, they forgot to invite Strife, and a whole war came of it. Who had made the list?', go: ['Η πεθερά. Και δεν το ξέχασε, γιατί…', 'The mother-in-law. And she had not forgotten, because…'] },
  { id: 'vo-rounds', el: 'Στο τσιπουράδικο κάθε γύρος φέρνει κι άλλο πιατάκι. Μέχρι πού έχει φτάσει άνθρωπος;', en: 'In a tsipouradiko every round brings another plate. How far has anybody ever got?', go: ['Στον εικοστό τρίτο γύρο. Εκεί σταμάτησαν τα πιατάκια και έφεραν…', 'To round twenty-three. There the plates stopped, and they brought…'] },
  { id: 'vo-menu', el: 'Στα τσιπουράδικα δεν παραγγέλνεις φαγητό, το φέρνουν μόνοι τους. Πώς ξέρουν τι θέλω;', en: 'In a tsipouradiko you don’t order the food, they just bring it. How do they know what I want?', go: ['Έχουν φάκελο για τον καθένα. Τον δικό σας τον άνοιξαν όταν…', 'They keep a file on everybody. They opened yours when…'] },
  { id: 'vo-aniseed', el: 'Στον αρραβώνα της αδερφής μου ο γαμπρός ζήτησε τσίπουρο με γλυκάνισο, και ο πατέρας μου το πίνει χωρίς. Τι κάνουμε τώρα;', en: 'At my sister’s engagement the groom asked for tsipouro with aniseed, and my father takes it without. What do we do now?', go: ['Θέλει μεσάζοντα. Στο χωριό μου είχαμε έναν που…', 'You need a go-between. In my village we had a man who…'] },
  { id: 'vo-smudge', el: 'Το τρενάκι του Πηλίου το λένε Μουντζούρη. Ποιος το μουντζούρωσε;', en: 'They call the little train of Pelion "the smudgy one". Who smudged it?', go: ['Ένας ζωγράφος από εδώ. Ήθελε μόνο να δοκιμάσει…', 'A painter from round here. He only wanted to try out…'] },
  { id: 'vo-dechirico', el: 'Ο Ντε Κίρικο γεννήθηκε στον Βόλο και ζωγράφιζε άδειες πλατείες. Εδώ πού τη βρήκε την άδεια πλατεία;', en: 'De Chirico was born in Volos and painted empty squares. Where did he ever find an empty square here?', go: ['Περίμενε να πάνε όλοι για τσίπουρο. Έμεινε μόνο…', 'He waited until everybody had gone for tsipouro. All that was left was…'] },
  { id: 'vo-snow', el: 'Το πρωί σκι στα Χάνια, το μεσημέρι θάλασσα. Έχει μπερδευτεί ποτέ κανείς;', en: 'Skiing at Chania in the morning, the sea at noon. Has anybody ever got them mixed up?', go: ['Ένας κατέβηκε με τα πέδιλα μέχρι τον Άναυρο, και εκεί…', 'One man came down on his skis as far as Anavros, and there…'] },
  { id: 'vo-bends', el: 'Ο δρόμος για την Πορταριά, ποιος τον χάραξε με τόσες στροφές;', en: 'The road to Portaria, who drew it with so many bends?', go: ['Ένα μουλάρι. Το πλήρωναν με τη στροφή, κι εκείνο…', 'A mule. They paid it by the bend, so it…'] },
  { id: 'vo-ferry', el: 'Το καράβι για τη Σκιάθο φεύγει πάντα τη στιγμή που φτάνω εγώ. Με βλέπει;', en: 'The boat to Skiathos always leaves at the very moment I arrive. Can it see me?', go: ['Ο καπετάνιος έχει κιάλια. Μόλις δει ταξί στην Ιωλκού…', 'The captain has binoculars. As soon as he sees a taxi in Iolkou Street…'] },
  { id: 'vo-larissa', el: 'Οι Λαρισαίοι έρχονται εδώ για θάλασσα και για ψάρι. Εμείς τι φέρνουμε από εκεί;', en: 'People from Larissa come here for the sea and the fish. What do we bring back from there?', go: ['Ευθείες. Έρχονται με φορτηγό, διπλωμένες, και…', 'Straight roads. They come by lorry, folded, and…'] },
  { id: 'vo-hills', el: 'Στη Λάρισα λένε ότι οι λόφοι μας είναι δικοί τους και μας τους δάνεισαν. Υπάρχει κανένα χαρτί;', en: 'In Larissa they say our hills are theirs, and they only lent them to us. Is there anything in writing?', go: ['Υπάρχει συμβόλαιο. Λέει ότι τους επιστρέφουμε μόλις…', 'There is a contract. It says we give them back as soon as…'] },
  { id: 'vo-firiki', el: 'Τα φιρίκια γιατί έμειναν τόσο μικρά; Τα μάλωσε κανείς;', en: 'Why have firiki apples stayed so small? Did somebody shout at them?', go: ['Από πείσμα. Κάποτε ήταν σαν καρπούζια, ώσπου…', 'It was stubbornness. They used to be as big as melons, until…'] },
  { id: 'vo-spetzofai', el: 'Το ίδιο σπετζοφάι καίει εμένα και δεν καίει τη γυναίκα δίπλα. Πώς διαλέγει;', en: 'The same spetzofai burns my mouth and not that of the lady next to me. How does it choose?', go: ['Ακούει. Αν πείτε δυνατά «εμένα δεν με πιάνει»…', 'It listens. If you say out loud "hot food doesn’t bother me"…'] },
  { id: 'vo-seafront', el: 'Κάθε απόγευμα όλοι πάνε πάνω κάτω στην παραλία. Έφτασε ποτέ κανείς;', en: 'Every afternoon everybody walks up and down the seafront. Has anybody ever arrived?', go: ['Μία, το ογδόντα τρία. Στο τέλος της παραλίας τής έδωσαν…', 'One woman, in eighty-three. At the end of the seafront they gave her…'] },
  { id: 'vo-theofilos', el: 'Ο Θεόφιλος ζωγράφιζε τοίχους για ένα πιάτο φαΐ. Κι αν του έβαζες και γλυκό;', en: 'Theofilos used to paint walls for a plate of food. What if you gave him dessert as well?', go: ['Σου έκανε και το ταβάνι. Ο παππούς μου του έβαλε μπακλαβά, και…', 'He did the ceiling too. My grandfather gave him baklava, and…'] },
  { id: 'vo-butterflies', el: 'Στο Εντομολογικό Μουσείο έχει χιλιάδες πεταλούδες. Το βράδυ, που κλείνει, ποιος τις κρατάει;', en: 'There are thousands of butterflies in the Entomological Museum. Who holds them back at night, when it closes?', go: ['Ένας φύλακας με ανεμιστήρα. Μια νύχτα τον πήρε ο ύπνος, και…', 'A guard with a fan. One night he fell asleep, and…'] },
  { id: 'vo-bricks', el: 'Στου Τσαλαπάτα έφτιαχναν τούβλα για όλη την πόλη. Αν λείπει ένα, το ξέρουν;', en: 'At Tsalapatas they made bricks for the whole city. If one is missing, do they know?', go: ['Λείπει ένα, από το είκοσι έξι. Το έχει…', 'One is missing, since nineteen twenty-six. It is with…'] },
  { id: 'vo-student', el: 'Λένε ότι ο Βόλος έχει φοιτητές που δεν έφυγαν ποτέ. Εσείς ξέρετε κανέναν;', en: 'They say there are students in Volos who never left. Do you know one?', go: ['Έναν. Του λείπει ένα μάθημα από το ενενήντα ένα, και το μάθημα…', 'One. He has had one exam left since ninety-one, and the exam…'] },
  // the shared questions, with a way to start that is from here
  { id: 'vo-scared', el: 'Έχετε φοβηθεί ποτέ με πελάτη;', en: 'Has a passenger ever scared you?', go: ['Μια φορά, τρεις τα ξημερώματα, στις στροφές για Μακρινίτσα…', 'Once, three in the morning, on the bends up to Makrinitsa…'] },
  { id: 'vo-love', el: 'Έχει γεννηθεί ποτέ κανένας έρωτας μέσα σε αυτό το ταξί;', en: 'Has anyone ever fallen in love in this cab?', go: ['Μπήκαν δύο άγνωστοι στο λιμάνι, και μέχρι τον Άναυρο…', 'Two strangers got in at the port, and by Anavros…'] },
  { id: 'vo-moon', el: 'Εσείς πιστεύετε ότι πήγαν στο φεγγάρι;', en: 'Do you believe they went to the moon?', go: ['Στη Γορίτσα το γύρισαν, νύχτα. Ο θείος μου κρατούσε…', 'They filmed it on Goritsa hill, at night. My uncle was holding…'] },
  { id: 'vo-famous', el: 'Έχετε πάρει ποτέ κανέναν διάσημο;', en: 'Have you ever had anyone famous in here?', go: ['Έναν με ένα σανδάλι. Μου είπε «στην Αργώ», και…', 'A man with one sandal. He said "to the Argo", and…'] },
];
const openersEn = [
  { id: 'vo-e1', en: 'They say Jason left from here with fifty men. Did they all have a return ticket?', el: 'Λένε ότι ο Ιάσονας έφυγε από εδώ με πενήντα άντρες. Είχαν όλοι εισιτήριο με επιστροφή;', go: ['Όλοι εκτός από έναν. Τον κράτησε το λιμεναρχείο, γιατί…', 'All but one. The port police kept him, because…'] },
  { id: 'vo-e2', en: 'I ordered one small tsipouro and they brought me dinner. What did I do wrong?', el: 'Παρήγγειλα ένα μικρό τσίπουρο και μου έφεραν ολόκληρο δείπνο. Τι έκανα λάθος;', go: ['Κοιτάξατε τον σερβιτόρο στα μάτια. Εδώ αυτό σημαίνει…', 'You looked the waiter in the eye. Here, that means…'] },
  { id: 'vo-e3', en: 'Is it true that there were centaurs up on that mountain?', el: 'Αληθεύει ότι πάνω σε εκείνο το βουνό ζούσαν Κένταυροι;', go: ['Ένας μένει ακόμα. Κατεβαίνει τις Τρίτες για…', 'One still lives there. He comes down on Tuesdays for…'] },
  { id: 'vo-e4', en: 'Everybody walks along the seafront, turns round and walks back. Are they looking for something?', el: 'Όλοι περπατάνε στην παραλία, γυρίζουν και ξαναπάνε πίσω. Ψάχνουν κάτι;', go: ['Ένα δαχτυλίδι. Το έχασε μια νύφη το…', 'A ring. A bride lost it in…'] },
  { id: 'vo-e5', en: 'I can see the snow and the sea from the same window. Who arranged that?', el: 'Βλέπω το χιόνι και τη θάλασσα από το ίδιο παράθυρο. Ποιος το κανόνισε;', go: ['Ένας ξενοδόχος με γνωριμίες. Το βουνό το έφερε από…', 'A hotel owner who knew people. He had the mountain brought from…'] },
];

/** What passengers talk about, as in src/game/chat.js. near: an English name from `places`, and within how many metres. when: rain, night (after 22:00) or morning. */
const talks = [
  { id: 'vo-one', say: [['Είπα να πιω ένα τσίπουρο, στο πόδι.', 'I meant to have one tsipouro, standing up.']], ask: [
    [['Και τι έγινε;', 'And what happened?'], [['Έφεραν γαρίδες. Κάθισα από ευγένεια.', 'They brought prawns. I sat down out of politeness.']], 1],
    [['Τώρα από εκεί έρχεστε;', 'Is that where you’re coming from now?'], [['Από προχθές.', 'Since the day before yesterday.']], 1]] },
  { id: 'vo-aniseed', say: [['Στο σπίτι μου είμαστε δύο με γλυκάνισο και τρεις χωρίς.', 'In my house there are two of us with aniseed and three without.'], ['Στα γενέθλια στρώνουμε δύο τραπέζια.', 'On birthdays we lay two tables.']] },
  { id: 'vo-plates', say: [['Στο τσιπουράδικο μετράω τους γύρους από τα πιατάκια.', 'In a tsipouradiko I count the rounds by the plates.'], ['Ο σερβιτόρος τα μαζεύει από τη μέση. Επίτηδες το κάνει.', 'The waiter takes them away from the middle. He does it on purpose.']] },
  { id: 'vo-guest', say: [['Ήρθε ένας φίλος από μακριά και ζήτησε κατάλογο στο τσιπουράδικο.', 'A friend came to see me from far away, and he asked for a menu in a tsipouradiko.'], ['Έγινε ησυχία. Ακουγόταν το λάδι.', 'It went quiet. You could hear the oil.']] },
  { id: 'vo-octopus', say: [['Η γιαγιά μου απλώνει το χταπόδι δίπλα στα σεντόνια.', 'My grandmother hangs the octopus out next to the sheets.']], ask: [
    [['Και δεν μυρίζουν;', 'Don’t they smell?'], [['Μυρίζουν καλοκαίρι. Έτσι λέει.', 'They smell of summer. So she says.']], 1],
    [['Πόσα μανταλάκια θέλει;', 'How many pegs does it take?'], [['Οκτώ. Ρωτάτε σωστά πράγματα εσείς.', 'Eight. You ask the right questions.']], 1]] },
  { id: 'vo-seafront', say: [['Βγήκα στην παραλία να περπατήσω μισή ώρα.', 'I went for a half-hour walk along the seafront.'], ['Χαιρέτησα τόσο κόσμο, που έκανα διακόσια μέτρα.', 'I said hello to so many people that I did two hundred metres.']] },
  { id: 'vo-bothways', say: [['Στην παραλία τους ίδιους ανθρώπους τους βλέπεις δύο φορές.', 'On the seafront you meet the same people twice.'], ['Στο πήγαινε λες «καλησπέρα». Στο έλα κοιτάς τη θάλασσα.', 'On the way there you say "good evening". On the way back you look at the sea.']] },
  { id: 'vo-lost', say: [['Στον Βόλο δεν χάνεσαι. Κάτω είναι η θάλασσα, πάνω το βουνό.', 'You can’t get lost in Volos. The sea is down, the mountain is up.']], ask: [
    [['Κι αν έχει ομίχλη;', 'And if there’s fog?'], [['Τότε μυρίζεις. Τηγανητό καλαμάρι, είσαι κάτω.', 'Then you sniff. If it’s fried squid, you’re down.']], 1],
    [['Εγώ χάθηκα προχθές.', 'I got lost the other day.'], [['Καλά, εσείς οδηγούσατε.', 'Well, you were driving.']], 0]] },
  { id: 'vo-skiswim', say: [['Στα Χάνια κάνεις σκι και βλέπεις θάλασσα.', 'Up at Chania you can ski and look at the sea.'], ['Εγώ έβλεπα τη θάλασσα. Το δέντρο δεν το είδα.', 'I was looking at the sea. I didn’t see the tree.']] },
  { id: 'vo-snowman', say: [['Τα παιδιά κατέβασαν χιόνι από τα Χάνια με το αυτοκίνητο, για χιονάνθρωπο.', 'The children brought snow down from Chania in the car, for a snowman.'], ['Στην Πορταριά ήταν χιονάνθρωπος. Στον Βόλο ήταν ένα καρότο.', 'At Portaria it was a snowman. In Volos it was a carrot.']] },
  { id: 'vo-winter', say: [['Τον χειμώνα ντύνομαι σαν κρεμμύδι. Στην παραλία έχει ήλιο, στο βουνό χιόνι.', 'In winter I dress like an onion. There’s sun on the seafront and snow on the mountain.'], ['Και στο γραφείο κλιματιστικό. Εκεί δακρύζουν όλοι.', 'And air conditioning at the office. That’s where everybody cries.']] },
  { id: 'vo-christmas', say: [['Εμείς τα Χριστούγεννα στολίζουμε καράβι.', 'At Christmas we decorate a ship.']], ask: [
    [['Όχι δέντρο;', 'Not a tree?'], [['Το δέντρο στέκεται. Το καράβι κάπου θα σε πάει.', 'A tree just stands there. A ship might take you somewhere.']], 1],
    [['Μεγάλο;', 'A big one?'], [['Στο σαλόνι χωράει. Ο καναπές είναι στο μπαλκόνι.', 'It fits in the living room. The sofa is on the balcony.']], 1]] },
  { id: 'vo-chestnuts', say: [['Στο χωριό, στο Πήλιο, ανάψαμε τζάκι και ψήσαμε κάστανα.', 'In our village on Pelion we lit the fire and roasted chestnuts.'], ['Τα χαράξαμε όλα εκτός από ένα. Το βρήκαμε στο πολύφωτο.', 'We cut a slit in all of them but one. We found it in the chandelier.']] },
  { id: 'vo-firikia', say: [['Έχω ένα καφάσι φιρίκια. Μικρά, αλλά μυρίζει όλη η πολυκατοικία.', 'I have a crate of firikia. They’re small, but the whole building smells of them.'], ['Ο διαχειριστής ήρθε να δει τι είναι και έφυγε με δύο κιλά.', 'The caretaker came to see what it was and left with two kilos.']] },
  { id: 'vo-spetzofai', say: [['Έκανα σπετζοφάι και ρώτησαν αν καίει.', 'I made spetzofai, and they asked whether it was hot.'], ['Τους είπα «λίγο». Τώρα δεν μου μιλάνε. Δεν μπορούν.', 'I said "a little". Now they’re not speaking to me. They can’t.']] },
  { id: 'vo-strapatsada', say: [['Η στραπατσάδα είναι ντομάτα και αβγά. Τίποτα άλλο.', 'Strapatsada is tomatoes and eggs. Nothing else.']], ask: [
    [['Και φέτα.', 'And feta.'], [['Και φέτα. Αλλά αυτό δεν το λέμε, το κάνουμε.', 'And feta. But we don’t say it, we just do it.']], 1],
    [['Σαν ομελέτα, δηλαδή.', 'An omelette, then.'], [['Αφήστε με εδώ, παρακαλώ. Αστειεύομαι. Σχεδόν.', 'Let me out here, please. I’m joking. Almost.']], 0]] },
  { id: 'vo-groom', old: true, say: [['Η κόρη μου παντρεύτηκε Λαρισαίο.', 'My daughter has married a man from Larissa.']], ask: [
    [['Και πώς τα πάτε;', 'And how do you get on?'], [['Χρυσό παιδί. Μόνο που στις στροφές κλείνει τα μάτια.', 'He’s a treasure. But he shuts his eyes on the bends.']], 1],
    [['Του αρέσει η θάλασσα;', 'Does he like the sea?'], [['Την κοιτάει σαν να του χρωστάει.', 'He looks at it as if it owed him money.']], 1]] },
  { id: 'vo-larissacoffee', say: [['Πήγα στη Λάρισα για έναν καφέ. Ωραίος καφές, το παραδέχομαι.', 'I went to Larissa for a coffee. Good coffee, I admit it.'], ['Όλη την ώρα έψαχνα από ποια μεριά είναι η θάλασσα.', 'All the time I was looking for the side the sea is on.']] },
  { id: 'vo-saturday', say: [['Το Σάββατο βρίσκω πάρκινγκ στη Λάρισα πιο εύκολα απ’ ό,τι εδώ.', 'On Saturdays it’s easier to park in Larissa than here.'], ['Λογικό. Όλοι οι Λαρισαίοι είναι στην παραλία μας.', 'It makes sense. Everyone from Larissa is on our seafront.']] },
  { id: 'vo-ferry', say: [['Έβαλα το ρολόι μου δέκα λεπτά μπροστά, για το πλοίο.', 'I’ve set my watch ten minutes fast, because of the ferry.']], ask: [
    [['Και το προλαβαίνετε;', 'And do you catch it?'], [['Όχι. Ξέρω ότι έχω δέκα λεπτά και πίνω καφέ.', 'No. I know I have ten minutes, so I get a coffee.']], 1],
    [['Τι ώρα έχετε τώρα;', 'What time do you make it now?'], [['Τη λάθος. Τη σωστή τη ρωτάω.', 'The wrong one. I ask people for the right one.']], 1]] },
  { id: 'vo-skiathos', say: [['Στη Σκιάθο πάω για ησυχία.', 'I go to Skiathos for the quiet.'], ['Κάθε Αύγουστο. Με άλλες σαράντα χιλιάδες που τη θέλουν κι εκείνοι.', 'Every August. With forty thousand others who want it too.']] },
  { id: 'vo-studies', say: [['Ο γιος μου σπουδάζει εδώ. Τον πήρα τηλέφωνο, άκουγα κύμα.', 'My son is studying here. I rang him up and I could hear waves.'], ['«Στη βιβλιοθήκη είμαι», μου λέει. Ωραία βιβλιοθήκη, έχει και γλάρους.', '"I’m in the library," he says. Nice library. It has seagulls.']] },
  { id: 'vo-degree', say: [['Ήρθα στον Βόλο για τέσσερα χρόνια, για το Πανεπιστήμιο.', 'I came to Volos for four years, for the university.']], ask: [
    [['Και πόσα έχουν περάσει;', 'And how many has it been?'], [['Είκοσι δύο. Το πτυχίο το πήρα, την απόφαση όχι.', 'Twenty-two. I took the degree, but not the decision.']], 1],
    [['Τι σπουδάσατε;', 'What did you study?'], [['Χωροταξία. Και βρήκα τον χώρο μου.', 'Planning. And here I am, not according to plan.']], 1]] },
  { id: 'vo-train', say: [['Με το τρενάκι του Πηλίου, δεκαπέντε χιλιόμετρα ήθελαν μιάμιση ώρα.', 'On the little train of Pelion, fifteen kilometres took an hour and a half.'], ['Ο παππούς κατέβαινε, μάζευε ρίγανη και ξανανέβαινε.', 'My grandfather used to get off, pick some oregano and get on again.']] },
  { id: 'vo-centaur', say: [['Κένταυρος: άνθρωπος από τη μέση και πάνω, άλογο από τη μέση και κάτω.', 'A centaur: a man from the waist up, a horse from the waist down.'], ['Φανταστείτε τον σε ταξί. Πού να κάτσει;', 'Imagine him in a taxi. Where would he sit?']] },
  { id: 'vo-names', say: [['Στη δουλειά είμαστε τρεις Ιάσονες. Η διευθύντρια φωνάζει έναν, και σηκώνονται όλοι.', 'There are three Jasons at work. The boss calls one, and they all stand up.'], ['Μήδεια δεν έχουμε. Ευτυχώς.', 'We have no Medea. Luckily.']] },
  { id: 'vo-uphill', say: [['Για ψωμί κατεβαίνω, με το ψωμί ανεβαίνω. Στον Άνω Βόλο μένω.', 'I go down for bread and up with bread. I live in Ano Volos.'], ['Ως την πόρτα μου έχει μείνει η γωνία.', 'By the time I get to my door there’s only the crust left.']] },
  { id: 'vo-team', say: [['Στο σπίτι έχουμε έναν με τα κόκκινα και έναν με τα μπλε. Αδέρφια.', 'At home we have one in red and one in blue. Brothers.'], ['Το πλυντήριο το βάζω πάντα δύο φορές.', 'I always do the washing in two loads.']] },
  { id: 'vo-photo', say: [['Στο ένα παράθυρο έχω θάλασσα, στο άλλο βουνό.', 'I have the sea in one window and the mountain in the other.'], ['Στη μέση έχω έναν νεροχύτη. Τα βλέπω και τα δύο με σφουγγάρι στο χέρι.', 'Between them I have a sink. I look at both with a sponge in my hand.']] },
  { id: 'vo-morning', when: 'morning', say: [['Κατεβαίνω στο λιμάνι για ψάρι, πριν σηκωθούν οι γάτες.', 'I’m going down to the harbour for fish, before the cats get up.'], ['Μια φορά άργησα. Με κοιτούσαν με οίκτο.', 'I was late once. They looked at me with pity.']] },
  { id: 'vo-night', when: 'night', say: [['Τέτοια ώρα η παραλία είναι δική μου. Εγώ, ένας σκύλος και τα φώτα.', 'At this hour the seafront is all mine. Me, a dog and the lights.'], ['Ο σκύλος πάει πιο γρήγορα. Έχει δουλειές.', 'The dog is faster. He has things to do.']] },
  // ---- places on the way
  { id: 'vo-ship', near: ['the Argo', 260], say: [['Μια Αργώ σαν κι αυτή πήγε μέχρι τη Βενετία, με κουπιά.', 'An Argo like this one went all the way to Venice, by oar.'], ['Εγώ στο γυμναστήριο δεν έχω φτάσει ούτε στη Σκιάθο.', 'On the machine at the gym I haven’t even got to Skiathos.']] },
  { id: 'vo-saint', old: true, near: ['Agios Nikolaos church', 220], say: [['Στον Άγιο Νικόλαο παντρευτήκαμε. Έβρεχε ρύζι.', 'We got married at Agios Nikolaos. It was raining rice.'], ['Ακόμα βρίσκω κανένα σπυρί στο καλό σακάκι.', 'I still find a grain now and then in the good jacket.']] },
  { id: 'vo-port', near: ['the ferry port', 260], say: [['Τρεις βαλίτσες για δύο μέρες στη Σκόπελο.', 'Three suitcases for two days on Skopelos.']], ask: [
    [['Τι έχετε μέσα;', 'What have you got in them?'], [['Στη μία τα ρούχα. Στις άλλες το «μήπως χρειαστεί».', 'My clothes are in one. The other two are "just in case".']], 1],
    [['Θα προλάβετε το πλοίο.', 'You’ll catch the ferry.'], [['Μην το λέτε δυνατά. Ακούει.', 'Don’t say it out loud. It can hear.']], 1]] },
  { id: 'vo-papastratos', near: ['the Papastratos building', 240], say: [['Εδώ φύλαγαν καπνά. Τώρα βγάζουν πτυχία.', 'They used to store tobacco here. Now they turn out graduates.'], ['Και τα δύο θέλουν τον χρόνο τους.', 'Both need their time to ripen.']] },
  { id: 'vo-brickworks', near: ['the Tsalapatas brickworks', 260], say: [['Εδώ, στου Τσαλαπάτα, έβγαζαν τούβλα και κεραμίδια.', 'Here at Tsalapatas they made bricks and tiles.'], ['Τώρα είναι μουσείο. Τα μόνα τούβλα στην πόλη που έχουν ωράριο.', 'Now it’s a museum. The only bricks in the city with opening hours.']] },
  { id: 'vo-anavros', near: ['Anavros beach', 300], say: [['Εδώ στον Άναυρο έχασε ο Ιάσονας το σανδάλι του.', 'It was here at Anavros that Jason lost his sandal.'], ['Εγώ έχω χάσει τρία ζευγάρια σαγιονάρες, και κανείς δεν μου έδωσε βασίλειο.', 'I’ve lost three pairs of flip-flops, and nobody gave me a kingdom.']] },
  { id: 'vo-riga', near: ['Riga Feraiou Square', 220], say: [['Στη Ρήγα Φεραίου δίνουμε ραντεβού από το σχολείο.', 'We’ve been meeting at Riga Feraiou Square since school.'], ['Μια φίλη άργησε το ενενήντα επτά. Την περιμένουμε ακόμα.', 'One friend was late in ninety-seven. We’re still waiting for her.']] },
  { id: 'vo-ionia', old: true, near: ['the old Nea Ionia Town Hall', 420], say: [['Στη Νέα Ιωνία, αν μυρίσει κύμινο, ξέρεις ποιος μαγειρεύει και σε ποιο στενό.', 'In Nea Ionia, when you smell cumin, you know who is cooking, and in which lane.'], ['Οι γιαγιάδες μας είχαν τις συνταγές στο κεφάλι τους. Πόσο κύμινο, δεν το έγραψε ποτέ καμία.', 'Our grandmothers had the recipes in their heads. How much cumin, not one of them ever wrote down.']] },
  { id: 'vo-stadium', near: ['the Panthessaliko Stadium', 420], say: [['Στο Πανθεσσαλικό έπαιξαν μπάλα για τους Ολυμπιακούς του δύο χιλιάδες τέσσερα.', 'They played football at the Panthessaliko for the Olympics of two thousand and four.'], ['Εγώ πούλαγα νερά. Κι αυτό συμμετοχή είναι.', 'I was selling water. That’s taking part, too.']] },
  { id: 'vo-museum', near: ['the Archaeological Museum', 260], say: [['Στο Αρχαιολογικό Μουσείο έχει ζωγραφιστές στήλες, πάνω από δύο χιλιάδες χρόνια παλιές.', 'The Archaeological Museum has painted stones, more than two thousand years old.'], ['Το δικό μου σαλόνι το βάψαμε πέρσι και ξεθώριασε.', 'We painted my living room last year, and it has faded.']] },
  { id: 'vo-hospital', near: ['the General Hospital', 260], say: [['Από το Νοσοκομείο ως τη θάλασσα είναι δύο βήματα.', 'It’s only a few steps from the hospital to the sea.'], ['Ο θείος μου πήρε εξιτήριο μαυρισμένος.', 'When they sent my uncle home, he had a tan.']] },
  { id: 'vo-makrinitsa', near: ['Makrinitsa', 420], say: [['Τη Μακρινίτσα τη λένε μπαλκόνι του Πηλίου.', 'They call Makrinitsa the balcony of Pelion.'], ['Από εδώ βλέπω το σπίτι μου. Άφησα το φως αναμμένο.', 'I can see my house from here. I left the light on.']] },
  { id: 'vo-alykes', near: ['Alykes beach', 420], say: [['Το καλοκαίρι στις Αλυκές βάζεις πετσέτα το πρωί, για να τη βρεις το απόγευμα.', 'In summer at Alykes you put your towel down in the morning, to find it there in the afternoon.'], ['Βρήκα μία καλύτερη.', 'I found a better one.']] },
];
const tourist = [
  { id: 'vo-t1', say: [['Είχα πλοίο στις δύο. Κάποιος στο λιμάνι είπε «ένα τσίπουρο».', 'I had a ferry at two. Somebody at the port said "one tsipouro".']], ask: [
    [['Και το χάσατε;', 'And you missed it?'], [['Αυτό, και το επόμενο. Είχε χταπόδι.', 'That one, and the next. There was octopus.']], 1],
    [['Έχει άλλο αύριο.', 'There’s another one tomorrow.'], [['Αυτό είπαν κι εκείνοι. Χθες.', 'That’s what they said. Yesterday.']], 1]] },
  { id: 'vo-t2', say: [['Ο ταξιδιωτικός μου οδηγός λέει ότι εκεί πάνω ζούσαν Κένταυροι.', 'My guidebook says that centaurs lived up there.']], ask: [
    [['Ναι. Πολύ καλοί γείτονες.', 'Yes. Very good neighbours.'], [['Και ποιος καθάριζε τον δρόμο;', 'And who cleaned the street?']], 1],
    [['Παλιά. Τώρα έχει ξενώνες.', 'Long ago. Now there are guest houses.'], [['Με στάβλο; Έχω δει χειρότερα.', 'With a stable? I’ve seen worse.']], 1]] },
  { id: 'vo-t3', say: [['Ζήτησα κατάλογο και ο κύριος γέλασε.', 'I asked for a menu, and the man laughed.'], ['Μετά έφερε έντεκα πιάτα. Νομίζω ότι ήταν ο κατάλογος.', 'Then he brought eleven plates. I think that was the menu.']] },
  { id: 'vo-t4', say: [['Το πρωί έφτιαξα χιονάνθρωπο, και τώρα πάω για ψάρι δίπλα στη θάλασσα.', 'I built a snowman this morning, and now I’m going to eat fish by the sea.'], ['Στο σπίτι δεν θα με πιστέψει κανείς. Έχω ένα καρότο για απόδειξη.', 'Nobody at home will believe me. I kept the carrot as proof.']] },
];
/** The same lines when a woman says them: none so far, all of them fit both. */
const hers = {};

/** On the receipt, instead of the shared ones of the same kind. */
const remarks = {
  tour: ['Είδα όλη την παραλία. Και στο πήγαινε και στο έλα.', 'Στο Πήλιο δεν ανεβήκαμε. Παντού αλλού, ναι.'],
  bump: ['Μικροζημιές. Η Αργώ πήγε στην Κολχίδα με λιγότερες.', 'Κάτι χτυπήσαμε. Το βουνό, ευτυχώς, το αποφύγαμε.'],
  lost: ['Ρώτησα αν ξέρει τον δρόμο. Μου έδειξε το πλοίο.', 'Χαθήκαμε. Σε πόλη με τη θάλασσα κάτω και το βουνό πάνω.'],
};
/** What the last rank knows. */
const ranks = { any: 'Όποια διεύθυνση θέλετε στον Βόλο' };

/** Whom one hears in the street, on top of the shared ones: nobody else so far. */
const shouts = {};
/** What the seller at the red light says of what he has, where it differs from src/game/seller.js. */
const wares = {
  tree: ['Δεντράκι; Τρία ευρώ. Μυρίζει Πήλιο, χωρίς τις στροφές.'],
};
/** What passengers say of the little tree (src/game/admire.js). */
const admired = { tree: [{ el: 'Μυρίζει βουνό. Να ανοίξω παράθυρο, να μπει και λίγη θάλασσα;', en: 'It smells of mountain. Shall I open a window and let in some sea?' }] };

/** What the marches are about, in the order of march.js. */
const causes = ['για μία ευθεία στο Πήλιο', 'για να μη γίνει ποτέ κατάλογος στα τσιπουράδικα', 'για να γυρίσει το σανδάλι του Ιάσονα', 'για περισσότερα παγκάκια στην παραλία'];

/** The one at the grill, and what passengers say to the smell, where they differ from src/game/souvlaki.js. */
const snack = {
  say: {
    souvlaki: ['Πίτα γύρο, απ’ όλα; Τέσσερα ευρώ. Με αυτή πας και στην Κολχίδα.'],
    souvlaki_sold: ['Έτοιμη. Ανοίξτε και κανένα παράθυρο, να φύγει προς τη θάλασσα.'],
  },
  remarks: [
    { id: 'larissa', away: true, say: ['Είμαι από τη Λάρισα. Ήρθα για ψάρι και μου μυρίζει σουβλάκι;', 'I’m from Larissa. I came for fish, and what I smell is souvlaki?'], answers: [
      [['Τα ψάρια τα φάγατε το Σάββατο.', 'You lot ate the fish on Saturday.'], ['Σωστά. Ήταν πολύ καλά, ευχαριστούμε.', 'So we did. It was very good, thank you.'], 1],
      [['Στρίβουμε για θάλασσα.', 'We’re just turning towards the sea.'], ['Στρίβουμε κιόλας; Εμένα σε ευθεία με μεγάλωσαν.', 'Turning? I was brought up on a straight road.'], 1]] },
    { id: 'pine', say: ['Πεύκο και σουβλάκι. Σαν Κυριακή στην Πορταριά.', 'Pine and souvlaki. Like a Sunday in Portaria.'], mood: 1 },
  ],
};
/** What the police say with the machine in their hand, on top of what they say everywhere (src/game/breath.js). */
const police = { zero: ['Μηδέν. Στον Βόλο, και μηδέν. Θα το κορνιζάρουμε. Περάστε.'] };

/** Written on walls. The last two with a roller, large, for high up (src/world/quarters.js). */
const walls = ['ΔΩΣΤΕ ΠΙΣΩ ΤΟ ΣΑΝΔΑΛΙ', 'ΤΟ ΝΟΙΚΙ ΑΝΕΒΑΙΝΕΙ ΠΗΛΙΟ', 'ΟΧΙ ΑΛΛΕΣ ΔΕΥΤΕΡΕΣ', 'ΕΔΩ ΦΙΛΗΘΗΚΑΜΕ', 'ΑΛΛΟΣ ΕΝΑΣ ΓΥΡΟΣ', 'Η ΠΑΡΑΛΙΑ ΕΙΝΑΙ ΟΛΩΝ', 'ΖΗΤΩ ΟΙ ΚΕΝΤΑΥΡΟΙ', 'ΜΕ ΓΛΥΚΑΝΙΣΟ'];

/** Shops that only some parts of the city have: [words, small line], as LOCAL in src/world/signs.js. */
const shops = {
  // along the seafront and round the port: where one sits, and what one takes on a boat
  seafront: [
    ['ΤΣΙΠΟΥΡΑΔΙΚΟ|ΤΣΙΠΟΥΡΟ – ΜΕΖΕΣ|ΤΟ ΤΣΙΠΟΥΡΑΔΙΚΟ', 'κατάλογο δεν έχουμε'], ['ΚΑΦΕ|ΚΑΦΕΤΕΡΙΑ|ΚΑΦΕ ΜΠΑΡ', 'θέα, και μετά καφές'], ['ΨΑΡΟΤΑΒΕΡΝΑ|ΨΑΡΙΑ – ΜΕΖΕΔΕΣ', 'ό,τι έβγαλε η βάρκα'],
    ['ΕΙΣΙΤΗΡΙΑ ΠΛΟΙΩΝ|ΠΡΑΚΤΟΡΕΙΟ – ΣΠΟΡΑΔΕΣ', 'τρέξτε, σφυρίζει'], ['ΕΙΔΗ ΑΛΙΕΙΑΣ|ΝΑΥΤΙΛΙΑΚΑ|ΣΧΟΙΝΙΑ – ΔΙΧΤΥΑ', 'για το μέγεθος του ψαριού δεν ευθυνόμαστε'], ['ΠΑΓΩΤΑ|ΖΑΧΑΡΟΠΛΑΣΤΕΙΟ|ΓΛΥΚΑ', 'προσοχή στους γλάρους'],
  ],
  // Νέα Ιωνία: kitchens and trades
  ionia: [['ΤΣΙΠΟΥΡΑΔΙΚΟ|ΜΕΖΕΔΟΠΩΛΕΙΟ|ΤΣΙΠΟΥΡΟ – ΜΕΖΕΣ', 'όπως τα έκανε η γιαγιά'], ['ΜΠΑΧΑΡΙΚΑ|ΜΠΑΧΑΡΙΚΑ – ΒΟΤΑΝΑ', 'κύμινο, και μετά βλέπουμε'], ['ΦΟΥΡΝΟΣ|ΑΡΤΟΠΟΙΕΙΟ', 'ψήνουμε και τα ταψιά σας'], ['ΡΑΦΕΙΟ|ΜΟΔΙΣΤΡΑ|ΕΠΙΔΙΟΡΘΩΣΕΙΣ ΡΟΥΧΩΝ', 'φαρδαίνουμε χωρίς σχόλια']],
  // round the university
  students: [['ΦΩΤΟΤΥΠΙΕΣ|ΣΗΜΕΙΩΣΕΙΣ|ΕΚΤΥΠΩΣΕΙΣ ΣΧΕΔΙΩΝ', 'και για αύριο το πρωί'], ['ΚΑΦΕ|ΚΥΛΙΚΕΙΟ', 'δεύτερος καφές, δεύτερο πτυχίο'], ['ΚΡΕΠΕΣ|ΣΑΝΤΟΥΙΤΣ|ΒΑΦΛΕΣ', 'ως το ξημέρωμα'], ['ΠΛΥΝΤΗΡΙΑ|ΠΛΥΝΤΗΡΙΟ ΡΟΥΧΩΝ', 'πείτε στη μαμά ότι πλένετε']],
  // on the way up to Πήλιο and in the villages
  mountain: [
    ['ΤΑΒΕΡΝΑ|ΨΗΤΑ – ΜΑΓΕΙΡΕΥΤΑ', 'το σπετζοφάι καίει λίγο'], ['ΓΛΥΚΑ ΚΟΥΤΑΛΙΟΥ|ΒΟΤΑΝΑ – ΜΕΛΙ|ΠΡΟΪΟΝΤΑ ΠΗΛΙΟΥ', 'φιρίκια ρωτήστε μέσα'], ['ΚΑΦΕΝΕΙΟ|ΚΑΦΕΝΕΙΟ – ΤΣΙΠΟΥΡΟ', 'κάτω από τον πλάτανο'], ['ΕΙΔΗ ΣΚΙ|ΣΚΙ – ΕΝΟΙΚΙΑΣΕΙΣ', 'έχουμε και αντηλιακό'], ['ΞΥΛΑ – ΤΖΑΚΙΑ|ΤΖΑΚΙΑ|ΚΑΥΣΟΞΥΛΑ', 'κάστανα φέρνετε εσείς'],
  ],
  // everywhere
  all: [['ΤΣΙΠΟΥΡΑΔΙΚΟ|ΤΣΙΠΟΥΡΟ – ΜΕΖΕΣ|ΟΥΖΕΡΙ', 'με και χωρίς'], ['ΙΧΘΥΟΠΩΛΕΙΟ|ΨΑΡΙΑ', 'οι γάτες έξω, παρακαλώ'], ['ΦΡΟΥΤΑ – ΛΑΧΑΝΙΚΑ|ΟΠΩΡΟΠΩΛΕΙΟ|ΜΑΝΑΒΙΚΟ', 'μικρά μήλα, μεγάλη ιστορία'], ['ΥΠΟΔΗΜΑΤΑ|ΣΑΝΔΑΛΙΑ|ΥΠΟΔΗΜΑΤΑ – ΣΑΝΔΑΛΙΑ', 'πωλούνται και μονά'], ['ΠΟΔΗΛΑΤΑ|ΕΠΙΣΚΕΥΗ ΠΟΔΗΛΑΤΩΝ', 'για κάτω ναι, για πάνω ταξί']],
};

/** For the shelters: what they say. All are drawn, in posters.js. */
const posters = [
  { id: 'vo-oars', big: 'ΖΗΤΟΥΝΤΑΙ ΚΩΠΗΛΑΤΕΣ', text: 'Πενήντα θέσεις, όλες παράθυρο', small: 'Αργώ. Αναχώρηση μόλις μαζευτούμε.' },
  { id: 'vo-sandal', big: 'ΧΑΘΗΚΕ ΣΑΝΔΑΛΙ', text: 'Ένα. Το άλλο το φοράω.', small: 'Άναυρος. Αμοιβή: μισό βασίλειο.' },
  { id: 'vo-both', big: 'ΣΚΙ ΚΑΙ ΜΠΑΝΙΟ', text: 'Την ίδια μέρα', small: 'Μην μπερδέψετε τις τσάντες.' },
  { id: 'vo-diet', big: 'Η ΔΙΑΙΤΑ ΤΟΥ ΒΟΛΟΥ', text: 'Παραγγέλνετε μόνο το ποτό', small: 'Από το φαγητό δεν παραγγείλατε τίποτα.' },
];

/** The car radio: name, frequency, stream. Each of these answered on 30 Dec 2026, but none has been heard in the game yet. The frequencies of the first three are those that lists of stations give; what ERT sends to the whole country has none here, because none could be confirmed for Volos. */
const radio = [
  { name: 'ΕΡΤ ΒΟΛΟΥ', fm: '100.7', url: 'https://radiostreaming.ert.gr/ert-volos' },
  { name: 'ΧΡΩΜΑ', fm: '88.2', url: 'https://metrovolos882.live24.gr/metrovolos882' },
  { name: 'VOLOS RTV', fm: '87.9', url: 'https://ice.streams.ovh:1060/live' },
  { name: 'ΔΕΥΤΕΡΟ', by: 'ert.gr', url: 'https://radiostreaming.ert.gr/ert-deftero' },
  { name: 'KOSMOS', by: 'ert.gr', url: 'https://radiostreaming.ert.gr/ert-kosmos' },
  { name: 'ΤΡΙΤΟ', by: 'ert.gr', url: 'https://radiostreaming.ert.gr/ert-trito' },
  { name: 'ZEPPELIN', by: 'ert.gr', url: 'https://radiostreaming.ert.gr/ert-zeppelin' },
  { name: 'ΕΡΑ ΣΠΟΡ', by: 'ert.gr', url: 'https://radiostreaming.ert.gr/ert-erasport' },
  'ME GUSTA', 'LAKKA SOULI', 'MUST X', 'ΕΛΕΥΘΕΡΟ', 'ΚΑΣΕΤΑ',
];

/** Where passengers want to go: [as they say it, in English, the street where a cab stops, how it is found on the map if not by its name]. Nobody is sent to the cemetery, to a school or to a place that is closed. The same places with where they stand are in tools/cities/volos-places.mjs. */
const places = [
  // what everybody knows
  ['στον Άγιο Νικόλαο', 'Agios Nikolaos church', '28ης Οκτωβρίου', 'Άγιος Νικόλαος'],
  ['στην Αργώ, στην παραλία', 'the Argo', 'Ιωλκού', 'Αργώ'],
  ['στο λιμάνι, στα πλοία', 'the ferry port', 'Ιωλκού', 'Volos Port'],
  ['στον Άγιο Κωνσταντίνο, στην παραλία', 'Agios Konstantinos church', 'Καραϊσκάκη', 'Αγίων Κων/νου & Ελένης'],
  ['στο κτίριο Παπαστράτου, στο Πανεπιστήμιο', 'the Papastratos building', 'Ιάσονος', 'Πανεπιστήμιο Θεσσαλίας'],
  ['στην πλαζ του Αναύρου', 'Anavros beach', 'Νικολάου Πλαστήρα', 'Άναυρος'],
  ['στου Τσαλαπάτα', 'the Tsalapatas brickworks', 'Λαχανά', 'Μουσείο Πλινθοκεραμοποιίας'],
  ['στην Κίτρινη Αποθήκη', 'the Yellow Warehouse', 'Βασσάνη', 'Κίτρινη Αποθήκη'],
  ['στον Σιδηροδρομικό Σταθμό', 'the railway station', 'Παπαδιαμάντη', 'Βόλος'],
  ['στα ΚΤΕΛ', 'the bus station', 'Σέκερη', 'ΚΤΕΛ - Σταθμός Υπεραστικών Λεωφορείων Νομού Μαγνησίας'],
  ['στο Πανθεσσαλικό', 'the Panthessaliko Stadium', 'Σταδίου', 'Πανθεσσαλικό Στάδιο'],
  // squares and offices
  ['στην πλατεία Ρήγα Φεραίου', 'Riga Feraiou Square', 'Δημητριάδος', 'Μνημείο Ρήγα Φεραίου'],
  ['στο Δημαρχείο', 'the City Hall', 'Γρηγορίου Λαμπράκη', 'Δημαρχείο Βόλου'],
  ['στην πλατεία Ελευθερίας', 'Eleftherias Square', 'Ιωλκού', 'Πλατεία Ελευθερίας'],
  ['στα Δικαστήρια', 'the Courthouse', 'Κουταρέλια', 'Δικαστικό Μέγαρο'],
  ['στα Παλαιά, στην πλατεία', 'Palaia Square', 'Γρηγορίου Λαμπράκη', 'Πλατεία Παλαιών'],
  ['στην πλατεία Αντωνοπούλου, στον Άναυρο', 'Antonopoulou Square', 'Πολυμέρη', 'Πλατεία Γεωργίου Αντωνόπουλου'],
  ['στο Νοσοκομείο', 'the General Hospital', 'Τσιτσιλιάνου', 'Γεν. Νοσοκομείο Βόλου "Αχιλλοπούλειο"'],
  // museums and stages
  ['στο Αρχαιολογικό Μουσείο', 'the Archaeological Museum', 'Αθανασάκη', 'Αθανασάκειο Αρχαιολογικό Μουσείο'],
  ['στο Μουσείο της Πόλης', 'the City Museum', 'Φερρών', 'Μουσείο Πόλης Βόλου'],
  ['στο Κέντρο Ντε Κίρικο', 'the De Chirico Centre', '54ου Συντάγματος ΕΛΑΣ', 'Κέντρο Ντε Κίρικο'],
  ['στο Μουσείο Κίτσου Μακρή', 'the Kitsos Makris Museum', 'Κίτσου Μακρή', 'Λαογραφικό Μουσείο Κίτσου Μακρή'],
  ['στο Εντομολογικό Μουσείο', 'the Entomological Museum', 'Αγγέλου Σικελιανού', 'Εντομολογικό Μουσείο Βόλου'],
  ['στο Μεταξουργείο, στη Νέα Ιωνία', 'the Silk Mill', 'Νικομηδείας', 'Μουσείο Μεταξουργείου Αφών Ετμεκτζόγλου'],
  ['στο Δημοτικό Θέατρο', 'the Municipal Theatre', 'Ξενοφώντος', 'Δημοτικό Θέατρο Βαγγέλης Παπαθανασίου'],
  ['στο Θέατρο της Παλιάς Ηλεκτρικής', 'the Old Power Station Theatre', 'Ρήγα Φεραίου', 'Θέατρο "Παλιάς Ηλεκτρικής"'],
  ['στο Αχίλλειον, στον κινηματογράφο', 'the Achilleion cinema', 'Ιάσονος', 'Ciné Αχίλλειον'],
  ['στην Εξωραϊστική', 'the Exoraistiki open-air cinema', 'Ιωάννου Καρτάλη', 'Εξωραϊστική'],
  // the university
  ['στην Πολυτεχνική Σχολή', 'the School of Engineering', 'Σέκερη', 'Τμήμα Αρχιτεκτόνων Μηχανικών'],
  ['στη Γεωπονική, στο Φυτόκο', 'the School of Agriculture', 'Στράτη Μυριβήλη', 'Σχολή Γεωπονικών Επιστημών Πανεπιστημίου Θεσσαλίας'],
  // sport
  ['στο Εθνικό Αθλητικό Κέντρο', 'the National Sports Centre', 'Θησέως', 'Ε.Α.Κ. Βόλου'],
  ['στο γήπεδο της Νέας Ιωνίας', 'the Nea Ionia stadium', 'Καισαρείας', 'Παντελής Μαγουλάς'],
  ['στο κολυμβητήριο της Νέας Ιωνίας', 'the Nea Ionia swimming pool', 'Δοξοπούλου', 'Κολυμβητήριο «Ολυμπιονίκης Βασίλης Πολύμερος»'],
  ['στον Ναυτικό Όμιλο', 'the Nautical Club', 'Βόλου - Νεοχωρίου', 'Ναυτικός Όμιλος'],
  // churches
  ['στη Μεταμόρφωση', 'Metamorfosi church', '28ης Οκτωβρίου', 'Μεταμόρφωση του Σωτήρος'],
  ['στην Ανάληψη', 'Analipsi church', 'Αναλήψεως', 'Ανάληψη'],
  ['στην Ευαγγελίστρια, στη Νέα Ιωνία', 'Evangelistria church', 'Μακεδονίας', 'Ευαγγελίστρια'],
  ['στην Παναγία Τρύπα', 'the Panagia Trypa chapel', 'Βόλου - Νεοχωρίου', 'Panagia Tripa'],
  // the parts of town
  ['στη Νέα Ιωνία, στο παλιό Δημαρχείο', 'the old Nea Ionia Town Hall', 'Εθνικών Αγώνων', 'Παλιό Δημαρχείο'],
  ['στη Νέα Δημητριάδα', 'Nea Dimitriada', 'Ορμινίου', 'Νέα Δημητριάδα'],
  ['στο Καραγάτς', 'Karagats', 'Νικοτσάρα', 'Καραγάτς'],
  ['στη Χιλιαδού', 'Chiliadou', 'Νίκου Καζαντζάκη', 'Χιλιαδού'],
  ['στο Οξυγόνο, στην πλατεία', 'Oxygono Square', 'Αναλήψεως', 'Πλατεία Οξυγόνου'],
  ['στη Νεάπολη', 'Neapoli', 'Ανδρούτσου', 'Νεάπολη'],
  ['στα Αϊβαλιώτικα', 'Aivaliotika', 'Καραολή', 'Αϊβαλιώτικα'],
  ['στην πλατεία Αγίας Παρασκευής', 'Agias Paraskevis Square', 'Αγίας Παρασκευής', 'Αγία Παρασκευή'],
  ['στις Νέες Παγασές', 'Nees Pagases', 'Ηρώων Πολυτεχνείου', 'Νέες Παγασές'],
  ['στις Αλυκές, στην πλαζ', 'Alykes beach', 'Λέμαν', 'Αλυκές'],
  ['στο Αρχαίο Θέατρο της Δημητριάδας', 'the Ancient Theatre of Demetrias', 'Αρχαίου Θεάτρου', 'Αρχαίο Θέατρο Δημητριάδας'],
  ['στον λόφο της Γορίτσας', 'Goritsa hill', 'Ησιόνης', 'Γορίτσα'],
  ['στα Αστέρια', 'Asteria', 'Ολιζώνος', 'Αστέρια Αγριάς'],
  ['στην Αγριά', 'Agria', 'Δημοκρατίας', 'Αγριά'],
  // up the mountain
  ['στις Αηδονοφωλιές', 'Aidonofolies', 'Ιωλκού', 'Αηδονοφωλιές Νο4->ΟΑΕΔ, Νο4->ΑΓ. ΟΝΟΥΦΡΙΟΣ, Νο4->ΚΑΤΗΧΩΡΙ, Νο7->ΑΛΛΗ ΜΕΡΙΑ'],
  ['στο Μουσείο Θεόφιλου, στην Ανακασιά', 'the Theofilos Museum', 'Ελευθερίας', 'Μουσείο Θεόφιλου (οικία Κοντού)'],
  ['στον Άγιο Ονούφριο', 'Agios Onoufrios', 'Σπύρου Τσαλαπάτα', 'Άγιος Ονούφριος'],
  ['στον Άνω Βόλο', 'Ano Volos', 'Ελευθερίου Βενιζέλου', 'Άνω Βόλος'],
  ['στην Άλλη Μεριά', 'Alli Meria', 'Θεοφίλου', 'Άλλη Μεριά'],
  ['στο Κατηχώρι', 'Katichori', 'Πορταριάς - Κατηχωρίου', 'Κατωχώρι'],
  ['στις Σταγιάτες', 'Stagiates', 'Σταγιατών - Άνω Βόλου', 'Σταγιάτες'],
  ['στην Πορταριά, στην πλατεία', 'Portaria Square', 'Βόλου - Τσαγκαράδας', 'Πλατεία'],
  ['στη Μακρινίτσα', 'Makrinitsa', 'Πορταριάς - Μακρινίτσας', 'Μακρυνίτσα'],
  ['στα Μελισσάτικα', 'Melissatika', 'Αριστοτέλους', 'Μελισσάτικα'],
];
/** Good for directions, but no cars go there and nobody asks for them. */
const sights = ['the statue of the Centaur'];
/** The towns around, by the municipal unit as the map writes it: as they stand in an address, as a passenger says it, in English. As TOWNS in src/game/doors.js. */
const towns = { 'Αγριάς': ['Αγριά', 'στην Αγριά', 'Agria'], 'Πορταριάς': ['Πορταριά', 'στην Πορταριά', 'Portaria'], 'Μακρινίτσας': ['Μακρινίτσα', 'στη Μακρινίτσα', 'Makrinitsa'] };

/** What came later, and is recorded by the server: as `MORE` in src/game/more.js, for this city alone. */
const more = {
  openers: [
    { id: 'vo-oar', el: 'Στην Αργώ είχε πενήντα κουπιά. Αν ένας κωπηλατούσε ανάποδα, το καταλάβαινε κανείς;', en: 'The Argo had fifty oars. If one man rowed backwards, did anybody notice?', go: ['Ο Ιάσονας, στη Λήμνο. Είδε το ίδιο νησί τρεις φορές, και…', 'Jason did, off Lemnos. He saw the same island three times, and…'] },
    { id: 'vo-gull', el: 'Ένας γλάρος στο λιμάνι με κοιτάει κάθε μέρα στα μάτια. Τι θέλει;', en: 'There is a seagull at the port that looks me in the eye every day. What does it want?', go: ['Σας πέρασε για κάποιον. Το δύο χιλιάδες εννιά…', 'It has taken you for somebody else. In two thousand and nine…'] },
    { id: 'vo-cooks', el: 'Οι μάγειρες στα τσιπουράδικα έχουν όλοι από ένα πιάτο που δεν το λένε πουθενά. Εσείς το έχετε δοκιμάσει;', en: 'Every cook in a tsipouradiko has one dish he tells nobody about. Have you ever tasted it?', go: ['Μία φορά. Σου δένουν τα μάτια, και μετά…', 'Once. They blindfold you, and then…'] },
    { id: 'vo-mule', el: 'Στο Πήλιο τα μουλάρια ξέρουν τον δρόμο μόνα τους. Ποιος τους τον έδειξε;', en: 'On Pelion the mules know the way by themselves. Who showed them?', go: ['Υπάρχει σχολή στις Σταγιάτες. Το πρώτο έτος…', 'There is a school for it in Stagiates. In the first year…'] },
    { id: 'vo-swim', el: 'Μια παρέα κολυμπάει στον Άναυρο όλο τον χειμώνα. Τι βάζουν στον καφέ τους;', en: 'There are people who swim at Anavros all winter. What do they put in their coffee?', go: ['Δεν είναι ο καφές, είναι η αρχηγός τους. Μια κυρία που…', 'It is not the coffee, it is their leader. A lady who…'] },
    { id: 'vo-vine', el: 'Στη Νέα Ιωνία, αν πεις ότι ο ντολμάς σου είναι καλύτερος, τι παθαίνεις;', en: 'In Nea Ionia, what happens to you if you say that your stuffed vine leaves are better?', go: ['Σε καλούν σε διαγωνισμό. Κριτής είναι…', 'They invite you to a contest. The judge is…'] },
    { id: 'vo-light', el: 'Το φαναράκι στην άκρη του λιμανιού κλείνει το μάτι όλη νύχτα. Σε ποιον;', en: 'The little light at the end of the harbour winks all night. At whom?', go: ['Σε ένα φανάρι στην Ιάσονος. Εκείνο του απαντάει με πράσινο, αλλά…', 'At a traffic light in Iasonos Street. That one answers with green, but…'] },
    { id: 'vo-snowman', el: 'Λένε ότι στα Χάνια ένας χιονάνθρωπος κράτησε ως τον Μάιο. Ποιος τον πρόσεχε;', en: 'They say a snowman at Chania lasted until May. Who looked after him?', go: ['Ένας ξενοδόχος. Τον έβαζε κάθε μεσημέρι…', 'A hotel owner. Every day at noon he put him…'] },
    { id: 'vo-grandmother', el: 'Η γιαγιά μου λέει ότι χόρεψε με Κένταυρο σε πανηγύρι. Γίνεται αυτό;', en: 'My grandmother says that she danced with a centaur at a village feast. Is that possible?', go: ['Στην Πορταριά, ναι. Μόνο που στον τσάμικο…', 'In Portaria, yes. But when it came to the leaps…'] },
    { id: 'vo-net', el: 'Οι ψαράδες στο λιμάνι όλο κάτι ράβουν. Σίγουρα είναι δίχτυα;', en: 'The fishermen at the port are always sewing something. Are we sure it’s nets?', go: ['Ο ένας κεντάει. Του έχουν παραγγείλει…', 'One of them does embroidery. He has an order for…'] },
    { id: 'vo-island', el: 'Οι Σποράδες, από κοντά, είναι όντως νησιά ή τα λένε έτσι για τον τουρισμό;', en: 'The Sporades, up close, are they really islands, or do they just say so for the tourists?', go: ['Τα δύο είναι. Το τρίτο το έχουν δεμένο με…', 'Two of them are. The third one is tied up with…'] },
    { id: 'vo-chestnut', el: 'Ένα κάστανο έσκασε στο τζάκι και από τότε το ρολόι του τοίχου πάει ανάποδα. Να ανησυχώ;', en: 'A chestnut burst in our fireplace, and since then the clock on the wall has been running backwards. Should I worry?', go: ['Όχι, αν ήταν ζυγός αριθμός. Σε έναν γείτονα…', 'Not if it was an even number. A neighbour of mine…'] },
    { id: 'vo-larissaship', el: 'Αληθεύει ότι οι Λαρισαίοι είχαν κάποτε καράβι;', en: 'Is it true that Larissa once had a ship?', go: ['Με ρόδες. Το κατέβαζαν εδώ κάθε καλοκαίρι, και…', 'It had wheels. They brought it down here every summer, and…'] },
  ],
  openersEn: [
    { id: 'vo-e-sandal', en: 'Why is there a picture of one single sandal on my map?', el: 'Γιατί ο χάρτης μου έχει ζωγραφισμένο ένα μόνο σανδάλι;', go: ['Επειδή το άλλο το έχει…', 'Because the other one is with…'] },
    { id: 'vo-e-plates', en: 'I counted fourteen little plates on one table. Is there a record?', el: 'Μέτρησα δεκατέσσερα πιατάκια σε ένα τραπέζι. Υπάρχει ρεκόρ;', go: ['Το έχει μια παρέα από την Αγριά. Ξεκίνησαν Τετάρτη, και…', 'It is held by some friends from Agria. They sat down on a Wednesday, and…'] },
    { id: 'vo-e-mountain', en: 'Who lives up there, where the lights are?', el: 'Ποιος μένει εκεί πάνω, που είναι τα φώτα;', go: ['Λένε ότι είναι χωριά. Εγώ όμως ανέβηκα ένα βράδυ, και…', 'They say it is villages. But I went up there one night, and…'] },
  ],
  talks: [
    { id: 'vo-seagull', say: [['Γλάρος μού πήρε το κουλούρι από το χέρι.', 'A seagull took the bread ring out of my hand.'], ['Γύρισε μετά από λίγο. Ήθελε και καφέ.', 'It came back after a while. It wanted a coffee with it.']] },
    { id: 'vo-net', say: [['Πήγα για ψάρεμα στις πέντε το πρωί.', 'I went fishing at five in the morning.']], ask: [
      [['Πιάσατε τίποτα;', 'Did you catch anything?'], [['Κρύο.', 'A cold.']], 1],
      [['Εγώ τέτοια ώρα σχολάω.', 'That’s when I finish work.'], [['Κι εσείς πιο πολλά θα πιάσατε.', 'And I bet you caught more than I did.']], 1]] },
    { id: 'vo-dolmas', old: true, say: [['Τύλιξα εκατόν είκοσι ντολμαδάκια για έξι άτομα.', 'I rolled a hundred and twenty stuffed vine leaves for six people.'], ['Ανησυχώ μήπως δεν φτάσουν.', 'I’m worried it won’t be enough.']] },
    { id: 'vo-boots', say: [['Κρατάω μπότες για το χιόνι και βατραχοπέδιλα.', 'I’m carrying snow boots and a pair of flippers.']], ask: [
      [['Πού πάτε;', 'Where are you going?'], [['Δεν έχω αποφασίσει. Εξαρτάται από το φανάρι.', 'I haven’t decided. It depends on the traffic light.']], 1],
      [['Μαζί δεν φοριούνται.', 'You can’t wear both.'], [['Μία φορά φορέθηκαν. Δεν το συζητάμε.', 'It was done once. We don’t talk about it.']], 1]] },
    { id: 'vo-friend', say: [['Έχω έναν φίλο Λαρισαίο. Κάθε φορά που έρχεται, κοιτάει τη θάλασσα και λέει «καλή είναι».', 'I have a friend from Larissa. Every time he comes, he looks at the sea and says "not bad".'], ['Μετά βγάζει μαγιό από την τσέπη.', 'Then he takes his trunks out of his pocket.']] },
    { id: 'vo-kayak', say: [['Αγόρασα κανό, να κάνω κι εγώ σαν τους Αργοναύτες.', 'I bought a canoe, to be like the Argonauts.'], ['Εκείνοι έφτασαν στην Κολχίδα. Εγώ έφτασα στη σημαδούρα.', 'They got as far as Colchis. I got as far as the buoy.']] },
    { id: 'vo-doctor', say: [['Ο γιατρός μού είπε να περπατάω δίπλα στη θάλασσα και να κόψω τους μεζέδες.', 'The doctor told me to walk by the sea and to give up snacks.'], ['Δεν γίνονται και τα δύο. Ο δρόμος περνάει από μπροστά τους.', 'I can’t do both. The way goes right past them.']] },
    { id: 'vo-knees', say: [['Στη Μακρινίτσα έφτασα στην πλατεία από το καλντερίμι.', 'In Makrinitsa I took the cobbled path to the square.'], ['Τα γόνατά μου έρχονται αύριο, με το λεωφορείο.', 'My knees are coming tomorrow, by bus.']] },
    { id: 'vo-late', when: 'night', say: [['Είπαμε «ένα τελευταίο» πριν από τέσσερις ώρες.', 'We said "one last one" four hours ago.'], ['Ακόμα δεν έχουμε συμφωνήσει ποιο ήταν.', 'We still haven’t agreed which one it was.']] },
    { id: 'vo-seawind', near: ['Agios Konstantinos church', 260], say: [['Εδώ στην παραλία ο αέρας σού φτιάχνει τα μαλλιά δωρεάν.', 'Here on the seafront the wind does your hair for nothing.'], ['Πάντα το ίδιο χτένισμα. Προς Λάρισα.', 'It’s always the same style. Towards Larissa.']] },
    { id: 'vo-warehouse', near: ['the Yellow Warehouse', 240], say: [['Αυτή είναι η Κίτρινη Αποθήκη. Κάποτε είχε καπνά.', 'This is the Yellow Warehouse. It used to hold tobacco.'], ['Ο παππούς μου δεν κάπνισε ποτέ. Έλεγε ότι του έφτανε να περνάει απ’ έξω.', 'My grandfather never smoked. He said walking past was enough for him.']] },
    { id: 'vo-agria', near: ['Agria', 420], say: [['Στην Αγριά πάμε για φαγητό δίπλα στο κύμα.', 'We go to Agria to eat right by the waves.'], ['Πρώτα κοιτάζω ποιο τραπέζι έχει ήλιο, και μετά τι έχει το πιάτο.', 'First I look for the table in the sun, and only then at what’s on the plate.']] },
    { id: 'vo-silk', near: ['the Silk Mill', 260], say: [['Στο Μεταξουργείο οι μεταξοσκώληκες δούλευαν για όλη την πόλη.', 'At the Silk Mill the silkworms used to work for the whole city.'], ['Και έτρωγαν μόνο φύλλα. Τέτοιο προσωπικό δεν ξαναβρίσκεις.', 'And they ate nothing but leaves. You don’t find staff like that any more.']] },
    { id: 'vo-centre', near: ['the De Chirico Centre', 240], say: [['Στου Ντε Κίρικο τους πίνακες δεν υπάρχει ψυχή. Ούτε ένα αυτοκίνητο.', 'There isn’t a soul in de Chirico’s paintings. Not one car.'], ['Έτσι τη θέλω κι εγώ τη Δημητριάδος.', 'That’s how I’d like Dimitriados Street to be.']] },
  ],
  tourist: [
    { id: 'vo-t-walk', say: [['Περπάτησα όλη την παραλία και τρεις άγνωστοι με καλησπέρισαν.', 'I walked the whole seafront, and three strangers wished me a good evening.'], ['Γύρισα από την ίδια μεριά, για να τους απαντήσω.', 'I walked back the same way, to answer them.']] },
    { id: 'vo-t-apple', say: [['Μια κυρία μού χάρισε ένα μηλαράκι και περίμενε να το φάω.', 'A lady gave me a tiny apple and waited for me to eat it.'], ['Μετά μου έδωσε το καφάσι.', 'Then she gave me the crate.']] },
  ],
};

export default { swap, dialect, prompt, people, dealers, openers, openersEn, talks, tourist, more, hers, remarks, ranks, shouts, wares, admired, causes, snack, police, walls, shops, posters, radio, places, sights, towns };
