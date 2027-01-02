// What people say in London, and where they want to go. Words only, no code: page, city server and web all read it. A line is [Greek, English], as in src/game/tales.js.
//
// The driver is Greek and new here; four out of five who get in are not (`english`). To the game they are "tourists": they speak and are answered in English, with the Greek under it. But they are at home, and it is the driver who comes from abroad.
// What the shared lists have for tourists in Greece is left out here, so all that these say is in this file.
//
// Not to be joked about, whoever adds to this: Grenfell, attacks of any kind, knives, the bombs of the war, deaths in the royal family, people who sleep in the street, where anybody's parents come from. No politicians, no real person alive, no football clubs by name.
// No marks of the city's transport either: not its roundel, its map, its typeface, nor what its loudspeakers say. A river, a queue, the weather, a biscuit and a lost umbrella belong to everybody.

/** Who speaks English: how many of all, and in which voice (lib/talk/voices.ts) whoever would have the Greek one. */
const english = { share: 0.8, cast: { anna: 'sloane', chrysa: 'sloane', stavros: 'reece', miltiadis: 'reece' } };
/** harriet and grant are chosen, but not recorded: each voice more is some 20,000 letters. Put into `cast`, they bring those of `people` along who speak with them. */
const heard = (p) => /[α-ω]/i.test(p.name) || Object.values(english.cast).includes(p.is);

/** Lines that all cities share, as everybody says them here (src/game/local.js). */
const swap = {
  'Εδώ, στην Αθήνα;': 'Εδώ, στο Λονδίνο;',
  'Here, in Athens?': 'Here, in London?',
  'Όλοι έτσι λένε, μέχρι να πάνε στο Περιστέρι.': 'Όλοι έτσι λένε, μέχρι να πάνε στο Κρόιντον.',
  'They all say so, until they go to Peristeri.': 'They all say so, until they go to Croydon.',
  'Κοιτάξτε φως! Γι’ αυτό το φως ερχόταν ο κόσμος με τα πλοία.': 'Κοιτάξτε φως! Αύριο θα το γράφουν οι εφημερίδες.',
  'Look at that light! People used to come by ship for this light.': 'Look at that light! It will be in the papers tomorrow.',
  'Βλέπετε τις νεραντζιές; Μην τα φάτε τα νεράντζια, είναι πικρά.': 'Βλέπετε τα πλατάνια; Στον ίσκιο τους δεν κάθεται κανείς. Ποιον ίσκιο.',
  "See the bitter orange trees? Don't eat the fruit, it's bitter.": 'See the plane trees? Nobody sits in their shade. What shade.',
};
const dialect = {};

/** For those who write what passengers say while they talk (lib/talk). */
const prompt = {
  name: 'London', a: 'a London',
  speech: `If you are Greek, you found out only on getting in that the driver is Greek too, and are glad of it. You live in London or are visiting, and speak ordinary Greek with an English word now and then where Greeks here use one. If you are English, you speak plain modern British English: dry, polite, given to understatement. No stage cockney, no rhyming slang, no "guv'nor", and nobody's accent is remarked on.`,
  away: 'You are only visiting, and know the museums and the way to where you are going.',
  known: `The driver is a Greek cabbie in a black cab hung with Greek things: an evil eye, worry beads, an icon, a Greek flag on the dashboard. Passengers sit in the back facing forward, with folding seats opposite, and find the decorations delightful or puzzling. Traffic keeps to the left. Moscow Road in Bayswater has the Greek cathedral of Saint Sophia and Greek shops. Drivers learn "the Knowledge": some 25,000 streets within six miles of Charing Cross, by heart, over three or four years. People queue, apologise, talk of the weather and drink tea. The open palm that the driver gives to other cars is an insult in Greece; people here take it for a friendly wave, and wave back.`,
  beliefs: `What a Greek cabbie here holds: that nobody can make coffee, that the sun is a rumour, that a queue is a kind of religion, and that the lions in Trafalgar Square get down at night. Somebody knows who feeds them, where all the lost umbrellas go, and what the swans in Hyde Park have on the Crown.`,
  grief: 'Grenfell, terror attacks, knife crime, the bombs of the war, deaths in the royal family, people who sleep in the street, and where anybody or their parents come from. No politicians and no living royals.',
};

