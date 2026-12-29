// How the built game gets the file of a corner without keeping it for ever: tools/corner-files.mjs says why.
import { load } from '../../files.js';
import { type } from '../letters.js';
import { forced } from '../portrait.js';
import * as draw from './draw.js';

/** What the file of a corner may import, as it calls it. */
export const SHARED = { './draw.js': draw, '../../../world/letters.js': { type }, '../../../world/portrait.js': { forced } };
/** Runs what tools/corner-files.mjs made of a corner, and says what it exports. Nobody else holds it, so it goes when its piece of the map goes. */
export function run(code) {
  const module = { exports: {} };
  new Function('require', 'module', 'exports', code)((name) => SHARED[name], module, module.exports);
  return module.exports;
}
/** The file of a corner by its name. Only the built game has these files: at home and in tools and tests each comes with import(), so that a change in it is seen at once. */
export const brought = process.env.NODE_ENV === 'production' && !globalThis.process?.versions?.node ? (name) => load(`pieces/corners/${name}.js`, 'arrayBuffer', (b) => run(new TextDecoder().decode(b))) : null;
