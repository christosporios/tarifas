// What passengers talk about. A line is [Greek, English]. A talk may end in a question the driver answers.
// `old` talks need a passenger who is not young. Those of one city are in src/cities/<id>/talk.js.
// when(c): c = { hour, rain, hot, speed, stopped, tourist, gps, near(regex): metres to a famous place }, or a key of WHEN. near: a place by its English name, and within how many metres of it.
import { TALK } from '#talk';

const WHEN = { rain: (c) => c.rain > 0.1, night: (c) => c.hour > 22 || c.hour < 5, morning: (c) => c.hour > 5 && c.hour < 11 };
const now = ({ when, near: [name, d] = [] }, c) => (!when || (WHEN[when] || when)(c)) && (!name || c.near(name.test ? name : { test: (at) => at === name }) < d);

export const TALKS = [
  // ---- small talk with an answer
  { id: 'years', say: [['Είστε πολλά χρόνια στο ταξί;', 'Been driving a cab for long?']], ask: [
    [['Πρώτη εβδομάδα.', 'First week.'], [['Α, τώρα μαθαίνετε! Θα σας λέω εγώ, μην αγχώνεστε.', "Ah, you're still learning! I'll help you, don't worry."]], 1],
    [['Είκοσι χρόνια.', 'Twenty years.'], [['Είκοσι χρόνια στην κίνηση; Άγιος άνθρωπος!', 'Twenty years in this traffic? You are a saint!']], 1]] },
  { id: 'music', say: [['Να σας πω, βάζετε λίγη μουσική;', 'Tell me, could you put some music on?'], ['Ό,τι θέλετε, αρκεί να μην είναι ειδήσεις.', 'Anything, as long as it is not the news.']] },
  { id: 'rent', say: [['Μου ανέβασαν πάλι το ενοίκιο.', 'They raised my rent again.'], ['Για σαράντα τετραγωνικά, υπόγειο. Με θέα στα παπούτσια του κόσμου.', "Forty square metres, basement. With a view of people's shoes."]], ask: [
    [['Κι εγώ τα ίδια. Πού θα πάει αυτό;', 'Same here. Where will it end?'], [['Στο χωριό θα πάει. Θα γυρίσουμε όλοι στο χωριό.', "Back to the village. We'll all go back to the village."]], 1],
    [['Τουλάχιστον έχει δροσιά το καλοκαίρι.', "At least it's cool in summer."], [['Χα! Αυτό λέει κι ο ιδιοκτήτης.', "Ha! That's what the landlord says too."]], 1]] },
  { id: 'mother', say: [['Συγγνώμη, παίρνει η μάνα μου. Ναι, μαμά. Ναι, έφαγα.', "Sorry, my mother's calling. Yes, mum. Yes, I ate."], ['Όχι, μαμά, δεν οδηγώ εγώ, σε ταξί είμαι. Ναι, φοράω ζώνη.', "No, mum, I'm not driving, I'm in a taxi. Yes, I'm wearing my seat belt."], ['Σας στέλνει χαιρετίσματα.', 'She sends you her regards.']] },
  { id: 'cats', say: [['Ταΐζω έντεκα γάτες στη γειτονιά μου.', 'I feed eleven cats in my neighbourhood.'], ['Η μία με κοιτάει σαν να της χρωστάω λεφτά.', 'One of them looks at me as if I owe her money.']], ask: [
    [['Πώς τη λένε;', "What's her name?"], [['Εφορία.', 'Tax Office.']], 1],
    [['Εγώ προτιμώ τους σκύλους.', 'I prefer dogs.'], [['Κρίμα. Φαινόσασταν καλός άνθρωπος.', 'Pity. You seemed like a nice person.']], 0]] },
  { id: 'philosophy', say: [['Ο Σωκράτης, ξέρετε, όλη μέρα στους δρόμους ήταν και μιλούσε με αγνώστους.', 'Socrates, you know, spent all day in the streets talking to strangers.'], ['Ταξιτζής ήταν ο άνθρωπος. Απλώς δεν είχε ταξί.', 'The man was a cab driver. He just had no cab.']] },
  { id: 'gym', say: [['Σήμερα ξεκινάω γυμναστήριο.', "I'm starting the gym today."]], ask: [
    [['Μπράβο! Θέλετε να σας αφήσω λίγο πιο μακριά, να περπατήσετε;', 'Bravo! Shall I drop you a bit further away, so you can walk?'], [['Ε, όχι κι έτσι. Από Δευτέρα.', "Let's not go crazy. Starting Monday."]], 1],
    [['Κι εγώ το λέω κάθε Δευτέρα.', 'I say that every Monday.'], [['Συνάδελφε!', 'My friend!']], 1]] },
  { id: 'wedding', say: [['Το Σάββατο παντρεύεται η ξαδέρφη μου. Τετρακόσια άτομα.', 'My cousin is getting married on Saturday. Four hundred guests.'], ['Τους τριακόσιους δεν τους έχει δει ποτέ της.', 'Three hundred of them she has never met.']], ask: [
    [['Φακελάκι ή δώρο;', 'Cash or a present?'], [['Φάκελο, και να δω και τον γαμπρό να χορεύει ζεϊμπέκικο.', 'An envelope, and I want to see the groom dance a zeibekiko.']], 1],
    [['Να ζήσουν!', 'Long may they live!'], [['Να είστε καλά, και στα δικά σας!', 'Thank you, may yours be next!']], 1]] },
  { id: 'startup', say: [['Φτιάχνω μια εφαρμογή. Σαν ταξί, αλλά για σουβλάκια.', "I'm building an app. Like a taxi, but for souvlaki."]], ask: [
    [['Δηλαδή… ντελίβερι;', 'So… delivery?'], [['…Μη μου το λέτε έτσι. Έχω πάρει δάνειο.', "…Don't put it like that. I took out a loan."]], 1],
    [['Βάλτε με συνέταιρο.', 'Make me a partner.'], [['Έγινε! Σας δίνω δύο τοις εκατό και ένα τυλιχτό.', 'Deal! Two per cent and one wrap.']], 1]] },
  { id: 'exam', say: [['Δίνω εξετάσεις σήμερα. Τρίτη φορά το ίδιο μάθημα.', 'I have an exam today. Third time, same subject.']], ask: [
    [['Τρίτη και φαρμακερή!', 'Third time lucky!'], [['Αυτό είπατε και… όχι εσείς, ο προηγούμενος ταξιτζής.', "That's what you said… no, not you, the last cabbie."]], 1],
    [['Διαβάσατε;', 'Did you study?'], [['Τι εννοείτε;', 'How do you mean?']], 0]] },
  { id: 'football', say: [['Το είδατε το ματς χθες;', 'Did you see the match last night?']], ask: [
    [['Ήταν πέναλτι.', 'It was a penalty.'], [['Επιτέλους ένας λογικός άνθρωπος!', 'At last, a reasonable person!']], 1],
    [['Δεν ήταν πέναλτι.', 'It was not a penalty.'], [['Κατάλαβα. Ας μιλήσουμε για τον καιρό.', "I see. Let's talk about the weather."]], 0]] },
  { id: 'plant', say: [['Προσέχετε στις στροφές, κρατάω έναν βασιλικό.', "Careful on the bends, I'm holding a basil plant."], ['Τον λένε Βασίλη.', 'His name is Vasilis.']] },
  { id: 'tax', say: [['Απόδειξη θα κόψετε, έτσι;', "You'll give me a receipt, won't you?"]], ask: [
    [['Εννοείται.', 'Of course.'], [['Πρώτη φορά το ακούω χωρίς αναστεναγμό.', "First time I've heard that without a sigh."]], 1],
    [['Χωρίς απόδειξη πάει φθηνότερα…', "It's cheaper without…"], [['Δουλεύω στην εφορία.', 'I work at the tax office.']], -1]] },
  { id: 'dream', say: [['Αν δεν ήσασταν ταξιτζής, τι θα θέλατε να είστε;', "If you weren't a cab driver, what would you like to be?"]], ask: [
    [['Καπετάνιος.', 'A ship captain.'], [['Ίδια δουλειά είναι. Με λιγότερες λακκούβες.', "Same job. Fewer potholes."]], 1],
    [['Συνταξιούχος.', 'Retired.'], [['Αυτό δεν είναι όνειρο, είναι επιστημονική φαντασία.', "That's not a dream, that's science fiction."]], 1]] },
  { id: 'keys', say: [['Μισό λεπτό… τα κλειδιά… Α, εδώ είναι.', 'Hang on… my keys… ah, here they are.'], ['Λάθος συναγερμός. Συνεχίζουμε.', 'False alarm. Carry on.']] },
  { id: 'date', say: [['Πάω σε πρώτο ραντεβού. Πώς σας φαίνομαι;', "I'm going on a first date. How do I look?"]], ask: [
    [['Άψογα! Σκέτη ζωγραφιά.', 'Flawless! Pretty as a picture.'], [['Θα σας καλέσω στον γάμο.', "I'll invite you to the wedding."]], 1],
    [['Έχετε κάτι στα δόντια.', 'You have something in your teeth.'], [['Ποπό! Με σώσατε!', 'Oh no! You saved me!']], 1]] },
  { id: 'app', when: (c) => !c.gps, say: [['Χωρίς GPS οδηγείτε; Σεβασμός.', "You drive without a GPS? Respect."], ['Εμένα με έστειλε μια φορά μέσα σε σκάλες.', 'Mine once sent me down a flight of stairs.']] },
  { id: 'oranges', say: [['Βλέπετε τις νεραντζιές; Μην τα φάτε τα νεράντζια, είναι πικρά.', "See the bitter orange trees? Don't eat the fruit, it's bitter."], ['Τα κάνει γλυκό η γιαγιά μου. Έτσι τρώγονται.', 'My grandmother makes spoon sweets from them. That way they are good.']] },
  { id: 'laundry', say: [['Τώρα θυμήθηκα ότι άφησα τη μπουγάδα έξω.', 'I just remembered I left the laundry out.']], when: (c) => c.rain > 0.1 },
  // ---- weather and time of day
  { id: 'wet1', when: (c) => c.rain > 0.1, say: [['Με δυο σταγόνες βροχή παραλύει η πόλη.', 'Two drops of rain and the city grinds to a halt.'], ['Λες και είμαστε από ζάχαρη.', 'As if we were made of sugar.']] },
  { id: 'wet2', when: (c) => c.rain > 0.1, say: [['Πάλι καλά που σταματήσατε, έγινα μούσκεμα.', 'Good thing you stopped, I got soaked.']], ask: [
    [['Έχω χαρτομάντιλα εδώ, πάρτε.', 'I have tissues here, take some.'], [['Είστε θησαυρός.', 'You are a treasure.']], 1],
    [['Προσέξτε τα καθίσματα!', 'Mind the seats!'], [['…Μάλιστα.', '…Right.']], -1]] },
  { id: 'heat', when: (c) => c.hot && c.rain < 0.05 && c.hour > 11 && c.hour < 18, say: [['Ζέστη! Τα παπούτσια μου κολλάνε στην άσφαλτο.', "It's hot! My shoes are sticking to the asphalt."]], ask: [
    [['Βάζω το αιρκοντίσιον στο τέρμα.', "I'll turn the air-con all the way up."], [['Ο Θεός να σας έχει καλά.', 'God bless you.']], 1],
    [['Ανοίξτε το παράθυρο.', 'Open the window.'], [['Μπαίνει πιο ζεστό από μέσα!', "It's even hotter coming in!"]], 0]] },
  { id: 'morning', when: (c) => c.hour > 5 && c.hour < 11, say: [['Πρωί πρωί, και ήδη άργησα.', 'First thing in the morning, and I am already late.'], ['Το αφεντικό μου ξέρει πλέον όλες τις δικαιολογίες.', 'By now my boss knows every excuse.']] },
  { id: 'sunset', when: (c) => c.hour > 17.5 && c.hour < 20.5 && c.rain < 0.05, say: [['Κοιτάξτε φως! Γι’ αυτό το φως ερχόταν ο κόσμος με τα πλοία.', 'Look at that light! People used to come by ship for this light.']] },
  { id: 'night2', when: (c) => c.hour > 23 || c.hour < 5, say: [['Μόλις σχόλασα. Νοσοκόμος, διπλοβάρδια.', 'I just got off work. Nurse, double shift.']], ask: [
    [['Ξεκουραστείτε, σας πάω ήσυχα.', "Rest, I'll drive gently."], [['Αν αποκοιμηθώ, ξυπνήστε με στην πόρτα.', 'If I fall asleep, wake me at the door.']], 1],
    [['Κι εγώ διπλοβάρδια κάνω.', "I'm on a double shift too."], [['Τότε κουβεντιάστε μου, να μην κοιμηθούμε κι οι δύο.', 'Then talk to me, so we do not both fall asleep.']], 1]] },
  // ---- how the ride is going
  { id: 'fast', when: (c) => c.speed > 17, say: [['Δεν βιάζομαι ΤΟΣΟ πολύ, ξέρετε.', "I'm not in THAT much of a hurry, you know."]] },
  { id: 'slow', when: (c) => c.stopped > 14, say: [['Με τα πόδια θα είχα φτάσει… Πλάκα κάνω. Μάλλον.', "I'd have got there on foot… Just kidding. Probably."]] },
];

