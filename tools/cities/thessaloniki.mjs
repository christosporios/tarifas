// Thessaloniki, for the tools that make its map: what no map data says, and what this city has that others do not. What each of these is: athens.mjs.
import * as G from '../geo.mjs';

const inside = (ring) => (x, z) => G.pointInRing(x, z, ring);
/** Inside the walls, above Ολυμπιάδος: what the fire of 1917 left. */
const upper = inside([[130, -1250], [420, -1060], [700, -890], [980, -640], [1240, -430], [1430, -430], [1560, -700], [1650, -900], [1900, -1220], [1830, -1420], [1650, -1400], [1330, -1230], [1050, -1400], [640, -1480], [300, -1420]]);
/** The old oil market by the port, and the streets round the covered markets. */
const ladadika = inside([[-430, -330], [-330, -420], [-215, -350], [-190, -240], [-300, -190], [-440, -250]]);
/** Villas with gardens. */
const panorama = inside([[6300, 3900], [7000, 3300], [8500, 3300], [8500, 5800], [6900, 5800], [6300, 5100]]);

/** How many floors a block of flats has, in quarters of a floor (0 to z), a letter for each square of 250 m. From the houses whose floors OpenStreetMap knows and the
    heights of the Copernicus surface model (GLO-30, © DLR/Airbus, provided under COPERNICUS by the EU and ESA), made wider apart again, since such a guess comes out too even. */
