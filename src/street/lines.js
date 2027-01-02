// What is said in the street, and what a passenger may say about the things the city shows.
/** Shouts heard through the glass: [Greek, whose voice]. Recorded by tools/talk-voices.mjs. */
export const SHOUTS = {
  koulouri: ['Κουλούρια! Ζεστά κουλούρια!', 'stavros'],
  chestnut: ['Κάστανα! Εδώ τα καλά κάστανα!', 'miltiadis'],
  lottery: ['Λαχεία! Σήμερα κληρώνει!', 'miltiadis'],
  march: ['Πέντε λεπτά ακόμα! Πέντε λεπτά ακόμα!', 'stavros'],
  referee: ['Κάρτα! Τον είδα!', 'stavros'],
  under: ['Κι άλλον έναν φρέντο, παρακαλώ!', 'miltiadis'],
  ghost: ['Μπου.', 'chrysa'],
};
/** She who keeps a parking place with a chair or a crate, from her balcony, to the cab that has knocked it over: [Greek, English, what it was that fell if it matters]. */
export const PLACE = [
  ['Την καρέκλα μου! Την καρέκλα μου, βρε παιδί μου!', 'My chair! My chair, for heaven’s sake!', 'chair'],
  ['Τη θέση την κρατάω για το γιο μου! Έρχεται από τη Λαμία!', 'I’m keeping that place for my son! He’s coming from Lamia!'],
  ['Σε είδα! Από το πρωί εδώ κάθομαι και σε περίμενα!', 'I saw you! I’ve been sitting here since morning, waiting for you!'],
  ['Αυτή είναι της τραπεζαρίας! Τώρα μας μένουν πέντε!', 'That one’s from the dining room! Now we’re down to five!', 'chair'],
  ['Το τελάρο το έχω από τη λαϊκή! Πού θα ξαναβρώ τέτοιο;', 'I got that crate at the street market! Where will I find another like it?', 'crate'],
  ['Καλά, όλη μέρα οδηγάς και δεν βλέπεις τι έχει μπροστά σου;', 'You drive all day, and you can’t see what’s in front of you?'],
];
const HER = 'chrysa';
/** What she says, in her voice, as the other cries of the street are recorded: tools/talk-voices.mjs. */
export const SCOLDS = Object.fromEntries(PLACE.map(([el], k) => [`place${k}`, [el, HER]]));

