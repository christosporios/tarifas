// Before anything is painted, on the page and in its workers: where the city lies as in a mirror all writing is drawn turned round. See side.js.
import { turn, write } from './side.js';

if (turn() < 0) write(globalThis.CanvasRenderingContext2D, globalThis.OffscreenCanvasRenderingContext2D);
