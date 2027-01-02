// The boards over the lanes of the motorways round Athens, green as they are there. Where and what: tools/motorway-signs.mjs. What else stands along those roads: src/world/motorway.js.
import { overhead } from '../../world/gantry.js';
import { GANTRIES, NOSES } from './motorway-signs.js';

export const { walls, build, boards } = overhead(GANTRIES, NOSES, 78, 340, '#0a5a34');