/** Who gets in, as PEOPLE in src/game/tales.js. away: not from here. */
const people = [
  { is: 'sloane', name: 'Philippa', about: 'a young barrister who is late for court and has been since school, quick, precise, eats toast in cabs',
    facts: ['has her wig in a biscuit tin, and once brought the biscuits instead', 'says "with respect" when she means the opposite', 'has never lost an argument except with her cat', 'apologises to doors', 'keeps a spare left shoe in her bag and does not know why'] },
  { is: 'sloane', name: 'Tamsin', about: 'restores paintings at a museum, patient, soft-spoken, stares at walls',
    facts: ['has spent a year on one cloud', 'found a second dog under a portrait, and nobody had asked', 'cleans with cotton buds, and buys them by the thousand', 'can tell a fake by the smell and will not say of what', 'never looks at the front of a picture first'] },
  { is: 'harriet', name: 'Mrs Pemberton', about: 'a widow of eighty-one from Bayswater with a small opinion of everybody and a large handbag, sharp, amused, generous in secret',
    facts: ['has queued for things without knowing what they were, and was never disappointed', 'thinks the evil eye on the mirror is looking at her and approves', 'has had the same umbrella since 1974, except for the handle and the cloth', 'plays bridge for money and calls it charity', 'was once winked at by a lion in Trafalgar Square'] },
  { is: 'harriet', name: 'Dorothy', about: 'played the trombone in a theatre pit for forty years, cheerful, a little loud, hums at red lights',
    facts: ['has seen one musical four thousand times and never the stage', 'knows the shoes of every leading man', 'keeps mints in the trombone case, and a sandwich', 'tunes other people’s doorbells', 'cannot hear "Happy Birthday" without coming in late'] },
  { is: 'reece', name: 'Callum', about: 'studies for the Knowledge, the great examination of cab drivers, in his third year, tired, friendly, recites streets in his sleep',
    facts: ['rides a moped with a clipboard in the rain', 'his girlfriend asked where they stood, and he gave her the cross street', 'knows twenty-five thousand streets and cannot find his keys', 'takes a cab once a month, to check the driver', 'dreams of a roundabout'] },
  { is: 'reece', name: 'Jamie', about: 'a gardener in Hyde Park, calm, muddy to the knees, on good terms with most animals',
    facts: ['has been chased by the same swan since spring', 'knows a squirrel that opens zips', 'counts deckchairs in the evening, and the number is never right', 'gives directions by tree', 'found a tuba in the Serpentine'] },
  { is: 'grant', name: 'Mr Ashworth', about: 'sold umbrellas in a small shop for fifty years, formal, gentle, mourns the ones that people leave behind',
    facts: ['reads the sky and then the forecast, and laughs', 'can tell a man by how he shakes his umbrella', 'has never opened one indoors', 'thinks a hood is a confession', 'prays for a light drizzle, as heavy rain is bad for trade'] },
  { is: 'grant', name: 'Desmond', about: 'was a conductor on a double-decker for thirty years and still says "hold tight" when a car moves off, warm, slow, full of stories',
    facts: ['can walk down a moving staircase with a cup of tea', 'was given a parrot as a fare, and gave change', 'rings a bell at home when dinner is ready', 'knows who used to kiss on the top deck, and says nothing', 'still stands with his feet apart'] },
  { is: 'chrysa', name: 'κυρία Ευτέρπη', about: 'has had a small bakery round the corner from Moscow Road for forty-six years, proud, bossy, will not hear that it rains',
    facts: ['English customers ask for her «σπανακόπιτα» and she gives them two, for practice', 'counts in Greek and is polite in English', 'sends pies to the guards at the palace, and nobody has ever moved', 'says «μια ψιχάλα είναι» in a storm', 'came for one winter in 1980 and has not unpacked the blue suitcase'] },
  { is: 'miltiadis', name: 'κύριος Παντελής', about: 'a retired tailor of Savile Row from Cyprus, exact, elegant, measures people with his eyes',
    facts: ['sewed trousers for a duke and will not say how short the legs were', 'has a thimble on in church', 'calls a zip «η αρχή του τέλους»', 'can tell from the back who has a wallet on the left', 'has worn the same coat since 1969, and it is still in fashion every eleventh year'] },
  { is: 'stavros', name: 'Λευτέρης', about: 'a doctor from Larissa in a London hospital, tired, homesick for flat roads and strong coffee, laughs easily',
    facts: ['patients thank him so often that he thought something was wrong', 'has a coffee pot in his locker and an understanding with the smoke alarm', 'says «sorry» in his sleep now', 'his mother sends feta by courier, with instructions', 'has seen the sun twice, and has a photograph of one of them'] },
  { is: 'anna', name: 'Μυρτώ', away: true, about: 'a student who came for a week to see a friend, excited, frozen, dressed for another country',
    facts: ['looks to the wrong side at every crossing and says good morning to a wall', 'has bought three umbrellas in two days', 'said «ένα τσάι» and was asked nine questions', 'is looking for the sea', 'has her passport in one sock and a map in the other'] },
];

