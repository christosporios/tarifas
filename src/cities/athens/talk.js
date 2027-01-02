// What people say in Athens and nowhere else, and who gets in. What is said in every city stands in src/game: tales.js, chat.js, remarks.js. Words only: page and web both read it.
// A line is [Greek, English]. How another city looks: ../thessaloniki/talk.js.

/** Who gets in. `is`: which voice they have. The description goes to whoever writes their answers, with two of the facts, so that the same person is not the same on every ride. */
const people = [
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
/** Who has a GPS to sell (src/game/dealer.js): one for each voice. */
const dealers = [
  { is: 'stavros', name: 'Τάκης', about: 'sells things out of a sports bag round Monastiraki: phones, watches, today a GPS. Friendly, always about to leave, never says where anything comes from',
    facts: ['says that all of it fell off a lorry, and then that he is joking', 'gives a guarantee until the corner', 'has three phones and answers none of them', 'knows the way everywhere and sells GPS', 'once sold a man his own umbrella'] },
  { is: 'miltiadis', name: 'κύριος Λευτέρης', about: 'an elderly dealer in everything second hand from the flea market in Monastiraki, slow and dignified, speaks of a cheap GPS as if it were an antique',
    facts: ['calls everything he sells a rare piece', 'had a shop until the rent went up, now the shop is his bag', 'does not haggle, it tires him', 'has never used a GPS, he asks at kiosks', 'keeps his money in a book about Byzantium'] },
  { is: 'anna', name: 'Βίκυ', about: 'sells gadgets that arrive in large boxes from a cousin in Rotterdam, quick, businesslike, talks in special offers',
    facts: ['her cousin has never explained what he does', 'sold twelve air fryers in her own block of flats', 'calls it a start-up when her mother asks', 'gets lost in Kypseli every time, without a GPS', 'takes cards as well, she says, but the machine is always charging'] },
  { is: 'chrysa', name: 'κυρία Σούλα', about: 'an elderly lady who sells what her nephew leaves in her flat, polite, unhurried, impossible to refuse',
    facts: ['the nephew is in import, more she does not ask', 'offers a biscuit with every purchase', 'has a price list written behind an icon', 'thinks that the woman in the GPS is a real person and pities her', 'was a cashier for thirty years and counts faster than anybody'] },
];

/** What opens a conversation, on top of OPENERS and OPENERS_EN in src/game/tales.js. */
const openers = [
  { id: 'metro', el: 'Γιατί αργεί τόσο το καινούργιο μετρό; Τι βρήκαν εκεί κάτω;', en: 'Why is the new metro taking so long? What did they find down there?', go: ['Βρήκαν μια πόρτα, και πίσω από την πόρτα…', 'They found a door, and behind the door…'] },
  { id: 'pigeons', el: 'Γιατί έχει τόσα περιστέρια το Σύνταγμα;', en: 'Why are there so many pigeons in Syntagma?', go: ['Κοιτάξτε τα καλά: δεν ανοιγοκλείνουν τα μάτια…', 'Look closely: they never blink…'] },
  { id: 'scared', el: 'Έχετε φοβηθεί ποτέ με πελάτη;', en: 'Has a passenger ever scared you?', go: ['Μια φορά, τρεις τα ξημερώματα, στον Κολωνό…', 'Once, three in the morning, in Kolonos…'] },
  { id: 'climate', el: 'Δεν είναι φυσιολογικός αυτός ο καιρός. Ποιος τον φτιάχνει;', en: "This weather isn't normal. Who makes it?", go: ['Έχουν ένα μηχάνημα στην Πάρνηθα που…', 'They have a machine up on Parnitha that…'] },
  { id: 'under', el: 'Τι υπάρχει κάτω από την Ακρόπολη; Κάτι μας κρύβουν.', en: 'What is under the Acropolis? They are hiding something.', go: ['Ο ξάδερφός μου ήταν φύλακας και είδε…', 'My cousin was a guard there and saw…'] },
  { id: 'cave', el: 'Στη σπηλιά του Νταβέλη τι γίνεται τελικά; Ακούω διάφορα.', en: 'What really goes on in Davelis cave? I hear all sorts.', go: ['Μπήκα από την Πεντέλη και βγήκα…', 'I went in at Penteli and came out in…'] },
  { id: 'love', el: 'Έχει γεννηθεί ποτέ κανένας έρωτας μέσα σε αυτό το ταξί;', en: 'Has anyone ever fallen in love in this cab?', go: ['Μπήκαν δύο άγνωστοι στην Ομόνοια, και μέχρι τη Συγγρού…', 'Two strangers got in at Omonia, and by Syngrou…'] },
  { id: 'cats2', el: 'Οι γάτες στην Πλάκα γιατί με κοιτάνε έτσι; Κάτι ξέρουν.', en: 'Why do the cats in Plaka look at me like that? They know something.', go: ['Δουλεύουν βάρδιες. Η αρχηγός είναι μια…', 'They work in shifts. The boss is a…'] },
  { id: 'moon', el: 'Εσείς πιστεύετε ότι πήγαν στο φεγγάρι;', en: 'Do you believe they went to the moon?', go: ['Στα Μέγαρα το γύρισαν. Ο θείος μου κρατούσε…', 'They filmed it in Megara. My uncle was holding…'] },
  { id: 'water', el: 'Στο νερό τι βάζουν; Τελευταία όλο ξεχνάω.', en: 'What do they put in the water? I keep forgetting things lately.', go: ['Εγώ πίνω μόνο από μια βρύση στον Υμηττό, γιατί…', 'I only drink from one tap on Hymettus, because…'] },
  { id: 'house', when: 'parliament', el: 'Μέσα στη Βουλή τι κάνουν όλη μέρα; Εσείς περνάτε συνέχεια απ’ έξω.', en: 'What do they do in Parliament all day? You drive past it all the time.', go: ['Από την πίσω πόρτα βγαίνουν κάθε βράδυ…', 'Every night, out of the back door, come…'] },
];
const openersEn = [
  { id: 'e1', en: "So, what's really under the Acropolis?", el: 'Λοιπόν, τι υπάρχει στ’ αλήθεια κάτω από την Ακρόπολη;', go: ['Ο ξάδερφός μου ήταν φύλακας και είδε…', 'My cousin was a guard there and he saw…'] },
  { id: 'e2', en: 'Everyone says Athens taxi drivers know everything. Is that true?', el: 'Όλοι λένε ότι οι ταξιτζήδες της Αθήνας τα ξέρουν όλα. Αληθεύει;', go: ['Ρωτήστε με ό,τι θέλετε. Για παράδειγμα…', 'Ask me anything. For example…'] },
  { id: 'e6', en: 'What happened to Atlantis? You must have a theory.', el: 'Τι απέγινε η Ατλαντίδα; Κάποια θεωρία θα έχετε.', go: ['Είναι στο Φάληρο, δίπλα στο…', 'It is in Faliro, right next to the…'] },
];

/** What passengers talk about, on top of TALKS and TOURIST in src/game/chat.js. near: the English name of a place, and within how many metres of it. */
const talks = [
  { id: 'coffee', say: [['Έναν καφέ δεν πρόλαβα να πιω σήμερα.', "I haven't even had time for a coffee today."]], ask: [
    [['Φρέντο εσπρέσο, σκέτο. Αλλιώς δεν ξυπνάω.', "Freddo espresso, no sugar. Can't wake up without it."], [['Έτσι! Ο γλυκός είναι επιδόρπιο, όχι καφές.', "Exactly! With sugar it's a dessert, not a coffee."]], 1],
    [['Εγώ πίνω τσάι.', 'I drink tea.'], [['Τσάι; Στην Αθήνα; Έχετε πυρετό;', 'Tea? In Athens? Are you ill?']], 0]] },
  { id: 'parking', say: [['Μία ώρα έψαχνα να παρκάρω χθες. Μία ώρα!', 'I spent an hour looking for parking yesterday. An hour!'], ['Στο τέλος γύρισα σπίτι, άφησα το αυτοκίνητο και πήρα ταξί.', 'In the end I drove home, left the car and took a cab.']] },
  { id: 'souvlaki', say: [['Πού τρώει ένας ταξιτζής το καλύτερο σουβλάκι;', 'Where does a cabbie eat the best souvlaki?']], ask: [
    [['Όπου έχει ουρά στις τρεις τη νύχτα.', "Wherever there's a queue at three in the morning."], [['Σοφή κουβέντα. Το σημειώνω.', "Wise words. I'm writing that down."]], 1],
    [['Αυτό δεν το λέμε σε πελάτες.', "That we don't tell customers."], [['Καλά, καλά. Θα το βρω μόνος μου.', "Fine, fine. I'll find it myself."]], 0]] },
  { id: 'grandma', old: true, say: [['Στα χρόνια μου, παιδί μου, από δω περνούσε το τραμ.', 'In my day, my child, the tram ran through here.'], ['Και πηγαίναμε για μπάνιο στο Φάληρο με τις ρόμπες.', 'And we went swimming at Faliro in our dressing gowns.']] },
  { id: 'horn', say: [['Ξέρετε ποιος είναι ο μικρότερος χρόνος στον κόσμο;', 'Do you know the shortest unit of time in the world?'], ['Από το πράσινο φανάρι μέχρι την πρώτη κόρνα στην Αθήνα.', 'From the green light to the first horn in Athens.']] },
  { id: 'night1', when: 'night', say: [['Τέτοια ώρα η Αθήνα είναι πιο όμορφη. Δεν φαίνονται οι κεραίες.', "Athens is prettier at this hour. You can't see the antennas."]] },
  { id: 'parliament', near: [/Syntagma/, 230], say: [['Η Βουλή, βλέπετε, χτίστηκε για παλάτι. Του Όθωνα.', 'Parliament was built as a palace, you know. For King Otto.'], ['Από τότε δεν βρήκε ησυχία.', "It hasn't known a quiet day since."]] },
  { id: 'acropolis', old: true, near: [/Acropolis/, 420], say: [['Σαράντα χρόνια Αθηναίος, και στην Ακρόπολη ανέβηκα μια φορά. Με το σχολείο.', 'Forty years an Athenian, and I climbed the Acropolis once. With school.']], ask: [
    [['Κι εγώ το ίδιο!', 'Me too!'], [['Να κανονίσουμε. Τουλάχιστον θα παρκάρετε εσείς.', "We should go. At least you'd do the parking."]], 1],
    [['Πρέπει να πάτε τώρα, το απόγευμα.', 'You should go now, in the evening.'], [['Σωστά. Αύριο. Οπωσδήποτε αύριο.', 'Right. Tomorrow. Definitely tomorrow.']], 1]] },
  { id: 'omonia', near: [/Omonia/, 280], say: [['Η Ομόνοια… έχει αλλάξει περισσότερες φορές σχέδιο κι από κουρτίνα.', 'Omonia… it has been redesigned more often than a pair of curtains.']] },
  { id: 'monastiraki', near: [/Monastiraki/, 350], say: [['Στο Μοναστηράκι πούλησε ο θείος μου ένα «αρχαίο» ρολόι.', 'My uncle sold an "ancient" watch in Monastiraki.'], ['Ψηφιακό ήταν.', 'It was digital.']] },
  { id: 'stadium', near: [/Stadium|Kallimarmaro/, 380], say: [['Το Καλλιμάρμαρο! Εδώ έγιναν οι πρώτοι Ολυμπιακοί, το 1896.', 'The Kallimarmaro! The first modern Olympics were here, in 1896.'], ['Εγώ λαχάνιασα ανεβαίνοντας για φωτογραφία.', 'I got out of breath climbing up for a photo.']] },
  { id: 'university', near: [/Propylaia|University|Academy/, 300], say: [['Βλέπετε την Ακαδημία; Η Αθηνά από πάνω και τα περιστέρια από πάνω της.', 'See the Academy? Athena on top, and the pigeons on top of her.']] },
  { id: 'exarchia', near: [/Exarch/, 380], say: [['Στα Εξάρχεια έμενα φοιτητής. Τρεις σε ένα δωμάτιο, και ένα μπουζούκι.', 'I lived in Exarchia as a student. Three of us in a room, and a bouzouki.']] },
  { id: 'evangelismos', near: [/Evangelismos/, 300], say: [['Στον Ευαγγελισμό γεννήθηκα εγώ. Τον γιατρό ακόμα τον ψάχνουν.', 'I was born at Evangelismos. They are still looking for the doctor.']] },
];
const tourist = [
  { id: 't1', say: [['Συγγνώμη, αυτό στον λόφο είναι ο Παρθενώνας;', 'Excuse me, is that the Parthenon on the hill?']], ask: [
    [['Ναι! Δυόμισι χιλιάδων χρόνων.', 'Yes! Two and a half thousand years old.'], [['Απίστευτο. Και ακόμα έχουν σκαλωσιές;', "Incredible. And they still haven't taken the scaffolding down?"]], 1],
    [['Όχι, το σπίτι της πεθεράς μου.', "No, my mother-in-law's house."], [['Χαχα! Ωραίες κολόνες έχει.', 'Haha! She has lovely columns.']], 1]] },
  { id: 't3', say: [['Μάζεψα ένα πορτοκάλι από το δέντρο στον δρόμο. Ήταν… φρικτό.', 'I picked an orange from a tree in the street. It was… horrible.'], ['Κανείς δεν μας το είπε!', 'Nobody warned us!']] },
  { id: 't6', say: [['Περπατήσαμε είκοσι χιλιόμετρα σήμερα. Με σαγιονάρες.', 'We walked twenty kilometres today. In flip-flops.'], ['Αυτό το κάθισμα είναι το ωραιότερο μνημείο της Αθήνας.', 'This seat is the finest monument in Athens.']] },
];
/** The same lines when a woman says them. */
const hers = {
  'Σαράντα χρόνια Αθηναίος, και στην Ακρόπολη ανέβηκα μια φορά. Με το σχολείο.': 'Σαράντα χρόνια Αθηναία, και στην Ακρόπολη ανέβηκα μια φορά. Με το σχολείο.',
  'Στα Εξάρχεια έμενα φοιτητής. Τρεις σε ένα δωμάτιο, και ένα μπουζούκι.': 'Στα Εξάρχεια έμενα φοιτήτρια. Τρεις σε ένα δωμάτιο, και ένα μπουζούκι.',
};

/** What the last rank knows. */
const ranks = { any: 'Όποια διεύθυνση θέλετε στην Αθήνα' };
/** What passengers say to the smell of a souvlaki, as REMARKS in src/game/souvlaki.js. say: the one at the grill, where he says it otherwise here. */
const snack = {
  say: {},
  remarks: [
    { id: 'north', say: ['Είμαι από Θεσσαλονίκη. Αυτό που φάγατε δεν λέγεται σουβλάκι.', "I'm from Thessaloniki. What you ate is not called souvlaki."], answers: [
      [['Το ξέρω.', 'I know.'], ['Πρώτη φορά το ακούω νότια της Λάρισας.', 'I have never heard that south of Larisa.'], 1],
      [['Εδώ λέγεται.', 'Here it is.'], ['Εδώ λέτε και το σουβλάκι καλαμάκι. Τι να πω.', 'Here you also call souvlaki a straw. What can I say.'], 0]] },
  ],
};
/** The dial of the car's radio: the names are those that every city has (STATE in src/game/audio.js). */
const radio = [
  'ΔΕΥΤΕΡΟ',
  { name: 'ΑΘΗΝΑ 9.84', fm: '98.4', url: 'https://athina984.live24.gr/athina984' },
  { name: 'SFERA', fm: '102.2', url: 'https://sfera.live24.gr/sfera4132' },
  { name: 'MAD RADIO', fm: '106.2', url: 'https://mediaserver.mad.tv/stream' },
  { name: 'ΡΥΘΜΟΣ', fm: '94.9', url: 'https://stream.radiojar.com/aw1w2xfx1vduv' },
  { name: 'ATHENS DJ', fm: '95.2', url: 'https://netradio.live24.gr/athensdeejay' },
  'KOSMOS',
  // these ten and the two with the news came on 30 Dec 2026, each after its stream had been heard
  { name: 'ΜΕΛΩΔΙΑ', fm: '99.2', url: 'https://stream.rcs.revma.com/8tdwa6ez1duvv' },
  { name: 'EN LEFKO', fm: '87.7', url: 'https://stream.radiojar.com/enlefko877' },
  { name: 'ΔΙΕΣΗ', fm: '101.3', url: 'https://stream.rcs.revma.com/gkfwrhqxbfhvv' },
  { name: 'RED', fm: '96.3', url: 'https://netradio.live24.gr/red9630' },
  { name: 'ΔΡΟΜΟΣ', fm: '89.8', url: 'https://stream.rcs.revma.com/10q3enqxbfhvv' },
  { name: 'KISS', fm: '92.9', url: 'https://kissfm.live24.gr/kissfmathens' },
  { name: 'ΜΕΝΤΑ', fm: '88', url: 'https://netradio.live24.gr/menta88ath' },
  { name: 'EASY', fm: '97.2', url: 'https://stream.radiojar.com/cthtwxk5yvduv' },
  { name: 'ΔΕΡΤΙ', by: 'derti.gr', url: 'https://derti.live24.gr/derty1000' },
  { name: 'REBEL', fm: '105.2', url: 'https://netradio.live24.gr/rebel1052' },
  { name: 'ΡΑΔΙΟ ΠΡΩΤΟ', fm: '91.5', url: 'https://centova.gr-net.gr/proxy/radiokos/stream' }, // of Kos. Not the one of Cyprus, on 99.3, nor the Πρώτο of ΕΡΤ, which has been called ΕΡΤnews Radio since September 2025
  { name: 'PEPPER', fm: '96.6', url: 'https://stream.radiojar.com/pepper' },
  'ΤΡΙΤΟ',
  'ZEPPELIN',
  { name: 'ΣΠΟΡ FM', fm: '94.6', url: 'https://sportfm.live24.gr/sportfm7712' },
  'ΕΡΑ ΣΠΟΡ',
  { name: 'ΣΚΑΪ', fm: '100.3', url: 'https://skai.live24.gr/skai1003' },
  { name: 'ΕΡΤNEWS', fm: '105.8', url: 'https://radiostreaming.ert.gr/ert-proto' },
  { name: 'ΠΑΡΑΠΟΛΙΤΙΚΑ', fm: '90.1', url: 'https://netradio.live24.gr/athinaradio' },
  'ME GUSTA',
  'LAKKA SOULI',
  'MUST X',
  'ΕΛΕΥΘΕΡΟ',
  'ΚΑΣΕΤΑ',
];

/** For those who write what passengers say while they talk (lib/talk/ask.ts). They know the city without being told. */
const prompt = { name: 'Athens', a: 'an Athens' };

/** What came later, and is recorded by the server: as `MORE` in src/game/more.js, for this city alone. */
const more = {
  openers: [
    { id: 'kifisias', el: 'Η Κηφισίας έχει κίνηση και στις τέσσερις το πρωί. Πού πάνε όλοι αυτοί;', en: 'Kifisias Avenue is busy even at four in the morning. Where are they all going?', go: ['Στη δουλειά. Υπάρχει μια δεύτερη Αθήνα που…', 'To work. There is a second Athens that…'] },
    { id: 'lycabettus', el: 'Τον Λυκαβηττό ποιος τον έβαλε εκεί, μόνο του, μέσα στη μέση;', en: 'Who put Lycabettus there, all alone, right in the middle?', go: ['Έπεσε από ένα φορτηγό που πήγαινε…', 'It fell off a lorry on its way to…'] },
    { id: 'ilisos', el: 'Ο Ιλισός περνάει ακόμα από κάτω μας; Κάποιος θα τον έχει δει.', en: 'Does the river Ilisos still run underneath us? Somebody must have seen it.', go: ['Έχω πάει με βάρκα. Μπαίνεις από το…', 'I have been, by boat. You get in through…'] },
    { id: 'cranes', el: 'Στο Ελληνικό κάθε φορά που περνάω έχει κι άλλον γερανό. Από πού έρχονται;', en: 'Every time I pass Elliniko there is one more crane. Where do they come from?', go: ['Γεννάνε. Αν πας βράδυ, ακούς…', 'They breed. If you go at night, you hear…'] },
    { id: 'kypseli', el: 'Όλοι μετακομίζουν στην Κυψέλη. Τι τους δίνουν;', en: 'Everybody is moving to Kypseli. What are they giving them?', go: ['Στην πλατεία έχει μια βρύση, κι όποιος πιει…', 'There is a tap in the square, and whoever drinks from it…'] },
    { id: 'evzones', el: 'Οι εύζωνες δεν γελάνε ποτέ. Τι σκέφτονται τόση ώρα;', en: 'The presidential guards never laugh. What do they think about all that time?', go: ['Μου το είπε ένας. Σκέφτονται όλοι το ίδιο…', 'One of them told me. They all think the same thing…'] },
    { id: 'trolley', el: 'Τα τρόλεϊ γιατί σταματάνε στη μέση του δρόμου και κοιτάνε;', en: 'Why do trolleybuses stop in the middle of the road and just stare?', go: ['Τους φεύγουν οι κεραίες. Επίτηδες, για να…', 'Their poles come off. On purpose, so that…'] },
    { id: 'garden', el: 'Μπήκα στον Εθνικό Κήπο για πέντε λεπτά και βγήκα σε μία ώρα, από άλλη πόρτα.', en: 'I went into the National Garden for five minutes and came out an hour later, by another gate.', go: ['Πάλι καλά. Ένας πελάτης μου μπήκε το ’94 και…', 'You were lucky. A passenger of mine went in in ’94 and…'] },
    { id: 'kifisos', el: 'Κάτω από τον Κηφισό τρέχει ακόμα ποτάμι. Τι ζει εκεί μέσα;', en: 'There is still a river under the Kifisos motorway. What lives in it?', go: ['Κάτι μεγάλο. Το ταΐζουν οι…', 'Something big. It is fed by the…'] },
    { id: 'border', el: 'Πού ακριβώς τελειώνουν τα βόρεια προάστια και αρχίζουν οι άλλοι;', en: 'Where exactly do the northern suburbs end and everybody else begin?', go: ['Έχει σύνορα. Ένας φύλακας, δίπλα στο περίπτερο, ζητάει…', 'There is a border. A guard, next to the kiosk, asks for…'] },
    { id: 'tomb', el: 'Στο μετρό, στο Σύνταγμα, έχουν έναν τάφο στη βιτρίνα. Ποιος ήταν;', en: 'In the metro at Syntagma they have a grave behind glass. Who was it?', go: ['Ο πρώτος που περίμενε συρμό. Τον βρήκαν με…', 'The first man who waited for a train. They found him with…'] },
    { id: 'penthouse', el: 'Στα ρετιρέ της Βασιλίσσης Σοφίας δεν έχει ποτέ φως. Ποιος μένει εκεί;', en: 'There is never a light on in the penthouses of Vasilissis Sofias. Who lives there?', go: ['Κανείς. Τα κρατάνε για…', 'Nobody. They are kept for…'] },
    { id: 'observatory', el: 'Το Αστεροσκοπείο κοιτάει όλη νύχτα τον ουρανό. Τι περιμένει;', en: 'The Observatory watches the sky all night. What is it waiting for?', go: ['Έναν που τους χρωστάει. Πέρασε τελευταία φορά το…', 'Somebody who owes them. He last came by in…'] },
  ],
  openersEn: [
    { id: 'e-pompoms', en: "The guards at Parliament have pom-poms on their shoes. What's in them?", el: 'Οι εύζωνες στη Βουλή έχουν φούντες στα παπούτσια. Τι έχουν μέσα;', go: ['Επίσημα, μαλλί. Αλλά ένας μου είπε…', 'Officially, wool. But one of them told me…'] },
    { id: 'e-beach', en: 'We tried to walk to the beach. Two hours. Where do you keep it?', el: 'Είπαμε να πάμε στην παραλία με τα πόδια. Δύο ώρες. Πού την έχετε;', go: ['Τον χειμώνα τη μεταφέρουμε. Τώρα είναι πίσω από…', 'We move it in winter. Now it is behind…'] },
    { id: 'e-athena', en: 'Our guide says Athena dropped that hill by accident. Do you have a better version?', el: 'Ο ξεναγός λέει ότι εκείνος ο λόφος έπεσε της Αθηνάς κατά λάθος. Έχετε καλύτερη εκδοχή;', go: ['Δεν της έπεσε. Τον πάρκαρε, και…', "She didn't drop it. She parked it, and…"] },
  ],
  talks: [
    { id: 'pangrati', say: [['Μετακόμισα στο Παγκράτι για να πηγαίνω παντού με τα πόδια.', 'I moved to Pangrati so that I could walk everywhere.'], ['Πηγαίνω μέχρι το αυτοκίνητο. Το έχω παρκάρει στον Βύρωνα.', 'I walk to my car. It is parked in Vyronas.']] },
    { id: 'distance', say: [['Μένω Πειραιά κι έχω σχέση στην Κηφισιά.', 'I live in Piraeus and I am seeing somebody in Kifisia.'], ['Είναι σχέση από απόσταση.', 'It is a long-distance relationship.']] },
    { id: 'threetrolleys', say: [['Μισή ώρα περίμενα το τρόλεϊ.', 'I waited half an hour for the trolleybus.'], ['Μόλις σας σταμάτησα, ήρθαν τρία.', 'The moment I stopped you, three came.']] },
    { id: 'springs', say: [['Βγήκα για ένα ποτό στην Κυψέλη. Ζήτησα και νερό.', 'I went out for a drink in Kypseli. I asked for water too.'], ['Με ρώτησαν από ποια πηγή.', 'They asked me from which spring.']] },
    { id: 'proposal', say: [['Στον Λυκαβηττό έκανα πρόταση γάμου. Το ναι το πήρα στο τελεφερίκ.', 'I proposed on Lycabettus. I got my yes in the cable car.'], ['Μάλλον για να κατέβουμε.', 'Probably so that we could get down.']] },
    { id: 'tramswim', say: [['Πήγα για μπάνιο με το τραμ.', 'I took the tram to go for a swim.'], ['Μέχρι να φτάσω, είχε δύσει.', 'By the time I got there, the sun had set.']] },
    { id: 'coldanddamp', say: [['Στα βόρεια έχουν κρύο, στα νότια έχουν υγρασία.', 'In the north of the city they have the cold, in the south they have the damp.'], ['Στο κέντρο τα έχουμε και τα δύο, και ενοίκιο.', 'In the centre we have both, and rent.']] },
    { id: 'visitors', say: [['Ήρθαν φίλοι από το εξωτερικό.', 'Friends of mine have come from abroad.']], ask: [
      [['Τι θα τους δείξετε;', 'What will you show them?'], [['Την Ακρόπολη. Από το μπαλκόνι.', 'The Acropolis. From the balcony.']], 1],
      [['Πού μένουν;', 'Where are they staying?'], [['Σε εμένα. Από τον Ιούνιο.', 'With me. Since June.']], 1]] },
    { id: 'fountain', near: [/Syntagma/, 230], say: [['Σε αυτό το σιντριβάνι με έστησαν μια φορά. Μαζί μου περίμεναν άλλοι έξι.', 'Somebody stood me up at this fountain once. Six others were waiting there too.'], ['Κάνουμε ακόμα παρέα.', 'We are still friends.']] },
    { id: 'bathview', near: [/Acropolis/, 420], say: [['Το σπίτι μου έχει θέα Ακρόπολη. Από το μπάνιο.', 'My flat has a view of the Acropolis. From the bathroom.'], ['Πρέπει να ανέβεις στην μπανιέρα.', 'You have to stand on the bathtub.']] },
    { id: 'exits', near: [/Omonia/, 280], say: [['Το μετρό στην Ομόνοια έχει ένα σωρό εξόδους. Τις έχω βγει όλες.', 'Omonia station has no end of exits. I have come out of all of them.'], ['Πάντα απέναντι από εκεί που θέλω.', 'Always across the road from where I want to be.']] },
    { id: 'gramophone', near: [/Monastiraki/, 350], say: [['Εδώ ήρθα για μια καρέκλα κι έφυγα με γραμμόφωνο.', 'I came here for a chair and left with a gramophone.'], ['Καρέκλα δεν έχω ακόμα. Το ακούμε όρθιοι.', 'I still have no chair. We listen to it standing up.']] },
    { id: 'marble', near: [/Stadium|Kallimarmaro/, 380], say: [['Έτρεξα κι εγώ στο Καλλιμάρμαρο.', 'I have run in the marble stadium too.'], ['Έκλεινε, και είχα ξεχάσει την τσάντα μου.', 'They were closing, and I had left my bag.']] },
    { id: 'sevenyears', near: [/Propylaia|University|Academy/, 300], say: [['Εφτά χρόνια σπουδές έκανα εδώ, στην Πανεπιστημίου.', 'I spent seven years studying here, on Panepistimiou.'], ['Τα τέσσερα ήταν η κίνηση.', 'Four of them were the traffic.']] },
    { id: 'salamina', near: [/Salamina ferries/, 500], say: [['Απέναντι είναι η Σαλαμίνα. Ένα τέταρτο με το φέρι.', 'That is Salamina over there. A quarter of an hour by ferry.'], ['Οι πιο σύντομες διακοπές που έχω κάνει. Κάθε Παρασκευή.', 'The shortest holiday I have ever had. Every Friday.']] },
    { id: 'shipyard', near: [/Perama shipyards/, 600], say: [['Σε αυτή την προβλήτα έφτιαξα την προπέλα ενός πλοίου που πάει ακόμα Κρήτη.', 'On that quay I repaired the propeller of a ship that still sails to Crete.'], ['Όταν ταξιδεύω μαζί του, κοιμάμαι ήσυχος.', 'When I travel on her, I sleep well.']] },
    { id: 'peramaview', near: [/Profitis Ilias church/, 450], say: [['Από εδώ πάνω βλέπω όλο τον Σαρωνικό, από το μπαλκόνι.', 'From up here I see the whole Saronic Gulf, from my balcony.'], ['Τηλεόραση δεν έχω αλλάξει από το 2004.', 'I have not changed my television since 2004.']] },
    { id: 'platanos', near: [/Platanou Square/, 400], say: [['Ραντεβού στον πλάτανο, μου είπε. Στην Κηφισιά.', 'Meet me at the plane tree, they said. In Kifisia.'], ['Έχω ρωτήσει ήδη σαράντα πλατάνους.', 'I have asked forty plane trees so far.']] },
    { id: 'pines', near: [/church in Ekali/, 900], say: [['Στο τρίτο πεύκο αριστερά, μου είπαν.', 'Left at the third pine, they told me.'], ['Είμαστε στην Εκάλη. Έχει μόνο πεύκα.', 'We are in Ekali. There is nothing but pines.']] },
  ],
  tourist: [
    { id: 't-wronghill', say: [['Ανεβήκαμε σε έναν λόφο για τη θέα. Έβλεπε τον λόφο που έπρεπε να είχαμε ανέβει.', 'We climbed a hill for the view. The view was of the hill we should have climbed.']] },
    { id: 't-blinked', say: [['Έχω δει την αλλαγή φρουράς δύο φορές. Τη δεύτερη, ο ένας ανοιγόκλεισε τα μάτια.', "I've watched the changing of the guard twice. The second time, one of them blinked."], ['Το έχω πει σε όλους.', "I've told everyone."]] },
  ],
};

export default { prompt, people, dealers, openers, openersEn, talks, tourist, more, hers, ranks, snack, radio };
