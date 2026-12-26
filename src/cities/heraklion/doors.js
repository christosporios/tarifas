// Where a cab stops in Heraklion and what the places are called, as in ../athens/doors.js and ../thessaloniki/doors.js.
// How all this is used: src/game/doors.js. The map's own famous list is in tools/cities/heraklion.mjs; these are the places
// that everybody in town knows on top of it: the hospitals, museums, stadiums, squares, parks and neighbourhoods.
// [to, name, street where the cab stops, x and z where it stops, x and z of the door] (metres on the map in public/heraklion/map).

/** Drives behind gates that are not opened for a cab. */
export const GUARDED = [];
export const DOORS = [], SOUTHERN = [];
export const PLACES = [
  // universities and hospitals
  ['στο Πανεπιστήμιο Κρήτης', 'the University of Crete', 'Καλοκαιρινού Ανδρ.', -4400, 3342, -4400, 3342],
  ['στο Ελληνικό Μεσογειακό Πανεπιστήμιο', 'the Hellenic Mediterranean University', 'Κορνάρου Γιάννη', -2816, 3041, -2816, 3041],
  ['στο ΠΑΓΝΗ', 'the University Hospital of Heraklion', 'Βουτών', -4393, 3967, -4393, 3967],
  ['στο Βενιζέλειο Νοσοκομείο', 'Venizeleio Hospital', 'Φοινίκων', 2007, 3829, 2007, 3829],
  ['στην Κλινική Creta InterClinic', 'Creta InterClinic', 'Μίνωος', -1137, 431, -1137, 431],
  // museums, theatre and sport
  ['στο Μουσείο Φυσικής Ιστορίας', 'the Natural History Museum of Crete', 'Σοφοκλή Βενιζέλου', -548, -302, -548, -302],
  ['στο Ιστορικό Μουσείο Κρήτης', 'the Historical Museum of Crete', 'Σοφοκλή Βενιζέλου', -206, -329, -206, -329],
  ['στην Αγία Αικατερίνη', 'Agia Aikaterini church', 'Μονής Οδηγήτριας', -151, 85, -151, 85],
  ['στο Πολιτιστικό Κέντρο', 'the Cultural Centre of Heraklion', 'Ρωμανού Γεωρ.', -321, 544, -321, 544],
  ['στο Γήπεδο Βαρδινογιάννη', 'Theodoros Vardinogiannis Stadium', 'Παρνασσού', -1720, 183, -1720, 183],
  ['στο Μουσείο Αρχαίας Ελληνικής Τεχνολογίας', 'the Museum of Ancient Greek Technology', 'Επιμενίδου', 235, -277, 235, -277],
  ['στο Κηποθέατρο Μάνου Χατζηδάκι', 'the Manos Hadjidakis Garden Theatre', 'Νικολάου Πλαστήρα', 19, 597, 19, 597],
  ['στο Θεατρικό Σταθμό', 'the Theatre Station', 'Νεάρχου', 619, -247, 619, -247],
  ['στον Άγιο Μηνά', 'Agios Minas Cathedral', 'Αγίου Μηνά', -244, 181, -244, 181],
  // harbour, airport and walls
  ['στις Κούλες', 'Koules Fortress', 'Νεάρχου', 335, -393, 335, -393],
  ['στο Ενετικό Λιμάνι', 'the Venetian Harbour', 'Νεάρχου', 366, -375, 366, -375],
  ['στο Λιμάνι', 'the port of Heraklion', 'Νεάρχου', 621, -259, 621, -259],
  ['στο Αεροδρόμιο', 'Heraklion Airport', 'Ικάρου', 3700, 351, 3700, 351],
  ['στη Χανιόπορτα', 'Chanioporta', 'Αρχιεπισκόπου Μακαρίου', -772, 104, -772, 104],
  ['στο Κομμένο Μπεντένι', 'Kommeno Benteni', 'Νικολάου Πλαστήρα', -371, 575, -371, 575],
  ['στην Πύλη του Ιησού', 'the Gate of Jesus', 'Πύλης Ιησού', 180, 531, 180, 531],
  ['στην Πύλη Δερματά', 'Porta Dermatas', 'Αρχιεπισκόπου Μακαρίου', -885, -166, -885, -166],
  // squares and parks
  ['στην Πλατεία Ρωμάνου', 'Romanos Square', 'Βιάννου', 24, 469, 24, 469],
  ['στην Πλατεία Ατσαλένιου', 'Atsalenio Square', 'Αναξαγόρα', 131, 1509, 131, 1509],
  ['στην Πλατεία Παναγούλη', 'Panagouli Square', 'Ανακρέοντος', 815, 1777, 815, 1777],
  ['στην Πλατεία Νικαίας', 'Nikaia Square', 'Παπανδρέου Ανδρ.', -456, 1262, -456, 1262],
  ['στην Πλατεία Αϊβαλιώτη', 'Aivalioti Square', 'Σακουλιέρηδων', -762, -123, -762, -123],
  ['στο Πάρκο Γεωργιάδη', 'Georgiadis Park', 'Δημοκρατίας', 531, 343, 531, 343],
  ['στο Πάρκο Θεοτοκόπουλου', 'El Greco Park', 'Κορωναίου', -3, -170, -3, -170],
  ['στο Πάρκο Ξενία', 'Xenia Park', 'Σοφοκλή Βενιζέλου', -192, -343, -192, -343],
  ['στο Πάρκο Μπαντουβά', 'Mantouva Park', 'Πυράνθου', -529, 603, -529, 603],
  ['στο Πάρκο Ικάρου', 'Ikaros Park', 'Ικάρου', 532, 22, 532, 22],
  ['στο Πάρκο Εθνικής Αντιστάσεως', 'Ethnikis Antistaseos Park', 'Εθνικής Αντιστάσεως', 820, 142, 820, 142],
  ['στο Πάρκο Κεράμου', 'Keramos Park', 'Κεράμου', 2041, -219, 2041, -219],
  ['στο Πάρκο Κυκλοφοριακής Αγωγής', 'the Traffic Education Park', 'Μικράς Ασίας', 3129, -517, 3129, -517],
  // neighbourhoods, from west to east and down to the south
  ['στην Αγία Μαρίνα', 'Agia Marina', 'Γεννηματά Γεωργ.', -3968, 1151, -3968, 1151],
  ['στο Γάζι', 'Gazi', 'Ελευθερίου Βενιζέλου', -4931, 1163, -4931, 1163],
  ['στην Αμμουδάρα', 'Ammoudara', 'Ανδρέα Παπανδρέου', -5050, 363, -5050, 363],
  ['στην παραλία Αμμουδάρας', 'Ammoudara beach', 'Ανδρέα Παπανδρέου', -5900, 410, -5900, 410],
  ['στο Τεχνόπολις', 'Technopolis', 'Πάρου', -5595, 222, -5595, 222],
  ['στα Καμίνια', 'Kaminia', 'Εφόδου', -932, -11, -932, -11],
  ['στους Πατέλες', 'Pateles', 'Γερονυμάκη', 917, 675, 917, 675],
  ['στον Πόρο', 'Poros', 'Ικάρου', 1213, 34, 1213, 34],
  ['στον Μασταμπά', 'Mastabas', 'Ιερολοχιτών', -296, 1584, -296, 1584],
  ['στη Θέρισσο', 'Therissos', 'Στρυμώνος', -1319, 1081, -1319, 1081],
  ['στη Νέα Αλικαρνασσό', 'Nea Alikarnassos', 'Ικάρου', 2181, 40, 2181, 40],
  ['στον Καρτερό', 'Karteros', 'Καρτερού', 2954, 651, 2954, 651],
  ['στη Φιλοθέη', 'Filothei', 'Τεμπονέρα Νικ.', 1941, 1662, 1941, 1662],
  ['στον Άγιο Ιωάννη', 'Agios Ioannis', 'Ερμή', 1848, 2787, 1848, 2787],
  ['στις Μεσαμπελιές', 'Mesampelia', 'Αλεξάνδρου Παπαναστασίου', 843, 2850, 843, 2850],
  ['στα Νέα Αλάτσατα', 'Nea Alatsata', 'Κνωσσού', 1641, 3413, 1641, 3413],
  ['στη Νέα Φορτέτσα', 'Nea Fortetsa', 'Σόλωνος', 1516, 3821, 1516, 3821],
  ['στη Φορτέτσα', 'Fortetsa', 'Σόλωνος', 1441, 4100, 1441, 4100],
  ['στην Παλαιά Φορτέτσα', 'Palea Fortetsa', 'Ναυαρίνου', 1397, 4307, 1397, 4307],
  ['στον Άγιο Σύλλα', 'Agios Syllas', 'Ηράκλειο - Άγιος Σύλλας', 630, 6804, 630, 6804],
];
/** On the map and good for directions, but no cars go there, so nobody asks for them. */
export const SIGHTS = [];
/** Which way things lie, the way people here say it: from the east on, clockwise, in eighths (fares.js where(): east, south-east, south, south-west, west, north-west, north, north-east). */
export const TOWARDS = [
  ['προς Νέα Αλικαρνασσό και το αεροδρόμιο', 'towards Nea Alikarnassos and the airport'],
  ['προς Πατέλες και Καλλιθέα', 'towards Pateles and Kallithea'],
  ['προς Μασταμπά και Κνωσό', 'towards Mastabas and Knossos'],
  ['προς ΠΑΓΝΗ και το Πανεπιστήμιο', 'towards PAGNI and the university'],
  ['προς Αμμουδάρα και Γάζι', 'towards Ammoudara and Gazi'],
  ['προς την παραλιακή και το Τάλος', 'towards the seafront and Talos'],
  ['προς τη θάλασσα', 'towards the sea'],
  ['προς το λιμάνι', 'towards the port'],
];
/** Known to everyone, missing from the map's list of famous places. Only for directions (where a place is, what stands near the cab); destinations are in PLACES, the map's famous list or EXTRA's own POIs below. */
export const EXTRA = [
  // squares, parks and old town corners from the curated Heraklion place survey: [to, English, x, z]
  ['στην Πλατεία Αγίας Αικατερίνης', 'Saint Catherine Square', -194, 141],
  ['στην Πλατεία Αρκαδίου', 'Arkadiou Square', -120, 284],
  ['στην Πλατεία Νεάρχου', 'Nearchou Square', -343, -210],
  ['στην Πλατεία 18 Άγγλων', '18 Anglon Square', 135, -428],
  ['στην Πύλη Βηθλεέμ', 'the Bethlehem Gate', -536, 466],
  ['στην Κρήνη Κορώνη Μαγαρά', 'the Koroni Magara fountain', -975, 1471],
  ['στα ΕΛΤΑ', 'the central post office', -9, 152],
  ['στο ΚΕΠ Πλαστήρα', 'the KEP Plastira office', -628, 287],
  ['στον Παλιό Ζωολογικό Κήπο', 'the Old Zoo area', -156, 798],
  ['στο Πάρκο Προσκόπων', 'Scouts Park', 370, 337],
  ['στο Πάρκο Ανάληψης', 'Analipsi Park', 653, 223],
  ['στο Πάρκο Φιλοθέης', 'Filothei Park', 1912, 1568],
  // schools everybody knows
  ['στο 1ο ΓΕΛ', 'the 1st General Lyceum', 588, 185],
  ['στο 3ο ΓΕΛ', 'the 3rd General Lyceum', 468, 592],
  ['στο Πειραματικό Λύκειο', 'the Experimental Lyceum', -2746, 3110],
  ['στο Ζάνειο', 'the Zaneio School', 1698, 2071],
  ['στο Παγκρήτιο Εκπαιδευτήριο', 'the Pankritio School', 2409, 2666],
  ['στην Πρώην Ακαδημία', 'the former Academy schools', 72, 785],
  // more schools everybody knows
  ['στο 5ο ΓΕΛ', 'the 5th General Lyceum', 834, 1537],
  ['στο 8ο ΓΕΛ', 'the 8th General Lyceum', 1836, 2966],
  ['στο ΓΕΛ Νέας Αλικαρνασσού', 'the Nea Alikarnassos Lyceum', 2139, 137],
  ['στο 10ο ΓΕΛ', 'the 10th General Lyceum', -1587, 1023],
  ['στο Σχολείο Ευρωπαϊκής Παιδείας', 'the School of European Education', -530, -148],
  // sports halls and grounds, parks, the university library
  ['στο Κλειστό Μελίνα Μερκούρη', 'the Melina Merkouri Indoor Hall', 2537, -598],
  ['στο Δημοτικό Γυμναστήριο ΔΑΠΚΗ', 'the DAPKI Municipal Gymnasium', 791, 961],
  ['στο Αθλητικό Κέντρο Φορτέτσας', 'the Fortetsa Sports Centre', 1218, 4711],
  ['στο Γήπεδο ΠΟΑ', 'POA Stadium', 329, 2112],
  ['στη Βιβλιοθήκη του Πανεπιστημίου', 'the University of Crete Library', -4778, 3317],
  ['στο Πάρκο Αγίου Ιωάννη', 'Agios Ioannis Park', 1734, 2637],
  ['στο Πάρκο Γιούρι Γκαγκάριν', 'Yuri Gagarin Park', -1661, -172],
  ['στο Πάρκο Βαρδαξή', 'Vardaxi Park', 2172, -400],
  // civic offices and courts
  ['στο Εφετείο', 'the Court of Appeal', 77, 79],
  ['στο Ειρηνοδικείο', "the Magistrates' Court", 138, 242],
  ['στο ΚΕΠ του Δήμου', 'the KEP office of the City of Heraklion', -241, 597],
  ['στο ΚΕΠ Νέας Αλικαρνασσού', 'the KEP office of Nea Alikarnassos', 2267, -427],
  ['στη Δημοτική Αστυνομία', 'the Municipal Police', -530, -243],
  ['στη Στρατολογία', 'the army recruiting office', 1067, 1258],
  // clinics, a fountain, theatres, cinemas and two old churches
  ['στο Affidea', 'Affidea Medical Centre', 279, 232],
  ['στο Ασκληπιείο Κρήτης', 'Asklipieion Clinic', 196, 218],
  ['στην Κρήνη Πριούλι', 'the Priouli fountain', -360, -149],
  ['στο Θεατράκι του Λάκκου', 'the Lakkos open theatre', -242, 440],
  ['στο Βηθλεέμ', 'the Bethlehem cinema', -465, 545],
  ['στο Βιτσέντζος Κορνάρος', 'the Vitsentzos Kornaros cinema', 352, -192],
  ['στον Μικρό Άγιο Μηνά', 'the small Agios Minas church', -221, 143],
  ['στον Άγιο Κωνσταντίνο', 'Agios Konstantinos church', 419, 1246],
  ['στον Άγιο Γεώργιο, στον Κατσαμπά', 'Agios Georgios church, Katsampas', 1231, 250],
];
