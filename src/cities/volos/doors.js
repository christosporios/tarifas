// Where a cab stops in Volos and what the places are called, as in ../athens/doors.js. How all this is used: src/game/doors.js. The places themselves come with the map: `famous` in tools/cities/volos.mjs.

export const GUARDED = [];
export const DOORS = [], SOUTHERN = [];
export const PLACES = [];
export const HAUNTS = [];
/** On the map and good for directions, but nobody asks to be driven to a fountain. */
export const SIGHTS = [];
/** Which way things lie, the way people here say it: from the east on, clockwise, in eighths. */
export const TOWARDS = [['προς Άναυρο', 'towards Anavros'], ['προς τη θάλασσα', 'towards the sea'], ['προς τη θάλασσα', 'towards the sea'], ['προς το λιμάνι', 'towards the port'], ['προς τον Σταθμό', 'towards the railway station'], ['προς Νέα Ιωνία', 'towards Nea Ionia'], ['προς Πανθεσσαλικό', 'towards the Panthessaliko stadium'], ['προς Πήλιο', 'towards Pelion']];
/** Known to everyone, missing from the map's list of famous places. */
export const EXTRA = [];
