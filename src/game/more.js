// What passengers say in every city since 28 December 2026, when drivers heard the same things too often: as OPENERS and OPENERS_EN in tales.js, TALKS and TOURIST in chat.js.
// It has a place of its own because the game does not come with recordings of it: the server has each line recorded, once, when it goes live (lib/prompts.ts), and until then nobody says it.
// What came for one city only is `more` in src/cities/<id>/talk.js, in the same four lists. Add new lines here or there, not to the older lists. A line is [Greek, English].

const openers = [
  // ---- the building
  { id: 'manager', el: 'Ο διαχειριστής μας έχει να φανεί από το Πάσχα. Τα κοινόχρηστα όμως έρχονται.', en: 'Nobody has seen the manager of our building since Easter. The bills still come, though.', go: ['Τον είδα. Έχει ανοίξει…', 'I saw him. He has opened…'] },
  { id: 'furniture', el: 'Κάποιος στην πολυκατοικία σέρνει έπιπλα στις τρεις τη νύχτα. Κάθε νύχτα. Τι κάνει;', en: 'Somebody in our building drags furniture at three in the morning. Every night. What are they doing?', go: ['Δεν είναι έπιπλα. Είναι…', "That's not furniture. It's…"] },
  { id: 'lift', el: 'Το ασανσέρ μας γράφει «τέσσερα άτομα». Ποιος τα ζύγισε αυτά τα άτομα;', en: 'Our lift says "four persons". Who weighed those persons?', go: ['Ένας θείος μου. Τους έβαζε έναν έναν και…', 'An uncle of mine. He put them in one by one and…'] },
  { id: 'pots', el: 'Ο απέναντι ποτίζει τις γλάστρες του ακόμα κι όταν βρέχει. Τι ξέρει που δεν ξέρω;', en: 'The man across the street waters his plants even when it rains. What does he know that I do not?', go: ['Δεν είναι γλάστρες. Κάτω από τον βασιλικό…', 'Those are no plants. Under the basil…'] },
  { id: 'firstfloor', el: 'Στον πρώτο μένει κάποιος που δεν τον έχει δει ποτέ κανείς. Πίτσες όμως παίρνει.', en: 'Somebody lives on our first floor whom nobody has ever seen. They do order pizza, though.', go: ['Τον έχω πάρει κούρσα. Φορούσε…', 'I have driven him. He was wearing…'] },
  { id: 'doorbell', el: 'Το κουδούνι μου χτυπάει κάθε μέρα στις έξι και δεν είναι κανείς.', en: 'My doorbell rings every day at six, and there is nobody there.', go: ['Στις έξι αλλάζουν βάρδια οι…', 'Six is when the shift changes for the…'] },
  // ---- the state and the street
  { id: 'ticket', el: 'Πήρα χαρτάκι στην τράπεζα και είχα ογδόντα μπροστά μου. Μέσα ήμασταν τρεις.', en: 'I took a number at the bank and there were eighty before me. There were three of us in there.', go: ['Οι άλλοι εβδομήντα εφτά είναι στο υπόγειο και…', 'The other seventy-seven are in the basement and…'] },
  { id: 'alive', el: 'Μου ζήτησαν βεβαίωση ότι ζω. Εμένα, αυτοπροσώπως. Πού τη βγάζουν;', en: 'They asked me for a certificate that I am alive. Me, in person. Where does one get that?', go: ['Τρίτος όροφος, αλλά σε δέχονται μόνο αν…', 'Third floor, but they only see you if…'] },
  { id: 'potholes', el: 'Οι λακκούβες γιατί ξανανοίγουν πάντα στο ίδιο σημείο;', en: 'Why do potholes always open again in the same spot?', go: ['Κάποιος μένει από κάτω και…', 'Somebody lives underneath and…'] },
  { id: 'digging', el: 'Σκάβουν τον δρόμο, τον κλείνουν, και σε έναν μήνα τον ξανασκάβουν. Τι ψάχνουν;', en: 'They dig up the road, close it, and a month later they dig again. What are they looking for?', go: ['Ένα κλειδί. Το έχασε το ’82 ένας…', 'A key. It was lost in ’82 by a…'] },
  { id: 'redlight', el: 'Ποιος αποφασίζει πόση ώρα θα μείνει κόκκινο το φανάρι;', en: 'Who decides how long a light stays red?', go: ['Μια κυρία με κουμπί. Κάθεται στο…', 'A lady with a button. She sits in…'] },
  { id: 'fines', el: 'Τα πρόστιμα που δεν πληρώνει κανείς πού πάνε;', en: 'All those fines that nobody pays, where do they go?', go: ['Τα δένουν σε τόμους. Τα διαβάζει…', 'They bind them in volumes. They are read by…'] },
  { id: 'cones', el: 'Βάζουν κώνους στον δρόμο και μετά τους ξεχνάνε. Ή δεν τους ξεχνάνε;', en: 'They put cones in the road and then forget them. Or do they?', go: ['Μετακινούνται μόνοι τους, το βράδυ, προς…', 'They move by themselves, at night, towards…'] },
  { id: 'statues', el: 'Τα αγάλματα ποιος τα πλένει; Ποτέ δεν έχω δει κανέναν.', en: 'Who washes the statues? I have never seen anybody do it.', go: ['Κατεβαίνουν και πλένονται. Κάθε Τρίτη, στο…', 'They climb down and wash. Every Tuesday, at the…'] },
  { id: 'fourlanes', el: 'Πώς χωράνε τέσσερις λωρίδες εκεί που είναι ζωγραφισμένες δύο;', en: 'How do four lanes fit where two are painted?', go: ['Κρατάμε όλοι την ανάσα μας και…', 'We all hold our breath and…'] },
  // ---- everyday mysteries
  { id: 'socks', el: 'Στο πλυντήριο βάζω ζευγάρια και βγαίνουν μονές. Πού πάνε οι κάλτσες;', en: 'I put pairs in the washing machine and single ones come out. Where do the socks go?', go: ['Τις μαζεύει ένας στο…', 'They are collected by a man in…'] },
  { id: 'cheapest', el: 'Στη λαϊκή φωνάζουν όλοι ότι είναι οι φθηνότεροι. Γίνεται;', en: 'At the street market they all shout that they are the cheapest. How can that be?', go: ['Κάνουν σύσκεψη στις πέντε το πρωί και…', 'They hold a meeting at five in the morning and…'] },
  { id: 'bakery', el: 'Ο φούρνος της γειτονιάς μυρίζει ψωμί και τις Κυριακές, που είναι κλειστός.', en: 'Our local bakery smells of bread on Sundays too, when it is closed.', go: ['Τις Κυριακές δεν ψήνουν ψωμί. Ψήνουν…', 'On Sundays it is not bread they bake. It is…'] },
  { id: 'grandpas', el: 'Οι παππούδες που κοιτάνε τα έργα με τα χέρια πίσω πληρώνονται από κάπου;', en: 'Those old men who watch roadworks with their hands behind their backs, does somebody pay them?', go: ['Είναι σώμα. Έχουν και στολή, αλλά…', 'It is a corps. They have a uniform too, but…'] },
  { id: 'crosses', el: 'Οι πράσινοι σταυροί στα φαρμακεία όλο αναβοσβήνουν. Τι λένε;', en: 'The green crosses outside pharmacies never stop blinking. What are they saying?', go: ['Μιλάνε μεταξύ τους. Χθες ο ένας έγραφε…', 'They talk to each other. Yesterday one of them said…'] },
  { id: 'holdmusic', el: 'Η μουσική στην αναμονή του τηλεφώνου είναι πάντα η ίδια. Ποιος την έγραψε;', en: 'The music when they put you on hold is always the same. Who wrote it?', go: ['Ένας που περίμενε. Ήθελε μόνο να ρωτήσει…', 'A man who was waiting. He only wanted to ask…'] },
  { id: 'queue', el: 'Στο σούπερ μάρκετ η άλλη ουρά πάει πάντα πιο γρήγορα. Πώς το κάνουν;', en: 'At the supermarket the other queue always moves faster. How do they do it?', go: ['Έχουν πληρωμένους. Έκανα κι εγώ έναν μήνα και…', 'They pay people. I did it for a month myself, and…'] },
  { id: 'dummies', el: 'Οι κούκλες στις βιτρίνες αλλάζουν στάση. Δεν μπορεί να το βλέπω μόνο εγώ.', en: 'The dummies in shop windows change their pose. I cannot be the only one who sees it.', go: ['Στα ρεπό τους τις πηγαίνω εγώ. Η μία…', 'I drive them on their days off. One of them…'] },
  { id: 'recycling', el: 'Αυτά που πετάμε στην ανακύκλωση πού καταλήγουν τελικά;', en: 'What we put in the recycling, where does it end up?', go: ['Το δικό σας μπουκάλι το ξέρω. Τώρα είναι…', 'I know your bottle. By now it is…'] },
  { id: 'shoes', el: 'Τα παπούτσια που κρέμονται στα καλώδια ποιος τα πετάει;', en: 'Those shoes hanging from the wires, who throws them up there?', go: ['Δεν τα πετάνε. Ανεβαίνουν, τα βγάζουν και…', 'Nobody throws them. They climb up, take them off and…'] },
  { id: 'rooster', el: 'Στο χωριό μου ο πετεινός λαλεί στις δύο τη νύχτα. Λάθος ώρα έχει;', en: 'In my village the rooster crows at two in the morning. Has he got the time wrong?', go: ['Έχει ώρα Αυστραλίας, γιατί…', 'He is on Australian time, because…'] },
  { id: 'forecast', when: 'rain', el: 'Το δελτίο έλεγε ήλιο. Εκείνοι παράθυρο δεν έχουν;', en: 'The forecast said sun. Do those people not have a window?', go: ['Είχαν. Το έχτισαν, μετά από ένα περιστατικό με…', 'They had one. They bricked it up, after an incident with…'] },
  // ---- people
  { id: 'inlaw', el: 'Η πεθερά μου ξέρει πάντα τι έφαγα. Από πού το μαθαίνει;', en: 'My mother-in-law always knows what I ate. Who tells her?', go: ['Έχουν δίκτυο. Το κέντρο είναι ένα ζαχαροπλαστείο στο…', 'They have a network. The centre is a pastry shop in…'] },
  { id: 'liars', el: 'Πώς καταλαβαίνει κανείς ότι του λένε ψέματα; Εσείς θα το ’χετε σπουδάσει.', en: 'How can you tell when somebody is lying to you? You must have made a study of it.', go: ['Από τα αυτιά. Ένας υπουργός, εκεί που κάθεστε…', 'By the ears. A minister, right where you are sitting…'] },
  { id: 'fullstop', el: 'Μου έστειλε «οκ», με τελεία. Τι εννοεί;', en: 'I got a message that says "ok", with a full stop. What does it mean?', go: ['Τελεία; Είχα έναν πελάτη που πήρε τελεία, και σε δύο μέρες…', 'A full stop? I had a passenger who got a full stop, and two days later…'] },
  { id: 'parents', el: 'Πάω πρώτη φορά να γνωρίσω τους γονείς. Τι να μην πω;', en: 'I am about to meet the parents for the first time. What should I not say?', go: ['Μην πείτε ότι πεινάτε. Ένας φίλος μου το είπε και ακόμα…', 'Do not say you are hungry. A friend of mine did, and he is still…'] },
  { id: 'evileye', el: 'Η θεία μου με ξεμάτιασε από το τηλέφωνο. Πιάνει από τόσο μακριά;', en: 'My aunt took the evil eye off me by telephone. Does it work from so far away?', go: ['Εξαρτάται από το σήμα. Με πέντε γραμμές…', 'It depends on the signal. With five bars…'] },
  { id: 'fishdream', el: 'Είδα ψάρια στον ύπνο μου. Λαχτάρα, λένε. Εσείς τι λέτε;', en: 'I dreamt of fish. They say that means a fright is coming. What do you say?', go: ['Τι ψάρια όμως; Γιατί αν ήταν τσιπούρες…', 'What sort of fish, though? Because if they were sea bream…'] },
  { id: 'strangekey', el: 'Βρήκα ένα κλειδί στην τσέπη μου και δεν είναι δικό μου. Τι να ανοίγει;', en: 'I found a key in my pocket and it is not mine. What do you think it opens?', go: ['Για να δω; Τέτοιο είχε κι ένας πελάτης, και άνοιγε…', 'Let me see. A passenger had one like that, and it opened…'] },
  { id: 'sovereigns', el: 'Ο παππούς λέει ότι έχει θάψει λίρες και δεν θυμάται πού. Εσείς πού θα ψάχνατε;', en: 'Grandpa says he buried gold sovereigns and cannot remember where. Where would you look?', go: ['Κάτω από τη συκιά. Πάντα. Αλλά προσοχή…', 'Under the fig tree. Always. But be careful…'] },
  { id: 'greeter', el: 'Ένας άγνωστος με χαιρετάει κάθε πρωί με το όνομά μου. Ποιος να είναι;', en: 'A stranger greets me by name every morning. Who could it be?', go: ['Ψηλός, με σακούλα; Τον ξέρω. Είναι αυτός που…', 'Tall, with a carrier bag? I know him. He is the one who…'] },
  { id: 'colleague', el: 'Στο γραφείο έχουμε έναν που κανείς δεν ξέρει τι κάνει. Δεκατρία χρόνια.', en: 'There is a man at our office and nobody knows what he does. Thirteen years now.', go: ['Ούτε εκείνος ξέρει. Μπήκε ένα πρωί για να ρωτήσει…', 'Neither does he. He came in one morning to ask…'] },
  // ---- the taxi
  { id: 'holiday', el: 'Πού πάει ένας ταξιτζής διακοπές; Και πώς πάει, με ταξί;', en: 'Where does a cab driver go on holiday? And how, by cab?', go: ['Μια φορά πήρα κι εγώ ταξί. Ο οδηγός…', 'I took a cab once myself. The driver…'] },
  { id: 'furthest', el: 'Το πιο μακρινό που σας ζήτησαν ποτέ να πάτε ποιο ήταν;', en: 'What is the furthest anybody has ever asked you to go?', go: ['Ένας ήθελε Παρίσι. Φτάσαμε μέχρι…', 'A man wanted Paris. We got as far as…'] },
  { id: 'followcar', el: 'Σας έχουν πει ποτέ «ακολουθήστε εκείνο το αμάξι»;', en: 'Has anybody ever told you to follow that car?', go: ['Μία φορά. Το ακολούθησα έξι ώρες, και μετά…', 'Once. I followed it for six hours, and then…'] },
  { id: 'barter', el: 'Σας έχουν πληρώσει ποτέ με κάτι άλλο εκτός από λεφτά;', en: 'Has anybody ever paid you with something other than money?', go: ['Με μια κατσίκα. Τη βάλαμε μπροστά και…', 'With a goat. We put her in the front and…'] },
  { id: 'meter', el: 'Αν αφήσεις το ταξίμετρο να τρέχει όλη νύχτα, πού φτάνει;', en: 'If you leave the meter running all night, how far does it get?', go: ['Το άφησε ένας συνάδελφος, το ’97. Έγραψε…', 'A colleague did, in ’97. It said…'] },
  { id: 'signals', el: 'Αληθεύει ότι οι ταξιτζήδες έχετε δικό σας σινιάλο με τα φώτα;', en: 'Is it true that you cab drivers have your own signals with the headlights?', go: ['Δύο φορές σημαίνει μπλόκο. Τρεις σημαίνει…', 'Twice means a police check. Three times means…'] },
  // ---- food
  { id: 'patsas', el: 'Στον πατσά τι βάζουν και συνέρχεται ο άνθρωπος;', en: 'What do they put in tripe soup that brings a person back to life?', go: ['Η συνταγή είναι του στρατού. Την έδιναν…', 'It is an army recipe. They used to give it to…'] },
  { id: 'recipe', el: 'Η γιαγιά μου δεν δίνει τη συνταγή. Λέει «με το μάτι». Τι κρύβει;', en: 'My grandmother will not give out the recipe. She says she goes "by eye". What is she hiding?', go: ['Κρύφτηκα μια μέρα στην κουζίνα της δικής μου και είδα…', 'I hid in my own grandmother’s kitchen one day and saw…'] },
  { id: 'treat', el: 'Έφαγα σε ταβέρνα και το γλυκό ήταν κερασμένο. Κάτι θέλουν;', en: 'I ate at a taverna and the dessert was on the house. Do they want something?', go: ['Προσέξτε. Μετά το τρίτο κερασμένο, σας…', 'Be careful. After the third one on the house, they…'] },
];

