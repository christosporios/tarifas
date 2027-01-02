// Before anything is painted, on the page and in its workers: where the city lies as in a mirror all writing is drawn turned round. See side.js.
import { turn, write } from './side.js';

// The last one is for our app on a computer: it draws the words itself, with a class that has neither of these names. In a browser it is the one before, and `write` turns nothing twice.
if (turn() < 0) write(globalThis.CanvasRenderingContext2D, globalThis.OffscreenCanvasRenderingContext2D, globalThis.OffscreenCanvas && new OffscreenCanvas(1, 1).getContext('2d')?.constructor);