/** Those who have a GPS to sell, as DEALERS in src/game/dealer.js. */
const dealers = [
  { is: 'stavros', name: 'Τζίμης', about: 'sells things out of a suitcase near Queensway and shuts it whenever a whistle blows. Friendly, fast, from Kallithea',
    facts: ['says that the GPS belonged to an admiral', 'the suitcase is for sale too', 'gives a guarantee until the corner', 'the GPS speaks Greek, he promises, because it is well brought up', 'has a cousin in every market'] },
  { is: 'anna', name: 'Ρένια', about: 'sells gadgets from a stall at weekends and out of her coat on weekdays, businesslike, always cold',
    facts: ['wears everything that has not been sold', 'takes pounds, euros and once a bicycle', 'calls the left side of the road a local habit', 'has never been lost, as she has never been anywhere', 'her mother thinks she works in a bank'] },
  { is: 'miltiadis', name: 'κύριος Αριστείδης', about: 'an old watchmaker who deals in small machines, slow, dignified, holds a GPS to his ear',
    facts: ['says that a machine should tick, and forgives this one', 'has forty clocks and is late', 'winds things that need no winding', 'calls Greenwich «το μαγαζί απέναντι»', 'wraps everything in a page of the crossword'] },
  { is: 'chrysa', name: 'κυρία Τούλα', about: 'sells what her grandson leaves in her flat in Bayswater, polite, impossible to refuse',
    facts: ['has wrapped the GPS in greaseproof paper', 'gives a koulouraki with every purchase', 'thinks the lady in the GPS should eat something', 'does not know what it does, only that it is very good', 'has known the parish of Saint Sophia for fifty years and all its cars'] },
];

/** What a Greek says on getting in, who waved for a black cab like anybody and finds one of their own at the wheel: [to him, to her] where Greek has two words for it. Then they say where to, in Greek (fares.js). */
const finds = [
  ['Α, Έλληνας είστε;', 'Α, Ελληνίδα είστε;'],
  ['Hello, could you please… Α, σημαία! Ελληνικά μιλάμε;'],
  ['Μισό λεπτό, ελληνική σημαία είναι αυτή; Από Ελλάδα είστε;'],
  ['Κομπολόι, ματάκι, εικονίτσα… Μη μου πείτε. Από Ελλάδα!'],
  ['Και πρόβαρα τη διεύθυνση στα αγγλικά τόση ώρα! Από Ελλάδα είστε;'],
  ['Δεν το πιστεύω, πατρίδα! Τόσα ταξί στο Λονδίνο, και σταμάτησε το δικό μας.'],
  ['Έλληνας ταξιτζής στο Λονδίνο! Η μάνα μου δεν θα το πιστέψει.', 'Ελληνίδα ταξιτζού στο Λονδίνο! Η μάνα μου δεν θα το πιστέψει.'],
  ['Μαύρο ταξί με γαλάζιο ματάκι; Τώρα ένιωσα σπίτι μου.'],
  ['Σας πρόδωσε η σημαία. Κι εγώ από Ελλάδα!'],
  ['Επιτέλους, θα πω έναν δρόμο χωρίς να τον πω τρεις φορές! Από Ελλάδα κι εσείς;'],
];

