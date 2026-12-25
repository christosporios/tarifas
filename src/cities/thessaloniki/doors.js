// Where a cab stops in Thessaloniki and what the places are called, as in ../athens/doors.js. How all this is used: src/game/doors.js. The places themselves come with the map: `famous` in tools/cities/thessaloniki.mjs.

/** Drives behind gates that are not opened for a cab. */
export const GUARDED = [];
export const DOORS = [], PLACES = [], SOUTHERN = [];
/** On the map and good for directions, but nobody asks to be driven to a statue. */
export const SIGHTS = ['Alexander the Great'];
/** Which way things lie, the way people here say it: from the east on, clockwise, in eighths. */
export const TOWARDS = [['προς Τούμπα', 'towards Toumba'], ['προς Καλαμαριά', 'towards Kalamaria'], ['κάτω, προς τη θάλασσα', 'down, towards the sea'], ['προς το λιμάνι', 'towards the port'], ['προς Βαρδάρη', 'towards Vardaris'], ['προς Εύοσμο', 'towards Evosmos'], ['πάνω, προς Συκιές', 'up, towards Sykies'], ['πάνω, προς τα Κάστρα', 'up, towards the old walls']];
/** Known to everyone, missing from the map's list of famous places. */
export const EXTRA = [['στο μετρό της Βενιζέλου', 'Venizelou metro', 121, -498]];
