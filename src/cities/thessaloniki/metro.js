// The signs and entrances of Thessaloniki's metro, open since November 2024. See ../athens/metro.js.
import posts from './metro-posts.js';
import { roof, sign } from './station.js';

export default {
  lines: { 1: '#d22630', 2: '#2a6ebb' }, // on the maps in the stations
  ring: '#f4f3ee', field: '#1b2c50', ink: '#f4f3ee', M: 'round', // white on dark blue, with an m written as in old manuscripts; ours is not theirs
  /** What is round the ring, and the boards with the names: ground and letters. */
  behind: '#1b2c50', board: ['#1b2c50', '#f4f3ee'],
  sea: [0, 118, 44, 128, 74, 168, 78, 212, 104, 256, 0, 256],
  map: [[2, 24, 66, 62, 90, 92, 104, 122, 118, 142, 140, 138, 172, 128, 206, 146, 240], [1, 24, 60, 62, 84, 92, 98, 124, 112, 146, 134, 172, 152]],
  ends: [],
  build: 'glass', glass: [], stars: [],
  /** A tall sign in place of the round one, a glass roof over the stairs, and where the signs stand: at the kerb, where drivers see them. */
  sign, roof, posts,
};