/** Questions that open a conversation, from Greeks. */
const openers = [
  { id: 'lo-lions', el: 'Τα λιοντάρια στην Τραφάλγκαρ δεν κουνιούνται ποτέ. Εσείς το πιστεύετε;', en: 'The lions in Trafalgar Square never move. Do you believe that?', go: ['Τη μέρα, όχι. Στις τρεις τα ξημερώματα όμως…', 'By day, no. But at three in the morning…'] },
  { id: 'lo-left', el: 'Ποιος αποφάσισε να οδηγούν εδώ από την ανάποδη;', en: 'Who decided that they drive on the wrong side here?', go: ['Ένας αριστερόχειρας λόρδος. Είχε ένα άλογο που…', 'A left-handed lord. He had a horse that…'] },
  { id: 'lo-tea', el: 'Στις πέντε σταματάνε όλοι για τσάι. Κι αν είσαι μέσα στο ασανσέρ;', en: 'At five they all stop for tea. What if you are in a lift?', go: ['Έχει βραστήρα στον τρίτο. Το ξέρω, γιατί…', 'There is a kettle on the third floor. I know, because…'] },
  { id: 'lo-queue', el: 'Μπήκα σε μια ουρά και μετά από μία ώρα δεν ήξερε κανείς τι περιμένουμε. Εσείς ξέρετε;', en: 'I joined a queue, and an hour later nobody knew what it was for. Do you?', go: ['Εκείνη στην Όξφορντ; Ξεκίνησε το εξήντα δύο, με…', 'The one on Oxford Street? It began in sixty-two, with…'] },
  { id: 'lo-guard', el: 'Τον φρουρό με το γούνινο καπέλο τον έκανε ποτέ κανείς να γελάσει;', en: 'Did anybody ever make the guard in the fur hat laugh?', go: ['Μία φορά, η θεία μου. Του είπε μόνο…', 'Once. My aunt. All she said to him was…'] },
];
/** And from everybody else. */
const openersEn = [
  { id: 'lo-e-wave', en: 'You waved at that driver with your whole hand. Is that how you say hello in Greece?', el: 'Χαιρετήσατε εκείνον τον οδηγό με όλο το χέρι. Έτσι λέτε γεια στην Ελλάδα;', go: ['Μόνο σε ανθρώπους που μας συγκινούν. Ξεκίνησε όταν…', 'Only to people who move us. It started when…'] },
  { id: 'lo-e-eye', en: 'There is a blue eye hanging from your mirror. What has it seen?', el: 'Στον καθρέφτη σας κρέμεται ένα μπλε μάτι. Τι έχει δει;', go: ['Πολλά. Την Τρίτη έκλεισε μόνο του, γιατί…', 'A great deal. On Tuesday it shut by itself, because…'] },
  { id: 'lo-e-lions', en: 'I have always wondered: where do the lions in Trafalgar Square go when it rains?', el: 'Πάντα αναρωτιόμουν: πού πάνε τα λιοντάρια της Τραφάλγκαρ όταν βρέχει;', go: ['Σε μια κυρία στο Σόχο. Έχει μεγάλο μπάνιο, και…', 'To a lady in Soho. She has a large bathroom, and…'] },
  { id: 'lo-e-umbrella', en: 'I have left eleven umbrellas in cabs. Where do they all end up?', el: 'Έχω ξεχάσει έντεκα ομπρέλες σε ταξί. Πού καταλήγουν όλες;', go: ['Σε ένα νησί. Τις φυτεύουν στην άμμο, και…', 'On an island. They plant them in the sand, and…'] },
  { id: 'lo-e-knowledge', en: 'You have to learn every street by heart. What did you have to forget to make room?', el: 'Πρέπει να μάθετε όλους τους δρόμους απέξω. Τι ξεχάσατε για να χωρέσουν;', go: ['Τα γενέθλια της πεθεράς μου. Ήρθε λοιπόν ένα βράδυ…', 'My mother-in-law’s birthday. So one evening she came…'] },
  { id: 'lo-e-drove', en: 'Is it true that you drove this cab here all the way from Greece?', el: 'Αληθεύει ότι φέρατε αυτό το ταξί οδηγώντας από την Ελλάδα;', go: ['Μέχρι το Καλαί καλά πήγαμε. Μετά είδα τη θάλασσα, και…', 'As far as Calais it went well. Then I saw the sea, and…'] },
  { id: 'lo-e-beads', en: 'Those beads you keep clicking. Are you counting something?', el: 'Αυτές οι χάντρες που χτυπάτε. Μετράτε κάτι;', go: ['Τις μέρες που είχε ήλιο. Τον Μάιο έφτασα…', 'The days with sun. In May I got as far as…'] },
  { id: 'lo-e-swan', en: 'They say that all the swans belong to the Crown. Do the swans know?', el: 'Λένε ότι όλοι οι κύκνοι ανήκουν στο Στέμμα. Οι κύκνοι το ξέρουν;', go: ['Ένας το έμαθε. Από τότε δεν πληρώνει…', 'One of them found out. Since then he does not pay…'] },
  { id: 'lo-e-horse', en: 'I saw a mounted guard stop at a red light, and the horse looked at me. What did it want?', el: 'Είδα έναν έφιππο φρουρό στο κόκκινο, και το άλογο με κοίταξε. Τι ήθελε;', go: ['Να αλλάξετε θέσεις. Έχει γίνει μία φορά, στο Μέιφερ…', 'To swap places. It has happened once, in Mayfair…'] },
  { id: 'lo-e-famous', en: 'Who is the grandest person you have ever had in this seat?', el: 'Ποιος είναι ο πιο σπουδαίος που κάθισε ποτέ σε αυτή τη θέση;', go: ['Δεν λέω όνομα. Φορούσε στέμμα κάτω από την κουκούλα, και…', 'No names. There was a crown under the hood, and…'] },
  { id: 'lo-e-fog', en: 'What became of the famous London fog? I rather miss it.', el: 'Τι απέγινε η περίφημη ομίχλη του Λονδίνου; Μου λείπει λίγο.', go: ['Την αγόρασε ένας Θεσσαλονικιός. Την πήρε με βαλίτσα…', 'A man from Thessaloniki bought it. He took it in a suitcase…'] },
  { id: 'lo-e-statue', en: 'Nelson has been up on that column for ages. What does he do about lunch?', el: 'Ο Νέλσον είναι χρόνια πάνω στην κολόνα. Για μεσημεριανό τι κάνει;', go: ['Κατεβάζει ένα καλάθι. Μια φορά του έβαλα εγώ…', 'He lets down a basket. Once I put in…'] },
];

