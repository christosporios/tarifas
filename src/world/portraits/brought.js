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
/** The corners of a city as `portraits` in pieces.js takes them, from the list that tools/pieces.mjs has made: { corners: { name: [pieces of the map, mark of its file] }, moved }. */
export const listed = ({ corners, moved }, get = load) => ({ moved, corners: Object.fromEntries(Object.entries(corners).map(([name, [pieces, mark]]) => [name, [pieces, () => get(`pieces/corners/${name}.${mark}.js`, 'arrayBuffer', (b) => run(new TextDecoder().decode(b)))]])) });
/** Asks for that list. Only the built game has it and these files: at home and in tools and tests each corner comes with import(), so that a change in it is seen at once.
    A file and not a part of the code: a corner more, or a house that has moved, is no reason for a new program. */
export const brought = process.env.NODE_ENV === 'production' && !globalThis.process?.versions?.node ? () => load('pieces/corners/list.json', 'json', listed) : null;