const openersEn = [
  { id: 'e-hand', en: 'Why does everyone here drive with one hand? What is the other one for?', el: 'Γιατί οδηγούν όλοι εδώ με το ένα χέρι; Το άλλο τι το κάνουν;', go: ['Για να δείχνουμε. Κάποτε ένας έβαλε και τα δύο, και…', 'Pointing. Once a man used both, and…'] },
  { id: 'e-change', en: 'The man at the kiosk gave me change for a note I never gave him. Should I go back?', el: 'Ο περιπτεράς μου έδωσε ρέστα από χαρτονόμισμα που δεν του έδωσα ποτέ. Να γυρίσω;', go: ['Μη. Έτσι αρχίζει. Την άλλη εβδομάδα…', 'No. That is how it starts. Next week he…'] },
  { id: 'e-fish', en: 'The waiter said the fish was from today. Which today?', el: 'Ο σερβιτόρος είπε ότι το ψάρι είναι σημερινό. Ποιο σήμερα;', go: ['Έχουμε δύο. Αυτό που εννοεί είναι…', 'We have two. The one he means is…'] },
  { id: 'e-married', en: "Every old lady I meet asks if I'm married. Who are they reporting to?", el: 'Κάθε γιαγιά που γνωρίζω με ρωτάει αν είμαι παντρεμένη. Σε ποιον δίνουν αναφορά;', go: ['Υπάρχει λίστα. Η θεία μου κρατάει αυτήν για…', 'There is a list. My aunt keeps the one for…'] },
  { id: 'e-spit', en: 'Is it true that you spit on babies for luck?', el: 'Αληθεύει ότι φτύνετε τα μωρά για γούρι;', go: ['Μόνο τα όμορφα. Εμένα κανείς…', 'Only on the good-looking ones. Me, nobody…'] },
  { id: 'e-beads', en: 'What are those beads for? Every man over sixty seems to have some.', el: 'Οι χάντρες τι κάνουν; Όλοι οι άντρες πάνω από τα εξήντα έχουν.', go: ['Μετράνε. Όταν φτάσουν στο…', 'They count. When they reach…'] },
  { id: 'e-switch', en: "There's a red switch outside our bathroom. What happens if I leave it on?", el: 'Έξω από το μπάνιο μας έχει έναν κόκκινο διακόπτη. Τι γίνεται αν τον αφήσω αναμμένο;', go: ['Ο ξάδερφός μου τον άφησε το 1991. Ο δρόμος…', 'My cousin left it on in 1991. The street…'] },
  { id: 'e-paper', en: "Why can't I put paper in the toilet? What's down there?", el: 'Γιατί δεν πετάμε χαρτί στην τουαλέτα; Τι έχει εκεί κάτω;', go: ['Όχι τι. Ποιος. Μετακόμισε εκεί γύρω στο…', 'Not what. Who. He moved in around…'] },
  { id: 'e-siga', en: 'Four people told me "siga-siga" today. Is it a warning?', el: 'Τέσσερις άνθρωποι μου είπαν σήμερα «σιγά σιγά». Είναι προειδοποίηση;', go: ['Είναι νόμος. Τον ψήφισαν το…', 'It is a law. They passed it in…'] },
  { id: 'e-malaka', en: 'What does "malaka" mean? People keep saying it, very warmly.', el: 'Τι θα πει «μαλάκα»; Το λένε όλη την ώρα, με πολλή αγάπη.', go: ['Είναι τίτλος. Πρέπει να τον κερδίσεις, κι εγώ…', 'It is a title. You have to earn it, and I…'] },
];