/** What Greeks talk about, as in src/game/chat.js. near: an English name from `places`, and within how many metres. */
const talks = [
  { id: 'lo-sorry', say: [['Με πάτησε ένας κύριος και του ζήτησα εγώ συγγνώμη.', 'A gentleman stepped on my foot, and I said sorry to him.']], ask: [
    [['Κι εκείνος;', 'And what did he do?'], [['Μου ζήτησε κι αυτός. Πήγε έτσι ένα τέταρτο.', 'He said sorry too. It went on for a quarter of an hour.']], 1],
    [['Έτσι κάνουν εδώ.', 'That’s how they are here.'], [['Το κακό είναι ότι έτσι κάνω πια κι εγώ.', 'The trouble is, now I’m like that too.']], 1]] },
  { id: 'lo-coffee', say: [['Ζήτησα έναν ελληνικό και μου έφεραν κατάλογο με τριάντα καφέδες.', 'I asked for a Greek coffee, and they brought me a list of thirty.'], ['Πήρα τσάι. Από πείσμα.', 'I had tea. Out of spite.']] },
  { id: 'lo-mother', say: [['Η μάνα μου παίρνει κάθε πρωί να με ρωτήσει αν βρέχει.', 'My mother rings every morning to ask if it’s raining.']], ask: [
    [['Και τι της λέτε;', 'And what do you tell her?'], [['Όχι. Είναι ογδόντα χρονών, δεν κάνει να στενοχωριέται.', 'No. She’s eighty, she mustn’t be upset.']], 1],
    [['Βρέχει τώρα;', 'Is it raining now?'], [['Εσείς οδηγείτε. Μην ακουστεί πιο πέρα.', 'You’re the one driving. Keep your voice down.']], 0]] },
  { id: 'lo-parcel', say: [['Μου έστειλαν δέμα από το χωριό. Λάδι, ρίγανη και ένα σεντόνι.', 'They sent me a parcel from the village. Oil, oregano and a bed sheet.'], ['Το σεντόνι ήταν για να μη σπάσει το λάδι. Έσπασε. Τώρα κοιμάμαι σε σαλάτα.', 'The sheet was there to protect the oil. It broke. Now I sleep in a salad.']] },
  { id: 'lo-cathedral', near: ['Saint Sophia, the Greek cathedral', 260], say: [['Κυριακή πρωί, στην Αγία Σοφία, ακούς μόνο ελληνικά.', 'On a Sunday morning at Saint Sophia you hear nothing but Greek.'], ['Και τρεις Άγγλους, που ήρθαν για τα κουλούρια.', 'And three Englishmen, who came for the biscuits.']] },
  { id: 'lo-wrongside', say: [['Τρία χρόνια εδώ, και ακόμα κοιτάζω πρώτα από τη λάθος μεριά.', 'Three years here, and I still look the wrong way first.'], ['Στην Ελλάδα πια κοιτάζω κι εκεί λάθος. Σταμάτησα να περπατάω.', 'And now I look the wrong way in Greece as well. I’ve given up walking.']] },
];
/** What everybody else talks about, at home here. */
const tourist = [
  { id: 'lo-t-wave', say: [['Όλοι σας χαιρετάνε σήμερα.', 'Everyone keeps waving to you today.']], ask: [
    [['Εγώ άρχισα.', 'I started it.'], [['Πόσο όμορφο. Είκοσι χρόνια εδώ, και κανείς δεν με χαιρέτησε.', 'How lovely. Twenty years here, and nobody has ever waved to me.']], 1],
    [['Δεν είναι ακριβώς χαιρετισμός.', 'It isn’t quite a wave.'], [['Μετριόφρων κιόλας.', 'And modest, too.']], 1]] },
  { id: 'lo-t-weather', say: [['Ωραία μέρα. Κατά βάση.', 'Lovely day. Broadly speaking.']], ask: [
    [['Βρέχει.', 'It’s raining.'], [['Όχι προς τα πάνω, όμως.', 'Not upwards, though.']], 1],
    [['Στην Ελλάδα έχει ήλιο.', 'In Greece it’s sunny.'], [['Κάθε μέρα; Και για τι πράγμα μιλάτε;', 'Every day? Then what do you talk about?']], 1]] },
  { id: 'lo-t-queue', say: [['Στάθηκα σε μια ουρά σαράντα λεπτά.', 'I stood in a queue for forty minutes.'], ['Ήταν απλώς τρεις άνθρωποι που δεν γνωρίζονταν. Πέρασα πολύ ωραία.', 'It was only three people who didn’t know each other. I had a lovely time.']] },
  { id: 'lo-t-biscuit', say: [['Μου έπεσε το μπισκότο μέσα στο τσάι.', 'My biscuit fell into my tea.']], ask: [
    [['Βάλτε άλλο.', 'Take another one.'], [['Έτσι ξεκίνησε. Τώρα είναι τέσσερα εκεί κάτω.', 'That’s how it began. There are four of them down there now.']], 1],
    [['Συλλυπητήρια.', 'My condolences.'], [['Ευχαριστώ. Εσείς καταλαβαίνετε.', 'Thank you. You understand.']], 1]] },
  { id: 'lo-t-icon', say: [['Ποιος είναι ο κύριος στη μικρή εικόνα;', 'Who’s the gentleman in the little picture?']], ask: [
    [['Ο Άγιος Χριστόφορος. Προσέχει τους οδηγούς.', 'Saint Christopher. He looks after drivers.'], [['Τον βλέπω και κρατιέται.', 'I notice that he’s holding on.']], 1],
    [['Ο συνοδηγός μου.', 'My co-driver.'], [['Φαίνεται πιο ήρεμος από εσάς.', 'He looks calmer than you do.']], 1]] },
  { id: 'lo-t-cat', say: [['Η γάτα μου κι εγώ δεν μιλιόμαστε από την Τρίτη.', 'My cat and I haven’t spoken since Tuesday.'], ['Της είπα «συγγνώμη». Περιμένω να μου απαντήσει γραπτώς.', 'I’ve apologised. I’m waiting for her reply in writing.']] },
  { id: 'lo-t-shortcut', say: [['Συνήθως πάμε από την άλλη μεριά. Αλλά μη σας επηρεάζω.', 'One usually goes the other way. But don’t let me influence you.']], ask: [
    [['Από εδώ είναι πιο γρήγορα.', 'It’s quicker this way.'], [['Δεν αμφιβάλλω καθόλου. Απλώς θα το θυμάμαι.', 'I don’t doubt it for a moment. I shall simply remember it.']], 1],
    [['Θέλετε να στρίψω;', 'Shall I turn round?'], [['Θεέ μου, όχι. Θα νόμιζαν ότι κάτι συνέβη.', 'Good heavens, no. People would think something had happened.']], 1]] },
  { id: 'lo-t-bus', say: [['Περίμενα το λεωφορείο είκοσι λεπτά και μετά ήρθαν τρία.', 'I waited twenty minutes for a bus, and then three came.'], ['Δεν ήθελα να στενοχωρήσω κανένα. Οπότε πήρα εσάς.', 'I didn’t want to hurt anyone’s feelings. So I took you.']] },
  { id: 'lo-t-swan', near: ['Speakers’ Corner', 420], say: [['Σε αυτό το πάρκο με κυνήγησε κύκνος.', 'I was once chased by a swan in this park.']], ask: [
    [['Τι του κάνατε;', 'What did you do to it?'], [['Τον αποκάλεσα πάπια. Χωρίς κακία.', 'I called it a duck. I meant no harm.']], 1],
    [['Σας έπιασε;', 'Did it catch you?'], [['Τα είπαμε. Στέλνουμε κάρτες τα Χριστούγεννα.', 'We talked it over. We send cards at Christmas.']], 1]] },
  { id: 'lo-t-corner', near: ['Speakers’ Corner', 300], say: [['Στη γωνία εκεί όποιος θέλει ανεβαίνει σε ένα σκαμνί και λέει τη γνώμη του.', 'On that corner anyone may stand on a stool and say what they think.']], ask: [
    [['Στην Ελλάδα δεν θέλουμε σκαμνί.', 'In Greece we don’t need a stool.'], [['Ούτε γωνία, φαντάζομαι.', 'Nor a corner, I imagine.']], 1],
    [['Και τους ακούει κανείς;', 'And does anyone listen?'], [['Α, όχι. Αυτό θα ήταν αδιακρισία.', 'Oh no. That would be prying.']], 1]] },
  { id: 'lo-t-ritz', near: ['the Ritz', 260], say: [['Μια φορά ήπια τσάι στο Ριτζ. Τα σάντουιτς δεν είχαν κόρα.', 'I had tea at the Ritz once. The sandwiches had no crusts.'], ['Ρώτησα πού τις πάνε. Ήρθε ο διευθυντής.', 'I asked where they put them. The manager came.']] },
  { id: 'lo-t-lions', near: ['Trafalgar Square', 380], say: [['Κάθε φορά που περνάω, το τρίτο λιοντάρι κοιτάζει αλλού.', 'Every time I pass, the third lion is looking somewhere else.']], ask: [
    [['Το έχω προσέξει κι εγώ.', 'I’ve noticed that too.'], [['Δόξα τω Θεώ. Στο σπίτι με έχουν για τρελό άνθρωπο.', 'Thank goodness. At home they think I’m quite mad.']], 1],
    [['Είναι μπρούντζινο.', 'It’s made of bronze.'], [['Αυτό λέει κι εκείνο.', 'That’s what it says, too.']], 1]] },
  { id: 'lo-t-night', when: 'night', say: [['Με κάλεσαν για ένα ποτό. Μετά έγινε γύρος.', 'I was asked out for a drink. Then it became a round.'], ['Είμαστε επτά άτομα και είμαστε ευγενικοί. Κάντε τον λογαριασμό.', 'There are seven of us, and we are polite. You can do the sum.']] },
];
const hers = {};

