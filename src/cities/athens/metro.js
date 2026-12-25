// The signs and entrances of Athens' metro, for src/world/metro.js, which knows them as LOOK.metro.
export default {
  /** The lines by their number, as on the boards. */
  lines: { 1: '#00843d', 2: '#d5281b', 3: '#1f4fa3' },
  /** The round sign: a ring, what is in it, and our own M, leaning. */
  ring: '#1c7d54', field: '#eef4ee', ink: '#1b3d86', M: 'leaning',
  /** The map on every post: what is sea, and the lines, in a picture of 192 by 256. */
  sea: [0, 150, 60, 200, 80, 256, 0, 256],
  map: [[1, 20, 200, 60, 150, 84, 120, 100, 70, 150, 20], [2, 40, 40, 70, 90, 96, 120, 110, 160, 130, 230], [3, 30, 130, 84, 118, 120, 112, 180, 80]],
  /** Where the trains go that one sees. */
  ends: ['ΠΕΙΡΑΙΑΣ', 'ΚΗΦΙΣΙΑ'],
  /** What the entrances are built of. Line 2 got marble; the stations that came later have glass and steel. */
  build: 'marble',
  glass: ['Κεραμεικός', 'Ελαιώνας', 'Περιστέρι', 'Ανθούπολη', 'Άγιος Αντώνιος', 'Αμπελόκηποι', 'Πανόρμου', 'Μανιάτικα', 'Πειραιάς', 'Νίκαια', 'Δημοτικό Θέατρο', 'Άγιος Δημήτριος', 'Άλιμος', 'Ηλιούπολη', 'Αργυρούπολη', 'Ελληνικό'],
  stars: ['Πανεπιστήμιο'],
};