const FLOORS = `
958llgd778accb9ada88bbdggebddbabcdca99adjggggedfecbaaaa
57di8fe7bb9afgddghc9cdeegece65ab9aheba8bghieffcaaaaaaaa
edf84da8aab9bdecefebceeehge9444867jgdc9ceihca9aa67aaaaa
ied76a87aaabbcgbdijdbcfggebfa45866iideccdeh966ba6599999
mhe96db69deghhgfdingachhhjdcb8887akiadcbb95656996579999
cgd78dfcadffihgifelicdefijdb99888behaab9abaaf7778999999
baba9cdddfdfiffgfdhebeefbaacb979baegacc8ced9d888ddd9999
acabbdfjikijlklimifddigc99a9dcacdbcbcda8ehf9545addb8888
dldddehjkjiiklnklmgfekfbgjcaddee9baahc9c998b54544677777
cfdgfgilmjjijlpommgfjlfdeiba8adc7aacjdba9a7a87844467777
9bekkjimlhgjiillljggjkihhgcc89cb8ed7acb9dhc887654457777
cbbgkilkieghhihjjifkgcfnjiddbcb97efda4aeejea99665567777
cca9efmlkefiiighhfknieklkkhcbgjbajjkgdhfedcdda655567777
ebbbaclnleeiiggghjlkfehgilfefkqjdomjmiojjeffea444577777
gdecadfiiegjhdfllomigffgklifnzrnfdjfhilppjiga9444888778
eddaaehhklmmjhmnknlkjhimikmkptphcgmffhhomlha99979a99999
acgmedihkomlmkqnomiqnlgjojmrmkmfbntpiegjgfebbdccbcba999
ecggfeeedmnjioolnmgkmroklniiiijecuupkhjiihhgiimrlda9977
cbdda9bedfkihjmlklijmpqnpljmnttpktqmjhjkhgeeebqwwh77777
dcda748eeefdfgjlllkjloqnoprtywroliisupjhedfd89mtoc88987
e987447aghedmklomnlnrvvnnponqpkkkiiquuidcccedbgcagaaaa8
da54488dhgimskirtpnonmnikjihhkgmmiiouudddcbebelffieb9ea
8774488ccehjldfotnqnttkgggffkkgopiinurddddcbahliiimhceh
4474488779bcghfdhfrsvxtpkjhkwt8affgfigedddddcilhdgjidef
44566a977ce46cdadeuzpvxwunhjwrba9dhhgeeeeefiijjhgihefd8
77977ab77fi445a8enuqoprxwtfeknc999fgghedefijighgdbabbb9
cba779bbade54444fqmmtvxzysiouple99ahjjjffhijjhiie8677ac
cba879bbaaab9444eeeivzzzzxhlnmni999bdjjjgijjhgiia757ebd
cba889aaaaabcccfkeeezzzzzwegmihine766ajhgghhgfeb7747cad
cba989aaaaabccdgmlimzzzzuldfhfdejic666ihigeefecb98469ad
cba988aaaaabccejmoszzytpjgdhjiilmmi666jkigeccbbbaa9aaa8
cba988aaaaabcdgknqxzzxorzyrpnlpmljg97fkljgdcbbaaa879a94
baa988aaaaabcehlouyywwpozzvpllooqnoiddeffd767aaa7666867
caa988aaaaaacfjnsuqprte6coornmklnmolk9947c8668bc66667cd
baa989aaaaabdgjlkhhijkgdjsqtspolklnkmegadcb655bc86668bd
baa989aaaaacefgghhiijjcdoxsvsomllnpopnpmkcb9445cc878ba9
baa989aaaaabefhhhiiijgabknorsoighoopplljj868447eccccb66
baa989aaaabfijjjjjjjjgaclmoqmnmggnlmnhkjh79b7ajhdccc966
aaa989abbefhkmmmmmllll6dsrrsqqolkmmnlgjkiehfdegefecba66
aaa99bcehijiijmppqqrro9dpnqstsoniimjghihhebbaacgmjdddcc
aaaaceghiiijjiilpstuurlrvqurrrqpnhhgfeggfeabbbcjnccddij
bbcdfggghhiiijjiikptutruywusutnmmjjjfefgcdeeccedcbabaej
cddefffggghiiijjiiilpssorwtoqpljklnighgffhhbceeb9b84aci
ddeeeeeffggghiiijijjliklnopopokffikghgfcbdebdhgeebaeiif
dddeeeeeeeffgghiijjjhhkpmjlonkhefigcbcdcccceffgilkolhge
ddddddeeeeeeefggiijhfjjmkmnrojigffe98858babdddeijejkddd
dddddddddddeeeeefhhihkminrvzrmidbcba66679bbbabeggafkhff
ddddddddddddddddehihinklpssrhmlddbdb788779a99dgfbbemnid
dddddddddddddddddkmidhmllmmjhopcc9a9ab989aaedfgfdfglifh
dddddddddddddddddghebcjkjmrkhjlhdaa8599aabeigfffhigfc9e
eeeedddddddddddddcccdfmlmmqjfhhfmgaaa9679ahihhhgkkgadda
ddddddddddddddcccccddemlmjhedeeegg99ba9667eifghjkfeeehf
ddddddddddddccddddcdccgomkhhghfeccbdccfb78eiiffmgbbeijj
dddddddddccdddddddcda56kjiimjjihgacb8bfha8dfffjkc89diii
dddddddcdddddddddcdde54dbelmhghghaccbceec998abffda9acb6
dddddddddddddddccddeijd9chjjgcdfdbcecbdfjcb7679bbaa8555
ddcdddddddddddccdddgihffefhidbbbabcdccgkfcb875778964445
ddddddddddddcccdddehgffgfffcafbabeec86ceed9888777844644
ddddddddddcccccdddfeeeggge87ae8adcbaaad46daa98a97876744
dddddddddcccccdddddeegggff97b977bdc8ceg45679999b9977675
ddddddddcccccdddddeegggffedcb744addadbb7677ca9abaa65477
ddddddccccccdddddeffgfffeddcbc64cddc9889644bcaabdb87977
dddddccccccdddddeffffffeedcbbccccbbfd784579ab9ddfe97589
ccddccccccdddddeffffffeeddcbcccc967em98449aa88cfefa6569
ccccccdeedcdddeeffffffeeddccbaa89999d98467658adeeid7786
ccccccdeggdbabcefffffeeedba8765488559586446678effiea9a9
cccccccefgfca9889abbbbbba76554444444a9467b5457deeeecb54
dccccccdfgfdba98876666676555444444467a798844b7accdcbc44
ddcccccdeggeba988776666665555444444448899ed8a9cbacc9c88
ddccccccefhfdaa98876666666555554444468579bd8988978d87bc
dddcccccdfhgeba9888766666666665666cca655447484764454689
ddddccccdeghfca9988766666666645665aca566557896544446756
ddddcccccdfhgdba98887666666664466576445866579954444dd76
dddddccccdfhheca99887665666778576478b46b9865aa64444acab
ddddddcccceghfda9988876555677988749gj68c956659864444667
ddddddccccdfhgeb999887766547788ac56nd59c9858bb744844444
dddddddcccdfhhfca998887764479889646k84668958d7444864444
ddddddddcccegigdb99888777445677444444466444484444954444
ddddddddcccdfihec86578777444444444449966478464444444444
dddddddddccdfhifd9778877644446754444aa84479444444444444
ddddddddddccegihec9998444444477664446744444444444444444
dddddddddddcdgijfedb44444444444445448854444449744444444`.trim().split('\n');
const story = (i, j) => parseInt(FLOORS[Math.min(Math.max(j, 0), FLOORS.length - 1)][Math.min(Math.max(i, 0), FLOORS[0].length - 1)], 36) / 4;
/** The four squares round a place, mixed. */
function levels(x, z) {
  const u = (x - G.X0) / G.CHUNK - 0.5, v = (z - G.Z0) / G.CHUNK - 0.5, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j;
  const n = (story(i, j) * (1 - a) + story(i + 1, j) * a) * (1 - b) + (story(i, j + 1) * (1 - a) + story(i + 1, j + 1) * a) * b;
  return panorama(x, z) ? Math.min(n, 2.6) : n;
}