const talks = [
  // ---- small talk with an answer
  { id: 'newborn', say: [['Γέννησε η αδερφή μου. Κορίτσι, τρία κιλά και διακόσια.', 'My sister has had a baby. A girl, three kilos two hundred.'], ['Το μισό είναι μαλλιά.', 'Half of it is hair.']], ask: [
    [['Να σας ζήσει!', 'Long may she live!'], [['Ευχαριστώ. Φωνή πάντως έχει για ταξί.', 'Thank you. She certainly has the voice for a cab.']], 1],
    [['Πώς θα το βγάλουν;', 'What will they call her?'], [['Αυτό συζητάνε. Έχουν κλείσει τις δύο γιαγιάδες σε ένα δωμάτιο.', "That's under discussion. They have locked both grandmothers in a room."]], 1]] },
  { id: 'screws', say: [['Συναρμολόγησα μια βιβλιοθήκη. Περίσσεψαν έξι βίδες.', 'I put a bookcase together. There were six screws left over.']], ask: [
    [['Βάρος κρατάει;', 'Does it hold anything?'], [['Ένα βάζο. Άδειο.', 'A vase. Empty.']], 1],
    [['Πάντα περισσεύουν.', 'There are always some left.'], [['Έτσι είπε κι ο χειρουργός στη θεία μου.', "That's what the surgeon told my aunt."]], 1]] },
  { id: 'needle', say: [['Πάω για μια ένεση. Εσείς τις φοβάστε;', "I'm off to get an injection. Are you scared of them?"]], ask: [
    [['Όχι.', 'No.'], [['Ωραία. Ανεβαίνετε μαζί μου;', 'Good. Will you come up with me?']], 1],
    [['Πολύ.', 'Terribly.'], [['Τότε μη μιλάμε. Ας κοιτάμε έξω.', "Then let's not talk. Let's look out of the window."]], 1]] },
  { id: 'smoking', say: [['Έκοψα το κάπνισμα. Πάνε έντεκα ώρες.', "I've given up smoking. Eleven hours now."]], ask: [
    [['Μπράβο, κρατήστε!', 'Bravo, hold on!'], [['Κρατάω. Το χερούλι της πόρτας κρατάω.', "I'm holding on. To the door handle."]], 1],
    [['Θέλετε ένα τσιγάρο;', 'Do you want a cigarette?'], [['Εσείς είστε ο διάβολος, έτσι;', "You're the devil, aren't you?"]], 0]] },
  { id: 'dog', say: [['Ο σκύλος μου τρώει μόνο αν τον κοιτάω.', 'My dog only eats if I watch him.']], ask: [
    [['Τι ράτσα είναι;', 'What breed is he?'], [['Κανίς από πάνω, λυκόσκυλο από κάτω.', 'Poodle on top, Alsatian underneath.']], 1],
    [['Κι αν δεν τον κοιτάτε;', "And if you don't watch?"], [['Με κοιτάει εκείνος.', 'Then he watches me.']], 1]] },
  { id: 'birthday', say: [['Έχω τα γενέθλιά μου σήμερα. Μη ρωτήσετε πόσο.', "It's my birthday today. Don't ask how old."]], ask: [
    [['Χρόνια πολλά!', 'Happy birthday!'], [['Ευχαριστώ. Μέχρι τώρα μου ευχήθηκε μόνο η τράπεζα.', 'Thank you. So far only the bank has wished me one.']], 1],
    [['Πόσο;', 'How old?'], [['Είπαμε.', 'What did I say.']], 0]] },
  { id: 'dentist', say: [['Έχω οδοντίατρο. Μην τρέχετε.', "I'm going to the dentist. Don't rush."]], ask: [
    [['Πάμε από τον μακρινό δρόμο;', 'Shall we take the long way?'], [['Μέσω Λαμίας υπάρχει κανένας;', 'Is there one through Lamia?']], 1],
    [['Δεν πονάει πια.', "It doesn't hurt these days."], [['Κι ο οδοντίατρος αυτό λέει. Από την άλλη μεριά.', "That's what the dentist says too. From the other side."]], 0]] },
  { id: 'quit', say: [['Μόλις παραιτήθηκα.', "I've just resigned."]], ask: [
    [['Μπράβο!', 'Bravo!'], [['Δεν το ξέρουν ακόμα. Έστειλα το μέιλ στον εαυτό μου.', "They don't know yet. I sent the email to myself."]], 1],
    [['Και τώρα;', 'And now?'], [['Τώρα σπίτι. Από αύριο βλέπουμε.', "Now home. Tomorrow we'll see."]], 1]] },
  { id: 'interview', say: [['Πάω για συνέντευξη. Ζητάνε νέους με τριάντα χρόνια πείρα.', "I'm going to a job interview. They want young people with thirty years of experience."]], ask: [
    [['Καλή επιτυχία!', 'Good luck!'], [['Ευχαριστώ. Τα είκοσι τα έχω. Στον καναπέ.', 'Thank you. I have twenty of them. On the sofa.']], 1],
    [['Τι δουλειά είναι;', 'What is the job?'], [['Δεν κατάλαβα. Η μισή αγγελία ήταν στα αγγλικά.', "I couldn't tell. Half the advert was in English."]], 1]] },
  { id: 'lottery', say: [['Κέρδισα στο λαχείο!', 'I won on the lottery!']], ask: [
    [['Πόσα;', 'How much?'], [['Όσα έκανε το λαχείο. Πήρα άλλο ένα.', 'What the ticket cost. I bought another one.']], 1],
    [['Κερνάτε;', 'Drinks on you?'], [['Μέχρι δύο ευρώ, ό,τι θέλετε.', 'Up to two euros, anything you like.']], 1]] },
  { id: 'haircut', say: [['Πάω για κούρεμα. Πείτε μου αλήθεια, να τα κόψω;', "I'm going for a haircut. Tell me the truth, should I cut it?"]], ask: [
    [['Κοντά!', 'Short!'], [['Το ήξερα. Κι ο καθρέφτης αυτό λέει.', "I knew it. That's what the mirror says too."]], 1],
    [['Αφήστε τα.', 'Leave it.'], [['Έτσι είπα και πέρσι. Μπαίνουν στη σούπα.', "That's what I said last year. It gets in the soup."]], 1]] },
  { id: 'daughter', say: [['Η κόρη μου θέλει να γίνει ταξιτζού.', 'My daughter wants to be a cab driver.']], ask: [
    [['Να γίνει!', 'She should!'], [['Είναι έξι χρονών. Αλλά κορνάρει ήδη.', 'She is six. But she honks already.']], 1],
    [['Πείτε της να διαβάζει.', 'Tell her to study.'], [['Διαβάζει. Ταμπέλες.', 'She does. Road signs.']], 1]] },
  { id: 'cake', say: [['Κρατάω τούρτα. Τρεις όροφοι.', "I'm holding a cake. Three tiers."]], ask: [
    [['Θα πάω σιγά.', "I'll go slowly."], [['Σας βλέπει ο Θεός. Κι ο γαμπρός.', 'God is watching you. So is the groom.']], 1],
    [['Τι γεύση;', 'What flavour?'], [['Στην πρώτη λακκούβα θα δοκιμάσουμε.', "At the first pothole we'll find out."]], 1]] },
  { id: 'santa', say: [['Στο γραφείο κάνουμε δώρα με κλήρο. Τράβηξα το αφεντικό.', 'We draw lots for presents at the office. I drew the boss.']], ask: [
    [['Πάρτε κρασί.', 'Get some wine.'], [['Όλοι κρασί πήραν πέρσι. Έχει ανοίξει κάβα.', 'Everybody got him wine last year. He has opened a wine shop.']], 1],
    [['Μην πάρετε τίποτα.', 'Get nothing.'], [['Αυτό πήρα κι εγώ από εκείνον.', "That's what I got from him."]], 1]] },
  { id: 'holidays', say: [['Γύρισα χθες από διακοπές.', 'I came back from holiday yesterday.']], ask: [
    [['Πώς περάσατε;', 'How was it?'], [['Ωραία. Χρειάζομαι διακοπές.', 'Lovely. I need a holiday.']], 1],
    [['Καλό χειμώνα!', 'Have a good winter!'], [['Μη. Σας παρακαλώ.', "Don't. Please."]], 0]] },
  { id: 'diet', say: [['Κάνω δίαιτα. Μόνο μην περάσουμε από φούρνο.', "I'm on a diet. Just don't drive past a bakery."]], ask: [
    [['Έχει φούρνο σε κάθε γωνία.', "There's a bakery on every corner."], [['Τότε κλείνω τα μάτια. Πείτε μου όταν φτάσουμε.', "Then I'm closing my eyes. Tell me when we're there."]], 1],
    [['Μια τυρόπιτα δεν είναι τίποτα.', 'One cheese pie is nothing.'], [['Τρεις ήταν.', 'There were three.']], 1]] },
  { id: 'failed', say: [['Με έκοψαν πάλι στην οδήγηση.', 'I failed my driving test again.']], ask: [
    [['Πού;', 'On what?'], [['Στο παρκάρισμα. Το άλλο αμάξι ήταν του εξεταστή.', "Parking. The other car was the examiner's."]], 1],
    [['Θέλει υπομονή.', 'It takes patience.'], [['Έτσι είπε κι ο εξεταστής. Μετά κατέβηκε.', "That's what the examiner said. Then the door opened and I was alone."]], 1]] },
  { id: 'sunday', say: [['Κυριακή, τραπέζι στη μάνα μου.', 'Sunday means lunch at my mother’s.']], ask: [
    [['Τι φτιάχνει;', 'What does she make?'], [['Ρωτάει τι θέλουμε και φτιάχνει κοκκινιστό.', 'She asks us what we want and makes beef stew.']], 1],
    [['Δεν τη γλιτώνετε.', "There's no way out."], [['Το ξέρω. Παίρνω και τάπερ.', 'I know. I bring my own boxes.']], 1]] },
  { id: 'oddsocks', say: [['Τώρα είδα ότι φοράω άλλη κάλτσα στο κάθε πόδι.', "I've only just noticed that my socks don't match."]], ask: [
    [['Μόδα είναι.', "It's the fashion."], [['Τότε είμαι στη μόδα από το ’95.', "Then I've been in fashion since ’95."]], 1],
    [['Δεν φαίνεται.', "You can't tell."], [['Δεν φαινόταν. Τώρα το κοιτάμε κι οι δύο.', "You couldn't. Now we're both looking."]], 1]] },
  { id: 'mileage', say: [['Πόσα χιλιόμετρα έχει κάνει αυτό το αμάξι;', 'How many kilometres has this car done?']], ask: [
    [['Μέχρι το φεγγάρι και πίσω.', 'To the moon and back.'], [['Και στην επιστροφή βρήκατε πελάτη;', 'And did you find a passenger for the way back?']], 1],
    [['Δεν το κοιτάω.', "I don't look."], [['Έτσι κάνω κι εγώ με τη ζυγαριά.', "I'm like that with the scales."]], 1]] },
  { id: 'crossword', say: [['Σταυρόλεξο. Εφτά γράμματα, «κινείται αργά».', 'A crossword. Seven letters, "moves slowly".']], ask: [
    [['Χελώνα;', 'Turtle?'], [['Έξι έχει. Και την έγραψα με στυλό.', "That's one too few in Greek. And I wrote it in ink."]], 1],
    [['Δημόσιο.', 'The public sector.'], [['Ταιριάζει!', 'It fits!']], 1]] },
  { id: 'fifty', old: true, say: [['Η αδερφή μου έκλεισε πενήντα χρόνια παντρεμένη. Ξέρετε το μυστικό;', 'My sister has been married for fifty years. Do you know the secret?']], ask: [
    [['Η αγάπη.', 'Love.'], [['Και αυτή. Αλλά κυρίως οι δύο τηλεοράσεις.', 'That too. But mostly the two televisions.']], 1],
    [['Ποιο είναι;', 'What is it?'], [['Δύο τηλεοράσεις.', 'Two televisions.']], 1]] },
  { id: 'carwash', when: 'rain', say: [['Έπλυνα το αμάξι το πρωί. Εγώ φταίω για τη βροχή.', "I washed my car this morning. The rain is my fault."]], ask: [
    [['Εσείς λοιπόν!', 'So it was you!'], [['Ζητώ συγγνώμη απ’ όλους.', 'I apologise to everyone.']], 1],
    [['Κι εγώ το έπλυνα.', 'I washed mine too.'], [['Τότε θα ρίξει και χαλάζι.', "Then we'll have hail as well."]], 1]] },
  // ---- said and done
  { id: 'spelling', say: [['Ο γιος μου πήγε πρώτη δημοτικού.', 'My son has started school.'], ['Χθες μου διόρθωσε την ορθογραφία.', 'Yesterday he corrected my spelling.']] },
  { id: 'locksmith', say: [['Κλειδώθηκα πάλι έξω.', 'I locked myself out again.'], ['Ο κλειδαράς μού έστειλε κάρτα για τη γιορτή μου.', 'The locksmith sent me a card for my name day.']] },
  { id: 'pastitsio', say: [['Έφτιαξα παστίτσιο για δέκα. Ήρθαν δύο.', 'I made pastitsio for ten. Two came.'], ['Τρώω παστίτσιο από την Τετάρτη.', "I've been eating pastitsio since Wednesday."]] },
  { id: 'bouzouki', say: [['Ο από πάνω μαθαίνει μπουζούκι.', 'The man upstairs is learning the bouzouki.'], ['Ένα τραγούδι ξέρει. Το μισό.', 'He knows one song. Half of it.']] },
  { id: 'spanish', say: [['Μαθαίνω ισπανικά. Ξέρω να πω ότι ο ελέφαντας πίνει γάλα.', "I'm learning Spanish. I can say that the elephant drinks milk."], ['Περιμένω την κατάλληλη στιγμή.', "I'm waiting for the right moment."]] },
  { id: 'promotion', say: [['Πήρα προαγωγή.', 'I got a promotion.'], ['Τα ίδια λεφτά, μεγαλύτερη καρέκλα.', 'Same money, bigger chair.']] },
  { id: 'bright', say: [['Πάω να δω ένα διαμέρισμα. «Φωτεινό», γράφει.', 'I\'m going to see a flat. "Bright", it says.'], ['Στη φωτογραφία είχαν ανάψει όλα τα φώτα.', 'In the photograph they had every light on.']] },
  { id: 'vegan', say: [['Ο αδερφός μου έγινε βίγκαν.', 'My brother has gone vegan.'], ['Η γιαγιά τού έβαλε κοτόπουλο, να μην πεινάσει.', 'Grandma gave him chicken, so he would not go hungry.']] },
  { id: 'screentime', say: [['Κατέβασα μια εφαρμογή για να μην κοιτάω το κινητό.', 'I got an app that stops me looking at my phone.'], ['Με ειδοποιεί κάθε δέκα λεπτά.', 'It sends me a message every ten minutes.']] },
  { id: 'parcel', say: [['Ήρθε το δέμα μου, μετά από έξι μήνες.', 'My parcel came, after six months.'], ['Δεν θυμάμαι τι είχα παραγγείλει. Ούτε τώρα που το άνοιξα.', "I can't remember what I ordered. Not even now that I've opened it."]] },
  { id: 'freezer', say: [['Χάλασε το ψυγείο και τρώμε ό,τι είχε η κατάψυξη.', "The fridge broke down and we're eating what was in the freezer."], ['Χθες φάγαμε κάτι του 2019. Δεν ξέρουμε τι.', "Yesterday we had something from 2019. We don't know what."]] },
  { id: 'bread', say: [['Κατέβηκα για ψωμί και πέτυχα έναν συμμαθητή. Πάνε τρεις ώρες.', 'I went out for bread and ran into somebody from school. Three hours ago.'], ['Το ψωμί το φάγαμε.', 'We ate the bread.']] },
  { id: 'waterbill', say: [['Διάβασα τον λογαριασμό του νερού ολόκληρο.', 'I read the whole water bill.'], ['Ο δολοφόνος είναι ο ΦΠΑ.', 'The murderer is the VAT.']] },
  { id: 'namesake', say: [['Έχω το όνομα του παππού μου. Και το παλτό του.', "I have my grandfather's name. And his coat."], ['Το σπίτι το πήρε ο ξάδερφος.', 'My cousin got the house.']] },
  { id: 'camera', say: [['Έβαλα κάμερα στο σπίτι, για τους κλέφτες.', 'I put a camera in the house, for burglars.'], ['Βλέπω τη γάτα να κοιμάται στο τραπέζι. Δεκατέσσερις ώρες.', 'I watch the cat sleep on the table. Fourteen hours.']] },
  { id: 'christening', say: [['Βαφτίζω το Σάββατο.', "I'm a godparent on Saturday."], ['Το όνομα δεν το έχουν πει ούτε σε εμένα.', "They haven't told anyone the name. Not even me."]] },
  { id: 'teacher', say: [['Ένας καθηγητής μου έλεγε ότι θα καταλήξω σε ταξί.', 'A teacher of mine used to say I would end up in a taxi.'], ['Δεν διευκρίνισε σε ποιο κάθισμα.', "He didn't say in which seat."]] },
  { id: 'drill', say: [['Δάνεισα το τρυπάνι μου το 2016.', 'I lent somebody my drill in 2016.'], ['Χθες με κάλεσαν να θαυμάσω τα ράφια.', 'Yesterday they invited me to admire the shelves.']] },
  { id: 'samecar', say: [['Ο γείτονας έχει ίδιο αμάξι με μένα. Δύο μέρες οδηγούσα το δικό του.', 'My neighbour has the same car as me. I drove his for two days.'], ['Τραβάει καλύτερα.', 'It pulls better.']] },
  { id: 'column', say: [['Έχασα τη φωνή μου χθες στο γήπεδο.', 'I lost my voice at the stadium yesterday.'], ['Το ματς δεν το είδα. Είχα κολόνα.', "I didn't see the match. I had a pillar."]] },
  { id: 'nearly', say: [['Μισό, με παίρνουν από τη δουλειά. Ναι, έφτασα, παρκάρω.', "One moment, it's work. Yes, I'm here, I'm parking."], ['…Ευχαριστώ που δεν κορνάρατε.', '…Thank you for not honking.']] },
  { id: 'goodbyes', when: 'night', say: [['Από γιορτή φεύγω. Χαιρέτησα στις έντεκα.', "I'm coming from a party. I said goodbye at eleven."], ['Στην πόρτα κάτσαμε άλλες δύο ώρες.', 'We stood at the door for another two hours.']] },
  { id: 'sleepless', when: 'night', say: [['Δεν με έπιανε ο ύπνος. Είπα να πάρω ένα ταξί.', "I couldn't sleep. I thought I'd take a cab."]] },
  { id: 'nocoffee', when: 'morning', say: [['Μη μου μιλήσετε ακόμα, δεν ήπια καφέ.', "Don't talk to me yet, I haven't had my coffee."], ['…Εσείς γιατί δεν μιλάτε;', "…Why aren't you talking?"]] },
  { id: 'umbrellas', when: 'rain', say: [['Έχω αγοράσει δεκαεφτά ομπρέλες στη ζωή μου.', "I've bought seventeen umbrellas in my life."], ['Σήμερα δεν έχω μαζί μου καμία.', "Today I haven't got one with me."]] },
  { id: 'rearwindow', when: (c) => c.stopped > 14, say: [['Είκοσι λεπτά κοιτάω το ίδιο πίσω τζάμι.', "I've been looking at the same rear window for twenty minutes."], ['Τους νιώθω πια οικογένεια.', 'They feel like family now.']] },
  { id: 'busview', when: (c) => c.stopped > 14, say: [['Στο λεωφορείο δίπλα έχουν την ίδια θέα.', 'They have the same view on the bus next to us.'], ['Και τους έρχεται φθηνότερα.', 'And it comes cheaper.']] },
  { id: 'bulb', old: true, say: [['Έχω πέντε παιδιά και έντεκα εγγόνια.', 'I have five children and eleven grandchildren.'], ['Η λάμπα στο μπάνιο περιμένει από τον Μάρτιο.', 'The bulb in the bathroom has been waiting since March.']] },
  { id: 'internet', old: true, say: [['Τα εγγόνια μού έβαλαν ίντερνετ. Από τότε δεν έρχονται.', "My grandchildren got me the internet. They haven't come since."], ['Μου στέλνουν καρδούλες.', 'They send me little hearts.']] },
];

