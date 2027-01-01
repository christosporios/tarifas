// The rare passengers: made-up people whom everybody in Greece has read about, five in every city and some more in Athens. One ride in ten may be one of them, each comes once to a player, and never on the first ride (rare.js).
// What they look like is in src/cab/guests.js. Each has a voice of their own, which goes by the same name as they do (lib/talk/voices.ts), and everything they say is recorded, so that it is heard without a pass too.
// It is satire of what people do in public. They are nobody in particular: no real name, no real voice, nothing about anybody's guilt, family or health, and no parties. lib/talk/roles.ts tells the live voice the same.
// No tourist is among them, so all of it is in Greek.

/**
 * person: as PEOPLE in tales.js. goes: where they go in each city, as its places.json has it. to: how they ask for one, if not like everybody. before, after: what else they say as they get in.
 * road: what they say on the way, in this order. Those with a `when` wait for their moment: a function of Fares.scene(), where turned is true just after a corner, and astray once they are getting further away. in: only in this city.
 * ask, among those: a question with two answers, the one on key 1 first: [what the button says, what they reply]. How a driver may say it (without accents, as plain() in out.js): first, second, or yes, where the first is a yes: what else is one.
 * call: a talk on the telephone, on loudspeaker: [who, line], one after the other, with nobody for the passenger's own. The name stands before what the other one says.
 * braked: just after the cab has braked hard, honked: after the horn, and changes: when the red light ahead is about to go, so that they can say it before it does.
 * shows: whoever sits in front points at the road with it.
 * front: they sit beside the driver, and get in and out at that door.
 * hint: of all lines with this, one is said in a ride, and which one is chance.
 * about: two lines about the same are not said one after the other.
 * gift: said after that, if the server has given the driver a pass for two hours (lib/gift.ts).
 * doors: places among those of `goes` that nobody else asks for, in each city: [as in goes, in English, its street as the map has it, x and z there, x and z of the door], in metres. quiet: «Η καριέρα σας» does not count this one among those still to be met.
 * pays: the same, once the cab has arrived; swap: whoever takes the second gets no money. Those who have a bye besides say it after that. way: once, before directions and after them, or with the arrow; whispers: how those are said. crash, here (they have arrived), bye. mum: whenever there is nothing else for it; again: in its place every second time.
 * brings: who else comes along, and is no passenger (brought.js). At the door they ask whether it may, offer `extra` euros for it, which are paid with the fare and called `for` on the receipt, and say `again` if the driver's words were no answer. answers: the yes first, and what they reply.
 * sponsor: an advertiser's. Comes only while a package that names them runs (lib/packs.ts), once to each player in each of them, with a sign on the screen that it is an advert and whose. Not among those still to be met.
 * stars: always so many. tip: euros at the least. What they write at the foot of the receipt is in remarks.js.
 */
