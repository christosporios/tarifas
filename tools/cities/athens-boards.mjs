// Direction signs that stand along the avenues of Athens, read off photographs of 2018 to 2026: tools/boards.mjs finds each its place at the kerb of our streets.
// [x, z (metres, often no better than 15), the compass bearing of whoever reads it, which sort, one text for each panel from the top, or over the lanes from the left].
// Sorts: g over the lanes, p large on two posts, s small on one post; with l after it: on the left, where it stands on the median.
// A panel: its ground (b blue, g green, w white, n brown, y yellow), then its lines, `arrow|Greek|Latin|what is beside it`. Arrows: l, r, u, L and R half left and half right, d the lane below, - none that one could make out.
// Latin that nobody could read is left out: the tool takes it from another sign with the same name, if there is one.
export const READ = [
  // Εθνικής Αντίστασης before Καραθεοδωρή, and Κοκκινοπούλου before Κατεχάκη, where the first word of the Greek could not be read
  [3665, 1124, 263, 's', 'b l|Άλιμος|Alimos; l|Ηλιούπολη|Ilioupoli'],
  [4070, -836, 230, 's', 'b r|Γουδή|Goudi'],
  // Αχαρνών
  [-355, -5718, 165, 'p', 'b l|Ελ. Βενιζέλος|El. Venizelos|air'],
  [-318, -5600, 170, 'p', 'b u|Αγ. Αναργύρων'],
  [-442, -5117, 196, 'p', 'g r|Κόρινθος|Korinthos; r|Πειραιάς|Peiraias'],
  [-464, -5062, 196, 'p', 'g u|Κόρινθος|Korinthos; u|Πειραιάς|Peiraias', 'b l|Κέντρο|Centre'],
  [-562, -4530, 357, 'p', 'b r|Γαλάτσι|Galatsi'],
  [-548, -4083, 270, 'p', 'b u|Κόρινθος|Korinthos; u|Πειραιάς|Peiraias'],
  [-632, -2779, 0, 's', 'b r|Κυψέλη'],
  [-698, -1857, 180, 'p', 'b r|Κόρινθος|Korinthos; r|Πειραιάς|Peiraias; r|Σιδ. Σταθμός|R.R. Station'],
  [-711, -1702, 180, 'p', 'b l|Ομόνοια|Omonoia'],
  // Αγίου Κωνσταντίνου, Ακαδημίας
  [-796, -1005, 281, 'p', 'b l|Πειραιάς|Peiraias'],
  [-1110, -1125, 40, 'p', 'b r|Αεροδρόμιο Ελ. Βενιζέλος|Airport El. Venizelos|air'],
  [266, -130, 190, 's', 'b l|Λ. Κηφισίας|Kifisias Ave.; l|Λ. Μεσογείων|Mesogeion Ave.'],
  [237, -243, 145, 's', 'b l|Κολωνάκι'],
  // Αλεξάνδρας
  [2042, -1292, 104, 'g', 'b d|Ψυχικό; d|Λ. Κηφισίας', 'b d|Γουδή; d|Λ. Μεσογείων'],
  [2092, -1274, 284, 'pl', 'b l|Λυκαβηττός|Lykavittos; l|Κολωνάκι|Kolonaki', 'b l|Έλενα Βενιζέλου'],
  [2303, -1215, 104, 'pl', 'b l|Κηφισιά|Kifisia; l|Ο.Α.Κ.Α.; l|Ψυχικό'],
  [1852, -1349, 284, 's', 'b r|Ελπίς'],
  [430, -1657, 170, 'p', 'b l|Λ. Βουλιαγμένης|Vouliagmenis Ave.; l|Λ. Μεσογείων|Mesogeion Ave.', 'b r|Κέντρο|Centre'],
  // Αμαλίας, Φιλελλήνων
  [-9, 302, 36, 'g', 'b u|Σύνταγμα|Syntagma', 'b u|Ομόνοια|Omonoia', 'b u|Ομόνοια|Omonoia', 'b u|Λ. Βασ. Σοφίας|Vas. Sofias Ave.'],
  [-127, 430, 218, 'p', 'n u|Ακρόπολη|Akropolis; u|Πλάκα|Plaka'],
  [-127, 362, 195, 's', 'n r|Πλάκα|Plaka'],
  // Αθηνάς
  [-662, -611, 180, 's', 'b r|ΔΗΜΟΤΙΚΟ ΠΑΡΚΙΝΓΚ ΒΑΡΒΑΚΕΙΟΥ'],
  // Ιερά Οδός
  [-2095, -617, 117, 'p', 'b r|Λαύριο|Lavrio; r|Πειραιάς|Peiraias; r|Ταύρος', 'b l|Σιδ. Σταθμός|R.R. Station'],
  [-2200, -664, 117, 's', 'b l|Ελ. Βενιζέλος|El. Venizelos|air'],
  [-1586, -412, 297, 'p', 'b r|Εθν. Οδός|Nat. Road|1'],
  [-1612, -392, 200, 'p', 'b r|Πειραιάς|Peiraias'],
  // Υμηττού
  [1997, 423, 234, 'p', 'b r|Κέντρο|Centre'],
  [1697, 629, 233, 'pl', 'b -|Λαύριο|Lavrio; -|Ραφήνα|Rafina; -|Ελ. Βενιζέλος|El. Venizelos|air'],
  [1174, 1015, 234, 's', 'b l|Βύρωνας', 'n l|Θέατρο Βράχων'],
  [620, 1420, 55, 'p', 'b l|Μετς; l|Παναθηναϊκό Στάδιο|Panathinaiko Stadium'],
  [367, 1586, 208, 'p', 'n r|Ακρόπολη|Akropoli', 'b r|Κέντρο|Centre'],
  // Ιπποκράτους
  [1157, -1490, 98, 'p', 'b r|Κέντρο|Centre', 'b r|Λυκαβηττός|Lykavittos'],
  [1032, -1400, 148, 's', 'w u|Λυκαβηττός; u|Κολωνάκι'],
  [852, -1308, 238, 's', 'w l|Κέντρο|Center'],
  // Ηρώων Πολυτεχνείου
  [-8223, 4319, 240, 'p', 'n l|Ζέα|Zea; l|Ναυτικό Μουσείο|Maritime Museum', 'w l|Μεταξά|Metaxa'],
  [-7901, 3867, 215, 'p', 'n u|Ναυτικό Ελλάδος|Hellenic Maritime; u|Ζέα|Zea; u|Αρχαιολογικό|Archaeological'],
  [-8098, 4159, 215, 'p', 'n l|Αρχαιολογικό Μουσείο|Archaeological Museum'],
  // Καλλιρρόης
  [-910, 1498, 253, 'g', 'b d|Λ. Συγγρού|Syngrou Ave.', 'b d|Οδ. Πειραιώς|Peiraios Str.; d|Καλλιθέα|Kallithea', 'b d|Καλλιθέα|Kallithea'],
  [-1085, 1592, 267, 'g', 'b d|Οδ. Πειραιώς; d|Καλλιθέα', 'b d|Καλλιθέα'],
  [-455, 1135, 233, 'p', 'b -|Λ. Κηφισίας|Kifisias Ave.', 'b -|Λ. Μεσογείων|Mesogeion Ave.', 'b l|Παγκράτι|Pagkrati'],
  [-247, 941, 233, 's', 'n r|Ακρόπολη|Akropoli'],
  // Κηφισίας
  [3303, -2825, 40, 'g', 'b d|Κηφισιά', 'b d|Κηφισιά', 'b d|Ψυχικό; d|Ν. Ψυχικό'],
  [3237, -2715, 40, 's', 'b r|Ν. Ψυχικό'],
  [3022, -2510, 210, 'p', 'b l|Άλιμος; l|Καισαριανή; l|Ζωγράφου'],
  [2885, -2080, 40, 'p', 'b u|Ελ. Βενιζέλος|El. Venizelos|air'],
  [2375, -1310, 240, 'p', 'b r|Ομόνοια|Omonia', 'b r|Σιδ. Σταθμοί|R/R Stations', 'b r|Πάρνηθα|Parnitha'],
  // Λιοσίων
  [-1322, -4242, 285, 'p', 'g l|Κόρινθος|Korinthos; l|Πειραιάς|Peiraias', 'b l|Άγ. Ανάργυροι'],
  [-1326, -4246, 180, 's', 'g l|Λαμία|Lamia'],
  [-1301, -4172, 0, 'pl', 'g -|Λαμία|Lamia'],
  [-1199, -3827, 0, 's', 'b r|ΚΤΕΛ'],
  [-1120, -2276, 159, 's', 'b R|Σιδ. Σταθμός|R.R. Station'],
  [-1111, -2247, 159, 'p', 'b l|Οδ. Πατησίων|Patision Str.; l|Οδ. Αχαρνών|Acharnon Str.'],
  [-1008, -1868, 167, 'p', 'b r|Κόρινθος|Korinthos; r|Πειραιάς|Peiraias'],
  [-943, -1661, 339, 's', 'b r|Ελ. Βενιζέλος|El. Venizelos|air'],
  // Μεσογείων
  [5030, -3063, 230, 'p', 'b -|ΔΗΜΟΣ ΦΙΛΟΘΕΗΣ ΨΥΧΙΚΟΥ', 'b -|ΔΗΜΟΤΙΚΗ ΚΟΙΝΟΤΗΤΑ ΝΕΟΥ ΨΥΧΙΚΟΥ'],
  [4995, -3018, 50, 'p', 'b l|Ν. Ψυχικό; l|Χαλάνδρι'],
  [5025, -3030, 50, 's', 'b -|ΔΗΜΟΣ ΠΑΠΑΓΟΥ ΧΟΛΑΡΓΟΥ'],
  [4335, -2575, 50, 'p', 'b -|ΔΗΜΟΣ ΠΑΠΑΓΟΥ ΧΟΛΑΡΓΟΥ', 'b r|ΠΑΠΑΓΟΥ'],
  [3815, -2168, 50, 'p', 'b r|Σωτηρία'],
  [2851, -1412, 312, 'p', 'b r|Λαύριο|Lavrio; r|Ραφήνα|Rafina'],
  [2818, -1400, 242, 'g', 'b d|Παγκράτι; d|Γουδή|Goudi', 'b d|Λ. Βασ. Σοφίας; d|Κέντρο|Centre', 'b d|Λ. Αλεξάνδρας; d|Οδ. Πατησίων'],
  [2446, -1152, 262, 'p', 'b l|Λ. Αλεξάνδρας|Alexandras Av.; l|Λ. Βασ. Σοφίας|Vas. Sofias Av.'],
  [2398, -1116, 64, 'g', 'b d|Λ. Αλεξάνδρας', 'b d|Ραφήνα|Rafina', 'b d|Ελ. Βενιζέλος|El. Venizelos', 'b d|Αγ. Παρασκευή; d|Χολαργός', 'b d|Γουδί|Goudi'],
  // Olof Palme, Παπάγου
  [2250, 62, 208, 'p', 'b l|Λ. Βουλιαγμένης|Vouliagmenis Ave.; l|Καισαριανή|Kaisariani'],
  [2476, -468, 200, 'p', 'b r|Λ. Βουλιαγμένης|Vouliagmenis Ave.'],
  [3268, -214, 108, 's', 'b r|ΔΗΜΑΡΧΕΙΟ'],
  // Πατησίων
  [120, -5309, 180, 'p', 'b l|Λ. Ηρακλείου|Irakleiou Ave.; l|Γαλάτσι|Galatsi'],
  [52, -4908, 180, 'p', 'g r|Κόρινθος|Korinthos'],
  [45, -4512, 180, 'p', 'b r|Παμμακάριστος', 'b r|Οδ. Αχαρνών'],
  [64, -4418, 0, 'p', 'b u|Λαμία|Lamia'],
  [33, -4176, 180, 'p', 'b r|Κόρινθος|Korinthos; r|Πειραιάς|Pireas'],
  [48, -4125, 0, 's', 'b l|Παμμακάριστος'],
  [-117, -2725, 190, 's', 'b L|Γαλάτσι|Galatsi; L|Κυψέλη'],
  [-305, -1750, 11, 'p', 'b r|Λ. Βουλιαγμένης|Vouliagmenis Ave.; r|Λ. Μεσογείων|Mesogeion Ave.; r|Λ. Κηφισίας|Kifisias Ave.'],
  [-308, -1855, 191, 'p', 'b l|Λ. Βουλιαγμένης; l|Λ. Μεσογείων|Mesogeion Ave.; l|Λ. Κηφισίας'],
  [-300, -1840, 191, 'pl', 'b u|Πειραιάς|Piraeus; u|Ομόνοια|Omonia'],
  // Πειραιώς
  [-5668, 2430, 246, 's', 'w -|ΔΗΜΟΣ ΝΙΚΑΙΑΣ - ΑΓ. Ι. ΡΕΝΤΗ'],
  [-5175, 2222, 246, 'p', 'g r|Λαμία|Lamia'],
  [-4330, 1893, 66, 'p', 'b l|Λαχαναγορά'],
  [-3153, 797, 51, 'p', 'b r|Λ. Βουλιαγμένης|Vouliagmenis Ave.; r|Λ. Συγγρού|Syngrou Ave.', 'b r|Ελ. Βενιζέλος|El. Venizelos|air'],
  [-3160, 803, 55, 's', 'b r|Λαύριο|Lavrio; r|Ραφήνα|Rafina'],
  [-3336, 909, 145, 's', 'b u|Αθήνα; -|Νίκαια'],
  [-2383, 236, 50, 's', 'b l|Οδ. Π. Ράλλη; l|Νίκαια|Nikaia'],
  [-2357, 173, 230, 's', 'b r|Οδ. Π. Ράλλη; r|Νίκαια|Nikaia'],
  // Ποσειδώνος
  [-2496, 6696, 137, 'p', 'n u|Δημοτικό Κολυμβητήριο; l|Θεατρική Σκηνή "Κάρολος Κουν"', 'w l|Δημαρχείο|Town Hall; l|Π.Ε.Δ.Υ. (Ι.Κ.Α.)'],
  [-2242, 6992, 157, 'p', 'n r|Δημοτικό Κολυμβητήριο', 'w r|Ναυτ. Όμιλος Καλαμακίου; u|Μικρό Λιμανάκι'],
  [-1684, 7489, 140, 'g', 'b d|Ελ. Βενιζέλος|El. Venizelos; d|Λαύριο|Lavrio; d|Γλυφάδα|Glyfada', 'b d|Ο.Α.Κ.Α.; d|Λ. Βουλιαγμένης|Vouliagmenis Av.; d|Αργυρούπολη'],
  [-1484, 7716, 320, 'p', 'b r|Ο.Α.Κ.Α.; r|Λ. Βουλιαγμένης|Vouliagmenis Av.; r|Αργυρούπολη'],
  // Γ΄ Σεπτεμβρίου, Σόλωνος, Σταδίου
  [-450, -1758, 11, 'p', 'b l|Κόρινθος; l|Λαμία; l|οδ. Αχαρνών; l|οδ. Λιοσίων'],
  [-512, -1430, 11, 's', 'b r|Μουσείο|Museum; r|οδ. Πατησίων; r|Πατήσια'],
  [-204, -1142, 326, 'p', 'b u|Πάρνηθα|Parnitha', 'b u|Θεσσαλονίκη|Thessaloniki; u|Πάτρα|Patra', 'b u|Πατησίων|Patision', 'b r|Εξάρχεια|Exarhia'],
  [-487, -824, 203, 'p', 'b l|Σύνταγμα'],
  // Συγγρού
  [-1410, 1920, 46, 'g', 'b u|Αθήνα|Athina', 'b u|Αθήνα|Athina', 'b u|Αθήνα|Athina', 'b u|Νέος Κόσμος|Neos Kosmos'],
  [-1112, 1622, 43, 'g', 'b u|Κέντρο|Center', 'b u|Κέντρο|Center', 'b u|Κέντρο|Center'],
  [-1006, 1518, 222, 'g', 'b u|Πειραιάς', 'b u|Πειραιάς', 'b u|Νέος Κόσμος; u|Οδ. Πειραιώς; u|Καλλιθέα'],
  [-378, 885, 222, 's', 'n r|Μουσείο Ακρόπολης|Acropolis Museum'],
  // Θησέως
  [-2345, 1697, 233, 'p', 'n r|Κάτεργο οδού Μπιζανίου'],
  [-2948, 2233, 49, 's', 'b u|Αθήνα|Athina'],
  [-3800, 2850, 228, 'p', 'y r|Πειραιάς; r|Μοσχάτο; r|Καλλιθέα'],
  [-4389, 3610, 215, 'p', 'b l|Γλυφάδα|Glyfada'],
  // Βασιλέως Κωνσταντίνου. The first two are one: too high for two posts of ours
  [590, 512, 50, 'p', 'b l|Πειραιάς|Peiraias; l|Λ. Συγγρού|Syngrou Ave.', 'n l|Ακρόπολη|Akropoli'],
  [590, 512, 50, 'p', 'y -|Βασ. Όλγας; -|Μόνο Για Λεωφορεία', 'b r|Σύνταγμα|Syntagma', 'n r|Πλάκα|Plaka'],
  [575, 545, 50, 'p', 'b u|Λ. Κηφισίας|Kifisias Ave.; u|Λ. Μεσογείων|Mesogeion Ave.'],
  [698, 412, 50, 'p', 'b l|Λυκαβηττός|Lykavittos; l|Κολωνάκι'],
  [815, 318, 230, 'p', 'b u|Πειραιάς|Peiraias; u|Λ. Συγγρού|Syngrou Ave.; u|Λ. Βουλιαγμένης|Vouliagmenis Ave.'],
  [1035, 135, 230, 'p', 'y -|Βασ. Όλγας; -|Μόνο Για Λεωφορεία', 'n r|Πλάκα|Plaka', 'b r|Σύνταγμα|Syntagma'],
  [1095, 80, 50, 'p', 'b r|Λ. Μεσογείων|Mesogeion Ave.'],
  [510, 612, 50, 's', 'b r|Ταχυδρομικό Φιλοτελικό Μουσείο|Postal & Philatelic Museum'],
  // Βασιλίσσης Σοφίας
  [2290, -1151, 211, 'g', 'b d|Λ. Μεσογείων|Mesogeion Av.', 'b d|Γουδή|Goudi', 'b d|Λ. Συγγρού|Syngrou Av.', 'b d|Λ. Βουλιαγμένης|Vouliagmenis Av.', 'b d|Σύνταγμα|Syntagma'],
  [2215, -1030, 35, 'p', 'b r|Αγ. Παρασκευή; r|Χολαργός; r|Λ. Αλεξάνδρας', 'b r|Ελ. Βενιζέλος|El. Venizelos|air'],
  [2150, -960, 35, 'p', 'b u|Αεροδρόμιο Ελ. Βενιζέλος|Airport El. Venizelos|air'],
  [2140, -945, 35, 's', 'b u|ΝΟΣΟΚΟΜΕΙΟ ΕΡΥΘΡΟΥ ΣΤΑΥΡΟΥ'],
  [1810, -590, 45, 'p', 'b L|Λ. Αλεξάνδρας|Alexandras Ave.'],
  [1405, -180, 45, 'p', 'b u|Λ. Κηφισίας|Kifisias Ave.; u|Λ. Μεσογείων|Mesogeion Ave.'],
  [1335, -135, 225, 'p', 'n r|Πλάκα|Plaka', 'b r|Σύνταγμα|Syntagma'],
  [1225, -105, 85, 'p', 'b r|Πειραιάς|Peiraias; r|Λ. Βουλιαγμένης|Vouliagmenis Ave.'],
  [935, -30, 75, 'p', 'b r|Λ. Βουλιαγμένης|Vouliagmenis Ave.; r|Παναθηναϊκό Στάδιο|Panathinaiko Stadio; r|Παγκράτι|Pagrati'],
  [465, -5, 80, 'p', 'b u|Ελ. Βενιζέλος|El. Venizelos|air'],
  // Βουλιαγμένης
  [-32, 1903, 163, 'p', 'b l|Λαύριο|Lavrio; l|Ραφήνα|Rafina; l|Αεροδρόμιο Ελ. Βενιζέλος|El. Venizelos|air'],
];
