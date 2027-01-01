// The known places of each city that are a whole part of it, by their English name on the map: a passenger who goes there gets out anywhere around the middle of it (game/fares.js).
// Only the browser needs this, so it does not stand in roads.js: a change of that restarts the city's server.
export const PARTS = {
  thessaloniki: ['the old walls', 'Ladadika', 'Charilaou', 'Aretsou', 'Nea Krini'],
  larissa: ['Filippoupoli', 'Papastavrou', 'Nea Smyrni', 'Anthoupoli', 'Pyrovolika', 'Nea Politeia', 'Averof', 'Giannouli'],
  patra: ['Prosfygika', 'Agyia', 'Zarouchleika', 'Lefka', 'Paralia', 'Eglykada'],
};