const tourist = [
  { id: 't-salad', say: [['Παρήγγειλα μια μικρή σαλάτα. Είχε δικό της τραπέζι.', 'I asked for a small salad. It had its own table.']] },
  { id: 't-wine', say: [['Παραγγείλαμε ένα κιλό κρασί. Δεν ήξερα ότι το κρασί πάει με το κιλό.', "We ordered a kilo of wine. I didn't know wine came in kilos."]], ask: [
    [['Ένα λίτρο είναι, περίπου.', "It's about a litre."], [['Περίπου τρία ήταν.', 'It was about three.']], 1],
    [['Το τελειώσατε;', 'Did you finish it?'], [['Εκείνο τελείωσε εμάς.', 'It finished us.']], 1]] },
  { id: 't-collar', say: [['Μια κυρία στο λεωφορείο έφτιαξε τον γιακά μου, έβγαλε μια καραμέλα για μένα και κατέβηκε.', 'A lady on the bus fixed my collar, gave me a sweet and got off.'], ['Νομίζω ότι με υιοθέτησαν.', "I think I've been adopted."]] },
  { id: 't-vertical', say: [['Το κινητό λέει δέκα λεπτά με τα πόδια. Δεν λέει ότι είναι κάθετα.', "My phone says it's a ten-minute walk. It doesn't say it's vertical."]] },
  { id: 't-yesno', say: [['Όλη την εβδομάδα μπερδεύω το ναι και το όχι σας.', "I've been getting your yes and your no mixed up all week."]], ask: [
    [['Σε τι συμφωνήσατε;', 'What did you agree to?'], [['Σε μια βάρκα, νομίζω.', 'A boat, I think.']], 1],
    [['Σε όλους συμβαίνει.', 'It happens to everyone.'], [['Αυτό εξηγεί το τρίτο γλυκό.', 'That explains the third dessert.']], 1]] },
  { id: 't-dinner', say: [['Τι ώρα τρώνε εδώ βραδινό;', 'What time do people have dinner here?']], ask: [
    [['Στις δέκα.', 'Ten.'], [['Το βράδυ;!', 'In the evening?!']], 1],
    [['Όταν πεινάσουν.', "When they're hungry."], [['Εγώ πείνασα στις έξι. Ο σερβιτόρος με αγκάλιασε.', 'I was hungry at six. The waiter hugged me.']], 1]] },
  { id: 't-scooter', say: [['Η φίλη μου νοίκιασε μηχανάκι.', 'My friend rented a scooter.']], ask: [
    [['Πώς ήταν;', 'How was it?'], [['Σύντομο.', 'Short.']], 1],
    [['Είναι καλά;', 'Is she all right?'], [['Εκείνη ναι. Ο φούρνος θέλει καινούργια τέντα.', 'She is. The bakery needs a new awning.']], 1]] },
  { id: 't-alphabet', say: [['Έμαθα το αλφάβητο στο αεροπλάνο.', 'I learned the alphabet on the plane.'], ['Τώρα διαβάζω τα πάντα και δεν καταλαβαίνω τίποτα.', 'Now I can read everything and understand nothing.']] },
];

export const MORE = { openers, openersEn, talks, tourist };