export const TOURIST = [
  { id: 't2', say: [['Γιατί κορνάρουν όλοι;', 'Why is everybody honking?']], ask: [
    [['Λένε καλημέρα.', "They're saying good morning."], [['Τι φιλικοί άνθρωποι!', 'Such friendly people!']], 1],
    [['Δεν ξέρει κανείς.', 'Nobody knows.'], [['Μου αρέσει αυτή η πόλη.', 'I like this city.']], 1]] },
  { id: 't4', say: [['Πώς λέγεται το «cheers» στα ελληνικά;', 'How do you say "cheers" in Greek?']], ask: [
    [['Γεια μας!', 'Yia mas!'], [['Γιάμας! Θα το λέω όλη νύχτα.', "Yamas! I'll be saying it all night."]], 1],
    [['Ευχαριστώ.', 'Efharisto.'], [['Εφκαριστό! …Γιατί γελάτε;', 'Efkaristo! …Why are you laughing?']], 0]] },
  { id: 't5', say: [['Μας είπαν ότι το μουσείο κλείνει στις τρεις. Ή στις οκτώ. Ή δεν ανοίγει.', "We were told the museum closes at three. Or at eight. Or it doesn't open."]] },
];

/** The same lines when a woman says them. */
export const HERS = {
  'Καλά, καλά. Θα το βρω μόνος μου.': 'Καλά, καλά. Θα το βρω μόνη μου.',
  'Μόλις σχόλασα. Νοσοκόμος, διπλοβάρδια.': 'Μόλις σχόλασα. Νοσοκόμα, διπλοβάρδια.',
};

/** Picks a talk that fits the moment and has not been heard lately. A city's own talks are its voice: when they fit, most rides hear one of them before the shared lines every city says. Within either, what is happening right now beats small talk. */
export const OWN = 0.8; // how often a city's own talk is picked over the shared ones, when both fit
const pickTalk = (list) => { const special = list.filter((t) => t.when || t.near), from = special.length && Math.random() < 0.7 ? special : list; return from[Math.floor(Math.random() * from.length)]; };
export function nextTalk(c, heard) {
  const own = (c.tourist ? TALK.tourist : TALK.talks) || [];
  const pool = c.tourist ? [...TOURIST, ...own] : [...TALKS, ...own];
  const fits = pool.filter((t) => !heard.includes(t.id) && (!t.old || c.old) && now(t, c));
  if (!fits.length) return null;
  const here = fits.filter((t) => own.includes(t));
  return pickTalk(here.length && Math.random() < OWN ? here : fits);
}