const remarks = {
  tour: ['Είδα όλο το Λονδίνο. Μια στάση ζήτησα.', 'Ωραία βόλτα. Για το Χάιντ Παρκ αρκούσε ένας γύρος.'],
  bump: ['Μια μικρή επαφή. Ζητήσαμε όλοι συγγνώμη, και ο στύλος.', 'Ακούστηκε κάτι. Δεν θέλησα να ρωτήσω.'],
  lost: ['Χαθήκαμε με μεγάλη ευγένεια.', 'Ζήτησα τον δρόμο και πήρα ιστορία. Καλή ήταν.'],
};
const ranks = { any: 'Όποια διεύθυνση θέλετε στο κέντρο του Λονδίνου' };
const shouts = {};
const wares = {}, admired = {};
const causes = [];
const snack = { say: {}, remarks: [] };
const police = { zero: ['Μηδέν. Ελληνικό όνομα, αγγλικό μηδέν. Περάστε.'] };

/** Written on walls, as in ../athens/talk.js. The last two with a roller, large. */
const walls = ['SORRY ABOUT THE WALL', 'MORE TEA', 'THE LIONS KNOW', 'QUEUE STARTS HERE', 'ΕΔΩ ΦΙΛΗΘΗΚΑΜΕ', 'WHO TOOK THE FOG', 'MILDLY ANNOYED', 'BRING BACK LUNCH'];

