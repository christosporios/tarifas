// Where a cab stops in Larissa and what the places are called, as in ../athens/doors.js. How all this is used: src/game/doors.js. The places themselves come with the map: `famous` in tools/cities/larissa.mjs.

export const GUARDED = [];
export const DOORS = [], SOUTHERN = [];
export const PLACES = [];
export const HAUNTS = [];
/** On the map and good for directions, but nobody asks to be driven to a fountain. */
export const SIGHTS = ['the river fountain', 'the horse'];
/** Which way things lie, the way people here say it: from the east on, clockwise, in eighths. */
export const TOWARDS = [['προς Βόλο', 'towards Volos'], ['προς τον Σταθμό', 'towards the railway station'], ['προς Αβέρωφ', 'towards Averof'], ['προς Νεάπολη', 'towards Neapoli'], ['προς Φιλιππούπολη', 'towards Filippoupoli'], ['προς Ιπποκράτη', 'towards Ippokratis'], ['προς Γιάννουλη', 'towards Giannouli'], ['προς Νέα Σμύρνη', 'towards Nea Smyrni']];
/** Known to everyone, missing from the map's list of famous places. */
export const EXTRA = [['στο σιντριβάνι, στην πλατεία', 'the river fountain', -4, 24], ['στο άλογο', 'the horse', -316, -302]];
/** Asked for by name alone, as in ../athens/doors.js. */
export const INSIDER = [];
