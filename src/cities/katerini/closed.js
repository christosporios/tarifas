// The streets of Katerini that are closed for a part of the day. When, and what happens there: src/game/shut.js. See ../patra/closed.js.
/** The weekly markets of the municipality: Saturday, Wednesday, and Thursday in Καλλιθέα, by Άγιος Νικόλαος. From a list of markets on the web (December 2026), not yet from somebody who shops there. */
export const MARKETS = [
  ['19ης Μαΐου', 'στη 19ης Μαΐου', 193, -487, -94, -709],
  ['Φλωρίνης', 'στη Φλωρίνης', -888, 751, -651, 704],
  ['Αριστοτέλους', 'στην Αριστοτέλους, στην Καλλιθέα', 5971, -713, 5724, -499],
];
/** The days of the markets, over and over: the one near the centre more often. */
export const WEEK = [0, 1, 0, 2];
/** The same for the marches, which go that way: where the parade of 28 October goes, from Πλατεία Ελευθερίας to Γεωργούλη. An odd number of them, or some never have their turn: `plan` in src/game/agenda.js. */
export const MARCHES = [
  ['Ειρήνης', 'στην Ειρήνης, στην πλατεία Ελευθερίας', 63, 35, 284, 118],
  ['28ης Οκτωβρίου', 'στην 28ης Οκτωβρίου', 496, 196, 671, 252],
  ['Ειρήνης', 'στην Ειρήνης, στην πλατεία Ηρώων', 284, 118, 496, 196],
];
/** What they march for; what they carry for it is in march.js. */
export const CAUSES = ['για δεύτερο καλοκαίρι τον χρόνο', 'για τον Όλυμπο χωρίς σύννεφα', 'για μια θέση στάθμευσης τον Αύγουστο', 'για λίγη ησυχία το μεσημέρι'];