export const GUESTS = {
  frapes: {
    person: { name: 'Φραπές', about: 'a stock farmer of about sixty from a village in Crete, black shirt, crook, a magnificent moustache, holds a glass of frappé and says that it is something else', woman: false, old: true,
      facts: ['combs his moustache with a comb made of horn', 'says that rain is on its way whenever his moustache curls', 'has never been in a lift that he liked', 'greets every tree in the city, there are so few of them'] },
    goes: { athens: ['στη Βουλή', 'στο Πεδίον του Άρεως', 'στον Εθνικό Κήπο', 'στο λιμάνι του Πειραιά', 'στο Νιάρχος'], thessaloniki: ['στη ΔΕΘ', 'στο Διοικητήριο', 'στον Κήπο του Πασά'], patra: ['στην πλατεία Γεωργίου', 'στα Δικαστήρια', 'στα ΚΤΕΛ'], larissa: ['στην Κεντρική Πλατεία', 'στα Δικαστήρια', 'στα ΚΤΕΛ'], volos: ['στην πλατεία Ρήγα Φεραίου', 'στα Δικαστήρια', 'στα ΚΤΕΛ'] },
    after: 'Από πού έρχομαι; Επικαλούμαι το δικαίωμα της σιωπής.',
    road: [
      'Αυτό που κρατάω; Φρέντο είναι. Φραπέ δεν ξέρω κανέναν.',
      'Πρόβατα έχω, ναι. Πόσα; Επικαλούμαι το δικαίωμα της σιωπής.',
      { ask: 'Εσείς έχετε δει ποτέ τέσσερις χιλιάδες πρόβατα μαζί;', answers: [['Ναι, βέβαια.', 'Πού; Πείτε μου, τα ψάχνω.'], ['Όχι, ποτέ.', 'Ούτε εγώ. Και είναι δικά μου.']], yes: /^(τα |εχω )?(ειδα|εχω δει|δει)( |$)/ },
      'Τα πρόβατα είναι ντροπαλά ζώα. Μόλις δουν επιτροπή, κρύβονται.',
      { says: 'Ωραίο βοσκοτόπι. Πλατεία το λέτε εσείς;', when: (c) => c.near(/Square|Syntagma|Omonia/) < 130 },
    ],
    way: ['Για τον δρόμο επικαλούμαι το δικαίωμα της σιωπής.', 'Δεν το είπα εγώ.'], whispers: true,
    crash: 'Δεν είδα τίποτα. Ούτε εσείς.',
    here: 'Εδώ είμαστε. Σταματήστε όπου δεν μας βλέπουν.',
    bye: 'Κρατήστε τα ρέστα. Κι αν σας ρωτήσουν, ξέρετε ποιο δικαίωμα έχετε.', tip: 2,
    mum: 'Επικαλούμαι το δικαίωμα της σιωπής.',
  },
  influencer: {
    person: { name: 'Ρενάτα', about: 'an influencer of twenty-eight in a pale coat with a fur collar, who films everything she does and talks to her phone more than to whoever is there', woman: true, old: false,
      facts: ['has eaten cold food since she began to photograph it', 'owns a lamp that is brighter than her flat', 'has said good morning four times today, for the light', 'practises being surprised'] },
    goes: { athens: ['στο Θησείο', 'στο Μοναστηράκι', 'στο τελεφερίκ του Λυκαβηττού', 'στην πλατεία Κολωνακίου', 'στο Μικρολίμανο', 'στη Μαρίνα Φλοίσβου', 'στη Μαρίνα Γλυφάδας'], thessaloniki: ['στον Λευκό Πύργο', 'στις Ομπρέλες, στην παραλία', 'στα Λαδάδικα', 'στα Κάστρα', 'στην Αρετσού'], patra: ['στον Φάρο', 'στις σκάλες του Αγίου Νικολάου', 'στο Κάστρο', 'στη Μαρίνα', 'στο κάστρο του Ρίου'], larissa: ['στο Αρχαίο Θέατρο', 'στον Άγιο Αχίλλιο', 'στο Αλκαζάρ', 'στον Μύλο του Παππά'], volos: ['στην Αργώ, στην παραλία', 'στον Άγιο Κωνσταντίνο, στην παραλία', 'στην πλαζ του Αναύρου', 'στη Μακρινίτσα', 'στην Πορταριά, στην πλατεία'] },
    before: 'Γεια σας, αγάπες μου! Όχι εσείς.', to: (to) => `Εσείς, ${to}, παρακαλώ.`,
    road: [
      'Παιδιά, είμαι σε αυθεντικό ταξί. Μυρίζει κανονικά!',
      { says: 'Μπορείτε να ξαναστρίψετε; Δεν το είχα πάρει.', when: (c) => c.turned },
      'Μη μιλάτε για λίγο. Κάνω στιγμή χαλάρωσης.',
      'Είναι συνεργασία αυτό; Το ταξί εννοώ. Γιατί πρέπει να το γράψω.',
    ],
    way: ['', 'Από εκεί με παίρνει καλύτερα το φως.'],
    crash: 'Το πήρα! Το ξανακάνουμε λίγο πιο αργά;',
    here: 'Φτάσαμε! Σταματήστε όπου έχει καλό φως.',
    pays: { swap: true, ask: 'Να σας πληρώσω με μετρητά ή με στόρι;', answers: [['Με μετρητά.', 'Εντάξει. Αλλά θα σας κόψω από το βίντεο.'], ['Με στόρι.', 'Σας έβαλα. Το είδαν τρεις. Ο ένας είναι η μαμά μου.']], first: /μετρητ|λεφτα|ευρω|καρτα|χρηματα/, second: /στορι|story|ινστα|βιντεο/ },
    stars: 5,
    mum: 'Αυτό θα το κόψω στο μοντάζ.',
  },
  airbnb: {
    person: { name: 'κύριος Μάκης', about: 'a man of forty-seven in a quilted gilet, sunglasses on his head and fourteen keys in his hand, who lets fourteen flats by the night and lives with his mother', woman: false, old: false,
      facts: ['knows which key is which by the sound', 'has written «ησυχία» about a flat above a bar', 'owns forty-two identical grey cushions', 'leaves a bottle of water as a welcome present, a small one'] },
    goes: { athens: ['στην Πλάκα', 'στο Κουκάκι', 'στην πλατεία Εξαρχείων', 'στην πλατεία Κυψέλης', 'στο Πασαλιμάνι', 'στο Έδεμ'], thessaloniki: ['στα Λαδάδικα', 'στη Ναυαρίνου', 'στην Αριστοτέλους', 'στο Μπιτ Παζάρ', 'στα Κάστρα', 'στη Νέα Κρήνη'], patra: ['στα Ψηλαλώνια', 'στην πλατεία Όλγας', 'στην Τερψιθέα, στην πλαζ', 'στο Κάστρο', 'στην Αγυιά'], larissa: ['στην Ταχυδρομείου', 'στο Φρούριο', 'στο Αλκαζάρ', 'στη Νεάπολη, στην πλατεία'], volos: ['στα Παλαιά, στην πλατεία', 'στον Άνω Βόλο', 'στις Αλυκές, στην πλαζ', 'στα Αστέρια'] },
    after: 'Έχω τσεκ ιν σε δέκα λεπτά και δεν έχω βάλει κρεβάτι.',
    road: [
      'Υπόγειο δεν το λέμε. Το λέμε φωτεινό ημιυπόγειο με χαρακτήρα. Ο χαρακτήρας είναι η υγρασία.',
      { says: 'Θέα Ακρόπολη. Αν βγείτε, στρίψετε δεξιά και περπατήσετε είκοσι λεπτά.', in: 'athens' },
      { says: 'Θέα θάλασσα. Αν βγείτε, στρίψετε δεξιά και περπατήσετε είκοσι λεπτά.', in: 'thessaloniki' },
      { says: 'Θέα γέφυρα. Αν βγείτε, στρίψετε δεξιά και περπατήσετε είκοσι λεπτά.', in: 'patra' },
      { ask: 'Αυτό το ταξί πόσα άτομα κοιμίζει;', answers: [['Κανένα.', 'Κρίμα. Εγώ βλέπω στούντιο για τέσσερις.'], ['Τέσσερα.', 'Εγώ θα έγραφα έξι. Το πορτμπαγκάζ έχει ησυχία.']], first: /(^| )(καν(εναν?|ενασ)|μηδεν|δεν κοιμ\S*)( |$)/, second: /(^| )(τεσσερ\S*|τρια|τρεισ|πεντε|δυο|ενα|ενασ|εξι|[1-9])( |$)/ },
      'Αυθεντική γειτονιά. Παλιά έμενε και κόσμος.',
      'Εγώ μένω στη μάνα μου. Το δικό μου το έχει ένας Δανός ως την Κυριακή.',
    ],
    way: ['', 'Στην αγγελία γράφω ότι είναι δύο λεπτά με τα πόδια.'],
    crash: 'Μικροφθορά. Θα το γράψω ρουστίκ.',
    here: 'Εδώ είμαστε. Σταματήστε όπου βρείτε. Πάρκινγκ γράφω ότι έχει.',
    bye: 'Πέντε αστέρια εσείς, πέντε κι εγώ. Έτσι δουλεύει.', stars: 5,
    mum: 'Στείλτε μου μήνυμα στην εφαρμογή.',
  },
  // ---- only in Athens: from the news, from politics, from the stadium
  pateras: {
    person: { name: 'κύριος Σταύρος', about: 'a father of sixty-eight from a village in Thessaly, in the suit of his wedding, with a tin of feta on his knees and the curriculum vitae of his son in a plastic sleeve, on his way to ask whether there is a post for the boy, who is forty-three', woman: false, old: true,
      facts: ['has ironed the plastic sleeve once, and only once', 'has the feta from a neighbour who owes him nothing any more', 'has been told to come back after the holidays, every year since 2004', 'knows by heart what his son can do on a computer'] },
    goes: { athens: ['στη Βουλή'] },
    after: 'Προσέξτε τις λακκούβες, έχω φέτα.',
    road: [
      'Πάω για το παιδί. Να μπει κάπου. Είναι σαράντα τριών.',
      'Δεν ζητάω κάτι σπουδαίο. Μια καρέκλα. Αν έχει και γραφείο μπροστά, καλώς.',
      { ask: 'Εσείς στο ταξί πώς μπήκατε;', answers: [['Έδωσα εξετάσεις.', 'Α. Δεν είχατε κανέναν.'], ['Ήξερα έναν.', 'Το τηλέφωνό του το έχετε;']], first: /(^| )(εξετασ\S*|εδωσα|διαβασ\S*|διπλωμα|μονοσ|μονη|αγορασ\S*|πληρωσ\S*|κανεναν?)( |$)/, second: /(^| )(ηξερα|γνωστ\S*|μεσον|βυσμα|θει\S*|πεθερ\S*|πατερ\S*|μπαμπα\S*|φιλ\S*|ξαδερφ\S*)( |$)/ },
      'Τριακόσιοι είναι εκεί μέσα. Κάποιος θα θέλει φέτα.',
    ],
    way: ['', 'Το ξέρω από γνωστό.'],
    crash: 'Η φέτα! Καλά είναι. Εσείς;',
    here: 'Εδώ είμαστε. Η γραβάτα πώς είναι;',
    bye: 'Πάρτε κι ένα κομμάτι φέτα. Δεν ζητάω τίποτα. Προς το παρόν.', tip: 1,
    mum: 'Εγώ για το παιδί ρωτάω.',
  },
  astrologos: {
    person: { name: 'κυρία Ουρανία', about: 'the astrologer of a morning show, fifty-six, in a purple kaftan with golden stars and a turban, a ring on every finger, with your chart on her tablet before you have told her when you were born', woman: true, old: false,
      facts: ['has never been surprised, she says, only once by a surprise party', 'reads the chart of a flat before she rents it', 'does not start anything on a Tuesday, nor on a Monday, because Tuesday follows', 'is a Scorpio, and says so before her name'] },
    goes: { athens: ['στο Θησείο', 'στο Πλανητάριο, στη Συγγρού', 'στον Εθνικό Κήπο', 'στο τελεφερίκ του Λυκαβηττού', 'στο Μουσείο Ακρόπολης'] },
    after: 'Ήξερα ότι θα σταματήσετε.',
    road: [
      'Ο Άρης μπαίνει στον Κριό. Εσείς μην μπείτε στη λεωφορειολωρίδα.',
      { ask: 'Τι ζώδιο είναι το ταξί;', answers: [['Ταύρος.', 'Φαίνεται. Δεν κουνιέται.'], ['Δίδυμοι.', 'Φυσικά. Έχει δύο ταρίφες.']], first: /(^| )(ταυρ\S*|παρθεν\S*|αιγοκερ\S*|κριοσ|καρκιν\S*|λεων|λεοντασ)( |$)/, second: /(^| )(διδυμ\S*|ζυγ\S*|υδροχο\S*|ιχθ\S*|τοξοτ\S*|σκορπι\S*)( |$)/ },
      { says: 'Αυτό το κόκκινο το είχα δει από χθες. Στον χάρτη σας.', when: (c) => c.stopped > 3 },
      'Βλέπω ένα μεγάλο ταξίδι. Τώρα που το λέω, μπορεί να είναι αυτό.',
      'Κάθε πρωί λέω σε δώδεκα ζώδια να προσέχουν. Κάποιο θα προσέξει.',
      { says: 'Τρέχετε. Το μέλλον έρχεται και μόνο του.', when: (c) => c.speed > 15 },
      'Σήμερα ευνοούνται οι μετακινήσεις. Με το μετρό.',
    ],
    way: ['Περιμένετε, το βλέπω.', 'Αν δεν βγει, φταίει ο ωροσκόπος σας.'],
    crash: 'Ανάδρομος Ερμής. Το είχα πει από τον Σεπτέμβριο.',
    here: 'Φτάσαμε, όπως το είχα προβλέψει. Με μια μικρή απόκλιση.',
    bye: 'Θα τα ξαναπούμε. Εσείς δεν το ξέρετε ακόμη.',
    mum: 'Αυτό καλύτερα να μη σας το πω.',
  },
  marathonios: {
    person: { name: 'κύριος Λευτέρης', about: 'an accountant of fifty-one in running clothes with a number on his chest and a golden foil blanket, who set out for the marathon in November and has not finished yet, but means to, by taxi, except for the last bend', woman: false, old: false,
      facts: ['has eaten nine bananas and counts them as training', 'greets every blue line on the road', 'has told his office that he will be back after the finish', 'says «we» about himself and his knees'] },
    goes: { athens: ['στο Καλλιμάρμαρο'] },
    after: 'Αφήστε με διακόσια μέτρα πριν.',
    road: [
      'Ο μαραθώνιος ήταν τον Νοέμβριο. Εγώ δεν έχω τερματίσει ακόμη.',
      { says: 'Το ρολόι μου λέει ότι κάνω δύο λεπτά το χιλιόμετρο. Πιο αργά, θα το προσέξουν.', when: (c) => c.speed > 8.5 },
      { says: 'Μη σταματάτε. Θα κρυώσουν οι μύες.', when: (c) => c.stopped > 3 },
      { ask: 'Φαίνομαι κουρασμένος;', answers: [['Ναι.', 'Ευχαριστώ. Το δουλεύω από το πρωί.'], ['Όχι.', 'Περιμένετε. Τώρα;']], yes: /(^| )(φαινε\S*|κουρασμεν\S*|λιγο|πολυ|ψοφι\S*|πτωμα)( |$)/ },
      'Στο τριακοστό χιλιόμετρο έχει τοίχο. Στο τριακοστό πρώτο έχει πιάτσα.',
      'Την μπανάνα την έχω από τον Μαραθώνα. Τη φυλάω για το τέλος.',
    ],
    way: ['', 'Κανονικά ακολουθώ την μπλε γραμμή.'],
    crash: 'Ο τοίχος. Στο τριακοστό χιλιόμετρο όλοι τον βρίσκουν.',
    here: 'Εδώ, πριν από τη στροφή. Από εδώ το πάω τρέχοντας.',
    bye: 'Αν σας ρωτήσουν, με προσπεράσατε.',
    mum: 'Δεν μιλάω. Κρατάω ανάσες.',
  },
  reporter: {
    person: { name: 'Νεκταρία', about: 'a television reporter of thirty-four in a yellow raincoat with the hood up, with a large microphone, live from a place where nothing has happened', woman: true, old: false,
      facts: ['has been live from the same puddle for three winters', 'owns one raincoat and no umbrella, because of the picture', 'nods for four seconds before she answers anybody', 'has never been told by the studio that she may go home'] },
    goes: { athens: ['στην Ομόνοια', 'στο Σύνταγμα', 'στο Μοναστηράκι', 'στη Βαρβάκειο Αγορά', 'στην πλατεία Κολιάτσου', 'στη Μαρίνα Φλοίσβου'] },
    before: 'Καλησπέρα σας, βρισκόμαστε μέσα στο ταξί.',
    road: [
      'Έντονη ανησυχία επικρατεί στο όχημα.',
      { says: 'Πίσω μου βλέπετε το φανάρι. Πριν από λίγα λεπτά ήταν πράσινο.', when: (c) => c.stopped > 3 },
      { ask: 'Πώς νιώθετε αυτή τη στιγμή;', answers: [['Καλά.', 'Ο οδηγός είναι σε κατάσταση σοκ.'], ['Χάλια.', 'Συγκλονίζει ο οδηγός. Το κράτος πού είναι;']], first: /^(?!(.* )?(οχι|δεν) )(.* )?(καλα|μια χαρα|ωραια|τελεια|υπεροχα|ηρεμ\S*|ενταξει)( |$)/, second: /(^| )(οχι|δεν|χαλια|ασχημα|κουρασμεν\S*|κουραστ\S*|σκατα|απαισια|αγχ\S*|νευρ\S*|ετσι κι ετσι)( |$)/ },
      { says: 'Πρωτοφανής βροχή. Τέτοια έχουμε να δούμε από την Τρίτη.', when: (c) => c.rain > 0.3 },
      { says: 'Εδώ και ώρες δεν βρέχει. Οι κάτοικοι είναι ανάστατοι.', when: (c) => !c.rain && !c.stopped },
      'Οι πληροφορίες μας λένε ότι πηγαίνουμε ευθεία. Το διασταυρώνουμε.',
      'Μένω εδώ όσο χρειαστεί. Το αδιάβροχο είναι του καναλιού.',
    ],
    way: ['', 'Αυτό λένε οι αυτόπτες μάρτυρες.'],
    crash: 'Σκηνές χάους! Το είδατε πρώτα σε εμάς.',
    here: 'Φτάσαμε στο σημείο. Δεν έχει γίνει τίποτα. Παραμένουμε εδώ.',
    bye: 'Επιστροφή στο στούντιο.',
    mum: 'Έχουμε ένα θέμα με τη σύνδεση.',
  },
  proedros: {
    person: { name: 'Πρόεδρος', about: 'the chairman of a football club that he never names, about sixty, thin, in a camel coat with a fur collar, dark glasses, two telephones and a cigar that is not lit, who has dismissed six coaches since August', woman: false, old: true,
      facts: ['has stood up at every goal, also at those of the others', 'keeps the coat on in summer, for the photographers', 'has a coach for the coaches', 'calls everybody «my boy», the ball too'] },
    goes: { athens: ['στο Μικρολίμανο', 'στη Δεξαμενή, στο Κολωνάκι', 'στη Μαρίνα Φλοίσβου', 'στο Χίλτον', 'στη Μαρίνα Γλυφάδας'] },
    after: 'Έχετε την απόλυτη εμπιστοσύνη της διοίκησης.',
    road: [
      'Είστε ο έβδομος οδηγός μου φέτος. Με τους άλλους χωρίσαμε φίλοι.',
      { says: 'Αυτό το κόκκινο δεν υπάρχει. Θέλω να το δω στο βίντεο.', when: (c) => c.stopped > 3 },
      'Πήραμε έναν Βραζιλιάνο επιθετικό. Δεν είναι Βραζιλιάνος. Ούτε επιθετικός.',
      { ask: 'Πόσα θέλετε για να μείνετε και του χρόνου;', answers: [['Πολλά.', 'Τα έχετε. Σε τριάντα έξι δόσεις.'], ['Τίποτα.', 'Υπογράψατε. Μην το πείτε στον μάνατζέρ σας.']], first: /(^| )(πολλα|εκατομμυρι\S*|χιλιαδ\S*|χιλια|εκατο|ευρω|οσα)( |$)/, second: /(^| )(τιποτα|λιγα|μηδεν|δωρεαν|τζαμπα)( |$)/ },
      'Πέρσι χτίζαμε. Φέτος χτίζουμε. Του χρόνου βλέπουμε για πρωτάθλημα.',
    ],
    way: ['', 'Εγώ βγάζω και την ενδεκάδα.'],
    crash: 'Πέναλτι! Σε άλλους το δίνουν.',
    here: 'Φτάσαμε. Καλή πορεία, αλλά η διοίκηση αποφάσισε αλλαγή.',
    bye: 'Λύνουμε τη συνεργασία μας κοινή συναινέσει. Καλή συνέχεια στην καριέρα σας.', tip: 3,
    mum: 'Εμείς απαντάμε μόνο στο γήπεδο.',
  },
  // He would like to know how you keep up with the town hall.
  dimotis: {
    person: { name: 'Χρήστος', about: 'a man of about thirty with dark curls and thick brows, clean-shaven, in a white T-shirt with the mark of opencouncil.gr on it, friendly, curious and quiet, on his way to a quiet street in Exarchia', woman: false, old: false,
      facts: ['would like to know how people find out what their town hall decides', 'knows the streets of this city unusually well', 'notices small things that are not right, a sign, a kerb, a traffic light'] },
    goes: { athens: ['στη Σμολένσκυ 22, στα Εξάρχεια'] },
    doors: { athens: [['στη Σμολένσκυ 22, στα Εξάρχεια', '22 Smolensky', 'Σμολένσκυ', 438.4, -1203.6, 443, -1206.5]] }, quiet: true,
    road: [
      { ask: 'Εσείς πώς ενημερώνεστε για τον δήμο σας;', answers: [['Από το ίντερνετ.', 'Ωραία. Και τα διαβάζετε ως το τέλος;'], ['Δεν ενημερώνομαι.', 'Ειλικρινής. Οι άλλοι μου λένε «από τον κουνιάδο μου».']], first: /^(?!(.* )?(οχι|δεν) )(.* )?(ιντερνετ|ιντερνετ\S*|διαδικτυ\S*|σαιτ|σελιδ\S*|κινητο|φεισμπουκ|facebook|internet|site|εφημεριδ\S*|διαβαζ\S*|νεα|ειδησεισ)( |$)/, second: /(^| )(οχι|δεν|καθολου|πουθενα|ποτε|τιποτα)( |$)/ },
      { says: 'Αυτή τη στροφή την έχω κάνει πολλές φορές. Μία φορά έλειπε ο δρόμος.', when: (c) => c.turned, hint: true },
      'Χθες άκουσα συνεδρίαση τρεις ώρες. Στο διπλάσιο, για να προλάβω το τέλος.',
      { says: 'Αυτό το φανάρι αργεί. Το έχω χρονομετρήσει.', when: (c) => c.stopped > 3 },
      { says: 'Ωραία πόλη βγήκε τελικά.', hint: true },
      'Αυτή η λακκούβα κάπου έχει συζητηθεί. Θέλω να βρω πού.',
      { ask: 'Αν είχατε τρία λεπτά στο δημοτικό συμβούλιο, τι θα λέγατε;', answers: [['Για τις λακκούβες.', 'Τρία λεπτά δεν φτάνουν. Διαλέξτε μία.'], ['Για το πάρκινγκ.', 'Θα σας χειροκροτήσουν. Όσοι βρήκαν να παρκάρουν.']], first: /(^| )(λακκουβ\S*|λακουβ\S*|δρομ\S*|ασφαλτ\S*|πεζοδρομι\S*)( |$)/, second: /(^| )(παρκ\S*|θεσεισ|θεση)( |$)/ },
    ],
    way: ['', 'Εγώ από εδώ πάω συνήθως.'],
    crash: 'Ωχ. Είστε καλά;',
    here: 'Εδώ είμαστε, στο 22. Ήσυχος δρόμος, δεν ενοχλείτε κανέναν.',
    bye: 'Ευχαριστώ. Και ρίξτε μια ματιά τι συζητάνε στον δήμο σας.', tip: 1,
    gift: 'Α, και κάτι ακόμα. Για δύο ώρες μιλάτε με όλους, κερνάω εγώ.',
    mum: 'Συγγνώμη, δεν σας άκουσα.',
  },
  // He is early. He has been early since 2012. recorded: his voice is a real person's, so he says these lines and nothing that somebody else writes (lib/talk/voices.ts)
  dionysis: {
    recorded: true,
    person: { name: 'Διονύσης', about: 'a man of about forty with short brown hair and a short beard, in a rust-coloured fleece, its half zip open over a black T-shirt, jeans and wheat-coloured boots, who believes in everything that is on a blockchain and laughs at himself for it, on his way to the corner of Amerikis and Valaoritou', woman: false, old: false,
      facts: ['says that it is early, about anything', 'has a picture of a monkey that used to be worth a flat', 'knows on which slip of paper his password is, but not where the slip is', 'once paid for a pizza with Bitcoin that would buy a flat today', 'tells his mother every Sunday that it is technology and no gambling', 'teaches a course on blockchains', 'sails', 'plays jazz on the piano'] },
    goes: { athens: ['στην Αμερικής και Βαλαωρίτου'] },
    // The door is the one under the colonnade of the corner house. Βαλαωρίτου itself is for people on foot, so the cab stops in Αμερικής
    doors: { athens: [['στην Αμερικής και Βαλαωρίτου', 'Amerikis and Valaoritou', 'Αμερικής', 91, -343.2, 91.5, -334.3]] }, quiet: true,
    before: 'Καλησπέρα. Το ταξί σας είναι αποκεντρωμένο;',
    road: [
      'Αυτή η κούρσα έπρεπε να είναι στο blockchain. Να μην μπορεί να την αλλάξει κανείς. Ούτε εσείς.',
      { ask: 'Bitcoin έχετε;', answers: [['Έχω.', 'Μη μου πείτε πόσα. Πείτε μου μόνο ότι δεν τα πουλήσατε.'], ['Δεν έχω.', 'Είναι νωρίς ακόμα. Είναι νωρίς από το 2012.']], yes: /^(?!(.* )?(δεν|οχι|ουτε) )(.* )?(εχω|ειχα|εχουμε|λιγα|λιγο|μισο|ενα|αγορασα)( |$)/, about: 'bitcoin' },
      'Έχω έναν πίθηκο που κάνει όσο ένα διαμέρισμα. Έκανε. Τώρα κάνει όσο η κούρσα.',
      { ask: 'Θέλετε μια συμβουλή για τα κρύπτο;', answers: [['Θέλω.', 'Μην ακούτε συμβουλές μέσα σε ταξί.'], ['Δεν θέλω.', 'Σοφό. Έτσι έχει ακόμα τα λεφτά του ο πεθερός μου.']], yes: /^(?!(.* )?(δεν|οχι|ουτε) )(.* )?(θελω|θα ηθελα|πειτε|πες|ακουω|αμε|γιατι οχι)( |$)/ },
      { says: 'Μια φορά πλήρωσα μια πίτσα με Bitcoin. Σήμερα θα ήταν τριάρι.', about: 'bitcoin' },
      'Τον κωδικό μου τον έχω σε χαρτάκι. Το χαρτάκι δεν ξέρω πού το έχω.',
      'Δεν είναι τζόγος, είναι τεχνολογία. Το λέω κάθε Κυριακή και στη μάνα μου.',
      { says: 'Στο κόκκινο δεν πουλάμε. Περιμένουμε.', when: (c) => c.stopped > 3 },
      { says: 'Δεν πειράζει. Κι εγώ λάθος πήγα στην αρχή, και τώρα το διδάσκω.', when: (c) => c.astray },
      { says: 'Έτσι ανέβαινε και το Bitcoin. Μετά φρέναρε.', when: (c) => c.speed > 15, about: 'bitcoin' },
    ],
    way: [],
    crash: 'Μην πουλάτε! Ψυχραιμία!',
    here: 'Εδώ, στη γωνία. Το μπλοκ ολοκληρώθηκε.',
    pays: { ask: 'Μετρητά ή Bitcoin;', answers: [['Μετρητά.', 'Χαρτί; Και ποιος το εγγυάται αυτό;'], ['Bitcoin.', 'Ωραία. Θέλει έξι επιβεβαιώσεις, καμιά ώρα. Περιμένουμε;']], first: /^(?!(.* )?(οχι|δεν) (\S+ )?(μετρητ|λεφτα|χαρτι)).*(μετρητ|λεφτα|ευρω|καρτα|χρηματα|χαρτι)|(οχι|δεν) (\S+ )?(κρυπτο|crypto|bitcoin|μπιτκοιν)/, second: /κρυπτο|crypto|bitcoin|μπιτκοιν|ψηφιακ|(οχι|δεν) (\S+ )?(μετρητ|λεφτα|χαρτι)/ },
    bye: 'Σας έστειλα ένα NFT αυτής της κούρσας. Μοναδικό. Έχω άλλα εννιά χιλιάδες.', stars: 5, tip: 1,
    mum: 'Αυτό δεν αποτελεί επενδυτική συμβουλή.',
  },
  // He has put on a tie for something that has been in his pocket all along. sponsor: somebody pays for his ride, so he is none of NAMES and never comes by chance. Nobody writes him anything else to say: recorded
  kyrios: {
    sponsor: true, recorded: true,
    person: { name: 'κύριος Θόδωρος', about: 'a retired man of sixty-eight in a suit and tie, with a folder in his hand, on his way to buy shares at a stock exchange that moved away in 2007, and on the telephone with his niece', woman: false, old: true,
      facts: ['has put on a tie for this', 'trusts a good folder', 'has a brother-in-law who always knows, the day after'] },
    goes: { athens: ['στη Σοφοκλέους'], thessaloniki: ['στα ΚΤΕΛ Μακεδονία'], patra: ['στα ΚΤΕΛ'], larissa: ['στα ΚΤΕΛ'] },
    doors: { athens: [['στη Σοφοκλέους', 'Sofokleous', 'Σοφοκλέους', -424, -567.6, -410.5, -572.4]] },
    to: (to) => (to === 'στη Σοφοκλέους' ? 'Στη Σοφοκλέους, στο Χρηματιστήριο.' : 'Στα ΚΤΕΛ, παρακαλώ. Πάω στο Χρηματιστήριο, στη Σοφοκλέους.'),
    road: [ // little, and every second time it is the driver's turn
      { call: [['Δανάη', 'Θείε, το Χρηματιστήριο έφυγε από εκεί το 2007.'], ['', 'Γι’ αυτό δεν το σηκώνουν.']] },
      { ask: 'Εσείς το ξέρατε;', answers: [['Το ήξερα.', 'Και με αφήσατε με τη γραβάτα.'], ['Δεν το ήξερα.', 'Ωραία. Είμαστε δύο.']], yes: /^(?!(.* )?(δεν|οχι|ουτε|πρωτη) ?)(.* )?(ξερω|ηξερα|ναι|βεβαια|φυσικα)( |$)/ },
      { call: [['Δανάη', 'Μετοχές παίρνεις κι από το κινητό, θείε. Εγώ έχω τη Wealthyhood.'], ['', 'Και τον φάκελο;']] },
      { ask: 'Ξεκινάς κι από ένα ευρώ, λέει. Μπορεί και να το χάσεις.', answers: [['Μόνο ένα ευρώ;', 'Το ταξίμετρο γράφει ήδη πιο πολλά.'], ['Και θ’ ανέβει;', 'Κανείς δεν ξέρει. Μόνο ο κουνιάδος μου, την επόμενη μέρα.']], first: /ευρω|μονο|λιγα/, second: /ανεβ|κερδ|πεσ|χασ|χαν/ },
    ],
    way: [],
    crash: 'Σιγά! Κρατάω φάκελο.',
    here: (to) => (to === 'στη Σοφοκλέους' ? 'Εδώ είμαστε. Θα το δω απ’ έξω.' : 'Εδώ είμαστε.'),
    bye: 'Πάω για καφέ. Με γραβάτα.',
    mum: 'Θα ρωτήσω την ανιψιά μου.', again: 'Κι αυτό θα τη ρωτήσω.',
  },
  // He has sat behind a wheel for forty years, and still does, a little to the right of it.
  veteranos: {
    front: true,
    person: { name: 'κυρ Φώτης', about: 'a retired cab driver of about seventy, stout, silver hair combed back, a short moustache, a brown leather jacket and amber worry beads, who sits in the front beside the driver, calls them «συνάδελφε», whoever that is, and presses a brake that is not there', woman: false, old: true,
      facts: ['has worn through the carpet in front of his armchair, where the brake would be', 'wakes up at five for a shift that he no longer has', 'has found forty umbrellas in his cab and never lost one', 'knows every traffic light of the city by its temper'] },
    goes: { athens: ['στην Ομόνοια', 'στον Σταθμό Λαρίσης', 'στην πλατεία Κυψέλης', 'στην πλατεία Αττικής', 'στο λιμάνι του Πειραιά'], thessaloniki: ['στον Σταθμό, στα τρένα', 'στον Βαρδάρη', 'στο λιμάνι'], patra: ['στα ΚΤΕΛ', 'στην πλατεία Γεωργίου', 'στο νέο λιμάνι'], larissa: ['στον Σταθμό, στα τρένα', 'στην Κεντρική Πλατεία', 'στα ΚΤΕΛ'] },
    before: 'Μπροστά θα κάτσω. Σαράντα χρόνια στο τιμόνι, πίσω με πιάνει ναυτία.', to: (to) => `${cap(to)}, συνάδελφε.`, after: 'Στην παλιά μου πιάτσα, για καφέ.',
    road: [
      'Μην κοιτάς το πόδι μου. Πατάει φρένο μόνο του.',
      { says: 'Πάτησα κι εγώ. Με ένα φρένο δεν θα προλαβαίναμε.', when: (c) => c.braked },
      { says: 'Τώρα θα ανάψει. Τώρα… Να το!', when: (c) => c.changes, shows: true },
      { ask: 'Πόσα χρόνια έχεις στο τιμόνι;', answers: [['Πολλά.', 'Φαίνεται. Από τη μέση.'], ['Λίγα.', 'Φαίνεται. Κρατάς ακόμα αποστάσεις.']], first: /(^| )(πολλα|αρκετα|δεκα\S*|εικοσι\S*|τριαντα\S*|σαραντα\S*|παντα|μια ζωη|[1-9]\d)( |$)/, second: /(^| )(λιγα|λιγο|ενα\S*|δυο|τρια|τεσσερα|πεντε|μηνεσ|μηνα|μερεσ|βδομαδ\S*|σημερα|χθεσ|χτεσ|τωρα|πρωτη|[1-9])( |$)/ },
      { says: 'Εγώ θα πήγαινα ευθεία. Δεν λέω τίποτα.', when: (c) => c.turned, about: 'way', shows: true },
      'Το πρώτο μου ταξί δεν είχε κλιματισμό. Είχε παράθυρα.',
      { says: 'Σιγά, συνάδελφε. Κούρσα έχουμε, δεν κάνουμε κούρσα.', when: (c) => c.speed > 15 },
      { says: 'Το ακούς το ταξίμετρο; Εμένα με νανουρίζει.', when: (c) => c.stopped > 15 },
      { ask: 'Να σου δείξω έναν δρόμο που δεν τον ξέρει κανείς;', answers: [['Δείξε μου.', 'Δεν θυμάμαι πού αρχίζει. Γι’ αυτό δεν τον ξέρει κανείς.'], ['Άσε, καλύτερα.', 'Σωστά. Έχει και λαϊκή σήμερα.']], yes: /^(?!(.* )?(δεν|οχι|μη|ασε|αστο) )(.* )?(δειξε\S*|θελω|πεσ|ελα|αμε|γιατι οχι|για να δω)( |$)/, about: 'way' },
      { says: 'Λάθος στρίψαμε. Δεν πειράζει, έτσι την έμαθα κι εγώ την πόλη.', when: (c) => c.astray, about: 'way' },
      'Έκανα ένα εκατομμύριο χιλιόμετρα. Τα μισά, για να βρω τουαλέτα.',
      { says: 'Κι αυτός καλός δρόμος είναι. Για βόλτα.', when: (c) => c.turned, about: 'way' },
      { says: 'Βρέχει. Σήμερα μας αγαπάνε όλοι.', when: (c) => c.rain > 0.3 },
      'Η γυναίκα μου λέει ότι βγάζω φλας και στον ύπνο μου.',
    ],
    way: ['', 'Υπάρχει και καλύτερος δρόμος, αλλά ας είναι.'],
    crash: 'Δεν πρόλαβα να πατήσω φρένο!',
    here: 'Εδώ είμαστε. Άσε με στην άκρη, να μην κλείνουμε τον δρόμο.',
    bye: 'Άσ’ την απόδειξη, ξέρω τι γράφει. Καλή βάρδια, συνάδελφε.', stars: 5, tip: 2,
    mum: 'Εσύ κοίτα μπροστά. Εγώ έχω τον καθρέφτη.',
  },
  // He is over from Limassol for the weekend, and has brought his own cheese. His lines stand as Cypriots write them among themselves. A Cypriot friend has listened to the voice.
  kyprios: {
    person: { name: 'Αντρέας', about: 'a cheerful man of forty-five from Limassol in Cyprus, in a light linen shirt whatever the weather, sunglasses on his head, a pack of halloumi in his hand, who speaks Cypriot Greek and calls everybody «κουμπάρε»', woman: false, old: false,
      facts: ['looks to the wrong side first at every crossing, for at home they drive on the left', 'has halloumi with him for three days, and stays for two', 'finds every sea outside Cyprus a little cold', 'measures every distance in drives from Limassol to Nicosia'] },
    goes: { athens: ['στο Σύνταγμα', 'στο Μοναστηράκι', 'στην Πλάκα', 'στο Μουσείο Ακρόπολης', 'στο Μικρολίμανο'], thessaloniki: ['στον Λευκό Πύργο', 'στα Λαδάδικα', 'στην Αριστοτέλους'], patra: ['στα Ψηλαλώνια', 'στον Φάρο', 'στην πλατεία Γεωργίου'], larissa: ['στο Αρχαίο Θέατρο', 'στην Κεντρική Πλατεία', 'στο Αλκαζάρ'], volos: ['στην Αργώ, στην παραλία', 'στα Παλαιά, στην πλατεία', 'στην πλατεία Ρήγα Φεραίου'] },
    before: 'Ώπα ρε κουμπάρε! Ίντα που κάμνεις;', to: (to) => `Εν να με πάρεις ${to}.`, after: 'Τζιαι γλήορα, γιατί εν έσιει ώρα για χάσιμο.',
    road: [
      'Εσείς δαμέ οδηγάτε που τη λάθος μερκά! Στη Λεμεσό πάμε που τα αριστερά.',
      { says: 'Παναΐα μου! Εν να φκω που το τζάμι!', when: (c) => c.braked },
      { ask: 'Επήες ποττέ σου Κύπρο;', answers: [['Ναι, πήγα.', 'Τζιαι εν μου ετηλεφώνησες; Εν να σου έψηνα σούβλα.'], ['Όχι, ποτέ.', 'Να έρτεις. Έσιει θάλασσα, έσιει σούβλα, έσιει τζιαι τη μάνα μου.']], yes: /^(πηγα|εχω παει|παω|πηγαινω|μια φορα|πολλεσ φορεσ|βεβαια|φυσικα)( |$)/ },
      { says: 'Εμείς εν έχουμε τόσα φανάρκα. Έχουμε κυκλικούς κόμβους, τζιαι ο Θεός βοηθός.', when: (c) => c.stopped > 15 },
      'Εζήτησα κυπριακό καφέ τζιαι εφέραν μου ελληνικό. Ο ίδιος ένι, αλλά εν το λαλώ.',
      { says: 'Σιγά σιγά, κουμπάρε. Εν μας κυνηγά κανένας.', when: (c) => c.speed > 15 },
      { ask: 'Χαλλούμι έσιει δαμέ;', answers: [['Βέβαια, παντού.', 'Παντού; Τζιαι ίντα που εκουβάλησα πέντε κιλά;'], ['Έχουμε φέτα.', 'Η φέτα εν καλή. Αλλά βάλ’ την στα κάρβουνα, να δεις ίντα που εν να γίνει.']], yes: /^(βεβαια|φυσικα|παντου|εχει|εχουμε(?! φετα)|υπαρχει)( |$)/ },
      { says: 'Βρέσιει! Να βκάλω φωτογραφία, να τη στείλω στη Λεμεσό.', when: (c) => c.rain > 0.3 },
      'Σε μιαν ώρα πάω που τη Λεμεσό στη Λευκωσία. Δαμέ σε μιαν ώρα παρκάρεις.',
      { says: 'Εχαθήκαμε, κουμπάρε; Εν πειράζει. Τζιαι τούτος ο δρόμος όμορφος ένι.', when: (c) => c.astray },
      'Ήρτα για δκυο μέρες. Η μάνα μου έβαλέ μου φαΐ για έναν μήνα.',
    ],
    way: ['', 'Έτσι μου είπαν. Εγώ μόνο που τα αριστερά ξέρω.'],
    crash: 'Όι ρε κουμπάρε! Το χαλλούμι!',
    here: 'Δαμέ είμαστε. Σταμάτα όπου βολεύκει.',
    bye: 'Να ’σαι καλά, κουμπάρε! Άμα έρτεις Λεμεσό, ούλλα κερασμένα.', stars: 5, tip: 3,
    mum: 'Ίντα να σου πω, κουμπάρε;',
  },
  // She goes nowhere without her dog, and asks first. The twenty euros are more than anybody else here offers on top (at the most fifteen, in refuse.js), but she comes only once.
  efterpi: {
    person: { name: 'κυρία Ευτέρπη', about: 'a retired piano teacher of sixty-two with a red scarf, warm and dry, on an outing with her dog Μπάμπης, a large shaggy mongrel who sits on the back seat beside her', woman: true, old: true,
      facts: ['found Μπάμπης at a bus stop, where both of them were waiting', 'taught the piano for thirty years, and Μπάμπης is the only one who still listens', 'lets him choose the way when they walk', 'has a sofa that is his, and a chair that is hers'] },
    goes: { athens: ['στον Εθνικό Κήπο', 'στο Πεδίον του Άρεως', 'στο Θησείο', 'στη Μαρίνα Φλοίσβου', 'στο Νιάρχος'], thessaloniki: ['στον Κήπο του Πασά', 'στον Λευκό Πύργο', 'στα Κάστρα', 'στη Νέα Κρήνη'], patra: ['στα Ψηλαλώνια', 'στον Φάρο', 'στη Μαρίνα'], larissa: ['στο Αλκαζάρ', 'στο Αρχαίο Θέατρο', 'στον Μύλο του Παππά'], volos: ['στην Αργώ, στην παραλία', 'στην πλαζ του Αναύρου', 'στον Άγιο Κωνσταντίνο, στην παραλία'] },
    brings: {
      extra: 20, for: 'Για τον Μπάμπη', ask: 'Γεια σας! Παίρνετε και τον Μπάμπη; Σκύλος είναι, δεν του το ’χουμε πει. Δίνω είκοσι ευρώ επιπλέον.', again: 'Ο Μπάμπης να έρθει; Είκοσι ευρώ παραπάνω, και τις τρίχες τις μαζεύω εγώ.',
      answers: [['Ας έρθει, +20 €', 'Να είστε καλά! Μπάμπη, μέσα. Και σκούπισε πόδια.'], ['Δεν παίρνω σκύλο', 'Δεν πειράζει, ευχαριστώ. Έλα, Μπάμπη, πάμε με τα πόδια. Εσύ έχεις τέσσερα.']],
    },
    after: 'Εγώ κάθομαι όπου να ’ναι. Ο Μπάμπης διάλεξε πρώτος.',
    road: [
      'Τον βρήκα σε στάση λεωφορείου. Περιμέναμε και οι δύο. Ήρθε μόνο αυτός.',
      { says: 'Στις στροφές γέρνει πάνω μου. Λέει ότι φταίει η φυγόκεντρος.', when: (c) => c.turned },
      { ask: 'Εσείς έχετε ζώο στο σπίτι;', answers: [['Έχω.', 'Τότε ξέρετε ποιος έχει τον καναπέ.'], ['Δεν έχω.', 'Πάρτε. Στην αρχή λες ότι δεν θα ανεβαίνει στον καναπέ.']], yes: /^(εχω|ειχα|εχουμε|εναν? (σκυλ|γατ)\S*|μια (γατα|σκυλα)|σκυλ\S*|γατ\S*)( |$)/ },
      { says: 'Κορνάρατε και σας απάντησε. Τώρα περιμένει να συνεχίσετε.', when: (c) => c.honked },
      { says: 'Ξέρει τρεις εντολές: κάτσε, έλα και φαΐ. Τις δύο τις κάνει όποτε θέλει.', hint: true },
      { says: 'Γαβγίζει σε μηχανάκια και σε όποιον χτυπάει κουδούνι. Και στην τηλεόραση, όταν χτυπάει κουδούνι.', hint: true },
      { says: 'Έκανα μαθήματα πιάνου τριάντα χρόνια. Ο μόνος που έμεινε ως το τέλος είναι αυτός.', hint: true },
      { says: 'Στο κόκκινο κάθεται. Μόνο στο κόκκινο. Δεν ξέρω ποιος του το έμαθε.', when: (c) => c.stopped > 3 },
      { says: 'Πιο σιγά, αν γίνεται. Ο Μπάμπης ζαλίζεται, και μετά ζαλίζει εμάς.', when: (c) => c.speed > 15 },
      { ask: 'Ο κτηνίατρος λέει ότι ο Μπάμπης πάχυνε. Εσείς τι λέτε;', answers: [['Μια χαρά είναι.', 'Τ’ άκουσες, Μπάμπη; Μίλησε ειδικός.'], ['Λίγο.', 'Σιγά, ακούει. Είναι το τρίχωμα.']], first: /(^| )(μια χαρα|ομορφ\S*|κουκλ\S*|αδυνατ\S*|(δεν|δε) παχυν\S*|οχι|καθολου|κανονικ\S*|τελει\S*)( |$)/, second: /(^| )(λιγο|λιγακι|ναι|παχυν\S*|παχ\S*|χοντρ\S*|δικιο|διαιτα)( |$)/ },
      { says: 'Βρέχει. Σε λίγο θα μυρίσει σκύλος. Είναι ο σκύλος.', when: (c) => c.rain > 0.3 },
      { says: 'Τον κρατάω, τον κρατάω! Εσάς ποιος σας κρατάει;', when: (c) => c.braked },
      { says: 'Ο Μπάμπης γύρισε και με κοίταξε. Κάτι δεν του κάθεται με τον δρόμο.', when: (c) => c.astray },
      'Το σκυλάκι στο πίσω τζάμι λέει σε όλα ναι. Εμένα μου έτυχε ο άλλος.',
    ],
    way: ['', 'Ο Μπάμπης θα το έβρισκε με τη μύτη.'],
    crash: 'Μπάμπη! Καλά είναι. Σας κοιτάει όμως.',
    here: 'Εδώ είμαστε. Σταματήστε όπου έχει δέντρο.',
    bye: 'Ορίστε και τα είκοσι του Μπάμπη. Άφησε και τρίχες, για να τον θυμάστε.', tip: 2,
    mum: 'Μισό λεπτό, κάτι θέλει ο Μπάμπης.',
  },
};
/** Whoever may come by chance. @type {string[]} */
export const NAMES = Object.keys(GUESTS).filter((id) => !GUESTS[id].sponsor);
/** Those too who come only when somebody pays for it. @type {string[]} */
export const ALL = Object.keys(GUESTS);
/** Those of them who do not come for now, by name: ['influencer']. The others share the rides. @type {string[]} */
export const AWAY = [];
/** Whether somebody, or how somebody looks, belongs on the seat beside the driver. */
export const inFront = (who) => !!GUESTS[who?.guest]?.front;
export const TAXI = 'Ταξί!'; // as they wave

