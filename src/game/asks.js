// How passengers ask for a place. Recordings are found by these words, and the web reads them too: it makes the voices.

/** How a map writes the name of a place: without what comes after it, unless the name alone says nothing, as with the stations of the metro. */
export const signed = (to) => { const [name, where] = to.split(', ').map((t) => t.replace(/^(στ[ηο]ν?|στους|στις|στα|στου) /, '')); return where && /^(μετρό|ηλεκτρικό)$/.test(name) ? where : name; };

/** The ways a passenger asks for a place. Recordings are found by these words. */
export const asks = (to) => { const To = to[0].toUpperCase() + to.slice(1); return [`Καλησπέρα! ${To}, παρακαλώ.`, `Γεια σας, πάμε ${to};`, `${To}, όσο πιο γρήγορα γίνεται.`]; };
/** Did they ask for it like that? Then they do not say later on that they are in no hurry. */
export const hurried = (ask) => /πιο γρήγορα γίνεται\.$/.test(ask);
/** And for one of ROADS.insider: in one way only, and by one voice, for each letter that is recorded costs money and only drivers with some rides behind them hear it. */
export const asksInsider = (to) => asks(to)[to.length % 2];
export const insider = (to) => ['stavros', 'anna', 'miltiadis', 'chrysa'][(to.charCodeAt(6) + to.charCodeAt(to.length - 2)) % 4];
export const asksEn = (en) => `To ${en}, please.`;
/** How they explain where something is, by a place that everybody knows: right next to it, near it, further on. Without what comes after it, and found by these words as well. */
export const beside = (to, en) => [[`Δίπλα ${to}`, `Right next to ${en}`], [`Κοντά ${to}`, `Near ${en}`], [`Λίγο πιο πέρα, αν ξέρετε να πάτε ${to}`, `A bit further on, if you know ${en}`]];
/** The same for any other place with a name, and for an address. no: the number, 12Α as well, at: in which town, in the south. */
const ON = [[/^Ιερά Οδός$/, 'στην Ιερά Οδό'], [/^Πλατεία /, 'στην πλατεία '], [/^Πάροδος /, 'στην πάροδο '], [/^Παράδρομος Λεωφόρου /, 'στον παράδρομο της '], [/^(?=Ακτή |Παλαιά )/, 'στην '], [/^/, 'στην οδό ']];
export const asksPlace = (name, street) => { const [from, to] = ON.find(([like]) => like.test(street)); return `Καλησπέρα. ${name}, παρακαλώ. Είναι ${street.replace(from, to)}.`; };
export const asksDoor = (street, no, at) => { const to = `${street} ${no}${at ? ', ' + at : ''}`; return [`Καλησπέρα. ${to}, παρακαλώ.`, `Καλησπέρα, ${to}.`, `Καλησπέρα! Πάμε ${to};`][parseInt(no) % 3 || 0]; };
/** And for a shop that has no name they would know, by its corner. to: «στο φαρμακείο», at: «Κυψέλης και Σκύρου». */
export const asksErrand = (to, at) => { const To = to[0].toUpperCase() + to.slice(1); return [`Καλησπέρα. ${To}, ${at}.`, `Καλησπέρα! Πάμε ${to}, ${at} γωνία;`, `Καλησπέρα. ${at} γωνία, ${to}.`, `Καλησπέρα. Θέλω να πάω ${to}, ${at}.`][(to + at).length % 4]; };
/** Whether passengers ask for a place of places.json. Nobody takes a cab to the metro, or says a name that long. */
export const goes = ([name, , kind]) => kind !== 'station' && name.length < 46;
/** What is recorded of these three, once for each place: all but the greeting, which every voice has. Which of them there are: tools/asked.ts. */
export const named = (ask) => ask.replace(/^Καλησπέρα[.,!] /, '');
