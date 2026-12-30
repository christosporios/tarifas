// What is said when a funeral comes by. Apart from hearse.js, because the web reads the lines as well (lib/prompts.ts), and it is in no city.

/** What passengers say when one comes by, and to a driver who hoots at it: [Greek, English, whose voice it suits if not everybody's, true if it is only for a cab that drives behind the funeral].
 * @type {Record<string, [string, string, string[]?, boolean?][]>} */
export const SAY = {
  sees: [
    ['Θεός σχωρέσ’ τον.', 'God rest his soul.'],
    ['Ζωή σε μας.', 'Life to those of us who are left.'],
    ['Φτου φτου, μακριά από μας.', 'Knock on wood. Far from us.', ['anna', 'chrysa']],
    ['Σιγά πίσω του. Εμείς δεν βιαζόμαστε.', 'Easy behind it. We are in no hurry.', ['stavros', 'miltiadis'], true],
  ],
  hoot: [['Μην κορνάρετε! Κηδεία είναι.', "Don't honk! It's a funeral."]],
};