const cap = (s) => s[0].toUpperCase() + s.slice(1);
/** Where to, in their own words: this is recorded once for each place. to: as in places.json, «στη Βουλή». */
export const where = (id, to) => GUESTS[id].to?.(to) ?? `${cap(to)}, παρακαλώ.`;
/** What they say as they get in. */
export const opening = (id, to) => [GUESTS[id].before, where(id, to), GUESTS[id].after].filter(Boolean).join(' ');

/** What they say once they are there. */
export const arrived = (id, to) => (typeof GUESTS[id].here === 'function' ? GUESTS[id].here(to) : GUESTS[id].here);
/** The words of one thing they say on the way, by which it is known: of a talk on the telephone the first. */
export const says = (l) => l.ask ?? l.says ?? l.call?.[0][1] ?? l;
const both = ({ ask, answers }) => [ask, ...answers.map((a) => a[1])];
/** All that one of them says aloud, piece by piece, as it is recorded: in one city, or in all of them. */
export function lines(id, city) {
  const G = GUESTS[id], to = city ? G.goes[city] ?? [] : Object.values(G.goes).flat(), road = G.road.filter((l) => !city || !l.in || l.in === city);
  return [...new Set([TAXI, G.before, G.after, ...to.map((el) => where(id, el)), ...road.flatMap((l) => (l.ask ? both(l) : l.call ? l.call.map((c) => c[1]) : l.says ?? l)), ...G.way, G.crash, ...to.map((el) => arrived(id, el)), ...(G.pays ? both(G.pays) : []), ...(G.brings ? [...both(G.brings), G.brings.again] : []), G.bye, G.gift, G.mum, G.again].filter(Boolean))];
}