/** Shops that only some parts have: in trades.js. */
const shops = {};
const posters = [
  { id: 'lo-umbrella', big: 'LOST: ONE UMBRELLA', text: 'Black. Answers to Gerald.', small: 'Last seen in every cab in London.' },
  { id: 'lo-queue', big: 'THE QUEUE', text: 'Forty years on the same pavement', small: 'Please stand behind this poster.' },
  { id: 'lo-sun', big: 'THE SUN', text: 'One day only', small: 'Weather permitting.' },
  { id: 'lo-swan', big: 'DO NOT CALL IT A DUCK', text: 'It can hear you', small: 'The Society of Friends of the Swan' },
];

/** The car radio: London Greek Radio and nothing else, as Christos asked on 1 Jan 2027. The address is the one that its own page plays, https://www.lgr.co.uk/listen-live/ */
const radio = [{ name: 'LGR', fm: '103.3', url: 'https://live3.istoikona.net:9203/stream' }];

/** Where passengers want to go, as in the map (`famous` in tools/cities/london.mjs): [as they say it, in English, the street where a cab stops]. */
const places = [
  ['στην Αγία Σοφία, στη Moscow Road', 'Saint Sophia, the Greek cathedral', 'Moscow Road'],
  ['στην Τραφάλγκαρ', 'Trafalgar Square', 'Trafalgar Square'],
  ['στο Μαρμπλ Αρτς', 'Marble Arch', 'Cumberland Gate'],
  ['στο Ριτζ', 'the Ritz', 'Piccadilly'],
  ['στο Πικαντίλι Σέρκους', 'Piccadilly Circus', 'Piccadilly Circus'],
  ['στη γωνία των ρητόρων, στο Χάιντ Παρκ', 'Speakers’ Corner', 'Park Lane'],
  ['στο Κουίνσγουεϊ', 'Queensway station', 'Bayswater Road'],
  ['στο Λάνκαστερ Γκέιτ', 'Lancaster Gate station', 'Bayswater Road'],
  ['στον σταθμό του Πάντινγκτον', 'Paddington station', 'Praed Street'],
  ['στα μεγάλα μαγαζιά της Όξφορντ', 'the big shops on Oxford Street', 'Oxford Street'],
  ['στη Βασιλική Ακαδημία', 'the Royal Academy', 'Piccadilly'],
  ['στο Χάιντ Παρκ Κόρνερ', 'Hyde Park Corner', 'Hyde Park Corner'],
  ['στο Ρόιαλ Άλμπερτ Χολ', 'the Royal Albert Hall', 'Kensington Gore'],
  ['στην Εθνική Πινακοθήκη', 'the National Gallery', 'Trafalgar Square'],
  // since the map became larger. true: recorded in one of the three ways in which Greeks ask for a place, which is enough for a voice to be heard, and nothing of what is beside it
  ['στα ανάκτορα του Μπάκιγχαμ', 'Buckingham Palace', 'Queens Gardens', true],
  ['στο Μπιγκ Μπεν', 'Big Ben', 'Bridge Street', true],
  ['στο Αβαείο του Ουέστμινστερ', 'Westminster Abbey', 'Broad Sanctuary', true],
  ['στον σταθμό του Γουότερλου', 'Waterloo station', 'Waterloo Road', true],
  ['στον σταθμό της Βικτόρια', 'Victoria station', 'Buckingham Palace Road', true],
  ['στο Κινγκς Κρος', 'King’s Cross', 'Crestfield Street', true],
  ['στο Σεντ Πάνκρας', 'St Pancras', 'Midland Road', true],
  ['στον σταθμό του Γιούστον', 'Euston station', 'Eversholt Street', true],
  ['στον σταθμό της Λίβερπουλ Στριτ', 'Liverpool Street station', 'Liverpool Street', true],
  ['στο Λόντον Μπριτζ', 'London Bridge station', 'London Bridge Street', true],
  ['στο Βρετανικό Μουσείο, στα Μάρμαρα', 'the British Museum', 'Montague Street', true],
  ['στο Κόβεντ Γκάρντεν', 'Covent Garden', 'Long Acre', true],
  ['στη Λέστερ Σκουέαρ', 'Leicester Square', 'Charing Cross Road', true],
  ['στον Άγιο Παύλο', 'St Paul’s', 'Carter Lane', true],
  ['στην Τράπεζα της Αγγλίας', 'the Bank of England', 'Lothbury', true],
  ['στον Πύργο του Λονδίνου', 'the Tower of London', 'Tower Bridge Approach', true],
  ['στη Γέφυρα του Πύργου', 'Tower Bridge', 'Tower Bridge', true],
  ['στον ουρανοξύστη που μοιάζει με γυαλί σπασμένο', 'the Shard', 'St. Thomas Street', true],
  ['στην αγορά του Μπόροου', 'Borough Market', 'Bedale Street', true],
  ['στην Τέιτ Μόντερν', 'the Tate Modern', 'Sumner Street', true],
  ['στη μεγάλη ρόδα', 'the London Eye', 'Belvedere Road', true],
  ['στο παλιό εργοστάσιο, στο Μπάτερσι', 'Battersea Power Station', 'Sopwith Way', true],
  ['στα μεγάλα μαγαζιά στο Νάιτσμπριτζ', 'the big shop in Knightsbridge', 'Brompton Road', true],
  ['στους δεινόσαυρους, στο Σάουθ Κένσινγκτον', 'the Natural History Museum', 'Queen\'s Gate', true],
  ['στο Βικτόρια και Άλμπερτ', 'the V&A', 'Exhibition Road', true],
  ['στη Σλόουν Σκουέαρ', 'Sloane Square', 'Skinner Place', true],
  ['στο παζάρι του Κάμντεν', 'Camden Market', 'Chalk Farm Road', true],
  ['στη διάβαση των τεσσάρων, στην Άμπεϊ Ρόουντ', 'the crossing on Abbey Road', 'Abbey Road', true],
  ['στον ζωολογικό κήπο', 'London Zoo', 'Outer Circle', true],
  ['στο Κανάρι Γουόρφ', 'Canary Wharf', 'North Colonnade', true],
  ['στο καράβι, στο Γκρίνουιτς', 'the Cutty Sark', 'Greenwich Church Street', true],
  ['στο Μπρίξτον', 'Brixton station', 'Brixton Road', true],
  ['στο γήπεδο της Άρσεναλ', 'the Arsenal', 'Hornsey Road', true],
  ['στο Σόρντιτς', 'Shoreditch', 'Shoreditch High Street', true],
];
const sights = [], towns = {};
const more = { openers: [], openersEn: [], talks: [], tourist: [] };

/** What people on the pavement answer to the open palm, which they take for a wave (src/street/greets.js). */
const greets = ['Hello!', 'Hiya!', 'All right, mate?', 'Oh, hello there!', 'Lovely to see you!', 'Cheers!', 'Bless you!', 'High five!'];

export default { english, finds, greets, swap, dialect, prompt, people: people.filter(heard), dealers, openers, openersEn, talks, tourist, more, hers, remarks, ranks, shouts, wares, admired, causes, snack, police, walls, shops, posters, radio, places, sights, towns };
