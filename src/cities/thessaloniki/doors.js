// Where a cab stops in Thessaloniki and what the places are called, as in ../athens/doors.js. How all this is used: src/game/doors.js. The places themselves come with the map: `famous` in tools/cities/thessaloniki.mjs.

/** Drives behind gates that are not opened for a cab. */
export const GUARDED = [];
export const DOORS = [], SOUTHERN = [];
/** Added since the map was drawn, as in ../athens/doors.js: on which street it lies and where, then its door. */
export const PLACES = [['στην μπουγάτσα του Γιάννη', 'Bougatsa Giannis', 'Μητροπόλεως', 725.8, 501.9, 723.9, 506.4]];
/** Where the whole city ends up at night: [its english name, from this hour, until that one, one ride in how many, if they were not there lately]. It opens at eight in the evening. */
export const HAUNTS = [['Bougatsa Giannis', 20, 6, 10]];
/** On the map and good for directions, but nobody asks to be driven to a statue. */
export const SIGHTS = ['Alexander the Great'];
/** Which way things lie, the way people here say it: from the east on, clockwise, in eighths. */
export const TOWARDS = [['προς Τούμπα', 'towards Toumba'], ['προς Καλαμαριά', 'towards Kalamaria'], ['κάτω, προς τη θάλασσα', 'down, towards the sea'], ['προς το λιμάνι', 'towards the port'], ['προς Βαρδάρη', 'towards Vardaris'], ['προς Εύοσμο', 'towards Evosmos'], ['πάνω, προς Συκιές', 'up, towards Sykies'], ['πάνω, προς τα Κάστρα', 'up, towards the old walls']];
/** Known to everyone, missing from the map's list of famous places. */
export const EXTRA = [['στο μετρό της Βενιζέλου', 'Venizelou metro', 121, -498], ['στην μπουγάτσα του Γιάννη', 'Bougatsa Giannis', 723.9, 506.4]];
/** Asked for by name alone, as in ../athens/doors.js. */
export const INSIDER = [];