/** Metres in the world as the latitude and longitude that `famous` takes. */
const at = (x, z) => [G.toLat(z), G.toLon(x)];

export default {
  unbuilt: /^(Λευκός Πύργος|Αψίδα Γαλερίου \(Καμάρα\))$/,
  old: (cx, cz) => upper(cx, cz) || ladadika(cx, cz),
  grand: (name, area, cx, cz, style, r) => (/Electra Palace|Ολύμπιον|Μέγαρο Λόγγου|Ιονική|Εθνική Τράπεζα|Τράπεζα της Ελλάδος/.test(name) && area > 150) || ((style === 0 || style === 2) && area > 240 && cz > -520 && cz < 420 && cx > -420 && cx < 760 && r > 0.84),
  low: () => false,
  levels,
  land() {},
  mounds: [],
  peaks: [['Επταπύργιο', ...at(1810, -1300)], ['Άγιος Δημήτριος', ...at(618, -681)], ['Τούμπα', ...at(3100, 2100)], ['Πανόραμα', ...at(7600, 4900)], ['Σέιχ Σου', ...at(3700, 0)]],
  // the same places, said the same way, as `places` in src/cities/thessaloniki/talk.js
  famous: [
    ['Λευκός Πύργος', '', 'στον Λευκό Πύργο', 'the White Tower'],
    ['Πλατεία Αριστοτέλους', '', 'στην Αριστοτέλους', 'Aristotelous Square', at(20, 20)],
    ['Αψίδα Γαλερίου (Καμάρα)', '', 'στην Καμάρα', 'the Arch of Galerius'],
    ['Ροτόντα', '', 'στη Ροτόντα', 'the Rotunda', at(1038, -88)],
    ['Ιερός Ναός Αγίου Δημητρίου', '', 'στον Άγιο Δημήτριο', 'Agios Dimitrios church'],
    ['Αγία Σοφία', '', 'στην Αγία Σοφία', 'Agia Sofia church', at(547, -23)],
    ['Πλατεία Μοριχόβου', '', 'στα Λαδάδικα', 'Ladadika', at(-327, -321)],
    ['Επιβατικός Σταθμός', '', 'στο λιμάνι', 'the port', at(-470, -180), at(-420, -270)],
    ['Νέος Σιδηροδρομικός Σταθμός', 'station', 'στον Σταθμό, στα τρένα', 'the railway station'],
    ['Υπεραστικός Σταθμός ΚΤΕΛ Μακεδονία', '', 'στα ΚΤΕΛ Μακεδονία', 'the Macedonia bus station'],
    ['Κεντρική Είσοδος ΔΕΘ', '', 'στη ΔΕΘ', 'the International Fair', at(1090, 260)],
    ['Αριστοτέλειο Πανεπιστήμιο', '', 'στο Αριστοτέλειο', 'the Aristotle University'],
    ['Πύργος Αλύσεως', '', 'στα Κάστρα', 'the old walls'],
    ['Ομπρέλες', '', 'στις Ομπρέλες, στην παραλία', 'the Umbrellas', at(909, 1178)],
    ['Αγορά Μοδιάνο', '', 'στο Μοδιάνο', 'Modiano Market'],
    ['Καπάνι (Αγορά Βλάλη)', '', 'στο Καπάνι', 'Kapani Market'],
    ['Μπιτ Παζάρ', '', 'στο Μπιτ Παζάρ', 'Bit Bazaar'],
    ['Πλατεία Ναυαρίνου', '', 'στη Ναυαρίνου', 'Navarinou Square'],
    ['Πλατεία Δημοκρατίας', '', 'στον Βαρδάρη', 'Vardaris Square', at(-412, -894)],
    ['Τσιμισκή με Αγίας Σοφίας', '', 'στην Τσιμισκή', 'Tsimiski', at(400, 100)],
    ['Αθλητικό κέντρο ΧΑΝΘ "Μίμης Τσικίνας"', '', 'στη ΧΑΝΘ', 'the YMCA'],
    ['Πλατεία Συντριβανίου', '', 'στο Συντριβάνι', 'Syntrivani Square'],
    ['Μέγαρο Λόγγου', '', 'στο Κόκκινο Σπίτι', 'the Red House'],
    ['Μπέη Χαμάμ', '', 'στα λουτρά Παράδεισος, στην Εγνατία', 'the Bey Hamam'],
    ['Ρωμαϊκή Αγορά', '', 'στην Αρχαία Αγορά', 'the Roman Forum'],
    ['Μητροπολιτικός Ναός Αγίου Γρηγορίου Παλαμά', '', 'στη Μητρόπολη', 'the Cathedral'],
    ['Ιερός Ναός Παναγίας Αχειροποιήτου', '', 'στην Αχειροποίητο', 'Acheiropoietos church'],
    ['Παναγία Χαλκέων', '', 'στην Παναγία Χαλκέων', 'Panagia Chalkeon church'],
    ['Αρχαιολογικό Μουσείο Θεσσαλονίκης', 'museum', 'στο Αρχαιολογικό Μουσείο', 'the Archaeological Museum'],
    ['Μουσείο Βυζαντινού Πολιτισμού', 'museum', 'στο Βυζαντινό Μουσείο', 'the Museum of Byzantine Culture'],
    ['Μέγαρο Μουσικής', '', 'στο Μέγαρο Μουσικής', 'the Concert Hall', at(649, 3805)],
    ['Κρατικό Θέατρο Βορείου Ελλάδος', '', 'στο Κρατικό Θέατρο', 'the National Theatre of Northern Greece'],
    ['Βασιλικό Θέατρο', '', 'στο Βασιλικό Θέατρο', 'the Royal Theatre'],
    ['Ολύμπιον', '', 'στο Ολύμπιον', 'the Olympion cinema'],
    ['Μύλος', '', 'στον Μύλο', 'Mylos', at(-1850, -1160)],
    ['Βίλκα', '', 'στη Βίλκα', 'Vilka', at(-1560, -1190)],
    ['ΦΙΞ', '', 'στο ΦΙΞ', 'the old FIX brewery', at(-1050, -900)],
    ['Βίλα Αλλατίνι', '', 'στη Βίλα Αλλατίνι', 'Villa Allatini', at(1390, 4540)],
    ['Casa Bianca', '', 'στην Κάζα Μπιάνκα', 'Casa Bianca', at(1273, 3999)],
    ['Θέατρο Δάσους', '', 'στο Θέατρο Δάσους', 'the Forest Theatre'],
    ['Πανεπιστημιακό Νοσοκομείο ΑΧΕΠΑ', '', 'στο ΑΧΕΠΑ', 'AHEPA Hospital'],
    ['Γενικό Νοσοκομείο Θεσσαλονίκης "Ιπποκράτειο"', '', 'στο Ιπποκράτειο', 'Ippokrateio Hospital'],
    ['Θεαγένειο Αντικαρκινικό Νοσοκομείο Θεσσαλονίκης', '', 'στο Θεαγένειο', 'Theageneio Hospital'],
    ['Νοσοκομείο Γεώργιος Γεννηματάς', '', 'στο Γεννηματάς', 'Gennimatas Hospital'],
    ['Γενικό Νοσοκομείο Παπαγεωργίου', '', 'στο Παπαγεωργίου', 'Papageorgiou Hospital'],
    ['424 Γενικό Στρατιωτικό Νοσοκομείο Εκπαιδεύσεως', '', 'στο 424', 'the 424 Military Hospital'],
    ['Δικαστικό Μέγαρο Θεσσαλονίκης', '', 'στα Δικαστήρια', 'the Courthouse'],
    ['Δημαρχείο Θεσσαλονίκης', '', 'στο Δημαρχείο', 'the City Hall'],
    ['Διοικητήριο', '', 'στο Διοικητήριο', 'the Government House', at(327, -931)],
    ['Πανεπιστήμιο Μακεδονίας', '', 'στο Πανεπιστήμιο Μακεδονίας', 'the University of Macedonia'],
    ['Στάδιο Τούμπας', '', 'στην Τούμπα, στο γήπεδο', 'Toumba Stadium', at(2680, 2080)],
    ['Γήπεδο Χαριλάου "Κλεάνθης Βικελίδης"', '', 'στο γήπεδο του Άρη', 'the Aris stadium'],
    ['Εθνικό Καυτατζόγλειο Στάδιο', '', 'στο Καυτανζόγλειο', 'Kaftanzoglio Stadium'],
    ['Αλεξάνδρειο Μέλαθρο', '', 'στο Παλέ ντε Σπορ', 'the Palais des Sports'],
    ['Επταπύργιο', '', 'στο Γεντί Κουλέ', 'Yedi Kule'],
    ['Καθολικό Βλατάδων', '', 'στη Μονή Βλατάδων', 'Vlatadon Monastery'],
    ['Πλατεία Τερψιθέας', '', 'στην πλατεία Τερψιθέας', 'Terpsithea Square', at(815, -1053)],
    ['Κήποι του Πασά', '', 'στον Κήπο του Πασά', "the Pasha's Garden"],
    ['Πλατεία Χαριλάου', '', 'στου Χαριλάου', 'Charilaou'],
    ['Ντεπώ', '', 'στο Ντεπώ', 'Depot', at(1230, 4080)],
    ['Ποσειδώνιο Κολυμβητήριο', '', 'στο Ποσειδώνιο', 'the Poseidonio sports centre'],
    ['Πλατεία Σκρα', '', 'στην πλατεία Σκρα, στην Καλαμαριά', 'Skra Square', at(652, 6243)],
    ['Μαρίνα Θεσ/νίκης', '', 'στην Αρετσού', 'Aretsou', at(700, 6480)],
    ['Νέα Κρήνη', 'station', 'στη Νέα Κρήνη', 'Nea Krini', at(1500, 6950)],
    ['Παλατάκι (Κυβερνείο)', '', 'στο Παλατάκι, στο Καραμπουρνάκι', 'the Palataki'],
    ['Αερολιμένας Μακεδονία', '', 'στο αεροδρόμιο', 'the airport', at(2960, 12330)],
  ],
  tall: /^(Λεωφόρος Στρατού|Στρατού|Εθνικής Αμύνης|Βασιλέως Γεωργίου Α΄?|Βασιλίσσης Όλγας|Μεγάλου Αλεξάνδρου|Δεσπεραί|Ανθέων|Αγγελάκη|Τρίτης Σεπτεμβρίου|Γ' Σεπτεμβρίου)$/,
  buses: 'ΟΑΣΘ',
  metro: {
    // One trunk, and since 27 August 2026 the branch to Καλαμαριά: line 2
    lines: Object.fromEntries([
      ...['Νέος Σιδηροδρομικός Σταθμός', 'Δημοκρατίας', 'Βενιζέλου', 'Αγίας Σοφίας', 'Σιντριβάνι', 'Πανεπιστήμιο', 'Παπάφη', 'Ευκλείδης', 'Φλέμινγκ', 'Ανάληψη', '25ης Μαρτίου'].map((name) => [name, [1, 2]]),
      ...['Νομαρχία', 'Καλαμαριά', 'Αρετσού', 'Νέα Κρήνη', 'Μίκρα'].map((name) => [name, [2]]),
    ]),
    line: [1],
    latin: {},
    short: { 'Νέος Σιδηροδρομικός Σταθμός': 'Ν. Σ. Σταθμός' },
    old: new Set(),
    house: new Set(),
    posts: [],
    open: {},
  },
  signs: {
    places: {
      centre: ['Κέντρο', 'Centre', 22.9440, 40.6335, /^(Θεσσαλον[ίι]κη.*(Κ[έε]ντρο)?|Κ[έε]ντρο)$/i], airport: ['Αεροδρόμιο', 'Airport', 22.9760, 40.5210, /Αεροδρ|^Μακεδον[ίι]α$/i],
      athens: ['Αθήνα', 'Athina', 22.7300, 40.6200, /^Αθ[ήη]να/i], katerini: ['Κατερίνη', 'Katerini', 22.7300, 40.6200, /^Κατερ[ίι]νη/i], edessa: ['Έδεσσα', 'Edessa', 22.7200, 40.6900, /^[ΈΕ]δεσσα/i],
      serres: ['Σέρρες', 'Serres', 22.9800, 40.7700, /^Σ[έε]ρρες/i], kilkis: ['Κιλκίς', 'Kilkis', 22.9000, 40.7700, /^Κιλκ[ίι]ς/i], kavala: ['Καβάλα', 'Kavala', 23.0600, 40.7600, /^Καβ[άα]λα/i],
      chalkidiki: ['Χαλκιδική', 'Chalkidiki', 23.0700, 40.4700, /^Χαλκιδικ[ήη]/i], moudania: ['Ν. Μουδανιά', 'N. Moudania', 23.0600, 40.4600, /Μουδανι[άα]/i], polygyros: ['Πολύγυρος', 'Polygyros', 23.1000, 40.5200, /^Πολ[ύυ]γυρος/i],
      evosmos: ['Εύοσμος', 'Evosmos', 22.9080, 40.6690, /Ε[ύυ]οσμος/i], evkarpia: ['Ευκαρπία', 'Efkarpia', 22.9480, 40.6830, /^Ευκαρπ[ίι]α/i], polichni: ['Πολίχνη', 'Polichni', 22.9480, 40.6610, /^Πολ[ίι]χνη/i],
      stavroupoli: ['Σταυρούπολη', 'Stavroupoli', 22.9330, 40.6650, /^Σταυρο[ύυ]πολη/i], oreokastro: ['Ωραιόκαστρο', 'Oreokastro', 22.9170, 40.7200, /^Ωραι[όο]καστρο/i], neapoli: ['Νεάπολη', 'Neapoli', 22.9400, 40.6530, /^Νε[άα]πολη/i],
      kordelio: ['Κορδελιό', 'Kordelio', 22.8950, 40.6680, /^(Ν[έε]ο )?Κορδελι[όο]/i], kalamaria: ['Καλαμαριά', 'Kalamaria', 22.9500, 40.5820, /^Καλαμαρι[άα]/i], toumba: ['Τούμπα', 'Toumba', 22.9760, 40.6130, /Το[ύυ]μπα/i],
      charilaou: ['Χαριλάου', 'Charilaou', 22.9690, 40.6030, /^Χαριλ[άα]ου/i], pylaia: ['Πυλαία', 'Pylea', 22.9900, 40.6000, /^Πυλα[ίι]α/i], panorama: ['Πανόραμα', 'Panorama', 23.0310, 40.5880, /^Παν[όο]ραμα/i],
      thermi: ['Θέρμη', 'Thermi', 23.0190, 40.5470, /^Θ[έε]ρμη/i], peraia: ['Περαία', 'Perea', 22.9250, 40.5020, /^(Περα[ίι]α|Ν\. ?Μηχανι[ώω]να|Επανομ[ήη]|Επανωμη)/i],
      port: ['Λιμάνι', 'Port', 22.9320, 40.6350, /Λιμ[άα]νι|Προβλ[ήη]τα/i], ktel: ['ΚΤΕΛ', 'Bus Station', 22.9020, 40.6545, /^ΚΤΕΛ/i], market: ['Κεντρική Αγορά', 'Central Market', 22.8960, 40.6500, /Κεντρικ[ήη] Αγορ[άα]/i], kalochori: ['Καλοχώρι', 'Kalochori', 22.8600, 40.6440, /^Καλοχ[ώω]ρι/i],
    },
    avenues: [
      [/^Εγνατία$/, 'athens airport centre'], [/^Μοναστηρίου$/, 'edessa athens centre'], [/^Νέα Μοναστηρίου$/, 'edessa athens centre'], [/^26ης Οκτωβρίου$/, 'athens katerini centre'], [/^Παλαιού Σταθμού$/, 'athens katerini port'],
      [/Τσιμισκή$/, 'airport chalkidiki centre'], [/^(Λεωφόρος )?Νίκης$/, 'port athens'], [/^Αγίου Δημητρίου$/, 'neapoli centre'], [/Κωνσταντίνου Καραμανλή$/, 'airport chalkidiki centre'], [/Βασιλίσσης Όλγας$/, 'centre'],
      [/Γεωργίου Παπανδρέου$/, 'kalamaria airport'], [/^Μεγάλου Αλεξάνδρου$/, 'kalamaria airport centre'], [/^Βούλγαρη$/, 'charilaou kalamaria'], [/^Εθνικής Αντιστάσεως$/, 'airport thermi centre'], [/Γεωργικής Σχολής$/, 'airport thermi centre'],
      [/^Περιφερειακή Οδός/, 'chalkidiki airport kavala athens'], [/^Εσωτερική Περιφερειακή/, 'athens evosmos kavala'], [/Νέα Μουδανιά$/, 'chalkidiki airport centre'], [/^Εγνατία Οδός$/, 'kavala edessa athens'], [/^Δυτική Είσοδος/, 'athens katerini centre'],
      [/^Μίκη Θεοδωράκη$/, 'serres kilkis stavroupoli centre'], [/^Λαγκαδά$/, 'serres stavroupoli centre'], [/^Δενδροποτάμου$/, 'evosmos port'], [/^Ανδρέα Παπανδρέου$/, 'evosmos centre'], [/^Παπανικολάου$/, 'polichni centre'],
      [/^Θεσσαλονίκης - (Πολυγύρου|Περαίας)/, 'polygyros peraia centre'], [/^Αεροδρομίου$/, 'airport centre'], [/^Αλεξάνδρου Παπαναστασίου$/, 'charilaou centre'], [/^Γρηγορίου Λαμπράκη$/, 'toumba centre'], [/^Επταπυργίου$/, 'neapoli centre'], [/^Πανοράματος$/, 'panorama centre'],
    ],
  },
  courts: [],
  wild: {
    suburbs: -5250,
    port: [[-500, -90, 260], [-1000, -420, 520], [-1700, -560, 520], [-2350, -760, 480]],
  },
  boats: {
    rich: [[640, 6480, 420, 0.75]],
    port: [-1500, -300, 1450],
  },
  landmarks: [],
};