/** One remark per theme and level: [Greek, English for the tourist who says it aloud]. `day` and `night` where they differ. */
export const SIGHTS = {
  agents: [
    ['Εκείνο το μαύρο αμάξι πίσω μας… Όπου στρίβετε, στρίβει.', 'That black car behind us… it turns wherever you turn.'],
    ['Ο κύριος με τα μαύρα γυαλιά γύρισε και μας κοίταξε. Τον είδατε;', 'The man in dark glasses turned to look at us. Did you see him?'],
    ['Τρεις με μαύρα κοστούμια, στη σειρά. Και μόλις περνάμε, κοιτάνε αλλού.', 'Three men in black suits, in a row. And as we pass, they look the other way.'],
  ],
  spray: [
    ['Δείτε εκείνο το αεροπλάνο. Έστριψε με το μοιρογνωμόνιο!', 'Look at that plane. It turned with a protractor!'],
    ['Αυτό εκεί πάνω δεν είναι σύννεφο. Είναι χαρτί με τετραγωνάκια.', 'That up there is no cloud. That is squared paper.'],
    ['Παίζουν τρίλιζα εκεί πάνω. Στον ουρανό!', 'They are playing noughts and crosses up there. In the sky!'],
  ],
  aliens: {
    day: [
      ['Κάτι γυάλισε πάνω από τις ταράτσες. Και κρύφτηκε μόλις το είδα.', 'Something shone above the roofs. And hid as soon as I saw it.'],
      ['Πάλι εκείνο το στρογγυλό, πάνω από τις πολυκατοικίες. Μας ακολουθεί;', 'That round thing again, above the buildings. Is it following us?'],
      ['Διπλοπάρκαρε. Ιπτάμενος δίσκος, με αλάρμ!', 'It has double-parked. A flying saucer, with its hazard lights on!'],
    ],
    night: [
      ['Τρία φώτα εκεί ψηλά, ακίνητα. Και δεν ακούγεται τίποτα.', 'Three lights up there, not moving. And not a sound.'],
      ['Τα τρία φώτα ήρθαν πιο κοντά. Δεν ήρθαν;', 'The three lights have come closer. Haven’t they?'],
      ['Διπλοπάρκαρε. Ιπτάμενος δίσκος, με αλάρμ!', 'It has double-parked. A flying saucer, with its hazard lights on!'],
    ],
  },
  birds: [
    ['Τα περιστέρια γύρισαν όλα μαζί το κεφάλι. Όλα μαζί!', 'The pigeons all turned their heads together. All of them!'],
    ['Κάθονται σε σειρές. Τα περιστέρια, σε σειρές!', 'They are standing in rows. The pigeons, in rows!'],
    ['Κάνουν παρέλαση. Και κρατάνε το βήμα!', 'They are on parade. And they are in step!'],
  ],
  moustache: [
    ['Εκείνος με το μουστάκι έχει τρύπες στην εφημερίδα του. Μας κοιτάει!', 'That man with the moustache has holes in his newspaper. He is looking at us!'],
    ['Πάλι αυτός με το μουστάκι. Στην προηγούμενη γωνία δεν ήταν;', 'Him with the moustache again. Wasn’t he on the last corner?'],
    ['Τώρα έγιναν τρεις. Με το ίδιο μουστάκι!', 'Now there are three of them. With the same moustache!'],
  ],
  under: [
    ['Το καπάκι στο πεζοδρόμιο άνοιξε λίγο και ξανάκλεισε. Κάτω είχε φως.', 'That lid on the pavement opened a crack and closed again. There was light down there.'],
    ['Περισκόπιο! Βγήκε περισκόπιο από το φρεάτιο!', 'A periscope! A periscope came out of the manhole!'],
    ['Βγήκε ένα χέρι από το φρεάτιο και ζητάει κι άλλον φρέντο.', 'A hand came out of the manhole. It wants another iced coffee.'],
  ],
  cats: [
    ['Γιατί κάθονται οι γάτες στη σειρά; Και γιατί μας κοιτάνε;', 'Why are the cats sitting in a row? And why are they looking at us?'],
    ['Μια γάτα σε κάθε αυτοκίνητο. Σαν να φυλάνε σκοπιά.', 'One cat on every car. As if they were on guard.'],
    ['Οι γάτες έχουν συνέλευση. Και σώπασαν μόλις μας είδαν.', 'The cats are holding a meeting. And they went quiet when they saw us.'],
  ],
  phones: [
    ['Τα δορυφορικά πιάτα στα μπαλκόνια… γύρισαν όλα προς το μέρος μας.', 'The satellite dishes on the balconies… they have all turned towards us.'],
    ['Χτυπάει το καρτοτηλέφωνο. Λέτε να είναι για εσάς;', 'The pay phone is ringing. Do you think it is for you?'],
    ['Μας τραβάνε όλοι με τα κινητά. Όλοι μαζί!', 'They are all filming us with their phones. All together!'],
  ],
  football: [
    ['Ένας διαιτητής στο πεζοδρόμιο μόλις σας έβγαλε κίτρινη.', 'A referee on the pavement has just shown you a yellow card.'],
    ['Κόκκινη! Σας έδειξε κόκκινη!', 'Red! He showed you a red card!'],
    ['Έστησαν οθόνη στο πεζοδρόμιο και ξαναβλέπουν πώς στρίψατε.', 'They have put a screen on the pavement and are replaying your last turn.'],
  ],
  power: {
    day: [
      ['Ανάβουν οι λάμπες μία μία καθώς περνάμε. Μέρα μεσημέρι!', 'The street lamps come on one by one as we pass. In broad daylight!'],
      ['Κάποιος έχει έναν διακόπτη στο πεζοδρόμιο. Για όλο τον δρόμο!', 'Somebody has a switch on the pavement. For the whole street!'],
      ['Πάλι ο κύριος με τον διακόπτη. Μέχρι και χαιρέτισε!', 'The man with the switch again. He even waved!'],
    ],
    night: [
      ['Σβήνουν οι λάμπες μία μία μόλις περνάμε.', 'The street lamps go out one by one as we pass.'],
      ['Κατέβασε έναν διακόπτη και σκοτείνιασε ο δρόμος!', 'He pulled a switch and the whole street went dark!'],
      ['Πάλι ο κύριος με τον διακόπτη. Μέχρι και χαιρέτισε!', 'The man with the switch again. He even waved!'],
    ],
  },
  money: [
    ['Πέφτουν χαρτονομίσματα! Από πού πέφτουν;', 'There is money falling! Where is it falling from?'],
    ['Του κυρίου με τη βαλίτσα τού φεύγουν τα λεφτά. Να του το πούμε;', 'That man with the suitcase is losing his money. Should we tell him?'],
    ['Το μηχάνημα βγάζει λεφτά μόνο του. Και δεν σταματάει!', 'The cash machine is paying out all by itself. And it won’t stop!'],
  ],
  ghosts: [
    ['Μόλις είδα ένα φάντασμα. Κρατούσε σακούλα με πράσα.', 'I have just seen a ghost. It had a bag of leeks.'],
    ['Πάλι το φάντασμα! Πώς βρέθηκε μπροστά μας;', 'The ghost again! How did it get ahead of us?'],
    ['Ολόκληρη οικογένεια με σεντόνια. Μάλλον πάνε για ψώνια.', 'A whole family in bed sheets. Off to the shops, I suppose.'],
  ],
};

const sights = Object.values(SIGHTS).flatMap((s) => (Array.isArray(s) ? s : [...s.day, ...s.night]));
/** Everything there is to record. `who` is a street voice; lines without one belong to whoever sits in the back. */
export const STREET_LINES = [...Object.values({ ...SHOUTS, ...SCOLDS }).map(([el, who]) => ({ el, who })), ...sights.map(([el, en]) => ({ el, en }))];
